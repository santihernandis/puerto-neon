/* La Miga Eterna está en el mapa de verdad: ocupa su hueco dentro del edificio de la Carrera de San Francisco. Aquí se abre ese hueco
   (se recorta la ciudad, se allana el suelo) y se dice qué para dentro: paredes, muebles, puerta verde y cámara.
   Todo lo de la panadería se mide en metros de la tienda; aLocalPA y aMundoPA cambian de un sistema a otro. */
import { aporta, escucha } from '../../nucleo/eventos.js';
import { P } from '../../nucleo/estado.js';
import { REL, alturaDe, ponAltura } from '../../motor/relieve.js';
import { city, places } from '../../mundo/world.js';
import { LOCAL, near } from '../../motor/colisiones.js';
import { ALTO_PA, OB_Z0_PA, PUERTA_OB_PA, PUERTA_PA, X0_PA, X1_PA, Z0_PA, Z1_PA } from './plano.js';

const HUECO_PA = { pl: null, A: null, y: 0, cajas: [], dentro: [], acera: [], calle: [], cerrada: true, sinObrador: true };
const RETRANQUEO = 1.38, ANCHO_HUECO = X1_PA + .06, FRENTE = 1.3;      // del punto de la puerta al cristal; medio ancho del hueco; franja de acera delante

const aLocalPA = (x, z) => { const A = HUECO_PA.A, a = x - A.x, b = z - A.z; return [a * A.c - b * A.s, a * A.s + b * A.c + Z1_PA]; };
const aMundoPA = (x, z) => { const A = HUECO_PA.A, b = z - Z1_PA; return [A.x + x * A.c + b * A.s, A.z - x * A.s + b * A.c]; };
const lejosDe = (x, z) => { const A = HUECO_PA.A; return Math.abs(x - A.x) > 15 || Math.abs(z - A.z) > 15; };
const enTienda = (x, z) => { if (!HUECO_PA.A || lejosDe(x, z)) return false; const [a, b] = aLocalPA(x, z); return Math.abs(a) <= ANCHO_HUECO && b > OB_Z0_PA - .1 && b <= Z1_PA; };

/* ---------- recortar la ciudad ---------- */
function recortaMalla(o) {
  let g = o.geometry; if (!g || !g.attributes.position || o.isInstancedMesh || !o.isMesh) return; if (!g.boundingBox) g.computeBoundingBox();
  const b = g.boundingBox, A = HUECO_PA.A, [mx, mz] = aMundoPA(0, (OB_Z0_PA + Z1_PA) / 2); if (b.min.x > mx + 8 || b.max.x < mx - 8 || b.min.z > mz + 8 || b.max.z < mz - 8 || b.min.y > ALTO_PA) return;
  o.updateMatrix(); if (o.matrix.elements.some((v, i) => Math.abs(v - (i % 5 ? 0 : 1)) > 1e-4) || g.groups.length > 1) return;
  if (g.index) { const s = g.toNonIndexed(); g.setIndex(null); for (const k in s.attributes) g.setAttribute(k, s.attributes[k]); }
  const claves = Object.keys(g.attributes), at = claves.map(k => g.attributes[k]), p = g.attributes.position.array, nt = p.length / 9, quita = new Uint8Array(nt), nuevos = [], total = at.reduce((s, a) => s + a.itemSize, 0), iP = at.slice(0, claves.indexOf('position')).reduce((s, a) => s + a.itemSize, 0);
  const caras = [v => ANCHO_HUECO - aLocalPA(v[iP], v[iP + 2])[0], v => ANCHO_HUECO + aLocalPA(v[iP], v[iP + 2])[0], v => Z1_PA + .02 - aLocalPA(v[iP], v[iP + 2])[1], v => aLocalPA(v[iP], v[iP + 2])[1] - OB_Z0_PA + .1, v => ALTO_PA + .1 - v[iP + 1]];      // positivo hacia dentro del hueco
  let hay = false;
  for (let t = 0; t < nt; t++) {
    const k = t * 9; if (Math.min(p[k], p[k + 3], p[k + 6]) > mx + 8 || Math.max(p[k], p[k + 3], p[k + 6]) < mx - 8 || Math.min(p[k + 2], p[k + 5], p[k + 8]) > mz + 8 || Math.max(p[k + 2], p[k + 5], p[k + 8]) < mz - 8) continue;
    let poli = [0, 1, 2].map(q => at.flatMap(a => Array.from(a.array.slice((t * 3 + q) * a.itemSize, (t * 3 + q + 1) * a.itemSize)))); const fuera = [];
    for (const f of caras) {
      const den = [], ext = [], d = poli.map(f);
      poli.forEach((v, i) => { const j = (i + 1) % poli.length, w = poli[j]; (d[i] >= 0 ? den : ext).push(v); if ((d[i] >= 0) !== (d[j] >= 0)) { const u = d[i] / (d[i] - d[j]), m = v.map((n, e) => n + (w[e] - n) * u); den.push(m); ext.push(m); } });
      if (ext.length > 2) fuera.push(ext); poli = den; if (poli.length < 3) break;
    }
    if (poli.length < 3) continue; hay = true; quita[t] = 1; for (const q of fuera) for (let i = 1; i < q.length - 1; i++) nuevos.push(q[0], q[i], q[i + 1]);
  }
  if (!hay) return; const quedan = nt - quita.reduce((a, c) => a + c, 0); let o0 = 0;
  at.forEach((a, j) => { const n = a.itemSize, s = new a.array.constructor(quedan * 3 * n + nuevos.length * n); let w = 0; for (let t = 0; t < nt; t++) if (!quita[t]) { s.set(a.array.subarray(t * 3 * n, t * 3 * n + 3 * n), w); w += 3 * n; } for (const v of nuevos) for (let e = 0; e < n; e++) s[w++] = v[o0 + e]; o0 += n; g.setAttribute(claves[j], new THREE.BufferAttribute(s, n, a.normalized)); });
  g.boundingBox = g.boundingSphere = null; g.computeBoundingBox(); g.computeBoundingSphere(); HUECO_PA.recortadas = (HUECO_PA.recortadas || 0) + 1;
}

/* ---------- lo que para ---------- */
function cajaMundo(x0, x1, z0, z1, h) {
  const A = HUECO_PA.A, [cx, cz] = aMundoPA((x0 + x1) / 2, (z0 + z1) / 2), hw = (x1 - x0) / 2, hd = (z1 - z0) / 2, ex = Math.abs(A.c) * hw + Math.abs(A.s) * hd, ez = Math.abs(A.s) * hw + Math.abs(A.c) * hd;
  return { x0: cx - ex, x1: cx + ex, z0: cz - ez, z1: cz + ez, h, r: { cx, cz, hw, hd, c: A.c, s: -A.s } };
}
function rehazCajasPA() {
  const H = HUECO_PA, L = [], alta = ALTO_PA + .1, m = (...a) => L.push(cajaMundo(...a, alta));
  m(X0_PA - .4, X0_PA, OB_Z0_PA, Z1_PA); m(X1_PA, X1_PA + .4, OB_Z0_PA, Z1_PA); m(X0_PA, X1_PA, OB_Z0_PA - .4, OB_Z0_PA);
  m(X0_PA, PUERTA_OB_PA.x0, Z0_PA - .09, Z0_PA + .09); m(PUERTA_OB_PA.x1, X1_PA, Z0_PA - .09, Z0_PA + .09); if (H.sinObrador) m(PUERTA_OB_PA.x0, PUERTA_OB_PA.x1, Z0_PA - .09, Z0_PA + .09);
  m(X0_PA - 1.6, PUERTA_PA.x0, Z1_PA - .1, Z1_PA + .1); m(PUERTA_PA.x1, X1_PA + 1.6, Z1_PA - .1, Z1_PA + .1); if (H.cerrada) m(PUERTA_PA.x0, PUERTA_PA.x1, Z1_PA - .1, Z1_PA + .1);
  for (const b of H.cajas) L.push(cajaMundo(b.x0, b.x1, b.z0, b.z1, b.h));
  L.dentro = H.A; H.dentro = L; H.acera = L.concat(H.calle);
}
/** Cambia lo que hay dentro o si se puede pasar por las puertas. */
function ponCajasPA(cambios) { const H = HUECO_PA; let igual = true; for (const k in cambios) if (H[k] !== cambios[k]) { H[k] = cambios[k]; igual = false; } if (!igual) rehazCajasPA(); }

escucha('montar', () => {
  const H = HUECO_PA, pl = H.pl = places.find(p => p.id === 'panaderia'), g = Math.atan2(pl.nx, pl.nz); pl.andando = true;
  H.A = { x: pl.x - pl.nx * RETRANQUEO, z: pl.z - pl.nz * RETRANQUEO, nx: pl.nx, nz: pl.nz, g, s: Math.sin(g), c: Math.cos(g) };
  const hechas = new Set(); city.traverse(o => { if (o.geometry && !hechas.has(o.geometry)) { hechas.add(o.geometry); recortaMalla(o); } });
  H.calle = near(H.A.x, H.A.z).filter(s => { if (s.big) return false; const [x, z] = aLocalPA((s.x0 + s.x1) / 2, (s.z0 + s.z1) / 2); return z > Z1_PA + .1 && z < Z1_PA + 5 && Math.abs(x) < 7; }); rehazCajasPA();
  LOCAL.f = (x, z) => { if (lejosDe(x, z)) return null; const [a, b] = aLocalPA(x, z); return b > Z1_PA + FRENTE || b < OB_Z0_PA - .1 ? null : b <= Z1_PA ? (Math.abs(a) <= ANCHO_HUECO ? H.dentro : null) : Math.abs(a) < 3.3 ? H.acera : null; };
});
// el suelo de la tienda es llano, a la altura de la acera en la puerta
escucha('relieve', () => {
  const H = HUECO_PA, h0 = REL.h, [x, z] = aMundoPA((PUERTA_PA.x0 + PUERTA_PA.x1) / 2, Z1_PA + .1); H.y = alturaDe(x, z); ponAltura((a, b) => enTienda(a, b) ? H.y + REL.baja(a, b) : h0(a, b));
});

/* ---------- cámara: no atraviesa paredes, techo ni muebles altos; pasa de la calle a la tienda solo por la puerta ---------- */
function tapaCam(x, y, z) {
  if (z > Z1_PA + .2) return false; if (z > Z1_PA - .2) return Math.abs(x) < 4 && !(x > PUERTA_PA.x0 + .16 && x < PUERTA_PA.x1 - .16 && y < 2.5);
  if (Math.abs(x) > X1_PA - .24 || y > ALTO_PA - .38 || y < .25 || z < OB_Z0_PA + .24) return true;
  if (Math.abs(z - Z0_PA) < .2 && !(x > PUERTA_OB_PA.x0 + .14 && x < PUERTA_OB_PA.x1 - .14 && y < 1.98)) return true;
  return HUECO_PA.cajas.some(b => b.h > 1.5 && y < b.h + .1 && x > b.x0 - .12 && x < b.x1 + .12 && z > b.z0 - .12 && z < b.z1 + .12);
}
aporta('cámara en local', (dx, dy, dz, ty, tope) => {
  if (!HUECO_PA.A || P.y > 3 || lejosDe(P.x, P.z)) return null; const A = HUECO_PA.A, [x, z] = aLocalPA(P.x, P.z), dentro = z <= Z1_PA; if (z > Z1_PA + 9 || Math.abs(x) > 8 || dentro && Math.abs(x) > X1_PA) return null;
  const u = dx * A.c - dz * A.s, w = dx * A.s + dz * A.c; let d = .15; for (; d < tope; d += .08) if (tapaCam(x + u * d, ty + dy * d, z + w * d)) break;
  // recién cruzada la puerta, la cámara se va acercando para pasar por ella sin dar un salto
  const hondo = Z1_PA - z, k = Math.min(1, Math.max(0, hondo / 1.25)); if (dentro && w > .3 && d * w > hondo - .3) d = Math.min(d, tope + (Math.max(.75, (hondo - .25) / w) - tope) * k * k * (3 - 2 * k));
  return { d: Math.max(.2, Math.min(tope, d - .08)), dentro };
});

export { HUECO_PA, aLocalPA, aMundoPA, enTienda, ponCajasPA };
