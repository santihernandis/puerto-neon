/* Texturas procedurales de «La Miga Eterna» (parte 1: arquitectura, azulejo, cenefa y maderas). */
import { canvasTex, seeded } from '../../motor/gfx.js';

function creaAzulejo15() {
  const N = 4, S = 512, cell = S / N, grout = 3;
  const r = seeded(193115);

  const diff = canvasTex(S, S, (g) => {
    g.fillStyle = '#c8c1b4';
    g.fillRect(0, 0, S, S);
    for (let ty = 0; ty < N; ty++) {
      for (let tx = 0; tx < N; tx++) {
        const x = tx * cell + grout, y = ty * cell + grout;
        const w = cell - grout * 2, h = cell - grout * 2;
        const rep = (tx === 1 && ty === 2) || (tx === 3 && ty === 0 && r() > 0.35);
        const shade = Math.floor((r() - 0.5) * 12);
        g.fillStyle = rep
          ? `rgb(${205 + shade},${214 + shade},${208 + shade})`
          : `rgb(${232 + shade},${225 + shade},${210 + shade})`;
        g.fillRect(x, y, w, h);
        if (tx === 2 && ty === 1) {
          g.fillStyle = '#9c8f7a';
          g.beginPath(); g.moveTo(x, y + h); g.lineTo(x + 14, y + h); g.lineTo(x, y + h - 11); g.closePath(); g.fill();
        }
        if (tx === 0 && ty === 3) {
          g.strokeStyle = 'rgba(110,98,82,0.42)'; g.lineWidth = 1.4;
          g.beginPath(); g.moveTo(x + 12, y + 6); g.lineTo(x + 48, y + 54); g.lineTo(x + 86, y + 92); g.stroke();
        }
        g.strokeStyle = 'rgba(255,253,246,0.55)'; g.lineWidth = 3;
        g.beginPath(); g.moveTo(x + 2, y + h - 2); g.lineTo(x + 2, y + 2); g.lineTo(x + w - 2, y + 2); g.stroke();
        g.strokeStyle = 'rgba(130,118,98,0.28)';
        g.beginPath(); g.moveTo(x + w - 2, y + 2); g.lineTo(x + w - 2, y + h - 2); g.lineTo(x + 2, y + h - 2); g.stroke();
        const grad = g.createLinearGradient(x, y, x + w, y + h);
        grad.addColorStop(0, 'rgba(255,255,255,0.12)');
        grad.addColorStop(1, 'rgba(160,145,120,0.08)');
        g.fillStyle = grad; g.fillRect(x + 4, y + 4, w - 8, h - 8);
      }
    }
  });
  diff.wrapS = diff.wrapT = THREE.RepeatWrapping;

  const nor = canvasTex(S, S, (g) => {
    g.fillStyle = 'rgb(128,128,255)'; g.fillRect(0, 0, S, S);
    const bev = 11;
    for (let ty = 0; ty < N; ty++) {
      for (let tx = 0; tx < N; tx++) {
        const x = tx * cell + grout, y = ty * cell + grout;
        const w = cell - grout * 2, h = cell - grout * 2;
        g.strokeStyle = 'rgb(128,128,210)'; g.lineWidth = 2; g.strokeRect(x, y, w, h);
        g.fillStyle = 'rgb(65,128,238)';  g.fillRect(x, y, bev, h);
        g.fillStyle = 'rgb(191,128,238)'; g.fillRect(x + w - bev, y, bev, h);
        g.fillStyle = 'rgb(128,191,238)'; g.fillRect(x, y, w, bev);
        g.fillStyle = 'rgb(128,65,238)';  g.fillRect(x, y + h - bev, w, bev);
        g.fillStyle = 'rgb(128,128,255)'; g.fillRect(x + bev, y + bev, w - bev * 2, h - bev * 2);
      }
    }
  });
  nor.encoding = THREE.LinearEncoding;
  nor.wrapS = nor.wrapT = THREE.RepeatWrapping;

  const rough = canvasTex(S, S, (g) => {
    g.fillStyle = 'rgb(228,228,228)'; g.fillRect(0, 0, S, S);
    for (let ty = 0; ty < N; ty++) {
      for (let tx = 0; tx < N; tx++) {
        const v = 34 + Math.floor(r() * 18);
        g.fillStyle = `rgb(${v},${v},${v})`;
        g.fillRect(tx * cell + grout, ty * cell + grout, cell - grout * 2, cell - grout * 2);
      }
    }
  });
  rough.encoding = THREE.LinearEncoding;
  rough.wrapS = rough.wrapT = THREE.RepeatWrapping;

  return { diff, nor, rough };
}

function creaCenefa() {
  const W = 512, H = 128, N = 4, cell = W / N, grout = 3;
  const diff = canvasTex(W, H, (g) => {
    g.fillStyle = '#c8c1b4'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < N; i++) {
      const x = i * cell + grout, y = grout, w = cell - grout * 2, h = H - grout * 2;
      g.fillStyle = '#f0e9da'; g.fillRect(x, y, w, h);
      g.fillStyle = '#1f477a'; g.fillRect(x, y + 6, w, 12); g.fillRect(x, y + h - 18, w, 12);
      g.fillStyle = '#b9832f'; g.fillRect(x, y + 22, w, 4); g.fillRect(x, y + h - 26, w, 4);
      const cx = x + w / 2, cy = y + h / 2;
      g.fillStyle = '#1f477a';
      g.beginPath(); g.moveTo(cx, cy - 26); g.lineTo(cx + 30, cy); g.lineTo(cx, cy + 26); g.lineTo(cx - 30, cy); g.closePath(); g.fill();
      g.fillStyle = '#b9832f';
      g.beginPath(); g.moveTo(cx, cy - 13); g.lineTo(cx + 15, cy); g.lineTo(cx, cy + 13); g.lineTo(cx - 15, cy); g.closePath(); g.fill();
      g.fillStyle = '#f0e9da'; g.beginPath(); g.arc(cx, cy, 4.5, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#2d5c48';
      for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * 44, cy, 10, 5, 0, 0, Math.PI * 2); g.fill(); }
    }
  });
  diff.wrapS = diff.wrapT = THREE.RepeatWrapping;
  return diff;
}

function creaMimbre() {
  const S = 256;
  const diff = canvasTex(S, S, (g) => {
    g.fillStyle = '#75502b'; g.fillRect(0, 0, S, S);
    const step = 16;
    for (let y = 0; y < S; y += step) {
      for (let x = 0; x < S; x += step) {
        const horiz = ((x / step + y / step) | 0) % 2 === 0;
        const grad = horiz ? g.createLinearGradient(x, y, x, y + step) : g.createLinearGradient(x, y, x + step, y);
        grad.addColorStop(0, '#8d6236'); grad.addColorStop(0.5, '#c4965d'); grad.addColorStop(1, '#7c552e');
        g.fillStyle = grad; g.fillRect(x + 1, y + 1, step - 2, step - 2);
      }
    }
  });
  diff.wrapS = diff.wrapT = THREE.RepeatWrapping;
  return diff;
}

function creaYesoEncalado() {
  const r = seeded(193188);
  return canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#e7dfd0'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 20; i++) {
      const cx = r() * w, cy = r() * h, rad = 55 + r() * 145;
      const gr = g.createRadialGradient(cx, cy, 8, cx, cy, rad);
      const warm = r() > 0.35;
      gr.addColorStop(0, warm ? 'rgba(202,184,154,0.22)' : 'rgba(246,240,228,0.18)');
      gr.addColorStop(1, 'rgba(231,223,208,0)');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    }
    const topGr = g.createLinearGradient(0, 0, 0, 150);
    topGr.addColorStop(0, 'rgba(154,134,106,0.28)');
    topGr.addColorStop(0.6, 'rgba(174,154,124,0.10)');
    topGr.addColorStop(1, 'rgba(174,154,124,0)');
    g.fillStyle = topGr; g.fillRect(0, 0, w, 150);
  });
}

function creaMarmolContinuo() {
  const r = seeded(193144);
  return canvasTex(1024, 512, (g, w, h) => {
    g.fillStyle = '#dcd7cc'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 16; i++) {
      const cx = r() * w, cy = r() * h, rad = 75 + r() * 185;
      const gr = g.createRadialGradient(cx, cy, 10, cx, cy, rad);
      gr.addColorStop(0, 'rgba(176,170,158,0.26)');
      gr.addColorStop(1, 'rgba(220,215,204,0)');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    }
    for (let v = 0; v < 26; v++) {
      g.strokeStyle = v % 3 === 0 ? 'rgba(92,90,86,0.42)' : 'rgba(122,118,112,0.26)';
      g.lineWidth = v % 5 === 0 ? 4.2 : (1.3 + r() * 2.0);
      g.beginPath();
      let x = -40 + r() * (w * 0.85), y = r() * h;
      g.moveTo(x, y);
      for (let s = 0; s < 14; s++) { x += 28 + r() * 42; y += (r() - 0.35) * 46; g.lineTo(x, y); }
      g.stroke();
    }
    const wear = g.createRadialGradient(w * 0.72, h * 0.85, 14, w * 0.72, h * 0.85, 185);
    wear.addColorStop(0, 'rgba(162,146,120,0.34)');
    wear.addColorStop(1, 'rgba(162,146,120,0)');
    g.fillStyle = wear; g.fillRect(0, 0, w, h);
  });
}

/** Verde botella legible dentro de la luz real del juego (#25523b) con desgaste en cantos y rodillas. */
function creaMaderaVerde() {
  const r = seeded(193133);
  return canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#25523b'; g.fillRect(0, 0, w, h);
    const bw = 64;
    for (let x = 0; x < w; x += bw) {
      const d = Math.floor((r() - 0.5) * 12);
      g.fillStyle = `rgb(${35 + d},${78 + d},${56 + d})`;
      g.fillRect(x + 2, 0, bw - 4, h);
      g.fillStyle = 'rgba(12,30,22,0.68)'; g.fillRect(x, 0, 2, h);
      if (r() > 0.25) {
        g.fillStyle = 'rgba(138,110,72,0.34)';
        g.fillRect(x + 2, r() * h, 4, 22 + r() * 58);
      }
    }
    g.fillStyle = 'rgba(14,34,24,0.22)';
    for (let i = 0; i < 80; i++) g.fillRect(r() * w, 0, 1 + r() * 2, h);
    g.fillStyle = 'rgba(136,106,70,0.36)';
    for (let i = 0; i < 28; i++) g.fillRect(r() * w, h * (0.48 + r() * 0.48), 10 + r() * 38, 3 + r() * 9);
    const bot = g.createLinearGradient(0, h * 0.72, 0, h);
    bot.addColorStop(0, 'rgba(8,18,13,0)'); bot.addColorStop(1, 'rgba(8,18,13,0.44)');
    g.fillStyle = bot; g.fillRect(0, h * 0.72, w, h * 0.28);
  });
}

function creaPapelHorno() {
  const r = seeded(193155);
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#ddd2ba'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 12; i++) {
      const cx = r() * w, cy = r() * h, rad = 25 + r() * 55;
      const gr = g.createRadialGradient(cx, cy, 4, cx, cy, rad);
      gr.addColorStop(0, 'rgba(182,162,128,0.28)');
      gr.addColorStop(1, 'rgba(221,210,186,0)');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    }
    g.strokeStyle = 'rgba(146,126,96,0.24)'; g.lineWidth = 1.5;
    for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(0, 30 + i * 48); g.lineTo(w, 22 + i * 50); g.stroke(); }
  });
}

export { creaAzulejo15, creaCenefa, creaMaderaVerde, creaMarmolContinuo, creaMimbre, creaPapelHorno, creaYesoEncalado };
