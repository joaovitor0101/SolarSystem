import PlanetBase from './PlanetBase.js';
import { PLANETS_DATA } from '../../data/planets.js';

/**
 * Mercury.js — Classe representativa do planeta Mercúrio.
 * Herda as mecânicas tridimensionais do PlanetBase de forma limpa.
 */
class Mercury extends PlanetBase {
  constructor(scene) {
    const data = PLANETS_DATA.find((p) => p.id === 'mercury');
    super(data, scene);
  }
}

export default Mercury;
