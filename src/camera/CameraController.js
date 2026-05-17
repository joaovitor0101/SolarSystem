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

  return {
    update(delta, rawProgress) {
      // Amortece o progresso com um lerp temporal para dar suavidade cinematográfica extra (desacelerado de 1.5 para 0.7)
      smoothProgress = lerp(smoothProgress, rawProgress, delta * 0.7);

      // Mapeia as posições tridimensionais dinâmicas atuais de todos os planetas na cena
      const planetPositions = {};
      planets.forEach(p => {
        planetPositions[p.data.id] = p.getWorldPosition();
      });

      // Avalia a posição ideal e fov da câmera calculados pelo interpolador
      const { position, fov } = path.evaluate(smoothProgress, planetPositions);

      // Atualiza a posição da câmera
      camera.position.set(position.x, position.y, position.z);

      // Suaviza a variação do FOV (Field Of View)
      camera.fov = lerp(camera.fov, fov, delta * 0.9);
      camera.updateProjectionMatrix();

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
