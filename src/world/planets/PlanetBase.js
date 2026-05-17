import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { generateTexture, generateRingTexture } from '../../utils/TextureGenerator.js';
import MoonBase from '../moons/MoonBase.js';

/**
 * PlanetBase.js — Classe base abstrata para todos os planetas do SOLARIS.
 * Gerencia a física de órbita, rotação axial, anéis concêntricos e ciclo de vida tridimensional.
 */
class PlanetBase {
  constructor(data, scene) {
    this.data = data;
    this.scene = scene;

    // Grupo principal — conterá a malha do planeta, seus anéis e futuras luas
    this.group = new THREE.Group();
    this.group.name = `planet-${data.id}`;

    // Pivot de órbita — rotacionado para transladar o planeta de forma circular ao redor do Sol
    this.orbitPivot = new THREE.Group();
    this.orbitPivot.name = `orbit-${data.id}`;
    this.orbitPivot.rotation.y = data.orbit.initialAngle;
    scene.add(this.orbitPivot);

    // Posiciona o grupo planetário na respectiva distância de órbita
    this.group.position.x = data.orbit.distance;
    this.orbitPivot.add(this.group);

    // Inclinação axial (axial tilt) característica de rotação
    this.group.rotation.z = THREE.MathUtils.degToRad(data.visual.axialTilt);

    // Constrói a geometria e o material de textura do planeta
    this._buildMesh();

    // Constrói os anéis caso o planeta os possua (ex: Saturno, Urano)
    if (data.visual.hasRings) this._buildRings();

    // Slots reservados para Luas (Fase 2)
    this.moons = [];
    this.moonPivots = [];
    if (data.moons && data.moons.length > 0) {
      data.moons.forEach(moonData => this.addMoon(moonData));
    }

    this.isVisible = true;
    this._time = 0;
  }

  /**
   * Constrói a malha (Mesh) da esfera planetária e mapeia a textura procedural gerada.
   * Suporta o carregamento de um modelo 3D GLB se fornecido em modelPath.
   */
  _buildMesh() {
    const { radius, color, emissive, roughness, metalness, textureStyle, modelPath } = this.data.visual;

    // 1. Cria a malha procedural como fallback
    const texture = generateTexture(textureStyle, color);
    const geometry = new THREE.SphereGeometry(radius, 64, 64);
    const material = new THREE.MeshStandardMaterial({
      map: texture,
      emissive: new THREE.Color(emissive),
      emissiveIntensity: 0.15,
      roughness: roughness,
      metalness: metalness
    });

    this.proceduralMesh = new THREE.Mesh(geometry, material);
    this.proceduralMesh.name = `${this.data.id}-procedural`;
    this.proceduralMesh.userData = { planetId: this.data.id, parentPlanet: this };

    this.mesh = this.proceduralMesh;
    this.group.add(this.mesh);

    // 2. Se houver modelPath, carrega o modelo 3D assincronamente e substitui o fallback
    if (modelPath) {
      this._load3DModel(modelPath);
    }
  }

  /**
   * Carrega assincronamente o modelo 3D GLB e substitui a esfera procedural.
   */
  _load3DModel(modelPath) {
    const loader = new GLTFLoader();
    loader.load(
      modelPath,
      (gltf) => {
        this.modelGroup = gltf.scene;

        // Calcula bounding box e o centro do modelo para re-centralizar programaticamente
        const box = new THREE.Box3().setFromObject(this.modelGroup);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z);

        // Log de diagnóstico para debugging de modelos 3D
        console.log(`[PlanetBase] GLB "${this.data.name}" — bbox size: (${size.x.toFixed(2)}, ${size.y.toFixed(2)}, ${size.z.toFixed(2)}), maxDim: ${maxDim.toFixed(2)}, center: (${center.x.toFixed(2)}, ${center.y.toFixed(2)}, ${center.z.toFixed(2)})`);
        
        // Ajusta a escala para bater exatamente com o diâmetro (radius * 2)
        // Proteção contra modelos extremamente grandes ou pequenos
        let scaleFactor = (this.data.visual.radius * 2) / maxDim;
        if (!isFinite(scaleFactor) || scaleFactor <= 0) {
          console.warn(`[PlanetBase] Scale factor inválido (${scaleFactor}) para ${this.data.name}, usando fallback`);
          scaleFactor = 1.0;
        }

        console.log(`[PlanetBase] GLB "${this.data.name}" — scaleFactor: ${scaleFactor.toFixed(6)}, target diameter: ${(this.data.visual.radius * 2).toFixed(2)}`);

        // Criamos um grupo wrapper para centralizar perfeitamente o pivô
        const wrapper = new THREE.Group();
        wrapper.name = `${this.data.id}-wrapper`;
        wrapper.userData = { planetId: this.data.id, parentPlanet: this };

        // Adiciona o modelo ao wrapper e compensa o offset de pivô do modelo original
        wrapper.add(this.modelGroup);
        this.modelGroup.position.copy(center).multiplyScalar(-1);
        
        // Aplica a escala uniforme no wrapper
        wrapper.scale.set(scaleFactor, scaleFactor, scaleFactor);

        // Prepara cada malha filha para interagir corretamente com a iluminação da cena
        let meshCount = 0;
        this.modelGroup.traverse((node) => {
          if (node.isMesh) {
            meshCount++;
            node.castShadow = false;
            node.receiveShadow = false;
            node.userData = { planetId: this.data.id, parentPlanet: this };

            // Garante que os materiais do modelo respondam à iluminação do Sol
            if (node.material) {
              const mats = Array.isArray(node.material) ? node.material : [node.material];
              mats.forEach((mat) => {
                // Se o material for MeshStandardMaterial ou MeshPhysicalMaterial, ajustamos
                if (mat.isMeshStandardMaterial || mat.isMeshPhysicalMaterial) {
                  // Customizações premium exclusivas para a Terra para igualar à imagem de referência
                  if (this.data.id === 'earth') {
                    if (node.name.includes('TERRE')) {
                      mat.metalness = 0.0;  // Remove aspecto cromado/metálico para revelar continentes e oceanos
                      mat.roughness = 0.55; // Rugosidade média para brilho suave e fotorrealista
                      
                      // Super intensidade nas luzes noturnas das cidades!
                      if (mat.emissiveMap) {
                        mat.emissive = new THREE.Color('#ffffff'); // Garante que multiplique as cores originais da textura
                        mat.emissiveIntensity = 4.5; // Faz as cidades brilharem intensamente no lado escuro!
                      }
                    } else if (node.name.includes('NUAGES')) {
                      mat.metalness = 0.0;  // Nuvens não são metálicas
                      mat.roughness = 0.95; // Rugosidade alta para deixar as nuvens foscas, macias e volumosas
                      mat.color = new THREE.Color('#ffffff'); // Força a brancura total das nuvens
                      
                      // Reduz emissão indesejada para as nuvens não brilharem sozinhas no escuro
                      mat.emissive = new THREE.Color('#000000');
                      mat.emissiveIntensity = 0.0;
                    }
                  } else if (this.data.id === 'jupiter') {
                    // Júpiter é um gigante gasoso, suas camadas de nuvens devem ser foscas e sem qualquer reflexo metálico
                    mat.metalness = 0.0;  // Gases não são metálicos!
                    mat.roughness = 0.85; // Rugosidade alta para dar aspecto aveludado de atmosfera gasosa densa
                  } else {
                    // Garante emissivo mínimo para visibilidade no espaço escuro para outros planetas
                    if (!mat.emissive || mat.emissive.getHex() === 0x000000) {
                      mat.emissive = new THREE.Color(this.data.visual.emissive || '#1A1A1A');
                      mat.emissiveIntensity = 0.2;
                    }
                  }
                  mat.needsUpdate = true;
                }
                // Se for MeshBasicMaterial, converte para MeshStandardMaterial para responder à luz
                else if (mat.isMeshBasicMaterial) {
                  const newMat = new THREE.MeshStandardMaterial({
                    color: mat.color ? mat.color.clone() : new THREE.Color(this.data.visual.color),
                    map: mat.map || null,
                    emissive: new THREE.Color(this.data.visual.emissive || '#1A1A1A'),
                    emissiveIntensity: 0.2,
                    roughness: this.data.visual.roughness || 0.8,
                    metalness: this.data.visual.metalness || 0.1,
                  });
                  node.material = newMat;
                  mat.dispose();
                }
              });
            }
          }
        });

        console.log(`[PlanetBase] GLB "${this.data.name}" — ${meshCount} meshes found, materials configured`);

        // ==========================================
        // REPRODUÇÃO DE ANIMAÇÕES DO BLENDER (GLB)
        // ==========================================
        if (gltf.animations && gltf.animations.length > 0) {
          console.log(`[PlanetBase] GLB "${this.data.name}" — Encontradas ${gltf.animations.length} animações! Inicializando AnimationMixer...`);
          this.mixer = new THREE.AnimationMixer(this.modelGroup);
          gltf.animations.forEach((clip) => {
            const action = this.mixer.clipAction(clip);
            action.play();
          });
        }

        // Remove a malha procedural APÓS confirmar que o modelo está pronto
        if (this.proceduralMesh) {
          this.group.remove(this.proceduralMesh);
          this.proceduralMesh.geometry.dispose();
          if (this.proceduralMesh.material.map) this.proceduralMesh.material.map.dispose();
          this.proceduralMesh.material.dispose();
          this.proceduralMesh = null;
        }

        // Substitui a referência mesh principal para as animações e interações
        this.mesh = wrapper;
        this.group.add(this.mesh);

        console.log(`[PlanetBase] ✅ Model GLB loaded and centered successfully for ${this.data.name}`);
      },
      (progress) => {
        if (progress.total > 0) {
          console.log(`[PlanetBase] Loading ${this.data.name}: ${((progress.loaded / progress.total) * 100).toFixed(0)}%`);
        }
      },
      (error) => {
        console.warn(`[PlanetBase] ❌ Failed to load 3D model for ${this.data.name}, keeping procedural:`, error);
      }
    );
  }

  /**
   * Cria os anéis planos do planeta e corrige o mapeamento de coordenadas UV de textura radial.
   */
  _buildRings() {
    const cfg = this.data.visual.ringsConfig;
    const { radius } = this.data.visual;

    const innerR = radius * cfg.innerRadius;
    const outerR = radius * cfg.outerRadius;
    const geometry = new THREE.RingGeometry(innerR, outerR, cfg.segments, 4);

    // Corrige os UVs nativos do RingGeometry para mapear a textura horizontal de forma radial pura
    const pos = geometry.attributes.position;
    const uv = geometry.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const dist = Math.sqrt(x * x + z * z);
      const t = (dist - innerR) / (outerR - innerR);
      uv.setXY(i, t, 0.5);
    }

    // Verifica se há uma textura de imagem definida no config (ex: anéis reais)
    let ringTexture;
    let material;

    if (cfg.texturePath) {
      // Carrega a textura fotográfica do anel
      ringTexture = new THREE.TextureLoader().load(cfg.texturePath);
      // Ajuste de rotação para UV mapeado radialmente
      ringTexture.rotation = Math.PI / 2;

      // Material Standard reage à luz (sombras, brilho), tornando o anel mais realista do que uma "imagem chapada"
      material = new THREE.MeshStandardMaterial({
        map: ringTexture,
        alphaMap: ringTexture, // Usa a própria imagem como mapa de transparência
        color: new THREE.Color(cfg.color || '#FFFFFF'),
        side: THREE.DoubleSide,
        transparent: true,
        opacity: cfg.opacity,
        depthWrite: false, // evita artefatos de fatiamento
        roughness: 0.8,
        metalness: 0.1
      });
    } else {
      // Gera a textura concêntrica dos anéis proceduralmente (fallback)
      ringTexture = generateRingTexture(cfg);
      material = new THREE.MeshBasicMaterial({
        map: ringTexture,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: cfg.opacity,
        depthWrite: false 
      });
    }

    this.rings = new THREE.Mesh(geometry, material);
    // Gira o anel de pé para o plano horizontal orbital
    this.rings.rotation.x = Math.PI / 2;

    this.group.add(this.rings);
  }

  /**
   * Chamado em cada frame pelo loop do World.js para animar as órbitas e rotações.
   */
  update(delta, globalSpeedMultiplier = 1.0) {
    this._time += delta;

    // Translação orbital (o pivot gira em torno do Sol)
    // Reduzido em 0.1 de fator de escala para que os planetas orbitem em velocidades elegantes
    this.orbitPivot.rotation.y += delta * this.data.orbit.speed * globalSpeedMultiplier * 0.1;

    // Rotação axial própria do corpo planetário via código
    this.mesh.rotation.y += delta * this.data.orbit.selfRotationSpeed * globalSpeedMultiplier;

    // Atualiza animações embutidas do Blender (se houver)
    if (this.mixer) {
      this.mixer.update(delta * globalSpeedMultiplier);
    }

    // LUAS — ativas quando implemented: true em planets.js
    this.moons.forEach(moon => moon.update(delta, globalSpeedMultiplier));
  }

  addMoon(moonData) {
    const moon = new MoonBase(moonData, this.group);
    this.moons.push(moon);
    return moon;
  }

  /**
   * Retorna a posição mundial absoluta (Vector3) atual do planeta na cena 3D.
   */
  getWorldPosition() {
    const pos = new THREE.Vector3();
    this.mesh.getWorldPosition(pos);
    return pos;
  }

  /**
   * Liberação segura de memória para remoção do planeta sem gerar vazamento (memory leak).
   */
  dispose() {
    this.moons.forEach(moon => moon.dispose());

    // Libera recursos da malha procedural se ela existir
    if (this.proceduralMesh) {
      this.proceduralMesh.geometry.dispose();
      if (this.proceduralMesh.material.map) this.proceduralMesh.material.map.dispose();
      this.proceduralMesh.material.dispose();
    }

    // Libera recursos do modelo 3D carregado se ele existir
    if (this.modelGroup) {
      this.modelGroup.traverse((node) => {
        if (node.isMesh) {
          node.geometry.dispose();
          if (node.material) {
            if (Array.isArray(node.material)) {
              node.material.forEach(mat => {
                if (mat.map) mat.map.dispose();
                mat.dispose();
              });
            } else {
              if (node.material.map) node.material.map.dispose();
              node.material.dispose();
            }
          }
        }
      });
    }

    // Contingência para mesh principal caso não coberta pelos anteriores
    if (this.mesh && this.mesh !== this.proceduralMesh && this.mesh !== this.modelGroup) {
      if (this.mesh.geometry) this.mesh.geometry.dispose();
      if (this.mesh.material) {
        if (Array.isArray(this.mesh.material)) {
          this.mesh.material.forEach(mat => {
            if (mat.map) mat.map.dispose();
            mat.dispose();
          });
        } else {
          if (this.mesh.material.map) this.mesh.material.map.dispose();
          this.mesh.material.dispose();
        }
      }
    }

    if (this.rings) {
      this.rings.geometry.dispose();
      if (this.rings.material.map) this.rings.material.map.dispose();
      this.rings.material.dispose();
    }

    this.scene.remove(this.orbitPivot);
  }
}

export default PlanetBase;
