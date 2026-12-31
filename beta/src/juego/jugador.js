/* El jugador: ropa, heridas, muerte, subir y bajar de vehículos, andar. */
import { angDiff, clamp, dist, pick, rand } from '../nucleo/utiles.js';
import { avisa, crime, escucha, exitCar, flashRed, hurt, maybeCrime, netDied, primera, save, toast } from '../nucleo/eventos.js';
import { WEAPONS } from '../contenido/armas.js';
import { OUTFITS } from '../contenido/ropa.js';
import { NET, P, S, T, armed, camPitch, camYaw, cambia, cars, input, mission, moon, peds, taxi } from '../nucleo/estado.js';
import { scene } from '../motor/escena.js';
import { desnivel, pendiente } from '../motor/relieve.js';
import { groundH, places } from '../mundo/world.js';
import { animatePerson, makePerson } from '../personajes/persona.js';
import { isAir } from '../vehiculos/modelos.js';
import { WORLD } from '../mundo/madrid.js';
import { enMar } from '../mundo/relieve.js';
import { Radio } from '../motor/radio.js';
import { Snd } from '../motor/audio.js';
import { collide, pisaTejado, pisoDe, soporte } from '../motor/colisiones.js';
import { poseRider } from '../vehiculos/vehiculos.js';
import { driveCar } from '../vehiculos/conduccion.js';
import { agacha, agazapa, hundeC, remata, sacude, tambaleo } from '../personajes/cuerpo.js';
import { PED_COLORS, makeNPC } from '../personajes/peatones.js';
import { intentaTrepar, trepa } from '../personajes/trepar.js';
import { clearWanted, makeCop } from './policia.js';
import { attack, holdWeapon } from './combate.js';
import { cuerpoRendido, rendicion, sueltaDet } from './detencion.js';
import { failMission } from './encargos.js';
import { rumboPalanca } from './camara_sigue.js';
import { dropRag, rags, startRag } from '../personajes/ragdoll.js';
import { frenaSalto, pasoSalto, pideSalto, poseSalto } from '../personajes/salto.js';
import { choqueGente } from '../personajes/equilibrio.js';
import { robbable, startRob } from './robos.js';
import { chute, vuela } from './paracaidas.js';
import { updateHead } from '../personajes/rostro.js';
import { act, dice, genio, huir, updatePlayerPose } from '../personajes/gestos.js';
import { ponChaleco, quitaChaleco } from './banco/sigilo_equipo.js';
const VERA_LOOK = { id: 'vera' };
function heroMesh(h) { const o = OUTFITS[S.outfit]; return h ? makePerson('#3f5a43', '#2b2b33', '#d9c08a', VERA_LOOK) : makePerson(o.shirt, o.pants, '#2b1b12'); }
function dressPlayer() {
  if (P.mesh) scene.remove(P.mesh);
  P.mesh = heroMesh(S.hero); scene.add(P.mesh); if (S.chaleco && S.armor > 0) ponChaleco(P.mesh, 'negro');
}
escucha('herida', function hurt(n, imp) {
  if (P.dead || P.invul > 0) return;
  if (S.armor > 0) { const a = Math.min(S.armor, n * .8); S.armor -= a; n -= a; if (S.armor < 1 && S.chaleco) { S.chaleco = false; quitaChaleco(P.mesh); } }
  S.hp -= n; P.lastHurt = T; flashRed(); if (imp && !P.car && P.mesh) sacude(P.mesh, imp);
  if (S.hp <= 0) die('HAS CAÍDO', 'hospital', Math.min(S.money, 100), imp);
});
function die(title, where, cost, imp) {
  if (P.dead) return;
  const arrest = where === 'poli';
  if (P.car) exitCar(true);
  P.arrest = arrest; P.dead = arrest ? 3 : 2.3; P.stun = 0; S.hp = 0; P.agachado = false; P.agK = 0; agazapa(P.mesh, 0, 0); Snd.fail(); toast(`${title}\n-${cost} €`, 4);
  if (!arrest) { P.mesh.visible = true; P.rag = startRag(P.mesh, imp || { x: rand(-1.5, 1.5), y: .4, z: rand(-1.5, 1.5), kind: 'shot' }, { player: true, room: P.inside, y: P.inside ? 0 : P.suelo || 0, vx: Math.sin(P.a) * P.speed * .7, vz: Math.cos(P.a) * P.speed * .7 }); }
  if (mission) failMission('');
  cambia.taxi(null);
  P.after = { where, cost }; chute.visible = false; P.chute = P.air = false; if (NET.on && !arrest) netDied();
}
function busted() { if (P.dead) return; die('DETENIDO', 'poli', Math.min(S.money, 150)); S.ammo = {}; S.weapon = 'punos'; }
function respawn() {
  const { where, cost } = P.after;
  if (P.car) { P.car.driver = null; P.car = null; }
  if (P.inside) P.inside = null;
  if (P.rag) { dropRag(rags.indexOf(P.rag)); P.rag = null; }
  P.arrest = false; sueltaDet(); P.pose = null; dressPlayer(); Snd.music(false);
  const pl = places.find(p => p.id === where);
  P.x = pl.x + pl.nx * 2; P.z = pl.z + pl.nz * 2; P.y = 0; P.a = Math.atan2(pl.nx, pl.nz); cambia.camYaw(P.a); cambia.camPitch(.4);
  S.money = Math.max(0, S.money - cost); S.hp = 100; P.invul = 3; clearWanted(); save();
}

function nearestCar() {
  let best = null, d = 4.6;
  for (const c of cars) if (!c.dead && !c.burn && Math.abs(c.y - P.y) < 1.6) { const k = dist(c, P); if (k < d) { d = k; best = c; } }
  return best;
}
function enterCar(c) {
  P.ocio = null; if (P.gun) P.gun.visible = true;
  if (c.driver === 'npc' || c.driver === 'cop') {
    const cop = c.driver === 'cop', X = c.x - Math.cos(c.a) * 2.5, Z = c.z + Math.sin(c.a) * 2.5, k = cop ? makeCop(X, Z, null) : makeNPC(X, Z, pick(PED_COLORS), '#333');
    if (c.rider) { scene.remove(k.mesh); k.mesh = c.rider; c.rider = null; }
    if (cop) crime(30); else { peds.push(k); genio(k); if (!armed() && /chulo|valiente/.test(k.gen)) act(k, 'encara', 5, { luego: () => dice(k, 'paz') }); else huir(k, true); avisa('suceso', 'roboCoche', c.x, c.z, { victima: k }); maybeCrime(14, .22); }
    Snd.punch();
  } else if (c.type === 'poli' && !c.used) maybeCrime(16, .5);
  c.used = true; c.driver = 'player'; c.ai = null; c.chase = null; P.car = c; Snd.music(true); if (c.t.big) Radio.event('tanque');
  cambia.camIdle(9);
  toast(c.t.name);
}
escucha('bajar', function exitCar(force) {
  const c = P.car; if (!c) return;
  const alt = c.y, base = soporte(c.x, c.z, c.y, 1), high = isAir(c) && c.y - base > 6; if (!force && isAir(c) && c.y - base > 1 && !high) { toast('Baja al suelo o sube más para saltar'); return; }
  const salta = !force && !high && !isAir(c) && !c.t.big && c.type !== 'lancha' && Math.abs(c.v) > 5 ? c.v : 0;      // en marcha: se tira
  if (!force && !high && !salta && Math.abs(c.v) > 16) { toast('Frena antes de salir'); return; }
  if (salta) c.suelto = 1;
  c.driver = null; if (c.type === 'moto') c.mesh.rotation.z = c.ml = 0; P.car = null; Snd.music(false); Snd.engine(-1);
  let ok = 0;
  for (const off of [2.4, -2.4, 3.6, -3.6]) {
    const p = { x: c.x + Math.cos(c.a) * off, z: c.z - Math.sin(c.a) * off };
    const q = { x: p.x, z: p.z };
    if (!collide(q, .5, base) && (!base || soporte(p.x, p.z, base + .5) > base - 1.5)) { P.x = p.x; P.z = p.z; ok = off; break; }
  }
  if (!ok) { P.x = c.x; P.z = c.z; }
  if (c.type === 'lancha' && Math.abs(c.x + 82) < 16 && c.z < 452) { P.x = -82; P.z = clamp(c.z, 406, 436); }
  P.y = high ? alt : base && soporte(P.x, P.z, base + .5); P.suelo = high ? 0 : P.y; P.vy = 0; P.air = high; P.a = c.a; if (high) { avisa('ha saltado del aire', Math.sin(c.a) * c.v * .7, Math.cos(c.a) * c.v * .7); if (!force) toast('¡Fuera! Abre el paracaídas'); }
  if (taxi) { cambia.taxi(null); toast('Turno de taxi terminado'); }
  if (salta) avisa('ha saltado', c, ok || 2.4, salta); else if (ok && !force && !high) avisa('ha bajado', c, ok);
});

// cuestas y cortados: lo muy empinado no se sube andando, y al pasarse del borde se cae
function pisaTerreno(o, x0, z0, dt) {
  const d = desnivel(x0, z0, o.x, o.z), m = Math.hypot(o.x - x0, o.z - z0); if (m > 8) return;
  if (o.y > 0) { const y = o.y; o.y += d; if (d > 1) o.borde = true; if (o.y < 0) { if (-o.y > m * 1.1 + .3) { o.x = x0; o.z = z0; o.y = y; o.vx = o.vz = 0; } else o.y = 0; } }
  else if (d > m * 1.1 + .02) { o.y = d; o.borde = true; o.vy = Math.min(0, o.vy || 0); } else if (-d > m * 1.1 + .02) { o.x = x0; o.z = z0; o.vx = o.vz = 0; }
  if (o.y > 0) return; const gx = pendiente(o.x, o.z, 1, 0, .4), gz = pendiente(o.x, o.z, 0, 1, .4), g = Math.hypot(gx, gz); if (g > 1.1) { const X = o.x, Z = o.z; o.x -= gx / g * 7 * dt; o.z -= gz / g * 7 * dt; collide(o, .55, o.y); if (desnivel(X, Z, o.x, o.z) < 0) { o.x = X; o.z = Z; } }
}
let pressed = { c: false, d: false, a: false };
/* agachado: se alterna; corriendo, saltando o subiendo a un coche se levanta, y donde no cabe de pie no se puede */
const techoBajo = () => !!(P.inside && P.inside.techoBajo && P.inside.techoBajo(P.x, P.z)), nadando = () => !P.inside && P.y < 1 && enMar(P.x, P.z);
function alternaAgachado() {
  if (P.agachado) { if (techoBajo()) toast('Aquí no cabes de pie'); else P.agachado = false; return; }
  if (P.car || P.dead || P.air || P.trepa || P.ocio || P.stun > 0 || P.y > (P.suelo || 0) + .3 || nadando()) return; P.agachado = true; P.run = false;
}
function pasoAgachado(dt) {
  const bajo = techoBajo(); if (bajo && !P.dead) P.agachado = true; else if (P.car || P.dead || P.air || P.trepa || P.stun > 0 || P.agachado && nadando()) P.agachado = false; if (P.arrastra && !P.dead) P.agachado = true; if (P.agachado) P.run = false;
  const va = (a, b, v) => a + clamp(b - a, -dt * v, dt * v); P.agK = va(P.agK || 0, P.agachado && !P.ocio ? 1 : 0, 4.6); P.hondo = va(P.hondo || 0, bajo ? 1 : 0, 3.4); return bajo;
}
function updatePlayer(dt) {
  P.cool -= dt; P.invul -= dt; P.aimT = (P.aimT || 0) - dt; const bajo_ = pasoAgachado(dt);
  const cEdge = input.c && !pressed.c && !(bajo_ || P.arrastra), dEdge = input.d && !pressed.d, aEdge = input.a && !pressed.a;
  pressed = { c: input.c, d: input.d, a: input.a };
  if (P.dead) { P.dead -= dt; P.speed = 0;
    if (P.rag) { P.x = (P.rag.p.hL.x + P.rag.p.sR.x) / 2; P.z = (P.rag.p.hL.z + P.rag.p.sR.z) / 2; P.y = Math.max(-.6, P.rag.p.hL.y - .5); cambia.camYaw(camYaw + (dt * .35)); cambia.camPitch(camPitch + ((.62 - camPitch) * dt * 1.5)); }
    else if (P.arrest) cuerpoRendido(dt, 12);      // de rodillas y esposado
    if (P.dead <= 0) { P.dead = 0; respawn(); } return; }
  if (P.car) {
    const c = P.car; P.run = false; P.bWas = input.b; P.vx = P.vz = 0;
    driveCar(c, dt);
    if (cEdge && (c.type === 'lancha' || isAir(c) || c.t.big)) toast('📻 ' + Snd.nextStation());
    if (dEdge && !isAir(c)) Snd.horn(), avisa('suceso', 'claxon', c.x, c.z);
    P.x = c.x; P.z = c.z; P.y = c.y; P.a = c.a; P.speed = Math.abs(c.v);
    P.mesh.visible = c.type === 'moto';
    if (c.type === 'moto') poseRider(P.mesh, c);
    Snd.engine(Math.abs(c.v), c.type, c.marcha && c.rpm);
    return;
  }
  if (cEdge && P.inside && P.inside.saltaBorde && P.inside.saltaBorde()) return;      // junto a la barandilla, saltar es trepar y tirarse
  if (P.ocio) { const o = P.ocio; agazapa(P.mesh, 0, 0); if (o(dt)) { if (P.agK > .01 && P.ocio) hundeC(P.mesh, .3 * P.agK); return; } if (P.ocio !== o && P.ocio) return; P.ocio = null; }   // sentado en un banco o remando (ocio.js); al acabar una postura puede empezar otra
  if (P.stun > 0) {   // en el suelo; se levanta al final
    P.stun -= dt; P.speed = 0; P.vx = P.vz = 0; const k = clamp(P.stun / .5, 0, 1);
    P.mesh.visible = true; P.mesh.position.set(P.x, (P.inside ? pisoDe(P.inside, P.x, P.z) : groundH(P.x, P.z) + (P.y > 2 ? P.y : 0)) + .16 * k, P.z); P.mesh.rotation.set(-Math.PI / 2 * k, P.a, 0, 'YXZ'); animatePerson(P.mesh, 0, 0, false);
    const u = P.mesh.userData; u.legL.rotation.x = -.7 * k; u.kneeL.rotation.x = 1.1 * k; u.armR.rotation.x = -.9 * k; u.elbL.rotation.x = -1.2 * k; return;
  }
  if (rendicion(dt)) return;
  if (!P.inside && vuela(dt, cEdge)) { updateHead(P.mesh, 2, 'miedo', null, dt); holdWeapon(true); if (P.gun) P.gun.visible = false; return; }
  if (P.gun) P.gun.visible = true;
  if (trepa(dt, cEdge)) return; const swim = !P.inside && P.y < 1 && enMar(P.x, P.z), x0 = P.x, z0 = P.z;
  let firme = P.inside ? P.y === 0 : P.y <= (P.suelo || 0) + .02; let jx = input.x, jy = input.y, m = Math.min(1, Math.hypot(jx, jy));
  // CORRER: mantener pulsado, o un toque para dejarlo puesto hasta que te pares
  if (input.b && !P.bWas && !bajo_ && !P.arrastra) { P.agachado = false; P.bT = T; P.bOn = P.run; P.run = true; } else if (!input.b && P.bWas && (T - P.bT > .3 || P.bOn)) P.run = false; P.bWas = input.b;
  P.still = m < .12 ? (P.still || 0) + dt : 0; if (P.still > .6 && !input.b) P.run = false; const sprint = P.run && !(P.inside && P.inside.casa);      // en casa no se corre y el paso es más corto
  const paso_ = P.inside ? P.inside.ritmo : primera('ritmo de zona');
  const cuesta = !P.inside && !swim && P.y === 0 && P.speed > .5 ? clamp(1 - pendiente(P.x, P.z, Math.sin(P.a), Math.cos(P.a)) * .9, .7, 1.12) : 1, sp = cuesta * (m < .12 ? 0 : swim ? (sprint ? 5 : 3.5) : P.arrastra ? 1.5 * m : P.agachado ? (bajo_ ? 1.6 : 2.7) * Math.max(.45, m) : sprint ? (paso_ ? paso_[1] : 10.5) : (paso_ ? paso_[0] : P.inside && P.inside.casa ? 3.2 : 5.6) * Math.max(.45, m));
  // el cuerpo pesa: cuanto más rápido va, más le cuesta girar, y avanza hacia donde mira. Para darse la vuelta corriendo hay que frenar antes
  {
    let tx = 0, tz = 0, w = 0; const v0 = Math.hypot(P.vx || 0, P.vz || 0), aire = !firme, apunta = P.aimT > 0;
    if (sp) {
      const ry = rumboPalanca(), vx = Math.sin(ry) * -jy - Math.cos(ry) * jx, vz = Math.cos(ry) * -jy + Math.sin(ry) * jx, want = Math.atan2(vx, vz), g = angDiff(want, P.a), tope = aire ? 1.2 : v0 < 5.6 ? 10 - v0 * .62 : Math.max(2.7, 6.5 - (v0 - 5.6) * .78);
      w = clamp(g * 9, -tope, tope); const hacia = apunta ? want : P.a + g * clamp(1 - (v0 - 3.5) / 4.5, 0, 1), falta = Math.abs(g), v = sp * frenaSalto() * (apunta ? 1 : falta < .5 ? 1 : clamp(1 - (falta - .5) * .62, .12, 1)); tx = Math.sin(hacia) * v; tz = Math.cos(hacia) * v;
    }
    P.wg = (P.wg || 0) + clamp(w - (P.wg || 0), -(v0 > 6 ? 34 : 75) * dt, (v0 > 6 ? 34 : 75) * dt); if (!apunta || sp) P.a += P.wg * dt;
    P.vx = P.vx || 0; P.vz = P.vz || 0; const ex = tx - P.vx, ez = tz - P.vz, e = Math.hypot(ex, ez), q = Math.min(1, (aire ? 10 : swim ? 14 : sp ? v0 > 5 ? 24 : 32 : 27) * dt / (e || 1)); P.vx += ex * q; P.vz += ez * q; P.x += P.vx * dt; P.z += P.vz * dt;
  }
  const va = Math.hypot(P.vx, P.vz), tras = tambaleo(P, dt); P.speed = va < .05 ? 0 : va;
  if (cEdge && firme && !swim && (!P.salto || P.salto.fase === 'suelo')) { P.agachado = false; if (intentaTrepar()) return; pideSalto(P.speed, moon); }
  if (swim) P.salto = null; else if (pasoSalto(dt, firme, P.golpeS)) P.vy = P.salto.v0;
  if (!P.inside && P.y > 1.5) pisaTejado(P, x0, z0); const bajo = P.inside || swim ? 0 : soporte(P.x, P.z, P.y); if (firme && bajo > 0 && P.vy <= 0 && P.y - bajo < .5) P.y = bajo;
  P.vy -= (moon ? 7 : 20.5) * dt;
  if (P.y > bajo && P.y + P.vy * dt <= bajo && P.vy < -19 && !swim) hurt((-P.vy - 17) * 6); if (P.dead) return;
  P.y = Math.max(bajo, P.y + P.vy * dt); P.suelo = bajo; if (firme = P.y === bajo) { if (P.vy < -2) P.golpeS = -P.vy; P.vy = 0; } else if (P.vy < -9 && P.y - bajo > 14 && !P.borde && !P.inside && !swim) { P.air = true; avisa('ha saltado del aire', P.vx, P.vz); }
  if (P.inside && P.inside.paso) { collide(P, P.agachado ? .3 : .4, P.y, P.inside.boxes); P.inside.paso(P); }
  else if (P.inside) {
    const r = P.inside;
    P.x = clamp(P.x, r.ox - r.W / 2 + .5, r.ox + r.W / 2 - .5); P.z = clamp(P.z, r.oz - r.D / 2 + .5, r.oz + r.D / 2 - .5);
    collide(P, P.agachado ? .36 : .5, 0, r.boxes);
  } else {
    choqueGente(); collide(P, paso_ && paso_[2] || (P.agachado ? .4 : .55), P.y);      // en un local estrecho se ocupa menos
    for (const c of cars) if (Math.abs(c.y - P.y) < 1.6 && apartaDe(c)) { if (Math.abs(c.v) > 6 && c.driver) hurt(Math.abs(c.v) * .8, { x: Math.sin(c.a) * c.v * .75, y: 2.5, z: Math.cos(c.a) * c.v * .75, kind: 'car' }), c.v *= .3; if (P.dead) return; }
    P.x = clamp(P.x, WORLD.x0, WORLD.x1); P.z = clamp(P.z, WORLD.z0, WORLD.z1); if (!(firme && bajo > 0) && !(paso_ && paso_[2])) pisaTerreno(P, x0, z0, dt);      // las escaleras de un local no son un barranco
  }
  if (!input.a) P.noFire = false;
  const shop = aEdge && robbable();
  if (shop) startRob(shop);
  else if (input.a && !P.noFire && !P.arrastra && (S.weapon === 'metra' || S.weapon === 'fusil' || aEdge)) attack();
  if (dEdge && !P.arrastra) {
    const owned = Object.keys(WEAPONS).filter(k => k === 'punos' || S.ammo[k] > 0);
    P.aimT = 0;
    S.weapon = owned[(owned.indexOf(S.weapon) + 1) % owned.length];
    toast(WEAPONS[S.weapon].name);
  }
  P.mesh.visible = true;
  P.mesh.position.set(P.x, P.y + (swim ? -1.75 : P.inside ? pisoDe(P.inside, P.x, P.z) : groundH(P.x, P.z)), P.z);
  P.mesh.rotation.set(0, P.a + (P.arrastra ? Math.PI : 0), 0, 'YXZ');      // tirando de alguien se va de espaldas
  P.kick = Math.max(0, (P.kick || 0) - dt * 2.6); P.mesh.kick = P.kick; animatePerson(P.mesh, T, !firme ? 0 : Math.max(P.speed, tras * 1.3), P.aimT > 0 && !WEAPONS[S.weapon].melee); updatePlayerPose(dt); const ws = poseSalto(P.mesh); agazapa(P.mesh, dt, P.agK, P.hondo, firme ? P.speed * (P.arrastra ? -1 : 1) : 0, P.aimT > 0 && !WEAPONS[S.weapon].melee);
  updateHead(P.mesh, 1, P.aimT > 0 ? 'enfado' : S.hp < 30 ? 'cansado' : 'neutro', null, dt);
  for (const k of ['golpeo', 'saca', 'recoge']) P[k] = Math.max(0, (P[k] || 0) - dt); holdWeapon(); if (P.recoge && !swim) agacha(P.mesh, Math.sin(P.recoge / .55 * Math.PI) * (1 - .8 * P.agK)); P.quieto = !firme || swim || ws > .5;
  remata(P.mesh, dt, P, P.aimT > 0 && !WEAPONS[S.weapon].melee);
  P.zoom = input.e && S.weapon === 'franco' && !P.inside; if (P.zoom) { P.a = camYaw; P.aimT = .1; }
  if (S.hp < 50 && T - (P.lastHurt || 0) > 8) S.hp = Math.min(50, S.hp + dt * 3);
  if (P.inside && P.inside.id === 'disco' && !sp) { const u = P.mesh.userData; u.armL.rotation.x = -2.5 + Math.sin(T * 8); u.armR.rotation.x = -2.5 - Math.sin(T * 8); P.mesh.rotation.y = P.a + Math.sin(T * 4); }
}

// el jugador a pie no atraviesa un coche: sale por el lado más cercano de su rectángulo (con lo que abulta el cuerpo)
function apartaDe(c) {
  const m = c.t.m; if (!m) { const d = dist(c, P) || 1; if (d >= 2) return false; P.x += (P.x - c.x) / d * (2 - d); P.z += (P.z - c.z) / d * (2 - d); return true; }
  const s = Math.sin(c.a), k = Math.cos(c.a), x = P.x - c.x, z = P.z - c.z, W = (m.W || 1.75) / 2 + .32, L = (m.L || 2.2) + .32; let u = x * k - z * s, v = x * s + z * k; if (Math.abs(u) >= W || Math.abs(v) >= L) return false;
  if (W - Math.abs(u) < L - Math.abs(v)) u = W * (Math.sign(u) || 1); else v = L * (Math.sign(v) || 1); P.x = c.x + u * k + v * s; P.z = c.z - u * s + v * k; return true;
}

export { alternaAgachado, busted, dressPlayer, enterCar, heroMesh, nearestCar, updatePlayer };
