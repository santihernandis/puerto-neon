/* El metro por dentro: vestíbulo, tornos, escaleras, andenes, túnel y trenes en los que se viaja de verdad.
   Línea, rótulos, murales, anuncios y trenes son inventados. Una sola estación se redecora según dónde estés. */
import { $, angDiff, clamp, dist, eur, pick, rand } from '../nucleo/utiles.js';
import { avisa, crime, hurt, maybeCrime, save, toast } from '../nucleo/eventos.js';
import { P, S, T, camPitch, camYaw, cambia, cops, mate, paused, peds, wanted } from '../nucleo/estado.js';
import { camera, scene } from '../motor/escena.js';
import { Batch, M, bx, canvasTex, gfx, groundTex, lin, lowSeg, partsMat, seeded, std, unitBox } from '../motor/gfx.js';
import { METRO } from '../mundo/madrid.js';
import { Voz } from '../motor/voces.js';
import { Snd } from '../motor/audio.js';
import { back, closePanel, openPanel } from '../motor/paneles.js';
import { pisoDe } from '../motor/colisiones.js';
import { PED_COLORS, makeNPC } from '../personajes/peatones.js';
import { leave } from './acciones.js';
import { dropRag, rags } from '../personajes/ragdoll.js';
import { POSES, bubble, genio, hablar, nearPed } from '../personajes/gestos.js';
// orden de la línea circular, color, revestimiento y mural de cada parada
const PARADAS = [['Plaza de España', '#d8743c', 'panel', 'cometas'], ['Aeropuerto', '#2f8f9a', 'panel', 'aviones'], ['Tribunal', '#7b5ea7', 'ladrillo', 'gatos'], ['Colón', '#2f7fb5', 'panel', 'velas'], ['Ventas', '#b5482f', 'ladrillo', 'arcos'], ['Retiro', '#3f8f5a', 'azulejo', 'arboles'], ['Banco', '#b8923a', 'panel', 'monedas'], ['Atocha', '#3d9a8b', 'ladrillo', 'palmeras'], ['Lavapiés', '#c94f7c', 'azulejo', 'ropa'], ['La Latina', '#cf9a2b', 'azulejo', 'flores'], ['Ópera', '#8c3548', 'panel', 'ondas'], ['Sol', '#e0a52a', 'azulejo', 'sol'], ['Gran Vía', '#3f5fb0', 'azulejo', 'torres']];
const MX = 3860, LARGO = 28, PISO = 4.2, PUERTAS = [-22.4, -17, -11.6, -5.4, 0, 5.4, 11.6, 17, 22.4], TORNOS = [-3.75, -2.25, -.75, .75, 2.25, 3.75];
const boveda = z => 3 + 3.3 * Math.sqrt(Math.max(0, 1 - ((z + 3.45) / 8.05) ** 2));
const arco = z => { const k = Math.abs(z + 3.45) / 3.95; return k >= 1 ? 1.4 : 1.4 + 3 * Math.sqrt(1 - k * k); };
const METROI = { id: 'metro', ox: MX, oz: 0, W: 56, D: 49.6, boxes: [], dancers: [], gente: true, g: null, i: 0, pase: false, colado: false, voz: 0 };
const TR = [0, 1].map(i => ({ i, d: i ? -1 : 1, st: 'lejos', t: 3 + i * 5, x: 0, ab: 0, v: 0, g: null }));
let zT = 0;      // tren en el que cae el último punto consultado (0 = ninguno)

/* ---------- por dónde se puede andar: altura del suelo, o null si no se puede ---------- */
function zona(x, z) {
  zT = 0;
  for (const t of TR) if (t.st !== 'lejos') {
    const w = t.i ? -(z + 6.9) : z, lx = x - t.x; if (Math.abs(lx) > 25.5 || w < -3.4 || w > .12) continue;
    const p = PUERTAS.some(q => Math.abs(lx - q) < .55); if (p && w > -.95) { if (t.ab < .7 && w > -.6) return null; zT = w < -.1 ? t.i + 1 : 0; return 0; }
    if (w < -.95 && w > (p ? -2.7 : -2.35) && Math.abs(lx) < 24) { zT = t.i + 1; return 0; } return null;
  }
  if (z > 13.45) return z < 24.6 && Math.abs(x) < 10.2 ? PISO : null;
  if (z > 5.5) { const a = Math.abs(x); return a < .8 || (a > 1.5 && a < 2.7) || (z < 5.9 || z > 13.1) && a < 2.8 ? (z - 5.5) / 7.95 * PISO : null; }
  if (z > 4.1) return Math.abs(x) < 2.8 ? 0 : null;
  if (Math.abs(x) > (z < .1 && z > -7 ? 34 : LARGO - .4)) return null;
  return z > .1 ? 0 : z > -7 ? -1.1 : z > -11.1 ? 0 : null;
}
METROI.piso = (x, z) => { const h = zona(x - MX, z); return h === null ? (z > 13.4 ? PISO : 0) : h; };
// acepta o corrige el paso que acaba de dar alguien
METROI.pisable = (x, z) => zona(x - MX, z) !== null;
METROI.viajero = (p, dt) => pasajero(p, dt);
METROI.paso = o => {
  if (o.mx === undefined || o.mr !== METROI || Math.hypot(o.x - o.mx, o.z - o.mz) > 4) { if (zona(o.x - MX, o.z) === null) { o.x = MX + clamp(o.x - MX, -26, 26); o.z = o.z > 13 ? clamp(o.z, 14, 24) : 2; } o.mr = METROI; o.mx = o.x; o.mz = o.z; o.mh = zona(o.x - MX, o.z) || 0; o.tr = zT; return; }
  const h0 = o.mh, salto = o === P ? P.y : 0;
  for (const [x, z] of [[o.x, o.z], [o.x, o.mz], [o.mx, o.z]]) {
    const h = zona(x - MX, z), tr = zT; if (h === null || h - h0 > .5 + salto || (o !== P && h0 - h > .5)) continue;
    if (o === P) { if (h - h0 > .5) P.y = Math.max(0, P.y - (h - h0)); else if (h0 - h > .5) P.y += h0 - h; }
    o.x = o.mx = x; o.z = o.mz = z; o.mh = h; o.tr = tr; return;
  }
  o.x = o.mx; o.z = o.mz;
};
const puertaDe = (o, t) => MX + t.x + PUERTAS.reduce((b, q) => Math.abs(q + t.x + MX - o.x) < Math.abs(b + t.x + MX - o.x) ? q : b), tornoDe = x => MX + TORNOS.reduce((b, q) => Math.abs(q + MX - x) < Math.abs(b + MX - x) ? q : b);
// siguiente punto del camino para quien no es el jugador
METROI.rumbo = (o, tx, tz) => {
  const z = o.z;
  if (z > 13.45 && tz < 5.5) { const g = tornoDe(o.x), e = MX - 2.1; return z > 17.8 ? (z > 18.3 && Math.abs(o.x - g) > .2 ? [g, 18.1] : [g, 15.6]) : z > 14.1 && Math.abs(o.x - e) > .3 ? [e, 14] : [e, 4.8]; }
  if (z <= 13.45 && tz > 13.4) { const e = MX + 2.1; return z < 4.8 && Math.abs(o.x - e) > .3 ? [e, 3.7] : [e, 14.2]; }
  if (z > 13.45 && z < 17.6 && tz > 18) { const g = tornoDe(o.x); return Math.abs(o.x - g) > .2 && z < 16.2 ? [g, 15.8] : [g, 18.6]; }
  if (z > 17.4 && tz < 17) { const g = tornoDe(o.x); return Math.abs(o.x - g) > .2 && z > 18 ? [g, 18.1] : [g, 15.8]; }
  if (z >= 4.8 && z <= 13.45) return [o.x, tz < 5.5 ? 4 : 14];
  const t = TR[0]; if (!o.tr && tz < -.1 && z > 0 && t.ab > .7) { const q = puertaDe(o, t); return Math.abs(o.x - q) > .2 ? [q, .8] : [q, -1.5]; }
  if (o.tr && tz > .1) { const q = puertaDe(o, TR[o.tr - 1]); return Math.abs(o.x - q) > .2 ? [q, o.tr === 1 ? -1.6 : -5.3] : [q, o.tr === 1 ? .8 : -7.7]; }
  return [tx, tz];
};

/* ---------- texturas propias ---------- */
const MT = {};
const letrero = (g, t, x, y, px, c, al, w) => { g.font = `800 ${px}px system-ui, sans-serif`; g.fillStyle = c; g.textAlign = al || 'left'; g.textBaseline = 'middle'; g.fillText(t, x, y, w); };
const pastilla = (g, x, y, r) => { g.fillStyle = '#ff4fa3'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); letrero(g, 'N', x, y + r * .08, r * 1.35, '#fff', 'center'); };
function texturasMetro() {
  const pared = (base, tipo) => canvasTex(512, 512, (g, w) => {
    const r = seeded(31), c = new THREE.Color(base), tono = (k) => `rgb(${[c.r, c.g, c.b].map(v => Math.min(255, v * 255 * k) | 0)})`;
    if (tipo === 'azulejo') { g.fillStyle = '#8f8c84'; g.fillRect(0, 0, w, w); for (let y = 0; y < 16; y++) for (let x = -1; x < 8; x++) { const X = x * 64 + (y % 2) * 32, Y = y * 32; g.fillStyle = tono(.93 + r() * .09); g.fillRect(X + 1.5, Y + 1.5, 61, 29); g.fillStyle = 'rgba(255,255,255,.45)'; g.fillRect(X + 4, Y + 4, 54, 3); g.fillStyle = 'rgba(0,0,0,.09)'; g.fillRect(X + 2, Y + 26, 60, 4); } }
    else if (tipo === 'ladrillo') { g.fillStyle = '#6d5a4c'; g.fillRect(0, 0, w, w); for (let y = 0; y < 24; y++) for (let x = -1; x < 6; x++) { const k = .8 + r() * .3; g.fillStyle = tono(k); g.fillRect(x * 96 + (y % 2) * 48 + 1, y * 21.33 + 1, 93, 18.5); } }
    else { g.fillStyle = tono(1); g.fillRect(0, 0, w, w); for (let x = 0; x < 2; x++) for (let y = 0; y < 2; y++) { g.fillStyle = tono(.96 + r() * .06); g.fillRect(x * 256 + 3, y * 256 + 3, 250, 250); for (const [a, b] of [[14, 14], [242, 14], [14, 242], [242, 242]]) { g.fillStyle = '#5a5f63'; g.beginPath(); g.arc(x * 256 + a, y * 256 + b, 4, 0, 7); g.fill(); } } g.fillStyle = '#4c5054'; for (const p of [0, 256]) { g.fillRect(p, 0, 3, w); g.fillRect(0, p, w, 3); } }
  });
  MT.azulejo = pared('#e6e1d3', 'azulejo'); MT.ladrillo = pared('#a8644a', 'ladrillo'); MT.panel = pared('#cfd3d2', 'panel');
  MT.suelo = groundTex('#85837c', .2, .25, (g, w) => { const r = seeded(4); for (let i = 0; i < 1400; i++) { g.fillStyle = ['#d8d3c4', '#4d4b47', '#a8763f', '#6d7f86'][i % 4]; g.globalAlpha = .5; g.fillRect(r() * w, r() * w, 2 + r() * 4, 2 + r() * 4); } g.globalAlpha = 1; g.fillStyle = 'rgba(20,20,20,.5)'; for (const p of [0, 256]) { g.fillRect(p, 0, 3, w); g.fillRect(0, p, w, 3); } });
  MT.tactil = canvasTex(128, 128, (g, w) => { g.fillStyle = '#d9b13a'; g.fillRect(0, 0, w, w); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = '#a8842166'; g.beginPath(); g.arc(i * 32 + 17, j * 32 + 18, 9, 0, 7); g.fill(); g.fillStyle = '#f0cd62'; g.beginPath(); g.arc(i * 32 + 16, j * 32 + 15, 8, 0, 7); g.fill(); } });
  MT.tunel = groundTex('#5d5a55', .3, .7, (g, w) => { g.fillStyle = 'rgba(0,0,0,.35)'; for (let i = 0; i < 4; i++) g.fillRect(i * 128, 0, 5, w); const r = seeded(8); for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(15,12,10,${.08 + r() * .14})`; g.fillRect(r() * w, r() * w * .5, 5 + r() * 14, w * r()); } });
  MT.balasto = groundTex('#4a4540', .9, .5);
  const anuncio = (a, b, c1, c2, dib) => canvasTex(384, 256, (g, w, h) => { const d = g.createLinearGradient(0, 0, w, h); d.addColorStop(0, c1); d.addColorStop(1, c2); g.fillStyle = d; g.fillRect(0, 0, w, h); dib(g, w, h); letrero(g, a, 22, 44, 38, '#fff', 'left', w - 44); letrero(g, b, 22, h - 30, 21, '#fff', 'left', w - 44); });
  const bola = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  MT.anuncios = [
    anuncio('La Porra', 'Mojar es cultura.', '#7a3b1d', '#d9974a', (g) => { for (let k = 0; k < 4; k++) { g.strokeStyle = '#f0bd6e'; g.lineWidth = 22; g.lineCap = 'round'; g.beginPath(); g.moveTo(110 + k * 52, 190); g.quadraticCurveTo(130 + k * 52, 120, 100 + k * 58, 92); g.stroke(); } }),
    anuncio('Sala Castiza', 'Esta noche, hoy. Mañana, también hoy.', '#2b1450', '#d63f8e', (g) => { bola(g, 270, 130, 58, '#e9e4ff'); g.strokeStyle = '#2b145088'; g.lineWidth = 3; for (let k = -2; k < 3; k++) { g.beginPath(); g.moveTo(212, 130 + k * 20); g.lineTo(328, 130 + k * 20); g.moveTo(270 + k * 20, 72); g.lineTo(270 + k * 20, 188); g.stroke(); } }),
    anuncio('Chapa Rápida', 'Se arregla. No se pregunta.', '#17324a', '#2f8f9a', (g) => { g.fillStyle = '#ffd166'; g.fillRect(150, 120, 170, 44); g.fillRect(186, 88, 96, 40); bola(g, 188, 168, 20, '#15171b'); bola(g, 284, 168, 20, '#15171b'); }),
    anuncio('Radio Patio', 'Lo oímos todo. Luego lo contamos mal.', '#8c3b2a', '#e8a05a', (g) => { for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 3 ? '#fff3cf' : '#3a2320'; g.fillRect(118 + i * 40, 86 + j * 56, 26, 38); } }),
    anuncio('Autos Goya', 'Seminuevos. Lo de «semi» es generoso.', '#24303f', '#8a97a8', (g) => { for (let k = 0; k < 3; k++) { g.globalAlpha = .4 + k * .3; g.fillStyle = '#e63946'; g.fillRect(90 + k * 46, 112 + k * 10, 150, 36); g.fillRect(122 + k * 46, 88 + k * 10, 84, 30); } g.globalAlpha = 1; }),
    anuncio('Trastero con vistas', 'Se alquila. Las vistas son a otro trastero.', '#33513a', '#a3b564', (g) => { g.fillStyle = '#20301f'; g.fillRect(150, 84, 130, 112); g.fillStyle = '#ffe9a8'; g.fillRect(172, 104, 86, 70); g.fillStyle = '#20301f'; g.fillRect(212, 104, 6, 70); }),
  ];
}
const DIBUJA = {
  aviones(g) { g.strokeStyle = '#ffffff'; for (let i = 0; i < 6; i++) { const x = 90 + i * 168, y = 90 + (i % 2) * 70; g.lineWidth = 3; g.setLineDash([10, 9]); g.beginPath(); g.moveTo(x - 90, y + 46); g.quadraticCurveTo(x - 40, y + 30, x - 18, y + 8); g.stroke(); g.setLineDash([]); g.save(); g.translate(x, y); g.rotate(-.45); g.fillStyle = ['#e8735a', '#f2c66d', '#2b3f5c'][i % 3]; g.beginPath(); g.moveTo(34, 0); g.lineTo(-26, -17); g.lineTo(-14, 0); g.lineTo(-26, 17); g.closePath(); g.fill(); g.restore(); } },
  sol(g, c) { for (let k = 0; k < 40; k++) { g.save(); g.translate(512, 256); g.rotate(k * .157); g.fillStyle = ['#e0a52a', '#d8743c', '#f3d27a'][k % 3]; g.fillRect(70, -9, 520, 18); g.restore(); } g.fillStyle = '#f6c945'; g.beginPath(); g.arc(512, 256, 84, 0, 7); g.fill(); },
  torres(g) { const r = seeded(3); for (let i = 0; i < 20; i++) { const h = 70 + r() * 150; g.fillStyle = ['#22386e', '#3f5fb0', '#16254a'][i % 3]; g.fillRect(i * 52, 256 - h, 46, h); g.fillStyle = '#ffd98a'; for (let y = 0; y < h / 20 - 1; y++) for (let x = 0; x < 3; x++) if (r() < .55) g.fillRect(i * 52 + 7 + x * 13, 264 - h + y * 20, 7, 11); } },
  cometas(g) { const r = seeded(6); for (let i = 0; i < 13; i++) { const x = 50 + i * 78, y = 60 + r() * 120; g.strokeStyle = '#7a4a2a'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 40, y + 70, x - 10, 256); g.stroke(); g.fillStyle = ['#d8743c', '#2f7fb5', '#e8c04a'][i % 3]; g.beginPath(); g.moveTo(x, y - 34); g.lineTo(x + 22, y); g.lineTo(x, y + 40); g.lineTo(x - 22, y); g.fill(); } },
  gatos(g) { for (let i = 0; i < 9; i++) { const x = 60 + i * 113, y = 178; g.fillStyle = ['#3b2a5a', '#7b5ea7', '#1f1830'][i % 3]; g.beginPath(); g.ellipse(x, y + 34, 34, 52, 0, 0, 7); g.arc(x, y - 30, 27, 0, 7); g.fill(); g.beginPath(); g.moveTo(x - 26, y - 38); g.lineTo(x - 20, y - 72); g.lineTo(x - 4, y - 54); g.moveTo(x + 26, y - 38); g.lineTo(x + 20, y - 72); g.lineTo(x + 4, y - 54); g.fill(); g.fillStyle = '#ffd166'; g.fillRect(x - 13, y - 34, 7, 8); g.fillRect(x + 6, y - 34, 7, 8); } },
  velas(g) { for (let i = 0; i < 7; i++) { const x = 80 + i * 146, y = 170 + (i % 2) * 16; g.fillStyle = ['#f3ead2', '#d9553f'][i % 2]; g.beginPath(); g.moveTo(x, y - 120); g.quadraticCurveTo(x + 66, y - 50, x + 50, y - 6); g.lineTo(x, y - 6); g.fill(); g.fillStyle = '#5a3a24'; g.fillRect(x - 40, y, 96, 20); } DIBUJA.ondas(g, 200); },
  ondas(g, y0) { for (let k = 0; k < 5; k++) { g.strokeStyle = ['#8c3548', '#e0b04a', '#d9553f', '#f3ead2', '#2f7fb5'][k]; g.lineWidth = 11; g.beginPath(); for (let x = 0; x <= 1024; x += 8) g.lineTo(x, (typeof y0 === 'number' ? y0 + k * 13 : 60 + k * 34) + Math.sin(x * .02 + k * .8) * (typeof y0 === 'number' ? 7 : 30)); g.stroke(); } },
  arcos(g) { for (let f = 0; f < 2; f++) for (let i = 0; i < 12; i++) { const x = i * 88 + (f ? 0 : 44), y = 120 + f * 134; g.fillStyle = f ? '#7a2f1f' : '#d98a5a'; g.fillRect(x, y - 96, 84, 98); g.fillStyle = f ? '#f0c98a' : '#5a2418'; g.beginPath(); g.arc(x + 42, y - 46, 27, Math.PI, 0); g.lineTo(x + 69, y); g.lineTo(x + 15, y); g.fill(); } },
  arboles(g) { for (let i = 0; i < 12; i++) { const x = 40 + i * 88, h = 60 + (i * 37) % 60; g.fillStyle = '#5a4028'; g.fillRect(x - 5, 256 - h, 10, h); for (const [a, b, r] of [[0, -20, 40], [-24, 6, 28], [24, 4, 30]]) { g.fillStyle = ['#3f8f5a', '#5fae6a', '#2c6a45'][(i + r) % 3]; g.beginPath(); g.arc(x + a, 256 - h + b, r, 0, 7); g.fill(); } } },
  monedas(g) { for (let i = 0; i < 24; i++) { const x = 30 + (i * 87) % 1000, y = 40 + (i * 53) % 190, r = 20 + (i * 7) % 18; g.fillStyle = '#8a6a1f'; g.beginPath(); g.arc(x + 3, y + 4, r, 0, 7); g.fill(); g.fillStyle = '#e3bd55'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = '#a07c26'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, r * .7, 0, 7); g.stroke(); } },
  palmeras(g) { for (let i = 0; i < 8; i++) { const x = 60 + i * 128, y = 110 + (i % 2) * 24; g.strokeStyle = '#6b4a2b'; g.lineWidth = 13; g.beginPath(); g.moveTo(x + 12, 256); g.quadraticCurveTo(x - 10, 190, x, y); g.stroke(); g.strokeStyle = i % 2 ? '#3d9a8b' : '#2a6f5a'; g.lineWidth = 11; for (let k = 0; k < 7; k++) { const a = Math.PI + k * .52; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * 44, y + Math.sin(a) * 44 - 16, x + Math.cos(a) * 74, y + Math.sin(a) * 52 + 26); g.stroke(); } } },
  ropa(g) { for (let f = 0; f < 2; f++) { const y = 46 + f * 112; g.strokeStyle = '#4a4038'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= 1024; x += 128) g.quadraticCurveTo(x + 64, y + 14, x + 128, y); g.stroke(); for (let i = 0; i < 13; i++) { const x = 14 + i * 80 + f * 30; g.fillStyle = ['#c94f7c', '#f3ead2', '#2f7fb5', '#e8c04a', '#3f8f5a'][(i + f) % 5]; if (i % 3) { g.fillRect(x, y + 6, 46, 62); g.fillRect(x - 12, y + 6, 70, 20); } else { g.fillRect(x, y + 6, 18, 74); g.fillRect(x + 24, y + 6, 18, 74); g.fillRect(x, y + 6, 42, 20); } } } },
  flores(g) { for (let i = 0; i < 26; i++) { const x = 36 + (i * 79) % 980, y = 40 + (i * 61) % 180; for (let k = 0; k < 6; k++) { g.fillStyle = ['#cf9a2b', '#c94f5d', '#2f7fb5'][i % 3]; g.beginPath(); g.ellipse(x + Math.cos(k * 1.047) * 17, y + Math.sin(k * 1.047) * 17, 14, 9, k * 1.047, 0, 7); g.fill(); } g.fillStyle = '#3a2a1a'; g.beginPath(); g.arc(x, y, 8, 0, 7); g.fill(); } },
};

/* ---------- construcción ---------- */
const metroMat = (p) => { const q = Object.assign({ vertexColors: true, side: THREE.DoubleSide }, p); return new THREE.MeshLambertMaterial(q); };
const cara = (B, a, b, c, d, su, sv, col, k) => B.quad(a, b, c, d, [[0, 0], [su, 0], [su, sv], [0, sv]], col || '#ffffff', k);
function plano(g, m, x, y, z, w, h, ry, rx) { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); q.position.set(x, y, z); q.rotation.set(rx || 0, ry || 0, 0, 'YXZ'); g.add(q); return q; }
const luzM = t => new THREE.MeshBasicMaterial({ map: t, toneMapped: false });
function tubo(B, L, x0, x1) {      // túnel de dos vías con costillas, cables y lámparas cada 8 m
  const paso = 2, n = 9;
  for (let x = x0; x < x1; x += paso) { const s = q => .2 + .55 * Math.pow(Math.max(0, Math.cos(q * Math.PI / 8)), 6), a = s(x), b = s(x + paso);
    let pz = .5, py = -1.1, u = 0; for (let i = 0; i <= n; i++) { const z = i ? .5 - 7.9 * (i / n) : .5, y = i === n ? 1.4 : arco(z), l = Math.hypot(z - pz, y - py); cara(B, [x, py, pz], [x + paso, py, pz], [x + paso, y, z], [x, y, z], paso / 4, l / 4, '#ffffff', [a, b, b, a]); pz = z; py = y; } cara(B, [x, py, pz], [x + paso, py, pz], [x + paso, -1.1, pz], [x, -1.1, pz], paso / 4, .6, '#ffffff', [a, b, b, a]);
  }
  for (let x = Math.ceil(x0 / 8) * 8; x <= x1; x += 8) for (const z of [.38, -7.28]) L.box(x, 1.7, z, .7, .16, .1, '#ffe2a6');
}
function viaB(B, x0, x1, k) {
  const O = c => new THREE.Color(c).multiplyScalar(k).getStyle();
  for (const c of [-1.62, -5.28]) { for (let x = x0; x < x1; x += .8) B.box(x, -1.05, c, .24, .1, 2.3, O('#5b4a3a')); for (const s of [-.72, .72]) { B.box((x0 + x1) / 2, -.94, c + s, x1 - x0, .12, .07, O('#7d7a74')); B.box((x0 + x1) / 2, -.875, c + s, x1 - x0, .02, .06, O('#d8d6cf')); } }
}
function construyeMetro() {
  texturasMetro(); const g = METROI.g = new THREE.Group(); g.position.set(MX, 0, 0); g.userData.local = true; scene.add(g); const est = METROI.est = new THREE.Group(); g.add(est);
  MT.mPared = metroMat({ map: MT.azulejo }); MT.mSuelo = M(std({ map: MT.suelo, vertexColors: true, roughness: .32, metalness: .05, side: THREE.DoubleSide }, .8)); const mTunel = metroMat({ map: MT.tunel }), mPlano = new THREE.MeshLambertMaterial({ vertexColors: true }), mLuz = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }), mBal = metroMat({ map: MT.balasto });
  MT.vidrio = new THREE.MeshLambertMaterial({ color: lin('#bfe0e6'), transparent: true, opacity: .2, side: THREE.DoubleSide, depthWrite: false }); MT.banda = new THREE.MeshLambertMaterial({ color: 0xffffff });
  const W = new Batch(), F = new Batch(), T_ = new Batch(), D = new Batch(), L = new Batch(), K = new Batch(), V = new Batch(), C = new Batch(), G = LARGO, box = (x0, x1, z0, z1, h) => METROI.fijas.push({ x0: MX + x0, x1: MX + x1, z0, z1, h }); METROI.fijas = []; METROI.tubos = [];
  // andenes: suelo, borde, franja de aviso y foso
  for (const [a, b] of [[4.6, 0], [-6.9, -11.5]]) F.floor(-G, G, b, a, 0, 2, '#ffffff');
  for (const [z, s] of [[0, 1], [-6.9, -1]]) { D.box(0, -.09, z - s * .06, G * 2, .2, .3, '#c9c4b8'); D.box(0, .008, z + s * .16, G * 2, .02, .16, '#e8e2d0'); cara(T_, [-G, .014, z + s * .32], [G, .014, z + s * .32], [G, .014, z + s * .82], [-G, .014, z + s * .82], G * 4, 1); cara(W, [-G, -1.1, z], [G, -1.1, z], [G, -.15, z], [-G, -.15, z], G * 2 / 3, .32, '#6d6a66'); for (let x = -26; x <= 26; x += 4) D.box(x, -.62, z - s * .03, 1.1, .7, .06, '#17161a'); }
  cara(K, [-150, -1.1, .5], [150, -1.1, .5], [150, -1.1, -7.4], [-150, -1.1, -7.4], 100, 2.6, '#8a8580'); viaB(D, -G, G, .9); D.box(0, -.75, -3.45, G * 2, .5, .12, '#3a3733');
  // paredes y bóveda; la de este lado deja el hueco del pasillo
  const ra = (x0, x1, y0, y1, z, k0, k1) => cara(W, [x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], (x1 - x0) / 3, (y1 - y0) / 3, '#ffffff', [k0, k0, k1, k1]);
  ra(-G, -3.3, 0, 3, 4.6, .7, 1); ra(3.3, G, 0, 3, 4.6, .7, 1); ra(-G, G, 0, 3, -11.5, .7, 1);
  { let pz = 4.6, py = 3, u = 0; const n = lowSeg(22); for (let i = 1; i <= n; i++) { const a = i / n * Math.PI, z = -3.45 + 8.05 * Math.cos(a), y = 3 + 3.3 * Math.sin(a), l = Math.hypot(z - pz, y - py) / 3, k = .78 + .22 * Math.abs(Math.cos(a)); W.quad([-G, py, pz], [G, py, pz], [G, y, z], [-G, y, z], [[0, u], [G * 2 / 3, u], [G * 2 / 3, u + l], [0, u + l]], '#ffffff', [k, k, k, k]); u += l; pz = z; py = y; } }
  for (let x = -G + 4; x < G; x += 8) { let pz = 4.55, py = 3; for (let i = 1; i <= 16; i++) { const a = i / 16 * Math.PI, z = -3.45 + 7.98 * Math.cos(a), y = 3 + 3.24 * Math.sin(a); C.quad([x - .18, py, pz], [x + .18, py, pz], [x + .18, y, z], [x - .18, y, z], [[0, 0], [1, 0], [1, 1], [0, 1]], '#ffffff'); pz = z; py = y; } }
  for (const [z, s] of [[4.55, -1], [-11.45, 1]]) for (const [x0, x1] of z > 0 ? [[-G, -3.35], [3.35, G]] : [[-G, G]]) { const m = (x0 + x1) / 2, w = x1 - x0; C.box(m, 2.86, z, w, .22, .06, '#ffffff'); C.box(m, .16, z, w, .32, .08, '#8a8a8a'); }
  // frentes con la boca del túnel
  for (const x of [-G, G]) { const s = new THREE.Shape(); s.moveTo(4.6, -1.1); s.lineTo(4.6, 3); for (let i = 1; i <= 20; i++) { const a = i / 20 * Math.PI; s.lineTo(-3.45 + 8.05 * Math.cos(a), 3 + 3.3 * Math.sin(a)); } s.lineTo(-11.5, -1.1); const h = new THREE.Path(); h.moveTo(.5, -1.1); for (let i = 0; i <= 14; i++) { const z = .5 - 7.9 * i / 14; h.lineTo(z, arco(z)); } h.lineTo(-7.4, -1.1); s.holes.push(h); const q = new THREE.ShapeGeometry(s, 6), a = q.attributes.position, u = q.attributes.uv; for (let i = 0; i < a.count; i++) { u.setXY(i, a.getX(i) / 3, a.getY(i) / 3); a.setXYZ(i, x, a.getY(i), a.getX(i)); } q.computeVertexNormals(); W.add(q, '#b8b4ac'); for (let i = 0; i < 14; i++) { const z0 = .5 - 7.9 * i / 14, z1 = .5 - 7.9 * (i + 1) / 14; C.quad([x - Math.sign(x) * .06, arco(z0), z0], [x - Math.sign(x) * .06, arco(z1), z1], [x - Math.sign(x) * .06, arco(z1) + .28, z1], [x - Math.sign(x) * .06, arco(z0) + .28, z0], [[0, 0], [1, 0], [1, 1], [0, 1]], '#ffffff'); } L.box(x - Math.sign(x) * .1, 2.1, .85, .1, .34, .18, '#ff3b30'); }
  const TB = new Batch(), TL = new Batch(), TD = new Batch(); tubo(TB, TL, G, 150); tubo(TB, TL, -150, -G); viaB(TD, G, 150, .4); viaB(TD, -150, -G, .4); for (const [a, b] of [[G, 150], [-150, -G]]) for (const [y, z] of [[2.2, .3], [2.32, .3], [2.44, .28], [2.2, -7.2], [2.35, -7.2]]) TD.box((a + b) / 2, y, z, b - a, .05, .05, '#141316');
  // luces, bandejas de cables, bancos y mobiliario del andén
  for (const z of [2.3, -9.2]) { D.box(0, boveda(z) - .2, z, G * 2 - 2, .12, .5, '#4a4e52'); for (let x = -26; x < 26; x += 3) L.box(x + 1.4, boveda(z) - .28, z, 2.5, .05, .22, '#fff4dc'); }
  D.box(0, 5.6, -3.45, G * 2, .1, .8, '#55595c'); for (const c of [-1.62, -5.28]) D.box(0, 3.75, c, G * 2, .06, .08, '#26282b');
  for (const x of [-19, -9.5, 9.5, 19]) { for (const [z, s] of [[3.95, 1], [-10.85, -1]]) { for (let k = 0; k < 4; k++) { D.box(x - 1.05 + k * .7, .46, z, .58, .07, .5, '#b9763a'); D.box(x - 1.05 + k * .7, .78, z + s * .27, .58, .5, .06, '#b9763a'); } D.box(x, .36, z, 2.9, .08, .1, '#3b3e42'); for (const e of [-1.2, 1.2]) D.box(x + e, .18, z, .08, .36, .4, '#3b3e42'); } box(x - 1.4, x + 1.4, 3.7, 4.6, .9); }
  for (const x of [-6.2, 6.2, 24.5]) { D.cyl(x, .42, 4.2, .22, .26, .84, '#5d656b', 14); D.cyl(x, .86, 4.2, .24, .24, .06, '#2c2f33', 14); }
  D.box(-14.2, .98, 4.15, 1.2, 1.96, .8, '#23404f'); L.box(-14.4, 1.2, 3.74, .7, 1.2, .02, '#cfeaf2'); for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) D.box(-14.65 + k * .17, .78 + r * .29, 3.72, .1, .17, .04, ['#e63946', '#ffd166', '#3f8f5a', '#3a86ff'][(r + k) % 4]); D.box(-13.85, 1.2, 3.73, .22, .5, .03, '#11181c'); box(-14.8, -13.6, 3.7, 4.6, 2);
  for (const x of [14, -24]) { D.box(x, 1.25, 4.5, .4, .6, .16, '#d9432f'); D.box(x, 1.3, 4.4, .2, .3, .06, '#f3ead2'); D.cyl(x + .7, .5, 4.4, .09, .09, .5, '#d42a2a', 10); D.cyl(x + .7, .8, 4.4, .03, .03, .1, '#17171a', 6); }
  for (const x of [-26, 26]) { D.box(x, 2.8, 4.3, .12, .12, .3, '#e9e9e6'); D.cyl(x, 2.75, 4.05, .06, .08, .26, '#22252a', 8, 'z'); }
  // escaleras fijas y mecánicas
  const al = z => (z - 5.5) / 7.95 * PISO, n = 24, hu = 7.95 / n, sube = PISO / n;
  F.floor(-3.3, 3.3, 4.6, 5.5, 0, 2, '#ffffff'); for (let i = 0; i < n; i++) { D.box(0, (i + 1) * sube / 2, 5.5 + (i + .5) * hu, 2, (i + 1) * sube, hu, i % 2 ? '#8f8c86' : '#99968f'); D.box(0, (i + 1) * sube + .005, 5.5 + i * hu + .04, 2, .012, .06, '#d9b13a'); }
  for (const s of [-1, 1]) { cara(W, [s * 3.3, 0, 4.6], [s * 3.3, PISO, 13.5], [s * 3.3, 7.6, 13.5], [s * 3.3, 3, 4.6], 3.3, 1.2, '#ffffff', [.75, .8, 1, .95]); cara(W, [s * 3.3, 0, 4.6], [s * 3.3, 0, 13.5], [s * 3.3, PISO, 13.5], [s * 3.3, 0, 4.6], 3, 1.4, '#999999'); }
  cara(W, [-3.3, 3, 4.6], [3.3, 3, 4.6], [3.3, 7.6, 13.5], [-3.3, 7.6, 13.5], 2.2, 3.3, '#d6d3cc'); const ang = Math.atan2(PISO, 7.95), lon = Math.hypot(PISO, 7.95);
  const incl = (B, x, y, w, h, l, c) => { const q = new THREE.BoxGeometry(w, h, l); q.rotateX(-ang); q.translate(x, PISO / 2 + y, 9.475); B.add(q, c); };
  for (const x of [-3.06, -1.14, 1.14, 3.06]) { incl(D, x, .3, .1, .55, lon + .5, '#8f979c'); incl(D, x, 1.02, .16, .09, lon + .7, '#17181b'); incl(V, x, .78, .03, .45, lon + .4, '#ffffff'); }
  for (let z = 5; z < 13; z += 2) L.box(0, al(z) + 3.1, z, 3.6, .06, .3, '#fff4dc'); for (const s of [-1, 1]) incl(D, s * 3.22, 1.05, .06, .06, lon, '#b9bec2');
  { const E = new Batch(); for (let i = 0; i < n; i++) { E.box(0, (i + 1) * sube - .1, (i + .5) * hu, 1.24, .22, hu, '#3d4145'); for (let k = 0; k < 9; k++) E.box(-.54 + k * .135, (i + 1) * sube + .014, (i + .5) * hu, .04, .01, hu * .94, '#6d7378'); E.box(0, (i + 1) * sube + .012, i * hu + .03, 1.24, .014, .05, '#d9b13a'); } for (const s of [-1, 1]) { D.box(s * 2.15, PISO - .05, 13.22, 2.3, .11, .66, '#7d858a'); D.box(s * 2.1, .02, 5.55, 1.9, .05, .8, '#7d858a'); const q = new THREE.BoxGeometry(2.3, .05, lon); q.rotateX(-ang); q.translate(s * 2.15, PISO / 2 - .16, 9.475); D.add(q, '#565b60'); } const geo = E.geo(); METROI.esc = [-2.1, 2.1].map(x => { const m = new THREE.Mesh(geo, mPlano); m.position.set(x, 0, 5.5); est.add(m); return m; }); }
  // vestíbulo
  const Y = PISO, H = 7.6, vw = (a, b, k) => cara(W, [a[0], Y, a[1]], [b[0], Y, b[1]], [b[0], H, b[1]], [a[0], H, a[1]], Math.hypot(b[0] - a[0], b[1] - a[1]) / 3, 1.13, '#ffffff', [.75, .75, 1, 1]);
  F.floor(-10.6, 10.6, 13.5, 25, Y, 2, '#ffffff'); vw([-10.6, 13.5], [-10.6, 25]); vw([10.6, 13.5], [10.6, 25]); vw([-10.6, 13.5], [-3.3, 13.5]); vw([3.3, 13.5], [10.6, 13.5]); vw([-10.6, 25], [-2.2, 25]); vw([2.2, 25], [10.6, 25]);
  cara(W, [-10.6, H, 13.5], [10.6, H, 13.5], [10.6, H, 25], [-10.6, H, 25], 7, 3.8, '#c9c6bf'); for (const z of [15.2, 19.5, 23]) for (let x = -8; x <= 8; x += 4) { D.box(x, H - .05, z, 3, .1, .6, '#4a4e52'); L.box(x, H - .11, z, 2.7, .03, .4, '#fff4dc'); }
  for (let i = 0; i < 6; i++) { D.box(0, Y + .09 + i * .18, 25 + .16 + i * .34, 4.4, .18 + i * .36, .34, '#a5a29b'); } for (const s of [-1, 1]) { cara(W, [s * 2.2, Y, 25], [s * 2.2, Y, 28], [s * 2.2, H + 1, 28], [s * 2.2, H, 25], 1, 1.2, '#dddddd'); D.box(s * 2.05, Y + 1.5, 26, .06, .06, 2.2, '#c9ccce'); }
  for (const s of [-1, 1]) { V.box(s * 7.6, Y + .75, 17, 5.9, 1.4, .05, '#ffffff'); D.box(s * 7.6, Y + 1.47, 17, 5.9, .06, .08, '#9aa1a6'); box(s > 0 ? 4.65 : -10.6, s > 0 ? 10.6 : -4.65, 16.9, 17.1, 1.5); }
  for (let i = 0; i < 7; i++) { const x = -4.5 + i * 1.5; D.box(x, Y + .5, 17, .26, 1, 1.5, '#aeb5ba'); D.box(x, Y + 1.02, 17, .3, .06, 1.56, '#2b2f34'); D.box(x, Y + 1.07, 17.45, .2, .05, .3, '#ff4fa3'); L.box(x, Y + .8, 17.76, .16, .16, .02, i ? '#6dff9a' : '#ff5a4a'); L.box(x, Y + .8, 16.24, .16, .16, .02, '#6dff9a'); box(x - .13, x + .13, 16.25, 17.75, 1); }
  for (const z of [19, 20.7, 22.4]) { D.box(-10.15, Y + .95, z, .8, 1.9, 1.1, '#d8d4c8'); D.box(-9.73, Y + .5, z, .04, .7, 1, '#ff4fa3'); L.box(-9.73, Y + 1.35, z, .03, .5, .7, '#9fe3ff'); D.box(-9.72, Y + .98, z + .25, .04, .12, .25, '#17181b'); D.box(-9.72, Y + .98, z - .2, .04, .2, .3, '#7d858a'); box(-10.6, -9.7, z - .55, z + .55); }
  D.box(8.9, Y + .55, 18.7, 3.4, 1.1, .1, '#355a6b'); D.box(7.2, Y + .55, 20.6, .1, 1.1, 3.8, '#355a6b'); V.box(8.9, Y + 1.85, 18.7, 3.4, 1.5, .03, '#ffffff'); V.box(7.2, Y + 1.85, 20.6, .03, 1.5, 3.8, '#ffffff'); D.box(8.9, Y + 2.7, 20.6, 3.5, .2, 4, '#24404d'); D.box(8.7, Y + .95, 19.3, 2.6, .08, .7, '#8a6a48'); L.box(8.4, Y + 1.25, 19.3, .5, .35, .04, '#9fe3ff'); box(7.1, 10.6, 18.6, 22.6);
  for (const s of [-1, 1]) { D.box(s * 7.4, Y + .45, 13.95, 2.6, .08, .5, '#b9763a'); for (const e of [-1, 1]) D.box(s * 7.4 + e, Y + .22, 13.95, .08, .44, .4, '#3b3e42'); box(s * 7.4 - 1.3, s * 7.4 + 1.3, 13.5, 14.3); D.cyl(s * 4.6, Y + .3, 13.95, .3, .24, .6, '#8a5a3a', 12); for (let k = 0; k < 9; k++) D.ball(s * 4.6 + Math.sin(k * 2.4) * .22, Y + .85 + (k % 4) * .16, 13.95 + Math.cos(k * 2.4) * .2, .2, .16, .2, ['#3f7f4a', '#2f6a3c', '#5a9a55'][k % 3], 8); }
  D.box(-7.6, Y + .55, 15.6, .05, .05, .05, '#333'); D.cyl(3.4, Y + .42, 23.9, .22, .26, .84, '#5d656b', 14); for (const s of [-1, 1]) D.cyl(s * 9.8, H - .2, 14.4, .14, .02, .2, '#22252a', 10);
  for (const [b, m, ro] of [[W, MT.mPared], [F, MT.mSuelo], [T_, metroMat({ map: MT.tactil })], [D, M(partsMat)], [L, mLuz], [K, mBal], [C, MT.banda], [TB, mTunel], [TL, mLuz], [TD, mPlano]]) { const q = b.mesh(m, false, false); (b === TB || b === TL || b === TD || b === K ? g : est).add(q); if ([TB, TL, TD, K].includes(b)) METROI.tubos.push(q); } const vm = V.mesh(MT.vidrio, false, false); vm.renderOrder = 3; est.add(vm);
  // batientes de los tornos
  METROI.alas = TORNOS.map(x => { const q = [-1, 1].map(s => { const m = new THREE.Mesh(unitBox, MT.vidrio.clone()); m.material.opacity = .5; m.material.color = lin('#ff8fc4'); m.scale.set(.55, .7, .04); m.position.set(x + s * .3, Y + .62, 17); est.add(m); return m; }); q.k = 0; q.x = x; q.box = { x0: MX + x - .6, x1: MX + x + .6, z0: 16.95, z1: 17.05, h: .75 }; return q; });
  // rótulos: los que cambian con la parada comparten textura
  MT.nombre = canvasTex(1024, 192, () => {}, true, true); MT.mapa = canvasTex(1024, 512, () => {}, true, true); MT.mural = canvasTex(1024, 256, () => {}, true, true); MT.pantalla = canvasTex(512, 128, () => {}, true, true); for (const t of [MT.nombre, MT.mapa, MT.mural, MT.pantalla]) t.generateMipmaps = !gfx.low, t.minFilter = gfx.low ? THREE.LinearFilter : THREE.LinearMipmapLinearFilter;
  const mN = luzM(MT.nombre), mM = luzM(MT.mapa), mP = luzM(MT.pantalla);
  for (const x of [-22.5, -5.9 - 7.2, 13.1 - 6.2, 23]) plano(est, mN, x === 6.9 ? 6.9 : x, 2.2, 4.5, 4, .75, Math.PI); for (const x of [-20, 20]) plano(est, mN, x, 2.2, -11.4, 5, .94, 0); plano(est, new THREE.MeshLambertMaterial({ map: MT.mural }), 0, 1.65, -11.4, 14, 2.1, 0);
  for (const [x, z, ry, i] of [[-26, 4.5, Math.PI, 0], [16.6, 4.5, Math.PI, 1], [11.8, -11.4, 0, 2], [-11.8, -11.4, 0, 3], [-26, -11.4, 0, 4], [26, -11.4, 0, 5]]) { plano(est, luzM(MT.anuncios[i]), x, 1.6, z, 2.7, 1.8, ry).material.color.setScalar(.85); }
  plano(est, mM, 19.6, 1.65, 4.5, 2.6, 1.3, Math.PI); plano(est, mM, -10.5, Y + 1.9, 15.4, 2.8, 1.4, Math.PI / 2); plano(est, mM, 6.4, Y + 1.9, 24.9, 4, 2, Math.PI); plano(est, luzM(MT.anuncios[1]), 10.5, Y + 1.9, 15.4, 2.4, 1.6, -Math.PI / 2); plano(est, luzM(MT.anuncios[5]), -6.3, Y + 1.9, 24.9, 3, 2, Math.PI);
  for (const x of [-11, 11]) { for (const s of [0, 1]) plano(est, mP, x + (s ? -.07 : .07), 3.45, 1.9, 2.4, .6, s ? -Math.PI / 2 : Math.PI / 2); bx(est, x, 3.45, 1.9, .1, .7, 2.5, '#1b1d20'); for (const e of [-.9, .9]) bx(est, x, 4.4, 1.9 + e, .04, 1.3, .04, '#1b1d20'); }
  const cartel = (t, c, x, y, z, w, ry) => plano(est, luzM(canvasTex(512, 96, (g, W_, h) => { g.fillStyle = c; g.fillRect(0, 0, W_, h); pastilla(g, 46, 48, 32); letrero(g, t, 96, 50, 42, '#fff', 'left', 400); }, true, true)), x, y, z, w, w * .1875, ry);
  cartel('Andenes  ▼', '#1d2430', 0, Y + 3.05, 13.6, 3.6, 0); cartel('Salida a la calle  ▲', '#2f6a45', 0, 2.72, 4.45, 3.4, Math.PI); cartel('Salida  ▲', '#2f6a45', 0, Y + 3.1, 24.85, 3.4, Math.PI); cartel('Información', '#1d2430', 8.9, Y + 2.72, 18.56, 2.6, Math.PI); cartel('Billetes', '#1d2430', -10.5, Y + 2.4, 20.7, 3, Math.PI / 2);
  const cielo = METROI.cielo = plano(est, new THREE.MeshBasicMaterial({ color: 0xffffff }), 0, Y + 3, 28.2, 4.4, 5, Math.PI); cielo.material.toneMapped = false;
  // túnel para el viaje: el mismo, en continuo
  const vB = new Batch(), vL = new Batch(), vD = new Batch(), vK = new Batch(); tubo(vB, vL, -88, 88); viaB(vD, -88, 88, .4); cara(vK, [-88, -1.1, .5], [88, -1.1, .5], [88, -1.1, -7.4], [-88, -1.1, -7.4], 58, 2.6, '#55504a'); for (const [y, z] of [[2.2, .3], [2.32, .3], [2.44, .28], [2.2, -7.2]]) vD.box(0, y, z, 176, .05, .05, '#141316'); const via = METROI.via = new THREE.Group(); via.visible = false; for (const [b, m] of [[vB, mTunel], [vL, mLuz], [vD, mPlano], [vK, mBal]]) via.add(b.mesh(m, false, false)); g.add(via);
  for (const t of TR) { t.g = tren(t); t.g.visible = false; g.add(t.g); }
  g.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
}
// tres coches con pasillo abierto; la puerta mira al andén (z local positiva)
function tren(t) {
  const g = new THREE.Group(), B = new Batch(), L = new Batch(), V = new Batch(), I = new Batch(), CR = '#e7e0cf', VE = '#1f5f63', RO = '#ff4fa3', tr = [[-8.5, -6.15], [-4.65, -.75], [.75, 4.65], [6.15, 8.5]];
  for (const s of [-1, 1]) {
    B.box(0, -.38, s * 1.4, 17, .74, .09, VE); B.box(0, -.02, s * 1.42, 17, .07, .1, RO); B.box(0, 2.27, s * 1.38, 17, .44, .1, CR); B.box(0, 2.1, s * 1.44, 17, .06, .02, RO);
    for (const [a, b] of tr) { const m = (a + b) / 2, w = b - a; B.box(m, .48, s * 1.4, w, .96, .08, CR); for (const e of [a + .07, b - .07]) B.box(e, 1.5, s * 1.4, .14, 1.12, .08, CR); if (w > 3) B.box(m, 1.5, s * 1.4, .1, 1.12, .07, '#3b4246'); V.box(m, 1.5, s * 1.39, w - .28, 1.08, .02, '#ffffff'); B.box(m, 1.0, s * 1.37, w - .2, .06, .1, '#3b4246');
      // asientos corridos con separadores
      const ns = Math.floor((w - .3) / .5); for (let k = 0; k < ns; k++) { const x = m + (k - (ns - 1) / 2) * .5; I.box(x, .45, s * 1.08, .46, .09, .46, '#2f8f8a'); I.box(x, .78, s * 1.3, .46, .58, .08, '#2a7f7b'); } I.box(m, .2, s * 1.15, w - .3, .4, .1, '#4a5054'); for (const e of [a + .12, b - .12]) { I.cyl(e, 1.2, s * .86, .022, .022, 2.4, '#ffd166', 8); I.box(e, .85, s * 1.1, .03, .8, .5, '#8f989d'); } I.cyl(m, 1.92, s * .86, .018, .018, w - .2, '#ffd166', 6, 'x'); for (let k = 0; k < 4 && w > 3; k++) { I.box(m - 1.35 + k * .9, 1.8, s * .86, .02, .2, .02, '#22252a'); I.box(m - 1.35 + k * .9, 1.68, s * .86, .13, .03, .04, '#22252a'); } }
    L.box(0, 2.42, s * .75, 16.6, .03, .14, '#fff6e2'); for (const x of [-5.4, 0, 5.4]) { L.box(x, 2.12, s * 1.33, .5, .05, .02, '#7dffb0'); }
  }
  B.box(0, -.04, 0, 17, .08, 2.8, '#53585c'); for (const x of [-5.4, 0, 5.4]) for (const s of [-1, 1]) B.box(x, .008, s * 1.2, 1.5, .02, .3, '#d9b13a'); I.box(0, 2.47, 0, 17, .04, 2.7, '#e9e7e0'); B.box(0, 2.6, 0, 17, .22, 2.5, '#9aa0a3'); B.box(0, 2.72, 0, 16.6, .08, 1.9, '#83898c'); for (const x of [-5, 3.4]) B.box(x, 2.86, 0, 2.6, .22, 1.5, '#6d7376'); for (const x of [-2.7, 2.7]) I.cyl(x, 1.2, 0, .022, .022, 2.45, '#ffd166', 8);
  for (const x of [-6, 6]) { B.box(x, -.72, 0, 2.6, .3, 1.9, '#26282b'); for (const e of [-.8, .8]) for (const s of [-.72, .72]) B.cyl(x + e, -.55, s, .36, .36, .12, '#3a3c40', 16, 'z'); } for (const e of [-8.5, 8.5]) { for (const s of [-1, 1]) B.box(e, 1.2, s * 1.05, .2, 2.4, .7, '#4a5054'); B.box(e, 2.3, 0, .2, .3, 2, '#4a5054'); }
  const gb = B.geo(), gi = I.geo(), gl = L.geo(), gv = V.geo(), mL = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }), hoja = lado => { const H = new Batch(), HV = new Batch(); for (const x of [-5.4, 0, 5.4]) { const c = x + lado * .375; H.box(c, .5, 0, .74, 1, .05, CR); H.box(c, 1.98, 0, .74, .2, .05, CR); for (const e of [-.33, .33]) H.box(c + e, 1.45, 0, .09, .95, .05, CR); H.box(c - lado * .36, 1, .0, .03, 2.05, .07, '#17181b'); H.box(c, .02, 0, .74, .06, .06, RO); HV.box(c, 1.45, 0, .6, .9, .015, '#ffffff'); } return [H.geo(), HV.geo()]; }, hs = [hoja(-1), hoja(1)];
  t.hojas = []; const mm = M(partsMat);
  for (const cx of [-17, 0, 17]) { const c = new THREE.Group(); c.position.x = cx; for (const [q, m] of [[gb, mm], [gi, mm], [gl, mL], [gv, MT.vidrio]]) { const o = new THREE.Mesh(q, m); if (m === MT.vidrio) o.renderOrder = 4; c.add(o); } for (const s of [1, -1]) hs.forEach(([a, b], k) => { const h = new THREE.Group(), v = new THREE.Mesh(b, MT.vidrio); v.renderOrder = 4; h.add(new THREE.Mesh(a, mm), v); h.position.z = s * 1.45; c.add(h); if (s > 0) t.hojas.push([h, k ? 1 : -1]); }); for (const s of [-1, 1]) { plano(c, luzM(MT.mapaTren || (MT.mapaTren = canvasTex(1024, 96, dibujaLinea, true, true))), s * 2.7, 2.27, 1.31, 3.4, .32, Math.PI); plano(c, luzM(MT.anuncios[(s + 3) % 6]), s * 2.7, 2.27, -1.31, .55, .37, 0); } g.add(c); }
  // cabinas en los dos extremos
  for (const e of [-1, 1]) { const F = new Batch(), FL = new Batch(), x = e * 25.5; F.box(x + e * .35, .1, 0, .8, 1.75, 2.8, VE); F.box(x + e * .2, 2.35, 0, .6, .5, 2.7, CR); for (const s of [-1, 1]) F.box(x + e * .25, 1.5, s * 1.28, .6, 1.3, .2, CR); F.box(x + e * .5, .98, 0, .55, .12, 2.75, RO); F.box(x + e * .55, -.7, 0, .5, .3, 2.2, '#26282b'); F.box(x - e * .5, 1.2, 0, .08, 2.4, 2.7, '#c9c6bc'); const gl2 = new THREE.Mesh(new THREE.PlaneGeometry(2.45, 1.3), new THREE.MeshLambertMaterial({ color: lin('#1a2a33') })); gl2.position.set(x + e * .5, 1.55, 0); gl2.rotation.y = e * Math.PI / 2; g.add(gl2); const del = e === (t.i ? 1 : 1); for (const s of [-.95, .95]) { FL.box(x + e * .77, .45, s, .03, .2, .4, e * (t.i ? 1 : 1) > 0 ? '#fff8e0' : '#ff3b30'); } g.add(F.mesh(mm), FL.mesh(mL)); const d = plano(g, luzM(canvasTex(256, 48, (q, w, h) => { q.fillStyle = '#111'; q.fillRect(0, 0, w, h); letrero(q, 'N · CIRCULAR', w / 2, h / 2 + 2, 30, '#ffb84a', 'center', 240); }, true, true)), x + e * .53, 2.38, 0, 1.6, .3, e * Math.PI / 2); }
  g.position.z = t.i ? -5.275 : -1.625; g.rotation.y = t.i ? Math.PI : 0; return g;
}
/* ---------- decoración de cada parada ---------- */
function dibujaLinea(g, w, h) { g.fillStyle = '#f7f3e8'; g.fillRect(0, 0, w, h); g.fillStyle = '#ff4fa3'; g.fillRect(30, 30, w - 60, 9); PARADAS.forEach((p, i) => { const x = 50 + i * (w - 100) / (PARADAS.length - 1), y = METROI.i === i; g.fillStyle = y ? '#ff4fa3' : '#fff'; g.strokeStyle = '#1d2430'; g.lineWidth = 5; g.beginPath(); g.arc(x, 34, y ? 14 : 9, 0, 7); g.fill(); g.stroke(); letrero(g, p[0], x, 70, y ? 17 : 14, '#1d2430', 'center', 84); }); }
const repinta = (t, f) => { const c = t.image, g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); f(g, c.width, c.height); t.needsUpdate = true; };
function decora(i) {
  const [n, col, tipo, dib] = PARADAS[i]; METROI.i = i; METROI.place = { name: 'Metro · ' + n, id: 'metro' }; const st = METROI.st = METRO.find(m => m.name === n);
  MT.mPared.map = MT[tipo]; MT.mPared.needsUpdate = true; MT.banda.color.copy(lin(col));
  repinta(MT.nombre, (g, w, h) => { g.fillStyle = '#1d2430'; g.fillRect(0, 0, w, h); g.fillStyle = col; g.fillRect(0, h - 26, w, 26); pastilla(g, 92, 84, 58); letrero(g, n, 180, 88, 98, '#fff', 'left', w - 210); });
  repinta(MT.mural, (g, w, h) => { const c = new THREE.Color(col).lerp(new THREE.Color('#f3ead2'), .72); g.fillStyle = c.getStyle(); g.fillRect(0, 0, w, h); DIBUJA[dib](g, col); g.fillStyle = 'rgba(60,50,40,.22)'; for (let x = 0; x < w; x += 32) g.fillRect(x, 0, 1.5, h); for (let y = 0; y < h; y += 32) g.fillRect(0, y, w, 1.5); });
  repinta(MT.mapa, (g, w, h) => { g.fillStyle = '#f7f3e8'; g.fillRect(0, 0, w, h); letrero(g, 'Línea N · Circular', 90, 44, 38, '#1d2430'); pastilla(g, 48, 42, 28); const X = m => m.x < -900 ? 60 : 210 + (m.x + 457) / 823 * (w - 390), Z = m => m.x < -900 ? 105 : 125 + (m.z + 349) / 652 * (h - 175), pts = PARADAS.map(p => METRO.find(m => m.name === p[0])); g.strokeStyle = '#ff4fa3'; g.lineWidth = 13; g.lineJoin = 'round'; g.beginPath(); pts.forEach(m => g.lineTo(X(m), Z(m))); g.closePath(); g.stroke(); pts.forEach((m, k) => { const y = k === i; g.fillStyle = y ? '#1d2430' : '#fff'; g.strokeStyle = '#1d2430'; g.lineWidth = 6; g.beginPath(); g.arc(X(m), Z(m), y ? 18 : 12, 0, 7); g.fill(); g.stroke(); letrero(g, y ? m.name + ' · estás aquí' : m.name, X(m) + 24, Z(m) - 18, y ? 27 : 23, '#1d2430'); }); });
  if (MT.mapaTren) repinta(MT.mapaTren, (g, w, h) => { g.scale(w / 1024, h / 96); dibujaLinea(g, 1024, 96); }); METROI.pt = 0;
}
/* ---------- viajeros ---------- */
const metroN = () => ({ alta: 16, media: 12, baja: 8, minima: 5 })[gfx.quality];
function viajero(fase) {
  const p = makeNPC(MX, 23, pick(PED_COLORS), pick(['#2c2d31', '#2b3f5c', '#5c5a4a', '#4a3b33'])); p.room = METROI; p.keep = true; p.loop = [{ x: p.x, z: p.z }]; p.k = 0; p.walk = 1.6; genio(p); peds.push(p); destina(p, fase); return p;
}
function destina(p, fase) {
  const m = p.m = { sube: true, espera: rand(0, 1.4), pose: pick(['relajado', 'cruzados', 'graba', 'jarras', 'relajado', 'graba']) }; p.act = null; p.tr = 0; p.mx = undefined;
  if (fase === 'llega') { p.x = MX + rand(-1.6, 1.6); p.z = P.z > 19 ? rand(18.4, 20.5) : rand(23, 24); if (P.z > 19) p.x = MX + rand(-6, 6); } if (fase === 'sentado') { m.sube = false; const b = pick([-19, -9.5, 9.5, 19]); m.x = b - 1.05 + (Math.random() * 4 | 0) * .7; m.z = 3.86; m.pose = 'banco'; p.x = MX + m.x; p.z = m.z; m.f = 'fijo'; p.a = Math.PI; return; }
  m.f = fase === 'dentro' ? 'dentro' : 'va'; m.x = rand(-24, 24); m.z = rand(1.2, 3.1); if (fase === 'espera') { p.x = MX + m.x; p.z = m.z; } if (fase === 'dentro') { const t = TR[0]; m.x = pick([-14.3, -8.5, -2.7, 2.7, 8.5, 14.3, 20]) + rand(-.8, .8); p.x = MX + t.x + m.x; p.z = rand(-2.2, -1.1); p.a = rand(0, 6); }
}
const anda = (p, x, z, v, dt) => { const [a, b] = METROI.rumbo(p, x, z); p.a += angDiff(Math.atan2(a - p.x, b - p.z), p.a) * Math.min(1, dt * 9); const d = Math.hypot(a - p.x, b - p.z), k = Math.min(v * dt, d) / (d || 1); p.speed = v; p.x += (a - p.x) * k; p.z += (b - p.z) * k; return Math.hypot(x - p.x, z - p.z) < .3; };
function pasajero(p, dt) {      // lo que hace un viajero cuando nadie le molesta
  const m = p.m, t = TR[0]; p.speed = 0; if (!m) return;
  if (m.f === 'fijo') { p.pose = 'banco'; p.a = Math.PI; return; } if (m.f === 'musica') { p.pose = 'musica'; p.a = Math.PI; return; } if (m.f === 'agente') { p.pose = P.z > 17 && dist(p, P) < 7 ? 'habla' : 'relajado'; p.a = Math.PI; return; }
  if (m.f === 'dentro') { p.pose = m.pose; if (t.ab > .7 && !m.visto) { m.visto = true; if (Math.random() < .4) m.f = 'sale'; } else if (t.ab < .1) m.visto = false; if (!p.tr) m.f = 'va'; return; }
  if (m.f === 'sale') { if (p.tr && t.ab < .7) { m.f = 'dentro'; return; } if (anda(p, MX + 2.1, p.z > 18 ? 24.2 : 24.2, 2, dt) || p.z > 23.9) destina(p, 'llega'); return; }
  if (m.f === 'entra') { if (p.tr) { const d = anda(p, m.dx, m.dz, 1.5, dt); if (d || t.ab < .1) { m.f = 'dentro'; m.visto = true; p.a = rand(0, 6); } } else if (t.ab < .75) m.f = 'va'; else anda(p, puertaDe(p, t), -1.6, 2.3, dt); return; }
  if (Math.abs(p.x - MX - m.x) > .4 || Math.abs(p.z - m.z) > .4) { anda(p, MX + m.x, m.z, 1.9, dt); return; }
  p.pose = m.pose; p.a += angDiff(Math.PI, p.a) * Math.min(1, dt * 5); if (t.ab > .8 && m.sube && (m.espera -= dt) < 0) { m.f = 'entra'; m.dx = puertaDe(p, t) + rand(-1.9, 1.9); m.dz = rand(-2.2, -1.2); m.espera = rand(.2, 2); }
}
function puebla() {
  const n = metroN(); for (let i = 0; i < n; i++) viajero(i < 2 ? 'sentado' : i < n * .7 ? 'espera' : 'llega');
  const g = viajero('espera'); g.m = { f: 'agente' }; g.x = MX + 8.7; g.z = 20.2; g.mx = undefined; g.fijo = true; METROI.agente = g;
  const q = viajero('espera'); q.m = { f: 'musica' }; q.x = MX + 4.6; q.z = 3.6; const u = q.mesh.userData; bx(u.torso, .1, 1.12, .24, .4, .32, .1, '#a8642f'); bx(u.torso, -.32, 1.24, .24, .55, .06, .05, '#4a2d1a'); bx(q.mesh, 0, .06, .75, .7, .1, .35, '#3a2320'); METROI.musico = q;
}
function vacia(todos) { for (let i = peds.length - 1; i >= 0; i--) { const p = peds[i]; if (p.room === METROI && (todos || !p.tr)) { scene.remove(p.mesh); peds.splice(i, 1); } } for (const k of [...cops]) if (k.room === METROI && !k.tr) { scene.remove(k.mesh); cops.splice(cops.indexOf(k), 1); } for (let i = rags.length - 1; i >= 0; i--) if (rags[i].room === METROI && !rags[i].player) dropRag(i); }

/* ---------- entrar, viajar y salir ---------- */
const bocaDe = st => { const a = st.a || 0; return { x: st.x + Math.sin(a) * 3, z: st.z + Math.cos(a) * 3, a }; };
function entraMetro(st) {
  if (wanted > 2) return toast('Han cerrado la estación por la policía');
  if (!METROI.g) construyeMetro(); P.back = bocaDe(st); save(); vacia(true); decora(PARADAS.findIndex(p => p[0] === st.name)); METROI.g.visible = true; METROI.est.visible = true; METROI.via.visible = false; for (const o of METROI.tubos) o.visible = true;
  P.inside = METROI; P.x = MX; P.z = 23; P.y = P.vy = 0; P.a = cambia.camYaw(Math.PI); cambia.camPitch(.22); P.mx = undefined; P.tr = 0; METROI.pase = METROI.colado = false; METROI.vivo = true; METROI.lado = 1; METROI.pide = null;
  TR.forEach((t, i) => { t.st = 'lejos'; t.t = 7 + i * 5; t.ab = 0; t.g.visible = false; }); puebla(); toast(st.name); dt0Metro();
}
function dt0Metro() { METROI.cielo.material.color.copy(gfx.night > .5 ? lin('#141a33') : lin('#cfe6f5')); METROI.boxes = METROI.fijas.concat(METROI.alas.map(a => a.box)); }
function apagaMetro() { METROI.vivo = false; if (METROI.g) METROI.g.visible = false; vacia(true); for (const o of [P, mate]) { o.mx = undefined; o.tr = 0; } for (const t of TR) t.st = 'lejos'; if ($('sub').dataset.metro) { $('sub').textContent = ''; $('sub').dataset.metro = ''; } }
function megafonia(txt) { $('sub').textContent = ''; const b = document.createElement('b'); b.textContent = 'Megafonía: '; b.style.color = '#ff8fc4'; $('sub').append(b, txt); avisa('subtítulo', 3 + txt.length * .05); Snd.metro('aviso'); setTimeout(() => { if (P.inside === METROI) Voz.di('megafonia', txt, 'metro'); }, 750); }
const siguiente = t => PARADAS[(METROI.i + t.d + PARADAS.length) % PARADAS.length][0];
function lleva(t, dx) { for (const o of [P, mate, ...peds, ...cops]) if (o.tr === t.i + 1 && (o === P ? P.inside === METROI : o.room === METROI)) { o.x += dx; if (o.mx !== undefined) o.mx += dx; } }
function mueveTren(t, dt) {
  const mio = P.inside === METROI && P.tr === t.i + 1 && !P.dead; t.t -= dt; const x0 = t.x;
  if (t.st === 'lejos') { t.ab = 0; if (t.t <= 0) { t.st = 'entra'; t.t = 7.7; t.x = -t.d * 96; t.g.visible = true; Snd.metro('llega'); } }
  else if (t.st === 'entra') { const u = clamp(t.t / 7.7, 0, 1); t.x = -t.d * 96 * u * u; if (t.t <= 0) { t.x = 0; t.st = 'abierto'; t.t = 11; Snd.metro('puertas'); } }
  else if (t.st === 'abierto') { const c = t.t < 1.1; t.ab = clamp(t.ab + (c ? -dt : dt) * 1.5, 0, 1); if (c && !t.pita) { t.pita = true; Snd.metro('cierra'); } if (t.t <= 0) { t.pita = false; t.ab = 0; t.st = 'sale'; t.v = 0; if (mio) parte(t); } }
  else if (t.st === 'sale') { t.v += 3.2 * dt; t.x += t.d * t.v * dt; if (Math.abs(t.x) >= 96) { if (mio) alTunel(t); else { t.st = 'lejos'; t.t = rand(6, 13); t.g.visible = false; for (const p of peds) if (p.room === METROI && p.tr === t.i + 1) destina(p, 'llega'); } } }
  else if (t.st === 'viaje') { METROI.via.position.x = -t.d * ((METROI.rec = (METROI.rec || 0) + 25 * dt) % 8); if (t.t < 3 && !METROI.dicho) { METROI.dicho = true; megafonia('Próxima parada: ' + PARADAS[METROI.sig][0] + '.'); } if (t.t <= 0) llega(t); return; }
  const dx = t.x - x0; if (dx && Math.abs(dx) < 20) lleva(t, dx); t.v = t.st === 'sale' ? t.v : Math.abs(dx) / (dt || 1);
  t.g.position.x = t.x; for (const [h, s] of t.hojas) h.position.x = s * .7 * t.ab;
}
function parte(t) {      // el jugador se va en este tren
  METROI.sig = METROI.pide === null ? (METROI.i + t.d + PARADAS.length) % PARADAS.length : METROI.pide; METROI.directo = METROI.pide !== null; METROI.pide = null; P.back = bocaDe(METRO.find(m => m.name === PARADAS[METROI.sig][0]));
  if (METROI.colado && Math.random() < .5) setTimeout(() => { if (P.inside === METROI && P.tr && !paused && !P.dead) revisor(); }, 5200);
}
function alTunel(t) {
  lleva(t, -t.x); t.x = 0; t.g.position.x = 0; t.st = 'viaje'; t.t = METROI.directo ? 6 : 8; METROI.dicho = false; METROI.est.visible = false; for (const o of METROI.tubos) o.visible = false; METROI.via.visible = true; vacia(false); const o = TR[1 - t.i]; o.st = 'lejos'; o.t = 30; o.g.visible = false;
}
function llega(t) {
  decora(METROI.sig); METROI.est.visible = true; for (const o of METROI.tubos) o.visible = true; METROI.via.visible = false; t.st = 'entra'; t.t = 7.7; const x = -t.d * 96; lleva(t, x - t.x); t.x = x; t.g.position.x = x; TR[1 - t.i].t = rand(4, 9); METROI.pase = true; dt0Metro(); S.time = (S.time + .2) % 24;
  const n = peds.filter(p => p.room === METROI).length, m = metroN(); for (let i = n; i < m; i++) viajero(i % 5 === 0 ? 'sentado' : i % 3 ? 'espera' : 'llega'); toast(PARADAS[METROI.i][0]);
}
function revisor() {
  const fin = f => () => { closePanel(); f(); };
  openPanel('Revisor', '«Buenas. Billete, por favor.»\n\nTe has colado, y lo sabe.', [{ t: 'Pagar la multa · 20 €', main: true, off: S.money < 20, f: fin(() => { S.money -= 20; METROI.colado = false; toast('Multa pagada'); }) }, { t: '«Se lo ha comido el perro»', f: fin(() => { METROI.colado = false; if (Math.random() < .5) toast('«Pobre animal.»\nTe deja en paz'); else { toast('No cuela.\nAvisa a la policía'); crime(14); } }) }]);
}
const POSE_MUS = (t) => ({ aR: [-.75 + .22 * Math.sin(t * 9), .1], eR: [-1.25], aL: [-.7, -.55], eL: [-1.5], hip: .05 * Math.sin(t * 2.2), nod: .1 * Math.sin(t * 4.5), kL: .2 });
POSES.banco = (t, n) => ({ aR: [-.55, .1], eR: [-.7], aL: [-.5, -.1], eL: [-.8], lL: -1.5, lR: -1.5, kL: 1.45, kR: 1.3 + .1 * Math.sin(t * 1.4 + n), down: .4, nod: .12 + .08 * Math.sin(t * .7 + n) });
function updateMetro(dt) {
  if (P.inside !== METROI) { if (METROI.vivo) apagaMetro(); return; }
  if (!POSES.musica) POSES.musica = POSE_MUS;
  for (const t of TR) mueveTren(t, dt); if (P.inside !== METROI) return;
  // escaleras mecánicas: la izquierda baja y la derecha sube
  const f = (T * 1.6) % 1; METROI.esc[0].position.set(-2.1, (1 - f) * PISO / 24 - PISO / 24, 5.5 + (1 - f) * 7.95 / 24 - 7.95 / 24); METROI.esc[1].position.set(2.1, f * PISO / 24 - PISO / 24, 5.5 + f * 7.95 / 24 - 7.95 / 24);
  for (const o of [P, ...peds.filter(p => p.room === METROI)]) { const e = o.x - MX, a = Math.abs(e); if (a > 1.4 && a < 2.8 && o.z > 5.6 && o.z < 13.3 && !(o === P && P.y > 0)) o.z += Math.sign(e) * .53 * dt; }
  // tornos
  const lado = P.z > 17 ? 1 : 0, cerca = METROI.pase || !lado; if (lado !== METROI.lado) { if (!lado && !METROI.pase && !METROI.colado) { METROI.colado = true; const g = METROI.agente; if (g && peds.includes(g)) bubble(g, pick(['¡Eh! ¡El billete!', '¡Que te he visto, saltimbanqui!', '¡Otro que se cree atleta!']), 'ira'); Snd.metro('cierra'); maybeCrime(12, .12); } METROI.lado = lado; }
  let mueve = false; for (const a of METROI.alas) { const yo = cerca && Math.abs(P.x - MX - a.x) < .75 && Math.abs(P.z - 17) < 1.7, otro = peds.some(p => p.room === METROI && Math.abs(p.x - MX - a.x) < .6 && Math.abs(p.z - 17) < 1.3), ab = yo || otro; a.k = clamp(a.k + (ab ? dt : -dt) * 4, 0, 1); if (a.yo !== yo) { a.yo = yo; mueve = true; } a.forEach((m, i) => { m.position.x = a.x + (i ? 1 : -1) * (.3 + a.k * .28); m.scale.x = .55 - a.k * .47; }); }
  if (mueve) METROI.boxes = METROI.fijas.concat(METROI.alas.filter(a => !a.yo).map(a => a.box));
  // el tren arrolla a quien esté en la vía
  if (!P.dead && P.mh < -.5) for (const t of TR) { const w = t.i ? -(P.z + 6.9) : P.z; if ((t.st === 'entra' || t.st === 'sale') && w < .1 && w > -3.4 && Math.abs(P.x - MX - t.x) < 26.6 && t.v > 1.5) { hurt(400, { x: t.d * 9, y: 3, z: 0, kind: 'car' }); Snd.crash(1); } }
  if ((METROI.pt -= dt) <= 0) { METROI.pt = 1; const s = (t) => t.st === 'abierto' ? 'en el andén' : t.st === 'entra' ? 'entrando' : t.st === 'lejos' ? Math.ceil(t.t + 7) + ' s' : 'próximo'; repinta(MT.pantalla, (g, w) => { g.scale(w / 512, w / 512); g.fillStyle = '#0c0f12'; g.fillRect(0, 0, 512, 128); letrero(g, 'Vía 1 · ' + siguiente(TR[0]), 14, 36, 28, '#ffb84a', 'left', 340); letrero(g, s(TR[0]), 498, 36, 26, '#7dffb0', 'right', 150); letrero(g, 'Vía 2 · ' + siguiente(TR[1]), 14, 88, 28, '#ffb84a', 'left', 340); letrero(g, s(TR[1]), 498, 88, 26, '#7dffb0', 'right', 150); }); const m = METROI.musico; if (m && peds.includes(m) && !m.act && dist(m, P) < 16 && P.z < 13) Snd.metro('guitarra'); }
  const v = TR.reduce((b, t) => Math.max(b, t.st === 'viaje' ? 25 : t.st === 'lejos' || t.st === 'abierto' ? 0 : t.v * (P.tr === t.i + 1 ? 1 : clamp(1 - Math.abs(t.x) / 110, .1, 1))), 0); if (v > 1 && (METROI.rt = (METROI.rt || 0) - dt) <= 0) { METROI.rt = clamp(9 / v, .22, 1); Snd.metro('rueda', Math.min(1, v / 25)); }
  if (P.tr) { P.mesh.position.y += Math.sin(T * 19) * .006 * Math.min(1, v / 12); }
}
/* ---------- qué se puede hacer ---------- */
METROI.contexto = () => {
  const x = P.x - MX, z = P.z, cerca = (a, b, r) => Math.hypot(x - a, z - b) < r;
  if (z > 22.6 && Math.abs(x) < 2.6) return { label: 'Salir a la calle', run: leave };
  if (P.mh < -.5) { const s = z > -3.45; return (s ? z > -2.6 : z < -4.3) ? { label: 'Subir al andén', run: () => { const h = s ? .5 : -7.4; if (zona(x, h) === 0) { P.z = P.mz = h; P.mx = P.x; P.mh = 0; P.y = 0; } } } : null; }
  if (P.tr) return { label: 'Elegir parada', run: eligeParada };
  if (z > 17.3 && z < 19.4 && Math.abs(x) < 5 && !METROI.pase) return { label: 'Pagar billete · 2 €', run: () => { if (S.money < 2) return toast('No te llega.\nSiempre puedes saltar el torno'); S.money -= 2; METROI.pase = true; Snd.metro('pago'); toast('Billete validado'); } };
  if (z > 18 && x < -7.8) return { label: 'Máquina de billetes', run: maquina };
  if (cerca(-14.2, 3.2, 1.5)) return { label: 'Máquina: algo de picar · 2 €', run: () => { if (S.money < 2) return toast('Sin monedas no hay patatas'); S.money -= 2; S.hp = Math.min(100, S.hp + 25); Snd.metro('pago'); toast(pick(['Patatas de bolsa. Más bolsa que patatas', 'Un zumo templado', 'Se ha quedado enganchado.\nUn golpe seco y cae'])); } };
  const m = METROI.musico; if (m && peds.includes(m) && !m.act && !m.thug && dist(m, P) < 2.2) return { label: 'Echar una moneda · 1 €', run: () => { if (S.money < 1) return toast('Ni un euro'); S.money--; S.rep = Math.min(100, S.rep + 1); Snd.coin(); bubble(m, pick(['¡Gracias, fenómeno!', '¿Alguna petición? Solo me sé esta.', 'Con esto y dos mil más, me compro la otra cuerda.'])); } };
  const p = nearPed(); return p ? { label: 'Hablar', ped: p, run: () => hablar(p) } : null;
};
function eligeParada() {
  const t = TR[P.tr - 1]; if (t.st !== 'abierto' && t.st !== 'sale') return toast('Próxima parada: ' + PARADAS[t.st === 'entra' ? METROI.i : METROI.sig][0]);
  if (t.st === 'sale') return toast('Ya ha salido.\nElige con las puertas abiertas');
  openPanel('¿Dónde te bajas?', 'El tren va parada a parada. Si eliges una, te duermes y te despiertas justo antes de llegar.', [{ t: `Seguir: próxima, ${siguiente(t)}`, main: true, f: () => { METROI.pide = null; closePanel(); } }, ...PARADAS.map((p, i) => ({ t: p[0], off: i === METROI.i, f: () => { METROI.pide = i; closePanel(); toast('Próxima parada: ' + p[0]); } }))]);
}
function maquina() {
  openPanel('Máquina de billetes', `Dinero: ${eur(S.money)}`, [{ t: 'Billete sencillo · 2 €', main: true, off: METROI.pase || S.money < 2, f: () => { S.money -= 2; METROI.pase = true; Snd.metro('pago'); closePanel(); toast('Billete comprado\nPasa por los tornos'); } }, { t: 'Con prisa: viaje directo a otra estación', off: S.money < 2, f: () => avisa('metro directo', METROI.st) }, back('Salir')]);
}
METROI.mini = (g, proj) => {      // plano de la estación en el minimapa
  const caja = (x0, z0, x1, z1, c) => { g.fillStyle = c; g.beginPath(); [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].forEach(q => g.lineTo(...proj(MX + q[0], q[1]))); g.fill(); };
  g.fillStyle = '#16181d'; g.fillRect(0, 0, 224, 224); caja(-150, -7.2, 150, .3, '#2b2622'); caja(-28, 0, 28, 4.6, '#8f8c84'); caja(-28, -11.5, 28, -6.9, '#8f8c84'); caja(-3.2, 4.6, 3.2, 13.5, '#6d6a66'); caja(-10.6, 13.5, 10.6, 25, '#a5a29a'); caja(-4.6, 16.8, 4.6, 17.2, '#ff4fa3'); caja(-2, 24, 2, 27, '#5fc98a');
  for (const t of TR) if (t.st !== 'lejos') caja(t.x - 25.8, t.i ? -6.7 : -3.1, t.x + 25.8, t.i ? -3.9 : -.2, '#2f8f8a'); g.fillStyle = '#ffd166'; for (const p of peds) if (p.room === METROI) { const q = proj(p.x, p.z); g.beginPath(); g.arc(q[0], q[1], 4, 0, 7); g.fill(); } g.fillStyle = '#4d8dff'; for (const p of cops) if (p.room === METROI) { const q = proj(p.x, p.z); g.beginPath(); g.arc(q[0], q[1], 6, 0, 7); g.fill(); }
};
/* ---------- cámara de persona dentro de la estación ---------- */
function cabe(x, y, z) {
  for (const t of TR) if (t.st !== 'lejos') { const w = t.i ? -(z + 6.9) : z, l = Math.abs(x - t.x); if (l < 26.4 && w < .05 && w > -3.25 && y < 3) return P.tr === t.i + 1 && l < 24.7 && w < -.42 && w > -2.85 && y < 2.3 && y > .2; } if (P.tr) return false;
  if (z > 13.2) return z < 24.7 && Math.abs(x) < 10.3 && y > PISO + .3 && y < 7.3; if (z > 4.1) { if (P.z < 3.6 && !P.tr) return false; const f = Math.max(0, (z - 5.5) / 7.95 * PISO); return Math.abs(x) < 2.75 && y > f + .4 && y < f + 2.75; }
  if (Math.abs(x) > 27.7) return z < .2 && z > -7.1 && y < arco(z) - .3 && y > -.8; return z > -11.1 && z < 4.1 && y < boveda(z) - .35 && y > (z > -6.8 && z < 0 ? -.8 : .3);
}
METROI.camara = () => {
  const h = pisoDe(METROI, P.x, P.z) + P.y, ty = h + 1.62, cp = Math.cos(camPitch), dx = -Math.sin(camYaw) * cp, dz = -Math.cos(camYaw) * cp, dy = Math.sin(camPitch) * .8, x = P.x - MX, D = P.tr ? 3.4 : camera.aspect < 1 ? 5.4 : 4.6; let d = .2; while (d < D && cabe(x + dx * (d + .15), ty + dy * (d + .15), P.z + dz * (d + .15))) d += .15;
  METROI.cd = METROI.cd === undefined || d < METROI.cd ? d : Math.min(d, METROI.cd + .12); d = METROI.cd; const lado = Math.min(.45, d * .14); let sx = -Math.cos(camYaw) * lado, sz = Math.sin(camYaw) * lado; if (!cabe(x + dx * d + sx, ty + dy * d, P.z + dz * d + sz)) sx = sz = 0;
  camera.position.set(P.x + dx * d + sx, ty + dy * d, P.z + dz * d + sz); camera.lookAt(P.x + sx - dx * 2, ty - dy * 1.2, P.z + sz - dz * 2); if (P.mesh && !P.dead) P.mesh.visible = d > .75; const near = d < 1.6 || P.tr ? .12 : .3; if (camera.near !== near) { camera.near = near; camera.updateProjectionMatrix(); }
};

export { entraMetro, updateMetro };
