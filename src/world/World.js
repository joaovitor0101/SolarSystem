import * as THREE from 'three';
import { createSun } from './Sun.js';
import { createStarField } from './StarField.js';
import { createNebula } from './Nebula.js';
import { PLANETS_DATA } from '../data/planets.js';

// Importa todas as subclasses de planetas ativos
import Mercury from './planets/Mercury.js';
import Venus from './planets/Venus.js';
import Earth from './planets/Earth.js';
import Mars from './planets/Mars.js';
import Jupiter from './planets/Jupiter.js';
import Saturn from './planets/Saturn.js';
import Uranus from './planets/Uranus.js';
import Neptune from './planets/Neptune.js';

/**
 * World.js — Orquestrador do universo 3D do SOLARIS.
 * Inicializa o Sol, o campo estelar (StarField) e gera as instâncias dos planetas ativos e órbitas.
 */
export function createWorld(scene) {
  // 1. Inicializa o Sol
  const sun = createSun(scene);

  // 2. Inicializa o Campo de Estrelas
  const starField = createStarField(scene);

  // 3. Inicializa as Nebulosas (partículas volumétricas com shaders customizados)
  const nebula = createNebula(scene);

  // 3. Desenha as linhas orbitais discretas de cada planeta
  const orbitLines = [];
  const createOrbitLines = (targetScene, planetsData) => {
    planetsData.forEach((planet) => {
      const points = [];
      const segments = 128; // Define a suavidade circular da linha de órbita

      for (let i = 0; i <= segments; i++) {
        const angle = (i / segments) * Math.PI * 2;
        points.push(new THREE.Vector3(
          Math.cos(angle) * planet.orbit.distance,
          0,
          Math.sin(angle) * planet.orbit.distance
        ));
      }

      const geometry = new THREE.BufferGeometry().setFromPoints(points);
      const material = new THREE.LineBasicMaterial({
        color: 0xE8EAF6, // #E8EAF6
        transparent: true,
        opacity: 0.06,
        depthWrite: false
      });

      const orbitLine = new THREE.LineLoop(geometry, material);
      targetScene.add(orbitLine);
      orbitLines.push(orbitLine);
    });
  };

  createOrbitLines(scene, PLANETS_DATA);

  // 4. Instancia todos os 8 planetas ativos no sistema solar
  const planetClasses = [Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, Neptune];
  const planets = planetClasses.map((PlanetClass) => new PlanetClass(scene));

  // 5. Função de Atualização Global do Universo
  const update = (delta, scrollProgress = 0) => {
    // Multiplica o delta pela velocidade de depuração geral definida na GUI (se houver)
    const globalSpeed = scene.userData.globalSpeed !== undefined ? scene.userData.globalSpeed : 1.0;
    const adjustedDelta = delta * globalSpeed;

    // Atualiza o Sol (pulsação térmica e rotação axial)
    sun.update(adjustedDelta);

    // Atualiza o campo de estrelas (cintilação e rotação)
    starField.update(adjustedDelta);

    // Atualiza a animação lenta de drift tridimensional das nebulosas
    nebula.update(adjustedDelta);

    // Atualiza a translação orbital e rotação própria de cada planeta ativo
    planets.forEach((p) => p.update(adjustedDelta, scrollProgress));
  };

  // 6. Função de Desmontagem/Limpeza do Mundo
  const dispose = () => {
    if (sun.dispose) sun.dispose();
    if (starField.dispose) starField.dispose();
    if (nebula.dispose) nebula.dispose();

    orbitLines.forEach((line) => {
      line.geometry.dispose();
      line.material.dispose();
      scene.remove(line);
    });

    planets.forEach((p) => p.dispose());
  };

  return { update, planets, dispose };
}

