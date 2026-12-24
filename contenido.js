/* Negocios, tuning, trucos, misiones avanzadas y saltos acrobáticos */
'use strict';
/* ---------- negocios ---------- */
const DEALS = [
  { id: 'lavado', name: 'Lavadero El Pato', x: 32, z: 3 * CELL - 8.5, price: 1500, pay: 90 }, { id: 'cine', name: 'Cine Bahía', x: 32, z: 5 * CELL - 8.5, price: 4000, pay: 260 },
  { id: 'chiringuito', name: 'Chiringuito Sol y Sal', x: 210, z: SIZE + 22, price: 2500, pay: 150 }, { id: 'gimnasio', name: 'Gimnasio Hierro', x: 5 * CELL + 32, z: 3 * CELL - 8.5, price: 7000, pay: 480 },
  { id: 'muelle', name: 'Astillero Marea', x: 118, z: SIZE + 26, price: 12000, pay: 850 }, { id: 'hangar', name: 'Hangar Las Dunas', x: -212, z: 140, price: 20000, pay: 1500 },
];
let dealMarks = [], payT = 0;
function buildDeals() { dealMarks = DEALS.map(d => { const m = new THREE.Mesh(new THREE.CylinderGeometry(.7, .7, .16, 16), glow('#4ade80')); m.rotation.z = Math.PI / 2; m.position.set(d.x, 1.5, d.z); scene.add(m); return m; }); }
const nearDeal = () => !P.car && !P.inside && DEALS.find(d => !S.deals.includes(d.id) && dist(d, P) < 2.6);
function offerDeal(d) {
  openPanel(d.name, `En venta por $${d.price}.\nTe dará $${d.pay} cada dos minutos de juego.\nDinero: $${S.money}`, [{ t: `Comprar · $${d.price}`, main: true, off: S.money < d.price, f: () => { S.money -= d.price; S.deals.push(d.id); Snd.win(); closePanel(); toast(`${d.name} es tuyo`); } }, { t: 'Ahora no', f: closePanel }]);
}
function updateDeals(dt) {
  dealMarks.forEach((m, i) => { m.visible = !S.deals.includes(DEALS[i].id); m.rotation.y += dt * 2; });
  payT += dt; if (payT < 120) return; payT = 0;
  const sum = DEALS.filter(d => S.deals.includes(d.id)).reduce((a, d) => a + d.pay, 0); if (sum) { earn(sum); toast(`Tus negocios rinden\n+$${sum}`); save(); }
}

/* ---------- tuning ---------- */
function tuneItems(c, item) {
  const u = c.tune || {}, set = (k, f) => () => { c.t = Object.assign({}, c.t); f(c.t); c.tune = Object.assign({}, c.tune, { [k]: 1 }); };
  return [item('Motor trucado (+25 % de velocidad)', 900, set('motor', t => { t.max *= 1.25; t.acc *= 1.35; }), '¡Ruge!', u.motor), item('Blindaje (triple resistencia)', 1300, set('armor', t => { t.hp *= 3; c.hp = t.hp; }), 'A prueba de casi todo.', u.armor),
    item('Neones bajo el coche', 500, set('neon', () => { const m = new THREE.Mesh(blobGeo, new THREE.MeshBasicMaterial({ color: pick([0xff2f93, 0x20e0ff, 0x7dff4a, 0xa050ff]), map: radialTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); m.scale.set(5, 1, 7.5); m.position.y = .06; m.renderOrder = 2; c.mesh.add(m); }), 'Se ve desde la luna.', u.neon)];
}

/* ---------- trucos ---------- */
let moon = false;
function openCheats() {
  const go = f => () => { closePanel(); f(); }, off = NET.on, drop = t => () => { const a = P.a; if (P.car || P.inside) return toast('Hazlo a pie y en la calle'); spawnCar(t, P.x + Math.sin(a) * 9, P.z + Math.cos(a) * 9, a + Math.PI / 2); };
  openPanel('Trucos', off ? 'Los trucos se desactivan en el modo online.' : 'Sin remordimientos.', [
    { t: '🔫 Todas las armas', off, f: go(() => { for (const k in WEAPONS) if (k !== 'punos') giveWeapon(k); S.weapon = 'metra'; toast('Arsenal completo'); }) }, { t: '❤️ Salud y chaleco', off, f: go(() => { S.hp = S.armor = 100; }) }, { t: '👮 Quitar a la policía', off, f: go(clearWanted) },
    { t: '⭐ Cinco estrellas', off, f: go(() => crime(100)) }, { t: '🏎️ Deportivo', off, f: go(drop('deportivo')) }, { t: '🛡️ Tanque', off, f: go(drop('tanque')) }, { t: '🚁 Helicóptero', off, f: go(drop('heli')) }, { t: `🌙 Gravedad lunar: ${moon ? 'sí' : 'no'}`, off, f: go(() => { moon = !moon; }) }, { t: '🌅 Avanzar 6 horas', off, f: go(() => { S.time = (S.time + 6) % 24; }) }, back('Volver')]);
}

/* ---------- salto acrobático ---------- */
function stunt(c, t) { if (c !== P.car || t < .75) return; const n = Math.round(t * 120); earn(n); S.bestJump = Math.max(S.bestJump || 0, t); toast(`¡Salto acrobático!\n${t.toFixed(1)} s en el aire · +$${n}`); }

/* ---------- misiones ---------- */
const hoop = new THREE.Mesh(new THREE.TorusGeometry(11, .7, 8, 28), new THREE.MeshBasicMaterial({ color: 0xffd166, toneMapped: false })); hoop.visible = false;
function gang(list) { return list.map(([x, z, boss]) => { const k = makeNPC(x, z, boss ? '#1d1b26' : '#e85d04', '#370617'); Object.assign(k, { thug: true, keep: true, gun: true, hp: boss ? 420 : 90, boss }); const g = weaponModel(boss ? 'metra' : 'pistola'); g.scale.setScalar(.72); k.mesh.userData.hand.add(g); peds.push(k); return k; }); }
function endGang(m) { for (const k of m.thugs || []) { k.keep = false; k.thug = false; if (!k.down) { scene.remove(k.mesh); if (peds.includes(k)) peds.splice(peds.indexOf(k), 1); } } }
MISSIONS.push(
  { name: '6 · Furgón blindado', brief: '«Hay un furgón blindado dando vueltas con la recaudación del casino. Reviéntalo y recoge el dinero».', pay: 2500,
    start(m) { spawnTraffic(true); let c = cars.filter(k => k.ai && !k.rider).pop(); const p = c || { x: 192, z: 195, a: Math.PI / 2, ai: { i: 4, j: 3, d: 0, exit: false, stuck: 0 } }; if (c) removeCar(c); m.car = spawnCar('blindado', p.x, p.z, p.a); m.car.driver = 'npc'; m.car.keep = true; m.car.ai = p.ai; m.target = m.car; },
    text: m => m.cash ? 'Recoge el botín' : 'Destruye el furgón blindado',
    update(m) { if (!m.cash && (m.car.dead || !cars.includes(m.car))) { m.cash = { x: m.car.x, z: m.car.z }; m.target = m.cash; } if (m.cash && dist(P, m.cash) < 5) return true; } },
  { name: '7 · Cielo caliente', brief: '«Quiero un caza. Roba uno en Fuerte Coral, pásalo por los aros y déjalo en el aeródromo Las Dunas». Velocidad y joystick arriba para despegar.', pay: 8000,
    start(m) { m.pts = [[380, 45, 250], [260, 60, 120], [150, 50, 280], [40, 60, 90], [-60, 40, 192]]; m.i = 0; m.target = cars.find(c => c.type === 'caza' && !c.dead) || { x: 500, z: 250 }; },
    text: m => !P.car || P.car.type !== 'caza' ? 'Roba un caza en la base militar' : m.i < 5 ? `Atraviesa los aros (${m.i}/5)` : 'Aterriza en el aeródromo y detente',
    update(m) {
      if (!P.car || P.car.type !== 'caza') { const c = cars.find(k => k.type === 'caza' && !k.dead); if (!c && !m.gone) { m.gone = 1; spawnCar('caza', 500, 262, Math.PI / 2, '#7d8791'); } m.target = c || { x: 500, z: 250 }; hoop.visible = false; return; }
      if (m.i < 5) { const [x, y, z] = m.pts[m.i]; m.target = { x, z }; hoop.visible = true; hoop.position.set(x, y, z); hoop.lookAt(P.x, P.y, P.z); if (Math.hypot(P.x - x, P.y - y, P.z - z) < 17) { m.i++; Snd.coin(); } }
      else { hoop.visible = false; m.target = { x: -180, z: 192 }; if (P.y < 1 && Math.abs(P.car.v) < 6 && P.x < -60 && P.x > -310 && Math.abs(P.z - 192) < 40) return true; }
    }, end() { hoop.visible = false; } },
  { name: '8 · Contrabando', brief: '«En la Isla Perdida hay una caja que no debería existir. Tráela al muelle. Ojo, que la vigilan».', pay: 4000,
    start(m) { m.step = 0; m.target = { x: 270, z: 684 }; m.thugs = gang([[264, 686], [276, 686], [270, 694]]); },
    text: m => m.step ? 'Lleva la caja al muelle de la playa' : 'Ve a la Isla Perdida (lancha, helicóptero o avión)',
    update(m) { if (!m.step && !P.car && P.y < 2 && dist(P, m.target) < 4) { m.step = 1; m.target = { x: 96, z: BEACH_END + 26 }; toast('Caja recogida'); Snd.coin(); } else if (m.step && dist(P, m.target) < 11) return true; }, end: endGang },
  { name: '9 · Mano dura', brief: '«Consigue un tanque y convierte ocho vehículos en chatarra en dos minutos. Que se enteren».', pay: 9000,
    start(m) { m.t = 120; m.n = 0; m.target = cars.find(c => c.type === 'tanque' && !c.dead) || { x: 478, z: 128 }; },
    text: m => m.on ? `Destruye vehículos: ${m.n}/8 · ${Math.ceil(m.t)} s` : 'Roba un tanque en la base militar',
    update(m, dt) { if (!m.on) { if (P.car && P.car.type === 'tanque') { m.on = true; m.target = null; } else { const c = cars.find(k => k.type === 'tanque' && !k.dead); if (!c && !m.gone) { m.gone = 1; spawnCar('tanque', 478, 128, 0, '#5f6b45'); } m.target = c || { x: 478, z: 128 }; } return; } m.t -= dt; if (m.n >= 8) return true; if (m.t <= 0) return 'Se acabó el tiempo'; }, wreck(m) { if (m.on) m.n++; } },
  { name: '10 · El Cangrejo', brief: '«El jefe de Los Cangrejos se esconde en el aeródromo con su guardia. Acaba con él y la ciudad es tuya».', pay: 25000,
    start(m) { m.thugs = gang([[-190, 126, true], [-200, 130], [-180, 130], [-206, 122], [-176, 120], [-196, 140], [-184, 140]]); m.target = m.thugs[0]; },
    text: m => m.thugs[0].down ? 'Acaba con sus guardaespaldas' : 'Derriba a El Cangrejo en el aeródromo',
    update(m) { const a = m.thugs.find(k => !k.down); if (!a) return true; m.target = a; }, end: endGang });
