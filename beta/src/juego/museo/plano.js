/* Plano del Museo del Prado: colisiones con paredes y muebles, visibilidad entre salas,
   caminos para el personal y hueco libre para la cámara. */
import { clamp } from '../../nucleo/utiles.js';
import { PUERTAS_M, SALAS_M } from '../../contenido/museo.js';
import { P } from '../../nucleo/estado.js';
import { collide } from '../../motor/colisiones.js';

const OX_M = 3300, DENTRO_M = .48;
const SAL_M = Object.entries(SALAS_M).map(([id, s]) => ({
  id, x0: s[0], x1: s[1], z0: s[2], z1: s[3], y: s[4], alto: s[5], n: s[6], pared: s[7], suelo: s[8], px: [],
}));
const salaM = id => SAL_M.find(s => s.id === id);

const PUE_M = Object.entries(PUERTAS_M).map(([id, p]) => {
  const a = salaM(p[0]), b = salaM(p[1]);
  const eje = (a.z0 === p[3] && b.z1 === p[3]) || (a.z1 === p[3] && b.z0 === p[3]) ? 'z' : 'x';
  return { id, a, b, x: p[2], z: p[3], w: p[4], tipo: p[5], eje, k: p[5] === 'hueco' ? 1 : 0, abierta: p[5] === 'hueco' };
});
for (const p of PUE_M) { p.a.px.push(p); p.b.px.push(p); }

const altoPuertaM = p => p.tipo === 'hueco' ? 4.4 : 2.5;
const largaM = (p, x, z) => p.eje === 'z' ? x - p.x : z - p.z;
const hondaM = (p, x, z) => p.eje === 'z' ? z - p.z : x - p.x;
const salaDeM = (x, z) => {
  for (const s of SAL_M) if (x >= s.x0 && x <= s.x1 && z >= s.z0 && z <= s.z1) return s;
  return null;
};

function seguroM(x, z) {
  for (const p of PUE_M) {
    if (Math.abs(hondaM(p, x, z)) < DENTRO_M + .08 && Math.abs(largaM(p, x, z)) < p.w / 2 - .32) return p.k > .5;
  }
  for (const s of SAL_M) {
    if (x > s.x0 + DENTRO_M && x < s.x1 - DENTRO_M && z > s.z0 + DENTRO_M && z < s.z1 - DENTRO_M) return true;
  }
  return false;
}

function pasoMuseo(sala, o) {
  if (o !== P) collide(o, .32, 0, sala.boxes);
  const x = o.x - OX_M, z = o.z;
  if (o.mr !== sala || o.mx === undefined || Math.hypot(o.x - o.mx, z - o.mz) > 4) {
    if (!seguroM(x, z)) {
      let m = null, d = 1e9;
      for (const s of SAL_M) {
        const a = clamp(x, s.x0 + .6, s.x1 - .6), b = clamp(z, s.z0 + .6, s.z1 - .6), e = Math.hypot(a - x, b - z);
        if (e < d) { d = e; m = [a, b]; }
      }
      o.x = m[0] + OX_M; o.z = m[1];
    }
    o.mr = sala; o.mx = o.x; o.mz = o.z; return;
  }
  for (const [a, b] of [[o.x, o.z], [o.x, o.mz], [o.mx, o.z]]) {
    if (seguroM(a - OX_M, b)) { o.x = o.mx = a; o.z = o.mz = b; return; }
  }
  if (seguroM(o.mx - OX_M, o.mz)) { o.x = o.mx; o.z = o.mz; return; }
  o.x = OX_M; o.z = 11; o.mx = o.x; o.mz = o.z;
}

function cruzanM(a, b, x, z, holgura) {
  for (const p of a.px) {
    if ((p.a === b || p.b === b) && p.k > .4 && Math.abs(largaM(p, x, z)) < p.w / 2 - holgura) return p;
  }
  return null;
}

function tapadoM(a, b) {
  const x0 = a.x - OX_M, z0 = a.z, dx = b.x - a.x, dz = b.z - a.z, n = Math.ceil(Math.hypot(dx, dz) / .35);
  let s = salaDeM(x0, z0); if (!s) return true;
  for (let i = 1; i <= n; i++) {
    const x = x0 + dx * i / n, z = z0 + dz * i / n;
    if (x >= s.x0 && x <= s.x1 && z >= s.z0 && z <= s.z1) continue;
    const t = salaDeM(x, z); if (!t || !cruzanM(s, t, x, z, 0)) return true;
    s = t;
  }
  return false;
}

const SIG_M = {};
for (const d of SAL_M) {
  const cola = [d]; SIG_M[d.id] = {};
  for (let i = 0; i < cola.length; i++) {
    for (const p of cola[i].px) {
      const o = p.a === cola[i] ? p.b : p.a;
      if (o !== d && !SIG_M[d.id][o.id]) { SIG_M[d.id][o.id] = p; cola.push(o); }
    }
  }
}

function rumboMuseo(o, tx, tz) {
  const x = o.x - OX_M, z = o.z, d = salaDeM(tx - OX_M, tz), s = salaDeM(x, z);
  if (!d || !s || s === d) return [tx, tz];
  const p = SIG_M[d.id][s.id]; if (!p) return [tx, tz];
  const va = (q, l) => q.eje === 'z' ? [OX_M + q.x, q.z + l] : [OX_M + q.x + l, q.z];
  const l = Math.sign(hondaM(p, (s.x0 + s.x1) / 2, (s.z0 + s.z1) / 2));
  const e = largaM(p, x, z);
  return Math.abs(e) > .55 ? va(p, l * 1.1) : va(p, -l * 1.1);
}

function hastaDondeM(x, y, z, dx, dy, dz, max, bultos) {
  let s = salaDeM(x, z), d = .2; if (!s) return d;
  for (; d < max; d += .12) {
    const X = x + dx * d, Y = y + dy * d, Z = z + dz * d, t = salaDeM(X, Z); if (!t) break;
    if (t !== s) {
      const p = cruzanM(s, t, X, Z, .25);
      if (!p || Y > altoPuertaM(p) - .18) break;
      s = t;
    }
    if (Y < .25 || Y > Math.min(4.4, s.alto - .3)) break;
    if (X - s.x0 < .28 || s.x1 - X < .28 || Z - s.z0 < .28 || s.z1 - Z < .28) {
      if (!s.px.some(p => p.k > .4 && Math.abs(hondaM(p, X, Z)) < .32 && Math.abs(largaM(p, X, Z)) < p.w / 2 - .25)) break;
    }
    if (bultos.some(b => Y < b.h && X + OX_M > b.x0 - .15 && X + OX_M < b.x1 + .15 && Z > b.z0 - .15 && Z < b.z1 + .15)) break;
  }
  return Math.max(.2, d - .12);
}

export { OX_M, PUE_M, SAL_M, altoPuertaM, hastaDondeM, pasoMuseo, rumboMuseo, salaDeM, salaM, seguroM, tapadoM };
