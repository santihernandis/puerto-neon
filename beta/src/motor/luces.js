/* Luz nocturna de verdad: dos mapas vistos desde arriba, alrededor de la cámara, donde se pinta la luz de cada foco.
   Todos los materiales los leen, así que una farola o un faro alumbran suelo, fachadas, personas y coches por igual,
   y cuesta lo mismo con una luz que con cien.
   Mapa A: r = farolas, g = rojo (frenos), b = azul (sirenas), a = luz blanca suelta (fuego, portales).
   Mapa B: faros, en dos mitades. Izquierda: cada canal es la luz que viaja hacia +x, -x, +z o -z, para saber qué cara de las cosas la recibe.
   Derecha: r = brillo del asfalto hacia la cámara, g = luz total. Todo son sumas: dos haces que se cruzan nunca se mezclan en uno torcido. */
import { P } from '../nucleo/estado.js';
import { scene } from './escena.js';
import { REL } from './relieve.js';
import { Batch, gfx } from './gfx.js';
import { LS_CAB, LS_LUZ, ponUniformesSala } from './luz_sala.js';
const LZ = { a: { value: null }, b: { value: null }, w: { value: new THREE.Vector4(0, 0, 1, 0) }, on: false, lado: 160, px: 384, breves: [], suave: false, ciego: 0, ojo: 0,
  // foco del helicóptero: p = sitio y fuerza, d = dirección y coseno del borde, l = hasta dónde llega; a, b, r = cápsula que hace sombra
  foco: { p: { value: new THREE.Vector4() }, d: { value: new THREE.Vector4(0, -1, 0, .99) }, l: { value: 0 }, a: { value: new THREE.Vector3() }, b: { value: new THREE.Vector3() }, r: { value: 0 } } };
const LUZ_MAX = 24, ANCHO = .62;      // coches con faros, semiapertura en radianes

/* ---------- foco del helicóptero, en todos los materiales ---------- */
const FO_CAB = 'uniform vec4 foP, foD; uniform vec3 foA, foB; uniform float foL, foR;\n';
// disco con el centro algo más claro y el borde blando; cae con la distancia y según cómo mire cada cara
const FO_LUZ = (n, sombra) => `if (foP.w > .01) { vec3 fv = vLzP - foP.xyz; float fl = length(fv); fv /= fl; float fc = (1. - dot(fv, foD.xyz)) / (1. - foD.w);
      if (fc < 1.25 && fl < foL) { float fi = (1. - smoothstep(.72, 1.25, fc)) * (.72 + .28 * exp(-fc * 5.)) * max(dot(${n}, -fv), 0.) * min(1.6, 1100. / (fl * fl)) * foP.w * (1. - smoothstep(foL - 1.5, foL, fl));
      ${sombra ? `if (foR > 0.) { vec3 ab = foB - foA, w0 = vLzP - foA; float b = dot(-fv, ab), c = dot(ab, ab), d = dot(-fv, w0), e = dot(ab, w0), q = c - b * b, tc = clamp(q < 1e-3 ? 0. : (e - b * d) / q, 0., 1.), sc = max(0., dot(foA + ab * tc - vLzP, -fv)); float lejos = length(vLzP - fv * sc - foA - ab * tc);
        if (sc > foR * 1.5) fi *= mix(.1, 1., smoothstep(foR * .8, foR * 1.12 + sc * .03, lejos)); }` : ''}
      reflectedLight.indirectDiffuse += vec3(.86, .94, 1.) * 3.1 * fi * diffuseColor.rgb; } }`;

/* ---------- lectura del mapa en todos los materiales ---------- */
THREE.Material.prototype.onBeforeCompile = function (s) {
  const mat = this; if (!(mat.isMeshStandardMaterial || mat.isMeshLambertMaterial || mat.userData.mate) || !s.fragmentShader.includes('#include <aomap_fragment>')) return;
  s.uniforms.lzA = LZ.a; s.uniforms.lzB = LZ.b; s.uniforms.lzW = LZ.w; s.uniforms.lzH = REL.mapa; s.uniforms.lzC = REL.caja; const F = LZ.foco; s.uniforms.foP = F.p; s.uniforms.foD = F.d; s.uniforms.foL = F.l; s.uniforms.foA = F.a; s.uniforms.foB = F.b; s.uniforms.foR = F.r; ponUniformesSala(s);
  s.vertexShader = 'varying vec3 vLzP, vLzN;\n' + s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
    { vec4 lp = vec4(transformed, 1.); vec3 ln = objectNormal;
    #ifdef USE_INSTANCING
      lp = instanceMatrix * lp; ln = mat3(instanceMatrix) * ln;
    #endif
    vLzP = (modelMatrix * lp).xyz; vLzN = mat3(modelMatrix) * ln; }`);
  if (mat.isMeshLambertMaterial && gfx.flat) { s.fragmentShader = LZ_LIGERO(s.fragmentShader); return; }
  s.fragmentShader = 'varying vec3 vLzP, vLzN; uniform sampler2D lzA, lzB, lzH; uniform vec4 lzW, lzC;\n' + FO_CAB + LS_CAB + s.fragmentShader.replace('#include <aomap_fragment>', `#include <aomap_fragment>
    ${LS_LUZ}
    ${FO_LUZ('normalize(vLzN + vec3(0., 1e-4, 0.))', true)}
    if (lzW.w > .01) {
      vec2 q = (vLzP.xz - lzW.xy) * lzW.z, e = min(q, 1. - q); float borde = clamp(min(e.x, e.y) * 14., 0., 1.) * lzW.w * (1. - lsDen);
      if (borde > 0.) {
        vec3 n = normalize(vLzN + vec3(0., 1e-4, 0.));
        #ifdef DOUBLE_SIDED
          if (!gl_FrontFacing) n = -n;
        #endif
        vec4 a = texture2D(lzA, q), b = texture2D(lzB, q * vec2(.5, 1.)), b2 = texture2D(lzB, vec2(q.x * .5 + .5, q.y)); float y = vLzP.y - texture2D(lzH, (vLzP.xz - lzC.xy) * lzC.zw).r * 40., sobre = max(n.y, 0.);
        // farola a 4,7 m: alumbra hacia abajo y a los lados; por encima se apaga pronto
        float alto = y < 4.7 ? 1. + y * .1 : 1.47 * exp((4.7 - y) * .5);
        vec3 luz = vec3(1., .68, .38) * 2.3 * a.r * alto * (.5 + .5 * sobre - .3 * max(-n.y, 0.));
        float bajo = 1. - smoothstep(1.4, 5., y); luz += (vec3(1., .05, .03) * a.g + vec3(.08, .22, 1.) * a.b * 1.4) * bajo * .8;
        luz += vec3(1., .8, .58) * a.a * (1. - smoothstep(4., 11., y));
        // faros: rasantes en el suelo, de frente en lo que está de pie y con corte por arriba
        float total = b2.g, corte = 1. - smoothstep(.95, 2.3, y);
        vec3 blanca = vec3(1., .93, .8) * 3.4; luz += blanca * (dot(b, max(vec4(-n.x, n.x, -n.z, n.z), 0.)) * 1.5 + total * (.76 * sobre + .05)) * corte;
        float metal = 0.;
        #ifdef STANDARD
          metal = metalnessFactor; vec3 v = normalize(cameraPosition - vLzP);
          reflectedLight.directSpecular += blanca * b2.r * sobre * (1. - v.y) * (1. - roughnessFactor * .7) * .5 * borde * corte;
        #endif
        reflectedLight.indirectDiffuse += luz * diffuseColor.rgb * (1. - metal * .7) * borde;
      }
    }`);
};

// calidades baja y mínima: sin brillos y con la normal sin normalizar; de día no lee nada
const LZ_LIGERO = f => 'varying vec3 vLzP, vLzN; uniform sampler2D lzA, lzB, lzH; uniform vec4 lzW, lzC;\n' + FO_CAB + LS_CAB + f.replace('#include <aomap_fragment>', `#include <aomap_fragment>
    ${LS_LUZ}
    ${FO_LUZ('vLzN', false)}
    if (lzW.w > .01) { vec2 q = (vLzP.xz - lzW.xy) * lzW.z, e = abs(q - .5); if (max(e.x, e.y) < .5) {
      float borde = min((.5 - max(e.x, e.y)) * 14., 1.) * lzW.w * (1. - lsDen), y = vLzP.y - texture2D(lzH, (vLzP.xz - lzC.xy) * lzC.zw).r * 40., sobre = max(vLzN.y, 0.); vec4 a = texture2D(lzA, q), b = texture2D(lzB, q * vec2(.5, 1.));
      vec3 luz = vec3(2.3, 1.56, .87) * a.r * (y < 4.7 ? 1.2 : max(0., 1.2 - (y - 4.7) * .3)) * (.5 + .5 * sobre); float bajo = max(0., 1. - max(y - .95, 0.) * .7);
      luz += (vec3(.8, .04, .03) * a.g + vec3(.09, .25, 1.1) * a.b + vec3(1., .8, .58) * a.a) * bajo;
      float total = texture2D(lzB, vec2(q.x * .5 + .5, q.y)).g; luz += vec3(3.4, 3.16, 2.72) * (dot(b, max(vec4(-vLzN.x, vLzN.x, -vLzN.z, vLzN.z), 0.)) * 1.5 + total * (.76 * sobre + .05)) * bajo;
      reflectedLight.indirectDiffuse += luz * diffuseColor.rgb * borde; } }`);

/* ---------- lo que se pinta en los mapas ---------- */
const lzVert = `attribute vec4 k, m, h, g; uniform vec4 w; varying vec4 vk, vm, vh, vg; varying vec2 vp; void main() { vk = k; vm = m; vh = h; vg = g; vp = position.xz; gl_Position = vec4((position.xz - w.xy) * w.z * 2. - 1., 0., 1.); }`;
const lzMat = f => new THREE.ShaderMaterial({ uniforms: { w: LZ.w }, vertexShader: lzVert, fragmentShader: 'varying vec4 vk, vm, vh, vg; varying vec2 vp;\n' + f, depthTest: false, depthWrite: false, transparent: true, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor, toneMapped: false });
// malla de triángulos sueltos con posición (x, z) y ocho datos por vértice
function lzMalla(max, mat, fijo) { const g = new THREE.BufferGeometry(), at = (n, k) => { const a = new THREE.BufferAttribute(new Float32Array(max * k), k); if (!fijo) a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); return a.array; }; const o = { p: at('position', 3), k: at('k', 4), m: at('m', 4), h: at('h', 4), s: at('g', 4), n: 0, g }; const mesh = o.mesh = new THREE.Mesh(g, mat); mesh.frustumCulled = false; return o; }
const SIN = [0, 0, 0, 0];
function lzVer(o, x, z, k, m, h = SIN, g = SIN) { const i = o.n++; o.p[i * 3] = x; o.p[i * 3 + 2] = z; for (let j = 0; j < 4; j++) { o.k[i * 4 + j] = k[j]; o.m[i * 4 + j] = m[j]; o.h[i * 4 + j] = h[j]; o.s[i * 4 + j] = g[j]; } }
function lzFin(o) { for (const n of ['position', 'k', 'm', 'h', 'g']) o.g.attributes[n].needsUpdate = true; o.g.setDrawRange(0, o.n); }
// mancha redonda: k = canales, m = centro y radio
function mancha(o, x, z, r, k) { if ((o.n + 6) * 3 > o.p.length) return; const m = [x, z, r, 0]; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) lzVer(o, x + a * r, z + b * r, k, m); }

function medidaLuces() {
  const [px, lado] = { alta: [640, 190], media: [448, 170], baja: [288, 150], minima: [192, 120] }[gfx.quality]; if (LZ.ta && LZ.px === px) return; LZ.px = px; LZ.lado = lado;
  for (const t of [LZ.ta, LZ.tb]) if (t) t.dispose(); const nuevo = ancho => new THREE.WebGLRenderTarget(ancho, px, { type: LZ.tipo, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, stencilBuffer: false, generateMipmaps: false });
  LZ.ta = nuevo(px); LZ.tb = nuevo(px * 2); LZ.a.value = LZ.ta.texture; LZ.b.value = LZ.tb.texture;
}

/* ---------- farolas ---------- */
const lampSpots = [], portales = [];      // [x, z, marca]: farolas y puertas iluminadas de los locales. Marca 1: solo luz en el suelo; 2: luz y halo, con el farol ya modelado
function montaFarolillos(L) {
  L = L.filter(l => l[2] !== 1);
  // cristal encendido: una instancia por farola
  const g = new THREE.CylinderGeometry(.22, .12, .38, 6), m = LZ.cristal = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), c = 90, pos = [];
  const zonas = {}; for (const l of L) (zonas[Math.floor(l[0] / c) + ',' + Math.floor(l[1] / c)] = zonas[Math.floor(l[0] / c) + ',' + Math.floor(l[1] / c)] || []).push(l); const T_ = [];
  for (const k in zonas) { const B = new Batch(); for (const l of zonas[k]) { pos.push(l[0], 4.6, l[1]); if (l[2]) continue; const q = g.clone(); q.translate(l[0], 4.6, l[1]); B.add(q, '#ffffff'); } m.vertexColors = false; if (B.p.length) T_.push(B); } for (const B of T_) scene.add(B.mesh(m, false, false));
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
  const m = new THREE.Points(g, D.mat); m.frustumCulled = false; m.renderOrder = 6; m.userData.fijo = true; scene.add(m); D.mesh = m;
}
function destello(x, y, z, col, tam, s) { const D = LZ.dest, i = D.n; if (i >= DEST) return; D.n++; D.pos.setXYZ(i, x, y, z); D.col.setXYZ(i, col[0] * s, col[1] * s, col[2] * s); D.t.setXY(i, tam, Math.min(1, s)); }
// luz que dura un instante: disparos, explosiones
function luzBreve(x, z, r, k, t) { if (gfx.night > .05 && !P.inside && LZ.breves.length < 14) LZ.breves.push({ x, z, r, k, t, T: t }); }

export { ANCHO, LUZ_MAX, LZ, destello, lampSpots, luzBreve, lzFin, lzMalla, lzMat, lzVer, mancha, medidaLuces, montaDestellos, montaFarolillos, portales };
