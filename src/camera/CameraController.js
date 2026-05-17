import * as THREE from 'three';
import CameraPath from './CameraPath.js';
import { SCROLL_CONFIG } from '../scroll/ScrollConfig.js';
import { PLANETS_DATA } from '../data/planets.js';

/**
 * Interpolação linear de suporte.
 */
function lerp(a, b, t) {
  return a + (b - a) * t;
}

/**
 * Retorna o planeta ativo baseado na proximidade do progresso atual.
 * Tolerância estrita de +-0.04. Retorna null fora desse limite de proximidade orbital.
 */
function getActivePlanet(progress) {
  let closest = null;
  let minDiff = Infinity;

  for (const planet of PLANETS_DATA) {
    const diff = Math.abs(progress - planet.scrollPosition);
    if (diff < minDiff) {
      minDiff = diff;
      closest = planet;
    }
  }

  return minDiff <= 0.04 ? closest : null;
}

/**
 * Inicializa o controlador da câmera, guiando-a pela trilha de waypoints do scroll.
 */
export function createCameraController(camera, planets) {
  const path = new CameraPath(SCROLL_CONFIG.waypoints);
  
  let smoothProgress = 0; // valor interpolado do progresso de rolagem
  let currentPlanetId = null;

  // Vetores tridimensionais para suavização do foco da câmera (lookAt amortecido)
  const currentLookAt = new THREE.Vector3(0, 0, 0);
  const targetLookAt = new THREE.Vector3(0, 0, 0);

  // Variáveis de estado para visualização interativa em 360 graus por arraste
  let isDragging = false;
  let prevMouseX = 0;
  let prevMouseY = 0;
  let orbitYaw = 0; // rotação horizontal acumulada
  let orbitPitch = 0; // rotação vertical acumulada
  let lastRawProgress = 0; // usado para detectar movimento de scroll e reajustar a câmera

  const onMouseDown = (e) => {
    // Apenas com o clique do botão esquerdo
    if (e.button !== 0) return;
    isDragging = true;
    prevMouseX = e.clientX;
    prevMouseY = e.clientY;
  };

  const onMouseMove = (e) => {
    if (!isDragging) return;
    const deltaX = e.clientX - prevMouseX;
    const deltaY = e.clientY - prevMouseY;
    prevMouseX = e.clientX;
    prevMouseY = e.clientY;

    const sensitivity = 0.003; // sensibilidade calibrada
    orbitYaw -= deltaX * sensitivity;
    orbitPitch -= deltaY * sensitivity;

    // Clampa o pitch para evitar inverter a câmera de ponta-cabeça
    const pitchLimit = Math.PI / 2.2;
    orbitPitch = Math.max(-pitchLimit, Math.min(pitchLimit, orbitPitch));
  };

  const onMouseUp = () => {
    isDragging = false;
  };

  // Suporte a toques para celulares e tablets
  const onTouchStart = (e) => {
    if (e.touches.length === 1) {
      isDragging = true;
      prevMouseX = e.touches[0].clientX;
      prevMouseY = e.touches[0].clientY;
    }
  };

  const onTouchMove = (e) => {
    if (!isDragging || e.touches.length !== 1) return;
    const deltaX = e.touches[0].clientX - prevMouseX;
    const deltaY = e.touches[0].clientY - prevMouseY;
    prevMouseX = e.touches[0].clientX;
    prevMouseY = e.touches[0].clientY;

    const sensitivity = 0.004;
    orbitYaw -= deltaX * sensitivity;
    orbitPitch -= deltaY * sensitivity;

    const pitchLimit = Math.PI / 2.2;
    orbitPitch = Math.max(-pitchLimit, Math.min(pitchLimit, orbitPitch));
  };

  const onTouchEnd = () => {
    isDragging = false;
  };

  // Anexa ouvintes ao window para capturar arraste fluido em toda a tela
  window.addEventListener('mousedown', onMouseDown);
  window.addEventListener('mousemove', onMouseMove);
  window.addEventListener('mouseup', onMouseUp);
  window.addEventListener('touchstart', onTouchStart, { passive: true });
  window.addEventListener('touchmove', onTouchMove, { passive: true });
  window.addEventListener('touchend', onTouchEnd);

  return {
    update(delta, rawProgress) {
      // Amortece o progresso com um lerp temporal para dar suavidade cinematográfica extra (desacelerado de 1.5 para 0.7)
      smoothProgress = lerp(smoothProgress, rawProgress, delta * 0.7);

      // Detecta se houve scroll na página nesta atualização
      const scrollChanged = Math.abs(rawProgress - lastRawProgress) > 0.0001;
      lastRawProgress = rawProgress;

      if (!isDragging && scrollChanged) {
        // Se o usuário começar a rolar a página, desvanece suavemente a rotação manual de volta para o caminho original
        orbitYaw = lerp(orbitYaw, 0, delta * 3.5);
        orbitPitch = lerp(orbitPitch, 0, delta * 3.5);
      }

      // Mapeia as posições tridimensionais dinâmicas atuais de todos os planetas na cena
      const planetPositions = {};
      planets.forEach(p => {
        planetPositions[p.data.id] = p.getWorldPosition();
      });

      // Avalia a posição ideal e fov da câmera calculados pelo interpolador
      const { position, fov } = path.evaluate(smoothProgress, planetPositions);

      // Determina o planeta ativo para onde a câmera deve focar o olhar
      const activePlanet = getActivePlanet(smoothProgress);
      if (activePlanet) {
        const target = planetPositions[activePlanet.id];
        if (target) {
          targetLookAt.copy(target);
        }
      } else {
        // Sem planeta ativo (visão geral ou espaço intermediário): foca no Sol
        targetLookAt.set(0, 0, 0);
      }

      // Aplica lookAt amortecido de altíssima suavidade (desacelerado de 2 para 1.0)
      currentLookAt.lerp(targetLookAt, delta * 1.0);

      // Calcula a nova posição da câmera aplicando a rotação esférica customizada do arraste
      const cameraPosition = new THREE.Vector3(position.x, position.y, position.z);

      if (Math.abs(orbitYaw) > 0.0001 || Math.abs(orbitPitch) > 0.0001) {
        // Vetor deslocamento da câmera em relação ao foco suavizado (lookAt)
        const offset = new THREE.Vector3().subVectors(cameraPosition, currentLookAt);

        // Converte o vetor de deslocamento 3D para Coordenadas Esféricas
        const spherical = new THREE.Spherical().setFromVector3(offset);

        // Aplica os deslocamentos orbitais de arraste do mouse
        spherical.theta += orbitYaw;
        
        // phi é o ângulo polar vertical (0 = norte/topo, PI = sul/base)
        spherical.phi = Math.max(0.1, Math.min(Math.PI - 0.1, spherical.phi + orbitPitch));

        // Reconverte de volta para coordenadas cartesianas 3D no vetor offset
        offset.setFromSpherical(spherical);

        // A posição final da câmera será o ponto lookAt central mais o vetor offset rotacionado
        cameraPosition.copy(currentLookAt).add(offset);
      }

      // Define a posição final calculada na câmera do Three.js
      camera.position.copy(cameraPosition);

      // Suaviza a variação do FOV (Field Of View)
      camera.fov = lerp(camera.fov, fov, delta * 0.9);
      camera.updateProjectionMatrix();

      // Mantém a câmera olhando fixamente para o centro geométrico suavizado do planeta ativo ou do Sol
      camera.lookAt(currentLookAt);

      // Dispara evento nativo da UI no DOM caso o planeta ativo sob foco mude
      const newActivePlanet = getActivePlanet(smoothProgress);
      const newPlanetId = newActivePlanet?.id ?? null;
      
      if (newPlanetId !== currentPlanetId) {
        currentPlanetId = newPlanetId;
        document.dispatchEvent(new CustomEvent('planet:active', {
          detail: { planetId: currentPlanetId }
        }));
      }
    }
  };
}
