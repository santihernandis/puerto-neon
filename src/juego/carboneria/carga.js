/* Las tres piezas de la excavadora tal como viajan: las mismas de excavadora.js, encogidas para que quepan en la caja
   y fundidas en una malla por material (cuatro dibujos como mucho). En la camioneta van sobre dos tablones, por encima
   de los pasos de rueda, y sujetas con dos cinchas de pared a pared. En su sistema, +z es la cabina. */
import { Batch } from '../../motor/gfx.js';
import { materialesCarbo } from './mat.js';
import { barraCA, cajaCA } from './piezas.js';
import { excavadoraEX, rodarEX } from './excavadora.js';
import { poneBrazo } from './maniobra.js';

// la caja de la camioneta, medida sobre su modelo (que no se toca): suelo, medio ancho de pared, alto de pared y centro
const CAJA_CG = { suelo: .44, pared: .66, borde: .84, z: -1.43 };
const TABLON_CG = .22;      // los tablones levantan la carga por encima de los pasos de rueda
const CABE_CG = [1.12, 1.2, 1.36];      // ancho, alto y largo que puede ocupar una pieza (delante queda el arco de la caja)

const mCg = new THREE.Matrix4(), mCg2 = new THREE.Matrix4();
// copia en los lotes todo lo que cuelga de «raiz», con su sitio; de los instanciados, solo las que digan sus cuentas
function vuelcaCG(raiz, lotes, fuera) {
  raiz.updateMatrixWorld(true);
  raiz.traverse(q => {
    if (!q.isMesh || fuera.includes(q) || !q.geometry.attributes.color) return;
    const lote = lotes.get(q.material) || lotes.get(null);
    if (!q.isInstancedMesh) { lote.add(q.geometry.clone(), null, q.matrixWorld.clone()); return; }
    for (let i = q.userData.desde || 0; i < q.count; i++) { q.getMatrixAt(i, mCg); lote.add(q.geometry.clone(), null, mCg2.multiplyMatrices(q.matrixWorld, mCg).clone()); }
  });
}
// la pieza i suelta, con los tres ejes de la máquina (mira a +x)
function piezaCG(X, i) {
  if (i === 0) {      // la pluma tumbada con el balancín recogido debajo; los cilindros del brazo y la fresa, puestos
    poneBrazo(X, 1.42, .82, .4, null);
    const g = new THREE.Group(), t = new THREE.Group(), a = X.B.pluma.rotation.z;
    g.add(t); t.add(X.B.pluma, X.camisas, X.vastagos, X.mangas);
    X.B.pluma.updateMatrix(); t.position.copy(X.B.pluma.position).applyAxisAngle(new THREE.Vector3(0, 0, 1), -a).negate(); t.rotation.z = -a;
    // los dos de elevación y sus latiguillos se quedan con el cuerpo
    X.camisas.userData.desde = X.vastagos.userData.desde = 2; X.mangas.userData.desde = 24;
    return { g, fuera: [] };
  }
  if (i === 1) return { g: X.C.g, fuera: [X.C.faro, X.C.palancas] };
  rodarEX(X.O, 0); return { g: X.O.g, fuera: [] };
}
function cargaCA(i, enCaja) {
  const X = excavadoraEX(materialesCarbo()), mats = new Set();
  X.g.traverse(q => { if (q.isMesh && q.geometry.attributes.color && !q.material.transparent) mats.add(q.material); });
  const pint = X.O.g.children.find(q => q.isMesh).material, metal = X.camisas.material, liso = X.mangas.material;
  const lotes = new Map([[pint, new Batch()]]); if (!lotes.has(metal)) lotes.set(metal, new Batch()); if (!lotes.has(liso)) lotes.set(liso, new Batch()); lotes.set(null, lotes.get(metal));      // los pilotos van con el metal
  const P_ = piezaCG(X, i); vuelcaCG(P_.g, lotes, P_.fuera);
  // girada (el frente, hacia la cabina), encogida hasta caber y apoyada en el cero
  const caja = new THREE.Box3(), v = new THREE.Vector3();
  for (const B of new Set(lotes.values())) for (let k = 0; k < B.p.length; k += 3) caja.expandByPoint(v.set(-B.p[k + 2], B.p[k + 1], B.p[k]));
  const s = Math.min(CABE_CG[0] / (caja.max.x - caja.min.x), CABE_CG[1] / (caja.max.y - caja.min.y), CABE_CG[2] / (caja.max.z - caja.min.z)), alza = enCaja ? TABLON_CG : 0;
  const cx = (caja.min.x + caja.max.x) / 2, cz = (caja.min.z + caja.max.z) / 2;
  for (const B of new Set(lotes.values())) for (let k = 0; k < B.p.length; k += 3) {
    const x = B.p[k], z = B.p[k + 2], nx = B.n[k], nz = B.n[k + 2];
    B.p[k] = (-z - cx) * s; B.p[k + 1] = (B.p[k + 1] - caja.min.y) * s + alza; B.p[k + 2] = (x - cz) * s; B.n[k] = -nz; B.n[k + 2] = nx;
  }
  if (enCaja) amarraCG(lotes, liso, (caja.max.z - caja.min.z) * s);
  const g = new THREE.Group();
  for (const [m, B] of lotes) if (m && B.p.length) g.add(B.mesh(m, false, false));
  X.g.traverse(q => { if (q.isMesh) q.geometry.dispose(); });
  return g;
}
// dos tablones a lo largo y dos cinchas naranjas que pasan por encima de lo más alto de cada tramo, con su carraca
function amarraCG(lotes, liso, largo) {
  const B = lotes.get(liso), zs = [-largo * .24, largo * .26], borde = CAJA_CG.borde - CAJA_CG.suelo, ancho = CAJA_CG.pared;
  const tope = zs.map(z => {
    let y = TABLON_CG, x0 = -.3, x1 = .3;
    const pasan = [];
    for (const L of new Set(lotes.values())) for (let k = 0; k < L.p.length; k += 3) if (Math.abs(L.p[k + 2] - z) < .09) { y = Math.max(y, L.p[k + 1]); pasan.push([L.p[k], L.p[k + 1]]); }
    for (const [x, h] of pasan) if (h > y - .14) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); }
    return { y: y + .02, x0, x1 };
  });
  for (const x of [-.32, .32]) B.add(cajaCA(.13, TABLON_CG, Math.min(1.38, largo + .02), x, TABLON_CG / 2, 0), '#8a6236');
  zs.forEach((z, i) => {
    const t = tope[i], p = [[-ancho, borde - .1, z], [-ancho, borde, z], [t.x0 - .03, t.y, z], [t.x1 + .03, t.y, z], [ancho, borde, z], [ancho, borde - .1, z]];
    for (let k = 0; k < p.length - 1; k++) for (const d of [-.014, .014]) B.add(barraCA([p[k][0], p[k][1], z + d], [p[k + 1][0], p[k + 1][1], z + d], .015, 4), '#e8591c');
    B.add(cajaCA(.11, .07, .08, ancho - .02, borde + .02, z), '#2b2925');
  });
}
function sueltaCarga(o) { if (!o) return; if (o.parent) o.parent.remove(o); o.traverse(q => { if (q.isMesh) q.geometry.dispose(); }); }

export { CAJA_CG, cargaCA, sueltaCarga };
