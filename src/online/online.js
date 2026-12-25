/* Modo online entre navegadores (WebRTC con PeerJS). Quien crea la sala hace de anfitrión y reenvía los mensajes.
   Cada jugador simula su propio tráfico y su propia policía; se comparten jugadores, vehículos, disparos, hora y marcador. */
import { $, angDiff, clamp, dist, rand } from '../nucleo/utiles.js';
import { aporta, escucha, hurt, netHit, netSend, toast } from '../nucleo/eventos.js';
import { WEAPONS } from '../contenido/armas.js';
import { OUTFITS } from '../contenido/ropa.js';
import { CAR_TYPES } from '../contenido/vehiculos.js';
import { NET, P, S, T, started } from '../nucleo/estado.js';
import { scene } from '../motor/escena.js';
import { Q } from '../motor/gfx.js';
import { groundH } from '../mundo/world.js';
import { animatePerson, makePerson } from '../personajes/persona.js';
import { makeCar } from '../vehiculos/modelos.js';
import { enMar } from '../mundo/relieve.js';
import { Snd } from '../motor/audio.js';
import { back, closePanel, openPanel } from '../motor/paneles.js';
import { nameTag, tracer } from '../motor/efectos.js';
import { poseRider } from '../vehiculos/vehiculos.js';
import { damageCar } from '../vehiculos/danos.js';
import { remata, sacude } from '../personajes/cuerpo.js';
import { blastImp } from '../personajes/peatones.js';
import { blastFx } from '../juego/combate.js';
import { startRag } from '../personajes/ragdoll.js';
import { weaponModel } from '../juego/armas.js';
const MAX_PLAYERS = 8, ROOM = (window.BETA ? 'beta-' : '') + 'puerto-neon-v2-', PHRASES = ['¡Hola!', '¡Vamos a la base!', '¡Necesito ayuda!', '¡Sígueme!', '¿Carrera?', '¡Buena!', 'Ja, ja, ja', '¡Revancha!'];
const TINTS = ['#ff4fa3', '#3ee6e0', '#ffd166', '#8dff9a', '#c77dff', '#ff8c42', '#4d8dff', '#ff5964'];
const netPlayers = () => NET.on ? [...NET.players.values()].filter(r => r.mesh && !r.dead) : [];
const num = (v, a, b) => { v = +v; return Number.isFinite(v) ? clamp(v, a, b) : 0; };
const text = (v, n) => String(v === undefined || v === null ? '' : v).replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e]/g, '').slice(0, n);
const has = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);
const color = v => /^#[0-9a-f]{6}$/i.test(v) ? v : '#888888';

/* ---------- conexión ---------- */
function loadPeer() {
  return window.Peer ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'librerias/peerjs.min.js'; s.onload = ok; s.onerror = () => no(new Error('No se ha podido cargar el módulo online')); document.head.appendChild(s); });
}
const newPeer = id => new Promise((ok, no) => {
  const o = Object.assign({ debug: 0 }, window.PEER_OPTS), p = id ? new Peer(id, o) : new Peer(o), t = setTimeout(() => { p.destroy(); no(new Error('El servidor de salas no responde')); }, 12000);
  p.on('open', () => { clearTimeout(t); ok(p); }); p.on('error', e => { clearTimeout(t); if (!NET.on) p.destroy(); no(e); });
});
async function hostRoom(id, code, pub) {
  const p = await newPeer(id); netStart(p, true, code, pub);
  p.on('connection', c => {
    c.on('open', () => {
      if (NET.peer !== p) return c.close();
      if (NET.conns.size >= MAX_PLAYERS - 1) { c.send({ k: 'full' }); setTimeout(() => c.close(), 500); return; }
      NET.conns.set(c.peer, c); c.send({ k: 'hi', time: S.time, pub: NET.pub });
    });
    c.on('data', m => { if (!NET.conns.has(c.peer) || !m || typeof m !== 'object' || !flood(c)) return; m.id = c.peer; netHandle(m); if (m.k === 'hit') { if (m.to !== NET.id) netTo(m.to, m); } else for (const [k, o] of NET.conns) if (k !== c.peer && o.open) o.send(m); });
    const bye = () => { if (NET.conns.delete(c.peer)) { dropPlayer(c.peer); for (const o of NET.conns.values()) if (o.open) o.send({ k: 'bye', id: c.peer }); } }; c.on('close', bye); c.on('error', bye);
  });
}
// descarta a quien mande demasiados mensajes
function flood(c, max) { const s = Math.floor(performance.now() / 1000); if (c.sec !== s) { c.sec = s; c.cnt = 0; } return ++c.cnt < (max || 60); }
async function joinRoom(id, code, pub) {
  const p = await newPeer(); let done = false;
  await new Promise((ok, no) => {
    const fail = e => { if (!done) { done = true; p.destroy(); no(e); } }, t = setTimeout(() => fail(new Error('No se ha podido conectar. Puede que una de las redes bloquee la conexión directa')), 14000);
    p.on('error', fail); const c = p.connect(id, { reliable: false, serialization: 'json' });
    c.on('data', m => {
      if (!m || typeof m !== 'object') return;
      if (!done) { if (m.k === 'full') return fail(Object.assign(new Error('La sala está llena'), { type: 'full' })); if (m.k === 'hi') { done = true; clearTimeout(t); netStart(p, false, code, pub || !!m.pub); NET.hostConn = c; S.time = num(m.time, 0, 23.99); ok(); } return; }
      if (flood(c, 500)) netHandle(m.id ? m : Object.assign(m, { id: c.peer }));
    });
    c.on('close', () => { if (NET.peer === p) { const again = NET.pub; netStop(); feed('El anfitrión ha cerrado la sala'); if (again) { feed('Buscando otra sala…'); setTimeout(() => { if (!NET.on) publicRoom().catch(() => toast('Sala cerrada')); }, 500 + Math.random() * 3500); } else toast('Sala cerrada'); } });
  });
}
async function publicRoom() {
  for (let n = 1; n <= 6; n++) {
    const id = ROOM + 'publica-' + n;
    try { await joinRoom(id, 'pública ' + n, true); return; }
    catch (e) { if (e.type === 'full') continue; if (e.type !== 'peer-unavailable') throw e; }
    try { await hostRoom(id, 'pública ' + n, true); return; } catch (e) { if (e.type !== 'unavailable-id') throw e; }
  }
  throw new Error('Todas las salas públicas están llenas');
}
function netStart(p, host, code, pub) {
  netStop(); Object.assign(NET, { on: true, host, peer: p, id: p.id, code, pub, kills: 0, deaths: 0, t: 0 });
  p.on('disconnected', () => { if (NET.peer === p && host) try { p.reconnect(); } catch (e) { /* la sala sigue entre los que ya están */ } });
  $('chatBtn').style.display = ''; feed(host ? 'Sala creada: ' + code : 'Conectado a la sala ' + code);
}
function netStop() {
  const p = NET.peer; for (const id of [...NET.players.keys()]) dropPlayer(id, true);
  NET.on = false; NET.peer = null; NET.conns.clear(); $('chatBtn').style.display = 'none'; NET.hostConn = null; if (p) p.destroy();
}
escucha('red', function netSend(m) { if (!NET.on) return; if (NET.host) { m.id = NET.id; for (const c of NET.conns.values()) if (c.open) c.send(m); } else if (NET.hostConn && NET.hostConn.open) NET.hostConn.send(m); });
function netTo(id, m) { if (NET.host) { m.id = m.id || NET.id; const c = NET.conns.get(id); if (c && c.open) c.send(m); } else netSend(m); }

/* ---------- mensajes ---------- */
function getPlayer(id) {
  let r = NET.players.get(id);
  if (!r) { if (NET.players.size >= MAX_PLAYERS) return null; r = { remote: true, id, name: '…', tint: TINTS[NET.players.size % 8], x: 0, y: 0, z: 0, a: 0, hp: 1e9, speed: 0, phase: 0, kills: 0, deaths: 0, bump: 0, hitT: 0, seen: performance.now() }; NET.players.set(id, r); }
  return r;
}
function dropPlayer(id, quiet) { const r = NET.players.get(id); if (!r) return; clearRemote(r); NET.players.delete(id); if (!quiet && r.name !== '…') feed(r.name + ' se ha ido'); }
function clearRemote(r) { for (const o of [r.mesh, r.cm, r.tag]) if (o) scene.remove(o); r.mesh = r.cm = r.tag = null; r.ct = r.fit = r.gun = null; }
function netHandle(m) {
  if (m.k === 'bye') return dropPlayer(text(m.id, 80));
  const id = text(m.id, 80); if (!id || id === NET.id) return; const r = getPlayer(id); if (!r) return; r.seen = performance.now();
  if (m.k === 's') {
    if (r.name === '…') { r.name = text(m.n, 14) || 'Jugador'; feed(r.name + ' ha entrado'); }
    const n = { x: num(m.x, -500, 4000), y: num(m.y, -5, 200), z: num(m.z, -500, 1000), a: num(m.a, -1e4, 1e4) }; if (!r.to || Math.hypot(n.x - r.x, n.z - r.z) > 40) { r.x = n.x; r.y = n.y; r.z = n.z; r.a = n.a; } r.to = n;
    r.speed = num(m.v, 0, 120); r.type = has(CAR_TYPES, m.c) ? m.c : null; r.col = color(m.l); r.w = has(WEAPONS, m.w) ? m.w : 'punos'; r.f = num(m.f, 0, OUTFITS.length - 1) | 0; r.pi = num(m.p, -2, 2); r.ro = num(m.r, -2, 2); r.tu = num(m.u, -10, 10); r.aim = !!m.g; r.kills = num(m.ki, 0, 9999) | 0; r.deaths = num(m.de, 0, 9999) | 0;
    if (!!m.d !== !!r.dead) { r.dead = !!m.d; if (r.dead && r.mesh) { r.mesh.visible = true; const g = r.mesh; r.mesh = null; if (r.tag) r.tag.visible = false; startRag(g, { x: rand(-3, 3), y: 1.5, z: rand(-3, 3), kind: 'shot' }); r.fit = null; } }
  } else if (m.k === 'shot') { if (dist(r, P) < 130) { Snd.shot(); tracer({ x: num(m.x, -500, 4000), y: num(m.y, 0, 200), z: num(m.z, -500, 1000) }, { x: num(m.X, -500, 4000), y: num(m.Y, 0, 200), z: num(m.Z, -500, 1000) }); } }
  else if (m.k === 'hit' && m.to === NET.id) {
    const s = performance.now(); if (s - (r.lastHit || 0) < 60) return; r.lastHit = s; NET.hitBy = id; NET.hitT = T; const d = num(m.v, 0, 120), i = { x: num(m.x, -20, 20), y: num(m.y, 0, 12), z: num(m.z, -20, 20), kind: ['shot', 'car', 'blast'].includes(m.i) ? m.i : 'shot' };
    if (P.car) damageCar(P.car, d * .5); else hurt(d * .5, i);
  } else if (m.k === 'boom') { const x = num(m.x, -500, 4000), y = num(m.y, 0, 200), z = num(m.z, -500, 1000), d = Math.hypot(P.x - x, P.y - y, P.z - z); if (d < 160) blastFx(x, y, z); if (d < 8 && !P.inside) { NET.hitBy = id; NET.hitT = T; if (P.car) damageCar(P.car, 220); else hurt(60, blastImp({ x, z }, P)); } }
  else if (m.k === 'dead') { const by = text(m.by, 80), who = by === NET.id ? NET.name : (NET.players.get(by) || {}).name; if (by === NET.id) { NET.kills++; Snd.coin(); } feed(who ? `${who} ha tumbado a ${r.name}` : `${r.name} ha caído`); }
  else if (m.k === 'chat') { if (performance.now() - (r.chatT || 0) < 700) return; r.chatT = performance.now(); const t = NET.pub ? PHRASES[num(m.q, 0, PHRASES.length - 1) | 0] : text(m.t, 80); if (t) feed(r.name + ': ' + t, r.tint); }
}
escucha('golpe', function netHit(r, dmg, imp) { imp = imp || { x: 0, y: 0, z: 0, kind: 'shot' }; netTo(r.id, { k: 'hit', to: r.id, v: Math.min(120, dmg), x: +imp.x.toFixed(1), y: +imp.y.toFixed(1), z: +imp.z.toFixed(1), i: imp.kind }); if (r.mesh) sacude(r.mesh, imp); });
escucha('caído', function netDied() { const by = NET.hitBy && T - NET.hitT < 8 ? NET.hitBy : null; NET.deaths++; netSend({ k: 'dead', by }); const k = by && NET.players.get(by); feed(k ? `${k.name} te ha tumbado` : 'Has caído'); NET.hitBy = null; });

/* ---------- fotograma ---------- */
function netFrame(dt) {       // también corre con el menú abierto
  if (!NET.on || !started) return;
  NET.t += dt;
  if (NET.t > .08) {
    NET.t = 0; const c = P.car, n = v => Math.round(v * 100) / 100;
    netSend({ k: 's', n: NET.name, x: n(P.x), y: n(P.y), z: n(P.z), a: n(P.a), v: n(P.speed), c: c ? c.type : '', l: c ? c.color : '', w: S.weapon, f: S.outfit, d: P.dead > 0 && !P.arrest ? 1 : 0, p: c ? n(c.mesh.rotation.x) : 0, r: c ? n(c.mesh.rotation.z) : 0, u: c && c.mesh.userData.turret ? n(c.mesh.userData.turret.rotation.y) : 0, g: P.aimT > 0 ? 1 : 0, ki: NET.kills, de: NET.deaths });
  }
  const now = performance.now();
  for (const r of [...NET.players.values()]) {
    if (now - r.seen > 12000) { dropPlayer(r.id); continue; } if (!r.to || r.dead) continue;
    const k = 1 - Math.exp(-dt * 11); r.x += (r.to.x - r.x) * k; r.y += (r.to.y - r.y) * k; r.z += (r.to.z - r.z) * k; r.a += angDiff(r.to.a, r.a) * k; r.bump -= dt;
    if (r.fit !== r.f || !r.mesh) { if (r.mesh) scene.remove(r.mesh); const o = OUTFITS[r.f]; r.mesh = makePerson(o.shirt, o.pants, '#2b1b12'); scene.add(r.mesh); r.fit = r.f; r.gun = null; }
    if (r.ct !== r.type) { if (r.cm) scene.remove(r.cm); r.cm = r.type ? makeCar(r.type, r.col) : null; if (r.cm) { r.cm.rotation.order = 'YXZ'; scene.add(r.cm); } r.ct = r.type; }
    if (r.gun !== r.w) { const h = r.mesh.userData.hand; while (h.children.length) h.remove(h.children[0]); const g = weaponModel(r.w); if (g) { g.scale.setScalar(.72); h.add(g); } r.gun = r.w; }
    if (!r.tag || r.tagN !== r.name) { if (r.tag) scene.remove(r.tag); r.tag = nameTag(r.name, r.tint); r.tagN = r.name; }
    const water = enMar(r.x, r.z) && r.x < 1500, g = r.x > 1500 ? 0 : Math.max(0, groundH(r.x, r.z)), d = dist(r, P); r.mesh.visible = !r.type || r.type === 'moto'; if (d > Q().far) r.mesh.visible = false;
    if (r.cm) {
      r.cm.position.set(r.x, r.y + (r.type === 'lancha' ? -.35 : CAR_TYPES[r.type].air ? g : 0), r.z); r.cm.rotation.set(r.pi, r.a, r.ro); const u = r.cm.userData; u.wheels.forEach(w => { w.rotation.x += r.speed * dt / w.userData.r; }); if (u.rotor) u.rotor.rotation[CAR_TYPES[r.type].plane ? 'z' : 'y'] += dt * 28; if (u.turret) u.turret.rotation.y = r.tu;
      if (r.type === 'moto') poseRider(r.mesh, { x: r.x, y: r.y, z: r.z, a: r.a, mesh: r.cm });
      // choque sencillo contra el vehículo del otro
      if (P.car && Math.abs(P.y - r.y) < 2.5 && d < 3 && d > .01) { P.car.x += (P.car.x - r.x) / d * (3 - d); P.car.z += (P.car.z - r.z) / d * (3 - d); if (Math.abs(P.car.v) > 9 && r.bump <= 0) { r.bump = .7; netHit(r, Math.abs(P.car.v) * 1.2, { x: 0, y: 0, z: 0, kind: 'car' }); Snd.crash(.4); P.car.v *= .5; } }
    } else { r.mesh.position.set(r.x, r.y + (water ? -1.75 : g), r.z); r.mesh.rotation.set(0, r.a, 0, 'YXZ'); animatePerson(r.mesh, T, r.y > 1 ? 0 : r.speed, r.aim); remata(r.mesh, dt, r, r.aim); }
    r.tag.visible = d < 90; r.tag.position.set(r.x, r.y + g + (r.type ? 3.4 : 2.6), r.z); const s = clamp(d / 9, 1.3, 5.5); r.tag.scale.set(3.6 * s, .675 * s, 1);
  }
}

/* ---------- interfaz ---------- */
const lines = [];
function feed(t, tint) { lines.push([t, tint, performance.now()]); if (lines.length > 5) lines.shift(); drawFeed(); }
function drawFeed() { const f = $('feed'); f.textContent = ''; const n = performance.now(); for (const [t, c, at] of lines) if (n - at < 9000) { const e = document.createElement('div'); e.textContent = t; if (c) e.style.color = c; f.appendChild(e); } }
setInterval(drawFeed, 2000);
const nick = () => { let n = ''; try { n = localStorage.getItem('puertoNeonNick') || ''; } catch (e) { /* sin almacenamiento */ } return n || 'Gato' + (100 + (Math.random() * 900 | 0)); };
function tryNet(label, f) {
  openPanel('Online', label + '…', []);
  f().then(() => { openOnline(); }).catch(e => { openOnline(({ 'peer-unavailable': 'No existe ninguna sala con ese código.', network: 'Sin conexión con el servidor de salas.', 'browser-incompatible': 'Este navegador no permite el modo online.' })[e.type] || e.message || 'No se ha podido conectar.'); });
}
function openOnline(note) {
  if (NET.on) {
    const rows = [[NET.name + ' (tú)', NET.kills, NET.deaths], ...[...NET.players.values()].map(r => [r.name, r.kills, r.deaths])].sort((a, b) => b[1] - a[1]);
    return openPanel('Sala ' + NET.code, (NET.pub ? 'Sala pública.' : `Pasa este código a tus amigos: ${NET.code}`) + `\nJugadores: ${rows.length}/${MAX_PLAYERS}\n\n` + rows.map(r => `${r[0]}: ${r[1]} derribos, ${r[2]} caídas`).join('\n'), [back(), { t: '💬 Mensajes', f: openChat }, { t: '🔄 Actualizar marcador', f: () => openOnline() }, { t: '🚪 Salir de la sala', f: () => { netStop(); openOnline('Has salido de la sala.'); } }]);
  }
  const keep = () => { const v = text($('pName').value.trim(), 14); if (v) try { localStorage.setItem('puertoNeonNick', v); } catch (e) { /* sin almacenamiento */ } NET.name = v || nick(); };
  openPanel('Jugar online', (note ? note + '\n\n' : '') + 'Hasta 8 jugadores en la misma ciudad. El tráfico y la policía son de cada uno.\nLa conexión es directa entre jugadores, así que los demás de la sala podrían ver tu dirección IP. Si te preocupa, juega solo con gente de confianza.', [
    { input: 'pName', ph: 'Tu nombre', v: nick(), max: 14 },
    { t: '➕ Crear sala privada', main: true, f: () => { keep(); const c = Array.from({ length: 5 }, () => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[Math.random() * 31 | 0]).join(''); tryNet('Creando sala', async () => { await loadPeer(); await hostRoom(ROOM + c, c, false); }); } },
    { input: 'pCode', ph: 'Código de la sala', v: '', max: 5 },
    { t: '🔑 Entrar con código', f: () => { keep(); const c = $('pCode').value.toUpperCase().replace(/[^A-Z0-9]/g, ''); if (c.length !== 5) return openOnline('El código tiene 5 letras o números.'); tryNet('Entrando en ' + c, async () => { await loadPeer(); await joinRoom(ROOM + c, c, false); }); } },
    { t: '🌍 Partida pública', f: () => { keep(); NET.name = 'Gato' + (100 + (Math.random() * 900 | 0)); tryNet('Buscando sala pública', async () => { await loadPeer(); await publicRoom(); }); } }, { t: 'Volver', f: closePanel }]);
}
function openChat() {
  const say = m => { netSend(Object.assign({ k: 'chat' }, m)); feed(NET.name + ': ' + (m.t || PHRASES[m.q])); closePanel(); };
  const items = PHRASES.map((t, q) => ({ t, f: () => say(NET.pub ? { q } : { t }) }));
  if (!NET.pub) items.unshift({ input: 'pChat', ph: 'Escribe un mensaje', v: '', max: 80 }, { t: 'Enviar', main: true, f: () => { const t = text($('pChat').value.trim(), 80); if (t) say({ t }); } });
  openPanel('Mensajes', NET.pub ? 'En las salas públicas solo hay frases rápidas.' : '', [...items, back('Cerrar')]);
}

aporta('remotos', netPlayers);

export { netFrame, netPlayers, openChat, openOnline };
