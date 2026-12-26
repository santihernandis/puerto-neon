/* Lo que se mueve en la terminal: escaleras mecánicas, ascensores que se pisan y paneles de vuelos. */
import { clamp } from '../nucleo/utiles.js';
import { aporta, escucha } from '../nucleo/eventos.js';
import { P, S, peds } from '../nucleo/estado.js';
import { ASCENSORES, CX, MECANICAS, TERMI, VUELOS } from '../mundo/terminal.js';
import { Snd } from '../motor/audio.js';
import { alturaLosa, inSolid } from '../motor/colisiones.js';
const VIVA = { t: 0, panel: -1 }, LEJOS_T = 1e6;
const enTerminal = o => !P.inside && Math.abs(o.x - CX) < 345 && o.z < -120 && o.z > -270;
/* ---------- ascensores ---------- */
const abreHoja = (s, a, si) => { s.x0 = si ? LEJOS_T : a.x - 1.15; s.x1 = si ? LEJOS_T : a.x + 1.15; };
const montado = (a, o) => Math.abs(o.x - a.x) < 1.1 && Math.abs(o.z - a.z) < 1.1 && Math.abs((o.y || 0) - a.y) < .7;
function mueveAscensor(a, dt) {
  const f = a.va - a.y, quieto = Math.abs(f) < .01, dentro = !P.inside && !P.car && montado(a, P);
  if (quieto) { a.y = a.va; a.vel = 0; } else { if (a.espera > 0) a.espera -= dt; else { a.vel = clamp(a.vel + 1.6 * dt, 0, Math.min(1.9, .25 + Math.abs(f) * 1.5)); a.y += Math.sign(f) * Math.min(Math.abs(f), a.vel * dt); if (a.y === a.va) Snd.coin(); } }
  a.losa.h = a.losa.losa.h0 = a.losa.losa.h1 = a.y; a.losa.b = a.y - .3; if (dentro && P.y <= a.y + .5 && P.vy <= 0) P.y = P.suelo = a.y;
  abreHoja(a.pAb, a, quieto && a.y === a.y0); abreHoja(a.pAr, a, quieto && a.y === a.y1); a.g.position.y = a.y;
}
const llama = (a, y) => { a.va = y; a.espera = montado(a, P) ? .6 : 0; };
aporta('acción en la calle', () => {
  if (P.car || P.air || P.dead || !enTerminal(P)) return null;
  for (const a of ASCENSORES) {
    if (Math.abs(a.va - a.y) > .01) continue; if (montado(a, P)) return { label: a.y === a.y0 ? 'Subir de planta' : 'Bajar de planta', run: () => llama(a, a.y === a.y0 ? a.y1 : a.y0) };
    for (const [y, q] of [[a.y0, a.abajo], [a.y1, a.arriba]]) if (a.y !== y && Math.abs(P.y - y) < .6 && Math.hypot(P.x - q[0], P.z - q[1]) < 1.6) return { label: 'Llamar al ascensor', run: () => llama(a, y) };
  }
  return null;
});
/* ---------- escaleras mecánicas ---------- */
const arrastra = (o, dt) => { for (const s of MECANICAS) if (inSolid(s, o.x, o.z) && Math.abs((o.y || 0) - alturaLosa(s, o.x, o.z)) < .5) { o.x += s.va * dt; if (o === P && !P.salto && P.vy <= 0) P.y = P.suelo = alturaLosa(s, o.x, o.z); return true; } return false; };
/* ---------- paneles ---------- */
function pintaPanel(h) {
  const g = TERMI.panel.image.getContext('2d'); g.fillStyle = '#0b0f16'; g.fillRect(0, 0, 1024, 512); g.fillStyle = '#ffd166'; g.fillRect(0, 0, 1024, 62); g.fillStyle = '#0b0f16'; g.font = '700 38px Arial'; g.textBaseline = 'middle'; g.fillText('SALIDAS', 24, 33); g.fillText('PUERTA', 620, 33); const hh = Math.floor(h), mm = Math.floor((h % 1) * 60); g.textAlign = 'right'; g.fillText(String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0'), 1000, 33); g.textAlign = 'left';
  const base = Math.floor(h * 2); for (let i = 0; i < 8; i++) { const v = VUELOS[(base + i) % VUELOS.length], s = (base + i + 1) % 48, y = 92 + i * 54, e = i === 0 ? ['ÚLTIMA LLAMADA', '#ff6b5a'] : i === 1 ? ['EMBARCANDO', '#7dff9a'] : (base + i) % 5 === 2 ? ['RETRASADO', '#ffb84a'] : ['EN HORA', '#cfe6f5']; if (i % 2) { g.fillStyle = '#141b26'; g.fillRect(0, y - 27, 1024, 54); } g.font = '600 33px Arial'; g.fillStyle = '#ffd166'; g.fillText(String(s >> 1).padStart(2, '0') + (s % 2 ? ':30' : ':00'), 24, y); g.fillStyle = '#fff'; g.fillText(v[0], 140, y); g.fillStyle = '#9fb3c4'; g.fillText(v[1], 420, y); g.fillStyle = '#fff'; g.fillText('' + v[2], 660, y); g.fillStyle = e[1]; g.font = '600 27px Arial'; g.fillText(e[0], 740, y); }
  TERMI.panel.needsUpdate = true;
}
escucha('luces', (cam, t) => {
  const dt = Math.min(.1, Math.max(0, t - VIVA.t)); VIVA.t = t; if (P.inside || Math.hypot(P.x - CX, P.z + 168) > 420) return;
  for (const a of ASCENSORES) mueveAscensor(a, dt); TERMI.cintas.forEach((c, i) => { c.offset.y = (c.offset.y + (i ? 1 : -1) * dt * 1.5 / .8) % 1; });
  if (!P.car && !P.dead && enTerminal(P)) arrastra(P, dt); for (const p of peds) if (p.y > 0) arrastra(p, dt);
  const q = Math.floor(S.time * 12); if (q !== VIVA.panel) { VIVA.panel = q; pintaPanel(S.time); }
});

export { enTerminal };
