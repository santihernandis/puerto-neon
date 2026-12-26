/* Saltar como salta la gente. Parado: flexión con los brazos atrás, impulso que los sube, rodillas recogidas y aterrizaje que amortigua.
   Corriendo: se bate con una pierna, la otra rodilla sube, y se cae dando el siguiente paso. */
import { clamp } from '../nucleo/utiles.js';
import { P } from '../nucleo/estado.js';
const mezS = (a, b, k) => a + (b - a) * k, blando = k => k * k * (3 - 2 * k);
/* posturas clave: [muslo, rodilla] de la pierna que va delante y de la que bate, [hombro, codo] del brazo de cada lado, hombros abiertos y tronco */
const CLAVE = {
  flexion: { d: [-.95, 1.6], b: [-.95, 1.6], ad: [.95, -.3], ab: [.95, -.3], az: .12, tor: .5, pie: 0 },
  sube: { d: [.12, .1], b: [.16, .12], ad: [-2.45, -.35], ab: [-2.45, -.35], az: .22, tor: -.05, pie: .75 },
  alto: { d: [-.95, 1.25], b: [-.75, 1.2], ad: [-1.5, -.7], ab: [-1.5, -.7], az: .5, tor: .22, pie: .35 },
  baja: { d: [-.38, .42], b: [-.3, .4], ad: [-.75, -.55], ab: [-.75, -.55], az: .75, tor: .16, pie: .1 },
  bate: { d: [-.85, 1.35], b: [.12, .35], ad: [.6, -1.2], ab: [-.7, -1.4], az: .1, tor: .16, pie: 0 },
  zancada: { d: [-1.3, 1.25], b: [.62, .32], ad: [.75, -1.1], ab: [-1.35, -1.0], az: .2, tor: .1, pie: .6 },
  vuelo: { d: [-1.05, .7], b: [.45, .95], ad: [.3, -.95], ab: [-.85, -.9], az: .5, tor: .12, pie: .4 },
  cae: { d: [-.55, .28], b: [.15, 1.1], ad: [-.1, -.9], ab: [-.35, -.9], az: .5, tor: .18, pie: -.05 },
};
const entre = (a, b, k) => { const o = {}; for (const n in a) o[n] = typeof a[n] === 'number' ? mezS(a[n], b[n], k) : [mezS(a[n][0], b[n][0], k), mezS(a[n][1], b[n][1], k)]; return o; };
const claves = (l, u) => { const i = Math.min(l.length - 2, Math.max(0, Math.floor(u))); return entre(CLAVE[l[i]], CLAVE[l[i + 1]], blando(clamp(u - i, 0, 1))); };
/* estado del salto en P.salto: { fase: 'carga' | 'aire' | 'suelo', t, dur, corre, lado, v0, k } */
function pideSalto(v, luna) {
  const corre = v > 4, f = P.mesh.userData.an ? Math.sin(P.mesh.userData.an.f) : 0;
  P.salto = { fase: 'carga', t: 0, dur: corre ? .07 : .15, corre, lado: f < 0 ? -1 : 1, v0: luna ? 9 : corre ? 6.7 : 7.2, k: 1 };
}
// avanza el salto; devuelve true en el instante de despegar
function pasoSalto(dt, enSuelo, caida) {
  const s = P.salto; if (!s) { if (!enSuelo && P.vy < -3) P.salto = { fase: 'aire', t: 0, corre: P.speed > 4, lado: 1, v0: 7, k: 1, cae: true }; return false; } s.t += dt;
  if (s.fase === 'carga') { if (s.t < s.dur) return false; s.fase = 'aire'; s.t = 0; return true; }
  if (s.fase === 'aire' && enSuelo && s.t > .05) { s.fase = 'suelo'; s.t = 0; s.k = clamp((caida || 6) / 8, .5, 1.5); s.dur = (s.corre ? .16 : .3) * s.k; } else if (s.fase === 'suelo' && s.t >= s.dur) P.salto = null;
  return false;
}
// cuánto frena las piernas cada fase
const frenaSalto = () => { const s = P.salto; return !s || s.fase === 'aire' ? 1 : s.fase === 'carga' ? s.corre ? 1 : .2 : s.corre ? .85 : .35; };
function poseSalto(mesh) {
  const s = P.salto; if (!s) return 0; const u = mesh.userData; let q, w = 1, pisa = false;
  if (s.fase === 'carga') { q = CLAVE[s.corre ? 'bate' : 'flexion']; w = blando(clamp(s.t / s.dur, 0, 1)); pisa = true; }
  else if (s.fase === 'aire') { const e = P.vy > 0 ? 1 - P.vy / s.v0 : 1 + clamp(-P.vy / s.v0, 0, 1); q = s.cae ? CLAVE.baja : s.corre ? claves(['bate', 'zancada', 'vuelo', 'cae'], e * 1.5) : e < .22 ? entre(CLAVE.flexion, CLAVE.sube, blando(e / .22)) : claves(['sube', 'alto', 'baja'], (e - .22) / .89); if (s.cae) w = Math.min(1, s.t * 6); }
  else { const e = s.t / s.dur; q = s.corre ? CLAVE.cae : entre(CLAVE.baja, CLAVE.flexion, Math.min(1, s.k * .75)); w = s.corre ? (1 - e) * .7 : e < .3 ? 1 : blando(1 - (e - .3) / .7); if (!s.corre) { q = entre(q, { ...q, ad: [-.5, -.6], ab: [-.5, -.6], az: .4 }, 1); if (e < .3) q = entre(CLAVE.baja, q, blando(e / .3)); } pisa = true; }
  const D = s.lado < 0 ? ['legL', 'kneeL', 'pieL', 'armL', 'elbL', -1] : ['legR', 'kneeR', 'pieR', 'armR', 'elbR', 1], B = s.lado < 0 ? ['legR', 'kneeR', 'pieR', 'armR', 'elbR', 1] : ['legL', 'kneeL', 'pieL', 'armL', 'elbL', -1]; let bajo = 0;
  for (const [L, p, a] of [[D, q.d, q.ad], [B, q.b, q.ab]]) {
    const m = u[L[0]].rotation.x = mezS(u[L[0]].rotation.x, p[0], w), r = u[L[1]].rotation.x = mezS(u[L[1]].rotation.x, p[1], w); u[L[2]].rotation.x = mezS(u[L[2]].rotation.x, pisa ? -(m + r) : q.pie, w);
    u[L[3]].rotation.x = mezS(u[L[3]].rotation.x, a[0], w); u[L[4]].rotation.x = mezS(u[L[4]].rotation.x, a[1], w); u[L[3]].rotation.z = mezS(u[L[3]].rotation.z, L[5] * q.az, w); bajo = Math.max(bajo, .45 * Math.cos(m) + .42 * Math.cos(m + r));
  }
  u.torso.rotation.x = mezS(u.torso.rotation.x, q.tor, w); if (u.neck) u.neck.rotation.x = mezS(u.neck.rotation.x, -q.tor * .6, w); if (pisa) mesh.position.y -= Math.max(0, .87 - bajo) * w * mesh.scale.y; return w;
}

export { frenaSalto, pasoSalto, pideSalto, poseSalto };
