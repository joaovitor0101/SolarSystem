import PlanetBase from './PlanetBase.js';
import { PLANETS_DATA } from '../../data/planets.js';

/**
 * Venus.js — Classe representativa do planeta Vênus.
 * Herda as mecânicas tridimensionais do PlanetBase de forma limpa.
 */
class Venus extends PlanetBase {
  constructor(scene) {
    const data = PLANETS_DATA.find((p) => p.id === 'venus');
    super(data, scene);
  }
}

export default Venus;
