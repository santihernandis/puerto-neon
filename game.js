/* Lógica del juego: jugador, vehículos, tráfico, peatones, policía, misiones y locales */
'use strict';
const $ = id => document.getElementById(id);
const rand = (a, b) => a + Math.random() * (b - a);
const pick = a => a[(Math.random() * a.length) | 0];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const angDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(65, 1, .5, 900);
let renderer;
scene.add(hemi, sun, sun.target, skyDome);
scene.background = new THREE.Color(0x05040a);
scene.fog = new THREE.Fog(0x8fd8ff, 90, 560);

const input = { x: 0, y: 0, a: false, b: false, c: false, d: false, e: false, camDrag: 0, pitchDrag: 0 };
const WEAPONS = {
  punos: { name: 'Puños', dmg: 25, rate: .45, range: 2.4, melee: true },
  pistola: { name: 'Pistola', dmg: 40, rate: .38, range: 38, ammo: 36, price: 200 },
  escopeta: { name: 'Escopeta', dmg: 110, rate: .9, range: 18, ammo: 16, price: 700 },
  metra: { name: 'Subfusil', dmg: 24, rate: .11, range: 40, ammo: 120, price: 1100 },
  bate: { name: 'Bate', dmg: 60, rate: .55, range: 3.2, ammo: 1, price: 80, melee: true },
  fusil: { name: 'Fusil de asalto', dmg: 36, rate: .13, range: 58, ammo: 150, price: 2600, auto: true },
  franco: { name: 'Rifle de precisión', dmg: 240, rate: 1.3, range: 160, ammo: 12, price: 2400 },
  granada: { name: 'Granadas', dmg: 250, rate: .9, range: 30, ammo: 6, price: 500 },
  cohete: { name: 'Lanzacohetes', dmg: 250, rate: 1.4, range: 70, ammo: 5, price: 3000 },
};
const OUTFITS = [
  { name: 'Camiseta rosa', shirt: '#ff4fa3', pants: '#28376b', price: 0 },
  { name: 'Hawaiana', shirt: '#3ee6e0', pants: '#f2d492', price: 120 },
  { name: 'Traje negro', shirt: '#1d1b26', pants: '#1d1b26', price: 500 },
  { name: 'Chándal dorado', shirt: '#ffd166', pants: '#ffd166', price: 900 },
];

const fresh = () => ({ money: 150, hp: 100, armor: 0, weapon: 'pistola', ammo: { pistola: 48, bate: 1 }, outfit: 0, outfits: [0], mission: 0, packages: [], garage: [], deals: [], x: 0, z: 0, time: 10, raceBest: 0, jobs: 0, v: 2, vera: false, veraGone: false, hero: 0, heist: null, rep: 0, favors: 0, trust: 0, arcs: { paca: 0, julian: 0, samira: 0, anselmo: 0 } });
let S = fresh();

const P = { x: 0, z: 0, y: 0, a: 0, vy: 0, car: null, inside: null, cool: 0, mesh: null, speed: 0, dead: 0, invul: 0 };
let cars = [], peds = [], cops = [], fx = [], pickups = [];
let wanted = 0, heat = 0, hidden = 0, T = 0, paused = true, started = false;
let camYaw = Math.PI, camPitch = .4, camIdle = 9;
let mission = null, waypoint = null, taxi = null;

/* ---------- guardado ---------- */
const KEY = 'puertoNeon1';
function save() {
  if (!started || TEST.on) return;      // las pruebas no tocan la partida
  if (!P.inside) { S.x = P.x; S.z = P.z; }
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* sin almacenamiento */ }
}
function load(data) {
  try { const d = data || JSON.parse(localStorage.getItem(KEY)); if (!d) return;
    if (d.v !== 2) { S = fresh(); for (const k of ['money', 'armor', 'weapon', 'ammo', 'outfit', 'outfits', 'garage', 'jobs']) if (d[k] !== undefined) S[k] = d[k]; S.moved = true; return; }      // partida del mapa anterior: se conservan dinero y pertenencias
    S = Object.assign(fresh(), d); S.arcs = Object.assign(fresh().arcs, d.arcs); S.veraGone = false; } catch (e) { /* partida nueva */ }
}

/* ---------- colisiones ---------- */
let grid = [];
const cellKey = (i, j) => (i + 64) * 256 + j + 64, EMPTY = [];
function indexSolids() {
  grid = [];
  for (const s of solids) for (let i = Math.floor((s.x0 - 3) / 32); i <= Math.floor((s.x1 + 3) / 32); i++)
    for (let j = Math.floor((s.z0 - 3) / 32); j <= Math.floor((s.z1 + 3) / 32); j++) (grid[cellKey(i, j)] || (grid[cellKey(i, j)] = [])).push(s);
}
function near(x, z) { return grid[cellKey(Math.floor(x / 32), Math.floor(z / 32))] || EMPTY; }
// empuja un círculo fuera de las cajas; devuelve true si ha chocado
function collide(o, rad, y, list) {
  let hit = false;
  for (const s of list || near(o.x, o.z)) {
    if (s.h !== undefined && y > s.h) continue;
    if (o.x < s.x0 - rad || o.x > s.x1 + rad || o.z < s.z0 - rad || o.z > s.z1 + rad) continue;
    // las cajas giradas se resuelven en su propio sistema de ejes
    const r = s.r; let x = o.x, z = o.z, x0 = s.x0, x1 = s.x1, z0 = s.z0, z1 = s.z1;
    if (r) { const dx = o.x - r.cx, dz = o.z - r.cz; x = dx * r.c + dz * r.s; z = -dx * r.s + dz * r.c; x0 = -r.hw; x1 = r.hw; z0 = -r.hd; z1 = r.hd; }
    const cx = clamp(x, x0, x1), cz = clamp(z, z0, z1), dx = x - cx, dz = z - cz, d = Math.hypot(dx, dz);
    if (d >= rad) continue;
    hit = true;
    if (d > 1e-4) { x += dx / d * (rad - d); z += dz / d * (rad - d); }
    else { const e = [x - x0, x1 - x, z - z0, z1 - z], m = e.indexOf(Math.min(...e)); if (m === 0) x = x0 - rad; else if (m === 1) x = x1 + rad; else if (m === 2) z = z0 - rad; else z = z1 + rad; }
    if (r) { o.x = r.cx + x * r.c - z * r.s; o.z = r.cz + x * r.s + z * r.c; } else { o.x = x; o.z = z; }
  }
  return hit;
}
function blockedLine(a, b) {
  const n = Math.ceil(dist(a, b) / 3);
  for (let i = 1; i < n; i++) {
    const x = a.x + (b.x - a.x) * i / n, z = a.z + (b.z - a.z) * i / n;
    if (near(x, z).some(s => s.h > 2 && s.big && inSolid(s, x, z))) return true;
  }
  return false;
}

/* ---------- efectos ---------- */
function particle(x, y, z, color, size, vx, vy, vz, life, grav) {
  if (fx.length > (gfx.flat ? 45 : 140)) return;
  const fire = /^#(ff|ea)/.test(color), k = fire ? 2 : 2.8;
  const m = new THREE.Sprite(softMat(color, fire)); m.position.set(x, y, z); m.scale.setScalar(size * k); scene.add(m);
  fx.push({ m, vx, vy, vz, life, grav: grav || 0, soft: fire ? -.9 : .5 });
}
function burst(x, y, z, colors, n, pow, size) {
  for (let i = 0; i < n; i++) particle(x, y, z, pick(colors), rand(size * .5, size), rand(-pow, pow), rand(0, pow), rand(-pow, pow), rand(.3, .9), 14);
}
function tracer(a, b) {
  const len = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z);
  const m = new THREE.Mesh(unitBox, glow('#fff3a0'));
  m.position.set((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
  m.scale.set(.028, .028, len); m.lookAt(b.x, b.y, b.z); scene.add(m);
  fx.push({ m, vx: 0, vy: 0, vz: 0, life: .06, grav: 0 });
}
function updateFx(dt) {
  for (let i = fx.length - 1; i >= 0; i--) {
    const f = fx[i]; f.life -= dt; f.vy -= f.grav * dt;
    f.m.position.x += f.vx * dt; f.m.position.y += f.vy * dt; f.m.position.z += f.vz * dt;
    if (f.soft) f.m.scale.multiplyScalar(Math.max(.01, 1 + f.soft * dt));
    if (f.life <= 0) { scene.remove(f.m); fx.splice(i, 1); }
  }
}

/* ---------- vehículos ---------- */
const PAINT = ['#e63946', '#3a86ff', '#8338ec', '#06d6a0', '#f4a261', '#ffffff', '#2b2d42', '#ff70a6'];
function spawnCar(type, x, z, a, color) {
  const mesh = makeCar(type, color || (type === 'taxi' ? '#ffcc00' : type === 'poli' ? '#1d2b53' : type === 'heli' ? '#e63946' : type === 'blindado' ? '#46544c' : pick(PAINT)));
  mesh.rotation.order = 'YXZ';
  scene.add(mesh);
  const c = { type, t: CAR_TYPES[type], x, z, y: 0, a, v: 0, hp: CAR_TYPES[type].hp, mesh, driver: null, ai: null, burn: 0, dead: 0, vy: 0, airT: 0, color: '#' + mesh.userData.paint.material.color.clone().convertLinearToSRGB().getHexString() };
  mesh.position.set(x, 0, z); mesh.rotation.y = a; cars.push(c); return c;
}
function removeCar(c) { dropDents(c); scene.remove(c.mesh); if (c.rider) scene.remove(c.rider); cars.splice(cars.indexOf(c), 1); }
function poseRider(m, c) {
  m.position.set(c.x - Math.sin(c.a) * .38, c.y + .1, c.z - Math.cos(c.a) * .38); m.rotation.set(.22, c.a, c.mesh.rotation.z, 'YXZ'); animatePerson(m, 0, 0, true);
  const u = m.userData; u.legL.rotation.x = u.legR.rotation.x = -1.25; u.kneeL.rotation.x = u.kneeR.rotation.x = 1.5; u.armL.rotation.x = u.armR.rotation.x = -1.25; u.armL.rotation.z = .12; u.elbL.rotation.x = u.elbR.rotation.x = -.2;
}
function addRider(c) {
  const m = c.rider = makePerson(pick(PED_COLORS), pick(['#333', '#1d3557', '#4a4038'])), h = new THREE.Mesh(helmetGeo, paint(pick(PAINT)));
  h.position.set(0, 1.92, 0); m.userData.torso.add(h); const v = new THREE.Mesh(visorGeo, M(glassMat)); v.position.set(0, 1.92, .03); m.userData.torso.add(v); scene.add(m);
}
const helmetGeo = new THREE.SphereGeometry(.185, 16, 12), visorGeo = new THREE.SphereGeometry(.17, 14, 8, 0, 6.29, 1.15, .75);
// el motorista sale despedido
function throwRider(c, imp, byPlayer) {
  const m = c.rider; if (!m) return;
  c.rider = null; c.driver = null; c.ai = null;
  startRag(m, imp, { vx: Math.sin(c.a) * c.v, vz: Math.cos(c.a) * c.v }); Snd.punch();
  if (byPlayer) { crime(13); dropMoney(c.x, c.z, rand(10, 60) | 0); panic(c.x, c.z, 25); }
}
// caída del jugador yendo en moto
function fallOff(sp) { exitCar(true); hurt(sp * .9, { x: Math.sin(P.a) * sp * .6, y: 3, z: Math.cos(P.a) * sp * .6, kind: 'blast' }); if (!P.dead) { P.stun = 1.3; toast('¡Menuda caída!'); } }

// tráfico: recorre las calles por su carril derecho y rodea las glorietas
const drivable = n => n.adj.filter(e => !e.ped && !e.quiet), ROADS = EDGES.filter(e => !e.ped && !e.quiet);
const endGap = n => n.rb ? n.rb + 3 : 9;
const laneAt = (e, dir, t) => edgePt(e, dir > 0 ? t : e.len - t, dir * e.hw * .5);
function spawnTraffic(far) {
  for (let tries = 0; tries < 60; tries++) {
    const e = pick(ROADS), dir = Math.random() < .5 ? 1 : -1; if (e.len < 30) continue;
    const p = laneAt(e, dir, rand(12, e.len - 12)), d = dist(p, P);
    if ((far && d < 70) || d > 210 || cars.some(c => dist(c, p) < 10)) continue;
    const c = spawnCar(Math.random() < .035 ? 'blindado' : pick(['sedan', 'sedan', 'sedan', 'taxi', 'furgo', 'deportivo', 'moto']), p.x, p.z, Math.atan2(e.dx * dir, e.dz * dir));
    c.driver = 'npc'; c.traffic = true; if (c.type === 'moto') addRider(c); c.ai = { e, dir, q: [], stuck: 0 };
    return;
  }
}
function nextStreet(ai) {
  const n = ai.dir > 0 ? ai.e.b : ai.e.a, out = drivable(n).filter(e => e !== ai.e), e = out.length ? pick(out) : ai.e, dir = e.a === n ? 1 : -1, exit = laneAt(e, dir, endGap(n) + 1);
  ai.q = [];
  if (n.rb) {      // en la glorieta se gira dejando la fuente a la izquierda
    const p = laneAt(ai.e, ai.dir, ai.e.len - n.rb), R = n.rb * .72, a0 = Math.atan2(p.z - n.z, p.x - n.x); let d = a0 - Math.atan2(exit.z - n.z, exit.x - n.x); while (d < .25) d += 6.2832;
    for (let k = .35; k < d - .3; k += .45) ai.q.push({ x: n.x + Math.cos(a0 - k) * R, z: n.z + Math.sin(a0 - k) * R });
  }
  ai.q.push(exit); ai.e = e; ai.dir = dir;
}
function trafficAI(c, dt) {
  const ai = c.ai; let target;
  if (!ai.q.length) { const f = (c.x - ai.e.a.x) * ai.e.dx + (c.z - ai.e.a.z) * ai.e.dz, t = ai.dir > 0 ? f : ai.e.len - f, n = ai.dir > 0 ? ai.e.b : ai.e.a; if (t > ai.e.len - endGap(n)) nextStreet(ai); else target = laneAt(ai.e, ai.dir, Math.min(ai.e.len, Math.max(0, t) + 8)); }
  if (ai.q.length) { target = ai.q[0]; if (dist(c, target) < 3.4) ai.q.shift(); }
  const fx_ = Math.sin(c.a), fz = Math.cos(c.a);
  const ahead = o => { const dx = o.x - c.x, dz = o.z - c.z, f = dx * fx_ + dz * fz; return f > 0 && f < 8 && Math.abs(dx * fz - dz * fx_) < 2; };
  let stop = cars.some(o => o !== c && o.y < 2 && ahead(o)) || (!P.car && !P.inside && ahead(P)) || peds.some(p => !p.down && ahead(p));
  ai.stuck = stop ? ai.stuck + dt : Math.max(0, ai.stuck - dt * 2);
  if (ai.stuck > 6) { stop = false; if (ai.stuck > 8) ai.stuck = 0; }
  const want = Math.atan2(target.x - c.x, target.z - c.z), diff = angDiff(want, c.a);
  c.a += clamp(diff, -3.2 * dt, 3.2 * dt);
  const goal = stop ? 0 : Math.abs(diff) > .4 ? 5 : 10;
  c.v += clamp(goal - c.v, -30 * dt, 8 * dt);
  if (stop && P.car && ai.stuck > 2 && ai.stuck < 2.05) Snd.horn();
}

function damageCar(c, n, byPlayer) {
  if (c.dead) return;
  c.hp -= n;
  if (c.hp <= 0 && !c.burn) { c.burn = 3.5; if (c === P.car) toast('¡El vehículo arde! ¡Sal!'); if (byPlayer) crime(10); }
}
function explode(c) {
  if (mission && mission.d.wreck && !c.contado) { c.contado = true; mission.d.wreck(mission); }
  if (c.type === 'blindado' && !c.saqueado) { c.saqueado = true; for (let i = 0; i < 6; i++) dropMoney(c.x + rand(-4, 4), c.z + rand(-4, 4), rand(120, 320) | 0); }
  c.dead = 14; c.burn = 0; c.v = 0; c.ai = null; Snd.boom(); luzBreve(c.x, c.z, 28, 3.4, .9);
  burst(c.x, c.y + 1.5, c.z, ['#ff5400', '#ffbd00', '#fff', '#333'], 45, 13, .9);
  c.mesh.userData.fx.forEach(o => { o.visible = false; });
  c.mesh.traverse(o => { if (o.isMesh && o.material !== blobMat) o.material = M(charred); });
  if (c.rider) throwRider(c, blastImp(c, { x: c.x + rand(-1, 1), z: c.z + rand(-1, 1) }), true);
  if (dist(c, P) < 60) Radio.event('explosion');
  if (P.car === c) { exitCar(true); hurt(70, blastImp(c, P)); }
  else if (P.car && dist(c, P) < 8) { if (!P.car.t.big) damageCar(P.car, 40); }      // dentro de un vehículo, el golpe se lo lleva la chapa
  else if (!P.inside && dist(c, P) < 8) hurt(45, blastImp(c, P));
  for (const p of outdoors()) if (!p.down && dist(c, p) < 8) knock(p, 100, true, blastImp(c, p));
}

function driveCar(c, dt) {
  const t = c.t, sick = c.ko ? .22 : c.burn ? .55 : 1;
  if (canFire(c)) vehicleFire(c, dt);
  if (t.plane) drivePlane(c, dt);
  else if (t.heli) {
    const up = input.a ? 1 : input.b ? -1 : 0;
    c.y = clamp(c.y + up * 14 * dt, 0, 130);
    const air = c.y > .5;
    c.v += clamp((air ? -input.y * t.max : 0) - c.v, -t.acc * dt, t.acc * dt);
    if (air) c.a -= input.x * t.turn * dt;
    c.mesh.userData.rotor.rotation.y += dt * 30;
    c.mesh.rotation.x = c.v * .006;
  } else if (c.airT > .12) {
    c.a -= input.x * .8 * dt;     // en pleno salto apenas se gobierna
  } else {
    const gas = input.a ? 1 : input.y < -.55 ? 1 : 0, brake = input.b ? 1 : input.y > .6 ? 1 : 0;
    if (gas) c.v += (c.v < 0 ? 30 : t.acc * (S.hero ? 1.2 : 1) * (1 - Math.max(0, c.v) / (t.max * sick) * .75)) * dt;
    else if (brake) c.v -= (c.v > 0 ? 34 : t.acc * .7) * dt;
    else c.v -= c.v * .7 * dt;
    c.v = c.v > t.max * sick ? Math.max(t.max * sick, c.v - 26 * dt) : Math.max(c.v, -10);
    const hand = input.c && c.type !== 'lancha';
    if (hand) c.v -= c.v * 1.3 * dt;
    const grip = t.big ? .55 : clamp(Math.abs(c.v) / 9, 0, 1) * (1 - Math.abs(c.v) / t.max * .35);
    c.a -= input.x * t.turn * (S.hero ? 1.12 : 1) * grip * Math.sign(c.v || 1) * (hand ? 1.7 : 1) * dt;
    if (hand && Math.abs(c.v) > 12) particle(c.x - Math.sin(c.a) * 2, .2, c.z - Math.cos(c.a) * 2, '#ddd', .5, 0, 1, 0, .5);
    if (c.type === 'moto') c.mesh.rotation.z = input.x * grip * .4;
    if (c.type === 'lancha') {
      c.mesh.rotation.x = -Math.abs(c.v) * .004;
      if (Math.abs(c.v) > 6) particle(c.x - Math.sin(c.a) * 3.5, .1, c.z - Math.cos(c.a) * 3.5, '#eaffff', .6, rand(-2, 2), 2, rand(-2, 2), .5, 6);
    }
  }
}

function moveCar(c, dt) {
  if (c.dead) { c.dead -= dt; if (c.dead <= 0) removeCar(c); else if (Math.random() < .15) particle(c.x, 2, c.z, '#444', rand(.5, 1.1), 0, 3, 0, 1.2); return; }
  if (c.burn) { c.burn -= dt; particle(c.x + rand(-.8, .8), c.y + 1.6, c.z + rand(-.8, .8), pick(['#ff5400', '#ffbd00', '#444']), rand(.3, .8), 0, 4, 0, .5); if (c.burn <= 0) { explode(c); return; } }
  else if (c.hp < c.t.hp * .4 && Math.random() < (c.ko ? .35 : .15)) particle(c.x + Math.sin(c.a) * 1.8, c.y + 1.5, c.z + Math.cos(c.a) * 1.8, '#888', rand(.3, .7), 0, 3, 0, .8);
  if (!c.driver && !c.ai) { c.v -= c.v * 2 * dt; if (isAir(c) && c.y > 0) { const hi = c.y > 5; c.vy = Math.max(-26, (c.vy || 0) - 12 * dt); c.y = Math.max(0, c.y + c.vy * dt); if (c.y <= 0) { if (hi || c.vy < -9) wreck(c); c.vy = 0; } } }
  const ox = c.x, oz = c.z;
  if (c.kx || c.kz) { c.x += c.kx * dt; c.z += c.kz * dt; const q = Math.exp(-4 * dt); c.kx *= q; c.kz *= q; if (Math.abs(c.kx) + Math.abs(c.kz) < .1) c.kx = c.kz = 0; } if (c.giro) { c.a += c.giro * dt; c.giro *= Math.exp(-5 * dt); if (Math.abs(c.giro) < .02) c.giro = 0; }
  const hv = c.t.plane ? c.v * Math.cos(c.pitch || 0) : c.v; c.x += Math.sin(c.a) * hv * dt; c.z += Math.cos(c.a) * hv * dt;
  let hit = false;
  if (c.type === 'lancha') {
    c.x = clamp(c.x, WORLD.x0, WORLD.x1); c.z = clamp(c.z, WORLD.z0, WORLD.z1);
    if (!isWater(c.x + Math.sin(c.a) * 2.5 * Math.sign(c.v || 1), c.z + Math.cos(c.a) * 2.5 * Math.sign(c.v || 1)) || !isWater(c.x, c.z)) { c.x = ox; c.z = oz; hit = true; }
  } else {
    const rad = c.type === 'moto' ? .8 : c.t.air ? 2 : c.t.big ? 1.9 : 1.35, f = c.type === 'moto' ? .8 : c.t.big ? 1.8 : 1.4;
    for (const off of [f, -f]) {
      const p = { x: c.x + Math.sin(c.a) * off, z: c.z + Math.cos(c.a) * off }, px = p.x, pz = p.z;
      if (collide(p, rad, c.y + .3)) { const ex = p.x - px, ez = p.z - pz, el = Math.hypot(ex, ez) || 1; c.x += ex; c.z += ez; hit = [px - ex / el * rad, pz - ez / el * rad, ex / el, ez / el]; }
    }
    c.x = clamp(c.x, WORLD.x0, WORLD.x1); c.z = clamp(c.z, WORLD.z0, WORLD.z1);
    if (!c.t.air && isWater(c.x, c.z)) { c.x = ox; c.z = oz; hit = true; }
    if (c.t.heli && c.y <= 0 && isWater(c.x, c.z)) { wreck(c); }
    if (!c.t.air) {      // rampas y saltos
      const f = rampH(c.x, c.z);
      if (f - c.y > 1.1) { c.x = ox; c.z = oz; c.v *= -.3; }
      else if (c.y > f + .06) { c.vy -= (moon ? 7 : 20) * dt; c.y += c.vy * dt; c.airT += dt; if (c.y <= f) { c.y = f; stunt(c, c.airT); if (c.vy < -13 && c === P.car) { Snd.crash(.3); damageCar(c, (-c.vy - 13) * 2); } c.vy = 0; c.airT = 0; } }
      else { c.vy = clamp((f - (c.fl || 0)) / dt, 0, 15); c.y = f; c.airT = 0; }
      c.fl = f; const tilt = c.airT || f ? -Math.atan2(c.vy, Math.max(6, Math.abs(c.v))) * Math.sign(c.v || 1) : 0; c.tilt = (c.tilt || 0) + (tilt - (c.tilt || 0)) * Math.min(1, dt * 9); muelles(c, dt); c.mesh.rotation.x = c.tilt - c.sp;
    }
  }
  if (hit && c.t.plane && Math.abs(c.v) > 14) { wreck(c); return; }
  if (hit) {
    // solo cuenta la velocidad con la que se entra en la pared; de refilón apenas frena
    const al = hit === true ? 1 : Math.abs(hit[2] * Math.sin(c.a) + hit[3] * Math.cos(c.a)), sp = Math.abs(c.v) * al;
    if (hit !== true && !c.t.air) dent(c, hit[0], hit[1], hit[2], hit[3], sp);
    if (sp > 9 && T - (c.golT || -9) > .25) { c.golT = T; Snd.crash(sp / 40 * clamp(1 - dist(c, P) / 60, 0, 1)); if (!c.ai) c.t.air ? damageCar(c, (sp - 9) * 1.1) : golpe(c, (sp - 9) * (c.t.big ? .2 : c === P.car ? .9 : .4)); burst(c.x, c.y + 1, c.z, ['#ffd166', '#fff'], 6, 5, .2); }
    if (c === P.car && c.type === 'moto' && sp > 17) { c.v *= -.1; fallOff(sp); }
    else if (c.t.air) c.v *= .5; else if (al > .5) c.v *= sp > 4 ? -.22 : -.05; else c.v *= 1 - al * 1.6 * Math.min(1, dt * 8);
  }
  // choques entre vehículos
  for (const o of cars) {
    if (o === c || Math.abs(o.y - c.y) > 2.5) continue;
    const dx = c.x - o.x, dz = c.z - o.z, d = Math.hypot(dx, dz), min = c.type === 'moto' || o.type === 'moto' ? 2.2 : c.t.big || o.t.big ? 3.7 : 3;
    if (d >= min || d < .001) continue;
    if (c.t.big && o.flat || o.t.big && c.flat) { const q = c.flat ? o : c; q.alza = .45; continue; }      // las orugas pasan por encima de la chatarra
    const push = (min - d) / 2, kc = c.t.big && !o.t.big ? .15 : o.t.big && !c.t.big ? 1.85 : 1;
    c.x += dx / d * push * kc; c.z += dz / d * push * kc; o.x -= dx / d * push * (2 - kc); o.z -= dz / d * push * (2 - kc);
    if (c.t.big !== o.t.big) aplasta(c.t.big ? c : o, c.t.big ? o : c);
    if (o.flat || c.flat) continue; const v0 = Math.abs(c.v - o.v * Math.cos(c.a - o.a)), cv = c.v, ov = o.v;
    if (choque(c, o, dx, dz, d)) {
      for (const m of [c, o]) if (m.rider && v0 > 9) { const w = m === c ? o : c, v = w === c ? cv : ov; throwRider(m, { x: Math.sin(w.a) * v * .7, y: 3.2, z: Math.cos(w.a) * v * .7, kind: 'car' }, true); }
      if (o.ai) o.ai.stuck = 0; const mine = P.car; if (mine && (mine === c || mine === o) && mine.type === 'moto' && v0 > 17) fallOff(v0);
    }
  }
  // atropellos
  if (Math.abs(c.v) > 6 && c.y < 1.5) for (const p of OUT) {
    if (!p.down && dist(c, p) < (c.t.big ? 2.6 : 1.9)) {
      if (c === P.car) { knock(p, Math.abs(c.v) * 5, true, { x: Math.sin(c.a) * c.v * .75, y: 1.6 + Math.abs(c.v) * .13, z: Math.cos(c.a) * c.v * .75, kind: 'car' }); c.v *= .85; Snd.punch(); }
      else if (c.ai || c.driver) c.v = 0;
    }
  }
  c.mesh.position.set(c.x, c.type === 'lancha' ? Math.sin(T * 2 + c.x) * .08 - .35 : c.y + (c.t.air ? Math.max(0, groundH(c.x, c.z)) : 0), c.z);
  if (c.alzaY || c.alza) { c.alzaY = (c.alzaY || 0) + ((c.alza || 0) - (c.alzaY || 0)) * Math.min(1, dt * 8); c.mesh.position.y += c.alzaY; c.alza = 0; if (c.alzaY < .01) c.alzaY = 0; }
  if (c.sy) c.mesh.position.y += Math.max(-.05, c.sy);
  c.mesh.rotation.y = c.a;
  const far = dist(c, P), show = c.mesh.visible = far < Q().far, det = far < Q().lod;
  if (c.rider) { c.rider.visible = far < Q().pfar; if (c.rider.visible) poseRider(c.rider, c); }
  if (c.det !== det) { c.det = det; for (const d of c.mesh.userData.detail) d.visible = det; }
  if (!show) return;
  const steer = c === P.car ? -input.x * .45 : 0;
  c.mesh.userData.wheels.forEach((w, i) => { w.rotation.x += c.v * dt / .42; if (i < c.mesh.userData.wheels.length / 2) w.rotation.y += (steer - w.rotation.y) * Math.min(1, dt * 10); });
  if (c.type === 'poli' && c.mesh.userData.red) { const f = wanted && c.driver && Math.floor(T * 5) % 2; c.mesh.userData.red.visible = !wanted || !!f; c.mesh.userData.blue.visible = !wanted || !f; }
}

/* ---------- peatones ---------- */
const PED_COLORS = ['#a8545c', '#6f9bb0', '#d6cba6', '#74967a', '#85759f', '#b97342', '#e6e2d8', '#3f5687', '#2e323a', '#2e6f78', '#8c3f35', '#c9a13f'];
function makeNPC(x, z, shirt, pants, look) {
  const mesh = makePerson(shirt, pants, null, look); scene.add(mesh); mesh.position.set(x, 0, z);
  return { x, z, a: 0, mesh, hp: 60, down: 0, flee: 0, cool: rand(.5, 1.5), speed: 0, phase: rand(0, 9) };
}
const PLAZAS = [[-4, -14, 28, 6], [-74, 50, 22, 14], [-160, -190, 22, 11], [344, 30, 26, 6], [344, 120, 28, 30], [-256, -86, 22, 9], [-222, -22, 5, 30], [306, -246, 14, 14]];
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
    else if (p.room) pasajero(p, dt);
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
const outdoors = () => peds.concat(cops.filter(k => !k.room), guards.filter(g => g.mesh && !g.down && !cops.includes(g)), netPlayers(), clerks.filter(c => !c.room && !c.down));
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
function panic(x, z, r) { for (const p of peds) if (!p.thug && Math.hypot(p.x - x, p.z - z) < r) { if (!p.keep && Math.random() < .22) act(p, 'cubre', rand(3, 6), { luego: () => huir(p) }); else { p.act = null; p.flee = rand(4, 8); } } }

/* ---------- objetos ---------- */
function dropMoney(x, z, amount) {
  const m = new THREE.Mesh(unitBox, glow('#4ade80')); m.scale.set(.8, .35, .5); m.position.set(x, .8, z); scene.add(m);
  pickups.push({ x, z, m, amount, life: 25 });
}
const PKG_SPOTS = [[-272, -160], [-90, 58], [344, 188], [60, 318], [306, -240], [165, -306], [-60, 190], [344, 95], [-500, 40], [-230, -30]];
let pkgs = [];
function buildPackages() {
  pkgs = PKG_SPOTS.map(([x, z], i) => {
    const m = new THREE.Mesh(new THREE.OctahedronGeometry(.8), glow('#ff4fa3')); m.position.set(x, 1.4, z); scene.add(m);
    const o = { x, z, x0: x, m, i }; return o;
  });
}
function updatePickups(dt) {
  for (let i = pickups.length - 1; i >= 0; i--) {
    const p = pickups[i]; p.life -= dt; p.m.rotation.y += dt * 4;
    const got = !P.inside && dist(p, P) < 2.2 && P.y < 3;
    if (got) { earn(p.amount); toast('+' + p.amount + ' €'); }
    if (got || p.life <= 0) { scene.remove(p.m); pickups.splice(i, 1); }
  }
  for (const k of pkgs) {
    k.m.visible = !S.packages.includes(k.i); k.m.rotation.y += dt * 2;
    if (k.m.visible && !P.inside && dist(k, P) < 2.8 && P.y < 4) {
      S.packages.push(k.i); earn(100);
      toast(`Gato de cristal ${S.packages.length}/${PKG_SPOTS.length}\n+100 €`);
      if (S.packages.length === PKG_SPOTS.length) { earn(3000); toast('¡Colección completa! +3000 €'); }
      save();
    }
  }
}
function earn(n) { S.money += n; if (n > 0) Snd.coin(); }

/* ---------- policía ---------- */
const STARS = [12, 30, 52, 74, 94];      // delitos acumulados que hacen falta para cada estrella
let report = null;
function crime(n) {
  heat = Math.min(100, heat + n); hidden = 0;
  let w = 0; while (w < 5 && heat >= STARS[w]) w++;
  if (w > wanted) { wanted = w; toast('★ Te busca la policía'); Radio.event(w > 2 ? 'muchas' : 'estrellas'); }
}
// delitos menores: solo cuentan si alguien los ve y se decide a llamar
function maybeCrime(n, base) {
  const law = cops.some(k => dist(k, P) < 45) || cars.some(c => c.type === 'poli' && c.driver && c !== P.car && dist(c, P) < 45 && !blockedLine(c, P)), eyes = peds.filter(p => !p.thug && dist(p, P) < 22).length;
  const chance = law ? .85 : clamp(base + eyes * .05 - (S.time > 22 || S.time < 6 ? .1 : 0), .08, .55);
  if (Math.random() < chance && !report) report = { n, t: law ? .3 : rand(2.5, 6), law };
}
function clearWanted() {
  wanted = 0; heat = 0; hidden = 0; report = null;
  for (const c of cops) if (!c.soldier) scene.remove(c.mesh); cops = [];
  for (const c of [...cars]) if (c.chase && c !== P.car) removeCar(c);
  Snd.siren(0);
}
function makeCop(x, z, car) {
  const k = makeNPC(x, z, '#1c2f66', '#111'); k.cop = true; k.hp = 80; k.car = car; k.hold = 0; k.pull = 0;
  const g = weaponModel('pistola'); g.scale.setScalar(.72); k.mesh.userData.hand.add(g); cops.push(k); return k;
}
// los agentes bajan por los lados del coche patrulla
function getOut(c) {
  c.chase.out = true; c.driver = null; c.v = 0;
  for (const s of wanted > 1 ? [1, -1] : [1]) {
    const k = makeCop(c.x + Math.cos(c.a) * 2 * s, c.z - Math.sin(c.a) * 2 * s, c); collide(k, .5, 0); k.cool = rand(.8, 1.6);
  }
}
// un agente abre la puerta y saca al jugador del vehículo
function dragOut(k) {
  const c = P.car; c.v = 0; exitCar(true);
  const d = dist(k, c) || 1; P.x = c.x + (k.x - c.x) / d * 2.5; P.z = c.z + (k.z - c.z) / d * 2.5; collide(P, .55, 0);
  P.a = Math.atan2(c.x - P.x, c.z - P.z); P.stun = 1.1; Snd.punch(); hurt(4);
  k.x += (k.x - c.x) / d * 1.1; k.z += (k.z - c.z) / d * 1.1;
  for (const o of cops) { o.pull = 0; o.hold = -1.3; o.cool = Math.max(o.cool, 1.4); }
  if (!P.dead) toast('¡Te han sacado del vehículo!\n¡Corre!');
}
function updatePolice(dt) {
  if (report && (report.t -= dt) <= 0) { const r = report; report = null; toast(r.law ? 'Una patrulla lo ha visto todo' : 'Un testigo ha llamado a la policía'); crime(r.n); }
  if (!wanted) { heat = Math.max(0, heat - dt); Snd.siren(0); return; }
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
    const n = pick(Object.values(NODES).filter(k => drivable(k).length && dist(k, W) < 150)) || NODES.SOL, p = laneAt(drivable(n)[0], drivable(n)[0].a === n ? 1 : -1, (n.rb || 6) + 2);
    if (dist(p, W) > 45 && !cars.some(c => dist(c, p) < 6)) { const c = spawnCar(wanted > 4 && Math.random() < .5 ? 'jeep' : 'poli', p.x, p.z, Math.atan2(W.x - p.x, W.z - p.z), wanted > 4 ? '#5f6b45' : undefined); c.driver = 'cop'; c.chase = { back: 0 }; }
  }
  let nearest = 999, seen = !!rob;
  for (const c of [...cars]) {
    if (!c.chase || c.dead || c === pc) continue;
    const d = dist(c, W); nearest = Math.min(nearest, d);
    if (d > 200) { removeCar(c); continue; }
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
    if (halt) { c.v += clamp(-c.v, -34 * dt, 34 * dt); if (Math.abs(c.v) < 3 && cops.length < wanted + 3) getOut(c); }
    else if (tank && d <= 17 && !home) { c.v += clamp((Math.cos(angDiff(Math.atan2(W.x - c.x, W.z - c.z), c.a)) > 0 ? -12 : 14) - c.v, -30 * dt, 30 * dt); }      // ante un tanque, se retiran
    else if (c.chase.back > 0) { c.chase.back -= dt; c.v = -7; c.a -= Math.sign(diff) * 1.4 * dt; }
    else {
      c.a += clamp(diff, -2.4 * dt, 2.4 * dt);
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
    if (!cops.includes(k)) continue;
    if (k.wait > 0) { k.wait -= dt; k.mesh.visible = k.wait <= 0; continue; }
    const same = (k.room || null) === (P.inside || null), aimAt = same ? P : W, d = dist(k, aimAt); nearest = Math.min(nearest, k.room ? 3 : d);
    if (d > (k.soldier ? 130 : 90)) { if (k.soldier) { cops.splice(cops.indexOf(k), 1); continue; } scene.remove(k.mesh); cops.splice(cops.indexOf(k), 1); continue; }
    const see = same && d < 45 && !blockedLine(k, P); if (see || (P.inside && !home && d < 30)) seen = true;
    if (pc && pc.t.big && same && d < 14) { walkTo(k, k.x * 2 - P.x, k.z * 2 - P.z, 6, dt); collide(k, .5, 0); k.aim = false; placeNPC(k, dt); continue; }      // nadie se pone delante de un tanque
    const grab = same && pc && stopped && d < 30, back = pc && !stopped && d > 18;
    k.aim = see && !P.dead && wanted > 1 && d < 25 && !(grab && d < 5) && P.y < 40; k.speed = 0;
    const face = o => { k.a = Math.atan2(o.x - k.x, o.z - k.z); };
    if (back && k.car && cars.includes(k.car) && !k.car.dead && k.car !== pc && k.car.chase && dist(k, k.car) < 45) {   // huyes: vuelven a su coche
      k.aim = false; walkTo(k, k.car.x, k.car.z, 7, dt);
      if (dist(k, k.car) < 2.7) { k.car.driver = 'cop'; k.car.chase.out = false; k.car.chase.stuck = 0; scene.remove(k.mesh); cops.splice(cops.indexOf(k), 1); continue; }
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
    } else {
      k.pull = 0;
      if (d > (wanted > 1 && !P.stun ? (k.room ? 4 : 7) : 1.4) || (d > 1.4 && P.speed < 1)) walkTo(k, P.x, P.z, 5.6, dt); else face(P);
    }
    if (k.room && k.room.paso) { collide(k, .4, 0, k.room.fijas); k.room.paso(k); }
    else if (k.room) { const r = k.room; k.x = clamp(k.x, r.ox - r.W / 2 + .5, r.ox + r.W / 2 - .5); k.z = clamp(k.z, r.oz - r.D / 2 + .5, r.oz + r.D / 2 - .5); collide(k, .5, 0, r.boxes); }
    else collide(k, .5, 0);
    for (const o of cops) if (o !== k && o.room === k.room) { const e = dist(o, k); if (e < 1 && e > .01) { k.x += (k.x - o.x) / e * (1 - e) * .5; k.z += (k.z - o.z) / e * (1 - e) * .5; } }
    k.cool -= dt;
    if (k.aim && k.cool <= 0) {
      face(P); k.cool = rand(1, 1.9) - wanted * .1; const gk = k.soldier ? 'fusil' : 'pistola'; Snd.shot(gk, d); const kg = k.mesh.userData.hand.children[0];
      tracer((kg && muzzle(kg, k, gk)) || { x: k.x, y: 1.4, z: k.z }, { x: P.x + rand(-1, 1), y: P.y + 1.2, z: P.z + rand(-1, 1) });
      if (Math.random() < .5) { if (pc && P.car) damageCar(pc, pc.t.big ? 1 : 5); else hurt((k.soldier ? 3 : 5) + wanted, shotImp(k, P, 2.8)); }
      if (P.dead) return;
    }
    if (same && !(k.room && mission && mission.d.bank) && !P.dead && P.y < 2 && d < 1.7 && !P.car && P.speed < 4) { k.hold += dt; if (k.hold > 1.3) { face(P); placeNPC(k, dt); busted(); return; } }
    else k.hold = Math.min(k.hold, 0);
    placeNPC(k, dt);
  }
  hidden = seen ? 0 : hidden + dt;
  if (hidden > 7 + wanted * 2.5) { clearWanted(); toast('Has despistado a la policía'); }
  Snd.siren(nearest < 70 ? 1 - nearest / 70 : 0);
}

/* ---------- jugador ---------- */
function holdWeapon() {
  const hand = P.mesh.userData.hand;
  if (P.held === S.weapon && P.gun && P.gun.parent === hand) return;
  if (P.gun && P.gun.parent) P.gun.parent.remove(P.gun);
  P.held = S.weapon; P.gun = weaponModel(S.weapon);
  if (P.gun) { P.gun.scale.setScalar(.72); hand.add(P.gun); }
}
const rockets = [];
function blastFx(x, y, z) { luzBreve(x, z, 26, 3, .7); Snd.boom(); burst(x, y, z, ['#ff5400', '#ffbd00', '#fff', '#444'], gfx.flat ? 16 : 40, 12, .8); }
function boom(x, y, z, R) {
  blastFx(x, y, z); R = R || 7; netSend({ k: 'boom', x, y, z });
  for (const p of outdoors()) if (!p.remote && y < 6 && Math.hypot(p.x - x, p.z - z) < R) knock(p, 250, true, blastImp({ x, z }, p));
  for (const c of cars) if (!c.dead && Math.hypot(c.x - x, c.z - z) < R - 1 && Math.abs(c.y + 1 - y) < 5) damageCar(c, 250, true);
  if (!P.inside && !P.car && Math.hypot(P.x - x, P.y - y, P.z - z) < 5) hurt(40, blastImp({ x, z }, P));
  panic(x, z, 45); crime(12);
}
function fireRocket() {
  const t = lockOn(P.x, P.y, P.z, P.a, 70, .2, null), d = t ? dist(t, P) : 60; if (t) P.a = Math.atan2(t.x - P.x, t.z - P.z);
  shell({ x: P.x + Math.sin(P.a) * 1.5, y: P.y + 1.6, z: P.z + Math.cos(P.a) * 1.5, a: P.a, v: 48, vy: t ? ((t.y || 0) + 1 - P.y - 1.6) / d * 48 : 0, life: 2 });
}

/* armas tiradas por la ciudad: reaparecen al minuto */
const GUN_SPOTS = [['cohete', 60, 408], ['franco', 650, 76], ['fusil', 754, -10], ['granada', -532, 62], ['bate', -60, 170], ['pistola', 30, -160], ['escopeta', -262, -108], ['metra', 330, 128], ['escopeta', 90, 276], ['pistola', 90, 180]];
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
    if (o.m.visible && !P.car && !P.inside && !P.dead && dist(o, P) < 1.8) { giveWeapon(o.k); o.wait = 60; Snd.coin(); toast('Arma: ' + WEAPONS[o.k].name); save(); }
  }
}

function dressPlayer() {
  if (P.mesh) scene.remove(P.mesh);
  P.mesh = heroMesh(S.hero); scene.add(P.mesh);
}
function hurt(n, imp) {
  if (P.dead || P.invul > 0) return;
  if (S.armor > 0) { const a = Math.min(S.armor, n * .8); S.armor -= a; n -= a; }
  S.hp -= n; P.lastHurt = T; flashRed();
  if (S.hp <= 0) die('HAS CAÍDO', 'hospital', Math.min(S.money, 100), imp);
}
function die(title, where, cost, imp) {
  if (P.dead) return;
  const arrest = where === 'poli';
  if (P.car) exitCar(true);
  P.arrest = arrest; P.dead = arrest ? 3 : 2.3; P.stun = 0; S.hp = 0; Snd.fail(); toast(`${title}\n-${cost} €`, 4);
  if (!arrest) { P.mesh.visible = true; P.rag = startRag(P.mesh, imp || { x: rand(-1.5, 1.5), y: .4, z: rand(-1.5, 1.5), kind: 'shot' }, { player: true, room: P.inside, vx: Math.sin(P.a) * P.speed * .7, vz: Math.cos(P.a) * P.speed * .7 }); }
  if (mission) failMission('');
  taxi = null;
  P.after = { where, cost }; chute.visible = false; P.chute = P.air = false; if (NET.on && !arrest) netDied();
}
function busted() { if (P.dead) return; die('DETENIDO', 'poli', Math.min(S.money, 150)); S.ammo = {}; S.weapon = 'punos'; }
function respawn() {
  const { where, cost } = P.after;
  if (P.car) { P.car.driver = null; P.car = null; }
  if (P.inside) P.inside = null;
  if (P.rag) { dropRag(rags.indexOf(P.rag)); P.rag = null; }
  P.arrest = false; dressPlayer(); Snd.music(false);
  const pl = places.find(p => p.id === where);
  P.x = pl.x + pl.nx * 2; P.z = pl.z + pl.nz * 2; P.y = 0; P.a = Math.atan2(pl.nx, pl.nz); camYaw = P.a; camPitch = .4;
  S.money = Math.max(0, S.money - cost); S.hp = 100; P.invul = 3; clearWanted(); save();
}

function nearestCar() {
  let best = null, d = 4.6;
  for (const c of cars) if (!c.dead && !c.burn && c.y < 1) { const k = dist(c, P); if (k < d) { d = k; best = c; } }
  return best;
}
function enterCar(c) {
  if (c.driver === 'npc' || c.driver === 'cop') {
    const cop = c.driver === 'cop', X = c.x - Math.cos(c.a) * 2.5, Z = c.z + Math.sin(c.a) * 2.5, k = cop ? makeCop(X, Z, null) : makeNPC(X, Z, pick(PED_COLORS), '#333');
    if (c.rider) { scene.remove(k.mesh); k.mesh = c.rider; c.rider = null; }
    if (cop) crime(30); else { k.flee = 8; k.loop = [{ x: k.x, z: k.z }, { x: k.x + 5, z: k.z }, { x: k.x + 5, z: k.z + 5 }, { x: k.x, z: k.z + 5 }]; k.k = 0; k.walk = 2; peds.push(k); maybeCrime(14, .22); }
    Snd.punch();
  } else if (c.type === 'poli' && !c.used) maybeCrime(16, .5);
  c.used = true; c.driver = 'player'; c.ai = null; c.chase = null; P.car = c; Snd.music(true); if (c.t.big) Radio.event('tanque');
  camIdle = 9;
  toast(c.t.name);
}
function exitCar(force) {
  const c = P.car; if (!c) return;
  const high = isAir(c) && c.y > 6, alt = c.y; if (!force && isAir(c) && c.y > 1 && !high) { toast('Baja al suelo o sube más para saltar'); return; }
  if (!force && !high && Math.abs(c.v) > 16) { toast('Frena antes de salir'); return; }
  c.driver = null; c.mesh.rotation.z = 0; P.car = null; Snd.music(false); Snd.engine(-1);
  let ok = false;
  for (const off of [2.4, -2.4, 3.6, -3.6]) {
    const p = { x: c.x + Math.cos(c.a) * off, z: c.z - Math.sin(c.a) * off };
    const q = { x: p.x, z: p.z };
    if (!collide(q, .5, 0)) { P.x = p.x; P.z = p.z; ok = true; break; }
  }
  if (!ok) { P.x = c.x; P.z = c.z; }
  if (c.type === 'lancha' && Math.abs(c.x - 60) < 16 && c.z < 336) { P.x = 60; P.z = clamp(c.z, 290, 320); }
  P.y = high ? alt : 0; P.vy = 0; P.air = high; P.a = c.a; if (high && !force) toast('¡Salto! El paracaídas se abre solo');
  if (taxi) { taxi = null; toast('Turno de taxi terminado'); }
}

function attack() {
  const w = WEAPONS[S.weapon];
  if (P.cool > 0) return;
  if (P.inside && (S.weapon === 'cohete' || S.weapon === 'granada')) { toast('¡Aquí dentro no!'); P.cool = 1; return; }
  P.cool = w.rate; P.aimT = .5;
  const targets = P.inside ? clerks.concat(cops, peds).filter(p => p.room === P.inside && !p.down) : outdoors();
  if (w.melee) {
    P.punch = .25;
    const t = targets.find(p => dist(p, P) < w.range && Math.abs(angDiff(Math.atan2(p.x - P.x, p.z - P.z), P.a)) < 1.3);
    Snd.punch(); if (t) knock(t, w.dmg, true, shotImp(P, t, S.weapon === 'bate' ? 3.4 : 2.2));
    return;
  }
  if (!S.ammo[S.weapon]) { toast('Sin munición. Ve a la armería'); S.weapon = 'punos'; return; }
  S.ammo[S.weapon]--; if (S.weapon !== 'granada') Snd.shot(S.weapon);
  if (S.weapon === 'cohete') {
    if (!(input.x || input.y)) P.a = camYaw;
    fireRocket(); return;
  }
  if (S.weapon === 'granada') {
    if (!(input.x || input.y)) P.a = camYaw; const t = lockOn(P.x, P.y, P.z, P.a, 26, .5, null); if (t) P.a = Math.atan2(t.x - P.x, t.z - P.z);
    shell({ x: P.x + Math.sin(P.a), y: P.y + 1.8, z: P.z + Math.cos(P.a), a: P.a, v: t ? clamp(dist(t, P) * .95, 4, 22) : 15, vy: 6, grav: 17, life: 1.5 }); return;
  }
  // apuntado automático
  let best = null, score = 1e9;
  const zoom = P.zoom, aim = P.car || zoom ? camYaw : input.x || input.y ? P.a : camYaw;
  for (const t of targets.concat(P.inside ? [] : cars.filter(c => !c.dead && c !== P.car))) {
    const d = dist(t, P); if (d > w.range) continue;
    const off = Math.abs(angDiff(Math.atan2(t.x - P.x, t.z - P.z), aim)); if (off > (zoom ? .09 : P.car ? 1.3 : .75)) continue;
    let s = d + off * 18; if (!t.t && !(t.cop || t.thug)) s += 6; if (t.t) s += 12;
    if (s < score && !blockedLine(P, t)) { score = s; best = t; }
  }
  if (best) P.a = Math.atan2(best.x - P.x, best.z - P.z); else P.a = aim;
  const end = best ? { x: best.x, y: (best.y || 0) + 1.2, z: best.z } : { x: P.x + Math.sin(P.a) * w.range, y: 1.4, z: P.z + Math.cos(P.a) * w.range };
  P.mesh.rotation.y = P.a; if (!P.car) animatePerson(P.mesh, T, P.speed, true); const mz = !P.car && !zoom && muzzle(P.gun, P, S.weapon); if (S.weapon === 'escopeta') for (let i = 0; i < 4; i++) tracer(mz || { x: P.x + Math.sin(P.a), y: P.y + 1.4, z: P.z + Math.cos(P.a) }, { x: end.x + rand(-.8, .8), y: end.y + rand(-.4, .4), z: end.z + rand(-.8, .8) });
  else tracer(mz || { x: P.x + Math.sin(P.a), y: P.y + 1.4, z: P.z + Math.cos(P.a) }, end);
  netSend({ k: 'shot', x: P.x, y: P.y + 1.4, z: P.z, X: end.x, Y: end.y, Z: end.z });
  if (best) { if (best.remote) netHit(best, w.dmg, shotImp(P, best, 2.8)); else if (best.rider) throwRider(best, shotImp(P, best, 3), true); else if (best.t) damageCar(best, w.dmg * .45, true); else knock(best, w.dmg, true, shotImp(P, best, S.weapon === 'escopeta' ? 6.5 : 2.8)); }
  panic(P.x, P.z, 30); crime(best && !best.thug ? 2 : 1);
  if (mission && mission.thugs) heat = Math.min(heat, 10);
}

let pressed = { c: false, d: false, a: false };
function updatePlayer(dt) {
  P.cool -= dt; P.invul -= dt; P.aimT = (P.aimT || 0) - dt;
  const cEdge = input.c && !pressed.c, dEdge = input.d && !pressed.d, aEdge = input.a && !pressed.a;
  pressed = { c: input.c, d: input.d, a: input.a };
  if (P.dead) { P.dead -= dt; P.speed = 0;
    if (P.rag) { P.x = (P.rag.p.hL.x + P.rag.p.sR.x) / 2; P.z = (P.rag.p.hL.z + P.rag.p.sR.z) / 2; P.y = Math.max(-.6, P.rag.p.hL.y - .5); camYaw += dt * .35; camPitch += (.62 - camPitch) * dt * 1.5; }
    else if (P.arrest) {   // de rodillas y manos a la nuca
      P.mesh.visible = true; P.mesh.position.set(P.x, (P.inside ? pisoDe(P.inside, P.x, P.z) : groundH(P.x, P.z)) - .45 * Math.min(1, (3 - P.dead) * 2), P.z); P.mesh.rotation.set(0, P.a, 0, 'YXZ'); holdWeapon(); animatePerson(P.mesh, 0, 0, false); handsUp(P.mesh, 0);
      const k = Math.min(1, (3 - P.dead) * 2), u = P.mesh.userData; u.kneeL.rotation.x = u.kneeR.rotation.x = k * 1.5; u.elbL.rotation.x = u.elbR.rotation.x = -1.7 * k;
    }
    if (P.dead <= 0) { P.dead = 0; respawn(); } return; }
  if (P.car) {
    const c = P.car; P.run = false; P.bWas = input.b;
    driveCar(c, dt);
    if (cEdge && (c.type === 'lancha' || isAir(c) || c.t.big)) toast('📻 ' + Snd.nextStation());
    if (dEdge && !isAir(c)) Snd.horn(), panic(c.x, c.z, 12);
    P.x = c.x; P.z = c.z; P.y = c.y; P.a = c.a; P.speed = Math.abs(c.v);
    P.mesh.visible = c.type === 'moto';
    if (c.type === 'moto') poseRider(P.mesh, c);
    Snd.engine(Math.abs(c.v), c.type);
    return;
  }
  if (P.stun > 0) {   // en el suelo; se levanta al final
    P.stun -= dt; P.speed = 0; const k = clamp(P.stun / .5, 0, 1);
    P.mesh.visible = true; P.mesh.position.set(P.x, (P.inside ? pisoDe(P.inside, P.x, P.z) : groundH(P.x, P.z)) + .16 * k, P.z); P.mesh.rotation.set(-Math.PI / 2 * k, P.a, 0, 'YXZ'); animatePerson(P.mesh, 0, 0, false);
    const u = P.mesh.userData; u.legL.rotation.x = -.7 * k; u.kneeL.rotation.x = 1.1 * k; u.armR.rotation.x = -.9 * k; u.elbL.rotation.x = -1.2 * k; return;
  }
  const swim = !P.inside && isWater(P.x, P.z);
  let jx = input.x, jy = input.y, m = Math.min(1, Math.hypot(jx, jy));
  // CORRER: mantener pulsado, o un toque para dejarlo puesto hasta que te pares
  if (input.b && !P.bWas) { P.bT = T; P.bOn = P.run; P.run = true; } else if (!input.b && P.bWas && (T - P.bT > .3 || P.bOn)) P.run = false; P.bWas = input.b;
  P.still = m < .12 ? (P.still || 0) + dt : 0; if (P.still > .6 && !input.b) P.run = false; const sprint = P.run;
  const sp = m < .12 ? 0 : swim ? (sprint ? 5 : 3.5) : sprint ? 10.5 : 5.6 * Math.max(.45, m);
  if (sp) {
    const vx = Math.sin(camYaw) * -jy - Math.cos(camYaw) * jx, vz = Math.cos(camYaw) * -jy + Math.sin(camYaw) * jx;
    const want = Math.atan2(vx, vz);
    P.a += angDiff(want, P.a) * Math.min(1, dt * 14);
    P.x += Math.sin(want) * sp * dt; P.z += Math.cos(want) * sp * dt;
  }
  P.speed = sp;
  if (cEdge && P.y === 0 && !swim) P.vy = moon ? 9 : 7.5;
  P.vy -= (moon ? 7 : 22) * dt; const dive = skydive(dt, cEdge); if (dive && !P.chute) { P.x += Math.sin(P.a) * 6 * dt; P.z += Math.cos(P.a) * 6 * dt; }
  if (P.y > 0 && P.y + P.vy * dt <= 0 && P.vy < -19 && !swim) hurt((-P.vy - 17) * 6); if (P.dead) return;
  P.y = Math.max(0, P.y + P.vy * dt); if (P.y === 0) P.vy = 0;
  if (P.inside && P.inside.paso) { collide(P, .4, P.y, P.inside.boxes); P.inside.paso(P); }
  else if (P.inside) {
    const r = P.inside;
    P.x = clamp(P.x, r.ox - r.W / 2 + .5, r.ox + r.W / 2 - .5); P.z = clamp(P.z, r.oz - r.D / 2 + .5, r.oz + r.D / 2 - .5);
    collide(P, .5, 0, r.boxes);
  } else {
    collide(P, .55, P.y);
    for (const c of cars) if (c.y < 1.5 && dist(c, P) < 2) { const d = dist(c, P) || 1; P.x += (P.x - c.x) / d * (2 - d); P.z += (P.z - c.z) / d * (2 - d); if (Math.abs(c.v) > 6 && c.driver) hurt(Math.abs(c.v) * .8, { x: Math.sin(c.a) * c.v * .75, y: 2.5, z: Math.cos(c.a) * c.v * .75, kind: 'car' }), c.v *= .3; if (P.dead) return; }
    P.x = clamp(P.x, WORLD.x0, WORLD.x1); P.z = clamp(P.z, WORLD.z0, WORLD.z1);
  }
  if (!input.a) P.noFire = false;
  const shop = aEdge && robbable();
  if (shop) startRob(shop);
  else if (input.a && !P.noFire && (S.weapon === 'metra' || S.weapon === 'fusil' || aEdge)) attack();
  if (dEdge) {
    const owned = Object.keys(WEAPONS).filter(k => k === 'punos' || S.ammo[k] > 0);
    P.aimT = 0;
    S.weapon = owned[(owned.indexOf(S.weapon) + 1) % owned.length];
    toast(WEAPONS[S.weapon].name);
  }
  P.mesh.visible = true;
  P.mesh.position.set(P.x, P.y + (swim ? -1.75 : P.inside ? pisoDe(P.inside, P.x, P.z) : groundH(P.x, P.z)), P.z);
  P.mesh.rotation.set(0, P.a, 0, 'YXZ');
  P.kick = Math.max(0, (P.kick || 0) - dt * 2.6); P.mesh.kick = P.kick; animatePerson(P.mesh, T, P.y > 0 ? 0 : sp, P.aimT > 0 && !WEAPONS[S.weapon].melee); updatePlayerPose(dt);
  updateHead(P.mesh, 1, P.aimT > 0 ? 'enfado' : S.hp < 30 ? 'cansado' : 'neutro', null, dt);
  holdWeapon(); if (P.chute) handsUp(P.mesh, 0);
  P.zoom = input.e && S.weapon === 'franco' && !P.inside; if (P.zoom) { P.a = camYaw; P.aimT = .1; }
  if (S.hp < 50 && T - (P.lastHurt || 0) > 8) S.hp = Math.min(50, S.hp + dt * 3);
  P.punch = (P.punch || 0) - dt; if (P.punch > 0) { P.mesh.userData.armR.rotation.x = -1.6; P.mesh.userData.elbR.rotation.x = -.1; }
  if (P.inside && P.inside.id === 'disco' && !sp) { const u = P.mesh.userData; u.armL.rotation.x = -2.5 + Math.sin(T * 8); u.armR.rotation.x = -2.5 - Math.sin(T * 8); P.mesh.rotation.y = P.a + Math.sin(T * 4); }
}

/* ---------- acción contextual ---------- */
function context() {
  if (P.dead) return null;
  if (P.car) {
    if (!taxi && P.car.type === 'taxi' && !mission && Math.abs(P.car.v) < 14) return { label: 'Trabajar de taxista', run: startTaxi, also: { label: 'Salir', run: () => exitCar() } };
    const t = places.find(p => p.drive && dist(p, P) < 7), man = clerks.find(c => !c.room);
    if (t && !man.down && T > man.robbed && Math.abs(P.car.v) < 8) return { label: 'Taller', run: () => openShop(t) };
    return { label: isAir(P.car) && P.car.y > 6 ? 'Saltar en paracaídas' : 'Salir', run: () => exitCar() };
  }
  if (P.stun > 0) return null;
  if (P.inside) {
    const r = P.inside; if (r.contexto) return r.contexto();
    if (P.z > r.oz + r.D / 2 - 2.2 && Math.abs(P.x - r.ox) < 2.5) return { label: 'Salir a la calle', run: leave };
    if (rob) return null;
    const near = r.id === 'casa' ? true : r.id === 'disco' ? P.z < 0 : P.z < 0 && Math.abs(P.x - r.ox) < 5 || (r.id === 'casino' && P.x > r.ox);
    const act = roomAction(r); if (act) return act; if (r.id === 'palacio' || r.id === 'catedral') return null;
    if (near) return { label: { taberna: 'La Chata', churros: 'Pedir', mercado: 'Comprar', prado: 'Taquilla', atocha: 'Billetes', tablao: 'Barra',  casa: 'Mi piso', armas: 'Comprar', burger: 'Pedir', ropa: 'Probarme ropa', banco: 'Ventanilla', casino: 'Apostar', disco: 'Pinchadiscos', hospital: 'Recepción', poli: 'Mostrador', coches: 'Comprar vehículo' }[r.id], run: () => talk(r.place) };
    return null;
  }
  const door = places.find(p => !p.drive && dist(p, P) < 3.2);
  if (door) return { label: 'Entrar: ' + door.name, run: () => enter(door) };
  const deal = nearDeal(); if (deal) return { label: 'En venta: ' + deal.name, run: () => offerDeal(deal) };
  const v = nearVecino(); if (v) return { label: 'Hablar: ' + CAST[v.id][0].split(',')[0], run: () => talkVecino(v) };
  const st = nearMetro(); if (st) return { label: 'Bajar al metro: ' + st.name, run: () => entraMetro(st) };
  if (nearArena()) return { label: 'Combate en el ruedo', run: openArena };
  const c = nearestCar(), p = nearPed();
  if (p && !(c && dist(c, P) < dist(p, P) + 1)) return { label: 'Hablar', ped: p, run: () => hablar(p) };
  if (c) return { label: c.driver ? 'Robar ' + c.t.name : 'Subir: ' + c.t.name, run: () => enterCar(c) };
  return null;
}
function enter(pl) {
  if (wanted > 2 && pl.id !== 'casa') { toast('¡La puerta está cerrada con tanta policía!'); return; }
  const r = interiors[pl.id]; r.place = pl; P.back = { x: pl.x + pl.nx, z: pl.z + pl.nz, a: Math.atan2(pl.nx, pl.nz) };
  save(); P.inside = r; P.x = r.ox; P.z = r.oz + r.D / 2 - 1.6; P.a = Math.PI; P.y = 0;
  camYaw = Math.PI; Snd.music(pl.id === 'disco' || pl.id === 'burger' || pl.id === 'ropa' || pl.id === 'tablao');
  toast(pl.name);
}
function leave() {
  for (const k of cops) if (k.room) { k.room = null; k.wait = rand(.8, 2); k.x = P.back.x + rand(-1, 1); k.z = P.back.z; }
  P.inside = null; P.x = P.back.x; P.z = P.back.z; P.a = camYaw = P.back.a; Snd.music(false);
}

/* ---------- trabajos y misiones ---------- */
const beacon = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, 30, 18, 1, true), new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: .35, side: THREE.DoubleSide, depthWrite: false }));
beacon.visible = false; scene.add(beacon);
const starter = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 7, 16, 1, true), new THREE.MeshBasicMaterial({ color: 0xc77dff, transparent: true, opacity: .45, side: THREE.DoubleSide, depthWrite: false }));
scene.add(starter);
const START = curbAt('SBE TRI', .72, 1, 2);   // junto a tu piso

function roadSpot(minD) { for (;;) { const e = pick(ROADS), p = laneAt(e, Math.random() < .5 ? 1 : -1, rand(12, Math.max(13, e.len - 12))); if (dist(p, P) > minD) return p; } }
function startTaxi() { taxi = { stage: 0, n: 0 }; nextFare(); }
function nextFare() { taxi.stage = 0; taxi.target = roadSpot(60); toast('Recoge al pasajero'); }
function updateTaxi() {
  if (!taxi || !P.car) return;
  const t = taxi.target;
  if (dist(P, t) < 5 && Math.abs(P.car.v) < 4) {
    if (taxi.stage === 0) { taxi.stage = 1; taxi.from = t; taxi.target = roadSpot(110); toast('«¡Deprisa, por favor!»'); }
    else { const pay = Math.round(40 + dist(taxi.from, t) * .5); taxi.n++; S.jobs++; earn(pay); toast(`Carrera ${taxi.n} completada\n+${pay} €`); save(); nextFare(); }
  }
}

const MISSIONS = [];      // se rellenan en historia.js
function startMission() {
  const d = MISSIONS[S.mission % MISSIONS.length], go = () => { mission = { d }; taxi = null; d.start(mission); toast(d.act ? d.act + '\n' + d.name : d.name, 3); };
  d.intro ? talkScene(d.intro, go) : go();
}
function failMission(why) {
  if (!mission) return;
  if (mission.d.end) mission.d.end(mission);
  if (mission.car && P.car !== mission.car && cars.includes(mission.car)) removeCar(mission.car);
  mission = null; if (why) { toast('Misión fallida\n' + why); Snd.fail(); }
}
function updateMission(dt) {
  starter.visible = !mission && !P.inside;
  if (starter.visible) {
    starter.position.set(START.x, 3.5, START.z); starter.rotation.y += dt;
    if (!P.car && !taxi && dist(P, START) < 2.5) { if (!P.onStart) { P.onStart = true; offerMission(); } } else if (dist(P, START) > 4) P.onStart = false;
    return;
  }
  if (!mission) return;
  const res = mission.d.update(mission, dt);
  if (res === true) finishMission(); else if (res) failMission(res);
}
function finishMission() {
    const m = mission, d = m.d, pay = d.pay; if (d.end) d.end(m);
    mission = null; if (d.side) { S.favors++; if (d.win) d.win(); } else S.mission++;
    earn(pay); Snd.win(); S.rep = Math.min(100, S.rep + 1);
    const msg = `${d.side ? 'ENCARGO COMPLETADO' : 'MISIÓN SUPERADA'}${pay ? `\n+${pay} €` : ''}` + (!d.side && S.mission === MISSIONS.length ? '\n¡La isla de Madrid es vuestra!' : ''), out = typeof d.outro === 'function' ? d.outro(m) : d.outro;
    const fin = () => { toast(msg, 4); save(); }; if (TEST.on && !m.forzada) marca(TEST.id); out ? talkScene(out, fin) : fin();
}
function target() { return mission ? mission.target : taxi ? taxi.target : waypoint; }

/* ---------- tiempo y cámara ---------- */
function updateSky(dt) {
  S.time = (S.time + dt / 25) % 24;       // un día dura 10 minutos
  const f = P.inside ? 0 : 26;
  updateGfx(scene, camera, S.time, T, P.x + Math.sin(camYaw) * f, P.z + Math.cos(camYaw) * f, !!P.inside);
  city.userData.foam.material.opacity = .32 + Math.sin(T * .8) * .12;
  if (P.inside && P.inside.dancers.length) {
    if (P.inside.tiles) P.inside.tiles.forEach((t, n) => t.material.color.setHSL(((n * .13 + Math.floor(T * 2) * .21) % 1), .8, .5));
    P.inside.dancers.forEach((d, n) => { d.rotation.y = Math.sin(T * 3 + n) * 1.5; d.position.y = (d.userData.y0 || 0) + Math.abs(Math.sin(T * 6 + n)) * (d.userData.y0 ? .06 : .25); const u = d.userData; u.armL.rotation.x = -2 + Math.sin(T * 7 + n); u.armR.rotation.x = -2 - Math.sin(T * 7 + n); });
  }
}
function updateCamera(dt) {
  if (input.camDrag || input.pitchDrag) camIdle = 0; else camIdle += dt;
  camYaw -= input.camDrag * .008; camPitch = clamp(camPitch + input.pitchDrag * .004, .08, 1.1);
  input.camDrag = input.pitchDrag = 0;
  const c = P.car, fov = P.zoom ? 18 : camera.aspect < 1 ? 74 : 62; if (Math.abs(camera.fov - fov) > .5) { camera.fov += (fov - camera.fov) * Math.min(1, dt * 10); camera.updateProjectionMatrix(); }
  if (P.zoom) { camera.position.set(P.x + Math.sin(camYaw) * .6 - Math.cos(camYaw) * .5, P.y + 1.95 + groundH(P.x, P.z), P.z + Math.cos(camYaw) * .6 + Math.sin(camYaw) * .5); camera.lookAt(P.x + Math.sin(camYaw) * 40, P.y + 1.5 - (camPitch - .3) * 26, P.z + Math.cos(camYaw) * 40); return; }
  if (P.inside && P.inside.camara) return P.inside.camara();
  if (camera.near !== .5) { camera.near = .5; camera.updateProjectionMatrix(); }
  if (P.inside) {
    const r = P.inside, portrait = camera.aspect < 1;
    const f = r.W > 18 ? .75 : .3, x = r.ox + (P.x - r.ox) * f, z = r.oz + (P.z - r.oz) * (r.D > 14 ? .7 : 0); let cx = x, cy = portrait ? 19 : 13, cz = z + (portrait ? 17 : 13), tx = x, ty = 0, tz = z;
    // al llegar con una ocurrencia, plano cercano de frente hasta que te muevas
    const k = VIDA.cerca = clamp((VIDA.cerca || 0) + (VIDA.v && VIDA.v.pose && P.pose === VIDA.v.pose ? 9 : -dt * 1.6), 0, 1);
    if (k) { const e = k * k * (3 - 2 * k), a = VIDA.v && VIDA.v.cam !== undefined ? VIDA.v.cam : P.a + .45, D = portrait ? 5.2 : 3.9, m = (p, q) => p + (q - p) * e; cx = m(cx, clamp(P.x + Math.sin(a) * D, r.ox - r.W / 2 + .4, r.ox + r.W / 2 - .4)); cz = m(cz, Math.max(P.z + Math.cos(a) * D, r.oz - r.D / 2 + .5)); cy = m(cy, 2.1); tx = m(tx, P.x); ty = m(ty, .95); tz = m(tz, P.z); }
    camera.position.set(cx, cy, cz); camera.lookAt(tx, ty, tz);
    return;
  }
  if (c && camIdle > 1.2 && Math.abs(c.v) > 1) camYaw += angDiff(c.a + (c.v < -3 ? Math.PI : 0), camYaw) * Math.min(1, dt * (c.t.plane ? 5 : c.t.big ? .8 : 3));
  let d = c ? (c.t.plane ? 19 + c.v * .05 : c.t.heli ? 18 : c.t.big ? 14 : 11 + Math.abs(c.v) * .08) : 7.5;
  if (camera.aspect < 1) d *= 1.4;
  const ty = P.y + (c ? 2 : 1.8);
  const dx = -Math.sin(camYaw) * Math.cos(camPitch), dz = -Math.cos(camYaw) * Math.cos(camPitch), dy = Math.sin(camPitch);
  // acercar la cámara si hay un edificio en medio
  for (let s = 1.5; s <= d; s += .5) {
    const x = P.x + dx * s, z = P.z + dz * s, y = ty + dy * s;
    if (near(x, z).some(o => y < o.h && o.big && inSolid(o, x, z, 1.3))) { d = Math.max(2, s - .6); break; }
  }
  camera.position.set(P.x + dx * d, Math.max(.6 + Math.max(0, groundH(P.x + dx * d, P.z + dz * d)), ty + dy * d), P.z + dz * d);
  camera.lookAt(P.x, ty, P.z);
}

/* ---------- bucle ---------- */
function update(dt) {
  T += dt; updateBubbles(dt);
  updatePlayer(dt); OUT = outdoors();
  for (const c of [...cars]) { if (c.ai && !c.dead) trafficAI(c, dt); moveCar(c, dt); }
  for (const c of [...cars]) if ((c.driver === 'npc' && !c.keep && dist(c, P) > 230) || (c.traffic && !c.driver && !c.used && !P.inside && dist(c, P) > 130)) removeCar(c);
  if (cars.filter(c => c.ai).length < Q().cars && Math.random() < dt * 2) spawnTraffic(true);
  if (T % 1 < dt) for (let i = peds.length - 1; i >= 0; i--) if (!peds[i].keep && !P.inside && dist(peds[i], P) > Q().pfar + 60) { scene.remove(peds[i].mesh); peds.splice(i, 1); }
  if (peds.length < Q().peds && Math.random() < dt * 2) spawnPed(true);
  updatePeds(dt); updateRags(dt); updateRob(dt); updatePolice(dt); updatePickups(dt); updateRockets(dt); updateGuns(dt); updateMission(dt); updateTaxi(); updateBase(dt); updateCopter(dt); updateDeals(dt); updateMate(dt); updateMetro(dt); updateVida(dt); updateVecinos(dt); updateFx(dt);
  updateCamera(dt); updateSky(dt);
  const t = target();
  beacon.visible = !!t && !P.inside;
  if (beacon.visible) { beacon.position.set(t.x, 15, t.z); beacon.rotation.y += dt; beacon.material.opacity = clamp(dist(P, t) / 60, .12, .4); }
  if (waypoint && !P.inside && dist(P, waypoint) < 7) { waypoint = null; toast('Has llegado'); }
}

const GARAGE = i => { const p = curbAt('SBE TRI', .28 + i * .09, 1, -1.6); return [p.x, p.z, p.along]; };
function parkedCars() {
  const put = (type, key, f, side, col) => { const p = curbAt(key, f, side, -1.5); spawnCar(type, p.x, p.z, p.along + (side > 0 ? 0 : Math.PI), col); };
  put('sedan', 'SBE TRI', .7, -1, '#3a86ff'); put('moto', 'SBE TRI', .6, -1, '#ff4fa3'); put('taxi', 'SOL CAN', .5, 1); put('deportivo', 'COL VEL', .6, -1, '#ffd166'); put('poli', 'TRI QUE', .62, 1); put('furgo', 'TIR LAV', .3, -1); put('moto', 'LAT PTO', .4, 1, '#06d6a0'); put('sedan', 'ATO RSE', .3, 1); put('moto', 'ALC RNE', .6, 1, '#ff8c42');
  spawnCar('lancha', 67, 312, 0, '#ffffff'); { const b = { x: 212, z: -330 }; spawnCar('heli', b.x + 40, b.z + 12, 0); }
  for (const [t, x, z, a, col] of PARKED2) spawnCar(t, x, z, a, col).keep = true;
  S.garage.forEach((type, i) => spawnCar(type, ...GARAGE(i), '#c77dff'));
}
function initGame(canvas) {
  initGfx(canvas); renderer = gfx.renderer;
  buildCity(); scene.add(city); indexSolids();
  ['casa', 'armas', 'burger', 'ropa', 'banco', 'casino', 'disco', 'hospital', 'poli', 'coches', 'taberna', 'churros', 'mercado', 'prado', 'palacio', 'catedral', 'atocha', 'tablao'].forEach((id, i) => buildInterior(id, i, scene));
  buildClerks(); buildPackages(); buildGunSpots(); buildDeals(); buildVecinos(); scene.add(chute, spot, hoop, ring); montaLuces();
}
function startGame() {
  const home = places.find(p => p.id === 'casa');
  P.x = S.x || home.x + home.nx; P.z = S.z || home.z + home.nz; P.a = camYaw = home ? Math.atan2(home.nx, home.nz) : 0;
  if (S.hp <= 0) S.hp = 100;
  dressPlayer(); parkedCars();
  for (let i = 0; i < Q().cars; i++) spawnTraffic(false);
  for (let i = 0; i < Q().peds; i++) spawnPed(false);
  started = true;
}
