import * as THREE from 'three';

// Vertex Shader para as partículas da nebulosa
const vertexShader = `
  attribute float aSize;
  attribute float aOpacity;
  attribute vec3 aColor;
  
  uniform float uTime;
  
  varying float vOpacity;
  varying vec3 vColor;
  
  void main() {
    vOpacity = aOpacity;
    vColor = aColor;
    
    // Efeito premium de vento/drift cósmico tridimensional lento e sutil
    vec3 pos = position;
    pos.x += sin(uTime + position.y * 0.01) * 8.0;
    pos.y += cos(uTime + position.x * 0.01) * 5.0;
    pos.z += sin(uTime * 0.5 + position.z * 0.01) * 6.0;
    
    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    
    // Suporte a atenuação de tamanho proporcional à distância da lente (Perspective Size Attenuation)
    gl_PointSize = aSize * (300.0 / -mvPos.z);
    gl_Position = projectionMatrix * mvPos;
  }
`;

// Fragment Shader para desenhar as partículas circulares e esfumadas
const fragmentShader = `
  varying float vOpacity;
  varying vec3 vColor;
  
  void main() {
    // Calcula a distância do centro da partícula (gl_PointCoord vai de 0 a 1)
    float d = distance(gl_PointCoord, vec2(0.5));
    
    // Descarta fragmentos fora do círculo para otimização de sobreposição
    if (d > 0.5) discard;
    
    // Suaviza as bordas da partícula para criar um aspecto esfumado de nuvem (soft particles)
    float alpha = smoothstep(0.5, 0.0, d) * vOpacity;
    
    gl_FragColor = vec4(vColor, alpha);
  }
`;

/**
 * randomNormal — Implementação da Transformada de Box-Muller
 * para gerar distribuições normais/gaussianas de alta fidelidade orgânica.
 */
function randomNormal(mean = 0, stdDev = 1) {
  const u1 = 1 - Math.random(); // Evita log(0)
  const u2 = 1 - Math.random();
  const randStdNormal = Math.sqrt(-2.0 * Math.log(u1)) * Math.sin(2.0 * Math.PI * u2);
  return mean + stdDev * randStdNormal;
}

/**
 * createNebula — Inicializa 3 grandes clusters de poeira cósmica coloridos
 * usando ShaderMaterial com mistura aditiva no fundo da cena.
 */
export function createNebula(scene) {
  const totalCount = 5000;
  
  const positions = new Float32Array(totalCount * 3);
  const sizes = new Float32Array(totalCount);
  const opacities = new Float32Array(totalCount);
  const colors = new Float32Array(totalCount * 3);

  // Definições dos 3 clusters de poeira cósmica
  const clusters = [
    {
      count: 2000,
      center: new THREE.Vector3(-300, 80, -500),
      c1: new THREE.Color('#1A237E'), // Azul profundo
      c2: new THREE.Color('#4A148C'), // Roxo místico
      stdDev: 120                     // Dispersão espacial
    },
    {
      count: 1500,
      center: new THREE.Vector3(400, -100, -600),
      c1: new THREE.Color('#BF360C'), // Laranja de ignição
      c2: new THREE.Color('#FF6F00'), // Amarelo solar
      stdDev: 140
    },
    {
      count: 1500,
      center: new THREE.Vector3(-100, 200, -400),
      c1: new THREE.Color('#006064'), // Ciano escuro
      c2: new THREE.Color('#00838F'), // Turquesa cósmica
      stdDev: 110
    }
  ];

  let index = 0;
  clusters.forEach((cluster) => {
    for (let i = 0; i < cluster.count; i++) {
      // Distribuição Gaussiana nas três direções espaciais
      const x = cluster.center.x + randomNormal(0, cluster.stdDev);
      const y = cluster.center.y + randomNormal(0, cluster.stdDev);
      const z = cluster.center.z + randomNormal(0, cluster.stdDev);

      positions[index * 3] = x;
      positions[index * 3 + 1] = y;
      positions[index * 3 + 2] = z;

      // Tamanho das partículas variando entre 1.5 e 8.0 pixels
      sizes[index] = 1.5 + Math.random() * 6.5;

      // Opacidades super sutis (0.02 a 0.15) para atuar como poeira de fundo sem poluir a cena principal
      opacities[index] = 0.02 + Math.random() * 0.13;

      // Mistura linear aleatória entre as cores primárias do cluster
      const mixedColor = cluster.c1.clone().lerp(cluster.c2, Math.random());
      colors[index * 3] = mixedColor.r;
      colors[index * 3 + 1] = mixedColor.g;
      colors[index * 3 + 2] = mixedColor.b;

      index++;
    }
  });

  // Cria a geometria de atributos
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  geometry.setAttribute('aOpacity', new THREE.BufferAttribute(opacities, 1));
  geometry.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));

  // Instancia os Uniforms do Shader
  const uniforms = {
    uTime: { value: 0.0 }
  };

  // Cria o material customizado de alta fidelidade
  const material = new THREE.ShaderMaterial({
    uniforms: uniforms,
    vertexShader: vertexShader,
    fragmentShader: fragmentShader,
    transparent: true,
    depthWrite: false,            // Impede as partículas de obstruírem umas às outras no canal de profundidade
    blending: THREE.AdditiveBlending // Combina as cores de forma brilhante e realista (efeito de sobreposição de luz)
  });

  // Cria o sistema de pontos
  const points = new THREE.Points(geometry, material);
  scene.add(points);

  return {
    /**
     * Animação de drift espacial lento da poeira.
     */
    update(delta) {
      uniforms.uTime.value += delta * 0.1;
    },
    
    /**
     * Liberação segura de memória.
     */
    dispose() {
      geometry.dispose();
      material.dispose();
      scene.remove(points);
    }
  };
}

export default createNebula;
