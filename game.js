/* Lógica del juego: jugador, vehículos, tráfico, peatones, policía, misiones y locales */
'use strict';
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

const fresh = () => ({ money: 150, hp: 100, armor: 0, weapon: 'pistola', ammo: { pistola: 48, bate: 1 }, outfit: 0, outfits: [0], mission: 0, packages: [], garage: [], deals: [], x: 0, z: 0, time: 10, raceBest: 0, jobs: 0 });
let S = fresh();

const P = { x: 0, z: 0, y: 0, a: 0, vy: 0, car: null, inside: null, cool: 0, mesh: null, speed: 0, dead: 0, invul: 0 };
let cars = [], peds = [], cops = [], fx = [], pickups = [];
let wanted = 0, heat = 0, hidden = 0, T = 0, paused = true, started = false;
let camYaw = Math.PI, camPitch = .4, camIdle = 9;
let mission = null, waypoint = null, taxi = null;

/* ---------- guardado ---------- */
const KEY = 'puertoNeon1';
function save() {
  if (!started) return;
  if (!P.inside) { S.x = P.x; S.z = P.z; }
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* sin almacenamiento */ }
}
function load(data) {
  try { const d = data || JSON.parse(localStorage.getItem(KEY)); if (d) S = Object.assign(fresh(), d); } catch (e) { /* partida nueva */ }
}

/* ---------- colisiones ---------- */
let grid = [];
const cellKey = (i, j) => (i + 32) * 128 + j + 32, EMPTY = [];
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
    const cx = clamp(o.x, s.x0, s.x1), cz = clamp(o.z, s.z0, s.z1);
    let dx = o.x - cx, dz = o.z - cz, d = Math.hypot(dx, dz);
    if (d >= rad) continue;
    hit = true;
    if (d > 1e-4) { o.x += dx / d * (rad - d); o.z += dz / d * (rad - d); }
    else {
      const e = [o.x - s.x0, s.x1 - o.x, o.z - s.z0, s.z1 - o.z], m = e.indexOf(Math.min(...e));
      if (m === 0) o.x = s.x0 - rad; else if (m === 1) o.x = s.x1 + rad; else if (m === 2) o.z = s.z0 - rad; else o.z = s.z1 + rad;
    }
  }
  return hit;
}
function onPier(x, z) { return (Math.abs(x - 96) < 4.5 && z < BEACH_END + 34) || (Math.abs(x - 226) < 2.4 && z > 641 && z < 664); }
function isWater(x, z) { return z > BEACH_END && !onPier(x, z) && !(z > 600 && onIsland(x, z)); }
function blockedLine(a, b) {
  const n = Math.ceil(dist(a, b) / 3);
  for (let i = 1; i < n; i++) {
    const x = a.x + (b.x - a.x) * i / n, z = a.z + (b.z - a.z) * i / n;
    if (near(x, z).some(s => s.h > 2 && x > s.x0 && x < s.x1 && z > s.z0 && z < s.z1 && s.x1 - s.x0 > 2)) return true;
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
  m.scale.set(.07, .07, len); m.lookAt(b.x, b.y, b.z); scene.add(m);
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
function removeCar(c) { scene.remove(c.mesh); if (c.rider) scene.remove(c.rider); cars.splice(cars.indexOf(c), 1); }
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
  if (byPlayer) { crime(22); dropMoney(c.x, c.z, rand(10, 60) | 0); panic(c.x, c.z, 25); }
}
// caída del jugador yendo en moto
function fallOff(sp) { exitCar(true); hurt(sp * .9, { x: Math.sin(P.a) * sp * .6, y: 3, z: Math.cos(P.a) * sp * .6, kind: 'blast' }); if (!P.dead) { P.stun = 1.3; toast('¡Menuda caída!'); } }

// tráfico: va de cruce en cruce por su carril derecho
const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];
const lane = (i, j, d, along) => ({ x: i * CELL + DIRS[d][0] * along - DIRS[d][1] * 3.5, z: j * CELL + DIRS[d][1] * along + DIRS[d][0] * 3.5 });
function nextDir(i, j, d) {
  const opts = [0, 1, 2, 3].filter(k => k !== (d + 2) % 4 && i + DIRS[k][0] >= 0 && i + DIRS[k][0] <= N && j + DIRS[k][1] >= 0 && j + DIRS[k][1] <= N);
  return opts.includes(d) && Math.random() < .55 ? d : pick(opts);
}
function spawnTraffic(far) {
  for (let tries = 0; tries < 20; tries++) {
    const i = (Math.random() * (N + 1)) | 0, j = (Math.random() * (N + 1)) | 0, d = (Math.random() * 4) | 0;
    const ni = i + DIRS[d][0], nj = j + DIRS[d][1];
    if (ni < 0 || ni > N || nj < 0 || nj > N) continue;
    const p = lane(i, j, d, rand(14, 50));
    if (far && dist(p, P) < 70) continue;
    if (cars.some(c => dist(c, p) < 10)) continue;
    const c = spawnCar(Math.random() < .035 ? 'blindado' : pick(['sedan', 'sedan', 'sedan', 'taxi', 'furgo', 'deportivo', 'moto']), p.x, p.z, Math.atan2(DIRS[d][0], DIRS[d][1]));
    c.driver = 'npc'; c.traffic = true; if (c.type === 'moto') addRider(c); c.ai = { i: ni, j: nj, d, exit: false, stuck: 0 };
    return;
  }
}
function trafficAI(c, dt) {
  const ai = c.ai;
  let target = ai.exit ? lane(ai.i, ai.j, ai.d, 9) : lane(ai.i, ai.j, ai.d, -9);
  if (dist(c, target) < 3.5) {
    if (ai.exit) { ai.i += DIRS[ai.d][0]; ai.j += DIRS[ai.d][1]; ai.exit = false; }
    else { ai.d = nextDir(ai.i, ai.j, ai.d); ai.exit = true; }
    target = ai.exit ? lane(ai.i, ai.j, ai.d, 9) : lane(ai.i, ai.j, ai.d, -9);
  }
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
  if (c.hp <= 0 && !c.burn) { c.burn = 3.5; if (c === P.car) toast('¡El vehículo arde! ¡Sal!'); if (byPlayer) crime(20); }
}
function explode(c) {
  if (mission && mission.d.wreck) mission.d.wreck(mission);
  if (c.type === 'blindado') for (let i = 0; i < 6; i++) dropMoney(c.x + rand(-4, 4), c.z + rand(-4, 4), rand(120, 320) | 0);
  c.dead = 14; c.burn = 0; c.v = 0; c.ai = null; Snd.boom();
  burst(c.x, c.y + 1.5, c.z, ['#ff5400', '#ffbd00', '#fff', '#333'], 45, 13, .9);
  c.mesh.userData.fx.forEach(o => { o.visible = false; });
  c.mesh.traverse(o => { if (o.isMesh && o.material !== blobMat) o.material = M(charred); });
  if (c.rider) throwRider(c, blastImp(c, { x: c.x + rand(-1, 1), z: c.z + rand(-1, 1) }), true);
  if (P.car === c) { exitCar(true); hurt(70, blastImp(c, P)); }
  else if (!P.inside && dist(c, P) < 8) hurt(45, blastImp(c, P));
  for (const p of outdoors()) if (!p.down && dist(c, p) < 8) knock(p, 100, true, blastImp(c, p));
}

function driveCar(c, dt) {
  const t = c.t, sick = c.burn ? .55 : 1;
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
    if (gas) c.v += (c.v < 0 ? 30 : t.acc * (1 - Math.max(0, c.v) / (t.max * sick) * .75)) * dt;
    else if (brake) c.v -= (c.v > 0 ? 34 : t.acc * .7) * dt;
    else c.v -= c.v * .7 * dt;
    c.v = clamp(c.v, -10, t.max * sick);
    const hand = input.c && c.type !== 'lancha';
    if (hand) c.v -= c.v * 1.3 * dt;
    const grip = t.big ? .55 : clamp(Math.abs(c.v) / 9, 0, 1) * (1 - Math.abs(c.v) / t.max * .35);
    c.a -= input.x * t.turn * grip * Math.sign(c.v || 1) * (hand ? 1.7 : 1) * dt;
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
  else if (c.hp < c.t.hp * .4 && Math.random() < .15) particle(c.x + Math.sin(c.a) * 1.8, c.y + 1.5, c.z + Math.cos(c.a) * 1.8, '#888', rand(.3, .7), 0, 3, 0, .8);
  if (!c.driver && !c.ai) { c.v -= c.v * 2 * dt; if (isAir(c) && c.y > 0) { const hi = c.y > 5; c.vy = Math.max(-26, (c.vy || 0) - 12 * dt); c.y = Math.max(0, c.y + c.vy * dt); if (c.y <= 0) { if (hi || c.vy < -9) wreck(c); c.vy = 0; } } }
  const ox = c.x, oz = c.z;
  const hv = c.t.plane ? c.v * Math.cos(c.pitch || 0) : c.v; c.x += Math.sin(c.a) * hv * dt; c.z += Math.cos(c.a) * hv * dt;
  let hit = false;
  if (c.type === 'lancha') {
    c.x = clamp(c.x, WORLD.x0, WORLD.x1); c.z = clamp(c.z, -999, SEA_END - 6);
    if (c.z < BEACH_END + 2 || (Math.abs(c.x - 96) < 6 && c.z < BEACH_END + 36) || Math.hypot(c.x - ISLAND.x, c.z - ISLAND.z) < ISLAND.r + 3) { c.x = ox; c.z = oz; hit = true; }
  } else {
    const rad = c.type === 'moto' ? .8 : c.t.air ? 2 : c.t.big ? 1.9 : 1.35, f = c.type === 'moto' ? .8 : c.t.big ? 1.8 : 1.4;
    for (const off of [f, -f]) {
      const p = { x: c.x + Math.sin(c.a) * off, z: c.z + Math.cos(c.a) * off }, px = p.x, pz = p.z;
      if (collide(p, rad, c.y + .3)) { c.x += p.x - px; c.z += p.z - pz; hit = true; }
    }
    c.x = clamp(c.x, WORLD.x0, WORLD.x1); c.z = clamp(c.z, WORLD.z0, c.t.air && (c.y > 2 || onIsland(c.x, c.z)) ? SEA_END : BEACH_END - 1.5);
    if (c.t.heli && c.y <= 0 && isWater(c.x, c.z)) { wreck(c); }
    if (!c.t.air) {      // rampas y saltos
      const f = rampH(c.x, c.z);
      if (f - c.y > 1.1) { c.x = ox; c.z = oz; c.v *= -.3; }
      else if (c.y > f + .06) { c.vy -= (moon ? 7 : 20) * dt; c.y += c.vy * dt; c.airT += dt; if (c.y <= f) { c.y = f; stunt(c, c.airT); if (c.vy < -13 && c === P.car) { Snd.crash(.3); damageCar(c, (-c.vy - 13) * 2); } c.vy = 0; c.airT = 0; } }
      else { c.vy = clamp((f - (c.fl || 0)) / dt, 0, 15); c.y = f; c.airT = 0; }
      c.fl = f; const tilt = c.airT || f ? -Math.atan2(c.vy, Math.max(6, Math.abs(c.v))) * Math.sign(c.v || 1) : 0; if (c.type !== 'lancha') c.mesh.rotation.x += (tilt - c.mesh.rotation.x) * Math.min(1, dt * 9);
    }
  }
  if (hit && c.t.plane && Math.abs(c.v) > 14) { wreck(c); return; }
  if (hit) {
    const sp = Math.abs(c.v);
    if (sp > 9) { Snd.crash(sp / 40); if (!c.ai) damageCar(c, (sp - 9) * 1.1); burst(c.x, c.y + 1, c.z, ['#ffd166', '#fff'], 6, 5, .2); }
    if (c === P.car && c.type === 'moto' && sp > 17) { c.v *= -.1; fallOff(sp); }
    else if (!c.t.air) c.v *= -.25; else c.v *= .5;
  }
  // choques entre vehículos
  for (const o of cars) {
    if (o === c || Math.abs(o.y - c.y) > 2.5) continue;
    const dx = c.x - o.x, dz = c.z - o.z, d = Math.hypot(dx, dz), min = c.type === 'moto' || o.type === 'moto' ? 2.2 : c.t.big || o.t.big ? 3.7 : 3;
    if (d >= min || d < .001) continue;
    const push = (min - d) / 2, kc = c.t.big && !o.t.big ? .15 : o.t.big && !c.t.big ? 1.85 : 1;
    c.x += dx / d * push * kc; c.z += dz / d * push * kc; o.x -= dx / d * push * (2 - kc); o.z -= dz / d * push * (2 - kc);
    if (c.t.big && !o.t.big && !o.dead && Math.abs(c.v) > 3 && !o.flat) { o.flat = true; o.mesh.scale.y = .5; Snd.crash(.6); damageCar(o, 999, c === P.car); if (o.rider) throwRider(o, blastImp(c, o), true); }
    const sp = Math.abs(c.v - o.v * Math.cos(c.a - o.a));
    if (sp > 8 && (c === P.car || o === P.car)) {
      Snd.crash(sp / 40); damageCar(c, sp * .4); damageCar(o, sp * .6, true);
      if (o.type === 'poli' || c.type === 'poli') crime(10);
      for (const m of [c, o]) if (m.rider && sp > 9) { const w = m === c ? o : c; throwRider(m, { x: Math.sin(w.a) * w.v * .7, y: 3.2, z: Math.cos(w.a) * w.v * .7, kind: 'car' }, true); }
      o.v = c.v * .5; c.v *= .35; if (o.ai) o.ai.stuck = 0;
      const mine = P.car; if (mine && mine.type === 'moto' && sp > 17) fallOff(sp);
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
const PED_COLORS = ['#ff8fab', '#90dbf4', '#fbf8cc', '#b9fbc0', '#cfbaf0', '#f4a261', '#ffffff', '#4361ee'];
function makeNPC(x, z, shirt, pants) {
  const mesh = makePerson(shirt, pants); scene.add(mesh); mesh.position.set(x, 0, z);
  return { x, z, a: 0, mesh, hp: 60, down: 0, flee: 0, cool: rand(.5, 1.5), speed: 0, phase: rand(0, 9) };
}
function spawnPed(far) {
  for (let tries = 0; tries < 10; tries++) {
    const i = (Math.random() * N) | 0, j = (Math.random() * N) | 0;
    const x0 = i * CELL + ROAD + 1.6, x1 = (i + 1) * CELL - ROAD - 1.6, z0 = j * CELL + ROAD + 1.6, z1 = (j + 1) * CELL - ROAD - 1.6;
    const loop = [{ x: x0, z: z0 }, { x: x1, z: z0 }, { x: x1, z: z1 }, { x: x0, z: z1 }];
    if (Math.random() < .5) loop.reverse();
    const k = (Math.random() * 4) | 0, a = loop[k], b = loop[(k + 1) % 4], t = Math.random();
    const x = a.x + (b.x - a.x) * t, z = a.z + (b.z - a.z) * t;
    if (far && Math.hypot(x - P.x, z - P.z) < 55) continue;
    const p = makeNPC(x, z, pick(PED_COLORS), pick(['#333', '#1d3557', '#6b705c', '#ddd']));
    p.loop = loop; p.k = (k + 1) % 4; p.walk = rand(1.6, 2.6); peds.push(p); return;
  }
}
function walkTo(p, tx, tz, sp, dt) {
  p.a = Math.atan2(tx - p.x, tz - p.z); p.speed = sp;
  p.x += Math.sin(p.a) * sp * dt; p.z += Math.cos(p.a) * sp * dt;
}
function placeNPC(p, dt) {
  const vis = p.mesh.visible = dist(p, P) < Q().pfar; if (!vis) return;
  p.mesh.position.set(p.x, p.room ? 0 : groundH(p.x, p.z), p.z); p.mesh.rotation.set(0, p.a, 0, 'YXZ');
  animatePerson(p.mesh, T + p.phase, p.speed, p.aim); flinch(p, dt || 0);
}
// encogerse al recibir un golpe sin caer
function flinch(p, dt) {
  if (!(p.hitT > 0)) return;
  p.hitT -= dt; const k = Math.sin(clamp(p.hitT / .4, 0, 1) * Math.PI), u = p.mesh.userData;
  u.torso.rotation.x = k * .35; u.armL.rotation.x = -k * 1.1; u.elbL.rotation.x = -k * 1.6; if (!p.aim) { u.armR.rotation.x = -k * .9; u.elbR.rotation.x = -k * 1.7; }
}
function updatePeds(dt) {
  for (let i = peds.length - 1; i >= 0; i--) {
    const p = peds[i];
    if (p.thug) {
      const d = dist(p, P);
      if (p.gun) {      // pistoleros
        const see = !P.inside && !P.dead && d < 42 && P.y < 30 && !blockedLine(p, P); p.aim = see && d < 28; p.speed = 0; p.cool -= dt;
        if (see && d > (p.boss ? 14 : 9)) walkTo(p, P.x, P.z, 4.6, dt); else if (see) p.a = Math.atan2(P.x - p.x, P.z - p.z);
        if (p.aim && p.cool <= 0) { p.cool = p.boss ? .45 : rand(1, 1.8); Snd.shot(); tracer({ x: p.x, y: 1.4, z: p.z }, { x: P.x + rand(-1, 1), y: P.y + 1.2, z: P.z + rand(-1, 1) }); if (Math.random() < .42) P.car ? damageCar(P.car, 6) : hurt(6, shotImp(p, P, 2.6)); }
      } else if (!P.inside && d < 40) {
        if (d > 1.8) walkTo(p, P.x, P.z, 4.4, dt);
        else { p.speed = 0; p.a = Math.atan2(P.x - p.x, P.z - p.z); p.cool -= dt; if (p.cool <= 0 && !P.car) { p.cool = 1.1; hurt(9); Snd.punch(); } }
      } else p.speed = 0;
    } else if (p.flee > 0) {
      p.flee -= dt; walkTo(p, p.x * 2 - P.x, p.z * 2 - P.z, p.hp < 35 ? 3 : 6.5, dt);
    } else {
      const t = p.loop[p.k];
      walkTo(p, t.x, t.z, p.walk, dt);
      if (Math.hypot(t.x - p.x, t.z - p.z) < .8) p.k = (p.k + 1) % 4;
    }
    collide(p, .5, 0); if (isWater(p.x, p.z)) p.z = BEACH_END - 1;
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
  if (imp.kind !== 'blast') for (let i = 0; i < 5; i++) particle(p.x, 1.35, p.z, '#5e0a0a', rand(.05, .11), imp.x * .3 + rand(-1, 1), rand(0, 1.6), imp.z * .3 + rand(-1, 1), rand(.25, .5), 9);
  if (p.hp <= 0) {
    p.down = T || .01; p.aim = false;
    // el cuerpo pasa a la física y deja de ser peatón, policía o dependiente
    startRag(p.mesh, imp, { vx: Math.sin(p.a) * p.speed || 0, vz: Math.cos(p.a) * p.speed || 0, room: p.room });
    for (const l of [peds, cops]) if (l.includes(p)) l.splice(l.indexOf(p), 1);
    if (!p.cop && !p.clerk && byPlayer) dropMoney(p.x + 1, p.z, p.thug ? 60 : rand(8, 45) | 0);
    if (byPlayer && !p.thug) crime(p.cop ? 45 : 22);
  } else if (byPlayer && !p.cop && !p.thug) { p.flee = 6; p.scared = true; crime(8); }
}
function panic(x, z, r) { for (const p of peds) if (!p.thug && Math.hypot(p.x - x, p.z - z) < r) p.flee = rand(4, 8); }

/* ---------- objetos ---------- */
function dropMoney(x, z, amount) {
  const m = new THREE.Mesh(unitBox, glow('#4ade80')); m.scale.set(.8, .35, .5); m.position.set(x, .8, z); scene.add(m);
  pickups.push({ x, z, m, amount, life: 25 });
}
const PKG_SPOTS = [[20, 20], [52, 350], [364, 20], [180, 210], [230, 414], [345, 225], [12, 190], [96, 456], [300, 96], [160, 32]];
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
    if (got) { earn(p.amount); toast('+$' + p.amount); }
    if (got || p.life <= 0) { scene.remove(p.m); pickups.splice(i, 1); }
  }
  for (const k of pkgs) {
    k.m.visible = !S.packages.includes(k.i); k.m.rotation.y += dt * 2;
    if (k.m.visible && !P.inside && dist(k, P) < 2.8 && P.y < 4) {
      S.packages.push(k.i); earn(100);
      toast(`Flamenco de cristal ${S.packages.length}/${PKG_SPOTS.length}\n+$100`);
      if (S.packages.length === PKG_SPOTS.length) { earn(3000); toast('¡Colección completa! +$3000'); }
      save();
    }
  }
}
function earn(n) { S.money += n; if (n > 0) Snd.coin(); }

/* ---------- policía ---------- */
function crime(n) {
  heat = Math.min(100, heat + n); hidden = 0;
  const w = Math.min(5, Math.floor(heat / 20) + (heat >= 8 ? 1 : 0));
  if (w > wanted) { wanted = w; toast('★ Te busca la policía'); }
}
function clearWanted() {
  wanted = 0; heat = 0; hidden = 0;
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
  if (!wanted) { heat = Math.max(0, heat - dt * .5); Snd.siren(0); return; }
  // si estás en un local, la policía acude a la puerta
  const W = P.inside ? P.back : P, pc = P.car, home = P.inside && P.inside.id === 'casa';
  const stopped = pc && pc.y < 1 && pc.type !== 'lancha' && !pc.t.big && !pc.t.air && Math.abs(pc.v) < 5, reach = !pc || stopped;
  const active = cars.filter(c => c.chase && !c.dead && (c.driver === 'cop' || cops.some(k => k.car === c)));
  if (!inCity(W.x, W.z)) {      // fuera de la ciudad llegan campo a través
    if (active.length < Math.min(wanted, 3) && !home && !inBase(W.x, W.z) && Math.random() < dt * .4) {
      const a = rand(0, 6.28), p = { x: W.x + Math.sin(a) * 85, z: W.z + Math.cos(a) * 85 };
      if (p.x > WORLD.x0 && p.x < WORLD.x1 && p.z > WORLD.z0 && p.z < BEACH_END - 4 && !collide(Object.assign({}, p), 3, 0)) { const c = spawnCar('poli', p.x, p.z, Math.atan2(W.x - p.x, W.z - p.z)); c.driver = 'cop'; c.chase = { back: 0 }; }
    }
  } else if (active.length < Math.min(wanted, 4) && !home && Math.random() < dt * .7) {
    const i = clamp(Math.round(W.x / CELL) + (pick([-1, 1]) * (1 + (Math.random() * 2 | 0))), 0, N);
    const j = clamp(Math.round(W.z / CELL) + (pick([-1, 0, 1])), 0, N);
    const p = { x: i * CELL, z: j * CELL };
    if (dist(p, W) > 45 && !cars.some(c => dist(c, p) < 6)) { const c = spawnCar(wanted > 4 && Math.random() < .5 ? 'jeep' : 'poli', p.x, p.z, Math.atan2(W.x - p.x, W.z - p.z), wanted > 4 ? '#5f6b45' : undefined); c.driver = 'cop'; c.chase = { back: 0 }; }
  }
  let nearest = 999, seen = !!rob;
  for (const c of [...cars]) {
    if (!c.chase || c.dead || c === pc) continue;
    const d = dist(c, W); nearest = Math.min(nearest, d);
    if (d > 200) { removeCar(c); continue; }
    const blind = blockedLine(c, W);
    if (d < 55 && !home && !blind) seen = true;
    if (c.driver !== 'cop') continue;
    // apunta al jugador, o al cruce más cercano si hay edificios en medio
    let t = W;
    if (blind && inCity(c.x, c.z)) {
      const i = Math.round(c.x / CELL), j = Math.round(c.z / CELL);
      let best = 1e9;
      for (const [di, dj] of DIRS) {
        const n = { x: (i + di) * CELL, z: (j + dj) * CELL };
        if (i + di < 0 || i + di > N || j + dj < 0 || j + dj > N) continue;
        const s = dist(n, W) + (dist(c, n) < 8 ? 200 : 0); if (s < best) { best = s; t = n; }
      }
      if (Math.abs(c.x - i * CELL) > 6 && Math.abs(c.z - j * CELL) > 6) t = { x: i * CELL, z: j * CELL };
    }
    const diff = angDiff(Math.atan2(t.x - c.x, t.z - c.z), c.a), halt = reach && !home && d < (pc ? 13 : 15) && !blind;
    if (halt) { c.v += clamp(-c.v, -34 * dt, 34 * dt); if (Math.abs(c.v) < 3 && cops.length < wanted + 3) getOut(c); }
    else if (c.chase.back > 0) { c.chase.back -= dt; c.v = -7; c.a -= Math.sign(diff) * 1.4 * dt; }
    else {
      c.a += clamp(diff, -2.4 * dt, 2.4 * dt);
      const goal = Math.abs(diff) > .8 ? 9 : 15 + wanted * 3;
      c.v += clamp(goal - c.v, -30 * dt, 14 * dt);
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
    if (k.room) { const r = k.room; k.x = clamp(k.x, r.ox - r.W / 2 + .5, r.ox + r.W / 2 - .5); k.z = clamp(k.z, r.oz - r.D / 2 + .5, r.oz + r.D / 2 - .5); collide(k, .5, 0, r.boxes); }
    else collide(k, .5, 0);
    for (const o of cops) if (o !== k && o.room === k.room) { const e = dist(o, k); if (e < 1 && e > .01) { k.x += (k.x - o.x) / e * (1 - e) * .5; k.z += (k.z - o.z) / e * (1 - e) * .5; } }
    k.cool -= dt;
    if (k.aim && k.cool <= 0) {
      face(P); k.cool = rand(1, 1.9) - wanted * .1; Snd.shot();
      tracer({ x: k.x, y: 1.4, z: k.z }, { x: P.x + rand(-1, 1), y: P.y + 1.2, z: P.z + rand(-1, 1) });
      if (Math.random() < .5) { if (pc && P.car) damageCar(pc, 6); else hurt((k.soldier ? 3 : 5) + wanted, shotImp(k, P, 2.8)); }
      if (P.dead) return;
    }
    if (same && !P.dead && P.y < 2 && d < 1.7 && !P.car && P.speed < 4) { k.hold += dt; if (k.hold > 1.3) { face(P); placeNPC(k, dt); busted(); return; } }
    else k.hold = Math.min(k.hold, 0);
    placeNPC(k, dt);
  }
  hidden = seen ? 0 : hidden + dt;
  if (hidden > 9 + wanted * 3) { clearWanted(); toast('Has despistado a la policía'); }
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
function weaponModel(k) {
  if (k === 'punos') return null;
  const g = new THREE.Group();
  if (k === 'bate') { bx(g, 0, -.1, .25, .11, .11, .5, '#6b4a2b'); bx(g, 0, -.1, .85, .2, .2, .75, '#d9a066'); }
  else if (k === 'pistola') { bx(g, 0, -.22, .08, .14, .5, .16, '#22222a'); bx(g, 0, -.05, -.06, .12, .18, .14, '#444'); }
  else if (k === 'escopeta') { bx(g, 0, -.45, .08, .14, 1.1, .14, '#33333c'); bx(g, 0, -.3, .02, .18, .4, .18, '#8a5a36'); bx(g, 0, .2, .02, .16, .4, .22, '#8a5a36'); }
  else if (k === 'fusil') { bx(g, 0, -.45, .08, .13, 1.15, .16, '#26282a'); bx(g, 0, -.3, -.16, .1, .16, .4, '#1a1b1c'); bx(g, 0, .2, .02, .12, .4, .2, '#4a4f3c'); }
  else if (k === 'franco') { bx(g, 0, -.6, .08, .1, 1.6, .12, '#26282a'); bx(g, 0, .2, .02, .14, .5, .22, '#6b4a2b'); bx(g, 0, -.2, .24, .1, .5, .1, '#111'); }
  else if (k === 'granada') { bx(g, 0, -.06, .02, .17, .22, .17, '#3c4a2c'); bx(g, 0, .08, .02, .07, .1, .07, '#c9c4b8'); }
  else if (k === 'metra') { bx(g, 0, -.3, .08, .18, .7, .2, '#2b2b33'); bx(g, 0, -.3, -.14, .12, .14, .36, '#111'); }
  else { bx(g, 0, -.2, .18, .36, 1.6, .36, '#4f6b3a'); bx(g, 0, -1.05, .18, .46, .2, .46, '#222'); bx(g, 0, -1.2, .18, .22, .16, .22, '#e63946'); }
  return g;
}
const rockets = [];
function blastFx(x, y, z) { Snd.boom(); burst(x, y, z, ['#ff5400', '#ffbd00', '#fff', '#444'], gfx.flat ? 16 : 40, 12, .8); }
function boom(x, y, z, R) {
  blastFx(x, y, z); R = R || 7; netSend({ k: 'boom', x, y, z });
  for (const p of outdoors()) if (!p.remote && y < 6 && Math.hypot(p.x - x, p.z - z) < R) knock(p, 250, true, blastImp({ x, z }, p));
  for (const c of cars) if (!c.dead && Math.hypot(c.x - x, c.z - z) < R - 1 && Math.abs(c.y + 1 - y) < 5) damageCar(c, 250, true);
  if (!P.inside && !P.car && Math.hypot(P.x - x, P.y - y, P.z - z) < 5) hurt(40, blastImp({ x, z }, P));
  panic(x, z, 45); crime(20);
}
function fireRocket() {
  const t = lockOn(P.x, P.y, P.z, P.a, 70, .2, null), d = t ? dist(t, P) : 60; if (t) P.a = Math.atan2(t.x - P.x, t.z - P.z);
  shell({ x: P.x + Math.sin(P.a) * 1.5, y: P.y + 1.6, z: P.z + Math.cos(P.a) * 1.5, a: P.a, v: 48, vy: t ? ((t.y || 0) + 1 - P.y - 1.6) / d * 48 : 0, life: 2 });
}

/* armas tiradas por la ciudad: reaparecen al minuto */
const GUN_SPOTS = [['cohete', 270, 668], ['franco', 560, 208], ['fusil', 664, 122], ['granada', -190, 124],['bate', 100, 318], ['pistola', 160, 186], ['escopeta', 40, 125], ['metra', 230, 317], ['cohete', 352, 52], ['escopeta', 310, 414]];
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
  const o = OUTFITS[S.outfit];
  P.mesh = makePerson(o.shirt, o.pants, '#2b1b12'); scene.add(P.mesh);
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
  P.arrest = arrest; P.dead = arrest ? 3 : 2.3; P.stun = 0; S.hp = 0; Snd.fail(); toast(`${title}\n-$${cost}`, 4);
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
  P.x = pl.x; P.z = pl.z + 2; P.y = 0; P.a = 0; camYaw = Math.PI; camPitch = .4;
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
    if (cop) crime(35); else { k.flee = 8; k.loop = [{ x: k.x, z: k.z }, { x: k.x + 5, z: k.z }, { x: k.x + 5, z: k.z + 5 }, { x: k.x, z: k.z + 5 }]; k.k = 0; k.walk = 2; peds.push(k); crime(14); }
    Snd.punch();
  } else if (c.type === 'poli' && !c.used) crime(20);
  c.used = true; c.driver = 'player'; c.ai = null; c.chase = null; P.car = c; Snd.music(true);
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
  if (c.type === 'lancha' && Math.abs(c.x - 96) < 16 && c.z < BEACH_END + 42) { P.x = 96; P.z = Math.min(c.z, BEACH_END + 32); }
  P.y = high ? alt : 0; P.vy = 0; P.air = high; P.a = c.a; if (high && !force) toast('¡Salto! El paracaídas se abre solo');
  if (taxi) { taxi = null; toast('Turno de taxi terminado'); }
}

function attack() {
  const w = WEAPONS[S.weapon];
  if (P.cool > 0) return;
  if (P.inside && (S.weapon === 'cohete' || S.weapon === 'granada')) { toast('¡Aquí dentro no!'); P.cool = 1; return; }
  P.cool = w.rate; P.aimT = .5;
  const targets = P.inside ? clerks.concat(cops).filter(p => p.room === P.inside && !p.down) : outdoors();
  if (w.melee) {
    P.punch = .25;
    const t = targets.find(p => dist(p, P) < w.range && Math.abs(angDiff(Math.atan2(p.x - P.x, p.z - P.z), P.a)) < 1.3);
    Snd.punch(); if (t) knock(t, w.dmg, true, shotImp(P, t, S.weapon === 'bate' ? 3.4 : 2.2));
    return;
  }
  if (!S.ammo[S.weapon]) { toast('Sin munición. Ve a la armería'); S.weapon = 'punos'; return; }
  S.ammo[S.weapon]--; Snd.shot();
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
  tracer({ x: P.x + Math.sin(P.a), y: P.y + 1.4, z: P.z + Math.cos(P.a) }, end);
  netSend({ k: 'shot', x: P.x, y: P.y + 1.4, z: P.z, X: end.x, Y: end.y, Z: end.z });
  if (best) { if (best.remote) netHit(best, w.dmg, shotImp(P, best, 2.8)); else if (best.rider) throwRider(best, shotImp(P, best, 3), true); else if (best.t) damageCar(best, w.dmg * .45, true); else knock(best, w.dmg, true, shotImp(P, best, S.weapon === 'escopeta' ? 6.5 : 2.8)); }
  panic(P.x, P.z, 30); crime(best && !best.thug ? 6 : 2);
  if (mission && mission.thugs) heat = Math.min(heat, 7);
}

let pressed = { c: false, d: false, a: false };
function updatePlayer(dt) {
  P.cool -= dt; P.invul -= dt; P.aimT = (P.aimT || 0) - dt;
  const cEdge = input.c && !pressed.c, dEdge = input.d && !pressed.d, aEdge = input.a && !pressed.a;
  pressed = { c: input.c, d: input.d, a: input.a };
  if (P.dead) { P.dead -= dt; P.speed = 0;
    if (P.rag) { P.x = (P.rag.p.hL.x + P.rag.p.sR.x) / 2; P.z = (P.rag.p.hL.z + P.rag.p.sR.z) / 2; P.y = Math.max(-.6, P.rag.p.hL.y - .5); camYaw += dt * .35; camPitch += (.62 - camPitch) * dt * 1.5; }
    else if (P.arrest) {   // de rodillas y manos a la nuca
      P.mesh.visible = true; P.mesh.position.set(P.x, (P.inside ? 0 : groundH(P.x, P.z)) - .45 * Math.min(1, (3 - P.dead) * 2), P.z); P.mesh.rotation.set(0, P.a, 0, 'YXZ'); holdWeapon(); animatePerson(P.mesh, 0, 0, false); handsUp(P.mesh, 0);
      const k = Math.min(1, (3 - P.dead) * 2), u = P.mesh.userData; u.kneeL.rotation.x = u.kneeR.rotation.x = k * 1.5; u.elbL.rotation.x = u.elbR.rotation.x = -1.7 * k;
    }
    if (P.dead <= 0) { P.dead = 0; respawn(); } return; }
  if (P.car) {
    const c = P.car;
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
    P.mesh.visible = true; P.mesh.position.set(P.x, groundH(P.x, P.z) + .16 * k, P.z); P.mesh.rotation.set(-Math.PI / 2 * k, P.a, 0, 'YXZ'); animatePerson(P.mesh, 0, 0, false);
    const u = P.mesh.userData; u.legL.rotation.x = -.7 * k; u.kneeL.rotation.x = 1.1 * k; u.armR.rotation.x = -.9 * k; u.elbL.rotation.x = -1.2 * k; return;
  }
  const swim = !P.inside && isWater(P.x, P.z);
  let jx = input.x, jy = input.y, m = Math.min(1, Math.hypot(jx, jy));
  const sprint = input.b || m > .95;
  const sp = m < .12 ? 0 : (swim ? 3.5 : sprint ? 10 : 5.5 * Math.max(.5, m));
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
  if (P.inside) {
    const r = P.inside;
    P.x = clamp(P.x, r.ox - r.W / 2 + .5, r.ox + r.W / 2 - .5); P.z = clamp(P.z, r.oz - r.D / 2 + .5, r.oz + r.D / 2 - .5);
    collide(P, .5, 0, r.boxes);
  } else {
    collide(P, .55, P.y);
    for (const c of cars) if (c.y < 1.5 && dist(c, P) < 2) { const d = dist(c, P) || 1; P.x += (P.x - c.x) / d * (2 - d); P.z += (P.z - c.z) / d * (2 - d); if (Math.abs(c.v) > 6 && c.driver) hurt(Math.abs(c.v) * .8, { x: Math.sin(c.a) * c.v * .75, y: 2.5, z: Math.cos(c.a) * c.v * .75, kind: 'car' }), c.v *= .3; if (P.dead) return; }
    P.x = clamp(P.x, WORLD.x0, WORLD.x1); P.z = clamp(P.z, WORLD.z0, SEA_END - 4);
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
  P.mesh.position.set(P.x, P.y + (swim ? -1.75 : P.inside ? 0 : groundH(P.x, P.z)), P.z);
  P.mesh.rotation.set(0, P.a, 0, 'YXZ');
  animatePerson(P.mesh, T, P.y > 0 ? 0 : sp, P.aimT > 0 && !WEAPONS[S.weapon].melee);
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
    const r = P.inside;
    if (P.z > r.oz + r.D / 2 - 2.2 && Math.abs(P.x - r.ox) < 2.5) return { label: 'Salir a la calle', run: leave };
    if (rob) return null;
    const near = r.id === 'casa' ? true : r.id === 'disco' ? P.z < 0 : P.z < 0 && Math.abs(P.x - r.ox) < 5 || (r.id === 'casino' && P.x > r.ox);
    if (near) return { label: { casa: 'Mi piso', armas: 'Comprar', burger: 'Pedir', ropa: 'Probarme ropa', banco: 'Ventanilla', casino: 'Apostar', disco: 'Pinchadiscos', hospital: 'Recepción', poli: 'Mostrador', coches: 'Comprar vehículo' }[r.id], run: () => talk(r.place) };
    return null;
  }
  const door = places.find(p => !p.drive && dist(p, P) < 3.2);
  if (door) return { label: 'Entrar: ' + door.name, run: () => enter(door) };
  const deal = nearDeal(); if (deal) return { label: 'En venta: ' + deal.name, run: () => offerDeal(deal) };
  const c = nearestCar();
  if (c) return { label: c.driver ? 'Robar ' + c.t.name : 'Subir: ' + c.t.name, run: () => enterCar(c) };
  return null;
}
function enter(pl) {
  if (wanted > 2 && pl.id !== 'casa') { toast('¡La puerta está cerrada con tanta policía!'); return; }
  const r = interiors[pl.id]; r.place = pl; P.back = { x: pl.x, z: pl.z + 1 };
  save(); P.inside = r; P.x = r.ox; P.z = r.oz + r.D / 2 - 1.6; P.a = Math.PI; P.y = 0;
  camYaw = Math.PI; Snd.music(pl.id === 'disco' || pl.id === 'burger' || pl.id === 'ropa');
  toast(pl.name);
}
function leave() {
  for (const k of cops) if (k.room) { k.room = null; k.wait = rand(.8, 2); k.x = P.back.x + rand(-1, 1); k.z = P.back.z; }
  P.inside = null; P.x = P.back.x; P.z = P.back.z + 1; P.a = 0; camYaw = 0; Snd.music(false);
}

/* ---------- trabajos y misiones ---------- */
const beacon = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, 30, 18, 1, true), new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: .35, side: THREE.DoubleSide, depthWrite: false }));
beacon.visible = false; scene.add(beacon);
const starter = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 7, 16, 1, true), new THREE.MeshBasicMaterial({ color: 0xc77dff, transparent: true, opacity: .45, side: THREE.DoubleSide, depthWrite: false }));
scene.add(starter);
const START = { x: 1 * CELL + 14, z: 4 * CELL + 52 };   // junto a tu piso

function roadSpot(minD) {
  for (;;) {
    const p = Math.random() < .5 ? { x: ((Math.random() * (N + 1)) | 0) * CELL + 3.5, z: rand(20, SIZE - 20) } : { x: rand(20, SIZE - 20), z: ((Math.random() * (N + 1)) | 0) * CELL + 3.5 };
    if (dist(p, P) > minD) return p;
  }
}
function startTaxi() { taxi = { stage: 0, n: 0 }; nextFare(); }
function nextFare() { taxi.stage = 0; taxi.target = roadSpot(60); toast('Recoge al pasajero'); }
function updateTaxi() {
  if (!taxi || !P.car) return;
  const t = taxi.target;
  if (dist(P, t) < 5 && Math.abs(P.car.v) < 4) {
    if (taxi.stage === 0) { taxi.stage = 1; taxi.from = t; taxi.target = roadSpot(110); toast('«¡Deprisa, por favor!»'); }
    else { const pay = Math.round(40 + dist(taxi.from, t) * .5); taxi.n++; S.jobs++; earn(pay); toast(`Carrera ${taxi.n} completada\n+$${pay}`); save(); nextFare(); }
  }
}

const MISSIONS = [
  { name: '1 · El paquete', brief: 'La Chata, tu contacto, necesita que alguien lleve «un paquete sin preguntas» del parque a la playa.', pay: 300,
    start(m) { m.step = 0; m.target = { x: 2 * CELL + 32, z: 3 * CELL + 42 }; },
    text: m => m.step ? 'Entrega el paquete en la playa' : 'Recoge el paquete en el parque central',
    update(m) { if (dist(P, m.target) < 4) { if (!m.step) { m.step = 1; m.target = { x: 250, z: SIZE + 30 }; toast('Paquete recogido'); Snd.coin(); } else return true; } } },
  { name: '2 · El Rayo rojo', brief: '«Hay un deportivo rojo aparcado junto a la comisaría. Tráelo al taller sin destrozarlo».', pay: 800,
    start(m) { m.car = spawnCar('deportivo', 4 * CELL + 32, 2 * CELL + 4, Math.PI / 2, '#ff1f3d'); m.car.keep = true; m.target = m.car; },
    text: m => P.car === m.car ? 'Lleva el Rayo al taller (T)' : 'Roba el deportivo rojo',
    update(m) {
      if (m.car.dead || m.car.burn) return 'Has destrozado el coche';
      const t = places.find(p => p.id === 'taller');
      if (P.car === m.car) { if (!m.stolen) { m.stolen = true; crime(30); } m.target = t; if (dist(P, t) < 7) { m.car.v = 0; exitCar(true); removeCar(m.car); clearWanted(); return true; } }
      else m.target = m.car;
    } },
  { name: '3 · La carrera', brief: '«Cruza los ocho puntos de control antes de que se acabe el tiempo. Necesitas un vehículo».', pay: 1200,
    start(m) { m.pts = [[2, 5], [5, 5], [5, 2], [3, 2], [3, 0], [0, 0], [0, 3], [1, 5]].map(p => ({ x: p[0] * CELL, z: p[1] * CELL })); m.i = 0; m.time = 85; m.target = m.pts[0]; },
    text: m => m.i === 0 ? 'Sube a un vehículo y ve a la salida' : `Control ${m.i}/8 · ${Math.ceil(m.time)} s`,
    update(m, dt) {
      if (m.i > 0) { m.time -= dt; if (m.time <= 0) return 'Se acabó el tiempo'; }
      if (P.car && !isAir(P.car) && dist(P, m.target) < 8) { m.i++; Snd.coin(); if (m.i >= m.pts.length) { const t = 85 - m.time; if (!S.raceBest || t < S.raceBest) S.raceBest = t; return true; } m.target = m.pts[m.i]; }
    } },
  { name: '4 · Cuentas pendientes', brief: '«Los Cangrejos me deben dinero. Están en el aparcamiento de la playa. Convéncelos». Lleva un arma si puedes.', pay: 1500,
    start(m) { m.target = { x: 320, z: SIZE + 30 }; m.thugs = [0, 1, 2, 3].map(i => { const k = makeNPC(312 + i * 5, SIZE + 28 + (i % 2) * 8, '#e85d04', '#370617'); k.thug = true; k.keep = true; k.hp = 90; peds.push(k); return k; }); },
    text: m => `Derriba a Los Cangrejos (${m.thugs.filter(k => k.down).length}/4)`,
    update(m) { const a = m.thugs.find(k => !k.down); if (!a) return true; m.target = a; },
    end(m) { for (const k of m.thugs) { k.keep = false; k.thug = false; if (!k.down) { scene.remove(k.mesh); peds.splice(peds.indexOf(k), 1); } } } },
  { name: '5 · El gran golpe', brief: '«El último trabajo: atraca el Banco del Puerto, despista a la policía y vuelve a tu piso». Necesitas un arma.', pay: 5000,
    start(m) { m.step = 0; m.target = places.find(p => p.id === 'banco'); },
    text: m => m.step ? (wanted ? 'Despista a la policía' : 'Vuelve a tu piso (C)') : 'Atraca el banco: entra con un arma y ve a la ventanilla',
    update(m) { if (m.step) { m.target = places.find(p => p.id === 'casa'); if (!wanted && (P.inside ? P.inside.id === 'casa' : dist(P, m.target) < 5)) return true; } } },
];
function startMission() {
  const d = MISSIONS[S.mission % MISSIONS.length];
  mission = { d }; taxi = null; d.start(mission); toast(d.name);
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
  if (res === true) {
    const d = mission.d;
    if (d.end) d.end(mission);
    mission = null; S.mission++; earn(d.pay); Snd.win();
    toast(`MISIÓN SUPERADA\n+$${d.pay}` + (S.mission === MISSIONS.length ? '\n¡Eres el rey de Puerto Neón!' : ''), 4); save();
  } else if (res) failMission(res);
}
function target() { return mission ? mission.target : taxi ? taxi.target : waypoint; }

/* ---------- tiempo y cámara ---------- */
function updateSky(dt) {
  S.time = (S.time + dt / 25) % 24;       // un día dura 10 minutos
  const f = P.inside ? 0 : 26;
  updateGfx(scene, camera, S.time, T, P.x + Math.sin(camYaw) * f, P.z + Math.cos(camYaw) * f, !!P.inside);
  city.userData.foam.position.z = BEACH_END - 1.2 + Math.sin(T * .6) * .9;
  if (P.inside && P.inside.tiles) {
    P.inside.tiles.forEach((t, n) => t.material.color.setHSL(((n * .13 + Math.floor(T * 2) * .21) % 1), .8, .5));
    P.inside.dancers.forEach((d, n) => { d.rotation.y = Math.sin(T * 3 + n) * 1.5; d.position.y = Math.abs(Math.sin(T * 6 + n)) * .25; const u = d.userData; u.armL.rotation.x = -2 + Math.sin(T * 7 + n); u.armR.rotation.x = -2 - Math.sin(T * 7 + n); });
  }
}
function updateCamera(dt) {
  if (input.camDrag || input.pitchDrag) camIdle = 0; else camIdle += dt;
  camYaw -= input.camDrag * .008; camPitch = clamp(camPitch + input.pitchDrag * .004, .08, 1.1);
  input.camDrag = input.pitchDrag = 0;
  const c = P.car, fov = P.zoom ? 18 : camera.aspect < 1 ? 74 : 62; if (Math.abs(camera.fov - fov) > .5) { camera.fov += (fov - camera.fov) * Math.min(1, dt * 10); camera.updateProjectionMatrix(); }
  if (P.zoom) { camera.position.set(P.x + Math.sin(camYaw) * .6 - Math.cos(camYaw) * .5, P.y + 1.95 + groundH(P.x, P.z), P.z + Math.cos(camYaw) * .6 + Math.sin(camYaw) * .5); camera.lookAt(P.x + Math.sin(camYaw) * 40, P.y + 1.5 - (camPitch - .3) * 26, P.z + Math.cos(camYaw) * 40); return; }
  if (P.inside) {
    const r = P.inside, portrait = camera.aspect < 1;
    camera.position.set(r.ox + (P.x - r.ox) * .3, portrait ? 19 : 13, r.oz + (portrait ? 17 : 13));
    camera.lookAt(r.ox + (P.x - r.ox) * .3, 0, r.oz);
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
    if (near(x, z).some(o => y < o.h && o.x1 - o.x0 > 2 && x > o.x0 - 1.3 && x < o.x1 + 1.3 && z > o.z0 - 1.3 && z < o.z1 + 1.3)) { d = Math.max(2, s - .6); break; }
  }
  camera.position.set(P.x + dx * d, Math.max(.6 + Math.max(0, groundH(P.x + dx * d, P.z + dz * d)), ty + dy * d), P.z + dz * d);
  camera.lookAt(P.x, ty, P.z);
}

/* ---------- bucle ---------- */
function update(dt) {
  T += dt;
  updatePlayer(dt); OUT = outdoors();
  for (const c of [...cars]) { if (c.ai && !c.dead) trafficAI(c, dt); moveCar(c, dt); }
  for (const c of [...cars]) if ((c.driver === 'npc' && dist(c, P) > 230) || (c.traffic && !c.driver && !c.used && !P.inside && dist(c, P) > 130)) removeCar(c);
  if (cars.filter(c => c.ai).length < Q().cars && Math.random() < dt * 2) spawnTraffic(true);
  if (peds.length < Q().peds && Math.random() < dt * 2) spawnPed(true);
  updatePeds(dt); updateRags(dt); updateRob(dt); updatePolice(dt); updatePickups(dt); updateRockets(dt); updateGuns(dt); updateMission(dt); updateTaxi(); updateBase(dt); updateCopter(dt); updateDeals(dt); updateFx(dt);
  updateCamera(dt); updateSky(dt);
  const t = target();
  beacon.visible = !!t && !P.inside;
  if (beacon.visible) { beacon.position.set(t.x, 15, t.z); beacon.rotation.y += dt; beacon.material.opacity = clamp(dist(P, t) / 60, .12, .4); }
  if (waypoint && !P.inside && dist(P, waypoint) < 7) { waypoint = null; toast('Has llegado'); }
}

function parkedCars() {
  spawnCar('sedan', 1 * CELL + 30, 5 * CELL - 4.5, Math.PI / 2, '#3a86ff');
  spawnCar('moto', 1 * CELL + 40, 5 * CELL - 4.5, Math.PI / 2, '#ff4fa3');
  spawnCar('taxi', 3 * CELL - 4.5, 4 * CELL + 30, 0);
  spawnCar('deportivo', 4 * CELL + 4.5, 3 * CELL + 26, 0, '#ffd166');
  spawnCar('poli', 4 * CELL + 14, 2 * CELL + 4.5, Math.PI / 2);
  spawnCar('furgo', 2 * CELL + 4.5, 1 * CELL + 30, 0);
  spawnCar('moto', 250, SIZE + 12, Math.PI / 2, '#06d6a0');
  spawnCar('heli', HELIPAD.x, HELIPAD.z, -Math.PI / 2);
  spawnCar('lancha', 103, BEACH_END + 24, 0, '#ffffff');
  for (const [t, x, z, a, col] of PARKED2) spawnCar(t, x, z, a, col).keep = true;
  S.garage.forEach((type, i) => spawnCar(type, 1 * CELL + 14 + i * 8, 5 * CELL + 4.5, -Math.PI / 2, '#c77dff'));
}
function initGame(canvas) {
  initGfx(canvas); renderer = gfx.renderer;
  buildCity(); scene.add(city); indexSolids();
  Object.keys({ casa: 1, armas: 1, burger: 1, ropa: 1, banco: 1, casino: 1, disco: 1, hospital: 1, poli: 1, coches: 1 }).forEach((id, i) => buildInterior(id, i, scene));
  buildClerks(); buildPackages(); buildGunSpots(); buildDeals(); scene.add(chute, spot, hoop);
}
function startGame() {
  const home = places.find(p => p.id === 'casa');
  P.x = S.x || home.x; P.z = S.z || home.z + 1.5; P.a = Math.PI / 2; camYaw = Math.PI / 2;
  if (S.hp <= 0) S.hp = 100;
  dressPlayer(); parkedCars();
  for (let i = 0; i < Q().cars; i++) spawnTraffic(false);
  for (let i = 0; i < Q().peds; i++) spawnPed(false);
  started = true;
}
