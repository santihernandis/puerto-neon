/* Motor visual: materiales, texturas generadas, cielo, sol, sombras, agua y luces de noche */
import { avisa } from '../nucleo/eventos.js';
import { P } from '../nucleo/estado.js';
import { camera, scene } from './escena.js';
import { REL } from './relieve.js';
import { enciendeSala } from './luz_sala.js';
const lin = c => new THREE.Color(c).convertSRGBToLinear();
// quality: nivel actual; flat: materiales baratos sin reflejos; low: geometría y texturas reducidas (se decide al cargar)
const gfx = { night: 0, envMats: [], renderer: null, quality: 'alta', flat: false, low: false, scale: 1 };

function seeded(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

/* ---------- texturas ---------- */
const LIENZO = /firefox/i.test(navigator.userAgent) ? { willReadFrequently: true } : undefined;      // en Firefox, lienzos sin aceleración: los acelerados se mezclaban entre sí en Android
function canvasTex(w, h, draw, srgb, raw) {
  const c = document.createElement('canvas'), k = gfx.low && !raw && w >= 512 ? .5 : 1, x = c.getContext('2d', LIENZO); c.width = w * k; c.height = h * k;
  x.scale(k, k); draw(x, w, h);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = gfx.low ? 1 : 8;
  if (srgb !== false) t.encoding = THREE.sRGBEncoding;
  return t;
}
// ruido fractal que se repite sin costuras (valores 0..1)
function noiseField(n, base, oct, seed) {
  const r = seeded(seed), out = new Float32Array(n * n);
  let amp = 1, tot = 0;
  for (let o = 0, f = base; o < oct; o++, f *= 2, amp *= .5) {
    const g = new Float32Array(f * f).map(() => r()); tot += amp;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const u = x / n * f, v = y / n * f, i = u | 0, j = v | 0;
      let a = u - i, b = v - j; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b);
      const i1 = (i + 1) % f, j1 = (j + 1) % f;
      out[y * n + x] += amp * ((g[j * f + i] * (1 - a) + g[j * f + i1] * a) * (1 - b) + (g[j1 * f + i] * (1 - a) + g[j1 * f + i1] * a) * b);
    }
  }
  return out.map(v => v / tot);
}
const cloudField = noiseField(256, 4, 6, 77);
// píxeles calculados a mano: van directos a la gráfica. En Firefox para Android, los lienzos rellenados con putImageData llegaban negros o cambiados unos por otros
function datosTex(d, w, h, srgb) {
  const t = new THREE.DataTexture(new Uint8Array(d.buffer, d.byteOffset, d.length), w, h, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = t.flipY = true; t.unpackAlignment = 4; t.anisotropy = gfx.low ? 1 : 8; if (srgb) t.encoding = THREE.sRGBEncoding; t.needsUpdate = true; return t;
}
// superficie: color base con manchas suaves y grano fino
function groundTex(color, grain, blotch, extra) {
  const w = gfx.low ? 256 : 512, h = w, c = new THREE.Color(color), r = seeded(5), im = { data: new Uint8ClampedArray(w * h * 4) };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const k = 1 + (cloudField[(y >> 1) * 256 + (x >> 1)] - .5) * blotch + (r() - .5) * grain, i = (y * w + x) * 4;
    im.data[i] = c.r * 255 * k; im.data[i + 1] = c.g * 255 * k; im.data[i + 2] = c.b * 255 * k; im.data[i + 3] = 255;
  }
  if (!extra) return datosTex(im.data, w, h, true);
  const l = document.createElement('canvas'); l.width = l.height = w; const g = l.getContext('2d', { willReadFrequently: true }); const q = g.createImageData(w, h); q.data.set(im.data); g.putImageData(q, 0, 0); g.scale(w / 512, w / 512); extra(g, 512, 512, r); return datosTex(g.getImageData(0, 0, w, h).data, w, h, true);
}
const radialTex = canvasTex(128, 128, (g) => {
  const d = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  d.addColorStop(0, 'rgba(255,255,255,1)'); d.addColorStop(.25, 'rgba(255,255,255,.55)'); d.addColorStop(.6, 'rgba(255,255,255,.14)'); d.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = d; g.fillRect(0, 0, 128, 128);
});
const waterNormal = (() => {
  const n = 256, H = noiseField(n, 8, 4, 31), d = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const a = H[y * n + (x + 1) % n] - H[y * n + (x + n - 1) % n], b = H[((y + 1) % n) * n + x] - H[((y + n - 1) % n) * n + x];
    const i = (y * n + x) * 4, k = 5, l = Math.hypot(a * k, b * k, 1);
    d[i] = (-a * k / l * .5 + .5) * 255; d[i + 1] = (-b * k / l * .5 + .5) * 255; d[i + 2] = (1 / l * .5 + .5) * 255; d[i + 3] = 255;
  }
  const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  return t;
})();

/* ---------- materiales ---------- */
function std(p, env) {
  const m = new THREE.MeshStandardMaterial(p); m.userData.env = env === undefined ? 1 : env; gfx.envMats.push(m); return m;
}
// versión barata (sin reflejos ni cálculo por píxel) de un material estándar; se usa en calidad baja y mínima
function lowOf(m) {
  if (!m.isMeshStandardMaterial && !m.userData.mate) return m;
  const u = m.userData; if (u.low) return u.low;
  const l = u.low = new THREE.MeshLambertMaterial({ color: m.color, map: m.map, emissive: m.emissive, emissiveMap: m.emissiveMap, emissiveIntensity: m.emissiveIntensity, vertexColors: m.vertexColors, transparent: m.transparent, opacity: m.opacity, side: m.side, alphaTest: m.alphaTest });
  if (m.metalness > .4) l.color = m.color.clone().multiplyScalar(1.25);
  if (m.polygonOffset) { l.polygonOffset = true; l.polygonOffsetFactor = m.polygonOffsetFactor; l.polygonOffsetUnits = m.polygonOffsetUnits; }
  if (m.skinning) l.skinning = true; l.userData.hi = m; return l;
}
const M = m => gfx.flat ? lowOf(m) : m;
const matCache = {};
const cached = (k, f) => matCache[k] || (matCache[k] = f());
const mat = c => M(cached(c, () => std({ color: lin(c), roughness: .72 }, .7)));
const paint = c => M(cached('p' + c, () => std({ color: lin(c), roughness: .28, metalness: .45 }, 1.35)));
const glow = c => cached('g' + c, () => new THREE.MeshBasicMaterial({ color: lin(c), toneMapped: false }));
const softMat = (c, add) => cached('s' + c + add, () => new THREE.SpriteMaterial({ color: lin(c), map: radialTex, depthWrite: false, transparent: true, opacity: add ? 1 : .55, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending }));
const glassMat = std({ color: lin('#10171d'), roughness: .06, metalness: .55 }, 1.5);
const partsMat = std({ vertexColors: true, roughness: .5, metalness: .25 }, .9);
const skinMat = new THREE.MeshLambertMaterial({ vertexColors: true });
const charred = std({ color: 0x050505, roughness: .95 }, .2);
const blobMat = new THREE.MeshBasicMaterial({ color: 0, map: radialTex, transparent: true, opacity: .75, depthWrite: false });

/* ---------- geometría ---------- */
const lowSeg = n => gfx.low ? Math.max(4, Math.round(n * .55)) : n;
const CERRADAS = new Set(['BoxGeometry', 'SphereGeometry', 'CylinderGeometry', 'ExtrudeGeometry']);
const fr = Math.fround, nm3 = new THREE.Matrix3(), CUBO_ = new THREE.BoxGeometry(2, 2, 2), LADOS = CUBO_.attributes.position.array.slice();
// un único cubo que cambia de medidas: solo sirve para meterlo en un lote en el momento
function cuboDe(w, h, d) { const a = CUBO_.attributes.position.array; for (let i = 0; i < a.length; i += 3) { a[i] = LADOS[i] * w / 2; a[i + 1] = LADOS[i + 1] * h / 2; a[i + 2] = LADOS[i + 2] * d / 2; } return CUBO_; }
class Batch {
  constructor() { this.p = []; this.n = []; this.c = []; this.u = []; this.macizos = []; }
  add(geo, color, m) {
    const c = color && lin(color), a = geo.attributes, ix = geo.index && geo.index.array, n = ix ? ix.length : a.position.count, e = m && m.elements;
    if (CERRADAS.has(geo.type) && !(geo.parameters && geo.parameters.openEnded) && !(m && m.determinant() < 0)) this.macizos.push([this.p.length / 3, this.p.length / 3 + n]);
    if (m && !ix) { geo.applyMatrix4(m); m = null; } const N9 = m && nm3.getNormalMatrix(m).elements, P = a.position.array, O = a.normal.array, U = a.uv.array, C = c ? null : a.color.array;
    // se escribe directamente desde el índice, sin geometrías de paso: son miles de piezas y esa basura era el pico de memoria de la carga
    for (let k = 0; k < n; k++) {
      const i = (ix ? ix[k] : k) * 3; let x = P[i], y = P[i + 1], z = P[i + 2], u = O[i], v = O[i + 1], w = O[i + 2];
      if (m) { const X = x, Y = y, Z = z; x = fr(e[0] * X + e[4] * Y + e[8] * Z + e[12]); y = fr(e[1] * X + e[5] * Y + e[9] * Z + e[13]); z = fr(e[2] * X + e[6] * Y + e[10] * Z + e[14]); const q = N9[0] * u + N9[3] * v + N9[6] * w, r = N9[1] * u + N9[4] * v + N9[7] * w, t = N9[2] * u + N9[5] * v + N9[8] * w, l = Math.sqrt(q * q + r * r + t * t) || 1, f = 1 / l; u = fr(q * f); v = fr(r * f); w = fr(t * f); }
      this.p.push(x, y, z); this.n.push(u, v, w); this.u.push(U[i / 3 * 2], U[i / 3 * 2 + 1]); if (c) this.c.push(c.r, c.g, c.b); else this.c.push(C[i], C[i + 1], C[i + 2]);
    }
    return this;
  }
  box(x, y, z, w, h, d, color) { const g = cuboDe(w, h, d); g.translate(x, y, z); return this.add(g, color); }
  cyl(x, y, z, r0, r1, h, color, seg, axis) {
    const g = new THREE.CylinderGeometry(r1, r0, h, lowSeg(seg || 10)); if (axis === 'x') g.rotateZ(Math.PI / 2); if (axis === 'z') g.rotateX(Math.PI / 2);
    g.translate(x, y, z); return this.add(g, color);
  }
  ball(x, y, z, rx, ry, rz, color, seg) { seg = lowSeg(seg || 10); const g = new THREE.SphereGeometry(1, seg, Math.max(4, Math.round(seg * .75))); g.scale(rx, ry, rz); g.translate(x, y, z); return this.add(g, color); }
  // cuadrilátero a,b,c,d en sentido antihorario; k = sombreado por vértice
  quad(a, b, c, d, uv, color, k) {
    const col = lin(color), v = [a, b, c, d], e = [0, 1, 2].map(i => b[i] - a[i]), f = [0, 1, 2].map(i => d[i] - a[i]);
    let n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]]; const l = Math.hypot(...n) || 1; n = n.map(t => t / l);
    for (const i of [0, 1, 2, 0, 2, 3]) { const s = k ? k[i] : 1; this.p.push(...v[i]); this.n.push(...n); this.u.push(...uv[i]); this.c.push(col.r * s, col.g * s, col.b * s); }
    return this;
  }
  // plano de suelo con textura en coordenadas del mundo
  floor(x0, x1, z0, z1, y, s, color, y2) {
    const e = y2 === undefined ? y : y2;
    return this.quad([x0, y, z0], [x0, e, z1], [x1, e, z1], [x1, y, z0], [[x0 / s, z0 / s], [x0 / s, z1 / s], [x1 / s, z1 / s], [x1 / s, z0 / s]], color || '#ffffff');
  }
  geo() {
    const g = new THREE.BufferGeometry();
    for (const [k, a, s] of [['position', this.p, 3], ['normal', this.n, 3], ['color', this.c, 3], ['uv', this.u, 2]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, s));
    return g;
  }
  // igual que mesh(), pero troceado en cuadros para que solo se dibuje lo que se ve
  // separa las piezas cerradas, cuya cara de dentro nunca se ve, de las láminas abiertas
  separa() {
    const dentro = new Batch(), fuera = new Batch(), pasa = (d, a, e) => { for (const [k, s] of [['p', 3], ['n', 3], ['c', 3], ['u', 2]]) for (let i = a * s; i < e * s; i++) d[k].push(this[k][i]); };
    let v = 0; for (const [a, e] of this.macizos) { pasa(fuera, v, a); pasa(dentro, a, e); v = e; } pasa(fuera, v, this.p.length / 3); return [dentro, fuera];
  }
  chunks(material, cast, order, lado) {
    // primero se cuenta lo que cae en cada cuadro y después se reparte, sin listas intermedias; el lote queda vacío
    const p = this.p, n = this.n, c = this.c, u = this.u, G = new THREE.Group(), S = lado || 96, N = p.length / 9, cual = new Uint32Array(N), num = {}, partes = [];
    for (let t = 0; t < N; t++) { const i = t * 9, k = Math.floor((p[i] + p[i + 3] + p[i + 6]) / 3 / S) + ',' + Math.floor((p[i + 2] + p[i + 5] + p[i + 8]) / 3 / S); let q = num[k]; if (q === undefined) { q = num[k] = partes.length; partes.push({ n: 0, w: 0 }); } cual[t] = q; partes[q].n++; }
    for (const q of partes) { q.p = new Float32Array(q.n * 9); q.o = new Float32Array(q.n * 9); q.c = new Float32Array(q.n * 9); q.u = new Float32Array(q.n * 6); }
    for (let t = 0; t < N; t++) { const q = partes[cual[t]], i = t * 9, a = q.w * 9, e = t * 6, b = q.w * 6; q.w++; for (let j = 0; j < 9; j++) { q.p[a + j] = p[i + j]; q.o[a + j] = n[i + j]; q.c[a + j] = c[i + j]; } for (let j = 0; j < 6; j++) q.u[b + j] = u[e + j]; }
    this.p = []; this.n = []; this.c = []; this.u = []; this.macizos = [];
    for (const q of partes) { const g = new THREE.BufferGeometry(); for (const [k, a, s] of [['position', q.p, 3], ['normal', q.o, 3], ['color', q.c, 3], ['uv', q.u, 2]]) g.setAttribute(k, new THREE.BufferAttribute(a, s)); const m = new THREE.Mesh(g, material); m.castShadow = !!cast; m.receiveShadow = true; m.renderOrder = order || 0; m.matrixAutoUpdate = false; G.add(m); }
    G.matrixAutoUpdate = false; G.material = material; return G;
  }
  mesh(material, cast, receive) { const m = new THREE.Mesh(this.geo(), material); m.castShadow = !!cast; m.receiveShadow = receive !== false; return m; }
}
// suaviza normales entre caras casi coplanares (carrocerías)
function smooth(geo, deg) {
  const g = geo.index ? geo.toNonIndexed() : geo; g.computeVertexNormals();
  const p = g.attributes.position.array, n = g.attributes.normal.array, src = n.slice(), map = {}, lim = Math.cos(deg * Math.PI / 180);
  const key = i => Math.round(p[i] * 200) + ',' + Math.round(p[i + 1] * 200) + ',' + Math.round(p[i + 2] * 200);
  for (let i = 0; i < p.length; i += 3) (map[key(i)] || (map[key(i)] = [])).push(i);
  for (let i = 0; i < p.length; i += 3) {
    let x = 0, y = 0, z = 0;
    for (const j of map[key(i)]) if (src[i] * src[j] + src[i + 1] * src[j + 1] + src[i + 2] * src[j + 2] > lim) { x += src[j]; y += src[j + 1]; z += src[j + 2]; }
    const l = Math.hypot(x, y, z) || 1; n[i] = x / l; n[i + 1] = y / l; n[i + 2] = z / l;
  }
  return g;
}
const unitBox = new THREE.BoxGeometry(1, 1, 1);
function bx(parent, x, y, z, w, h, d, material) {
  const m = new THREE.Mesh(unitBox, typeof material === 'object' ? material : mat(material));
  m.position.set(x, y, z); m.scale.set(w, h, d); m.castShadow = m.receiveShadow = true; parent.add(m); return m;
}

/* ---------- cielo ---------- */
const cloudTex = (() => {
  const d = new Uint8Array(256 * 256 * 4); for (let i = 0; i < 65536; i++) { d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = cloudField[i] * 255; d[i * 4 + 3] = 255; }
  const t = new THREE.DataTexture(d, 256, 256, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
})();
const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunCol: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3(0, 1, 0) }, night: { value: 0 }, t: { value: 0 }, clouds: { value: cloudTex } };
const skyDome = new THREE.Mesh(new THREE.SphereGeometry(700, 32, 20), new THREE.ShaderMaterial({
  uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); gl_Position.z = gl_Position.w * .9999999; }',
  fragmentShader: `uniform vec3 top,hor,sunCol,sunDir; uniform float night,t; uniform sampler2D clouds; varying vec3 d;
    float h(vec2 p){ return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5); }
    void main(){ vec3 v = normalize(d); float y = max(v.y,0.), s = max(dot(v,sunDir),0.);
      vec3 c = mix(hor, top, pow(y,.5));
      #ifdef LOW
      c += sunCol*pow(s,24.)*.3*(1.-night*.75);
      #else
      c += sunCol*(pow(s,8.)*.18 + pow(s,90.)*.5 + smoothstep(.9993,.9997,s)*8.)*(1.-night*.75);
      if(y>.015){ vec2 p = v.xz/(y+.12); float n = texture2D(clouds,p*.09+t*.0012).r*.65 + texture2D(clouds,p*.23-t*.0008).r*.35;
        float k = smoothstep(.5,.72,n)*smoothstep(.015,.2,y); vec3 cc = mix(hor*.75+.12*sunCol, sunCol*.55+hor*.6, smoothstep(.5,.8,n)); c = mix(c, cc, k*.8);
        vec2 q = floor(v.xz/(y+.4)*170.); c += step(.9975,h(q))*night*(1.-k)*h(q+3.)*.9; }
      #endif
      gl_FragColor = vec4(c,1.);
      #include <tonemapping_fragment>
      #include <encodings_fragment>
    }` }));
skyDome.renderOrder = 90;      // lo último de lo opaco y en el fondo del todo: solo se pinta el cielo que se ve
 skyDome.frustumCulled = false;

//        hora, cenit, horizonte, color del sol, intensidad del sol, ambiente
const SKY = [
  [0, '#050a1c', '#141b36', '#93a3cc', .34, .36], [5.3, '#0a1230', '#2a2a4c', '#93a3cc', .34, .36], [6.6, '#33507f', '#f09a6c', '#ffb27a', 1.1, .5],
  [8.5, '#2f74bd', '#b7d3e6', '#ffe6c4', 2.3, .8], [12, '#2468b8', '#a9cde6', '#fff4e2', 2.7, .9], [17, '#2f6fb4', '#c3d3da', '#ffe3b8', 2.4, .8],
  [19.2, '#3a4a86', '#ff9259', '#ff9a55', 1.5, .55], [20.4, '#1a2250', '#a8566f', '#c98aa0', .5, .4], [21.6, '#070d24', '#1b2142', '#93a3cc', .34, .36], [24, '#050a1c', '#141b36', '#93a3cc', .34, .36],
];
const skyKeys = SKY.map(k => ({ t: k[0], top: lin(k[1]), hor: lin(k[2]), sun: lin(k[3]), i: k[4], a: k[5] }));
const envs = {}, AMBIENTE = { luz: { value: new THREE.Color(0, 0, 0) }, lado: { value: new THREE.Color(0, 0, 0) }, bajo: { value: new THREE.Color(0, 0, 0) } };
// luz que un suelo mate recibe del entorno: se mide una vez pintando un cuadro blanco, y así el suelo de calidad media no lee reflejos en cada píxel
function mideAmbiente(r, env) {
  const esc = new THREE.Scene(), c = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 9), t = new THREE.WebGLRenderTarget(4, 4), px = new Uint8Array(64), antes = r.getRenderTarget(), tono = r.toneMapping, m = new THREE.MeshStandardMaterial({ roughness: .88, envMap: env, envMapIntensity: .25 });
  const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); esc.add(q); r.toneMapping = THREE.NoToneMapping; r.setRenderTarget(t);
  const lee = (x, y, z) => { c.position.set(x * 4, y * 4, z * 4); c.up.set(0, y ? 0 : 1, y ? -1 : 0); c.lookAt(0, 0, 0); q.lookAt(c.position); q.quaternion.copy(c.quaternion); r.render(esc, c); r.readRenderTargetPixels(t, 1, 1, 1, 1, px); return new THREE.Color(px[0] / 63.75, px[1] / 63.75, px[2] / 63.75); };
  const luz = lee(0, 1, 0), bajo = lee(0, -1, 0), lado = lee(1, 0, 0); for (const [x, z] of [[-1, 0], [0, 1], [0, -1]]) lado.add(lee(x, 0, z)); lado.multiplyScalar(.25);
  r.setRenderTarget(antes); r.toneMapping = tono; t.dispose(); m.dispose(); q.geometry.dispose(); return { luz, lado, bajo };
}
// material sin reflejos para superficies mates en calidad media: la luz del entorno llega según mire la cara arriba, de lado o abajo
function matMate(p, env) {
  if (gfx.quality !== 'media' || window.SUELO_CARO) return std(p, env); p = { ...p }; delete p.roughness; const m = new THREE.MeshPhongMaterial(Object.assign(p, { specular: new THREE.Color(.06, .06, .06), shininess: 2 })), k = { value: env / .55 }; m.userData.mate = true;
  m.onBeforeCompile = function (s) {
    THREE.Material.prototype.onBeforeCompile.call(this, s); for (const q of ['luz', 'lado', 'bajo']) s.uniforms['amb' + q] = AMBIENTE[q]; s.uniforms.ambk = k;
    s.fragmentShader = 'uniform vec3 ambluz, amblado, ambbajo; uniform float ambk;\n' + s.fragmentShader.replace('#include <aomap_fragment>', '{ float ny = inverseTransformDirection(normal, viewMatrix).y; reflectedLight.indirectDiffuse += ambk * mix(amblado, ny > 0. ? ambluz : ambbajo, abs(ny)) * diffuseColor.rgb; }\n#include <aomap_fragment>');
  }; m.customProgramCacheKey = () => 'mate'; return m;
}

const hemi = new THREE.HemisphereLight(0xffffff, 0x665544, .6);
const sun = new THREE.DirectionalLight(0xffffff, 2);
sun.castShadow = true;
Object.assign(sun.shadow.camera, { left: -62, right: 62, top: 62, bottom: -62, near: 10, far: 420 });
sun.shadow.bias = -.0006; sun.shadow.normalBias = .06;
const lampMats = [];       // materiales aditivos que solo se ven de noche: [material, opacidad]

function skyAt(h, apply) {
  let i = 0; while (skyKeys[i + 1].t < h) i++;
  const a = skyKeys[i], b = skyKeys[i + 1], k = (h - a.t) / (b.t - a.t);
  skyU.top.value.copy(a.top).lerp(b.top, k); skyU.hor.value.copy(a.hor).lerp(b.hor, k); skyU.sunCol.value.copy(a.sun).lerp(b.sun, k);
  const day = h > 5.9 && h < 20.6, f = day ? (h - 5.9) / 14.7 : .5, ang = f * Math.PI;
  skyU.sunDir.value.set(Math.cos(ang) * .85, day ? Math.max(.1, Math.sin(ang)) : .75, day ? .42 : -.5).normalize();
  gfx.night = 1 - clamp01(Math.min(h - 5.8, 20.6 - h) / 1.4); skyU.night.value = gfx.night;
  if (apply) { sun.intensity = a.i + (b.i - a.i) * k; hemi.intensity = a.a + (b.a - a.a) * k; }
}
const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;

function initGfx(canvas) {
  const r = gfx.renderer = new THREE.WebGLRenderer({ canvas, antialias: !gfx.low, powerPreference: 'high-performance' });
  r.outputEncoding = THREE.sRGBEncoding; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1;
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
  if (!gfx.flat) makeEnvs();
}
function makeEnvs() {
  if (envs.day) return;
  const r = gfx.renderer;
  // reflejos: tres panoramas del cielo con una silueta de ciudad
  const pm = new THREE.PMREMGenerator(r), s = new THREE.Scene(), dome = new THREE.Mesh(new THREE.SphereGeometry(90, 32, 20), skyDome.material), sil = new THREE.Group();
  const rr = seeded(3), dark = new THREE.MeshBasicMaterial({ color: 0x3a3c40 });
  for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, m = new THREE.Mesh(unitBox, dark); m.scale.set(9, 8 + rr() * 22, 9); m.position.set(Math.cos(a) * 60, m.scale.y / 2 - 3, Math.sin(a) * 60); m.lookAt(0, m.position.y, 0); sil.add(m); }
  const gr = new THREE.Mesh(new THREE.CircleGeometry(95, 24), dark); gr.rotation.x = -Math.PI / 2; gr.position.y = -3; sil.add(gr); s.add(dome, sil);
  for (const [k, h, c] of [['day', 13, 0x40444a], ['dusk', 19.3, 0x2a1c1c], ['night', 0, 0x0c0b10]]) { skyAt(h); dark.color.set(c); envs[k] = pm.fromScene(s, .02, .1, 200).texture; AMBIENTE[k] = mideAmbiente(gfx.renderer, envs[k]); }
  pm.dispose();
}
// pr: resolución, sh: sombras, far: distancia de dibujado, cars/peds: habitantes, pfar: distancia a la que se ven personas, lod: detalle de coches
const QUALITY = {
  alta: { pr: 2, sh: 2048, far: 900, cars: 46, peds: 46, pfar: 150, lod: 70, hud: .08 },
  media: { pr: 1.4, sh: 1024, far: 560, cars: 38, peds: 30, pfar: 100, lod: 45, hud: .1 },
  baja: { pr: 1, sh: 0, far: 320, cars: 30, peds: 17, pfar: 62, lod: 26, hud: .16, flat: true },
  minima: { pr: .7, sh: 0, far: 190, cars: 20, peds: 8, pfar: 42, lod: 14, hud: .25, flat: true },
};
const Q = () => QUALITY[gfx.quality];
// primer arranque: los móviles modestos empiezan en baja
function guessQuality() {
  const m = navigator.deviceMemory || 4, c = navigator.hardwareConcurrency || 4;
  return m <= 2 || c <= 2 ? 'minima' : m <= 3 || c <= 4 ? 'baja' : 'media';
}
function applyPixelRatio() { gfx.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, Q().pr) * gfx.scale); }
function setQuality(q) {
  gfx.quality = q; const o = Q(), was = gfx.flat; gfx.scale = 1; gfx.flat = !!o.flat;
  applyPixelRatio();
  sun.castShadow = o.sh > 0;
  if (o.sh) { sun.shadow.mapSize.set(o.sh, o.sh); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } }
  camera.far = o.far; camera.updateProjectionMatrix(); scene.fog.far = o.far * (o.far > 600 ? .62 : .96); scene.fog.near = scene.fog.far * .3; skyDome.scale.setScalar(o.far * .9 / 700);
  if (!gfx.flat) makeEnvs();
  skyDome.material.defines = gfx.flat ? { LOW: 1 } : {}; skyDome.material.needsUpdate = true;
  scene.traverse(m => { if (m.isMesh) { if (gfx.flat) m.material = lowOf(m.material); else if (m.material.userData.hi) m.material = m.material.userData.hi; } });
}

// una vez por fotograma: hora, foco de las sombras y si estamos en un interior
const sv = new THREE.Vector3(), WHITE = new THREE.Color(1, 1, 1);
function updateGfx(scene, camera, h, t, fx, fz, inside) {
  skyAt(h, true); skyU.t.value = t;
  const n = gfx.night, hor = skyU.hor.value;
  skyDome.visible = !inside; skyDome.position.copy(camera.position);
  scene.environment = gfx.flat ? null : inside || (h > 7.4 && h < 18.3) ? envs.day : (h > 5.9 && h <= 7.4) || (h >= 18.3 && h < 20.5) ? envs.dusk : envs.night;
  const deSala = enciendeSala(inside && P.inside, n, skyU.sunDir.value), e = deSala ? .1 : inside ? .45 : 1 - n * .25;
  if (!gfx.flat) { const a = scene.environment === envs.day ? AMBIENTE.day : scene.environment === envs.dusk ? AMBIENTE.dusk : AMBIENTE.night; if (a) for (const q of ['luz', 'lado', 'bajo']) AMBIENTE[q].value.copy(a[q]).multiplyScalar(.55 * e); }
  if (!gfx.flat) for (const m of gfx.envMats) m.envMapIntensity = m.userData.env * e;
  if (inside) { sun.color.set(0xfff0dc); sun.intensity = 1.5; hemi.color.set(0xffffff); hemi.groundColor.set(0x776655); hemi.intensity = .75; sv.set(.35, 1, .3).normalize(); scene.fog.color.set(0x05040a); if (deSala) { sun.intensity = 0; hemi.intensity = .1; } }
  else {
    sun.color.copy(skyU.sunCol.value); hemi.color.copy(skyU.top.value).lerp(hor, .5); 
    const m = Math.max(hemi.color.r, hemi.color.g, hemi.color.b); hemi.color.multiplyScalar(1 / (m || 1)).lerp(WHITE, .55); hemi.groundColor.setRGB(.28, .25, .22);
    sv.copy(skyU.sunDir.value); sv.y = Math.max(sv.y, .38); sv.normalize(); scene.fog.color.copy(hor);
  }
  // el foco avanza a saltos de un texel para que las sombras no tiemblen
  if (gfx.flat) hemi.intensity *= 1.35;      // compensa la falta de reflejos
  const step = 124 / 512; fx = Math.round(fx / step) * step; fz = Math.round(fz / step) * step;
  const fy = inside ? 0 : REL.foco; sun.target.position.set(fx, fy, fz); sun.position.set(fx + sv.x * 200, fy + sv.y * 200, fz + sv.z * 200); sun.target.updateMatrixWorld();
  for (const [m, o, k] of lampMats) { if (k) { m.emissiveIntensity = n * o + (1 - n) * (m.userData.dia || 0); if (m.userData.low) m.userData.low.emissiveIntensity = n * o; } else { m.opacity = n * o; m.visible = n > .02; } }
  waterNormal.offset.set(t * .012, t * .02);
  if (!inside) { hemi.intensity *= 1 - n * .3; sun.intensity *= 1 - n * .35; } avisa('luces', camera, t, inside, h);
}

scene.add(hemi, sun, sun.target, skyDome); for (const o of [hemi, sun, sun.target, skyDome]) o.userData.fijo = true;
scene.background = new THREE.Color(0x05040a);
scene.fog = new THREE.Fog(0x8fd8ff, 90, 560);

export { AMBIENTE, Batch, M, Q, QUALITY, applyPixelRatio, blobMat, bx, canvasTex, charred, clamp01, cloudField, cuboDe, datosTex, envs, gfx, glassMat, glow, groundTex, guessQuality, initGfx, lampMats, lin, lowOf, lowSeg, mat, matMate, paint, partsMat, radialTex, seeded, setQuality, skinMat, skyDome, skyU, smooth, softMat, std, sun, sv, unitBox, updateGfx, waterNormal };
