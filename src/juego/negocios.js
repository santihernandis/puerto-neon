/* Negocios, tuning, trucos y saltos acrobáticos */
import { dist, eur, pick } from '../nucleo/utiles.js';
import { crime, earn, escucha, save, toast } from '../nucleo/eventos.js';
import { WEAPONS } from '../contenido/armas.js';
import { NEGOCIOS } from '../contenido/negocios.js';
import { NET, P, S, cambia, moon } from '../nucleo/estado.js';
import { scene } from '../motor/escena.js';
import { glow, radialTex } from '../motor/gfx.js';
import { blobGeo } from '../vehiculos/modelos.js';
import { curbAt } from '../mundo/madrid.js';
import { Snd } from '../motor/audio.js';
import { back, closePanel, openPanel } from '../motor/paneles.js';
import { spawnCar } from '../vehiculos/vehiculos.js';
import { clearWanted } from './policia.js';
import { giveWeapon } from './combate.js';
/* ---------- negocios ---------- */
const DEALS = NEGOCIOS.map(d => d.at ? Object.assign(d, (p => ({ x: p.x, z: p.z }))(curbAt(...d.at, 2.2))) : d);
let dealMarks = [], payT = 0;
function buildDeals() { dealMarks = DEALS.map(d => { const m = new THREE.Mesh(new THREE.CylinderGeometry(.7, .7, .16, 16), glow('#4ade80')); m.rotation.z = Math.PI / 2; m.position.set(d.x, 1.5, d.z); scene.add(m); return m; }); }
const nearDeal = () => !P.car && !P.inside && DEALS.find(d => !S.deals.includes(d.id) && dist(d, P) < 2.6);
function offerDeal(d) {
  openPanel(d.name, `En venta por ${d.price} €.\nTe dará ${d.pay} € cada dos minutos de juego.\nDinero: ${eur(S.money)}`, [{ t: `Comprar · ${d.price} €`, main: true, off: S.money < d.price, f: () => { S.money -= d.price; S.deals.push(d.id); Snd.win(); closePanel(); toast(`${d.name} es tuyo`); } }, { t: 'Ahora no', f: closePanel }]);
}
function updateDeals(dt) {
  dealMarks.forEach((m, i) => { m.visible = !S.deals.includes(DEALS[i].id); m.rotation.y += dt * 2; });
  payT += dt; if (payT < 120) return; payT = 0;
  const sum = DEALS.filter(d => S.deals.includes(d.id)).reduce((a, d) => a + d.pay, 0); if (sum) { earn(sum); toast(`Tus negocios rinden\n+${sum} €`); save(); }
}

/* ---------- tuning ---------- */
function tuneItems(c, item) {
  const u = c.tune || {}, set = (k, f) => () => { c.t = Object.assign({}, c.t); f(c.t); c.tune = Object.assign({}, c.tune, { [k]: 1 }); };
  return [item('Motor trucado (+25 % de velocidad)', 900, set('motor', t => { t.max *= 1.25; t.acc *= 1.35; }), '¡Ruge!', u.motor), item('Blindaje (triple resistencia)', 1300, set('armor', t => { t.hp *= 3; c.hp = t.hp; }), 'A prueba de casi todo.', u.armor),
    item('Neones bajo el coche', 500, set('neon', () => { const m = new THREE.Mesh(blobGeo, new THREE.MeshBasicMaterial({ color: pick([0xff2f93, 0x20e0ff, 0x7dff4a, 0xa050ff]), map: radialTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); m.scale.set(5, 1, 7.5); m.position.y = .06; m.renderOrder = 2; c.mesh.add(m); }), 'Se ve desde la luna.', u.neon)];
}

/* ---------- trucos ---------- */
function openCheats() {
  const go = f => () => { closePanel(); f(); }, off = NET.on, drop = t => () => { const a = P.a; if (P.car || P.inside) return toast('Hazlo a pie y en la calle'); spawnCar(t, P.x + Math.sin(a) * 9, P.z + Math.cos(a) * 9, a + Math.PI / 2); };
  openPanel('Trucos', off ? 'Los trucos se desactivan en el modo online.' : 'Sin remordimientos.', [
    { t: '🔫 Todas las armas', off, f: go(() => { for (const k in WEAPONS) if (k !== 'punos') giveWeapon(k); S.weapon = 'metra'; toast('Arsenal completo'); }) }, { t: '❤️ Salud y chaleco', off, f: go(() => { S.hp = S.armor = 100; }) }, { t: '👮 Quitar a la policía', off, f: go(clearWanted) },
    { t: '⭐ Cinco estrellas', off, f: go(() => crime(100)) }, { t: '🏎️ Deportivo', off, f: go(drop('deportivo')) }, { t: '🛡️ Tanque', off, f: go(drop('tanque')) }, { t: '🚁 Helicóptero', off, f: go(drop('heli')) }, { t: `🌙 Gravedad lunar: ${moon ? 'sí' : 'no'}`, off, f: go(() => { cambia.moon(!moon); }) }, { t: '🌅 Avanzar 6 horas', off, f: go(() => { S.time = (S.time + 6) % 24; }) }, back('Volver')]);
}

/* ---------- salto acrobático ---------- */
escucha('salto', function stunt(c, t) { if (c !== P.car || t < .75) return; const n = Math.round(t * 120); earn(n); S.bestJump = Math.max(S.bestJump || 0, t); toast(`¡Salto acrobático!\n${t.toFixed(1)} s en el aire · +${n} €`); });

export { DEALS, buildDeals, nearDeal, offerDeal, openCheats, tuneItems, updateDeals };
