import gsap from 'gsap';
import { initScene } from './core/Scene.js';
import { createClock } from './core/Clock.js';
import { createDebug } from './core/Debug.js';
import { createWorld } from './world/World.js';
import { initScrollManager } from './scroll/ScrollManager.js';
import { createCameraController } from './camera/CameraController.js';

// Imports dos novos módulos de UI e Áudio do SOLARIS
import { initLoadingScreen } from './ui/LoadingScreen.js';
import { createPlanetLabels } from './ui/PlanetLabel.js';
import { initPlanetPanel } from './ui/PlanetPanel.js';
import { initNavigation } from './ui/Navigation.js';
import { createAudioManager } from './audio/AudioManager.js';
import { initAudioToggle } from './ui/AudioToggle.js';

/**
 * main.js — Ponto de entrada (Entry Point) principal do SOLARIS.
 * Gerencia a inicialização de toda a infraestrutura gráfica,
 * sincronização da camada de UI 2D e áudio cinemático,
 * e orquestra o loop WebGL principal.
 */

// 1. Inicializa imediatamente a tela de carregamento para capturar o carregamento inicial
const loadingScreen = initLoadingScreen();

// 2. Inicializa o motor gráfico base (WebGLRenderer, Camera, Scene e Resize listener)
const { scene, camera, renderer, startLoop } = initScene();

// 3. Inicializa o Clock de tempo Capped resiliente a abas inativas
const clock = createClock();

// 4. Inicializa o painel lil-gui e monitor de FPS (stats) se em ambiente DEV
const debug = createDebug(scene, camera);

// 5. Inicializa o orquestrador cósmico (Sol, StarField, órbitas concêntricas e planetas)
const world = createWorld(scene);
window.__WORLD__ = world;
window.__SCENE__ = scene;

// 6. Inicializa o controlador da câmera e gerenciador de scroll cinematográfico
let scrollProgress = 0;
const cameraController = createCameraController(camera, world.planets);

initScrollManager((progress) => {
  scrollProgress = progress;
});

// 7. Inicializa os módulos de UI interativos e projeta rótulos 3D → 2D
const planetLabels = createPlanetLabels(world.planets, camera, renderer);
const planetPanel = initPlanetPanel();
const navigation = initNavigation(world.planets);

// 8. Inicializa a trilha sonora cinemática com Howler e seu respectivo controle de toggle
const audioManager = createAudioManager();
initAudioToggle(audioManager);

import { playTitleAnimation } from './ui/TitleAnimation.js';

// 9. Simulação de carregamento premium do sistema solar (efeito de barra progressiva)
const loaderProgress = { value: 0 };
gsap.to(loaderProgress, {
  value: 1,
  duration: 1.8,
  ease: 'power2.inOut',
  onUpdate: () => {
    loadingScreen.setProgress(loaderProgress.value);
  },
  onComplete: () => {
    loadingScreen.complete();
    renderer.render(scene, camera);
    console.log(`[SOLARIS] Scene fully loaded. Triangles rendered: ${renderer.info.render.triangles}`);
    
    // Inicia a animação cinematográfica do título após carregar as fontes
    document.fonts.ready.then(() => {
      playTitleAnimation();
    });
  }
});

// 10. Inicia o loop WebGL cinematográfico com suporte a callbacks contínuos
startLoop((delta) => {
  // Captura do painel de monitoramento de frames (Stats)
  if (debug && debug.stats) {
    debug.stats.begin();
  }

  // Obtém o delta time limitado do nosso Clock wrapper
  const clockDelta = clock.getDelta();

  // Atualiza o comportamento de rotações, translações e cintilações com base no scroll
  world.update(clockDelta, scrollProgress);

  // Atualiza o movimento suave da câmera na trilha de waypoints do scroll
  cameraController.update(clockDelta, scrollProgress);

  // Atualiza as projeções em tela 2D dos rótulos dos planetas flutuantes
  if (planetLabels) {
    planetLabels.update();
  }

  // Faz o letreiro SOLARIS desaparecer ao iniciar a navegação (scroll)
  const mainTitleContainer = document.getElementById('main-title-container');
  if (mainTitleContainer) {
    // Desvanece rapidamente entre o progresso 0.0 e 0.03
    const titleOpacity = Math.max(0, 1 - (scrollProgress * 35));
    mainTitleContainer.style.opacity = titleOpacity;
  }

  // Renderiza a cena tridimensional sob o ângulo de câmera configurado
  renderer.render(scene, camera);

  // Finaliza o monitoramento do frame atual do Stats
  if (debug && debug.stats) {
    debug.stats.end();
  }
});
