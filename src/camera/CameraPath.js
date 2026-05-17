/**
 * interpolação linear (LERP) entre dois valores.
 */
function lerp(a, b, t) {
  return a + (b - a) * t;
}

/**
 * Função de atenuação suave cúbica (Cubic Ease In-Out).
 */
function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/**
 * CameraPath.js — Gerencia a interpolação matemática de caminho e FOV
 * entre os waypoints pré-configurados com base no progresso do scroll.
 */
class CameraPath {
  constructor(waypoints) {
    this.waypoints = waypoints;
  }

  /**
   * Avalia a posição e fov ideais da câmera para um progresso de rolagem normalizado (0 → 1).
   * @param {number} progress Progresso suavizado do scroll.
   * @param {object} planetPositions Dicionário de posições dinâmicas atuais dos planetas.
   */
  evaluate(progress, planetPositions) {
    // Garante que os waypoints estejam estritamente ordenados pelo progresso
    const sorted = [...this.waypoints].sort((a, b) => a.scrollPosition - b.scrollPosition);

    let fromWP = sorted[0];
    let toWP = sorted[sorted.length - 1];

    // Encontra a faixa de waypoints ativa para o progresso corrente
    for (let i = 0; i < sorted.length - 1; i++) {
      if (progress >= sorted[i].scrollPosition && progress <= sorted[i + 1].scrollPosition) {
        fromWP = sorted[i];
        toWP = sorted[i + 1];
        break;
      }
    }

    // Calcula o progresso relativo local (t) entre os dois extremos
    const range = toWP.scrollPosition - fromWP.scrollPosition;
    const t = range === 0 ? 0 : (progress - fromWP.scrollPosition) / range;
    const eased = easeInOutCubic(t);

    // Retorna a posição correta, calculando offsets caso o waypoint seja dinâmico (planeta)
    const getPos = (wp) => {
      if (wp.cameraOffset && planetPositions[wp.name]) {
        const planetPos = planetPositions[wp.name];
        return {
          x: planetPos.x + wp.cameraOffset.x,
          y: planetPos.y + wp.cameraOffset.y,
          z: planetPos.z + wp.cameraOffset.z,
        };
      }
      return wp.cameraPosition;
    };

    const fromPos = getPos(fromWP);
    const toPos = getPos(toWP);

    return {
      position: {
        x: lerp(fromPos.x, toPos.x, eased),
        y: lerp(fromPos.y, toPos.y, eased),
        z: lerp(fromPos.z, toPos.z, eased),
      },
      fov: lerp(fromWP.fov ?? 60, toWP.fov ?? 60, eased),
    };
  }
}

export default CameraPath;
