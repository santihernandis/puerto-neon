/* Puerta del Sol peatonal: explanada de granito, dos fuentes, el acceso acristalado al metro, bancos, farolas y el quiosco de flores.
   Diseños propios. Todo se escribe en coordenadas del plano; las piezas, en metros del mundo (k = PZK). */
import { ESC, alPlano, enX, enZ } from '../nucleo/plano.js';
import { escucha } from '../nucleo/eventos.js';
import { Batch, M, gfx, lin, std, waterNormal } from '../motor/gfx.js';
import { lampSpots } from '../motor/luces.js';
import { matSuelo } from '../motor/pavimentos.js';
import { corta } from './calzada.js';
import { addSolid, city } from './world.js';
import { chorros, en } from './jardin.js';
import { lotes, ponObra } from './sol.js';
const PZK = 1 / ESC, PZ_EJE = { x: -6, z: -8 };
const PZ_FUENTES = [[PZ_EJE.x - 15, PZ_EJE.z], [PZ_EJE.x + 15, PZ_EJE.z]], PZ_METRO = [22, -13];
const PZ_FAROLAS = [[-31, 4], [-13, 4], [2, 4], [31, 6], [-31, -21], [-13, -21], [2, -21], [17, -21]];
const PZ_BANCOS = [[-22, -20, 0], [-4, -20, 0], [10, -20, 0], [-6, 3.5, 0], [-31, -15, Math.PI / 2], [33, -9, Math.PI / 2]];
const PZ_SUELO = [[-38, 13.4], [-40, -4], [-36, -22], [-8, -27.5], [12, -27], [30, -21], [39, -7], [36, 10], [20, 13.4]];
const PZ_GOTAS = { m: [] };
// ¿está este punto del mundo dentro de la plaza? (ahí no se ponen las farolas de calle)
const pzDentro = (x, z) => { const [a, b] = alPlano(x, z); return a > -40 && a < 38 && b > -26 && b < 14; };

/* ---------- suelo ---------- */
function pzSuelo() {
  const B = new Batch(), m = 2.4 * PZK;
  const losa = (pol, y, col, luz) => {
    for (let k = 1; k < pol.length - 1; k++) {
      const t = [pol[0], pol[k + 1], pol[k]], a = (t[1][0] - t[0][0]) * (t[2][1] - t[0][1]) - (t[2][0] - t[0][0]) * (t[1][1] - t[0][1]); if (a > 0) t.reverse();
      const c = lin(col); for (const [x, z] of t) { B.p.push(x, y, z); B.n.push(0, 1, 0); B.u.push(x / m, z / m); B.c.push(c.r * luz, c.g * luz, c.b * luz); }
    }
  };
  // el fondo, en cuadros para que el relieve y el recorte por distancia trabajen con piezas pequeñas
  for (let x = -40; x < 40; x += 10) for (let z = -30; z < 14; z += 10) {
    let q = [[x, z], [x + 10, z], [x + 10, z + 10], [x, z + 10]];
    for (let i = 0; i < PZ_SUELO.length && q.length > 2; i++) { const a = PZ_SUELO[i], e = PZ_SUELO[(i + 1) % PZ_SUELO.length]; q = corta(q, v => (v[0] - a[0]) * (e[1] - a[1]) - (v[1] - a[1]) * (e[0] - a[0]))[0]; }
    // el fondo se abre sobre la boca del metro, que dibuja sus peldaños a ras de suelo
    const [mx, mz] = PZ_METRO, a = 1.3 * PZK, b = 1.82 * PZK;
    for (const f of [v => v[0] - (mx - a), v => (mx + a) - v[0], v => v[1] - (mz - b), v => (mz + b) - v[1]]) { if (q.length < 3) break; const [fuera, dentro] = corta(q, f); if (fuera.length > 2) losa(fuera, .04, '#f4f0ea', 1.12); q = dentro; }
  }
  const franja = (x0, x1, z0, z1) => losa([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], .046, '#b7b0a8', 1);
  for (let x = PZ_EJE.x - 30; x <= PZ_EJE.x + 30; x += 7.5) if (Math.abs(Math.abs(x - PZ_EJE.x) - 15) > 1 && Math.abs(x - PZ_METRO[0]) > 2) franja(x - .2, x + .2, -19, 2);
  franja(-35, 33, -19.4, -18.8); franja(-35, 33, 1.8, 2.4);
  // cerco oscuro alrededor de cada fuente y del jinete
  const cerco = (cx, cz, r0, r1, col) => { const n = gfx.low ? 20 : 32; for (let i = 0; i < n; i++) { const P = (r, k) => [cx + Math.cos(k / n * 6.2832) * r, cz + Math.sin(k / n * 6.2832) * r]; losa([P(r0, i), P(r1, i), P(r1, i + 1), P(r0, i + 1)], .052, col, 1); } };
  for (const [x, z] of PZ_FUENTES) { cerco(x, z, 0, 5.2, '#d8d2c9'); cerco(x, z, 4.6, 5.2, '#a59e96'); }
  cerco(PZ_EJE.x, PZ_EJE.z, 0, 4.2, '#d8d2c9'); cerco(PZ_EJE.x, PZ_EJE.z, 3.6, 4.2, '#a59e96');
  const g = B.mesh(matSuelo('granito', { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), false); g.name = 'suelo_sol'; city.add(g);
}

/* ---------- las dos fuentes ---------- */
function pzFuentes(B, agua) {
  const n = gfx.low ? 20 : 36, R = 4.2;
  for (const [x, z] of PZ_FUENTES) {
    const f = en(B.pi, x, z, 0, 0, PZK);
    // vaso de granito: zócalo, borde ancho para sentarse y pared interior
    const anillo = (perfil, col) => { const g = new THREE.LatheGeometry(perfil.map(p => new THREE.Vector2(p[0], p[1])), n); B.pi.add(g, col, f.m); };
    anillo([[R + .12, 0], [R + .12, .14], [R, .16], [R, .4]], '#a8a198');
    anillo([[R, .4], [R + .14, .44], [R + .1, .55], [R - .55, .55], [R - .6, .46]], '#ddd7cd');
    anillo([[R - .6, .46], [R - .6, .1]], '#8f8981');
    { const g = new THREE.CircleGeometry(R - .58, n); g.rotateX(-Math.PI / 2); g.translate(0, .34, 0); agua.add(g, '#ffffff', f.m); }
    f.torno(0, 0, 0, [[.55, 0], [.5, .5], [.3, .58], [.12, .6]], '#b4ada3', 12);
    // surtidores: uno alto en el centro y una corona de arcos hacia dentro
    const L = [[[0, .6, 0], [0, 6.6, 0], 1.38, 90, .45]], c = gfx.low ? 6 : 12; for (let i = 0; i < c; i++) { const a = i / c * 6.2832, u = Math.cos(a), v = Math.sin(a); L.push([[u * 3.3, .4, v * 3.3], [-u * 1.7, 4.3, -v * 1.7], .88, 30, .16]); }
    PZ_GOTAS.m.push(chorros(city, x, z, L, 6));
    addSolid(x - R * .72 * PZK, x + R * .72 * PZK, z - R * .72 * PZK, z + R * .72 * PZK, 1.1);
    for (const [u, v] of [[R * .86, 0], [-R * .86, 0], [0, R * .86], [0, -R * .86]]) addSolid(x + (u - .9) * PZK, x + (u + .9) * PZK, z + (v - .9) * PZK, z + (v + .9) * PZK, .8);
    lampSpots.push([x, z, 1]);      // solo ilumina: sin farol ni halo
  }
}
escucha('luces', cam => { if (!PZ_GOTAS.m.length) return; const v = Math.hypot(cam.position.x - enX(PZ_EJE.x), cam.position.z - enZ(PZ_EJE.z)) < (gfx.low ? 60 : 130); for (const m of PZ_GOTAS.m) m.visible = v; });

/* ---------- acceso al metro: caparazón de vidrio en triángulos, bajo por detrás y abierto en alto hacia el reloj ---------- */
// piel de triángulos sobre una rejilla al tresbolillo: punto(k, s) con k de lado a lado y s de la cola a la boca. Devuelve los nudos por filas
function pzPiel(f, v, punto, n, filas, TONO, ACERO, grueso) {
  const F = []; for (let j = 0; j <= filas; j++) { const L = [], s = j / filas; if (j % 2) { L.push(punto(0, s)); for (let i = 0; i < n; i++) L.push(punto((i + .5) / n, s)); L.push(punto(1, s)); } else for (let i = 0; i <= n; i++) L.push(punto(i / n, s)); F.push(L); }
  const hechas = new Set(), barra = (a, b, g, c) => { const k = [a, b].map(q => q.map(w => w.toFixed(2)).join()).sort().join('|'); if (!hechas.has(k) && Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) > .02) { hechas.add(k); f.hueso(a, b, g, g, c, 4); } };
  const cara = (a, b, c, t) => { v.quad(a, b, c, c, TONO[t % 4]); for (const [q, r] of [[a, b], [b, c], [c, a]]) barra(q, r, grueso, ACERO); };
  for (let j = 0; j < filas; j++) { const P_ = j % 2 ? F[j + 1] : F[j], I = j % 2 ? F[j] : F[j + 1], g = (a, b, c, t) => j % 2 ? cara(a, c, b, t) : cara(a, b, c, t); for (let i = 0; i < n; i++) g(P_[i + 1], P_[i], I[i + 1], i * 3 + j); for (let i = 0; i <= n; i++) g(I[i], I[i + 1], P_[i], i * 5 + j * 2 + 1); }
  return { F, cara };
}
// zócalo de piedra por la línea que pisa el vidrio
function pzZocalo(p, planta, h, g, col, tapa) {
  for (let i = 0; i < planta.length - 1; i++) { const a = planta[i], b = planta[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz); if (l < .01) continue; const nx = -dz / l * g, nz = dx / l * g, A = (q, k, y) => [q[0] + nx * k, y, q[1] + nz * k]; p.quad(A(b, 1, 0), A(a, 1, 0), A(a, 1, h), A(b, 1, h), col); p.quad(A(a, -1, 0), A(b, -1, 0), A(b, -1, h), A(a, -1, h), col); p.quad(A(b, 1, h), A(a, 1, h), A(a, -1, h), A(b, -1, h), tapa); }
}
function pzMetro(B, vidrio) {
  const [x, z] = PZ_METRO, f = en(B.br, x, z, 0, 0, PZK), p = en(B.pi, x, z, 0, 0, PZK), v = en(vidrio, x, z, 0, 0, PZK), l = en(B.es, x, z, 0, 0, PZK), ACERO = '#8b949b', OSC = '#5b636a', PIEDRA = '#5b5a5c', TAPA = '#7d7b7c', TONO = ['#7fa6c4', '#6d95b6', '#8db3cc', '#5f88ab'];
  /* 1. cubierta de entrada: nace en el suelo por detrás, sube en lomo y termina en un frente plano de chaflanes, cerrado con vidrio salvo las puertas */
  const n = gfx.low ? 6 : 9, filas = gfx.low ? 6 : 10, Z0 = -7.4, Z1 = 2.7, Y0 = .55;
  const ancho = s => 3.1 * Math.pow(Math.sin((.1 + .9 * s) * Math.PI / 2), .65), alto = s => .2 + 3.85 * Math.pow(Math.sin(Math.min(1, .04 + s * 1.08) * Math.PI / 2), 1.05) - .3 * Math.max(0, s - .85) / .15;
  const PERFIL = [[1, 0], [.98, .5], [.83, .82], [.45, 1], [-.45, 1], [-.83, .82], [-.98, .5], [-1, 0]], LARGO = PERFIL.slice(1).map((q, i) => Math.hypot(q[0] - PERFIL[i][0], q[1] - PERFIL[i][1])), TODO = LARGO.reduce((a, b) => a + b);
  const perfil = k => { let d = k * TODO, i = 0; while (i < LARGO.length - 1 && d > LARGO[i]) d -= LARGO[i++]; const t = d / LARGO[i], a = PERFIL[i], b = PERFIL[i + 1]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
  const punto = (k, s) => { const q = perfil(k); return [q[0] * ancho(s), Y0 + q[1] * alto(s), Z0 + (Z1 - Z0) * s]; };
  // arriba, junto al frente, el lomo es de chapa clara
  const chapa = { quad: (a, b, c, d, col) => { const zm = (a[2] + b[2] + c[2]) / 3, xm = (a[0] + b[0] + c[0]) / 3, ym = (a[1] + b[1] + c[1]) / 3; if (zm > Z1 - 4.2 && ym > Y0 + alto(1) * .9 && Math.abs(xm) < 1.9) p.quad(a, b, c, d, '#aab0b4'); else v.quad(a, b, c, d, col); } };
  const { F, cara } = pzPiel(f, chapa, punto, n, filas, TONO, ACERO, .03);
  const c0 = [0, Y0, Z0 - .3]; for (let i = 0; i < n; i++) cara(F[0][i], F[0][i + 1], c0, i);
  for (let i = 0; i < F[filas].length - 1; i++) f.hueso(F[filas][i], F[filas][i + 1], .11, .11, OSC, 5);
  // el frente: paños triangulados alrededor del hueco de las puertas
  { const W = ancho(1), H = alto(1), PW = 1.45, PH = 2.75, tope = x => { const u = Math.min(1, Math.abs(x) / W); for (let i = 0; i < 3; i++) { const a = PERFIL[3 - i], b = PERFIL[2 - i]; if (u <= b[0]) return Y0 + H * (u <= a[0] ? a[1] : a[1] + (b[1] - a[1]) * (u - a[0]) / (b[0] - a[0])); } return Y0 + H * .5; };
    const xs = [-W * .98, -W * .83, -(W * .83 + PW) / 2, -PW, -PW / 3, PW / 3, PW, (W * .83 + PW) / 2, W * .83, W * .98], z = Z1 + .01, niv = x => { const b = Math.abs(x) < PW + .01 ? PH + .05 : .05; return [b, b + (tope(x) - b) / 2, tope(x)]; };
    for (let i = 0; i < xs.length - 1; i++) { const x0 = xs[i], x1 = xs[i + 1], dentro = Math.abs((x0 + x1) / 2) < PW, y0 = dentro ? [PH + .05, (PH + .05 + tope(x0)) / 2, tope(x0)] : [.05, tope(x0) / 2, tope(x0)], y1 = dentro ? [PH + .05, (PH + .05 + tope(x1)) / 2, tope(x1)] : [.05, tope(x1) / 2, tope(x1)];
      for (let k = 0; k < 2; k++) { const A = [x0, y0[k], z], Bq = [x1, y1[k], z], C = [x1, y1[k + 1], z], D = [x0, y0[k + 1], z]; if ((i + k) % 2) { cara(A, Bq, C, i); cara(A, C, D, i + 1); } else { cara(A, Bq, D, i + 2); cara(Bq, C, D, i + 3); } } }
    // portal metálico de las puertas, con las hojas recogidas a los lados
    for (const s of [-1, 1]) { p.box(s * (PW + .09), PH / 2, Z1 + .1, .2, PH, .3, '#5d6062'); v.box(s * (PW - .2), (PH - .1) / 2, Z1 + .06, .38, PH - .1, .04, '#9fc0d4'); f.hueso([s * (PW - .4), .05, Z1 + .07], [s * (PW - .4), PH - .1, Z1 + .07], .035, .035, OSC, 4); }
    p.box(0, PH + .28, Z1 + .12, PW * 2 + .6, .56, .34, '#6a6d6f'); }
  const lado = []; for (let j = 0; j <= filas; j++) lado.push([ancho(j / filas), Z0 + (Z1 - Z0) * j / filas]);
  pzZocalo(p, [...lado.slice().reverse(), [0, Z0 - .3], ...lado.map(q => [-q[0], q[1]])], Y0, .17, PIEDRA, TAPA);
  /* 2. lucernario: una lente baja y redondeada que da luz al vestíbulo, detrás y un poco girada */
  const m = gfx.low ? 8 : 12, anillos = gfx.low ? 2 : 3, CX = -.8, CZ = -11.6, RX = 3.1, RZ = 2.8, H2 = 2.75, CLARO = ['#dbe8ef', '#c6d9e4', '#eef4f7', '#b4cbd9'], N = [];
  for (let j = 0; j <= anillos; j++) { const q = j / anillos * .84, a0 = j % 2 ? .5 : 0, L = []; for (let i = 0; i < m; i++) { const a = (i + a0) / m * 6.2832; L.push([CX + Math.cos(a) * RX * Math.cos(q * Math.PI / 2), .4 + H2 * Math.sin(q * Math.PI / 2), CZ + Math.sin(a) * RZ * Math.cos(q * Math.PI / 2)]); } N.push(L); }
  { const d = pzPiel(f, v, () => [0, 0, 0], 1, 0, CLARO, ACERO, .035).cara;
  for (let j = 0; j < anillos; j++) for (let i = 0; i < m; i++) { const A = N[j], C = N[j + 1], i1 = (i + 1) % m; if (j % 2) { d(A[i1], A[i], C[i1], i + j); d(A[i], C[i], C[i1], i * 3 + 1); } else { d(A[i1], A[i], C[i], i + j); d(A[i1], C[i], C[i1], i * 3 + 1); } }
  const cima = [CX, .4 + H2, CZ]; for (let i = 0; i < m; i++) d(N[anillos][(i + 1) % m], N[anillos][i], cima, i * 3);
  }
  pzZocalo(p, [...N[0], N[0][0]].map(q => [q[0], q[2]]).reverse(), .4, .17, PIEDRA, TAPA);
  // tiras de luz sobre los zócalos, que de noche encienden el vidrio por dentro
  for (let j = 1; j < filas; j++) for (const s of [-1, 1]) { const P = k => [s * (ancho(k / filas) - .24), Y0 + .05, Z0 + (Z1 - Z0) * k / filas]; l.hueso(P(j), P(j + 1), .045, .045, '#ffe6b8', 4); }
  lampSpots.push([x, z - .6, 1]);
  // pasamanos que bajan con la escalera
  for (const s of [-1, 1]) { f.hueso([s * 1.15, 1.05, 1.75], [s * 1.15, .5, -1.3], .04, .04, OSC, 5); for (const q of [1.7, .2, -1.25]) f.hueso([s * 1.15, 0, q], [s * 1.15, .5 + .55 * (q + 1.3) / 3.05, q], .03, .03, OSC, 4); }
  const caja = (u0, u1, v0, v1, h) => addSolid(x + u0 * PZK, x + u1 * PZK, z + v0 * PZK, z + v1 * PZK, h);
  const T = 5; for (let i = 0; i < T; i++) { const a = i / T, b = (i + 1) / T, w = ancho((a + b) / 2); for (const s of [-1, 1]) caja(s * w - .3, s * w + .3, Z0 + (Z1 - Z0) * a, Z0 + (Z1 - Z0) * b, 3); } caja(-1.4, 1.4, Z0 - .4, Z0 + .2, 1.5);
  caja(CX - RX * .75, CX + RX * .75, CZ - RZ * .75, CZ + RZ * .75, 2); caja(CX - RX, CX + RX, CZ - RZ * .4, CZ + RZ * .4, 1.3); caja(CX - RX * .4, CX + RX * .4, CZ - RZ, CZ + RZ, 1.3);
}

/* ---------- bancos corridos, farolas de brazos y quiosco de flores ---------- */
function pzMobiliario(B) {
  for (const [x, z, g] of PZ_BANCOS) {
    const f = en(B.pi, x, z, g, 0, PZK), L = 6.4;
    f.box(0, .45, 0, L, .14, .72, '#ddd7cd'); for (const s of [-1, 0, 1]) f.box(s * (L / 2 - .35), .2, 0, .5, .4, .56, '#a8a198');
    const w = (g ? .72 : L) * PZK / 2, d = (g ? L : .72) * PZK / 2; addSolid(x - w, x + w, z - d, z + d, .52);
  }
  const C = '#2b3438';
  for (const [x, z] of PZ_FAROLAS) {
    const f = en(B.br, x, z, 0, 0, PZK), luz = en(B.es, x, z, 0, 0, PZK);
    f.torno(0, 0, 0, [[.34, 0], [.3, .18], [.16, .34], [.13, .9], [.09, 1.1], [.065, 4.6], [.11, 4.75], [0, 4.9]], C, 8);
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2 + Math.PI / 4, c = Math.cos(a) * .72, s = Math.sin(a) * .72;
      f.cinta([[0, 4.25, 0], [c * .55, 4.75, s * .55], [c, 4.6, s]], .03, C).torno(c, 4.56, s, [[0, 0], [.22, -.04], [.1, .08], [0, .1]], C, 6);
      luz.torno(c, 4.14, s, [[.07, 0], [.16, .4]], '#ffedbc', 6);
    }
    addSolid(x - .18, x + .18, z - .18, z + .18, 4); lampSpots.push([x, z, 2]);      // sus cuatro faroles ya están modelados
  }
  { // quiosco de flores, ochavado
    const x = -31, z = -8, f = en(B.pi, x, z, Math.PI / 8, 0, PZK), h = en(B.br, x, z, 0, 0, PZK), V = '#2f4a40';
    f.torno(0, 0, 0, [[1.55, 0], [1.55, .95], [1.68, 1], [1.68, 1.08], [0, 1.08]], V, 8).torno(0, 2.55, 0, [[2.25, 0], [2.25, .12], [1.4, .5], [.5, .72], [.12, 1.05], [0, 1.1]], V, 8);
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; h.hueso([Math.cos(a) * 1.4, 1, Math.sin(a) * 1.4], [Math.cos(a) * 1.4, 2.6, Math.sin(a) * 1.4], .05, .05, C, 5); }
    const COL = ['#d9485f', '#f2c14e', '#e98ac0', '#f4f1ea', '#8e6fc9'], n = gfx.low ? 8 : 18;
    for (let i = 0; i < n; i++) { const a = i / n * 6.2832, r = i % 2 ? 2 : 1.85, c = Math.cos(a) * r, s = Math.sin(a) * r; h.torno(c, 0, s, [[0, 0], [.16, 0], [.2, .42]], '#5a6064', 6).bola(c, .54, s, .23, .17, .23, COL[i % 5], 6); }
    addSolid(x - 1.9 * PZK, x + 1.9 * PZK, z - 1.9 * PZK, z + 1.9 * PZK, 3);
  }
}

function construyePlaza() {
  const B = lotes(), agua = new Batch(), vidrio = new Batch(); PZ_GOTAS.m.length = 0;
  pzSuelo(); pzFuentes(B, agua); pzMetro(B, vidrio); pzMobiliario(B); ponObra(B, true);
  const liso = gfx.flat, mAgua = liso ? new THREE.MeshLambertMaterial({ color: lin('#4c8f9c') }) : M(std({ color: lin('#4f98a8'), roughness: .1, metalness: .2, normalMap: waterNormal, normalScale: new THREE.Vector2(.5, .5) }, 1.1));
  const mVidrio = liso ? new THREE.MeshLambertMaterial({ color: lin('#ffffff'), vertexColors: true }) : M(std({ color: lin('#ffffff'), vertexColors: true, roughness: .05, metalness: .92 }, 1.7));      // espejo: refleja cielo y fachadas, casi no deja ver dentro
  Object.assign(mVidrio, { transparent: true, opacity: .9, depthWrite: true, side: THREE.DoubleSide });
  city.add(agua.mesh(mAgua, false), vidrio.mesh(mVidrio, false));
}

export { construyePlaza, pzDentro };
