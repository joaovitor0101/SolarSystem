import MoonBase from '../MoonBase.js';
import { PLANETS_DATA } from '../../../data/planets.js';

export function initMoons(planet) {
  const data = PLANETS_DATA.find(p => p.id === 'jupiter');
  return data.moons.map(moonData => new MoonBase(moonData, planet.group));
}
