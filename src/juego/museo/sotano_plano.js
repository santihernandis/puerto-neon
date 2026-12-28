/* Plano del Sótano del Museo del Prado (Nivel -1, 12 salas): colisiones, puertas estancas,
   conducto a gatas, túnel excavable, caminos para guardias tácticos y cámara libre. */
import { clamp } from '../../nucleo/utiles.js';
import { PUERTAS_S, SALAS_S } from '../../contenido/museo_sotano.js';
import { P } from '../../nucleo/estado.js';
import { collide } from '../../motor/colisiones.js';

const OX_S = 3480, DENTRO_S = .46;
const SAL_S = Object.entries(SALAS_S).map(([id, s]) => ({
  id, x0: s[0], x1: s[1], z0: s[2], z1: s[3], y: 0, alto: s[5], n: s[6], pared: s[7], suelo: s[8], zona: s[9], px: [],
}));
const salaS = id => SAL_S.find(s => s.id === id);

const PUE_S = Object.entries(PUERTAS_S).map(([id, p]) => {
  const a = salaS(p[0]), b = salaS(p[1]);
  const eje = (a.z0 === p[3] && b.z1 === p[3]) || (a.z1 === p[3] && b.z0 === p[3]) ? 'z' : 'x';
  const ab = p[5] === 'hueco' || p[5] === 'libre';
  return { id, a, b, x: p[2], z: p[3], w: p[4], tipo: p[5], eje, k: ab ? 1 : 0, abierta: ab };
});
for (const p of PUE_S) { p.a.px.push(p); p.b.px.push(p); }

const puertaS = id => PUE_S.find(p => p.id === id);
const altoPuertaS = p => p.tipo === 'hueco' ? 3.2 : p.tipo === 'boveda' ? 3.1 : p.tipo === 'rejilla' ? 1.1 : 2.35;
const largaS = (p, x, z) => p.eje === 'z' ? x - p.x : z - p.z;
const hondaS = (p, x, z) => p.eje === 'z' ? z - p.z : x - p.x;
const salaDeS = (x, z) => {
  for (const s of SAL_S) if (x >= s.x0 && x <= s.x1 && z >= s.z0 && z <= s.z1) return s;
  return null;
};

function seguroS(x, z, o) {
  for (const p of PUE_S) {
    if (Math.abs(hondaS(p, x, z)) < DENTRO_S + .08 && Math.abs(largaS(p, x, z)) < p.w / 2 - (p.tipo === 'rejilla' ? .18 : .3)) {
      return p.k > .5 && (p.tipo !== 'rejilla' || !o || (o === P && !!P.agachado));
    }
  }
  for (const s of SAL_S) {
    if (x > s.x0 + DENTRO_S && x < s.x1 - DENTRO_S && z > s.z0 + DENTRO_S && z < s.z1 - DENTRO_S) return true;
  }
  return false;
}

function pasoSotano(sala, o) {
  if (o !== P) collide(o, .32, 0, sala.boxes);
  const x = o.x - OX_S, z = o.z;
  if (o.mr !== sala || o.mx === undefined || Math.hypot(o.x - o.mx, z - o.mz) > 4) {
    if (!seguroS(x, z, o)) {
      let m = null, d = 1e9;
      for (const s of SAL_S) {
        const a = clamp(x, s.x0 + .6, s.x1 - .6), b = clamp(z, s.z0 + .6, s.z1 - .6), e = Math.hypot(a - x, b - z);
        if (e < d) { d = e; m = [a, b]; }
      }
      o.x = m[0] + OX_S; o.z = m[1];
    }
    o.mr = sala; o.mx = o.x; o.mz = o.z; return;
  }
  for (const [a, b] of [[o.x, o.z], [o.x, o.mz], [o.mx, o.z]]) {
    if (seguroS(a - OX_S, b, o)) { o.x = o.mx = a; o.z = o.mz = b; return; }
  }
  if (seguroS(o.mx - OX_S, o.mz, o)) { o.x = o.mx; o.z = o.mz; return; }
  o.x = OX_S; o.z = 12; o.mx = o.x; o.mz = o.z;
}

function cruzanS(a, b, x, z, holgura) {
  for (const p of a.px) {
    if ((p.a === b || p.b === b) && p.k > .4 && Math.abs(largaS(p, x, z)) < p.w / 2 - holgura) return p;
  }
  return null;
}

function tapadoS(a, b) {
  const x0 = a.x - OX_S, z0 = a.z, dx = b.x - a.x, dz = b.z - a.z, n = Math.ceil(Math.hypot(dx, dz) / .35);
  let s = salaDeS(x0, z0); if (!s) return true;
  for (let i = 1; i <= n; i++) {
    const x = x0 + dx * i / n, z = z0 + dz * i / n;
    if (x >= s.x0 && x <= s.x1 && z >= s.z0 && z <= s.z1) continue;
    const t = salaDeS(x, z); if (!t || !cruzanS(s, t, x, z, 0)) return true;
    s = t;
  }
  return false;
}

const SIG_S = {};
for (const d of SAL_S) {
  const cola = [d]; SIG_S[d.id] = {};
  for (let i = 0; i < cola.length; i++) {
    for (const p of cola[i].px) if (p.tipo !== 'rejilla' && p.tipo !== 'tunel') {
      const o = p.a === cola[i] ? p.b : p.a;
      if (o !== d && !SIG_S[d.id][o.id]) { SIG_S[d.id][o.id] = p; cola.push(o); }
    }
  }
}

function rumboSotano(o, tx, tz) {
  const x = o.x - OX_S, z = o.z, d = salaDeS(tx - OX_S, tz), s = salaDeS(x, z);
  if (!d || !s || s === d) return [tx, tz];
  const p = SIG_S[d.id][s.id]; if (!p) return [tx, tz];
  const va = (q, l) => q.eje === 'z' ? [OX_S + q.x, q.z + l] : [OX_S + q.x + l, q.z];
  const l = Math.sign(hondaS(p, (s.x0 + s.x1) / 2, (s.z0 + s.z1) / 2));
  return Math.abs(largaS(p, x, z)) > .5 ? va(p, l * 1.1) : va(p, -l * 1.1);
}

function hastaDondeS(x, y, z, dx, dy, dz, max, bultos) {
  let s = salaDeS(x, z), d = .2; if (!s) return d;
  for (; d < max; d += .12) {
    const X = x + dx * d, Y = y + dy * d, Z = z + dz * d, t = salaDeS(X, Z); if (!t) break;
    if (t !== s) { const p = cruzanS(s, t, X, Z, .22); if (!p || Y > altoPuertaS(p) - .18) break; s = t; }
    if (Y < .22 || Y > Math.min(4.2, s.alto - .25)) break;
    if (X - s.x0 < .28 || s.x1 - X < .28 || Z - s.z0 < .28 || s.z1 - Z < .28) {
      if (!s.px.some(p => p.k > .4 && Math.abs(hondaS(p, X, Z)) < .32 && Math.abs(largaS(p, X, Z)) < p.w / 2 - .22)) break;
    }
    if (bultos.some(b => Y < b.h && X + OX_S > b.x0 - .15 && X + OX_S < b.x1 + .15 && Z > b.z0 - .15 && Z < b.z1 + .15)) break;
  }
  return Math.max(.2, d - .12);
}

const sinAlturaS = (x, z) => { const s = salaDeS(x, z); return !!s && s.alto < 1.8; };

export { OX_S, PUE_S, SAL_S, altoPuertaS, hastaDondeS, pasoSotano, puertaS, rumboSotano, salaDeS, seguroS, sinAlturaS, tapadoS };
