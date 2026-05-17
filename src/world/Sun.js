import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { SOLAR_SYSTEM_CONFIG } from '../data/planets.js';

/**
 * Sun.js — Configura o Sol central, incluindo sua geometria de esfera, 
 * ShaderMaterial customizado para granulações e erupções procedurais,
 * corona solar (halo) gerada via canvas dinâmico, e a luz PointLight primária.
 */
export function createSun(scene) {
  const sunRadius = SOLAR_SYSTEM_CONFIG.sunRadius || 8;

  // Grupo principal para o sol
  const mesh = new THREE.Group();
  scene.add(mesh);
  
  // 1. Geometria da Esfera Solar (Fallback Procedural)
  const geometry = new THREE.SphereGeometry(sunRadius, 64, 64);

  // 2. Uniforms dinâmicos enviados para o Shader da GPU
  const uniforms = {
    uTime: { value: 0.0 }
  };

  // 3. ShaderMaterial customizado para a superfície estelar
  const material = new THREE.ShaderMaterial({
    uniforms: uniforms,
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vPosition;
      void main() {
        vNormal = normalize(normalMatrix * normal);
        vPosition = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      varying vec3 vNormal;
      varying vec3 vPosition;

      // Hash de 3 componentes para granulação procedural
      float hash(vec3 p) {
        p = fract(p * 0.3183099 + .1);
        p *= 17.0;
        return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
      }

      // Ruído simplex/fbm simplificado tridimensional
      float noise(vec3 x) {
        vec3 i = floor(x);
        vec3 f = fract(x);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
                       mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
                   mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
                       mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
      }

      void main() {
        // Distância relativa ao raio do Sol (8.0)
        float dist = length(vPosition) / 8.0;

        // Oscilação de pulsação suave de brilho de +/- 5%
        float pulse = 1.0 + 0.05 * sin(uTime * 2.0);

        // Granulação e fluxo térmico da superfície solar
        vec3 noisePos = vPosition * 0.45 + vec3(0.0, uTime * 0.2, 0.0);
        float n = noise(noisePos);

        // Combinação de distância esférica radial com ruído
        float intensity = smoothstep(0.0, 1.0, dist) + 0.15 * n;
        intensity = clamp(intensity, 0.0, 1.0);

        // Paleta degradê de calor do SOLARIS
        vec3 colorCenter = vec3(1.0, 0.98, 0.77);  // #FFF9C4 (quase branco)
        vec3 colorMedial = vec3(1.0, 0.84, 0.31);  // #FFD54F (amarelo solar)
        vec3 colorEdge = vec3(1.0, 0.43, 0.0);    // #FF6F00 (laranja de borda)

        vec3 color = mix(colorCenter, colorMedial, smoothstep(0.0, 0.5, intensity));
        color = mix(color, colorEdge, smoothstep(0.5, 1.0, intensity));

        // Efeito Fresnel para o brilho atmosférico tangente à curvatura
        float fresnel = pow(1.0 - max(dot(vNormal, vec3(0.0, 0.0, 1.0)), 0.0), 3.5);
        color += colorEdge * fresnel * 1.5;

        color *= pulse;
        gl_FragColor = vec4(color, 1.0);
      }
    `
  });

  let proceduralSun = new THREE.Mesh(geometry, material);
  mesh.add(proceduralSun);

  let sunMixer = null;

  // Carrega o modelo 3D do Sol
  const loader = new GLTFLoader();
  loader.load('/models/sun3d.glb', (gltf) => {
    const sunModel = gltf.scene;

    // Centraliza e ajusta a escala
    const box = new THREE.Box3().setFromObject(sunModel);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z);
    
    let scaleFactor = (sunRadius * 2) / maxDim;
    if (!isFinite(scaleFactor) || scaleFactor <= 0) scaleFactor = 1.0;

    sunModel.position.copy(center).multiplyScalar(-1);
    
    const wrapper = new THREE.Group();
    wrapper.add(sunModel);
    wrapper.scale.set(scaleFactor, scaleFactor, scaleFactor);

    // Reproduz animações (ex: rotações embutidas)
    if (gltf.animations && gltf.animations.length > 0) {
      console.log(`[Sun] Encontradas ${gltf.animations.length} animações no Sol!`);
      sunMixer = new THREE.AnimationMixer(sunModel);
      gltf.animations.forEach((clip) => {
        sunMixer.clipAction(clip).play();
      });
    }

    // Configura os materiais para garantir que o sol seja iluminado e emissivo
    sunModel.traverse((node) => {
      if (node.isMesh && node.material) {
        node.castShadow = false;
        node.receiveShadow = false;
        const mats = Array.isArray(node.material) ? node.material : [node.material];
        mats.forEach(mat => {
          if (mat.isMeshStandardMaterial || mat.isMeshPhysicalMaterial) {
            mat.metalness = 0.0; // Estrelas não são metálicas!
            mat.roughness = 0.5;
            mat.emissive = new THREE.Color(SOLAR_SYSTEM_CONFIG.sunColor || '#FFF176');
            mat.emissiveIntensity = 2.0; // Brilho emissivo glorioso de estrela!
            mat.needsUpdate = true;
          } else if (mat.isMeshBasicMaterial) {
             const newMat = new THREE.MeshStandardMaterial({
                color: mat.color ? mat.color.clone() : new THREE.Color(SOLAR_SYSTEM_CONFIG.sunColor),
                map: mat.map || null,
                emissive: new THREE.Color(SOLAR_SYSTEM_CONFIG.sunColor),
                emissiveIntensity: 2.0, // Alta intensidade de emissão
                metalness: 0.0,
                roughness: 0.5
             });
             node.material = newMat;
             mat.dispose();
          }
        });
      }
    });

    // Remove o sol procedural (fallback)
    if (proceduralSun) {
      mesh.remove(proceduralSun);
      proceduralSun.geometry.dispose();
      proceduralSun.material.dispose();
      proceduralSun = null;
    }

    mesh.add(wrapper);
    console.log('[Sun] ✅ Modelo GLB do Sol carregado com sucesso!');
  }, undefined, (error) => {
    console.warn('[Sun] ❌ Falha ao carregar sun3d.glb, usando sol procedural:', error);
  });
  // 4. Luz Solar Centralizada (PointLight primária do sistema)
  const lightIntensity = SOLAR_SYSTEM_CONFIG.sunLightIntensity || 2.5;
  const sunLight = new THREE.PointLight(0xFFF9C4, lightIntensity, 1500);
  sunLight.position.set(0, 0, 0);
  scene.add(sunLight);

  // 5. Luz Ambiente Global — garante que o lado escuro dos planetas nunca fique 100% preto
  // Sem isso, os planetas vistos "contra a luz" (contraluz) ficam invisíveis como silhuetas
  const ambientIntensity = SOLAR_SYSTEM_CONFIG.ambientLightIntensity || 0.08;
  const ambientLight = new THREE.AmbientLight(0xE8EAF6, ambientIntensity + 0.12);
  scene.add(ambientLight);

  // 6. Luz Hemisférica — simula iluminação indireta do espaço profundo
  // Céu azulado sutil + reflexo quente do Sol para dar tridimensionalidade
  const hemiLight = new THREE.HemisphereLight(0x4A6FA5, 0x2D1B00, 0.18);
  scene.add(hemiLight);

  // 5. Corona (Halo brilhante translúcido) via Sprite procedural
  const generateCoronaTexture = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    const gradient = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    gradient.addColorStop(0.0, 'rgba(255, 143, 0, 1.0)');    // #FF8F00
    gradient.addColorStop(0.2, 'rgba(255, 111, 0, 0.75)');
    gradient.addColorStop(0.4, 'rgba(255, 80, 0, 0.35)');
    gradient.addColorStop(0.7, 'rgba(255, 60, 0, 0.1)');
    gradient.addColorStop(1.0, 'rgba(0, 0, 0, 0.0)');

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 256, 256);

    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
  };

  const coronaMap = generateCoronaTexture();
  const coronaMaterial = new THREE.SpriteMaterial({
    map: coronaMap,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });

  const coronaSprite = new THREE.Sprite(coronaMaterial);
  // Escala baseada no raio de 24 (diâmetro = 48)
  coronaSprite.scale.set(48, 48, 1);
  mesh.add(coronaSprite);

  // 6. Atualização do Sol
  const update = (delta) => {
    // Alimenta o shader dinâmico na GPU
    uniforms.uTime.value += delta;
    
    // Rotação axial lenta
    mesh.rotation.y += delta * 0.02;

    if (sunMixer) {
      sunMixer.update(delta);
    }
  };

  const dispose = () => {
    geometry.dispose();
    material.dispose();
    coronaMaterial.dispose();
    coronaMap.dispose();
    mesh.remove(coronaSprite);
    scene.remove(mesh);
    scene.remove(sunLight);
    scene.remove(ambientLight);
    scene.remove(hemiLight);
  };

  return { mesh, update, dispose };
}
