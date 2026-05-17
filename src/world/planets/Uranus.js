import PlanetBase from './PlanetBase.js';
import { PLANETS_DATA } from '../../data/planets.js';

/**
 * Uranus.js — Classe representativa do planeta Urano.
 * Herda as mecânicas tridimensionais do PlanetBase de forma limpa.
 */
class Uranus extends PlanetBase {
  constructor(scene) {
    const data = PLANETS_DATA.find((p) => p.id === 'uranus');
    super(data, scene);
  }
}

export default Uranus;
