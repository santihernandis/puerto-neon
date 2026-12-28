/* Caldera de hierro, tuberías, manómetros, bombillas, humedades, telarañas y los trastos del carbonero. */
import { gfx, seeded } from '../../motor/gfx.js';
import { HONDO_CA, bovedaCA } from './plano.js';
import { aroCA, barraCA, bolaCA, cajaCA, minimaCA, pon, tuboCA } from './piezas.js';

// caldera de carbón de hierro fundido: cuerpo con aros roblonados, hogar, cenicero, chimenea, manómetro y grifos
function calderaCA(G, x, z) {
  const M = G.K.OB.lote(0, 'metal'), L = G.K.OB.lote(0, 'liso');
  L.add(cajaCA(1.5, .16, 1.25, x, HONDO_CA + .08, z), '#6a5a50');
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) M.add(tuboCA(.07, .2, x + sx * .42, HONDO_CA + .26, z + sz * .36), '#272523');
  M.add(tuboCA(.6, 1.35, x, HONDO_CA + 1.03, z, 0, 0, 0, 18), '#3a3532'); M.add(pon(bolaCA(.6, 18, 7, 0, 6.283, 0, Math.PI / 2).scale(1, .5, 1), x, HONDO_CA + 1.7, z), '#34302d');
  for (const y of [.4, .9, 1.4, 1.68]) { M.add(pon(aroCA(.605, .025, 5, 22), x, HONDO_CA + y, z, Math.PI / 2), '#55453a'); for (let i = 0; i < (gfx.low ? 0 : 12); i++) M.add(pon(bolaCA(.018, 5, 3), x + Math.cos(i * .524) * .625, HONDO_CA + y, z + Math.sin(i * .524) * .625), '#7a6252'); }
  M.add(cajaCA(.5, .42, .1, x, HONDO_CA + .82, z + .58), '#2a2725'); M.add(cajaCA(.4, .32, .05, x, HONDO_CA + .82, z + .64), '#453a32'); for (let i = -2; i <= 2; i++) M.add(cajaCA(.028, .22, .03, x + i * .07, HONDO_CA + .82, z + .665), '#14110f');
  M.add(barraCA([x + .2, HONDO_CA + .82, z + .68], [x + .33, HONDO_CA + .82, z + .72], .016), '#a9957a'); for (const y of [.69, .95]) M.add(cajaCA(.06, .03, .06, x - .24, HONDO_CA + y, z + .64), '#77665a');
  M.add(cajaCA(.42, .16, .08, x, HONDO_CA + .46, z + .58), '#262321');
  M.add(tuboCA(.16, 1.1, x - .12, HONDO_CA + 2.35, z - .1, 0, 0, 0, 12), '#2f2c2a'); M.add(tuboCA(.2, .08, x - .12, HONDO_CA + 2.0, z - .1, 0, 0, 0, 12), '#55453a'); M.add(barraCA([x - .12, HONDO_CA + 2.85, z - .1], [x - .12, HONDO_CA + 2.95, z - .9], .16, 10), '#2f2c2a');
  M.add(tuboCA(.1, .06, x + .33, HONDO_CA + 1.42, z + .53, Math.PI / 2 - .1, 0, 0, 14), '#b8933f'); G.K.lamina(x + .33, 1.42, z + .565, .17, .17, 0, G.K.tex('ca_mano', 128, 128, g => { g.fillStyle = '#eee7d4'; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill(); g.strokeStyle = '#222'; g.lineWidth = 3; for (let i = 0; i <= 10; i++) { const a = 2.4 + i * .46; g.beginPath(); g.moveTo(64 + Math.cos(a) * 46, 64 + Math.sin(a) * 46); g.lineTo(64 + Math.cos(a) * 56, 64 + Math.sin(a) * 56); g.stroke(); } g.strokeStyle = '#a3261d'; g.lineWidth = 6; g.beginPath(); g.arc(64, 64, 51, 5.9, 6.95); g.stroke(); g.strokeStyle = '#111'; g.beginPath(); g.moveTo(64, 64); g.lineTo(36, 42); g.stroke(); g.fillStyle = '#333'; g.font = '700 15px serif'; g.textAlign = 'center'; g.fillText('kg/cm²', 64, 96); }), { trans: true });
  for (const s of [-1, 1]) { M.add(barraCA([x + s * .55, HONDO_CA + 1.45, z], [x + s * .82, HONDO_CA + 1.45, z], .045, 8), '#7b4a32'); M.add(barraCA([x + s * .82, HONDO_CA + 1.45, z], [x + s * .82, HONDO_CA + 2.3, z - .3], .045, 8), '#7b4a32'); M.add(pon(aroCA(.075, .012, 5, 10), x + s * .72, HONDO_CA + 1.53, z), '#9a3226'); }
  G.K.solido(x, z, 1.5, 1.3, 1.9);
}
// tubería corrida por una lista de puntos, con codos y abrazaderas
function tuberiaCA(G, pts, r, col) {
  const M = G.K.OB.lote(0, 'metal');
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); M.add(barraCA(a, b, r, 8), col);
    for (let d = .5; d < L && !gfx.low; d += 1.3) { const k = d / L; M.add(barraCA([a[0] + (b[0] - a[0]) * (k - .025 / L), a[1] + (b[1] - a[1]) * (k - .025 / L), a[2] + (b[2] - a[2]) * (k - .025 / L)], [a[0] + (b[0] - a[0]) * (k + .025 / L), a[1] + (b[1] - a[1]) * (k + .025 / L), a[2] + (b[2] - a[2]) * (k + .025 / L)], r * 1.3, 8), '#3b3531'); }
    M.add(pon(bolaCA(r * 1.35, 8, 6), b[0], b[1], b[2]), col);
  }
}
// bombilla colgando de su cable, con portalámparas; alumbra de verdad
function bombillaCA(G, x, z, alto, fuerza, color = '#ffc27a') {
  const top = bovedaCA(z, z < -.6 ? -6 : -.6, z < -.6 ? -.6 : 5), K = G.K;
  K.OB.lote(0, 'liso').add(barraCA([x, HONDO_CA + top, z], [x + .02, HONDO_CA + alto + .12, z], .006, 4), '#191512'); K.OB.lote(0, 'metal').add(tuboCA(.028, .07, x + .02, HONDO_CA + alto + .09, z), '#8a7a58');
  K.OB.lote(0, 'luz').add(pon(bolaCA(.05, 10, 8).scale(1, 1.25, 1), x + .02, HONDO_CA + alto, z), '#ffdf9c');
  K.foco(x, alto - .12, z, color, fuerza, { al: 7.5 });
}
// telaraña: radios y espiral en un plano de rincón (o: centro; u, v: los dos lados)
function telaranaCA(G, o, u, v, semilla) {
  if (minimaCA()) return;
  const r = seeded(semilla), B = G.K.OB.lote(0, 'liso'), n = 6, p = (i, k) => { const t = i / (n - 1); return [0, 1, 2].map(j => o[j] + (u[j] * (1 - t) + v[j] * t) * k); };
  const hilo = (a, b) => B.add(barraCA(a, b, .0022, 3), '#cfccc2');
  for (let i = 0; i < n; i++) hilo(o, p(i, 1));
  for (let k = .2; k < 1; k += .13) for (let i = 1; i < n; i++) { const a = p(i - 1, k + r() * .04), b = p(i, k + r() * .04), m = [0, 1, 2].map(j => (a[j] + b[j]) / 2 - (u[j] + v[j]) * .025); hilo(a, m); hilo(m, b); }
}
// charco: la misma losa, mojada y oscurecida, con su cerco de humedad
function charcoCA(G, x, z, r0, semilla) {
  const r = seeded(semilla), B = G.K.OB.lote(0, 'suelo'), R = Array.from({ length: 18 }, () => .75 + r() * .4);
  for (const [k, alto, col] of [[1.3, .003, '#5c564e'], [1, .005, '#454340'], [.55, .007, '#3a3d40']]) {
    const q = new THREE.CircleGeometry(r0 * k, 18), p = q.attributes.position, uv = q.attributes.uv;
    for (let i = 1; i < p.count; i++) { const f = R[(i - 1) % 18]; p.setXY(i, p.getX(i) * f, p.getY(i) * f * .7); }
    q.rotateX(-Math.PI / 2); q.translate(x, HONDO_CA + alto, z);
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 2.2, p.getZ(i) / 2.2);
    B.add(q, col);
  }
}
// salitre: una mancha de humedad que sube desde el suelo, difuminada, con su cerco blanquecino y motas de sal
const manchaSalitreCA = (g, w, h) => {
  const r = seeded(47), borron = (x, y, rx, ry, c, a) => { g.save(); g.translate(x, y); g.scale(rx, ry); const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(.6, `rgba(${c},${a * .6})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill(); g.restore(); };
  g.clearRect(0, 0, w, h);
  const alto = x => h * (.42 + .2 * Math.sin(x * .021 + 1) + .12 * Math.sin(x * .057));      // hasta dónde ha trepado la humedad
  for (let x = 30; x < w - 30; x += 9) { const t = alto(x); borron(x, h, 34, t, '52,36,28', .16); borron(x + r() * 14 - 7, h - t * .8, 16 + r() * 18, 8 + r() * 14, '214,196,172', .12 + r() * .1); }
  for (let i = 0; i < 900; i++) { const x = 24 + r() * (w - 48), y = h - alto(x) * (.55 + r() * .4); g.fillStyle = `rgba(232,222,204,${.12 + r() * .3})`; g.fillRect(x, y + r() * 14 - 7, 1 + r() * 2, 1 + r() * 2); }
};
function salitreCA(G, eje, c, u0, u1, d) {
  const u = (u0 + u1) / 2, e = c + d * .007, t = G.K.tex('ca_salitre', 512, 128, manchaSalitreCA);
  G.K.lamina(eje === 'x' ? e : u, .46, eje === 'x' ? u : e, Math.abs(u1 - u0) + .5, .92, eje === 'x' ? d * Math.PI / 2 : d > 0 ? 0 : Math.PI, t, { trans: true });
}
// escoba, cubo de cinc, farol de aceite y cajas
function trastosCA(G) {
  const K = G.K, M = K.OB.lote(0, 'metal'), W = K.OB.lote(0, 'madera');
  W.add(barraCA([3.1, HONDO_CA + .3, 4.82], [3.0, HONDO_CA + 1.6, 4.96], .018), '#8a6238'); for (let i = -4; i <= 4; i++) W.add(barraCA([3.09, HONDO_CA + .34, 4.82], [3.09 + i * .033, HONDO_CA + .01, 4.76 - Math.abs(i) * .004], .006, 4), '#b08d4a');
  for (const [x, z] of [[2.55, 4.55], [-6.4, -.9]]) { M.add(tuboCA(.14, .3, x, HONDO_CA + .15, z, 0, 0, 0, 12, .18), '#8b9296'); M.add(pon(aroCA(.18, .01, 4, 14), x, HONDO_CA + .3, z, Math.PI / 2), '#aab0b4'); M.add(pon(aroCA(.18, .007, 4, 12, Math.PI), x, HONDO_CA + .3, z), '#5c6164'); }
  for (const [x, y, z, s, a] of [[6.55, 0, 3.6, .55, .1], [6.55, .55, 3.62, .45, -.2], [6.55, 0, 4.4, .5, -.05]]) {
    for (let i = 0; i < 4; i++) W.add(cajaCA(s, s * .2, s, x, HONDO_CA + y + s * (.12 + i * .25), z, 0, a), i % 2 ? '#7c603f' : '#6b5135');
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) W.add(cajaCA(.04, s, .04, x + sx * s * .5 * Math.cos(a) + sz * s * .5 * Math.sin(a), HONDO_CA + y + s / 2, z - sx * s * .5 * Math.sin(a) + sz * s * .5 * Math.cos(a), 0, a), '#4f3a26');
  }
  K.solido(6.55, 3.6, .6, .6, 1); K.solido(6.55, 4.4, .55, .55, .5);
}

export { bombillaCA, calderaCA, charcoCA, salitreCA, telaranaCA, trastosCA, tuberiaCA };
