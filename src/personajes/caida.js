/* Caerse sin morir: el cuerpo pasa un momento a la física y luego la persona se levanta desde donde ha quedado. */
import { clamp } from '../nucleo/utiles.js';
import { T } from '../nucleo/estado.js';
import { groundH } from '../mundo/world.js';
import { animatePerson, desdeCadera } from './persona.js';
import { altoPiso } from './pisos.js';
import { dropRag, rags, startRag } from './ragdoll.js';
import { updateHead } from './rostro.js';
const MIEMBROS = ['armL', 'armR', 'legL', 'legR', 'kneeL', 'kneeR', 'elbL', 'elbR', 'torso'];
function derriba(k, imp, luego) { if (k.caido) sueltaCaida(k); k.act = null; k.aim = false; k.speed = 0; k.caido = { t: 0, r: startRag(k.mesh, imp, { player: true, vivo: true }), luego }; }
function sueltaCaida(k) { const c = k.caido; if (c && c.r) { const i = rags.indexOf(c.r); if (i >= 0) dropRag(i); } k.caido = null; }
// devuelve true mientras siga en el suelo o levantándose
function caida(k, dt) {
  const c = k.caido; if (!c) return false; c.t += dt; k.speed = 0; const m = k.mesh;
  if (c.r) {
    const p = c.r.p, hx = (p.hL.x + p.hR.x) / 2, hz = (p.hL.z + p.hR.z) / 2; k.x = hx; k.z = hz; if (c.t < 1.3 || !c.r.rest && c.t < 2.6) return true;
    // tumbado boca arriba, la cabeza queda a la espalda
    const dx = hx - p.hd.x, dz = hz - p.hd.z, l = Math.hypot(dx, dz) || 1; k.a = Math.atan2(dx, dz); k.x += dx / l * .85; k.z += dz / l * .85; const i = rags.indexOf(c.r); if (i >= 0) dropRag(i); c.r = null; c.t = 0; for (const q of MIEMBROS) m.userData[q].quaternion.set(0, 0, 0, 1);
  }
  const q = 1 - clamp(c.t / 1.15, 0, 1), s = q * q * (3 - 2 * q), u = m.userData; m.visible = true; m.position.set(k.x, groundH(k.x, k.z) + altoPiso(k) + .16 * s, k.z); m.rotation.set(-Math.PI / 2 * s, k.a, 0, 'YXZ'); animatePerson(m, T, 0, false); const d = Math.sin(Math.min(1, q * 1.3) * Math.PI);
  u.legL.rotation.x = -1.1 * d; u.kneeL.rotation.x = 1.7 * d; u.legR.rotation.x = -.5 * d; u.kneeR.rotation.x = 1.1 * d; u.armR.rotation.x = .9 * d; u.armL.rotation.x = -.7 * d; u.elbL.rotation.x = -1.1 * d; u.torso.rotation.x = .35 * d; desdeCadera(u); updateHead(m, 4, 'miedo', null, dt);
  if (q <= 0) { const f = c.luego; k.caido = null; if (f) f(k); } return true;
}

export { caida, derriba, sueltaCaida };
