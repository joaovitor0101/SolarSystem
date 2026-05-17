export const PLANETS_DATA = [
  {
    id: 'mercury',
    name: 'Mercúrio',
    nameDisplay: 'MERCÚRIO',

    // Dados astronômicos (para exibição)
    astronomy: {
      diameter: '4.879 km',
      distanceFromSun: '57.9M km',
      orbitalPeriod: '88 dias',
      moons: 0,
      funFact: 'Menor planeta do Sistema Solar e o mais próximo do Sol.'
    },

    // Aparência 3D
    visual: {
      radius: 0.6,               // tamanho relativo na cena
      color: '#9E9E9E',          // cor base para textura procedural
      emissive: '#1A1A1A',
      roughness: 0.9,
      metalness: 0.1,
      textureStyle: 'rocky',     // instrução para TextureGenerator.js
      hasRings: false,
      ringsConfig: null,
      axialTilt: 0.034,          // graus
      modelPath: '/models/mercury.glb', // Modelo 3D opcional
    },

    // Órbita na cena Three.js
    orbit: {
      distance: 18,              // raio da órbita na cena (unidades Three.js)
      speed: 0.47,               // velocidade orbital (multiplicador)
      selfRotationSpeed: 0.004,  // velocidade de rotação própria
      initialAngle: Math.PI * 0.1,
    },

    // Posição no scroll (0 = início, 1 = fim)
    scrollPosition: 0.1,

    // Dados do PROJETO (a preencher pelo desenvolvedor)
    project: {
      title: 'O Planeta de Ferro',
      category: 'Planeta Rochoso',
      year: 'Descoberto na Antiguidade',
      description: 'Apesar de ser o mais próximo do Sol, Mercúrio não é o mais quente (Vênus ganha). Ele sofre com as maiores variações de temperatura do Sistema Solar, indo de 430°C de dia a -180°C à noite. Sua superfície é coberta por crateras, parecendo-se muito com a nossa Lua.',
      tags: ['Extremo', 'Sem Atmosfera', 'Rochoso'],
      link: 'https://science.nasa.gov/mercury/',
    },

    // FASE 2 — LUAS (slot preparado, não implementado)
    moons: [],
    // Mercúrio não tem luas. Array vazio intencional.
    // Para adicionar luas, ver: src/world/moons/README.md
  },

  {
    id: 'venus',
    name: 'Vênus',
    nameDisplay: 'VÊNUS',
    astronomy: {
      diameter: '12.104 km',
      distanceFromSun: '108.2M km',
      orbitalPeriod: '225 dias',
      moons: 0,
      funFact: 'O planeta mais quente, apesar de não ser o mais próximo do Sol.'
    },
    visual: {
      radius: 1.0,
      color: '#D4A053',
      emissive: '#3D2000',
      roughness: 0.7,
      metalness: 0.0,
      textureStyle: 'cloudy',
      hasRings: false,
      ringsConfig: null,
      axialTilt: 177.4,
      modelPath: '/models/venus.glb',
    },
    orbit: {
      distance: 28,
      speed: 0.35,
      selfRotationSpeed: 0.001,  // Vênus rotaciona muito devagar e ao contrário
      initialAngle: Math.PI * 0.6,
    },
    scrollPosition: 0.2,
    project: {
      title: 'O Gêmeo Infernal',
      category: 'Planeta Rochoso',
      year: 'Descoberto na Antiguidade',
      description: 'Vênus possui uma atmosfera extremamente densa e tóxica, feita de dióxido de carbono com nuvens de ácido sulfúrico. Um forte efeito estufa faz dele o planeta mais quente do Sistema Solar, alcançando quase 475°C na superfície — o suficiente para derreter chumbo. Curiosamente, Vênus gira no sentido oposto (retrogradamente) da maioria dos outros planetas.',
      tags: ['Efeito Estufa', 'Tóxico', 'Quente'],
      link: 'https://science.nasa.gov/venus/',
    },
    moons: [],
  },

  {
    id: 'earth',
    name: 'Terra',
    nameDisplay: 'TERRA',
    astronomy: {
      diameter: '12.756 km',
      distanceFromSun: '149.6M km',
      orbitalPeriod: '365 dias',
      moons: 1,
      funFact: 'O único planeta conhecido com vida.'
    },
    visual: {
      radius: 1.05,
      color: '#1565C0',
      emissive: '#001133',
      roughness: 0.6,
      metalness: 0.1,
      textureStyle: 'ocean',
      hasRings: false,
      ringsConfig: null,
      axialTilt: 23.5,
      modelPath: '/models/earth3d.glb',
    },
    orbit: {
      distance: 38,
      speed: 0.30,
      selfRotationSpeed: 0.008,
      initialAngle: Math.PI * 1.1,
    },
    scrollPosition: 0.3,
    project: {
      title: 'O Pálido Ponto Azul',
      category: 'Planeta Terrestre',
      year: 'O Berço da Vida',
      description: 'O nosso lar é o terceiro planeta a partir do Sol e o único mundo conhecido onde a vida prospera. Cerca de 71% da superfície da Terra é coberta por oceanos de água líquida. Sua atmosfera rica em nitrogênio e oxigênio e seu campo magnético nos protegem da radiação.',
      tags: ['Vida', 'Água Líquida', 'Habitável'],
      link: 'https://science.nasa.gov/earth/',
    },
    // FASE 2 — Lua da Terra
    moons: [
      {
        id: 'luna',
        name: 'Lua',
        radius: 0.27,
        orbitDistance: 3.5,
        orbitSpeed: 0.8,
        color: '#BDBDBD',
        textureStyle: 'rocky',
        implemented: true,  // Habilitado para renderizar
        modelPath: '/models/moon.glb',  // Caminho do modelo GLB da Lua
      }
    ],
  },

  {
    id: 'mars',
    name: 'Marte',
    nameDisplay: 'MARTE',
    astronomy: {
      diameter: '6.792 km',
      distanceFromSun: '227.9M km',
      orbitalPeriod: '687 dias',
      moons: 2,
      funFact: 'Abriga o Olympus Mons, o vulcão mais alto do sistema solar.'
    },
    visual: {
      radius: 0.75,
      color: '#BF360C',
      emissive: '#2D0A00',
      roughness: 0.95,
      metalness: 0.05,
      textureStyle: 'desert',
      hasRings: false,
      ringsConfig: null,
      axialTilt: 25.2,
      modelPath: '/models/mars.glb',
    },
    orbit: {
      distance: 50,
      speed: 0.24,
      selfRotationSpeed: 0.008,
      initialAngle: Math.PI * 1.8,
    },
    scrollPosition: 0.4,
    project: {
      title: 'O Planeta Vermelho',
      category: 'Planeta Rochoso',
      year: 'Descoberto na Antiguidade',
      description: 'Conhecido pela cor avermelhada devido ao óxido de ferro em sua superfície, Marte tem uma atmosfera muito fina (quase totalmente de CO2). É o principal foco da exploração espacial humana e de rovers em busca de sinais de vida antiga.',
      tags: ['Exploração', 'Deserto', 'Gelo polar'],
      link: 'https://science.nasa.gov/mars/',
    },
    // FASE 2 — Luas de Marte
    moons: [
      { id: 'phobos', name: 'Fobos', radius: 0.12, orbitDistance: 2.0,
        orbitSpeed: 2.0, color: '#8D6E63', textureStyle: 'rocky', implemented: false },
      { id: 'deimos', name: 'Deimos', radius: 0.08, orbitDistance: 2.8,
        orbitSpeed: 0.9, color: '#A1887F', textureStyle: 'rocky', implemented: false },
    ],
  },

  {
    id: 'jupiter',
    name: 'Júpiter',
    nameDisplay: 'JÚPITER',
    astronomy: {
      diameter: '142.984 km',
      distanceFromSun: '778.5M km',
      orbitalPeriod: '4.333 dias',
      moons: 95,
      funFact: 'A Grande Mancha Vermelha é uma tempestade com mais de 300 anos.'
    },
    visual: {
      radius: 3.2,
      color: '#D4894A',
      emissive: '#1A0800',
      roughness: 0.5,
      metalness: 0.0,
      textureStyle: 'gaseous-warm',
      hasRings: false,
      ringsConfig: null,
      axialTilt: 3.1,
      modelPath: '/models/jupiter3d.glb',
    },
    orbit: {
      distance: 70,
      speed: 0.13,
      selfRotationSpeed: 0.02,   // Júpiter rotaciona muito rápido
      initialAngle: Math.PI * 0.4,
    },
    scrollPosition: 0.55,
    project: {
      title: 'O Gigante Gasoso',
      category: 'Gigante Gasoso',
      year: 'Descoberto na Antiguidade',
      description: 'O maior planeta do Sistema Solar, Júpiter é composto quase totalmente de hidrogênio e hélio. Sua icônica Grande Mancha Vermelha é uma tempestade anticiclônica gigantesca que dura há centenas de anos. Seu poderoso campo magnético é o maior do Sistema Solar.',
      tags: ['Gigante Gasoso', 'Mancha Vermelha', 'Magnetismo'],
      link: 'https://science.nasa.gov/jupiter/',
    },
    // FASE 2 — Luas Galileanas de Júpiter (as 4 principais)
    moons: [
      { id: 'io', name: 'Io', radius: 0.3, orbitDistance: 4.5,
        orbitSpeed: 1.8, color: '#F9A825', textureStyle: 'volcanic', implemented: false },
      { id: 'europa', name: 'Europa', radius: 0.26, orbitDistance: 5.8,
        orbitSpeed: 1.1, color: '#E0E0E0', textureStyle: 'icy', implemented: false },
      { id: 'ganymede', name: 'Ganimedes', radius: 0.42, orbitDistance: 7.5,
        orbitSpeed: 0.7, color: '#9E9E9E', textureStyle: 'rocky', implemented: false },
      { id: 'callisto', name: 'Calisto', radius: 0.38, orbitDistance: 9.2,
        orbitSpeed: 0.45, color: '#757575', textureStyle: 'rocky', implemented: false },
    ],
  },

  {
    id: 'saturn',
    name: 'Saturno',
    nameDisplay: 'SATURNO',
    astronomy: {
      diameter: '120.536 km',
      distanceFromSun: '1.432M km',
      orbitalPeriod: '10.759 dias',
      moons: 146,
      funFact: 'Tão pouco denso que flutuaria na água.'
    },
    visual: {
      radius: 2.6,
      color: '#C8A96E',
      emissive: '#1A0F00',
      roughness: 0.5,
      metalness: 0.0,
      textureStyle: 'gaseous-pale',
      hasRings: true,
      ringsConfig: {
        innerRadius: 1.2,     // Ajuste típico para imagens de anéis
        outerRadius: 2.2,     // Ajuste típico para proporções reais 
        opacity: 0.9,
        color: '#FFFFFF',
        texturePath: '/models/saturn_ring.png',
        segments: 128,
      },
      axialTilt: 26.7,
      modelPath: '/models/saturn.glb',
    },
    orbit: {
      distance: 92,
      speed: 0.09,
      selfRotationSpeed: 0.018,
      initialAngle: Math.PI * 1.4,
    },
    scrollPosition: 0.68,
    project: {
      title: 'A Joia do Sistema Solar',
      category: 'Gigante Gasoso',
      year: 'Descoberto na Antiguidade',
      description: 'Famoso por seu espetacular e complexo sistema de anéis de gelo e rocha. Saturno é o segundo maior planeta do Sistema Solar e, assim como Júpiter, é um gigante gasoso. Seus ventos atingem velocidades supersônicas em sua atmosfera superior.',
      tags: ['Anéis', 'Gigante Gasoso', 'Luas'],
      link: 'https://science.nasa.gov/saturn/',
    },
    // FASE 2 — Luas de Saturno (principais)
    moons: [
      { id: 'titan', name: 'Titã', radius: 0.4, orbitDistance: 9.0,
        orbitSpeed: 0.35, color: '#FF8F00', textureStyle: 'atmospheric', implemented: false },
      { id: 'enceladus', name: 'Encélado', radius: 0.18, orbitDistance: 6.5,
        orbitSpeed: 0.6, color: '#E3F2FD', textureStyle: 'icy', implemented: false },
      { id: 'rhea', name: 'Reia', radius: 0.2, orbitDistance: 11.0,
        orbitSpeed: 0.25, color: '#BDBDBD', textureStyle: 'rocky', implemented: false },
    ],
  },

  {
    id: 'uranus',
    name: 'Urano',
    nameDisplay: 'URANO',
    astronomy: {
      diameter: '51.118 km',
      distanceFromSun: '2.867M km',
      orbitalPeriod: '30.589 dias',
      moons: 28,
      funFact: 'Rotaciona de lado — eixo inclinado 98° em relação à órbita.'
    },
    visual: {
      radius: 1.8,
      color: '#80DEEA',
      emissive: '#001520',
      roughness: 0.3,
      metalness: 0.1,
      textureStyle: 'gaseous-cyan',
      hasRings: true,
      ringsConfig: {
        innerRadius: 2.4,
        outerRadius: 3.2,
        opacity: 0.35,         // anéis de Urano são finos e escuros
        color: '#546E7A',
        colorSecondary: '#37474F',
        segments: 80,
      },
      axialTilt: 97.8,         // rotaciona "de lado"
      modelPath: '/models/uranus.glb',
    },
    orbit: {
      distance: 115,
      speed: 0.064,
      selfRotationSpeed: 0.014,
      initialAngle: Math.PI * 0.8,
    },
    scrollPosition: 0.80,
    project: {
      title: 'O Gigante de Gelo',
      category: 'Gigante de Gelo',
      year: '1781 (William Herschel)',
      description: 'Urano é um gigante de gelo com uma coloração azul-esverdeada única, causada pelo metano em sua atmosfera. Devido a uma provável colisão colossal no passado, ele orbita o Sol tombado de lado, causando estações extremas que duram mais de 20 anos terrestres cada.',
      tags: ['Gigante de Gelo', 'Tombado', 'Frio'],
      link: 'https://science.nasa.gov/uranus/',
    },
    // FASE 2 — Luas de Urano
    moons: [
      { id: 'miranda', name: 'Miranda', radius: 0.15, orbitDistance: 3.5,
        orbitSpeed: 0.9, color: '#90A4AE', textureStyle: 'rocky', implemented: false },
      { id: 'ariel', name: 'Ariel', radius: 0.2, orbitDistance: 4.5,
        orbitSpeed: 0.65, color: '#B0BEC5', textureStyle: 'icy', implemented: false },
      { id: 'umbriel', name: 'Umbriel', radius: 0.22, orbitDistance: 5.5,
        orbitSpeed: 0.5, color: '#607D8B', textureStyle: 'rocky', implemented: false },
      { id: 'titania', name: 'Titânia', radius: 0.28, orbitDistance: 6.8,
        orbitSpeed: 0.35, color: '#90A4AE', textureStyle: 'rocky', implemented: false },
      { id: 'oberon', name: 'Oberon', radius: 0.27, orbitDistance: 8.0,
        orbitSpeed: 0.27, color: '#78909C', textureStyle: 'rocky', implemented: false },
    ],
  },

  {
    id: 'neptune',
    name: 'Netuno',
    nameDisplay: 'NETUNO',
    astronomy: {
      diameter: '49.528 km',
      distanceFromSun: '4.515M km',
      orbitalPeriod: '59.800 dias',
      moons: 16,
      funFact: 'Ventos de até 2.100 km/h — os mais rápidos do sistema solar.'
    },
    visual: {
      radius: 1.7,
      color: '#1A237E',
      emissive: '#000520',
      roughness: 0.3,
      metalness: 0.15,
      textureStyle: 'gaseous-blue',
      hasRings: false,
      ringsConfig: null,
      axialTilt: 28.3,
      modelPath: '/models/neptune.glb',
    },
    orbit: {
      distance: 135,
      speed: 0.05,
      selfRotationSpeed: 0.016,
      initialAngle: Math.PI * 1.6,
    },
    scrollPosition: 0.93,
    project: {
      title: 'O Planeta dos Ventos',
      category: 'Gigante de Gelo',
      year: '1846',
      description: 'O planeta mais distante do Sol é um mundo escuro, frio e açoitado por ventos supersônicos de até 2.100 km/h. Sendo um gigante de gelo, sua coloração azul vívida vem de componentes atmosféricos. Foi o primeiro planeta descoberto por cálculos matemáticos antes de ser observado telescopicamente.',
      tags: ['Ventos', 'Gigante de Gelo', 'Distante'],
      link: 'https://science.nasa.gov/neptune/',
    },
    // FASE 2 — Luas de Netuno
    moons: [
      { id: 'triton', name: 'Tritão', radius: 0.35, orbitDistance: 5.5,
        orbitSpeed: -0.4, // negativo = órbita retrógrada
        color: '#E0F7FA', textureStyle: 'icy', implemented: false },
      { id: 'nereid', name: 'Nereida', radius: 0.12, orbitDistance: 18.0,
        orbitSpeed: 0.1, color: '#B0BEC5', textureStyle: 'rocky', implemented: false },
    ],
  },
]

// Configuração global do sistema solar na cena
export const SOLAR_SYSTEM_CONFIG = {
  sunRadius: 8,
  sunColor: '#FFF176',
  sunCoronaColor: '#FF8F00',
  orbitLineOpacity: 0.06,
  orbitLineColor: '#E8EAF6',
  ambientLightIntensity: 0.08,  // espaço é escuro
  sunLightIntensity: 2.5,
  cameraFOV: 60,
  cameraNear: 0.1,
  cameraFar: 2000,
  scrollTotalHeight: '3200vh',  // Aumentado de 1800vh para 3200vh para desacelerar o scroll físico
}
