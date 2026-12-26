/* Haces de los faros. Cada coche barre su abanico y apunta hasta dónde llega la luz en 30 direcciones (paredes y coches); el sombreador lo lee con el borde suave.
   Cada haz se pinta por su cuenta y se suma a los demás: donde se cruzan dos hay más luz, nunca un haz doblado. */
import { cars } from '../nucleo/estado.js';
import { ANCHO, LUZ_MAX, LZ, lzFin, lzMalla, lzMat, lzVer } from '../motor/luces.js';
import { medidas } from '../vehiculos/cajas.js';
import { near } from '../motor/colisiones.js';
const BARRIDO = 30, ABRE = .66, HAZ_MAX = 46, GAJOS = 6, tabla = new Float32Array(BARRIDO * LUZ_MAX * 4), HZ = { n: 0 }, vistos = new Set();

function montaHaces() {
  const t = HZ.tex = new THREE.DataTexture(tabla, BARRIDO, LUZ_MAX, THREE.RGBAFormat, THREE.FloatType); t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false;
  // vm = foco (x, z) y rumbo; vk = lado de los dos faros, alcance, fuerza; vh.x = fila de la tabla. parte 0: lo que recibe cada cara; parte 1: r = brillo hacia la cámara, g = total
  const m = lzMat(`uniform highp sampler2D tb; uniform float parte; uniform vec2 ojo;
    float libre(float x, float d) { x = clamp(x, 0., ${BARRIDO - 1}.); float i = floor(x), f = x - i, g = 1. - f, v = 0.; vec4 p = vec4(g * g * g, 3. * f * f * f - 6. * f * f + 4., 3. * g * g * g - 6. * g * g + 4., f * f * f) / 6.;
      for (int j = 0; j < 4; j++) { vec2 r = texture2D(tb, vec2((clamp(i + float(j) - 1., 0., ${BARRIDO - 1}.) + .5) / ${BARRIDO}., (vh.x + .5) / ${LUZ_MAX}.)).rg; v += (j == 0 ? p.x : j == 1 ? p.y : j == 2 ? p.z : p.w) * (1. - smoothstep(r.x + .7, r.x + 1.7, d)) * (1. - .92 * smoothstep(r.y + .55, r.y + 1.5, d)); } return v; }
    void main() {
    float la = length(vm.zw); vec2 u = vp - vm.xy, f = vm.zw / la; float s = dot(u, f), l = u.x * f.y - u.y * f.x, I = 0., n = length(u); if (s < .05) discard;
    for (int i = 0; i < 2; i++) { float o = (i == 0 ? vk.x : vk.y), a = (l - o) / (.5 + s * .3), t = s / (vk.z * (1. + (la - 1.) * sign(o))); I += exp(-a * a) * smoothstep(0., 3.2, s) / (1. + t * t * 1.6) * max(0., 1. - t * t / 9.); }
    float an = atan(l, s); I *= vk.w * (1. - smoothstep(26., 45., n)) * (1. - smoothstep(${(ANCHO - .12).toFixed(2)}, ${ANCHO.toFixed(2)}, abs(an))) * libre((an / ${ABRE} * .5 + .5) * ${BARRIDO - 1}., n);
    vec2 d = u / n; if (parte < .5) gl_FragColor = vec4(max(d.x, 0.), max(-d.x, 0.), max(d.y, 0.), max(-d.y, 0.)) * I; else gl_FragColor = vec4(pow(max(dot(d, normalize(ojo - vp + 1e-4)), 0.), 9.) * I, I, 0., 0.); }`);
  Object.assign(m.uniforms, { tb: { value: t }, parte: { value: 0 }, ojo: { value: new THREE.Vector2() } }); HZ.mat = m; HZ.malla = lzMalla(LUZ_MAX * GAJOS * 3, m); LZ.sb.add(HZ.malla.mesh);
}
/* apunta una caja en la tabla: (cx, cz) centro, (ux, uz) su eje, medias medidas a lo largo de ese eje y del otro. k: 0 pared, 1 coche */
const ES = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
function barreCaja(fila, k, fx, fz, s, q, cx, cz, ux, uz, hu, hv) {
  let a0 = 9, a1 = -9, delante = false; const X = cx - fx, Z = cz - fz;
  for (const [i, j] of ES) { const x = X + ux * hu * i - uz * hv * j, z = Z + uz * hu * i + ux * hv * j, f = x * s + z * q, l = x * q - z * s, a = Math.atan2(l, f); if (f > 0) delante = true; if (a < a0) a0 = a; if (a > a1) a1 = a; }
  if (!delante) return; if (a1 - a0 > Math.PI) { a0 = -ABRE; a1 = ABRE; } const e = (BARRIDO - 1) / (2 * ABRE), i0 = Math.max(0, Math.ceil((a0 + ABRE) * e)), i1 = Math.min(BARRIDO - 1, Math.floor((a1 + ABRE) * e)), ou = -(X * ux + Z * uz), ov = -(Z * ux - X * uz);
  for (let i = i0; i <= i1; i++) {
    const a = i / e - ABRE, C = Math.cos(a), S = Math.sin(a), x = s * C + q * S, z = q * C - s * S, du = x * ux + z * uz || 1e-6, dv = z * ux - x * uz || 1e-6; let u0 = (-hu - ou) / du, u1 = (hu - ou) / du, v0 = (-hv - ov) / dv, v1 = (hv - ov) / dv; if (u0 > u1) [u0, u1] = [u1, u0]; if (v0 > v1) [v0, v1] = [v1, v0];
    const t0 = Math.max(u0, v0), t1 = Math.min(u1, v1); if (t1 < t0 || t1 < 0 || k && t0 < 0) continue; const j = (fila * BARRIDO + i) * 4 + k; if (t0 < tabla[j]) tabla[j] = Math.max(0, t0);
  }
}
/* añade el haz de un coche: foco, seno y coseno del rumbo, datos de los faros y cuánto se abren a cada lado */
function haz(c, fx, fz, s, q, k, ladeo) {
  const n = HZ.n; if (n >= LUZ_MAX) return; HZ.n++; tabla.fill(HAZ_MAX, n * BARRIDO * 4, (n + 1) * BARRIDO * 4); vistos.clear();
  for (let i = Math.floor((Math.min(fx, fx + s * HAZ_MAX) - 28) / 32); i <= Math.floor((Math.max(fx, fx + s * HAZ_MAX) + 28) / 32); i++) for (let j = Math.floor((Math.min(fz, fz + q * HAZ_MAX) - 28) / 32); j <= Math.floor((Math.max(fz, fz + q * HAZ_MAX) + 28) / 32); j++)
    for (const o of near(i * 32 + 16, j * 32 + 16)) { if (!(o.h > 1.2) || vistos.has(o)) continue; vistos.add(o); const r = o.r; if (r) barreCaja(n, 0, fx, fz, s, q, r.cx, r.cz, r.c, r.s, r.hw, r.hd); else barreCaja(n, 0, fx, fz, s, q, (o.x0 + o.x1) / 2, (o.z0 + o.z1) / 2, 1, 0, (o.x1 - o.x0) / 2, (o.z1 - o.z0) / 2); }
  for (const o of cars) { if (o === c || o.y >= 2 || o.t.air || !(o.mesh.visible || o.lejano || o.tapado)) continue; const X = o.x - fx, Z = o.z - fz; if (X * X + Z * Z > 1900 || X * s + Z * q < -3) continue; const moto = o.type === 'moto'; barreCaja(n, 1, fx, fz, s, q, o.x, o.z, Math.sin(o.a), Math.cos(o.a), moto ? 1 : o.t.m ? o.t.m.L - .1 : 2.2, moto ? .3 : medidas(o)[0] - .06); }
  let R = 4; for (let i = 0; i < BARRIDO; i++) R = Math.max(R, tabla[(n * BARRIDO + i) * 4]); R = (R + 1.8) / Math.cos(ANCHO / GAJOS);
  const m = [fx, fz, s * ladeo, q * ladeo], h = [n, 0, 0, 0], ox = fx - s * 1.1, oz = fz - q * 1.1, M = HZ.malla, a = Math.atan2(s, q), P_ = i => { const b = a + (i / GAJOS - .5) * 2 * ANCHO; return [fx + Math.sin(b) * R, fz + Math.cos(b) * R]; };
  for (let i = 0; i < GAJOS; i++) { const A = P_(i), B = P_(i + 1); lzVer(M, ox, oz, k, m, h); lzVer(M, A[0], A[1], k, m, h); lzVer(M, B[0], B[1], k, m, h); }
}
const vaciaHaces = () => { HZ.n = 0; if (HZ.malla) HZ.malla.n = 0; };
// el mapa B lleva las dos partes, una al lado de la otra
function pintaHaces(r, cam) {
  lzFin(HZ.malla); HZ.tex.needsUpdate = true; const t = LZ.tb, p = LZ.px, u = HZ.mat.uniforms; u.ojo.value.set(cam.position.x, cam.position.z);
  u.parte.value = 0; t.viewport.set(0, 0, p, p); r.setRenderTarget(t); r.render(LZ.sb, LZ.cam); const a = r.autoClear; r.autoClear = false; u.parte.value = 1; t.viewport.set(p, 0, p, p); r.setRenderTarget(t); r.render(LZ.sb, LZ.cam); r.autoClear = a;
}

export { haz, montaHaces, pintaHaces, vaciaHaces };
