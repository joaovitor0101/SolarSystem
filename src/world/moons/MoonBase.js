import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { generateTexture } from '../../utils/TextureGenerator.js';

class MoonBase {
  constructor(moonData, planetGroup) {
    this.data = moonData;
    this.planetGroup = planetGroup;
    this.mixer = null;

    // NÃO instancia se não implementada
    if (!moonData.implemented) {
      console.log(`[Moon] ${moonData.name} — slot reservado, não implementada`);
      this.active = false;
      return;
    }

    this.active = true;
    this._build();
  }

  _build() {
    const { radius, color, textureStyle, orbitDistance, modelPath } = this.data;

    // Pivot de órbita ao redor do planeta pai
    this.orbitPivot = new THREE.Group();
    this.orbitPivot.name = `moon-orbit-${this.data.id}`;
    this.planetGroup.add(this.orbitPivot);

    // 1. Mesh da lua procedural como fallback inicial
    const texture = generateTexture(textureStyle, color, 256);
    const geometry = new THREE.SphereGeometry(radius, 32, 32);
    const material = new THREE.MeshStandardMaterial({
      map: texture,
      roughness: 0.9,
      metalness: 0.05,
    });
    
    this.proceduralMesh = new THREE.Mesh(geometry, material);
    this.proceduralMesh.name = `${this.data.id}-procedural`;
    this.mesh = this.proceduralMesh;
    this.mesh.position.x = orbitDistance;
    this.orbitPivot.add(this.mesh);

    // 2. Se houver modelPath, carrega o modelo 3D assincronamente e substitui o procedural
    if (modelPath) {
      this._load3DModel(modelPath);
    }

    // Linha de órbita da lua (muito sutil)
    const points = [];
    for (let i = 0; i <= 64; i++) {
      const a = (i / 64) * Math.PI * 2;
      points.push(new THREE.Vector3(
        Math.cos(a) * orbitDistance, 0, Math.sin(a) * orbitDistance
      ));
    }
    const orbitGeo = new THREE.BufferGeometry().setFromPoints(points);
    const orbitMat = new THREE.LineBasicMaterial({
      color: 0xE8EAF6,
      transparent: true,
      opacity: 0.04
    });
    this.orbitLine = new THREE.LineLoop(orbitGeo, orbitMat);
    this.orbitPivot.add(this.orbitLine);
  }

  _load3DModel(modelPath) {
    const loader = new GLTFLoader();
    loader.load(
      modelPath,
      (gltf) => {
        const model = gltf.scene;

        // Centraliza e ajusta a escala com base no diâmetro da lua (radius * 2)
        const box = new THREE.Box3().setFromObject(model);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z);
        
        let scaleFactor = (this.data.radius * 2) / maxDim;
        if (!isFinite(scaleFactor) || scaleFactor <= 0) scaleFactor = 1.0;

        // Desloca o modelo para o centro local
        model.position.copy(center).multiplyScalar(-1);

        const wrapper = new THREE.Group();
        wrapper.name = `${this.data.id}-wrapper`;
        wrapper.add(model);
        wrapper.scale.set(scaleFactor, scaleFactor, scaleFactor);
        
        // Configura iluminação nos materiais
        model.traverse((node) => {
          if (node.isMesh) {
            node.castShadow = false;
            node.receiveShadow = false;
            
            if (node.material) {
              const mats = Array.isArray(node.material) ? node.material : [node.material];
              mats.forEach((mat) => {
                if (mat.isMeshStandardMaterial || mat.isMeshPhysicalMaterial) {
                  mat.roughness = 0.9;
                  mat.metalness = 0.05;
                  mat.needsUpdate = true;
                } else if (mat.isMeshBasicMaterial) {
                  const newMat = new THREE.MeshStandardMaterial({
                    color: mat.color ? mat.color.clone() : new THREE.Color(this.data.color),
                    map: mat.map || null,
                    roughness: 0.9,
                    metalness: 0.05
                  });
                  node.material = newMat;
                  mat.dispose();
                }
              });
            }
          }
        });

        // Suporte para animações embutidas no GLB da lua
        if (gltf.animations && gltf.animations.length > 0) {
          this.mixer = new THREE.AnimationMixer(model);
          gltf.animations.forEach((clip) => {
            this.mixer.clipAction(clip).play();
          });
        }

        // Remove a malha procedural agora que o GLB foi carregado
        if (this.proceduralMesh) {
          this.orbitPivot.remove(this.proceduralMesh);
          this.proceduralMesh.geometry.dispose();
          if (this.proceduralMesh.material.map) this.proceduralMesh.material.map.dispose();
          this.proceduralMesh.material.dispose();
          this.proceduralMesh = null;
        }

        // Posiciona a lua no local da órbita correspondente
        this.mesh = wrapper;
        this.mesh.position.x = this.data.orbitDistance;
        this.orbitPivot.add(this.mesh);

        console.log(`[MoonBase] ✅ Lua "${this.data.name}" (GLB) carregada com sucesso!`);
      },
      undefined,
      (error) => {
        console.warn(`[MoonBase] ❌ Falha ao carregar modelo GLB para ${this.data.name}, mantendo procedural:`, error);
      }
    );
  }

  update(delta, speedMultiplier = 1.0) {
    if (!this.active) return;
    
    // Rotação orbital ao redor do planeta pai
    this.orbitPivot.rotation.y += delta * this.data.orbitSpeed * speedMultiplier * 0.15;
    
    // Rotação axial própria da lua
    if (this.mesh) {
      this.mesh.rotation.y += delta * 0.01;
    }

    if (this.mixer) {
      this.mixer.update(delta);
    }
  }

  dispose() {
    if (!this.active) return;
    
    if (this.proceduralMesh) {
      this.proceduralMesh.geometry.dispose();
      this.proceduralMesh.material.map?.dispose();
      this.proceduralMesh.material.dispose();
    } else if (this.mesh) {
      // Se for o wrapper carregado via GLB
      this.mesh.traverse((node) => {
        if (node.isMesh) {
          node.geometry.dispose();
          if (Array.isArray(node.material)) {
            node.material.forEach(m => m.dispose());
          } else {
            node.material.dispose();
          }
        }
      });
    }
    
    if (this.orbitLine) {
      this.orbitLine.geometry.dispose();
      this.orbitLine.material.dispose();
    }
    
    this.planetGroup.remove(this.orbitPivot);
  }
}

export default MoonBase;
