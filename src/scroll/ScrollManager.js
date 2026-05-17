import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SCROLL_CONFIG } from './ScrollConfig.js';

gsap.registerPlugin(ScrollTrigger);

// Cria o espaço de scroll na página
function createScrollSpace() {
  let spacer = document.getElementById('scroll-space');
  if (!spacer) {
    spacer = document.createElement('div');
    spacer.id = 'scroll-space';
    spacer.style.cssText = `
      position: relative;
      height: ${SCROLL_CONFIG.totalHeight};
      width: 100%;
      pointer-events: none;
    `;
    document.body.appendChild(spacer);
  }
  return spacer;
}

/**
 * Inicializa o gerenciador de Scroll do SOLARIS.
 * Cria o spacer dinâmico e registra os gatilhos ScrollTrigger de progresso e snap de waypoint.
 */
export function initScrollManager(onProgress) {
  createScrollSpace();
  
  // Rastreia e reporta o progresso de rolagem contínua
  const progressTrigger = ScrollTrigger.create({
    trigger: '#scroll-space',
    start: 'top top',
    end: 'bottom bottom',
    onUpdate: (self) => {
      onProgress(self.progress); // reporta progresso normalizado 0 → 1
    }
  });

  // Aplica o snap suave automático quando o usuário parar de rolar perto de um planeta
  const snapTrigger = ScrollTrigger.create({
    trigger: '#scroll-space',
    start: 'top top',
    end: 'bottom bottom',
    snap: {
      snapTo: SCROLL_CONFIG.waypoints.map(w => w.scrollPosition),
      duration: { min: 0.8, max: 2.0 },
      delay: 0.4,
      ease: 'power2.inOut',
    }
  });

  return {
    destroy: () => {
      progressTrigger.kill();
      snapTrigger.kill();
      const spacer = document.getElementById('scroll-space');
      if (spacer && spacer.parentNode) {
        spacer.parentNode.removeChild(spacer);
      }
    }
  };
}
