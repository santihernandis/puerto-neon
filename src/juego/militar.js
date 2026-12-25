/* Aviones, tanque, armas de a bordo, paracaídas, guardias de la base y helicóptero policial */
import { angDiff, clamp, dist, rand } from '../nucleo/utiles.js';
import { escucha, hurt, reune, toast } from '../nucleo/eventos.js';
import { P, S, T, camYaw, cambia, cars, cops, heat, input, peds, wanted } from '../nucleo/estado.js';
import { scene } from '../motor/escena.js';
import { desnivel } from '../motor/relieve.js';
import { Q, gfx, glow, lin, unitBox } from '../motor/gfx.js';
import { groundH } from '../mundo/world.js';
import { makePerson } from '../personajes/persona.js';
import { isAir } from '../vehiculos/modelos.js';
import { WORLD } from '../mundo/madrid.js';
import { GUARDS, inBase } from '../mundo/mapa2.js';
import { Snd } from '../motor/audio.js';
import { inSolid, near } from '../motor/colisiones.js';
import { burst, particle, tracer } from '../motor/efectos.js';
import { removeCar, spawnCar } from '../vehiculos/vehiculos.js';
import { damageCar } from '../vehiculos/danos.js';
import { OUT, placeNPC, shotImp, walkTo } from '../personajes/peatones.js';
import { attack, boom, rockets } from './combate.js';
import { _a } from '../personajes/ragdoll.js';
import { weaponModel } from './armas.js';

/* ---------- armas de a bordo ---------- */
const canFire = c => c && (c.t.gun || (!isAir(c) && c.type !== 'lancha' && S.weapon !== 'punos' && S.weapon !== 'bate' && S.weapon !== 'cohete' && S.weapon !== 'granada'));
function lockOn(x, y, z, a, range, cone, skip) {
  let best = null, sc = 1e9;
  for (const o of cars.concat(cops, peds.filter(p => p.thug), guards.filter(g => g.mesh), reune('remotos'))) {
    if (o === skip || o.dead || o.down) continue; const d = Math.hypot(o.x - x, o.z - z); if (d > range || d < 4) continue;
    const off = Math.abs(angDiff(Math.atan2(o.x - x, o.z - z), a)); if (off > cone) continue; const s = d * .4 + off * 120 - (o.chase || o.cop || o.remote || o.thug ? 40 : 0); if (s < sc) { sc = s; best = o; }
  }
  return best;
}
function vehicleFire(c, dt) {
  P.cool = Math.max(P.cool, 0);
  if (c.t.gun === 'cannon') {
    const u = c.mesh.userData, want = angDiff(camYaw, c.a); u.turret.rotation.y += clamp(angDiff(want, u.turret.rotation.y), -2.4 * dt, 2.4 * dt);
    if (!input.e || P.cool > 0) return; P.cool = 1.5; let a = c.a + u.turret.rotation.y; const t = lockOn(c.x, 2, c.z, a, 90, .22, c); if (t) a = Math.atan2(t.x - c.x, t.z - c.z);
    const d = t ? dist(t, c) : 70, y = 2.2; shell({ x: c.x + Math.sin(a) * 5.5, y, z: c.z + Math.cos(a) * 5.5, a, v: 85, vy: t ? ((t.y || 0) + 1 - y) / d * 85 : -1.5, life: 1.3, own: c, R: 8 });
    Snd.boom(); c.v -= 3 * Math.cos(a - c.a); burst(c.x + Math.sin(a) * 6, y, c.z + Math.cos(a) * 6, ['#ffbd00', '#ddd'], 10, 5, .6);
  } else if (c.t.gun === 'missile') {
    if (!input.e || P.cool > 0) return; P.cool = .65; const t = lockOn(c.x, c.y, c.z, c.a, 240, .45, c), s = c.side = -(c.side || 1), v = c.v + 75;
    shell({ x: c.x + Math.cos(c.a) * 2.5 * s + Math.sin(c.a) * 5, y: c.y + .8, z: c.z - Math.sin(c.a) * 2.5 * s + Math.cos(c.a) * 5, a: c.a, v, vy: c.t.plane ? Math.sin(c.pitch || 0) * v - 4 : -v * .35, life: 3.2, own: c, tgt: t, R: 8 }); Snd.shot(); if (t) toast('Blanco fijado', .7);
  } else if (input.e && canFire(c) && P.cool <= 0) attack();
}
function shell(o) {
  const m = new THREE.Mesh(unitBox, glow(o.grav ? '#3c4a2c' : '#ff5400')); o.grav ? m.scale.setScalar(.22) : m.scale.set(.25, .25, 1.2); m.rotation.y = o.a || 0; scene.add(m);
  rockets.push(Object.assign({ m, vx: Math.sin(o.a) * o.v, vz: Math.cos(o.a) * o.v, vy: 0 }, o));
}
function updateRockets(dt) {
  for (let i = rockets.length - 1; i >= 0; i--) {
    const r = rockets[i]; let hit = false; r.life -= dt;
    if (r.tgt && !r.tgt.dead && !r.tgt.down) { const t = r.tgt, dx = t.x - r.x, dy = (t.y || 0) + 1 - r.y, dz = t.z - r.z, d = Math.hypot(dx, dy, dz) || 1, k = Math.min(1, dt * 4.5), v = Math.hypot(r.vx, r.vy, r.vz); r.vx += (dx / d * v - r.vx) * k; r.vy += (dy / d * v - r.vy) * k; r.vz += (dz / d * v - r.vz) * k; r.m.rotation.y = Math.atan2(r.vx, r.vz); }
    if (r.grav) r.vy -= r.grav * dt;
    for (let s = 0; s < 4 && !hit; s++) {
      const rx = r.x, rz = r.z; r.x += r.vx * dt / 4; r.y += r.vy * dt / 4; r.z += r.vz * dt / 4; if (!r.tgt) r.y += desnivel(rx, rz, r.x, r.z);
      const g = Math.max(0, groundH(r.x, r.z)) + .1;
      if (r.grav) { if (r.y < g) { r.y = g; r.vy = -r.vy * .35; r.vx *= .6; r.vz *= .6; } if (near(r.x, r.z).some(o => r.y < o.h && inSolid(o, r.x, r.z))) { r.vx *= -.4; r.vz *= -.4; r.x += r.vx * dt; r.z += r.vz * dt; } continue; }
      hit = r.y < g || near(r.x, r.z).some(o => r.y < o.h && inSolid(o, r.x, r.z))
        || cars.some(c => !c.dead && c !== r.own && Math.abs(c.y + 1.2 - r.y) < 3 && Math.hypot(c.x - r.x, c.z - r.z) < 2.6)
        || OUT.some(p => !p.down && Math.abs((p.y || 0) + 1 - r.y) < 2.5 && Math.hypot(p.x - r.x, p.z - r.z) < 1.2);
    }
    hit = hit || r.life <= 0; r.m.position.set(r.x, r.y, r.z);
    if (!r.grav) particle(r.x, r.y, r.z, '#ddd', .4, 0, .5, 0, .4);
    if (hit) { scene.remove(r.m); rockets.splice(i, 1); boom(r.x, r.y, r.z, r.R || 7); }
  }
}

/* ---------- paracaídas ---------- */
const chute = new THREE.Group(); {
  const g = new THREE.SphereGeometry(2.6, 14, 6, 0, 6.2832, 0, 1.25); g.scale(1, .7, .8), chute.add(new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: lin('#ff4fa3'), side: THREE.DoubleSide }))); chute.children[0].position.y = 3.2;
  for (const x of [-1, 1]) for (const z of [-1, 1]) { const m = new THREE.Mesh(unitBox, glow('#dddddd')); m.scale.set(.025, 3.5, .025); m.position.set(x * 1.15, 2.6, z * .9); m.rotation.set(z * .5, 0, -x * .6); chute.add(m); } chute.visible = false;
}
function skydive(dt, jump) {      // devuelve true mientras cae desde altura
  if (P.y <= 0) { if (P.chute) { P.chute = false; chute.visible = false; } P.air = P.borde = false; return false; }
  if (!P.air && P.y < 6) return false;
  P.air = true; if (!P.chute && (jump || P.y < 34 && !P.borde)) { P.chute = true; toast('¡Paracaídas abierto!'); }
  P.vy = Math.max(P.chute ? -5.5 : -38, P.vy); if (P.chute && P.vy < -5.5) P.vy = -5.5;
  chute.visible = P.chute; chute.position.set(P.x, P.y + 1.1, P.z); chute.rotation.y = P.a; return true;
}

/* ---------- guardias ---------- */
const guards = GUARDS.map(([x, z]) => ({ x, z, x0: x, z0: z, a: -Math.PI / 2, mesh: null, hp: 110, down: 0, cop: true, soldier: true, speed: 0, phase: x, cool: 1, hold: 0, pull: 0, gone: 0 }));
function dressSoldier(k) { k.mesh = makePerson('#56633f', '#4a5437', '#3c4a2c'); scene.add(k.mesh); const g = weaponModel('fusil'); g.scale.setScalar(.72); k.mesh.userData.hand.add(g); }
let warnT = 0;
function updateBase(dt) {
  const inside = !P.inside && inBase(P.x, P.z) && P.y < 60; warnT -= dt;
  if (inside && !P.dead) { if (heat < 82) { cambia.heat(82); cambia.wanted(Math.max(wanted, 4)); toast('ZONA MILITAR RESTRINGIDA\n¡Los soldados abren fuego!', 3); } cambia.hidden(0); }
  for (const k of guards) {
    if (k.down) { if (T > k.down + 90 && dist({ x: k.x0, z: k.z0 }, P) > 90) { Object.assign(k, { down: 0, hp: 110, x: k.x0, z: k.z0, mesh: null }); } else continue; }
    const fight = cops.includes(k), d = Math.hypot(k.x - P.x, k.z - P.z);
    if (!k.mesh) { if (d < Math.min(150, Q().far) && !P.inside) dressSoldier(k); else continue; }
    if (d > 190 || P.inside) { scene.remove(k.mesh); k.mesh = null; if (fight) cops.splice(cops.indexOf(k), 1); k.x = k.x0; k.z = k.z0; continue; }
    if (fight) continue;
    if (wanted > 2 && d < 85) { cops.push(k); k.room = null; k.car = null; k.enter = 0; continue; }
    if (Math.hypot(k.x - k.x0, k.z - k.z0) > 1) walkTo(k, k.x0, k.z0, 2, dt); else { k.speed = 0; k.a = -Math.PI / 2; }
    k.aim = false; placeNPC(k, dt);
  }
}

/* ---------- helicóptero policial ---------- */
let copter = null; const beamGeo = new THREE.ConeGeometry(5, 1, 14, 1, true); beamGeo.translate(0, -.5, 0);
const spot = new THREE.Mesh(beamGeo, new THREE.MeshBasicMaterial({ color: 0xcfe4ff, transparent: true, opacity: .13, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })); spot.visible = false;
function updateCopter(dt) {
  if (copter && (!cars.includes(copter) || copter.dead)) copter = null;
  if (!copter) { spot.visible = false; if (wanted >= 3 && !P.inside && !P.dead && Math.random() < dt * .12) { const a = rand(0, 6.28); copter = spawnCar('heli', clamp(P.x + Math.sin(a) * 130, WORLD.x0, WORLD.x1), clamp(P.z + Math.cos(a) * 130, WORLD.z0, WORLD.z1), 0, '#1d2b53'); copter.y = 45; copter.driver = 'pilot'; copter.pilot = true; copter.orb = a; copter.cool = 2; } return; }
  const c = copter;
  if (!wanted || c.burn) { if (!c.burn) { c.y += 8 * dt; if (c.y > 110) { removeCar(c); copter = null; } } else c.y = Math.max(0, c.y - 14 * dt); if (c.mesh) c.mesh.userData.rotor.rotation.y += dt * 30; spot.visible = false; return; }
  const W = P.inside ? P.back : P; c.orb += dt * .35; const tx = W.x + Math.sin(c.orb) * 17, tz = W.z + Math.cos(c.orb) * 17, ty = (P.inside ? 0 : P.y) + 30, k = Math.min(1, dt * .9);
  const dx = tx - c.x, dz = tz - c.z, d = Math.hypot(dx, dz), v = Math.min(34, d * 1.2); c.x += dx / (d || 1) * v * dt; c.z += dz / (d || 1) * v * dt; c.y += (Math.max(24, ty) - c.y) * k; c.v = 0; c.a += clamp(angDiff(Math.atan2(W.x - c.x, W.z - c.z), c.a), -2 * dt, 2 * dt); c.mesh.rotation.x = v * .006; c.mesh.userData.rotor.rotation.y += dt * 30;
  const g = dist(c, W); if (g < 70 && !P.inside) cambia.hidden(0);
  spot.visible = gfx.night > .2 && g < 80; if (spot.visible) { spot.position.set(c.x, c.y, c.z); _a.set(c.x - W.x, c.y, c.z - W.z); const L = _a.length(); spot.scale.set(1, L, 1); spot.quaternion.setFromUnitVectors(UP, _a.normalize()); }
  c.cool -= dt; if (c.cool <= 0 && g < 45 && !P.inside && !P.dead) { c.cool = rand(1.2, 2.4); Snd.shot(); tracer({ x: c.x, y: c.y + 1, z: c.z }, { x: P.x + rand(-1.5, 1.5), y: P.y + 1, z: P.z + rand(-1.5, 1.5) }); if (Math.random() < .35) P.car ? damageCar(P.car, 8) : hurt(7, shotImp(c, P, 2.5)); }
}
const UP = new THREE.Vector3(0, 1, 0);

escucha('gatillo', (c, dt) => { if (canFire(c)) vehicleFire(c, dt); });

export { canFire, chute, guards, lockOn, shell, skydive, spot, updateBase, updateCopter, updateRockets };
