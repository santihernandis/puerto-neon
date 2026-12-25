/* Suspensión: cabeceo al frenar, acelerar y pisar baches. */
import { clamp } from '../nucleo/utiles.js';
import { P, T } from '../nucleo/estado.js';
import { LZ } from '../motor/luces.js';
import { hundido } from '../mundo/calzada.js';
import { BACHES } from '../mundo/firme.js';
import { Snd } from '../motor/audio.js';
function muelles(c, dt) {
  const M2 = c.type === 'moto', w = M2 ? 1 : c.t.m ? c.t.m.wz || 1.32 : 1.42; if (c.sp === undefined) { c.sp = c.sw = c.sy = c.syv = 0; c.pv = c.v; }
  if (Math.abs(c.v) > 2 && c.y < .3) for (const b of BACHES) {
    const X = c.x - b.x, Z = c.z - b.z; if (X * X + Z * Z > 90) continue; const f = X * b.dx + Z * b.dz, l = X * b.dz - Z * b.dx, m = Math.sin(c.a) * b.dx + Math.cos(c.a) * b.dz; if (Math.abs(l - b.lado) > b.hw || Math.abs(m) < .4) continue;
    const g = Math.min(1.25, Math.abs(c.v) / 11) * b.h;
    for (const s of [1, -1]) { const k = f + m * w * s, a = k - m * c.v * dt; if (k * a <= 0 && k !== a) { c.sw += s * Math.sign(c.v) * g * (s > 0 ? .62 : .5); c.syv += g * .55; c.salto = T; if (c === P.car && s > 0) { Snd.crash(.05 * g); LZ.bote = g; } } }
  }
  { const h = hundido(c.x, c.z), d = Math.abs(h - (c.hh === undefined ? h : c.hh)); if (d > .07) { if (Math.abs(c.v) > 2 && c.y < .3) { const g = Math.min(1, Math.abs(c.v) / 12); c.syv += g * .5; c.sw += Math.sign(c.v) * g * .22; if (c === P.car) Snd.crash(.03 * g); } c.hh = h; } else if (c.hh === undefined) c.hh = h; }      // subir o bajar un bordillo
  const ac = clamp((c.v - c.pv) / (dt || 1), -30, 14); c.pv = c.v; c.ac = (c.ac || 0) + (ac - (c.ac || 0)) * Math.min(1, dt * 7);
  const n = dt > .02 ? 2 : 1, h = dt / n; for (let i = 0; i < n; i++) { c.sw += ((c.ac * .0021 - c.sp) * 95 - c.sw * 4.4) * h; c.sp += c.sw * h; c.syv += (-c.sy * 120 - c.syv * 6) * h; c.sy += c.syv * h; } c.sp = clamp(c.sp, -.09, .11);
}

export { muelles };
