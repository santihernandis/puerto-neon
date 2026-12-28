/* Coches aparcados en fila junto a la acera. De lejos son copias baratas (una sola orden de dibujo por modelo);
   al acercarse el jugador, el de esa plaza se cambia por uno de verdad: se puede robar, abollar y volar. */
import { escucha } from '../nucleo/eventos.js';
import { CAR_TYPES, PAINT } from '../contenido/vehiculos.js';
import { TRAFICO } from '../contenido/coches.js';
import { P, cars } from '../nucleo/estado.js';
import { scene } from '../motor/escena.js';
import { REL, alturaDe } from '../motor/relieve.js';
import { M, blobMat, gfx, lin, lowOf, partsMat, seeded } from '../motor/gfx.js';
import { LARGO_AP, PASO_BAT, filasDe } from '../mundo/firme.js';
import { blobGeo, makeCar } from './modelos.js';
import { EDGES, edgePt } from '../mundo/madrid.js';
import { removeCar, spawnCar } from './vehiculos.js';

const APARCA = { plazas: [], modelos: {}, lejos: {}, fondo: {}, dx: 0, dz: 1, sombra: null, t: 0, alto: false, ox: 1e9, oz: 1e9 };
const VISTA_AP = { alta: 260, media: 190, baja: 130, minima: 90 }, OCUPADAS = .8;

/* ---------- qué hay en cada plaza ---------- */
function reparte() {
  const r = seeded(2417), L = APARCA.plazas = [], tipos = TRAFICO.filter(([k]) => k !== 'moto' && k !== 'taxi').sort((a, b) => b[1] - a[1]).slice(0, gfx.low ? 5 : 12), total = tipos.reduce((a, t) => a + t[1], 0);
  for (const e of EDGES) if (e.ap) for (const s of [1, -1]) for (const [t0, t1] of filasDe(e, s)) for (let t = t0 + (e.bateria ? 1 : 0), paso = e.bateria ? PASO_BAT : LARGO_AP; t < t1 - .1 - (e.bateria ? PASO_BAT : 0); t += paso) {
    const libre = r() > OCUPADAS, q = r() * total, mal = (r() - .5) * .22, giro = (r() - .5) * .05, vuelta = r() < .06 && !e.uni, tinte = r(); let n = q, k = tipos[0][0]; for (const [a, b] of tipos) if ((n -= b) < 0) { k = a; break; }
    if (libre || CAR_TYPES[k].m && (CAR_TYPES[k].m.L || 2.2) * 2 > (e.bateria ? 5 : LARGO_AP - .3)) continue; const p = edgePt(e, t + paso / 2 + mal * (e.bateria ? .5 : 1), s * (e.hw - e.ap / 2 - .12)), dir = e.uni ? 1 : s, col = CAR_TYPES[k].colores || PAINT;
    if (e.a.id === 'SBE' && e.b.id === 'TRI' && s === 1) continue;      // delante de tu piso aparcan los tuyos
    L.push({ x: p.x, z: p.z, a: Math.atan2(e.dx * dir, e.dz * dir) + giro - (e.bateria ? Math.PI / 4 * s * dir : 0) + (vuelta || e.bateria && tinte < .2 ? Math.PI : 0), k, col: col[tinte * col.length | 0], m: null, coche: null, vacia: false });
  }
}
/* todo el coche en una sola pieza: la pintura en blanco, que cada copia tiñe del suyo */
function funde(k) {
  const g = makeCar(k, '#ffffff'), p = [], n = [], c = []; g.updateMatrixWorld(true); const v = new THREE.Vector3(), w = new THREE.Vector3(), q = new THREE.Matrix3();
  const ruedas = g.userData.wheels || [], deRueda = o => { for (; o; o = o.parent) if (ruedas.includes(o)) return true; return false; };
  g.traverse(o => { if (!o.isMesh || o.geometry === blobGeo || deRueda(o)) return; const G = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry, A = G.attributes, m = o.material.color; q.getNormalMatrix(o.matrixWorld); const luz = o.material.isMeshBasicMaterial ? .85 : 1; for (let i = 0; i < A.position.count; i++) { v.fromBufferAttribute(A.position, i).applyMatrix4(o.matrixWorld); w.fromBufferAttribute(A.normal, i).applyMatrix3(q).normalize(); p.push(v.x, v.y, v.z); n.push(w.x, w.y, w.z); const u = o === g.userData.paint ? [1, 1, 1] : [m.r * luz, m.g * luz, m.b * luz]; c.push(...u.map((x, j) => A.color ? x * A.color.array[i * 3 + j] : x)); } });
  const b = new THREE.BufferGeometry(); for (const [a, l] of [['position', p], ['normal', n], ['color', c]]) b.setAttribute(a, new THREE.Float32BufferAttribute(l, 3)); b.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2));
  b.userData.ruedas = ruedas.map(w => { const c = new THREE.Box3().setFromObject(w), t = c.getSize(new THREE.Vector3()), m = c.getCenter(new THREE.Vector3()); return [m.x, m.y, m.z, Math.max(t.y, t.z) / 2, Math.max(.12, t.x)]; }).filter(w => w[3] > .1 && w[3] < 1.2);
  return b;
}
/* Las ruedas van aparte: al juntar vértices en casillas se quedaban en nada. Neumático oscuro y llanta clara, del tamaño de las de verdad. */
function conRuedas(b, de, seg) {
  const A = b.attributes, p = [...A.position.array], n = [...A.normal.array], c = [...A.color.array], GOMA = lin('#16181b'), LLANTA = lin('#8d9398');
  for (const [x, y, z, R, an] of de) for (const [ra, w, col] of [[R, an, GOMA], [R * .62, an + .02, LLANTA]]) {
    const g = new THREE.CylinderGeometry(ra, ra, w, seg).toNonIndexed(); g.rotateZ(Math.PI / 2); g.translate(x, y, z);
    const P0 = g.attributes.position.array, N0 = g.attributes.normal.array;
    for (let i = 0; i < P0.length; i += 9) {
      if (col === LLANTA && Math.abs(N0[i]) < .5) continue;      // de la llanta, solo las caras
      for (let k = 0; k < 9; k++) { p.push(P0[i + k]); n.push(N0[i + k]); } for (let k = 0; k < 3; k++) c.push(col.r, col.g, col.b);
    }
  }
  const q = new THREE.BufferGeometry(); for (const [a, l] of [['position', p], ['normal', n], ['color', c]]) q.setAttribute(a, new THREE.Float32BufferAttribute(l, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); return q;
}
// las tres versiones de un modelo: de cerca, a media distancia y de fondo
function versiones(k, casilla) {
  const f = funde(k), w = f.userData.ruedas, a = simple(f, casilla);
  return [conRuedas(a, w, gfx.low ? 10 : 16), conRuedas(simple(a, gfx.low ? .13 : .16), w, 10), conRuedas(simple(a, .27), w, 6)];
}
// versión de pocos triángulos: junta los vértices que caen en la misma casilla y tira los triángulos que se quedan sin área
function simple(g, C = .16) {
  const A = g.attributes, m = new Map(), n = A.position.count, de = new Int32Array(n), V = [], p = [], N = [], c = [];
  for (let i = 0; i < n; i++) { const x = A.position.array[i * 3], y = A.position.array[i * 3 + 1], z = A.position.array[i * 3 + 2], k = Math.round(x / C) + ',' + Math.round(y / C) + ',' + Math.round(z / C); let j = m.get(k); if (j === undefined) { m.set(k, j = V.length); V.push([0, 0, 0, 0]); } const v = V[j]; v[0] += x; v[1] += y; v[2] += z; v[3]++; de[i] = j; }
  for (let i = 0; i < n; i += 3) { const t = [de[i], de[i + 1], de[i + 2]]; if (t[0] === t[1] || t[1] === t[2] || t[0] === t[2]) continue; t.forEach((j, k) => { const v = V[j], q = (i + k) * 3; p.push(v[0] / v[3], v[1] / v[3], v[2] / v[3]); N.push(A.normal.array[q], A.normal.array[q + 1], A.normal.array[q + 2]); c.push(A.color.array[q], A.color.array[q + 1], A.color.array[q + 2]); }); }
  const b = new THREE.BufferGeometry(); for (const [a, l] of [['position', p], ['normal', N], ['color', c]]) b.setAttribute(a, new THREE.Float32BufferAttribute(l, 3)); b.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); return b;
}
const SILUETAS = {}, siluetaDe = k => SILUETAS[k] || (SILUETAS[k] = versiones(k, gfx.low ? .07 : .025)[1]);
function montaAparcados() {
  reparte(); const cuantas = {}; for (const l of APARCA.plazas) cuantas[l.k] = (cuantas[l.k] || 0) + 1; const malla = (g, m, n) => { const i = new THREE.InstancedMesh(g, m, n); i.setColorAt(0, lin('#fff')); i.frustumCulled = false; i.count = 0; i.matrixAutoUpdate = false; i.userData.fijo = true; scene.add(i); return i; };
  for (const k in cuantas) { const [v0, v1, v2] = versiones(k, gfx.low ? .07 : .025), i = APARCA.modelos[k] = malla(v0, M(partsMat), Math.min(cuantas[k], 150)); const j = APARCA.lejos[k] = malla(SILUETAS[k] = v1, lowOf(partsMat), i.instanceMatrix.count); j.name = k; APARCA.fondo[k] = malla(v2, lowOf(partsMat), i.instanceMatrix.count); }
  APARCA.sombra = malla(blobGeo, blobMat, 160); APARCA.sombra.renderOrder = 1; for (const [k] of TRAFICO) if (k !== 'moto') siluetaDe(k);
}
escucha('modelo', k => { delete SILUETAS[k]; const m = APARCA.modelos[k]; if (!m) return; [m.geometry, SILUETAS[k], APARCA.fondo[k].geometry] = versiones(k, .06); APARCA.lejos[k].geometry = SILUETAS[k]; });
const maA = new THREE.Matrix4(), maE = new THREE.Euler(0, 0, 0, 'YXZ'), maQ = new THREE.Quaternion(), maV = new THREE.Vector3(), maS = new THREE.Vector3(), TAL_CUAL = new THREE.Vector3(1, 1, 1);
function sitio(l) {      // a ras de la calzada y con su cuesta
  const s = Math.sin(l.a), c = Math.cos(l.a), h = alturaDe(l.x, l.z), px = -Math.atan((alturaDe(l.x + s * 1.5, l.z + c * 1.5) - alturaDe(l.x - s * 1.5, l.z - c * 1.5)) / 3), rz = Math.atan((alturaDe(l.x + c, l.z - s) - alturaDe(l.x - c, l.z + s)) / 2);
  const t = CAR_TYPES[l.k].m || {}, q = maQ.setFromEuler(maE.set(px, l.a, rz)); l.m = new THREE.Matrix4().compose(maV.set(l.x, h, l.z), q, TAL_CUAL); l.s = new THREE.Matrix4().compose(maV.set(l.x, h + .04, l.z), q, maS.set((t.W || 1.75) * 1.68, 1, (t.L || 2.2) * 2.76)); l.col = lin(l.col);
}
/* solo se rehace la lista cuando la cámara se ha movido unos metros o cambia alguna plaza */
function pinta_ap(x, z, dx, dz) {
  if (!APARCA.alto && Math.hypot(x - APARCA.ox, z - APARCA.oz) < 5 && dx * APARCA.dx + dz * APARCA.dz > .97) return; APARCA.dx = dx; APARCA.dz = dz; APARCA.ox = x; APARCA.oz = z; APARCA.alto = false;
  const D = VISTA_AP[gfx.quality] || 60, n = {}, f = {}, w = {}, cerca = gfx.low ? 0 : 20, medio = gfx.low ? 18 : 42; let ns = 0; for (const k in APARCA.modelos) n[k] = f[k] = w[k] = 0;
  for (const l of APARCA.plazas) { if (l.coche || l.vacia || Math.abs(l.x - x) > D || Math.abs(l.z - z) > D ) continue; const d = Math.hypot(l.x - x, l.z - z); if (d > D || d > 9 && (l.x - x) * dx + (l.z - z) * dz < d * .3) continue;      // ni lejos ni a la espalda
    const i = (d < cerca ? APARCA.modelos : d < medio ? APARCA.lejos : APARCA.fondo)[l.k], u = d < cerca ? n : d < medio ? f : w; if (u[l.k] >= i.instanceMatrix.count) continue; if (!l.m) sitio(l); i.setMatrixAt(u[l.k], l.m); i.setColorAt(u[l.k]++, l.col); if (ns < 160) APARCA.sombra.setMatrixAt(ns++, l.s); }
  for (const [G, u] of [[APARCA.modelos, n], [APARCA.lejos, f], [APARCA.fondo, w]]) for (const k in G) { const i = G[k]; i.count = u[k]; i.visible = u[k] > 0; i.instanceMatrix.needsUpdate = true; i.instanceColor.needsUpdate = true; } APARCA.sombra.count = ns; APARCA.sombra.instanceMatrix.needsUpdate = true;
}
/* ---------- la copia y el coche de verdad ---------- */
// otro coche encima de la plaza, no el que espera en el carril de al lado
function pisaPlaza(l, c) { const x = c.x - l.x, z = c.z - l.z, s = Math.sin(l.a), k = Math.cos(l.a); return Math.abs(x * k - z * s) < 1.7 && Math.abs(x * s + z * k) < 3.4; }
const sinTocar = (l, c) => !c.driver && !c.used && !c.dead && c !== P.car && c.hp >= c.t.hp && Math.hypot(c.x - l.x, c.z - l.z) < .35;
function cambia_ap(dt) {
  if (P.inside || (APARCA.t -= dt) > 0) return; APARCA.t = P.car ? .05 : .12;
  // a pie, lo que rodea al jugador; en coche, también lo que va a tener delante en un segundo
  const v = P.car ? P.car.v : 0, a = P.car ? P.car.a : 0, R = gfx.low ? 7 : 13, fx = P.x + Math.sin(a) * v * .8, fz = P.z + Math.cos(a) * v * .8, cerca = (l, m) => Math.hypot(l.x - P.x, l.z - P.z) < R + m || (Math.abs(v) > 3 && Math.hypot(l.x - fx, l.z - fz) < R + m); let nuevos = 0;
  if (P.y > 25) return;
  for (const l of APARCA.plazas) {
    if (l.coche) { const c = l.coche; if (!cars.includes(c)) { l.coche = null; l.vacia = true; } else if (!sinTocar(l, c)) { c.traffic = true; l.coche = null; l.vacia = true; } else if (!cerca(l, 7)) { removeCar(c); l.coche = null; APARCA.alto = true; } continue; }
    if (Math.abs(l.x - P.x) > 60 || Math.abs(l.z - P.z) > 60) { if (l.vacia && Math.hypot(l.x - P.x, l.z - P.z) > 220) l.vacia = false; continue; }      // lejos del jugador, la plaza vuelve a ocuparse
    if (l.vacia || nuevos >= 2 || !cerca(l, 0) || cars.some(c => pisaPlaza(l, c))) { continue; }
    const c = l.coche = spawnCar(l.k, l.x, l.z, l.a, l.m ? '#' + l.col.clone().convertLinearToSRGB().getHexString() : l.col); c.aparcado = true; nuevos++; APARCA.alto = true;
  }
}
escucha('montar', montaAparcados);
escucha('luces', (cam, t, dentro) => { if (REL.listo && !dentro) { const m = cam.matrixWorld.elements, h = Math.hypot(m[8], m[10]) || 1; pinta_ap(cam.position.x, cam.position.z, -m[8] / h, -m[10] / h); } });
escucha('vida', cambia_ap);

export { siluetaDe };
