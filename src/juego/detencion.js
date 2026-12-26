/* La detención, paso a paso. Si te quedas quieto ante la policía subes las manos, las llevas a la nuca, clavas una rodilla y luego la otra.
   Hasta la segunda rodilla puedes moverte y salir corriendo; después, un agente te rodea y te esposa. */
import { clamp, dist, rand } from '../nucleo/utiles.js';
import { crime, toast } from '../nucleo/eventos.js';
import { P, T, cops, input, mission, wanted } from '../nucleo/estado.js';
import { bx } from '../motor/gfx.js';
import { groundH } from '../mundo/world.js';
import { animatePerson } from '../personajes/persona.js';
import { pisoDe } from '../motor/colisiones.js';
import { remata } from '../personajes/cuerpo.js';
import { walkTo } from '../personajes/peatones.js';
import { encara, grita, recula, tapaTiro } from '../personajes/cobertura.js';
import { rob } from './robos.js';
import { updateHead } from '../personajes/rostro.js';
import { updatePlayerPose } from '../personajes/gestos.js';
const MANOS = 1.2, NUCA = 2.5, HINCA = 3.6, SEGUNDA = 4.7, PRESO = 5.8, ESPOSAR = 1.7;
const DET = { r: 0, preso: false, agente: null, esposas: 0, t: 0, harta: 0, ve: false, mira: 0, aros: [] };
const golpeBanco = () => !!(P.inside && mission && mission.d.bank);
function sueltaDet() { DET.r = DET.t = DET.esposas = 0; DET.preso = false; DET.agente = null; for (const a of DET.aros.splice(0)) if (a && a.parent) a.parent.remove(a); P.manosLibres = false; P.manosEn = null; }
const misma = k => (k.room || null) === (P.inside || null);
// la policía da el alto, y solo tira si disparas, si llevas muchas estrellas o si se cansa de perseguirte
const alto = k => !k.soldier && !P.car && !golpeBanco() && (DET.preso || DET.r > .35 || wanted < 3 && T - (P.tiro || -99) > 7 && (wanted < 2 || DET.harta < 9));
function cuerpoRendido(dt, k) {
  const m = P.mesh; P.speed = P.vx = P.vz = 0; P.y = 0; P.run = false; m.visible = true; m.position.set(P.x, P.inside ? pisoDe(P.inside, P.x, P.z) : groundH(P.x, P.z), P.z); m.rotation.set(0, P.a, 0, 'YXZ');
  P.manosLibres = true; if (P.gun) P.gun.visible = false; P.aimT = 0; P.manosEn = [[Math.min(1, (k - NUCA) / 1.1) * clamp(1 - (k - 10) * 2, 0, 1), .075, 1.7, -.13, 1, .25, .35], [(k - 10) * 1.6 - .5, .045, 1.02, -.2, .9, .1, -.8]]; P.pose = 'rendido'; P.poseT = .4; P.poseK = k; animatePerson(m, T, 0, false); updatePlayerPose(dt); updateHead(m, 1, k > 6 ? 'triste' : 'miedo', null, dt); remata(m, dt, P, false);
}
// se llama cada fotograma con el jugador a pie; devuelve true mientras el cuerpo no le obedece
function rendicion(dt) {
  if (!wanted || !cops.length || golpeBanco()) { if (DET.r || DET.preso) sueltaDet(); DET.harta = Math.max(0, DET.harta - dt * .3); return false; }
  if ((DET.mira -= dt) <= 0) { DET.mira = .2; DET.ve = cops.some(k => misma(k) && !k.caido && !k.soldier && !(k.wait > 0) && dist(k, P) < 13 && !tapaTiro(k, P)); }
  const quieto = Math.hypot(input.x, input.y) < .15 && !input.a && !input.c && P.y === 0 && P.speed < .7 && !rob, antes = DET.r;
  if (!quieto && DET.ve && !DET.preso) DET.harta += dt;
  if (DET.preso) DET.t += dt; else if (quieto && DET.ve && T - (P.tiro || -99) > 1.6) DET.r = Math.min(PRESO, DET.r + dt);
  else { DET.r = Math.max(0, DET.r - dt * (DET.r > HINCA ? 4.5 : 3.5)); if (antes > MANOS && !DET.huyo && !quieto) { DET.huyo = true; DET.harta = 9; crime(5); const k = cops.find(misma); if (k) { grita(k, 'huye', 0); for (const o of cops) o.cool = Math.max(o.cool, .9); } } }
  if (!DET.r) DET.huyo = false; if (antes < .6 && DET.r >= .6) toast('Si te quedas quieto, te detienen.\nMuévete para escapar');
  if (DET.r >= PRESO && !DET.preso) { DET.preso = true; DET.t = 0; DET.agente = null; }
  if (DET.preso && !cops.some(k => misma(k) && !k.caido)) { sueltaDet(); return false; }
  // levantarse del suelo cuesta: hasta que no está de pie, no corre
  if (DET.preso || quieto && DET.r > MANOS || DET.r > HINCA) { cuerpoRendido(dt, DET.esposas > 0 ? 10 + DET.esposas / ESPOSAR : DET.r); return true; }
  if (P.manosEn) { P.manosEn = null; P.manosLibres = false; } return false;
}
// lo que hace cada agente mientras da el alto; devuelve true cuando ya te ha esposado
function daElAlto(k, dt) {
  const d = dist(k, P), r = DET.r; k.aim = true; k.pose = 'apunta'; k.speed = 0; k.cob = null; if (k.enc === undefined) k.enc = rand(5, 6.6);
  grita(k, DET.preso ? 'preso' : r > SEGUNDA - .6 ? null : r > NUCA + .3 ? 'rodilla' : r > MANOS + .3 ? 'nuca' : r > .8 ? 'manos' : 'alto', DET.preso ? 9 : r > .8 ? 1.7 : 3.2);
  if (DET.preso) {
    if (!DET.agente || !cops.includes(DET.agente) || DET.agente.caido) DET.agente = cops.filter(o => misma(o) && !o.caido).sort((a, b) => dist(a, P) - dist(b, P))[0];
    if (DET.agente === k) {      // guarda el arma, da la vuelta por detrás y esposa
      const g = k.mesh.userData.hand.children.find(h => h.userData.muz), fx = Math.sin(P.a), fz = Math.cos(P.a), bx_ = P.x - fx * .8, bz = P.z - fz * .8; k.aim = false; k.pose = null; if (g) g.visible = false; k.manosLibres = true;
      if (Math.hypot(k.x - bx_, k.z - bz) > .16 && DET.t < 9 && !DET.esposas) {
        const h = Math.atan2(k.x - P.x, k.z - P.z), e = Math.atan2(Math.sin(P.a + Math.PI - h), Math.cos(P.a + Math.PI - h)); if (Math.abs(e) > .7) { const q = h + clamp(e, -.7, .7); walkTo(k, P.x + Math.sin(q) * 1.5, P.z + Math.cos(q) * 1.5, 2.7, dt); } else walkTo(k, bx_, bz, 1.5, dt); return false;
      }
      k.x = bx_; k.z = bz; k.speed = 0; k.a = P.a; k.pose = 'esposa'; k.manosEn = [[DET.esposas * 3, .07 + .03 * Math.sin(DET.esposas * 9), 1.03, .5, .8, -.4, -.3]]; if (!DET.esposas) for (const e of ['elbL', 'elbR']) DET.aros.push(bx(P.mesh.userData[e], 0, -.29, 0, .075, .035, .075, '#c3c9d1')); DET.esposas += dt; return DET.esposas > ESPOSAR + .5;
    }
  }
  encara(k, P, dt); if (d > k.enc + (r > 1 ? 1.5 : 0)) { walkTo(k, P.x, P.z, r > 1 ? 2.2 : P.speed > 6 ? 6.4 : 4.6, dt); if (d > 11) { k.aim = false; k.pose = null; } } else if (d < 3.4 && !DET.preso) recula(k, 2, dt); return false;
}

export { DET, alto, cuerpoRendido, daElAlto, rendicion, sueltaDet };
