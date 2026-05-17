import * as THREE from 'three';

/**
 * PlanetLabel.js — Cria e posiciona rótulos de texto 2D flutuando dinamicamente
 * sobre cada planeta 3D, projetando coordenadas do espaço mundial para pixels de tela.
 */
export function createPlanetLabels(planets, camera, renderer) {
  const container = document.getElementById('planet-labels');
  if (!container) return { update: () => {} };

  // Dicionário de elementos DOM mapeados pelo ID do planeta
  const labelElements = {};

  // Inicializa os rótulos para cada planeta
  planets.forEach((planet) => {
    const data = planet.data;
    
    // 1. Cria o contêiner do rótulo
    const label = document.createElement('div');
    label.className = 'planet-label';
    label.id = `label-${data.id}`;
    label.style.position = 'absolute';
    label.style.transformOrigin = 'center center';
    label.style.pointerEvents = 'none';
    label.style.opacity = '0';
    
    // 2. Adiciona o conteúdo de texto estilizado (apenas o nome, conforme solicitado)
    const nameEl = document.createElement('h3');
    nameEl.className = 'label-name';
    nameEl.textContent = data.nameDisplay;

    label.appendChild(nameEl);

    // 3. Adiciona a linha conectora visual
    const line = document.createElement('div');
    line.className = 'label-line';
    label.appendChild(line);

    // Adiciona ao container geral
    container.appendChild(label);

    // Armazena a referência para atualizações futuras no frame loop
    labelElements[data.id] = {
      element: label,
      planetInstance: planet
    };
  });

  return {
    /**
     * Atualiza a posição de tela e a visibilidade de todos os rótulos
     * com base nas coordenadas tridimensionais vigentes e o ângulo de visualização da câmera.
     */
    update() {
      const clientWidth = renderer.domElement.clientWidth;
      const clientHeight = renderer.domElement.clientHeight;

      planets.forEach((planet) => {
        const id = planet.data.id;
        const entry = labelElements[id];
        if (!entry) return;

        const { element, planetInstance } = entry;

        // 1. Obtém as coordenadas mundiais absolutas (x, y, z) do planeta
        const pos3D = planetInstance.getWorldPosition();

        // 2. Projeta a coordenada 3D usando as matrizes de projeção e visualização da câmera (NDC Space: -1 a 1)
        const pos2D = pos3D.clone().project(camera);

        // 3. Converte as coordenadas NDC para pixels reais na tela do cliente (Screen Space)
        const x = (pos2D.x * 0.5 + 0.5) * clientWidth;
        const y = (-pos2D.y * 0.5 + 0.5) * clientHeight;

        // 4. Calcula a opacidade baseado se está à frente da câmera e próximo do centro óptico
        // Evita ruído visual nas extremidades da tela ou quando os planetas estão atrás do plano da lente
        const distFromCenter = Math.sqrt(pos2D.x ** 2 + pos2D.y ** 2);
        
        // Só exibe se estiver à frente da câmera (z < 1 no NDC do plano de projeção)
        const opacity = pos2D.z < 1 ? Math.max(0, 1 - distFromCenter * 2) : 0;

        // 5. Aplica a transformação de posição em tela e opacidade
        element.style.transform = `translate(-50%, -50%) translate(${x}px, ${y}px)`;
        element.style.opacity = opacity;
      });
    }
  };
}
