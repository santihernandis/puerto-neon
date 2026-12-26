/* Delitos, estrellas, denuncias, agentes y patrullas. */
import { angDiff, clamp, dist, pick, rand } from '../nucleo/utiles.js';
import { crime, escucha, exitCar, getOut, hurt, toast } from '../nucleo/eventos.js';
import { DICHOS } from '../contenido/habitantes.js';
import { P, S, T, cambia, cars, cops, heat, hidden, mission, peds, wanted } from '../nucleo/estado.js';
import { scene } from '../motor/escena.js';
import { EDGES, WORLD, findRoute, inCity, isWater } from '../mundo/madrid.js';
import { inBase } from '../mundo/mapa2.js';
import { Radio } from '../motor/radio.js';
import { Snd } from '../motor/audio.js';
import { abre, cierra } from '../vehiculos/puertas.js';
import { vira } from '../vehiculos/dinamica.js';
import { blockedLine, collide } from '../motor/colisiones.js';
import { removeCar, spawnCar } from '../vehiculos/vehiculos.js';
import { laneAt } from '../vehiculos/trafico.js';
import { altoPiso, mismaPlanta, pisaPlanta, rutaPiso } from '../personajes/pisos.js';
import { makeNPC, placeNPC, walkTo } from '../personajes/peatones.js';
import { busted } from './jugador.js';
import { DET, alto, daElAlto } from './detencion.js';
import { caida } from '../personajes/caida.js';
import { bala, tirotea } from '../personajes/cobertura.js';
import { sinEquilibrio } from '../personajes/equilibrio.js';
import { rob } from './robos.js';
import { muzzle, weaponModel } from './armas.js';
import { bubble } from '../personajes/gestos.js';
/* ---------- policía ---------- */
const STARS = [12, 30, 52, 74, 94];      // delitos acumulados que hacen falta para cada estrella
let report = null;
escucha('delito', function crime(n) {
  cambia.heat(Math.min(100, heat + n)); cambia.hidden(0);
  let w = 0; while (w < 5 && heat >= STARS[w]) w++;
  if (w > wanted) { cambia.wanted(w); toast('★ Te busca la policía'); Radio.event(w > 2 ? 'muchas' : 'estrellas'); }
});
// delitos menores: solo cuentan si alguien los ve y se decide a llamar
escucha('sospecha', function maybeCrime(n, base) {
  const law = cops.some(k => dist(k, P) < 45) || peds.some(p => p.agente && dist(p, P) < 35 && !blockedLine(p, P)) || cars.some(c => c.type === 'poli' && c.driver && c !== P.car && dist(c, P) < 45 && !blockedLine(c, P)), eyes = peds.filter(p => !p.thug && dist(p, P) < 22).length;
  const chance = law ? .85 : clamp(base + eyes * .05 - (S.time > 22 || S.time < 6 ? .1 : 0), .08, .55);
  if (Math.random() < chance && !report) report = { n, t: law ? .3 : rand(2.5, 6), law };
});
function clearWanted() {
  cambia.wanted(0); cambia.heat(0); cambia.hidden(0); report = null;
  for (const c of cops) if (!c.soldier) scene.remove(c.mesh); cambia.cops([]);
  for (const c of [...cars]) if (c.chase && c !== P.car) removeCar(c);
  Snd.siren(0);
}
function makeCop(x, z, car) {
  const k = makeNPC(x, z, '#1c2f66', '#111'); k.cop = true; k.hp = 80; k.car = car; k.pull = 0;
  const g = weaponModel('pistola'); g.scale.setScalar(.72); k.mesh.userData.hand.add(g); cops.push(k); return k;
}
// los agentes bajan por los lados del coche patrulla
escucha('agente', function getOut(c) {
  c.chase.out = true; c.driver = null; c.v = 0;
  for (const s of wanted > 1 ? [1, -1] : [1]) {
    abre(c, s);
    const k = makeCop(c.x + Math.cos(c.a) * 2 * s, c.z - Math.sin(c.a) * 2 * s, c); collide(k, .5, 0); k.cool = rand(.8, 1.6);
  }
});
// un agente abre la puerta y saca al jugador del vehículo
function dragOut(k) {
  const c = P.car; c.v = 0; abre(c, (k.x - c.x) * Math.cos(c.a) - (k.z - c.z) * Math.sin(c.a) > 0 ? 1 : -1); exitCar(true);
  const d = dist(k, c) || 1; P.x = c.x + (k.x - c.x) / d * 2.5; P.z = c.z + (k.z - c.z) / d * 2.5; collide(P, .55, 0);
  P.a = Math.atan2(c.x - P.x, c.z - P.z); P.stun = 1.1; Snd.punch(); hurt(4);
  k.x += (k.x - c.x) / d * 1.1; k.z += (k.z - c.z) / d * 1.1;
  for (const o of cops) { o.pull = 0; o.cool = Math.max(o.cool, 1.4); }
  if (!P.dead) toast('¡Te han sacado del vehículo!\n¡Corre!');
}
function updatePolice(dt) {
  if (report && (report.t -= dt) <= 0) { const r = report; report = null; toast(r.law ? 'Una patrulla lo ha visto todo' : 'Un testigo ha llamado a la policía'); crime(r.n); }
  if (!wanted) { cambia.heat(Math.max(0, heat - dt)); Snd.siren(0); return; }
  // el agente que hacía la ronda deja de pasear y se une
  for (const p of [...peds]) if (p.agente && !p.down && dist(p, P) < 40 && !P.inside && mismaPlanta(p, P)) { peds.splice(peds.indexOf(p), 1); scene.remove(p.mesh); const k = makeCop(p.x, p.z, null); k.y = p.y; k.a = p.a; k.hp = Math.max(20, p.hp + 20); k.cool = 1.4; bubble(k, pick(DICHOS.agente), 'ira'); }
  // si estás en un local, la policía acude a la puerta
  const W = P.inside ? P.back : P, pc = P.car, home = P.inside && P.inside.id === 'casa';
  const stopped = pc && pc.y < 1 && pc.type !== 'lancha' && !pc.t.big && !pc.t.air && Math.abs(pc.v) < 5, reach = !pc || stopped;
  const active = cars.filter(c => c.chase && !c.dead && !c.ko && (c.driver === 'cop' || cops.some(k => k.car === c)));
  if (!inCity(W.x, W.z)) {      // fuera de la ciudad llegan campo a través
    if (active.length < Math.min(wanted, 3) && !home && !inBase(W.x, W.z) && Math.random() < dt * .4) {
      const a = rand(0, 6.28), p = { x: W.x + Math.sin(a) * 85, z: W.z + Math.cos(a) * 85 };
      if (p.x > WORLD.x0 && p.x < WORLD.x1 && p.z > WORLD.z0 && !isWater(p.x, p.z) && !collide(Object.assign({}, p), 3, 0)) { const c = spawnCar('poli', p.x, p.z, Math.atan2(W.x - p.x, W.z - p.z)); c.driver = 'cop'; c.chase = { back: 0 }; }
    }
  } else if (active.length < Math.min(wanted, 4) && !home && Math.random() < dt * .7) {
    // salen de cualquier calle con tráfico que quede a un par de manzanas
    let p = null; for (let k = 0; k < 12 && !p; k++) { const e = pick(EDGES), o = Math.random(); if (e.ped || e.len < 40) continue; const q = laneAt(e, 1, e.a.cl + 2 + o * (e.len - e.a.cl - e.b.cl - 4)), d = dist(q, W); if (d > 55 && d < 170) p = q; }
    if (p && !cars.some(c => dist(c, p) < 6)) { const c = spawnCar(wanted > 4 && Math.random() < .5 ? 'jeep' : 'poli', p.x, p.z, Math.atan2(W.x - p.x, W.z - p.z), wanted > 4 ? '#5f6b45' : undefined); c.driver = 'cop'; c.chase = { back: 0 }; }
  }
  let nearest = 999, seen = !!rob;
  for (const c of [...cars]) {
    if (!c.chase || c.dead || c === pc) continue;
    const d = dist(c, W); nearest = Math.min(nearest, d);
    if (d > 240) { removeCar(c); continue; }
    const blind = blockedLine(c, W);
    if (d < 55 && !home && !blind) seen = true;
    if (c.driver !== 'cop' || c.ko) { if (c.ko) c.v -= c.v * 2 * dt; continue; }
    // apunta al jugador, o al cruce más cercano si hay edificios en medio
    let t = W;
    if (blind && inCity(c.x, c.z)) {
      const g = c.chase; if (!g.path || T > g.pathT) { g.path = findRoute(c, W).slice(1); g.pathT = T + 2.5; }
      while (g.path.length > 1 && Math.hypot(g.path[0][0] - c.x, g.path[0][1] - c.z) < 7) g.path.shift();
      t = { x: g.path[0][0], z: g.path[0][1] };
    }
    // con vista directa no apuntan a tu coche: se reparten a los lados, uno te adelanta y frena para cerrarte el paso
    const g = c.chase, tank = pc && pc.t.big, mates = active.filter(o => o !== c); if (g.rol === undefined) g.rol = (updatePolice.n = (updatePolice.n || 0) + 1) % 3;
    if (!blind && pc && !tank && d < 45) { const s = [1, -1, 0][g.rol], lead = g.rol === 2 ? 13 : clamp(d * .35, 2, 7), fx = Math.sin(pc.a), fz = Math.cos(pc.a), sd = s * 4.2; t = { x: pc.x + fx * lead - fz * sd, z: pc.z + fz * lead + fx * sd }; if (g.rol === 2) { t.x -= fz * 2.5; t.z += fx * 2.5; } }
    const diff = angDiff(Math.atan2(t.x - c.x, t.z - c.z), c.a), halt = tank ? !home && !blind && d > 17 && d < 34 : reach && !home && d < (pc ? 13 : 15) && !blind;
    if (c.caja) continue;      // volcado: ya no persigue
    if (halt) { c.v += clamp(-c.v, -34 * dt, 34 * dt); if (Math.abs(c.v) < 3 && cops.length < wanted + 3) getOut(c); }
    else if (tank && d <= 17 && !home) { c.v += clamp((Math.cos(angDiff(Math.atan2(W.x - c.x, W.z - c.z), c.a)) > 0 ? -12 : 14) - c.v, -30 * dt, 30 * dt); }      // ante un tanque, se retiran
    else if (c.chase.back > 0) { c.chase.back -= dt; c.v = -7; c.a -= Math.sign(diff) * 1.4 * dt; }
    else {
      vira(c, diff, 2.4, dt);
      let goal = Math.abs(diff) > .8 ? 9 : 15 + wanted * 3; const pv = pc ? Math.abs(pc.v) : 0;
      if (!blind && d < 26) goal = Math.min(goal, pv + (g.rol === 2 ? 5 : 2) + Math.max(0, d - 8) * .7);
      const to = Math.atan2(W.x - c.x, W.z - c.z), enMorro = Math.abs(angDiff(to, c.a)) < .5; if (pc && enMorro && d < 7.5) goal = Math.min(goal, Math.max(0, pv - 5));      // frenan antes de embestir
      for (const o of mates) if (dist(o, c) < 8 && Math.abs(angDiff(Math.atan2(o.x - c.x, o.z - c.z), c.a)) < .7) goal = Math.min(goal, Math.max(4, Math.abs(o.v) - 2));
      c.v += clamp(goal - c.v, -38 * dt, 14 * dt);
      c.chase.stuck = Math.abs(c.v) < 3 ? (c.chase.stuck || 0) + dt : 0;
      if (c.chase.stuck > 1) { c.chase.back = 1; c.chase.stuck = 0; if (reach && d < 24 && cops.length < wanted + 3) getOut(c); }
    }
  }
  for (const k of [...cops]) {
    if (!cops.includes(k) || caida(k, dt) || sinEquilibrio(k, dt)) continue;
    if (k.wait > 0) { k.wait -= dt; k.mesh.visible = k.wait <= 0; continue; }
    const via = !P.dead && !pc && rutaPiso(k, P); if (via) { k.aim = false; k.pose = k.cob = null; k.pull = 0; if (dist(k, P) < 40) { nearest = Math.min(nearest, dist(k, P)); seen = true; } walkTo(k, via.x, via.z, 5.2, dt); collide(k, .4, altoPiso(k)); pisaPlanta(k); placeNPC(k, dt); continue; }
    const same = (k.room || null) === (P.inside || null), aimAt = same ? P : W, d = dist(k, aimAt); nearest = Math.min(nearest, k.room ? 3 : d);
    if (d > (k.soldier ? 130 : 90)) { if (k.soldier) { cops.splice(cops.indexOf(k), 1); continue; } scene.remove(k.mesh); cops.splice(cops.indexOf(k), 1); continue; }
    if (P.dead) { k.speed = 0; k.aim = P.arrest && k !== DET.agente; k.pose = P.arrest ? k === DET.agente ? 'esposa' : 'apunta' : 'alerta'; placeNPC(k, dt); continue; }
    const see = same && d < 45 && !blockedLine(k, P); if (see || (P.inside && !home && d < 30)) seen = true;
    if (pc && pc.t.big && same && d < 14) { walkTo(k, k.x * 2 - P.x, k.z * 2 - P.z, 6, dt); collide(k, .5, 0); k.aim = false; k.pose = k.cob = null; placeNPC(k, dt); continue; }      // nadie se pone delante de un tanque
    const grab = same && pc && stopped && d < 30, back = pc && !stopped && d > 18;
    const da = same && see && d < 30 && alto(k), tira = same && !grab && !back && !da && !home && !(k.room && mission && mission.d.bank && d > 20) && (wanted > 1 || T - (P.tiro || -99) < 12); k.speed = 0; k.pose = null;
    k.aim = see && wanted > 1 && d < 25 && !(grab && d < 5) && P.y < 40; if (!da && !tira) k.cob = null;
    const face = o => { k.a = Math.atan2(o.x - k.x, o.z - k.z); };
    if (back && k.car && cars.includes(k.car) && !k.car.dead && k.car !== pc && k.car.chase && dist(k, k.car) < 45) {   // huyes: vuelven a su coche
      k.aim = false; walkTo(k, k.car.x, k.car.z, 7, dt);
      if (dist(k, k.car) < 2.7) { k.car.driver = 'cop'; cierra(k.car, 1); cierra(k.car, -1); k.car.chase.out = false; k.car.chase.stuck = 0; scene.remove(k.mesh); cops.splice(cops.indexOf(k), 1); continue; }
    } else if (grab) {
      if (d > 2.7) { walkTo(k, P.x, P.z, 6.2, dt); k.pull = Math.max(0, k.pull - dt); }
      else {
        face(P); if (!k.pull) toast('¡Un policía intenta sacarte!\n¡Acelera!'); k.pull += dt;
        if (k.pull > 1.5) { placeNPC(k, dt); dragOut(k); if (P.dead) return; }
      }
    } else if (!same) {   // rodean la puerta y, al rato, entran dos
      k.pull = 0;
      if (home) face(W); else if (d > 2) walkTo(k, W.x, W.z, 5.6, dt);
      else { face(W); k.enter = (k.enter || 0) + dt; if (k.enter > 2.5 && cops.filter(o => o.room).length < 2) { k.enter = 0; k.room = P.inside; k.x = P.inside.ox + rand(-1, 1); k.z = P.inside.oz + P.inside.D / 2 - 1; k.cool = 1.2; } }
    } else if (da) { k.pull = 0; if (daElAlto(k, dt)) { busted(); return; } }
    else if (tira) { k.pull = 0; tirotea(k, dt, k.soldier ? { arma: 'fusil', dano: 3 + wanted, acierto: .45, rafaga: 3, cada: .35, boca: muzzle } : { arma: 'pistola', dano: 5 + wanted, acierto: .5, rafaga: 2, cada: .6 - wanted * .04, boca: muzzle }); if (P.dead) return; }
    else { k.pull = 0; k.aim = false; if (d > 5) walkTo(k, P.x, P.z, 5.6, dt); else face(P); }
    if (k.room && k.room.paso) { collide(k, .4, 0, k.room.fijas); k.room.paso(k); }
    else if (k.room) { const r = k.room; k.x = clamp(k.x, r.ox - r.W / 2 + .5, r.ox + r.W / 2 - .5); k.z = clamp(k.z, r.oz - r.D / 2 + .5, r.oz + r.D / 2 - .5); collide(k, .5, 0, r.boxes); }
    else { collide(k, .5, altoPiso(k)); pisaPlanta(k); }
    for (const o of cops) if (o !== k && o.room === k.room) { const e = dist(o, k); if (e < 1 && e > .01) { k.x += (k.x - o.x) / e * (1 - e) * .5; k.z += (k.z - o.z) / e * (1 - e) * .5; } }
    if (grab && !da) { k.cool -= dt; if (k.aim && k.cool <= 0 && T - (P.tiro || -99) < 10) { k.cool = rand(1, 1.9); bala(k, { arma: k.soldier ? 'fusil' : 'pistola', dano: 5 + wanted, acierto: .5, boca: muzzle }); if (P.dead) return; } }
    placeNPC(k, dt);
  }
  cambia.hidden(seen ? 0 : hidden + dt);
  if (hidden > 7 + wanted * 2.5) { clearWanted(); toast('Has despistado a la policía'); }
  Snd.siren(nearest < 70 ? 1 - nearest / 70 : 0);
}

export { clearWanted, makeCop, updatePolice };
