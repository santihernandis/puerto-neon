/* Luz nocturna de verdad: dos mapas vistos desde arriba, alrededor de la cámara, donde se pinta la luz de cada foco.
   Todos los materiales los leen, así que una farola o un faro alumbran suelo, fachadas, personas y coches por igual,
   y cuesta lo mismo con una luz que con cien.
   Mapa A: r = farolas, g = rojo (frenos), b = azul (sirenas), a = luz blanca suelta (fuego, foco del helicóptero).
   Mapa B: faros; cada canal es la luz que viaja hacia +x, -x, +z o -z, para saber qué cara de las cosas la recibe. */
'use strict';
const LZ = { a: { value: null }, b: { value: null }, w: { value: new THREE.Vector4(0, 0, 1, 0) }, on: false, lado: 160, px: 384, breves: [], suave: false, ciego: 0, ojo: 0 };
const LUZ_MAX = 24, RAYOS = 9, ANCHO = .62;      // coches con faros, rayos por coche, semiapertura en radianes

/* ---------- lectura del mapa en todos los materiales ---------- */
THREE.Material.prototype.onBeforeCompile = function (s) {
  const mat = this; if (!(mat.isMeshStandardMaterial || mat.isMeshLambertMaterial) || !s.fragmentShader.includes('#include <aomap_fragment>')) return;
  s.uniforms.lzA = LZ.a; s.uniforms.lzB = LZ.b; s.uniforms.lzW = LZ.w;
  s.vertexShader = 'varying vec3 vLzP, vLzN;\n' + s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
    { vec4 lp = vec4(transformed, 1.); vec3 ln = objectNormal;
    #ifdef USE_INSTANCING
      lp = instanceMatrix * lp; ln = mat3(instanceMatrix) * ln;
    #endif
    vLzP = (modelMatrix * lp).xyz; vLzN = mat3(modelMatrix) * ln; }`);
  if (mat.isMeshLambertMaterial && gfx.flat) { s.fragmentShader = LZ_LIGERO(s.fragmentShader); return; }
  s.fragmentShader = 'varying vec3 vLzP, vLzN; uniform sampler2D lzA, lzB; uniform vec4 lzW;\n' + s.fragmentShader.replace('#include <aomap_fragment>', `#include <aomap_fragment>
    if (lzW.w > .01) {
      vec2 q = (vLzP.xz - lzW.xy) * lzW.z, e = min(q, 1. - q); float borde = clamp(min(e.x, e.y) * 14., 0., 1.) * lzW.w;
      if (borde > 0.) {
        vec3 n = normalize(vLzN + vec3(0., 1e-4, 0.));
        #ifdef DOUBLE_SIDED
          if (!gl_FrontFacing) n = -n;
        #endif
        vec4 a = texture2D(lzA, q), b = texture2D(lzB, q); float y = vLzP.y, sobre = max(n.y, 0.);
        // farola a 4,7 m: alumbra hacia abajo y a los lados; por encima se apaga pronto
        float alto = y < 4.7 ? 1. + y * .1 : 1.47 * exp((4.7 - y) * .5);
        vec3 luz = vec3(1., .68, .38) * 2.3 * a.r * alto * (.5 + .5 * sobre - .3 * max(-n.y, 0.));
        float bajo = 1. - smoothstep(1.4, 5., y); luz += (vec3(1., .05, .03) * a.g + vec3(.08, .22, 1.) * a.b * 1.4) * bajo * .8;
        luz += vec3(1., .8, .58) * a.a * (1. - smoothstep(4., 11., y));
        // faros: rasantes en el suelo, de frente en lo que está de pie y con corte por arriba
        vec2 d = vec2(b.r - b.g, b.b - b.a); float total = b.r + b.g + b.b + b.a, corte = 1. - smoothstep(.95, 2.3, y);
        vec3 blanca = vec3(1., .93, .8) * 3.4; luz += blanca * (max(dot(n.xz, -d), 0.) * 1.5 + total * (.62 * sobre + .04)) * corte;
        float metal = 0.;
        #ifdef STANDARD
          metal = metalnessFactor; vec3 v = normalize(cameraPosition - vLzP); float g = max(dot(normalize(d + 1e-5), normalize(v.xz + 1e-5)), 0.);
          reflectedLight.directSpecular += blanca * total * pow(g, 9.) * sobre * (1. - v.y) * (1. - roughnessFactor * .7) * .5 * borde * corte;
        #endif
        reflectedLight.indirectDiffuse += luz * diffuseColor.rgb * (1. - metal * .7) * borde;
      }
    }`);
};

// calidades baja y mínima: sin brillos y con la normal sin normalizar; de día no lee nada
const LZ_LIGERO = f => 'varying vec3 vLzP, vLzN; uniform sampler2D lzA, lzB; uniform vec4 lzW;\n' + f.replace('#include <aomap_fragment>', `#include <aomap_fragment>
    if (lzW.w > .01) { vec2 q = (vLzP.xz - lzW.xy) * lzW.z, e = abs(q - .5); if (max(e.x, e.y) < .5) {
      float borde = min((.5 - max(e.x, e.y)) * 14., 1.) * lzW.w, y = vLzP.y, sobre = max(vLzN.y, 0.); vec4 a = texture2D(lzA, q), b = texture2D(lzB, q);
      vec3 luz = vec3(2.3, 1.56, .87) * a.r * (y < 4.7 ? 1.2 : max(0., 1.2 - (y - 4.7) * .3)) * (.5 + .5 * sobre); float bajo = max(0., 1. - max(y - .95, 0.) * .7);
      luz += (vec3(.8, .04, .03) * a.g + vec3(.09, .25, 1.1) * a.b + vec3(1., .8, .58) * a.a) * bajo;
      vec2 d = vec2(b.r - b.g, b.b - b.a); luz += vec3(3.4, 3.16, 2.72) * (max(dot(vLzN.xz, -d), 0.) * 1.5 + (abs(d.x) + abs(d.y)) * (.62 * sobre + .04)) * bajo;
      reflectedLight.indirectDiffuse += luz * diffuseColor.rgb * borde; } }`);

/* ---------- lo que se pinta en los mapas ---------- */
const lzVert = `attribute vec4 k; attribute vec4 m; uniform vec4 w; varying vec4 vk; varying vec4 vm; varying vec2 vp; void main() { vk = k; vm = m; vp = position.xz; gl_Position = vec4((position.xz - w.xy) * w.z * 2. - 1., 0., 1.); }`;
const lzMat = f => new THREE.ShaderMaterial({ uniforms: { w: LZ.w }, vertexShader: lzVert, fragmentShader: 'varying vec4 vk; varying vec4 vm; varying vec2 vp;\n' + f, depthTest: false, depthWrite: false, transparent: true, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor, toneMapped: false });
// malla de triángulos sueltos con posición (x, z) y ocho datos por vértice
function lzMalla(max, mat, fijo) { const g = new THREE.BufferGeometry(), at = (n, k) => { const a = new THREE.BufferAttribute(new Float32Array(max * k), k); if (!fijo) a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); return a.array; }; const o = { p: at('position', 3), k: at('k', 4), m: at('m', 4), n: 0, g }; const mesh = o.mesh = new THREE.Mesh(g, mat); mesh.frustumCulled = false; return o; }
function lzVer(o, x, z, k, m) { const i = o.n++; o.p[i * 3] = x; o.p[i * 3 + 2] = z; for (let j = 0; j < 4; j++) { o.k[i * 4 + j] = k[j]; o.m[i * 4 + j] = m[j]; } }
function lzFin(o) { for (const n of ['position', 'k', 'm']) o.g.attributes[n].needsUpdate = true; o.g.setDrawRange(0, o.n); }
// mancha redonda: k = canales, m = centro y radio
function mancha(o, x, z, r, k) { if ((o.n + 6) * 3 > o.p.length) return; const m = [x, z, r, 0]; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) lzVer(o, x + a * r, z + b * r, k, m); }

function montaLuces() {
  const r = gfx.renderer, half = r.capabilities.isWebGL2 && (r.extensions.has('EXT_color_buffer_float') || r.extensions.has('EXT_color_buffer_half_float'));
  LZ.tipo = half ? THREE.HalfFloatType : THREE.UnsignedByteType; LZ.sa = new THREE.Scene(); LZ.sb = new THREE.Scene(); LZ.cam = new THREE.Camera();
  const redonda = lzMat(`void main() { float d = length(vp - vm.xy), q = d / vm.z; if (q > 1.) discard; float c = 1. - q * q, f = d / (vm.z * .36); gl_FragColor = vk * c * c / pow(1. + f * f, 1.2); }`);
  // las farolas no se mueven: una sola malla para toda la ciudad
  farolasPlaza(); const L = LZ.farolas = lampSpots, F = lzMalla((L.length + portales.length) * 6, redonda, true); for (const l of L) mancha(F, l[0], l[1], 13, [.95, 0, 0, 0]); for (const l of portales) mancha(F, l[0], l[1], 8, [0, 0, 0, .55]); lzFin(F); LZ.sa.add(F.mesh);
  LZ.sueltas = lzMalla(6 * 90, redonda); LZ.sa.add(LZ.sueltas.mesh);
  // faro: vm = foco (x, z) y rumbo; vk = lado de los dos faros, alcance, fuerza
  LZ.conos = lzMalla(LUZ_MAX * (RAYOS - 1) * 3, lzMat(`void main() {
    vec2 u = vp - vm.xy, f = vm.zw; float s = dot(u, f), l = u.x * f.y - u.y * f.x, I = 0.; if (s < .05) discard;
    for (int i = 0; i < 2; i++) { float o = (i == 0 ? vk.x : vk.y), a = (l - o) / (.5 + s * .3), t = s / vk.z; I += exp(-a * a) * smoothstep(0., 3.2, s) / (1. + t * t * 1.6) * max(0., 1. - t * t / 9.); }
    vec2 d = normalize(u) * I * vk.w * (1. - smoothstep(26., 45., length(u))); gl_FragColor = vec4(max(d.x, 0.), max(-d.x, 0.), max(d.y, 0.), max(-d.y, 0.)); }`)); LZ.sb.add(LZ.conos.mesh);
  montaFarolillos(L); montaDestellos();
  const ui = document.createElement('div'); ui.id = 'ciega'; ui.innerHTML = '<i></i><b></b>'; document.body.insertBefore(ui, $('hud')); LZ.velo = ui.firstChild; LZ.huella = ui.lastChild;
  try { LZ.suave = localStorage.getItem('neonCiega') === '0'; } catch (e) { /* sin almacenamiento */ }
}
function medidaLuces() {
  const [px, lado] = { alta: [640, 190], media: [448, 170], baja: [288, 150], minima: [192, 120] }[gfx.quality]; if (LZ.ta && LZ.px === px) return; LZ.px = px; LZ.lado = lado;
  for (const t of [LZ.ta, LZ.tb]) if (t) t.dispose(); const nuevo = () => new THREE.WebGLRenderTarget(px, px, { type: LZ.tipo, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, stencilBuffer: false, generateMipmaps: false });
  LZ.ta = nuevo(); LZ.tb = nuevo(); LZ.a.value = LZ.ta.texture; LZ.b.value = LZ.tb.texture;
}

/* ---------- farolas ---------- */
const lampSpots = [], portales = [];      // [x, z]: farolas y puertas iluminadas de los locales
// pie, brazo hacia (hx, hz) y farolillo colgado: el brazo sigue la calle aunque vaya en diagonal
function farola(props, px, pz, hx, hz) {
  const C = '#27312d', L = Math.hypot(hx - px, hz - pz), a = Math.atan2(hx - px, hz - pz);
  props.cyl(px, .12, pz, .26, .3, .24, C, 8); props.cyl(px, .5, pz, .13, .2, .6, C, 8); props.cyl(px, 2.75, pz, .055, .085, 4.6, C, 7); props.ball(px, 5.1, pz, .1, .12, .1, C, 6);
  const barra = (y, h, l, m, inc) => { const g = new THREE.BoxGeometry(.055, h, l); if (inc) g.rotateX(inc); g.translate(0, y, m); g.rotateY(a); g.translate(px, 0, pz); props.add(g, C); };
  barra(5, .07, L + .1, L / 2); barra(4.72, .05, L * .62, L * .27, .55);
  props.cyl(hx, 4.93, hz, .02, .02, .14, C, 5); props.cyl(hx, 4.82, hz, .05, .24, .12, C, 6); props.cyl(hx, 4.39, hz, .11, .08, .06, C, 6); lampSpots.push([hx, hz]);
}
function farolasPlaza() {
  const B = new Batch(), poste = (x, z) => {
    if (isWater(x, z) || near(x, z).some(s => x > s.x0 - 1.2 && x < s.x1 + 1.2 && z > s.z0 - 1.2 && z < s.z1 + 1.2) || lampSpots.some(l => Math.hypot(l[0] - x, l[1] - z) < 13)) return; const e = nearestEdge(x, z); if (!e.e.ped && e.d < e.e.hw + .6) return;
    const C = '#27312d', y0 = lampSpots.length; B.cyl(x, .12, z, .26, .3, .24, C, 8); B.cyl(x, .5, z, .13, .2, .6, C, 8); B.cyl(x, 2.5, z, .055, .085, 3.9, C, 7); B.cyl(x, 4.39, z, .13, .07, .1, C, 6); B.cyl(x, 4.84, z, .04, .24, .14, C, 6); lampSpots.push([x, z]);
  };
  for (const [x, z, w, d] of PLAZAS) for (let i = -w + 2; i <= w - 1; i += 15) for (let j = -d + 1; j <= d; j += Math.max(8, Math.min(15, d * 2 - 2))) poste(x + i, z + j);
  for (const e of EDGES) if (e.ped) for (let t = 8, k = 0; t < e.len - 5; t += 19, k++) { const p = edgePt(e, t, (k % 2 ? 1 : -1) * (e.hw - .6)); poste(p.x, p.z); }
  if (B.p.length) scene.add(B.chunks ? B.chunks(M(partsMat), false) : B.mesh(M(partsMat), false, false));
}
function montaFarolillos(L) {
  // cristal encendido: una instancia por farola
  const g = new THREE.CylinderGeometry(.22, .12, .38, 6), m = LZ.cristal = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), c = 90, pos = [];
  const zonas = {}; for (const l of L) (zonas[Math.floor(l[0] / c) + ',' + Math.floor(l[1] / c)] = zonas[Math.floor(l[0] / c) + ',' + Math.floor(l[1] / c)] || []).push(l); const T_ = [];
  for (const k in zonas) { const B = new Batch(); for (const l of zonas[k]) { const q = g.clone(); q.translate(l[0], 4.6, l[1]); B.add(q, '#ffffff'); pos.push(l[0], 4.6, l[1]); } m.vertexColors = false; T_.push(B); } for (const B of T_) scene.add(B.mesh(m, false, false));
  const p = new THREE.BufferGeometry(); p.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  LZ.halo = new THREE.ShaderMaterial({ uniforms: { n: { value: 0 }, h: { value: 400 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
    vertexShader: 'uniform float n, h; varying float v; void main() { vec4 q = modelViewMatrix * vec4(position, 1.); float d = -q.z; q.xyz *= 1. - min(.5, .5 / max(d, .6)); gl_Position = projectionMatrix * q; gl_PointSize = clamp(projectionMatrix[1][1] * h * 2.6 / max(d, .5), 3., h * .6); v = n * mix(1., .55, smoothstep(40., 260., d)) * smoothstep(1., 5., d); }',
    fragmentShader: 'varying float v; void main() { float r = length(gl_PointCoord - .5) * 2.; if (r > 1.) discard; float c = 1. - r; gl_FragColor = vec4(vec3(1., .74, .42) * (pow(c, 3.) * .55 + pow(c, 14.) * 1.2) * v, 1.); }' });
  const P_ = LZ.halos = new THREE.Points(p, LZ.halo); P_.frustumCulled = false; P_.renderOrder = 5; scene.add(P_);
}

/* ---------- destellos de faros, pilotos y sirenas ---------- */
const DEST = 160;
function montaDestellos() {
  const g = new THREE.BufferGeometry(), at = (n, k) => { const a = new THREE.BufferAttribute(new Float32Array(DEST * k), k).setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); return a; };
  const D = LZ.dest = { g, pos: at('position', 3), col: at('c', 3), t: at('t', 2), n: 0 };
  D.mat = new THREE.ShaderMaterial({ uniforms: { h: { value: 400 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
    vertexShader: 'attribute vec3 c; attribute vec2 t; uniform float h; varying vec3 vc; varying float s; void main() { vec4 q = modelViewMatrix * vec4(position, 1.); q.xyz *= 1. - min(.4, .45 / max(-q.z, .6)); gl_Position = projectionMatrix * q; gl_PointSize = max(2.5, t.x * h); vc = c; s = t.y; }',
    // núcleo, halo y rayos finos, como en una pupila o un parabrisas con polvo
    fragmentShader: 'varying vec3 vc; varying float s; void main() { vec2 p = gl_PointCoord * 2. - 1.; float r = length(p); if (r > 1.) discard; float c = 1. - r, a = atan(p.y, p.x), y = pow(abs(cos(a * 3. + .4)), 40.) * .5 + pow(abs(cos(a * 7. + 1.)), 60.) * .3; float I = pow(c, 9.) * 2.4 + pow(c, 2.6) * .3 + y * pow(c, 3.) * s * .8 + (1. - smoothstep(.05, .11, r)) * s; gl_FragColor = vec4(mix(vc, vec3(1.), clamp(pow(c, 9.) * s * 1.5, 0., 1.)) * I * (.35 + s), 1.); }' });
  const m = new THREE.Points(g, D.mat); m.frustumCulled = false; m.renderOrder = 6; scene.add(m); D.mesh = m;
}
function destello(x, y, z, col, tam, s) { const D = LZ.dest, i = D.n; if (i >= DEST) return; D.n++; D.pos.setXYZ(i, x, y, z); D.col.setXYZ(i, col[0] * s, col[1] * s, col[2] * s); D.t.setXY(i, tam, Math.min(1, s)); }
// luz que dura un instante: disparos, explosiones
function luzBreve(x, z, r, k, t) { if (gfx.night > .05 && !P.inside && LZ.breves.length < 14) LZ.breves.push({ x, z, r, k, t, T: t }); }

/* ---------- suspensión y baches ---------- */
const BACHES = [];       // {x, z, dx, dz, hw, lado, h}: franja que cruza la calle (o solo un carril)
function muelles(c, dt) {
  const M2 = c.type === 'moto', w = M2 ? 1 : 1.42; if (c.sp === undefined) { c.sp = c.sw = c.sy = c.syv = 0; c.pv = c.v; }
  if (Math.abs(c.v) > 2 && c.y < .3) for (const b of BACHES) {
    const X = c.x - b.x, Z = c.z - b.z; if (X * X + Z * Z > 90) continue; const f = X * b.dx + Z * b.dz, l = X * b.dz - Z * b.dx, m = Math.sin(c.a) * b.dx + Math.cos(c.a) * b.dz; if (Math.abs(l - b.lado) > b.hw || Math.abs(m) < .4) continue;
    const g = Math.min(1.25, Math.abs(c.v) / 11) * b.h;
    for (const s of [1, -1]) { const k = f + m * w * s, a = k - m * c.v * dt; if (k * a <= 0 && k !== a) { c.sw += s * Math.sign(c.v) * g * (s > 0 ? .62 : .5); c.syv += g * .55; c.salto = T; if (c === P.car && s > 0) { Snd.crash(.05 * g); LZ.bote = g; } } }
  }
  const ac = clamp((c.v - c.pv) / (dt || 1), -30, 14); c.pv = c.v; c.ac = (c.ac || 0) + (ac - (c.ac || 0)) * Math.min(1, dt * 7);
  const n = dt > .02 ? 2 : 1, h = dt / n; for (let i = 0; i < n; i++) { c.sw += ((c.ac * .0021 - c.sp) * 95 - c.sw * 4.4) * h; c.sp += c.sw * h; c.syv += (-c.sy * 120 - c.syv * 6) * h; c.sy += c.syv * h; } c.sp = clamp(c.sp, -.09, .11);
}
function pintaBaches(marks, walk, e, a, z) {
  if (z - a < 34) return; const pon = (t, lado, hw, h) => { const p = edgePt(e, t, 0); BACHES.push({ x: p.x, z: p.z, dx: e.dx, dz: e.dz, lado, hw, h }); return p; };
  // badén pintado a media calle y socavones en los carriles
  const m = (a + z) / 2 + 3; pon(m, 0, e.hw, 1); for (let k = -e.hw + .15, i = 0; k < e.hw - .3; k += .8, i++) for (const [t0, t1, y] of [[-.55, -.2, .075], [-.2, .2, .1], [.2, .55, .075]]) { const q = [[t0, k], [t0, k + .8], [t1, k + .8], [t1, k]].map(([t, s]) => { const p = edgePt(e, m + t, Math.min(s, e.hw - .15)); return [p.x, Math.abs(t) > .3 ? .052 : y, p.z]; }); marks.quad(q[0], q[1], q[2], q[3], [[0, 0], [1, 0], [1, 1], [0, 1]], i % 2 ? '#e3b52e' : '#2a2a2c'); }
  for (const [f, s] of [[.24, 1], [.78, -1]]) { const t = a + (z - a) * f, l = s * e.hw * .48, r = seeded(Math.round(t * 7 + e.len)); if (z - a < 60 && s < 0) continue; pon(t, -l, 1.5, .85); const c = edgePt(e, t, l), n = 15, P2 = k => { const g = k / n * 6.283, R = .4 + ((k % n) * 37 % 10) * .018; return [c.x + Math.cos(g) * R * 1.2, .05, c.z + Math.sin(g) * R]; }; for (let k = 0; k < n; k++) for (const [q, col, y] of [[2.1, '#3b3a3a', .044], [1.28, '#6d6a66', .047], [1, '#232325', .052]]) { const A = P2(k), B = P2(k + 1), g = v => [c.x + (v[0] - c.x) * q, y, c.z + (v[2] - c.z) * q]; const ga = g(A), gb = g(B); marks.quad([c.x, y, c.z], gb, [(ga[0] + gb[0]) / 2, y, (ga[2] + gb[2]) / 2], ga, [[0, 0], [1, 0], [1, 1], [0, 1]], col); } }
}

/* ---------- cada fotograma ---------- */
const lzV = new THREE.Vector3(), lzM = new THREE.Vector3(); let lzT = 0, lzK = 0;
const conFaros = c => (c.driver || c.ai || c === P.car) && !c.dead && !c.flat && !c.t.air && c.type !== 'lancha' && c.mesh.visible;
const alturaFaro = c => c.type === 'moto' ? .95 : BODIES[c.type] ? BODIES[c.type].nose - .1 : c.t.big ? 1.2 : .9;
function rayosDe(c, fx, fz) {      // hasta dónde llega cada rayo antes de dar con una pared u otro coche
  const R = c.rayos || (c.rayos = new Float32Array(RAYOS).fill(30)), max = 46;
  for (let i = 0; i < RAYOS; i++) { const a = c.a + (i / (RAYOS - 1) - .5) * 2 * ANCHO, X = Math.sin(a), Z = Math.cos(a); let d = 1.5; for (; d < max; d += d < 14 ? 1.2 : 2.2) { const x = fx + X * d, z = fz + Z * d; if (near(x, z).some(s => s.h > 1.2 && inSolid(s, x, z))) break; if (cars.some(o => o !== c && o.y < 2 && Math.abs(o.x - x) < 2.4 && Math.abs(o.z - z) < 2.4 && dist(o, { x, z }) < 1.3 && Math.abs(o.x - fx) + Math.abs(o.z - fz) > 2.6)) { d += 1.4; break; } } R[i] = Math.min(max, d + .9); }
}
function apagaLuces() { LZ.w.value.w = 0; if (LZ.halos) { LZ.halos.visible = LZ.dest.mesh.visible = false; } LZ.ciego = 0; }
function updateLuces(cam, t, inside) {
  if (!LZ.sa || !started && !LZ.halos) return; const n = gfx.night, r = gfx.renderer, dt = clamp(t - lzT, 0, .1); lzT = t; medidaLuces();
  LZ.cristal.color.setRGB(.62, .6, .54).lerp(lzCol, n); lightMat.color.setScalar(.6 + n * .6);
  if (inside || n < .02) { apagaLuces(); ojos(dt, 0); return; }
  const W = LZ.w.value, L = LZ.lado, tx = L / LZ.px; cam.getWorldDirection(lzV); const hl = Math.hypot(lzV.x, lzV.z) || 1, ad = cam.position.y > 40 ? 0 : L * .36;
  W.set(Math.round((cam.position.x + lzV.x / hl * ad - L / 2) / tx) * tx, Math.round((cam.position.z + lzV.z / hl * ad - L / 2) / tx) * tx, 1 / L, n);
  const S_ = LZ.sueltas, C = LZ.conos, D = LZ.dest; S_.n = C.n = D.n = 0; let ciego = 0; lzK++;
  const dentro = (x, z, m) => x > W.x - m && x < W.x + L + m && z > W.y - m && z < W.y + L + m, h = innerHeight; LZ.halos.visible = D.mesh.visible = true;
  let i = 0; const lista = started ? cars : [];
  for (const c of lista) {
    i++; const poli = c.type === 'poli' && wanted && c.driver && !c.dead; if (c.burn) mancha(S_, c.x, c.z, 13, [0, 0, 0, .7 + Math.random() * .4]);
    const on = conFaros(c); if (!on && !poli) continue;
    const s = Math.sin(c.a), q = Math.cos(c.a), moto = c.type === 'moto', z0 = moto ? 1.02 : 2.3, fx = c.x + s * z0, fz = c.z + q * z0, y = c.mesh.position.y + alturaFaro(c) + (c.sp || 0) * z0, pit = (c.sp || 0) - Math.min(0, c.tilt || 0), cerca = dentro(c.x, c.z, 30);
    if (on && cerca && C.n / ((RAYOS - 1) * 3) < LUZ_MAX - 1) {
      if (!c.rayos || (lzK + i) % 5 === 0) rayosDe(c, fx, fz);
      // con el morro arriba el haz llega más lejos y se aclara; al frenar se acorta
      const al = clamp(13 * (1 + pit * 14), 5, 34), fu = (c.tuerto ? .55 : 1) * clamp(1.15 - pit * 4, .55, 1.4) * (moto ? 1.1 : .85), k = moto ? [0, 0, al, fu * .5] : [c.tuerto ? .66 : -.66, .66, al, fu * (c.tuerto ? .5 : 1)], m = [fx, fz, s, q], R = c.rayos;
      const punta = (j, d) => { const a = c.a + (j / (RAYOS - 1) - .5) * 2 * ANCHO; return [fx + Math.sin(a) * d, fz + Math.cos(a) * d]; }; const ox = fx - s * 1.1, oz = fz - q * 1.1;
      for (let j = 0; j < RAYOS - 1; j++) { const a = punta(j, R[j]), b = punta(j + 1, R[j + 1]); lzVer(C, ox, oz, k, m); lzVer(C, a[0], a[1], k, m); lzVer(C, b[0], b[1], k, m); }
    }
    const freno = on && (c.ac < -3 || Math.abs(c.v) < .3); if (on && cerca) mancha(S_, c.x - s * (z0 + .9), c.z - q * (z0 + .9), freno ? 5.5 : 3.4, [0, freno ? .75 : .22, 0, 0]);
    if (poli && cerca) { const f = Math.floor(T * 5) % 2; mancha(S_, c.x, c.z, 15, f ? [0, .8, 0, 0] : [0, 0, .9, 0]); }
    // lo que ve la cámara
    lzM.set(fx, y, fz); const dx = cam.position.x - fx, dz = cam.position.z - fz, dy = cam.position.y - y, d = Math.hypot(dx, dz) || 1; if (d > 330) continue;
    if ((lzK + i) % 4 === 0 || c.vis === undefined) { c.ve = blockedLine({ x: fx, z: fz }, cam.position) && dy < 14 ? 0 : 1; if (c.vis === undefined) c.vis = c.ve; } c.vis += (c.ve - c.vis) * Math.min(1, dt * 12 + .02); if (c.vis < .02) continue;
    const frente = (dx * s + dz * q) / d, th = Math.acos(clamp(frente, -1, 1)), ex = -q, ez = s;      // (ex, ez): hacia un lado
    if (on && frente > .15) {
      // luz de cruce: por encima del corte casi nada; un bache sube el corte hasta tus ojos
      const el = Math.atan2(dy, d) - pit, dentroHaz = 1 - sstep(-.012, .03, el), hor = Math.exp(-Math.pow(th / .24, 2)), lejos = 1 / (1 + Math.pow(d / 95, 2)), I = dentroHaz * hor * c.vis;
      const s0 = c.vis * (.24 + .3 * frente * frente + I * .9), tam = clamp((.05 + .035 * frente + I * .34) * (.35 + .65 / (1 + d / 50)) + .5 / d, .012, .62); for (const o of moto ? [0] : c.tuerto ? [.66] : [-.66, .66]) destello(fx + ex * o, y, fz + ez * o, [1, .93, .8], tam, Math.min(1, s0));
      if (I > .1 && c !== P.car) { lzV.copy(lzM).project(cam); if (lzV.z < 1 && Math.abs(lzV.x) < 1.15 && Math.abs(lzV.y) < 1.15) { const b = clamp(I * (.25 + .75 * lejos) * (d < 7 ? d / 7 : 1) * 1.15, 0, 1); if (b > ciego) { ciego = b; LZ.px_ = (lzV.x + 1) * 50; LZ.py_ = (1 - lzV.y) * 50; } } }
    } else if (on && frente < -.1) for (const o of moto ? [0] : [-.66, .66]) destello(c.x - s * (z0 + .1) + ex * o, y + .05, c.z - q * (z0 + .1) + ez * o, [1, .07, .04], clamp((freno ? .05 : .026) + (freno ? .55 : .3) / d, .008, .2), c.vis * (freno ? .8 : .34) * -frente);
    if (poli) { const f = Math.floor(T * 5) % 2; destello(c.x, c.mesh.position.y + 1.9, c.z, f ? [1, .08, .1] : [.12, .25, 1], .06 + 1.2 / (d + 6), c.vis * .9); }
  }
  for (let j = LZ.breves.length - 1; j >= 0; j--) { const b = LZ.breves[j]; if ((b.t -= dt) <= 0) { LZ.breves.splice(j, 1); continue; } const u = b.t / b.T; mancha(S_, b.x, b.z, b.r, [0, 0, 0, b.k * u * u]); }
  if (started && spot.visible) { const X = P.inside ? P.back : P; mancha(S_, X.x, X.z, 11, [0, 0, 0, 1.2]); }
  lzFin(S_); lzFin(C); for (const a of ['position', 'c', 't']) D.g.attributes[a].needsUpdate = true; D.g.setDrawRange(0, D.n);
  const alto = r.getRenderTarget() ? r.getRenderTarget().height : r.domElement.height; LZ.halo.uniforms.n.value = n; LZ.halo.uniforms.h.value = alto / 2; D.mat.uniforms.h.value = alto;
  const antes = r.getRenderTarget(), auto = r.autoClear, sh = r.shadowMap.autoUpdate; r.getClearColor(lzCl); const ca = r.getClearAlpha(); r.setClearColor(0, 0); r.autoClear = true; r.shadowMap.autoUpdate = false;
  r.setRenderTarget(LZ.ta); r.render(LZ.sa, LZ.cam); r.setRenderTarget(LZ.tb); r.render(LZ.sb, LZ.cam); r.setRenderTarget(antes); r.setClearColor(lzCl, ca); r.autoClear = auto; r.shadowMap.autoUpdate = sh;
  ojos(dt, (typeof CINE !== 'undefined' && CINE.on) || !started || P.dead ? 0 : ciego);
}
const lzCol = new THREE.Color(1.6, 1.25, .82), lzCl = new THREE.Color();
// el ojo se ciega al instante, se cierra y tarda en volver a ver en la oscuridad
function ojos(dt, b) {
  if (!LZ.velo) return; if (LZ.suave) b *= .3; LZ.ciego += (b - LZ.ciego) * Math.min(1, dt * (b > LZ.ciego ? 26 : 7)); LZ.ojo = b > LZ.ojo ? Math.min(1, LZ.ojo + (b - LZ.ojo) * Math.min(1, dt * 9)) : Math.max(0, LZ.ojo - dt * .42);
  const c = LZ.ciego, hue = Math.max(0, LZ.ojo - c) * .8, v = LZ.velo.style, k = LZ.huella.style; gfx.renderer.toneMappingExposure = 1 - .62 * LZ.ojo;
  if (c > .015) { v.opacity = Math.min(1, c * 1.15); v.background = `radial-gradient(circle at ${LZ.px_}% ${LZ.py_}%, #fffdf2 0, rgba(255,247,222,${.55 + c * .4}) ${8 + c * 16}%, rgba(255,240,205,${.25 + c * .35}) ${26 + c * 26}%, rgba(255,236,196,${c * .4}) 100%)`; k.background = `radial-gradient(circle at ${LZ.px_}% ${LZ.py_}%, rgba(70,120,90,.75) 0, rgba(60,50,95,.5) 9%, transparent 19%)`; } else if (v.opacity !== '0') v.opacity = 0;
  const o = hue > .02 ? Math.min(.8, hue).toFixed(2) : '0'; if (k.opacity !== o) k.opacity = o;
}
