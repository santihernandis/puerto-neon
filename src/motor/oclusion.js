/* No dibuja lo que tapan los edificios. Cada vez que la cámara se mueve se lanzan rayos en planta sobre un mapa de alturas de las casas
   y queda, para cada dirección, hasta qué ángulo tapa lo que hay delante. Una pieza se salta solo si está por debajo de ese ángulo en todo su ancho.
   Lo saltado cambia de capa, no de «visible»: así las sombras y quien ya usa «visible» no se enteran. */
import { camera, scene } from './escena.js';
import { sun } from './gfx.js';
import { solids } from './colisiones.js';
const OCL = { on: true, g: null, x0: -350, z0: -352, nx: 412, nz: 326, piezas: [], x: 1e9, y: 0, z: 0, activa: false, ocultas: 0 };
const CASILLA = 2, DIRS = 720, TRAMOS = 24, FRANJA = 12, horizonte = new Float32Array(DIRS * TRAMOS), OCULTA = 2;      // TRAMOS franjas de FRANJA metros
function mapaCasas() {
  const g = OCL.g = new Float32Array(OCL.nx * OCL.nz).fill(-1e3); for (const s of solids) {
    if (!s.opaco) continue; const top = s.casa + s.opaco, r = s.r || { cx: (s.x0 + s.x1) / 2, cz: (s.z0 + s.z1) / 2, hw: (s.x1 - s.x0) / 2, hd: (s.z1 - s.z0) / 2, c: 1, s: 0 }, m = CASILLA / 2 * (Math.abs(r.c) + Math.abs(r.s)) + (s.lote ? .8 : .05);      // solo casillas cubiertas del todo
    for (let j = Math.max(0, Math.floor((s.z0 - OCL.z0) / CASILLA)); j < Math.min(OCL.nz, (s.z1 - OCL.z0) / CASILLA); j++) for (let i = Math.max(0, Math.floor((s.x0 - OCL.x0) / CASILLA)); i < Math.min(OCL.nx, (s.x1 - OCL.x0) / CASILLA); i++) { const dx = OCL.x0 + (i + .5) * CASILLA - r.cx, dz = OCL.z0 + (j + .5) * CASILLA - r.cz; if (Math.abs(dx * r.c + dz * r.s) < r.hw - m && Math.abs(-dx * r.s + dz * r.c) < r.hd - m) g[j * OCL.nx + i] = Math.max(g[j * OCL.nx + i], top); }
  }
}
const alturaCasa = (x, z) => { const i = Math.floor((x - OCL.x0) / CASILLA), j = Math.floor((z - OCL.z0) / CASILLA); return i < 0 || j < 0 || i >= OCL.nx || j >= OCL.nz ? -1e3 : OCL.g[j * OCL.nx + i]; };
function miraHorizonte(x, y, z) {
  const { g, nx, nz } = OCL; for (let a = 0; a < DIRS; a++) {
    const t = a / DIRS * 6.283185, dx = Math.cos(t) * CASILLA, dz = Math.sin(t) * CASILLA; let u = (x - OCL.x0) / CASILLA, v = (z - OCL.z0) / CASILLA, h = -1e3, k = a * TRAMOS; const du = dx / CASILLA, dv = dz / CASILLA;
    for (let q = 0; q < TRAMOS; q++) { for (let n = 1; n <= FRANJA / CASILLA; n++) { u += du; v += dv; const i = Math.floor(u), j = Math.floor(v); if (i < 0 || j < 0 || i >= nx || j >= nz) continue; const s = (g[j * nx + i] - y) / ((q * FRANJA / CASILLA + n) * CASILLA + 1.5); if (s > h) h = s; } horizonte[k + q] = h; }
  }
}
// ¿queda la caja por debajo del horizonte en todas las direcciones que ocupa?
function tapada(p, x, y, z) {
  const cx = p.cx - x, cz = p.cz - z, d = Math.hypot(cx, cz), cerca = Math.max(Math.hypot(Math.max(p.x0 - x, 0, x - p.x1), Math.max(p.z0 - z, 0, z - p.z1)), 0); if (cerca < 14) return false;
  const q = Math.min(TRAMOS, Math.floor(cerca / FRANJA)) - 1; if (q < 0) return false; const sube = p.y1 - y, m = sube > 0 ? sube / cerca : sube / (d + p.r);
  // ángulo de las cuatro esquinas respecto al centro
  const a0 = Math.atan2(cz, cx); let lo = 0, hi = 0; for (let k = 0; k < 4; k++) { let a = Math.atan2((k & 1 ? p.z1 : p.z0) - z, (k & 2 ? p.x1 : p.x0) - x) - a0; if (a > Math.PI) a -= 6.283185; else if (a < -Math.PI) a += 6.283185; if (a < lo) lo = a; if (a > hi) hi = a; }
  const i0 = Math.floor((a0 + lo) / 6.283185 * DIRS) - 1, i1 = Math.ceil((a0 + hi) / 6.283185 * DIRS) + 1; for (let i = i0; i <= i1; i++) if (horizonte[((i % DIRS) + DIRS) % DIRS * TRAMOS + q] <= m) return false; return true;
}
function anotaPiezas(raiz) {
  raiz.updateMatrixWorld(true); raiz.traverse(o => {
    if (!(o.isMesh || o.isPoints) || o.isInstancedMesh || !o.geometry.attributes.position || !o.frustumCulled) return; if (o.matrixWorld.elements.some((v, i) => Math.abs(v - (i % 5 ? 0 : 1)) > 1e-4)) return;      // solo lo que no se mueve
    if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
    const b = o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld); if (b.min.x > 1400 || !isFinite(b.min.x)) return; const w = Math.hypot(b.max.x - b.min.x, b.max.z - b.min.z) / 2; if (w > 160 || o.parent.name === 'terreno') return;      // el terreno se queda: tapa las juntas del suelo
    OCL.piezas.push({ o, x0: b.min.x - .5, x1: b.max.x + .5, z0: b.min.z - .5, z1: b.max.z + .5, y1: b.max.y + .6, cx: (b.min.x + b.max.x) / 2, cz: (b.min.z + b.max.z) / 2, r: w, t: false });
  });
}
function descubre() { if (!OCL.activa) return; OCL.activa = false; OCL.x = 1e9; OCL.ocultas = 0; for (const p of OCL.piezas) if (p.t) { p.t = false; p.o.layers.mask = 1; } }
function preparaOclusion(raices) { descubre(); OCL.piezas.length = 0; mapaCasas(); if (!OCL.puesto) { OCL.puesto = true; enganchaOclusion(); } for (const r of raices) anotaPiezas(r); }
function descarta(cam) {
  if (!OCL.g || !cam) return; const e = cam.matrixWorld.elements, x = e[12], y = e[13], z = e[14];
  if (!OCL.on || cam !== camera || x > 1400 || alturaCasa(x, z) > y - .5) { descubre(); return; }
  if (Math.abs(x - OCL.x) + Math.abs(y - OCL.y) + Math.abs(z - OCL.z) < .15) return;
  OCL.activa = true; OCL.x = x; OCL.y = y; OCL.z = z; OCL.ocultas = 0; miraHorizonte(x, y, z);
  for (const p of OCL.piezas) { const t = tapada(p, x, y, z); if (t) OCL.ocultas++; if (t !== p.t) { p.t = t; p.o.layers.mask = t ? OCULTA : 1; } }
}
// lo tapado sigue dando sombra: la lista de lo visible ya está hecha cuando se calcula la sombra
{ const f = sun.shadow.updateMatrices; sun.shadow.updateMatrices = function (l) { camera.layers.mask |= OCULTA; return f.call(this, l); }; }
// se encadena al final del montaje, para no pisar otros ganchos de la escena
function enganchaOclusion() {
  const a = scene.onBeforeRender, d = scene.onAfterRender;
  scene.onBeforeRender = function (r, s, cam, t) { a.call(this, r, s, cam, t); descarta(cam); };
  scene.onAfterRender = function (r, s, cam) { camera.layers.mask = 1; d.call(this, r, s, cam); };
}

// gente y coches: una caja alrededor del punto, con holgura porque se mira con el horizonte del fotograma anterior
const cajon = {};
function escondido(x, y, z, r, alto) { const c = camera.position; if (!OCL.activa || !OCL.on || Math.abs(c.x - OCL.x) + Math.abs(c.z - OCL.z) > 3) return false; cajon.x0 = x - r; cajon.x1 = x + r; cajon.z0 = z - r; cajon.z1 = z + r; cajon.cx = x; cajon.cz = z; cajon.r = r * 1.42; cajon.y1 = y + alto; return tapada(cajon, OCL.x, OCL.y, OCL.z); }

export { escondido, preparaOclusion };
