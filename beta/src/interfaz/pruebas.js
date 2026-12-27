/* Navegador de pruebas: empieza cualquier misión, vecino, ocurrencia o lugar sin tocar la partida guardada */
import { $, dist } from '../nucleo/utiles.js';
import { escucha, exitCar, releaseAll, save, toast } from '../nucleo/eventos.js';
import { WEAPONS } from '../contenido/armas.js';
import { CAR_TYPES } from '../contenido/vehiculos.js';
import { COCHES } from '../contenido/coches.js';
import { CAST } from '../contenido/personajes.js';
import { CASAS, LISTA_CASAS } from '../contenido/casas.js';
import { NET, P, S, TEST, cambia, cars, mate, mission, paused, peds, started, taxi, wanted } from '../nucleo/estado.js';
import { places } from '../mundo/world.js';
import { interiors } from '../juego/interiores.js';
import { METRO, edgeBy, edgePt, isWater } from '../mundo/madrid.js';
import { Snd } from '../motor/audio.js';
import { back, closePanel, openPanel } from '../motor/paneles.js';
import { collide } from '../motor/colisiones.js';
import { removeCar, spawnCar } from '../vehiculos/vehiculos.js';
import { clearWanted } from '../juego/policia.js';
import { dressPlayer, enterCar } from '../juego/jugador.js';
import { enter, leave } from '../juego/acciones.js';
import { MISSIONS, START, failMission, finishMission, startMission, target } from '../juego/encargos.js';
import { rags } from '../personajes/ragdoll.js';
import { ponRob, rob } from '../juego/robos.js';
import { chute } from '../juego/paracaidas.js';
import { bar, hoop, place, ring } from '../historia/ayudas.js';
import { clearBags, newHeist } from '../historia/golpe.js';
import { VECINOS, talkVecino } from '../historia/vecinos.js';
import { entraMetro } from '../juego/metro.js';
import { HERO, VIDAS, limpiaVida, swapHero } from '../historia/vidas.js';
import { begin } from './ui.js';
const probadas = () => { try { return JSON.parse(localStorage.getItem('madridNeonPruebas')) || {}; } catch (e) { return {}; } };
function marca(id) { const m = probadas(); m[id] = 1; try { localStorage.setItem('madridNeonPruebas', JSON.stringify(m)); } catch (e) { /* sin almacenamiento */ } }
escucha('probada', marca);
const clon = o => JSON.parse(JSON.stringify(o));
// deja el mundo limpio y una copia de la partida lista para la prueba
function preparaPrueba(que, id, otra) {
  if (NET.on) { toast('Sal antes del modo online'); return false; }
  if (!TEST.on) { if (started) save(); TEST.back = clon(S); TEST.on = true; }
  if (!started) begin(true);
  closePanel(); $('nav').classList.remove('on'); if (P.car) exitCar(true); if (mission) { mission.forzada = true; failMission(''); } cambia.taxi(null); if (P.rag) { rags.filter(r => r.player).forEach(r => rags.splice(rags.indexOf(r), 1)); P.rag = null; }
  if (rob) { ponRob(null); bar(null); } if (P.inside) leave(); clearWanted(); limpiaVida(); mate.adios = 0; P.dead = P.stun = P.y = P.vy = 0; P.arrest = P.air = P.chute = false; chute.visible = false; hoop.visible = ring.visible = false; clearBags(); cambia.waypoint(null);
  cambia.S(clon(TEST.back)); S.hp = S.armor = 100; for (const k in WEAPONS) if (k !== 'punos') S.ammo[k] = Math.max(S.ammo[k] || 0, k === 'bate' ? 1 : WEAPONS[k].ammo * 2); S.weapon = 'pistola'; S.veraGone = false;
  TEST.que = que; TEST.id = id; TEST.otra = otra; cambia.paused(false); $('testBtn').style.display = ''; return true;
}
function pruebaMision(n, o) {
  o = o || {}; const d = MISSIONS[n]; if (!preparaPrueba(d.name, 'm' + n, () => pruebaMision(n, o))) return;
  S.mission = n; S.vera = n > 1; S.hero = n > 1 && n !== 7 && o.hero ? 1 : 0; if (n > 7 && !S.trust) S.trust = 1; if (n > 3 && S.cangrejoLibre === undefined) S.cangrejoLibre = true;
  if (n === 8) S.heist = newHeist(); if (n === 9) S.heist = Object.assign(newHeist(), { plan: o.plan || 'bruto', hacker: 'wifi', driver: 'bruno', recon: [0, 1, 2], gear: true, car: 'deportivo' });
  dressPlayer(); P.x = START.x; P.z = START.z; P.a = cambia.camYaw(START.a || 0); P.onStart = true;
  if (o.sinEscena) { const i = d.intro; d.intro = null; startMission(); d.intro = i; } else startMission();
}
function pruebaVecino(i, n) {
  const v = VECINOS[i]; if (!preparaPrueba(`${CAST[v.id][0]} · ${n + 1}/3`, 'v' + i + n, () => pruebaVecino(i, n))) return;
  S.arcs = Object.assign({}, S.arcs, { [v.id]: n }); S.hero = 0; dressPlayer(); P.x = v.x + Math.sin(v.a) * 2; P.z = v.z + Math.cos(v.a) * 2; P.a = v.a + Math.PI; cambia.camYaw(P.a); collide(P, .55, 0); talkVecino(v);
}
function pruebaVida(id) {
  const v = VIDAS.find(k => k.id === id); if (!v || !preparaPrueba(v.n, 'o' + id, () => pruebaVida(id))) return;
  S.vera = true; S.hero = v.who ? 0 : 1; dressPlayer(); swapHero(v); marca('o' + id);
}
function pruebaLugar(n, x, z, id) { if (!preparaPrueba(n, 'l', () => pruebaLugar(n, x, z, id))) return; dressPlayer(); if (id) enter(place(id)); else { P.x = x; P.z = z; collide(P, .55, 0); } }
function pruebaCoche(k) { if (!preparaPrueba(CAR_TYPES[k].name, 'c' + k, () => pruebaCoche(k))) return; dressPlayer(); const e = edgeBy('RNE', 'RTE'), p = edgePt(e, e.len * .3, e.hw * -.5); for (const c of [...cars]) if (dist(c, p) < 14) removeCar(c); P.x = p.x; P.z = p.z; const c = spawnCar(k, p.x, p.z, Math.atan2(-e.dx, -e.dz)); cambia.camYaw(c.a); enterCar(c); }
function pruebaMetro(m) { if (!preparaPrueba('Metro · ' + m.name, 'l', () => pruebaMetro(m))) return; dressPlayer(); entraMetro(m); }
// junto al objetivo actual, con el vehículo si vas en uno
function irAlObjetivo() {
  closePanel(); const t = target(); if (!t) return toast('Esta parte no tiene un punto al que ir'); if (P.inside) leave(); const c = P.car, m = mission;
  if (c && c.t.plane && m && m.pts && m.i < 5) { const [x, y, z] = m.pts[m.i], a = Math.atan2(x - c.x, z - c.z); Object.assign(c, { x: x - Math.sin(a) * 90, z: z - Math.cos(a) * 90, y, a, v: 45, vy: 0 }); cambia.camYaw(a); }
  else if (c && c.t.plane) Object.assign(c, { x: t.x + 90, z: t.z, y: 12, a: -Math.PI / 2, v: 24 });
  else { const o = c || P, r = cars.includes(t) || peds.includes(t) ? 4 : t.nx !== undefined ? 1.2 : 2; o.x = t.x + (t.nx || 0) * r + (t.nx === undefined ? r : 0); o.z = t.z + (t.nz || 0) * r; o.y = 0; o.v = 0; if (c) { P.x = c.x; P.z = c.z; } collide(o, c ? 1 : .55, 0); if (isWater(o.x, o.z) && !c) { o.x = t.x; o.z = t.z; } }
}
function superaMision() {
  closePanel(); const m = mission; if (!m) return; m.forzada = true; if (P.inside) leave(); if (P.car) exitCar(true); bar(null); clearWanted();
  if (S.mission === 1 && !m.d.side) S.vera = true; if (m.d.bank && !m.report) { m.net = 0; if (S.heist) S.heist.done = true; m.report = [['chata', 'Esto ha sido un ensayo. El dinero, otro día.']]; } finishMission();
}
function salirPruebas() { cambia.started(false); location.replace(location.pathname + location.search); }
// se suma también a la copia de la prueba, para que siga ahí al pasar a otra; tu partida guardada no lo ve
function masDinero() {
  if (!TEST.on && !preparaPrueba('Paseo libre', 'l', paseoLibre)) return; TEST.back.money += 100000; S.money += 100000; closeNav(); closePanel(); toast('+100.000 €\nSolo en esta prueba');
}
function paseoLibre() { preparaPrueba('Paseo libre', 'l', paseoLibre); dressPlayer(); }
function openTest() {
  openPanel('🧪 ' + TEST.que, (mission ? 'Ahora: ' + mission.d.text(mission) + '\n' : '') + 'Es una prueba: tu partida guardada no cambia.', [back('Seguir probando'),
    { t: '📍 Ir al objetivo', off: !mission && !taxi, f: irAlObjetivo }, { t: '⏭️ Dar la misión por superada', off: !mission, f: superaMision }, { t: '🔁 Repetir desde el principio', f: () => TEST.otra() }, { t: '💶 Añadir 100.000 €', f: masDinero }, { t: '❤️ Salud, chaleco y munición', f: () => { S.hp = S.armor = 100; for (const k in WEAPONS) if (k !== 'punos') S.ammo[k] = (S.ammo[k] || 0) + WEAPONS[k].ammo; closePanel(); } }, { t: '👮 Quitar a la policía', off: !wanted, f: () => { clearWanted(); closePanel(); } }, { t: '🧭 Elegir otra prueba', f: openNav }, { t: '🚪 Salir de las pruebas', f: salirPruebas }]);
}
/* ---------- la pantalla ---------- */
const LUGARES = [['Puerta del Sol', -163, -14.5], ['Aeropuerto', -1230, -137], ['Campo de acrobacias', -824.25, 135.5], ['Puente de la base militar', 488, 56], ['Isla del Tesorillo', -82, 541], ['Cuatro Torres', 75.5, -473.5], ['Las Ventas', 287, -434.5], ['El Retiro', 344, 30], ['Templo de Debod', -565, -278.5]];
// una casa sin pagar: queda guardada como si la hubieras comprado
function casaGratis(k) {
  if (!S.casas.includes(k)) S.casas.push(k); if (TEST.on && TEST.back && !TEST.back.casas.includes(k)) TEST.back.casas = [...TEST.back.casas, k]; if (LISTA_CASAS.indexOf(k) > LISTA_CASAS.indexOf(S.hogar)) S.hogar = k; Snd.coin(); save(); toast(`${CASAS[k].n}\nYa es tuya`, 3); openNav();
}
function openNav() {
  cambia.paused(true); if (started) { releaseAll(); Snd.engine(-1); Snd.siren(0); } $('panel').classList.remove('on'); $('nav').classList.add('on'); const box = $('navLista'), hechas = probadas(); box.textContent = '';
  for (const b of $('navTabs').children) b.setAttribute('aria-selected', b.dataset.t === TEST.tab);
  const el = (tag, txt, cls, en) => { const e = document.createElement(tag); if (txt) e.textContent = txt; if (cls) e.className = cls; (en || box).appendChild(e); return e; };
  const ficha = (id, tit, txt, botones) => { const c = el('article', '', 'ficha'); el('h3', tit, '', c); if (hechas[id]) el('span', '✓ Probada', 'hecha', c); if (txt) el('p', txt, '', c); const f = el('div', '', 'fila', c); botones.forEach(([t, fn], i) => { const b = el('button', t, 'btn' + (i || !id ? '' : ' main'), f); b.type = 'button'; b.onclick = fn; }); };
  { const b = el('button', '💶 Añadir 100.000 €', 'btn'); b.type = 'button'; b.id = 'navDinero'; b.onclick = masDinero; }
  for (const k of LISTA_CASAS) if (CASAS[k].precio) { const mia = S.casas.includes(k), b = el('button', mia ? '🔑 ' + CASAS[k].n + ' · ya es tuya' : '🏠 Comprar ' + CASAS[k].n, 'btn'); b.type = 'button'; b.id = 'nav_' + k; b.disabled = mia; b.onclick = () => casaGratis(k); }
  if (TEST.tab === 'historia') MISSIONS.forEach((d, n) => {
    if (d.act) el('h2', d.act); const o = { sinEscena: $('navSin').checked }, ir = x => () => pruebaMision(n, Object.assign({}, o, { sinEscena: $('navSin').checked }, x));
    ficha('m' + n, d.name, d.brief, d.bank ? [['Sigilo', ir({ plan: 'sigilo' })], ['Disfraz', ir({ plan: 'disfraz' })], ['A lo bruto', ir({ plan: 'bruto' })]] : n > 1 && n !== 7 ? [['Con Nico', ir()], ['Con Vera', ir({ hero: 1 })]] : [['Empezar', ir()]]);
  });
  else if (TEST.tab === 'vecinos') VECINOS.forEach((v, i) => ficha(['v' + i + 0, 'v' + i + 1, 'v' + i + 2].every(k => hechas[k]) && (hechas['V' + i] = 1) && 'V' + i, CAST[v.id][0], [0, 1, 2].filter(n => hechas['v' + i + n]).length + ' de 3 capítulos probados', [0, 1, 2].map(n => ['Capítulo ' + (n + 1), () => pruebaVecino(i, n)])));
  else if (TEST.tab === 'vidas') for (const h of [0, 1]) { el('h2', 'Al cambiar a ' + HERO[h]); for (const v of VIDAS.filter(k => k.who === h)) ficha('o' + v.id, v.n, '«' + v.di + '»', [['Ver', () => pruebaVida(v.id)]]); }
  else if (TEST.tab === 'coches') for (const k of Object.keys(CAR_TYPES).filter(q => CAR_TYPES[q].m && CAR_TYPES[q].clase || q === 'deportivo')) { const t = CAR_TYPES[k]; ficha('c' + k, t.name, (t.clase || 'Deportivo') + ' · ' + Math.round(t.max * 3.6) + ' km/h' + (t.price ? ' · ' + t.price + ' € en Autos Goya' : ''), [['Conducir', () => pruebaCoche(k)]]); }
  else { ficha('', 'Bajar al metro', '', METRO.map(m => [m.name, () => pruebaMetro(m)])); ficha('', 'Aparecer en la calle', '', LUGARES.map(([n, x, z]) => [n, () => pruebaLugar(n, x, z)])); ficha('', 'Aparecer dentro', '', places.filter(p => interiors[p.id]).map(p => [p.name, () => pruebaLugar(p.name, 0, 0, p.id)])); }
  $('navEsc').style.display = TEST.tab === 'historia' ? '' : 'none'; box.scrollTop = 0;
}
function closeNav() { $('nav').classList.remove('on'); if (started) cambia.paused(false); }
for (const b of $('navTabs').children) b.onclick = () => { TEST.tab = b.dataset.t; openNav(); };
$('navClose').onclick = closeNav; $('testBtn').onclick = () => { if (!paused) openTest(); };
$('playTest').onclick = openNav;
// enlaces directos: #pruebas, #mision-7, #vida-trono, #metro-1
function rutaPrueba() {
  const [, k, id] = location.hash.match(/^#(pruebas|mision|vida|metro|coche)(?:-([a-z0-9-]+))?$/) || []; if (!k) return; if (k === 'pruebas') return openNav(); if (k === 'metro') { const m = METRO[(id || 1) - 1] || METRO[0], b = $('playTest'); b.textContent = '🧪 PROBAR: metro de ' + m.name; b.classList.add('main'); $('play').classList.remove('main'); b.onclick = () => pruebaMetro(m); return; }
  if (k === 'coche') { if (!COCHES[id]) { TEST.tab = 'coches'; return openNav(); } const b = $('playTest'); b.textContent = '🧪 PROBAR: ' + COCHES[id].name; b.classList.add('main'); $('play').classList.remove('main'); b.onclick = () => pruebaCoche(id); return; }
  const v = k === 'vida' && VIDAS.find(q => q.id === id), n = id - 1; if (!v && !(k === 'mision' && MISSIONS[n])) return openNav();
  const b = $('playTest'); b.textContent = '🧪 PROBAR: ' + (v ? v.n : MISSIONS[n].name); b.classList.add('main'); $('play').classList.remove('main'); b.onclick = () => v ? pruebaVida(id) : pruebaMision(n);
}

export { closeNav, openNav, rutaPrueba };
