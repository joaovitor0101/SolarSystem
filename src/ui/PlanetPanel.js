import gsap from 'gsap';
import { PLANETS_DATA } from '../data/planets.js';

/**
 * PlanetPanel.js — Controla a exibição e estilização do painel lateral direito de informações dos projetos.
 * Utiliza o GSAP para criar animações premium de entrada, saída e stagger.
 */
export function initPlanetPanel() {
  const panel = document.getElementById('planet-panel');
  const categoryEl = document.getElementById('panel-category');
  const titleEl = document.getElementById('panel-title');
  const descriptionEl = document.getElementById('panel-description');
  const tagsContainer = document.getElementById('panel-tags');
  const linkEl = document.getElementById('panel-link');
  
  // Elementos adicionados para exibição astronômica
  const planetNameEl = document.getElementById('panel-planet-name');
  const moonsEl = document.getElementById('panel-moons');

  if (!panel) return { showPlanet: () => {}, hide: () => {} };

  // Força o painel a iniciar em sua posição oculta (fora da tela)
  gsap.set(panel, { x: '120%', opacity: 0 });

  /**
   * Preenche e exibe o painel de informações de forma animada.
   */
  const showPlanet = (planetData) => {
    if (!planetData) return;

    // 1. Popula as informações textuais do projeto
    categoryEl.textContent = planetData.project.category || 'PROJETO';
    titleEl.textContent = planetData.project.title || 'Sem título';
    descriptionEl.textContent = planetData.project.description || '';
    linkEl.href = planetData.project.link || '#';

    // 2. Popula as tags do projeto (removendo as antigas e criando novas)
    tagsContainer.innerHTML = '';
    if (planetData.project.tags && planetData.project.tags.length > 0) {
      planetData.project.tags.forEach(tag => {
        const span = document.createElement('span');
        span.className = 'panel-tag';
        span.textContent = tag;
        tagsContainer.appendChild(span);
      });
    }

    // 3. Popula a seção de dados astronômicos complementares
    if (planetNameEl && moonsEl) {
      planetNameEl.textContent = `○ ${planetData.nameDisplay}`;
      const moonCount = planetData.astronomy.moons;
      
      if (moonCount === 0) {
        moonsEl.textContent = '◎ Sem luas';
      } else if (moonCount === 1) {
        moonsEl.textContent = '◎ 1 lua';
      } else {
        moonsEl.textContent = `◎ ${moonCount} luas`;
      }
    }

    // 4. Animação de Entrada Cinematográfica com Stagger nos elementos filhos
    panel.classList.remove('panel-hidden');
    
    // Animação do contêiner principal do painel
    gsap.killTweensOf(panel);
    gsap.to(panel, {
      x: '0%',
      opacity: 1,
      duration: 0.7,
      ease: 'power3.out'
    });

    // Animação de stagger (efeito cascata) nos elementos filhos internos do painel
    const children = panel.querySelectorAll('#panel-content > *');
    gsap.killTweensOf(children);
    gsap.fromTo(children, 
      { y: 15, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.5,
        stagger: 0.06,
        ease: 'power3.out',
        delay: 0.1 // aguarda o início do deslize do painel
      }
    );
  };

  /**
   * Oculta o painel lateral com uma saída suave.
   */
  const hide = () => {
    gsap.killTweensOf(panel);
    gsap.to(panel, {
      x: '120%',
      opacity: 0,
      duration: 0.4,
      ease: 'power2.in',
      onComplete: () => {
        panel.classList.add('panel-hidden');
      }
    });
  };

  // Registra o ouvinte global de mudanças de planeta ativo enviado pelo CameraController
  document.addEventListener('planet:active', (e) => {
    const activePlanetId = e.detail.planetId;
    
    if (activePlanetId) {
      const planetData = PLANETS_DATA.find(p => p.id === activePlanetId);
      if (planetData) {
        showPlanet(planetData);
      }
    } else {
      hide();
    }
  });

  return { showPlanet, hide };
}
export default initPlanetPanel;
