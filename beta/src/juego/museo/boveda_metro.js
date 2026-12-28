/* S12 · La estación abandonada de 1924: bóveda de azulejo biselado, carteles, vía con balasto y agua,
   escala a la calle y cuadros eléctricos. El frente de excavación está en boveda_frente.js. */
import { gfx, seeded } from '../../motor/gfx.js';
import { loteD } from './mat_d.js';

const Z0_MT = -24.85, Z1_MT = -17.15, ARR_MT = 2.15, FLE_MT = 1.4;
const arcoMT = a => [ARR_MT + Math.sin(a) * FLE_MT, -21 - Math.cos(a) * (Z1_MT - Z0_MT) / 2];    // [y, z]

function bovedaMT(K) {
  const n = gfx.low ? 10 : 20, B = K.lote(25, -21, 'md_azulejo'), C = K.lote(25, -21, 'liso');
  let largo = 0, prev = arcoMT(0);
  for (let i = 0; i < n; i++) {
    const q = arcoMT((i + 1) / n * Math.PI), d = Math.hypot(q[0] - prev[0], q[1] - prev[1]), v0 = largo / .6, v1 = (largo + d) / .6;
    B.quad([20.15, prev[0], prev[1]], [29.85, prev[0], prev[1]], [29.85, q[0], q[1]], [20.15, q[0], q[1]], [[0, v0], [9.7 / 1.2, v0], [9.7 / 1.2, v1], [0, v1]], '#aca798');
    largo += d; prev = q;
  }
  // arcos fajones de ladrillo y cenefa verde en el arranque
  for (const x of [20.4, 23.6, 26.8, 29.6]) for (let i = 0; i < n; i++) {
    const a = arcoMT((i + .5) / n * Math.PI), p = arcoMT(i / n * Math.PI), q = arcoMT((i + 1) / n * Math.PI), l = Math.hypot(q[0] - p[0], q[1] - p[1]) + .02;
    const g = new THREE.BoxGeometry(.34, .09, l); g.rotateX(-Math.atan2(q[0] - p[0], q[1] - p[1])); g.translate(x, a[0] - .02, a[1]); K.lote(25, -21, 'liso').add(g, i % 2 ? '#8a4a32' : '#9c5638');
  }
  for (const z of [Z0_MT + .02, Z1_MT - .02]) { C.box(25, ARR_MT - .02, z, 9.7, .12, .05, '#1f5c48'); C.box(25, ARR_MT - .13, z, 9.7, .035, .04, '#c8a24a'); C.box(25, .12, z, 9.7, .24, .04, '#1f4a3c'); }
  // desconchones y humedad: manchas oscuras y ladrillo a la vista
  const r = seeded(1924);
  for (let i = 0; i < 9; i++) { const z = i % 2 ? Z0_MT + .03 : Z1_MT - .03, x = 20.8 + r() * 8.4, y = .4 + r() * 1.4; for (let j = 0; j < 7; j++) C.box(x + (j % 3) * .19 - (j / 3 | 0) * .06, y + (j / 3 | 0) * .09, z, .17, .075, .012, ['#7a3f2a', '#8d4c32', '#6a3626'][j % 3]); }
}
const CARTELES_MT = [
  ['ANÍS', 'LA GIRALDILLA', 'dulce · seco · digestivo', '#a8262a', '#f2e4c0', 0],
  ['BALNEARIO', 'DE VALDEAGUA', 'aguas ferruginosas · 12 pts.', '#1f5c6e', '#efe2bc', 1],
  ['SOMBREROS', 'HIJOS DE PARDO', 'Concepción, 7 · flexibles y hongos', '#2b2a24', '#d9b45a', 2],
  ['GRAN CIRCO', 'BELTRAMI', 'leones · trapecio · 3 funciones', '#d99a22', '#2c1a10', 3],
  ['JABÓN', 'LA LAVANDERA', 'blanquea sin frotar', '#2f6a44', '#f4ecd0', 4],
];
function cartelMT(K, i, x, y, z, a) {
  const [t1, t2, t3, fondo, tinta, dib] = CARTELES_MT[i];
  const t = K.tex('md_cartel' + i, 256, 384, (g, w, h) => {
    g.fillStyle = fondo; g.fillRect(0, 0, w, h); g.strokeStyle = tinta; g.lineWidth = 5; g.strokeRect(10, 10, w - 20, h - 20); g.lineWidth = 2; g.strokeRect(19, 19, w - 38, h - 38);
    g.fillStyle = tinta; g.textAlign = 'center'; g.font = '700 38px Georgia, serif'; g.fillText(t1, w / 2, 66, w - 40); g.font = '900 30px Georgia, serif'; g.fillText(t2, w / 2, 104, w - 40);
    g.save(); g.translate(w / 2, 220); g.lineWidth = 6;
    if (dib === 0) { g.fillRect(-26, -40, 52, 110); g.fillRect(-10, -86, 20, 50); g.fillStyle = fondo; g.fillRect(-20, -5, 40, 42); g.fillStyle = tinta; g.beginPath(); g.arc(0, 16, 12, 0, 7); g.fill(); }
    else if (dib === 1) { g.beginPath(); g.arc(0, -20, 34, 0, 7); g.fill(); for (let k = 0; k < 12; k++) { g.rotate(.5236); g.fillRect(-3, -78, 6, 30); } g.setTransform(1, 0, 0, 1, 0, 0); g.translate(w / 2, 220); for (let k = 0; k < 3; k++) { g.beginPath(); for (let x_ = -90; x_ <= 90; x_ += 10) g.lineTo(x_, 40 + k * 16 + Math.sin(x_ * .1) * 6); g.stroke(); } }
    else if (dib === 2) { g.fillRect(-48, -60, 96, 84); g.beginPath(); g.ellipse(0, 26, 92, 20, 0, 0, 7); g.fill(); g.fillStyle = fondo; g.fillRect(-48, 2, 96, 12); }
    else if (dib === 3) { g.beginPath(); g.moveTo(0, -80); g.lineTo(90, -10); g.lineTo(70, 70); g.lineTo(-70, 70); g.lineTo(-90, -10); g.fill(); g.fillStyle = fondo; for (const k of [-45, 0, 45]) { g.beginPath(); g.moveTo(0, -80); g.lineTo(k - 12, 70); g.lineTo(k + 12, 70); g.fill(); } }
    else { g.beginPath(); g.ellipse(0, 20, 74, 40, 0, 0, 7); g.fill(); g.fillStyle = fondo; g.font = '700 24px Georgia'; g.fillText('PURO', 0, 29); g.strokeStyle = tinta; g.lineWidth = 3; for (const [x_, y_, q] of [[-40, -40, 18], [0, -55, 26], [44, -36, 14]]) { g.beginPath(); g.arc(x_, y_, q, 0, 7); g.stroke(); } }
    g.restore(); g.fillStyle = tinta; g.font = 'italic 17px Georgia, serif'; g.fillText(t3, w / 2, h - 40, w - 44);
    const r = seeded(60 + i); for (let k = 0; k < 90; k++) { const x_ = r() * w, y_ = r() * h, q = r() * r() * 30; g.fillStyle = `rgba(${r() < .7 ? '70,45,20' : '225,220,205'},${.1 + r() * .22})`; g.beginPath(); g.arc(x_, y_, q, 0, 7); g.fill(); }
    g.fillStyle = '#cfc8b4'; g.beginPath(); g.moveTo(w, h); g.lineTo(w - 60 - r() * 30, h); g.lineTo(w - 28, h - 34); g.lineTo(w, h - 70); g.fill();
  });
  const s = Math.sin(a), k = Math.cos(a);
  K.g(x, y - .6, z, .86, 1.2, .025, a, '#1f4a3c', 'liso');
  K.lamina(x + s * .016, y, z + k * .016, .76, 1.1, a, t);
}
function azulejosMT(K) {
  // nombre de la estación en cerámica azul
  const t = K.tex('md_prado_mt', 768, 160, (g, w, h) => {
    g.fillStyle = '#e8e4d6'; g.fillRect(0, 0, w, h); g.fillStyle = '#163a6b'; g.fillRect(14, 14, w - 28, h - 28); g.strokeStyle = '#c8a24a'; g.lineWidth = 5; g.strokeRect(24, 24, w - 48, h - 48);
    g.fillStyle = '#f2eee0'; g.textAlign = 'center'; g.font = '700 82px Georgia, serif'; g.fillText('P R A D O', w / 2, 108);
    g.strokeStyle = 'rgba(8,20,40,.45)'; g.lineWidth = 2; for (let x = 0; x < w; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y < h; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  });
  K.lamina(25.2, 1.62, -24.82, 2.7, .56, 0, t); K.lamina(24.75, 1.62, -17.18, 2.0, .42, Math.PI, t);
  cartelMT(K, 0, 22.3, 1.35, -24.825, 0); cartelMT(K, 1, 23.35, 1.35, -24.825, 0); cartelMT(K, 2, 27.5, 1.35, -24.825, 0);
  cartelMT(K, 3, 21.9, 1.35, -17.175, Math.PI); cartelMT(K, 4, 26.3, 1.35, -17.175, Math.PI); cartelMT(K, 1, 27.35, 1.35, -17.175, Math.PI);
}
function viaMT(K) {
  const r = seeded(77), L = loteD(K, 25, -18.4);
  // cama de balasto entre el bordillo del andén y el muro sur
  L.caja('md_tierra', 25, .012, -18.2, 9.7, .02, 1.75, '#5a5048');
  for (let i = 0; i < (gfx.low ? 180 : 520); i++) { const s = .022 + r() * .05; L.bola('liso', 20.2 + r() * 9.6, s * .4, -19.0 + r() * 1.65, s * 1.3, s * .7, s, ['#77716a', '#5f5a54', '#8b847a', '#4c4640'][i % 4]); }
  for (let x = 20.45; x < 29.7; x += .62) L.caja('md_madera', x + (r() - .5) * .05, .06, -18.2, .22, .08, 1.55, r() < .3 ? '#4a3424' : '#62452e', (r() - .5) * .08);
  for (const z of [-18.68, -17.72]) {
    L.caja('metal', 25, .11, z, 9.7, .022, .12, '#6a4434').caja('metal', 25, .15, z, 9.7, .07, .028, '#6a4434').caja('metal', 25, .197, z, 9.7, .032, .062, '#b7bdc1');
    for (let x = 20.45; x < 29.7; x += .62) for (const d of [-.08, .08]) L.cil('metal', x, .115, z + d, .018, .018, .03, '#3a2a22', 6);
    for (const x of [23.4, 26.5]) L.caja('metal', x, .15, z, .4, .06, .055, '#4a3a30');
  }
  // bordillo de piedra del andén, con su raya y losas sueltas
  for (let x = 20.15; x < 29.8; x += .97) L.caja('md_hormigon', x + .485, .05, -19.17, .95, .1, .26, '#b9b3a4');
  L.caja('liso', 25, .103, -19.14, 9.6, .006, .09, '#c89b2b'); L.caja('liso', 25, .004, -19.52, 9.6, .006, .06, '#d8d2c0');
  // agua entre las traviesas
  for (const [x, z, a, b] of [[22.1, -18.2, .9, .42], [25.9, -18.0, 1.3, .55], [28.4, -18.45, .7, .5], [24.0, -21.9, .55, .38], [27.4, -22.4, .8, .5]]) {
    const n = 16, g = new THREE.Shape(); for (let i = 0; i <= n; i++) { const t = i / n * 6.283, q = .7 + r() * .35; g[i ? 'lineTo' : 'moveTo'](Math.cos(t) * a * q, Math.sin(t) * b * q); }
    const s = new THREE.ShapeGeometry(g); s.rotateX(-Math.PI / 2); s.translate(x, z < -20 ? .006 : .05, z); L.add('md_agua', s, '#141a1c');
  }
  // bocas de túnel en los dos testeros, con sus dovelas
  for (const [x, d] of [[20.16, 1], [29.84, -1]]) {
    const s = new THREE.Shape(); s.moveTo(-.86, 0); s.lineTo(.86, 0); s.lineTo(.86, 1.35); s.absarc(0, 1.35, .86, 0, Math.PI, false); s.closePath();
    const g = new THREE.ShapeGeometry(s, 16); g.rotateY(d * Math.PI / 2); g.translate(x + d * .004, 0, -18.25); L.add('luz', g, '#030304');
    for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI; L.caja('liso', x + d * .04, 1.35 + Math.sin(a) * .98, -18.25 + Math.cos(a) * .98, .1, .27, .22, i % 2 ? '#8a4a32' : '#9c5638', 0, 0, Math.PI / 2 - a); }
    for (let y = .12; y < 1.35; y += .24) for (const z of [-.98, .98]) L.caja('liso', x + d * .04, y, -18.25 + z, .1, .22, .24, (y * 9 | 0) % 2 ? '#8a4a32' : '#9c5638');
  }
}
function escalaMT(K, focos) {
  const x = 29.7, z = -21, L = loteD(K, x, z);
  for (const d of [-.27, .27]) { L.cil('metal', x, 1.55, z + d, .028, .028, 3.1, '#8a5a3a', 8); for (const y of [.5, 1.7, 2.9]) L.caja('metal', x + .08, y, z + d, .16, .04, .04, '#5a6268'); L.tubo('metal', [[x, 3.05, z + d], [x - .02, 3.3, z + d], [x + .1, 3.42, z + d]], .028, '#8a5a3a', 8); }
  for (let y = .32; y < 3.1; y += .31) L.cil('metal', x, y, z, .018, .018, .54, '#a8764e', 8, 'z');
  // boca de alcantarilla en lo alto, con la luz de la calle
  L.cil('metal', 29.45, 3.3, z, .48, .48, .14, '#3a4248', 24).cil('luz', 29.45, 3.228, z, .38, .38, .008, '#cfe4ff', 24);
  for (let i = -2; i <= 2; i++) L.caja('metal', 29.45 + i * .14, 3.21, z, .035, .02, .76, '#22262a');
  const t = K.tex('md_salida_mt', 256, 128, (g, w, h) => { g.fillStyle = '#e8e4d6'; g.fillRect(0, 0, w, h); g.fillStyle = '#163a6b'; g.fillRect(8, 8, w - 16, h - 16); g.fillStyle = '#f2eee0'; g.font = '700 40px Georgia'; g.textAlign = 'center'; g.fillText('SALIDA ↑', w / 2, 60); g.font = '500 22px Georgia'; g.fillText('Paseo del Prado', w / 2, 100); });
  K.lamina(29.82, 2.1, -22.0, .9, .45, -Math.PI / 2, t);
  focos.push({ x: 29.0, y: 2.8, z, c: '#a8c8ff', i: 5, al: 4.5 });
  // dos apliques estancos en el testero, a los lados de la escala
  for (const az of [-19.55, -22.75]) {
    L.cil('metal', 29.8, 2.05, az, .15, .15, .08, '#2b3a34', 16, 'x').cil('luz', 29.745, 2.05, az, .11, .11, .04, '#ffe2a8', 16, 'x');
    for (const d of [-.05, .05]) L.caja('metal', 29.715, 2.05, az + d, .012, .26, .012, '#22262a'); L.caja('metal', 29.715, 2.05, az, .012, .012, .26, '#22262a');
    L.cil('metal', 29.82, 1.15, az, .014, .014, 1.72, '#59616a', 6);
    focos.push({ x: 29.1, y: 2.0, z: az, c: '#ffd596', i: 4.5, al: 4.5 });
  }
}
function cuadrosMT(K) {
  const L = loteD(K, 27.5, -24);
  // cuadro de mármol con cuchillas, aisladores y voltímetros
  const x = 28.75, z = -24.74;
  L.caja('md_madera', x, 1.35, z, 1.5, 1.36, .08, '#5a3a24').caja('md_hormigon', x, 1.35, z + .045, 1.36, 1.22, .03, '#8d9488');
  for (let i = 0; i < 3; i++) {
    const px = x - .42 + i * .42;
    for (const y of [1.05, 1.4]) { L.cil('liso', px, y, z + .09, .035, .05, .06, '#e8e2d0', 12, 'z'); L.caja('metal', px, y, z + .125, .06, .045, .02, '#b8773a'); }
    L.caja('metal', px, i === 1 ? 1.3 : 1.22, z + (i === 1 ? .22 : .15), .03, i === 1 ? .28 : .38, .016, '#b8773a', 0, 0, i === 1 ? .7 : 0).cil('liso', px, i === 1 ? 1.43 : 1.4, z + (i === 1 ? .3 : .17), .03, .03, .14, '#15171a', 8, 'x');
    L.cil('metal', px, 1.78, z + .08, .11, .11, .05, '#b8934a', 20, 'z').cil('liso', px, 1.78, z + .108, .09, .09, .006, '#efe8d2', 20, 'z').caja('liso', px + .02, 1.8, z + .114, .006, .09, .002, '#8d1f22', 0, -.5 + i * .4);
    L.tubo('liso', [[px, .98, z + .1], [px + .05, .7, z + .14], [px - .06, .35, z + .1], [px - .2 + i * .2, .03, z + .2]], .018, i === 1 ? '#6a1a14' : '#1c1a16', 14);
    L.tubo('liso', [[px, 1.93, z + .05], [px, 2.15, z + .1], [px + .2, 2.3, z + .2]], .016, '#1c1a16', 8);
  }
  for (const [px, w] of [[20.75, .5]]) { L.caja('metal', px, 1.35, -17.24, w, .72, .16, '#5a6a5e').caja('metal', px, 1.35, -17.33, w - .08, .64, .02, '#6c7e70').caja('metal', px + .14, 1.3, -17.35, .03, .14, .03, '#15171a').cil('metal', px, .5, -17.22, .035, .035, 1.0, '#6a737b', 8).cil('metal', px, 2.0, -17.22, .035, .035, .6, '#6a737b', 8); }
  K.hojaPared('md_rot', 28, x, 2.25, -24.7, .5, .125, 0);
}
function mobiliarioMT(K, focos) {
  // banco de listones con patas de fundición
  const L = loteD(K, 25.5, -24.3);
  for (let i = 0; i < 4; i++) L.caja('md_madera', 25.5, .46, -24.4 + i * .13, 2.4, .045, .105, '#8a5a36');
  for (let i = 0; i < 3; i++) L.caja('md_madera', 25.5, .66 + i * .13, -24.5 - i * .025, 2.4, .105, .035, '#8a5a36', 0, 0, -.18);
  for (const d of [-1.05, 0, 1.05]) { L.tubo('metal', [[25.5 + d, 0, -23.98], [25.5 + d, .32, -24.08], [25.5 + d, .43, -24.05]], .03, '#1f3a30', 8); L.tubo('metal', [[25.5 + d, 0, -24.55], [25.5 + d, .4, -24.45], [25.5 + d, .72, -24.55], [25.5 + d, 1.0, -24.62]], .03, '#1f3a30', 10); L.caja('metal', 25.5 + d, .42, -24.24, .06, .05, .56, '#1f3a30'); }
  K.solido(25.5, -24.25, 2.5, .65, .9);
  // farola de hierro fundido con fanal
  K.torno(28.55, 0, -23.7, [[0, 0], [.24, 0], [.2, .1], [.11, .16], [.09, .5], [.055, .62], [.045, 2.0], [.08, 2.08], [.04, 2.14], [0, 2.14]], '#1f3a30', gfx.low ? 8 : 14, 'metal');
  K.cil(28.55, 2.14, -23.7, .11, .17, .3, '#ffe0a0', 6, 'luz'); K.cil(28.55, 2.44, -23.7, .24, .02, .15, '#1f3a30', 6, 'metal'); K.solido(28.55, -23.7, .45, .45, 2.4);
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; K.c(28.55 + Math.sin(a) * .14, 2.14, -23.7 + Math.cos(a) * .14, .022, .3, .022, '#1f3a30', false, 'metal'); }
  focos.push({ x: 28.3, y: 2.2, z: -23.4, c: '#ffd890', i: 3, al: 4 });
  // lámparas esmaltadas colgando de la bóveda, una fundida
  for (const [x, z, on] of [[22.6, -21.2, 1], [26.2, -21.2, 1], [24.4, -18.4, 0]]) {
    K.cil(x, 3.0, z, .008, .008, .52, '#15171a', 6, 'liso'); K.cil(x, 2.86, z, .28, .06, .15, '#24463a', gfx.low ? 10 : 18, 'metal'); K.cil(x, 2.84, z, .05, .07, .06, on ? '#ffe8b8' : '#4a463c', 10, on ? 'luz' : 'liso');
    if (on) focos.push({ x, y: 2.7, z, c: '#ffcf8a', i: 3.6, al: 5.5 });
  }
  focos.push({ x: 25, y: .6, z: -21, c: '#8a94a8', i: 2.2, al: 7 });
}
function amueblaMetroD(K, focos) { bovedaMT(K); azulejosMT(K); viaMT(K); escalaMT(K, focos); cuadrosMT(K); mobiliarioMT(K, focos); }

export { amueblaMetroD };
