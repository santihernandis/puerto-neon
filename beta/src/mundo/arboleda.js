/* Vegetación del Retiro: seis especies con hojas dibujadas, setos, rosaleda, parterre y hierba. Todo generado, sin fotos.
   Cada copa es un núcleo oscuro y opaco cubierto de ramilletes planos cuya normal mira hacia fuera: así la luz la trata como un volumen redondo. */
import { Batch, Q, canvasTex, clamp01, gfx, groundTex, lampMats, lin, seeded, skyU } from '../motor/gfx.js';
import { LAKE } from './madrid.js';
import { enColumnata } from './retiro.js';
import { SETOS_L, enParqueNuevo, sobreLaberinto } from './parque_nuevo.js';
import { CIPRESES, JARDINERAS, enLaguna, enPalacio } from './palacio.js';
import { CONTORNO, accesos } from './jardin.js';
import { ARBOLES_LATINA } from './latina.js';
import { AIRE } from './aire.js';
const ANCHA = 0, AGUJA = 1, FLOR = 2, HIERBA = 3;      // casillas de la lámina de hojas

/* ---------- lámina de hojas ---------- */
function laminaHojas() {
  const N = gfx.low ? 256 : 512, H = N / 2, c = document.createElement('canvas'), g = c.getContext('2d'), r = seeded(77); c.width = c.height = N; g.scale(H, H);
  const gris = v => { const n = Math.round(v * 255); return `rgb(${n},${n},${n})`; };
  const hoja = (x, y, a, l, w, col) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = col; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * .45, -w, l, 0); g.quadraticCurveTo(l * .45, w, 0, 0); g.fill(); g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = .004; g.beginPath(); g.moveTo(0, 0); g.lineTo(l * .9, 0); g.stroke(); g.restore(); };
  const en = (i, f) => { g.save(); g.translate(i % 2, i >> 1); g.beginPath(); g.rect(.01, .01, .98, .98); g.clip(); f(); g.restore(); };
  en(ANCHA, () => { for (let i = 0; i < 190; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * .39; hoja(.5 + Math.cos(a) * d, .5 + Math.sin(a) * d, a + (r() - .5) * 1.6, .08 + r() * .05, .03 + r() * .016, gris(.55 + r() * .3 + i / 190 * .15)); } });
  en(AGUJA, () => { for (let i = 0; i < 44; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * .38, x = .5 + Math.cos(a) * d, y = .5 + Math.sin(a) * d, v = .5 + r() * .5; g.strokeStyle = gris(v); g.lineWidth = .012; for (let k = 0; k < 22; k++) { const b = r() * 6.28, l = .06 + r() * .07; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(b) * l, y + Math.sin(b) * l); g.stroke(); } } });
  en(FLOR, () => { for (let i = 0; i < 34; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * .4, x = .5 + Math.cos(a) * d, y = .5 + Math.sin(a) * d, R = .05 + r() * .03; for (let k = 0; k < 5; k++) { g.fillStyle = gris(.78 + r() * .22); g.beginPath(); g.arc(x + Math.cos(k * 1.257 + a) * R * .55, y + Math.sin(k * 1.257 + a) * R * .55, R * .55, 0, 7); g.fill(); } g.fillStyle = gris(.55); g.beginPath(); g.arc(x, y, R * .24, 0, 7); g.fill(); } });
  en(HIERBA, () => { for (let i = 0; i < 46; i++) { const x = .12 + r() * .76, a = (x - .5) * 1.1 + (r() - .5) * .5, l = .35 + r() * .55; hoja(x, 1, a - Math.PI / 2, l, .022, gris(.5 + r() * .5)); } });
  // los píxeles vacíos toman un gris medio: si fueran negros, las hojas lejanas tendrían un cerco oscuro
  const im = g.getImageData(0, 0, N, N), d = im.data; for (let i = 0; i < d.length; i += 4) if (d[i + 3] < 200) { const k = d[i + 3] / 255; for (let j = 0; j < 3; j++) d[i + j] = d[i + j] * k + 175 * (1 - k); }
  const t = new THREE.DataTexture(new Uint8Array(d.buffer), N, N, THREE.RGBAFormat); t.encoding = THREE.sRGBEncoding; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = gfx.low ? 1 : 4; t.needsUpdate = true; return t;
}
// follaje tupido y opaco para setos y corazones de copa; se repite sin costura
const laminaFollaje = () => canvasTex(256, 256, (g, w) => { const r = seeded(31); g.fillStyle = '#4a4a4a'; g.fillRect(0, 0, w, w); for (let i = 0; i < 620; i++) { const x = r() * w, y = r() * w, a = r() * 6.28, l = 11 + r() * 9, v = Math.round(90 + i / 620 * 90 + r() * 75); g.fillStyle = `rgb(${v},${v},${v})`; for (const X of [x, x < 20 ? x + w : x - w]) for (const Y of [y, y < 20 ? y + w : y - w]) { g.save(); g.translate(X, Y); g.rotate(a); g.beginPath(); g.ellipse(0, 0, l / 2, l / 4.4, 0, 0, 7); g.fill(); g.restore(); } } }, true);
// lo que queda pegado a la cámara se deshace en puntitos para no tapar la vista
const CLAREO = f => f.replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
  { float cerca = 1. / gl_FragCoord.w; if (cerca < 5. && fract(52.98 * fract(dot(floor(gl_FragCoord.xy), vec2(.0671, .00584)))) > (cerca - 2.6) / 2.4) discard; }`);
// de noche, un resto de luz de luna en el verde: sin él, setos y copas quedaban negros
const conLuna = m => { m.emissive = lin('#5f8a78'); m.emissiveMap = m.map; m.emissiveIntensity = 0; lampMats.push([m, .2, 1]); return m; };
function materialFollaje() {
  const m = new THREE.MeshLambertMaterial({ map: laminaFollaje(), vertexColors: true }); m.onBeforeCompile = function (s) { THREE.Material.prototype.onBeforeCompile.call(this, s); s.fragmentShader = CLAREO(s.fragmentShader); }; return conLuna(m);
}
// hoja: la misma luz por las dos caras y un poco de viento
function materialHojas(map) {
  const m = new THREE.MeshLambertMaterial({ map, vertexColors: true, alphaTest: .42, side: THREE.DoubleSide });
  m.onBeforeCompile = function (s) {
    THREE.Material.prototype.onBeforeCompile.call(this, s); s.uniforms.viento = skyU.t; s.uniforms.racha = AIRE.racha; s.fragmentShader = CLAREO(s.fragmentShader.replace(/gl_FrontFacing/g, 'true'));
    s.vertexShader = 'uniform float viento, racha;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      { float f = smoothstep(.1, 7., position.y) * racha, o = position.x * .21 + position.z * .17; transformed.x += (sin(viento * 1.1 + o) * .13 + sin(viento * 3.7 + position.y * 2.3 + o * 5.) * .035) * f; transformed.z += (cos(viento * .9 + o * 1.3) * .1 + sin(viento * 4.3 + position.x * 2.1) * .035) * f; }`);
  };
  return m;
}

/* ---------- piezas ---------- */
const V = { ho: null, ma: null, fo: null, r: null };      // hojas sueltas, madera y tierra, follaje tupido, azar propio
const azar = (a, b) => a + (b - a) * V.r();
// ramillete cuadrado de lado s, orientado al azar alrededor de n; k = claridad
function ramillete(x, y, z, s, n, casilla, col, k, plano) {
  let ux = azar(-1, 1), uy = azar(-1, 1), uz = azar(-1, 1), d = ux * n[0] + uy * n[1] + uz * n[2]; if (!plano) d *= .45;      // cuanto menos se corrige, más se inclina la hoja respecto a la copa
  ux -= d * n[0]; uy -= d * n[1]; uz -= d * n[2]; let l = Math.hypot(ux, uy, uz) || 1; ux /= l; uy /= l; uz /= l;
  let wx = n[1] * uz - n[2] * uy, wy = n[2] * ux - n[0] * uz, wz = n[0] * uy - n[1] * ux; l = Math.hypot(wx, wy, wz) || 1; const h = s / 2; ux *= h; uy *= h; uz *= h; wx *= h / l; wy *= h / l; wz *= h / l;
  cuatro([[x - ux - wx, y - uy - wy, z - uz - wz], [x + ux - wx, y + uy - wy, z + uz - wz], [x + ux + wx, y + uy + wy, z + uz + wz], [x - ux + wx, y - uy + wy, z - uz + wz]], n, casilla, col, [k, k, k, k]);
}
function cuatro(v, n, casilla, col, k) {
  const b = V.ho, u0 = (casilla % 2) * .5 + .008, v0 = (casilla >> 1) * .5 + .008, e = .484, uv = [[u0, v0 + e], [u0 + e, v0 + e], [u0 + e, v0], [u0, v0]], c = lin(col);
  for (const i of [0, 1, 2, 0, 2, 3]) { b.p.push(...v[i]); b.n.push(...n); b.u.push(...uv[i]); b.c.push(c.r * k[i], c.g * k[i], c.b * k[i]); }
}
function mata(x, y, z, w, h, casilla, col) {      // dos planos cruzados de pie en el suelo
  const a = azar(0, 3.14); for (const g of [a, a + 1.57]) { const c = Math.cos(g) * w / 2, s = Math.sin(g) * w / 2; cuatro([[x - c, y, z - s], [x + c, y, z + s], [x + c, y + h, z + s], [x - c, y + h, z - s]], [0, 1, 0], casilla, col, [.55, .55, 1.05, 1.05]); }
}
function copa(x, y, z, rx, ry, rz, n, s, casilla, col, nucleo) {
  const baja = gfx.low; n = Math.max(5, Math.round(n * (baja ? .3 : 1))); s *= baja ? 1.55 : 1; const giro = azar(0, 6.28), tonos = Array.isArray(col) ? col : [col];
  if (nucleo) { const g = new THREE.IcosahedronGeometry(1, baja || rx < 1.2 ? 0 : 1), k = baja ? .84 : .76, uv = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * rx * 2.2, uv.getY(i) * ry * 1.2); for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i), n = .88 + .2 * Math.sin(X * 4.1 + giro) * Math.cos(Z * 3.7 + giro * 2) + .1 * Math.sin(Y * 5 + X * 3); p.setXYZ(i, X * n, Y * n, Z * n); }
    const at = V.fo.c.length; g.scale(rx * k, ry * k, rz * k); V.fo.add(g, tonos[0], new THREE.Matrix4().makeTranslation(x, y, z)); for (let i = at; i < V.fo.c.length; i++) V.fo.c[i] *= .62 + .3 * clamp01((V.fo.p[i - i % 3 + 1] - y) / ry + .4); }
  for (let i = 0; i < n; i++) {
    const v = 1 - 2 * (i + .5) / n, q = Math.sqrt(1 - v * v), a = i * 2.39996 + giro, f = azar(.78, 1.02), d = [Math.cos(a) * q, v, Math.sin(a) * q], m = [d[0], d[1] + .35, d[2]], l = Math.hypot(...m);
    ramillete(x + d[0] * rx * f, y + d[1] * ry * f, z + d[2] * rz * f, s * azar(.8, 1.2), m.map(t => t / l), casilla, tonos[i % tonos.length], (.82 + .5 * (v * .5 + .5)) * azar(.86, 1.14));
  }
}
function tronco(p0, p1, r0, r1, col, lados) {
  const d = new THREE.Vector3(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]), L = d.length(), g = new THREE.CylinderGeometry(r1, r0, L, gfx.low ? 5 : lados || 8, 1, true); g.translate(0, L / 2, 0);
  const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * .5, uv.getY(i) * L * .12);
  V.ma.add(g, col, new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())).setPosition(p0[0], p0[1], p0[2]));
}
const ramas = (x, y, z, n, L, h, r, col) => { if (gfx.low) return; const g = azar(0, 6.28); for (let i = 0; i < n; i++) { const a = g + i * 6.28 / n + azar(-.3, .3); tronco([x, y, z], [x + Math.cos(a) * L, y + h * azar(.8, 1.2), z + Math.sin(a) * L], r, r * .4, col, 5); } };

/* ---------- especies ---------- */
const ESPECIES = {
  castano(x, z, k) {
    const c = '#7a6552', T = ['#6b8f45', '#789c4b', '#5f843f']; tronco([x, 0, z], [x, 3.6 * k, z], .36 * k, .24 * k, c); ramas(x, 2.9 * k, z, 4, 1.7 * k, 1.9 * k, .13 * k, c); const g = azar(0, 6.28);
    copa(x, 6.2 * k, z, 2.7 * k, 2.6 * k, 2.7 * k, 44, 1.75 * k, ANCHA, T, true); for (let i = 0; i < (gfx.low ? 1 : 2); i++) { const a = g + i * 3.1; copa(x + Math.cos(a) * 1.8 * k, 5.1 * k + i * .5, z + Math.sin(a) * 1.8 * k, 1.7 * k, 1.4 * k, 1.7 * k, 20, 1.5 * k, ANCHA, T, true); }
  },
  platano(x, z, k) {
    const c = '#b8ad92', T = ['#8aa852', '#98b45c', '#7c9c4a'], e = azar(-.4, .4); tronco([x, 0, z], [x, 2.6 * k, z], .38 * k, .3 * k, c); tronco([x, 2.6 * k, z], [x + e, 6.4 * k, z - e], .3 * k, .18 * k, '#a49a80'); ramas(x + e * .5, 4.6 * k, z, 4, 2 * k, 2.2 * k, .12 * k, '#a49a80');
    if (!gfx.low) for (let i = 0; i < 5; i++) { const a = azar(0, 6.28), h = azar(.5, 2.3) * k, R = .345 * k; ramillete(x + Math.cos(a) * R, h, z + Math.sin(a) * R, .34, [Math.cos(a), 0, Math.sin(a)], ANCHA, '#7d7a5e', 1, true); }
    copa(x + e, 8.6 * k, z - e, 2.6 * k, 2.8 * k, 2.6 * k, 40, 1.8 * k, ANCHA, T, true); for (let i = 0; i < (gfx.low ? 1 : 2); i++) { const a = e * 9 + i * 2.8; copa(x + Math.cos(a) * 1.9 * k, (6.6 + i * .7) * k, z + Math.sin(a) * 1.9 * k, 1.7 * k, 1.5 * k, 1.7 * k, 18, 1.6 * k, ANCHA, T, true); }
  },
  pino(x, z, k) {
    const c = '#8a5f45', T = ['#5c8152', '#688d58', '#52764b'], e = azar(-.9, .9), f = azar(-.9, .9); tronco([x, 0, z], [x + e * .4, 3.6 * k, z + f * .4], .3 * k, .23 * k, c); tronco([x + e * .4, 3.6 * k, z + f * .4], [x + e, 7.6 * k, z + f], .23 * k, .15 * k, '#9a6b4b'); ramas(x + e * .8, 6.3 * k, z + f * .8, 5, 2.4 * k, 1.8 * k, .1 * k, c);
    copa(x + e, 8.7 * k, z + f, 3.7 * k, 1.25 * k, 3.7 * k, 52, 1.6 * k, AGUJA, T, true);
  },
  cipres(x, z, k) { const T = ['#4a7050', '#537a55', '#436749']; tronco([x, 0, z], [x, 1 * k, z], .17, .15, '#5d4a3a', 6); copa(x, 3.4 * k, z, .85 * k, 2.8 * k, .85 * k, 30, 1.05 * k, AGUJA, T, true); copa(x, 5.7 * k, z, .5 * k, 1.9 * k, .5 * k, 14, .8 * k, AGUJA, T, true); },
  cedro(x, z, k) {
    const T = ['#658a76', '#719682', '#5a7f6b']; tronco([x, 0, z], [x, 11 * k, z], .42 * k, .08, '#6b5746'); const R = [3.7, 3.4, 2.8, 2.1, 1.3], g = azar(0, 6.28);
    R.forEach((r, i) => { const y = (3.5 + i * 1.75) * k; copa(x + Math.cos(g + i * 2) * .5, y, z + Math.sin(g + i * 2) * .5, r * k, .5 * k, r * k, 26 - i * 3, 1.7 * k, AGUJA, T, i > 1 || gfx.low); ramas(x, y - .5, z, 5, r * .8 * k, .45, .09, '#6b5746'); }); copa(x, 11.6 * k, z, .6 * k, 1.2 * k, .6 * k, 8, .9 * k, AGUJA, T, false);
  },
  amor(x, z, k) {      // árbol del amor: florece en rosa antes de echar la hoja
    const T = ['#d873a6', '#e58fb8', '#c65f95'], g = azar(0, 6.28); for (let i = 0; i < 3; i++) { const a = g + i * 2.1; tronco([x, 0, z], [x + Math.cos(a) * 1.1 * k, 3.4 * k, z + Math.sin(a) * 1.1 * k], .15 * k, .08 * k, '#54423a', 6); copa(x + Math.cos(a) * 1.15 * k, (3.9 + i * .3) * k, z + Math.sin(a) * 1.15 * k, 1.55 * k, 1.15 * k, 1.55 * k, 22, 1.25 * k, FLOR, T, true); }
    for (let i = 0; i < (gfx.low ? 3 : 12); i++) { const a = azar(0, 6.28), d = azar(.3, 3) * k; ramillete(x + Math.cos(a) * d, .05 + i * .002, z + Math.sin(a) * d, gfx.low ? 2 : 1.1, [0, 1, 0], FLOR, T[i % 3], .8, true); }
  },
};

ESPECIES.calvo = (x, z, k) => {      // ciprés de los pantanos: tronco acampanado que sale del agua y copa de pluma, verde y cobre
  const T = ['#b0703c', '#8f8a48', '#c07f45'], c = '#7d5f4a'; tronco([x, -.1, z], [x, 1.5 * k, z], .62 * k, .3 * k, c, 9); tronco([x, 1.5 * k, z], [x, 9.6 * k, z], .3 * k, .06, c); if (!gfx.low) for (let i = 0; i < 5; i++) { const a = i * 1.26 + x; tronco([x + Math.cos(a) * .85 * k, -.1, z + Math.sin(a) * .85 * k], [x + Math.cos(a) * .2 * k, 1.3 * k, z + Math.sin(a) * .2 * k], .15 * k, .1 * k, c, 5); }
  [[3.6, 1.75], [5.3, 1.5], [7, 1.15], [8.7, .75], [10, .42]].forEach(([y, r], i) => copa(x, y * k, z, r * k, 1.05 * k, r * k, 20 - i * 3, 1.15 * k, AGUJA, T, true));
};
const helecho = (x, z, i) => { if (i % 3) copa(x, 1.25, z, .75, .65, .75, 16, .95, ANCHA, ['#6b8f45', '#7da050'], true); else { tronco([x, .6, z], [x, 3, z], .12, .08, '#7a6552', 6); copa(x, 3.4, z, 1.1, .6, 1.1, 18, 1.2, AGUJA, ['#6f9a4c', '#80a85a'], false); } };

/* ---------- jardinería ---------- */
function seto(x, z, w, d, h, col) {
  col = col || '#5a7f45'; const g = new THREE.BoxGeometry(w, h, d); g.translate(x, h / 2, z); const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, (Math.abs(n.getX(i)) > .5 ? p.getZ(i) : p.getX(i)) / 1.3, (Math.abs(n.getY(i)) > .5 ? p.getZ(i) : p.getY(i)) / 1.3);
  V.fo.add(g, col); if (gfx.low) return; const L = Math.max(w, d), m = Math.round(L * 3.4 * Math.max(1, h * 1.7)), bajo = h > 1 ? .1 : .45; for (let i = 0; i < m; i++) { const t = (i + .5) / m - .5, s = i % 3 - 1; ramillete(x + (w > d ? t * w : s * w * .46), s ? h * azar(bajo, .9) : h, z + (w > d ? s * d * .46 : t * d), .5, [w > d ? 0 : s * .8, s ? .6 : 1, w > d ? s * .8 : 0], ANCHA, i % 2 ? col : '#6a9150', azar(.85, 1.15)); }
}
function cono(x, z, h, r) { const g = new THREE.ConeGeometry(r, h, gfx.low ? 6 : 10, 1, true); g.translate(x, h / 2 + .1, z); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * r * 5, uv.getY(i) * h / 1.3); V.fo.add(g, '#4a7440'); if (!gfx.low) for (let i = 0; i < 16; i++) { const t = (i + .5) / 16, a = i * 2.4, q = r * (1 - t); ramillete(x + Math.cos(a) * q, h * t + .1, z + Math.sin(a) * q, .42, [Math.cos(a) * .85, .5, Math.sin(a) * .85], ANCHA, '#55804a', azar(.85, 1.15)); } }
function arriate(x, z, w, d, cols, h) {      // macizo de flores sobre tierra
  const g = new THREE.BoxGeometry(w, .16, d); g.translate(x, .08, z); V.ma.add(g, '#5a4433'); const paso = gfx.low ? 1.5 : .62, s = paso * 1.7; let i = 0;
  for (let u = -w / 2 + paso / 2; u < w / 2; u += paso) for (let v = -d / 2 + paso / 2; v < d / 2; v += paso, i++) { const X = x + u + azar(-.12, .12), Z = z + v + azar(-.12, .12); if (i % 2 && !gfx.low) mata(X, .12, Z, s * .8, h * .8, HIERBA, '#5f8f3a'); ramillete(X, .12 + h * azar(.7, 1), Z, s, [0, 1, 0], FLOR, cols[i % cols.length], azar(.85, 1.1), gfx.low); }
}
function rosal(x, z, col, k) { copa(x, .55 * k, z, .5 * k, .5 * k, .5 * k, 9, .75 * k, ANCHA, '#3f6e33', true); for (let i = 0; i < (gfx.low ? 2 : 6); i++) { const a = i * 2.4, t = azar(.2, .5) * k; ramillete(x + Math.cos(a) * t, azar(.75, 1.15) * k, z + Math.sin(a) * t, (gfx.low ? .7 : .42) * k, [Math.cos(a) * .5, .85, Math.sin(a) * .5], FLOR, col, azar(.9, 1.1)); } }

const ROSALEDA = { x: 329.5, z: 33, r: 8.6 }, PARTERRE = [[330, 140], [358, 140], [330, 166], [358, 166]];
function rosaleda(suelo, addSolid) {
  const { x, z, r } = ROSALEDA, C = ['#d8324a', '#f2b5c4', '#f4e3b0', '#e8703f', '#f7f3ee', '#b51f5c']; suelo.disc(x, z, 0, r + 1.6);
  [2.6, 5.4, 8.2].forEach((R, j) => { const n = Math.round(R * (gfx.low ? 1.7 : 3)); for (let i = 0; i < n; i++) { const a = (i + .5) / n * 6.2832, c = Math.min(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))) * R; if (j && c < 1.25) continue; rosal(x + Math.cos(a) * R, z + Math.sin(a) * R, C[(j * 2 + (i * 3 / n | 0)) % 6], j ? 1 : .85); } });
  tronco([x, 0, z], [x, 1.5, z], .5, .3, '#cfc4ad', 10); copa(x, 1.95, z, .9, .6, .9, 12, .7, FLOR, C[1], true); addSolid(x - .7, x + .7, z - .7, z + .7, 2);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, c = Math.cos(a), s = Math.sin(a), X = x + c * (r + .8), Z = z + s * (r + .8), at = t => [X - s * 1.5 * Math.cos(t), 1.9 + 1.1 * Math.sin(t), Z + c * 1.5 * Math.cos(t)];      // arcos de hierro cubiertos de rosas
    for (const e of [-1, 1]) { const q = [X + s * 1.5 * e, 0, Z - c * 1.5 * e]; tronco(q, [q[0], 1.9, q[2]], .05, .05, '#2c3a34', 5); addSolid(q[0] - .15, q[0] + .15, q[2] - .15, q[2] + .15, 2); for (let k = 0; k < (gfx.low ? 2 : 8); k++) ramillete(q[0], .3 + k * (gfx.low ? .9 : .22), q[2], .8, [c * .8, .5, s * .8], k % 2 ? FLOR : ANCHA, k % 2 ? C[i] : '#3f6e33', 1); }
    const m = gfx.low ? 5 : 17; for (let k = 0; k <= m; k++) { const p = at(k / m * 3.1416); ramillete(p[0], p[1], p[2], .85, [c * .6, .8, s * .6], k % 2 ? FLOR : ANCHA, k % 2 ? C[i] : '#3f6e33', 1); } }
}
function parterre(suelo, addSolid) {
  const F = [['#e0455a', '#f6d8df'], ['#f1c232', '#f7efc9'], ['#8a5fc0', '#d9c6ee'], ['#ee7a38', '#f8dcae']];
  PARTERRE.forEach(([x, z], j) => { const W = 9.4, D = 9, h = .55; for (const s of [-1, 1]) for (const t of [-1, 1]) { seto(x + t * (W / 2 + .7), z + s * D, W - 1.4, .7, h); seto(x + s * W, z + t * (D / 2 + .7), .7, D - 1.4, h); addSolid(x + t * (W / 2 + .7) - W / 2 + .7, x + t * (W / 2 + .7) + W / 2 - .7, z + s * D - .35, z + s * D + .35, h); addSolid(x + s * W - .35, x + s * W + .35, z + t * (D / 2 + .7) - D / 2 + .7, z + t * (D / 2 + .7) + D / 2 - .7, h); cono(x + s * W, z + t * D, 2.3, .75); }
    for (const s of [-1, 1]) for (const t of [-1, 1]) { arriate(x + s * 4.9, z + t * 4.7, 5.2, 4.8, F[j], .5); for (const [a, b, w, d] of [[0, 2.7, 6, .4], [0, -2.7, 6, .4], [2.9, 0, .4, 5.4], [-2.9, 0, .4, 5.4]]) seto(x + s * 4.9 + a, z + t * 4.7 + b, w, d, .3, '#668c4c'); }
    suelo.franja(x - .95, x + .95, z - D - 1, z + D + 1); suelo.franja(x - W - 1, x + W + 1, z - .95, z + .95); suelo.disc(x, z, 0, 2.2); cono(x, z, 3, .95); addSolid(x - .6, x + .6, z - .6, z + .6, 3); });
}

/* ---------- plantación ---------- */
const PASEOS = [[312, 318, -48, 180], [370, 376, -48, 180], [341, 347, 0, 200], [341, 347, -84, -42], [312, 376, -48, -42], [312, 376, 0, 6], [312, 376, 60, 65], [312, 376, 120, 126], [279, 409, 176, 181],
  [341, 347, -112, -84], [292, 398, -107, -101], [292, 298, -154, -101], [392, 398, -154, -101], [341, 347, 200, 216], [290, 398, 209, 215], [297, 303, 209, 272], [387, 393, 209, 272]];
const PLANTADOS = [];
function plantaRetiro(city, addSolid, suelo, bancos) {      // bancos: sitios ocupados [x, z, _, radio]
  V.ho = new Batch(); V.ma = new Batch(); V.fo = new Batch(); V.r = seeded(2411); PLANTADOS.length = 0; const baja = gfx.low;
  const pasos = [...PASEOS, ...accesos()], enPaseo = (x, z, m) => pasos.some(p => x > p[0] - m && x < p[1] + m && z > p[2] - m && z < p[3] + m);
  const reservado = (x, z, m) => (Math.abs(x - LAKE.x) < LAKE.hw + 2 + m && Math.abs(z - LAKE.z) < LAKE.hd + 2 + m) || enColumnata(x, z) || enColumnata(x - m, z) || enPalacio(x, z, m) || enLaguna(x, z, 3.2 + m) || Math.hypot(x - 344, z - 153) < 8 + m || Math.hypot(x - ROSALEDA.x, z - ROSALEDA.z) < ROSALEDA.r + 1.5 + m || PARTERRE.some(p => Math.abs(x - p[0]) < 10.6 + m && Math.abs(z - p[1]) < 10.2 + m) || (Math.abs(x - 329) < 8 && z < -38 && z > -44);
  const planta = (esp, x, z, k, sep) => { x += azar(-.35, .35); z += azar(-.35, .35); if (x < CONTORNO.x0 + .9 || x > CONTORNO.x1 - .9 || z < CONTORNO.z0 + .9 || z > CONTORNO.z1 - .9 || enParqueNuevo(x, z, .4) || sobreLaberinto(x, z, 5) || enPaseo(x, z, .8) || reservado(x, z, .6) || bancos.some(b => Math.hypot(b[0] - x, b[1] - z) < b[3]) || PLANTADOS.some(p => Math.hypot(p.x - x, p.z - z) < (sep || 4))) return false; ESPECIES[esp](x, z, k * azar(.9, 1.12)); PLANTADOS.push({ x, z, esp }); addSolid(x - .35, x + .35, z - .35, z + .35, 5); return true; };
  rosaleda(suelo, addSolid); parterre(suelo, addSolid); for (const q of SETOS_L) seto(...q, 2, '#4f7540');
  /* alamedas a los dos lados de los paseos largos */
  const paso = baja ? 14 : 9.5; for (let z = -78, i = 0; z < 200; z += paso, i++) { for (const x of [309.6, 378.4]) planta('castano', x, z, 1, 6); if (z > 6 && z < 120) for (const x of [320.4, 367.6]) planta('castano', x, z + paso / 2, .92, 6); if ((z > 8 && z < 58) || z > 182 || z < -50) for (const x of [338.4, 349.6]) planta('platano', x, z, 1, 6); }
  /* pantalla de árboles hacia la calle */
  for (let z = -80, i = 0; z < 200; z += baja ? 17 : 11, i++) for (const x of [303.2, 384.8]) planta(['platano', 'pino', 'castano', 'platano', 'cedro'][(i + (x > 344 ? 2 : 0)) % 5], x, z + (x > 344 ? 5 : 0), .95, 5.4);
  /* lo nuevo: bosquetes con claros entre ellos, no una pantalla */
  { const E = ['castano', 'platano', 'pino', 'cedro', 'amor', 'castano'], paso_ = baja ? 11 : 7.2; for (let x = CONTORNO.x0 + 3; x < CONTORNO.x1 - 2; x += paso_) for (let z = CONTORNO.z0 + 3; z < CONTORNO.z1 - 2; z += paso_) { if (x > 301 && x < 387 && z > -82 && z < 200) continue; const claro = Math.sin(x * .11 + z * .047) + Math.sin(z * .083 - x * .031); if (claro > -.15) planta(E[((x * 3 + z * 7) | 0) % 6 + (z + x < 0 ? 0 : 0)] || 'pino', x + azar(-2, 2), z + azar(-2, 2), azar(.85, 1.2), 4.6); } }
  /* grupos: pinar al norte, cedros en la pradera, árboles del amor en los cruces */
  for (const [e, x, z, k] of [['pino', 326, -62, 1.1], ['pino', 332, -72, 1], ['pino', 322, -75, .95], ['pino', 358, -62, 1.05], ['pino', 364, -73, 1.1], ['pino', 355, -76, .9], ['cedro', 358.5, 33, 1.15], ['castano', 360, 48, 1], ['platano', 357, 16, .95], ['cedro', 326, 76, 1], ['pino', 325, 108, 1], ['pino', 363, 78, 1], ['cedro', 362, 108, 1.05]]) planta(e, x, z, k);
  for (const [x, z] of [[320.5, 9.5], [337.5, 9.5], [320.5, 56.5], [367.5, 9.5], [350.5, 56.5], [350.5, 68.5], [337.5, 68.5], [320.5, 68.5], [337.5, 117], [350.5, 117], [367.5, 117], [309, 2.5], [321, 192], [334, 189], [354, 189], [367, 192], [306, -30], [306, -14]]) planta('amor', x, z, 1, 3.4);
  for (const [x, z] of [[329, 75], [329, 81], [329, 87], [329, 93], [359, 75], [359, 81], [359, 87], [359, 93]]) planta('cipres', x, z, 1, 3);
  for (const [x, z, k] of CIPRESES) { ESPECIES.calvo(x, z, k); PLANTADOS.push({ x, z, esp: 'calvo' }); addSolid(x - .4, x + .4, z - .4, z + .4, 5); } JARDINERAS.forEach(([x, z], i) => helecho(x, z, i));
  /* setos bajos en los bordes del paseo central */
  for (const [z0, z1] of [[8, 58], [184, 198]]) for (let z = z0; z < z1; z += 10) for (const x of [340.3, 347.7]) if (!bancos.some(b => Math.abs(b[0] - x) < b[3] && b[1] > z + 1 && b[1] < z + 7 && b[3] > 1.6)) seto(x, z + 4, .55, 7.6, .42);
  /* pradera: hierba alta y margaritas, solo si el móvil puede */
  if (!baja) for (let i = 0; i < 3000; i++) { const x = azar(CONTORNO.x0 + 1, CONTORNO.x1 - 1), z = azar(CONTORNO.z0 + 1, CONTORNO.z1 - 1), cerca = !enPaseo(x, z, .25) && !enParqueNuevo(x, z, 0) && !bancos.some(b => b[3] > 1.6 && Math.hypot(b[0] - x, b[1] - z) < b[3]) && !reservado(x, z, -.6); if (!cerca) continue; const b = V.r(); if (b < .72) mata(x, .02, z, azar(.6, 1.1), azar(.18, .4), HIERBA, ['#7a9c45', '#6a8f3c', '#8aa650'][i % 3]); else ramillete(x, .16, z, azar(.35, .7), [0, 1, 0], FLOR, ['#fbf8ee', '#f3d34a', '#fbf8ee', '#b79be0'][i % 4], 1, true); }
  for (const [e, x, z, k] of ARBOLES_LATINA) ESPECIES[e](x, z, k);      // los de las plazuelas de La Latina
  const mh = conLuna(materialHojas(laminaHojas())), sombra = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: mh.map, alphaTest: .42, side: THREE.DoubleSide });
  if (Q().sh > 1024) {      // solo proyecta sombra uno de cada tres ramilletes: el corazón de la copa ya da casi toda
    const b = new Batch(), o = V.ho; for (let i = 0; i < o.p.length; i += 54) { b.p.push(...o.p.slice(i, i + 18)); b.n.push(...o.n.slice(i, i + 18)); b.c.push(...o.c.slice(i, i + 18)); const u = i / 3 * 2; b.u.push(...o.u.slice(u, u + 12)); }
    const s = b.chunks(new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), true, 0, 44); for (const m of s.children) { m.customDepthMaterial = sombra; m.receiveShadow = false; m.userData.reflejo = 1; } city.add(s);
  }
  const hojas = V.ho.chunks(mh, false, 3, 44), macizo = V.ma.chunks(new THREE.MeshLambertMaterial({ map: groundTex('#ffffff', .3, .35), vertexColors: true, side: THREE.DoubleSide }), true, 0, 44), follaje = V.fo.chunks(materialFollaje(), true, 0, 44);
  for (const g of [hojas, macizo, follaje]) for (const m of g.children) m.userData.reflejo = 34;      // de lejos no se nota en el agua
  city.add(macizo, follaje, hojas); V.ho = V.ma = V.fo = null;
}

export { PLANTADOS, plantaRetiro };
