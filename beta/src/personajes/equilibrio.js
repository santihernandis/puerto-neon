/* Perder el equilibrio: quien lo pierde no manda sobre su cuerpo, solo intenta no caerse.
   Chocar corriendo da un traspié a los dos; muy fuerte, al suelo, con daño y luego enfado o susto. */
import { clamp, dist } from '../nucleo/utiles.js';
import { crime, hurt } from '../nucleo/eventos.js';
import { P, T, cops, peds } from '../nucleo/estado.js';
import { groundH } from '../mundo/world.js';
import { animatePerson, desdeCadera } from './persona.js';
import { Snd } from '../motor/audio.js';
import { collide } from '../motor/colisiones.js';
import { altoPiso, mismaPlanta, pisaPlanta } from './pisos.js';
import { placeNPC } from './peatones.js';
import { caida, derriba } from './caida.js';
import { updateHead } from './rostro.js';
import { act, dice, genio, huir, pelear } from './gestos.js';
const FUERTE = 9.5, DOS_AL_SUELO = 13;      // velocidad de encuentro (m/s)

// los brazos hacen aspas y el tronco va hacia donde le han empujado
function aspas(m, d, a) {
  const u = m.userData, k = clamp(Math.sin(Math.PI * Math.min(1, d.t / d.dur * .85 + .08)), 0, 1), v = Math.hypot(d.vx, d.vz) || 1, pf = (d.vx * Math.sin(a) + d.vz * Math.cos(a)) / v, s = Math.sin(d.t * 14), c = Math.cos(d.t * 11);
  u.armL.rotation.x = -.9 + s * 1.4 * k; u.armR.rotation.x = -.9 - s * 1.4 * k; u.armL.rotation.z = -(.25 + (.8 + c * .3) * k); u.armR.rotation.z = .25 + (.8 - c * .3) * k; u.elbL.rotation.x = u.elbR.rotation.x = -.35;
  u.torso.rotation.x = pf * .45 * k; u.torso.rotation.z = c * .14 * k; desdeCadera(u); m.rotation.z = s * .07 * k; updateHead(m, 3, 'miedo', null, .016);
}
function traspie(n, f, escala, luego) { return { t: 0, dur: .55 + clamp(f - 6.5, 0, 7) * .13, vx: n.x * f * escala, vz: n.z * f * escala, luego }; }
// un peatón sin equilibrio: se llama cada fotograma hasta que lo recupera
function sinEquilibrio(p, dt) {
  const d = p.deseq; if (!d) return false; d.t += dt; const q = Math.exp(-2.4 * dt); d.vx *= q; d.vz *= q; p.x += d.vx * dt; p.z += d.vz * dt; if (!p.room) { collide(p, .45, altoPiso(p)); pisaPlanta(p); } p.speed = Math.max(1.5, Math.hypot(d.vx, d.vz)); p.pose = null; placeNPC(p, dt); aspas(p.mesh, d, p.a);
  if (d.t >= d.dur) { p.deseq = null; p.speed = 0; p.mesh.rotation.z = 0; if (d.luego) d.luego(p); } return true;
}
// cómo se lo toma quien ha chocado contigo
function reaccion(p, cayo) {
  if (p.cop) { if (cayo) crime(10); return; } genio(p); const bravo = /chulo|valiente|borde/.test(p.gen);
  if (!cayo) { dice(p, bravo ? 'encara' : 'paz', bravo ? 'ira' : undefined); act(p, bravo ? 'encara' : 'sobresalto', bravo ? 2.5 : 1); return; }
  p.scared = !bravo; if (p.gen === 'chulo') pelear(p); else if (bravo) { dice(p, 'encara', 'ira'); act(p, 'encara', 5); } else huir(p, true);
}
function tropiezaJugador(n, f) {
  if (P.ocio) return; P.run = false;
  if (f >= DOS_AL_SUELO) { hurt(Math.round(3 + (f - DOS_AL_SUELO) * 2.5)); if (P.dead) return; derriba(P, { x: n.x * f * .35, y: 1.4, z: n.z * f * .35, kind: 'shot' }, null); P.ocio = dt => !P.dead && caida(P, dt); return; }
  const d = traspie(n, f, .22); d.vx += (P.vx || 0) * .35; d.vz += (P.vz || 0) * .35;
  P.ocio = dt => {
    d.t += dt; const q = Math.exp(-2.8 * dt); d.vx *= q; d.vz *= q; P.x += d.vx * dt; P.z += d.vz * dt; collide(P, .45, P.y); const v = Math.hypot(d.vx, d.vz), m = P.mesh; P.speed = v; P.vx = d.vx; P.vz = d.vz;
    m.visible = true; m.position.set(P.x, groundH(P.x, P.z) + P.y, P.z); m.rotation.set(0, P.a, 0, 'YXZ'); animatePerson(m, T, Math.max(1.5, v), false); aspas(m, d, P.a);
    if (d.t < d.dur && !P.dead) return true; m.rotation.z = 0; return false;
  };
}
// el jugador, a pie, contra quien tenga delante
function choqueGente() {
  if (P.car || P.y > (P.suelo || 0) + .5 || P.ocio || P.stun > 0 || P.dead) return;
  for (const l of [peds, cops]) for (const o of l) {
    if (!mismaPlanta(o, P) || o.down || o.caido || o.deseq || o.remote || o.boss || o.fijo || o.thug || (o.room || null) !== (P.inside || null)) continue; const d = dist(o, P); if (d > .85 || d < .01) continue;
    const n = { x: (o.x - P.x) / d, z: (o.z - P.z) / d }, mio = (P.vx || 0) * n.x + (P.vz || 0) * n.z, suyo = -(Math.sin(o.a) * (o.speed || 0) * n.x + Math.cos(o.a) * (o.speed || 0) * n.z), f = mio + Math.max(0, suyo);
    if (mio < 4 || f < 7.5 || T - (o.golpazo || -9) < 1.5) continue;      // andando no pasa nada: solo se rozan
    o.golpazo = T; Snd.punch(); o.act = null;
    if (f >= FUERTE) { o.hp = Math.max(1, o.hp - Math.round((f - 8) * 4)); derriba(o, { x: n.x * f * .45, y: 1.6, z: n.z * f * .45, kind: 'shot' }, q => reaccion(q, true)); if (o.cop) crime(12); }
    else o.deseq = traspie(n, f, .34, q => reaccion(q, false));
    tropiezaJugador({ x: -n.x, z: -n.z }, f); return;
  }
}

export { choqueGente, sinEquilibrio };
