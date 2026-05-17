import gsap from 'gsap';

/**
 * LoadingScreen.js — Controla a animação e o progresso percentual da tela de carregamento.
 * Gerencia o ciclo de vida inicial de carregamento dos recursos WebGL e texturas procedurais.
 */
export function initLoadingScreen() {
  const screen = document.getElementById('loading-screen');
  const progressBar = document.getElementById('loading-progress');
  const percentText = document.getElementById('loading-percent');
  const loadingText = document.getElementById('loading-text');

  if (!screen) return { setProgress: () => {}, complete: () => {} };

  // Garante que o loading comece visível
  gsap.set(screen, { opacity: 1, scale: 1 });
  if (progressBar) progressBar.style.width = '0%';
  if (percentText) percentText.textContent = '0%';

  /**
   * Atualiza o progresso visual da tela de carregamento (v de 0 a 1).
   */
  const setProgress = (v) => {
    const progressPercent = Math.min(Math.max(v, 0), 1);
    const percentage = Math.round(progressPercent * 100);

    // Atualiza a largura da barra física
    if (progressBar) {
      progressBar.style.width = `${percentage}%`;
    }

    // Atualiza a mensagem percentual textual
    if (percentText) {
      percentText.textContent = `${percentage}%`;
    }

    // Mensagens didáticas com base no progresso
    if (loadingText) {
      if (percentage < 30) {
        loadingText.textContent = 'INICIANDO MOTORES GRÁFICOS';
      } else if (percentage < 60) {
        loadingText.textContent = 'CONJURANDO ÓRBITAS CELESTES';
      } else if (percentage < 90) {
        loadingText.textContent = 'PINTANDO TEXTURAS PROCEDURAIS';
      } else {
        loadingText.textContent = 'ESTABILIZANDO SISTEMA SOLAR';
      }
    }
  };

  /**
   * Conclui o carregamento com um efeito cinematográfico de fade-out e escala crescente.
   */
  const complete = () => {
    // Garante que a barra esteja cheia antes de sair
    setProgress(1);

    gsap.killTweensOf(screen);
    gsap.to(screen, {
      opacity: 0,
      scale: 1.05,
      duration: 1.2,
      ease: 'power2.inOut',
      onComplete: () => {
        screen.style.display = 'none';
        
        // Emite um sinal global de que o sistema está pronto e o áudio pode começar
        document.dispatchEvent(new CustomEvent('solaris:ready'));
      }
    });
  };

  return {
    setProgress,
    complete
  };
}

export default initLoadingScreen;
