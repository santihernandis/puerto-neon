/* Gente en plantas altas: cada cual lleva su altura en y (sin ella está en la calle) y sabe por qué escalera se llega a otra planta. */
import { P } from '../nucleo/estado.js';
import { CX, MECANICAS, N1, ZC } from '../mundo/terminal.js';
import { soporte, techoEntre } from '../motor/colisiones.js';
const altoPiso = o => o.y || 0, mismaPlanta = (a, b) => Math.abs(altoPiso(a) - altoPiso(b)) < 1.6;
const enEdificio = o => Math.abs(o.x - CX) < 332 && o.z > -226 && o.z < -140;
// los pies siguen el suelo que tengan debajo: losas, rampas y cintas
const pisaPlanta = o => { if (o.y !== undefined && !o.room) o.y = soporte(o.x, o.z, o.y); };
// ¿hay un forjado entre los dos?
const forjado = (a, b) => !mismaPlanta(a, b) && (techoEntre(b.x, b.z, altoPiso(b) + 1.4, altoPiso(a) + 1.4) || techoEntre(a.x, a.z, altoPiso(a) + 1.4, altoPiso(b) + 1.4));
/* siguiente punto de paso para ir a pie hasta o: escalera del sentido que toca y arcos del control. Nulo si se llega andando recto */
function rutaPiso(k, o) {
  if (P.inside || k.room || !enEdificio(k) || !enEdificio(o)) return null; if (k.y === undefined) k.y = 0; const y = altoPiso(k), d = altoPiso(o) - y;
  for (const s of MECANICAS) if (k.x > s.x0 + .1 && k.x < s.x1 && k.z > s.z0 && k.z < s.z1 && y > s.losa.h0 + .05 && y < s.losa.h1 - .02) return { x: s.va > 0 ? s.x1 + 1.4 : s.x0 - 1.4, z: (s.z0 + s.z1) / 2 };
  if (Math.abs(d) > 1.6) {
    let m = null, q = 1e9; for (const s of MECANICAS) { const sube = s.va > 0; if (sube !== d > 0 || Math.abs((sube ? s.losa.h0 : s.losa.h1) - y) > .6) continue; const x = sube ? s.x0 - .7 : s.x1 + .7, z = (s.z0 + s.z1) / 2, e = Math.hypot(k.x - x, k.z - z); if (e < q) { q = e; m = { x, z, s, sube }; } }
    if (!m) return null; if (q < .9) return { x: m.sube ? m.s.x1 : m.s.x0, z: m.z }; const c = Math.abs(y - N1) < .6 && controlEntre(k, m); return c || (m.sube && k.x > m.x + .4 && Math.abs(k.z - m.z) < 2.4 ? { x: m.x - .6, z: m.z + (k.z > m.z ? 3 : -3) } : { x: m.x, z: m.z });
  }
  return Math.abs(y - N1) < .6 ? controlEntre(k, o) : null;
}
function controlEntre(k, o) {
  if (Math.abs(k.x - CX) > 110 || (k.z > ZC) === (o.z > ZC)) return null; const l = k.z > ZC ? 1 : -1; let x = CX + 2; for (const e of [-6, -2, 6]) if (Math.abs(k.x - CX - e) < Math.abs(k.x - x)) x = CX + e;
  return Math.abs(k.x - x) > .3 && Math.abs(k.z - ZC) < 3.2 ? { x: k.x, z: ZC + l * 3.6 } : Math.abs(k.x - x) > .3 ? { x, z: ZC + l * 3.6 } : { x, z: ZC - l * 1.5 };
}

export { altoPiso, forjado, mismaPlanta, pisaPlanta, rutaPiso };
