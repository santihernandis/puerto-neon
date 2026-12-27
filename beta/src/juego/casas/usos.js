/* Lo que se puede hacer en una casa: sentarse, tumbarse, dormir, comer, asomarse, abrir muebles e invitar a gente. Las casas usan estas piezas; cada una pone las suyas encima. */
import { $, clamp, dist } from '../../nucleo/utiles.js';
import { save, toast } from '../../nucleo/eventos.js';
import { P, S, T, camPitch, camYaw, cambia, input, peds } from '../../nucleo/estado.js';
import { camera, scene } from '../../motor/escena.js';
import { bx } from '../../motor/gfx.js';
import { animatePerson } from '../../personajes/persona.js';
import { Snd } from '../../motor/audio.js';
import { makeNPC } from '../../personajes/peatones.js';
import { clearWanted } from '../policia.js';
import { camaraSala } from '../camara.js';
import { updateHead } from '../../personajes/rostro.js';
import { POSES, applyPose, genio, hablar, nearPed, s_ } from '../../personajes/gestos.js';
Object.assign(POSES, {
  csSofa: t => ({ aR: [-.5 + .02 * s_(t), .35], eR: [-.7], aL: [-.35, -.75], eL: [-.5], lL: -1.42, lR: -1.36, kL: 1.3, kR: 1.05, down: .36, lean: -.16, nod: .06 * s_(t * .5) }),
  csSilla: t => ({ aR: [-.75, .1], eR: [-.85 + .02 * s_(t)], aL: [-.75, -.1], eL: [-.85], lL: -1.5, lR: -1.5, kL: 1.5, kR: 1.5, down: .36, nod: .08 + .04 * s_(t * .6) }),
  csSuelo: t => ({ aR: [.35, .3], eR: [-.1], aL: [.35, -.3], eL: [-.1], lL: -1.35, lR: -1.5, kL: .5, kR: .9, down: .78, lean: -.12, nod: .05 * s_(t * .6) }),
  csTumba: t => ({ aR: [-.35, .55], eR: [-1.7], aL: [.05, -.2 + .02 * s_(t)], eL: [-.15], lL: -.04, lR: -.12, kR: .3, down: 0 }),
  csCome: t => { const k = Math.max(0, s_(t * 2.6)); return { aR: [-.7 - .75 * k, -.12 * k], eR: [-1.1 - .95 * k], aL: [-.35, -.1], eL: [-.8], nod: .12 * k }; },
  csBebe: t => { const k = Math.max(0, s_(t * 1.9)); return { aR: [-.6 - .85 * k, -.1 * k], eR: [-1.2 - .8 * k], aL: [.05, -.1], eL: [-.2], nod: -.22 * k }; },
  csManos: t => ({ aR: [-.95 + .08 * s_(t * 7), -.1], eR: [-.75], aL: [-.95 - .08 * s_(t * 6), .1], eL: [-.75], nod: .28 }),
  csApoya: t => ({ aR: [-.72, .25], eR: [-1.05], aL: [-.72, -.25], eL: [-1.05], lean: .22, lL: .1, lR: .22, nod: -.05 + .05 * s_(t * .4) }),
  csDucha: t => ({ aR: [-2.7, -.2 + .15 * s_(t * 5)], eR: [-1.7 + .25 * s_(t * 6)], aL: [-2.6, .2], eL: [-1.8 - .25 * s_(t * 6)], nod: .2 }),
  csFrio: t => ({ aR: [-1.1, -.5 + .05 * s_(t * 30)], eR: [-1.9], aL: [-1.1, .5], eL: [-1.9], lean: .1 + .02 * s_(t * 34), kL: .25, kR: .25, down: .04, nod: .2 }),
});
/* ---------- posturas ----------
   o: {x, z, a, pose, y: altura del asiento (sofá .42, silla .45), tumbado: altura del colchón, dice, cada(dt, t), fin(), cuerpo(mesh, t), dura: segundos y se levanta solo, quieto: no se levanta con la palanca, mano: objeto} */
function posar(C, o) {
  if (C.modo) sueltaCasa(C); const m = C.modo = { t: 0, sale: 0, px: P.x, pz: P.z, ...o, e: { pose: o.pose || 'csSilla', pw: 0, phase: 0, speed: 0 } }; P.run = false; P.speed = P.vx = P.vz = 0; P.x = C.ox + o.x; P.z = o.z; P.a = o.a || 0; P.agachado = false;
  if (o.mano) { m.o = o.mano; P.mesh.userData.hand.add(m.o); } if (o.dice) toast(o.dice, 3);
  P.ocio = dt => { if (P.inside !== C || P.stun > 0 || C.modo !== m) { if (C.modo === m) sueltaCasa(C, true); return false; } return llevaCasa(C, m, dt); };
}
function llevaCasa(C, m, dt) {
  m.t += dt; const q = P.mesh, u = q.userData, k = Math.min(1, m.t * 2.6), e = k * k * (3 - 2 * k); P.speed = P.vx = P.vz = 0; P.y = 0; P.a = m.a || 0; if (P.gun) P.gun.visible = false;
  if (!m.quieto && m.t > .5 && Math.hypot(input.x, input.y) > .35) { if ((m.sale += dt) > .14) { sueltaCasa(C); return false; } } else m.sale = 0;
  if (m.dura && m.t > m.dura) { sueltaCasa(C); return false; } if (m.cada && m.cada(dt, m.t) === false) { if (C.modo === m) sueltaCasa(C); return false; }
  animatePerson(q, T, 0, false); q.visible = true; const s = Math.sin(P.a), c = Math.cos(P.a);
  if (m.tumbado !== undefined) { q.position.set(P.x + s * .86, m.tumbado + .13, P.z + c * .86); q.rotation.set(-Math.PI / 2 * e, P.a, 0, 'YXZ'); } else { q.position.set(P.x, m.y !== undefined ? m.y - .42 : 0, P.z); q.rotation.set(0, P.a, 0, 'YXZ'); }
  applyPose(q, m.e, dt); if (m.cuerpo) m.cuerpo(q, m.t, u); updateHead(q, 1, m.cara || 'neutro', null, dt); return true;
}
function sueltaCasa(C, seco) { const m = C.modo; if (!m) return; C.modo = null; if (m.o && m.o.parent) m.o.parent.remove(m.o); P.ocio = null; if (P.gun) P.gun.visible = true; if (!seco) { const f = m.deja || [m.px - C.ox, m.pz]; P.x = C.ox + f[0]; P.z = f[1]; P.mx = undefined; } P.mesh.rotation.set(0, P.a, 0, 'YXZ'); if (m.fin) m.fin(); }
const sentar = (C, x, z, a, y, extra) => posar(C, { x, z, a, y: y || .45, pose: y && y < .44 ? 'csSofa' : 'csSilla', cada: dt => { if (S.hp < 100) S.hp = Math.min(100, S.hp + dt * 2); }, ...extra });
const tumbar = (C, x, z, a, y, extra) => posar(C, { x, z, a, tumbado: y, pose: 'csTumba', cada: dt => { if (S.hp < 100) S.hp = Math.min(100, S.hp + dt * 5); }, ...extra });
/* ---------- fundido y dormir ---------- */
function fundido(texto, f, seg) {
  let e = $('velo'); if (!e) { e = document.createElement('div'); e.id = 'velo'; e.style.cssText = 'position:fixed;inset:0;background:#000;color:#e9dfc8;display:flex;align-items:center;justify-content:center;text-align:center;white-space:pre-line;font:600 20px system-ui,sans-serif;opacity:0;transition:opacity .5s;pointer-events:none;z-index:40;padding:24px'; document.body.append(e); }
  e.textContent = texto || ''; e.style.opacity = 1; P.velo = true; setTimeout(() => { if (f) f(); }, 650); setTimeout(() => { e.style.opacity = 0; P.velo = false; }, 650 + (seg || 1.4) * 1000);
}
function dormir(C, x, z, a, y, o) {
  o = o || {}; const h = o.horas || 8; tumbar(C, x, z, a, y, { quieto: true, cara: 'cansado', dura: 3.4, ...o.pose }); setTimeout(() => { if (P.inside === C) fundido(o.texto || `${h} horas después…`, () => { S.time = (S.time + h) % 24; S.hp = 100; clearWanted(); C.datos().noches = (C.datos().noches || 0) + 1; save(); if (o.luego) o.luego(); toast(o.despierta || 'Partida guardada'); }); }, 900);
}
/* ---------- comer y beber ---------- */
// o: {pose: 'csCome'|'csBebe', objeto: malla en la mano, hp, seg, dice, x, z, a, luego()}
function toma(C, o) { const m = C.modo && C.modo.y !== undefined ? C.modo : null, seg = o.seg || 2.8; posar(C, { x: P.x - C.ox, z: P.z, a: o.a === undefined ? P.a : o.a, pose: o.pose || 'csCome', quieto: true, dura: seg, mano: o.objeto, y: m ? m.y : undefined, dice: o.dice, deja: [P.x - C.ox, P.z], fin: () => { S.hp = clamp(S.hp + (o.hp || 0), 1, 100); if (o.luego) o.luego(); } }); }
const cosaMano = (...cajas) => { const g = new THREE.Group(); for (const [x, y, z, w, h, d, c] of cajas) bx(g, x, y, z, w, h, d, c); return g; };
/* ---------- muebles que se mueven ---------- */
// aplica(k) con k de 0 a 1; m.quiere = true lo lleva a 1. Se mueve solo
function movil(C, aplica, vel) { const m = { k: 0, quiere: false, aplica, vel: vel || 2.4, alterna() { m.quiere = !m.quiere; return m.quiere; } }; aplica(0); C.anima.push(m); return m; }
function mueveMoviles(C, dt) { for (const m of C.anima) { const q = m.quiere ? 1 : 0; if (m.k === q) continue; m.k = clamp(m.k + Math.sign(q - m.k) * dt * m.vel, 0, 1); m.aplica(m.k * m.k * (3 - 2 * m.k)); } }
/* ---------- asomarse ---------- */
// ojo en (x, y, z) mirando hacia «a»; el dedo o el ratón mueven la vista. El botón de saltar solo hace algo si la casa tiene C.saltaBorde
function asomar(C, x, y, z, a, o) {
  posar(C, { x, z: z + (o && o.atras || .55), a, pose: 'csApoya', ...o, cada: () => { P.mesh.visible = false; }, cuerpo: q => { q.visible = false; }, fin: () => { C.cam = null; P.mesh.visible = true; cambia.camYaw(a + Math.PI); cambia.camPitch(.25); if (o && o.fin) o.fin(); } }); cambia.camYaw(a); cambia.camPitch(.3);
  C.cam = () => { const g = clamp(((camYaw - a + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI, -1.35, 1.35); cambia.camYaw(a + g); const p = .28 - camPitch * 1.05; camera.near = .1; camera.position.set(C.ox + x, y, z); camera.lookAt(C.ox + x + Math.sin(a + g) * Math.cos(p), y + Math.sin(p), z + Math.cos(a + g) * Math.cos(p)); camera.updateProjectionMatrix(); };
}
/* ---------- gente en casa ---------- */
// guion(p, dt) manda en cada fotograma: pone p.pose, p.speed, p.a o lo mueve con walkTo
function invita(C, x, z, camisa, pantalon, guion, look) { const p = makeNPC(C.ox + x, z, camisa, pantalon, look); Object.assign(p, { room: C, keep: true, guion, walk: 1.4, loop: null }); genio(p); peds.push(p); return p; }
function despide(C) { for (let i = peds.length - 1; i >= 0; i--) if (peds[i].room === C) { scene.remove(peds[i].mesh); peds.splice(i, 1); } }
function camaraCasa(C, dt) { if (C.cam) return C.cam(dt); camaraSala(C, dt); }
/* ---------- qué se ofrece aquí ----------
   usa({x, z, r: radio (1.3), rotulo: texto o función, si: () => ¿se ofrece?, run}) */
function contextoCasa(C) {
  if (P.velo) return null; if (C.modo) { const m = C.modo; if (m.accion) { const a = m.accion(); if (a) return a; } return m.quieto ? null : { label: m.salir || (C.cam ? 'Volver dentro' : 'Levantarse'), run: () => sueltaCasa(C) }; }
  const x = P.x - C.ox, z = P.z; let b = null, d = 9; for (const u of C.usos) { const q = Math.hypot(u.x - x, u.z - z), r = u.r || 1.3; if (q < r && q / r < d && (!u.si || u.si())) { d = q / r; b = u; } }
  const v = nearPed(); if (v && dist(v, P) < 1.7 && (!b || d > .6) && !v.mudo) return { label: 'Hablar', ped: v, run: () => v.charla ? v.charla(v) : hablar(v) };
  return b ? { label: typeof b.rotulo === 'function' ? b.rotulo() : b.rotulo, run: () => b.run(b) } : null;
}
const interruptor = (C, x, z, g, enciende, n) => C.usos.push({ x, z, r: .9, rotulo: () => (C.apagadas[g] ? 'Encender ' : 'Apagar ') + (n || 'la luz'), run: () => { Snd.metro('pago'); enciende(C, g, !!C.apagadas[g]); } });

export { asomar, camaraCasa, contextoCasa, cosaMano, despide, dormir, fundido, interruptor, invita, movil, mueveMoviles, posar, sentar, sueltaCasa, toma, tumbar };
