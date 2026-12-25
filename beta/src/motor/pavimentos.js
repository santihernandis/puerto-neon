/* Texturas de suelo hechas píxel a píxel: cada pavimento es una función que da altura y color, y de la altura sale el relieve. */
import { AMBIENTE, cloudField, datosTex, gfx, seeded, std } from './gfx.js';
const mod = (a, n) => ((a % n) + n) % n, azar2 = (i, j, k) => { const s = Math.sin(i * 127.1 + j * 311.7 + (k || 0) * 74.7) * 43758.5453; return s - Math.floor(s); };
const borde = (u, v, w, h, j, b) => Math.min(1, Math.max(0, (Math.min(u, w - u, v, h - v) - j / 2) / b));      // 0 en la junta, 1 en la pieza
// {m: metros que cubre la textura, f(x, z, grano) → [altura en mm, tono, r, g, b]}; x, z en metros
const PIEZAS = {
  // losa de granito de 60 x 40 a rompejuntas
  granito: { m: 2.4, f(x, z, g) { const j = Math.floor(z / .4), X = mod(x + (j % 2) * .3, 2.4), i = Math.floor(X / .6), t = azar2(i, j), b = borde(X % .6, z % .4, .6, .4, .007, .006); return [b * 3 + t * 1.2 + g * .5, (.55 + .45 * b) * (.86 + t * .2) * (1 + (g > .4 ? -.24 : g < -.41 ? .16 : g * .12)), 138, 134 - t * 3, 127 - t * 7]; } },
  // loseta hidráulica de 20 x 20 con cuatro pastillas
  loseta: { m: 1.6, f(x, z, g) { const i = Math.floor(x / .2), j = Math.floor(z / .2), t = azar2(i, j, 3), raro = t > .955, b = borde(x % .1, z % .1, .1, .1, .011, .009), c = borde(x % .2, z % .2, .2, .2, .005, .003); return [b * 3 + c + t * 1.6 + g * .3, (.6 + .4 * b) * (.75 + .25 * c) * (raro ? 1.13 : .9 + t * .12) * (1 + g * .13), 145, 141, raro ? 124 : 133]; } },
  // losa de 40 x 40 con árido visto
  losa: { m: 2.4, f(x, z, g) { const i = Math.floor(x / .4), j = Math.floor(z / .4), t = azar2(i, j, 7), b = borde(x % .4, z % .4, .4, .4, .007, .004), a = azar2(Math.floor(x / .011), Math.floor(z / .011), 9); return [b * 2.4 + t * 1.5 + a * 1.1, (.58 + .42 * b) * (.9 + t * .13) * (a > .84 ? 1.15 : a < .16 ? .8 : 1) * (1 + g * .08), 139, 134, 124]; } },
  // adoquín de granito: hiladas de 11 cm y piezas de largo desigual, abombadas
  adoquin: { m: 2.2, f(x, z, g) { const n = 20, h = 2.2 / n, j = Math.floor(z / h), k = 13, d = azar2(j, 5) * .17, w = 2.2 / k, X = mod(x + d, 2.2); let i = Math.floor(X / w), c = l => l * w + (azar2(mod(l, k), j, 2) - .5) * .055; if (X < c(i)) i--; else if (X > c(i + 1)) i++; const x0 = c(i), x1 = c(i + 1), t = azar2(mod(i, k), j, 4), b = borde(X - x0, z - j * h, x1 - x0, h, .014, .028), y = Math.sqrt(b); return [y * 11 + t * 4 + g, (.42 + .58 * y) * (.76 + t * .34) * (1 + g * .16), 138 + t * 8, 131, 122 - t * 6]; } },
  // adoquín de hormigón de 20 x 10 en espiga
  espiga: { m: 1.6, f(x, z, g) { const q = .1, i = Math.floor(x / q), j = Math.floor(z / q), m = mod(i - j, 4), H = m < 2, i0 = H ? i - m : i, j0 = H ? j : j - (3 - m), t = azar2(mod(i0, 16), mod(j0, 16), H ? 1 : 2), b = borde(x - i0 * q, z - j0 * q, H ? .2 : .1, H ? .1 : .2, .006, .008); return [b * 4 + t * 1.6 + g * .5, (.52 + .48 * b) * (.84 + t * .22) * (1 + g * .13), 152, 136 - t * 12, 121 - t * 15]; } },
  // baldosa de botones para los vados
  botones: { m: .8, f(x, z, g) { const b = borde(x % .2, z % .2, .2, .2, .005, .004), u = (x % .05) - .025, v = (z % .05) - .025, r = Math.hypot(u, v), y = Math.min(1, Math.max(0, (.0155 - r) / .005)), t = azar2(Math.floor(x / .2), Math.floor(z / .2)); return [b * 2 + y * 5, (.62 + .38 * b) * (.86 + y * .2) * (.92 + t * .12) * (1 + g * .1), 172, 92, 78]; } },
  // aglomerado: betún gastado y árido de varios tamaños
  asfalto: { m: 3.2, f(x, z, g) { let p = 0, tono = 0; const n = 152, q = 3.2 / n, i = Math.floor(x / q), j = Math.floor(z / q); for (let u = -1; u < 2; u++) for (let v = -1; v < 2; v++) { const a = mod(i + u, n), b = mod(j + v, n), c = azar2(a, b, 8), d = 1 - Math.hypot(x - (i + u + azar2(a, b, 5)) * q, z - (j + v + azar2(a, b, 6)) * q) / (.003 + c * c * .009); if (d > p) { p = d; tono = azar2(a, b, 9); } } return [Math.sqrt(p) * 2 + g * 1.1, .8 + g * .3 + (p > 0 ? (tono > .86 ? .42 : tono > .5 ? .14 : -.08) * Math.min(1, p * 3) : 0), 67, 66, 66]; } },
  // pieza de bordillo de un metro (dos por textura)
  bordillo: { m: 2, f(x, z, g) { const i = Math.floor(x), t = azar2(i, 3, 3), b = borde(x % 1, .5, 1, 1, .012, .008); return [b * 3 + g, (.5 + .5 * b) * (.93 + t * .12) * (1 + (g > .38 ? -.26 : g * .16)), 168, 164, 156]; } },
};
const hechas = {};
function texturas(n) {
  if (hechas[n]) return hechas[n]; const { m, f } = PIEZAS[n], N = gfx.low ? 256 : 512, r = seeded(n.length * 7 + 3), H = new Float32Array(N * N), d = new Uint8ClampedArray(N * N * 4);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const k = y * N + x, q = f((x + .5) / N * m, (y + .5) / N * m, r() - .5), s = q[1] * (1 + (cloudField[((y * 256 / N) | 0) * 256 + ((x * 256 / N) | 0)] - .5) * .16); H[k] = q[0]; d[k * 4] = q[2] * s; d[k * 4 + 1] = q[3] * s; d[k * 4 + 2] = q[4] * s; d[k * 4 + 3] = 255;
  }
  const o = hechas[n] = { m, map: datosTex(d, N, N, true), nor: null }; if (gfx.flat) return o;
  const e = new Uint8ClampedArray(N * N * 4), px = m * 1000 / N; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const k = y * N + x, a = (H[y * N + (x + 1) % N] - H[y * N + (x + N - 1) % N]) / (2 * px), b = (H[((y + 1) % N) * N + x] - H[((y + N - 1) % N) * N + x]) / (2 * px), l = Math.hypot(a, b, 1); e[k * 4] = (.5 - a / l * .5) * 255; e[k * 4 + 1] = (.5 - b / l * .5) * 255; e[k * 4 + 2] = (.5 + .5 / l) * 255; e[k * 4 + 3] = 255; }
  o.nor = datosTex(e, N, N, false); o.nor.anisotropy = gfx.quality === 'alta' ? 4 : 1; o.map.anisotropy = gfx.quality === 'alta' ? 8 : 4; return o;
}
/* manchas grandes que rompen la repetición: suciedad, zonas más claras y goterones */
const ruidoS = { value: null };
function manchado(m, fuerza, metros) {
  if (!ruidoS.value) { const d = new Uint8ClampedArray(256 * 256 * 4), c = (x, y) => cloudField[(y & 255) * 256 + (x & 255)]; for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { const k = (y * 256 + x) * 4; d[k] = c(x, y) * 255; d[k + 1] = c(x * 4 + 91, y * 4 + 37) * 255; d[k + 2] = c(x * 3 + 17, y * 3 + 150) * 255; d[k + 3] = 255; } ruidoS.value = datosTex(d, 256, 256, false); ruidoS.value.anisotropy = 1; }
  const u = { value: new THREE.Vector3(metros / 43, metros / 11, fuerza) };
  m.onBeforeCompile = function (s) {
    THREE.Material.prototype.onBeforeCompile.call(this, s); s.uniforms.ruidoS = ruidoS; s.uniforms.ruidoK = u; s.uniforms.ambiente = AMBIENTE.luz; const mate = this.userData.mate;
    s.fragmentShader = 'uniform sampler2D ruidoS; uniform vec3 ruidoK, ambiente;\n' + (mate ? s.fragmentShader.replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse += ambiente * diffuseColor.rgb;\n#include <aomap_fragment>') : s.fragmentShader).replace('#include <map_fragment>', `#include <map_fragment>
      { vec2 n = texture2D(ruidoS, vUv * ruidoK.x).rg; diffuseColor.rgb *= 1. + ruidoK.z * ((n.x - .5) * 1.1 + (n.y - .5) * .7 - smoothstep(.62, .8, n.y) * .34); }`);
  }; m.customProgramCacheKey = () => 'manchado' + (m.userData.mate ? 1 : 0); return m;
}
function matSuelo(n, o) {
  const t = texturas(n), p = Object.assign({ map: t.map, vertexColors: true, roughness: n === 'asfalto' ? .9 : .84 }, o); let m;
  if (gfx.flat) { delete p.roughness; m = new THREE.MeshLambertMaterial(p); } else { if (n !== 'bordillo' || gfx.quality === 'alta') p.normalMap = t.nor; if (gfx.quality === 'media' && !window.SUELO_CARO) { delete p.roughness; m = new THREE.MeshPhongMaterial(Object.assign(p, { specular: new THREE.Color(.06, .06, .06), shininess: 2 })); m.userData.mate = true; } else m = std(p, .55); }
  return manchado(m, n === 'asfalto' ? .62 : .42, t.m);
}

/* ---------- calcomanías de la calzada ---------- */
// cuadros de una lámina de 4 x 4
const CALCO = { redonda: 0, cuadrada: 1, sumidero: 2, parche: 3, grieta: 4, cuarteado: 5, aceite: 6, rodada: 7, pintura: 8, zanja: 9, frenada: 10, registro: 11 };
function laminaCalzada() {
  const N = gfx.low ? 512 : 1024, C = 256, l = document.createElement('canvas'); l.width = l.height = N; const g = l.getContext('2d', { willReadFrequently: true }), r = seeded(77); g.scale(N / 1024, N / 1024);
  const en = (n, f) => { const k = CALCO[n]; g.save(); g.translate((k % 4) * C, (k >> 2) * C); g.beginPath(); g.rect(3, 3, C - 6, C - 6); g.clip(); f(); g.restore(); };
  const quebrada = (x, y, a, n, p, gr) => { g.lineWidth = gr; g.beginPath(); g.moveTo(x, y); for (let i = 0; i < n; i++) { a += (r() - .5) * 1.1; x += Math.cos(a) * p; y += Math.sin(a) * p; g.lineTo(x, y); if (r() < .16 && n > 6) { g.stroke(); quebrada(x, y, a + (r() < .5 ? 1 : -1) * .9, n >> 2, p, gr * .6); g.lineWidth = gr; g.beginPath(); g.moveTo(x, y); } } g.stroke(); };
  const hierro = () => { for (let i = 0; i < 500; i++) { g.fillStyle = r() < .5 ? 'rgba(20,16,12,.25)' : 'rgba(190,150,110,.13)'; g.fillRect(r() * C, r() * C, 2 + r() * 4, 2); } };
  en('redonda', () => { const o = (R, c) => { g.fillStyle = c; g.beginPath(); g.arc(128, 128, R, 0, 7); g.fill(); }; o(124, 'rgba(38,38,38,.8)'); o(112, '#5d5a55'); o(104, '#2b2a28'); o(99, '#57534d'); g.fillStyle = '#77716a'; for (let i = -7; i < 8; i++) for (let j = -7; j < 8; j++) if (Math.hypot(i, j) < 6.6 && Math.abs(j) > 1.4) { g.save(); g.translate(128 + i * 12.6, 128 + j * 12.6); g.rotate((i + j) % 2 ? .78 : -.78); g.fillRect(-5, -1.8, 10, 3.6); g.restore(); } g.fillStyle = '#8a847b'; g.font = 'bold 21px sans-serif'; g.textAlign = 'center'; g.fillText('AGUAS NEÓN', 128, 135); });
  en('cuadrada', () => { g.fillStyle = 'rgba(40,40,40,.85)'; g.fillRect(6, 6, 244, 244); g.fillStyle = '#6a6761'; g.fillRect(16, 16, 224, 224); g.fillStyle = '#292826'; g.fillRect(22, 22, 212, 212); for (const x of [25, 130]) { g.fillStyle = '#5b5751'; g.fillRect(x, 25, 101, 206); g.fillStyle = '#7b766e'; for (let i = 0; i < 8; i++) for (let j = 0; j < 16; j++) g.fillRect(x + 5 + i * 12 + (j % 2) * 4, 30 + j * 12.4, 6, 6); } hierro(); });
  en('sumidero', () => { g.fillStyle = '#6b6862'; g.fillRect(4, 40, 248, 176); g.fillStyle = '#12110f'; g.fillRect(14, 50, 228, 156); g.fillStyle = '#77736b'; for (let i = 0; i < 12; i++) g.fillRect(16 + i * 19.2, 50, 9, 156); g.fillRect(14, 122, 228, 10); hierro(); });
  en('parche', () => { g.fillStyle = 'rgba(30,30,32,.92)'; g.beginPath(); g.moveTo(14, 20); for (const [x, y] of [[90, 14], [242, 18], [238, 130], [244, 240], [120, 236], [16, 243], [20, 120]]) g.lineTo(x, y); g.closePath(); g.fill(); g.strokeStyle = 'rgba(12,12,13,.95)'; g.lineWidth = 8; g.stroke(); for (let i = 0; i < 1600; i++) { g.fillStyle = r() < .5 ? 'rgba(0,0,0,.3)' : 'rgba(130,130,130,.1)'; g.fillRect(20 + r() * 214, 22 + r() * 212, 2.4, 2.4); } });
  en('grieta', () => { g.strokeStyle = 'rgba(12,12,13,.9)'; quebrada(10, 120, .1, 34, 9, 5); g.strokeStyle = 'rgba(22,22,24,.75)'; quebrada(60, 40, .5, 22, 9, 3); });
  en('cuarteado', () => { const p = []; for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) p.push([i * 30 + (r() - .5) * 20 + 8, j * 30 + (r() - .5) * 20 + 8]); for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) { const a = p[i * 9 + j], d = Math.hypot(a[0] - 128, a[1] - 128); if (d > 118) continue; g.strokeStyle = `rgba(14,14,15,${.95 - d / 160})`; g.lineWidth = 4.2 - d / 45; for (const b of [i < 8 && p[(i + 1) * 9 + j], j < 8 && p[i * 9 + j + 1]]) if (b && r() < .9) { g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo((a[0] + b[0]) / 2 + (r() - .5) * 9, (a[1] + b[1]) / 2 + (r() - .5) * 9); g.lineTo(b[0], b[1]); g.stroke(); } } });
  en('aceite', () => { for (let i = 0; i < 26; i++) { const x = 128 + (r() - .5) * 120, y = 128 + (r() - .5) * 120, R = 10 + r() * 44, d = g.createRadialGradient(x, y, 0, x, y, R); d.addColorStop(0, 'rgba(10,10,12,.3)'); d.addColorStop(1, 'rgba(10,10,12,0)'); g.fillStyle = d; g.fillRect(0, 0, C, C); } });
  en('rodada', () => { const d = g.createLinearGradient(0, 0, C, 0); d.addColorStop(0, 'rgba(18,18,20,0)'); d.addColorStop(.5, 'rgba(18,18,20,.34)'); d.addColorStop(1, 'rgba(18,18,20,0)'); g.fillStyle = d; g.fillRect(0, 0, C, C); });
  en('zanja', () => { g.fillStyle = 'rgba(34,34,36,.88)'; g.fillRect(12, 0, 232, C); g.fillStyle = 'rgba(12,12,13,.95)'; g.fillRect(8, 0, 9, C); g.fillRect(239, 0, 9, C); for (let i = 0; i < 1500; i++) { g.fillStyle = r() < .5 ? 'rgba(0,0,0,.28)' : 'rgba(130,130,130,.09)'; g.fillRect(18 + r() * 218, r() * C, 2.4, 2.4); } });
  en('frenada', () => { for (const x of [70, 186]) for (let i = 0; i < 9; i++) { g.fillStyle = `rgba(12,12,13,${.1 + r() * .16})`; g.fillRect(x - 17 + i * 4 + r() * 3, 8 + r() * 40, 3 + r() * 3, 150 + r() * 80); } });
  en('registro', () => { g.fillStyle = 'rgba(60,57,52,.9)'; g.fillRect(6, 6, 244, 244); g.fillStyle = '#7d7870'; g.fillRect(16, 16, 224, 224); g.fillStyle = '#5a564f'; g.fillRect(30, 30, 196, 196); g.fillStyle = '#89837a'; for (let i = 0; i < 6; i++) g.fillRect(40, 42 + i * 31, 176, 12); hierro(); });
  const d = g.getImageData(0, 0, N, N), D = d.data, k = CALCO.pintura, x0 = (k % 4) * N / 4, y0 = (k >> 2) * N / 4, q = seeded(12);
  for (let y = 0; y < N / 4; y++) for (let x = 0; x < N / 4; x++) { const i = ((y0 + y) * N + x0 + x) * 4, f = 1024 / N, c = cloudField[(((y * f) | 0) & 255) * 256 + (((x * f) | 0) & 255)], w = c * .92 + q() * .24; D[i] = 226; D[i + 1] = 224; D[i + 2] = 216; D[i + 3] = w > .8 ? 60 : w > .72 ? 150 : 225 - q() * 30; }
  for (let i = 0; i < D.length; i += 4) if (!D[i + 3]) D[i] = D[i + 1] = D[i + 2] = 40;
  const t = datosTex(D, N, N, true); t.flipY = false; return t;
}
function matCalco() { const p = { map: laminaCalzada(), vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }; return gfx.flat ? new THREE.MeshLambertMaterial(p) : std(Object.assign(p, { roughness: .72 }), .6); }

export { CALCO, PIEZAS, matCalco, matSuelo };
