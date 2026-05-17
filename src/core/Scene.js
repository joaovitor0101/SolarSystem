import * as THREE from 'three';

/**
 * Scene.js — Configura o WebGLRenderer, câmera principal do Three.js, redimensionamento dinâmico (resize) e o loop de renderização principal
 */

export function initScene() {
  const scene = new THREE.Scene();

  // Dimensões iniciais
  const width = window.innerWidth;
  const height = window.innerHeight;
  const aspect = width / height;

  // 1. Configuração da Câmera e Headlight (Luz do Observador)
  const camera = new THREE.PerspectiveCamera(60, aspect, 0.1, 2000);
  camera.position.set(0, 80, 160);
  camera.lookAt(0, 0, 0);

  // Adiciona uma luz direcional suave presa à câmera
  // Isso garante que a face voltada para o usuário esteja sempre lindamente iluminada (fill light)
  const headlight = new THREE.DirectionalLight(0xffffff, 1.2);
  headlight.position.set(0, 0, 1); // Direcionada para frente em relação à câmera
  camera.add(headlight);
  scene.add(camera); // Obrigatório para renderizar luzes acopladas a objetos


  // 2. Criação do Canvas e do Renderer
  const canvas = document.createElement('canvas');
  canvas.id = 'solar-canvas';
  document.body.appendChild(canvas);

  const renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance'
  });

  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = false; // Desativado para maximizar performance móvel/desktop
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;

  // Armazena a referência do renderizador nos dados do Scene para acesso pelo painel de Debug
  scene.userData.renderer = renderer;

  // 3. Ouvinte de Redimensionamento com Debounce de 200ms
  let resizeTimeout;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
      const newWidth = window.innerWidth;
      const newHeight = window.innerHeight;
      
      camera.aspect = newWidth / newHeight;
      camera.updateProjectionMatrix();
      
      renderer.setSize(newWidth, newHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    }, 200);
  });

  // 4. Função de Loop Centralizada
  let loopCallback = null;

  const animate = () => {
    requestAnimationFrame(animate);
    
    if (loopCallback) {
      loopCallback();
    }
  };

  const startLoop = (updateCallback) => {
    loopCallback = updateCallback;
    animate();
  };

  return { scene, camera, renderer, startLoop };
}
