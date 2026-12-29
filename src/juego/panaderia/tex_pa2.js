/* Texturas procedurales de «La Miga Eterna» (parte 2: rótulos, AO suave y mancha irregular de harina). */
import { canvasTex, seeded } from '../../motor/gfx.js';

function creaAlfaHarina() {
  const t = canvasTex(256, 256, (g) => {
    const gr = g.createRadialGradient(128, 128, 4, 128, 128, 124);
    gr.addColorStop(0, 'rgba(255,255,255,0.62)');
    gr.addColorStop(0.35, 'rgba(255,255,255,0.24)');
    gr.addColorStop(0.7, 'rgba(255,255,255,0.06)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  });
  t.encoding = THREE.LinearEncoding;
  return t;
}

/** Mancha irregular única de harina derramada (sin círculos superpuestos tipo foco). */
function creaHarinaMancha() {
  const r = seeded(193177);
  return canvasTex(512, 512, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    // Varios lóbulos irregulares fundidos
    for (let i = 0; i < 16; i++) {
      const cx = w * (0.28 + r() * 0.44);
      const cy = h * (0.28 + r() * 0.44);
      const rad = 32 + r() * 88;
      const gr = g.createRadialGradient(cx, cy, 2, cx, cy, rad);
      gr.addColorStop(0, `rgba(242,235,218,${0.14 + r() * 0.14})`);
      gr.addColorStop(0.55, 'rgba(238,230,210,0.06)');
      gr.addColorStop(1, 'rgba(238,230,210,0)');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    }
    // Motas finas de harina esparcida
    for (let i = 0; i < 900; i++) {
      const ang = r() * Math.PI * 2;
      const dist = Math.pow(r(), 0.72) * 210;
      const px = w / 2 + Math.cos(ang) * dist;
      const py = h / 2 + Math.sin(ang) * dist;
      g.fillStyle = `rgba(246,240,224,${0.12 + r() * 0.34})`;
      g.fillRect(px, py, 1 + r() * 2.5, 1 + r() * 2.5);
    }
  });
}

function creaSombraContacto() {
  return canvasTex(128, 128, (g) => {
    const gr = g.createRadialGradient(64, 64, 6, 64, 64, 62);
    gr.addColorStop(0, 'rgba(18,12,8,0.68)');
    gr.addColorStop(0.55, 'rgba(18,12,8,0.32)');
    gr.addColorStop(1, 'rgba(18,12,8,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  });
}

function creaAOEsquina() {
  return canvasTex(64, 128, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 128);
    gr.addColorStop(0, 'rgba(16,11,7,0.52)');
    gr.addColorStop(0.45, 'rgba(16,11,7,0.16)');
    gr.addColorStop(1, 'rgba(16,11,7,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 128);
  });
}

/** Degradado horizontal suave (0 -> sombra -> 0) para rincones verticales sin borde recto. */
function creaAORincon() {
  return canvasTex(128, 64, (g) => {
    const gr = g.createLinearGradient(0, 0, 128, 0);
    gr.addColorStop(0, 'rgba(18,12,8,0)');
    gr.addColorStop(0.5, 'rgba(18,12,8,0.40)');
    gr.addColorStop(1, 'rgba(18,12,8,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 64);
  });
}

function creaRotulo() {
  return canvasTex(1024, 256, (g, w, h) => {
    g.fillStyle = '#143326'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#c8a252'; g.lineWidth = 10; g.strokeRect(18, 18, w - 36, h - 36);
    g.lineWidth = 3; g.strokeRect(32, 32, w - 64, h - 64);
    g.fillStyle = '#f2e4bd'; g.textAlign = 'center';
    g.font = 'bold 88px Georgia, serif'; g.fillText('LA MIGA ETERNA', w / 2, 132);
    g.font = 'italic 34px Georgia, serif'; g.fillStyle = '#d7b56a';
    g.fillText('HORNO DE LEÑA  ·  DESDE 1931  ·  LA LATINA', w / 2, 198);
  });
}

function creaPizarra() {
  return canvasTex(512, 640, (g, w, h) => {
    g.fillStyle = '#202624'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 6; i++) {
      const gr = g.createRadialGradient(80 + i * 70, 120 + (i % 3) * 180, 10, 80 + i * 70, 120 + (i % 3) * 180, 140);
      gr.addColorStop(0, 'rgba(235,235,228,0.06)'); gr.addColorStop(1, 'rgba(235,235,228,0)');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    }
    g.strokeStyle = 'rgba(235,228,208,0.5)'; g.lineWidth = 3; g.strokeRect(20, 20, w - 40, h - 40);
    g.fillStyle = '#f0e7ce'; g.textAlign = 'center';
    g.font = 'bold 46px Georgia, serif'; g.fillText('PAN DEL DÍA', w / 2, 86);
    g.font = 'italic 24px Georgia, serif'; g.fillStyle = '#d7c99f';
    g.fillText('Cocido en horno de leña', w / 2, 122);
    g.textAlign = 'left'; g.fillStyle = '#ede8da'; g.font = '28px Georgia, serif';
    const items = [
      ['Hogaza de pueblo', '3,80 €'], ['Centeno masa madre', '4,20 €'],
      ['Barra rústica', '1,40 €'], ['Baguette artesana', '1,60 €'],
      ['Chapata gallega', '2,10 €'], ['Croissant mantequilla', '1,80 €'],
      ['Ensaimada espiral', '2,40 €'], ['Trenza de brioche', '4,60 €'],
      ['Barra n.º 13', '???'],
    ];
    items.forEach(([n, p], i) => {
      const y = 186 + i * 48;
      g.fillStyle = i === items.length - 1 ? '#f0c678' : '#ede8da';
      g.fillText(n, 44, y); g.textAlign = 'right'; g.fillText(p, w - 44, y); g.textAlign = 'left';
    });
  });
}

function creaRemedios() {
  return canvasTex(256, 160, (g, w, h) => {
    g.fillStyle = '#efe4ca'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#5c3c24'; g.lineWidth = 4; g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#332014'; g.textAlign = 'center';
    g.font = 'italic bold 42px Georgia, serif'; g.fillText('Remedios', w / 2, 68);
    g.font = '20px Georgia, serif'; g.fillText('Masa madre · 1931', w / 2, 108);
    g.font = '15px Georgia, serif'; g.fillText('Refrescar al alba', w / 2, 134);
  });
}

function creaTurno() {
  return canvasTex(256, 300, (g, w, h) => {
    g.fillStyle = '#a3261d'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#f6eedc'; g.textAlign = 'center';
    g.font = 'bold 30px sans-serif'; g.fillText('SU TURNO', w / 2, 66);
    g.fillStyle = '#181412'; g.fillRect(36, 94, w - 72, 134);
    g.fillStyle = '#f7efe0'; g.font = 'bold 92px monospace'; g.fillText('42', w / 2, 192);
    g.fillStyle = '#ead9bd'; g.font = '18px sans-serif'; g.fillText('COJA TICKET', w / 2, 266);
  });
}

function creaDatafono() {
  return canvasTex(192, 256, (g, w, h) => {
    g.fillStyle = '#122238'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#3ba0f2'; g.fillRect(14, 18, w - 28, 72);
    g.fillStyle = '#ffffff'; g.textAlign = 'center';
    g.font = 'bold 28px sans-serif'; g.fillText('3,80 €', w / 2, 64);
    g.fillStyle = '#89c4f4'; g.font = '18px sans-serif'; g.fillText('ACERQUE TARJETA', w / 2, 132);
    g.fillStyle = '#2d4561';
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) g.fillRect(28 + c * 48, 158 + r * 28, 36, 20);
  });
}

export {
  creaAOEsquina, creaAORincon, creaAlfaHarina, creaDatafono,
  creaHarinaMancha, creaPizarra, creaRemedios, creaRotulo,
  creaSombraContacto, creaTurno,
};
