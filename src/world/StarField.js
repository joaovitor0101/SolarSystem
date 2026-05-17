import * as THREE from 'three';

/**
 * StarField.js — Campo de estrelas tridimensional multicamadas.
 * Camada 1: 8000 estrelas distantes e fixas.
 * Camada 2: 2000 estrelas médias com rotação ultralenta.
 * Camada 3: 300 estrelas brilhantes com cintilação (twinkle) de alta performance na GPU.
 */
export function createStarField(scene) {
  // Função utilitária para gerar posições uniformes em uma casca esférica (spherical shell)
  const randomOnSphere = (radius, thickness = 0) => {
    const u = Math.random();
    const v = Math.random();
    const theta = u * 2.0 * Math.PI;
    const phi = Math.acos(2.0 * v - 1.0);
    
    const r = radius + (Math.random() - 0.5) * thickness;
    const x = r * Math.sin(phi) * Math.cos(theta);
    const y = r * Math.sin(phi) * Math.sin(theta);
    const z = r * Math.cos(phi);
    
    return new THREE.Vector3(x, y, z);
  };

  // ==========================================
  // CAMADA 1: Estrelas Fixas Distantes (8000)
  // ==========================================
  const stars1Count = 8000;
  const stars1Geometry = new THREE.BufferGeometry();
  const stars1Positions = new Float32Array(stars1Count * 3);

  for (let i = 0; i < stars1Count; i++) {
    const pos = randomOnSphere(800, 150);
    stars1Positions[i * 3] = pos.x;
    stars1Positions[i * 3 + 1] = pos.y;
    stars1Positions[i * 3 + 2] = pos.z;
  }

  stars1Geometry.setAttribute('position', new THREE.BufferAttribute(stars1Positions, 3));
  const stars1Material = new THREE.PointsMaterial({
    color: 0xE8EAF6, // #E8EAF6
    size: 0.4,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.8,
    depthWrite: false
  });

  const points1 = new THREE.Points(stars1Geometry, stars1Material);
  scene.add(points1);

  // ==========================================
  // CAMADA 2: Estrelas Médias Transladoras (2000)
  // ==========================================
  const stars2Count = 2000;
  const stars2Geometry = new THREE.BufferGeometry();
  const stars2Positions = new Float32Array(stars2Count * 3);

  for (let i = 0; i < stars2Count; i++) {
    const pos = randomOnSphere(400, 80);
    stars2Positions[i * 3] = pos.x;
    stars2Positions[i * 3 + 1] = pos.y;
    stars2Positions[i * 3 + 2] = pos.z;
  }

  stars2Geometry.setAttribute('position', new THREE.BufferAttribute(stars2Positions, 3));
  const stars2Material = new THREE.PointsMaterial({
    color: 0xFFF9C4, // #FFF9C4 (leve tom amarelado estelar)
    size: 0.6,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.9,
    depthWrite: false
  });

  const points2 = new THREE.Points(stars2Geometry, stars2Material);
  scene.add(points2);

  // ==========================================
  // CAMADA 3: Estrelas Próximas Brilhantes (300)
  // ==========================================
  const stars3Count = 300;
  const stars3Geometry = new THREE.BufferGeometry();
  const stars3Positions = new Float32Array(stars3Count * 3);
  const stars3Colors = new Float32Array(stars3Count * 3);
  const stars3Opacities = new Float32Array(stars3Count);
  const stars3Sizes = new Float32Array(stars3Count);

  // Variáveis auxiliares para cintilação individualizada
  const speeds = new Float32Array(stars3Count);
  const phases = new Float32Array(stars3Count);

  for (let i = 0; i < stars3Count; i++) {
    const pos = randomOnSphere(200, 30);
    stars3Positions[i * 3] = pos.x;
    stars3Positions[i * 3 + 1] = pos.y;
    stars3Positions[i * 3 + 2] = pos.z;

    // Gradiente estelar: aleatório entre branco (#FFFFFF) e azul-frio (#80DEEA)
    const isBlue = Math.random() > 0.4;
    if (isBlue) {
      stars3Colors[i * 3] = 0.5 + Math.random() * 0.3;     // R
      stars3Colors[i * 3 + 1] = 0.8 + Math.random() * 0.2; // G
      stars3Colors[i * 3 + 2] = 1.0;                       // B
    } else {
      stars3Colors[i * 3] = 1.0;                           // R
      stars3Colors[i * 3 + 1] = 1.0;                       // G
      stars3Colors[i * 3 + 2] = 1.0;                       // B
    }

    stars3Opacities[i] = 0.2 + Math.random() * 0.8;
    stars3Sizes[i] = 1.0 + Math.random() * 1.5;

    // Frequência (velocidade) e fase aleatória da cintilação
    speeds[i] = 1.5 + Math.random() * 2.5;
    phases[i] = Math.random() * Math.PI * 2;
  }

  stars3Geometry.setAttribute('position', new THREE.BufferAttribute(stars3Positions, 3));
  stars3Geometry.setAttribute('color', new THREE.BufferAttribute(stars3Colors, 3));
  stars3Geometry.setAttribute('aOpacity', new THREE.BufferAttribute(stars3Opacities, 1));
  stars3Geometry.setAttribute('aSize', new THREE.BufferAttribute(stars3Sizes, 1));

  // ShaderMaterial customizado para renderizar partículas perfeitamente redondas e brilhantes
  const stars3Material = new THREE.ShaderMaterial({
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: `
      attribute float aOpacity;
      attribute float aSize;
      varying float vOpacity;
      varying vec3 vColor;
      void main() {
        vOpacity = aOpacity;
        vColor = color;
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        // Atenuação de tamanho com base na distância da câmera
        gl_PointSize = aSize * (300.0 / -mvPosition.z);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      varying float vOpacity;
      varying vec3 vColor;
      void main() {
        // Recorta a forma quadrada do ponto em um círculo suave
        vec2 coord = gl_PointCoord - vec2(0.5);
        if (length(coord) > 0.5) discard;
        
        // Efeito de degradê suave de brilho (soft falloff)
        float glow = 1.0 - (length(coord) * 2.0);
        gl_FragColor = vec4(vColor, vOpacity * glow);
      }
    `
  });

  const points3 = new THREE.Points(stars3Geometry, stars3Material);
  scene.add(points3);

  // ==========================================
  // ANIMAÇÃO E LOOP DE ATUALIZAÇÃO
  // ==========================================
  let time = 0;
  let rollingIndex = 0;

  const update = (delta) => {
    time += delta;

    // Rotação orbital suave de Camada 2 e Camada 3
    points2.rotation.y += delta * 0.001;
    points3.rotation.y += delta * 0.003;

    // Cintilação (Twinkle) - Atualiza apenas 30 estrelas por frame
    // para desempenho ideal na CPU
    const opacityAttr = stars3Geometry.getAttribute('aOpacity');
    for (let i = 0; i < 30; i++) {
      const idx = (rollingIndex + i) % stars3Count;
      const speed = speeds[idx];
      const phase = phases[idx];
      
      // Onda seno calculando o brilho dinâmico temporal
      const newOpacity = 0.2 + 0.8 * Math.abs(Math.sin(time * speed + phase));
      opacityAttr.setX(idx, newOpacity);
    }
    
    opacityAttr.needsUpdate = true;
    rollingIndex = (rollingIndex + 30) % stars3Count;
  };

  const dispose = () => {
    stars1Geometry.dispose();
    stars1Material.dispose();
    scene.remove(points1);

    stars2Geometry.dispose();
    stars2Material.dispose();
    scene.remove(points2);

    stars3Geometry.dispose();
    stars3Material.dispose();
    scene.remove(points3);
  };

  return { update, dispose };
}
