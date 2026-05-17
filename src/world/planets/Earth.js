import PlanetBase from './PlanetBase.js';
import { PLANETS_DATA } from '../../data/planets.js';

/**
 * Earth.js — Classe representativa do planeta Terra.
 * Herda as mecânicas tridimensionais do PlanetBase de forma limpa.
 */
class Earth extends PlanetBase {
  constructor(scene) {
    const data = PLANETS_DATA.find((p) => p.id === 'earth');
    super(data, scene);
  }
}

export default Earth;
