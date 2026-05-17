import gsap from 'gsap';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import { PLANETS_DATA } from '../data/planets.js';

gsap.registerPlugin(ScrollToPlugin);

/**
 * Navigation.js — Cria e orquestra a barra lateral minimalista de navegação astronômica.
 * Ao clicar em um planeta, ativa o scroll suave de alta fidelidade cinemática.
 */
export function initNavigation(planets) {
  const navContainer = document.getElementById('planet-nav');
  if (!navContainer) return { setActive: () => {} };

  // 1. Limpa o container e popula a estrutura HTML interna
  navContainer.innerHTML = '';

  const titleEl = document.createElement('span');
  titleEl.className = 'nav-title';
  titleEl.textContent = 'SOLARIS';
  navContainer.appendChild(titleEl);

  const navPlanetsContainer = document.createElement('div');
  navPlanetsContainer.className = 'nav-planets';
  navContainer.appendChild(navPlanetsContainer);

  // Dicionário para guardar referências aos botões de navegação por ID
  const navButtons = {};

  // 2. Cria botões dinamicamente para cada planeta
  PLANETS_DATA.forEach((planetData) => {
    const btn = document.createElement('button');
    btn.className = 'nav-planet';
    btn.setAttribute('data-id', planetData.id);

    const dot = document.createElement('span');
    dot.className = 'nav-dot';

    const name = document.createElement('span');
    name.className = 'nav-name';
    name.textContent = planetData.name;

    btn.appendChild(dot);
    btn.appendChild(name);
    navPlanetsContainer.appendChild(btn);

    navButtons[planetData.id] = btn;

    // 3. Adiciona ouvinte de clique para acionar o scroll suave cinemático
    btn.addEventListener('click', () => {
      // Calcula o limite máximo de scroll da viewport para garantir precisão
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const targetScrollY = planetData.scrollPosition * maxScroll;

      // Anima a viewport suavemente com desaceleração cinematográfica
      gsap.killTweensOf(window);
      gsap.to(window, {
        scrollTo: { y: targetScrollY, autoKill: false },
        duration: 1.6,
        ease: 'power3.inOut'
      });
    });
  });

  /**
   * Modifica a classe ativa na interface de navegação.
   */
  const setActive = (planetId) => {
    // Remove classe ativa de todos os botões
    Object.values(navButtons).forEach((btn) => {
      btn.classList.remove('nav-active');
    });

    // Adiciona classe ativa ao botão do planeta focado
    if (planetId && navButtons[planetId]) {
      navButtons[planetId].classList.add('nav-active');
    }
  };

  // 4. Escuta de eventos globais de foco para sincronizar o dot ativo autonomamente
  document.addEventListener('planet:active', (e) => {
    setActive(e.detail.planetId);
  });

  return { setActive };
}

export default initNavigation;
