import PlanetBase from './PlanetBase.js';
import { PLANETS_DATA } from '../../data/planets.js';

/**
 * Mars.js — Classe representativa do planeta Marte.
 * Herda as mecânicas tridimensionais do PlanetBase de forma limpa.
 */
class Mars extends PlanetBase {
  constructor(scene) {
    const data = PLANETS_DATA.find((p) => p.id === 'mars');
    super(data, scene);
  }
}

export default Mars;
