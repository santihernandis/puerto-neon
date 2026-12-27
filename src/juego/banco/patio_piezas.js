/* Piezas de la zona pública del banco: muebles girados, molduras corridas y asientos. Cada mueble se monta en coordenadas propias
   (u a la derecha, v hacia delante) y cae en los lotes de su sala, así que muchas piezas cuestan un solo dibujo. */
import { P, S, T, cambia, input } from '../../nucleo/estado.js';
import { gfx } from '../../motor/gfx.js';
import { animatePerson } from '../../personajes/persona.js';
import { OX_B } from '../banco_plano.js';
import { patTrozo } from './patio_papel.js';
const PAZ = { geo: {}, m: new THREE.Matrix4(), q: new THREE.Quaternion(), e: new THREE.Euler(), p: new THREE.Vector3(), s: new THREE.Vector3(), asientos: [], sentado: null };
const pzGuarda = (k, f) => PAZ.geo[k] || (PAZ.geo[k] = f()), pzSeg = n => gfx.low ? Math.max(5, Math.round(n * .6)) : n;
const pzCubo = () => pzGuarda('cubo', () => new THREE.BoxGeometry(1, 1, 1));
const pzCil = (n, k = 1) => pzGuarda('cil' + n + '_' + k, () => new THREE.CylinderGeometry(k, 1, 1, pzSeg(n)));
const pzBola = n => pzGuarda('bola' + n, () => new THREE.SphereGeometry(1, pzSeg(n), Math.max(4, pzSeg(n * .7))));
// caja mullida: una esfera llevada hacia el cubo; sirve de cojín, de asiento y de cabeza de sofá
// remache o prisma: ocho caras, para lo que se repite cientos de veces
const pzRombo = () => pzGuarda('rombo', () => { const g = new THREE.OctahedronGeometry(1, 0); g.setIndex([...Array(g.attributes.position.count).keys()]); return g; });
const pzCojin = n => pzGuarda('cojin' + n, () => { const g = new THREE.SphereGeometry(1, pzSeg(n), pzSeg(Math.round(n * .7))), p = g.attributes.position, f = v => Math.sign(v) * Math.pow(Math.abs(v), .36) / 2; for (let i = 0; i < p.count; i++) p.setXYZ(i, f(p.getX(i)), f(p.getY(i)), f(p.getZ(i))); g.computeVertexNormals(); return g; });
// caja con los cantos matados: es lo que hace que la madera y la piedra brillen por el borde
function pzBisel(w, h, d, r) {
  return pzGuarda(['b', w, h, d, r].map(v => typeof v === 'number' ? v.toFixed(3) : v).join(), () => {
    const P_ = [], N = [], U = [], a = [w / 2, h / 2, d / 2], esq = s => [0, 1, 2].map(e => [0, 1, 2].map(i => s[i] * (a[i] - (i === e ? 0 : r)))), tri = (A, B, C) => { const u = B.map((v, i) => v - A[i]), v = C.map((k, i) => k - A[i]); let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const fu = n[0] * (A[0] + B[0] + C[0]) + n[1] * (A[1] + B[1] + C[1]) + n[2] * (A[2] + B[2] + C[2]) < 0; if (fu) { [B, C] = [C, B]; n = n.map(k => -k); } const l = Math.hypot(...n) || 1, m = n.map(Math.abs), e = m[0] > m[1] && m[0] > m[2] ? 0 : m[1] > m[2] ? 1 : 2; for (const q of [A, B, C]) { P_.push(...q); N.push(...n.map(k => k / l)); U.push(e === 0 ? q[2] / d + .5 : q[0] / w + .5, e === 1 ? q[2] / d + .5 : q[1] / h + .5); } };
    const V = {}; for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) V[[x, y, z]] = esq([x, y, z]);
    for (let e = 0; e < 3; e++) { const f = (e + 1) % 3, g = (e + 2) % 3; for (const s of [-1, 1]) { const q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => { const k = []; k[e] = s; k[f] = i; k[g] = j; return V[k][e]; }); tri(q[0], q[1], q[2]); tri(q[0], q[2], q[3]); for (const t of [-1, 1]) { const A = [], B = []; A[e] = B[e] = -1; A[e] = -1; B[e] = 1; A[f] = B[f] = s; A[g] = B[g] = t; tri(V[A][f], V[B][f], V[B][g]); tri(V[A][f], V[B][g], V[A][g]); } } }
    for (const k in V) tri(...V[k]); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P_, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex([...Array(P_.length / 3).keys()]); return g;
  });
}
/* Mueble en (x, z) mirando hacia «a». y: suelo de partida. Todos los métodos toman (u, y, v) del centro de la base de la pieza y admiten { rx, ry, rz } */
function patMueble(K, x, z, a = 0, y0 = 0) {
  const sala = K.sala(x, z).id, sn = Math.sin(a), cs = Math.cos(a), base = new THREE.Matrix4().makeRotationY(a).setPosition(x, y0, z), M = { x, z, a, sala };
  const lote = k => K.OB.lote(sala, k || 'liso'), mat = (u, y, v, sx, sy, sz, o) => { PAZ.e.set(o && o.rx || 0, o && o.ry || 0, o && o.rz || 0, 'YXZ'); PAZ.m.compose(PAZ.p.set(u, y, v), PAZ.q.setFromEuler(PAZ.e), PAZ.s.set(sx, sy, sz)); return PAZ.m.premultiply(base); };
  return Object.assign(M, {
    lote, mundo: (u, v) => [x + u * cs + v * sn, z - u * sn + v * cs],
    c(u, y, v, w, h, d, col, k, o) { lote(k).add(pzCubo(), col, mat(u, y + h / 2, v, w, h, d, o)); return M; },
    b(u, y, v, w, h, d, col, k, r = .012, o) { lote(k).add(gfx.low ? pzCubo() : pzBisel(w, h, d, r), col, gfx.low ? mat(u, y + h / 2, v, w, h, d, o) : mat(u, y + h / 2, v, 1, 1, 1, o)); return M; },
    cil(u, y, v, r, h, col, k, n = 14, r1 = 1, o) { lote(k).add(pzCil(n, r1), col, mat(u, y + h / 2, v, r, h, r, o)); return M; },
    // cilindro tumbado o girado: aquí (u, y, v) es su centro
    eje(u, y, v, r, h, col, k, n = 14, o, r1 = 1) { lote(k).add(pzCil(n, r1), col, mat(u, y, v, r, h, r, o)); return M; },
    bola(u, y, v, a_, b_, c_, col, k, n = 10, o) { lote(k).add(pzBola(n), col, mat(u, y, v, a_, b_, c_, o)); return M; },
    rombo(u, y, v, a_, b_, c_, col, k, o) { lote(k).add(pzRombo(), col, mat(u, y, v, a_, b_, c_, o)); return M; },
    cojin(u, y, v, w, h, d, col, k, n = 14, o) { lote(k).add(pzCojin(n), col, mat(u, y + h / 2, v, w, h, d, o)); return M; },
    geo(q, col, k, u = 0, y = 0, v = 0, o) { lote(k).add(q, col, mat(u, y, v, 1, 1, 1, o)); return M; },
    torno(u, y, v, perfil, col, k, n = 16) { return M.geo(pzGuarda('t' + perfil.join('_') + n, () => { const q = new THREE.LatheGeometry(perfil.map(p => new THREE.Vector2(p[0], p[1])), pzSeg(n)); return q; }), col, k, u, y, v); },
    aro(u, y, v, R, r, col, k, o, n = 20) { return M.geo(pzGuarda('aro' + R + '_' + r + n, () => new THREE.TorusGeometry(R, r, r < .025 || gfx.low ? 4 : 5, pzSeg(n))), col, k, u, y, v, o); },
    tubo(pts, r, col, k, n = 10, m = 5) { return M.geo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), pzSeg(n), r, m, false), col, k); },
    luz: (u, y, v, w, h, d, col, o) => M.c(u, y, v, w, h, d, col, 'luz', o),
    // dibujo del pliego: derecho en vertical (mira hacia delante) o tumbado sobre una mesa; sin alto, sale de sus proporciones
    lam(n, u, y, v, w, h, o = {}) { const t = patTrozo(n), H = h || w * t.h / t.w, m = mat(u, y, v, 1, 1, 1, o), f = (i, j) => { PAZ.p.set(i * w / 2, j * H / 2, 0).applyMatrix4(m); return PAZ.p.toArray(); }; lote(o.k || t.mat).quad(f(-1, -1), f(1, -1), f(1, 1), f(-1, 1), t.uv, o.col || '#ffffff'); return M; },
    hoja(n, u, y, v, w, ry = 0, h) { return M.lam(n, u, y, v, w, h, { rx: -Math.PI / 2, ry }); },
    solido(w, d, h, u = 0, v = 0) { const [X, Z] = M.mundo(u, v), q = Math.abs(sn) > .7; K.solido(X, Z, q ? d : w, q ? w : d, h); return M; },
    foco(u, y, v, c, i, al) { const [X, Z] = M.mundo(u, v); K.foco(X, y0 + y, Z, c, i, al ? { al } : undefined); return M; },
    asiento(u, v, giro = 0, alto = .42, o) { const [X, Z] = M.mundo(u, v); PAZ.asientos.push(Object.assign({ x: X, z: Z, a: a + giro, alto }, o)); return M; },
  });
}
/* Moldura cerrada sobre un rectángulo: f(u, v, d) da el punto; perfil: [[hacia dentro, relieve], …] de fuera a dentro. Vale para cornisas, casetones, vigas y marcos */
function patMoldura(L, f, w, h, perfil, col) {
  const o = f(0, 0, 0), e = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map(k => f(...k).map((v, i) => v - o[i])), dt = e[2][0] * (e[0][1] * e[1][2] - e[0][2] * e[1][1]) + e[2][1] * (e[0][2] * e[1][0] - e[0][0] * e[1][2]) + e[2][2] * (e[0][0] * e[1][1] - e[0][1] * e[1][0]);
  const R = ([i, d]) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => f(a * (w / 2 - i), b * (h / 2 - i), d));
  for (let n = 1; n < perfil.length; n++) { const A = R(perfil[n - 1]), B = R(perfil[n]), c = Array.isArray(col) ? col[(n - 1) % col.length] : col; if (!c) continue; for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, l = (i % 2 ? h : w) / 1.2, uv = [[0, 0], [l, 0], [l, .3], [0, .3]]; if (dt > 0) L.quad(A[i], A[j], B[j], B[i], uv, c); else L.quad(A[j], A[i], B[i], B[j], uv, c); } }
}
const patPlano = (y, x, z) => (u, v, d) => [x + u, y - d, z + v];      // techos: d baja
const patMuro = (x, y, z, a) => { const s = Math.sin(a), c = Math.cos(a); return (u, v, d) => [x + u * c + d * s, y + v, z - u * s + d * c]; };      // paredes: d sale de la pared
// moldura recta de pared: de «a» a «b» metros a lo largo, con el perfil [saliente, altura]
function patFilete(K, x, z, a, w, perfil, col, k) {
  const L = K.lote(x + Math.sin(a) * .3, z + Math.cos(a) * .3, k || 'liso'), f = patMuro(x, 0, z, a); for (let i = 1; i < perfil.length; i++) { const [d0, y0] = perfil[i - 1], [d1, y1] = perfil[i], c = Array.isArray(col) ? col[(i - 1) % col.length] : col; if (!c) continue; L.quad(f(-w / 2, y0, d0), f(w / 2, y0, d0), f(w / 2, y1, d1), f(-w / 2, y1, d1), [[0, 0], [w, 0], [w, .3], [0, .3]], c); for (const s of [-1, 1]) { const A = f(s * w / 2, y0, 0), B = f(s * w / 2, y0, d0), C = f(s * w / 2, y1, d1), D = f(s * w / 2, y1, 0), uv = [[0, 0], [.1, 0], [.1, .1], [0, .1]]; if (s > 0) L.quad(B, A, D, C, uv, c); else L.quad(A, B, C, D, uv, c); } }
}
// marco dorado con su cuadro; w y h, de la tela
function patCuadro(K, n, x, y, z, a, w, h, o = {}) {
  const s = Math.sin(a), c = Math.cos(a), g = o.g || .13, L = K.lote(x + s * .3, z + c * .3, o.k || 'metal'), f = patMuro(x, y, z, a), M = patMueble(K, x + s * .3, z + c * .3, a);
  patMoldura(L, f, w + g * 2, h + g * 2, [[0, 0], [0, .05], [g * .25, .085], [g * .45, .07], [g * .7, .045], [g, .03]], o.col || ['#8f6a24', '#d9b45a', '#a57c2e', '#c9a24a', '#7a5a20']); M.lam(n, 0, y, -.3 + .032, w, h);
  if (o.placa) M.b(0, y - h / 2 - g - .16, -.3 + .01, Math.min(.5, w * .4), .1, .02, '#c9a24a', 'metal', .004).lam(o.placa, 0, y - h / 2 - g - .11, -.278, Math.min(.46, w * .37), .075);
  if (o.luz) { M.tubo([[0, y + h / 2 + g, -.28], [0, y + h / 2 + g + .16, -.2], [0, y + h / 2 + g + .12, -.02]], .012, '#c9a24a', 'metal', 6, 4).c(0, y + h / 2 + g + .08, 0, w * .4, .05, .07, '#a57c2e', 'metal').luz(0, y + h / 2 + g + .07, 0, w * .36, .01, .05, '#ffe9bd'); M.foco(0, y + h / 2 - .1, .2, '#ffdc9a', o.luz, 3.4); }
}
/* ---------- muebles que se repiten ---------- */
const PT_NOGAL = '#6b4226', PT_CAOBA = '#5a2c1c', PT_ORO = '#c9a24a', PT_LATON = '#d0ab56', PT_VERDE = '#1f4a3c';
function patPlanta(K, x, z, h = 1.9, tiesto = '#2b5145') {
  const M = patMueble(K, x, z, K.r() * 6), n = gfx.low ? 7 : 13; M.torno(0, 0, 0, [[0, 0], [.2, 0], [.24, .04], [.2, .1], [.29, .34], [.33, .5], [.35, .52], [.31, .52], [.29, .47], [0, .47]], tiesto, 'pa_marmol', 13).aro(0, .5, 0, .325, .014, PT_ORO, 'metal', { rx: Math.PI / 2 }, 13);
  for (let i = 0; i < 4; i++) M.cil((i % 2 - .5) * .07, .44, ((i >> 1) - .5) * .07, .016, h * .5, '#6b4a2b', 'liso', 5, .6, { rx: (i - 1.5) * .06, rz: (i % 3 - 1) * .08 });
  for (let i = 0; i < n; i++) { const a = i * 2.4, t = i / n, l = .55 + .28 * Math.sin(i * 7), y = .62 + t * h * .42, s = Math.sin(a), c = Math.cos(a), e = 1.05 - t * .75, L = M.lote('pa_hojas'), p = [], w = .085; for (let k = 0; k <= 4; k++) { const q = k / 4, r = .04 + l * Math.sin(q * 1.5) * (.55 + .45 * (1 - t)), Y = y + l * e * 1.35 * Math.sin(q * 1.9) * .9; p.push([x + s * r, Y, z + c * r, w * Math.sin(.35 + q * 2.75)]); } for (let k = 0; k < 4; k++) { const [A, B] = [p[k], p[k + 1]]; L.quad([A[0] - c * A[3], A[1] - .02, A[2] + s * A[3]], [A[0] + c * A[3], A[1] - .02, A[2] - s * A[3]], [B[0] + c * B[3], B[1] - .02, B[2] - s * B[3]], [B[0] - c * B[3], B[1] - .02, B[2] + s * B[3]], [[0, 0], [1, 0], [1, 1], [0, 1]], ['#3f7a40', '#2f6238', '#5a9048', '#37703f'][(i + (k > 2)) % 4]); } }
  K.solido(x, z, .6, .6, 1.4);
}
// sofá capitoné: n plazas, mirando hacia «a»
function patSofa(K, x, z, a, n = 3, col = '#5e1f27') {
  const M = patMueble(K, x, z, a), w = n * .62 + .3, osc = '#3a1217', L = 'pa_cuero'; M.b(0, .1, 0, w - .06, .16, .78, osc, L, .03);
  for (const s of [-1, 1]) for (const v of [-.32, .32]) M.torno(s * (w / 2 - .12), 0, v, [[0, 0], [.022, 0], [.035, .05], [.028, .1], [0, .1]], PT_ORO, 'metal', 8);
  for (let i = 0; i < n; i++) M.cojin((i - (n - 1) / 2) * .62, .24, .06, .63, .2, .66, col, L, 12);
  M.cojin(0, .34, -.33, w - .16, .56, .2, col, L, 14, { rx: -.12 }).eje(0, .88, -.38, .085, w - .12, col, L, 12, { rz: Math.PI / 2 });
  for (const s of [-1, 1]) { M.cojin(s * (w / 2 - .09), .14, 0, .2, .5, .8, col, L, 12).eje(s * (w / 2 - .09), .62, 0, .115, .8, col, L, 14, { rx: Math.PI / 2 }).eje(s * (w / 2 - .09), .62, .405, .095, .02, osc, L, 14, { rx: Math.PI / 2 }); }
  if (!gfx.low) for (let i = 0; i < n * 4; i++) for (let j = 0; j < 3; j++) { const u = ((i + (j % 2) * .5 + .25) / (n * 4) - .5) * (w - .34); M.rombo(u, .46 + j * .13, -.232 - j * .017, .018, .018, .012, PT_ORO, 'metal'); } else for (let i = 0; i < n * 2; i++) M.c(((i + .5) / (n * 2) - .5) * (w - .4), .6, -.24, .02, .02, .02, PT_ORO, 'metal');
  M.solido(w, .84, .8); for (let i = 0; i < n; i++) M.asiento((i - (n - 1) / 2) * .62, .1, 0, .42); return M;
}
function patSilla(K, x, z, a, col = '#2f5d50', o = {}) {      // silla de confidente, con brazos y respaldo tapizado
  const M = patMueble(K, x, z, a), m = o.m || PT_NOGAL; for (const s of [-1, 1]) { M.b(s * .24, 0, .2, .045, .62, .045, m, 'pa_nogal').c(s * .24, 0, -.2, .045, .95, .045, m, 'pa_nogal', { rx: -.08 }).b(s * .24, .62, .01, .06, .035, .46, m, 'pa_nogal', .01); } for (const v of [-.2, .2]) M.c(0, .34, v, .46, .06, .035, m, 'pa_nogal'); M.cojin(0, .37, .01, .5, .1, .48, col, 'pa_cuero', 12).cojin(0, .5, -.235, .44, .42, .08, col, 'pa_cuero', 12, { rx: -.1 }).b(0, .93, -.275, .5, .06, .05, m, 'pa_nogal', .015, { rx: -.1 });
  if (!o.libre) K.solido(x, z, .5, .5, .8); if (o.asiento !== false) M.asiento(0, .03); return M;
}
// silla giratoria de oficina; alto: el del asiento (0,72 para las cajas, con aro para los pies)
function patGiratoria(K, x, z, a, alto = .42, col = '#22282c') {
  const M = patMueble(K, x, z, a); for (let i = 0; i < 5; i++) { const g = i * 1.2566 + .3; M.c(Math.sin(g) * .14, .06, Math.cos(g) * .14, .045, .035, .29, '#3a4044', 'metal', { ry: g }).bola(Math.sin(g) * .28, .035, Math.cos(g) * .28, .035, .035, .035, '#15181a', 'liso', 6); }
  M.cil(0, .07, 0, .03, alto - .1, '#9aa2a6', 'metal', 8).cojin(0, alto - .06, 0, .5, .1, .48, col, 'pa_cuero', 12).cojin(0, alto + .12, -.25, .44, .46, .08, col, 'pa_cuero', 12, { rx: -.1 }).c(0, alto - .03, -.24, .07, .24, .03, '#3a4044', 'metal'); if (alto > .6) M.aro(0, .3, 0, .22, .012, '#b9c0c3', 'metal', { rx: Math.PI / 2 }).c(0, .295, 0, .44, .012, .02, '#b9c0c3', 'metal'); else for (const s of [-1, 1]) M.c(s * .27, alto + .14, -.02, .05, .03, .28, '#22282c').c(s * .27, alto - .02, -.06, .03, .18, .04, '#3a4044', 'metal'); return M;
}
// ordenador: la pantalla mira hacia el lado de quien trabaja (v positivo)
function patOrdenador(M, u, y, v, giro, pantalla) {
  const o = { ry: giro }, s = Math.sin(giro), c = Math.cos(giro), q = (a, b) => [u + a * c + b * s, v - a * s + b * c]; let p = q(0, 0); M.b(p[0], y, p[1], .24, .015, .17, '#2b3035', 'liso', .004, o); p = q(0, -.03); M.c(p[0], y, p[1], .05, .16, .03, '#2b3035', 'metal', o); p = q(0, 0); M.b(p[0], y + .13, p[1], .54, .34, .035, '#1d2225', 'liso', .008, o); p = q(0, .019); M.lam(pantalla, p[0], y + .305, p[1], .5, .3, { ry: giro, k: 'pa_brilla' }); p = q(0, .27); M.b(p[0], y, p[1], .42, .018, .14, '#30363a', 'liso', .004, o); M.lam('teclado', p[0], y + .0195, p[1], .4, .125, { rx: -Math.PI / 2, ry: giro }); p = q(.29, .27); M.cojin(p[0], y, p[1], .06, .03, .1, '#22272a', 'liso', 8, o);
}
// lámpara de banquero: pie de latón y tulipa verde
function patLampara(M, u, y, v, giro = 0, i = 1.6) {
  const c = Math.cos(giro), s = Math.sin(giro); M.torno(u, y, v, [[0, 0], [.085, 0], [.088, .015], [.05, .03], [.02, .045], [.013, .06], [.013, .3], [0, .31]], PT_LATON, 'metal', 12).geo(pzGuarda('tulipa', () => { const g = new THREE.CylinderGeometry(.055, .085, .3, pzSeg(12), 1, true, Math.PI / 2 - .2, Math.PI + .4); g.rotateZ(Math.PI / 2); g.rotateX(Math.PI / 2); return g; }), '#1f7a52', 'pa_tulipa', u + s * .03, y + .31, v + c * .03, { ry: giro }).eje(u + s * .03, y + .31, v + c * .03, .018, .22, '#fff0c4', 'luz', 8, { ry: giro, rz: Math.PI / 2 }).c(u + c * .06, y + .2, v - s * .06, .004, .09, .004, PT_LATON, 'metal'); if (i) M.foco(u + s * .1, y + .32, v + c * .1, '#ffe2a6', i, 3.2);
}
const patTaza = (M, u, y, v, col = '#e9e4d8') => M.torno(u, y, v, [[0, 0], [.03, 0], [.036, .01], [.038, .085], [.034, .085], [.032, .075]], col, 'liso', 10).cil(u, y + .07, v, .033, .002, '#3b2416', 'liso', 10).aro(u + .045, y + .045, v, .022, .006, col, 'liso', 0, 10);
const patFajo = (M, u, y, v, giro = 0, n = 'billete1') => M.b(u, y, v, .15, .025, .075, '#e6e2d2', 'liso', .002, { ry: giro }).hoja(n, u, y + .0262, v, .148, giro, .073).c(u, y - .0005, v, .03, .0275, .077, '#f3eee0', 'liso', { ry: giro });
function patCarpetas(M, u, y, v, n, giro = 0) { for (let i = 0; i < n; i++) M.b(u + (i % 2) * .012, y + i * .017, v - (i % 3) * .008, .24, .015, .32, ['#c98a4b', '#7a2f35', '#2f5d50', '#d8b35a', '#3d5a78'][(i * 3 + n) % 5], 'liso', .003, { ry: giro + (i % 3 - 1) * .07 }); }
// boli encadenado a su peana, como si valiera algo
function patPluma(M, u, y, v) { M.torno(u, y, v, [[0, 0], [.045, 0], [.045, .012], [.02, .02], [.014, .05], [0, .05]], PT_LATON, 'metal', 10).cil(u + .02, y + .03, v + .01, .005, .14, '#1c2a44', 'liso', 6, .7, { rz: -.5, rx: .2 }); const p = []; for (let i = 0; i < 7; i++) p.push([u - .02 - i * .022, y + .012 + Math.abs(Math.sin(i * 1.4)) * .012 * (i < 6), v + Math.sin(i * 1.1) * .03]); M.tubo(p, .0035, '#b9bfc2', 'metal', 12, 4); }
function patImpresos(M, u, y, v, nombres, giro = 0) { nombres.forEach((n, i) => { const x = u + (i - (nombres.length - 1) / 2) * .27; M.b(x, y, v, .25, .012 + .05, .02, PT_NOGAL, 'pa_nogal', .003).c(x, y, v + .1, .25, .012, .19, PT_NOGAL, 'pa_nogal').c(x, y + .012, v + .1, .21, .03 - (i % 3) * .008, .15, '#efe9da').hoja(n, x, y + .0435 - (i % 3) * .008, v + .1, .21, giro, .15); }); }
// ventana alta a la calle con cortinas; w y h, del hueco; y: el alféizar. Mira hacia «a»
function patVentana(K, x, z, a, w, h, y, o = {}) {
  const M = patMueble(K, x + Math.sin(a) * .3, z + Math.cos(a) * .3, a), m = o.m || '#e9e2d0', L = M.lote('liso'), f = patMuro(x, y + h / 2, z, a); M.lote('pa_calle').quad(f(-w / 2, -h / 2, .02), f(w / 2, -h / 2, .02), f(w / 2, h / 2, .02), f(-w / 2, h / 2, .02), [[0, 0], [1, 0], [1, 1], [0, 1]], '#ffffff');
  patMoldura(L, f, w + .36, h + .36, [[0, 0], [0, .1], [.05, .14], [.12, .14], [.15, .08], [.2, .06], [.2, .02]], m); M.c(0, y, -.24, .07, h, .05, m); for (const t of [.36, .7]) M.c(0, y + h * t, -.24, w, .05, .05, m); for (const s of [-1, 1]) M.c(s * w / 4, y, -.25, .03, h, .03, m); M.b(0, y - .26, -.16, w + .6, .08, .28, '#ddd6c6', 'pa_marmol', .02);
  if (o.cortina !== 0) { const c = o.cortina || '#6a2530', alto = y + h + .3, b = o.largo ? .04 : y - .3, n = gfx.low ? 6 : 10, C = M.lote('pa_tela'); for (const s of [-1, 1]) { const u0 = s * (w / 2 + .32), an = .62; let q = null; for (let i = 0; i <= n; i++) { const u = u0 - s * an * i / n, d = .19 + .055 * Math.sin(i * 2.1), v = i % 2 ? .82 : 1, t = b + (alto - b) * .42, U = u0 + (u - u0) * .5; const p = [f(u, alto - y - h / 2, d), f(U, t - y - h / 2, d), f(u0 + (u - u0) * .72, b - y - h / 2, d), v]; if (q) for (let k = 0; k < 2; k++) { const A = [q[k + 1], p[k + 1], p[k], q[k]], uv = [[0, 0], [1, 0], [1, 1], [0, 1]], sh = [q[3], p[3], p[3], q[3]]; if (s > 0) A.reverse(); C.quad(...A, uv, c, s > 0 ? [q[3], p[3], p[3], q[3]] : sh); } q = p; } M.b(s * (w / 2 + .2), b + (alto - b) * .42 - .04, -.1, .3, .07, .16, PT_ORO, 'metal', .02); }
    M.b(0, alto - .02, -.12, w + 1.1, .3, .24, c, 'pa_tela', .03).b(0, alto - .05, -.11, w + 1.14, .05, .27, PT_ORO, 'metal', .01); }
  if (o.dia !== 0) K.foco(x + Math.sin(a) * .5, y + h * .55, z + Math.cos(a) * .5, '', o.dia || 9, { dia: true, al: 9 });
}
// araña de cristal y latón; y: altura del plato; R: radio del aro; cuelga del techo «tope»
function patArana(K, x, z, y, R, n, tope, i, al) {
  const M = patMueble(K, x, z, 0), pris = pzRombo(), dos = gfx.low ? 2 : 1;
  M.cil(0, y + R * .9, 0, .012, tope - y - R * .9, PT_LATON, 'metal', 6).torno(0, tope - .14, 0, [[0, 0], [.03, 0], [.12, .06], [.2, .14]], PT_LATON, 'metal', 14);
  M.torno(0, y - R * .32, 0, [[0, 0], [.05 * R, .02], [.09 * R, .1 * R], [.05 * R, .2 * R], [.13 * R, .3 * R], [.2 * R, .36 * R], [.07 * R, .46 * R], [.05 * R, .7 * R], [.11 * R, .82 * R], [.05 * R, .92 * R], [.03, 1.25 * R]], PT_LATON, 'metal', 14);
  M.aro(0, y, 0, R, .022, PT_LATON, 'metal', { rx: Math.PI / 2 }, 28).aro(0, y + R * .6, 0, R * .48, .018, PT_LATON, 'metal', { rx: Math.PI / 2 }, 22);
  for (const [r, h, m, k] of [[R, y, n, 1], [R * .48, y + R * .6, Math.round(n / 2), .8]]) for (let j = 0; j < m; j++) { const a = j * Math.PI * 2 / m, s = Math.sin(a), c = Math.cos(a); if (k === 1 && j % 2 === 0) M.tubo([[s * R * .06, y + R * .1, c * R * .06], [s * R * .4, y - R * .16, c * R * .4], [s * R * .8, y - R * .1, c * R * .8], [s * R, y, c * R]], .013, PT_LATON, 'metal', 6, 3); M.torno(s * r, h, c * r, [[0, 0], [.02, 0], [.055 * k, .035], [.05 * k, .04], [.014, .03]], PT_LATON, 'metal', 6).cil(s * r, h + .03, c * r, .013, .1 * k, '#f4ecd6', 'liso', 5).bola(s * r, h + .165 * k, c * r, .022, .045, .022, '#ffe9b4', 'luz', 5); if (j % dos === 0) cristal(s * r, h - .07, c * r, .028); }
  function cristal(u, h, v, s) { const g = pzGuarda('pr' + s, () => { const q = pris.clone(); q.scale(s * .6, s * 1.7, s * .6); return q; }); M.geo(g, '#f2fafc', 'pa_cristal', u, h, v); }
  const col = (r0, h0, r1, h1, m, k) => { for (let j = 0; j < m; j++) { const a = j * Math.PI * 2 / m; for (let q = 1; q < k; q++) { const t = q / k, r = r0 + (r1 - r0) * t, h = h0 + (h1 - h0) * t - Math.sin(t * Math.PI) * R * .12; cristal(Math.sin(a) * r, h, Math.cos(a) * r, .02); } } }; if (!gfx.low) { col(R * .48, y + R * .58, R, y, n, 6); col(.06, y + R * .95, R * .48, y + R * .6, Math.round(n / 2), 5); col(R * .92, y - .04, R * .1, y - R * .3, Math.round(n / 2), 6); } cristal(0, y - R * .32 - .09, 0, .06);
  K.foco(x, y + .1, z, '#ffd99a', i, { al });
}
// aplique de pared con dos tulipas
function patAplique(K, x, y, z, a, i = 3) { const s = Math.sin(a), c = Math.cos(a), M = patMueble(K, x + s * .3, z + c * .3, a); M.b(0, y - .2, -.29, .14, .4, .03, PT_LATON, 'metal', .01); for (const e of [-1, 1]) M.tubo([[0, y - .05, -.27], [e * .1, y - .12, -.18], [e * .17, y - .02, -.14]], .011, PT_LATON, 'metal', 6, 4).torno(e * .17, y - .02, -.14, [[0, 0], [.03, .01], [.07, .09], [.085, .17]], '#fff0c9', 'luz', 10); if (i) K.foco(x + s * .35, y + .1, z + c * .35, '#ffd592', i, { al: 5 }); }
// estantería llena: lomos dibujados en tiras y algún tomo suelto; mira hacia «a»
function patLibreria(K, x, z, a, w, h, o = {}) {
  const M = patMueble(K, x, z, a), col = o.col || PT_NOGAL, d = .36, n = Math.round((h - .75) / .4), m = Math.max(1, Math.round(w / 1.1)); M.b(0, 0, 0, w, .72, d + .08, col, 'pa_nogal', .015); for (let i = 0; i < m; i++) { const u = (i + .5 - m / 2) * w / m; patMoldura(M.lote('pa_nogal'), (p, q, r) => { const [X, Z] = M.mundo(u + p, d / 2 + .04 + r); return [X, .37 + q, Z]; }, w / m - .08, .56, [[0, 0], [.02, .02], [.05, .02], [.07, .004], [.12, .004], [.16, .016], [.16, .016]], col); M.bola(u + w / m / 2 - .09, .4, d / 2 + .07, .014, .014, .014, PT_ORO, 'metal', 6); }
  M.c(0, .72, -d / 2 + .01, w, h - .72, .02, '#3a2416', 'pa_nogal'); for (let i = 0; i <= m; i++) M.b((i - m / 2) * (w - .05) / m, .72, 0, .05, h - .72, d, col, 'pa_nogal', .008); for (let j = 1; j <= n; j++) M.c(0, .72 + (h - .72) * j / n - .03, 0, w, .03, d - .02, col, 'pa_nogal'); M.b(0, h, .02, w + .1, .1, d + .1, col, 'pa_nogal', .02).c(0, h - .02, d / 2 + .01, w + .02, .02, .02, PT_ORO, 'metal');
  for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) { const u = (i + .5 - m / 2) * w / m, W = w / m - .08, y = .72 + (h - .72) * j / n + .001, H = (h - .72) / n - .08; if (o.hueco && (i * 5 + j * 3) % o.hueco === 0) { patCarpetas(M, u - W * .22, y, .02, 5); M.torno(u + W * .24, y, 0, [[0, 0], [.05, 0], [.08, .08], [.05, .17], [.03, .2], [.045, .23]], ['#2f5d6a', '#7a3a2a', '#c9b48a'][(i + j) % 3], 'pa_marmol', 12); continue; } M.c(u, y, -.02, W, H, d - .12, '#2a1a12').lam((o.tomos || 'lomos') + (1 + (i * 2 + j) % 3), u, y + H / 2, d / 2 - .078, W, H); }
  M.solido(w, d + .08, h); return M;
}
// alfombra con cenefa: t es el dibujo del pliego de alfombras (0 a 2)
function patAlfombra(K, x, z, w, d, t = 0, giro) { const L = K.lote(x, z, 'pa_alfombra'), y = .012 + t * .002, a = t / 3, b = (t + 1) / 3, uv = giro ? [[1, a], [1, b], [0, b], [0, a]] : [[0, a], [1, a], [1, b], [0, b]]; L.quad([x - w / 2, y, z + d / 2], [x + w / 2, y, z + d / 2], [x + w / 2, y, z - d / 2], [x - w / 2, y, z - d / 2], uv, '#ffffff'); if (!gfx.low) { const F = K.lote(x, z, 'liso'), l = giro ? w : d; for (let i = 0, n = Math.round(l / .09); i < n; i++) for (const s of [-1, 1]) { const o = (i + .5) / n * l - l / 2; if (giro) F.box(x + o, .006, z + s * (d / 2 + .04), .025, .006, .08, '#e6d9b8'); else F.box(x + s * (w / 2 + .04), .006, z + o, .08, .006, .025, '#e6d9b8'); } } }
/* ---------- sentarse ---------- */
const patLibre = (gente, s) => !gente.some(p => p.room === P.inside && Math.hypot(p.x - OX_B - s.x, p.z - s.z) < .5);
function patSienta(s, alLevantar) {
  const x = OX_B + s.x, z = s.z, a = s.a, baja = .82 - s.alto; let t = 0, sale = 0, y0 = P.y; PAZ.sentado = s; P.run = false; P.speed = 0; P.vx = P.vz = 0; cambia.camYaw(a + .6);
  P.ocio = dt => {
    if (P.stun > 0 || P.dead || Math.hypot(P.x - x, P.z - z) > 3 && t || !P.inside) { PAZ.sentado = null; return false; } t += dt; if (t > .5 && Math.hypot(input.x, input.y) > .3) { if ((sale += dt) > .12) { patLevanta(alLevantar); return false; } } else sale = 0;
    P.x = P.mx = x; P.z = P.mz = z; P.y = y0 = 0; P.a = a; P.speed = 0; if (P.gun) P.gun.visible = false; if (S.hp < 100) S.hp = Math.min(100, S.hp + dt * 2.5); const q = P.mesh, u = q.userData, k = Math.min(1, t * 3), w = Math.sin(t * .7); animatePerson(q, T, 0, false); q.visible = true; q.position.set(x, -baja * k, z); q.rotation.set(-.08 * k, a, 0, 'YXZ'); u.legL.rotation.x = -1.45 * k; u.legR.rotation.x = -1.4 * k; u.kneeL.rotation.x = 1.42 * k; u.kneeR.rotation.x = 1.34 * k; u.armL.rotation.x = u.armR.rotation.x = (-.5 + w * .02) * k; u.elbL.rotation.x = u.elbR.rotation.x = -.6 * k; if (u.neck) u.neck.rotation.y = Math.sin(t * .4) * .45; return true;
  };
}
function patLevanta(luego) { const s = PAZ.sentado; PAZ.sentado = null; P.ocio = null; if (P.gun) P.gun.visible = true; if (!s) return; if (P.mesh.userData.neck) P.mesh.userData.neck.rotation.y = 0; const d = s.sale || .75; P.x = P.mx = OX_B + s.x + Math.sin(s.a + (s.lado || 0)) * d; P.z = P.mz = s.z + Math.cos(s.a + (s.lado || 0)) * d; P.y = P.vy = 0; if (luego) luego(); }

export { PAZ, PT_CAOBA, PT_LATON, PT_NOGAL, PT_ORO, PT_VERDE, patAlfombra, patAplique, patArana, patCarpetas, patCuadro, patFajo, patFilete, patGiratoria, patImpresos, patLampara, patLevanta, patLibre, patLibreria, patMoldura, patMueble, patMuro, patOrdenador, patPlano, patPlanta, patPluma, patSienta, patSilla, patSofa, patTaza, patVentana, pzGuarda, pzSeg };
