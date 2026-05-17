import { Howl } from 'howler';

const AUDIO_CONFIG = {
  src: ['/audio/ambient.mp3'],
  loop: true,
  volume: 0,           // Começa mudo para fade in suave
  targetVolume: 0.35,
  fadeDuration: 3000,  // ms
  html5: true,         // Streaming dinâmico de áudio
};

/**
 * createAudioManager — Cria e gerencia a reprodução da música ambiente cósmica,
 * contornando de forma limpa as restrições de autoplay e aplicando transições.
 * Conta com um sintetizador generativo nativo em Web Audio API caso o arquivo físico MP3 não exista.
 */
export function createAudioManager() {
  let isPlaying = false;
  let useSynthFallback = false;
  let audioCtx = null;
  let synthNode = null;

  const sound = new Howl({
    src: AUDIO_CONFIG.src,
    loop: true,
    volume: 0,
    html5: true,
    onload: () => {
      console.log('[Audio] Ambient loaded successfully');
      useSynthFallback = false;
    },
    onloaderror: (id, err) => {
      console.warn('[Audio] Failed to load ambient.mp3. Activating gorgeous Web Audio API synth fallback...', err);
      // Ativa o fallback resiliente generativo
      useSynthFallback = true;
      // Se já devia estar tocando por interação prévia, inicializa o sintetizador imediatamente
      if (isPlaying) {
        startCosmicSynth();
      }
    },
  });

  /**
   * startCosmicSynth — Gera um drone cósmico analógico em tempo real
   * usando múltiplos osciladores desafinados, LFOs e filtros passa-baixas.
   */
  const startCosmicSynth = () => {
    if (synthNode) return;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AudioContext();
      
      // Frequências fundamentais do acorde cósmico de C maior/menor (C2, G2, C3, G3)
      const freqs = [65.41, 98.00, 130.81, 196.00]; 
      const oscs = [];
      
      const masterGain = audioCtx.createGain();
      masterGain.gain.setValueAtTime(0, audioCtx.currentTime);
      
      // Filtro passa-baixa quente analógico para simular o vácuo espacial profundo
      const filter = audioCtx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(180, audioCtx.currentTime);
      filter.Q.setValueAtTime(1.5, audioCtx.currentTime);
      
      freqs.forEach((f) => {
        const osc = audioCtx.createOscillator();
        osc.type = 'sine';
        // Pequena desafinação orgânica para criar um efeito de Chorus analógico natural
        osc.frequency.setValueAtTime(f + (Math.random() - 0.5) * 0.8, audioCtx.currentTime);
        
        const oscGain = audioCtx.createGain();
        oscGain.gain.setValueAtTime(0.06, audioCtx.currentTime);
        
        // LFO individual para modular lentamente o volume do oscilador (efeito de respiração cósmica)
        const lfo = audioCtx.createOscillator();
        lfo.frequency.setValueAtTime(0.02 + Math.random() * 0.04, audioCtx.currentTime);
        const lfoGain = audioCtx.createGain();
        lfoGain.gain.setValueAtTime(0.03, audioCtx.currentTime);
        
        lfo.connect(lfoGain);
        lfoGain.connect(oscGain.gain);
        
        osc.connect(oscGain);
        oscGain.connect(filter);
        
        lfo.start();
        osc.start();
        oscs.push({ osc, lfo });
      });
      
      // LFO global para modular lentamente o corte de frequência do filtro (ondas de energia solar)
      const filterLfo = audioCtx.createOscillator();
      filterLfo.frequency.setValueAtTime(0.035, audioCtx.currentTime);
      const filterLfoGain = audioCtx.createGain();
      filterLfoGain.gain.setValueAtTime(50, audioCtx.currentTime); // flutuação de +/- 50Hz
      
      filterLfo.connect(filterLfoGain);
      filterLfoGain.connect(filter.frequency);
      filterLfo.start();
      
      filter.connect(masterGain);
      masterGain.connect(audioCtx.destination);
      
      // Fade-in suave de 3 segundos
      masterGain.gain.linearRampToValueAtTime(0.20, audioCtx.currentTime + 3.0);
      
      synthNode = {
        oscs,
        filterLfo,
        masterGain,
        stop: () => {
          // Fade-out suave
          masterGain.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.8);
          setTimeout(() => {
            try {
              oscs.forEach(o => { o.osc.stop(); o.lfo.stop(); });
              filterLfo.stop();
              audioCtx.close();
            } catch (err) {}
            synthNode = null;
            audioCtx = null;
          }, 850);
        }
      };
      console.log('[Audio] Cosmic synthesizer initialized successfully');
    } catch (e) {
      console.error('[Audio] Failed to initialize cosmic synth:', e);
    }
  };

  const play = () => {
    if (!isPlaying) {
      isPlaying = true;
      if (useSynthFallback) {
        startCosmicSynth();
      } else {
        sound.play();
        sound.fade(sound.volume(), AUDIO_CONFIG.targetVolume, AUDIO_CONFIG.fadeDuration);
      }
    }
  };

  const pause = () => {
    if (isPlaying) {
      isPlaying = false;
      if (useSynthFallback) {
        if (synthNode) {
          synthNode.stop();
        }
      } else {
        sound.fade(sound.volume(), 0, 800);
        setTimeout(() => {
          // Verifica se não voltou a dar play no meio tempo
          if (!isPlaying) {
            sound.pause();
          }
        }, 800);
      }
    }
  };

  const toggle = () => {
    if (isPlaying) {
      pause();
    } else {
      play();
    }
  };

  const setVolume = (v) => {
    if (!useSynthFallback) {
      sound.volume(v);
    } else if (synthNode) {
      synthNode.masterGain.gain.setValueAtTime(v * 0.6, audioCtx.currentTime);
    }
  };

  const dispose = () => {
    sound.unload();
    if (synthNode) {
      synthNode.stop();
    }
  };

  // 1. Iniciar áudio apenas após a primeira interação real do usuário (política de navegadores)
  const startOnInteraction = () => {
    play();
    // Emite um evento global opcional para atualizar qualquer indicador visual de som ativo
    document.dispatchEvent(new CustomEvent('audio:started'));
    
    window.removeEventListener('scroll', startOnInteraction);
    window.removeEventListener('click', startOnInteraction);
  };

  window.addEventListener('scroll', startOnInteraction, { once: true });
  window.addEventListener('click', startOnInteraction, { once: true });

  return {
    play,
    pause,
    toggle,
    setVolume,
    dispose,
    getIsPlaying: () => isPlaying
  };
}

export default createAudioManager;
