/* Controles táctiles, HUD, mapa, menús y tiendas */
'use strict';
const $ = id => document.getElementById(id);
let toastT = 0, redT = 0;
function toast(msg, secs) { $('toast').textContent = msg; toastT = secs || 2; }
function flashRed() { redT = .25; }

/* ---------- paneles ---------- */
function openPanel(title, text, buttons) {
  paused = true; releaseAll(); Snd.engine(-1); Snd.siren(0);
  const p = $('panel'); p.textContent = '';
  const add = (tag, t, cls) => { const e = document.createElement(tag); e.textContent = t; if (cls) e.className = cls; p.appendChild(e); return e; };
  add('h2', title); if (text) add('p', text).style.whiteSpace = 'pre-line';
  for (const b of buttons) {
    if (b.input) { const n = add('input', '', 'txt'); n.id = b.input; n.placeholder = b.ph; n.setAttribute('aria-label', b.ph); n.value = b.v; n.maxLength = b.max; n.autocomplete = 'off'; continue; }
    const e = add('button', b.t, 'btn' + (b.main ? ' main' : ''));
    e.disabled = !!b.off; e.onclick = b.f;
  }
  p.classList.add('on');
}
function closePanel() { $('panel').classList.remove('on'); paused = false; save(); }
const back = (t) => ({ t: t || 'Volver al juego', f: closePanel, main: true });

function offerMission() {
  const d = MISSIONS[S.mission % MISSIONS.length];
  openPanel(d.name, `${d.brief}\n\nRecompensa: $${d.pay}`, [{ t: 'Aceptar', main: true, f: () => { closePanel(); startMission(); } }, { t: 'Ahora no', f: closePanel }]);
}

function openShop(pl, note) {
  const again = msg => () => openShop(pl, msg);
  const buy = (price, fn, msg) => () => { if (S.money < price) return openShop(pl, 'No te llega el dinero.'); S.money -= price; fn(); Snd.coin(); save(); openShop(pl, msg); };
  const item = (label, price, fn, msg, off) => ({ t: price ? `${label} · $${price}` : label, off: off || S.money < price, f: buy(price, fn, msg || 'Hecho.') });
  let text = '', items = [];
  switch (pl.id) {
    case 'armas':
      for (const k of ['bate', 'pistola', 'escopeta', 'metra', 'fusil', 'franco', 'granada', 'cohete']) {
        const w = WEAPONS[k];
        items.push(item(k === 'bate' ? w.name : `${w.name} (+${w.ammo} ${k === 'cohete' ? 'cohetes' : k === 'granada' ? 'unidades' : 'balas'})`, S.ammo[k] === undefined || k === 'bate' ? w.price : Math.round(w.price * .3), () => giveWeapon(k), `${w.name} lista. Cambia de arma con el botón ARMA.`, k === 'bate' && S.ammo.bate > 0));
      }
      items.push(item('Chaleco antibalas', 400, () => S.armor = 100, 'Chaleco puesto.', S.armor >= 100));
      break;
    case 'burger':
      text = '«¿Lo de siempre?»';
      items = [item('Refresco (+25 salud)', 8, () => S.hp = Math.min(100, S.hp + 25)), item('Menú Marea (salud completa)', 25, () => S.hp = 100, '¡Qué rico!')];
      break;
    case 'ropa':
      items = OUTFITS.map((o, i) => S.outfits.includes(i)
        ? { t: (S.outfit === i ? '✓ ' : '') + o.name, f: () => { S.outfit = i; dressPlayer(); save(); openShop(pl, 'Te queda genial.'); } }
        : item(o.name, o.price, () => { S.outfits.push(i); S.outfit = i; dressPlayer(); }, 'Estreno.'));
      break;
    case 'banco': {
      text = `Llevas encima $${S.money}. «¿En qué puedo ayudarle?»`;
      break;
    }
    case 'casino': {
      text = 'Tragaperras: tres iguales paga ×10, dos iguales ×2.\nRuleta: rojo o negro paga ×2.';
      const slot = bet => ({ t: `🎰 Tragaperras $${bet}`, off: S.money < bet, f: () => {
        const sym = ['🍒', '🍋', '🔔', '💎', '🦩'], r = [pick(sym), pick(sym), pick(sym)];
        const n = new Set(r).size, win = n === 1 ? bet * 10 : n === 2 ? bet * 2 : 0;
        S.money -= bet; if (win) earn(win); save(); openShop(pl, `${r.join(' ')}\n${win ? 'Ganas $' + win : 'Nada esta vez'}`);
      } });
      const roul = (name, bet) => ({ t: `Ruleta: $${bet} al ${name}`, off: S.money < bet, f: () => {
        const n = (Math.random() * 37) | 0, col = n === 0 ? 'verde' : n % 2 ? 'rojo' : 'negro';
        S.money -= bet; if (col === name) earn(bet * 2); save(); openShop(pl, `Sale el ${n} ${col}. ${col === name ? 'Ganas $' + bet * 2 : 'Pierdes'}`);
      } });
      items = [slot(20), slot(100), roul('rojo', 50), roul('negro', 50)];
      break;
    }
    case 'disco':
      text = '«¿Qué te pongo?»  Quédate quieto en la pista para bailar.';
      items = [{ t: '🎵 Cambiar de música', f: () => openShop(pl, 'Suena: ' + Snd.nextStation()) }, item('Invitar a una ronda', 50, () => {}, '¡La pista entera te aplaude!')];
      break;
    case 'hospital':
      items = [item('Curarme', 40, () => S.hp = 100, 'Como nuevo.', S.hp >= 100)];
      break;
    case 'poli':
      text = wanted ? 'Puedes pagar la multa y quedar limpio.' : 'No tienes nada pendiente. Circule.';
      if (wanted) items = [item('Pagar la multa', wanted * 250, () => clearWanted(), 'Expediente limpio.')];
      break;
    case 'coches':
      text = 'Lo que compres te lo aparcan debajo de casa (máximo 4).';
      items = ['sedan', 'furgo', 'moto', 'deportivo'].map(k => item(CAR_TYPES[k].name, CAR_TYPES[k].price, () => {
        S.garage.push(k); spawnCar(k, 1 * CELL + 14 + (S.garage.length - 1) * 8, 5 * CELL + 4.5, -Math.PI / 2, '#c77dff');
      }, 'Ya está aparcado junto a tu piso (lado sur).', S.garage.length >= 4));
      break;
    case 'casa':
      text = `Hogar, dulce hogar.\nFlamencos: ${S.packages.length}/10 · Misiones: ${Math.min(S.mission, MISSIONS.length)}/${MISSIONS.length} · Negocios: ${S.deals.length}/${DEALS.length} · Carreras de taxi: ${S.jobs}` + (S.raceBest ? `\nRécord de carrera: ${S.raceBest.toFixed(1)} s` : '');
      items = [{ t: '🛌 Dormir (guarda y cura)', f: () => { S.time = (S.time + 8) % 24; S.hp = 100; clearWanted(); save(); openShop(pl, 'Partida guardada. Han pasado 8 horas.'); } },
        { t: '👕 Cambiar de ropa', f: () => { S.outfit = S.outfits[(S.outfits.indexOf(S.outfit) + 1) % S.outfits.length]; dressPlayer(); openShop(pl, OUTFITS[S.outfit].name); } }];
      break;
    case 'taller': {
      const c = P.car;
      items = [item('Reparar, repintar y despistar a la policía', 150, () => {
        c.hp = c.t.hp; c.burn = 0; clearWanted();
        if (c.type !== 'poli' && c.type !== 'taxi') c.mesh.userData.paint.material = paint(pick(PAINT));
      }, 'Listo. Ni tu madre reconocería el coche.'), ...tuneItems(c, item)];
      break;
    }
  }
  const cl = LOOT[pl.id] && !P.car && nearClerk();
  if (cl) items.push({ t: armed() ? '🔫 ¡Esto es un atraco!' : '🔫 Atracar (necesitas un arma en la mano)', off: !armed() || T < cl.robbed, f: () => { closePanel(); startRob(cl); } });
  openPanel(pl.name, (note ? note + '\n\n' : '') + text + `\nDinero: $${S.money}`, [...items, back('Cerrar')]);
}

function openMenu() {
  openPanel('Menú', mission ? mission.d.name + ': ' + mission.d.text(mission) : taxi ? 'Trabajando de taxista' : 'Las misiones empiezan en el círculo morado (M), junto a tu piso.', [
    back('Seguir jugando'),
    { t: NET.on ? '🌐 Online: sala ' + NET.code : '🌐 Jugar online', f: () => openOnline() },
    { t: '🗺️ Mapa y GPS', f: () => { $('panel').classList.remove('on'); openMap(); } },
    { t: '🃏 Trucos', f: openCheats },
    { t: '❓ Cómo se juega', f: () => openPanel('Cómo se juega', 'A pie: joystick para andar (a fondo corres). PEGAR / DISPARAR, SALTAR y ARMA.\nEn coche o moto: joystick para girar, GAS, FRENO (marcha atrás), DERRAPE y CLAXON.\nHelicóptero: SUBIR, BAJAR y joystick. Está en el helipuerto (H del mapa).\nAviones: ACELERA y, con velocidad, joystick arriba para despegar; izquierda y derecha para virar. En el aire, el botón rosa salta en paracaídas.\nTanque, caza y helicóptero militar: botón FUEGO. Desde un coche también puedes disparar.\nBase militar al este, aeródromo con rampas al oeste, isla al sur. Compra negocios (discos verdes) para ganar dinero.\nLancha: al final del muelle de la playa.\nEl botón rosa sirve para subir, robar, entrar y comprar.\nAtracos: entra en cualquier negocio con un arma en la mano, acércate al mostrador y pulsa ATRACAR. Quédate cerca hasta vaciar la caja.\nPolicía: si te paras, bajan del coche e intentan sacarte del tuyo. ¡Acelera!\nUn taxi permite trabajar de taxista. En los locales, acércate al mostrador.\nArmas: ARMA cambia entre las que llevas; hay más en la armería (A) y tiradas por la calle (puntos azules del mapa).\nBusca los 10 flamencos de cristal rosas.\nPara perder a la policía: escóndete, paga, duerme o ve al taller.\nTeclado: WASD, J, K, espacio, L y E.', [back()]) },
    { t: '📻 Cambiar emisora', f: () => toast('📻 ' + Snd.nextStation()) || closePanel() },
    { t: `🖥️ Gráficos: ${autoQ ? 'auto, ' : ''}${gfx.quality === 'minima' ? 'mínima (modo tostadora)' : gfx.quality}`, f: () => { autoQ = false; const q = Object.keys(QUALITY); changeQuality(q[(q.indexOf(gfx.quality) + 1) % 4], true); openMenu(); } },
    { t: Snd.enabled ? '🔊 Sonido: sí' : '🔇 Sonido: no', f: () => { Snd.toggle(); openMenu(); } },
    { t: '✖ Abandonar misión o trabajo', off: !mission && !taxi, f: () => { failMission('Abandonada'); taxi = null; closePanel(); } },
    { t: '🗑️ Borrar partida', f: () => openPanel('¿Borrar la partida?', 'Perderás dinero, armas, ropa, vehículos y progreso.', [{ t: 'Sí, borrar', f: () => { started = false; try { localStorage.removeItem(KEY); } catch (e) {} location.reload(); } }, back('No, volver')]) },
  ]);
}

/* ---------- mapa ---------- */
const mapBase = document.createElement('canvas');
const MB = gfx.low ? 900 : 1320, MAP = { x0: -350, z0: -150, s: MB / 1100 };
function drawMapBase() {
  mapBase.width = mapBase.height = MB;
  const g = mapBase.getContext('2d'), s = MAP.s;
  const rect = (x0, z0, x1, z1, c) => { g.fillStyle = c; g.fillRect((x0 - MAP.x0) * s, (z0 - MAP.z0) * s, (x1 - x0) * s, (z1 - z0) * s); };
  rect(-350, -150, 750, 950, '#3f7a4a');
  rect(-350, SIZE + 8, 750, BEACH_END, '#f2d492');
  rect(-350, BEACH_END, 750, 950, '#1fa6c4');
  const disc = (r, c) => { g.fillStyle = c; g.beginPath(); g.arc((ISLAND.x - MAP.x0) * s, (ISLAND.z - MAP.z0) * s, r * s, 0, 7); g.fill(); }; disc(ISLAND.r, '#f2d492'); disc(38, '#63b85c'); rect(224, 641, 228, 664, '#9c6b43');
  rect(-60, 185, BASE.x0, 199, '#4a4a55'); rect(BASE.x0, BASE.z0, BASE.x1, BASE.z1, '#8c8f7c'); rect(442, 288, 696, 316, '#4a4a55'); rect(-300, 176, -60, 208, '#6b6b70'); rect(-262, 96, -205, 176, '#7d7d80');
  for (const r of RAMPS) rect(r.x - 6, r.z - 6, r.x + 6, r.z + 6, '#c98a3a');
  rect(92, BEACH_END, 100, BEACH_END + 34, '#9c6b43');
  rect(-ROAD, -ROAD, SIZE + ROAD, SIZE + ROAD, '#4a4a55');
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) rect(i * CELL + ROAD, j * CELL + ROAD, (i + 1) * CELL - ROAD, (j + 1) * CELL - ROAD, PARKS.some(p => p[0] === i && p[1] === j) ? '#63b85c' : '#bdb7c4');
  for (const o of solids) if (o.x1 - o.x0 > 5) rect(o.x0, o.z0, o.x1, o.z1, '#8d879c');
}
function markers() {
  const list = places.map(p => ({ x: p.x, z: p.z, i: p.icon, c: p.color }));
  list.push({ x: HELIPAD.x, z: HELIPAD.z, i: 'H', c: '#fff' }, { x: 100, z: BEACH_END + 24, i: '⛵', c: '#fff' }, { x: 568, z: 180, i: '✖', c: '#ff5964' }, { x: -230, z: 150, i: '✈', c: '#ffd166' }, { x: ISLAND.x, z: ISLAND.z, i: '?', c: '#8dff9a' });
  for (const d of DEALS) list.push({ x: d.x, z: d.z, i: S.deals.includes(d.id) ? '✓' : '€', c: '#4ade80' });
  for (const r of netPlayers()) list.push({ x: r.x, z: r.z, i: r.name[0], c: r.tint, edge: true });
  if (!mission) list.push({ x: START.x, z: START.z, i: 'M', c: '#c77dff' });
  for (const c of cops) if (!c.down) list.push({ x: c.x, z: c.z, i: '', c: '#ff2030' });
  for (const o of guns) if (o.wait <= 0) list.push({ x: o.x, z: o.z, i: '', c: '#3ee6e0' });
  for (const c of cars) if (c.chase) list.push({ x: c.x, z: c.z, i: '', c: '#ff2030' });
  const t = target(); if (t) list.push({ x: t.x, z: t.z, i: '★', c: '#ffd166', edge: true });
  return list;
}
function route(to) {      // recorrido en ángulos rectos por las calles
  const i0 = clamp(Math.round(P.x / CELL), 0, N) * CELL, j0 = clamp(Math.round(P.z / CELL), 0, N) * CELL;
  const i1 = clamp(Math.round(to.x / CELL), 0, N) * CELL, j1 = clamp(Math.round(to.z / CELL), 0, N) * CELL;
  if (isAir(P.car) || isWater(P.x, P.z) || isWater(to.x, to.z)) return [[P.x, P.z], [to.x, to.z]];
  // fuera de la ciudad se entra y se sale por la calle central
  const out = x => x < -14 || x > SIZE + 14, gate = x => x < 0 ? 0 : SIZE, r = [[P.x, P.z]]; let a = [i0, j0], b = [i1, j1];
  if (out(P.x) && out(to.x) && P.x * to.x > 0) return [[P.x, P.z], [to.x, to.z]];
  if (out(P.x)) { r.push([P.x, 192]); a = [gate(P.x), 192]; } if (out(to.x)) b = [gate(to.x), 192];
  r.push(a, [b[0], a[1]], b); if (out(to.x)) r.push([to.x, 192]); r.push([to.x, to.z]); return r;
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
  g.fillStyle = '#3f7a4a'; g.fillRect(0, 0, 224, 224);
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
  g.translate(R, R); g.rotate(P.inside ? 0 : angDiff(camYaw, P.a));
  g.fillStyle = '#fff'; g.strokeStyle = '#140f2a'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, -13); g.lineTo(9, 10); g.lineTo(0, 5); g.lineTo(-9, 10); g.closePath(); g.fill(); g.stroke();
  g.restore();
}
function drawFullMap() {
  const g = $('mapCv').getContext('2d'), s = 800 / 1100;
  const X = x => (x - MAP.x0) * s, Y = z => (z - MAP.z0) * s;
  g.drawImage(mapBase, 0, 0, 800, 800);
  const t = target(), here = P.inside ? P.back : P;
  if (t && !P.inside) { g.strokeStyle = '#ff4fa3'; g.lineWidth = 6; g.beginPath(); route(t).forEach((p, i) => i ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1]))); g.stroke(); }
  for (const m of markers()) dot(g, X(m.x), Y(m.z), 12, m);
  dot(g, X(here.x), Y(here.z), 11, { i: 'TÚ', c: '#fff' });
}
function openMap() { paused = true; releaseAll(); Snd.engine(-1); Snd.siren(0); $('mapScreen').classList.add('on'); drawFullMap(); }
$('mapCv').addEventListener('pointerdown', e => {
  const r = e.currentTarget.getBoundingClientRect();
  waypoint = { x: (e.clientX - r.left) / r.width * 1100 + MAP.x0, z: (e.clientY - r.top) / r.height * 1100 + MAP.z0 };
  drawFullMap();
  if (mission || taxi) toast('El GPS sigue la misión activa');
});
$('mapClose').onclick = () => { $('mapScreen').classList.remove('on'); paused = false; };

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
function releaseAll() {
  endStick(); camId = null; input.a = input.b = input.c = input.d = input.e = false;
  for (const k in keys) keys[k] = false;
  document.querySelectorAll('.pad').forEach(b => b.classList.remove('on'));
}
$('stickZone').addEventListener('pointerdown', e => { stickId = e.pointerId; e.currentTarget.setPointerCapture(e.pointerId); moveStick(e); });
$('stickZone').addEventListener('pointermove', e => { if (e.pointerId === stickId) moveStick(e); });
for (const ev of ['pointerup', 'pointercancel']) $('stickZone').addEventListener(ev, e => { if (e.pointerId === stickId) endStick(); });
const cv = $('game');
cv.addEventListener('pointerdown', e => { if (camId === null) { camId = e.pointerId; lastX = e.clientX; lastY = e.clientY; cv.setPointerCapture(e.pointerId); } });
cv.addEventListener('pointermove', e => { if (e.pointerId !== camId) return; input.camDrag += e.clientX - lastX; input.pitchDrag += e.clientY - lastY; lastX = e.clientX; lastY = e.clientY; });
for (const ev of ['pointerup', 'pointercancel']) cv.addEventListener(ev, e => { if (e.pointerId === camId) camId = null; });
for (const [id, k] of [['bA', 'a'], ['bB', 'b'], ['bC', 'c'], ['bD', 'd'], ['bE', 'e']]) {
  const b = $(id);
  b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); input[k] = true; b.classList.add('on'); });
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(ev, () => { input[k] = false; b.classList.remove('on'); });
}
let ctx = null;
$('bUse').addEventListener('pointerdown', e => { e.preventDefault(); if (ctx && !paused) ctx.run(); });
$('mini').addEventListener('pointerdown', openMap);
$('menuBtn').onclick = openMenu; $('chatBtn').onclick = openChat;
document.addEventListener('contextmenu', e => e.preventDefault());

const KEYMAP = { KeyJ: 'a', KeyK: 'b', Space: 'c', KeyL: 'd', KeyF: 'e' };
function keyAxes() {
  input.x = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);
  input.y = (keys.KeyS || keys.ArrowDown ? 1 : 0) - (keys.KeyW || keys.ArrowUp ? 1 : 0);
}
addEventListener('keydown', e => {
  if (!started) return;
  if (e.target.tagName === 'INPUT') return;
  if (e.code === 'Escape') { if (paused) { $('mapScreen').classList.remove('on'); closePanel(); } else openMenu(); return; }
  if (paused) return;
  if (KEYMAP[e.code]) { input[KEYMAP[e.code]] = true; e.preventDefault(); }
  else if (e.code === 'KeyE' && !e.repeat) { if (ctx) ctx.run(); }
  else if (e.code === 'KeyM') openMap();
  else if (/^(Key[WASD]|Arrow)/.test(e.code)) { keys[e.code] = true; keyAxes(); e.preventDefault(); }
});
addEventListener('keyup', e => {
  if (KEYMAP[e.code]) input[KEYMAP[e.code]] = false;
  else if (keys[e.code]) { keys[e.code] = false; keyAxes(); }
});

/* ---------- HUD ---------- */
let hudT = 0, last = {};
function set(id, prop, v) { const k = id + prop; if (last[k] !== v) { last[k] = v; $(id)[prop] = v; } }
const melee_ = k => WEAPONS[k].melee;
function padLabel(id, icon, text) { set(id, 'innerHTML', `<b>${icon}</b>${text}`); }
function updateHud(dt) {
  const gone = !!P.dead && !P.arrest; if (last.gone !== gone) { last.gone = gone; cv.classList.toggle('gone', gone); }
  toastT -= dt; if (toastT <= 0) set('toast', 'textContent', ''); else set('toast', 'textContent', $('toast').textContent);
  redT -= dt; const red = redT > 0; if (last.red !== red) { last.red = red; $('hud').style.boxShadow = red ? 'inset 0 0 70px 20px #e6394699' : 'none'; }
  ctx = context();
  set('bUse', 'textContent', ctx ? ctx.label : '');
  const use = ctx ? '' : 'none'; if ($('bUse').style.display !== use) $('bUse').style.display = use;
  hudT -= dt; if (hudT > 0) return; hudT = Q().hud;
  const c = P.car;
  if (!c) {
    const melee = WEAPONS[S.weapon].melee;
    if (robbable()) padLabel('bA', '💰', 'ATRACAR');
    else padLabel('bA', S.weapon === 'punos' ? '👊' : melee ? '🏏' : S.weapon === 'cohete' ? '🚀' : S.weapon === 'granada' ? '💣' : '🔫', melee ? 'PEGAR' : 'DISPARAR');
    padLabel('bB', '🏃', 'CORRER'); padLabel('bC', '⤴', 'SALTAR'); padLabel('bD', '🔁', 'ARMA');
  } else if (c.t.plane) { padLabel('bA', '▲', 'ACELERAR'); padLabel('bB', '▼', 'FRENAR'); padLabel('bC', '📻', 'RADIO'); padLabel('bD', '–', ''); }
  else if (c.t.heli) { padLabel('bA', '▲', 'SUBIR'); padLabel('bB', '▼', 'BAJAR'); padLabel('bC', '📻', 'RADIO'); padLabel('bD', '–', ''); }
  else { padLabel('bA', '▲', 'GAS'); padLabel('bB', '▼', 'FRENO'); const rd = c.type === 'lancha' || c.t.big; padLabel('bC', rd ? '📻' : '⟲', rd ? 'RADIO' : 'DERRAPE'); padLabel('bD', '📢', 'CLAXON'); }
  const fire = c ? canFire(c) : S.weapon === 'franco' && !P.inside, fd = fire ? '' : 'none'; if ($('bE').style.display !== fd) $('bE').style.display = fd;
  if (fire) padLabel('bE', c ? '💥' : '🎯', c ? 'FUEGO' : 'MIRA'); const cr = P.zoom ? 'block' : 'none'; if ($('cross').style.display !== cr) $('cross').style.display = cr;
  const hd = c && isAir(c) ? 'none' : ''; if ($('bD').style.display !== hd) $('bD').style.display = hd;
  set('money', 'textContent', '$' + S.money);
  set('stars', 'textContent', wanted ? '★'.repeat(wanted) + '☆'.repeat(5 - wanted) : '');
  set('stars', 'className', wanted && hidden > 1 ? 'blink' : '');
  $('hp').firstChild.style.width = clamp(S.hp, 0, 100) + '%';
  $('ar').firstChild.style.width = clamp(S.armor, 0, 100) + '%';
  set('weapon', 'textContent', P.car && P.car.t.gun ? (P.car.t.gun === 'cannon' ? 'Cañón' : 'Misiles') : melee_(S.weapon) ? WEAPONS[S.weapon].name : `${WEAPONS[S.weapon].name} · ${S.ammo[S.weapon] || 0}`);
  set('clock', 'textContent', String(S.time | 0).padStart(2, '0') + ':' + String((S.time % 1 * 60) | 0).padStart(2, '0'));
  set('speed', 'textContent', c ? `${Math.round(Math.abs(c.v) * 4)} km/h` + (isAir(c) ? ` · ${Math.round(c.y)} m` : '') + (c.hp < c.t.hp * .4 ? ' ⚠️' : '') : '');
  set('objective', 'textContent', mission ? mission.d.text(mission) : taxi ? (taxi.stage ? 'Lleva al pasajero a su destino' : 'Recoge al pasajero') : '');
  drawMini();
}

/* ---------- arranque ---------- */
function resize() {
  if (!renderer) return;
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
  camera.fov = camera.aspect < 1 ? 74 : 62;
  camera.updateProjectionMatrix();
}
// calidad: la elegida por el jugador o, si no hay, baja sola cuando el móvil va justo
let autoQ = true, slowT = 0, frames = 0;
function changeQuality(q, keep) {
  setQuality(q); resize();
  const o = Q(); for (const c of [...cars]) if (c.driver === 'npc' && cars.filter(k => k.ai).length > o.cars && !c.keep) removeCar(c);
  while (peds.length > o.peds) { const i = peds.findIndex(p => !p.keep); if (i < 0) break; scene.remove(peds[i].mesh); peds.splice(i, 1); }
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
    const a = now / 14000; camera.position.set(SIZE / 2 + Math.sin(a) * 210, 120, SIZE / 2 + Math.cos(a) * 210); camera.lookAt(SIZE / 2, 0, SIZE / 2);
    updateGfx(scene, camera, 18.7, now / 1000, SIZE / 2, SIZE / 2, false);
  } else if (!paused) {
    watchFps((now - lastFrame) / 1000); update(P.dead && !P.arrest ? dt * .5 : dt); updateHud(dt);
    saveT += dt; if (saveT > 5) { saveT = 0; if (!P.dead) save(); }
  }
  // con un menú abierto o en la portada basta con unos pocos fotogramas
  drawT += (now - lastFrame) / 1000; if ((paused && started && drawT < (NET.on ? .05 : .25)) || (!started && drawT < (gfx.flat ? .2 : .03))) return;
  drawT = 0; renderer.render(scene, camera);
}
function begin(resume) {
  Snd.init();
  $('title').classList.remove('on'); $('hud').style.display = 'block';
  startGame(); paused = false;
  if (!resume) {
    toast('Bienvenido a Puerto Neón\nEl círculo morado tiene trabajo', 4);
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
  if (data && data.playing) begin(true);
  window.claude?.hot?.snapshot(() => ({ S, playing: started }));
  requestAnimationFrame(loop);
}
window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data ?? {});
