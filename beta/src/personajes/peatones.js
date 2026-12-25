/* Gente de la calle: aparición, paseo, heridas y pánico. */
import { clamp, dist, pick, rand } from '../nucleo/utiles.js';
import { avisa, crime, dropMoney, hurt, netHit } from '../nucleo/eventos.js';
import { P, S, T, cops, melee_, peds } from '../nucleo/estado.js';
import { scene } from '../motor/escena.js';
import { Q } from '../motor/gfx.js';
import { PLAZAS } from '../mundo/alumbrado.js';
import { groundH } from '../mundo/world.js';
import { animatePerson, makePerson } from './persona.js';
import { EDGES, edgePt, isWater } from '../mundo/madrid.js';
import { Snd } from '../motor/audio.js';
import { blockedLine, collide, pisoDe } from '../motor/colisiones.js';
import { particle, tracer } from '../motor/efectos.js';
import { damageCar } from '../vehiculos/danos.js';
import { startRag } from './ragdoll.js';
import { updateHead } from './rostro.js';
import { GENIO, act, applyPose, dice, genio, huir, pelear, sentidos, updateAct } from './gestos.js';
/* ---------- peatones ---------- */
const PED_COLORS = ['#a8545c', '#6f9bb0', '#d6cba6', '#74967a', '#85759f', '#b97342', '#e6e2d8', '#3f5687', '#2e323a', '#2e6f78', '#8c3f35', '#c9a13f'];
function makeNPC(x, z, shirt, pants, look) {
  const mesh = makePerson(shirt, pants, null, look); scene.add(mesh); mesh.position.set(x, 0, z);
  return { x, z, a: 0, mesh, hp: 60, down: 0, flee: 0, cool: rand(.5, 1.5), speed: 0, phase: rand(0, 9) };
}
function spawnPed(far) {
  for (let tries = 0; tries < 50; tries++) {
    let loop; const plz = Math.random() < .3 && pick(PLAZAS);
    if (plz) loop = [0, 1, 2, 3].map(() => ({ x: plz[0] + rand(-plz[2], plz[2]), z: plz[1] + rand(-plz[3], plz[3]) }));
    else { const e = pick(EDGES), s = Math.random() < .5 ? 1 : -1, g = e.ped ? rand(-3, 3) : s * (e.hw + 1.9), a = e.a.rb || 9, b = e.len - (e.b.rb || 9); if (b - a < 8) continue; loop = [edgePt(e, a, g), edgePt(e, b, g)]; if (s < 0) loop.reverse(); }
    const k = (Math.random() * loop.length) | 0, a = loop[k], b = loop[(k + 1) % loop.length], t = Math.random(), x = a.x + (b.x - a.x) * t, z = a.z + (b.z - a.z) * t, d = Math.hypot(x - P.x, z - P.z);
    if ((far && d < 34) || d > Q().pfar + 40) continue;
    const p = makeNPC(x, z, pick(PED_COLORS), pick(['#2c2d31', '#2b3f5c', '#5c5a4a', '#b8b0a0', '#4a3b33']));
    p.loop = loop; p.k = (k + 1) % loop.length; p.walk = rand(1.4, 2.4); peds.push(p); return;
  }
}
function walkTo(p, tx, tz, sp, dt) {
  if (p.room && p.room.rumbo) [tx, tz] = p.room.rumbo(p, tx, tz);
  p.a = Math.atan2(tx - p.x, tz - p.z); p.speed = sp;
  p.x += Math.sin(p.a) * sp * dt; p.z += Math.cos(p.a) * sp * dt;
}
function placeNPC(p, dt) {
  const vis = p.mesh.visible = dist(p, P) < Q().pfar; if (!vis) return;
  p.mesh.position.set(p.x, p.room ? pisoDe(p.room, p.x, p.z) : groundH(p.x, p.z), p.z); p.mesh.rotation.set(0, p.a, 0, 'YXZ');
  animatePerson(p.mesh, T + p.phase, p.speed, p.aim); applyPose(p.mesh, p, dt || 0); flinch(p, dt || 0); updateHead(p.mesh, dist(p, P), p.aim || p.thug || p.pose === 'encara' || p.pose === 'molesto' ? 'enfado' : p.pose === 'risa' || p.pose === 'habla' ? 'alegre' : p.pose === 'huye' || p.pose === 'manos' || p.pose === 'miedo' || p.pose === 'cartera' || p.flee > 0 || p.scared || p.hitT > 0 ? 'miedo' : 'neutro', p.flee > 0 ? null : P, dt);
}
// encogerse al recibir un golpe sin caer
function flinch(p, dt) {
  if (!(p.hitT > 0)) return;
  p.hitT -= dt; const k = Math.sin(clamp(p.hitT / .4, 0, 1) * Math.PI), u = p.mesh.userData;
  u.torso.rotation.x = k * .35; u.armL.rotation.x = -k * 1.1; u.elbL.rotation.x = -k * 1.6; if (!p.aim) { u.armR.rotation.x = -k * .9; u.elbR.rotation.x = -k * 1.7; }
}
function updatePeds(dt) {
  for (let i = peds.length - 1; i >= 0; i--) {
    const p = peds[i]; if (!p.thug && !p.act) p.pose = null; sentidos(p, dt);
    if (p.thug) {
      const d = dist(p, P);
      if (p.gun) {      // pistoleros
        const see = !P.inside && !P.dead && d < 42 && P.y < 30 && !blockedLine(p, P); p.aim = see && d < 28; p.speed = 0; p.cool -= dt;
        if (see && d > (p.boss ? 14 : 9)) walkTo(p, P.x, P.z, 4.6, dt); else if (see) p.a = Math.atan2(P.x - p.x, P.z - p.z);
        if (p.aim && p.cool <= 0) { p.cool = p.boss ? .45 : rand(1, 1.8); Snd.shot(); tracer({ x: p.x, y: 1.4, z: p.z }, { x: P.x + rand(-1, 1), y: P.y + 1.2, z: P.z + rand(-1, 1) }); if (Math.random() < .42) P.car ? damageCar(P.car, 6) : hurt(6, shotImp(p, P, 2.6)); }
      } else if ((P.inside || null) === (p.room || null) && d < 40) {
        if (d > 1.8) walkTo(p, P.x, P.z, 4.4, dt);
        else { p.speed = 0; p.a = Math.atan2(P.x - p.x, P.z - p.z); p.cool -= dt; if (p.cool <= 0 && !P.car) { p.cool = 1.1; p.jab = .22; hurt(p.riña ? 6 : 9); Snd.punch(); } }
      } else p.speed = 0;
    } else if (p.act) { updateAct(p, dt); if (!peds.includes(p)) continue;
    } else if (p.flee > 0) {
      p.flee -= dt; p.pose = 'huye'; walkTo(p, p.x * 2 - P.x, p.z * 2 - P.z, p.hp < 35 ? 3 : 6.5, dt);
    } else if (p.hold > 0) { p.speed = 0; }
    else if (p.room) p.room.viajero(p, dt);
    else {
      const t = p.loop[p.k];
      walkTo(p, t.x, t.z, p.walk, dt);
      if (Math.hypot(t.x - p.x, t.z - p.z) < .8) p.k = (p.k + 1) % p.loop.length;
    }
    if (p.room) p.room.paso(p); else collide(p, .5, 0); if (!p.room && isWater(p.x, p.z)) { p.x -= Math.sin(p.a); p.z -= Math.cos(p.a); p.flee = 0; }
    placeNPC(p, dt);
  }
}
let OUT = [];      // gente en la calle, recalculada una vez por fotograma
const shotImp = (a, b, f) => { const d = dist(a, b) || 1; return { x: (b.x - a.x) / d * f, y: f * .18, z: (b.z - a.z) / d * f, kind: 'shot' }; };
const blastImp = (a, b) => { const d = Math.max(.6, dist(a, b)), f = 11 - Math.min(7, d); return { x: (b.x - a.x) / d * f, y: 4 + f * .45, z: (b.z - a.z) / d * f, kind: 'blast' }; };
function knock(p, dmg, byPlayer, imp) {
  if (p.remote) { if (byPlayer && !(p.bump > 0)) { if (imp && imp.kind === 'car') p.bump = .7; netHit(p, dmg, imp); } return; }
  if (p.down) return;
  p.hp -= dmg; p.hitT = .4; imp = imp || { x: 0, y: 0, z: 0, kind: 'shot' };
  if (imp.kind !== 'blast') for (let i = 0; i < 5; i++) particle(p.x, 1.35 + pisoDe(p.room, p.x, p.z), p.z, '#5e0a0a', rand(.05, .11), imp.x * .3 + rand(-1, 1), rand(0, 1.6), imp.z * .3 + rand(-1, 1), rand(.25, .5), 9);
  if (p.hp <= 0) {
    p.down = T || .01; p.aim = false;
    // el cuerpo pasa a la física y deja de ser peatón, policía o dependiente
    startRag(p.mesh, imp, { vx: Math.sin(p.a) * p.speed || 0, vz: Math.cos(p.a) * p.speed || 0, room: p.room });
    for (const l of [peds, cops]) if (l.includes(p)) l.splice(l.indexOf(p), 1);
    if (!p.cop && !p.clerk && byPlayer) dropMoney(p.x + 1, p.z, p.thug ? 60 : rand(8, 45) | 0);
    if (byPlayer && !p.thug) crime(p.cop ? 18 : 13);
  } else if (byPlayer && !p.cop && !p.thug) { genio(p); if (melee_(S.weapon) && !P.car && !p.clerk && Math.random() < .3 - GENIO[p.gen].f * .5) pelear(p); else { p.act = null; p.flee = 6; if (!p.clerk) dice(p, 'huye', 'miedo'); } p.scared = true; crime(4); }
}
function panic(x, z, r) { avisa('susto', x, z, r); for (const p of peds) if (!p.thug && Math.hypot(p.x - x, p.z - z) < r) { if (!p.keep && Math.random() < .22) act(p, 'cubre', rand(3, 6), { luego: () => huir(p) }); else { p.act = null; p.flee = rand(4, 8); } } }
function ponOUT(v) { return OUT = v; }

export { OUT, PED_COLORS, blastImp, flinch, knock, makeNPC, panic, placeNPC, ponOUT, shotImp, spawnPed, updatePeds, walkTo };
