import * as THREE from 'three';
import { generateTexture } from '../../utils/TextureGenerator.js';

class MoonBase {
  constructor(moonData, planetGroup) {
    this.data = moonData;
    this.planetGroup = planetGroup;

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
    const { radius, color, textureStyle, orbitDistance } = this.data;

    // Pivot de órbita ao redor do planeta pai
    this.orbitPivot = new THREE.Group();
    this.orbitPivot.name = `moon-orbit-${this.data.id}`;
    this.planetGroup.add(this.orbitPivot);

    // Mesh da lua
    const texture = generateTexture(textureStyle, color, 256);
    const geometry = new THREE.SphereGeometry(radius, 32, 32);
    const material = new THREE.MeshStandardMaterial({
      map: texture,
      roughness: 0.9,
      metalness: 0.05,
    });
    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.position.x = orbitDistance;
    this.orbitPivot.add(this.mesh);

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
      color: 0xE8EAF6, transparent: true, opacity: 0.04
    });
    this.orbitLine = new THREE.LineLoop(orbitGeo, orbitMat);
    this.orbitPivot.add(this.orbitLine);
  }

  update(delta, speedMultiplier = 1.0) {
    if (!this.active) return;
    // orbitSpeed negativo = órbita retrógrada (Tritão de Netuno)
    this.orbitPivot.rotation.y +=
      delta * this.data.orbitSpeed * speedMultiplier * 0.15;
    this.mesh.rotation.y += delta * 0.01;
  }

  dispose() {
    if (!this.active) return;
    this.mesh.geometry.dispose();
    this.mesh.material.map?.dispose();
    this.mesh.material.dispose();
    
    if (this.orbitLine) {
      this.orbitLine.geometry.dispose();
      this.orbitLine.material.dispose();
    }
    
    this.planetGroup.remove(this.orbitPivot);
  }
}

export default MoonBase;
