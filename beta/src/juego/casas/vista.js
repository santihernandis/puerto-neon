/* La ciudad de verdad tras las ventanas. Primero se dibuja la calle con una cámara puesta en la fachada del edificio y luego, encima, la casa,
   que deja huecos donde hay ventanas. También hace que la calle siga viva mientras estás dentro. */
import { P, S, T, camYaw, cambia } from '../../nucleo/estado.js';
import { camera, scene } from '../../motor/escena.js';
import { alturaDe } from '../../motor/relieve.js';
import { updateGfx } from '../../motor/gfx.js';
import { city } from '../../mundo/world.js';
import { OCL } from '../../motor/oclusion.js';
const VISTA = { cam: null, pl: new THREE.Plane(), v: new THREE.Vector3(), n: new THREE.Vector4(), caja: null, on: true };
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
/* ---------- qué se ve por los huecos ----------
   Desde la sala de la cámara se pasa por cada hueco abierto o acristalado, recortando la pantalla con su marco. Lo que no asoma no se dibuja,
   y la calle se dibuja solo en el rectángulo donde hay ventana. Rectángulos en coordenadas de pantalla de -1 a 1. */
const TODO_V = [-1, -1, 1, 1], ESQ = new THREE.Vector3(), corta_ = (a, b) => { const r = [Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.min(a[2], b[2]), Math.min(a[3], b[3])]; return r[2] - r[0] > .002 && r[3] - r[1] > .002 ? r : null; }, junta_ = (a, b) => a ? [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])] : b;
function marcoDe(C, h) {
  const r = [9, 9, -9, -9]; let delante = 0; for (let i = 0; i < 8; i++) { const u = h.u + (i & 1 ? .5 : -.5) * (h.w + .3), n = h.c + (i & 2 ? .14 : -.14), y = i & 4 ? h.y1 + .1 : h.y0 - .1; ESQ.set(C.ox + (h.eje === 'z' ? u : n), y, h.eje === 'z' ? n : u).applyMatrix4(camera.matrixWorldInverse); if (ESQ.z > -.12) continue; delante++; ESQ.applyMatrix4(camera.projectionMatrix); r[0] = Math.min(r[0], ESQ.x); r[1] = Math.min(r[1], ESQ.y); r[2] = Math.max(r[2], ESQ.x); r[3] = Math.max(r[3], ESQ.y); }
  return !delante ? null : delante < 8 ? TODO_V : r;
}
function miraHuecos(C) {
  const s0 = C.salaDe(camera.position.x - C.ox, camera.position.z); if (!s0) { if (C.asoma) { C.asoma = null; C.visto = null; } return TODO_V; }
  const ve = new Map([[s0, TODO_V]]), cola = [[s0, TODO_V, 0]]; let calle = s0.aire ? TODO_V : null;
  for (let i = 0; i < cola.length && i < 60; i++) { const [s, r, n] = cola[i]; if (n > 4) continue; for (const h of s.hs) { const vidrio = /ventana|cristalera|balcon/.test(h.tipo); if (!vidrio && h.k < .01) continue; const m = marcoDe(C, h), q = m && corta_(r, m); if (!q) continue; const otro = h.lados.find(o => o !== s); if (!otro) { if (vidrio) calle = junta_(calle, q); continue; } if (otro.aire) calle = junta_(calle, q); const v = ve.get(otro); if (v && v[0] <= q[0] && v[1] <= q[1] && v[2] >= q[2] && v[3] >= q[3]) continue; ve.set(otro, junta_(v, q)); cola.push([otro, q, n + 1]); } }
  C.asoma = ve; for (const s of C.salas) if (C.OB.grupos[s.id]) C.OB.grupos[s.id].visible = ve.has(s); for (const h of C.huecos) h.grupo.visible = h.lados.some(s => ve.has(s)); return calle;
}
function camaraFuera(C, r, W, H) {
  const A = anclaje(C), c = VISTA.cam || (VISTA.cam = new THREE.PerspectiveCamera()), p = alMundoReal(C, camera.position.x - C.ox, camera.position.z); c.fov = camera.fov; c.aspect = camera.aspect; c.near = .4; c.far = Math.max(camera.far, LEJOS_V); c.position.set(p.x, A.y + camera.position.y, p.z);
  c.quaternion.setFromAxisAngle(VISTA.v.set(0, 1, 0), A.g).multiply(camera.quaternion); c.updateMatrixWorld();
  // solo el trozo de pantalla con ventanas: lo que cae fuera ni se calcula
  const x0 = Math.max(0, Math.floor((r[0] + 1) / 2 * W)), x1 = Math.min(W, Math.ceil((r[2] + 1) / 2 * W)), y0 = Math.max(0, Math.floor((1 - r[3]) / 2 * H)), y1 = Math.min(H, Math.ceil((1 - r[1]) / 2 * H)); VISTA.caja = [x0, H - y1, Math.max(1, x1 - x0), Math.max(1, y1 - y0)]; c.setViewOffset(W, H, x0, y0, VISTA.caja[2], VISTA.caja[3]);
  // recorta por el plano de la fachada (proyección oblicua): lo que hay detrás, incluido el propio edificio, no se dibuja
  const d = (p.x - A.x) * A.nx + (p.z - A.z) * A.nz; if (d < -.45) {
    const pl = VISTA.pl.setFromNormalAndCoplanarPoint(VISTA.v.set(A.nx, 0, A.nz), new THREE.Vector3(A.x + A.nx * .12, 0, A.z + A.nz * .12)).applyMatrix4(c.matrixWorldInverse), m = c.projectionMatrix.elements, k = VISTA.n.set(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant), qx = (Math.sign(k.x) + m[8]) / m[0], qy = (Math.sign(k.y) + m[9]) / m[5], qw = (1 + m[10]) / m[14], e = 2 / (k.x * qx + k.y * qy - k.z + k.w * qw);
    m[2] = k.x * e; m[6] = k.y * e; m[10] = k.z * e + 1; m[14] = k.w * e; c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
  } return c;
}
// lo translúcido de la casa va en su propia capa: se dibuja al final, encima de la calle
const LEJOS_V = 430;      // desde un piso alto se ve lejos aunque la calidad sea baja: con menos, la calle de enfrente se perdía en la niebla
const VIDRIO_V = 3, TAM = new THREE.Vector2();
function separaVidrios(C) { if (C.vidriosT > T && C.vidriosT < T + 2) return; C.vidriosT = T + .7; C.g.traverse(o => { if (o.material) o.layers.mask = o.material.transparent ? 1 << VIDRIO_V : 1; }); if (!VISTA.luces) { VISTA.luces = true; scene.traverse(o => { if (o.isLight) o.layers.enable(VIDRIO_V); }); } }
// los interiores de todos los locales están aparcados lejos (x > 1400): el recorte oblicuo de la fachada no los descarta solo
const APARTADOS = [];
function apartaLocales(si) { if (si) { for (const o of scene.children) if (o.visible && o.position.x > 1400 && !o.isLight) { o.visible = false; APARTADOS.push(o); } } else { for (const o of APARTADOS) o.visible = true; APARTADOS.length = 0; } }
/* Casa y calle en el mismo fotograma; false si no se ve la calle. La casa va primero y más cerca en profundidad, así la calle
   no pinta ni un punto de lo que tapan las paredes; los cristales van al final. */
function pintaVista(r) {
  if (!conVista() || !VISTA.on) return false; const C = P.inside; camera.updateMatrixWorld(); const hueco = miraHuecos(C); separaVidrios(C);
  const gl = r.getContext(), som = r.shadowMap.autoUpdate, auto = r.autoClear, fondo = scene.background, v = P.mesh && P.mesh.visible, casa = () => { updateGfx(scene, camera, S.time, T, P.x, P.z, true); scene.background = null; r.shadowMap.autoUpdate = false; }, niebla = [scene.fog.near, scene.fog.far];
  OCL.quieta = true; const ciudad = city.visible; city.visible = false; casa(); gl.depthRange(0, .2); camera.layers.mask = 1; r.autoClear = true; r.render(scene, camera); r.autoClear = false;
  if (hueco) {
    r.getSize(TAM); const A = anclaje(C), c = camaraFuera(C, hueco, TAM.x, TAM.y), b = VISTA.caja, f = 24;
    const d = c.getWorldDirection(VISTA.v), q = (c.position.x - A.x) * A.nx + (c.position.z - A.z) * A.nz, h = d.x * A.nx + d.z * A.nz, t = q < .8 && h > .2 ? Math.min(12, (.8 - q) / h) : 0; OCL.otra = c; OCL.ojo = { x: c.position.x + d.x * t + (t ? 0 : A.nx * Math.max(0, .8 - q)), y: c.position.y + 1.2, z: c.position.z + d.z * t + (t ? 0 : A.nz * Math.max(0, .8 - q)) };
    // desde un piso alto, las sombras de la calle pueden ir a un tercio del paso sin que se note
    OCL.quieta = false; city.visible = ciudad; if (P.mesh) P.mesh.visible = false; apartaLocales(true); VISTA.paso = (VISTA.paso || 0) + 1; r.shadowMap.autoUpdate = som && VISTA.paso % 3 === 1; updateGfx(scene, c, S.time, T, A.x + A.nx * f, A.z + A.nz * f, false); if (c.far > camera.far) { scene.fog.far = c.far * .96; scene.fog.near = c.far * .4; } gl.depthRange(.2, 1); r.setViewport(...b); r.render(scene, c); r.setViewport(0, 0, TAM.x, TAM.y);
    [scene.fog.near, scene.fog.far] = niebla; OCL.otra = null; OCL.quieta = true; apartaLocales(false); city.visible = false; if (P.mesh) P.mesh.visible = v;
  }
  casa(); gl.depthRange(0, .2); camera.layers.mask = 1 << VIDRIO_V; r.render(scene, camera); camera.layers.mask = 1; gl.depthRange(0, 1);
  city.visible = ciudad; OCL.quieta = false; r.autoClear = auto; r.shadowMap.autoUpdate = som; scene.background = fondo; [scene.fog.near, scene.fog.far] = niebla; return true;
}

export { alMundoReal, anclaje, conVista, enLaCalle, pintaVista };
