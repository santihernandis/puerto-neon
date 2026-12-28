/* Materiales propios de la zona B del Prado (flamencos, renacimiento, Goya, negras, barroco, taller y peines):
   telas y estucos de pared, suelos, madera, piedra y azulejo. Texturas claras donde el tono lo pone la pieza. */
import { M, canvasTex, seeded, std } from '../../motor/gfx.js';

function mbNubes(g, w, h, r, n, a) {
  for (let i = 0; i < n; i++) {
    const x = r() * w, y = r() * h, q = w * (.05 + r() * .16), d = g.createRadialGradient(x, y, 0, x, y, q), c = r() < .5 ? '255,246,232' : '24,16,12';
    d.addColorStop(0, `rgba(${c},${a})`); d.addColorStop(1, `rgba(${c},0)`); g.fillStyle = d; g.fillRect(x - q, y - q, q * 2, q * 2);
  }
}
const mbGrano = (g, w, h, r, n, a) => { for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${r() < .5 ? '0,0,0' : '255,250,240'},${a * r()})`; g.fillRect(r() * w, r() * h, 1 + r() * 2.5, 1 + r() * 2.5); } };

// granada con hojas de acanto, en espejo: el dibujo de los damascos antiguos
function mbGranada(g, x, y, e, col, hueco) {
  g.save(); g.translate(x, y); g.scale(e, e); g.fillStyle = col;
  for (const s of [-1, 1]) {
    g.save(); g.scale(s, 1);
    g.beginPath(); g.moveTo(0, 46); g.bezierCurveTo(26, 40, 40, 16, 30, -2); g.bezierCurveTo(46, 2, 44, 30, 56, 22); g.bezierCurveTo(52, 46, 24, 56, 0, 58); g.fill();
    g.beginPath(); g.moveTo(4, -30); g.bezierCurveTo(22, -52, 46, -46, 42, -28); g.bezierCurveTo(32, -38, 20, -34, 16, -22); g.bezierCurveTo(34, -20, 30, -4, 20, -8); g.bezierCurveTo(20, -20, 10, -24, 4, -20); g.fill();
    g.restore();
  }
  g.beginPath(); g.ellipse(0, 8, 17, 24, 0, 0, 7); g.fill();
  g.beginPath(); g.moveTo(-9, -14); g.lineTo(-12, -34); g.lineTo(-3, -24); g.lineTo(0, -40); g.lineTo(3, -24); g.lineTo(12, -34); g.lineTo(9, -14); g.fill();
  g.beginPath(); g.moveTo(0, 58); g.lineTo(9, 72); g.lineTo(0, 92); g.lineTo(-9, 72); g.fill();
  if (hueco) { g.fillStyle = hueco; for (let j = 0; j < 4; j++) for (let i = -1; i <= 1; i++) { g.beginPath(); g.arc(i * 8 + (j % 2) * 4 - 2, -4 + j * 8, 2.4, 0, 7); g.fill(); } }
  g.restore();
}
// 2 m de ancho por el alto entero de la sala
function mbDamasco(base, dibujo, semilla, e = 1, pasos = 4) {
  return canvasTex(256, 512, g => {
    const r = seeded(semilla), w = 512, h = 1024; g.scale(.5, .5); g.fillStyle = base; g.fillRect(0, 0, w, h);
    const p = h / pasos / 2;
    for (let j = -1; j <= pasos * 2; j++) for (let i = -1; i <= 2; i++) mbGranada(g, i * w / 2 + (j % 2 ? w / 4 : 0) + w / 4, j * p + p / 2, e * 1.15, dibujo, base);
    for (let x = 0; x < w; x += 3) { g.fillStyle = `rgba(0,0,0,${.03 + r() * .05})`; g.fillRect(x, 0, 1, h); }
    g.fillStyle = 'rgba(0,0,0,.28)'; for (const x of [0, w / 2]) g.fillRect(x, 0, 2, h);
    mbNubes(g, w, h, r, 16, .08); mbGrano(g, w, h, r, 900, .11);
    const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, 'rgba(0,0,0,.32)'); d.addColorStop(.16, 'rgba(0,0,0,0)'); d.addColorStop(.8, 'rgba(0,0,0,0)'); d.addColorStop(1, 'rgba(0,0,0,.3)'); g.fillStyle = d; g.fillRect(0, 0, w, h);
  });
}
// estuco: color con veladuras, grano y, si se pide, grietas del revoco
function mbEstuco(base, semilla, grietas = 0, a = .09) {
  return canvasTex(512, 512, (g, w, h) => {
    const r = seeded(semilla); g.fillStyle = base; g.fillRect(0, 0, w, h);
    mbNubes(g, w, h, r, 44, a); mbGrano(g, w, h, r, 2200, .14);
    for (let i = 0; i < grietas; i++) {
      let x = r() * w, y = r() * h, q = r() * 6.3; const n = 5 + r() * 12;
      g.beginPath(); g.moveTo(x, y); for (let k = 0; k < n; k++) { q += (r() - .5) * 1.3; x += Math.cos(q) * 9; y += Math.sin(q) * 9; g.lineTo(x, y); }
      g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = .6 + r(); g.stroke();
    }
  });
}
// damero en diagonal de mármol blanco y negro, como en los interiores flamencos
function mbDameroTex() {
  return canvasTex(512, 512, (g, w) => {
    const r = seeded(511), q = w / 4;
    g.fillStyle = '#cfc7b6'; g.fillRect(0, 0, w, w);
    g.fillStyle = '#2b2a2a';
    for (let i = 0; i <= 4; i++) for (let j = 0; j <= 4; j++) { g.beginPath(); g.moveTo(i * q, j * q - q / 2); g.lineTo(i * q + q / 2, j * q); g.lineTo(i * q, j * q + q / 2); g.lineTo(i * q - q / 2, j * q); g.fill(); }
    g.strokeStyle = 'rgba(70,60,46,.6)'; g.lineWidth = 1.6;
    for (let k = -8; k <= 8; k++) { const o = k * q + q / 2; g.beginPath(); g.moveTo(o, 0); g.lineTo(o + w, w); g.moveTo(o, 0); g.lineTo(o - w, w); g.stroke(); }
    for (let i = 0; i < 70; i++) { let x = r() * w, y = r() * w, a = r() * 6; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) { a += r() - .5; x += Math.cos(a) * 14; y += Math.sin(a) * 14; g.lineTo(x, y); } g.strokeStyle = `rgba(${r() < .5 ? '245,240,230' : '60,52,44'},.22)`; g.lineWidth = .5 + r() * 1.5; g.stroke(); }
    mbNubes(g, w, w, r, 30, .08);
  });
}
// terrazo cortado: cuadro de mármol con círculo de pórfido y cintas, barro alrededor
function mbOpusTex() {
  return canvasTex(512, 512, (g, w) => {
    const r = seeded(523), m = w / 2;
    g.fillStyle = '#9a6248'; g.fillRect(0, 0, w, w);
    for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { g.fillStyle = `rgba(${r() < .5 ? '70,30,16' : '226,170,128'},${r() * .22})`; g.fillRect(i * 64 + 1, j * 64 + 1, 62, 62); }
    g.strokeStyle = 'rgba(60,28,14,.5)'; for (let i = 0; i <= 8; i++) { g.lineWidth = 2; g.strokeRect(i * 64, 0, 0, w); g.strokeRect(0, i * 64, w, 0); }
    g.fillStyle = '#ded5c2'; g.fillRect(64, 64, w - 128, w - 128);
    g.fillStyle = '#44554c'; g.fillRect(96, 96, w - 192, w - 192);
    g.fillStyle = '#ded5c2'; g.beginPath(); g.moveTo(m, 104); g.lineTo(w - 104, m); g.lineTo(m, w - 104); g.lineTo(104, m); g.fill();
    g.fillStyle = '#c7a35c'; g.beginPath(); g.arc(m, m, 92, 0, 7); g.fill();
    g.fillStyle = '#6b3a38'; g.beginPath(); g.arc(m, m, 78, 0, 7); g.fill();
    g.fillStyle = '#ded5c2'; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.beginPath(); g.moveTo(m, m); g.lineTo(m + Math.cos(a - .16) * 30, m + Math.sin(a - .16) * 30); g.lineTo(m + Math.cos(a) * 72, m + Math.sin(a) * 72); g.lineTo(m + Math.cos(a + .16) * 30, m + Math.sin(a + .16) * 30); g.fill(); }
    mbGrano(g, w, w, r, 3000, .25); mbNubes(g, w, w, r, 34, .1);
  });
}
// solería de barro con olambrillas azules
function mbBarroTex() {
  return canvasTex(512, 512, (g, w) => {
    const r = seeded(537), q = w / 4;
    g.fillStyle = '#d6c7a8'; g.fillRect(0, 0, w, w);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { g.fillStyle = ['#96573c', '#a06244', '#8c4e36', '#9a5c40'][(r() * 4) | 0]; g.fillRect(i * q + 2.5, j * q + 2.5, q - 5, q - 5); }
    mbNubes(g, w, w, r, 60, .11);
    for (let j = 0; j <= 4; j++) for (let i = 0; i <= 4; i++) {
      if ((i + j) % 2) continue; const x = i * q, y = j * q, t = 25;
      g.fillStyle = '#d6c7a8'; g.beginPath(); g.moveTo(x, y - t - 3); g.lineTo(x + t + 3, y); g.lineTo(x, y + t + 3); g.lineTo(x - t - 3, y); g.fill();
      g.fillStyle = '#e8e2d2'; g.beginPath(); g.moveTo(x, y - t); g.lineTo(x + t, y); g.lineTo(x, y + t); g.lineTo(x - t, y); g.fill();
      g.fillStyle = '#284f86'; for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(x + [9, 0, -9, 0][k], y + [0, 9, 0, -9][k], k % 2 ? 4 : 9, k % 2 ? 9 : 4, 0, 0, 7); g.fill(); }
      g.fillStyle = '#c9902c'; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill();
    }
    mbGrano(g, w, w, r, 3000, .2);
  });
}
function mbTarimaTex(tonos, semilla, junta = 'rgba(0,0,0,.6)') {
  return canvasTex(512, 512, (g, w) => {
    const r = seeded(semilla), n = 8, a = w / n;
    for (let i = 0; i < n; i++) {
      let y = -r() * 300;
      while (y < w) {
        const l = 160 + r() * 240; g.fillStyle = tonos[(r() * tonos.length) | 0]; g.fillRect(i * a, y, a, l);
        for (let k = 0; k < 14; k++) { g.strokeStyle = `rgba(${r() < .5 ? '0,0,0' : '210,170,120'},${.05 + r() * .12})`; g.lineWidth = .6 + r() * 1.6; const x = i * a + r() * a; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + r() * 8 - 4, y + l * .3, x + r() * 8 - 4, y + l * .7, x, y + l); g.stroke(); }
        g.fillStyle = junta; g.fillRect(i * a, y + l - 2, a, 2); y += l;
      }
      g.fillStyle = junta; g.fillRect(i * a, 0, 2, w);
    }
  });
}
function mbSueloTecnico(base, semilla, losa, motas) {
  return canvasTex(512, 512, (g, w) => {
    const r = seeded(semilla); g.fillStyle = base; g.fillRect(0, 0, w, w);
    mbNubes(g, w, w, r, 60, .09);
    for (let i = 0; i < motas; i++) { g.fillStyle = `rgba(${['30,36,34', '240,244,240', '120,128,126'][(r() * 3) | 0]},${.2 + r() * .4})`; g.fillRect(r() * w, r() * w, 1 + r() * 2, 1 + r() * 2); }
    if (losa) { g.strokeStyle = 'rgba(20,24,24,.35)'; g.lineWidth = 2; for (let i = 0; i <= losa; i++) { g.strokeRect(i * w / losa, 0, 0, w); g.strokeRect(0, i * w / losa, w, 0); } }
  });
}
function mbClaro(semilla, dibuja) {
  return canvasTex(256, 256, (g, w) => { const r = seeded(semilla); g.fillStyle = '#e4e0da'; g.fillRect(0, 0, w, w); dibuja(g, w, r); });
}
const mbVeta = () => mbClaro(541, (g, w, r) => {
  for (let i = 0; i < 90; i++) { const y = r() * w; g.strokeStyle = `rgba(${r() < .65 ? '60,32,14' : '255,240,220'},${.12 + r() * .22})`; g.lineWidth = .6 + r() * 2.4; g.beginPath(); for (let x = 0; x <= w; x += 16) g.lineTo(x, y + Math.sin(x * .02 + y) * 4 + Math.sin(x * .07 + i) * 1.5); g.stroke(); }
  mbGrano(g, w, w, r, 900, .25);
});
const mbPiedraTex = () => mbClaro(547, (g, w, r) => { mbNubes(g, w, w, r, 40, .08); mbGrano(g, w, w, r, 1800, .2); for (let i = 0; i < 14; i++) { let x = r() * w, y = r() * w, a = r() * 6; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { a += r() - .5; x += Math.cos(a) * 16; y += Math.sin(a) * 16; g.lineTo(x, y); } g.strokeStyle = `rgba(90,72,56,${.12 + r() * .18})`; g.lineWidth = .5 + r() * 1.4; g.stroke(); } });
const mbTramaTex = () => mbClaro(557, (g, w, r) => { for (let i = 0; i < w; i += 3) { g.fillStyle = 'rgba(0,0,0,.13)'; g.fillRect(i, 0, 1, w); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(0, i, w, 1); } mbNubes(g, w, w, r, 30, .1); mbGrano(g, w, w, r, 1600, .24); });
// azulejo de Talavera: flor azul y ocre; cuatro por lado, cada baldosa de 15 cm
function mbAzulejoTex() {
  return canvasTex(512, 512, (g, w) => {
    const r = seeded(563), q = w / 4;
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
      g.save(); g.translate(i * q + q / 2, j * q + q / 2);
      g.fillStyle = ['#ece5d0', '#e8dfc8', '#efe9d8'][(r() * 3) | 0]; g.fillRect(-q / 2, -q / 2, q, q);
      g.fillStyle = '#234a86'; for (let k = 0; k < 4; k++) { g.rotate(Math.PI / 2); g.beginPath(); g.moveTo(-q / 2, -q / 2); g.quadraticCurveTo(-q * .16, -q * .4, -q / 2, -q * .1); g.fill(); g.beginPath(); g.ellipse(0, -q * .26, q * .07, q * .17, 0, 0, 7); g.fill(); }
      g.fillStyle = '#c78a1f'; for (let k = 0; k < 4; k++) { g.rotate(Math.PI / 2); g.beginPath(); g.ellipse(q * .17, -q * .17, q * .05, q * .11, Math.PI / 4, 0, 7); g.fill(); }
      g.beginPath(); g.arc(0, 0, q * .09, 0, 7); g.fill(); g.fillStyle = '#2f6a4c'; g.beginPath(); g.arc(0, 0, q * .04, 0, 7); g.fill();
      g.restore();
      g.strokeStyle = 'rgba(80,66,44,.65)'; g.lineWidth = 2.5; g.strokeRect(i * q, j * q, q, q);
    }
    mbNubes(g, w, w, r, 30, .07);
  });
}
// malla electrosoldada de los peines: alambres claros sobre fondo transparente
function mbMallaTex() {
  return canvasTex(128, 128, (g, w) => {
    g.clearRect(0, 0, w, w);
    for (let i = 0; i < 4; i++) { const p = i * 32 + 8; g.fillStyle = '#cfd6da'; g.fillRect(p, 0, 4, w); g.fillRect(0, p, w, 4); g.fillStyle = '#6c757b'; g.fillRect(p + 4, 0, 1.5, w); g.fillRect(0, p + 4, w, 1.5); }
  });
}

function creaMatB(mats) {
  if (mats.mb_madera) return;
  const l = p => new THREE.MeshLambertMaterial(Object.assign({ vertexColors: true }, p));
  const pul = (p, r, e = .65, m = 0) => M(std(Object.assign({ vertexColors: true, roughness: r, metalness: m }, p), e));
  Object.assign(mats, {
    mb_flandes: l({ map: mbDamasco('#243a2e', '#3c5640', 601, .95) }),
    mb_florencia: l({ map: mbDamasco('#22344e', '#3b4a5c', 607, .7, 6) }),
    mb_cortes: l({ map: mbDamasco('#8a6526', '#a37d36', 613, 1.05) }),
    mb_sordo: l({ map: mbEstuco('#2e2823', 617, 70, .07) }),
    mb_granada: l({ map: mbDamasco('#5a1d20', '#702528', 619, 1, 3) }),
    mb_taller: l({ map: mbEstuco('#cdd0ca', 631, 0, .05) }),
    mb_nave: l({ map: mbEstuco('#8f9290', 641, 0, .07) }),
    mb_damero: pul({ map: mbDameroTex() }, .2, .8),
    mb_opus: pul({ map: mbOpusTex() }, .3, .7),
    mb_barro: pul({ map: mbBarroTex() }, .42, .55),
    mb_tarima: pul({ map: mbTarimaTex(['#2a1c13', '#33231a', '#231710', '#39281b'], 643) }, .3, .5),
    mb_linoleo: pul({ map: mbSueloTecnico('#8b948d', 647, 2, 7000) }, .34, .6),
    mb_losa: pul({ map: mbSueloTecnico('#6f7375', 653, 1, 3500) }, .46, .55),
    mb_madera: pul({ map: mbVeta() }, .36, .65),
    mb_piedra: pul({ map: mbPiedraTex() }, .42, .6),
    mb_tela: l({ map: mbTramaTex() }),
    mb_azulejo: pul({ map: mbAzulejoTex() }, .14, .9),
    mb_malla: l({ map: mbMallaTex(), alphaTest: .45, side: THREE.DoubleSide }),
    mb_vidrio: M(std({ vertexColors: true, roughness: .05, metalness: .1, transparent: true, opacity: .14, depthWrite: false }, 2.2)),
  });
}

export { creaMatB };
