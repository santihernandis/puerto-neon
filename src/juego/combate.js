/* Armas en mano, disparos, golpes, granadas y cohetes. */
import { angDiff, clamp, dist, rand } from '../nucleo/utiles.js';
import { avisa, crime, hurt, netHit, netSend, save, toast } from '../nucleo/eventos.js';
import { GUN_SPOTS, WEAPONS } from '../contenido/armas.js';
import { P, S, T, camYaw, cambia, cars, cops, heat, input, mission, peds } from '../nucleo/estado.js';
import { scene } from '../motor/escena.js';
import { gfx, glow } from '../motor/gfx.js';
import { luzBreve } from '../motor/luces.js';
import { groundH } from '../mundo/world.js';
import { animatePerson } from '../personajes/persona.js';
import { Snd } from '../motor/audio.js';
import { pisoDe } from '../motor/colisiones.js';
import { burst, tracer } from '../motor/efectos.js';
import { throwRider } from '../vehiculos/vehiculos.js';
import { damageCar } from '../vehiculos/danos.js';
import { remata } from '../personajes/cuerpo.js';
import { mismaPlanta } from '../personajes/pisos.js';
import { blastImp, knock, shotImp } from '../personajes/peatones.js';
import { outdoors } from './bucle.js';
import { parapeto, tapaTiro } from '../personajes/cobertura.js';
import { clerks } from './robos.js';
import { lockOn, shell } from './militar.js';
import { muzzle, ponSilenciador, weaponModel } from './armas.js';
import { hiereA, mudoYa, sonidoMudo, trasTiro } from './banco/sigilo_equipo.js';
const alHombro = k => WEAPONS[k] && !['punos', 'pistola', 'granada'].includes(k);
// al cambiar de arma la mano va a la funda y el cambio se hace allí; «ya» lo hace al momento
function holdWeapon(ya) {
  const hand = P.mesh.userData.hand;
  if (P.held === S.weapon && P.heldM === P.mesh && (!P.gun || P.gun.parent === hand)) return;
  if (!ya && P.heldM === P.mesh && !P.car) { if (!(P.saca > 0)) { P.saca = .44; P.sacaL = alHombro(P.held) || alHombro(S.weapon); } if (P.saca > .22) return; }
  if (P.gun && P.gun.parent) P.gun.parent.remove(P.gun);
  P.held = S.weapon; P.heldM = P.mesh; P.gun = weaponModel(S.weapon); if (P.gun && mudoYa()) ponSilenciador(P.gun);
  if (P.gun) { P.gun.scale.setScalar(.72); hand.add(P.gun); }
}
const rockets = [];
function blastFx(x, y, z) { luzBreve(x, z, 26, 3, .7); Snd.boom(); burst(x, y, z, ['#ff5400', '#ffbd00', '#fff', '#444'], gfx.flat ? 16 : 40, 12, .8); }
function boom(x, y, z, R) {
  blastFx(x, y, z); R = R || 7; netSend({ k: 'boom', x, y, z });
  for (const p of outdoors()) if (!p.remote && y < 6 && Math.hypot(p.x - x, p.z - z) < R) knock(p, 250, true, blastImp({ x, z }, p));
  for (const c of cars) if (!c.dead && Math.hypot(c.x - x, c.z - z) < R - 1 && Math.abs(c.y + 1 - y) < 5) damageCar(c, 250, true);
  if (!P.inside && !P.car && Math.hypot(P.x - x, P.y - y, P.z - z) < 5) hurt(40, blastImp({ x, z }, P));
  avisa('suceso', 'explosion', x, z); crime(12);
}
function fireRocket() {
  const t = lockOn(P.x, P.y, P.z, P.a, 70, .2, null), d = t ? dist(t, P) : 60; if (t) P.a = Math.atan2(t.x - P.x, t.z - P.z);
  shell({ x: P.x + Math.sin(P.a) * 1.5, y: P.y + 1.6, z: P.z + Math.cos(P.a) * 1.5, a: P.a, v: 48, vy: t ? ((t.y || 0) + 1 - P.y - 1.6) / d * 48 : 0, life: 2 });
}

/* armas tiradas por la ciudad: reaparecen al minuto */
let guns = [];
function buildGunSpots() {
  guns = GUN_SPOTS.map(([k, x, z]) => {
    const m = new THREE.Group(), w = weaponModel(k); w.rotation.x = -Math.PI / 2; w.scale.setScalar(1.6); m.add(w);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1, .08, 6, 20), glow('#3ee6e0')); ring.rotation.x = Math.PI / 2; ring.position.y = -.9; m.add(ring);
    m.position.set(x, 1.3 + Math.max(0, groundH(x, z)), z); scene.add(m); return { k, x, z, m, wait: 0 };
  });
}
function giveWeapon(k) {
  S.ammo[k] = k === 'bate' ? 1 : (S.ammo[k] || 0) + WEAPONS[k].ammo;
  S.weapon = k;
}
function updateGuns(dt) {
  for (const o of guns) {
    o.wait -= dt; o.m.visible = o.wait <= 0; o.m.rotation.y += dt * 2;
    if (o.m.visible && !P.car && !P.inside && !P.dead && dist(o, P) < 1.8) { giveWeapon(o.k); o.wait = 60; P.recoge = .55; Snd.coin(); toast('Arma: ' + WEAPONS[o.k].name); save(); }
  }
}

const esCoche = o => typeof o.t === 'object';      // la gente fija de una sala usa .t como reloj
function attack() {
  const w = WEAPONS[S.weapon];
  if (P.cool > 0) return;
  if (P.inside && (S.weapon === 'cohete' || S.weapon === 'granada')) { toast('¡Aquí dentro no!'); P.cool = 1; return; }
  P.cool = w.rate; P.aimT = .5;
  const targets = P.inside ? clerks.concat(cops, peds).filter(p => p.room === P.inside && !p.down) : outdoors();
  if (w.melee) {
    P.bate = S.weapon === 'bate'; P.golpeo = P.golpeoT = P.bate ? .5 : .36; P.puño = !P.puño; holdWeapon(true); P.saca = 0;
    const t = targets.find(p => mismaPlanta(p, P) && dist(p, P) < w.range && Math.abs(angDiff(Math.atan2(p.x - P.x, p.z - P.z), P.a)) < 1.3);
    Snd.punch(); if (t) hiereA(t, w.dmg, shotImp(P, t, S.weapon === 'bate' ? 3.4 : 2.2), false, true); if (P.inside && P.inside.ruido) P.inside.ruido(P.x, P.z, 7, 'golpe');
    return;
  }
  if (!S.ammo[S.weapon]) { toast('Sin munición. Ve a la armería'); S.weapon = 'punos'; return; }
  P.tiro = T; S.ammo[S.weapon]--; holdWeapon(true); P.saca = 0; const mudo = mudoYa(); if (mudo) sonidoMudo(); else if (S.weapon !== 'granada') Snd.shot(S.weapon);
  if (S.weapon === 'cohete') {
    if (!(input.x || input.y)) P.a = camYaw;
    fireRocket(); return;
  }
  if (S.weapon === 'granada') {
    if (!(input.x || input.y)) P.a = camYaw; const t = lockOn(P.x, P.y, P.z, P.a, 26, .5, null); if (t) P.a = Math.atan2(t.x - P.x, t.z - P.z);
    P.bate = P.puño = false; P.golpeo = P.golpeoT = .4; shell({ x: P.x + Math.sin(P.a), y: P.y + 1.8, z: P.z + Math.cos(P.a), a: P.a, v: t ? clamp(dist(t, P) * .95, 4, 22) : 15, vy: 6, grav: 17, life: 1.5 }); return;
  }
  // apuntado automático
  let best = null, score = 1e9;
  const zoom = P.zoom, aim = P.car || zoom ? camYaw : input.x || input.y ? P.a : camYaw;
  for (const t of targets.concat(P.inside ? [] : cars.filter(c => !c.dead && c !== P.car))) {
    const d = dist(t, P); if (d > w.range) continue;
    const off = Math.abs(angDiff(Math.atan2(t.x - P.x, t.z - P.z), aim)); if (off > (zoom ? .09 : P.car ? 1.3 : .75)) continue;
    let s = d + off * 18; if (!esCoche(t) && !(t.cop || t.thug)) s += 6; if (esCoche(t)) s += 12;
    if (s < score && !tapaTiro(P, t)) { score = s; best = t; }
  }
  const ojo = P.inside && P.inside.apuntaCamara && P.inside.apuntaCamara(aim, best, w.range); if (ojo) best = null;      // una cámara de vigilancia también es un blanco
  if (best || ojo) P.a = Math.atan2((best || ojo).x - P.x, (best || ojo).z - P.z); else P.a = aim;
  const suelo = pisoDe(P.inside, P.x, P.z);
  const end = ojo ? { x: ojo.x, y: ojo.y, z: ojo.z } : best ? { x: best.x, y: (best.y || 0) + 1.2 + (P.inside ? pisoDe(P.inside, best.x, best.z) : 0), z: best.z } : { x: P.x + Math.sin(P.a) * w.range, y: 1.4 + suelo, z: P.z + Math.cos(P.a) * w.range };
  if (!P.car) { P.mesh.rotation.set(0, P.a, 0, 'YXZ'); animatePerson(P.mesh, T, P.speed, true); remata(P.mesh, 0, P, true); }      // el cañón ya apunta cuando sale el disparo
  const mz = !P.car && !zoom && muzzle(P.gun, P, S.weapon); if (S.weapon === 'escopeta') for (let i = 0; i < 4; i++) tracer(mz || { x: P.x + Math.sin(P.a), y: P.y + 1.4, z: P.z + Math.cos(P.a) }, { x: end.x + rand(-.8, .8), y: end.y + rand(-.4, .4), z: end.z + rand(-.8, .8) });
  else tracer(mz || { x: P.x + Math.sin(P.a), y: P.y + 1.4, z: P.z + Math.cos(P.a) }, end);
  netSend({ k: 'shot', x: P.x, y: P.y + 1.4, z: P.z, X: end.x, Y: end.y, Z: end.z });
  const tras = best && !esCoche(best) && parapeto(best);
  if (tras && Math.random() < .85) { burst(end.x, .9, end.z, ['#ffd27a', '#b8b2a4'], 5, 3, .06); if (tras.t) damageCar(tras, w.dmg * .12, true); }      // agachado tras algo: la bala se la lleva el parapeto
  else if (best) { if (best.remote) netHit(best, w.dmg, shotImp(P, best, 2.8)); else if (best.rider) throwRider(best, shotImp(P, best, 3), true); else if (esCoche(best)) damageCar(best, w.dmg * .45, true); else hiereA(best, w.dmg, shotImp(P, best, S.weapon === 'escopeta' ? 6.5 : 2.8), mudo); }
  if (ojo) P.inside.rompeCamara(ojo.c, mudo); trasTiro(best, mudo);
  if (mission && mission.thugs) cambia.heat(Math.min(heat, 10));
}

export { attack, blastFx, boom, buildGunSpots, giveWeapon, guns, holdWeapon, rockets, updateGuns };
