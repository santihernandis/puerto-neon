/* El Retiro: rayos de sol entre las copas, rachas de viento, hojas y pétalos que caen, polen y luciérnagas. Se mueve todo en el propio dibujo. */
import { escucha } from '../nucleo/eventos.js';
import { scene } from '../motor/escena.js';
import { gfx, lin, seeded, skyU } from '../motor/gfx.js';
import { LAKE } from './madrid.js';
import { LAGUNA } from './palacio.js';
import { PLANTADOS } from './arboleda.js';
const AIRE = { racha: { value: 1 }, rayos: null, hojas: null };
// el viento va por rachas: casi en calma, y de vez en cuando un soplo que recorre el parque
const rachaEn = t => .75 + .3 * Math.sin(t * .23) + 1.15 * Math.pow(Math.max(0, Math.sin(t * .13) * .6 + Math.sin(t * .071 + 1.3) * .5), 2);
const COPA = { castano: [4.6, 2.9, ['#7f9a3c', '#a8a23e', '#c79a3a']], platano: [6.2, 2.8, ['#a3b04a', '#c9b04a', '#b98a3a']], amor: [3.6, 2.2, ['#e07ab5', '#f0a3cc', '#d865a4']], calvo: [6, 1.8, ['#b8693a', '#a4552e', '#c98148']] };

function montaRayos(r) {      // cintas que siguen la luz y se giran hacia quien mira
  const base = [], dat = [], idx = [], arboles = PLANTADOS.filter(a => /castano|platano|pino|cedro/.test(a.esp)), n = gfx.quality === 'alta' ? 3 : 2; let v = 0;
  for (const a of arboles) for (let k = 0; k < n; k++) { const g = r() * 6.283, d = 1 + r() * 3, x = a.x + Math.cos(g) * d, z = a.z + Math.sin(g) * d, an = .16 + r() * .42, f = r() * 40; for (const [s, u] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { base.push(x, .02, z); dat.push(s, u, an, f); } idx.push(v, v + 1, v + 2, v, v + 2, v + 3); v += 4; }
  const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(base, 3)); q.setAttribute('dat', new THREE.Float32BufferAttribute(dat, 4)); q.setIndex(idx);
  const m = AIRE.rayos = new THREE.Mesh(q, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { t: skyU.t, night: skyU.night, sunCol: skyU.sunCol, sunDir: skyU.sunDir },
    vertexShader: `attribute vec4 dat; uniform float t; uniform vec3 sunDir; varying vec2 u; varying float k; void main(){
      vec3 s = normalize(vec3(sunDir.x, max(sunDir.y, .38), sunDir.z)), p = position + s * dat.y * 4.7 / s.y, v = cameraPosition - p; float d = length(v); vec3 l = normalize(cross(s, v));
      p += l * dat.x * dat.z * (1. - dat.y * .35); u = vec2(dat.x, dat.y); float mira = max(dot(-v / d, s), 0.);
      k = (.35 + 2.3 * pow(mira, 3.)) * smoothstep(1.5, 6., d) * (1. - smoothstep(34., 58., d)) * smoothstep(-.35, .7, sin(t * .21 + dat.w) + .35 * sin(t * .9 + dat.w * 3.)) * mix(1.25, .6, smoothstep(.35, .9, sunDir.y));
      gl_Position = k < .01 ? vec4(2., 2., 2., 1.) : projectionMatrix * viewMatrix * vec4(p, 1.); }`,
    fragmentShader: 'uniform float night; uniform vec3 sunCol; varying vec2 u; varying float k; void main(){ float b = 1. - u.x * u.x; gl_FragColor = vec4(mix(sunCol, vec3(1., .9, .66), .35), b * b * smoothstep(0., .18, u.y) * (1. - smoothstep(.45, 1., u.y)) * k * .33 * (1. - smoothstep(.1, .5, night))); }' }));
  m.frustumCulled = false; m.renderOrder = 4; m.userData.reflejo = 1; scene.add(m);
}
function montaHojas(r) {      // clase 0: hoja o pétalo; 1: mota de polen de día, luciérnaga de noche
  const pos = [], dat = [], col = [], arboles = PLANTADOS.filter(a => COPA[a.esp]), n = { alta: 420, media: 260, baja: 110, minima: 70 }[gfx.quality] || 110, h = gfx.low ? 24 : 90;
  for (let i = 0; i < n; i++) { const a = arboles[(i * 7 + (r() * 5 | 0)) % arboles.length], c = COPA[a.esp], g = r() * 6.283, d = Math.sqrt(r()) * c[1], k = lin(c[2][i % 3]); pos.push(a.x + Math.cos(g) * d, c[0] - r(), a.z + Math.sin(g) * d); dat.push(0, r() * 60, 7 + r() * 9, .1 + r() * .07); col.push(k.r, k.g, k.b); }
  for (let i = 0; i < h; i++) { const lag = i % 2, g = r() * 6.283, d = 1 + r() * .35; pos.push(lag ? LAGUNA.x + Math.cos(g) * (LAGUNA.a * d) : LAKE.x + (r() - .5) * 90, .5 + r() * 1.6, lag ? LAGUNA.z + Math.sin(g) * (LAGUNA.b * d + 1) : 8 + r() * 52); dat.push(1, r() * 60, 6 + r() * 6, .05); col.push(1, 1, 1); }
  const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.setAttribute('dat', new THREE.Float32BufferAttribute(dat, 4)); q.setAttribute('col', new THREE.Float32BufferAttribute(col, 3));
  const m = AIRE.hojas = new THREE.Points(q, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: skyU.t, night: skyU.night, sunCol: skyU.sunCol, alto: { value: gfx.low ? 260 : 480 } },
    vertexShader: `attribute vec4 dat; attribute vec3 col; uniform float t, night, alto; varying vec3 c; varying float a, g, f; void main(){
      float s = fract(t / dat.z + dat.y), w = t * 1.6 + dat.y * 9.; vec3 p = position; c = col; f = dat.x; g = w;
      if (dat.x < .5) { float y = max(.05, p.y - p.y * 1.25 * s); a = smoothstep(0., .04, s) * (1. - smoothstep(.93, 1., s)); if (y > .06) { p.x += sin(w) * .45 * s + s * 1.9; p.z += cos(w * .8) * .4 * s + s * .7; } else { p.x += sin(dat.y * 9. + t * .0) * .2 + 1.6; p.z += .6; g = dat.y * 9.; } p.y = y; }
      else { p += vec3(sin(t * .31 + dat.y) * 1.6, sin(t * .5 + dat.y * 2.) * .4, cos(t * .27 + dat.y * 3.) * 1.6); a = mix(.28, pow(max(0., sin(t * 1.3 + dat.y * 5.)), 3.), smoothstep(.4, .8, night)); }
      vec4 q = viewMatrix * vec4(p, 1.); float d = -q.z; a *= smoothstep(.5, 1.6, d) * (1. - smoothstep(30., 46., d)); gl_Position = a < .01 ? vec4(2., 2., 2., 1.) : projectionMatrix * q; gl_PointSize = clamp(alto * dat.w * (f > .5 ? 1. + 5. * night : 2.) / d, 1.5, 40.); }`,
    fragmentShader: `uniform float night; uniform vec3 sunCol; varying vec3 c; varying float a, g, f; void main(){ vec2 p = gl_PointCoord * 2. - 1.;
      if (f > .5) { float r = length(p); if (r > 1.) discard; gl_FragColor = vec4(mix(vec3(1., .95, .75), vec3(.85, 1., .35), night), a * mix(1. - r, pow(1. - r, 2.) * 2.2, night)); return; }
      float s = sin(g), k = cos(g); p = mat2(k, -s, s, k) * p; p.y *= 1.5 + .9 * abs(sin(g * .7)); if (abs(p.y) > 1. - p.x * p.x) discard;
      gl_FragColor = vec4(c * (.35 + .75 * sunCol) * (1. - night * .72) * (.82 + .3 * step(0., p.y)), a); }` }));
  m.frustumCulled = false; m.renderOrder = 4; m.userData.reflejo = 1; scene.add(m);
}
escucha('montar', () => { const r = seeded(8112); if (!gfx.flat) montaRayos(r); montaHojas(r); });
escucha('luces', (cam, t, dentro) => {
  AIRE.racha.value = rachaEn(t); const c = cam.position, cerca = !dentro && c.x > 255 && c.x < 435 && c.z > -130 && c.z < 250;
  if (AIRE.rayos) AIRE.rayos.visible = cerca && gfx.night < .5; AIRE.hojas.visible = cerca;
});

export { AIRE };
