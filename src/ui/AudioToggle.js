/**
 * AudioToggle.js — Controla a interação e o estado visual do botão de controle de áudio.
 * Injeta um SVG flexível e altera sua visibilidade baseando-se em classes de estilo.
 */
export function initAudioToggle(audioManager) {
  const button = document.getElementById('audio-toggle');
  if (!button) return;

  // Injeta o ícone SVG cinemático unificado que gerencia as ondas e a linha de mudo
  button.innerHTML = `
    <svg viewBox="0 0 24 24" width="16" height="16">
      <!-- Alto-falante principal -->
      <path d="M11 5L6 9H2v6h4l5 4V5z" />
      
      <!-- Ondas sonoras (exibidas quando ligado) -->
      <path class="audio-wave wave-soft" d="M15.54 8.46a5 5 0 0 1 0 7.07" />
      <path class="audio-wave wave-loud" d="M19.07 4.93a10 10 0 0 1 0 14.14" />
      
      <!-- Linhas cruzadas (exibidas quando mutado) -->
      <line class="audio-mute-line line-1" x1="23" y1="9" x2="17" y2="15" />
      <line class="audio-mute-line line-2" x1="17" y1="9" x2="23" y2="15" />
    </svg>
  `;

  // Estado visual padrão no carregamento (mutado)
  button.classList.add('muted');

  // Ao clicar, alterna o estado no AudioManager e atualiza a classe
  button.addEventListener('click', (e) => {
    e.stopPropagation();
    audioManager.toggle();
    
    // Atualiza a classe de acordo com o estado do som
    button.classList.toggle('muted');
  });

  // Ouvinte global para sincronizar caso a reprodução inicie por interação com a página (primeiro scroll/click)
  document.addEventListener('audio:started', () => {
    button.classList.remove('muted');
  });
}

export default initAudioToggle;
