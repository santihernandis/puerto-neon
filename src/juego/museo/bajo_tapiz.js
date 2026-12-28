/* El tapiz del Tesoro, de dibujo propio: dos delfines afrontados entre roleos, cenefa de parra y cielo de estrellas. */
import { seeded } from '../../motor/gfx.js';
import { bjEn } from './bajo_comun.js';

const bjCurva = (g, c, a, p) => { g.strokeStyle = c; g.lineWidth = a; g.lineCap = 'round'; g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 6) g.bezierCurveTo(...p.slice(i, i + 6)); g.stroke(); };
function bjEstrella(g, x, y, R, c, n = 8) { g.fillStyle = c; g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n, q = i % 2 ? R * .42 : R; g.lineTo(x + Math.sin(a) * q, y - Math.cos(a) * q); } g.fill(); }
function bjHoja(g, x, y, a, L, c) { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(L * .4, -L * .42, L, 0); g.quadraticCurveTo(L * .4, L * .42, 0, 0); g.fill(); g.strokeStyle = 'rgba(30,24,10,.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, 0); g.lineTo(L * .8, 0); g.stroke(); g.restore(); }
// roleo: espiral con hojas que salen por fuera
function bjRoleo(g, x, y, R, s, c) {
  g.strokeStyle = c; g.lineWidth = 6; g.beginPath(); const p = [];
  for (let i = 0; i <= 60; i++) { const t = i / 60, a = t * 8.5 * s, q = R * (1 - t * .82); p.push([x + Math.cos(a) * q, y + Math.sin(a) * q, a]); }
  p.forEach((v, i) => i ? g.lineTo(v[0], v[1]) : g.moveTo(v[0], v[1])); g.stroke();
  for (let i = 3; i < 42; i += 6) bjHoja(g, p[i][0], p[i][1], p[i][2] + .5 * s, R * .34 * (1 - i / 80), i % 12 === 3 ? '#5f8f58' : '#8fae62');
  g.fillStyle = '#c9542f'; g.beginPath(); g.arc(p[60][0], p[60][1], R * .09, 0, 7); g.fill();
}
function bjDelfinDibujo(g, x, y, s) {
  g.save(); g.translate(x, y); g.scale(s, 1);
  const d = g.createLinearGradient(0, -110, 0, 100); d.addColorStop(0, '#2c6f8e'); d.addColorStop(.55, '#58a7b0'); d.addColorStop(1, '#e8dcb0');
  g.fillStyle = d; g.strokeStyle = '#e8c466'; g.lineWidth = 5; g.lineJoin = 'round';
  // cuerpo arqueado, con la cabeza abajo hacia el centro y la cola arriba
  g.beginPath(); g.moveTo(-18, 92); g.bezierCurveTo(30, 108, 60, 96, 82, 66); g.bezierCurveTo(132, 6, 118, -78, 46, -104); g.bezierCurveTo(70, -66, 68, -30, 40, -2); g.bezierCurveTo(14, 24, 8, 40, 4, 58); g.bezierCurveTo(-2, 68, -10, 72, -30, 74); g.lineTo(-6, 80); g.closePath(); g.fill(); g.stroke();
  for (const [a, b, c, e, f, h] of [[46, -104, 4, -138, -22, -108], [46, -104, 52, -150, 98, -146]]) { g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(c, e, f, h); g.quadraticCurveTo(c + 8, e + 34, a + 12, b + 8); g.fill(); g.stroke(); }
  g.beginPath(); g.moveTo(104, -40); g.quadraticCurveTo(160, -44, 150, 8); g.quadraticCurveTo(132, -14, 108, -4); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(46, 40); g.quadraticCurveTo(52, 86, 12, 100); g.quadraticCurveTo(28, 68, 26, 50); g.fill(); g.stroke();
  g.fillStyle = '#f6eed0'; g.beginPath(); g.arc(30, 66, 9, 0, 7); g.fill(); g.fillStyle = '#14202c'; g.beginPath(); g.arc(28, 67, 5, 0, 7); g.fill();
  g.strokeStyle = 'rgba(232,220,176,.8)'; g.lineWidth = 2.5; for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(56 + Math.sin(i * .55) * 34, 46 - i * 19, 11, -.4, 2.2); g.stroke(); }
  g.restore();
}
const bjPinta = (g, w, h) => {
  const r = seeded(1931), R = (c, m) => { g.fillStyle = c; g.fillRect(m, m, w - m * 2, h - m * 2); };
  R('#c9a14c', 0); R('#4a1420', 8); R('#c9a14c', 56); R('#12303c', 62); R('#e0c47a', 74); R('#163a46', 77);
  // cenefa: tallo ondulado con hojas y racimos
  for (const [n, L, pos] of [[34, w - 70, i => [35 + i, 32]], [34, w - 70, i => [35 + i, h - 32]], [14, h - 70, i => [32, 35 + i]], [14, h - 70, i => [w - 32, 35 + i]]]) {
    const ver = pos(0)[0] === pos(10)[0];
    g.strokeStyle = '#a98a4a'; g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= L; i += 6) { const [x, y] = pos(i), o = Math.sin(i / L * n * Math.PI) * 11; g.lineTo(x + (ver ? o : 0), y + (ver ? 0 : o)); } g.stroke();
    for (let k = 0; k < n; k++) { const [x, y] = pos((k + .5) * L / n), o = k % 2 ? -11 : 11; bjHoja(g, x + (ver ? o : 0), y + (ver ? 0 : o), r() * 6, 17, k % 3 ? '#739a55' : '#b9a45c'); g.fillStyle = k % 2 ? '#c9542f' : '#e8d49a'; for (const [a, b] of [[0, 0], [6, 2], [3, 7]]) { g.beginPath(); g.arc(x + a - (ver ? o : 0), y + b - (ver ? 0 : o), 3.4, 0, 7); g.fill(); } }
  }
  for (const x of [32, w - 32]) for (const y of [32, h - 32]) { g.fillStyle = '#12303c'; g.beginPath(); g.arc(x, y, 24, 0, 7); g.fill(); bjEstrella(g, x, y, 21, '#f0d27c'); }
  // campo: estrellas, roleos y olas
  for (let i = 0; i < 150; i++) bjEstrella(g, 90 + r() * (w - 180), 90 + r() * (h - 200), 2 + r() * 5, `rgba(240,214,130,${.35 + r() * .5})`, 4);
  for (const s of [-1, 1]) { const x = w / 2 + s * 372; bjRoleo(g, x, 170, 58, s, '#8fae62'); bjRoleo(g, x + s * 8, 316, 50, -s, '#b9a45c'); }
  for (let j = 0; j < 4; j++) { const y = h - 138 + j * 17, p = [80, y]; for (let x = 80; x < w - 90; x += 58) p.push(x + 18, y - 20, x + 46, y - 16, x + 58, y); bjCurva(g, ['#3f7f92', '#58a7b0', '#2c6478', '#d8c98e'][j], 7 - j, p); }
  // medallón central con una roseta, y un delfín a cada lado mirando hacia él
  const aro = (R, c) => { g.fillStyle = c; g.beginPath(); g.arc(w / 2, 232, R, 0, 7); g.fill(); };
  aro(108, '#e0b752'); aro(98, '#5a1826'); g.fillStyle = '#e8d49a'; for (let i = 0; i < 32; i++) { const a = i * Math.PI / 16; g.beginPath(); g.arc(w / 2 + Math.sin(a) * 88, 232 + Math.cos(a) * 88, 3.6, 0, 7); g.fill(); }
  for (let i = 0; i < 12; i++) bjHoja(g, w / 2, 232, i * Math.PI / 6 + .26, 78, i % 2 ? '#739a55' : '#b9a45c');
  bjEstrella(g, w / 2, 232, 62, '#f0d27c'); aro(17, '#c9542f');
  for (const s of [-1, 1]) bjDelfinDibujo(g, w / 2 + s * 150, 250, s * 1.22);
  bjEstrella(g, w / 2, 100, 20, '#f6e2a0');
  // trama del tejido
  for (let x = 0; x < w; x += 4) { g.fillStyle = 'rgba(20,10,6,.16)'; g.fillRect(x, 0, 1.4, h); } for (let y = 0; y < h; y += 4) { g.fillStyle = 'rgba(255,236,196,.07)'; g.fillRect(0, y, w, 1.4); }
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${r() < .5 ? '30,16,8' : '250,230,190'},.16)`; g.fillRect(r() * w, r() * h, 3, 2 + r() * 7); }
};

function bjTapiz(K) {
  if (!K.OB.mats.mc_tapiz) { const t = K.tex('mc_tapiz', 1024, 512, bjPinta); K.OB.mats.mc_tapiz = new THREE.MeshLambertMaterial({ map: t, vertexColors: true, emissive: new THREE.Color(.07, .06, .05), emissiveMap: t }); }
  const F = bjEn(K, -12, 15.8, Math.PI), P = (u, y) => { const q = F.p(u, .02); return [q[0], y, q[1]]; };
  K.OB.lote(F.id, 'mc_tapiz').quad(P(-2.3, 1.2), P(2.3, 1.2), P(2.3, 3.5), P(-2.3, 3.5), [[0, 0], [1, 0], [1, 1], [0, 1]], '#ffffff');
  // barra de latón con sus anillas y los flecos
  F.tubo([-2.45, 3.56, .04], [2.45, 3.56, .04], .025, '#d8aa40', 'mc_orot', 8); for (const s of [-1, 1]) F.bola(s * 2.47, 3.56, .04, .055, .055, .055, '#d8aa40', 'mc_orot', 10);
  for (let u = -2.2; u < 2.3; u += .22) F.b(u, 3.49, .03, .035, .08, .012, '#8a6a2c');
  for (let u = -2.28; u < 2.3; u += .057) F.b(u, 1.1, .022, .016, .1, .006, '#c9a14c');
}

export { bjTapiz };
