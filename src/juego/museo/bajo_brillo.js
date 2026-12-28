/* El brillo del Tesoro: cristal de roca tallado y oro, con reflejos propios que no dependen de la luz de la sala,
   y los destellos que parpadean sobre las guarniciones. */
import { gfx } from '../../motor/gfx.js';

const bjVert = `varying vec3 vP, vN, vC;
void main() { vec4 w = modelMatrix * vec4(position, 1.); vP = w.xyz; vN = normalize(mat3(modelMatrix) * normal); vC = color; gl_Position = projectionMatrix * viewMatrix * w; }`;
// reflejo de una sala imaginaria: franjas de ventanales, la luz de arriba y tres focos duros
const bjComun = `varying vec3 vP, vN, vC;
float raya(vec3 r) { return smoothstep(.62, .98, sin(r.x * 6. + r.y * 3.) * sin(r.z * 5. - r.y * 2.) * .5 + .5); }
float foco(vec3 r, float e) { return pow(max(dot(r, normalize(vec3(.35, .8, .5))), 0.), e) + pow(max(dot(r, normalize(vec3(-.7, .45, -.3))), 0.), e) + pow(max(dot(r, normalize(vec3(.2, .15, -.95))), 0.), e); }`;
const bjRocaF = `${bjComun}
void main() {
  vec3 v = normalize(cameraPosition - vP), n = normalize(cross(dFdx(vP), dFdy(vP))); if (dot(n, v) < 0.) n = -n;
  vec3 m = normalize(vN); if (dot(m, v) < 0.) m = -m; vec3 r = reflect(-v, n);
  float borde = pow(1. - abs(dot(m, v)), 2.), talla = fract(sin(dot(floor(n * 9.), vec3(12.9, 78.2, 37.7))) * 43758.5), s = foco(r, 40.), k = raya(r);
  vec3 col = vC * (.55 + .5 * talla) + vec3(1.) * (borde * .9 + s * 1.6 + k * .28);
  gl_FragColor = vec4(col, clamp(.1 + .13 * talla + borde * .75 + s + k * .3, 0., .96));
  #include <tonemapping_fragment>
  #include <encodings_fragment>
}`;
const bjOroF = `${bjComun}
void main() {
  vec3 v = normalize(cameraPosition - vP), n = normalize(vN); if (dot(n, v) < 0.) n = -n; vec3 r = reflect(-v, n);
  float s = foco(r, 24.), borde = pow(1. - dot(n, v), 3.);
  vec3 col = vC * (.28 + .5 * (.5 + .5 * n.y) + .75 * raya(r) + .5 * pow(max(r.y, 0.), 2.)) + vec3(1., .88, .55) * (s * 1.3 + borde * .45);
  gl_FragColor = vec4(col, 1.);
  #include <tonemapping_fragment>
  #include <encodings_fragment>
}`;

function creaBrillos(mats) {
  if (mats.mc_orot) return;
  mats.mc_roca = new THREE.ShaderMaterial({ vertexShader: bjVert, fragmentShader: bjRocaF, vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, extensions: { derivatives: true } });
  mats.mc_orot = new THREE.ShaderMaterial({ vertexShader: bjVert, fragmentShader: bjOroF, vertexColors: true, side: THREE.DoubleSide });
}

/* los destellos: estrellas de cuatro puntas en dos tandas que parpadean a contratiempo */
function bjDestellos(K, x, z, puntos, vivos) {
  const t = K.tex('mc_estrella', 64, 64, g => {
    const d = g.createRadialGradient(32, 32, 0, 32, 32, 12); d.addColorStop(0, '#fff'); d.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = d; g.fillRect(0, 0, 64, 64);
    for (const [a, b] of [[30, 2], [2, 30]]) { g.fillStyle = 'rgba(255,250,225,.9)'; g.beginPath(); g.moveTo(32 - a, 32); g.lineTo(32, 32 - b); g.lineTo(32 + a, 32); g.lineTo(32, 32 + b); g.fill(); }
  });
  const tandas = [0, 1].map(n => {
    const q = new THREE.BufferGeometry(), P = []; puntos.filter((p, i) => i % 2 === n && (!gfx.low || i % 4 < 2)).forEach(p => P.push(p[0] - x, p[1], p[2] - z));
    q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    const m = new THREE.Points(q, new THREE.PointsMaterial({ map: t, size: .075, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    const g = new THREE.Group(); g.position.set(x, 0, z); g.add(m); K.suelto(x, z, g); return m.material;
  });
  let r = 0;
  vivos.push(dt => { r += dt; tandas.forEach((m, i) => { m.opacity = .25 + .75 * Math.pow(.5 + .5 * Math.sin(r * 2.3 + i * Math.PI), 3); }); });
}

export { bjDestellos, creaBrillos };
