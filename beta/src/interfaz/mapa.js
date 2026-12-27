/* Minimapa y mapa grande. El plano se dibuja una vez en un lienzo; el grande lo repinta nítido cuando se para el dedo.
   Símbolos y categorías: src/contenido/plano.js. */
import { $, angDiff, clamp, eur } from '../nucleo/utiles.js';
import { aporta, exitCar, releaseAll, toast } from '../nucleo/eventos.js';
import { PLANO_CAT, PLANO_NEGOCIOS, PLANO_SITIOS } from '../contenido/plano.js';
import { CAST } from '../contenido/personajes.js';
import { CASAS } from '../contenido/casas.js';
import { NET, P, S, camYaw, cambia, cars, cops, mate, mission, taxi } from '../nucleo/estado.js';
import { gfx } from '../motor/gfx.js';
import { places } from '../mundo/world.js';
import { isAir } from '../vehiculos/modelos.js';
import { BARRIOS, BRIDGES, EDGES, LAKE, LANDS, METRO, NODES, PIER, findRoute, isWater } from '../mundo/madrid.js';
import { BASE, ISLAND } from '../mundo/mapa2.js';
import { Snd } from '../motor/audio.js';
import { collide, solids } from '../motor/colisiones.js';
import { guns } from '../juego/combate.js';
import { leave } from '../juego/acciones.js';
import { START, target } from '../juego/encargos.js';
import { chute } from '../juego/paracaidas.js';
import { DEALS } from '../juego/negocios.js';
import { scene_ } from '../historia/historia.js';
import { netPlayers } from '../online/online.js';
import { VECINOS } from '../historia/vecinos.js';
const mapBase = document.createElement('canvas');
const MB = gfx.low ? 1100 : 1800, MSZ = 2760, MAP = { x0: -1810, z0: -1180, s: MB / MSZ }, ISLA_V = { x0: -1770, x1: 900, z0: -575, z1: 630 };
const T_ = { agua: '#8cc9dc', playa: '#f0dfb4', tierra: '#ebe5d9', campo: '#b9d49c', parque: '#9fcf8a', casa: '#cdc4b4', calle: '#ffffff', borde: '#a79f92', peaton: '#f7dcae', pista: '#8b8f98' };
/* ---------- el plano, en metros ---------- */
function pintaPlano(g, m = 1) {      // m: metros que mide un punto de pantalla
  const rect = (x0, z0, x1, z1, c) => { g.fillStyle = c; g.fillRect(x0, z0, x1 - x0, z1 - z0); }, disc = (x, z, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, z, r, 0, 7); g.fill(); };
  rect(-6000, -6000, 6000, 6000, T_.agua); g.lineJoin = 'round';
  for (const orilla of [1, 0]) for (const l of LANDS) { g.fillStyle = orilla ? T_.playa : l.green ? T_.campo : T_.tierra; g.strokeStyle = T_.playa; g.lineWidth = 26; g.beginPath(); g.moveTo(l.x - l.hw + l.r, l.z - l.hd); g.arcTo(l.x + l.hw, l.z - l.hd, l.x + l.hw, l.z + l.hd, l.r); g.arcTo(l.x + l.hw, l.z + l.hd, l.x - l.hw, l.z + l.hd, l.r); g.arcTo(l.x - l.hw, l.z + l.hd, l.x - l.hw, l.z - l.hd, l.r); g.arcTo(l.x - l.hw, l.z - l.hd, l.x + l.hw, l.z - l.hd, l.r); g.closePath(); if (orilla) g.stroke(); g.fill(); }
  for (const b of BRIDGES) { rect(b.x0, b.z0, b.x1, b.z1, T_.borde); rect(b.x0, b.z0 + 2, b.x1, b.z1 - 2, T_.calle); } disc(ISLAND.x, ISLAND.z, ISLAND.r, T_.playa); disc(ISLAND.x, ISLAND.z, 38, T_.parque); rect(PIER.x0, PIER.z0, PIER.x1, PIER.z1, '#b98a5c'); rect(-187, 372, 23, 404, T_.playa);
  rect(BASE.x0, BASE.z0, BASE.x1, BASE.z1, '#c3c4ae'); rect(589.7, 156.5, 843.7, 184.5, T_.pista); rect(-986, 149.5, -746, 181.5, T_.pista); rect(-948, 69.5, -891, 149.5, '#b4b7bd'); rect(-1700, -452, -780, -408, T_.pista); rect(-1610, -365, -860, -188, '#c5c8cd'); rect(-1560, -188, -900, -148, '#f2cf6b'); for (const c of [T_.borde, T_.calle]) { const k = c === T_.borde ? 0 : 2; rect(-1560, -144 + k, -756, -128 - k, c); rect(-768 + k, -144 + k, -754 - k, 172, c); }
  for (const x of [-1690, -790]) { g.fillStyle = '#fff'; for (let i = 0; i < 5; i++) g.fillRect(x + (x < -1000 ? 0 : -30), -448 + i * 8, 36, 4); }
  for (const [x0, z0, x1, z1] of [[278, -155.5, 410, 273.5], [-619, -332.5, -541, -260.5], [-595, -179.5, -517, -137.5], [-451, -334, -373, -295]]) rect(x0, z0, x1, z1, T_.parque); rect(LAKE.x - LAKE.hw, LAKE.z - LAKE.hd, LAKE.x + LAKE.hw, LAKE.z + LAKE.hd, T_.agua);
  g.lineCap = 'round'; for (const c of [T_.borde, T_.calle]) for (const e of EDGES) { if (e.ped && c === T_.borde) continue; g.strokeStyle = e.ped ? T_.peaton : c; g.lineWidth = e.hw * 2 + (c === T_.borde ? Math.max(3, m * 1.6) : 0); g.beginPath(); g.moveTo(e.a.x, e.a.z); g.lineTo(e.b.x, e.b.z); g.stroke(); }
  for (const n of Object.values(NODES)) if (n.rb) { disc(n.x, n.z, n.rb, T_.calle); disc(n.x, n.z, n.rb * .4, T_.parque); }
  if (m < 3.2) for (const o of solids) if (o.x1 - o.x0 > 5 && o.x0 < 1400) { if (!o.r) rect(o.x0, o.z0, o.x1, o.z1, T_.casa); else { const r = o.r; g.save(); g.translate(r.cx, r.cz); g.rotate(Math.atan2(r.s, r.c)); rect(-r.hw, -r.hd, r.hw, r.hd, T_.casa); g.restore(); } }
}
function drawMapBase() { mapBase.width = mapBase.height = MB; const g = mapBase.getContext('2d'), s = MAP.s; g.setTransform(s, 0, 0, s, -MAP.x0 * s, -MAP.z0 * s); pintaPlano(g); }
/* ---------- qué hay en el mapa: {x, z, i: símbolo, c: color, n: nombre, k: categoría, d: detalle, edge: se asoma al borde, p: prioridad} ---------- */
function marcasFijas() {
  const L = [], pon = (k, i, n, x, z, d, o) => L.push(Object.assign({ k, i, n, x, z, d, c: PLANO_CAT[k][1], p: 2 }, o));
  for (const p of places) { const [i, k] = PLANO_SITIOS[p.id] || ['🛍️', 'tienda'], mia = S.casas.includes(p.id); if (k === 'casa') pon(k, mia ? i : '🔑', p.name, p.x, p.z, mia ? S.hogar === p.id ? 'Vives aquí' : 'Tu casa' : 'En venta: ' + eur(CASAS[p.id].precio), { p: mia ? 6 : 3, edge: S.hogar === p.id, c: mia ? PLANO_CAT.casa[1] : '#8b8f98' }); else pon(k, i, p.name, p.x, p.z); }
  for (const d of DEALS) { const m = S.deals.includes(d.id); pon('negocio', PLANO_NEGOCIOS[d.id] || '💶', d.name, d.x, d.z, m ? 'Es tuyo' : 'En venta: ' + eur(d.price)); }
  for (const m of METRO) pon('viaje', 'M', 'Metro ' + m.name, m.x, m.z, 'Boca de metro', { p: 1, c: '#2f6fe0' });
  pon('viaje', '✈️', 'Aeropuerto', -1230, -168, 'Vuelos y aviones', { p: 5 }); pon('viaje', '🛩️', 'Aeródromo', -866, 128, 'Avionetas'); pon('viaje', '⛵', 'Embarcadero', -82, 430, 'Lanchas');
  pon('lugar', '🏙️', 'Cuatro Torres', 75.5, -502, 'Helipuertos en lo alto', { p: 4 }); pon('lugar', '🌳', 'El Retiro', 344, 90, 'Parque', { p: 4 }); pon('lugar', '🏝️', 'Isla del Tesorillo', ISLAND.x, ISLAND.z, 'Solo por mar o aire', { p: 4 }); pon('aviso', '🛡️', 'Base militar', 715.7, 48.5, 'Zona prohibida: disparan', { p: 5 });
  if (!mission) { pon('mision', '💼', 'Siguiente misión', START.x, START.z, 'Empieza en el círculo morado', { edge: true, p: 9 }); for (const v of VECINOS) if (S.arcs[v.id] < 3) pon('mision', '💬', (CAST[v.id] || [v.id])[0], v.x, v.z, 'Necesita ayuda', { p: 5 }); }
  return L;
}
function markers() {
  const list = marcasFijas();
  for (const o of guns) if (o.wait <= 0) list.push({ x: o.x, z: o.z, c: '#12b5b0', k: 'aviso', p: 0 });
  for (const r of netPlayers()) list.push({ x: r.x, z: r.z, i: r.name[0], n: r.name, c: r.tint, edge: true, k: 'aviso', p: 8 });
  for (const c of cops) if (!c.down) list.push({ x: c.x, z: c.z, c: '#ff2030', k: 'aviso', p: 0 }); for (const c of cars) if (c.chase) list.push({ x: c.x, z: c.z, c: '#ff2030', k: 'aviso', p: 0 });
  const t = target(); if (t) list.push({ x: t.x, z: t.z, i: '🎯', n: 'Tu destino', c: '#ff4fa3', edge: true, k: 'mision', p: 10 });
  return list;
}
function sitioCerca() { let b = null, d = 26; for (const p of places) { const q = Math.hypot(p.x - P.x, p.z - P.z); if (q < d) { d = q; b = p; } } return b && !isAir(P.car) ? (PLANO_SITIOS[b.id] || ['🛍️'])[0] + ' ' + b.name : ''; }
let rt = { t: 0 };
function route(to) {      // recorrido por las calles; se recalcula dos veces por segundo
  if (isAir(P.car) || (P.car && P.car.type === 'lancha') || isWater(P.x, P.z)) return [[P.x, P.z], [to.x, to.z]];
  const now = performance.now(); if (now > rt.t || rt.x !== to.x || rt.z !== to.z) rt = { t: now + 500, x: to.x, z: to.z, r: findRoute(P, to, !!P.car) };
  rt.r[0] = [P.x, P.z]; return rt.r;
}
// chincheta: disco blanco con borde de color y el símbolo dentro; sin símbolo, un punto. Las ya dibujadas se guardan
const PINS = new Map();
function pin(g, x, y, r, m, esc = 1) {
  if (!m.i) { g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, r * .42, 0, 7); g.fill(); g.fillStyle = m.c; g.beginPath(); g.arc(x, y, r * .3, 0, 7); g.fill(); return; }
  const q = Math.ceil(r * esc), id = m.i + m.c + q; let c = PINS.get(id);
  if (!c) { if (PINS.size > 260) PINS.clear(); c = document.createElement('canvas'); c.width = c.height = q * 2 + 4; const h = c.getContext('2d'), o = q + 2, letra = /^[A-ZÁ-Úa-zá-ú0-9]$/.test(m.i); h.fillStyle = letra ? m.c : '#fff'; h.strokeStyle = letra ? '#fff' : m.c; h.lineWidth = q * .24; h.beginPath(); h.arc(o, o, q * .86, 0, 7); h.fill(); h.stroke(); h.fillStyle = '#fff'; h.textAlign = 'center'; h.textBaseline = 'middle'; h.font = (letra ? '900 ' + q * 1.15 : q * 1.02) + 'px system-ui'; h.fillText(m.i, o, o + q * .07); PINS.set(id, c); }
  const w = c.width / esc; g.drawImage(c, x - w / 2, y - w / 2, w, w);
}
/* ---------- minimapa ---------- */
let miniR = 95, miniT = 0, miniL = [];
function drawMini() {
  const cv = $('mini'), g = cv.getContext('2d'), R = 112, K = cv.width / 224, quiere = P.car ? isAir(P.car) ? 330 : 125 + Math.min(95, Math.abs(P.car.v) * 3) : 95; miniR += (quiere - miniR) * .12; const z = P.inside ? 1.4 : R / miniR;
  const c = Math.cos(camYaw), s = Math.sin(camYaw), proj = (x, zz) => { const dx = x - P.x, dz = zz - P.z; return [R + (-dx * c + dz * s) * z, R - (dx * s + dz * c) * z]; };
  g.setTransform(K, 0, 0, K, 0, 0); g.save(); g.beginPath(); g.arc(R, R, R, 0, 7); g.clip(); g.fillStyle = T_.agua; g.fillRect(0, 0, 224, 224);
  if (P.inside && P.inside.mini) P.inside.mini(g, (x, zz) => { const q = proj(x, zz); return [R + (q[0] - R) * 3, R + (q[1] - R) * 3]; }); else if (P.inside) { g.fillStyle = '#2a2440'; g.fillRect(0, 0, 224, 224); }
  if (!P.inside) {
    const o = proj(MAP.x0, MAP.z0), k = z / MAP.s; g.save(); g.transform(-c * k, -s * k, s * k, -c * k, o[0], o[1]); g.drawImage(mapBase, 0, 0); g.restore();
    const t = target(); if (t) for (const [w, col] of [[9, '#fff'], [6, '#ff4fa3']]) { g.strokeStyle = col; g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; g.beginPath(); route(t).forEach((p, i) => { const q = proj(p[0], p[1]); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); g.stroke(); }
    const [nx, ny] = [R - s * (R - 11), R + c * (R - 11)]; g.fillStyle = '#140f2a'; g.beginPath(); g.arc(nx, ny, 10, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = '900 13px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('N', nx, ny + 1);
    const now = performance.now(); if (now > miniT) { miniT = now + 400; miniL = markers().sort((a, b) => a.p - b.p); }
    for (const m of miniL) { let [x, y] = proj(m.x, m.z); const d = Math.hypot(x - R, y - R), fuera = d > R - 16; if (fuera) { if (!m.edge) continue; x = R + (x - R) * (R - 18) / d; y = R + (y - R) * (R - 18) / d; } pin(g, x, y, m.i ? fuera ? 14 : 17 : 14, m, K); }
  }
  g.translate(R, R); g.rotate(P.inside && !P.inside.mini ? 0 : angDiff(camYaw, P.a)); flechaYo(g, 1); g.restore();
}
function flechaYo(g, k) { g.fillStyle = '#ff2f7d'; g.strokeStyle = '#fff'; g.lineJoin = 'round'; g.lineWidth = 3.5 * k; g.beginPath(); g.moveTo(0, -15 * k); g.lineTo(11 * k, 12 * k); g.lineTo(0, 6 * k); g.lineTo(-11 * k, 12 * k); g.closePath(); g.stroke(); g.fill(); }
/* ---------- mapa grande ---------- */
const VM_ = { x: 0, z: 0, s: 1, w: 1, h: 1, d: 1 }, ocultas = new Set(); let elegida = null, vistas = [], nitido = null, capa = null, capaV = null;
const aquiM = () => P.inside ? P.back || P : P, minS = () => Math.min(VM_.w / (ISLA_V.x1 - ISLA_V.x0), VM_.h / (ISLA_V.z1 - ISLA_V.z0));
const enX_ = x => (x - VM_.x) * VM_.s + VM_.w / 2, enZ_ = z => (z - VM_.z) * VM_.s + VM_.h / 2, lejosM = m => { const h = aquiM(), d = Math.hypot(m.x - h.x, m.z - h.z); return d < 1000 ? Math.round(d / 10) * 10 + ' m' : (d / 1000).toFixed(1).replace('.', ',') + ' km'; };
function ajustaV() { VM_.s = clamp(VM_.s, minS(), 5); const mx = VM_.w / 2 / VM_.s, mz = VM_.h / 2 / VM_.s, f = (v, a, b, m) => b - a < 2 * m ? (a + b) / 2 : clamp(v, a + m, b - m); VM_.x = f(VM_.x, ISLA_V.x0, ISLA_V.x1, mx); VM_.z = f(VM_.z, ISLA_V.z0, ISLA_V.z1, mz); }
function drawFullMap(rapido) {
  const cv = $('mapCv'), g = cv.getContext('2d'), D = VM_.d; ajustaV(); const s = VM_.s; g.setTransform(D, 0, 0, D, 0, 0); g.fillStyle = T_.agua; g.fillRect(0, 0, VM_.w, VM_.h);
  clearTimeout(nitido); if (rapido) { g.drawImage(mapBase, enX_(MAP.x0), enZ_(MAP.z0), MSZ * s, MSZ * s); if (capaV) { const k = s / capaV.s; g.drawImage(capa, enX_(capaV.x) - VM_.w / 2 * k, enZ_(capaV.z) - VM_.h / 2 * k, VM_.w * k, VM_.h * k); } nitido = setTimeout(() => $('mapScreen').classList.contains('on') && drawFullMap(), 140); }
  else { capa = capa || document.createElement('canvas'); capa.width = cv.width; capa.height = cv.height; const q = capa.getContext('2d'); q.setTransform(D * s, 0, 0, D * s, D * (VM_.w / 2 - VM_.x * s), D * (VM_.h / 2 - VM_.z * s)); pintaPlano(q, 1 / s); capaV = { x: VM_.x, z: VM_.z, s }; g.drawImage(capa, 0, 0, VM_.w, VM_.h); }
  const cajas = [], cabe = (x, y, w, h) => { const q = [x - w / 2, y - h / 2, x + w / 2, y + h / 2]; if (cajas.some(c => q[0] < c[2] && q[2] > c[0] && q[1] < c[3] && q[3] > c[1])) return false; cajas.push(q); return true; };
  const texto = (t, x, y, f, c, a) => { g.save(); g.translate(x, y); if (a) g.rotate(a); g.font = f; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 3.5; g.strokeStyle = '#fffffff0'; g.strokeText(t, 0, 0); g.fillStyle = c; g.fillText(t, 0, 0); g.restore(); };
  const t = target(); if (t && !P.inside) for (const [w, col] of [[9, '#fff'], [5.5, '#ff4fa3']]) { g.strokeStyle = col; g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; g.beginPath(); route(t).forEach((p, i) => i ? g.lineTo(enX_(p[0]), enZ_(p[1])) : g.moveTo(enX_(p[0]), enZ_(p[1]))); g.stroke(); }
  // primero lo importante; lo que no cabe se queda en punto, y el nombre solo sale si hay hueco
  const L = markers().filter(m => !ocultas.has(m.k)).sort((a, b) => (b === elegida) - (a === elegida) || b.p - a.p), r = s < .3 ? 11 : s < .8 ? 13 : 16, fuera = (x, y) => x < -30 || y < -30 || x > VM_.w + 30 || y > VM_.h + 30, pone = []; vistas = [];
  const h = aquiM(), hx = enX_(h.x), hz = enZ_(h.z); cajas.push([hx - 12, hz - 12, hx + 12, hz + 12]);
  for (const m of L) { const x = enX_(m.x), y = enZ_(m.z); if (fuera(x, y)) continue; const el = elegida && m.n === elegida.n, entra = m.i && (el || cabe(x, y, r * 1.8, r * 1.8)); pone.push([m, x, y, entra ? el ? r * 1.35 : r : r * .8, entra]); vistas.push({ m, x, y }); }
  for (const [m, x, y, q, entra] of pone.slice().reverse()) pin(g, x, y, q, entra ? m : { c: m.c }, D);
  g.font = '700 11.5px system-ui'; for (const [m, x, y, q, entra] of pone) if (entra && m.n && (s > .5 || m.p >= 4 && m.p < 6 && m.k !== 'mision') && cabe(x, y + q + 9, g.measureText(m.n).width + 8, 14)) texto(m.n, x, y + q + 9, '700 11.5px system-ui', '#1d1733');
  for (const [n, x, z] of BARRIOS) { const f = `800 ${s < .3 ? 11 : 14}px system-ui`, T = n.replace(/Aeródromo de la /, '').toUpperCase(); g.font = f; if (!fuera(enX_(x), enZ_(z)) && cabe(enX_(x), enZ_(z), g.measureText(T).width + 10, 18)) texto(T, enX_(x), enZ_(z), f, '#6a5f8a'); }
  if (s > .75) { const ya = {}; for (const e of EDGES) if (e.name && (!ya[e.name] || e.len > ya[e.name].len)) ya[e.name] = e; g.font = '600 11px system-ui'; for (const n in ya) { const e = ya[n], x = enX_((e.a.x + e.b.x) / 2), y = enZ_((e.a.z + e.b.z) / 2), w = g.measureText(n).width; if (w > e.len * s || fuera(x, y)) continue; let a = Math.atan2(e.b.z - e.a.z, e.b.x - e.a.x); if (Math.abs(a) > Math.PI / 2) a += Math.PI; if (cabe(x, y, w * Math.abs(Math.cos(a)) + 12, w * Math.abs(Math.sin(a)) + 12)) texto(n, x, y, '600 11px system-ui', '#5b5348', a); } }
  g.save(); g.translate(hx, hz); g.rotate(Math.PI - (P.inside ? 0 : P.a)); flechaYo(g, .95); g.restore(); $('mapZoom').textContent = s < minS() * 1.4 ? '🔍 Mi zona' : '🗺️ Toda la isla';
}
function eligeM(m, centra) {
  elegida = m; const f = $('mapFicha'); f.classList.toggle('on', !!m); if (!m) return drawFullMap();
  f.innerHTML = '<b></b><span><i></i><small></small></span><button></button><button class="ya">⚡ Ir ya</button>'; f.children[0].textContent = m.i; f.querySelector('i').textContent = m.n; f.querySelector('i').style.fontStyle = 'normal'; f.querySelector('small').textContent = [m.d, lejosM(m)].filter(Boolean).join(' · '); const b = f.querySelector('button'); b.textContent = 'Llévame'; b.onclick = () => { ponGps(m); b.textContent = '✓ En el GPS'; }; f.querySelector('.ya').onclick = () => saltaA(m);
  if (centra) { VM_.x = m.x; VM_.z = m.z; VM_.s = Math.max(VM_.s, .9); } drawFullMap(); for (const d of $('mapLista').children) d.classList.toggle('on', d.n_ === m.n && !!m.n);
}
// teletransporte: te deja a pie junto al sitio, vengas de donde vengas
function saltaA(m) {
  if (NET.on) return toast('En el modo online no hay teletransporte'); if (P.dead || P.arrest || P.rag || scene_) return toast('Ahora no puedes');
  cierraMapa(); if (P.inside) leave(); if (P.car) { P.car.v = 0; exitCar(true); } if (P.inside) P.inside = null;
  P.x = m.x; P.z = m.z; P.y = P.vy = P.stun = 0; P.air = P.chute = false; P.mx = undefined; chute.visible = false; collide(P, .55, 0); if (mate.mesh) { mate.ride = false; mate.room = null; mate.x = P.x + 1.5; mate.z = P.z; }
  cambia.paused(false); toast(m.n);
}
function ponGps(q) { cambia.waypoint({ x: q.x, z: q.z }); drawFullMap(); if (mission || taxi) toast('El GPS sigue la misión activa'); }
function listaM() {
  const l = $('mapLista'), M = marcasFijas(); l.textContent = '';
  for (const k in PLANO_CAT) { const [t, c] = PLANO_CAT[k], q = M.filter(m => m.k === k).map(m => [m, Math.hypot(m.x - aquiM().x, m.z - aquiM().z)]).sort((a, b) => a[1] - b[1]); if (!q.length && k !== 'aviso') continue;
    const h = document.createElement('h3'), no = ocultas.has(k); h.style.setProperty('--k', c); h.className = no ? 'no' : ''; h.innerHTML = '<span></span><span></span>'; h.children[0].textContent = t; h.children[1].textContent = no ? 'Mostrar' : 'Ocultar'; h.onclick = () => { no ? ocultas.delete(k) : ocultas.add(k); listaM(); drawFullMap(); }; l.append(h); if (no) continue;
    const fila = (m, extra, f) => { const d = document.createElement('div'), i = document.createElement('i'), e = document.createElement('em'); d.style.setProperty('--k', m.i && !/^[A-Z]$/.test(m.i) ? '#fff' : m.c); i.textContent = m.i || ''; e.textContent = extra; d.append(i, m.n, e); d.n_ = m.n; if (f) d.onclick = f; l.append(d); };
    for (const [m] of q) fila(m, lejosM(m), () => eligeM(m, true)); if (k === 'aviso') { fila({ c: '#ff2030', n: 'Policía cerca' }, 'punto rojo'); fila({ c: '#12b5b0', n: 'Arma por recoger' }, 'punto turquesa'); } }
}
function mideM() { const c = $('mapCaja').getBoundingClientRect(), cv = $('mapCv'); VM_.w = c.width; VM_.h = c.height; VM_.d = Math.min(gfx.low ? 1.5 : 2, window.devicePixelRatio || 1); cv.width = Math.round(VM_.w * VM_.d); cv.height = Math.round(VM_.h * VM_.d); capaV = null; }
function vaAMi(s) { const h = aquiM(); VM_.x = h.x; VM_.z = h.z; VM_.s = s; }
function openMap() { cambia.paused(true); releaseAll(); Snd.engine(-1); Snd.siren(0); $('mapScreen').classList.add('on'); mideM(); elegida = null; $('mapFicha').classList.remove('on'); vaAMi(.85); listaM(); $('mapLista').scrollTop = 0; drawFullMap(); }
function cierraMapa() { $('mapScreen').classList.remove('on'); clearTimeout(nitido); }
$('mapClose').onclick = () => { cierraMapa(); cambia.paused(false); }; $('mapYo').onclick = () => { vaAMi(Math.max(VM_.s, .85)); drawFullMap(); };
$('mapZoom').onclick = () => { if (VM_.s < minS() * 1.4) vaAMi(.85); else VM_.s = 0; drawFullMap(); };
const zoomM = (k, x = VM_.w / 2, y = VM_.h / 2) => { const s0 = VM_.s, s1 = clamp(s0 * k, minS(), 5); VM_.x += (x - VM_.w / 2) * (1 / s0 - 1 / s1); VM_.z += (y - VM_.h / 2) * (1 / s0 - 1 / s1); VM_.s = s1; drawFullMap(true); };
$('mapMas').onclick = () => zoomM(1.6); $('mapMenos').onclick = () => zoomM(1 / 1.6);
{ // un dedo arrastra, dos acercan, un toque elige
  const cv = $('mapCv'), D = new Map(); let movido = 0; const pos = e => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  cv.addEventListener('pointerdown', e => { try { cv.setPointerCapture(e.pointerId); } catch (q) { /* puntero ya soltado */ } if (!D.size) movido = 0; else movido = 99; D.set(e.pointerId, pos(e)); });
  cv.addEventListener('pointermove', e => { const a = D.get(e.pointerId); if (!a) return; const b = pos(e), o = [...D].find(q => q[0] !== e.pointerId); movido += Math.hypot(b.x - a.x, b.y - a.y); D.set(e.pointerId, b); if (movido < 7) return; VM_.x -= (b.x - a.x) / VM_.s / D.size; VM_.z -= (b.y - a.y) / VM_.s / D.size; if (o) { const p = o[1]; zoomM(Math.hypot(b.x - p.x, b.y - p.y) / Math.max(8, Math.hypot(a.x - p.x, a.y - p.y)), (b.x + p.x) / 2, (b.y + p.y) / 2); } else drawFullMap(true); });
  for (const ev of ['pointerup', 'pointercancel']) cv.addEventListener(ev, e => { const a = D.get(e.pointerId); if (!a) return; D.delete(e.pointerId); if (ev === 'pointercancel' || movido >= 7) return; let b = null, d = 26; for (const v of vistas) { const q = Math.hypot(v.x - a.x, v.y - a.y); if (v.m.n && q < d) { d = q; b = v.m; } } if (b) eligeM(b); else { const q = { x: (a.x - VM_.w / 2) / VM_.s + VM_.x, z: (a.y - VM_.h / 2) / VM_.s + VM_.z }; ponGps(q); eligeM(null); } });
  cv.addEventListener('wheel', e => { e.preventDefault(); const a = pos(e); zoomM(Math.exp(-e.deltaY * .0016), a.x, a.y); }, { passive: false });
}
addEventListener('resize', () => { if ($('mapScreen').classList.contains('on')) { mideM(); drawFullMap(); } });
$('mini').addEventListener('pointerdown', openMap);
aporta('plano', () => ({ MAP, mapBase }));

export { cierraMapa, drawMapBase, drawMini, openMap, sitioCerca };
