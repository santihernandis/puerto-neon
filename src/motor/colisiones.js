/* Choques con el mundo: rejilla de obstáculos, empujes y líneas de visión. */
import { clamp, dist } from '../nucleo/utiles.js';
import { CIMAS } from '../contenido/cimas.js';
import { alturaDe } from './relieve.js';
const solids = [];      // {x0,x1,z0,z1,h,r}: r es la caja girada, si lo está
function inSolid(s, x, z, pad) {
  pad = pad || 0; if (x < s.x0 - pad || x > s.x1 + pad || z < s.z0 - pad || z > s.z1 + pad) return false;
  if (!s.r) return true; const r = s.r, dx = x - r.cx, dz = z - r.cz; return Math.abs(dx * r.c + dz * r.s) < r.hw + pad && Math.abs(-dx * r.s + dz * r.c) < r.hd + pad;
}
/* ---------- cubiertas ---------- */
// altura de la cubierta medida, como todo, desde el suelo de ese punto: el edificio es llano y la calle no
const cimaDe = (s, x, z) => s.casa === undefined ? s.h : s.casa + s.h - alturaDe(x, z);
// losas (suelos altos y rampas) dentro de un edificio: b es la cara de abajo
const alturaLosa = (s, x, z) => { const l = s.losa; if (l.f) return l.f(x, z); return l.eje ? l.h0 + (l.h1 - l.h0) * clamp(l.eje === 'x' ? (x - s.x0) / (s.x1 - s.x0) : (z - s.z0) / (s.z1 - s.z0), 0, 1) : l.h0; };
// ¿hay un techo de losa entre la altura de los ojos y ese punto?
const techoEntre = (x, z, y0, y) => near(x, z).some(s => s.losa && inSolid(s, x, z) && (h => y0 < h - .2 ? y > h - .55 : y < h + .15)(alturaLosa(s, x, z)));
/* monumentos, arcos y hangares: altura real de su geometría, metro a metro (contenido/cimas.js), en tiras por fila */
let filas = null;
function leeCimas() { filas = new Map(); for (const t of CIMAS.split(';')) { const [x, z, l] = t.split(','), v = []; for (const q of l.split(' ')) { const [h, n] = q.split('*'); for (let i = n ? parseInt(n, 36) : 1; i > 0; i--) v.push(parseInt(h, 36)); } (filas.get(+z) || filas.set(+z, []).get(+z)).push({ x: +x, v: Int16Array.from(v) }); } }
function celda(i, j) { const l = filas.get(j); if (l) for (const t of l) if (i >= t.x && i < t.x + t.v.length) return t.v[i - t.x] / 10 - 20; return -99; }
// sobre el suelo de ese punto, o -1 si ahí no hay nada; suaviza entre celdas parecidas y respeta los escalones
function altoMapa(x, z) {
  if (!filas) leeCimas(); const i = Math.floor(x), j = Math.floor(z), u = x - i, w = z - j, c = celda(u < .5 ? i : i + 1, w < .5 ? j : j + 1); if (c < -90) return -1;
  let s = 0; for (const [a, b, k] of [[i, j, (1 - u) * (1 - w)], [i + 1, j, u * (1 - w)], [i, j + 1, (1 - u) * w], [i + 1, j + 1, u * w]]) { const h = celda(a, b); s += (Math.abs(h - c) < 1.6 ? h : c) * k; } return s - alturaDe(x, z);
}
// piezas cuya cima real está en ese mapa
const deMapa = s => !s.losa && s.h > 1.7 && (!s.techo || s.techo.t === 'liso') && (s.big || (s.x1 - s.x0) * (s.z1 - s.z0) > 5);
const cimaReal = (s, x, z) => { if (deMapa(s)) { const m = altoMapa(x, z); if (m > 0) return m; } return cimaDe(s, x, z); };
// ¿hay pared en ese punto a esa altura? Vale para agarrarse y trepar
const muroEn = (x, z, y) => near(x, z).some(s => !s.losa && inSolid(s, x, z) && (s.b === undefined || y > s.b) && (s.h > 1.7 || s.b !== undefined) && y < cimaReal(s, x, z) + (s.techo && s.techo.t !== 'liso' ? Math.min(MURO, techoDe(s, x, z)) : 0)) || y > 3 && near(x, z).some(s => deMapa(s) && inSolid(s, x, z)) && y < altoMapa(x, z);
const MURO = 2.9;      // casetones; las cúpulas de las azoteas, algo más
/* lo que la forma del tejado añade a esa altura: aguas, plano (peto y casetón), mansarda, heli o lista de triángulos */
function techoDe(s, x, z) {
  const t = s.techo; if (!t || t.t === 'liso') return .2;
  if (t.t === 'lista') { for (const [a, b, c] of t.l) { const d = (b[2] - c[2]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[2] - c[2]), u = ((b[2] - c[2]) * (x - c[0]) + (c[0] - b[0]) * (z - c[2])) / d, v = ((c[2] - a[2]) * (x - c[0]) + (a[0] - c[0]) * (z - c[2])) / d; if (u >= -.02 && v >= -.02 && u + v <= 1.02) return u * a[1] + v * b[1] + (1 - u - v) * c[1] - s.h; } return -99; }
  const r = s.r, dx = x - (r ? r.cx : (s.x0 + s.x1) / 2), dz = z - (r ? r.cz : (s.z0 + s.z1) / 2), a = r ? r.hw : (s.x1 - s.x0) / 2, b = r ? r.hd : (s.z1 - s.z0) / 2, u = r ? dx * r.c + dz * r.s : dx, v = r ? -dx * r.s + dz * r.c : dz, k = t.k || 1, e = Math.min(a - Math.abs(u), b - Math.abs(v)), m = Math.min(a, b);
  if (t.t === 'heli') return Math.abs(u - 6.1 * k) < 1.6 * k && Math.abs(v + 5.2 * k) < 1.5 * k ? MURO : 0;
  if (t.t === 'aguas') return .2 + m * .42 * clamp(Math.min((b - Math.abs(v)) / b, (a - Math.abs(u)) / m), 0, 1);
  if (t.t === 'mansarda') return .2 + 3 * clamp(e / 1.3, 0, 1);
  if (t.cup && Math.hypot(u - t.cup[0], v - t.cup[1]) < t.cup[2] + .2) return MURO + Math.sqrt(Math.max(0, (t.cup[2] + .2) ** 2 - (u - t.cup[0]) ** 2 - (v - t.cup[1]) ** 2));
  return !t.limpia && Math.abs(u - a * .3) < 1.7 * k && Math.abs(v + b * .2) < 1.6 * k ? MURO : ((t.lo || 0) + (e < .2 * k ? 1.05 : .2)) * k;
}
// lo que se puede pisar: edificios y cosas bajas
const aguanta = s => s.h !== undefined && (s.losa || (s.big ? s.h > 2 : s.h - (s.b || 0) < 1.7 || (s.x1 - s.x0) * (s.z1 - s.z0) > 5));
// altura de lo que hay bajo los pies de quien está a la altura y (0 = la calle)
function soporte(x, z, y, paso) { let t = 0; const hm = altoMapa(x, z); if (hm > 0 && hm <= y + (paso || .45)) t = hm; for (const s of near(x, z)) { if (!aguanta(s)) continue; if (s.losa) { if (inSolid(s, x, z)) { const h = alturaLosa(s, x, z); if (h > t && h <= y + (paso || .45)) t = h; } continue; } if (hm > 0 && deMapa(s)) continue; const b = cimaDe(s, x, z); if (b > y + 1 || !(s.techo && s.techo.t === 'lista' ? x > s.x0 - 1.5 && x < s.x1 + 1.5 && z > s.z0 - 1.5 && z < s.z1 + 1.5 : inSolid(s, x, z))) continue; const c = b + (s.big ? techoDe(s, x, z) : 0); if (c > t && c <= y + (paso || .45)) t = c; } return t; }
// en un tejado, petos y casetones no se atraviesan: se resbala por ellos
function pisaTejado(o, x0, z0) {
  const tapa = (x, z) => near(x, z).some(s => s.techo && inSolid(s, x, z) && cimaDe(s, x, z) <= o.y + .35 && cimaDe(s, x, z) + techoDe(s, x, z) > o.y + .5 || deMapa(s) && inSolid(s, x, z) && altoMapa(x, z) > o.y + .9);
  if (!tapa(o.x, o.z)) return false; if (!tapa(o.x, z0)) o.z = z0; else if (!tapa(x0, o.z)) o.x = x0; else { o.x = x0; o.z = z0; } return true;
}
/* ---------- colisiones ---------- */
let grid = [];
const cellKey = (i, j) => (i + 64) * 256 + j + 64, EMPTY = [];
function indexSolids() {
  grid = [];
  for (const s of solids) for (let i = Math.floor((s.x0 - 3) / 32); i <= Math.floor((s.x1 + 3) / 32); i++)
    for (let j = Math.floor((s.z0 - 3) / 32); j <= Math.floor((s.z1 + 3) / 32); j++) (grid[cellKey(i, j)] || (grid[cellKey(i, j)] = [])).push(s);
}
const LOCAL = { f: null };      // un local abierto dentro de un edificio pone aquí su propia lista de obstáculos
function near(x, z) { const l = LOCAL.f && LOCAL.f(x, z); return l || grid[cellKey(Math.floor(x / 32), Math.floor(z / 32))] || EMPTY; }
// empuja un círculo fuera de las cajas; devuelve true si ha chocado
function collide(o, rad, y, list) {
  let hit = false;
  for (const s of list || near(o.x, o.z)) {
    if (s.h !== undefined && y > 0 && y >= cimaReal(s, o.x, o.z) - (s.casa === undefined ? .02 : .35)) continue;
    if (s.b !== undefined && (y + 1.75 < s.b || s.losa && y >= alturaLosa(s, o.x, o.z) - .5)) continue;
    if (o.x < s.x0 - rad || o.x > s.x1 + rad || o.z < s.z0 - rad || o.z > s.z1 + rad) continue;
    // las cajas giradas se resuelven en su propio sistema de ejes
    const r = s.r; let x = o.x, z = o.z, x0 = s.x0, x1 = s.x1, z0 = s.z0, z1 = s.z1;
    if (r) { const dx = o.x - r.cx, dz = o.z - r.cz; x = dx * r.c + dz * r.s; z = -dx * r.s + dz * r.c; x0 = -r.hw; x1 = r.hw; z0 = -r.hd; z1 = r.hd; }
    const cx = clamp(x, x0, x1), cz = clamp(z, z0, z1), dx = x - cx, dz = z - cz, d = Math.hypot(dx, dz);
    if (d >= rad) continue;
    hit = true;
    if (d > 1e-4) { x += dx / d * (rad - d); z += dz / d * (rad - d); }
    else { const e = [x - x0, x1 - x, z - z0, z1 - z], m = e.indexOf(Math.min(...e)); if (m === 0) x = x0 - rad; else if (m === 1) x = x1 + rad; else if (m === 2) z = z0 - rad; else z = z1 + rad; }
    if (r) { o.x = r.cx + x * r.c - z * r.s; o.z = r.cz + x * r.s + z * r.c; } else { o.x = x; o.z = z; }
  }
  return hit;
}
function blockedLine(a, b) {
  const sala = a.room || b.room || a.inside || b.inside; if (sala) return !!sala.tapa && sala.tapa(a, b);
  const n = Math.ceil(dist(a, b) / 3);
  for (let i = 1; i < n; i++) {
    const x = a.x + (b.x - a.x) * i / n, z = a.z + (b.z - a.z) * i / n;
    if (near(x, z).some(s => s.h > 2 && s.big && inSolid(s, x, z))) return true;
  }
  return false;
}

// altura del suelo en una sala; casi todas son llanas
const pisoDe = (sala, x, z) => sala && sala.piso ? sala.piso(x, z) : 0;

export { LOCAL, alturaLosa, blockedLine, cimaDe, collide, inSolid, indexSolids, muroEn, near, pisaTejado, pisoDe, solids, soporte, techoEntre };
