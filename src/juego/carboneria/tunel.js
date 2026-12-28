/* El túnel: tres capas que se van comiendo (tierra, ladrillo de 1924 y hormigón armado), el frente que retrocede a mordiscos,
   las cimbras que se van poniendo detrás, los raíles y, al final, el boquete al suelo de la bóveda. */
import { Batch, canvasTex, gfx, seeded } from '../../motor/gfx.js';
import { ANCHO_T, CAPAS_CA, HONDO_CA, LARGO_T, TZ_CA, capaDe, techoT } from './plano.js';
import { barraCA, cajaCA, cilCA, minimaCA, pedrusco, pon, tuboCA } from './piezas.js';
import { degradadoCA } from './excavadora.js';

const MEDIOT = ANCHO_T / 2, NU_T = gfx.low ? 11 : 18, NV_T = gfx.low ? 9 : 16;
const TINTE = { tierra: '#7d5a3c', ladrillo: '#96503a', hormigon: '#9b9b95' }, MAT = { tierra: 'ca_tierra', ladrillo: 'ca_lad', hormigon: 'ca_horm' }, escalaT = { tierra: 1.6, ladrillo: 1, hormigon: 1.8 };
// contorno del túnel visto de frente: suelo, hastial, bóveda y hastial
const contornoT = (() => { const L = []; for (let i = 0; i <= 4; i++) L.push([-1, 1.45 * i / 4]); for (let i = 1; i < 12; i++) { const u = -Math.cos(Math.PI * i / 12); L.push([u, techoT(u)]); } for (let i = 4; i >= 0; i--) L.push([1, 1.45 * i / 4]); for (let i = 1; i <= 5; i++) L.push([1 - i / 3, 0]); return L; })();
const ruidoT = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };

// malla en rejilla de (nx+1)·(ny+1) vértices que se rehace moviendo puntos
function rejillaT(nx, ny, mat) {
  const N = (nx + 1) * (ny + 1), g = new THREE.BufferGeometry(), idx = [];
  for (const [k, s] of [['position', 3], ['normal', 3], ['uv', 2], ['color', 3]]) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(N * s), s));
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 2, d = a + nx + 1; idx.push(a, b, c, a, c, d); }
  g.setIndex(idx); const m = new THREE.Mesh(g, mat); m.frustumCulled = false; return m;
}
function pintaT(m, i, x, y, z, u, v, col, k) { const a = m.geometry.attributes; a.position.setXYZ(i, x, y, z); a.uv.setXY(i, u, v); a.color.setXYZ(i, col.r * k, col.g * k, col.b * k); }
function cierraT(m) { const a = m.geometry.attributes; a.position.needsUpdate = a.uv.needsUpdate = a.color.needsUpdate = true; m.geometry.computeVertexNormals(); }
const linT = h => new THREE.Color(h).convertSRGBToLinear();

function cascaraT(capa, mats) {
  const nx = contornoT.length - 1, ny = Math.round((capa.hasta - capa.desde) / (gfx.low ? .3 : .15)), m = rejillaT(nx, ny, mats[MAT[capa.id]]);
  m.userData = { capa, nx, ny, col: linT(TINTE[capa.id]) }; return m;
}
function ponCascara(m, d) {
  const { capa, nx, ny, col } = m.userData, fin = Math.min(capa.hasta, d + .3); m.visible = d > capa.desde + .001 || (capa.desde === 0 && d >= 0); if (d <= capa.desde - .25) { m.visible = false; return; }
  const amp = capa.id === 'tierra' ? .085 : capa.id === 'ladrillo' ? .025 : .018, e = escalaT[capa.id];
  for (let j = 0; j <= ny; j++) {
    const prof = Math.min(capa.desde + j * (capa.hasta - capa.desde) / ny, Math.max(capa.desde, fin));
    let s = 0; for (let i = 0; i <= nx; i++) {
      const [u, y] = contornoT[i % nx], k = Math.round(prof / .15), r = ruidoT(i % nx, k) - .3, suelo = y === 0, rr = y > 1.45 ? Math.abs(r) : r, junta = j === 0 && capa.desde > 0 ? (capa.id === 'ladrillo' ? .085 : .025) : amp, f = 1 + (suelo ? 0 : rr * junta / MEDIOT * (prof < .05 ? .2 : 1));
      if (i) { const [a, b] = contornoT[(i - 1) % nx]; s += Math.hypot((u - a) * MEDIOT, y - b); }
      // inclinado hacia dentro: el orden de la rejilla deja la cara mirando al hueco
      pintaT(m, j * (nx + 1) + i, -7 - prof, HONDO_CA + (suelo ? .004 + ruidoT(k, i) * .025 : y * f), TZ_CA + u * MEDIOT * f, prof / e, s / e, col, (suelo ? .7 : .62 + .34 * ruidoT(k * 3 + 1, i * 5) - (y > 1.9 ? .12 : 0)));
    }
  }
  cierraT(m);
}
/* el frente: cada punto tiene su hondura: la media más el grano de la roca y el mordisco reciente de la fresa */
function frenteT(mats) { const m = rejillaT(NU_T, NV_T, mats.ca_tierra); m.userData.mella = new Float32Array((NU_T + 1) * (NV_T + 1)); return m; }
function ponFrente(m, mats, d, fresa) {
  const capa = capaDe(d), col = linT(TINTE[capa.id]), e = escalaT[capa.id], M = m.userData.mella, grano = capa.id === 'tierra' ? .22 : capa.id === 'ladrillo' ? .17 : .12;
  m.material = mats[MAT[capa.id]]; m.visible = d < LARGO_T - .001;
  for (let j = 0; j <= NV_T; j++) for (let i = 0; i <= NU_T; i++) {
    const q = j * (NU_T + 1) + i, u = 1 - i / NU_T * 2, y = j / NV_T * techoT(u), borde = Math.min(1, (1 - Math.abs(u)) * 4, j * .5, (NV_T - j) * .5);
    if (fresa) { const dz = u * MEDIOT - fresa.z, dy = y - fresa.y, cerca = Math.abs(dz) < .55 ? Math.max(0, 1 - dy * dy / .12) : 0; M[q] += (cerca * .22 - M[q]) * fresa.dt * (cerca > M[q] ? 9 : .5); }
    const paso = Math.floor(d / .16), mez = d / .16 - paso, r = ruidoT(q, paso) * (1 - mez) + ruidoT(q, paso + 1) * mez;
    const prof = Math.max(0, d + ((r - .5) * grano + M[q]) * borde * (d > .02 ? 1 : .2));
    pintaT(m, q, -7 - prof + (d < .02 ? .004 : 0), HONDO_CA + y, TZ_CA + u * MEDIOT, (u * MEDIOT + 3) / e, y / e, col, .66 + .4 * ruidoT(q, 7) - M[q] * .9);
  }
  cierraT(m);
}
// cimbras de acero y tablas que se colocan detrás del frente
function cimbraT(mats) {
  const B = new Batch(), pts = contornoT.slice(0, 21).map(([u, y]) => [u * (MEDIOT - .06), y > 1.45 ? y - .08 : y]);      // la cimbra, por debajo de las tablas del techo
  const salto = minimaCA() ? 4 : gfx.low ? 2 : 1; for (let i = salto; i < pts.length; i += salto) { const a = pts[i - salto], b = pts[i]; B.add(barraCA([0, HONDO_CA + a[1], a[0]], [0, HONDO_CA + b[1], b[0]], .032, 6), '#b4622a'); }
  for (const s of [-1, 1]) { B.add(cajaCA(.16, .035, .14, 0, HONDO_CA + .02, s * (MEDIOT - .06)), '#8a5a30'); B.add(cajaCA(.09, .06, .09, 0, HONDO_CA + 1.45, s * (MEDIOT - .05)), '#5a5048'); B.add(tuboCA(.02, .3, 0, HONDO_CA + 1.46, s * (MEDIOT - .07), 0, 0, Math.PI / 2), '#888078'); }
  // cada tabla, sentada sobre la cimbra y con la inclinación de la bóveda en su sitio
  for (const [u, g] of [[-.72, -.68], [-.3, -.24], [.3, .24], [.72, .68]]) B.add(cajaCA(.95, .024, .2, -.02, HONDO_CA + techoT(u) - .042, u * MEDIOT * .98, g), '#a07c4e');
  const m = new THREE.InstancedMesh(B.geo(), mats.ca_metal, 6), M4 = new THREE.Matrix4(); m.frustumCulled = false;
  for (let i = 0; i < 6; i++) m.setMatrixAt(i, M4.makeTranslation(-7.12 - i * 1.02, 0, TZ_CA));
  return m;
}
// raíles con traviesas, de medio en medio metro
function railesT(mats) {
  const B = new Batch(); for (const s of [-.24, .24]) { B.box(0, HONDO_CA + .06, s, .5, .035, .032, '#6b6460'); if (!minimaCA()) B.box(0, HONDO_CA + .082, s, .5, .014, .05, '#a7a29a'); }
  for (const x of [-.125, .125]) B.box(x, HONDO_CA + .028, 0, .1, .045, .66, '#5a4030'); for (const x of [-.125, .125]) for (const s of gfx.low ? [] : [-.24, .24]) B.box(x, HONDO_CA + .056, s + .03, .035, .016, .02, '#33302d');
  const m = new THREE.InstancedMesh(B.geo(), mats.ca_metal, 20), M4 = new THREE.Matrix4(); m.frustumCulled = false;
  for (let i = 0; i < 20; i++) m.setMatrixAt(i, M4.makeTranslation(-3.45 - i * .5, 0, TZ_CA));
  return m;
}
// las barras del armado, que asoman torcidas del hormigón
function armadoT(mats) {
  const B = new Batch(), r = seeded(55);
  for (let i = 0; i < 9; i += minimaCA() ? 2 : 1) { const u = -.8 + i * .2; const y1 = techoT(u) - .08; let a = [0, HONDO_CA + .05, u * MEDIOT]; for (let k = 1; k <= 4; k++) { const b = [k < 4 ? r() * .09 : 0, HONDO_CA + y1 * k / 4, u * MEDIOT + (r() - .5) * .07]; B.add(barraCA(a, b, .013, 5), i % 2 ? '#8a4a2a' : '#6a3a22'); a = b; } }
  for (const y of [.35, .85, 1.35, 1.8]) { let a = [.02, HONDO_CA + y, -MEDIOT * .9]; for (let k = 1; k <= 6; k++) { const b = [r() * .08, HONDO_CA + y + (r() - .5) * .08, -MEDIOT * .9 + MEDIOT * 1.8 * k / 6]; B.add(barraCA(a, b, .011, 5), '#7a4426'); a = b; } }
  const m = B.mesh(mats.ca_metal, false, false); return m;
}
// el boquete del final: se sube al suelo de la bóveda
function boqueteT(mats) {
  const g = new THREE.Group(), L = new Batch(), C = new Batch(), x = -12.5, r = seeded(91);
  const t = canvasTex(256, 256, (c, w, h) => {      // la bóveda vista desde abajo: estanterías de cintas y la lámpara
    c.fillStyle = '#151210'; c.fillRect(0, 0, w, h); for (const [x0, dir] of [[0, 1], [w, -1]]) for (let i = 0; i < 6; i++) { const a = x0 + dir * i * 17; c.fillStyle = `rgb(${60 + i * 9},${44 + i * 6},${28 + i * 3})`; c.fillRect(Math.min(a, a + dir * 12), 20 + i * 9, 12, h - 40 - i * 18); for (let y = 30 + i * 9; y < h - 40 - i * 9; y += 13) { c.fillStyle = r() < .5 ? '#cdbb8c' : '#7a3a2c'; c.fillRect(Math.min(a, a + dir * 12) + 2, y, 8, 9); } }
    const d = c.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, 74); d.addColorStop(0, '#fff6d8'); d.addColorStop(.25, '#ffd98a'); d.addColorStop(1, 'rgba(255,190,90,0)'); c.fillStyle = d; c.fillRect(0, 0, w, h);
  });
  const hueco = new THREE.Mesh(new THREE.CircleGeometry(.55, 11), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); hueco.rotation.x = Math.PI / 2; hueco.position.set(x, HONDO_CA + 2.245, TZ_CA); g.add(hueco);
  for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, q = .07 + r() * .09; C.add(pon(pedrusco(q, i), x + Math.cos(a) * (.6 + r() * .06), HONDO_CA + 2.22 - Math.abs(Math.sin(a)) * .12, TZ_CA + Math.sin(a) * .6, r() * 3, r() * 3, 0), '#8f8f89'); }
  for (let i = 0; i < 9; i++) { const a = i * .7 + r(), p = [x + Math.cos(a) * .55, HONDO_CA + 2.19, TZ_CA + Math.sin(a) * .55]; L.add(barraCA(p, [x + Math.cos(a) * (.25 + r() * .2), p[1] - .1 - r() * .28, TZ_CA + Math.sin(a) * (.25 + r() * .2)], .012, 5), '#7a4426'); }
  for (const s of [-.21, .21]) L.add(barraCA([x + .62, HONDO_CA + .02, TZ_CA + s], [x + .08, HONDO_CA + 2.55, TZ_CA + s * .85], .025, 7), '#c8ccd0');
  for (let i = 1; i < 9; i++) { const k = i / 9.3; L.add(barraCA([x + .62 - .54 * k, HONDO_CA + .02 + 2.53 * k, TZ_CA - .21], [x + .62 - .54 * k, HONDO_CA + .02 + 2.53 * k, TZ_CA + .21], .017, 6), '#aab0b4'); }
  for (let i = 0; i < (minimaCA() ? 16 : 40); i++) { const q = .05 + r() * .13; C.add(pon(pedrusco(q, i + 9), -12.75 + r() * .5 - .2, HONDO_CA + q * .5, TZ_CA + (r() < .5 ? -1 : 1) * (.45 + r() * .45), r() * 3, r() * 3, 0), ['#8f8f89', '#7d7d78', '#8a4a36'][i % 3]); }
  g.add(L.mesh(mats.ca_metal, false, false), C.mesh(mats.ca_horm, false, false));
  if (!gfx.low) {
    const haz = new THREE.Mesh(cilCA(.52, .8, 2.2, 18, 1, true), new THREE.MeshBasicMaterial({ color: 0xffdc9a, map: degradadoCA(), transparent: true, opacity: .1, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); haz.position.set(x, HONDO_CA + 1.14, TZ_CA); g.add(haz);
  }
  return g;
}
// tapa del fondo del todo: el muro de la bóveda
function fondoT(mats) { const B = new Batch(); for (let i = 0; i < 16; i++) { const a = -1 + i / 8, b = a + .125, x = -13.02; B.quad([x, HONDO_CA, TZ_CA + b * MEDIOT], [x, HONDO_CA, TZ_CA + a * MEDIOT], [x, HONDO_CA + techoT(a) + .05, TZ_CA + a * MEDIOT], [x, HONDO_CA + techoT(b) + .05, TZ_CA + b * MEDIOT], [[b, 0], [a, 0], [a, 1], [b, 1]], '#6c6c67'); } return B.mesh(mats.ca_horm, false, false); }
function tunelT(mats) {
  const g = new THREE.Group(), cascaras = CAPAS_CA.map(c => cascaraT(c, mats)), frente = frenteT(mats), cimbras = cimbraT(mats), railes = railesT(mats), armado = armadoT(mats), boquete = boqueteT(mats), fondo = fondoT(mats);
  g.add(...cascaras, frente, cimbras, railes, armado, boquete, fondo);
  return { g, cascaras, frente, cimbras, railes, armado, boquete, fondo, mats, d: -1 };
}
// pone el túnel con «d» metros excavados; fresa: dónde está mordiendo (z respecto al eje, y sobre el suelo) o nada
function ponTunel(T_, d, fresa) {
  if (Math.abs(d - T_.d) > .004 || T_.d < 0) { for (const c of T_.cascaras) ponCascara(c, d); T_.d = d; }
  ponFrente(T_.frente, T_.mats, d, fresa);
  T_.cimbras.count = Math.max(0, Math.min(6, Math.floor((d - .12 - .55) / 1.02) + 1));
  T_.railes.count = Math.min(20, 7 + Math.max(0, Math.floor((d - .6) / .5)));
  T_.armado.visible = d > 4.42 && d < LARGO_T - .02; T_.armado.position.x = -7 - d - .02;
  T_.boquete.visible = T_.fondo.visible = d >= LARGO_T - .001;
}

export { ponTunel, tunelT };
