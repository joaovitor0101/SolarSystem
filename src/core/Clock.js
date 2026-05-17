import * as THREE from 'three';

/**
 * Clock.js — Wrapper sobre THREE.Clock que centraliza o controle de delta time,
 * protege a animação contra picos no frame rate (Capped Delta) e manipula pausas automáticas.
 */
export function createClock() {
  const clock = new THREE.Clock();
  let elapsed = 0;
  let isPaused = false;

  // Inicia o relógio internamente
  clock.start();

  const getDelta = () => {
    if (isPaused) return 0;
    
    const delta = clock.getDelta();
    // Limita o delta em um máximo de 0.05 segundos (20 FPS mínimos de cálculo)
    // para evitar saltos ou quebra de órbita (spiral of death)
    const cappedDelta = Math.min(delta, 0.05);
    
    elapsed += cappedDelta;
    return cappedDelta;
  };

  const getElapsed = () => {
    return elapsed;
  };

  const pause = () => {
    isPaused = true;
  };

  const resume = () => {
    isPaused = false;
    // Reseta o medidor interno do clock para evitar que o tempo acumulado durante a pausa
    // se converta em um delta gigantesco no próximo frame
    clock.getDelta();
  };

  // Tratamento automático de abas inativas do navegador
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      pause();
    } else {
      resume();
    }
  });

  return { getDelta, getElapsed, pause, resume };
}
