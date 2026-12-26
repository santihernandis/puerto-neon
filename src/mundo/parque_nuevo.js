/* La parte nueva del Retiro: la Peña con su cascada y una cueva detrás, el lago de las garzas con isla y puente,
   el arroyo que baja por el este y el laberinto de seto. Diseño propio. */
import { Batch, M, seeded, skyU, std, waterNormal } from '../motor/gfx.js';

const ESTANQUE_N = { x: 345, z: -123.5, rx: 25, rz: 11.5 }, LAGO_SUR = { x: 345, z: 241, rx: 39, rz: 21 }, ISLA = { x: 357, z: 244, r: 8.5 };
const LABERINTO = { x0: 280.5, z0: 80, c: 3, nx: 6, nz: 14 };
const ARROYO = [[368, -121], [381, -114], [389, -102], [398, -90], [402.5, -70], [400, -20], [403, 40], [401, 100], [403, 150], [399, 195], [391, 222], [381, 234]];
const CRUCES = [-104, -45, 3, 62.5, 123, 178.5, 212];      // zetas donde hay puentecillo
const radio = (e, a) => 1 + .09 * Math.sin(a * 3 + e.x) + .06 * Math.sin(a * 5 + e.z) + .04 * Math.sin(a * 8);
const orillaDe = (e, a, k = 1) => [e.x + Math.cos(a) * e.rx * radio(e, a) * k, e.z + Math.sin(a) * e.rz * radio(e, a) * k];
const enElipse = (e, x, z, m) => { const a = Math.atan2((z - e.z) / e.rz, (x - e.x) / e.rx), p = orillaDe(e, a); return Math.hypot(x - e.x, z - e.z) < Math.hypot(p[0] - e.x, p[1] - e.z) + m; };
const distArroyo = (x, z) => { let d = 1e9; for (let i = 1; i < ARROYO.length; i++) { const [ax, az] = ARROYO[i - 1], [bx, bz] = ARROYO[i], ux = bx - ax, uz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz))); d = Math.min(d, Math.hypot(x - ax - ux * t, z - az - uz * t)); } return d; };
// lo que no se puede plantar
const enParqueNuevo = (x, z, m) => enElipse(ESTANQUE_N, x, z, 3 + m) || enElipse(LAGO_SUR, x, z, 3 + m) || distArroyo(x, z) < 2.8 + m || (x > 309 - m && x < 381 + m && z < -134 + m) || (x > LABERINTO.x0 - 1.5 - m && x < LABERINTO.x0 + LABERINTO.nx * LABERINTO.c + 1.5 + m && z > LABERINTO.z0 - 1.5 - m && z < LABERINTO.z0 + LABERINTO.nz * LABERINTO.c + 1.5 + m);

/* ---------- agua: ondas, reflejo del cielo, fondo oscuro, espuma en la orilla; en el arroyo corre ---------- */
const U = { top: skyU.top, hor: skyU.hor, sunCol: skyU.sunCol, sunDir: skyU.sunDir, night: skyU.night, t: skyU.t, ondas: { value: waterNormal } };
const COMUN = 'uniform vec3 top, hor, sunCol, sunDir; uniform float night, t; uniform sampler2D ondas;';
const aguaViva = () => new THREE.ShaderMaterial({ uniforms: Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.fog), U), fog: true, transparent: true,
  vertexShader: `attribute float orilla; attribute vec2 corre; varying float o; varying vec2 c; varying vec3 w;
    #include <fog_pars_vertex>
    void main(){ o = orilla; c = corre; vec4 q = modelMatrix * vec4(position, 1.); w = q.xyz; vec4 mvPosition = viewMatrix * q; gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
    }`,
  fragmentShader: `${COMUN} varying float o; varying vec2 c; varying vec3 w;
    #include <fog_pars_fragment>
    void main(){ vec3 v = normalize(w - cameraPosition); vec2 p = w.xz - c * t;
      vec2 n = (texture2D(ondas, p * .12 + vec2(t * .015, t * .01)).xy - .5) * .65 + (texture2D(ondas, p * .34 - vec2(t * .02, -t * .016)).xy - .5) * .4;
      vec3 N = normalize(vec3(n.x * .4, 1., n.y * .4)), R = reflect(v, N); R.y = abs(R.y); float dia = 1. - night * .88, fres = .07 + .93 * pow(1. - clamp(dot(-v, N), 0., 1.), 3.4);
      vec3 orillaRefl = vec3(.07, .13, .05) * dia, cielo = mix(orillaRefl, mix(hor, top, sqrt(R.y)), smoothstep(.02, .2, R.y + n.x * .15));
      vec3 fondo = mix(vec3(.14, .17, .08), vec3(.02, .075, .065), smoothstep(0., .45, o)) * (.35 + .65 * sunCol) * dia; fondo += vec3(.02, .05, .035) * n.x * 2. * dia;
      vec3 col = mix(fondo, cielo, clamp(fres, 0., 1.)); float br = max(dot(R, sunDir), 0.); col += sunCol * (pow(br, 200.) * 2.4 + pow(br, 24.) * .1) * (1. - night * .8);
      float espuma = smoothstep(.1, .0, o + n.x * .28); col += vec3(.45, .5, .46) * espuma * .5 * dia;
      col += vec3(.5) * length(c) * .12 * smoothstep(.16, .3, n.x + n.y) * dia;
      gl_FragColor = vec4(col, mix(.78, .96, smoothstep(0., .3, o)));
      #include <tonemapping_fragment>
      #include <encodings_fragment>
      #include <fog_fragment>
    }` });
function mallaAgua(pos, orilla, corre, mat, city) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('orilla', new THREE.Float32BufferAttribute(orilla, 1)); g.setAttribute('corre', new THREE.Float32BufferAttribute(corre, 2)); const m = new THREE.Mesh(g, mat); m.renderOrder = 2; city.add(m); return m;
}
function estanque(e, y, mat, city, n = 56) {
  const pos = [], o = [], c = [], K = [1, .86, .62, .3, 0];
  for (let k = 0; k < K.length - 1; k++) for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832, P = [[a, K[k]], [b, K[k]], [b, K[k + 1]], [a, K[k]], [b, K[k + 1]], [a, K[k + 1]]]; for (const [t, q] of [P[0], P[2], P[1], P[3], P[5], P[4]]) { const [x, z] = orillaDe(e, t, q); pos.push(x, y, z); o.push(1 - q); c.push(0, 0); } }
  return mallaAgua(pos, o, c, mat, city);
}

/* ---------- rocas ---------- */
function roca(b, x, y, z, rx, ry, rz, r, tono) {
  const g = new THREE.IcosahedronGeometry(1, 1), p = g.attributes.position, s = r() * 9; for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i), k = 1 + .28 * Math.sin(X * 3.1 + s) * Math.cos(Z * 2.7 - s) + .16 * Math.sin(Y * 5 + s * 2); p.setXYZ(i, X * k * rx, Y * k * ry, Z * k * rz); }
  g.rotateY(r() * 6.28); g.translate(x, y, z); g.computeVertexNormals(); b.add(g, tono || ['#8f877a', '#a0978a', '#7d766a', '#948a78', '#86806f'][r() * 5 | 0]);
}
// un choque que sigue la forma del agua, a franjas, dejando libres los huecos (puentes)
function vallaAgua(e, addSolid, hueco) {
  for (let z = e.z - e.rz * 1.15; z < e.z + e.rz * 1.15; z += 1.6) {
    let x0 = null; const cierra = x => { if (x0 !== null && x - x0 > .8) addSolid(x0 + .3, x - .3, z, z + 1.6, .55); x0 = null; };
    for (let x = e.x - e.rx * 1.2; x <= e.x + e.rx * 1.2; x += .8) { if (enElipse(e, x, z + .8, -.3) && !(hueco && hueco(x, z + .8))) { if (x0 === null) x0 = x; } else cierra(x); } cierra(e.x + e.rx * 1.2);
  }
}

/* ---------- la Peña y la cascada ---------- */
const SALTO_AGUA = { x: 345, z: -136.6, w: 9, alto: 10.6 };
function pena(B, city, addSolid, r) {
  const roc = B.ro, verde = B.ho;
  // dos macizos a los lados, la pared del fondo y la visera: en medio queda la cueva
  for (const [x0, x1, s] of [[312, 338.5, -1], [351.5, 378, 1]]) {
    for (let i = 0; i < 46; i++) { const u = r(), x = x0 + u * (x1 - x0), alto = 3 + (s < 0 ? u : 1 - u) * 8.5, z = -150 + r() * 6.5; roca(roc, x, alto * r() * .6, z, 2.2 + r() * 1.8, 1.8 + r() * 2.4, 2 + r() * 1.6, r); if (i % 3 === 0) roca(verde, x, alto * .8, z, 1.6, .7, 1.5, r, ['#4d6b32', '#5d7d3a', '#43602e'][r() * 3 | 0]); }
    for (let x = x0; x < x1; x += 2.6) roca(roc, x + 1, .9 + r(), -142.6, 1.7, 2 + r() * 1.4, 1.5, r);
    addSolid(x0, x1, -154, -141.5, 8);
  }
  for (let x = 338; x <= 352; x += 2.4) { roca(roc, x, 1.6, -150.5, 2, 2.6, 1.6, r, '#625c53'); roca(roc, x, 5.2, -149.5, 2.1, 2.4, 2, r, '#6d665c'); roca(roc, x, 8.6, -146, 2.3, 1.9, 2.4, r); roca(roc, x, 9.5, -140.5, 2, 1.5, 2.6, r); roca(roc, x, 6.4, -146.5, 1.8, 1.1, 2.2, r, '#57524a'); }
  for (const x of [338.2, 351.8]) for (const y of [1, 3.6, 6.2]) roca(roc, x + (x < 345 ? -.6 : .6), y, -138.6, 1.2, 1.9, 1.3, r);
  addSolid(338.5, 351.5, -154, -148.5, 8);
  // el cofre de la cueva, sobre una losa, con dos faroles
  B.ro.box(345, .2, -146.4, 3, .4, 1.8, '#5b554c'); B.de.box(345, .68, -146.4, 1.3, .56, .8, '#6b4526'); B.de.cyl(345, .96, -146.4, .4, .4, 1.3, '#7b5230', 12, 'x'); for (const x of [344.5, 345.5]) B.de.box(x, .78, -146.4, .1, .76, .84, '#c9a045'); B.lu.ball(345, 1.0, -145.98, .1, .13, .05, '#ffd76a', 8); for (const x of [341, 349]) { B.de.cyl(x, .8, -147, .06, .08, 1.6, '#2c2f33', 6); B.lu.ball(x, 1.75, -147, .18, .24, .18, '#ffb347', 8); }
  /* la caída: una lámina curva que se deshace abajo, y las gotas */
  const m = new THREE.ShaderMaterial({ uniforms: Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.fog), U), fog: true, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: `varying vec2 q;
      #include <fog_pars_vertex>
      void main(){ q = uv; vec4 mvPosition = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mvPosition;
      #include <fog_vertex>
      }`,
    fragmentShader: `${COMUN} varying vec2 q;
      #include <fog_pars_fragment>
      void main(){ float a = texture2D(ondas, vec2(q.x * 3.1, q.y * .55 + t * .62)).x, b = texture2D(ondas, vec2(q.x * 7.3 + .3, q.y * 1.3 + t * 1.05)).y, hilo = smoothstep(.38, .72, a * .6 + b * .55), pie = smoothstep(.25, 0., q.y), lado = smoothstep(0., .14, q.x) * smoothstep(1., .86, q.x);
        vec3 col = mix(vec3(.16, .34, .36), vec3(.9, .96, .98), clamp(hilo + pie * .9, 0., 1.)) * (.25 + .75 * sunCol) * (1. - night * .65);
        gl_FragColor = vec4(col, (.45 + .5 * hilo + pie * .4) * lado);
        #include <tonemapping_fragment>
        #include <encodings_fragment>
        #include <fog_fragment>
      }` });
  for (const [w, dz, s] of [[SALTO_AGUA.w, 0, 1], [SALTO_AGUA.w * .55, .35, 1.02]]) { const g = new THREE.PlaneGeometry(w, SALTO_AGUA.alto, 6, 14), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const h = p.getY(i) / SALTO_AGUA.alto + .5, x = p.getX(i); p.setXYZ(i, SALTO_AGUA.x + x * (1.12 - h * .12), h * SALTO_AGUA.alto * s, SALTO_AGUA.z + dz + (1 - h * h) * 2.1 + Math.sin(x * 2.3) * .14); } g.computeVertexNormals(); const c = new THREE.Mesh(g, m); c.renderOrder = 3; city.add(c); }
  for (let i = 0; i < 9; i++) roca(roc, SALTO_AGUA.x - 5 + i * 1.25, .1, SALTO_AGUA.z + 2.6 + r(), .55 + r() * .4, .4 + r() * .4, .6, r);
  const gotas = [], fase = []; for (let i = 0; i < 260; i++) { gotas.push(SALTO_AGUA.x + (r() - .5) * SALTO_AGUA.w, .1, SALTO_AGUA.z + 2.2 + r() * .8); fase.push(r(), .5 + r() * .8, (r() - .5) * 2.4); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(gotas, 3)); g.setAttribute('fase', new THREE.Float32BufferAttribute(fase, 3));
  const nube = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, vertexShader: 'attribute vec3 fase; uniform float t; varying float k; void main(){ float s = fract(t * fase.y + fase.x); k = s; vec4 q = modelViewMatrix * vec4(position + vec3(fase.z * s, sin(s * 3.14) * 2.2 * fase.y, s * 1.7), 1.); gl_Position = projectionMatrix * q; gl_PointSize = (90. + 130. * s) / -q.z; }', fragmentShader: 'uniform float night; varying float k; void main(){ float d = length(gl_PointCoord - .5); if (d > .5) discard; gl_FragColor = vec4(vec3(.9, .95, 1.) * (1. - night * .65), (1. - k) * .45 * smoothstep(.5, .1, d)); }' })); nube.renderOrder = 4; city.add(nube);
}

/* ---------- lago del sur, puente e isla ---------- */
const PUENTE_Z = LAGO_SUR.z + 3;
function lagoSur(B, addSolid, r) {
  const { x, z } = ISLA;
  // isla: un montículo, y encima las ruinas de un cenador
  B.ro.cyl(x, .05, z, ISLA.r + .5, ISLA.r, .24, '#8a7f66', 28); B.ho.cyl(x, .2, z, ISLA.r - .2, ISLA.r - .6, .1, '#6d8f42', 28);
  for (let i = 0; i < 10; i++) { const a = i / 10 * 6.2832, px = x + Math.cos(a) * 4.4, pz = z + Math.sin(a) * 4.4; if (i === 5) continue; const h = i % 3 === 1 ? 1.4 + r() : 4.2; B.ro.cyl(px, .25 + h / 2, pz, .34, .28, h, '#d8cfbb', 12); B.ro.box(px, .4, pz, .9, .3, .9, '#c6bda8'); if (h > 4) B.ro.box(px, h + .4, pz, .85, .3, .85, '#c6bda8'); addSolid(px - .35, px + .35, pz - .35, pz + .35, h); }
  for (let i = 0; i < 3; i++) { const a = (i + 7.5) / 10 * 6.2832; B.ro.box(x + Math.cos(a) * 4.3, 4.75, z + Math.sin(a) * 4.3, 3, .4, .7, '#cfc6b2'); }
  B.ro.cyl(x + 1.6, .55, z + 1.4, .32, .32, 2.6, '#cfc6b2', 10, 'x'); B.ro.box(x, .55, z, 1.3, .6, 1.3, '#b9b09c'); B.lu.ball(x, 1.15, z, .28, .28, .28, '#9ff0d0', 10);
  // puente de madera desde la orilla oeste
  const x0 = 303, x1 = ISLA.x - ISLA.r + .6; for (let px = x0; px < x1; px += .55) B.de.box(px, .12, PUENTE_Z, .5, .1, 3.2, ['#8d6a4b', '#7d5d41', '#97755a'][(px * 3 | 0) % 3]);
  for (const s of [-1.55, 1.55]) { const arco = px => 1 + Math.sin((px - x0) / (x1 - x0) * Math.PI) * .25; for (let px = x0; px <= x1; px += 2.4) { B.de.box(px, arco(px) / 2 + .1, PUENTE_Z + s, .16, arco(px), .16, '#5a3d28'); if (px + 2.4 <= x1) { const g = new THREE.BoxGeometry(Math.hypot(2.4, arco(px + 2.4) - arco(px)), .12, .14); g.rotateZ(Math.atan2(arco(px + 2.4) - arco(px), 2.4)); g.translate(px + 1.2, (arco(px) + arco(px + 2.4)) / 2 + .1, PUENTE_Z + s); B.de.add(g, '#6b4a30'); } } }
  for (const s of [-1.75, 1.75]) addSolid(x0 + 6, x1, PUENTE_Z + s - .2, PUENTE_Z + s + .2, 1.1);
  vallaAgua(LAGO_SUR, addSolid, (px, pz) => Math.abs(pz - PUENTE_Z) < 2.4 && px < ISLA.x || Math.hypot(px - ISLA.x, pz - ISLA.z) < ISLA.r);
  // garzas y cisnes
  for (const [px, pz, a] of [[322, 232, .7], [330, 254, 2.6], [376, 236, -1.9], [340, -119, 1.2]]) { const F = (dx, dy, dz, rx, ry, rz, c) => { const g = new THREE.SphereGeometry(1, 10, 8); g.scale(rx, ry, rz); g.translate(dx, dy, dz); B.de.add(g, c, new THREE.Matrix4().makeRotationY(a).setPosition(px, 0, pz)); }; F(0, .22, 0, .28, .2, .46, '#f4f3ee'); F(0, .42, .36, .07, .24, .07, '#f4f3ee'); F(0, .68, .42, .1, .08, .13, '#f4f3ee'); F(0, .66, .56, .035, .03, .09, '#e8892b'); F(0, .34, -.4, .14, .1, .18, '#f4f3ee'); }
}
// piedras y juncos alrededor del agua
function ribera(B, e, r, libre) {
  for (let i = 0; i < 84; i++) { const a = i / 84 * 6.2832 + r() * .05, [x, z] = orillaDe(e, a, 1.04); if (libre && libre(x, z)) continue; if (r() < .7) roca(B.ro, x, .02, z, .35 + r() * .55, .2 + r() * .3, .35 + r() * .5, r); if (i % 4 === 0) for (let k = 0; k < 9; k++) { const jx = x + (r() - .5) * 1.4, jz = z + (r() - .5) * 1.4, h = .6 + r() * .8; B.ho.cyl(jx, h / 2, jz, .022, .006, h, ['#6f8f3a', '#87a046', '#5c7d33'][k % 3], 4); if (k < 2) B.ho.cyl(jx, h + .1, jz, .045, .045, .2, '#6b4526', 5); }
    if (i % 9 === 4) { const [nx, nz] = orillaDe(e, a, .84); B.ho.cyl(nx, .06, nz, .45, .45, .02, '#4f7a38', 9); if (i % 18 === 4) B.ho.ball(nx + .15, .12, nz, .13, .08, .13, '#f3c4d6', 7); } }
}

/* ---------- arroyo ---------- */
function arroyo(B, city, addSolid, r) {
  const pts = []; for (let i = 0; i < ARROYO.length - 1; i++) { const q = j => ARROYO[Math.max(0, Math.min(ARROYO.length - 1, j))], n = 8; for (let k = 0; k < n; k++) { const t = k / n; pts.push([0, 1].map(m => { const a = q(i - 1)[m], b = q(i)[m], c = q(i + 1)[m], d = q(i + 2)[m]; return b + .5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a))); })); } } pts.push(ARROYO[ARROYO.length - 1]);
  const pos = [], o = [], c = [], lado = (i, s) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = 1.55 + .35 * Math.sin(i * .37); return [pts[i][0] - (b[1] - a[1]) / L * w * s, pts[i][1] + (b[0] - a[0]) / L * w * s, (b[0] - a[0]) / L * 1.3, (b[1] - a[1]) / L * 1.3]; };
  for (let i = 0; i < pts.length - 1; i++) for (const [s0, s1] of [[-1, 0], [0, 1]]) { const P = [[i, s0], [i + 1, s0], [i + 1, s1], [i, s0], [i + 1, s1], [i, s1]]; for (const k of [0, 2, 1, 3, 5, 4]) { const [j, s] = P[k], q = s ? lado(j, s) : [pts[j][0], pts[j][1], lado(j, 1)[2], lado(j, 1)[3]]; pos.push(q[0], .045, q[1]); o.push(s ? 0 : .34); c.push(q[2], q[3]); } }
  mallaAgua(pos, o, c, aguaViva(), city);
  for (let i = 1; i < pts.length - 1; i++) for (const s of [-1, 1]) if (r() < .55) { const q = lado(i, s * 1.12); if (!CRUCES.some(z => Math.abs(q[1] - z) < 3.6)) roca(B.ro, q[0], .02, q[1], .22 + r() * .4, .14 + r() * .25, .22 + r() * .4, r); }
  for (let i = 0; i < pts.length - 1; i++) { const [x, z] = pts[i]; if (!CRUCES.some(k => Math.abs(z - k) < 3.8) && !enElipse(ESTANQUE_N, x, z, 2) && !enElipse(LAGO_SUR, x, z, 2)) addSolid(x - .9, x + .9, z - .6, z + .6, .5); }
  for (const z of CRUCES) { let p = pts[0]; for (const q of pts) if (Math.abs(q[1] - z) < Math.abs(p[1] - z)) p = q; const x = p[0]; for (let px = x - 3.2; px <= x + 3.2; px += .5) B.de.box(px, .14 + Math.cos((px - x) / 3.2 * 1.57) * .12, z, .46, .1, 5.6, '#8d6a4b'); for (const s of [-2.8, 2.8]) { for (const dx of [-3, 0, 3]) B.de.box(x + dx, .55, z + s, .14, 1, .14, '#5a3d28'); B.de.box(x, 1.05, z + s, 6.4, .1, .14, '#6b4a30'); addSolid(x - 3.1, x + 3.1, z + s - .15, z + s + .15, 1); } }
}

/* ---------- laberinto de seto: recorrido fijo, con un premio en el centro ---------- */
const SETOS_L = [];      // los planta arboleda.js, con las mismas hojas que los demás setos
function laberinto(B, addSolid) {
  const { x0, z0, c, nx, nz } = LABERINTO, r = seeded(58), H = Array.from({ length: nz + 1 }, () => Array(nx).fill(1)), V = Array.from({ length: nz }, () => Array(nx + 1).fill(1)), vis = new Set(['0,0']), pila = [[0, 0]];
  while (pila.length) { const [i, j] = pila[pila.length - 1], v = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [i + a, j + b]).filter(([a, b]) => a >= 0 && a < nx && b >= 0 && b < nz && !vis.has(a + ',' + b)); if (!v.length) { pila.pop(); continue; } const [a, b] = v[r() * v.length | 0]; vis.add(a + ',' + b); if (a !== i) V[j][Math.max(a, i)] = 0; else H[Math.max(b, j)][i] = 0; pila.push([a, b]); }
  V[2][nx] = 0; V[nz - 3][nx] = 0;      // dos entradas por el lado del parque
  SETOS_L.length = 0; const seto = (ax, az, w, d) => { SETOS_L.push([ax, az, w, d]); addSolid(ax - w / 2, ax + w / 2, az - d / 2, az + d / 2, 2.1); };
  for (let j = 0; j <= nz; j++) for (let i = 0; i < nx; i++) if (H[j][i]) seto(x0 + (i + .5) * c, z0 + j * c, c + .5, .55);
  for (let j = 0; j < nz; j++) for (let i = 0; i <= nx; i++) if (V[j][i]) seto(x0 + i * c, z0 + (j + .5) * c, .55, c - .5);
  const mx = x0 + 2.5 * c, mz = z0 + 6.5 * c; B.ro.cyl(mx, .25, mz, .55, .45, .5, '#c6bda8', 10); B.ro.cyl(mx, .9, mz, .14, .22, .9, '#d8cfbb', 10); B.lu.ball(mx, 1.55, mz, .2, .2, .2, '#ffd76a', 10);
}

function construyeParque(city, addSolid) {
  const B = { ro: new Batch(), ho: new Batch(), de: new Batch(), lu: new Batch() }, r = seeded(2025), agua = aguaViva();
  estanque(ESTANQUE_N, .05, agua, city); estanque(LAGO_SUR, .04, agua, city);
  pena(B, city, addSolid, r); vallaAgua(ESTANQUE_N, addSolid); lagoSur(B, addSolid, r);
  ribera(B, ESTANQUE_N, r, (x, z) => z < -133 && x > 337 && x < 353); ribera(B, LAGO_SUR, r, (x, z) => Math.abs(z - PUENTE_Z) < 3 && x < 350);
  arroyo(B, city, addSolid, r); laberinto(B, addSolid);
  const pon = (b, mat, sombra) => { const g = b.chunks(mat, sombra, 0, 36); for (const m of g.children) m.userData.reflejo = 1; city.add(g); };
  pon(B.ro, M(std({ vertexColors: true, roughness: .95, flatShading: true }, .5)), true); pon(B.ho, M(std({ vertexColors: true, roughness: .9, flatShading: true }, .4)), true); pon(B.de, M(std({ vertexColors: true, roughness: .7 }, .6)), true); pon(B.lu, new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }), false);
}

// las copas miden hasta cuatro metros: junto al laberinto no se planta ninguna que lo tape
const sobreLaberinto = (x, z, m) => x > LABERINTO.x0 - m && x < LABERINTO.x0 + LABERINTO.nx * LABERINTO.c + m && z > LABERINTO.z0 - m && z < LABERINTO.z0 + LABERINTO.nz * LABERINTO.c + m;

export { SETOS_L, construyeParque, enParqueNuevo, sobreLaberinto };
