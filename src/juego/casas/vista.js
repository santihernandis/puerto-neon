/* La ciudad de verdad tras las ventanas. Primero se dibuja la calle con una cámara puesta en la fachada del edificio y luego, encima, la casa,
   que deja huecos donde hay ventanas. También hace que la calle siga viva mientras estás dentro. */
import { P, S, T, camYaw, cambia } from '../../nucleo/estado.js';
import { camera, scene } from '../../motor/escena.js';
import { alturaDe } from '../../motor/relieve.js';
import { updateGfx } from '../../motor/gfx.js';
import { OCL } from '../../motor/oclusion.js';
const VISTA = { cam: null, pl: new THREE.Plane(), q: new THREE.Quaternion(), v: new THREE.Vector3(), n: new THREE.Vector4(), fr: new THREE.Frustum(), m: new THREE.Matrix4(), caja: new THREE.Box3(), on: true };
const conVista = () => !!(P.inside && P.inside.casa && P.inside.def.fachada);
// giro y sitio de la casa en el mundo
function anclaje(C) {
  if (C.ancla) return C.ancla; const [x, z, nx, nz] = C.def.fachada, g = Math.atan2(-nx, -nz), y = alturaDe(x + nx * 2, z + nz * 2) + C.def.piso; C.giro = g; return C.ancla = { x, z, nx, nz, g, y, s: Math.sin(g), c: Math.cos(g), zf: C.def.plano };
}
// de metros de la casa a metros del mundo
function alMundoReal(C, x, z) { const A = anclaje(C), dz = z - A.zf; return { x: A.x + x * A.c + dz * A.s, z: A.z - x * A.s + dz * A.c }; }
// f se ejecuta como si estuvieras en la acera de delante: tráfico y peatones se reparten alrededor de la casa y no de la habitación
function enLaCalle(f) {
  if (!conVista()) return f(); const C = P.inside, A = anclaje(C), g = { x: P.x, z: P.z, y: P.y, yaw: camYaw, s: P.suelo }; P.inside = null; P.x = A.x + A.nx * 5; P.z = A.z + A.nz * 5; P.y = P.suelo = C.def.piso; cambia.camYaw(camYaw + A.g); P.enCasa = true;
  try { return f(); } finally { P.inside = C; P.x = g.x; P.z = g.z; P.y = g.y; P.suelo = g.s; cambia.camYaw(g.yaw); P.enCasa = false; }
}
// ¿se ve alguna ventana? Si no, la calle no se dibuja
function seVeCalle(C) {
  if (!C.vanos) C.vanos = [...C.huecos.filter(h => /ventana|cristalera|balcon/.test(h.tipo)).map(h => ({ h, b: h.eje === 'z' ? [h.u - h.w / 2, h.y0, h.c - .1, h.u + h.w / 2, h.y1, h.c + .1] : [h.c - .1, h.y0, h.u - h.w / 2, h.c + .1, h.y1, h.u + h.w / 2] })), ...C.salas.filter(s => s.aire).map(s => ({ s, b: [s.x0, 0, s.z0 - 1, s.x1, 9, s.z1] }))];
  VISTA.fr.setFromProjectionMatrix(VISTA.m.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
  return C.vanos.some(v => { if (C.ve && !(v.s ? C.ve.has(v.s) : v.h.lados.some(s => C.ve.has(s)))) return false; const b = v.b; VISTA.caja.min.set(C.ox + b[0], b[1], b[2]); VISTA.caja.max.set(C.ox + b[3], b[4], b[5]); return VISTA.fr.intersectsBox(VISTA.caja); });
}
function camaraFuera(C) {
  const A = anclaje(C), c = VISTA.cam || (VISTA.cam = new THREE.PerspectiveCamera()), p = alMundoReal(C, camera.position.x - C.ox, camera.position.z); c.fov = camera.fov; c.aspect = camera.aspect; c.near = .4; c.far = camera.far; c.position.set(p.x, A.y + camera.position.y, p.z);
  c.quaternion.setFromAxisAngle(VISTA.v.set(0, 1, 0), A.g).multiply(camera.quaternion); c.updateMatrixWorld(); c.updateProjectionMatrix();
  // recorta por el plano de la fachada (proyección oblicua): lo que hay detrás, incluido el propio edificio, no se dibuja
  const d = (p.x - A.x) * A.nx + (p.z - A.z) * A.nz; if (d < -.45) {
    const pl = VISTA.pl.setFromNormalAndCoplanarPoint(VISTA.v.set(A.nx, 0, A.nz), new THREE.Vector3(A.x + A.nx * .12, 0, A.z + A.nz * .12)).applyMatrix4(c.matrixWorldInverse), m = c.projectionMatrix.elements, k = VISTA.n.set(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant), qx = (Math.sign(k.x) + m[8]) / m[0], qy = (Math.sign(k.y) + m[9]) / m[5], qw = (1 + m[10]) / m[14], e = 2 / (k.x * qx + k.y * qy - k.z + k.w * qw);
    m[2] = k.x * e; m[6] = k.y * e; m[10] = k.z * e + 1; m[14] = k.w * e; c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
  } return c;
}
// dibuja calle y casa; false si no hace falta
function pintaVista(r) {
  if (!conVista() || !VISTA.on) return false; const C = P.inside; camera.updateMatrixWorld(); if (!seVeCalle(C)) return false;
  const A = anclaje(C), c = camaraFuera(C), f = 24, som = r.shadowMap.autoUpdate, auto = r.autoClear, v = P.mesh && P.mesh.visible, fondo = scene.background, niebla = scene.fog.near;
  const d = c.getWorldDirection(VISTA.v), q = (c.position.x - A.x) * A.nx + (c.position.z - A.z) * A.nz, h = d.x * A.nx + d.z * A.nz, t = q < .8 && h > .2 ? Math.min(12, (.8 - q) / h) : 0; OCL.otra = c; OCL.ojo = { x: c.position.x + d.x * t + (t ? 0 : A.nx * Math.max(0, .8 - q)), y: c.position.y + 1.2, z: c.position.z + d.z * t + (t ? 0 : A.nz * Math.max(0, .8 - q)) };
  C.g.visible = false; if (P.mesh) P.mesh.visible = false; updateGfx(scene, c, S.time, T, A.x + A.nx * f, A.z + A.nz * f, false); r.render(scene, c);
  OCL.otra = null; C.g.visible = true; if (P.mesh) P.mesh.visible = v; updateGfx(scene, camera, S.time, T, P.x, P.z, true); scene.background = null; r.autoClear = false; r.shadowMap.autoUpdate = false; r.clearDepth(); r.render(scene, camera);
  r.autoClear = auto; r.shadowMap.autoUpdate = som; scene.background = fondo; scene.fog.near = niebla; return true;
}

export { alMundoReal, anclaje, conVista, enLaCalle, pintaVista };
