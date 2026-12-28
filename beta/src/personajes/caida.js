/* Caerse sin morir: el cuerpo pasa un momento a la física y luego la persona se levanta desde donde ha quedado. */
import { clamp } from '../nucleo/utiles.js';
import { T } from '../nucleo/estado.js';
import { groundH } from '../mundo/world.js';
import { animatePerson, desdeCadera } from './persona.js';
import { curva, pista, posa, sueltaPose } from './coreografia.js';
import { altoPiso } from './pisos.js';
import { dropRag, rags, startRag } from './ragdoll.js';
import { updateHead } from './rostro.js';
const MIEMBROS = ['armL', 'armR', 'legL', 'legR', 'kneeL', 'kneeR', 'elbL', 'elbR', 'torso'];
/* levantarse como una persona: manos al suelo, a cuatro patas, un pie delante y arriba. Metros desde donde está la cadera: [de lado, altura, hacia delante] */
const ALZA = { fin: 2.15, cad: [[0, .15, 0], [.34, .3, -.04], [.7, .4, -.1], [1.02, .43, .02], [1.3, .52, .1], [1.75, .8, .16], [2.1, .907, .18]], inc: [[0, 1.5], [.34, 1.38], [.7, 1.32], [1.02, .95], [1.3, .62], [1.75, .2], [2.1, 0]], tron: [[0, 1], [1, .85], [1.4, .3], [2.1, 0]], cue: [[0, -.2], [.7, -.5], [1.3, -.1], [2.1, 0]],
  mR: [[0, 0, [.25, .05, .42]], [1.02, 1.3, 'rodilla'], [1.5, 2, 'ladoR']], mL: [[0, 0, [-.25, .05, .42]], [1.1, 1.62, 'ladoL']], pR: [[0, 0, [.13, .05, -.8]], [.72, 1.0, [.13, .045, .24], .1]], pL: [[0, 0, [-.13, .05, -.8]], [1.12, 1.44, [-.12, .045, .1], .06]], punta: [[0, 1.2], [.6, .9], [1, .5], [1.44, 0]] };
function alza(k, t) {
  const m = k.mesh, y0 = groundH(k.x, k.z) + altoPiso(k), s = Math.sin(k.a), c = Math.cos(k.a), at = ([l, y, f]) => new THREE.Vector3(k.x + c * l + s * f, y0 + y, k.z - s * l + c * f), A = ALZA, [h, f] = curva(A.cad, t);
  const donde = q => { // la derecha empuja sobre la rodilla adelantada; luego los brazos cuelgan a los lados, siguiendo a la cadera
    if (q === 'rodilla') { const v = at([.15, Math.min(h + .06, .56), f + .3]); v.agarra = .2; return v; } if (q === 'ladoR' || q === 'ladoL') { const v = at([q === 'ladoR' ? .28 : -.28, h - .07, f + .07]); v.agarra = .25; return v; } const v = at(q); v.agarra = 0; return v; }, R = pista(A.pR, t, donde), L = pista(A.pL, t, donde), p = curva(A.punta, t)[0]; R.punta = t < 1 ? p * Math.min(1, Math.max(0, (.98 - t) / .2)) : 0; L.punta = p;
  posa(m, { cadera: at([0, h, f]), a: k.a, inc: curva(A.inc, t)[0], cuello: [curva(A.cue, t)[0], 0, 0], manos: { R: pista(A.mR, t, donde), L: pista(A.mL, t, donde) }, pies: { R, L }, clips: [['crouch_out', 1.15 + Math.max(0, t - .95) * 1.55, 1]], tronco: curva(A.tron, t)[0], funde: Math.min(1, t / .5) ** 2 * (3 - 2 * Math.min(1, t / .5)) }); return at([0, 0, f]);
}
function derriba(k, imp, luego) { if (k.caido) sueltaCaida(k); k.act = null; k.aim = false; k.speed = 0; k.caido = { t: 0, r: startRag(k.mesh, imp, { player: true, vivo: true }), luego }; }
function sueltaCaida(k) { const c = k.caido; if (c && c.r) { const i = rags.indexOf(c.r); if (i >= 0) dropRag(i); } k.caido = null; }
// devuelve true mientras siga en el suelo o levantándose
function caida(k, dt) {
  const c = k.caido; if (!c) return false; c.t += dt; k.speed = 0; const m = k.mesh;
  if (c.r) {
    const p = c.r.p, hx = (p.hL.x + p.hR.x) / 2, hz = (p.hL.z + p.hR.z) / 2; k.x = hx; k.z = hz; if (c.t < 1.3 || !c.r.rest && c.t < 2.6) return true;
    // tumbado boca arriba, la cabeza queda a la espalda
    const dx = hx - p.hd.x, dz = hz - p.hd.z, l = Math.hypot(dx, dz) || 1; k.a = Math.atan2(dx, dz); k.x += dx / l * .85; k.z += dz / l * .85; const i = rags.indexOf(c.r); if (i >= 0) dropRag(i); c.r = null; c.t = 0; if (m.userData.cuerpo) { m.userData.cuerpo.congela(); k.x = hx; k.z = hz; k.a = Math.atan2(-dx, -dz); c.alza = true; } for (const q of MIEMBROS) m.userData[q].quaternion.set(0, 0, 0, 1);
  }
  if (c.alza) { const p = alza(k, Math.min(c.t, ALZA.fin)); updateHead(m, 4, 'miedo', null, dt); if (c.t >= ALZA.fin) { sueltaPose(m); k.x = p.x; k.z = p.z; const f = c.luego; k.caido = null; if (f) f(k); } return true; }
  const q = 1 - clamp(c.t / 1.15, 0, 1), s = q * q * (3 - 2 * q), u = m.userData; m.visible = true; m.position.set(k.x, groundH(k.x, k.z) + altoPiso(k) + .16 * s, k.z); m.rotation.set(-Math.PI / 2 * s, k.a, 0, 'YXZ'); animatePerson(m, T, 0, false); const d = Math.sin(Math.min(1, q * 1.3) * Math.PI);
  u.legL.rotation.x = -1.1 * d; u.kneeL.rotation.x = 1.7 * d; u.legR.rotation.x = -.5 * d; u.kneeR.rotation.x = 1.1 * d; u.armR.rotation.x = .9 * d; u.armL.rotation.x = -.7 * d; u.elbL.rotation.x = -1.1 * d; u.torso.rotation.x = .35 * d; desdeCadera(u); updateHead(m, 4, 'miedo', null, dt);
  if (q <= 0) { const f = c.luego; k.caido = null; if (f) f(k); } return true;
}

export { caida, derriba, sueltaCaida };
