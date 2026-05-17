import * as THREE from 'three';

// Cache interno para evitar gerar texturas idênticas múltiplas vezes
const cache = new Map();

/**
 * TextureGenerator.js — Desenha e gera texturas dinâmicas em Canvas 2D
 * com alto nível de detalhe estilizado e converte-as em THREE.CanvasTexture.
 */

// Helper seguro para instanciar um canvas offscreen
const createOffscreenCanvas = (width, height) => {
  if (typeof OffscreenCanvas !== 'undefined') {
    try {
      return new OffscreenCanvas(width, height);
    } catch (e) {
      // fallback
    }
  }
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
};

/**
 * Gera texturas procedurais estilizadas para as superfícies planetárias.
 * @param {string} style - Estilo do planeta ('rocky', 'cloudy', 'ocean', etc)
 * @param {string} color - Cor base hexadecimal
 * @param {number} size - Resolução da textura (default: 512px)
 * @returns {THREE.CanvasTexture}
 */
export function generateTexture(style, color, size = 512) {
  const cacheKey = `${style}-${color}-${size}`;
  if (cache.has(cacheKey)) {
    return cache.get(cacheKey);
  }

  const canvas = createOffscreenCanvas(size, size);
  const ctx = canvas.getContext('2d');

  // --- ESTILO: ROCKY (Mercúrio) ---
  if (style === 'rocky') {
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, size, size);

    // 800 crateras de tamanhos variados
    for (let i = 0; i < 800; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const radius = 2 + Math.random() * 16;
      const isDark = Math.random() > 0.5;
      const opacity = 0.15 + Math.random() * 0.45;

      ctx.fillStyle = isDark ? `rgba(0, 0, 0, ${opacity})` : `rgba(255, 255, 255, ${opacity * 0.5})`;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();

      // Borda iluminada/sombreada da cratera
      ctx.strokeStyle = isDark ? `rgba(255, 255, 255, ${opacity * 0.25})` : `rgba(0, 0, 0, ${opacity * 0.25})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 200 pontos de highlight luminoso
    for (let i = 0; i < 200; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const radius = 1 + Math.random() * 3;
      ctx.fillStyle = `rgba(255, 255, 255, ${0.3 + Math.random() * 0.4})`;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // Ruído granulado tátil de pixels
    const imgData = ctx.getImageData(0, 0, size, size);
    const data = imgData.data;
    for (let i = 0; i < data.length; i += 4) {
      const noise = (Math.random() - 0.5) * 18;
      data[i] = Math.min(255, Math.max(0, data[i] + noise));
      data[i + 1] = Math.min(255, Math.max(0, data[i + 1] + noise));
      data[i + 2] = Math.min(255, Math.max(0, data[i + 2] + noise));
    }
    ctx.putImageData(imgData, 0, 0);
  }

  // --- ESTILO: CLOUDY (Vênus) ---
  else if (style === 'cloudy') {
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, size, size);

    // Múltiplos gradientes radiais em camadas simulando nuvens gasosas
    for (let i = 0; i < 15; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const rad = 100 + Math.random() * 250;
      const grad = ctx.createRadialGradient(x, y, 0, x, y, rad);
      const alpha = 0.15 + Math.random() * 0.35;

      grad.addColorStop(0, `rgba(255, 224, 130, ${alpha})`);     // #FFE082
      grad.addColorStop(0.5, `rgba(212, 160, 83, ${alpha * 0.6})`); // #D4A053
      grad.addColorStop(1, 'rgba(61, 32, 0, 0)');                 // #3D2000 sumindo

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    // Turbulência de ventos em curvas de bezier espirais
    for (let i = 0; i < 10; i++) {
      ctx.strokeStyle = `rgba(255, 236, 179, ${0.05 + Math.random() * 0.15})`;
      ctx.lineWidth = 4 + Math.random() * 8;
      ctx.beginPath();
      const yStart = Math.random() * size;
      ctx.moveTo(0, yStart);
      ctx.bezierCurveTo(
        size * 0.25, yStart - 60 + Math.random() * 120,
        size * 0.75, yStart - 60 + Math.random() * 120,
        size, yStart
      );
      ctx.stroke();
    }
  }

  // --- ESTILO: OCEAN (Terra) ---
  else if (style === 'ocean') {
    // Fundo azul oceano profundo
    ctx.fillStyle = '#0D47A1';
    ctx.fillRect(0, 0, size, size);

    // Continentes verdes e marrons irregulares
    const landColors = ['#2E7D32', '#33691E', '#558B2F', '#8D6E63', '#6D4C41'];
    for (let l = 0; l < 8; l++) {
      ctx.fillStyle = landColors[Math.floor(Math.random() * landColors.length)];
      ctx.beginPath();
      let x = Math.random() * size;
      let y = 100 + Math.random() * (size - 200); // afasta um pouco das calotas
      ctx.moveTo(x, y);

      const points = 5 + Math.floor(Math.random() * 5);
      for (let p = 0; p < points; p++) {
        const nextX = x + (Math.random() - 0.5) * 220;
        const nextY = y + (Math.random() - 0.5) * 180;
        const cp1x = x + (Math.random() - 0.5) * 100;
        const cp1y = y + (Math.random() - 0.5) * 100;
        const cp2x = nextX + (Math.random() - 0.5) * 100;
        const cp2y = nextY + (Math.random() - 0.5) * 100;

        ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, nextX, nextY);
        x = nextX;
        y = nextY;
      }
      ctx.closePath();
      ctx.fill();
    }

    // Calota Polar Norte
    const northGrad = ctx.createLinearGradient(0, 0, 0, 70);
    northGrad.addColorStop(0, 'rgba(255, 255, 255, 1.0)');
    northGrad.addColorStop(0.6, 'rgba(255, 255, 255, 0.8)');
    northGrad.addColorStop(1.0, 'rgba(255, 255, 255, 0.0)');
    ctx.fillStyle = northGrad;
    ctx.fillRect(0, 0, size, 70);

    // Calota Polar Sul
    const southGrad = ctx.createLinearGradient(0, size, 0, size - 70);
    southGrad.addColorStop(0, 'rgba(255, 255, 255, 1.0)');
    southGrad.addColorStop(0.6, 'rgba(255, 255, 255, 0.8)');
    southGrad.addColorStop(1.0, 'rgba(255, 255, 255, 0.0)');
    ctx.fillStyle = southGrad;
    ctx.fillRect(0, size - 70, size, 70);

    // Atmosfera de Nuvens semi-transparentes sobrepostas
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    for (let c = 0; c < 15; c++) {
      ctx.beginPath();
      let cx = Math.random() * size;
      let cy = Math.random() * size;
      ctx.moveTo(cx, cy);

      const cloudPoints = 6;
      for (let p = 0; p < cloudPoints; p++) {
        const nX = cx + (Math.random() - 0.5) * 160;
        const nY = cy + (Math.random() - 0.5) * 50;
        ctx.bezierCurveTo(
          cx + (Math.random() - 0.5) * 80, cy + (Math.random() - 0.5) * 30,
          nX + (Math.random() - 0.5) * 80, nY + (Math.random() - 0.5) * 30,
          nX, nY
        );
        cx = nX;
        cy = nY;
      }
      ctx.closePath();
      ctx.fill();
    }
  }

  // --- ESTILO: DESERT (Marte) ---
  else if (style === 'desert') {
    ctx.fillStyle = '#BF360C'; // Vermelho ferrugem
    ctx.fillRect(0, 0, size, size);

    // Cânions orgânicos e rachaduras tectônicas
    ctx.lineWidth = 14;
    for (let i = 0; i < 8; i++) {
      ctx.strokeStyle = `rgba(78, 20, 0, ${0.15 + Math.random() * 0.25})`;
      ctx.beginPath();
      const y = size * 0.25 + Math.random() * (size * 0.5);
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(
        size * 0.3, y + (Math.random() - 0.5) * 140,
        size * 0.7, y + (Math.random() - 0.5) * 140,
        size, y
      );
      ctx.stroke();
    }

    // Crateras robustas e marcadas com profundidade
    for (let i = 0; i < 150; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const radius = 5 + Math.random() * 20;
      const opacity = 0.25 + Math.random() * 0.35;

      // Interior com sombra escura de erosão
      ctx.fillStyle = `rgba(45, 10, 0, ${opacity})`;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();

      // Borda contrastante iluminada
      ctx.strokeStyle = `rgba(255, 171, 145, ${opacity * 0.65})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Calota polar clara no topo norte
    const polarGrad = ctx.createLinearGradient(0, 0, 0, 40);
    polarGrad.addColorStop(0, '#FFFFFF');
    polarGrad.addColorStop(0.7, '#ECEFF1');
    polarGrad.addColorStop(1.0, 'rgba(191, 54, 12, 0.0)');
    ctx.fillStyle = polarGrad;
    ctx.fillRect(0, 0, size, 40);
  }

  // --- ESTILO: GASEOUS-WARM (Júpiter) ---
  else if (style === 'gaseous-warm') {
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, size, size);

    const bandColors = [
      '#D84315', '#FF8F00', '#FFE082', '#D7CCC8',
      '#5D4037', '#8D6E63', '#FFF9C4', '#FFFFFF'
    ];

    // Bandas horizontais onduladas e perturbadas
    const numBands = 14;
    const bandHeight = size / numBands;

    for (let b = 0; b < numBands; b++) {
      ctx.fillStyle = bandColors[b % bandColors.length];
      const yStart = b * bandHeight;

      ctx.beginPath();
      ctx.moveTo(0, yStart);

      const segments = 10;
      const segWidth = size / segments;
      for (let s = 1; s <= segments; s++) {
        const x = s * segWidth;
        const y = yStart + Math.sin(s + b) * 8;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(size, yStart + bandHeight);

      for (let s = segments; s >= 0; s--) {
        const x = s * segWidth;
        const y = yStart + bandHeight + Math.sin(s + b) * 8;
        ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
    }

    // Pequenas tempestades e redemoinhos elípticos
    for (let c = 0; c < 20; c++) {
      const cx = Math.random() * size;
      const cy = Math.random() * size;
      const rx = 12 + Math.random() * 35;
      const ry = 6 + Math.random() * 12;

      ctx.fillStyle = bandColors[Math.floor(Math.random() * bandColors.length)];
      ctx.globalAlpha = 0.35;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, Math.random() * 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1.0;
    }

    // A Grande Mancha Vermelha (elipse atmosférica gigante no sul)
    const gSpotX = size * 0.65;
    const gSpotY = size * 0.72;
    const gSpotRx = size * 0.12;
    const gSpotRy = size * 0.07;

    const spotGrad = ctx.createRadialGradient(gSpotX, gSpotY, 0, gSpotX, gSpotY, gSpotRx);
    spotGrad.addColorStop(0, '#C62828');     // #C62828 vermelho vivo
    spotGrad.addColorStop(0.6, '#B71C1C');   // vermelho escuro
    spotGrad.addColorStop(0.85, '#880E4F');  // transição roxa
    spotGrad.addColorStop(1.0, 'rgba(0,0,0,0)');

    ctx.fillStyle = spotGrad;
    ctx.beginPath();
    ctx.ellipse(gSpotX, gSpotY, gSpotRx, gSpotRy, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // --- ESTILO: GASEOUS-PALE (Saturno) ---
  else if (style === 'gaseous-pale') {
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, size, size);

    const saturnColors = [
      '#FFE082', '#FFECB3', '#D7CCC8', '#E0C097', '#FFFDE7'
    ];

    // Bandas horizontais pálidas e de baixíssimo contraste
    const numBands = 16;
    const bandHeight = size / numBands;

    for (let b = 0; b < numBands; b++) {
      ctx.fillStyle = saturnColors[b % saturnColors.length];
      ctx.globalAlpha = 0.45 + Math.random() * 0.45;
      const yStart = b * bandHeight;
      ctx.fillRect(0, yStart, size, bandHeight);
    }
    ctx.globalAlpha = 1.0;

    // Gradientes graduais sobrepostos para transições suaves
    for (let i = 0; i < 6; i++) {
      const grad = ctx.createLinearGradient(0, 0, 0, size);
      grad.addColorStop(0, 'rgba(255, 236, 179, 0.07)');
      grad.addColorStop(0.5, 'rgba(215, 170, 100, 0.07)');
      grad.addColorStop(1, 'rgba(255, 236, 179, 0.07)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, size, size);
    }
  }

  // --- ESTILO: GASEOUS-CYAN (Urano) ---
  else if (style === 'gaseous-cyan') {
    ctx.fillStyle = '#B2EBF2'; // ciano pálido uniforme
    ctx.fillRect(0, 0, size, size);

    // Gradiente sutil do centro para as bordas (aparência "limpa" característica)
    const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size * 0.7);
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.35)');
    grad.addColorStop(0.6, 'rgba(128, 222, 234, 0.12)');
    grad.addColorStop(1, 'rgba(0, 96, 100, 0.15)');

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }

  // --- ESTILO: GASEOUS-BLUE (Netuno) ---
  else if (style === 'gaseous-blue') {
    ctx.fillStyle = '#1A237E'; // azul escuro profundo
    ctx.fillRect(0, 0, size, size);

    // Faixas horizontais sutis de azuis alternados
    const numBands = 8;
    const bandHeight = size / numBands;
    for (let b = 0; b < numBands; b++) {
      if (b % 2 === 0) {
        ctx.fillStyle = '#283593';
        ctx.fillRect(0, b * bandHeight, size, bandHeight);
      }
    }

    // Grande Mancha Escura no hemisfério norte
    const darkSpotX = size * 0.35;
    const darkSpotY = size * 0.30;
    const darkSpotRx = size * 0.12;
    const darkSpotRy = size * 0.08;

    const spotGrad = ctx.createRadialGradient(darkSpotX, darkSpotY, 0, darkSpotX, darkSpotY, darkSpotRx);
    spotGrad.addColorStop(0, '#0D47A1'); // #0D47A1 azul-marinho profundo
    spotGrad.addColorStop(0.7, '#1565C0');
    spotGrad.addColorStop(1, 'rgba(26, 35, 126, 0.0)');

    ctx.fillStyle = spotGrad;
    ctx.beginPath();
    ctx.ellipse(darkSpotX, darkSpotY, darkSpotRx, darkSpotRy, 0.1, 0, Math.PI * 2);
    ctx.fill();

    // Destaque de ventos e tempestades: finas linhas brancas translúcidas
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    for (let i = 0; i < 15; i++) {
      const y = Math.random() * size;
      const xStart = Math.random() * (size * 0.4);
      const length = 80 + Math.random() * 220;

      ctx.beginPath();
      ctx.moveTo(xStart, y);
      ctx.lineTo(xStart + length, y);
      ctx.stroke();
    }
  }

  // Gera o objeto Texture do Three.js a partir do canvas desenhado
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace; // garante fidelidade cromática no renderizador
  texture.needsUpdate = true;

  // Salva no cache
  cache.set(cacheKey, texture);
  return texture;
}

/**
 * Gera texturas procedurais concêntricas de anéis para Saturno e Urano.
 * @param {object} cfg - Objeto ringsConfig do planeta
 * @returns {THREE.CanvasTexture}
 */
export function generateRingTexture(cfg) {
  const cacheKey = `rings-${cfg.color}-${cfg.colorSecondary || 'none'}`;
  if (cache.has(cacheKey)) {
    return cache.get(cacheKey);
  }

  const canvas = createOffscreenCanvas(512, 4);
  const ctx = canvas.getContext('2d');

  // Gradiente linear mapeado radialmente sobre o RingGeometry
  const gradient = ctx.createLinearGradient(0, 0, 512, 0);
  
  // Cores fornecidas pelas configurações do planeta
  const colBase = cfg.color || '#C8A96E';
  const colSec = cfg.colorSecondary || 'rgba(0, 0, 0, 0)';

  gradient.addColorStop(0.0, 'rgba(0, 0, 0, 0.0)');
  gradient.addColorStop(0.05, `${colBase}22`); // opacidade de entrada
  gradient.addColorStop(0.15, `${colBase}AA`);
  gradient.addColorStop(0.25, `${colSec}88`);
  gradient.addColorStop(0.35, 'rgba(0, 0, 0, 0.0)'); // lacuna (ex: Divisão de Cassini)
  gradient.addColorStop(0.48, `${colBase}FF`);
  gradient.addColorStop(0.65, `${colSec}AA`);
  gradient.addColorStop(0.8, `${colBase}55`);
  gradient.addColorStop(0.95, `${colSec}22`);
  gradient.addColorStop(1.0, 'rgba(0, 0, 0, 0.0)');

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 512, 4);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;

  cache.set(cacheKey, texture);
  return texture;
}
