/* El carbón y lo suyo: montones, carboneras de tablones, sacos, palas, carretilla, báscula, serones y cisco por el suelo. */
import { gfx, seeded } from '../../motor/gfx.js';
import { HONDO_CA, sueloCA } from './plano.js';
import { aroCA, barraCA, cajaCA, cilCA, minimaCA, pedrusco, pon, tuboCA } from './piezas.js';

const NEGROS = ['#22201f', '#2c2927', '#1a1918', '#383331', '#262b30'];
// montón de carbón: un cono de fondo y pedruscos encima, más menudos cuanto más arriba
function montonCA(G, x, z, rx, rz, alto, n, semilla, solido = true) {
  const r = seeded(semilla), B = G.K.OB.lote(0, 'liso'), cono = new THREE.ConeGeometry(1, 1, gfx.low ? 8 : 14, gfx.low ? 2 : 3, true), p = cono.attributes.position;
  for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + .16 * Math.sin(a * 5 + semilla) + .09 * Math.sin(a * 11 + p.getY(i) * 7); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); }
  cono.scale(rx * .92, alto * .9, rz * .92); cono.computeVertexNormals(); cono.translate(x, HONDO_CA + alto * .45, z); B.add(cono, '#1d1b1a');
  for (let i = 0; i < n * (minimaCA() ? .15 : gfx.low ? .3 : 1); i++) {
    const a = r() * 6.283, d = Math.sqrt(r()), y = alto * Math.max(0, 1 - d) * (.85 + r() * .25), q = (.045 + r() * r() * .11) * (1.2 - y / alto * .5);
    B.add(pon(pedrusco(q, semilla + i), x + Math.cos(a) * d * rx, HONDO_CA + y + q * .35, z + Math.sin(a) * d * rz, r() * 3, r() * 6, r() * 3), NEGROS[i % NEGROS.length]);
  }
  if (solido) G.K.solido(x, z, rx * 1.5, rz * 1.5, alto);
}
// cisco y pedazos sueltos por el suelo, sin estorbar
function ciscoCA(G, x, z, rx, rz, n, semilla) {
  const r = seeded(semilla), B = G.K.OB.lote(0, 'liso');
  for (let i = 0; i < n * (minimaCA() ? .1 : gfx.low ? .25 : 1); i++) { const q = .012 + r() * r() * .045; B.add(pon(pedrusco(q, i, .6), x + (r() - .5) * rx * 2, HONDO_CA + q * .4, z + (r() - .5) * rz * 2, 0, r() * 6, 0), NEGROS[i % 5]); }
}
// saco de arpillera lleno: almohadón con bultos de carbón, culo cuadrado con sus picos, boca fruncida y atada
function sacoCA(G, x, y, z, a, tumbado, tono = '#6f5d40') {
  const B = G.K.OB.lote(0, 'liso'), q = new THREE.BoxGeometry(.44, .6, .3, gfx.low ? 2 : 5, minimaCA() ? 2 : gfx.low ? 3 : 7, gfx.low ? 1 : 3), p = q.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) / .22, v = (p.getY(i) + .3) / .6, w = p.getZ(i) / .15, boca = Math.max(0, (v - .7) / .3), panza = 1 + .16 * Math.sin(v * Math.PI) - .06 * v;
    const bulto = v > .02 && v < .72 ? 1 + .09 * Math.sin(u * 4.1 + v * 13 + x * 5) * Math.sin(w * 3.3 + v * 9 + z * 7) : 1;
    const ru = Math.sqrt(1 - .42 * w * w), rw = Math.sqrt(1 - .5 * u * u);      // sección redondeada: sin esto parece una caja
    p.setXYZ(i, u * ru * .23 * panza * bulto * (1 - boca * boca * .72), v * .62 + (v < .05 ? .04 * (u * u + w * w - .6) : 0), w * rw * .175 * panza * bulto * (1 - boca * .8));
  }
  q.computeVertexNormals();
  const cu = aroCA(.05, .014, 5, 9); cu.rotateX(Math.PI / 2); cu.scale(1.2, 1, .7); cu.translate(0, .625, 0);
  const pico = cilCA(.085, .045, .09, 8, 1, true); pico.scale(1, 1, .5); pico.translate(0, .67, 0);
  const cos = new THREE.BoxGeometry(.012, .42, .012); cos.translate(.09, .27, .172);
  for (const [g, c] of [[q, tono], [pico, tono], [cu, '#c2ab78'], [cos, '#5d4c30']].slice(0, minimaCA() ? 2 : 4)) { if (tumbado) { g.translate(0, -.34, 0); g.rotateZ(Math.PI / 2); g.translate(0, .21, 0); g.scale(1, .85, 1.1); } B.add(pon(g, x, y, z, 0, a, 0), c); }
}
// pala carbonera apoyada: hoja ancha con bordes subidos, cubo, astil y puño
function palaCA(G, x, z, a, inc) {
  const M = G.K.OB.lote(0, 'metal'), W = G.K.OB.lote(0, 'madera'), y = sueloCA(x, z), m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(inc, a, 0, 'YXZ')), new THREE.Vector3(1, 1, 1));
  const at = (L, q, c) => { q.applyMatrix4(m); L.add(q, c); };
  at(M, cajaCA(.28, .34, .016, 0, .17, 0), '#4d4946'); for (const s of [-1, 1]) at(M, cajaCA(.016, .3, .07, s * .148, .16, .03), '#5a5450'); at(M, cajaCA(.26, .02, .016, 0, .006, .008), '#8d8882');
  at(M, tuboCA(.028, .14, 0, .4, 0), '#3c3835'); at(W, tuboCA(.019, .82, 0, .86, 0), '#8a6238'); at(W, tuboCA(.017, .18, 0, 1.29, 0, 0, 0, Math.PI / 2), '#6e4c2b');
  for (const s of [-1, 1]) at(W, tuboCA(.012, .1, s * .055, 1.24, 0, 0, 0, s * .8), '#6e4c2b');
}
// carretilla de chapa: caja abocinada, rueda, patas y varales
function carretillaCA(G, x, z, a, llena) {
  const M = G.K.OB.lote(0, 'metal'), P = G.K.OB.lote(0, 'liso'), m = new THREE.Matrix4().makeRotationY(a).setPosition(x, HONDO_CA, z), at = (L, q, c) => { q.applyMatrix4(m); L.add(q, c); };
  at(M, cajaCA(.62, .03, .42, 0, .34, 0), '#4e5a52'); for (const s of [-1, 1]) { at(M, cajaCA(.72, .28, .025, 0, .47, s * .25, s * .34), '#56635a'); at(M, cajaCA(.025, .3, .58, s * .37, .47, 0, 0, 0, -s * .42), '#4e5a52'); at(M, barraCA([s * -.4, .6, -.31], [s * -.4, .6, .31], .014), '#7c4a2c'); }
  for (const s of [-1, 1]) at(M, barraCA([.62, .2, s * .07], [-.82, .5, s * .27], .022), '#33302d');
  const rueda = aroCA(.17, .05, 6, 14); rueda.translate(.62, .2, 0); at(P, rueda, '#201e1d'); at(M, tuboCA(.06, .12, .62, .2, 0, Math.PI / 2), '#77706a');
  for (const s of [-1, 1]) { at(M, barraCA([-.4, .4, s * .2], [-.5, 0, s * .24], .02), '#33302d'); at(P, tuboCA(.026, .14, -.86, .51, s * .28, 0, 0, Math.PI / 2 - .18), '#241d18'); }
  if (llena) { const r = seeded(5); for (let i = 0; i < 40; i++) at(P, pon(pedrusco(.05 + r() * .05, i), (r() - .5) * .5, .48 + r() * .14, (r() - .5) * .3, r() * 3, r() * 6, 0), NEGROS[i % 5]); }
  G.K.solido(x, z, Math.abs(Math.cos(a)) * 1.3 + Math.abs(Math.sin(a)) * .6, Math.abs(Math.sin(a)) * 1.3 + Math.abs(Math.cos(a)) * .6, .7);
}
// báscula de plataforma con columna, romana de latón y pesas
function basculaCA(G, x, z) {
  const M = G.K.OB.lote(0, 'metal'), W = G.K.OB.lote(0, 'madera');
  M.add(cajaCA(.82, .1, .66, x, HONDO_CA + .09, z), '#2f4038'); for (let i = 0; i < 4; i++) W.add(cajaCA(.76, .03, .145, x, HONDO_CA + .155, z - .23 + i * .153), i % 2 ? '#7a5a38' : '#6d4f31');
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) M.add(tuboCA(.05, .05, x + sx * .34, HONDO_CA + .025, z + sz * .26), '#22211f');
  for (const s of [-1, 1]) M.add(barraCA([x + .46, HONDO_CA + .1, z + s * .26], [x + .5, HONDO_CA + 1.05, z + s * .06], .024), '#2f4038');
  M.add(cajaCA(.09, .1, .2, x + .5, HONDO_CA + 1.08, z), '#2f4038'); M.add(cajaCA(.04, .03, .7, x + .5, HONDO_CA + 1.2, z - .08), '#b8933f'); M.add(cajaCA(.03, .06, .02, x + .5, HONDO_CA + 1.15, z), '#b8933f');
  for (let i = 0; i < 16; i++) M.add(cajaCA(.044, .02, .006, x + .5, HONDO_CA + 1.217, z - .4 + i * .04), '#2a241c');
  M.add(tuboCA(.035, .07, x + .5, HONDO_CA + 1.17, z - .3), '#c9a24a'); M.add(barraCA([x + .5, HONDO_CA + 1.19, z - .42], [x + .5, HONDO_CA + 1.0, z - .42], .006, 4), '#77706a'); for (let i = 0; i < 3; i++) M.add(tuboCA(.055, .028, x + .5, HONDO_CA + .99 - i * .032, z - .42), '#4a4540');
  for (let i = 0; i < 4; i++) { const r = .075 - i * .012; M.add(tuboCA(r, r * 1.3, x - .55 + i * .0, HONDO_CA + r * .65, z - .2 + i * .15, 0, 0, 0, 8, r * .8), '#3b3936'); M.add(pon(aroCA(r * .4, .01, 4, 8), x - .55, HONDO_CA + r * 1.4, z - .2 + i * .15), '#3b3936'); }
  G.K.solido(x - .05, z, 1.2, .7, 1.2);
}
// carbonera de tablones con postes: guarda el género separado
function carboneraCA(G, x0, x1, z, fondo, rotulo) {
  const W = G.K.OB.lote(0, 'madera');
  for (let i = 0; i < 4; i++) W.add(cajaCA(x1 - x0, .15, .045, (x0 + x1) / 2, HONDO_CA + .09 + i * .17, z), ['#5a4230', '#4f3a29', '#634a34'][i % 3]);
  for (const x of [x0, x1]) { W.add(cajaCA(.1, .9, .1, x, HONDO_CA + .45, z), '#3f2d1f'); W.add(cajaCA(.05, .62, fondo, x, HONDO_CA + .33, z + fondo / 2), '#4a3526'); }
  G.K.solido((x0 + x1) / 2, z, x1 - x0, .12, .8);
  if (rotulo) G.K.lamina((x0 + x1) / 2, .5, z - .03, .55, .16, Math.PI, G.K.tex('ca_rot_' + rotulo, 256, 72, (g, w, h) => { g.fillStyle = '#2a241d'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d8cfbb'; g.lineWidth = 3; g.strokeRect(5, 5, w - 10, h - 10); g.fillStyle = '#e8e0cd'; g.font = '700 38px Georgia,serif'; g.textAlign = 'center'; g.fillText(rotulo, w / 2, 50); }));
}

export { basculaCA, carboneraCA, carretillaCA, ciscoCA, montonCA, palaCA, sacoCA };
