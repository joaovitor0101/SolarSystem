import gsap from 'gsap';

export function playTitleAnimation() {
  const titleLetters = document.querySelectorAll('.title-letters span');
  const titleLeftLine = document.querySelector('.title-line-left');
  const titleRightLine = document.querySelector('.title-line-right');
  const mainTitle = document.getElementById('main-title');

  if (!titleLetters.length || !mainTitle) return;

  // Verifica preferência de movimento reduzido
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion) {
    // Aparição instantânea sem movimento
    gsap.set(titleLetters, { opacity: 1, letterSpacing: '0.25em' });
    gsap.set([titleLeftLine, titleRightLine], { width: 60, opacity: 1 });
    return;
  }

  // Setup inicial (GSAP FromTo garante o estado)
  gsap.set(titleLetters, {
    opacity: 0,
    y: -20,
    filter: 'blur(8px)',
    letterSpacing: '0.5em'
  });

  // PASSO 1 já ocorreu via delay implícito, vamos direto para o PASSO 2
  // Delay inicial de 0.6s (Silêncio inicial)
  const masterTimeline = gsap.timeline({ delay: 0.6 });

  // PASSO 2 — Aparição letra por letra (0.6s a 2.2s aprox, com staggers)
  masterTimeline.to(titleLetters, {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    duration: 0.7,
    ease: 'power3.out',
    stagger: 0.08
  });

  // PASSO 3 — Brilho pós-aparição
  masterTimeline.to(mainTitle, {
    textShadow: '0 0 40px rgba(255,200,100,0.6), 0 0 80px rgba(255,150,50,0.3)',
    duration: 0.4,
    ease: 'power2.out',
    yoyo: true,
    repeat: 1
  }, '+=0.1');

  // PASSO 4 — Estabilização e letter-spacing final
  masterTimeline.to(titleLetters, {
    letterSpacing: '0.25em',
    duration: 0.8,
    ease: 'power1.inOut'
  }, '-=0.4');

  // EFEITO EXTRA — Linhas decorativas (após estabilizar)
  masterTimeline.fromTo([titleLeftLine, titleRightLine], 
    { width: 0, opacity: 0 },
    { width: 60, opacity: 1, duration: 0.8, ease: 'power2.out' },
    '-=0.4'
  );
}
