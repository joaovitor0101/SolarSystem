import PlanetBase from './PlanetBase.js';
import { PLANETS_DATA } from '../../data/planets.js';

/**
 * Neptune.js — Classe representativa do planeta Netuno.
 * Herda as mecânicas tridimensionais do PlanetBase de forma limpa.
 */
class Neptune extends PlanetBase {
  constructor(scene) {
    const data = PLANETS_DATA.find((p) => p.id === 'neptune');
    super(data, scene);
  }
}

export default Neptune;
