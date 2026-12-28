/* El Retiro: estanque grande con agua viva, columnata, escalinata y embarcadero. Diseño propio: no reproduce el monumento real. */
import { escucha } from '../nucleo/eventos.js';
import { scene } from '../motor/escena.js';
import { alturaDe } from '../motor/relieve.js';
import { Batch, M, gfx, lampMats, lin, lowSeg, skyDome, skyU, std, waterNormal } from '../motor/gfx.js';
import { solids } from '../motor/colisiones.js';
import { LAKE } from './madrid.js';
const AGUA = -.34, MUELLE = { x0: 322, x1: 336, z0: -39.6, z1: -35 };      // nivel del agua, algo por encima del mar (-0,45), que pasa por debajo; embarcadero que se pisa
const PLAZA = { x: 371, z: -22, a: 13.4, b: 20.6 };      // media elipse de la columnata, abierta hacia el agua
const enColumnata = (x, z) => x > PLAZA.x - 3 && Math.hypot((x - PLAZA.x) / (PLAZA.a + 3), (z - PLAZA.z) / (PLAZA.b + 3)) < 1;
const PIEDRA = '#d3c6ab', PIEDRA2 = '#bfb196', GRANITO = '#b3aa9c', BRONCE = '#4f6656', HIERRO = '#1f2b28';

/* ---------- agua ---------- */
// alta y media: reflejo de verdad, dibujando la escena del revés; baja y mínima: cielo, arboleda y columnata calculados en el propio agua
const lagoU = Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.fog), {
  top: skyU.top, hor: skyU.hor, sunCol: skyU.sunCol, sunDir: skyU.sunDir, night: skyU.night, t: skyU.t, clouds: skyU.clouds, ondas: { value: waterNormal }, refl: { value: null }, rm: { value: new THREE.Matrix4() },
  caja: { value: new THREE.Vector4() },
});
const lagoMat = new THREE.ShaderMaterial({ uniforms: lagoU, fog: true,
  vertexShader: `uniform mat4 rm; varying vec3 w; varying vec4 rp;
    #include <fog_pars_vertex>
    void main(){ vec4 q = modelMatrix * vec4(position, 1.); w = q.xyz; rp = rm * q; vec4 mvPosition = viewMatrix * q; gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
    }`,
  fragmentShader: `uniform vec3 top, hor, sunCol, sunDir; uniform float night, t; uniform sampler2D ondas, refl, clouds; uniform vec4 caja; varying vec3 w; varying vec4 rp;
    #include <fog_pars_fragment>
    void main(){
      vec3 v = w - cameraPosition; float lejos = length(v); v /= lejos;
      vec2 n = texture2D(ondas, w.xz * .11 + vec2(t * .016, t * .011)).xy - .5;
      #ifndef LIGERO
      n = n * .6 + (texture2D(ondas, w.xz * .31 - vec2(t * .021, -t * .017)).xy - .5) * .45 + (texture2D(ondas, w.xz * .043 + vec2(-t * .006, t * .008)).xy - .5) * .5;
      #endif
      float calma = 1. / (1. + lejos * .012); vec3 N = normalize(vec3(n.x * .34 * calma, 1., n.y * .34 * calma)), R = reflect(v, N); R.y = abs(R.y);
      vec3 cielo = mix(hor, top, sqrt(R.y));
      #ifdef LIGERO
      // hasta dónde llega el rayo reflejado: si roza la orilla por debajo de las copas, se ve arboleda; al este, columnas
      vec2 s = sign(R.xz + 1e-5), k = (caja.zw * s + caja.xy - w.xz) / (R.xz + 1e-5 * s); float d = min(k.x, k.y), alto = R.y * (d + 5.) , luz = 1. - night * .86;
      vec3 p = w + R * (d + 5.); float este = step(k.x, k.y) * step(0., R.x), copas = 6.4 + sin(p.x * .9) * .8 + sin(p.z * .7) * .9;
      vec3 orilla = mix(vec3(.05, .1, .035), vec3(.09, .15, .05), alto / 7.) * luz;
      vec3 columnas = mix(vec3(.2, .2, .17), vec3(.46, .43, .35), max(smoothstep(.62, .7, fract(p.z * .4)), step(5.8, alto))) * luz * (.45 + .55 * sunCol);
      cielo = mix(cielo, mix(orilla, columnas, este), 1. - smoothstep(-.5, .5, alto - mix(copas, 7.6, este)));
      #else
      vec2 uv = rp.xy / rp.w + n * vec2(.055, .11) * calma; vec4 r = texture2D(refl, clamp(uv, .002, .998)); vec2 cp = R.xz / (R.y + .12);
      float nb = texture2D(clouds, cp * .09 + t * .0012).r * .65 + texture2D(clouds, cp * .23 - t * .0008).r * .35, kn = smoothstep(.5, .72, nb) * smoothstep(.015, .2, R.y);
      cielo = mix(cielo, mix(hor * .75 + .12 * sunCol, sunCol * .55 + hor * .6, smoothstep(.5, .8, nb)), kn * .8); cielo = mix(cielo, r.rgb, r.a);
      #endif
      float fres = .08 + .92 * pow(1. - clamp(dot(-v, N), 0., 1.), 3.6), dia = 1. - night * .9;
      vec2 b = caja.zw - abs(w.xz - caja.xy); float borde = min(b.x, b.y);
      vec3 fondo = mix(vec3(.035, .095, .075), vec3(.075, .15, .1), smoothstep(5., 0., borde)) * (.35 + .65 * sunCol) * dia; fondo += vec3(.02, .05, .035) * n.x * 2. * dia;
      vec3 c = mix(fondo, cielo, clamp(fres, 0., 1.));
      float br = max(dot(R, sunDir), 0.); c += sunCol * (pow(br, 220.) * 2.6 + pow(br, 26.) * .1) * (1. - night * .8);
      c += vec3(.5, .55, .5) * smoothstep(.42, .05, borde + n.x * .9) * .22 * dia;
      gl_FragColor = vec4(c, 1.);
      #include <tonemapping_fragment>
      #include <encodings_fragment>
      #include <fog_fragment>
    }` });
const LAGO = { m: null, rt: null, cam: new THREE.PerspectiveCamera(), n: 0, v: new THREE.Vector3(), p: new THREE.Vector4(), q: new THREE.Vector4(), plano: new THREE.Plane(), dentro: false };
// piezas fijas que el agua no llega a reflejar: suelos, mar y lo que queda a más de 95 m de la orilla
function sinReflejo(scene) {
  const l = [], b = new THREE.Box3(); scene.traverse(m => { if (!m.isMesh || m.matrixAutoUpdate || !m.visible || !m.geometry.attributes.position) return; b.setFromObject(m); const dx = Math.max(b.min.x - LAKE.x, 0, LAKE.x - b.max.x), dz = Math.max(b.min.z - LAKE.z, 0, LAKE.z - b.max.z); if (b.max.y < .5 || Math.hypot(dx, dz) > (m.userData.reflejo || 95)) l.push(m); }); return l;
}
// gente, coches y animales a más de 25 m de la orilla: tampoco salen en el agua
function ajenos(scene) { const l = []; for (const m of scene.children) { const p = m.position; if (m.visible && m.matrixAutoUpdate && (m.isGroup || m.isMesh) && (p.x || p.z) && (Math.abs(p.x - LAKE.x) > LAKE.hw + 25 || Math.abs(p.z - LAKE.z) > LAKE.hd + 25)) l.push(m); } return l; }
function reflejo(renderer, scene, camera) {
  if (LAGO.dentro) return; const lig = gfx.flat; if (!!lagoMat.defines.LIGERO !== lig) { lagoMat.defines = lig ? { LIGERO: 1 } : {}; lagoMat.needsUpdate = true; } if (lig) return;
  const media = gfx.quality !== 'alta', W = media ? 320 : 512; if (!LAGO.rt || LAGO.rt.width !== W) { if (LAGO.rt) LAGO.rt.dispose(); LAGO.rt = new THREE.WebGLRenderTarget(W, W >> 1, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, format: THREE.RGBAFormat }); lagoU.refl.value = LAGO.rt.texture; LAGO.n = 0; }
  if (LAGO.n++ % 3) return;      // no hace falta en cada fotograma: las ondas disimulan el retraso
  if (!LAGO.fuera) LAGO.fuera = sinReflejo(scene);
  const AGUA_ = AGUA + alturaDe(LAKE.x, LAKE.z), c = LAGO.cam, e = camera.matrixWorld.elements; if (e[13] < AGUA_ + .05) return;
  // cámara simétrica respecto al agua: misma vista con la altura cambiada de signo
  c.matrixAutoUpdate = false; c.matrixWorld.copy(camera.matrixWorld); const m = c.matrixWorld.elements; for (const i of [1, 5, 9]) m[i] = -m[i]; for (const i of [4, 5, 6]) m[i] = -m[i]; m[13] = 2 * AGUA_ - m[13];
  c.matrixWorldInverse.copy(c.matrixWorld).invert(); c.near = camera.near; c.far = camera.far; c.fov = camera.fov; c.aspect = camera.aspect; c.updateProjectionMatrix();
  lagoU.rm.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
  // recorta lo que queda bajo el agua inclinando el plano cercano
  LAGO.plano.setComponents(0, 1, 0, -AGUA_ + .02).applyMatrix4(c.matrixWorldInverse); const pl = LAGO.p.set(LAGO.plano.normal.x, LAGO.plano.normal.y, LAGO.plano.normal.z, LAGO.plano.constant), P = c.projectionMatrix.elements, q = LAGO.q;
  q.set((Math.sign(pl.x) + P[8]) / P[0], (Math.sign(pl.y) + P[9]) / P[5], -1, (1 + P[10]) / P[14]); pl.multiplyScalar(2 / pl.dot(q)); P[2] = pl.x; P[6] = pl.y; P[10] = pl.z + 1; P[14] = pl.w; c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
  const antes = renderer.getRenderTarget(), som = renderer.shadowMap.autoUpdate, tono = renderer.toneMapping, x = c.updateMatrixWorld; c.updateMatrixWorld = () => {};
  const fondo = scene.background, cielo = skyDome.visible, alfa = renderer.getClearAlpha(); scene.background = null; skyDome.visible = false; renderer.setClearAlpha(0); const aj = ajenos(scene); for (const m of LAGO.fuera) m.visible = false; for (const m of aj) m.visible = false; LAGO.dentro = true; LAGO.m.visible = false; renderer.shadowMap.autoUpdate = false; renderer.toneMapping = THREE.NoToneMapping; renderer.setRenderTarget(LAGO.rt); renderer.clear(); renderer.render(scene, c);
  renderer.setRenderTarget(antes); renderer.toneMapping = tono; renderer.shadowMap.autoUpdate = som; LAGO.m.visible = true; LAGO.dentro = false; for (const m of LAGO.fuera) m.visible = true; for (const m of aj) m.visible = true; c.updateMatrixWorld = x; scene.background = fondo; skyDome.visible = cielo; renderer.setClearAlpha(alfa);
}

/* ---------- piezas ---------- */
const elipse = (a, da, dy) => [PLAZA.x + Math.cos(a) * (PLAZA.a + da), dy || 0, PLAZA.z + Math.sin(a) * (PLAZA.b + da)];
// arrastra un perfil [[separación, altura]…] por la media elipse
function moldura(b, perfil, n, col, cierra) {
  const L = Math.PI / 2, uv = [[0, 0], [1, 0], [1, 1], [0, 1]], N = cierra ? perfil.length : perfil.length - 1;
  for (let i = 0; i < n; i++) { const a = -L + i / n * L * 2, e = -L + (i + 1) / n * L * 2; for (let k = 0; k < N; k++) { const p = perfil[k], q = perfil[(k + 1) % perfil.length]; b.quad(elipse(a, p[0], p[1]), elipse(e, p[0], p[1]), elipse(e, q[0], q[1]), elipse(a, q[0], q[1]), uv, col); } }
}
const torno = (b, x, y, z, perfil, col, seg) => { const g = new THREE.LatheGeometry(perfil.map(p => new THREE.Vector2(p[0], p[1])), lowSeg(seg)); g.translate(x, y, z); b.add(g, col); };
function columna(b, x, z, h, giro) {
  const R = .34; b.box(x, .3, z, .98, .28, .98, PIEDRA2);
  torno(b, x, .44, z, gfx.low ? [[R * 1.3, 0], [R, .22], [R * .84, h - .3], [R * 1.2, h]] : [[R * 1.36, 0], [R * 1.4, .09], [R * 1.12, .16], [R * 1.22, .24], [R * 1.02, .32], [R, h * .33], [R * .84, h - .34], [R * .98, h - .3], [R * .9, h - .24], [R * 1.24, h]], PIEDRA, 14);
  const m = new THREE.Matrix4().makeRotationY(giro).setPosition(x, .44 + h, z), g = new THREE.BoxGeometry(.94, .16, .94); g.translate(0, .08, 0); b.add(g, PIEDRA2, m);
  if (!gfx.low) for (const s of [-1, 1]) { const v = new THREE.CylinderGeometry(.17, .17, .86, 9); v.rotateX(Math.PI / 2); v.translate(s * .4, -.08, 0); b.add(v, PIEDRA, m); }      // volutas
}
// cuerpos de bronce a base de elipsoides y huesos cónicos, en coordenadas propias y con orientación
function escultor(b, x, y, z, giro, k, col) {
  const m = new THREE.Matrix4().makeRotationY(giro).scale(new THREE.Vector3(k, k, k)).setPosition(x, y, z), up = new THREE.Vector3(0, 1, 0), d = new THREE.Vector3();
  const E = { bola(u, h, v, a, c, e, rx) { if (gfx.low && Math.max(a, c, e) * k < .16) return E; const s = gfx.low ? 6 : k > 1.2 ? 14 : k > .9 ? 11 : 7, g = new THREE.SphereGeometry(1, s, s * .7 | 0); g.scale(a, c, e); if (rx) g.rotateX(rx); g.translate(u, h, v); b.add(g, col, m); return E; },
    hueso(p, q, r0, r1) { if (gfx.low && r0 * k < .06) return E; d.set(q[0] - p[0], q[1] - p[1], q[2] - p[2]); const L = d.length(), g = new THREE.CylinderGeometry(r1, r0, L, gfx.low ? 5 : k > 1.2 ? 9 : 6, 1, k < 1.2); g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(up, d.normalize()))); g.translate((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2); b.add(g, col, m); return E; } }; return E;
}
function gata(b, x, y, z, giro, k) {      // sentada y erguida, con la cola alrededor; mira hacia +z
  const e = escultor(b, x, y, z, giro, k, BRONCE); e.bola(0, .72, -.3, .62, .72, .78).bola(0, 1.35, .02, .47, .8, .5, .22).bola(0, 1.95, .16, .33, .42, .34).bola(0, 2.62, .28, .4, .37, .38).bola(0, 2.5, .6, .19, .14, .14).bola(0, 2.57, .73, .05, .04, .04);
  for (const s of [-1, 1]) { e.hueso([s * .24, 1.5, .3], [s * .23, .12, .55], .19, .12).bola(s * .23, .1, .66, .15, .11, .22).bola(s * .52, .5, -.1, .26, .5, .5).bola(s * .5, .1, .32, .17, .11, .34).hueso([s * .25, 2.82, .22], [s * .33, 3.28, .2], .17, .015).bola(s * .15, 2.68, .61, .055, .07, .04); if (!gfx.low) for (const v of [-1, 0, 1]) e.hueso([s * .12, 2.5, .66], [s * .72, 2.5 + v * .13, .62], .014, .004); }
  let a = [0, .16, -1]; for (let i = 1; i <= 9; i++) { const t = i / 9, n = [Math.sin(t * 2.5) * .95, .16, -1 + t * 1.75]; e.hueso(a, n, .14 - t * .05, .135 - t * .05); a = n; } e.bola(a[0], .16, a[2], .1, .1, .1); e.hueso([0, 1.98, .15], [0, 2.12, .19], .39, .37);      // collar
}
function tumbada(b, x, y, z, giro, k) {      // gata de piedra echada, mira hacia +z
  const e = escultor(b, x, y, z, giro, k, PIEDRA); e.bola(0, .46, -.15, .4, .42, 1.05).bola(0, .46, -.85, .47, .46, .5).bola(0, .6, .6, .36, .5, .42, -.3).bola(0, 1.12, .92, .34, .31, .31).bola(0, 1.05, 1.15, .13, .09, .1);
  for (const s of [-1, 1]) e.hueso([s * .24, .34, .6], [s * .22, .12, 1.45], .15, .1).bola(s * .22, .1, 1.5, .13, .1, .18).bola(s * .43, .36, -.8, .19, .36, .42).bola(s * .46, .1, -.42, .12, .1, .32).hueso([s * .19, 1.28, .9], [s * .25, 1.6, .88], .17, .02);
  let a = [.2, .12, -1.3]; for (let i = 1; i <= 6; i++) { const t = i / 6, n = [.2 + Math.sin(t * 2.2) * .62, .1, -1.3 + t * 1.3]; e.hueso(a, n, .1, .09); a = n; } e.bola(a[0], .1, a[2], .09, .09, .09);
}
// placa de bronce con un árbol en relieve; n: hacia dónde mira (0 +z, giros de 90°)
function placa(b, x, y, z, giro, w, h) {
  const m = new THREE.Matrix4().makeRotationY(giro).setPosition(x, y, z), c = (u, v, a, e, d, col) => { const g = new THREE.BoxGeometry(a, e, d); g.translate(u, v, 0); b.add(g, col, m); }, o = (u, v, r) => { const g = new THREE.SphereGeometry(1, lowSeg(10), 6); g.scale(r, r, .13); g.translate(u, v, .05); b.add(g, '#6b8570', m); };
  c(0, 0, w, h, .1, BRONCE); for (const s of [-1, 1]) { c(s * w / 2, 0, .12, h + .12, .2, '#6b8570'); c(0, s * h / 2, w + .12, .12, .2, '#6b8570'); } c(0, -h * .2, w * .1, h * .42, .22, '#6b8570'); c(0, -h * .41, w * .6, .1, .22, '#6b8570'); for (const [u, v, q] of [[0, .22, .24], [-.22, .1, .18], [.22, .1, .18], [-.12, .32, .15], [.14, .31, .15]]) o(u * w, v * h, q * w);
}

// quita un rectángulo de una pieza de suelo sin tocar los triángulos que quedan fuera
function recorta(geo, r) {
  const g = geo.toNonIndexed(), a = g.attributes.position, o = [], x0 = r.x - r.hw, x1 = r.x + r.hw, y0 = -r.z - r.hd, y1 = -r.z + r.hd;
  const corta = (pol, eje, v, menor) => { const s = []; pol.forEach((p, i) => { const q = pol[(i + 1) % pol.length], a1 = menor ? p[eje] <= v : p[eje] >= v, b1 = menor ? q[eje] <= v : q[eje] >= v; if (a1) s.push(p); if (a1 !== b1) { const t = (v - p[eje]) / (q[eje] - p[eje]); s.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } }); return s; };
  const pon = pol => { for (let i = 1; i + 1 < pol.length; i++) for (const p of [pol[0], pol[i], pol[i + 1]]) o.push(p[0], p[1], 0); };
  for (let i = 0; i < a.count; i += 3) {
    let t = [0, 1, 2].map(k => [a.getX(i + k), a.getY(i + k)]); const dentro = [[0, x0, false], [0, x1, true], [1, y0, false], [1, y1, true]].reduce((p, c) => corta(p, ...c), t);
    if (dentro.length < 3) { pon(t); continue; }
    pon(corta(t, 0, x0, true)); t = corta(t, 0, x0, false); pon(corta(t, 0, x1, false)); t = corta(t, 0, x1, true); pon(corta(t, 1, y0, true)); pon(corta(t, 1, y1, false));
  }
  const n = new THREE.BufferGeometry(), c = o.length / 3, no = new Float32Array(o.length), uv = new Float32Array(c * 2); for (let i = 0; i < c; i++) { no[i * 3 + 2] = 1; uv[i * 2] = o[i * 3]; uv[i * 2 + 1] = o[i * 3 + 1]; }
  n.setAttribute('position', new THREE.Float32BufferAttribute(o, 3)); n.setAttribute('normal', new THREE.BufferAttribute(no, 3)); n.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return n;
}

/* ---------- montaje ---------- */
function construyeEstanque(city, addSolid, piedraMapa) {
  const p = new Batch(), br = new Batch(), hi = new Batch(), ma = new Batch(), X = LAKE.x, Z = LAKE.z, W = LAKE.hw, D = LAKE.hd, U = [[0, 0], [1, 0], [1, 1], [0, 1]], baja = gfx.low;
  /* vaso: muros hundidos, bordillo y paseo de losas */
  for (const [x, z, w, d] of [[X, Z - D - .1, W * 2 + .4, .4], [X, Z + D + .1, W * 2 + .4, .4], [X - W - .1, Z, .4, D * 2], [X + W + .1, Z, .4, D * 2]]) p.box(x, -.62, z, w, 1.3, d, '#8f8a78');
  for (const [x, z, w, d] of [[X, Z - D - .35, W * 2 + 1.6, .9], [X, Z + D + .35, W * 2 + 1.6, .9], [X - W - .35, Z, .9, D * 2]]) p.box(x, .1, z, w, .2, d, PIEDRA2);
  /* barandilla de hierro entre machones de piedra, con hueco en el embarcadero */
  const tramo = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 4.3)), h = x0 === x1; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n; p.box(x, .62, z, .42, .86, .42, PIEDRA).box(x, 1.08, z, .54, .1, .54, PIEDRA2); if (!baja) p.ball(x, 1.26, z, .15, .16, .15, PIEDRA, 8); }
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; for (const y of [.36, .98]) hi.box(cx, y, cz, h ? .05 : L, .05, h ? L : .05, HIERRO); const paso = baja ? 1.05 : .3; for (let s = paso; s < L; s += paso) hi.box(x0 + (x1 - x0) * s / L, .66, z0 + (z1 - z0) * s / L, .025, .62, .025, HIERRO);
    addSolid(Math.min(x0, x1) - .22, Math.max(x0, x1) + .22, Math.min(z0, z1) - .22, Math.max(z0, z1) + .22, 1.1); };
  const n0 = Z - D - .4, s0 = Z + D + .4, w0 = X - W - .4; tramo(w0, n0, MUELLE.x0, n0); tramo(MUELLE.x1, n0, X + W - .6, n0); tramo(w0, s0, X + W - .6, s0); tramo(w0, n0, w0, s0);
  /* escalinata que se mete en el agua, con leones */
  for (let i = 0; i < 5; i++) p.box(X + W - .1 - i * .62, .02 - i * .2, Z, .64, .3, 17, i % 2 ? PIEDRA2 : PIEDRA); for (const s of [-1, 1]) { for (const [dx, dz] of [[-.6, 10], [3.2, 13.6]]) { const x = X + W + dx, z = Z + s * dz; p.box(x, .5, z, 2.9, 1.7, 1.7, PIEDRA2).box(x, 1.42, z, 3.2, .16, 2, PIEDRA); tumbada(p, x + .15, 1.5, z, -Math.PI / 2, 1); addSolid(x - 1.5, x + 1.5, z - .9, z + .9, 3); } p.box(X + W + .1, .02, Z + s * 13.6, .7, .3, 7.4, PIEDRA2); }
  /* suelo de la plaza: abanico de losas */
  { const n = baja ? 14 : 28, L = Math.PI / 2; for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) { const a = -L + i / n * 2 * L, e = -L + (i + 1) / n * 2 * L, f = Math.max(.03, k / 4), g = (k + 1) / 4, P = (t, q) => [X + W + Math.cos(t) * (PLAZA.a + 3.4) * q, .055, PLAZA.z + Math.sin(t) * (PLAZA.b + 1.4) * q]; p.quad(P(a, f), P(a, g), P(e, g), P(e, f), U, ['#c4b79c', '#b5a78b'][(i + k) % 2]); } }
  /* columnata doble */
  const n = 19, H = 5.3; moldura(p, [[-2.75, .05], [-2.75, .16], [.65, .16], [.65, .05]], baja ? 16 : 36, PIEDRA2);
  for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + Math.PI * (i + .5) / n; for (const da of [-2.1, 0]) { const c = elipse(a, da); columna(p, c[0], c[2], H, -a); addSolid(c[0] - .42, c[0] + .42, c[2] - .42, c[2] + .42, 6); } }
  const T = .44 + H + .16; moldura(p, [[-2.55, T], [-2.55, T + .5], [-2.7, T + .56], [-2.55, T + .62], [-2.55, T + .95], [-3, T + 1.12], [-3, T + 1.28], [.9, T + 1.28], [.9, T + 1.12], [.45, T + .95], [.45, T + .62], [.6, T + .56], [.45, T + .5], [.45, T]], baja ? 16 : 36, PIEDRA, true);
  for (const da of [-2.6, .5]) { moldura(p, [[da - .12, T + 2.05], [da - .12, T + 2.2], [da + .12, T + 2.2], [da + .12, T + 2.05]], baja ? 16 : 36, PIEDRA2, true); const m = baja ? 19 : 76; for (let i = 0; i <= m; i++) { const c = elipse(-Math.PI / 2 + Math.PI * i / m, da), pie = i % (m / 19) === 0; if (pie) { p.box(c[0], T + 1.7, c[2], .34, .9, .34, PIEDRA); if (da > 0 && i % (m / 19 * 2) === 0) torno(p, c[0], T + 2.2, c[2], [[.1, 0], [.12, .15], [.3, .42], [.22, .66], [.28, .72], [.02, .95]], PIEDRA2, 9); } else p.cyl(c[0], T + 1.66, c[2], .1, .07, .8, PIEDRA, 5); } }
  /* pabellones de los extremos */
  for (const s of [-1, 1]) { const x = PLAZA.x - .6, z = PLAZA.z + s * (PLAZA.b - 1.05); p.box(x, .5, z, 4.2, .9, 4.2, PIEDRA2).box(x, 3.5, z, 3.3, 5.3, 3.3, PIEDRA).box(x, T + .3, z, 3.8, .9, 3.8, PIEDRA).box(x, T + 1, z, 4.5, .4, 4.5, PIEDRA2).box(x, T + 1.8, z, 3.4, 1.2, 3.4, PIEDRA).box(x, T + 2.5, z, 3.8, .22, 3.8, PIEDRA2); addSolid(x - 2.1, x + 2.1, z - 2.1, z + 2.1, 8);
    for (const k of [-1, 1]) p.box(x - 1.72, 3.3, z + k * 1.15, .22, 4.6, .5, PIEDRA2); placa(br, x - 1.72, 3.5, z, -Math.PI / 2, 1.3, 2.6); gata(br, x, T + 2.6, z, -Math.PI / 2 - s * .35, .72); }
  /* pedestal central con la gata */
  const cx = PLAZA.x + 4.6, cz = PLAZA.z; for (let i = 0; i < 4; i++) { const w = 9.4 - i * .8, h = .28 + i * .26; p.box(cx, .14 + i * .26, cz, w, .28, w, i % 2 ? PIEDRA : PIEDRA2); solids.push({ x0: cx - w / 2, x1: cx + w / 2, z0: cz - w / 2, z1: cz + w / 2, h, b: 0, r: null, big: false, losa: { h0: h, h1: h } }); } p.box(cx, 2.3, cz, 5.4, 2.6, 5.4, PIEDRA).box(cx, 3.7, cz, 6, .3, 6, PIEDRA2).box(cx, 8, cz, 3.6, 8.4, 3.6, PIEDRA).box(cx, 12.3, cz, 4.3, .4, 4.3, PIEDRA2).box(cx, 12.75, cz, 3.9, .5, 3.9, PIEDRA).box(cx, 13.15, cz, 4.7, .3, 4.7, PIEDRA2);
  for (const u of [-1, 1]) for (const v of [-1, 1]) torno(p, cx + u * 1.85, 3.85, cz + v * 1.85, [[.36, 0], [.36, .2], [.28, .3], [.25, 7.7], [.38, 8.1]], PIEDRA, 12); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; placa(br, cx + Math.sin(a) * 1.84, 8.2, cz + Math.cos(a) * 1.84, a, 2.1, 3.3); }
  gata(br, cx, 13.3, cz, -Math.PI / 2, 1.7); for (const [u, v] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) gata(br, cx + u * 2.35, 3.85, cz + v * 2.35, Math.atan2(u, v), .42); addSolid(cx - 3.6, cx + 3.6, cz - 3.6, cz + 3.6, 13);
  /* embarcadero */
  const M0 = MUELLE, largo = M0.x1 - M0.x0; for (let x = M0.x0; x < M0.x1; x += baja ? .7 : .35) ma.box(x + .16, .06, (M0.z0 + M0.z1) / 2, baja ? .64 : .31, .1, M0.z1 - M0.z0, ['#8d6a4b', '#7d5d41', '#97755a', '#86664a'][((x * 7) | 0) % 4]); for (let x = M0.x0 + .3; x <= M0.x1; x += 3.3) for (const z of [M0.z1 - .2, M0.z1 - 3.4]) ma.cyl(x, -.3, z, .14, .14, z > M0.z1 - 1 ? 2 : 1, '#4f3d2c', 7);
  { const x = (M0.x0 + M0.x1) / 2, z = -40.9, V = '#2f5d4a'; ma.box(x, 1.5, z, 7, 2.8, 2.2, '#efe6d2').box(x, .35, z, 7.2, .5, 2.4, V).box(x, 1.9, z + 1.12, 5.4, 1.3, .06, '#23332d').box(x, 1.18, z + 1.3, 5.8, .1, .5, '#8d6a4b'); for (let i = 0; i < 12; i++) ma.box(x - 3.85 + i * .7, 3, z + .35, .7, .07, 3.9, i % 2 ? '#f4efe2' : V); ma.box(x, 3.2, z + .1, 8.6, .12, 4.4, V); for (const s of [-4, 4]) ma.cyl(x + s, 1.5, z + 2.1, .06, .06, 3, V, 6); addSolid(x - 3.6, x + 3.6, z - 1.2, z + 1.2, 3); for (let i = 0; i < 3; i++) ma.box(x - 2.1 + i * .16, 2.2, z + 1.2, .08, 1.9, .05, ['#c9a15f', '#b98f50', '#d0aa6a'][i]); }
  const mapa = piedraMapa, lado = THREE.DoubleSide, pon = (b, o, e) => { const m = b.chunks(M(std(Object.assign({ vertexColors: true, side: lado }, o), e)), true, 0, 24); city.add(m); return m; };      // en trozos: lo que queda a la espalda no se dibuja
  const pm = new THREE.MeshLambertMaterial({ map: mapa, vertexColors: true, side: lado, emissive: lin('#a8703a'), emissiveIntensity: 0 }), pd = p.chunks(pm, true, 0, 24); city.add(pd); lampMats.push([pm, .16, 1]);      // luz cálida de noche
 pon(br, { roughness: .42, metalness: .55 }, 1.2); for (const m of pon(hi, { roughness: .5, metalness: .4 }, .8).children) m.castShadow = false; pon(ma, { roughness: .8 }, .7);
  /* agua */
  lagoU.caja.value.set(X, Z, W, D); const g = new THREE.PlaneGeometry(W * 2, D * 2); g.rotateX(-Math.PI / 2); const m = LAGO.m = new THREE.Mesh(g, lagoMat); m.position.set(X, AGUA, Z); lagoMat.defines = gfx.flat ? { LIGERO: 1 } : {}; city.add(m);
}

// el reflejo se dibuja antes de empezar el fotograma: hacerlo a medias obliga a cambiar de lienzo con la escena a medio pintar, y algunos móviles pierden lo ya pintado
const vistaLago = new THREE.Frustum(), matLago = new THREE.Matrix4();
escucha('luces', (cam, t, dentro) => {
  if (!LAGO.m || dentro || LAGO.dentro) return; cam.updateMatrixWorld(); matLago.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); vistaLago.setFromProjectionMatrix(matLago);
  if (vistaLago.intersectsObject(LAGO.m)) reflejo(gfx.renderer, scene, cam);
});

export { AGUA, LAGO, MUELLE, construyeEstanque, enColumnata, lagoU, recorta };
