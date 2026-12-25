/* Choques con el mundo: rejilla de obstáculos, empujes y líneas de visión. */
import { clamp, dist } from '../nucleo/utiles.js';
const solids = [];      // {x0,x1,z0,z1,h,r}: r es la caja girada, si lo está
function inSolid(s, x, z, pad) {
  pad = pad || 0; if (x < s.x0 - pad || x > s.x1 + pad || z < s.z0 - pad || z > s.z1 + pad) return false;
  if (!s.r) return true; const r = s.r, dx = x - r.cx, dz = z - r.cz; return Math.abs(dx * r.c + dz * r.s) < r.hw + pad && Math.abs(-dx * r.s + dz * r.c) < r.hd + pad;
}
/* ---------- colisiones ---------- */
let grid = [];
const cellKey = (i, j) => (i + 64) * 256 + j + 64, EMPTY = [];
function indexSolids() {
  grid = [];
  for (const s of solids) for (let i = Math.floor((s.x0 - 3) / 32); i <= Math.floor((s.x1 + 3) / 32); i++)
    for (let j = Math.floor((s.z0 - 3) / 32); j <= Math.floor((s.z1 + 3) / 32); j++) (grid[cellKey(i, j)] || (grid[cellKey(i, j)] = [])).push(s);
}
function near(x, z) { return grid[cellKey(Math.floor(x / 32), Math.floor(z / 32))] || EMPTY; }
// empuja un círculo fuera de las cajas; devuelve true si ha chocado
function collide(o, rad, y, list) {
  let hit = false;
  for (const s of list || near(o.x, o.z)) {
    if (s.h !== undefined && y > s.h) continue;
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

export { blockedLine, collide, inSolid, indexSolids, near, pisoDe, solids };
