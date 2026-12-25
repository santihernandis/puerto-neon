/* El Retiro: palacio de cristal, laguna con cipreses y surtidor. Invernadero inventado: no reproduce el edificio real. */
import { Batch, M, canvasTex, gfx, lampMats, lin, seeded, skyU, std } from '../motor/gfx.js';
import { lagoU } from './retiro.js';
/* ---------- laguna ---------- */
const LAGUNA = { x: 344, z: 108, a: 15, b: 7.4, y: .07 };      // va por encima del suelo, dentro de un borde de rocas: así no hay que agujerear el terreno
const onda = t => 1 + .07 * Math.sin(t * 3 + 1) + .045 * Math.sin(t * 5 + .4);
const orilla = (t, m) => { const k = onda(t); return [LAGUNA.x + Math.cos(t) * (LAGUNA.a * k + m), LAGUNA.z + Math.sin(t) * (LAGUNA.b * k + m)]; };
function enLaguna(x, z, m) { const u = (x - LAGUNA.x) / (LAGUNA.a + (m || 0)), v = (z - LAGUNA.z) / (LAGUNA.b + (m || 0)), r = Math.hypot(u, v); return r < 1.12 && r < onda(Math.atan2(v, u)); }
const CIPRESES = [[333.2, 111.4, 1.05], [335.6, 104.6, .85], [331.8, 107, .8], [355.4, 111.2, 1.1], [354.2, 104.8, .9], [350, 113.2, .8], [337.6, 113.2, .75]];      // dentro del agua: [x, z, tamaño]
const PAL = { x: 344, z: 84, w: 12, d: 6, t: 4.6, s: 9 };      // nave: medio largo y medio ancho; crucero: medio ancho y medio largo
const enPalacio = (x, z, m) => (Math.abs(x - PAL.x) < PAL.w + 1 + m && Math.abs(z - PAL.z) < PAL.d + 1 + m) || (Math.abs(x - PAL.x) < 9 + m && z > 74 - m && z < 101 + m);
const JARDINERAS = [[335, 81], [335, 87], [339.6, 80.6], [348.4, 80.6], [353, 81], [353, 87]];
// el agua dibuja ella misma el reflejo del palacio, que siempre está en el mismo sitio: cuesta lo mismo que no reflejar nada
const agua = () => new THREE.ShaderMaterial({ fog: true, side: THREE.DoubleSide, uniforms: Object.assign({}, lagoU),
  vertexShader: `attribute float hondo; varying float h; varying vec3 w;
    #include <fog_pars_vertex>
    void main(){ h = hondo; vec4 q = modelMatrix * vec4(position, 1.); w = q.xyz; vec4 mvPosition = viewMatrix * q; gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
    }`,
  fragmentShader: `uniform vec3 top, hor, sunCol, sunDir; uniform float night, t; uniform sampler2D ondas; varying float h; varying vec3 w;
    #include <fog_pars_fragment>
    float raya(float x, float g){ float f = abs(fract(x) - .5); return smoothstep(.5 - g, .5, f); }
    void main(){
      vec3 v = w - cameraPosition; float lejos = length(v); v /= lejos; vec2 c = w.xz - vec2(${LAGUNA.x}., ${LAGUNA.z}.); float r = length(c), dia = 1. - night * .88;
      vec2 n = (texture2D(ondas, w.xz * .13 + vec2(t * .013, t * .009)).xy - .5) * .8 + (texture2D(ondas, w.xz * .37 - vec2(t * .017, -t * .02)).xy - .5) * .4;
      n += c / max(r, .3) * sin(r * 5. - t * 6.) * .55 * exp(-r * .42);      // anillos del surtidor
      float calma = 1. / (1. + lejos * .015); vec3 N = normalize(vec3(n.x * .22 * calma, 1., n.y * .22 * calma)), R = reflect(v, N); R.y = max(abs(R.y), .004);
      vec3 cielo = mix(hor, top, sqrt(R.y));
      float d = 24. / max(length(R.xz), .05), copas = 7.5 + sin(atan(R.x, R.z) * 19.) * 1.1 + sin(atan(R.x, R.z) * 43.) * .7, alto = R.y * d;
      cielo = mix(cielo, mix(vec3(.045, .085, .03), vec3(.13, .19, .07), alto / 9.) * dia * (.4 + .6 * sunCol), 1. - smoothstep(-.8, .8, alto - copas));
      if (R.z < -.02) {      // fachada sur: crucero delante, nave detrás y cúpula encima
        float k = (${PAL.z + PAL.s}. - w.z) / R.z; vec2 p = vec2(w.x + R.x * k - ${PAL.x}., R.y * k); float x = abs(p.x);
        float cr = step(x, ${PAL.t}) * step(p.y, 6.4 + 3.6 * sqrt(max(0., 1. - x * x / 21.2)));
        k = (${PAL.z + PAL.d}. - w.z) / R.z; vec2 q = vec2(w.x + R.x * k - ${PAL.x}., R.y * k); float na = step(abs(q.x), ${PAL.w}.) * step(q.y, 8.6);
        k = (${PAL.z}. - w.z) / R.z; vec2 u = vec2(w.x + R.x * k - ${PAL.x}., R.y * k); float cu = step(u.y, 16.) * step(abs(u.x), 4.9 * sqrt(max(0., 1. - pow(max(u.y - 9.4, 0.) / 5.2, 2.))));
        vec2 e = cr > .5 ? p : na > .5 ? q : u; float hay = max(max(cr, na), cu), hierro = max(raya(e.x * .5, .07), raya(e.y * .42, .05));
        vec3 vidrio = mix(mix(cielo, mix(hor, top, .35), .55) * .8 + vec3(.05, .08, .08) * dia, vec3(1., .56, .22) * (.1 + .16 * smoothstep(8., 0., e.y)), night * .85), pal = mix(vidrio, vec3(.62, .66, .63) * dia * (.35 + .65 * sunCol) + vec3(.62, .37, .16) * night, hierro);
        pal = mix(pal, vec3(.42, .24, .16) * dia * (.4 + .6 * sunCol), step(e.y, .9)); cielo = mix(cielo, pal, hay * .92);
      }
      float fres = .1 + .9 * pow(1. - clamp(dot(-v, N), 0., 1.), 3.2);
      vec3 fondo = mix(vec3(.1, .13, .07), vec3(.03, .075, .055), smoothstep(0., .4, h)) * (.35 + .65 * sunCol) * dia, col = mix(fondo, cielo, fres);
      float br = max(dot(R, sunDir), 0.); col += sunCol * (pow(br, 220.) * 2.2 + pow(br, 26.) * .08) * (1. - night * .8);
      col += vec3(.7, .75, .75) * dia * (smoothstep(1.7, .2, r + n.x) * .55 + smoothstep(.035, .0, h + n.x * .02) * .18);
      gl_FragColor = vec4(col, 1.);
      #include <tonemapping_fragment>
      #include <encodings_fragment>
      #include <fog_fragment>
    }` });
function construyeLaguna(city, piedra, arena) {
  const n = 48, p = [], h = [], r = seeded(91); for (let i = 0; i < n; i++) { const a = orilla(i / n * 6.2832, 0), b = orilla((i + 1) / n * 6.2832, 0); p.push(LAGUNA.x, LAGUNA.y, LAGUNA.z, b[0], LAGUNA.y, b[1], a[0], LAGUNA.y, a[1]); h.push(1, 0, 0);
    const A = orilla(i / n * 6.2832, 3), B = orilla((i + 1) / n * 6.2832, 3); arena([a, b, B, A]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('hondo', new THREE.Float32BufferAttribute(h, 1)); const m = new THREE.Mesh(g, agua()); m.matrixAutoUpdate = false; city.add(m);
  const N = gfx.low ? 34 : 74; for (let i = 0; i < N; i++) { const t = (i + r() * .5) / N * 6.2832; if (Math.abs(t - 4.712) < .36) continue; const c = orilla(t, r() * .3), k = (.3 + r() * .34) * (gfx.low ? 1.5 : 1), s = new THREE.IcosahedronGeometry(1, gfx.low ? 0 : 1), q = s.attributes.position; for (let j = 0; j < q.count; j++) { const f = .86 + .2 * Math.sin(q.getX(j) * 5 + i) * Math.cos(q.getZ(j) * 4 + i); q.setXYZ(j, q.getX(j) * f, q.getY(j) * f, q.getZ(j) * f); } s.computeVertexNormals(); s.scale(k * 1.35, k * .8, k); s.rotateY(-t + 1.57); s.translate(c[0], k * .18, c[1]); piedra.add(s, ['#a59d8b', '#8f8878', '#b5ad9a', '#7f7a69'][i % 4]); }
}
/* surtidor: cada gota sigue su parábola en el propio dibujo, sin trabajo para el juego */
function construyeSurtidor(city) {
  const n = gfx.low ? 110 : 420, r = seeded(5), v = [], f = []; for (let i = 0; i < n; i++) { const a = r() * 6.2832, c = i % 4 ? .1 + r() * .35 : 1.1 + r() * .5, y = i % 4 ? 8.6 + r() * 1.8 : 5.4 + r(); v.push(Math.cos(a) * c, y, Math.sin(a) * c); f.push(r(), .6 + r() * .8); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('fase', new THREE.Float32BufferAttribute(f, 2)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 3, 0), 6);
  const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: skyU.t, night: skyU.night, sunCol: skyU.sunCol, alto: { value: gfx.low ? 260 : 420 } },
    vertexShader: 'attribute vec2 fase; uniform float t, alto; varying float k; void main(){ float T = 2. * position.y / 9.8, s = fract(t / T + fase.x) * T; k = s / T; vec4 q = modelViewMatrix * vec4(position.x * s, .1 + position.y * s - 4.9 * s * s, position.z * s, 1.); gl_Position = projectionMatrix * q; gl_PointSize = clamp(alto * .42 * fase.y * (.55 + k) / -q.z, 1.5, 44.); }',
    fragmentShader: 'uniform float night; uniform vec3 sunCol; varying float k; void main(){ float d = length(gl_PointCoord - .5); if (d > .5) discard; gl_FragColor = vec4(mix(vec3(.93, .98, 1.) * (.55 + .45 * sunCol), vec3(.55, .42, .3), night * .7), (1. - d * 1.9) * (.85 - k * .35)); }' }));
  m.position.set(LAGUNA.x, LAGUNA.y, LAGUNA.z); m.renderOrder = 3; city.add(m);
}

/* ---------- palacio ---------- */
// vidriera: junquillos finos cada medio metro y un nervio por metro; el resto, casi transparente
const vidriera = () => canvasTex(128, 128, (g, w) => { g.clearRect(0, 0, w, w); g.fillStyle = 'rgba(196,224,226,.2)'; g.fillRect(0, 0, w, w); g.fillStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.moveTo(0, w); g.lineTo(w * .5, 0); g.lineTo(w * .8, 0); g.lineTo(w * .3, w); g.fill(); g.fillStyle = 'rgba(232,238,234,.95)'; for (const x of [0, 64]) { g.fillRect(x - 2, 0, x ? 4 : 7, w); g.fillRect(0, x - 2, w, x ? 3 : 7); } g.fillRect(125, 0, 3, w); }, true);
function construyePalacio(city, addSolid, piedraMapa, arena) {
  const fe = new Batch(), vi = new Batch(), pi = new Batch(), { x: X, z: Z, w: W, d: D, t: C, s: L } = PAL, baja = gfx.low, I = '#dfe6e0', I2 = '#b9c7c0', H = 6, HC = 6.4, seg = baja ? 6 : 12;
  const viga = (a, b, g) => { const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), l = d.length(), q = new THREE.BoxGeometry(g, l + g * .4, g); q.translate(0, l / 2, 0); fe.add(q, I, new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())).setPosition(...a)); };
  const pano = (a, b, y0, y1) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) / 2; vi.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], [[0, y0 / 2], [l, y0 / 2], [l, y1 / 2], [0, y1 / 2]], '#ffffff'); };
  /* bóveda de cañón: eje 'x' o 'z', arranque y0, media luz r, flecha f */
  const boveda = (eje, e0, e1, c, r, y0, f) => { const P = (e, t) => { const o = c - r * Math.cos(t), y = y0 + f * Math.sin(t); return eje === 'x' ? [e, y, o] : [o, y, e]; }, largo = Math.abs(e1 - e0) / 2; let s = 0;
    for (let i = 0; i < seg; i++) { const t = i / seg * Math.PI, u = (i + 1) / seg * Math.PI, a = P(e0, t), b = P(e0, u), l = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) / 2; vi.quad(a, P(e1, t), P(e1, u), b, [[0, s], [largo, s], [largo, s + l], [0, s + l]], '#ffffff'); s += l; }
    const n = Math.max(1, Math.round(Math.abs(e1 - e0) / (baja ? 6 : 2))); for (let k = 0; k <= n; k++) for (let i = 0; i < seg; i++) viga(P(e0 + (e1 - e0) * k / n, i / seg * Math.PI), P(e0 + (e1 - e0) * k / n, (i + 1) / seg * Math.PI), k % n ? .09 : .16); viga(P(e0, Math.PI / 2), P(e1, Math.PI / 2), .14);
    if (!baja) for (let s = .8; s < Math.abs(e1 - e0); s += .8) { const p = P(e0 + Math.sign(e1 - e0) * s, Math.PI / 2); fe.box(p[0], p[1] + .24, p[2], eje === 'x' ? .05 : .22, .4, eje === 'x' ? .22 : .05, I); } };      // crestería
  // tímpano en abanico
  const timpano = (eje, e, c, r, y0, f) => { const P = t => { const o = c - r * Math.cos(t), y = y0 + f * Math.sin(t); return eje === 'x' ? [e, y, o] : [o, y, e]; }, O = eje === 'x' ? [e, y0, c] : [c, y0, e]; for (let i = 0; i < seg; i++) { const a = P(i / seg * Math.PI), b = P((i + 1) / seg * Math.PI); vi.quad(a, b, O, O, [[.2, .9], [.4, .9], [.3, .2], [.3, .2]], '#ffffff'); if (i && (!baja || i % 2)) viga(O, a, .06); } for (let i = 0; i < (baja ? 0 : seg); i++) { const m = t => { const p = P(t); return [O[0] + (p[0] - O[0]) * .45, O[1] + (p[1] - O[1]) * .45, O[2] + (p[2] - O[2]) * .45]; }; viga(m(i / seg * Math.PI), m((i + 1) / seg * Math.PI), .06); } };
  /* muros: zócalo de ladrillo con banda de azulejo, columnas de hierro cada dos metros y arquillos */
  const muro = (a, b, h, puerta) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(l / 2.3) || 1, ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l, en = s => [a[0] + ux * s, a[1] + uz * s], rx = Math.abs(ux) > .5;
    const caja = (s0, s1, y, al, g, col, B) => { const p = en((s0 + s1) / 2); (B || pi).box(p[0], y, p[1], rx ? s1 - s0 : g, al, rx ? g : s1 - s0, col); };
    for (let i = 0; i <= n; i++) { const p = en(l * i / n); fe.cyl(p[0], h / 2 + .4, p[1], .11, .085, h - .8, I, 8).box(p[0], h - .35, p[1], .34, .16, .34, I).box(p[0], .98, p[1], .3, .16, .3, I); }
    const tr = puerta ? [[0, l / 2 - 1.7], [l / 2 + 1.7, l]] : [[0, l]]; for (const [s0, s1] of tr) { caja(s0, s1, .42, .84, .34, '#a65a3e'); caja(s0, s1, .62, .2, .37, '#e3b64a'); if (!baja) for (let s = s0 + .2; s < s1 - .1; s += .4) caja(s - .07, s + .07, .62, .14, .39, '#2f6d8c'); caja(s0, s1, .88, .1, .44, '#d8cfbb'); pano(en(s0), en(s1), .9, h); const p = en(s0), q = en(s1); addSolid(Math.min(p[0], q[0]) - .2, Math.max(p[0], q[0]) + .2, Math.min(p[1], q[1]) - .2, Math.max(p[1], q[1]) + .2, 6); }
    if (puerta) { pano(en(l / 2 - 1.7), en(l / 2 + 1.7), 3.4, h); caja(l / 2 - 1.8, l / 2 + 1.8, 3.4, .16, .2, I, fe); for (const s of [-1.7, 1.7]) { const p = en(l / 2 + s); fe.box(p[0], 1.7, p[1], .2, 3.4, .2, I); } }
    caja(0, l, h, .22, .3, I, fe); caja(0, l, h - .75, .07, .08, I, fe); if (!baja) for (let i = 0; i < n; i++) for (let k = 0; k < 6; k++) { const A = k / 6 * Math.PI, B = (k + 1) / 6 * Math.PI, r = l / n / 2, f = t => { const p = en(l * (i + .5) / n - Math.cos(t) * r); return [p[0], h - .75 - .9 + Math.sin(t) * .85, p[1]]; }; viga(f(A), f(B), .06); } };
  const x0 = X - W, x1 = X + W, z0 = Z - D, z1 = Z + D, a0 = X - C, a1 = X + C, n0 = Z - L, s1 = Z + L;
  muro([x0, z0], [x0, z1], H); muro([x1, z0], [x1, z1], H); for (const z of [z0, z1]) { muro([x0, z], [a0, z], H); muro([a1, z], [x1, z], H); } for (const x of [a0, a1]) { muro([x, n0], [x, z0], HC); muro([x, z1], [x, s1], HC); } muro([a0, s1], [a1, s1], HC, true); muro([a0, n0], [a1, n0], HC, true);
  boveda('x', x0, a0, Z, D, H, 2.8); boveda('x', a1, x1, Z, D, H, 2.8); boveda('z', n0, Z - C, X, C, HC, 3.6); boveda('z', Z + C, s1, X, C, HC, 3.6); for (const e of [x0, x1]) timpano('x', e, Z, D, H, 2.8); for (const e of [n0, s1]) timpano('z', e, X, C, HC, 3.6);
  /* cúpula de cuatro paños sobre el crucero, con linterna y veleta */
  { const R = C + .3, y = 9.4, F = 5.2, K = baja ? 4 : 8, S = t => [R * Math.cos(t * 1.38), y + F * Math.sin(t * 1.38)], g = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    for (let i = 0; i < 4; i++) { const a = g[i], b = g[(i + 1) % 4]; for (let k = 0; k < K; k++) { const [r0, h0] = S(k / K), [r1, h1] = S((k + 1) / K), P = (q, r, h) => [X + q[0] * r, h, Z + q[1] * r]; vi.quad(P(a, r0, h0), P(b, r0, h0), P(b, r1, h1), P(a, r1, h1), [[-r0 / 2, h0 / 2], [r0 / 2, h0 / 2], [r1 / 2, h1 / 2], [-r1 / 2, h1 / 2]], '#ffffff'); viga(P(a, r0, h0), P(a, r1, h1), .17); if (!baja) for (const m of [.25, .5, .75]) { const q = [a[0] + (b[0] - a[0]) * m, a[1] + (b[1] - a[1]) * m]; viga(P(q, r0, h0), P(q, r1, h1), .08); } }
      viga([X + a[0] * R, y, Z + a[1] * R], [X + b[0] * R, y, Z + b[1] * R], .26); viga([X + a[0] * C, 0, Z + a[1] * C], [X + a[0] * C, y, Z + a[1] * C], .2); pano([X + a[0] * C, Z + a[1] * C], [X + b[0] * C, Z + b[1] * C], 8.4, y); addSolid(X + a[0] * C - .2, X + a[0] * C + .2, Z + a[1] * C - .2, Z + a[1] * C + .2, 9); }
    fe.box(X, 14.6, Z, 2.1, .2, 2.1, I).cyl(X, 15.2, Z, .85, .85, 1.1, I2, 8).cyl(X, 16, Z, 1, .1, .7, I, 8).cyl(X, 16.9, Z, .05, .03, 1.3, I, 5).ball(X, 16.6, Z, .16, .16, .16, '#e3b64a', 8).box(X + .3, 17.3, Z, .8, .3, .04, '#e3b64a'); }
  /* suelo ajedrezado, terraza y gradas hasta el agua */
  const paso = baja ? 3 : 1.5, losa = (x, z, w, d, y, col) => pi.box(x, y / 2, z, w, y, d, col); const suelo = (u0, u1, v0, v1) => { for (let u = u0, i = 0; u < u1 - .01; u += paso, i++) for (let v = v0, j = 0; v < v1 - .01; v += paso, j++) { const w = Math.min(paso, u1 - u), d = Math.min(paso, v1 - v); pi.floor(u, u + w, v, v + d, .05, 4, (i + j) % 2 ? '#e6dfcf' : '#8fa39a'); } }; suelo(x0, x1, z0, z1); suelo(a0, a1, z1, s1); suelo(a0, a1, n0, z0);
  losa(X, s1 + 3.4, 17, 6.4, .06, '#d3c6ab'); for (const [w, z, c] of [[14, 6.8, '#c4b799'], [12, 7.3, '#d3c6ab'], [10, 7.8, '#bfb196']]) losa(X, s1 + z, w, .6, .11, c); for (const s of [-1, 1]) { losa(X + s * 8.2, s1 + 3.4, .5, 5.6, .5, '#d8cfbb'); for (const z of [.9, 5.9]) { pi.cyl(X + s * 8.2, .55, s1 + z, .42, .34, 1.1, '#d3c6ab', 10).cyl(X + s * 8.2, 1.35, s1 + z, .3, .62, .6, '#c4b799', 10); } addSolid(X + s * 8.2 - .4, X + s * 8.2 + .4, s1 + .5, s1 + 6.3, 1.2); }
  for (const [x, z] of JARDINERAS) { pi.cyl(x, .3, z, .8, .95, .6, '#a65a3e', 10).cyl(x, .58, z, .82, .82, .1, '#4a382c', 10); addSolid(x - .7, x + .7, z - .7, z + .7, 1.4); }
  construyeLaguna(city, pi, arena); construyeSurtidor(city);
  const pon = (b, m, som, o) => { const q = b.mesh(m, som); q.matrixAutoUpdate = false; q.renderOrder = o || 0; city.add(q); return q; };
  pon(pi, new THREE.MeshLambertMaterial({ map: piedraMapa, vertexColors: true, side: THREE.DoubleSide }), false); pon(fe, M(std({ vertexColors: true, roughness: .45, metalness: .25 }, .9)), true);
  const vm = std({ map: vidriera(), vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, roughness: .08, metalness: .2, emissive: lin('#ff9d45'), emissiveIntensity: 0 }, 1.5); lampMats.push([vm, .55, 1]); pon(vi, M(vm), false, 2);
}

export { CIPRESES, JARDINERAS, LAGUNA, construyePalacio, enLaguna, enPalacio };
