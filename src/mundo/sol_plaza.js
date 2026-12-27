/* Puerta del Sol peatonal: explanada de granito, dos fuentes, el acceso acristalado al metro, bancos, farolas y el quiosco de flores.
   Diseños propios. Todo se escribe en coordenadas del plano; las piezas, en metros del mundo (k = PZK). */
import { ESC, alPlano, enX, enZ } from '../nucleo/plano.js';
import { escucha } from '../nucleo/eventos.js';
import { scene } from '../motor/escena.js';
import { alturaDe } from '../motor/relieve.js';
import { Batch, M, gfx, lin, std, waterNormal } from '../motor/gfx.js';
import { lampSpots } from '../motor/luces.js';
import { matSuelo } from '../motor/pavimentos.js';
import { corta } from './calzada.js';
import { addSolid, city } from './world.js';
import { en } from './jardin.js';
import { lotes, ponObra } from './sol.js';
const PZK = 1 / ESC, PZ_EJE = { x: -6, z: -8 };
const PZ_FUENTES = [[PZ_EJE.x - 15, PZ_EJE.z], [PZ_EJE.x + 15, PZ_EJE.z]], PZ_METRO = [22, -13];
const PZ_FAROLAS = [[-31, 4], [-13, 4], [2, 4], [31, 6], [-31, -21], [-13, -21], [2, -21], [17, -21]];
const PZ_BANCOS = [[-22, -20, 0], [-4, -20, 0], [10, -20, 0], [-6, 3.5, 0], [-31, -15, Math.PI / 2], [33, -9, Math.PI / 2]];
const PZ_SUELO = [[-38, 13.4], [-40, -4], [-36, -22], [-8, -27.5], [12, -27], [30, -21], [39, -7], [36, 10], [20, 13.4]];
const PZ_GOTAS = { m: null, base: [] };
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
    // surtidores: uno alto en el centro y una corona inclinada hacia dentro
    PZ_GOTAS.base.push([x, z, 0, 0, 3.1, 0]); const c = gfx.low ? 6 : 10;
    for (let i = 0; i < c; i++) { const a = i / c * 6.2832; PZ_GOTAS.base.push([x, z, Math.cos(a) * 2.7, Math.sin(a) * 2.7, 1.5, i + 1]); }
    addSolid(x - R * .72 * PZK, x + R * .72 * PZK, z - R * .72 * PZK, z + R * .72 * PZK, 1.1);
    for (const [u, v] of [[R * .86, 0], [-R * .86, 0], [0, R * .86], [0, -R * .86]]) addSolid(x + (u - .9) * PZK, x + (u + .9) * PZK, z + (v - .9) * PZK, z + (v + .9) * PZK, .8);
    lampSpots.push([x, z]);
  }
}
function pzSurtidores() {
  const g = new THREE.CylinderGeometry(.045, .13, 1, 6, 1, true); g.translate(0, .5, 0);
  const m = PZ_GOTAS.m = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ color: 0xcfe6ee, transparent: true, opacity: .75, depthWrite: false }), PZ_GOTAS.base.length);
  m.frustumCulled = false; m.matrixAutoUpdate = false; m.userData.fijo = true; scene.add(m); pzAgua(0);
}
function pzAgua(t) {
  const m = PZ_GOTAS.m, M4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3();
  PZ_GOTAS.base.forEach(([x, z, u, v, alto, i], k) => {
    const X = enX(x) + u, Z = enZ(z) + v, h = alto * (.86 + .1 * Math.sin(t * 5.3 + i * 1.7) + .06 * Math.sin(t * 11 + i * 4.1)), inc = i ? .32 : 0, r = Math.hypot(u, v) || 1;
    q.setFromEuler(e.set(-v / r * inc, 0, u / r * inc)); m.setMatrixAt(k, M4.compose(p.set(X, alturaDe(X, Z) + .34, Z), q, s.set(i ? 1 : 1.7, h, i ? 1 : 1.7)));
  });
  m.instanceMatrix.needsUpdate = true;
}
escucha('luces', (cam, t, dentro) => {
  const m = PZ_GOTAS.m; if (!m) return; const d = Math.hypot(cam.position.x - enX(PZ_EJE.x), cam.position.z - enZ(PZ_EJE.z));
  if (!(m.visible = !dentro && d < (gfx.low ? 80 : 160))) return; m.material.color.setHex(0xcfe6ee).multiplyScalar(1 - gfx.night * .45); pzAgua(performance.now() / 1000);
});

/* ---------- acceso al metro: bóveda de costillas de acero y vidrio sobre la boca ---------- */
function pzMetro(B, vidrio) {
  const [x, z] = PZ_METRO, f = en(B.br, x, z, 0, 0, PZK), p = en(B.pi, x, z, 0, 0, PZK), v = en(vidrio, x, z, 0, 0, PZK), ACERO = '#9aa4ac', OSC = '#3c454d';
  const n = gfx.low ? 7 : 10, costillas = gfx.low ? 4 : 6, Z0 = -3.4, Z1 = 3.2;
  // la bóveda crece hacia la entrada, como una visera
  const punto = (i, s) => { const a = i / n * Math.PI, k = .9 + .1 * s; return [Math.cos(a) * 2.55 * k, .55 + Math.pow(Math.sin(a), .8) * 3.45 * k, Z0 + (Z1 - Z0) * s]; };
  for (let j = 0; j <= costillas; j++) { const s = j / costillas, gordo = j === costillas ? .14 : .07; for (let i = 0; i < n; i++) f.hueso(punto(i, s), punto(i + 1, s), gordo, gordo, j === costillas ? OSC : ACERO, 5); }
  for (const i of [0, Math.round(n * .3), Math.round(n * .7), n]) f.hueso(punto(i, 0), punto(i, 1), .06, .06, ACERO, 5);
  for (let j = 0; j < costillas; j++) for (let i = 0; i < n; i++) v.quad(punto(i, j / costillas), punto(i, (j + 1) / costillas), punto(i + 1, (j + 1) / costillas), punto(i + 1, j / costillas), '#ffffff');
  // testero del fondo, cerrado
  for (let i = 0; i < n; i++) { const a = punto(i, 0), e = punto(i + 1, 0); v.quad([a[0], .55, Z0], [e[0], .55, Z0], e, a, '#ffffff'); if (i) f.hueso([a[0], .55, Z0], a, .035, .035, ACERO, 4); }
  // murete de granito a los lados y detrás
  for (const s of [-1, 1]) p.box(s * 2.42, .3, (Z0 + Z1) / 2, .36, .6, Z1 - Z0, '#bdb6ab').box(s * 2.42, .63, (Z0 + Z1) / 2, .46, .08, Z1 - Z0 + .1, '#ddd7cd');
  p.box(0, .3, Z0, 4.8, .6, .34, '#bdb6ab').box(0, .63, Z0, 4.9, .08, .44, '#ddd7cd');
  // pasamanos que bajan con la escalera
  for (const s of [-1, 1]) { f.hueso([s * 1.15, 1.05, 1.75], [s * 1.15, .5, -1.3], .04, .04, OSC, 5); for (const q of [1.7, .2, -1.25]) f.hueso([s * 1.15, 0, q], [s * 1.15, .5 + .55 * (q + 1.3) / 3.05, q], .03, .03, OSC, 4); }
  const caja = (u0, u1, v0, v1, h) => addSolid(x + u0 * PZK, x + u1 * PZK, z + v0 * PZK, z + v1 * PZK, h);
  for (const s of [-1, 1]) caja(s * 2.42 - .22, s * 2.42 + .22, Z0, Z1, 3); caja(-2.4, 2.4, Z0 - .2, Z0 + .2, 3);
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
    addSolid(x - .18, x + .18, z - .18, z + .18, 4); lampSpots.push([x, z]);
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
  const B = lotes(), agua = new Batch(), vidrio = new Batch(); PZ_GOTAS.base.length = 0;
  pzSuelo(); pzFuentes(B, agua); pzMetro(B, vidrio); pzMobiliario(B); ponObra(B, true);
  const liso = gfx.flat, mAgua = liso ? new THREE.MeshLambertMaterial({ color: lin('#4c8f9c') }) : M(std({ color: lin('#4f98a8'), roughness: .1, metalness: .2, normalMap: waterNormal, normalScale: new THREE.Vector2(.5, .5) }, 1.1));
  const mVidrio = liso ? new THREE.MeshLambertMaterial({ color: lin('#9fc4d4') }) : M(std({ color: lin('#a9cbd9'), roughness: .06, metalness: .4 }, 1.3));
  Object.assign(mVidrio, { transparent: true, opacity: .24, depthWrite: false, side: THREE.DoubleSide });
  city.add(agua.mesh(mAgua, false), vidrio.mesh(mVidrio, false)); pzSurtidores();
}

export { construyePlaza, pzDentro };
