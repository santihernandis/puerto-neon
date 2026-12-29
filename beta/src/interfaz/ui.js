/* Controles táctiles, HUD, mapa, menús y tiendas */
import { $, clamp, eur } from '../nucleo/utiles.js';
import { avisa, escucha, exitCar, releaseAll, resize, save, toast } from '../nucleo/eventos.js';
import { WEAPONS } from '../contenido/armas.js';
import { CAST } from '../contenido/personajes.js';
import { NET, P, S, cambia, cars, hidden, input, melee_, mission, paused, peds, started, taxi, wanted } from '../nucleo/estado.js';
import { camera, renderer, scene } from '../motor/escena.js';
import { alzaCamara } from '../motor/relieve.js';
import { Q, QUALITY, applyPixelRatio, gfx, guessQuality, setQuality, updateGfx } from '../motor/gfx.js';
import { LZ } from '../motor/luces.js';
import { isAir } from '../vehiculos/modelos.js';
import { barrioAt, nearestEdge } from '../mundo/madrid.js';
import { Radio } from '../motor/radio.js';
import { Snd } from '../motor/audio.js';
import { back, closePanel, openPanel } from '../motor/paneles.js';
import { KEY, load } from '../juego/guardado.js';
import { removeCar } from '../vehiculos/vehiculos.js';
import { enPantalla } from '../personajes/peatones.js';
import { alternaAgachado, nearestCar } from '../juego/jugador.js';
import { subeA } from '../juego/subir.js';
import { context } from '../juego/acciones.js';
import { MISSIONS, failMission, startMission } from '../juego/encargos.js';
import { SIGUE, cambiaSigue } from '../juego/camara_sigue.js';
import { initGame, startGame, update } from '../juego/bucle.js';
import { robbable } from '../juego/robos.js';
import { canFire } from '../juego/militar.js';
import { openCheats } from '../juego/negocios.js';
import { weaponIcon } from '../juego/armas.js';
import { CINE, cineFrame } from '../historia/cine.js';
import { atracar, hablar, provocar } from '../personajes/gestos.js';
import { hasMate, scene_, tapTalk } from '../historia/historia.js';
import { netFrame, openChat, openOnline } from '../online/online.js';
import { VECINOS } from '../historia/vecinos.js';
import { pintaVista } from '../juego/casas/vista.js';
import { CARBO } from '../juego/carboneria/index.js';
import { VIDA, swapHero } from '../historia/vidas.js';
import { closeNav, openNav, rutaPrueba } from './pruebas.js';
import { cierraMapa, drawMapBase, drawMini, openMap, sitioCerca } from './mapa.js';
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
  if (e.code === 'Escape') { if (VIDA.cambia) return; if (paused) { cierraMapa(); closeNav(); closePanel(); } else openMenu(); return; }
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
    if (CARBO.sentado) padLabel('bA', '⛏', 'APRETAR');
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
  if (!P.inside) { const n = nearestEdge(P.x, P.z); const c_ = sitioCerca(); set('zone', 'textContent', c_ || barrioAt(P.x, P.z) + (n.d < n.e.hw + 5 && n.e.name !== barrioAt(P.x, P.z) ? ' · ' + n.e.name : '')); } else set('zone', 'textContent', P.inside.place ? P.inside.place.name + (P.inside.donde ? P.inside.donde() : '') : '');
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
  drawT = 0; if (started) avisa('antes de pintar', renderer); if (!started || !pintaVista(renderer)) renderer.render(scene, camera);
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

export { begin };
