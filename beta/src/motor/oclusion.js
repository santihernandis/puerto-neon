/* No dibuja lo que tapan los edificios. Cada vez que la cámara se mueve se lanzan rayos en planta sobre un mapa de alturas de las casas
   y queda, para cada dirección, hasta qué ángulo tapa lo que hay delante. Una pieza se salta solo si está por debajo de ese ángulo en todo su ancho.
   Lo saltado cambia de capa, no de «visible»: así las sombras y quien ya usa «visible» no se enteran. */
import { camera, scene } from './escena.js';
import { sun } from './gfx.js';
import { inSolid, near, solids } from './colisiones.js';
// quieta: esta pasada es de una casa y no toca lo calculado para la calle; otra: segunda cámara (la calle vista desde una casa) y ojo: desde qué punto se calcula, en el plano de la fachada
const OCL = { on: true, otra: null, ojo: null, quieta: false, g: null, x0: -350, z0: -352, nx: 412, nz: 326, piezas: [], x: 1e9, y: 0, z: 0, activa: false, ocultas: 0 };
const CASILLA = 2, DIRS = 480, TRAMOS = 24, FRANJA = 12, horizonte = new Float32Array(DIRS * TRAMOS), OCULTA = 2;      // TRAMOS franjas de FRANJA metros
// cada casilla se mira en puntos a medio metro: vale si todos caen dentro de alguna casa, así dos casas pegadas no dejan una rendija falsa
const PUNTO = .5, dentroPlanta = (A, x, z) => { let d = false; for (const P of A) for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > z) !== (P[j][1] > z) && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) d = !d; return d; };
function mapaCasas() {
  const k = CASILLA / PUNTO, NX = OCL.nx * k + 1, NZ = OCL.nz * k + 1, f = new Float32Array(NX * NZ).fill(-1e3), g = OCL.g = new Float32Array(OCL.nx * OCL.nz).fill(-1e3);
  for (const s of solids) {
    if (!s.opaco) continue; const top = s.casa + s.opaco, r = s.r;
    for (let j = Math.max(0, Math.ceil((s.z0 - OCL.z0) / PUNTO)); j < NZ && OCL.z0 + j * PUNTO <= s.z1; j++) for (let i = Math.max(0, Math.ceil((s.x0 - OCL.x0) / PUNTO)); i < NX && OCL.x0 + i * PUNTO <= s.x1; i++) {
      const x = OCL.x0 + i * PUNTO, z = OCL.z0 + j * PUNTO; if (f[j * NX + i] >= top) continue; if (r) { const dx = x - r.cx, dz = z - r.cz; if (Math.abs(dx * r.c + dz * r.s) > r.hw || Math.abs(-dx * r.s + dz * r.c) > r.hd) continue; } if (s.planta && !dentroPlanta(s.planta, x, z)) continue; f[j * NX + i] = top; }
  }
  for (let j = 0; j < OCL.nz; j++) for (let i = 0; i < OCL.nx; i++) { let m = 1e3; for (let b = 0; b <= k && m > -1e3; b++) for (let a = 0; a <= k; a++) { const v = f[(j * k + b) * NX + i * k + a]; if (v < m) m = v; } g[j * OCL.nx + i] = m; }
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
const dentroDeCasa = (x, y, z) => near(x, z).some(s => s.opaco && s.casa + s.opaco > y - .5 && (s.planta ? dentroPlanta(s.planta, x, z) : inSolid(s, x, z, 0)));
function descarta(cam) {
  if (!OCL.g || !cam || OCL.quieta) return; const e = cam.matrixWorld.elements, dos = cam === OCL.otra && OCL.ojo, loc = cam === camera && e[12] < 1400 && near(e[12], e[14]).dentro, x = dos ? dos.x : loc ? loc.x + loc.nx * 1.5 : e[12], y = dos ? dos.y : e[13], z = dos ? dos.z : loc ? loc.z + loc.nz * 1.5 : e[14];      // loc: la cámara está en un local a pie de calle, se mira desde su fachada
  if (!OCL.on || cam !== camera && !dos || x > 1400 || !dos && !loc && dentroDeCasa(x, y, z)) { descubre(); return; }
  const tope = loc ? 110 : dos && OCL.tope || 1e9;      // desde una tienda a pie de calle, lo de más allá no se dibuja
  if (tope === OCL.conTope && Math.abs(x - OCL.x) + Math.abs(y - OCL.y) + Math.abs(z - OCL.z) < .3) return;
  OCL.conTope = tope; OCL.activa = true; OCL.x = x; OCL.y = y; OCL.z = z; OCL.ocultas = 0; miraHorizonte(x, y, z);
  for (const p of OCL.piezas) { const t = tapada(p, x, y, z) || Math.hypot(Math.max(p.x0 - x, 0, x - p.x1), Math.max(p.z0 - z, 0, z - p.z1)) > tope || loc && Math.max((p.x0 - loc.x) * loc.nx, (p.x1 - loc.x) * loc.nx) + Math.max((p.z0 - loc.z) * loc.nz, (p.z1 - loc.z) * loc.nz) < 0; if (t) OCL.ocultas++; if (t !== p.t) { p.t = t; p.o.layers.mask = t ? OCULTA : 1; } }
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

export { OCL, escondido, preparaOclusion };
