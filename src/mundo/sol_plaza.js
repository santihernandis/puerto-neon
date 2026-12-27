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
function pzMetro(B, vidrio) {
  const [x, z] = PZ_METRO, f = en(B.br, x, z, 0, 0, PZK), p = en(B.pi, x, z, 0, 0, PZK), v = en(vidrio, x, z, 0, 0, PZK), ACERO = '#3d444a', OSC = '#2f353a';
  const n = gfx.low ? 6 : 11, filas = gfx.low ? 5 : 11, Z0 = -5.2, Z1 = 2.7, Y0 = .55;
  // sección s, de la cola (0) a la boca (1): se ensancha y crece, y la boca se echa hacia delante como una visera
  const ancho = s => 3.15 * Math.pow(Math.sin((.1 + .8 * s) * Math.PI / 2), .62), alto = s => .5 + 3.75 * Math.pow(Math.sin((.03 + .9 * s) * Math.PI / 2), .8);
  const punto = (k, s) => { const a = k * Math.PI, y = Math.pow(Math.sin(a), .82); return [Math.cos(a) * ancho(s), Y0 + y * alto(s), Z0 + (Z1 - Z0) * s + 1.5 * s * s * y]; };
  // filas al tresbolillo: cada nudo cae entre dos de la siguiente y todo son triángulos
  const F = []; for (let j = 0; j <= filas; j++) { const L = [], s = j / filas; if (j % 2) { L.push(punto(0, s)); for (let i = 0; i < n; i++) L.push(punto((i + .5) / n, s)); L.push(punto(1, s)); } else for (let i = 0; i <= n; i++) L.push(punto(i / n, s)); F.push(L); }
  const hechas = new Set(), barra = (a, b, g, c) => { const k = [a, b].map(q => q.map(w => w.toFixed(2)).join()).sort().join('|'); if (!hechas.has(k)) { hechas.add(k); f.hueso(a, b, g, g, c, 4); } };
  const TONO = ['#7fa6c4', '#6d95b6', '#8db3cc', '#5f88ab'], cara = (a, b, c, t) => { v.quad(a, b, c, c, TONO[t % 4]); for (const [q, r] of [[a, b], [b, c], [c, a]]) barra(q, r, .028, ACERO); };
  for (let i = 0; i < F[filas].length - 1; i++) barra(F[filas][i], F[filas][i + 1], .1, OSC);      // marco de la boca
  for (let j = 0; j < filas; j++) { const P_ = j % 2 ? F[j + 1] : F[j], I = j % 2 ? F[j] : F[j + 1], g = (a, b, c, t) => j % 2 ? cara(a, c, b, t) : cara(a, b, c, t); for (let i = 0; i < n; i++) g(P_[i + 1], P_[i], I[i + 1], i * 3 + j); for (let i = 0; i <= n; i++) g(I[i], I[i + 1], P_[i], i * 5 + j * 2 + 1); }
  // la cola se cierra en abanico
  const c0 = [0, Y0, Z0 - .35]; for (let i = 0; i < n; i++) cara(F[0][i], F[0][i + 1], c0, i);
  // zócalo de granito que sigue la planta, con remate claro
  const lado = []; for (let j = 0; j <= filas; j++) lado.push([ancho(j / filas), Z0 + (Z1 - Z0) * j / filas]); const muro = (a, b, h, g, col) => { const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), nx = dz / l * g, nz = -dx / l * g, A = (q, k, y) => [q[0] + nx * k, y, q[1] + nz * k]; p.quad(A(a, 1, 0), A(b, 1, 0), A(b, 1, h), A(a, 1, h), col); p.quad(A(b, -1, 0), A(a, -1, 0), A(a, -1, h), A(b, -1, h), col); p.quad(A(a, 1, h), A(b, 1, h), A(b, -1, h), A(a, -1, h), '#7d7b7c'); };
  const planta = [...lado.map(q => [q[0], q[1]]).reverse(), [0, Z0 - .35], ...lado.map(q => [-q[0], q[1]])]; for (let i = 0; i < planta.length - 1; i++) muro(planta[i + 1], planta[i], Y0, .17, '#5b5a5c'); for (const s of [-1, 1]) p.box(s * ancho(1), Y0 / 2 + .02, Z1 + .12, .5, Y0 + .04, .34, '#5b5a5c');
  // tiras de luz sobre el zócalo, que de noche encienden el vidrio por dentro
  const l = en(B.es, x, z, 0, 0, PZK); for (let j = 1; j < filas; j++) for (const s of [-1, 1]) { const P = k => [s * (ancho(k / filas) - .24), Y0 + .05, Z0 + (Z1 - Z0) * k / filas]; l.hueso(P(j), P(j + 1), .045, .045, '#ffe6b8', 4); }
  lampSpots.push([x, z - .6, 1]);
  // pasamanos que bajan con la escalera
  for (const s of [-1, 1]) { f.hueso([s * 1.15, 1.05, 1.75], [s * 1.15, .5, -1.3], .04, .04, OSC, 5); for (const q of [1.7, .2, -1.25]) f.hueso([s * 1.15, 0, q], [s * 1.15, .5 + .55 * (q + 1.3) / 3.05, q], .03, .03, OSC, 4); }
  const caja = (u0, u1, v0, v1, h) => addSolid(x + u0 * PZK, x + u1 * PZK, z + v0 * PZK, z + v1 * PZK, h);
  const T = 4; for (let i = 0; i < T; i++) { const a = i / T, b = (i + 1) / T, w = ancho((a + b) / 2); for (const s of [-1, 1]) caja(s * w - .3, s * w + .3, Z0 + (Z1 - Z0) * a, Z0 + (Z1 - Z0) * b, 3); } caja(-1.6, 1.6, Z0 - .5, Z0 + .1, 1.5);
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
