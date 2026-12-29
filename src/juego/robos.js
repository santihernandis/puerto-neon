/* Dependientes y atracos: cualquier negocio con caja se puede atracar */
import { $, dist, rand } from '../nucleo/utiles.js';
import { avisa, crime, hurt, openShop, save, toast } from '../nucleo/eventos.js';
import { LOOT } from '../contenido/locales.js';
import { P, S, T, armed, mission } from '../nucleo/estado.js';
import { scene } from '../motor/escena.js';
import { groundH, places } from '../mundo/world.js';
import { interiors } from './interiores.js';
import { animatePerson, makePerson } from '../personajes/persona.js';
import { Radio } from '../motor/radio.js';
import { Snd } from '../motor/audio.js';
import { tracer } from '../motor/efectos.js';
import { remata, tambaleo } from '../personajes/cuerpo.js';
import { shotImp } from '../personajes/peatones.js';
import { weaponModel } from './armas.js';
import { updateHead } from '../personajes/rostro.js';
import { applyPose } from '../personajes/gestos.js';
import { apunta, localRecuerda } from '../personajes/memoria.js';
const clerks = [];
let rob = null;

function buildClerks() {
  for (const id in interiors) {
    const r = interiors[id]; if (!r.clerk) continue;
    scene.attach(r.clerk); clerks.push({ clerk: true, id, room: r, mesh: r.clerk, x: r.clerk.position.x, z: r.clerk.position.z, shirt: r.clerkShirt, a: 0, hp: 60, down: 0, cool: 1, robbed: 0 });
  }
  const t = places.find(p => p.id === 'taller'), m = makePerson('#c0632a', '#2f3d55'); scene.add(m);
  clerks.push({ clerk: true, id: 'taller', room: null, mesh: m, x: t.mx, z: t.mz, shirt: '#c0632a', a: t.ma, a0: t.ma, hp: 60, down: 0, cool: 1, robbed: 0 });
}
const roomClerk = () => clerks.find(c => c.room === P.inside);
const nearClerk = () => P.car ? null : clerks.find(c => c.room === P.inside && dist(c, P) < 6);
function robbable() { const c = nearClerk(); return c && !rob && !P.dead && !(mission && mission.d.bank) && LOOT[c.id] && T > c.robbed && armed() ? c : null; }

function startRob(c) {
  const [lo, hi, secs, sev, brave] = LOOT[c.id];
  rob = { c, t: 0, secs: secs * (S.hero ? 1 : .8), total: Math.round(rand(lo, hi)), got: 0 };
  P.noFire = true; c.scared = true; c.robbed = T + 240; apunta('atraco', 3, c.room ? P.back.x : c.x, c.room ? P.back.z : c.z, c.id); if (!P.inside) avisa('suceso', 'atraco', c.x, c.z); else apunta('atraco', 3, P.back.x, P.back.z);
  if (!c.down && Math.random() < brave) c.fight = 1.6;
  if (c.room && c.room.suena) c.room.suena('Atraco en la ventanilla', Math.round(sev * .8)); else crime(Math.round(sev * .8)); Snd.alarm(); Radio.event('atraco'); toast(c.down ? 'Vaciando la caja…' : c.id === 'prado' ? '«¡El cuadro no, por favor!»\nNo te alejes del mostrador' : '«¡Esto es un atraco!»\nNo te alejes del mostrador');
}
function endRob(done) {
  const { c, got } = rob; rob = null; $('rob').style.display = 'none';
  if (got > 0) { Snd.coin(); toast(`${done ? 'Caja vacía' : 'Atraco a medias'}: ${got} €\n¡Huye!`, 3); }
  save();
}
function updateRob(dt) {
  if (rob) {
    rob.t += dt;
    const part = Math.min(rob.total, Math.round(rob.total * rob.t / rob.secs)); S.money += part - rob.got; rob.got = part;
    if (!P.speed && !rob.c.down) { P.a = Math.atan2(rob.c.x - P.x, rob.c.z - P.z); P.aimT = Math.max(P.aimT || 0, .1); }
    $('rob').style.display = 'block'; $('rob').firstElementChild.style.width = Math.min(100, rob.t / rob.secs * 100) + '%';
    if (Math.floor(rob.t * 2) !== Math.floor((rob.t - dt) * 2)) Snd.alarm();
    if (P.dead || P.car || P.inside !== rob.c.room || dist(P, rob.c) > 7.5) endRob(false); else if (rob.t >= rob.secs) endRob(true);
  }
  for (const c of clerks) {
    const here = c.room === P.inside && dist(c, P) < 40;
    if (c.down) {   // pasado un rato llega otro empleado
      if (T > c.down + 150 && !here) { c.mesh = makePerson(c.shirt, '#333'); scene.add(c.mesh); c.down = 0; c.hp = 60; c.scared = false; c.fight = 0; c.mesh.position.set(c.x, 0, c.z); }
      continue;
    }
    if (!here) { if (c.room !== P.inside) { c.scared = false; c.fight = 0; if (c.gun) { c.gun.parent.remove(c.gun); c.gun = null; } } if (c.room) continue; }
    const face = c.scared || dist(c, P) < (c.mira || 6); c.a = face ? Math.atan2(P.x - c.x, P.z - c.z) : c.a0 || 0;
    let aim = false;
    if (c.fight > 0 && !P.dead) {
      c.fight -= dt;
      if (c.fight <= 0) { c.fight = .001; c.cool -= dt; aim = true; if (!c.gun) { c.gun = weaponModel(c.id === 'armas' ? 'escopeta' : 'pistola'); c.gun.scale.setScalar(.72); c.mesh.userData.hand.add(c.gun); toast('¡El dependiente está armado!'); c.cool = .7; } }
      if (aim && c.cool <= 0) { c.cool = 1.5; Snd.shot(); tracer({ x: c.x, y: 1.4, z: c.z }, { x: P.x + rand(-.5, .5), y: 1.2, z: P.z }); if (Math.random() < .6) hurt(c.id === 'armas' ? 16 : 9, shotImp(c, P, 3)); }
    }
    c.mesh.position.set(c.x, c.room ? 0 : groundH(c.x, c.z), c.z); c.mesh.rotation.set(0, c.a, 0, 'YXZ'); const tr = tambaleo(c, dt); animatePerson(c.mesh, T, tr * 1.3, aim);
    if (c.scared && !aim) handsUp(c.mesh, T); else if (!aim) { c.pose = dist(c, P) < 5 ? 'habla' : 'relajado'; c.phase = c.phase || c.x % 7; applyPose(c.mesh, c, dt); } updateHead(c.mesh, dist(c, P), aim ? 'enfado' : c.scared ? 'miedo' : 'calido', P, dt); c.manosLibres = c.scared && !aim; remata(c.mesh, dt, c, aim);
  }
}
function handsUp(m, t) {
  const u = m.userData, s = Math.sin(t * 17) * .04;
  u.armL.rotation.set(-2.75 + s, 0, -.3); u.armR.rotation.set(-2.75 - s, 0, .3); u.elbL.rotation.x = u.elbR.rotation.x = -.35;
}
function talk(pl) {
  const c = roomClerk();
  if (c && c.down) return toast('No queda nadie para atender');
  if (c && (c.scared || T < c.robbed)) return toast('«¡Fuera de aquí o llamo a la policía!»');
  const r = c && localRecuerda(c.id); if (r) { c.scared = false; return toast(T - r.t < 420 ? '«Tu cara no se me olvida.\nFuera, o llamo a la policía.»' : '«Creo que te he visto antes…\nCámbiate de ropa y vuelve, anda.»'); }
  openShop(pl);
}
function ponRob(v) { return rob = v; }

export { buildClerks, clerks, handsUp, nearClerk, ponRob, rob, robbable, startRob, talk, updateRob };
