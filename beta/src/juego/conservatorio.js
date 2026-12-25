/* El conservatorio por dentro: portería, primera planta con el aula 102 (trombón) y tercera con la sala Tomás Luis de Victoria, donde ensaya la orquesta.
   Cada planta es una sala aparte; el ascensor lleva de una a otra. */
import { clamp } from '../nucleo/utiles.js';
import { enX, enZ } from '../nucleo/plano.js';
import { avisa, escucha } from '../nucleo/eventos.js';
import { CONSERVA, DICE_DIRECTORA, DICE_MAESTRO, ORQUESTA, coral, partitura } from '../contenido/conservatorio.js';
import { P, S, T, cambia, cops } from '../nucleo/estado.js';
import { Batch, M, canvasTex, gfx, std } from '../motor/gfx.js';
import { cristalCalle } from '../motor/luz_sala.js';
import { floorTex } from '../mundo/world.js';
import { makePerson } from '../personajes/persona.js';
import { leave } from './acciones.js';
import { bubble } from '../personajes/gestos.js';
import { avanzaPieza, callaPieza, creaPieza } from './conserva_musica.js';
import { Conjunto } from './musicos.js';
const CO = { mats: null, plantas: [], clase: null, orquesta: null, lejos: 0 }, OX_C = 5000;
const NOMBRES = ['Planta baja', 'Primera planta', 'Tercera planta'];

/* ---------- obra ---------- */
function matsC() {
  if (CO.mats) return CO.mats; const l = o => new THREE.MeshLambertMaterial(Object.assign({ vertexColors: true }, o)), pul = (t, r) => M(std({ map: t, vertexColors: true, roughness: r }, .6));
  return CO.mats = { liso: l(), madera: pul(floorTex('wood', '#a8784a'), .4), baldosa: pul(floorTex('tile', '#c3bba9'), .42), brillo: M(std({ vertexColors: true, roughness: .32, metalness: .15 }, .8)), luz: new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }) };
}
const rotulo = (g, texto, sub, x, y, z, w, ry, fondo) => {
  const t = canvasTex(512, 160, (c, W, H) => { c.fillStyle = fondo || '#f4efe2'; c.fillRect(0, 0, W, H); c.strokeStyle = '#8a6a34'; c.lineWidth = 6; c.strokeRect(8, 8, W - 16, H - 16); c.fillStyle = fondo ? '#f4efe2' : '#2a2622'; c.textAlign = 'center'; c.textBaseline = 'middle'; let s = 62; do c.font = `600 ${s--}px Georgia,serif`; while (c.measureText(texto).width > W - 50); c.fillText(texto, W / 2, sub ? H * .38 : H / 2); if (sub) { s = 40; do c.font = `${s--}px Georgia,serif`; while (c.measureText(sub).width > W - 50); c.fillText(sub, W / 2, H * .73); } });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * .3125), new THREE.MeshLambertMaterial({ map: t })); m.position.set(x, y, z); m.rotation.y = ry || 0; g.add(m);
};
function creaSala(scene, n, W, D, alto, suelo, pared, zocalo) {
  const ox = OX_C + n * 100, g = new THREE.Group(); g.position.set(ox, 0, 0); g.visible = false; scene.add(g);
  const B = {}; for (const k of ['liso', 'madera', 'baldosa', 'brillo', 'luz']) B[k] = new Batch(); const uv = [[0, 0], [1, 0], [1, 1], [0, 1]], w = W / 2, d = D / 2, boxes = [], focos = [];
  B[suelo].floor(-w, w, -d, d, 0, suelo === 'madera' ? 9 : 8);
  const pano = (a, b) => { B.liso.quad([a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], alto, b[1]], [a[0], alto, a[1]], uv, pared); const X = (a[0] + b[0]) / 2, Z = (a[1] + b[1]) / 2, L = Math.hypot(b[0] - a[0], b[1] - a[1]), en = a[1] === b[1]; B.liso.box(X, .5, Z, en ? L : .08, 1, en ? .08 : L, zocalo); B.brillo.box(X, 1.03, Z, en ? L : .13, .07, en ? .13 : L, '#6b4a2b'); };
  pano([-w, -d], [w, -d]); pano([w, d], [-w, d]); pano([-w, d], [-w, -d]); pano([w, -d], [w, d]); B.liso.quad([-w, alto, d], [-w, alto, -d], [w, alto, -d], [w, alto, d], uv, '#d2ccbf');
  const s = { id: 'conservatorio', g, ox, oz: 0, W, D, alto, boxes, dancers: [], focos, quietos: [], planta: n, B, contexto: () => contextoC(s) };
  // caja que además estorba; h por defecto, su altura
  s.bulto = (x, z, W_, h, D_, col, m) => { if (col) B[m || 'liso'].box(x, h / 2, z, W_, h, D_, col); boxes.push({ x0: ox + x - W_ / 2, x1: ox + x + W_ / 2, z0: z - D_ / 2, z1: z + D_ / 2, h }); };
  s.muro = (x0, x1, z0, z1) => { const X = (x0 + x1) / 2, Z = (z0 + z1) / 2; s.bulto(X, Z, x1 - x0, alto, z1 - z0, pared); B.liso.box(X, .5, Z, x1 - x0 + .06, 1, z1 - z0 + .06, zocalo); B.brillo.box(X, 1.03, Z, x1 - x0 + .11, .07, z1 - z0 + .11, '#6b4a2b'); };
  s.plafon = (x, z, i, c) => { B.liso.box(x, alto - .04, z, 1.5, .1, .6, '#8a8d8c'); B.luz.box(x, alto - .11, z, 1.36, .05, .46, c); focos.push({ x, y: alto - .4, z, c, i }); };
  // ventana en pared exterior; eje 'z' o 'x', c la coordenada de la pared y l el lado hacia el que mira
  s.ventana = (eje, c, u, l, y, W_, H_) => { const p = (a, h, q, sa, sh, sq, col) => eje === 'z' ? B.liso.box(u + a, h, c + l * q, sa, sh, sq, col) : B.liso.box(c + l * q, h, u + a, sq, sh, sa, col), m = new THREE.Mesh(new THREE.PlaneGeometry(W_, H_), cristalCalle()); m.position.set(eje === 'z' ? u : c + l * .05, y, eje === 'z' ? c + l * .05 : u); m.rotation.y = eje === 'z' ? (l > 0 ? 0 : Math.PI) : l * Math.PI / 2; g.add(m); for (const e of [-1, 1]) { p(e * W_ / 2, y, .07, .1, H_ + .1, .12, '#f0ece2'); p(0, y + e * H_ / 2, .07, W_ + .1, .1, .12, '#f0ece2'); } p(0, y, .08, .06, H_, .06, '#f0ece2'); p(0, y + H_ * .18, .08, W_, .05, .06, '#f0ece2'); focos.push({ x: eje === 'z' ? u : c + l * .4, y, z: eje === 'z' ? c + l * .4 : u, i: 8, dia: true, al: 12 }); };
  s.ascensor = (x, z, ry) => { const f = ry ? (a, h, q, sa, sh, sq, col, m) => B[m || 'brillo'].box(x + q, h, z + a, sq, sh, sa, col) : (a, h, q, sa, sh, sq, col, m) => B[m || 'brillo'].box(x + a, h, z + q, sa, sh, sq, col); for (const e of [-1, 1]) { f(e * .5, 1.1, .06, .97, 2.2, .06, '#a9b0b4'); f(e * 1.08, 1.15, .08, .16, 2.3, .14, '#6b4a2b'); } f(0, 2.34, .08, 2.32, .18, .14, '#6b4a2b'); f(0, 2.34, .16, .3, .1, .02, '#ffb84a', 'luz'); f(1.4, 1.2, .08, .16, .3, .05, '#d8d4c8'); f(1.4, 1.22, .12, .05, .05, .02, '#ffd98a', 'luz'); s.asc = { x: ox + x + (ry ? .9 : 0), z: z + (ry ? 0 : .9), a: ry ? Math.PI / 2 : 0 }; };
  s.tapaLuz = (a, b) => boxes.some(q => { if (q.h < alto) return false; let t0 = 0, t1 = 1; for (const [o, dd, m, M_] of [[a.x, b.x - a.x, q.x0, q.x1], [a.z, b.z - a.z, q.z0, q.z1]]) { if (Math.abs(dd) < 1e-6) { if (o < m || o > M_) return false; continue; } let p = (m - o) / dd, u = (M_ - o) / dd; if (p > u) [p, u] = [u, p]; t0 = Math.max(t0, p); t1 = Math.min(t1, u); if (t0 >= t1) return false; } return true; });
  s.persona = (x, z, a, camisa, v) => { const p = makePerson(camisa, '#22262e', null, { v }); p.position.set(x, 0, z); p.rotation.y = a; g.add(p); s.quietos.push({ x: ox + x, z, fija: true }); return p; };
  s.cierra = () => { const m = matsC(); for (const k in B) if (B[k].p.length) { const q = B[k].mesh(m[k], k !== 'luz'); g.add(q); } };
  return CO.plantas[n] = s;
}
function sillaAula(B, x, y, z, a, c) { const s = Math.sin(a), q = Math.cos(a), p = (u, h, v, w, H, d, col) => { const g = new THREE.BoxGeometry(w, H, d); g.rotateY(a); g.translate(x + u * q + v * s, y + h, z - u * s + v * q); B.liso.add(g, col); }; p(0, .47, -.02, .44, .05, .42, c); p(0, .8, -.24, .42, .34, .04, c); for (const e of [-.19, .19]) { p(e, .23, .15, .03, .46, .03, '#2b2f33'); p(e, .45, -.24, .03, .9, .03, '#2b2f33'); } }
function atril(B, x, y, z, a) { const s = Math.sin(a), q = Math.cos(a), p = (u, h, v, w, H, d, col, rx) => { const g = new THREE.BoxGeometry(w, H, d); if (rx) g.rotateX(rx); g.rotateY(a); g.translate(x + u * q + v * s, y + h, z - u * s + v * q); B.liso.add(g, col); }; p(0, .5, 0, .03, 1, .03, '#22262a'); p(0, .02, 0, .4, .03, .4, '#22262a'); p(0, 1.06, 0, .5, .34, .02, '#22262a', .55); for (const e of [-.115, .115]) p(e, 1.075, -.02, .21, .29, .012, '#f3eee0', .55); }

function plantaBaja(scene) {
  const s = creaSala(scene, 0, 16, 13, 4.5, 'baldosa', '#e6dfd0', '#8c9a92'), B = s.B; s.ascensor(-3.4, -6.5); for (const x of [-5, 0, 5]) for (const z of [-3, 2.6]) s.plafon(x, z, 11, '#ffedcf');
  { const c = cristalCalle(); B.liso.box(0, 1.4, 6.46, 3.2, 2.8, .08, '#4a2f1c'); for (const e of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 2.3), c); m.rotation.y = Math.PI; m.position.set(e * .7, 1.3, 6.4); s.g.add(m); } B.liso.box(0, .02, 5.4, 3, .03, 1.6, '#5a3a30'); s.focos.push({ x: 0, y: 1.6, z: 6, i: 6, dia: true, al: 11 }); } for (const x of [-5, 5]) s.ventana('z', 6.5, x, -1, 2.2, 1.7, 2.3);
  s.bulto(4.6, -3.6, 4, 1.1, .8, '#6b4a2b', 'brillo'); B.brillo.box(4.6, 1.13, -3.6, 4.2, .06, 1, '#d8d2c6'); s.persona(4.4, -4.7, 0, '#33507a', 2); B.liso.box(4.6, 2.3, -6.4, 3.4, 1.6, .06, '#7a5636'); for (let i = 0; i < 8; i++) B.liso.box(3.3 + (i % 4) * .85, 2.62 - (i / 4 | 0) * .7, -6.35, .55, .5, .02, ['#f3eee0', '#dfe8ea', '#f0dcc0', '#e4ecd8'][(i * 3) % 4]);
  for (const x of [-7.4, 7.4]) { s.bulto(x, 1.6, .5, .46, 2.4, '#8a6242', 'brillo'); } rotulo(s.g, '1.ª · Aula 102', 'Trombón', .6, 2.35, -6.42, 2.4); rotulo(s.g, '3.ª · Sala T. L. de Victoria', 'Orquesta Sinfónica', .6, 1.5, -6.42, 2.4); s.cierra(); return s;
}
// en esta sala, como en la calle, +z es la fachada del Doctor Mata y +x el lado sur: el rincón (+x, +z) es la esquina oeste
function primeraPlanta(scene) {
  const s = creaSala(scene, 1, 16, 18, 4, 'baldosa', '#e9e2d2', '#7f8f98'), B = s.B; s.ascensor(-5.4, -9);
  s.muro(-2.9, 8, -9, -4.4); s.muro(-2.9, 8, -1.3, -1); s.muro(-3.1, -2.8, -1.3, .9); s.muro(-3.1, -2.8, 2.5, 9); B.liso.box(-2.95, 3.2, 1.7, .3, 1.6, 1.6, '#e9e2d2'); for (const z of [.84, 2.56]) B.brillo.box(-2.95, 1.2, z, .4, 2.4, .12, '#6b4a2b'); B.brillo.box(-2.95, 2.4, 1.7, .4, .12, 1.8, '#6b4a2b'); B.brillo.box(-2.25, 1.18, 2.62, 1.3, 2.3, .07, '#8a5a34'); B.brillo.box(-1.75, 1.05, 2.56, .14, .05, .07, '#c9a24a');
  rotulo(s.g, 'Aula 102', 'Trombón', -3.14, 1.75, .15, 1, -Math.PI / 2, '#24453f'); s.ventana('z', 9, -5.4, -1, 2, 1.8, 2.1); s.ventana('x', 8, -2.85, -1, 2, 1.8, 2.1); for (const z of [-6.4, -1, 4.6]) s.plafon(-5.4, z, 8, '#f4f1e2'); s.plafon(2.5, -2.85, 8, '#f4f1e2'); s.bulto(-7.65, 1, .6, .46, 3, '#8a6242', 'brillo');
  /* aula: dos ventanas a cada calle */
  for (const x of [.2, 4.8]) s.ventana('z', 9, x, -1, 2, 1.9, 2.1); for (const z of [1.8, 6.2]) s.ventana('x', 8, z, -1, 2, 1.9, 2.1); for (const x of [0, 5]) for (const z of [1.6, 6.2]) s.plafon(x, z, 10, '#ffeccb'); B.madera.floor(-2.8, 8, -1, 9, .012, 9);
  B.liso.box(2.4, 1.9, -.94, 4, 1.5, .06, '#24453f'); B.brillo.box(2.4, 1.12, -.9, 4.1, .06, .14, '#8a5a34'); for (let i = 0; i < 5; i++) B.liso.box(2.4, 2.35 - i * .1, -.9, 3.2, .012, .01, '#dfe8e0'); [[1.2, 0], [1.75, 2], [2.4, 1], [3, 3], [3.6, 2]].forEach(([x, n]) => { const g = new THREE.SphereGeometry(.05, 8, 6); g.scale(1.3, 1, .3); g.translate(x, 1.97 + n * .1, -.88); B.liso.add(g, '#eef4ee'); B.liso.box(x + .06, 2.12 + n * .1, -.88, .014, .3, .01, '#eef4ee'); });
  s.bulto(6.9, -.1, 1.5, 1.2, .62, '#17181b', 'brillo'); B.liso.box(6.9, .75, .28, 1.3, .05, .2, '#f3f0e6'); for (let i = 0; i < 9; i++) if (i % 7 !== 2 && i % 7 !== 6) B.liso.box(6.35 + i * .137, .785, .25, .05, .03, .12, '#17181b'); s.bulto(6.9, .85, .7, .5, .34, '#26282c', 'brillo');
  // estuches apoyados en la pared
  for (let i = 0; i < 4; i++) { B.liso.box(7.72, .5, 3 + i * .5, .34, .95, .3, ['#26282c', '#3a2f28', '#2f3d4a', '#26282c'][i]); } s.boxes.push({ x0: s.ox + 7.5, x1: s.ox + 8, z0: 2.7, z1: 4.8, h: 1 });
  const gente = [], cx = 2.6, cz = 1.4; for (let i = 0; i < 5; i++) { const a = (i - 2) * .52, x = cx + Math.sin(a) * 3.7, z = cz + Math.cos(a) * 3.7, r = a + Math.PI; gente.push({ inst: 'trombon', sec: 'b' + i, x, y: 0, z, a: r }); sillaAula(B, x, 0, z, r, '#5f7f8c'); atril(B, x + Math.sin(r) * 1.35 + Math.cos(r) * -.1, -.12, z + Math.cos(r) * 1.35, r); s.boxes.push({ x0: s.ox + x - .5, x1: s.ox + x + .5, z0: z - .5, z1: z + .5, h: 1.2 }); s.quietos.push({ x: s.ox + x, z, fija: true }); }
  gente.push({ inst: 'maestro', sec: '', x: cx, y: 0, z: cz, a: 0 }); s.boxes.push({ x0: s.ox + cx - .35, x1: s.ox + cx + .35, z0: cz - .35, z1: cz + .35, h: 1.2 }); s.quietos.push({ x: s.ox + cx, z: cz, fija: true });
  s.toca = () => { CO.clase = new Conjunto(s.g, gente, CO.pc); }; s.jefe = { x: s.ox + cx, z: cz, y: 0 }; s.cierra(); return s;
}
function terceraPlanta(scene) {
  const s = creaSala(scene, 2, 27, 27, 7.4, 'madera', '#b98d5e', '#7a5230'), B = s.B, low = gfx.low; s.ascensor(-11.6, 6, true);
  rotulo(s.g, 'Sala Tomás Luis de Victoria', 'Orquesta Sinfónica', 0, 4.6, 13.42, 5.4, Math.PI, '#4a2a1c');
  /* paneles que reparten el sonido, en paredes y techo */
  for (const e of [-1, 1]) for (let i = 0; i < 9; i++) { const z = -12 + i * 2.9, g = new THREE.BoxGeometry(.16, 4.6, 2.5); g.rotateZ(e * .05); g.rotateY(e * (i % 2 ? .09 : -.09)); g.translate(e * 13.25, 4, z); if (!(e < 0 && z > 3.6 && z < 8.4)) B.brillo.add(g, i % 2 ? '#c69a68' : '#a97b4c'); } for (let i = 0; i < 9; i++) { const g = new THREE.BoxGeometry(2.6, 5, .16); g.rotateY(i % 2 ? .1 : -.1); g.translate(-12 + i * 3, 3.9, -13.2); B.brillo.add(g, i % 2 ? '#c69a68' : '#a97b4c'); }
  for (let i = 0; i < 4; i++) for (let j = -1; j < 2; j++) { const g = new THREE.BoxGeometry(6.4, .1, 3.2); g.rotateX(i % 2 ? .14 : -.1); g.translate(j * 7.4, 6.75 - (i % 2) * .15, -10 + i * 5); B.brillo.add(g, '#d9b98a'); }
  for (const x of [-8, -2.7, 2.7, 8]) for (const z of [-9.4, -5.6, -.8, 3.6, 9.6]) { B.liso.box(x, 6.3, z, .32, .3, .32, '#26282c'); B.luz.box(x, 6.13, z, .24, .04, .24, '#fff0cf'); s.focos.push({ x, y: 5.8, z, c: '#ffe2b0', i: z < 4 ? 17 : 8, al: 10 }); }
  /* tarima en gradas alrededor del podio */
  const Z0 = 4, grada = (r0, r1, a0, a1, y) => { const n = low ? 10 : 18, uv = [[0, 0], [1, 0], [1, 1], [0, 1]]; for (let i = 0; i < n; i++) { const p = a0 + (a1 - a0) * i / n, q = a0 + (a1 - a0) * (i + 1) / n, V = (r, a, h) => [Math.sin(a) * r, h, Z0 - Math.cos(a) * r]; B.brillo.quad(V(r0, p, y), V(r0, q, y), V(r1, q, y), V(r1, p, y), uv, i % 2 ? '#a87a4a' : '#b08354'); B.liso.quad(V(r0, p, 0), V(r0, q, 0), V(r0, q, y), V(r0, p, y), uv, '#6b4a2b'); } for (const a of [a0, a1]) { const V = (r, h) => [Math.sin(a) * r, h, Z0 - Math.cos(a) * r], A = V(r0, 0), E = V(r1, 0), C = V(r1, y), F = V(r0, y); B.liso.quad(...(a === a0 ? [A, F, C, E] : [A, E, C, F]), uv, '#6b4a2b'); } };
  grada(7.7, 9.3, -.72, .66, .3); grada(9.3, 11, -.78, .76, .6); grada(11, 13, -.35, .3, .9); B.brillo.box(0, .12, Z0, 1.5, .24, 1.3, '#6b4a2b');
  const gente = []; for (const [inst, sec, r, a0, a1, n, nb] of ORQUESTA) { const m = low ? nb : n; for (let i = 0; i < m; i++) { const a = (m > 1 ? a0 + (a1 - a0) * i / (m - 1) : (a0 + a1) / 2) * Math.PI / 180, x = Math.sin(a) * r, z = Z0 - Math.cos(a) * r, y = r > 11 ? .9 : r > 9.3 ? .6 : r > 7.7 ? .3 : 0, giro = -a, f = giro + (inst === 'violin' || inst === 'viola' ? -.25 : 0); gente.push({ inst, sec, x, y, z, a: f }); if (inst !== 'bajo' && inst !== 'timbal') sillaAula(B, x, y, z, f, '#2f3338'); if (inst !== 'timbal') atril(B, x + Math.sin(giro) * .98 + Math.cos(giro) * (inst === 'violin' || inst === 'viola' ? -.22 : 0), y - .14, z + Math.cos(giro) * .98 - Math.sin(giro) * (inst === 'violin' || inst === 'viola' ? -.22 : 0), giro); if (r < 5.5) s.quietos.push({ x: s.ox + x, z, fija: true }); } }
  gente.push({ inst: 'batuta', sec: '', x: 0, y: .24, z: Z0, a: Math.PI }); atril(B, 0, .1, Z0 - 1, Math.PI);
  // la orquesta no se atraviesa: filas de cajas que siguen el semicírculo
  for (let i = 0; i < 9; i++) { const z = -8.6 + i * 1.5, w = Math.min(9.6, Math.sqrt(Math.max(4, 144 - (z - Z0) ** 2)) - 1.4); s.boxes.push({ x0: s.ox - w, x1: s.ox + w, z0: z - .75, z1: z + .75, h: 1.2 }); } s.boxes.push({ x0: s.ox - .8, x1: s.ox + .8, z0: 3.2, z1: 4.8, h: 1.2 });
  for (let j = 0; j < 3; j++) for (let i = 0; i < 12; i++) { const x = -6.6 + i * 1.1 + (i > 5 ? 1.1 : 0) - .55; sillaAula(B, x, 0, 8.6 + j * 1.5, Math.PI, '#7a2f3a'); } for (let j = 0; j < 3; j++) for (const x of [-3.85, 3.85]) s.boxes.push({ x0: s.ox + x - 3.3, x1: s.ox + x + 3.3, z0: 8.4 + j * 1.5, z1: 8.95 + j * 1.5, h: 1 });
  s.toca = () => { CO.orquesta = new Conjunto(s.g, gente, CO.po); }; s.jefe = { x: s.ox, z: Z0, y: .24 }; s.cierra(); return s;
}

/* ---------- subir, bajar y oír ---------- */
function preparaConservatorio(scene) {
  CO.pc = creaPieza(coral(), 66, 4.5); CO.po = creaPieza(partitura(), 92, 5.5); const s = plantaBaja(scene); CO.scene = scene;
  s.alEntrar = () => { if (!CO.plantas[1]) { primeraPlanta(scene); terceraPlanta(scene); } enseña(0); }; return s;
}
function enseña(n) { CO.plantas.forEach((s, i) => { s.g.visible = i === n; }); const s = CO.plantas[n]; if (s && s.toca) { s.toca(); s.toca = null; } }
function aPlanta(n) {
  const de = P.inside, s = CO.plantas[n]; s.place = de.place; enseña(n); P.inside = s; P.x = s.asc.x; P.z = s.asc.z; P.vx = P.vz = 0; P.y = 0; P.a = s.asc.a; cambia.camYaw(P.a); let i = 0;
  for (const k of cops) if (k.room === de) { k.room = s; k.x = s.asc.x + (++i % 3 - 1) * .8; k.z = s.asc.z + .4; k.mx = undefined; }
  avisa('toast', NOMBRES[n] + ['', '\nAula 102 · Trombón', '\nSala Tomás Luis de Victoria'][n], 2);
}
function contextoC(s) {
  if (!s.planta && P.z > s.D / 2 - 2.2 && Math.abs(P.x - s.ox) < 2.5) return { label: 'Salir a la calle', run: leave };
  if (Math.hypot(P.x - s.asc.x, P.z - s.asc.z) < 2) { const o = [0, 1, 2].filter(n => n !== s.planta).sort((a, b) => b - a), b = n => ({ label: ['Bajar a la calle', 'Aula 102 (1.ª)', 'Orquesta (3.ª)'][n], run: () => aPlanta(n) }); return Object.assign(b(o[1] === 0 ? o[0] : o[1]), { also: b(o[1] === 0 ? 0 : o[0]) }); }
  return null;
}
function updateConserva(dt) {
  const s = P.inside, n = s && s.id === 'conservatorio' ? s.planta : -1; if (n < 0 && CO.plantas[0] && CO.plantas.some(q => q.g.visible)) CO.plantas.forEach(q => { q.g.visible = false; });
  // desde la calle se oye la clase por las ventanas de la esquina oeste, en horario de clase
  let calle = 0; if (!s && S.time > 8.5 && S.time < 21.5 && !P.car) { const g = CONSERVA.giro, X = enX(CONSERVA.x + Math.cos(g) * 12.5 + Math.sin(g) * 12.6), Z = enZ(CONSERVA.z - Math.sin(g) * 12.5 + Math.cos(g) * 12.6); calle = clamp(1 - Math.hypot(P.x - X, P.z - Z) / 24, 0, 1); }
  const j = s && s.jefe, cerca = j ? Math.hypot(P.x - j.x, P.z - j.z) : 0, enAula = n === 1 && P.x - s.ox > -2.9 && P.z > -1.1, vc = n === 1 ? (enAula ? .8 : .32) : calle * .3, vo = n === 2 ? clamp(1.05 - cerca * .018, .6, 1) : 0;
  const v = P.dead ? 0 : 1; if (vc > .004) { if (avanzaPieza(CO.pc, dt, vc * v, n === 1 ? (enAula ? 7000 : 1100) : 800, .12) && enAula) bubble(s.jefe, DICE_MAESTRO[CO.pc.vuelta % 4], ''); } else if (CO.pc && CO.pc.bus) callaPieza(CO.pc);
  if (vo) { if (avanzaPieza(CO.po, dt, vo * v, 8000, .3) && cerca < 14) bubble(s.jefe, DICE_DIRECTORA[CO.po.vuelta % 4], ''); } else if (CO.po && CO.po.bus) callaPieza(CO.po);
  if (n === 1 && CO.clase) CO.clase.pon(T, dt); if (n === 2 && CO.orquesta) CO.orquesta.pon(T, dt);
}
// un disparo o una pelea dentro corta la música
escucha('suceso', que => {
  const s = P.inside, p = s && s.id === 'conservatorio' && [null, CO.pc, CO.po][s.planta]; if (!p || !['disparo', 'explosion', 'pelea', 'atraco'].includes(que)) return;
  if (p.t < p.largo) bubble(s.jefe, s.planta === 1 ? '¡Eh, eh! Aquí solo se sopla.' : '¡Fuera! ¡Eso no está en la partitura!', ''); callaPieza(p); p.t = p.largo + .01;
});

export { preparaConservatorio, updateConserva };
