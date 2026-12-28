/* Piezas menudas compartidas por la carbonería: una obra por grupo (lo que se ve en cada fase) y formas repetidas. */
import { Batch, gfx } from '../../motor/gfx.js';
import { creaKit } from '../banco/kit.js';
import { OX_CA, sueloCA } from './plano.js';
import { CA_M } from './mat.js';

// cada grupo se amuebla con su propio juego de piezas: sus lotes, sus obstáculos y sus lámparas
function grupoCA(id, raiz) {
  const g = new THREE.Group(), lotes = {}, G = { id, g, lotes, cajas: [], focos: [] };
  raiz.add(g);
  const OB = { mats: CA_M, focos: G.focos, lote: (_, k) => lotes[k] || (lotes[k] = new Batch()), grupo: () => g };
  G.K = creaKit(OB, { OX: OX_CA, alto_: sueloCA, sala_: () => ({ id }), cajas: G.cajas, tope: 6 });
  return G;
}
// los lotes se agrupan por material; en calidad baja madera y metal comparten el de lo liso
function cierraCA(G) {
  G.junto = new Map();
  for (const k in G.lotes) { const m = CA_M['ca_' + k] || CA_M.ca_liso, a = G.junto.get(m); if (!a) G.junto.set(m, G.lotes[k]); else sumaCA(a, G.lotes[k]); delete G.lotes[k]; }
}
function sumaCA(a, B) { for (const c of ['p', 'n', 'c', 'u']) for (let i = 0; i < B[c].length; i++) a[c].push(B[c][i]); }
// todo lo que se ve en una fase se funde en una sola malla por material
function fundeCA(grupos, raiz, previas) {
  for (const q of previas) { raiz.remove(q); q.geometry.dispose(); }
  const todo = new Map(); previas.length = 0;
  for (const G of grupos) for (const [m, B] of G.junto) { if (!todo.has(m)) todo.set(m, new Batch()); sumaCA(todo.get(m), B); }
  for (const [m, B] of todo) { if (!B.p.length) continue; const q = B.mesh(m, false, false); q.matrixAutoUpdate = false; raiz.add(q); previas.push(q); }
}
const MEDIO = Math.PI / 2;
const mPz = new THREE.Matrix4(), euPz = new THREE.Euler(), quPz = new THREE.Quaternion(), v1Pz = new THREE.Vector3(), v2Pz = new THREE.Vector3(), unoPz = new THREE.Vector3(1, 1, 1), arrPz = new THREE.Vector3(0, 1, 0);
// geometría girada (rx, ry, rz) y puesta en (x, y, z); para Batch.add o K.geo
function pon(q, x, y, z, rx = 0, ry = 0, rz = 0) { q.applyMatrix4(mPz.compose(v1Pz.set(x, y, z), quPz.setFromEuler(euPz.set(rx, ry, rz)), unoPz)); return q; }
const cajaCA = (w, h, d, x, y, z, rx, ry, rz) => pon(new THREE.BoxGeometry(w, h, d), x, y, z, rx, ry, rz);
const tuboCA = (r, h, x, y, z, rx, ry, rz, seg = 8, r1 = r) => pon(cilCA(r1, r, h, seg), x, y, z, rx, ry, rz);
// barra redonda entre dos puntos
function barraCA(a, b, r, seg = 6) {
  v2Pz.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const L = v2Pz.length(), q = cilCA(r, r, L, seg);
  q.applyMatrix4(mPz.compose(v1Pz.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), quPz.setFromUnitVectors(arrPz, v2Pz.divideScalar(L || 1)), unoPz));
  return q;
}
// en mínima (el modo tostadora) se quitan además detalles menudos: el tope son 40.000 triángulos a la vista
const minimaCA = () => gfx.quality === 'minima';
// en calidad baja los redondos se hacen con la mitad de caras; en mínima, con un tercio
const carasCA = (n, min) => gfx.low ? Math.max(min, Math.round((n || 8) * (minimaCA() ? .32 : .5))) : n;
const cilCA = (rt, rb, h, s, hs, abierto, t0, t1) => new THREE.CylinderGeometry(rt, rb, h, carasCA(s, Math.max(rt, rb) < .05 ? 3 : 5), hs, abierto, t0, t1);
const aroCA = (r, t, rs, ts, arco) => new THREE.TorusGeometry(r, t, gfx.low ? 3 : rs, carasCA(ts, 6), arco);
const bolaCA = (r, w, h, p0, p1, t0, t1) => new THREE.SphereGeometry(r, carasCA(w, 5), carasCA(h, 3), p0, p1, t0, t1);

// pedrusco irregular (carbón, escombro, tierra): icosaedro abollado; se tallan doce y se reparten copias
const TALLAS_CA = [];
function pedrusco(r, semilla, achata = .8) {
  const k = Math.abs(Math.round(semilla)) % 12; let q = TALLAS_CA[k];
  if (!q) {
    q = TALLAS_CA[k] = gfx.low ? new THREE.OctahedronGeometry(1, 0) : new THREE.IcosahedronGeometry(1, 0); const p = q.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + .42 * Math.sin(x * 7.3 + k) * Math.sin(y * 5.9 + k * 2.1) * Math.cos(z * 6.7 + k * .7); p.setXYZ(i, x * n, y * n, z * n); }
    q.computeVertexNormals();
  }
  return q.clone().scale(r, r * achata, r);
}

export { MEDIO, aroCA, barraCA, bolaCA, cajaCA, cierraCA, cilCA, fundeCA, grupoCA, minimaCA, pedrusco, pon, tuboCA };
