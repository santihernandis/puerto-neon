/* Foco del helicóptero policial. No es una mancha: es una luz con sitio, dirección y corte.
   Lo que alumbra lo calculan los materiales (LZ.foco, en src/motor/luces.js); aquí se decide adónde apunta, dónde lo para un edificio,
   quién hace sombra dentro y cómo se ve el aire que atraviesa. */
import { clamp, dist } from '../nucleo/utiles.js';
import { escucha } from '../nucleo/eventos.js';
import { P, T, hidden } from '../nucleo/estado.js';
import { scene } from '../motor/escena.js';
import { alturaDe } from '../motor/relieve.js';
import { gfx } from '../motor/gfx.js';
import { LZ } from '../motor/luces.js';
import { inSolid, near } from '../motor/colisiones.js';
const FH = { on: false, x: 0, z: 0, vx: 0, vz: 0, k: 0, L: 1, haz: null, libre: true, o: new THREE.Vector3(), d: new THREE.Vector3() };
const RADIO = 4.4;      // a 30 m; el haz se abre siempre lo mismo
const ARRIBA = new THREE.Vector3(0, 1, 0), fhV = new THREE.Vector3();

// el aire iluminado: más claro junto a la lámpara, blando en los bordes, con bruma que pasa, y sin marcar dónde toca el suelo
function montaHaz() {
  const g = new THREE.CylinderGeometry(.14, 1, 1, gfx.flat ? 14 : 28, 1, true); g.translate(0, -.5, 0);
  const m = new THREE.ShaderMaterial({ uniforms: { i: { value: 0 }, L: { value: 30 }, t: { value: 0 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false,
    vertexShader: 'varying vec3 vn, vv, vw; varying float s; void main() { s = -position.y; vec4 q = modelViewMatrix * vec4(position, 1.); vw = (modelMatrix * vec4(position, 1.)).xyz; vv = -q.xyz; vec3 e = vec3(length(modelMatrix[0].xyz), 1., length(modelMatrix[2].xyz)); vn = normalize(mat3(viewMatrix) * mat3(normalize(modelMatrix[0].xyz), normalize(modelMatrix[1].xyz), normalize(modelMatrix[2].xyz)) * vec3(normal.x, 0., normal.z)); gl_Position = projectionMatrix * q; }',
    fragmentShader: `uniform float i, L, t; varying vec3 vn, vv, vw; varying float s;
      float h(vec3 p) { return fract(sin(dot(p, vec3(12.9, 78.2, 37.7))) * 43758.5); }
      float r(vec3 p) { vec3 a = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(h(a), h(a + vec3(1, 0, 0)), f.x), mix(h(a + vec3(0, 1, 0)), h(a + vec3(1, 1, 0)), f.x), f.y), mix(mix(h(a + vec3(0, 0, 1)), h(a + vec3(1, 0, 1)), f.x), mix(h(a + vec3(0, 1, 1)), h(a + 1.), f.x), f.y), f.z); }
      void main() { float c = abs(dot(normalize(vn), normalize(vv))), borde = c * c * c, m = s * L;
        float a = borde * (.09 + 1.1 / (1. + m * m * .02)) * (1. - smoothstep(.55, 1., s)) * smoothstep(1.5, 9., length(vv));
        a *= .55 + .9 * r(vw * .22 + vec3(t * .5, -t * .3, t * .2)); gl_FragColor = vec4(vec3(.82, .91, 1.) * a * i, 1.); }` });
  const q = FH.haz = new THREE.Mesh(g, m); q.frustumCulled = false; q.userData.fijo = true; q.renderOrder = 4; q.visible = false; scene.add(q);
}
function apagaFoco() { FH.on = false; FH.k = 0; LZ.foco.p.value.w = 0; if (FH.haz) FH.haz.visible = false; }

// c: helicóptero; W: a quién busca; ve: si lo tiene a la vista
function apuntaFoco(c, W, dt) {
  if (gfx.night < .15 || dist(c, W) > 90) return apagaFoco();
  if (!FH.on) { FH.on = true; FH.x = c.x; FH.z = c.z; FH.vx = FH.vz = 0; }
  // lo mueve una persona: llega tarde, se pasa un poco y, si te pierde, barre la zona
  const duda = Math.min(8, .5 + (P.inside ? 4 : hidden * 1.1)), qx = W.x + Math.sin(T * .9) * duda + Math.sin(T * 2.3) * .25, qz = W.z + Math.cos(T * .63) * duda + Math.cos(T * 2.7) * .25;
  FH.vx += ((qx - FH.x) * 9 - FH.vx * 4.6) * dt; FH.vz += ((qz - FH.z) * 9 - FH.vz * 4.6) * dt; FH.x += FH.vx * dt; FH.z += FH.vz * dt;
  const s = Math.sin(c.a), k = Math.cos(c.a), ox = c.x + s * 1.9, oz = c.z + k * 1.9, oy = c.y + .45; FH.k += (1 - FH.k) * Math.min(1, dt * 3);
  // el haz se para en el primer edificio que cruza
  let u = 1; FH.libre = true; for (let j = 1; j < 26; j++) { const v = j / 26, x = ox + (FH.x - ox) * v, z = oz + (FH.z - oz) * v, y = oy * (1 - v); if (y > 1 && near(x, z).some(q => y < q.h && inSolid(q, x, z))) { u = v; FH.libre = false; break; } }
  const Y0 = alturaDe(c.x, c.z) + oy, Y1 = alturaDe(FH.x, FH.z); FH.o.set(ox, Y0, oz); FH.d.set(FH.x - ox, Y1 - Y0, FH.z - oz); const todo = FH.d.length(), L = FH.L = todo * u; FH.d.divideScalar(todo);
  const F = LZ.foco, w = FH.k * clamp((gfx.night - .15) * 2, 0, 1); F.p.value.set(ox, Y0, oz, w); F.d.value.set(FH.d.x, FH.d.y, FH.d.z, Math.cos(Math.atan(RADIO / 30))); F.l.value = FH.libre ? todo + 14 : L + 3;
  // sombra de quien está dentro: a pie, una cápsula de pies a cabeza; en coche, una tumbada
  const o = P.car || P, h = alturaDe(o.x, o.z) + o.y; if (P.inside) F.r.value = 0;
  else if (P.car) { const l = (o.t.m ? o.t.m.L : 2.2) - .85, a = Math.sin(o.a) * l, b = Math.cos(o.a) * l; F.a.value.set(o.x - a, h + .75, o.z - b); F.b.value.set(o.x + a, h + .75, o.z + b); F.r.value = .85; }
  else { F.a.value.set(o.x, h + .3, o.z); F.b.value.set(o.x, h + 1.62, o.z); F.r.value = .27; }
  const q = FH.haz, R = L * RADIO / 30; q.visible = true; q.position.copy(FH.o); q.scale.set(R, L, R); q.quaternion.setFromUnitVectors(ARRIBA, fhV.copy(FH.d).negate()); q.material.uniforms.i.value = w * .62; q.material.uniforms.L.value = L; q.material.uniforms.t.value = T;
}

escucha('montar', montaHaz);

export { FH, apagaFoco, apuntaFoco };
