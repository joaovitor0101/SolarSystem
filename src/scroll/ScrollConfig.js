import { PLANETS_DATA, SOLAR_SYSTEM_CONFIG } from '../data/planets.js';

export const SCROLL_CONFIG = {
  totalHeight: SOLAR_SYSTEM_CONFIG.scrollTotalHeight, // '900vh'

  // Posição da câmera em cada waypoint
  waypoints: [
    // Waypoint 0: visão geral do sistema solar
    {
      name: 'overview',
      scrollPosition: 0,
      cameraPosition: { x: 0, y: 120, z: 200 },
      cameraTarget: { x: 0, y: 0, z: 0 },
      fov: 60,
    },
    // Waypoints de planetas (gerados automaticamente de PLANETS_DATA)
    ...PLANETS_DATA.map(planet => ({
      name: planet.id,
      scrollPosition: planet.scrollPosition,
      // Câmera posicionada à frente e acima do planeta
      // posição real calculada em runtime por CameraController.js
      // pois o planeta está em movimento orbital
      cameraOffset: { x: 0, y: planet.visual.radius * 4, z: planet.visual.radius * 8 },
      cameraTargetOffset: { x: 0, y: 0, z: 0 },
      fov: 45,
    })),
    // Waypoint final: além de Netuno, olhando de volta
    {
      name: 'beyond',
      scrollPosition: 1.0,
      cameraPosition: { x: 0, y: 40, z: 320 },
      cameraTarget: { x: 0, y: 0, z: 0 },
      fov: 75,
    },
  ]
};
