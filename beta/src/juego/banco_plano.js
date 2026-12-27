/* Plano del banco: por dónde se anda, qué se ve desde cada sitio, qué camino lleva a otro y dónde cabe la cámara.
   Todo sale de la ficha contenido/banco.js: mover una sala allí mueve también sus paredes. */
import { clamp } from '../nucleo/utiles.js';
import { PUERTAS_B, RAMPAS_B, SALAS, SOTANO } from '../contenido/banco.js';
import { P } from '../nucleo/estado.js';
import { collide } from '../motor/colisiones.js';
const OX_B = 2400, DENTRO = .5;
const SAL = Object.entries(SALAS).map(([id, s]) => ({ id, x0: s[0], x1: s[1], z0: s[2], z1: s[3], y: s[4], alto: s[5], zona: s[6], n: s[7], px: [] }));
const salaB = id => SAL.find(s => s.id === id);
// eje 'z': la pared es de z constante y la puerta se cruza andando en z
const PUE = Object.entries(PUERTAS_B).map(([id, p]) => { const a = salaB(p[0]), b = salaB(p[1]), eje = a.z0 === p[3] && b.z1 === p[3] || a.z1 === p[3] && b.z0 === p[3] ? 'z' : 'x'; return { id, a, b, x: p[2], z: p[3], w: p[4], tipo: p[5], eje, k: p[5] === 'hueco' || p[5] === 'arco' ? 1 : 0, abierta: false }; });
for (const p of PUE) { p.a.px.push(p); p.b.px.push(p); }
const puertaB = id => PUE.find(p => p.id === id), seAnda = p => p.tipo !== 'vidrio' && p.tipo !== 'ventanilla', vaGente = p => seAnda(p) && p.tipo !== 'rejilla' && p.tipo !== 'oculta', seVe = p => !seAnda(p) || p.k > .4;
const altoPuerta = p => p.tipo === 'hueco' ? 3 : p.tipo === 'boveda' ? 3.4 : p.tipo === 'rejilla' ? 1.05 : 2.35;
const larga = (p, x, z) => p.eje === 'z' ? x - p.x : z - p.z, honda = (p, x, z) => p.eje === 'z' ? z - p.z : x - p.x;
// altura del suelo; en las salas en cuesta, la de los peldaños
const CUESTAS = Object.entries(RAMPAS_B).map(([id, [a, b]]) => ({ ...salaB(id), a, b }));
const alturaB = (x, z) => { for (const q of CUESTAS) if (x >= q.x0 && x <= q.x1 && z < q.a && z > q.b) return SOTANO * (q.a - z) / (q.a - q.b); return z < (x > -6 ? -28.95 : x > -20 && x < -17 ? -49.95 : -36.05) ? SOTANO : 0; };
const salaDe = (x, z) => { for (const s of SAL) if (x >= s.x0 && x <= s.x1 && z >= s.z0 && z <= s.z1) return s; return null; };
// o: quien pasa; por las rejillas, solo el jugador y agachado
function seguroAqui(x, z, o) {
  for (const p of PUE) if (Math.abs(honda(p, x, z)) < DENTRO + .06 && Math.abs(larga(p, x, z)) < p.w / 2 - (p.tipo === 'rejilla' ? .22 : .32)) return seAnda(p) && p.k > .55 && (p.tipo !== 'rejilla' || !o || o === P && !!P.agachado);
  for (const s of SAL) if (x > s.x0 + DENTRO && x < s.x1 - DENTRO && z > s.z0 + DENTRO && z < s.z1 - DENTRO) return true;
  return false;
}
function pasoBanco(sala, o) {
  if (o !== P) collide(o, .32, 0, sala.boxes);
  const x = o.x - OX_B, z = o.z;
  if (o.mr !== sala || o.mx === undefined || Math.hypot(o.x - o.mx, z - o.mz) > 4) {      // recién llegado: a la sala que le toque
    if (!seguroAqui(x, z, o)) { let m = null, d = 1e9; for (const s of SAL) { const a = clamp(x, s.x0 + .6, s.x1 - .6), b = clamp(z, s.z0 + .6, s.z1 - .6), e = Math.hypot(a - x, b - z); if (e < d) { d = e; m = [a, b]; } } o.x = m[0] + OX_B; o.z = m[1]; }
    o.mr = sala; o.mx = o.x; o.mz = o.z; return;
  }
  for (const [a, b] of [[o.x, o.z], [o.x, o.mz], [o.mx, o.z]]) if (seguroAqui(a - OX_B, b, o)) { o.x = o.mx = a; o.z = o.mz = b; return; }
  if (seguroAqui(o.mx - OX_B, o.mz, o)) { o.x = o.mx; o.z = o.mz; return; }
  // una puerta se ha cerrado encima: se aparta hacia el lado más cercano
  const p = PUE.reduce((m, q) => Math.hypot(q.x - x, q.z - z) < Math.hypot(m.x - x, m.z - z) ? q : m), s = Math.sign(honda(p, x, z)) || 1;
  if (p.eje === 'z') o.z = p.z + s * .7; else o.x = OX_B + p.x + s * .7; o.mx = o.x; o.mz = o.z;
}
// donde no se cabe de pie: el conducto y los huecos de las rejillas
const sinAltura = (x, z) => { const s = salaDe(x, z); return !!s && s.alto < 1.8 || PUE.some(p => p.tipo === 'rejilla' && Math.abs(honda(p, x, z)) < DENTRO && Math.abs(larga(p, x, z)) < p.w / 2); };
// recorre una línea; f decide en cada punto si se puede seguir
function cruzan(a, b, x, z, holgura, vista) { for (const p of a.px) if ((p.a === b || p.b === b) && (vista ? seVe(p) : seAnda(p) && p.k > .4) && Math.abs(larga(p, x, z)) < p.w / 2 - holgura) return p; return null; }
function tapado_(a, b) {
  const x0 = a.x - OX_B, z0 = a.z, dx = b.x - a.x, dz = b.z - a.z, n = Math.ceil(Math.hypot(dx, dz) / .3); let s = salaDe(x0, z0); if (!s) return true;
  for (let i = 1; i <= n; i++) { const x = x0 + dx * i / n, z = z0 + dz * i / n; if (x >= s.x0 && x <= s.x1 && z >= s.z0 && z <= s.z1) continue; const t = salaDe(x, z); if (!t || !cruzan(s, t, x, z, 0, true)) return true; s = t; }
  return false;
}
/* ---------- caminos ---------- */
const SIG = {};
for (const d of SAL) { const cola = [d]; SIG[d.id] = {}; for (let i = 0; i < cola.length; i++) for (const p of cola[i].px) if (vaGente(p)) { const o = p.a === cola[i] ? p.b : p.a; if (o !== d && !SIG[d.id][o.id]) { SIG[d.id][o.id] = p; cola.push(o); } } }
function rumboBanco(o, tx, tz) {
  const x = o.x - OX_B, z = o.z, d = salaDe(tx - OX_B, tz), s = salaDe(x, z); if (!d || !s) return [tx, tz];
  const va = (p, l) => p.eje === 'z' ? [OX_B + p.x, p.z + l] : [OX_B + p.x + l, p.z];
  for (const p of s.px) if (seAnda(p) && Math.abs(honda(p, x, z)) < .75 && Math.abs(larga(p, x, z)) < p.w / 2) {      // en pleno umbral: terminar de cruzar
    const o_ = p.a === s ? p.b : p.a, hacia = SIG[d.id][s.id] === p ? o_ : SIG[d.id][o_.id] === p ? s : null; if (!hacia && d !== s) continue; if (!hacia) continue;
    const l = p.eje === 'z' ? Math.sign((hacia.z0 + hacia.z1) / 2 - p.z) : Math.sign((hacia.x0 + hacia.x1) / 2 - p.x); return va(p, l * 1.1);
  }
  if (s === d) return [tx, tz];
  const p = SIG[d.id][s.id]; if (!p) return [tx, tz];
  const l = Math.sign(honda(p, (s.x0 + s.x1) / 2, (s.z0 + s.z1) / 2)), e = larga(p, x, z);
  return Math.abs(e) > .45 && !(p.tipo === 'hueco' && Math.abs(e) < 1) ? va(p, l * 1.15) : va(p, -l * 1.1);
}
/* ---------- hueco para la cámara ---------- */
function hastaDonde(x, y, z, dx, dy, dz, max, bultos) {      // cuánto se puede alejar sin atravesar nada
  let s = salaDe(x, z), d = .2; if (!s) return d;
  for (; d < max; d += .12) {
    const X = x + dx * d, Y = y + dy * d, Z = z + dz * d, t = salaDe(X, Z); if (!t) break;
    if (t !== s) { const p = cruzan(s, t, X, Z, .25); if (!p || Y > alturaB(p.x, p.z) + altoPuerta(p) - .15) break; s = t; }
    const h = alturaB(X, Z); if (Y < h + .25 || Y > h + s.alto - .25) break;
    if (X - s.x0 < .28 || s.x1 - X < .28 || Z - s.z0 < .28 || s.z1 - Z < .28) if (!s.px.some(p => seAnda(p) && p.k > .4 && Math.abs(honda(p, X, Z)) < .3 && Math.abs(larga(p, X, Z)) < p.w / 2 - .25)) break;
    if (bultos.some(b => Y < h + b.h && X + OX_B > b.x0 - .15 && X + OX_B < b.x1 + .15 && Z > b.z0 - .15 && Z < b.z1 + .15)) break;
  }
  return Math.max(.2, d - .12);
}

export { OX_B, PUE, SAL, altoPuerta, alturaB, hastaDonde, pasoBanco, puertaB, rumboBanco, salaB, salaDe, seVe, seguroAqui, sinAltura, tapado_ };
