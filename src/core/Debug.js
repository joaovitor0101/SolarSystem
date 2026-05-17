import { GUI } from 'lil-gui';
import Stats from 'stats.js';
import { PLANETS_DATA } from '../data/planets.js';

/**
 * Debug.js — Painel visual de depuração de controles (lil-gui) e contador de FPS (stats.js).
 * Em ambiente de produção, retorna no-ops para não comprometer a performance ou expor controles internos.
 */
export function createDebug(scene, camera) {
  // Debug e FPS desativados conforme solicitado
  return { gui: null, stats: null, dispose: () => {} };
}
