import PlanetBase from './PlanetBase.js';
import { PLANETS_DATA } from '../../data/planets.js';

/**
 * Saturn.js — Classe representativa do planeta Saturno.
 * Herda as mecânicas tridimensionais do PlanetBase de forma limpa.
 */
class Saturn extends PlanetBase {
  constructor(scene) {
    const data = PLANETS_DATA.find((p) => p.id === 'saturn');
    super(data, scene);
  }
}

export default Saturn;
