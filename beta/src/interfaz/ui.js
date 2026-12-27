/* Controles táctiles, HUD, mapa, menús y tiendas */
import { $, angDiff, clamp, eur } from '../nucleo/utiles.js';
import { aporta, escucha, exitCar, releaseAll, resize, save, toast } from '../nucleo/eventos.js';
import { WEAPONS } from '../contenido/armas.js';
import { CAST } from '../contenido/personajes.js';
import { NET, P, S, camYaw, cambia, cars, cops, hidden, input, melee_, mission, paused, peds, started, taxi, wanted } from '../nucleo/estado.js';
import { camera, renderer, scene } from '../motor/escena.js';
import { alzaCamara } from '../motor/relieve.js';
import { Q, QUALITY, applyPixelRatio, gfx, guessQuality, setQuality, updateGfx } from '../motor/gfx.js';
import { LZ } from '../motor/luces.js';
import { places } from '../mundo/world.js';
import { isAir } from '../vehiculos/modelos.js';
import { BRIDGES, EDGES, LAKE, LANDS, METRO, NODES, PIER, barrioAt, findRoute, inCity, isWater, nearestEdge } from '../mundo/madrid.js';
import { BASE, ISLAND, RAMPS } from '../mundo/mapa2.js';
import { Radio } from '../motor/radio.js';
import { Snd } from '../motor/audio.js';
import { back, closePanel, openPanel } from '../motor/paneles.js';
import { KEY, load } from '../juego/guardado.js';
import { solids } from '../motor/colisiones.js';
import { removeCar } from '../vehiculos/vehiculos.js';
import { enPantalla } from '../personajes/peatones.js';
import { guns } from '../juego/combate.js';
import { alternaAgachado, nearestCar } from '../juego/jugador.js';
import { subeA } from '../juego/subir.js';
import { context } from '../juego/acciones.js';
import { MISSIONS, START, failMission, startMission, target } from '../juego/encargos.js';
import { SIGUE, cambiaSigue } from '../juego/camara_sigue.js';
import { initGame, startGame, update } from '../juego/bucle.js';
import { robbable } from '../juego/robos.js';
import { canFire } from '../juego/militar.js';
import { DEALS, openCheats } from '../juego/negocios.js';
import { weaponIcon } from '../juego/armas.js';
import { CINE, cineFrame } from '../historia/cine.js';
import { atracar, hablar, provocar } from '../personajes/gestos.js';
import { hasMate, scene_, tapTalk } from '../historia/historia.js';
import { netFrame, netPlayers, openChat, openOnline } from '../online/online.js';
import { VECINOS } from '../historia/vecinos.js';
import { pintaVista } from '../juego/casas/vista.js';
import { VIDA, swapHero } from '../historia/vidas.js';
import { closeNav, openNav, rutaPrueba } from './pruebas.js';
let toastT = 0, redT = 0;
escucha('toast', (msg, secs) => { $('toast').textContent = msg; toastT = secs || 2; });
escucha('daño', () => { redT = .25; });

/* ---------- paneles ---------- */

escucha('oferta', function offerMission() {
  const d = MISSIONS[S.mission % MISSIONS.length];
  openPanel(d.name, `${d.brief}\n\nRecompensa: ${d.pay ? eur(d.pay) : 'lo que saquéis de la cámara'}`, [{ t: 'Aceptar', main: true, f: () => { closePanel(); startMission(); } }, { t: 'Ahora no', f: closePanel }]);
});

function openCast() {
  const ar = n => ['por empezar', 'capítulo 1 de 3', 'capítulo 2 de 3', 'completa'][n];
  openPanel('Personajes', `Nico Salcedo · Llegó a la isla para tres días. Atraca más rápido.
${S.vera ? 'Vera Montoya · Mecánica y exconductora de ambulancias. Quiere recuperar el taller de su padre. Conduce mejor.' : '??? · Alguien con más morro que tú.'}
La Chata · Dueña de la taberna de Lavapiés.
${S.mission > 3 ? 'El Cangrejo · ' + (S.cangrejoLibre ? 'Te debe una.' : 'No te guarda cariño.') : ''}
${S.mission > 3 ? 'El Marqués · Compra deudas y vacía edificios.' : ''}

Vecinos
${VECINOS.map(v => `${CAST[v.id][0].split(',')[0]}, ${v.donde}: ${ar(S.arcs[v.id])}`).join('\n')}

Fama en el barrio: ${S.rep} · Encargos: ${S.favors}`.replace(/\n{3,}/g, '\n\n'), [{ t: 'Volver', main: true, f: openMenu }]);
}
function openMenu() {
  openPanel('Menú', mission ? mission.d.name + ': ' + mission.d.text(mission) : taxi ? 'Trabajando de taxista' : 'Las misiones empiezan en el círculo morado (M), junto a tu piso.', [
    back('Seguir jugando'),
    { t: `⇄ Jugar como ${S.hero ? 'Nico' : 'Vera'}`, off: !hasMate(), f: () => { closePanel(); swapHero(); } },
    { t: '🧪 Navegador de misiones (pruebas)', f: openNav },
    { t: '📖 Personajes', f: openCast },
    { t: NET.on ? '🌐 Online: sala ' + NET.code : '🌐 Jugar online', f: () => openOnline() },
    { t: '🗺️ Mapa y GPS', f: () => { $('panel').classList.remove('on'); openMap(); } },
    { t: '🃏 Trucos', f: openCheats },
    { t: '❓ Cómo se juega', f: () => openPanel('Cómo se juega', 'A pie: joystick para andar. La cámara se coloca sola detrás de ti; si la mueves con el dedo, manda el dedo. CORRER: mantén pulsado, o da un toque para dejarlo puesto. AGACHAR (tecla X): vas sin hacer ruido y te tapa cualquier mueble bajo; corriendo o saltando te levantas.\nCon la gente: acércate y elige HABLAR, PROVOCAR o ATRACAR; cada cual reacciona según su carácter.\nTeclado: Enter sube y baja de los vehículos, Mayús corre, 1-2-3 hablan, provocan y atracan, R cambia de emisora. PEGAR / DISPARAR, SALTAR y ARMA.\nEn coche o moto: joystick para girar, GAS, FRENO (marcha atrás), DERRAPE y CLAXON.\nHelicóptero: SUBIR, BAJAR y joystick. Hay uno en las Cuatro Torres y otro en el aeródromo.\nHABLAR: acércate a cualquiera. Los vecinos con ! tienen su propia historia. El metro (puntos azules) te lleva por la ciudad.\nVera te acompaña desde la segunda misión: 👥 cambia de personaje.\nAviones: ACELERA y, con velocidad, joystick arriba para despegar; izquierda y derecha para virar. En el aire, el botón rosa salta en paracaídas.\nTanque, caza y helicóptero militar: botón FUEGO. Desde un coche también puedes disparar.\nBase militar al este, aeródromo con rampas al oeste, isla al sur. Compra negocios (discos verdes) para ganar dinero.\nLancha: al final del muelle de la playa.\nEl botón rosa sirve para subir, robar, entrar y comprar.\nAtracos: entra en cualquier negocio con un arma en la mano, acércate al mostrador y pulsa ATRACAR. Quédate cerca hasta vaciar la caja.\nPolicía: si te paras, bajan del coche e intentan sacarte del tuyo. ¡Acelera!\nUn taxi permite trabajar de taxista. En los locales, acércate al mostrador.\nArmas: ARMA cambia entre las que llevas; hay más en la armería (A) y tiradas por la calle (puntos azules del mapa).\nBusca los 10 gatos de cristal rosas.\nPara perder a la policía: escóndete, paga, duerme o ve al taller.\nTeclado: WASD, J (gas o disparar), K (freno), espacio, L y E.', [back()]) },
    { t: '📻 Emisora: ' + Radio.name, f: () => { Snd.nextStation(); openMenu(); } }, { t: Radio.voices ? '🎙️ Voces: sí' : '🎙️ Voces: no', f: () => { Radio.toggleVoices(); openMenu(); } },
    { t: `🔦 Deslumbramiento: ${LZ.suave ? 'suave' : 'realista'}`, f: () => { LZ.suave = !LZ.suave; try { localStorage.setItem('neonCiega', LZ.suave ? '0' : '1'); } catch (e) { /* sin almacenamiento */ } openMenu(); } },
    { t: `🎥 Cámara al caminar: ${SIGUE.libre ? 'libre' : 'te sigue sola'}`, f: () => { cambiaSigue(); openMenu(); } },
    { t: `🖥️ Gráficos: ${autoQ ? 'auto, ' : ''}${gfx.quality === 'minima' ? 'mínima (modo tostadora)' : gfx.quality}`, f: () => { autoQ = false; const q = Object.keys(QUALITY); changeQuality(q[(q.indexOf(gfx.quality) + 1) % 4], true); openMenu(); } },
    { t: Snd.enabled ? '🔊 Sonido: sí' : '🔇 Sonido: no', f: () => { Snd.toggle(); openMenu(); } },
    { t: '✖ Abandonar misión o trabajo', off: !mission && !taxi, f: () => { failMission('Abandonada'); cambia.taxi(null); closePanel(); } },
    { t: '🗑️ Borrar partida', f: () => openPanel('¿Borrar la partida?', 'Perderás dinero, armas, ropa, vehículos y progreso.', [{ t: 'Sí, borrar', f: () => { cambia.started(false); try { localStorage.removeItem(KEY); } catch (e) {} location.reload(); } }, back('No, volver')]) },
  ]);
}

/* ---------- mapa ---------- */
const mapBase = document.createElement('canvas');
const MB = gfx.low ? 1000 : 1560, MSZ = 2760, MAP = { x0: -1810, z0: -1180, s: MB / MSZ };
function drawMapBase() {
  mapBase.width = mapBase.height = MB;
  const g = mapBase.getContext('2d'), s = MAP.s; g.setTransform(s, 0, 0, s, -MAP.x0 * s, -MAP.z0 * s);
  const rect = (x0, z0, x1, z1, c) => { g.fillStyle = c; g.fillRect(x0, z0, x1 - x0, z1 - z0); }, disc = (x, z, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, z, r, 0, 7); g.fill(); };
  rect(-1810, -1180, 950, 1580, '#1f8aa6');
  for (const orilla of [1, 0]) for (const l of LANDS) { g.fillStyle = orilla ? '#e3cf9f' : l.green ? '#5f8f55' : '#d3ccc0'; g.strokeStyle = '#e3cf9f'; g.lineWidth = 26; g.beginPath(); g.moveTo(l.x - l.hw + l.r, l.z - l.hd); g.arcTo(l.x + l.hw, l.z - l.hd, l.x + l.hw, l.z + l.hd, l.r); g.arcTo(l.x + l.hw, l.z + l.hd, l.x - l.hw, l.z + l.hd, l.r); g.arcTo(l.x - l.hw, l.z + l.hd, l.x - l.hw, l.z - l.hd, l.r); g.arcTo(l.x - l.hw, l.z - l.hd, l.x + l.hw, l.z - l.hd, l.r); g.closePath(); if (orilla) g.stroke(); g.fill(); }
  for (const b of BRIDGES) rect(b.x0, b.z0, b.x1, b.z1, '#55555f'); disc(ISLAND.x, ISLAND.z, ISLAND.r, '#f2d492'); disc(ISLAND.x, ISLAND.z, 38, '#63b85c'); rect(PIER.x0, PIER.z0, PIER.x1, PIER.z1, '#9c6b43'); rect(-187, 372, 23, 404, '#f2d492');
  rect(BASE.x0, BASE.z0, BASE.x1, BASE.z1, '#8c8f7c'); rect(589.7, 156.5, 843.7, 184.5, '#4a4a55'); rect(-986, 149.5, -746, 181.5, '#6b6b70'); rect(-948, 69.5, -891, 149.5, '#7d7d80'); rect(-1700, -452, -780, -408, '#55555f'); rect(-1610, -365, -860, -188, '#8f8f94'); rect(-1560, -188, -900, -148, '#e6dcc4'); rect(-1560, -144, -756, -128, '#55555f'); rect(-768, -144, -754, 172, '#55555f'); for (const r of RAMPS) disc(r.x, r.z, 6, '#c98a3a');
  for (const [x0, z0, x1, z1] of [[278, -155.5, 410, 273.5], [-619, -332.5, -541, -260.5], [-595, -179.5, -517, -137.5], [-451, -334, -373, -295]]) rect(x0, z0, x1, z1, '#63b85c'); rect(LAKE.x - LAKE.hw, LAKE.z - LAKE.hd, LAKE.x + LAKE.hw, LAKE.z + LAKE.hd, '#1f8aa6');
  for (const o of solids) if (o.x1 - o.x0 > 5) { if (!o.r) rect(o.x0, o.z0, o.x1, o.z1, '#a59d92'); else { const r = o.r; g.save(); g.translate(r.cx, r.cz); g.rotate(Math.atan2(r.s, r.c)); rect(-r.hw, -r.hd, r.hw, r.hd, '#a59d92'); g.restore(); } }
  g.lineCap = 'round'; for (const e of EDGES) { g.strokeStyle = e.ped ? '#e6cfb2' : '#4a4a55'; g.lineWidth = e.hw * 2; g.beginPath(); g.moveTo(e.a.x, e.a.z); g.lineTo(e.b.x, e.b.z); g.stroke(); }
  for (const n of Object.values(NODES)) if (n.rb) { disc(n.x, n.z, n.rb, '#4a4a55'); disc(n.x, n.z, n.rb * .4, '#63b85c'); }
}
function markers() {
  const list = places.map(p => ({ x: p.x, z: p.z, i: p.icon, c: p.color }));
  list.push({ x: -82, z: 430, i: '⛵', c: '#fff' }, { x: 715.7, z: 48.5, i: '✖', c: '#ff5964' }, { x: -1230, z: -168, i: '✈', c: '#ffd166' }, { x: ISLAND.x, z: ISLAND.z, i: '?', c: '#8dff9a' });
  for (const d of DEALS) list.push({ x: d.x, z: d.z, i: S.deals.includes(d.id) ? '✓' : '€', c: '#4ade80' });
  for (const r of netPlayers()) list.push({ x: r.x, z: r.z, i: r.name[0], c: r.tint, edge: true });
  if (!mission) { list.push({ x: START.x, z: START.z, i: 'M', c: '#c77dff', edge: true }); for (const v of VECINOS) if (S.arcs[v.id] < 3) list.push({ x: v.x, z: v.z, i: '!', c: '#ffd166' }); }
  for (const m of METRO) list.push({ x: m.x, z: m.z, i: '', c: '#4d8dff' });
  for (const c of cops) if (!c.down) list.push({ x: c.x, z: c.z, i: '', c: '#ff2030' });
  for (const o of guns) if (o.wait <= 0) list.push({ x: o.x, z: o.z, i: '', c: '#3ee6e0' });
  for (const c of cars) if (c.chase) list.push({ x: c.x, z: c.z, i: '', c: '#ff2030' });
  const t = target(); if (t) list.push({ x: t.x, z: t.z, i: '★', c: '#ffd166', edge: true });
  return list;
}
let rt = { t: 0 };
function route(to) {      // recorrido por las calles; se recalcula dos veces por segundo
  if (isAir(P.car) || (P.car && P.car.type === 'lancha') || isWater(P.x, P.z)) return [[P.x, P.z], [to.x, to.z]];
  const now = performance.now(); if (now > rt.t || rt.x !== to.x || rt.z !== to.z) rt = { t: now + 500, x: to.x, z: to.z, r: findRoute(P, to, !!P.car) };
  rt.r[0] = [P.x, P.z]; return rt.r;
}
function dot(g, x, y, r, m) {
  g.fillStyle = m.c; g.beginPath(); g.arc(x, y, m.i ? r : r * .55, 0, 7); g.fill();
  if (m.i) { g.fillStyle = '#140f2a'; g.font = `900 ${r * 1.3}px system-ui`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(m.i, x, y + 1); }
}
function drawMini() {
  const g = $('mini').getContext('2d'), R = 112, z = P.car && isAir(P.car) ? .7 : 1.4;
  const c = Math.cos(camYaw), s = Math.sin(camYaw);
  const proj = (x, zz) => { const dx = x - P.x, dz = zz - P.z; return [R + (-dx * c + dz * s) * z, R - (dx * s + dz * c) * z]; };
  g.save(); g.beginPath(); g.arc(R, R, R, 0, 7); g.clip();
  g.fillStyle = '#1f8aa6'; g.fillRect(0, 0, 224, 224);
  if (P.inside && P.inside.mini) P.inside.mini(g, (x, zz) => { const q = proj(x, zz); return [R + (q[0] - R) * 3, R + (q[1] - R) * 3]; });
  if (!P.inside) {
    const o = proj(MAP.x0, MAP.z0), k = z / MAP.s;
    g.setTransform(-c * k, -s * k, s * k, -c * k, o[0], o[1]); g.drawImage(mapBase, 0, 0); g.setTransform(1, 0, 0, 1, 0, 0);
    const t = target();
    if (t) { g.strokeStyle = '#ff4fa3'; g.lineWidth = 6; g.lineJoin = 'round'; g.beginPath(); route(t).forEach((p, i) => { const q = proj(p[0], p[1]); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); g.stroke(); }
    for (const m of markers()) {
      let [x, y] = proj(m.x, m.z); const d = Math.hypot(x - R, y - R);
      if (d > R - 12) { if (!m.edge) continue; x = R + (x - R) * (R - 14) / d; y = R + (y - R) * (R - 14) / d; }
      dot(g, x, y, 12, m);
    }
  }
  g.translate(R, R); g.rotate(P.inside && !P.inside.mini ? 0 : angDiff(camYaw, P.a));
  g.fillStyle = '#fff'; g.strokeStyle = '#140f2a'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, -13); g.lineTo(9, 10); g.lineTo(0, 5); g.lineTo(-9, 10); g.closePath(); g.fill(); g.stroke();
  g.restore();
}
// el mapa grande enseña toda la isla o solo el centro
let mapAll = false;
const mapView = () => mapAll ? { x0: -705, z0: -510, w: 1560 } : { x0: -372, z0: -358, w: 1240 * .7 };
function drawFullMap() {
  const g = $('mapCv').getContext('2d'), v = mapView(), s = 1200 / v.w;
  const X = x => (x - v.x0) * s, Y = z => (z - v.z0) * s;
  g.fillStyle = '#1f8aa6'; g.fillRect(0, 0, 1200, 900);
  g.drawImage(mapBase, (MAP.x0 - v.x0) * s, (MAP.z0 - v.z0) * s, MSZ * s, MSZ * s);
  const t = target(), here = P.inside ? P.back : P;
  if (t && !P.inside) { g.strokeStyle = '#ff4fa3'; g.lineWidth = 7; g.beginPath(); route(t).forEach((p, i) => i ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1]))); g.stroke(); }
  for (const m of markers()) dot(g, X(m.x), Y(m.z), mapAll ? 13 : 17, m);
  dot(g, X(here.x), Y(here.z), 21, { i: 'TÚ', c: '#fff' }); $('mapZoom').textContent = mapAll ? '🔍 Ver el centro' : '🗺️ Ver toda la isla';
}
function openMap() { cambia.paused(true); releaseAll(); Snd.engine(-1); Snd.siren(0); $('mapScreen').classList.add('on'); const h = P.inside ? P.back : P; mapAll = !inCity(h.x, h.z); drawFullMap(); }
$('mapZoom').onclick = () => { mapAll = !mapAll; drawFullMap(); };
$('mapCv').addEventListener('pointerdown', e => {
  const r = e.currentTarget.getBoundingClientRect(), v = mapView();
  cambia.waypoint({ x: (e.clientX - r.left) / r.width * v.w + v.x0, z: (e.clientY - r.top) / r.height * v.w * .75 + v.z0 });
  drawFullMap();
  if (mission || taxi) toast('El GPS sigue la misión activa');
});
$('mapClose').onclick = () => { $('mapScreen').classList.remove('on'); cambia.paused(false); };

/* ---------- controles ---------- */
const keys = {};
let stickId = null, camId = null, lastX = 0, lastY = 0;
function moveStick(e) {
  const r = $('stick').getBoundingClientRect();
  let x = (e.clientX - r.left - 60) / 46, y = (e.clientY - r.top - 60) / 46;
  const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; }
  input.x = x; input.y = y; $('knob').style.transform = `translate(${x * 42}px,${y * 42}px)`;
}
function endStick() { stickId = null; input.x = input.y = 0; $('knob').style.transform = ''; }
escucha('soltar', function releaseAll() {
  endStick(); camId = null; input.camToca = false; input.a = input.b = input.c = input.d = input.e = false;
  for (const k in keys) keys[k] = false;
  document.querySelectorAll('.pad').forEach(b => b.classList.remove('on'));
});
$('stickZone').addEventListener('pointerdown', e => { stickId = e.pointerId; e.currentTarget.setPointerCapture(e.pointerId); moveStick(e); });
$('stickZone').addEventListener('pointermove', e => { if (e.pointerId === stickId) moveStick(e); });
for (const ev of ['pointerup', 'pointercancel']) $('stickZone').addEventListener(ev, e => { if (e.pointerId === stickId) endStick(); });
const cv = $('game');
cv.addEventListener('pointerdown', e => { if (camId === null) { camId = e.pointerId; input.camToca = true; lastX = e.clientX; lastY = e.clientY; cv.setPointerCapture(e.pointerId); } });
cv.addEventListener('pointermove', e => { if (e.pointerId !== camId) return; input.camDrag += e.clientX - lastX; input.pitchDrag += e.clientY - lastY; lastX = e.clientX; lastY = e.clientY; });
for (const ev of ['pointerup', 'pointercancel']) cv.addEventListener(ev, e => { if (e.pointerId === camId) { camId = null; input.camToca = false; } });
for (const [id, k] of [['bA', 'a'], ['bB', 'b'], ['bC', 'c'], ['bD', 'd'], ['bE', 'e']]) {
  const b = $(id);
  b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); input[k] = true; b.classList.add('on'); });
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(ev, () => { input[k] = false; b.classList.remove('on'); });
}
let ctx = null;
$('bAg').addEventListener('pointerdown', e => { e.preventDefault(); if (!paused) alternaAgachado(); });
$('bUse').addEventListener('pointerdown', e => { e.preventDefault(); if (ctx && !paused) ctx.run(); });
$('bUse2').addEventListener('pointerdown', e => { e.preventDefault(); if (ctx && ctx.also && !paused) ctx.also.run(); });
$('mini').addEventListener('pointerdown', openMap);
$('menuBtn').onclick = openMenu; $('chatBtn').onclick = openChat; $('heroBtn').onclick = () => { if (!paused) swapHero(); };
document.addEventListener('contextmenu', e => e.preventDefault());

const KEYMAP = { KeyJ: 'a', KeyK: 'b', ShiftLeft: 'b', ShiftRight: 'b', Space: 'c', KeyL: 'd', KeyF: 'e' };
function keyAxes() {
  input.x = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);
  input.y = (keys.KeyS || keys.ArrowDown ? 1 : 0) - (keys.KeyW || keys.ArrowUp ? 1 : 0);
}
addEventListener('keydown', e => {
  if (!started) return;
  if (e.target.tagName === 'INPUT') return;
  if (scene_) { if (/^(Space|Enter|KeyE|Escape)$/.test(e.code) && !e.repeat && !scene_.lines[scene_.i].choice) { e.preventDefault(); tapTalk(); } return; }
  if (e.code === 'Escape') { if (VIDA.cambia) return; if (paused) { $('mapScreen').classList.remove('on'); closeNav(); closePanel(); } else openMenu(); return; }
  if (paused) return;
  if (KEYMAP[e.code]) { input[KEYMAP[e.code]] = true; e.preventDefault(); }
  else if (/Enter$/.test(e.code)) { e.preventDefault(); if (e.repeat || P.dead || P.stun > 0) return; const near = !P.car && !P.inside && nearestCar(); if (P.car) exitCar(); else if (near) subeA(near); else if (ctx) ctx.run(); }      // Enter: subir y bajar
  else if (e.code === 'KeyE' && !e.repeat) { if (ctx) ctx.run(); }
  else if (/^Digit[123]$/.test(e.code) && ctx && ctx.ped) [hablar, provocar, atracar][e.code[5] - 1](ctx.ped);
  else if (e.code === 'KeyR' && Radio.on) Snd.nextStation();
  else if (e.code === 'KeyM') openMap(); else if (e.code === 'KeyC') swapHero(); else if (e.code === 'KeyX' && !e.repeat) alternaAgachado();      // la C ya cambia de personaje
  else if (/^(Key[WASD]|Arrow)/.test(e.code)) { keys[e.code] = true; keyAxes(); e.preventDefault(); }
});
addEventListener('keyup', e => {
  if (KEYMAP[e.code]) input[KEYMAP[e.code]] = false;
  else if (keys[e.code]) { keys[e.code] = false; keyAxes(); }
});

for (const [id, f] of [['aHabla', p => hablar(p)], ['aProvoca', p => provocar(p)], ['aAtraca', p => atracar(p)]]) $(id).addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (ctx && ctx.ped && !paused) f(ctx.ped); });
$('radio').addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); Snd.nextStation(); });

/* ---------- HUD ---------- */
let hudT = 0, last = {};
function set(id, prop, v) { const k = id + prop; if (last[k] !== v) { last[k] = v; $(id)[prop] = v; } }
function padLabel(id, icon, text) { set(id, 'innerHTML', `<b>${icon}</b>${text}`); }
function updateHud(dt) {
  const gone = !!P.dead && !P.arrest; if (last.gone !== gone) { last.gone = gone; cv.classList.toggle('gone', gone); }
  toastT -= dt; if (toastT <= 0) set('toast', 'textContent', ''); else set('toast', 'textContent', $('toast').textContent);
  redT -= dt; const red = redT > 0; if (last.red !== red) { last.red = red; $('hud').style.boxShadow = red ? 'inset 0 0 70px 20px #e6394699' : 'none'; }
  ctx = context();
  Radio.frame(dt, !!scene_ || paused, !!scene_); const rs = Radio.on && !scene_ ? '' : 'none'; if ($('radio').style.display !== rs) $('radio').style.display = rs; if (!rs) { const so = Radio.playing, el = $('radio').children; if (last.rn !== Radio.name) el[0].textContent = '📻 ' + (last.rn = Radio.name); const tx = Radio.line || (so ? `${so[0]} · ${so[1]}` : 'Toca para encenderla'); if (last.rt !== tx) el[1].textContent = last.rt = tx; }
  set('bUse', 'textContent', ctx ? ctx.label : ''); const otra = ctx && ctx.also; set('bUse2', 'textContent', otra ? otra.label : ''); if (last.otra !== !!otra) { last.otra = !!otra; $('bUse2').style.display = otra ? '' : 'none'; }
  const ped = ctx && ctx.ped; if (last.acts !== !!ped) { last.acts = !!ped; $('acts').style.display = ped ? 'flex' : 'none'; } const use = ctx && !ped ? '' : 'none'; if ($('bUse').style.display !== use) $('bUse').style.display = use;
  hudT -= dt; if (hudT > 0) return; hudT = Q().hud;
  const c = P.car;
  if (!c) {
    const melee = WEAPONS[S.weapon].melee;
    if (robbable()) padLabel('bA', '💰', 'ATRACAR');
    else padLabel('bA', S.weapon === 'punos' ? '👊' : melee ? '🏏' : S.weapon === 'cohete' ? '🚀' : S.weapon === 'granada' ? '💣' : '🔫', melee ? 'PEGAR' : 'DISPARAR');
    padLabel('bB', '🏃', P.run ? 'CORRIENDO' : 'CORRER'); $('bB').classList.toggle('on', !!P.run); padLabel('bC', '⤴', 'SALTAR'); padLabel('bD', '🔁', 'ARMA'); padLabel('bAg', P.agachado ? '⤒' : '⤓', P.agachado ? 'DE PIE' : 'AGACHAR'); $('bAg').classList.toggle('on', !!P.agachado);
  } else if (c.t.plane) { padLabel('bA', '▲', 'ACELERAR'); padLabel('bB', '▼', 'FRENAR'); padLabel('bC', '📻', 'RADIO'); padLabel('bD', '–', ''); }
  else if (c.t.heli) { padLabel('bA', '▲', 'SUBIR'); padLabel('bB', '▼', 'BAJAR'); padLabel('bC', '📻', 'RADIO'); padLabel('bD', '–', ''); }
  else { padLabel('bA', '▲', 'GAS'); padLabel('bB', '▼', 'FRENO'); const rd = c.type === 'lancha' || c.t.big; padLabel('bC', rd ? '📻' : '⟲', rd ? 'RADIO' : 'DERRAPE'); padLabel('bD', '📢', 'CLAXON'); }
  const fire = c ? canFire(c) : S.weapon === 'franco' && !P.inside, fd = fire ? '' : 'none'; if ($('bE').style.display !== fd) $('bE').style.display = fd;
  if (fire) padLabel('bE', c ? '💥' : '🎯', c ? 'FUEGO' : 'MIRA'); const cr = P.zoom ? 'block' : 'none'; if ($('cross').style.display !== cr) $('cross').style.display = cr;
  const hd = c && isAir(c) ? 'none' : ''; if ($('bD').style.display !== hd) $('bD').style.display = hd;
  const ag = c ? 'none' : ''; if ($('bAg').style.display !== ag) $('bAg').style.display = ag;
  set('money', 'textContent', eur(S.money));
  set('stars', 'textContent', wanted ? '★'.repeat(wanted) + '☆'.repeat(5 - wanted) : '');
  set('stars', 'className', wanted && hidden > 1 ? 'blink' : '');
  $('hp').firstChild.style.width = clamp(S.hp, 0, 100) + '%';
  $('ar').firstChild.style.width = clamp(S.armor, 0, 100) + '%';
  const wk = P.car && P.car.t.gun ? '' : S.weapon; if (hudGun !== wk) { hudGun = wk; const src = wk && weaponIcon(wk), im = $('gunImg'); im.style.display = src ? '' : 'none'; if (src) im.src = src; }
  set('wName', 'textContent', P.car && P.car.t.gun ? (P.car.t.gun === 'cannon' ? 'Cañón' : 'Misiles') : melee_(S.weapon) ? WEAPONS[S.weapon].name : `${WEAPONS[S.weapon].name} · ${S.ammo[S.weapon] || 0}`);
  set('clock', 'textContent', String(S.time | 0).padStart(2, '0') + ':' + String((S.time % 1 * 60) | 0).padStart(2, '0'));
  set('speed', 'textContent', c ? `${Math.round(Math.abs(c.v) * 4)} km/h` + (isAir(c) ? ` · ${Math.round(c.y)} m` : c.marcha ? ` · ${c.v < -.5 ? 'R' : c.marcha + 'ª'}` : '') + (c.hp < c.t.hp * .4 ? ' ⚠️' : '') : '');
  set('objective', 'textContent', mission ? mission.d.text(mission) : taxi ? (taxi.stage ? 'Lleva al pasajero a su destino' : 'Recoge al pasajero') : '');
  set('heroBtn', 'textContent', S.hero ? '⇄ Nico' : '⇄ Vera'); const hb = hasMate() ? '' : 'none'; if ($('heroBtn').style.display !== hb) $('heroBtn').style.display = hb;
  if (!P.inside) { const n = nearestEdge(P.x, P.z); set('zone', 'textContent', barrioAt(P.x, P.z) + (n.d < n.e.hw + 5 && n.e.name !== barrioAt(P.x, P.z) ? ' · ' + n.e.name : '')); } else set('zone', 'textContent', P.inside.place ? P.inside.place.name + (P.inside.donde ? P.inside.donde() : '') : '');
  drawMini();
}

/* ---------- arranque ---------- */
escucha('pantalla', function resize() {
  if (!renderer) return;
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
  camera.fov = camera.aspect < 1 ? 74 : 62;
  camera.updateProjectionMatrix();
});
// calidad: la elegida por el jugador o, si no hay, baja sola cuando el móvil va justo
let hudGun = null, autoQ = true, slowT = 0, frames = 0;
function changeQuality(q, keep) {
  setQuality(q); resize();
  const o = Q(); for (const c of [...cars]) if (c.driver === 'npc' && cars.filter(k => k.ai).length > o.cars && !c.keep) removeCar(c);
  while (peds.length > o.peds) { const i = peds.findIndex(p => !p.keep && !enPantalla(p.x, p.z)); if (i < 0) break; scene.remove(peds[i].mesh); peds.splice(i, 1); }
  if (keep) try { localStorage.setItem('puertoNeonGfx', q); } catch (e) { /* sin almacenamiento */ }
}
function watchFps(dt) {
  if (!autoQ || document.hidden) return;
  slowT += dt; frames++;
  if (slowT < 2.5) return;
  const fps = frames / slowT; slowT = frames = 0;
  if (fps > 27) return;
  // primero baja la resolución y, si no basta, el nivel de calidad
  const q = Object.keys(QUALITY), i = q.indexOf(gfx.quality);
  if (gfx.scale > .72) { gfx.scale -= .14; applyPixelRatio(); resize(); } else if (i < 3) changeQuality(q[i + 1]); else if (gfx.scale > .5) { gfx.scale -= .1; applyPixelRatio(); resize(); }
}
let prev = 0, saveT = 0, drawT = 9;
function loop(now) {
  requestAnimationFrame(loop);
  netFrame(Math.min(.1, (now - prev) / 1000 || 0));
  const dt = Math.min(.05, (now - prev) / 1000 || 0), lastFrame = prev; prev = now;
  if (!started) { // vista aérea de portada
    const a = now / 14000; camera.position.set(60 + Math.sin(a) * 230, 105, -40 + Math.cos(a) * 230); camera.lookAt(60, 0, -40); alzaCamara(camera, 60, -40);
    updateGfx(scene, camera, 18.7, now / 1000, 60, -40, false);
  } else if (CINE.on) { cineFrame(dt); return;
  } else if (!paused) {
    watchFps((now - lastFrame) / 1000); update(P.dead && !P.arrest ? dt * .5 : dt); updateHud(dt);
    saveT += dt; if (saveT > 5) { saveT = 0; if (!P.dead) save(); }
  }
  // con un menú abierto o en la portada basta con unos pocos fotogramas
  drawT += (now - lastFrame) / 1000; if ((paused && started && drawT < (NET.on ? .05 : .25)) || (!started && drawT < (gfx.flat ? .2 : .03))) return;
  // las pruebas dibujan de tarde en tarde para no gastar el procesador, pero la cámara y la escena se ponen al día igual
  if (window.DIBUJA_CADA && drawT < window.DIBUJA_CADA) { scene.updateMatrixWorld(); camera.updateMatrixWorld(); return; }
  drawT = 0; if (!started || !pintaVista(renderer)) renderer.render(scene, camera);
}
function begin(resume) {
  Snd.init();
  $('title').classList.remove('on'); $('hud').style.display = 'block';
  startGame(); cambia.paused(false);
  if (!resume) {
    toast(S.moved ? 'El mapa ahora es Madrid\nConservas dinero, armas, ropa y vehículos' : 'Bienvenido a la isla de Madrid\nEl círculo morado tiene trabajo', 5); S.moved = false;
    const el = document.documentElement;
    if (matchMedia('(pointer: coarse)').matches && el.requestFullscreen) el.requestFullscreen().catch(() => {});
  }
}
function boot(data) {
  if (!window.THREE) { $('loadMsg').textContent = 'No se ha podido cargar el motor 3D. Revisa la conexión y recarga.'; $('play').disabled = true; return; }
  let q = null; try { q = localStorage.getItem('puertoNeonGfx'); } catch (e) { /* sin almacenamiento */ }
  if (QUALITY[q]) autoQ = false;
  gfx.quality = QUALITY[q] ? q : guessQuality(); gfx.flat = gfx.low = !!Q().flat;
  try { initGame(cv); } catch (e) { $('loadMsg').textContent = 'Este navegador no puede mostrar gráficos 3D (WebGL).'; $('play').disabled = true; console.error(e); return; }
  load(data && data.S);
  drawMapBase();
  setQuality(gfx.quality);
  addEventListener('resize', resize); resize();
  document.addEventListener('visibilitychange', () => { if (document.hidden) { releaseAll(); save(); Snd.pause(true); } else Snd.pause(false); });
  $('play').onclick = () => begin(false); $('playNet').onclick = () => { begin(false); openOnline(); };
  if (data && data.playing) begin(true); else rutaPrueba();
  window.claude?.hot?.snapshot(() => ({ S, playing: started }));
  requestAnimationFrame(loop);
}
// lo pide src/main.js cuando ya están cargados todos los archivos
escucha('arrancar', () => { window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data ?? {}); });
escucha('redibuja', () => { drawT = 9; });

aporta('plano', () => ({ MAP, mapBase }));

export { begin };
