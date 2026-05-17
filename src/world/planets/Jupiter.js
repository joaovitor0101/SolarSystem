import PlanetBase from './PlanetBase.js';
import { PLANETS_DATA } from '../../data/planets.js';

/**
 * Jupiter.js — Classe representativa do planeta Júpiter.
 * Herda as mecânicas tridimensionais do PlanetBase de forma limpa.
 */
class Jupiter extends PlanetBase {
  constructor(scene) {
    const data = PLANETS_DATA.find((p) => p.id === 'jupiter');
    super(data, scene);
  }
}

export default Jupiter;
