/* Tres helicópteros propios: el Libélula (ligero), el Avispón (de ataque) y el Percherón (de carga, con dos rotores).
   El fuselaje se tiende sobre una serie de secciones; las ventanas son parte de la misma piel, no van pegadas encima. */
import { Batch, lin } from '../motor/gfx.js';

const NEGRO = '#17181b', ACERO = '#6b7076', CLARO = '#d9dcdf';
/* secciones: [z, medio ancho, panza, techo, redondez (2 = óvalo, 4 = casi caja)] de la cola al morro */
function fuselaje(sec, B, cristal, pinta, n = 24) {
  const punto = (s, t) => { const [z, w, y0, y1, e = 2.4] = s, c = Math.cos(t), q = Math.sin(t), r = v => Math.sign(v) * Math.pow(Math.abs(v), 2 / e), m = (y0 + y1) / 2, h = (y1 - y0) / 2; return [w * r(c), m + h * r(q), z]; };
  // entre sección y sección se intercalan otras para que la curva no se quiebre
  const f = [], cr = (a, b, c, d, t) => b + .5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
  for (let i = 0; i < sec.length - 1; i++) for (let k = 0; k < 3; k++) { const t = k / 3, q = j => sec[Math.max(0, Math.min(sec.length - 1, j))]; f.push([0, 1, 2, 3, 4].map(m => cr(...[i - 1, i, i + 1, i + 2].map(j => q(j)[m] === undefined ? 2.4 : q(j)[m]), t))); } f.push(sec[sec.length - 1].length > 4 ? sec[sec.length - 1] : [...sec[sec.length - 1], 2.4]);
  const P = f.map(s => Array.from({ length: n }, (_, j) => punto(s, -Math.PI / 2 + j / n * 6.2831853)));
  const nor = P.map((a, i) => a.map((p, j) => { const u = new THREE.Vector3().fromArray(a[(j + 1) % n]).sub(new THREE.Vector3().fromArray(a[(j + n - 1) % n])), v = new THREE.Vector3().fromArray(P[Math.min(P.length - 1, i + 1)][j]).sub(new THREE.Vector3().fromArray(P[Math.max(0, i - 1)][j])); const r = u.cross(v); return r.lengthSq() < 1e-10 ? [0, 0, i ? 1 : -1] : r.normalize().toArray(); }));
  const pon = (lote, v, c) => { for (const [i, j] of v) { lote.p.push(...P[i][j]); lote.n.push(...nor[i][j]); lote.u.push(0, 0); lote.c.push(c.r, c.g, c.b); } };
  for (let i = 0; i < P.length - 1; i++) for (let j = 0; j < n; j++) {
    const k = (j + 1) % n, x = (P[i][j][0] + P[i][k][0] + P[i + 1][j][0] + P[i + 1][k][0]) / 4, y = (P[i][j][1] + P[i][k][1] + P[i + 1][j][1] + P[i + 1][k][1]) / 4, z = (f[i][0] + f[i + 1][0]) / 2, alto = f[i][3] - f[i][2], h = (y - f[i][2]) / (alto || 1);
    const v = cristal(x, y, z, h), col = lin(v ? '#ffffff' : pinta(x, y, z, h) || '#ffffff'), lote = v ? B.gl : B.p;
    pon(lote, [[i, j], [i, k], [i + 1, k]], col); pon(lote, [[i, j], [i + 1, k], [i + 1, j]], col);
  }
  for (const [i, s] of [[0, -1], [P.length - 1, 1]]) { const c = [0, (f[i][2] + f[i][3]) / 2, f[i][0]], col = lin('#ffffff'); for (let j = 0; j < n; j++) { const k = (j + 1) % n; for (const p of s > 0 ? [c, P[i][j], P[i][k]] : [c, P[i][k], P[i][j]]) { B.p.p.push(...p); B.p.n.push(0, 0, s); B.p.u.push(0, 0); B.p.c.push(col.r, col.g, col.b); } } }
}
// superficie plana con grosor (alas, derivas, estabilizadores): contorno en (z, y) si es vertical, o en (x, z)
function aleta(lote, pts, grueso, color, vertical, en = 0) {
  const s = new THREE.Shape(); pts.forEach(([a, b], i) => i ? s.lineTo(a, b) : s.moveTo(a, b)); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: grueso, bevelEnabled: true, bevelThickness: grueso * .3, bevelSize: grueso * .3, bevelSegments: 1 }); g.translate(0, 0, -grueso / 2);
  if (vertical) { g.rotateY(-Math.PI / 2); g.translate(en, 0, 0); } else { g.rotateX(Math.PI / 2); g.translate(0, en, 0); } g.computeVertexNormals(); lote.add(g, color);
}
const barra = (lote, a, b, r, color, seg = 8) => { const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), g = new THREE.CylinderGeometry(r, r, d.length(), seg); g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()))); g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); lote.add(g, color); };
const rueda = (d, x, y, z, r) => { d.cyl(x, y, z, r, r, r * .7, NEGRO, 16, 'x'); d.cyl(x, y, z, r * .5, r * .5, r * .74, ACERO, 10, 'x'); };
const patines = (d, x, z0, z1, panza, color) => { for (const s of [-1, 1]) { barra(d, [s * x, .07, z0], [s * x, .07, z1], .055, color); barra(d, [s * x, .07, z1], [s * x, .28, z1 + .3], .05, color); for (const z of [z0 + (z1 - z0) * .22, z0 + (z1 - z0) * .72]) barra(d, [s * x, .07, z], [s * x * .6, panza + .12, z], .045, color); } };
const luces = (l, lados, cola, y, morro) => { for (const [s, c] of [[-1, '#ff2530'], [1, '#25ff6a']]) l.ball(s * lados, y, .1, .05, .05, .09, c, 8); l.ball(0, cola[1], cola[2], .06, .06, .06, '#e01020', 8); l.ball(0, morro[1], morro[2], .14, .11, .14, '#fff4d8', 10); };

/* ---------- Libélula: cinco plazas, morro acristalado, patines ---------- */
function libelula(B) {
  const { p, d, l } = B;
  fuselaje([[-2.15, .2, 1.72, 2.22], [-1.5, .62, 1.2, 2.55], [-.7, 1.02, .8, 2.72, 2.8], [.4, 1.08, .72, 2.68, 2.8], [1.4, .98, .74, 2.45, 2.5], [2.1, .7, .86, 2.02, 2.3], [2.5, .3, 1.05, 1.6, 2]], B,
    (x, y, z, h) => z > .95 && h > .34 && !(Math.abs(x) < .05) || z > 1.9 && h < .3 && h > .08 && Math.abs(x) > .12 || z > -.55 && z < .78 && h > .46 && h < .84 && Math.abs(x) > .7,
    (x, y, z, h) => h < .3 - z * .03 && h > .2 - z * .03 ? '#3a3d44' : '#ffffff');
  // cola fina, estabilizador con derivas y rotor de cola con su guarda
  fuselaje([[-6.3, .09, 2.12, 2.34], [-4, .16, 2, 2.4], [-2.1, .26, 1.86, 2.45]], B, () => false, () => '#ffffff', 14);
  aleta(p, [[-5.75, 2.2], [-6.45, 3.45], [-6.9, 3.45], [-6.45, 2.2]], .09, '#ffffff', true); aleta(p, [[-6.3, 2.2], [-6.55, 1.45], [-6.85, 1.45], [-6.6, 2.2]], .08, '#ffffff', true);
  aleta(p, [[-1.15, -4.45], [1.15, -4.45], [1.15, -4.95], [-1.15, -4.95]], .06, '#ffffff', false, 2.2); for (const s of [-1, 1]) aleta(p, [[-4.4, 1.9], [-4.7, 2.65], [-5.05, 2.65], [-4.95, 1.9]], .05, '#ffffff', true, s * 1.15);
  // capó del motor, toberas y mástil
  fuselaje([[-1.9, .2, 2.4, 2.62], [-1.1, .52, 2.45, 3.08, 3], [.2, .5, 2.5, 3.05, 3], [.75, .24, 2.5, 2.78]], B, () => false, () => '#ffffff', 16);
  for (const s of [-1, 1]) { d.cyl(s * .3, 2.82, -1.62, .12, .15, .5, '#26282b', 12, 'z'); d.box(s * .515, 2.8, -.35, .02, .22, .7, NEGRO); }
  d.cyl(0, 3.2, -.3, .1, .07, .42, ACERO, 12);
  // montantes de las puertas, tiradores y estribos
  for (const s of [-1, 1]) { d.box(s * 1.08, 1.75, .12, .02, 1.5, .05, '#24262b'); d.box(s * 1.09, 1.62, -.05, .03, .05, .22, CLARO); d.box(s * 1.07, 1.62, -.75, .03, .05, .22, CLARO); }
  patines(d, 1.12, -1.3, 1.75, .76, '#2c2e33'); barra(d, [0, 1.05, 2.45], [0, 1.0, 3.0], .018, ACERO);
  luces(l, 1.12, [0, 3.5, -6.7], 1.35, [0, .86, 1.95]);
  return { rotores: [{ en: [0, 3.42, -.3], largo: 4.9, palas: 3 }], cola: { en: [.16, 2.55, -6.55], largo: .72, palas: 2 } };
}

/* ---------- Avispón: biplaza en tándem, estrecho, con alas cortas, cañón y cohetes ---------- */
function avispon(B) {
  const { p, d, l } = B;
  fuselaje([[-2.6, .22, 1.3, 2.1, 3], [-1.4, .6, .8, 2.62, 3.4], [.1, .66, .72, 2.55, 3.4], [.55, .6, .74, 3.0, 3], [1.55, .56, .76, 2.9, 3], [1.9, .54, .8, 2.45, 3], [2.8, .44, .86, 2.2, 3], [3.35, .24, 1.0, 1.55, 2.6]], B,
    (x, y, z, h) => z > .5 && z < 1.85 && h > .62 || z > 1.9 && z < 2.85 && h > .6, (x, y, z, h) => h < .2 ? '#c8ccc4' : '#ffffff', 20);
  // nervios de las cabinas
  for (const [z, y0, y1, w] of [[.55, 2.45, 3.02, .5], [1.25, 2.45, 2.98, .48], [1.87, 1.95, 2.5, .46], [2.4, 1.75, 2.32, .4]]) { barra(d, [-w, y0, z], [-w * .5, y1, z], .025, NEGRO, 5); barra(d, [-w * .5, y1, z], [w * .5, y1, z], .025, NEGRO, 5); barra(d, [w * .5, y1, z], [w, y0, z], .025, NEGRO, 5); }
  fuselaje([[-6.6, .09, 1.75, 2.05, 3], [-4.6, .17, 1.55, 2.1, 3], [-2.5, .3, 1.3, 2.15, 3]], B, () => false, () => '#ffffff', 12);
  aleta(p, [[-5.9, 1.9], [-6.55, 3.55], [-7.1, 3.55], [-6.8, 1.9]], .12, '#ffffff', true); aleta(p, [[-1.6, -5.4], [1.6, -5.4], [1.6, -5.95], [-1.6, -5.95]], .07, '#ffffff', false, 1.85);
  // turbinas a los lados, con sus bocas
  for (const s of [-1, 1]) { fuselaje(Array.from([[-1.75, .2, 2.2, 2.6], [-.9, .34, 2.12, 2.82], [.35, .34, 2.14, 2.8], [.6, .28, 2.2, 2.72]]), { p: new Proxy(p, { get: (o, k) => k === 'p' ? { push: (x, y, z) => o.p.push(x + s * .74, y, z) } : o[k] }), gl: p }, () => false, () => '#ffffff', 14); d.cyl(s * .74, 2.46, .62, .23, .23, .05, NEGRO, 14, 'z'); d.cyl(s * .74, 2.4, -1.86, .15, .19, .28, '#26282b', 12, 'z'); }
  // alas, depósitos, lanzacohetes y misiles
  for (const s of [-1, 1]) {
    aleta(p, [[s * .5, .55], [s * 2.35, .2], [s * 2.35, -.4], [s * .5, -.55]], .12, '#ffffff', false, 1.55);
    d.cyl(s * 1.35, 1.2, -.05, .25, .25, 1.45, '#4a5046', 14, 'z'); d.cyl(s * 1.35, 1.2, .7, .2, .2, .06, NEGRO, 14, 'z'); for (let k = 0; k < 7; k++) d.cyl(s * 1.35 + (k ? Math.cos(k * 1.047) * .13 : 0), 1.2 + (k ? Math.sin(k * 1.047) * .13 : 0), .74, .042, .042, .04, ACERO, 6, 'z');
    for (const dx of [-.14, .14]) for (const dy of [0, -.2]) { d.cyl(s * 2.05 + dx, 1.3 + dy, -.05, .065, .065, 1.2, CLARO, 8, 'z'); d.cyl(s * 2.05 + dx, 1.3 + dy, .62, .065, .01, .16, '#b3392f', 8, 'z'); }
    d.box(s * 1.35, 1.45, -.05, .08, .18, .5, ACERO); d.box(s * 2.05, 1.46, -.05, .4, .1, .5, ACERO);
    // tren de ruedas fijo
    barra(d, [s * .55, 1.05, .9], [s * 1.0, .28, 1.05], .06, '#2c2e33'); rueda(d, s * 1.08, .28, 1.05, .28);
  }
  barra(d, [0, 1.3, -5.6], [0, .2, -5.9], .045, '#2c2e33'); rueda(d, 0, .18, -5.9, .18);
  // torreta del morro y visor
  d.ball(0, .68, 2.55, .26, .2, .3, '#2c2e33', 12); d.cyl(0, .6, 3.15, .05, .045, .95, NEGRO, 8, 'z'); d.cyl(0, .6, 3.62, .065, .065, .1, NEGRO, 8, 'z'); d.ball(0, 1.28, 3.38, .24, .22, .22, '#24262b', 12); d.ball(0, 1.28, 3.57, .1, .1, .06, '#2b6d86', 10);
  d.cyl(0, 3.05, -.3, .13, .09, .62, '#2c2e33', 12);
  luces(l, 2.45, [0, 3.62, -6.9], 1.55, [0, .84, 1.7]);
  return { rotores: [{ en: [0, 3.42, -.3], largo: 5.4, palas: 4 }], cola: { en: [-.2, 2.75, -6.7], largo: .95, palas: 4 } };
}

/* ---------- Percherón: carga, casi un autobús que vuela, con un rotor delante y otro detrás ---------- */
function percheron(B) {
  const { p, d, l } = B;
  fuselaje([[-4.6, .7, 1.75, 3.1, 4], [-3.3, 1.22, .75, 3.15, 4.5], [0, 1.25, .62, 2.98, 4.5], [2.8, 1.25, .62, 2.98, 4.5], [3.8, 1.12, .7, 2.92, 3.4], [4.6, .72, .9, 2.5, 2.6], [4.95, .3, 1.15, 1.95, 2]], B,
    (x, y, z, h) => z > 3.75 && h > .48 && Math.abs(x) > .04 || z > 3.9 && h > .1 && h < .26 && Math.abs(x) > .25 || z > -2.9 && z < 2.6 && h > .56 && h < .76 && Math.abs(x) > 1 && ((z + 3) % 1.1) < .55,
    (x, y, z, h) => h > .3 && h < .4 ? '#f2b33d' : h < .14 ? '#8d9288' : '#ffffff', 28);
  // pilones de los rotores: el de atrás, mucho más alto
  fuselaje([[-4.7, .3, 3.0, 3.9, 3], [-3.9, .48, 2.95, 4.75, 3.4], [-3.1, .44, 2.95, 4.6, 3], [-2.1, .2, 2.95, 3.35, 3]], B, () => false, () => '#ffffff', 16);
  fuselaje([[1.7, .2, 2.9, 3.15, 3], [2.6, .46, 2.85, 3.68, 3], [3.4, .34, 2.85, 3.5, 3], [3.9, .14, 2.82, 3.05]], B, () => false, () => '#ffffff', 16);
  for (const s of [-1, 1]) {      // turbinas traseras, carenados de combustible y ruedas
    d.cyl(s * .92, 3.55, -3.5, .38, .38, 1.5, '#5d6258', 16, 'z'); d.cyl(s * .92, 3.55, -2.72, .28, .28, .06, NEGRO, 16, 'z'); d.cyl(s * .92, 3.55, -4.4, .22, .3, .35, '#26282b', 14, 'z'); d.box(s * .62, 3.5, -3.5, .3, .12, .8, ACERO);
    fuselaje([[-2.2, .1, .75, 1.2, 3], [-1.7, .3, .55, 1.4, 4], [1.9, .3, .55, 1.4, 4], [2.4, .1, .75, 1.2, 3]], { p: new Proxy(p, { get: (o, k) => k === 'p' ? { push: (x, y, z) => o.p.push(x + s * 1.38, y, z) } : o[k] }), gl: p }, () => false, () => '#ffffff', 14);
    for (const z of [2.5, -2.9]) { barra(d, [s * 1.1, 1.0, z], [s * 1.42, .42, z], .085, '#2c2e33'); rueda(d, s * 1.5, .38, z, .38); }
    d.box(s * 1.255, 1.75, 2.95, .02, 1.3, .06, '#3a3d44'); d.box(s * 1.255, 1.75, 2.15, .02, 1.3, .06, '#3a3d44'); d.box(s * 1.27, 1.55, 2.35, .03, .06, .2, CLARO);
  }
  // portón trasero con bisagras
  d.box(0, 1.05, -4.05, 1.7, .05, .06, NEGRO); for (const s of [-1, 1]) barra(d, [s * .85, 1.05, -4.0], [s * .62, 2.55, -4.55], .03, NEGRO);
  d.cyl(0, 3.95, 2.75, .14, .1, .55, '#2c2e33', 12); d.cyl(0, 4.95, -3.7, .14, .1, .55, '#2c2e33', 12);
  luces(l, 1.45, [0, 4.85, -4.6], 1.6, [0, .82, 4.45]);
  return { rotores: [{ en: [0, 4.3, 2.75], largo: 4.6, palas: 3 }, { en: [0, 5.3, -3.7], largo: 4.6, palas: 3, giro: -1 }] };
}

const HELICOPTEROS = { heli: libelula, helimil: avispon, helicarga: percheron }, cache = {};
function heliParts(tipo) {
  if (cache[tipo]) return cache[tipo];
  const B = { p: new Batch(), d: new Batch(), gl: new Batch(), l: new Batch() }, giran = HELICOPTEROS[tipo](B);
  return cache[tipo] = { paint: B.p.geo(), glass: B.gl.geo(), parts: B.d.geo(), lights: B.l.geo(), wheels: [], giran };
}

/* ---------- los rotores: palas sueltas con punta amarilla y el borrón del disco cuando giran ---------- */
function pala(b, largo, ancho) { b.box(largo / 2 + .15, 0, 0, largo - .3, .035, ancho, '#26282b'); b.box(largo - .12, 0, 0, .26, .04, ancho * 1.04, '#f2c33d'); b.box(.22, 0, 0, .44, .07, ancho * .55, ACERO); }
const geos = new Map();
function geoRotor(largo, palas, ancho) {
  const k = largo + ':' + palas; let g = geos.get(k); if (g) return g; const b = new Batch();
  for (let i = 0; i < palas; i++) { const una = new Batch(); pala(una, largo, ancho); const x = una.geo(); x.rotateY(i * 6.2831853 / palas); b.add(x, null); } b.cyl(0, 0, 0, .2, .16, .18, '#55585c', 14); b.ball(0, .14, 0, .13, .09, .13, ACERO, 10);
  geos.set(k, g = b.geo()); return g;
}
const discoMat = new THREE.MeshBasicMaterial({ color: 0x9aa0a8, transparent: true, opacity: .09, depthWrite: false, side: THREE.DoubleSide });
function montaRotores(g, giran, mat) {
  const u = g.userData; u.giros = [];
  for (const r of giran.rotores) { const h = new THREE.Group(); h.position.set(...r.en); const m = new THREE.Mesh(geoRotor(r.largo, r.palas, .26), mat); m.castShadow = true; h.add(m); const disco = new THREE.Mesh(new THREE.CircleGeometry(r.largo, 36), discoMat); disco.rotation.x = -Math.PI / 2; h.add(disco); g.add(h); u.giros.push({ o: h, eje: 'y', v: r.giro || 1, disco }); disco.visible = false; }
  const c = giran.cola; if (c) { const h = new THREE.Group(); h.position.set(...c.en); h.rotation.z = Math.PI / 2; const m = new THREE.Mesh(geoRotor(c.largo, c.palas, .11), mat); h.add(m); g.add(h); u.giros.push({ o: h, eje: 'y', v: 1.7 }); }
  u.rotor = u.giros[0].o;
}
function giraRotores(mesh, dt) { const l = mesh && mesh.userData.giros; if (!l) return; for (const r of l) { r.o.rotation.y += dt * 30 * r.v; if (r.disco) r.disco.visible = dt > 0; } }

export { aleta, barra, fuselaje, giraRotores, heliParts, montaRotores, rueda };
