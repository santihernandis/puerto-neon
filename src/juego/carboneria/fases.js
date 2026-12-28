/* Lo que va apareciendo según avanza el golpe: la mesa de planos, los focos de obra, el generador, el extractor,
   los puntales en acopio, los calzos de las piezas, los raíles, la vagoneta y el escombro. */
import { canvasTex, gfx, seeded } from '../../motor/gfx.js';
import { HONDO_CA, TZ_CA } from './plano.js';
import { MEDIO, aroCA, barraCA, bolaCA, cajaCA, minimaCA, pedrusco, pon, tuboCA } from './piezas.js';

// el plano del museo, grande, en azul, con la línea del túnel en rojo
const planoMesaCA = () => canvasTex(512, 320, (g, w, h) => {
  g.fillStyle = '#28517c'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(220,235,250,.18)'; g.lineWidth = 1; for (let x = 0; x < w; x += 24) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y < h; y += 24) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  g.strokeStyle = '#e3eefa'; g.lineWidth = 3; const q = (x, y, a, b, t) => { g.strokeRect(x, y, a, b); g.fillStyle = '#e3eefa'; g.font = '13px sans-serif'; g.textAlign = 'center'; g.fillText(t, x + a / 2, y + b / 2); };
  q(150, 40, 90, 70, 'CONTROL'); q(240, 40, 130, 70, 'ARCHIVO'); q(370, 40, 110, 70, 'GAS'); q(150, 110, 90, 90, 'LÁSERES'); q(240, 110, 130, 90, 'BÓVEDA CERO'); q(370, 110, 110, 90, 'ESCLUSA'); q(240, 200, 130, 60, 'ANDÉN');
  g.beginPath(); g.arc(305, 155, 30, 0, 7); g.stroke(); g.strokeStyle = '#ff7a52'; g.lineWidth = 5; g.setLineDash([12, 7]); g.beginPath(); g.moveTo(30, 270); g.lineTo(120, 250); g.lineTo(255, 182); g.stroke(); g.setLineDash([]);
  g.lineWidth = 3; g.beginPath(); g.arc(30, 270, 9, 0, 7); g.stroke(); g.fillStyle = '#ffb49a'; g.font = '700 17px sans-serif'; g.textAlign = 'left'; g.fillText('CARBONERÍA', 16, 300); g.fillText('6 m', 110, 236); g.fillStyle = '#e3eefa'; g.fillText('MUSEO · SÓTANO -1', 20, 30);
});

function limpioCA(G) {
  const K = G.K, W = K.OB.lote(0, 'madera'), M = K.OB.lote(0, 'metal'), L = K.OB.lote(0, 'liso'), x = .5, z = 1.4;
  // mesa de borriquetas con el plano
  for (let i = 0; i < 4; i++) W.add(cajaCA(1.75, .04, .265, x, HONDO_CA + .84, z - .4 + i * .268), ['#b08a58', '#a27d4d', '#b9935f', '#a98352'][i]);
  for (const dx of [-.62, .62]) { W.add(cajaCA(.08, .07, .92, x + dx, HONDO_CA + .785, z), '#7a5a38'); for (const s of [-1, 1]) for (const t of [-1, 1]) W.add(barraCA([x + dx, HONDO_CA + .76, z + s * .36], [x + dx + t * .17, HONDO_CA, z + s * .44], .025), '#8a6842'); W.add(barraCA([x + dx, HONDO_CA + .35, z - .4], [x + dx, HONDO_CA + .35, z + .4], .018), '#8a6842'); }
  K.lamina(x - .1, .866, z, 1.25, .78, 0, K.tex('ca_plano', 512, 320, g => g.drawImage(planoMesaCA().image, 0, 0, 512, 320)), { inc: -MEDIO });
  for (let i = 0; i < 3; i++) { L.add(tuboCA(.035, .7, x + .72 + i * .03, HONDO_CA + .9 + (i === 2 ? .05 : 0), z + .08 - i * .05, MEDIO, 0, .1 * i), ['#ddd5bd', '#c9d6e4', '#e8e0ca'][i]); }
  for (const [dx, dz, c] of [[-.78, .3, '#b03a2e'], [.55, -.38, '#2f5d80']]) { L.add(tuboCA(.042, .1, x + dx, HONDO_CA + .91, z + dz, 0, 0, 0, 10), c); M.add(pon(aroCA(.03, .007, 4, 8, Math.PI), x + dx + .045, HONDO_CA + .91, z + dz, 0, 0, -MEDIO), c); }
  M.add(tuboCA(.028, .2, x + .45, HONDO_CA + .89, z + .36, 0, 0, MEDIO, 10), '#2b2e31'); M.add(tuboCA(.042, .05, x + .57, HONDO_CA + .89, z + .36, 0, 0, MEDIO, 10), '#8a9096'); L.add(cajaCA(.22, .008, .02, x - .62, HONDO_CA + .87, z - .3, 0, .5), '#e8b820'); L.add(cajaCA(.2, .006, .014, x - .2, HONDO_CA + .873, z - .41, 0, -.2), '#e8b820');
  K.solido(x, z, 1.8, 1.05, .9);
  // termo, bocadillo a medias y taburete
  M.add(tuboCA(.055, .3, x + .78, HONDO_CA + 1.01, z - .34, 0, 0, 0, 12), '#8a9a9e'); M.add(tuboCA(.038, .07, x + .78, HONDO_CA + 1.19, z - .34), '#2b2e31'); L.add(pon(bolaCA(1, 8, 6).scale(.09, .035, .045), x - .68, HONDO_CA + .89, z - .36), '#c8934a');
  W.add(tuboCA(.17, .05, -.75, HONDO_CA + .48, 1.9, 0, 0, 0, 14), '#8a6842'); for (let i = 0; i < 3; i++) W.add(barraCA([-.75 + Math.cos(i * 2.09) * .1, HONDO_CA + .46, 1.9 + Math.sin(i * 2.09) * .1], [-.75 + Math.cos(i * 2.09) * .2, HONDO_CA, 1.9 + Math.sin(i * 2.09) * .2], .022), '#6e4f30'); K.solido(-.75, 1.9, .4, .4, .5);
}
// foco de obra: trípode, dos proyectores con rejilla y su cable
function focoObraCA(G, x, z, a, fuerza) {
  const M = G.K.OB.lote(0, 'metal'), y = HONDO_CA + 1.55, s = Math.sin(a), c = Math.cos(a);
  for (let i = 0; i < 3; i++) M.add(barraCA([x, HONDO_CA + .62, z], [x + Math.cos(i * 2.09) * .34, HONDO_CA, z + Math.sin(i * 2.09) * .34], .016), '#2e3033');
  M.add(barraCA([x, HONDO_CA + .55, z], [x, y, z], .022), '#8d9296'); M.add(barraCA([x - c * .26, y, z + s * .26], [x + c * .26, y, z - s * .26], .018), '#2e3033');
  for (const d of [-.2, .2]) {
    const px = x + c * d, pz = z - s * d; M.add(cajaCA(.24, .2, .11, px, y + .1, pz, 0, a), '#e0a21c'); for (let k = -1; k <= 1; k++) M.add(cajaCA(.008, .17, .012, px + c * k * .06 + s * .07, y + .1, pz - s * k * .06 + c * .07, 0, a), '#33302c');
    G.K.OB.lote(0, 'luz').add(cajaCA(.19, .15, .008, px + s * .059, y + .1, pz + c * .059, 0, a), '#fff3cf'); M.add(cajaCA(.26, .015, .16, px - s * .01, y + .215, pz - c * .01, 0, a), '#2e3033');
  }
  G.K.foco(x + s * .45, 1.75, z + c * .45, '#fff0d0', fuerza, { al: 7 }); G.K.solido(x, z, .42, .42, 1.8);
}
// cable por el suelo, con su comba
function cableCA(G, pts, col = '#161514') { const M = G.K.OB.lote(0, 'liso'); for (let i = 1; i < pts.length; i++) M.add(barraCA([pts[i - 1][0], HONDO_CA + .018, pts[i - 1][1]], [pts[i][0], HONDO_CA + .018, pts[i][1]], .016, 5), col); }
function generadorCA(G, x, z) {
  const M = G.K.OB.lote(0, 'metal'), L = G.K.OB.lote(0, 'liso'), rojo = '#a8382a';
  for (const sz of [-.3, .3]) { for (const [a, b] of [[[-.45, .06], [.45, .06]], [[-.45, .06], [-.45, .72]], [[.45, .06], [.45, .72]], [[-.45, .72], [.45, .72]]]) M.add(barraCA([x + a[0], HONDO_CA + a[1], z + sz], [x + b[0], HONDO_CA + b[1], z + sz], .024), '#24262a'); }
  for (const sx of [-.45, .45]) for (const y of [.06, .72]) M.add(barraCA([x + sx, HONDO_CA + y, z - .3], [x + sx, HONDO_CA + y, z + .3], .024), '#24262a');
  M.add(cajaCA(.42, .34, .4, x - .17, HONDO_CA + .28, z), '#4a4d50'); for (let i = 0; i < 6; i++) M.add(cajaCA(.3, .014, .43, x - .17, HONDO_CA + .24 + i * .034, z), '#6a6e72'); M.add(tuboCA(.17, .28, x + .22, HONDO_CA + .28, z, 0, 0, MEDIO, 14), '#2c2e31');
  L.add(cajaCA(.72, .17, .46, x, HONDO_CA + .57, z), rojo); L.add(cajaCA(.68, .04, .42, x, HONDO_CA + .67, z), rojo); M.add(tuboCA(.05, .035, x - .2, HONDO_CA + .71, z, 0, 0, 0, 10), '#1d1f22');
  L.add(cajaCA(.02, .24, .3, x + .45, HONDO_CA + .4, z), '#d8d4c8'); for (const [dy, dz, c] of [[.06, -.08, '#2fae62'], [.06, .06, '#c0392b'], [-.05, -.07, '#222'], [-.05, .07, '#222']]) M.add(tuboCA(.022, .02, x + .465, HONDO_CA + .4 + dy, z + dz, 0, 0, MEDIO, 8), c);
  M.add(tuboCA(.04, .3, x - .46, HONDO_CA + .34, z + .14, 0, 0, MEDIO, 8), '#6a5a50'); for (let i = 0; i < 6; i++) M.add(pon(aroCA(.085, .011, 5, 12), x + .5, HONDO_CA + .2 + i * .006, z, MEDIO), '#1a1918');
  // garrafa de gasoil
  L.add(cajaCA(.3, .4, .18, x - .8, HONDO_CA + .2, z + .15, 0, .3), '#3f6d3c'); L.add(cajaCA(.1, .06, .1, x - .86, HONDO_CA + .43, z + .13, 0, .3), '#2d4f2b'); M.add(barraCA([x - .76, HONDO_CA + .42, z + .17], [x - .66, HONDO_CA + .46, z + .2], .018), '#222');
  G.K.solido(x - .15, z, 1.5, .72, .75);
}
// ventilador extractor y su manguera de fuelle por una lista de puntos
function mangaCA(G, pts, r = .15) {
  const L = G.K.OB.lote(0, 'liso'), curva = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], HONDO_CA + p[1], p[2]))), n = Math.round(curva.getLength() / (gfx.low ? .42 : .2));
  L.add(new THREE.TubeGeometry(curva, n, r * .9, gfx.low ? 6 : 8, false), '#c2a52a'); const t = new THREE.Vector3(), Z = new THREE.Vector3(0, 0, 1), m = new THREE.Matrix4(), q = new THREE.Quaternion(), u = new THREE.Vector3(1, 1, 1);
  for (let i = 0; i <= n; i += minimaCA() ? 4 : 1) { curva.getTangentAt(i / n, t); const aro = aroCA(r * .93, r * .09, 3, 8); aro.applyMatrix4(m.compose(curva.getPointAt(i / n), q.setFromUnitVectors(Z, t), u)); L.add(aro, i % 3 ? '#8d7a22' : '#5c5018'); }
}
// abrazadera que sujeta la manguera al muro: el aro que la rodea y la pletina atornillada (eje: hacia dónde queda el muro; s: su sentido)
function grapaCA(G, x, y, z, eje, s) {
  const M = G.K.OB.lote(0, 'metal'), enZ = eje === 'z', muro = enZ ? 5 : -7, hueco = Math.abs(muro - (enZ ? z : x));
  M.add(pon(aroCA(.142, .018, 4, 12), x, HONDO_CA + y, z, 0, enZ ? MEDIO : 0), '#3a3430');
  M.add(enZ ? cajaCA(.05, .05, hueco - .1, x, HONDO_CA + y + .1, z + s * (hueco + .1) / 2) : cajaCA(hueco - .1, .05, .05, x + s * (hueco + .1) / 2, HONDO_CA + y + .1, z), '#3a3430');
  M.add(enZ ? cajaCA(.09, .2, .02, x, HONDO_CA + y + .08, muro - s * .012) : cajaCA(.02, .2, .09, muro - s * .012, HONDO_CA + y + .08, z), '#4a423c');
}
function extractorCA(G, x, z) {
  const M = G.K.OB.lote(0, 'metal');
  M.add(tuboCA(.34, .4, x, HONDO_CA + .48, z, MEDIO, 0, 0, 20), '#d07a1c'); for (const s of [-.21, .21]) { M.add(pon(aroCA(.34, .025, 6, 22), x, HONDO_CA + .48, z + s), '#2b2a28'); for (let i = 0; i < 6; i++) M.add(barraCA([x + Math.cos(i * .524) * .33, HONDO_CA + .48 + Math.sin(i * .524) * .33, z + s * 1.04], [x - Math.cos(i * .524) * .33, HONDO_CA + .48 - Math.sin(i * .524) * .33, z + s * 1.04], .006, 4), '#4a4744'); }
  M.add(tuboCA(.09, .1, x, HONDO_CA + .48, z - .24, MEDIO), '#2b2a28'); for (const s of [-.28, .28]) { M.add(barraCA([x + s, HONDO_CA, z - .26], [x + s, HONDO_CA, z + .26], .022), '#2b2a28'); M.add(barraCA([x + s, HONDO_CA, z], [x + s * .82, HONDO_CA + .3, z], .022), '#2b2a28'); }
  G.K.solido(x, z, .75, .55, .85);
}
function obraCarboCA(G) {
  focoObraCA(G, -5.9, -1.35, 2.2, 5.5); focoObraCA(G, -1.0, -5.3, -.9, 6);
  generadorCA(G, 6.0, .9); extractorCA(G, -6.3, 3.9);
  // del extractor a la calle: trepa por el muro, va grapada a él y sale por la boca de la tolva
  mangaCA(G, [[-6.3, .48, 4.15], [-6.0, .95, 4.66], [-5.45, 1.5, 4.83], [-4.8, 1.72, 4.83], [-4.42, 1.74, 4.84], [-4.22, 1.74, 4.99]]);
  for (const [x, y] of [[-5.45, 1.5], [-4.8, 1.72]]) grapaCA(G, x, y, 4.83, 'z', 1);
  for (const [z, y] of [[2.3, 1.72], [.2, 1.78], [-1.75, 2.0]]) grapaCA(G, -6.74, y, z, 'x', -1);
  mangaCA(G, [[-6.3, .48, 3.66], [-6.68, .8, 3.0], [-6.74, 1.72, 2.3], [-6.74, 1.78, .2], [-6.74, 1.9, -1.0], [-6.74, 2.0, -1.75]]);
  cableCA(G, [[5.5, .9], [4.2, .5], [2.2, -.4], [-.6, -1.4], [-2.2, -1.6], [-4.4, -1.35], [-5.8, -1.35]]); cableCA(G, [[-.6, -1.4], [-.8, -3.4], [-1.0, -5.2]]); cableCA(G, [[5.5, .9], [2.8, 2.9], [-.4, 3.6], [-1.6, 4.0]], '#c25a1c');
  // acopio de puntales: rollizos y tablones apilados junto al muro norte
  const W = G.K.OB.lote(0, 'madera'), r = seeded(71);
  for (let i = 0; i < 9; i++) { const f = i < 4 ? 0 : i < 7 ? 1 : 2, k = i - [0, 4, 7][f], z = -5.85 + k * .17 + f * .085, x = -3.5 + r() * .15; W.add(tuboCA(.078, 1.95, x, HONDO_CA + .08 + f * .14, z, 0, 0, MEDIO, 9), '#a98455'); for (const s of [-1, 1]) W.add(tuboCA(.079, .012, x + s * .975, HONDO_CA + .08 + f * .14, z, 0, 0, MEDIO, 9), '#d8b884'); }
  G.K.solido(-3.5, -5.6, 2.2, .7, .5);
}
// calzos para las tres piezas y la lona y las cinchas que las trajeron
function calzosCA(G) {
  const W = G.K.OB.lote(0, 'madera'), L = G.K.OB.lote(0, 'liso');
  for (const x of [-4.7, -3.5]) { for (const z of [-3.9, -3.3, -2.7]) W.add(cajaCA(.14, .1, .2, x, HONDO_CA + .05, z), '#8a6c45'); W.add(cajaCA(.18, .035, 1.5, x, HONDO_CA + .12, -3.3), '#a08058'); }
  for (const x of [-.3, .9]) W.add(cajaCA(.16, .2, .55, x, HONDO_CA + .1, -3.3), '#8a6c45');
  for (const x of [2.0, 3.6]) W.add(cajaCA(.14, .08, 1.5, x, HONDO_CA + .04, 2.4), '#8a6c45');
  L.add(cajaCA(1.1, .03, .8, 1.6, HONDO_CA + .016, -1.7, 0, .3), '#44604a'); for (let i = 0; i < 4; i++) L.add(cajaCA(.9 - i * .1, .05, .16, 1.55, HONDO_CA + .04 + i * .014, -1.95 + i * .15, 0, .3 + i * .06), i % 2 ? '#4c6a52' : '#3d5743');
  for (const [a, b, c] of [[[-2.3, -2.4], [-1.6, -1.9], '#d86a20'], [[-1.6, -1.9], [-.9, -2.2], '#d86a20'], [[-.9, -2.2], [-.5, -1.7], '#d86a20']]) L.add(barraCA([a[0], HONDO_CA + .012, a[1]], [b[0], HONDO_CA + .012, b[1]], .012, 4), c);
  G.K.OB.lote(0, 'metal').add(cajaCA(.5, .18, .24, 1.9, HONDO_CA + .09, -5.6), '#b23a2c'); G.K.OB.lote(0, 'metal').add(barraCA([1.72, HONDO_CA + .25, -5.6], [2.08, HONDO_CA + .25, -5.6], .012), '#222');
  for (let i = 0; i < 6; i++) G.K.OB.lote(0, 'metal').add(barraCA([1.4 + i * .06, HONDO_CA + .012, -5.25], [1.45 + i * .07, HONDO_CA + .012, -4.95], .012, 5), '#9aa0a4');
}
// vagoneta de mina: cuba volquete sobre cuatro ruedas, con escombro
function vagonetaCA(g, mats, Lote, x, carga) {
  const M = new Lote(), L = new Lote(), r = seeded(33);
  M.add(cajaCA(.9, .06, .5, 0, .24, 0), '#33302d'); for (const sx of [-.3, .3]) for (const sz of [-.27, .27]) { M.add(tuboCA(.11, .05, sx, .11, sz, MEDIO, 0, 0, 14), '#24221f'); M.add(tuboCA(.135, .012, sx, .11, sz - Math.sign(sz) * .028, MEDIO, 0, 0, 14), '#3c3935'); M.add(tuboCA(.035, .07, sx, .11, sz, MEDIO), '#8a8078'); }
  for (const s of [-1, 1]) { M.add(cajaCA(1.05, .42, .025, 0, .52, s * .31, s * .26), '#7a5a42'); M.add(cajaCA(1.12, .04, .05, 0, .73, s * .365), '#5a4434'); M.add(cajaCA(.025, .44, .66, s * .53, .52, 0, 0, 0, -s * .2), '#6c503c'); M.add(cajaCA(.05, .04, .74, s * .575, .73, 0), '#5a4434'); }
  M.add(cajaCA(.92, .03, .5, 0, .31, 0), '#4a3a2e'); M.add(barraCA([-.6, .7, -.3], [-.74, .78, -.3], .014), '#777'); M.add(barraCA([-.74, .78, -.3], [-.74, .78, .3], .016), '#777'); M.add(barraCA([-.6, .7, .3], [-.74, .78, .3], .014), '#777');
  if (carga) for (let i = 0; i < (gfx.low ? 20 : 40); i++) { const q = .05 + r() * .09; L.add(pon(pedrusco(q, i), (r() - .5) * .8, .6 + r() * .2 - Math.abs(i % 3) * .05, (r() - .5) * .42, r() * 3, r() * 6, 0), ['#7a5a3e', '#8d4f3a', '#8b8b86', '#6a4a32'][i % 4]); }
  const q = new THREE.Group(); q.add(M.mesh(mats.ca_metal, false, false)); if (L.p.length && !gfx.low) q.add(L.mesh(mats.ca_tierra, false, false)); q.position.set(x, HONDO_CA + .075, TZ_CA); g.add(q); return q;
}
// montón de escombro que crece con lo excavado; devuelve el grupo (se escala)
function escombroCA(mats, Lote) {
  const B = new Lote(), r = seeded(88);
  for (let i = 0; i < (gfx.low ? 40 : 90); i++) { const a = r() * 6.283, d = Math.sqrt(r()), y = .5 * (1 - d), q = .045 + r() * r() * .14; B.add(pon(pedrusco(q, i), Math.cos(a) * d * 1.05, y + q * .3, Math.sin(a) * d * .5, r() * 3, r() * 6, r()), ['#8a684a', '#75573c', '#97755a', '#8d4f3a', '#90908a'][i % (i < 90 ? 3 : 5)]); }
  const q = new THREE.Group(); q.add(B.mesh(mats.ca_tierra, false, false)); q.position.set(.1, HONDO_CA, -5.4); return q;
}

export { calzosCA, escombroCA, limpioCA, obraCarboCA, vagonetaCA };
