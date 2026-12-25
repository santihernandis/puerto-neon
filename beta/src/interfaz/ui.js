/* Controles táctiles, HUD, mapa, menús y tiendas */
'use strict';
let toastT = 0, redT = 0;
escucha('toast', (msg, secs) => { $('toast').textContent = msg; toastT = secs || 2; });
escucha('daño', () => { redT = .25; });

/* ---------- paneles ---------- */
function openPanel(title, text, buttons) {
  cambia.paused(true); releaseAll(); Snd.engine(-1); Snd.siren(0);
  const p = $('panel'); p.textContent = '';
  const add = (tag, t, cls) => { const e = document.createElement(tag); e.textContent = t; if (cls) e.className = cls; p.appendChild(e); return e; };
  add('h2', title); if (text) add('p', text).style.whiteSpace = 'pre-line';
  for (const b of buttons) {
    if (b.input) { const n = add('input', '', 'txt'); n.id = b.input; n.placeholder = b.ph; n.setAttribute('aria-label', b.ph); n.value = b.v; n.maxLength = b.max; n.autocomplete = 'off'; continue; }
    const e = add('button', b.t, 'btn' + (b.main ? ' main' : ''));
    e.disabled = !!b.off; e.onclick = b.f; if (b.icon && weaponIcon(b.icon)) { const i = document.createElement('img'); i.className = 'gunIcon'; i.alt = ''; i.src = weaponIcon(b.icon); e.prepend(i); }
  }
  p.classList.add('on');
}
function closePanel() { $('panel').classList.remove('on'); cambia.paused(false); save(); }
const back = (t) => ({ t: t || 'Volver al juego', f: closePanel, main: true });

function offerMission() {
  const d = MISSIONS[S.mission % MISSIONS.length];
  openPanel(d.name, `${d.brief}\n\nRecompensa: ${d.pay} €`, [{ t: 'Aceptar', main: true, f: () => { closePanel(); startMission(); } }, { t: 'Ahora no', f: closePanel }]);
}

function openShop(pl, note) {
  const again = msg => () => openShop(pl, msg);
  const buy = (price, fn, msg) => () => { if (S.money < price) return openShop(pl, 'No te llega el dinero.'); S.money -= price; fn(); Snd.coin(); save(); openShop(pl, msg); };
  const item = (label, price, fn, msg, off) => ({ t: price ? `${label} · ${price} €` : label, off: off || S.money < price, f: buy(price, fn, msg || 'Hecho.') });
  let text = '', items = [];
  switch (pl.id) {
    case 'armas':
      for (const k of ['bate', 'pistola', 'escopeta', 'metra', 'fusil', 'franco', 'granada', 'cohete']) {
        const w = WEAPONS[k];
        items.push({ icon: k, ...item(k === 'bate' ? w.name : `${w.name} (+${w.ammo} ${k === 'cohete' ? 'cohetes' : k === 'granada' ? 'unidades' : 'balas'})`, S.ammo[k] === undefined || k === 'bate' ? w.price : Math.round(w.price * .3), () => giveWeapon(k), `${w.name} lista. Cambia de arma con el botón ARMA.`, k === 'bate' && S.ammo.bate > 0) });
      }
      items.push(item('Chaleco antibalas', 400, () => S.armor = 100, 'Chaleco puesto.', S.armor >= 100));
      break;
    case 'burger':
      text = '«¿Lo de siempre?»';
      items = [item('Refresco (+25 salud)', 8, () => S.hp = Math.min(100, S.hp + 25)), item('Bocadillo de calamares (salud completa)', 25, () => S.hp = 100, '¡Qué rico!')];
      break;
    case 'ropa':
      items = OUTFITS.map((o, i) => S.outfits.includes(i)
        ? { t: (S.outfit === i ? '✓ ' : '') + o.name, f: () => { S.outfit = i; dressPlayer(); save(); openShop(pl, 'Te queda genial.'); } }
        : item(o.name, o.price, () => { S.outfits.push(i); S.outfit = i; dressPlayer(); }, 'Estreno.'));
      break;
    case 'banco': {
      text = `Llevas encima ${S.money} €. «¿En qué puedo ayudarle?»`;
      break;
    }
    case 'casino': {
      text = 'Tragaperras: tres iguales paga ×10, dos iguales ×2.\nRuleta: rojo o negro paga ×2.';
      const slot = bet => ({ t: `🎰 Tragaperras ${bet} €`, off: S.money < bet, f: () => {
        const sym = ['🍒', '🍋', '🔔', '💎', '🦩'], r = [pick(sym), pick(sym), pick(sym)];
        const n = new Set(r).size, win = n === 1 ? bet * 10 : n === 2 ? bet * 2 : 0;
        S.money -= bet; if (win) earn(win); save(); openShop(pl, `${r.join(' ')}\n${win ? `Ganas ${win} €` : 'Nada esta vez'}`);
      } });
      const roul = (name, bet) => ({ t: `Ruleta: ${bet} € al ${name}`, off: S.money < bet, f: () => {
        const n = (Math.random() * 37) | 0, col = n === 0 ? 'verde' : n % 2 ? 'rojo' : 'negro';
        S.money -= bet; if (col === name) earn(bet * 2); save(); openShop(pl, `Sale el ${n} ${col}. ${col === name ? `Ganas ${bet * 2} €` : 'Pierdes'}`);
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
        S.garage.push(k); spawnCar(k, ...GARAGE(S.garage.length - 1), '#c77dff');
      }, 'Ya está aparcado junto a tu piso.', S.garage.length >= 4));
      break;
    case 'casa':
      text = `Hogar, dulce hogar.\nGatos: ${S.packages.length}/10 · Misiones: ${Math.min(S.mission, MISSIONS.length)}/${MISSIONS.length} · Negocios: ${S.deals.length}/${DEALS.length} · Carreras de taxi: ${S.jobs}` + (S.raceBest ? `\nRécord de carrera: ${S.raceBest.toFixed(1)} s` : '');
      items = [{ t: '🛌 Dormir (guarda y cura)', f: () => { S.time = (S.time + 8) % 24; S.hp = 100; clearWanted(); save(); openShop(pl, 'Partida guardada. Han pasado 8 horas.'); } },
        { t: '👕 Cambiar de ropa', f: () => { S.outfit = S.outfits[(S.outfits.indexOf(S.outfit) + 1) % S.outfits.length]; dressPlayer(); openShop(pl, OUTFITS[S.outfit].name); } }];
      break;
    case 'taberna':
      text = `La Chata: «${CHATA[Math.min(S.mission, CHATA.length - 1)]}»`;
      items = [item('Caña y tapa de tortilla (+50 salud)', 6, () => { S.hp = Math.min(100, S.hp + 50); }, '«La tapa la pongo yo».'), item('Cocido completo (salud completa)', 18, () => { S.hp = 100; }, '«Y rebaña el plato».')];
      break;
    case 'churros':
      text = '«¿Chocolate con churros o con porras?»';
      items = [item('Chocolate con churros (salud completa)', 7, () => { S.hp = 100; }), item('Porras para llevar (+40 salud)', 4, () => { S.hp = Math.min(100, S.hp + 40); })];
      break;
    case 'mercado':
      text = 'Huele a queso, a aceitunas y a gastarse el sueldo.';
      items = [item('Pincho de tortilla (+30 salud)', 5, () => { S.hp = Math.min(100, S.hp + 30); }), item('Ración de jamón (salud completa)', 16, () => { S.hp = 100; }), item('Delantal de carnicero reforzado (+50 chaleco)', 180, () => { S.armor = Math.min(100, S.armor + 50); }, 'Para el pollo es demasiado. Para ti, no.', S.armor >= 100)];
      break;
    case 'prado':
      text = '«Bienvenido al Museo del Prado. Las obras expuestas en este juego son inventadas».';
      items = [item('Entrada y audioguía', 12, () => { S.rep = Math.min(100, S.rep + 1); }, 'Ahora sabes decir «claroscuro» con seguridad.')];
      break;
    case 'atocha':
      text = 'Panel de salidas. El jardín tropical está a los lados.';
      items = TRAINS.map(([n, pr, x, z, a]) => ({ t: `🚆 ${n} · ${pr} €`, off: S.money < pr || wanted > 2, f: () => { S.money -= pr; closePanel(); travel(x, z, a, 'Próxima parada: ' + n); } }));
      break;
    case 'tablao':
      text = S.arcs.julian > 2 ? '«La mesa de Julián está siempre reservada».' : '«Hoy canta la casa entera».';
      items = [item('Pedir un vino y ver el espectáculo', 15, () => { S.hp = Math.min(100, S.hp + 25); }, '¡Olé!'), item('Echar unas monedas al guitarrista', 5, () => { S.rep = Math.min(100, S.rep + 1); }, 'Te dedica la siguiente.')];
      break;
    case 'taller': {
      const c = P.car;
      items = [item('Reparar, repintar y despistar a la policía', 150, () => {
        repair(c); clearWanted();
        if (c.type !== 'poli' && c.type !== 'taxi') c.mesh.userData.paint.material = paint(pick(PAINT));
      }, 'Listo. Ni tu madre reconocería el coche.'), ...tuneItems(c, item)];
      break;
    }
  }
  const cl = LOOT[pl.id] && !P.car && nearClerk();
  if (cl) items.push({ t: armed() ? '🔫 ¡Esto es un atraco!' : '🔫 Atracar (necesitas un arma en la mano)', off: !armed() || T < cl.robbed, f: () => { closePanel(); startRob(cl); } });
  openPanel(pl.name, (note ? note + '\n\n' : '') + text + `\nDinero: ${S.money} €`, [...items, back('Cerrar')]);
}

function openCast() {
  const ar = n => ['por empezar', 'capítulo 1 de 3', 'capítulo 2 de 3', 'completa'][n];
  openPanel('Personajes', `Nico Salcedo · Llegó a la isla para tres días. Atraca más rápido.
${S.vera ? 'Vera Montoya · Mecánica y exconductora de ambulancias. Quiere recuperar el taller de su padre. Conduce mejor.' : '??? · Alguien con más morro que tú.'}
La Chata · Dueña de la taberna de Lavapiés.
${S.mission > 3 ? 'El Cangrejo · ' + (S.cangrejoLibre ? 'Te debe una.' : 'No te guarda cariño.') : ''}
${S.mission > 3 ? 'El Marqués · Compra deudas y vacía edificios.' : ''}

Vecinos
Paca, en Sol: ${ar(S.arcs.paca)}
Julián, en el Retiro: ${ar(S.arcs.julian)}
Samira, en Lavapiés: ${ar(S.arcs.samira)}
Don Anselmo, en la Plaza Mayor: ${ar(S.arcs.anselmo)}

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
    { t: '❓ Cómo se juega', f: () => openPanel('Cómo se juega', 'A pie: joystick para andar. CORRER: mantén pulsado, o da un toque para dejarlo puesto.\nCon la gente: acércate y elige HABLAR, PROVOCAR o ATRACAR; cada cual reacciona según su carácter.\nTeclado: Enter sube y baja de los vehículos, Mayús corre, 1-2-3 hablan, provocan y atracan, R cambia de emisora. PEGAR / DISPARAR, SALTAR y ARMA.\nEn coche o moto: joystick para girar, GAS, FRENO (marcha atrás), DERRAPE y CLAXON.\nHelicóptero: SUBIR, BAJAR y joystick. Hay uno en las Cuatro Torres y otro en el aeródromo.\nHABLAR: acércate a cualquiera. Los vecinos con ! tienen su propia historia. El metro (puntos azules) te lleva por la ciudad.\nVera te acompaña desde la segunda misión: 👥 cambia de personaje.\nAviones: ACELERA y, con velocidad, joystick arriba para despegar; izquierda y derecha para virar. En el aire, el botón rosa salta en paracaídas.\nTanque, caza y helicóptero militar: botón FUEGO. Desde un coche también puedes disparar.\nBase militar al este, aeródromo con rampas al oeste, isla al sur. Compra negocios (discos verdes) para ganar dinero.\nLancha: al final del muelle de la playa.\nEl botón rosa sirve para subir, robar, entrar y comprar.\nAtracos: entra en cualquier negocio con un arma en la mano, acércate al mostrador y pulsa ATRACAR. Quédate cerca hasta vaciar la caja.\nPolicía: si te paras, bajan del coche e intentan sacarte del tuyo. ¡Acelera!\nUn taxi permite trabajar de taxista. En los locales, acércate al mostrador.\nArmas: ARMA cambia entre las que llevas; hay más en la armería (A) y tiradas por la calle (puntos azules del mapa).\nBusca los 10 gatos de cristal rosas.\nPara perder a la policía: escóndete, paga, duerme o ve al taller.\nTeclado: WASD, J (gas o disparar), K (freno), espacio, L y E.', [back()]) },
    { t: '📻 Emisora: ' + Radio.name, f: () => { Snd.nextStation(); openMenu(); } }, { t: Radio.voices ? '🎙️ Locutores con voz: sí' : '🎙️ Locutores con voz: no', f: () => { Radio.toggleVoices(); openMenu(); } },
    { t: `🔦 Deslumbramiento: ${LZ.suave ? 'suave' : 'realista'}`, f: () => { LZ.suave = !LZ.suave; try { localStorage.setItem('neonCiega', LZ.suave ? '0' : '1'); } catch (e) { /* sin almacenamiento */ } openMenu(); } },
    { t: `🖥️ Gráficos: ${autoQ ? 'auto, ' : ''}${gfx.quality === 'minima' ? 'mínima (modo tostadora)' : gfx.quality}`, f: () => { autoQ = false; const q = Object.keys(QUALITY); changeQuality(q[(q.indexOf(gfx.quality) + 1) % 4], true); openMenu(); } },
    { t: Snd.enabled ? '🔊 Sonido: sí' : '🔇 Sonido: no', f: () => { Snd.toggle(); openMenu(); } },
    { t: '✖ Abandonar misión o trabajo', off: !mission && !taxi, f: () => { failMission('Abandonada'); cambia.taxi(null); closePanel(); } },
    { t: '🗑️ Borrar partida', f: () => openPanel('¿Borrar la partida?', 'Perderás dinero, armas, ropa, vehículos y progreso.', [{ t: 'Sí, borrar', f: () => { cambia.started(false); try { localStorage.removeItem(KEY); } catch (e) {} location.reload(); } }, back('No, volver')]) },
  ]);
}

/* ---------- mapa ---------- */
const mapBase = document.createElement('canvas');
const MB = gfx.low ? 1000 : 1560, MSZ = 1560, MAP = { x0: -705, z0: -735, s: MB / MSZ };
function drawMapBase() {
  mapBase.width = mapBase.height = MB;
  const g = mapBase.getContext('2d'), s = MAP.s; g.setTransform(s, 0, 0, s, -MAP.x0 * s, -MAP.z0 * s);
  const rect = (x0, z0, x1, z1, c) => { g.fillStyle = c; g.fillRect(x0, z0, x1 - x0, z1 - z0); }, disc = (x, z, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, z, r, 0, 7); g.fill(); };
  rect(-705, -735, 900, 900, '#1f8aa6');
  for (const l of LANDS) { g.fillStyle = l.green ? '#5f8f55' : '#d3ccc0'; g.beginPath(); g.moveTo(l.x - l.hw + l.r, l.z - l.hd); g.arcTo(l.x + l.hw, l.z - l.hd, l.x + l.hw, l.z + l.hd, l.r); g.arcTo(l.x + l.hw, l.z + l.hd, l.x - l.hw, l.z + l.hd, l.r); g.arcTo(l.x - l.hw, l.z + l.hd, l.x - l.hw, l.z - l.hd, l.r); g.arcTo(l.x - l.hw, l.z - l.hd, l.x + l.hw, l.z - l.hd, l.r); g.fill(); }
  for (const b of BRIDGES) rect(b.x0, b.z0, b.x1, b.z1, '#55555f'); disc(ISLAND.x, ISLAND.z, ISLAND.r, '#f2d492'); disc(ISLAND.x, ISLAND.z, 38, '#63b85c'); rect(PIER.x0, PIER.z0, PIER.x1, PIER.z1, '#9c6b43'); rect(-10, 268, 130, 288, '#f2d492');
  rect(BASE.x0, BASE.z0, BASE.x1, BASE.z1, '#8c8f7c'); rect(532, 156, 786, 184, '#4a4a55'); rect(-642, 114, -402, 146, '#6b6b70'); rect(-604, 34, -547, 114, '#7d7d80'); for (const r of RAMPS) disc(r.x, r.z, 6, '#c98a3a');
  for (const [x0, z0, x1, z1] of [[300, -84, 388, 202], [-298, -202, -246, -154], [-282, -100, -230, -72], [-186, -203, -134, -177]]) rect(x0, z0, x1, z1, '#63b85c'); rect(LAKE.x - LAKE.hw, LAKE.z - LAKE.hd, LAKE.x + LAKE.hw, LAKE.z + LAKE.hd, '#1f8aa6');
  for (const o of solids) if (o.x1 - o.x0 > 5) { if (!o.r) rect(o.x0, o.z0, o.x1, o.z1, '#a59d92'); else { const r = o.r; g.save(); g.translate(r.cx, r.cz); g.rotate(Math.atan2(r.s, r.c)); rect(-r.hw, -r.hd, r.hw, r.hd, '#a59d92'); g.restore(); } }
  g.lineCap = 'round'; for (const e of EDGES) { g.strokeStyle = e.ped ? '#e6cfb2' : '#4a4a55'; g.lineWidth = e.hw * 2; g.beginPath(); g.moveTo(e.a.x, e.a.z); g.lineTo(e.b.x, e.b.z); g.stroke(); }
  for (const n of Object.values(NODES)) if (n.rb) { disc(n.x, n.z, n.rb, '#4a4a55'); disc(n.x, n.z, n.rb * .4, '#63b85c'); }
}
function markers() {
  const list = places.map(p => ({ x: p.x, z: p.z, i: p.icon, c: p.color }));
  list.push({ x: 60, z: 314, i: '⛵', c: '#fff' }, { x: 658, z: 48, i: '✖', c: '#ff5964' }, { x: -572, z: 88, i: '✈', c: '#ffd166' }, { x: ISLAND.x, z: ISLAND.z, i: '?', c: '#8dff9a' });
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
  const now = performance.now(); if (now > rt.t || rt.x !== to.x || rt.z !== to.z) rt = { t: now + 500, x: to.x, z: to.z, r: findRoute(P, to) };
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
  else if (/Enter$/.test(e.code)) { e.preventDefault(); if (e.repeat || P.dead || P.stun > 0) return; const near = !P.car && !P.inside && nearestCar(); if (P.car) exitCar(); else if (near) enterCar(near); else if (ctx) ctx.run(); }      // Enter: subir y bajar
  else if (e.code === 'KeyE' && !e.repeat) { if (ctx) ctx.run(); }
  else if (/^Digit[123]$/.test(e.code) && ctx && ctx.ped) [hablar, provocar, atracar][e.code[5] - 1](ctx.ped);
  else if (e.code === 'KeyR' && Radio.on) Snd.nextStation();
  else if (e.code === 'KeyM') openMap(); else if (e.code === 'KeyC') swapHero();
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
const melee_ = k => WEAPONS[k].melee;
function padLabel(id, icon, text) { set(id, 'innerHTML', `<b>${icon}</b>${text}`); }
function updateHud(dt) {
  const gone = !!P.dead && !P.arrest; if (last.gone !== gone) { last.gone = gone; cv.classList.toggle('gone', gone); }
  toastT -= dt; if (toastT <= 0) set('toast', 'textContent', ''); else set('toast', 'textContent', $('toast').textContent);
  redT -= dt; const red = redT > 0; if (last.red !== red) { last.red = red; $('hud').style.boxShadow = red ? 'inset 0 0 70px 20px #e6394699' : 'none'; }
  ctx = context();
  Radio.frame(dt, !!scene_ || paused); const rs = Radio.on && !scene_ ? '' : 'none'; if ($('radio').style.display !== rs) $('radio').style.display = rs; if (!rs) { const so = Radio.playing, el = $('radio').children; if (last.rn !== Radio.name) el[0].textContent = '📻 ' + (last.rn = Radio.name); const tx = Radio.line || (so ? `${so[0]} · ${so[1]}` : 'Toca para encenderla'); if (last.rt !== tx) el[1].textContent = last.rt = tx; }
  set('bUse', 'textContent', ctx ? ctx.label : '');
  const ped = ctx && ctx.ped; if (last.acts !== !!ped) { last.acts = !!ped; $('acts').style.display = ped ? 'flex' : 'none'; } const use = ctx && !ped ? '' : 'none'; if ($('bUse').style.display !== use) $('bUse').style.display = use;
  hudT -= dt; if (hudT > 0) return; hudT = Q().hud;
  const c = P.car;
  if (!c) {
    const melee = WEAPONS[S.weapon].melee;
    if (robbable()) padLabel('bA', '💰', 'ATRACAR');
    else padLabel('bA', S.weapon === 'punos' ? '👊' : melee ? '🏏' : S.weapon === 'cohete' ? '🚀' : S.weapon === 'granada' ? '💣' : '🔫', melee ? 'PEGAR' : 'DISPARAR');
    padLabel('bB', '🏃', P.run ? 'CORRIENDO' : 'CORRER'); $('bB').classList.toggle('on', !!P.run); padLabel('bC', '⤴', 'SALTAR'); padLabel('bD', '🔁', 'ARMA');
  } else if (c.t.plane) { padLabel('bA', '▲', 'ACELERAR'); padLabel('bB', '▼', 'FRENAR'); padLabel('bC', '📻', 'RADIO'); padLabel('bD', '–', ''); }
  else if (c.t.heli) { padLabel('bA', '▲', 'SUBIR'); padLabel('bB', '▼', 'BAJAR'); padLabel('bC', '📻', 'RADIO'); padLabel('bD', '–', ''); }
  else { padLabel('bA', '▲', 'GAS'); padLabel('bB', '▼', 'FRENO'); const rd = c.type === 'lancha' || c.t.big; padLabel('bC', rd ? '📻' : '⟲', rd ? 'RADIO' : 'DERRAPE'); padLabel('bD', '📢', 'CLAXON'); }
  const fire = c ? canFire(c) : S.weapon === 'franco' && !P.inside, fd = fire ? '' : 'none'; if ($('bE').style.display !== fd) $('bE').style.display = fd;
  if (fire) padLabel('bE', c ? '💥' : '🎯', c ? 'FUEGO' : 'MIRA'); const cr = P.zoom ? 'block' : 'none'; if ($('cross').style.display !== cr) $('cross').style.display = cr;
  const hd = c && isAir(c) ? 'none' : ''; if ($('bD').style.display !== hd) $('bD').style.display = hd;
  set('money', 'textContent', S.money + ' €');
  set('stars', 'textContent', wanted ? '★'.repeat(wanted) + '☆'.repeat(5 - wanted) : '');
  set('stars', 'className', wanted && hidden > 1 ? 'blink' : '');
  $('hp').firstChild.style.width = clamp(S.hp, 0, 100) + '%';
  $('ar').firstChild.style.width = clamp(S.armor, 0, 100) + '%';
  const wk = P.car && P.car.t.gun ? '' : S.weapon; if (hudGun !== wk) { hudGun = wk; const src = wk && weaponIcon(wk), im = $('gunImg'); im.style.display = src ? '' : 'none'; if (src) im.src = src; }
  set('wName', 'textContent', P.car && P.car.t.gun ? (P.car.t.gun === 'cannon' ? 'Cañón' : 'Misiles') : melee_(S.weapon) ? WEAPONS[S.weapon].name : `${WEAPONS[S.weapon].name} · ${S.ammo[S.weapon] || 0}`);
  set('clock', 'textContent', String(S.time | 0).padStart(2, '0') + ':' + String((S.time % 1 * 60) | 0).padStart(2, '0'));
  set('speed', 'textContent', c ? `${Math.round(Math.abs(c.v) * 4)} km/h` + (isAir(c) ? ` · ${Math.round(c.y)} m` : '') + (c.hp < c.t.hp * .4 ? ' ⚠️' : '') : '');
  set('objective', 'textContent', mission ? mission.d.text(mission) : taxi ? (taxi.stage ? 'Lleva al pasajero a su destino' : 'Recoge al pasajero') : '');
  set('heroBtn', 'textContent', S.hero ? '⇄ Nico' : '⇄ Vera'); const hb = hasMate() ? '' : 'none'; if ($('heroBtn').style.display !== hb) $('heroBtn').style.display = hb;
  if (!P.inside) { const n = nearestEdge(P.x, P.z); set('zone', 'textContent', barrioAt(P.x, P.z) + (n.d < n.e.hw + 5 && n.e.name !== barrioAt(P.x, P.z) ? ' · ' + n.e.name : '')); } else set('zone', 'textContent', P.inside.place ? P.inside.place.name : '');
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
let hudGun = null, autoQ = true, slowT = 0, frames = 0;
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
    const a = now / 14000; camera.position.set(60 + Math.sin(a) * 230, 105, -40 + Math.cos(a) * 230); camera.lookAt(60, 0, -40);
    updateGfx(scene, camera, 18.7, now / 1000, 60, -40, false);
  } else if (CINE.on) { cineFrame(dt); return;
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
window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data ?? {});
function ponDrawT(v) { return drawT = v; }
