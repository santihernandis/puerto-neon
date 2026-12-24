/* Motor visual: materiales, texturas generadas, cielo, sol, sombras, agua y luces de noche */
'use strict';
const lin = c => new THREE.Color(c).convertSRGBToLinear();
const gfx = { night: 0, envMats: [], renderer: null, quality: 'alta' };

function seeded(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

/* ---------- texturas ---------- */
function canvasTex(w, h, draw, srgb) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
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
// superficie: color base con manchas suaves y grano fino
function groundTex(color, grain, blotch, extra) {
  return canvasTex(512, 512, (g, w, h) => {
    const c = new THREE.Color(color), im = g.createImageData(w, h), r = seeded(5);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const k = 1 + (cloudField[(y >> 1) * 256 + (x >> 1)] - .5) * blotch + (r() - .5) * grain, i = (y * w + x) * 4;
      im.data[i] = c.r * 255 * k; im.data[i + 1] = c.g * 255 * k; im.data[i + 2] = c.b * 255 * k; im.data[i + 3] = 255;
    }
    g.putImageData(im, 0, 0); if (extra) extra(g, w, h, r);
  });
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
const matCache = {};
const cached = (k, f) => matCache[k] || (matCache[k] = f());
const mat = c => cached(c, () => std({ color: lin(c), roughness: .72 }, .7));
const paint = c => cached('p' + c, () => std({ color: lin(c), roughness: .28, metalness: .45 }, 1.35));
const glow = c => cached('g' + c, () => new THREE.MeshBasicMaterial({ color: lin(c), toneMapped: false }));
const softMat = (c, add) => cached('s' + c + add, () => new THREE.SpriteMaterial({ color: lin(c), map: radialTex, depthWrite: false, transparent: true, opacity: add ? 1 : .55, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending }));
const glassMat = std({ color: lin('#10171d'), roughness: .06, metalness: .55 }, 1.5);
const partsMat = std({ vertexColors: true, roughness: .5, metalness: .25 }, .9);
const skinMat = new THREE.MeshLambertMaterial({ vertexColors: true });
const charred = std({ color: 0x050505, roughness: .95 }, .2);
const blobMat = new THREE.MeshBasicMaterial({ color: 0, map: radialTex, transparent: true, opacity: .75, depthWrite: false });
const beamMat = new THREE.MeshBasicMaterial({ color: lin('#ffedc2'), map: radialTex, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });

/* ---------- geometría ---------- */
class Batch {
  constructor() { this.p = []; this.n = []; this.c = []; this.u = []; }
  add(geo, color, m) {
    const g = geo.index ? geo.toNonIndexed() : geo;
    if (m) g.applyMatrix4(m);
    const c = lin(color), a = g.attributes, n = a.position.count;
    for (const [k, t] of [['position', this.p], ['normal', this.n], ['uv', this.u]]) { const s = a[k].array; for (let i = 0; i < s.length; i++) t.push(s[i]); }
    for (let i = 0; i < n; i++) this.c.push(c.r, c.g, c.b);
    return this;
  }
  box(x, y, z, w, h, d, color) { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); return this.add(g, color); }
  cyl(x, y, z, r0, r1, h, color, seg, axis) {
    const g = new THREE.CylinderGeometry(r1, r0, h, seg || 10); if (axis === 'x') g.rotateZ(Math.PI / 2); if (axis === 'z') g.rotateX(Math.PI / 2);
    g.translate(x, y, z); return this.add(g, color);
  }
  ball(x, y, z, rx, ry, rz, color, seg) { const g = new THREE.SphereGeometry(1, seg || 10, Math.round((seg || 10) * .75)); g.scale(rx, ry, rz); g.translate(x, y, z); return this.add(g, color); }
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
  vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
  fragmentShader: `uniform vec3 top,hor,sunCol,sunDir; uniform float night,t; uniform sampler2D clouds; varying vec3 d;
    float h(vec2 p){ return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5); }
    void main(){ vec3 v = normalize(d); float y = max(v.y,0.), s = max(dot(v,sunDir),0.);
      vec3 c = mix(hor, top, pow(y,.5));
      c += sunCol*(pow(s,8.)*.18 + pow(s,90.)*.5 + smoothstep(.9993,.9997,s)*8.)*(1.-night*.75);
      if(y>.015){ vec2 p = v.xz/(y+.12); float n = texture2D(clouds,p*.09+t*.0012).r*.65 + texture2D(clouds,p*.23-t*.0008).r*.35;
        float k = smoothstep(.5,.72,n)*smoothstep(.015,.2,y); vec3 cc = mix(hor*.75+.12*sunCol, sunCol*.55+hor*.6, smoothstep(.5,.8,n)); c = mix(c, cc, k*.8);
        vec2 q = floor(v.xz/(y+.4)*170.); c += step(.9975,h(q))*night*(1.-k)*h(q+3.)*.9; }
      gl_FragColor = vec4(c,1.);
      #include <tonemapping_fragment>
      #include <encodings_fragment>
    }` }));
skyDome.renderOrder = -10; skyDome.frustumCulled = false;

//        hora, cenit, horizonte, color del sol, intensidad del sol, ambiente
const SKY = [
  [0, '#050a1c', '#141b36', '#93a3cc', .34, .36], [5.3, '#0a1230', '#2a2a4c', '#93a3cc', .34, .36], [6.6, '#33507f', '#f09a6c', '#ffb27a', 1.1, .5],
  [8.5, '#2f74bd', '#b7d3e6', '#ffe6c4', 2.3, .8], [12, '#2468b8', '#a9cde6', '#fff4e2', 2.7, .9], [17, '#2f6fb4', '#c3d3da', '#ffe3b8', 2.4, .8],
  [19.2, '#3a4a86', '#ff9259', '#ff9a55', 1.5, .55], [20.4, '#1a2250', '#a8566f', '#c98aa0', .5, .4], [21.6, '#070d24', '#1b2142', '#93a3cc', .34, .36], [24, '#050a1c', '#141b36', '#93a3cc', .34, .36],
];
const skyKeys = SKY.map(k => ({ t: k[0], top: lin(k[1]), hor: lin(k[2]), sun: lin(k[3]), i: k[4], a: k[5] }));
const envs = {};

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
  const r = gfx.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  r.outputEncoding = THREE.sRGBEncoding; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1;
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
  // reflejos: tres panoramas del cielo con una silueta de ciudad
  const pm = new THREE.PMREMGenerator(r), s = new THREE.Scene(), dome = new THREE.Mesh(new THREE.SphereGeometry(90, 32, 20), skyDome.material), sil = new THREE.Group();
  const rr = seeded(3), dark = new THREE.MeshBasicMaterial({ color: 0x3a3c40 });
  for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, m = new THREE.Mesh(unitBox, dark); m.scale.set(9, 8 + rr() * 22, 9); m.position.set(Math.cos(a) * 60, m.scale.y / 2 - 3, Math.sin(a) * 60); m.lookAt(0, m.position.y, 0); sil.add(m); }
  const gr = new THREE.Mesh(new THREE.CircleGeometry(95, 24), dark); gr.rotation.x = -Math.PI / 2; gr.position.y = -3; sil.add(gr); s.add(dome, sil);
  for (const [k, h, c] of [['day', 13, 0x40444a], ['dusk', 19.3, 0x2a1c1c], ['night', 0, 0x0c0b10]]) { skyAt(h); dark.color.set(c); envs[k] = pm.fromScene(s, .02, .1, 200).texture; }
  pm.dispose();
}
const QUALITY = { alta: { pr: 2, sh: 2048 }, media: { pr: 1.4, sh: 1024 }, baja: { pr: 1, sh: 0 } };
function setQuality(q) {
  gfx.quality = q; const o = QUALITY[q];
  gfx.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, o.pr));
  sun.castShadow = o.sh > 0;
  if (o.sh) { sun.shadow.mapSize.set(o.sh, o.sh); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } }
}

// una vez por fotograma: hora, foco de las sombras y si estamos en un interior
const sv = new THREE.Vector3(), WHITE = new THREE.Color(1, 1, 1);
function updateGfx(scene, camera, h, t, fx, fz, inside) {
  skyAt(h, true); skyU.t.value = t;
  const n = gfx.night, hor = skyU.hor.value;
  skyDome.visible = !inside; skyDome.position.copy(camera.position);
  scene.environment = inside || (h > 7.4 && h < 18.3) ? envs.day : (h > 5.9 && h <= 7.4) || (h >= 18.3 && h < 20.5) ? envs.dusk : envs.night;
  const e = inside ? .45 : 1 - n * .25; for (const m of gfx.envMats) m.envMapIntensity = m.userData.env * e;
  if (inside) { sun.color.set(0xfff0dc); sun.intensity = 1.5; hemi.color.set(0xffffff); hemi.groundColor.set(0x776655); hemi.intensity = .75; sv.set(.35, 1, .3).normalize(); scene.fog.color.set(0x05040a); }
  else {
    sun.color.copy(skyU.sunCol.value); hemi.color.copy(skyU.top.value).lerp(hor, .5); 
    const m = Math.max(hemi.color.r, hemi.color.g, hemi.color.b); hemi.color.multiplyScalar(1 / (m || 1)).lerp(WHITE, .55); hemi.groundColor.setRGB(.28, .25, .22);
    sv.copy(skyU.sunDir.value); sv.y = Math.max(sv.y, .38); sv.normalize(); scene.fog.color.copy(hor);
  }
  // el foco avanza a saltos de un texel para que las sombras no tiemblen
  const step = 124 / 512; fx = Math.round(fx / step) * step; fz = Math.round(fz / step) * step;
  sun.target.position.set(fx, 0, fz); sun.position.set(fx + sv.x * 200, sv.y * 200, fz + sv.z * 200); sun.target.updateMatrixWorld();
  for (const [m, o, k] of lampMats) { if (k) m.emissiveIntensity = n * o; else { m.opacity = n * o; m.visible = n > .02; } }
  waterNormal.offset.set(t * .012, t * .02);
}
