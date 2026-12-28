/* El frente de excavación: boca apuntalada, cuatro tramos de tierra con su entibado, raíles de vagoneta,
   escombreras, herramientas y focos de obra. */
import { gfx, seeded } from '../../motor/gfx.js';
import { loteD } from './mat_d.js';

// bloque de tierra con la cara removida a golpes
function tierraFR(semilla) {
  const g = new THREE.BoxGeometry(.44, 2.4, 2.1, 3, gfx.low ? 6 : 12, gfx.low ? 6 : 11), p = g.attributes.position;
  const ruido = (x, y, z) => { const s = Math.sin(x * 41.3 + y * 17.7 + z * 29.1 + semilla * 7.3) * 43758.5; return s - Math.floor(s) - .5; };
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = ruido(x, y, z);
    p.setXYZ(i, x + a * .16 + (x > 0 ? Math.sin(y * 3 + z * 4 + semilla) * .1 - Math.max(0, y) * .09 : 0), y + (Math.abs(y) < 1.19 ? ruido(y, z, x) * .1 : 0), z + (Math.abs(z) < 1.04 ? ruido(z, x, y) * .09 : 0));
  }
  g.computeVertexNormals();
  const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, (p.getZ(i) + p.getX(i)) / 1.5, p.getY(i) / 1.5);
  const c = [], col = new THREE.Color(['#6e5038', '#60462f', '#785a40', '#56402c'][semilla % 4]).convertSRGBToLinear();
  for (let i = 0; i < p.count; i++) { const k = .8 + (ruido(p.getX(i), p.getY(i), p.getZ(i)) + .5) * .4; c.push(col.r * k, col.g * k, col.b * k); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
  return g;
}
function tramosFR(K, TM) {
  const r = seeded(21);
  for (let i = 0; i < 4; i++) {
    const x = 21.55 - i * .44;
    const b = new THREE.Mesh(tierraFR(i), K.OB.mats.md_tierra); b.position.set(x, 1.2, -21); K.suelto(22, -21, b); TM.bloques.push(b);
    const e = new THREE.Group(), L = loteD(null); e.position.set(x, 0, -21); e.visible = false;
    for (const s of [-1, 1]) {
      L.caja('md_madera', 0, 1.15, s * 1.0, .14, 2.3, .14, '#7a5430').caja('md_madera', 0, .05, s * 1.0, .24, .08, .24, '#64452a');
      L.caja('md_madera', 0, 2.2, s * .82, .1, .1, .5, '#64452a', 0, 0, s * .75);
      for (let k = 0; k < 5; k++) L.caja('md_madera', .0, .3 + k * .42, s * 1.085, .42, .17 + r() * .05, .03, k % 2 ? '#553a24' : '#6e4e2c', 0, (r() - .5) * .05);
      L.caja('metal', .075, 2.28, s * 1.0, .012, .16, .2, '#4a3a30');
    }
    L.caja('md_madera', 0, 2.38, 0, .18, .16, 2.3, '#7a5430');
    for (let k = -2; k <= 2; k++) L.caja('md_madera', 0, 2.48, k * .42, .45, .035, .36, k % 2 ? '#553a24' : '#64452a', (r() - .5) * .1);
    L.tubo('liso', [[-.22, 2.28, .7], [0, 2.22, .68], [.22, 2.28, .7]], .012, '#c89b2b', 6);
    L.bola('luz', 0, 2.2, .68, .045, .06, .045, '#ffdc90');
    L.mete(e, K.OB.mats); K.suelto(22, -21, e); TM.entibado.push(e);
  }
}
function montonFR(L, r, x, z, rx, rz, alto, n) {
  L.bola('md_tierra', x, -.02, z, rx, alto, rz, '#7a5a40', 1);
  for (let i = 0; i < n; i++) { const a = r() * 6.283, q = Math.sqrt(r()) * 1.15, s = .03 + r() * r() * .11; L.bola(i % 4 ? 'md_tierra' : 'md_hormigon', x + Math.cos(a) * rx * q, Math.max(.02, alto * (1 - q * q * .75)), z + Math.sin(a) * rz * q, s * 1.2, s * .8, s, i % 4 ? '#8a6648' : '#8f8a7e'); }
}
function focoObraFR(L, x, z, a) {
  for (let i = 0; i < 3; i++) { const b = a + i * 2.094; L.tubo('metal', [[x + Math.sin(b) * .36, 0, z + Math.cos(b) * .36], [x + Math.sin(b) * .06, .75, z + Math.cos(b) * .06], [x, .9, z]], .018, '#2b2f33', 6); }
  L.cil('metal', x, 1.2, z, .022, .022, .7, '#c89b2b', 8);
  for (const d of [-.2, .2]) {
    const px = x + Math.cos(a) * d, pz = z - Math.sin(a) * d, s = Math.sin(a), c = Math.cos(a);
    // en ejes del propio foco: u a lo ancho, v alto, w hacia delante
    const en = (k, u, v, w, lu, h, lw, col, inc) => L.caja(k, px + c * u + s * w, 1.6 + v, pz - s * u + c * w, lu, h, lw, col, a, 0, inc);
    en('metal', 0, 0, -.035, .24, .18, .03, '#b8901f'); en('metal', 0, 0, -.065, .16, .12, .04, '#9a7818');
    for (let i = -3; i <= 3; i++) en('metal', i * .026, 0, -.095, .008, .12, .03, '#2b2f33');
    // marco abierto, reflector plateado y el tubo de la lámpara
    for (const e of [-1, 1]) { en('metal', 0, e * .09, .012, .25, .018, .07, '#d0a526'); en('metal', e * .12, 0, .012, .018, .18, .07, '#d0a526'); en('metal', 0, e * .052, -.006, .21, .05, .006, '#c9cfd3', e * .6); }
    en('metal', 0, 0, -.018, .21, .16, .004, '#8a9298'); en('luz', 0, 0, -.004, .15, .022, .02, '#fff6d0');
    en('md_cristal', 0, 0, .04, .22, .16, .004, '#e8f4ff');
    // rejilla de protección
    for (let i = -2; i <= 2; i++) en('metal', i * .044, 0, .058, .005, .17, .005, '#22262a'); for (const v of [-.055, .055]) en('metal', 0, v, .058, .23, .005, .005, '#22262a');
    L.tubo('metal', [[px - s * .05, 1.68, pz - c * .05], [px - s * .1, 1.76, pz - c * .1], [px + s * .02, 1.73, pz + c * .02]], .009, '#22262a', 8);
  }
  L.caja('metal', x, 1.55, z, .42, .035, .035, '#2b2f33', a);
}
function obraFR(K, focos) {
  const r = seeded(55), L = loteD(K, 23, -21);
  // portada fija de la boca, con su aviso
  for (const z of [-22.18, -19.82]) { L.caja('md_madera', 20.3, 1.26, z, .24, 2.52, .2, '#64452a'); for (let i = 0; i < 3; i++) L.cil('metal', 20.43, .5 + i * .85, z, .025, .025, .03, '#3a2a22', 8, 'x'); }
  L.caja('md_madera', 20.3, 2.6, -21, .3, .22, 2.9, '#6e4e2c');
  for (let i = 0; i < 9; i++) L.caja('liso', 20.458, 2.6, -22.0 + i * .25, .006, .2, .1, i % 2 ? '#15171a' : '#d9ab1e', 0, 0, .0);
  // raíles de vagoneta desde el frente
  for (const z of [-21.3, -20.7]) L.caja('metal', 23.6, .045, z, 4.2, .035, .045, '#9aa0a4');
  for (let x = 21.7; x < 25.7; x += .45) L.caja('md_madera', x, .018, -21, .11, .028, .85, '#5a3e28', (r() - .5) * .12);
  // vagoneta volquete medio llena, apartada en su ramal
  const vx = 25.0, vz = -22.55;
  for (const d of [-.3, .3]) L.caja('metal', vx, .045, vz + d, 1.5, .035, .045, '#9aa0a4');
  for (const dx of [-.3, .3]) for (const dz of [-.3, .3]) L.cil('metal', vx + dx, .17, vz + dz, .12, .12, .06, '#2b2f33', 14, 'z');
  L.caja('metal', vx, .25, vz, .85, .07, .62, '#3a3f44').caja('metal', vx, .38, vz, .66, .04, .56, '#8a4a2a');
  for (const [dx, dz, w, d, rz, rx] of [[-.42, 0, .04, .7, .28, 0], [.42, 0, .04, .7, -.28, 0], [0, -.36, .94, .04, 0, -.16], [0, .36, .94, .04, 0, .16]]) L.caja('metal', vx + dx, .62, vz + dz, w, .5, d, '#8a4a2a', 0, rz, rx);
  montonFR(L, r, vx, vz, .42, .3, .18 + .62, 14);
  K.solido(vx, vz, 1.1, .8, .9);
  // escombreras a los lados de la boca
  montonFR(L, r, 21.0, -23.25, .8, .75, .62, 70); montonFR(L, r, 20.75, -24.1, .55, .55, .4, 30); montonFR(L, r, 20.9, -19.6, .6, .28, .26, 30);
  for (let i = 0; i < (gfx.low ? 30 : 90); i++) { const s = .012 + r() * r() * .06; L.bola('md_tierra', 21.5 + r() * r() * 2.4, s * .5, -23 + r() * 3.6, s * 1.3, s * .6, s, '#7a5a40'); }
  // tierra caída al pie del frente
  for (let i = 0; i < (gfx.low ? 24 : 70); i++) { const s = .025 + r() * r() * .11; L.bola('md_tierra', 21.8 + r() * r() * .55, s * .5 + r() * .04, -22 + r() * 2.0, s * 1.2, s * .7, s, i % 3 ? '#6e5038' : '#80603f'); }
  // sacos terreros
  for (let i = 0; i < 7; i++) { const nivel = i < 4 ? 0 : i < 6 ? 1 : 2, x = 22.55 + (i < 4 ? i * .42 : i < 6 ? .21 + (i - 4) * .5 : .5); L.bola('liso', x, .11 + nivel * .19, -24.45, .24, .12, .19, i % 2 ? '#b09868' : '#9c8658', 1); L.bola('liso', x + .2, .14 + nivel * .19, -24.45, .05, .06, .07, '#8a744a'); }
  K.solido(23.3, -24.45, 1.9, .5, .6);
  // martillo neumático en su trípode, pico, pala y manguera
  L.caja('metal', 22.6, .86, -22.5, .85, .24, .26, '#d4a62a').cil('metal', 22.05, .86, -22.5, .1, .13, .28, '#4a5057', 14, 'x').cil('metal', 21.7, .86, -22.5, .026, .026, .46, '#c4cacf', 8, 'x').cil('metal', 23.08, .86, -22.5, .08, .08, .12, '#2b2f33', 12, 'x');
  for (const [dx, dz] of [[-.3, -.3], [-.3, .3], [.45, 0]]) L.tubo('metal', [[22.6 + dx, 0, -22.5 + dz], [22.6 + dx * .2, .76, -22.5 + dz * .2]], .028, '#3a4046', 3);
  L.tubo('liso', [[23.1, .86, -22.5], [23.5, .4, -22.2], [23.3, .03, -21.9], [24.2, .03, -22.0], [24.6, .03, -23.3], [24.3, .03, -23.9]], .026, '#15171a', 30);
  L.tubo('md_madera', [[22.0, .02, -19.75], [22.25, .9, -19.5]], .022, '#7a5430', 3); L.caja('metal', 22.27, .95, -19.49, .4, .06, .05, '#4a5057', .9);
  L.tubo('md_madera', [[22.55, .14, -19.65], [22.85, 1.05, -19.45]], .022, '#7a5430', 3); L.caja('metal', 22.5, .1, -19.68, .22, .28, .025, '#59616a', -.5, .25);
  // compresor portátil
  L.cil('metal', 24.3, .42, -24.0, .24, .24, .9, '#c0392b', 18, 'x').caja('metal', 24.3, .76, -24.0, .5, .24, .3, '#3a4046').cil('metal', 24.55, .93, -23.86, .06, .06, .03, '#efe8d2', 14, 'z');
  for (const dx of [-.3, .3]) L.caja('metal', 24.3 + dx, .1, -24.0, .08, .2, .42, '#2b2f33');
  K.solido(24.3, -24.0, 1.0, .5, .9);
  // focos de obra apuntando al frente, con su cable
  focoObraFR(L, 23.75, -23.45, -1.0); focoObraFR(L, 23.2, -19.65, -2.15);
  L.tubo('liso', [[23.75, .03, -23.45], [24.4, .03, -23.0], [25.6, .03, -23.7], [27.5, .03, -24.3], [28.7, .9, -24.7]], .016, '#d9641f', 30);
  K.solido(23.75, -23.45, .5, .5, 1.7);
  focos.push({ x: 22.6, y: 1.6, z: -22.4, c: '#ffe0a0', i: 6.5, al: 5.5 }, { x: 22.4, y: 1.6, z: -20.0, c: '#ffe0a0', i: 4, al: 4.5 });
}
function amueblaFrenteD(K, focos, TM) { tramosFR(K, TM); obraFR(K, focos); }

export { amueblaFrenteD };
