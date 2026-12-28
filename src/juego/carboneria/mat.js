/* Materiales de la carbonería: texturas claras y neutras dibujadas por código; el color lo pone cada pieza.
   Se crean al entrar por primera vez. */
import { M, canvasTex, gfx, seeded, std } from '../../motor/gfx.js';

const CA_M = {};
// grano menudo, manchas y arañazos sobre un fondo claro
function ruidoCA(g, w, h, r, n, manchas) {
  for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${r() < .55 ? '30,24,18' : '255,252,244'},${.04 + r() * .12})`; g.fillRect(r() * w, r() * h, 1 + r() * 4, 1 + r() * 3); }
  for (let i = 0; i < manchas; i++) { const x = r() * w, y = r() * h, q = 8 + r() * 46, d = g.createRadialGradient(x, y, 1, x, y, q); d.addColorStop(0, `rgba(30,22,14,${.08 + r() * .14})`); d.addColorStop(1, 'rgba(30,22,14,0)'); g.fillStyle = d; g.fillRect(x - q, y - q, q * 2, q * 2); }
}
const lisoTx = () => canvasTex(256, 256, (g, w, h) => {
  const r = seeded(911); g.fillStyle = '#e6e4df'; g.fillRect(0, 0, w, h); ruidoCA(g, w, h, r, 2600, 26);
  for (let i = 0; i < 90; i++) { const x = r() * w, y = r() * h; g.strokeStyle = `rgba(${r() < .5 ? '255,255,255' : '40,32,24'},${.15 + r() * .3})`; g.lineWidth = .7 + r(); g.beginPath(); g.moveTo(x, y); g.lineTo(x + r() * 30 - 15, y + r() * 8 - 4); g.stroke(); }
});
// aparejo de ladrilloTx: 8 hiladas por 4 ladrillos, con llaga clara, piezas de distinto tono, mordidas y hollín
const ladrilloTx = () => canvasTex(512, 512, (g, w, h) => {
  const r = seeded(313), bw = w / 4, bh = h / 8; g.fillStyle = '#b7aea0'; g.fillRect(0, 0, w, h);
  for (let j = 0; j < 8; j++) for (let i = -1; i < 4; i++) {
    const x = i * bw + (j % 2) * bw / 2, y = j * bh, t = 196 + (r() * 50 | 0), rr = seeded(1 + j * 7 + ((i + 4) % 4) * 31);
    g.fillStyle = `rgb(${t + 10},${t - 6},${t - 20})`; g.fillRect(x + 3, y + 3, bw - 6, bh - 6);
    g.fillStyle = 'rgba(255,250,240,.35)'; g.fillRect(x + 3, y + 3, bw - 6, 3); g.fillStyle = 'rgba(40,25,15,.35)'; g.fillRect(x + 3, y + bh - 6, bw - 6, 3);
    for (let k = 0; k < 30; k++) { g.fillStyle = `rgba(${rr() < .6 ? '60,35,25' : '255,240,220'},${.1 + rr() * .25})`; g.fillRect(x + 4 + rr() * (bw - 12), y + 4 + rr() * (bh - 12), 1 + rr() * 5, 1 + rr() * 3); }
  }
  ruidoCA(g, w, h, r, 2500, 18);
});
// suelo de losas gastadas, con juntas negras de carbonilla y charcos
const sueloTx = () => canvasTex(512, 512, (g, w, h) => {
  const r = seeded(77); g.fillStyle = '#c9c4ba'; g.fillRect(0, 0, w, h);
  for (let j = 0; j < 4; j++) for (let i = -1; i < 4; i++) { const x = i * 128 + (j % 2) * 64, t = 190 + (r() * 42 | 0); g.fillStyle = `rgb(${t},${t - 4},${t - 12})`; g.fillRect(x + 2, j * 128 + 2, 124, 124); g.fillStyle = 'rgba(30,25,20,.55)'; g.fillRect(x, j * 128, 128, 3); g.fillRect(x, j * 128, 3, 128); }
  ruidoCA(g, w, h, r, 5200, 40);
  for (let i = 0; i < 6; i++) { let x = r() * w, y = r() * h; g.strokeStyle = 'rgba(40,30,20,.45)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 7; k++) { x += r() * 30 - 15; y += r() * 26 - 6; g.lineTo(x, y); } g.stroke(); }
});
const maderaTx = () => canvasTex(256, 256, (g, w, h) => {
  const r = seeded(51); g.fillStyle = '#e2d8c6'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 150; i++) { const x = r() * w; g.strokeStyle = `rgba(90,62,34,${.1 + r() * .28})`; g.lineWidth = .6 + r() * 1.8; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + r() * 9 - 4, h * .33, x + r() * 9 - 4, h * .66, x, h); g.stroke(); }
  for (let i = 0; i < 9; i++) { g.fillStyle = 'rgba(80,52,28,.4)'; g.beginPath(); g.ellipse(r() * w, r() * h, 2 + r() * 4, 5 + r() * 10, 0, 0, 7); g.fill(); }
  g.fillStyle = 'rgba(50,34,18,.5)'; for (const x of [0, 85, 170]) g.fillRect(x, 0, 2, h); ruidoCA(g, w, h, r, 900, 8);
});
const tierraTx = () => canvasTex(512, 512, (g, w, h) => {
  const r = seeded(1201); g.fillStyle = '#cbbfae'; g.fillRect(0, 0, w, h); ruidoCA(g, w, h, r, 9000, 90);
  for (let i = 0; i < 420; i++) { const x = r() * w, y = r() * h, q = 2 + r() * r() * 17, t = 150 + (r() * 90 | 0); g.fillStyle = 'rgba(40,26,14,.45)'; g.beginPath(); g.ellipse(x + 1.5, y + 2.5, q, q * .72, r() * 3, 0, 7); g.fill(); g.fillStyle = `rgb(${t},${t - 10},${t - 24})`; g.beginPath(); g.ellipse(x, y, q, q * .7, r() * 3, 0, 7); g.fill(); }
  // golpes de pico: tajos cortos y oblicuos con su borde claro
  for (let i = 0; i < 70; i++) { const x = r() * w, y = r() * h, a = .9 + r() * .7, L = 10 + r() * 30; for (const [d, c, gr] of [[0, 'rgba(45,28,14,.5)', 3 + r() * 3], [3, 'rgba(255,240,215,.35)', 1.5]]) { g.strokeStyle = c; g.lineWidth = gr; g.beginPath(); g.moveTo(x + d, y); g.lineTo(x + d + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke(); } }
});
const hormigonTx = () => canvasTex(512, 512, (g, w, h) => {
  const r = seeded(2203); g.fillStyle = '#d3d3cf'; g.fillRect(0, 0, w, h); ruidoCA(g, w, h, r, 7000, 40);
  for (let i = 0; i < 700; i++) { const t = 110 + (r() * 110 | 0); g.fillStyle = `rgba(${t},${t},${t - 8},.75)`; g.beginPath(); g.ellipse(r() * w, r() * h, 2 + r() * 8, 2 + r() * 5, r() * 3, 0, 7); g.fill(); }
  g.fillStyle = 'rgba(40,40,40,.3)'; for (const y of [0, 170, 341]) g.fillRect(0, y, w, 3);
  for (let i = 0; i < 9; i++) { let x = r() * w, y = r() * h; g.strokeStyle = 'rgba(30,30,30,.5)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 8; k++) { x += r() * 34 - 17; y += r() * 30 - 8; g.lineTo(x, y); } g.stroke(); }
});

function materialesCarbo() {
  if (CA_M.ca_liso) return CA_M;
  const tl = lisoTx(), mate = (map, ro) => gfx.low ? new THREE.MeshLambertMaterial({ map, vertexColors: true }) : M(std({ map, vertexColors: true, roughness: ro === undefined ? .86 : ro }, .35));
  Object.assign(CA_M, {
    ca_liso: mate(tl, .72), ca_lad: mate(ladrilloTx()), ca_suelo: mate(sueloTx(), .62), ca_tierra: mate(tierraTx(), .97), ca_horm: mate(hormigonTx(), .9),
    ca_luz: new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }),
  });
  CA_M.ca_madera = gfx.low ? CA_M.ca_liso : mate(maderaTx(), .7);
  CA_M.ca_metal = gfx.low ? CA_M.ca_liso : M(std({ map: tl, vertexColors: true, roughness: .42, metalness: .55 }, .9));
  return CA_M;
}

export { CA_M, materialesCarbo };
