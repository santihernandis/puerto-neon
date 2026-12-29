/* Hora del día y cámara. */
import { angDiff, clamp } from '../nucleo/utiles.js';
import { primera } from '../nucleo/eventos.js';
import { P, S, T, camIdle, camPitch, camYaw, cambia, input } from '../nucleo/estado.js';
import { camera, scene } from '../motor/escena.js';
import { alzaCamara } from '../motor/relieve.js';
import { updateGfx } from '../motor/gfx.js';
import { city, groundH } from '../mundo/world.js';
import { cimaDe, inSolid, near, techoEntre } from '../motor/colisiones.js';
import { vistaActo } from './robo.js';
import { sigueCamara } from './camara_sigue.js';
/* ---------- tiempo y cámara ---------- */
function updateSky(dt) {
  S.time = (S.time + dt / 25) % 24;       // un día dura 10 minutos
  const f = P.inside ? 0 : 26;
  updateGfx(scene, camera, S.time, T, P.x + Math.sin(camYaw) * f, P.z + Math.cos(camYaw) * f, !!P.inside);
  city.userData.foam.material.opacity = .32 + Math.sin(T * .8) * .12;
  if (P.inside && P.inside.dancers.length) {
    if (P.inside.tiles) P.inside.tiles.forEach((t, n) => t.material.color.setHSL(((n * .13 + Math.floor(T * 2) * .21) % 1), .8, .5));
    P.inside.dancers.forEach((d, n) => { d.rotation.y = Math.sin(T * 3 + n) * 1.5; d.position.y = (d.userData.y0 || 0) + Math.abs(Math.sin(T * 6 + n)) * (d.userData.y0 ? .06 : .25); const u = d.userData; u.armL.rotation.x = -2 + Math.sin(T * 7 + n); u.armR.rotation.x = -2 - Math.sin(T * 7 + n); });
  }
}
let camActo = 0;      // cuánto manda el encuadre de un robo
let camCerca = 0;      // cuánto se acerca la cámara a una situación
let camLocal = 99;     // lo mismo en un local abierto a la calle
let camSala = 0;       // a qué distancia ha quedado del jugador
// dentro de un local: la misma cámara libre que en la calle, sin atravesar paredes, techo ni muebles altos
function camaraSala(r, dt) {
  const ty = P.y + 1.62 - .42 * (P.agK || 0), cp = Math.cos(camPitch), D = camera.aspect < 1 ? 5.8 : 5, altos = r.boxes.filter(b => b.h === undefined || b.h > 1.5), M = .3, pega = r.salas ? .4 : .12;   // en las casas hay estantes y cuadros en las paredes: la cámara guarda más distancia
  const largo = (dx, dy, dz, m) => { let d = .2; for (; d < m; d += .1) { const x = P.x + dx * d, y = ty + dy * d, z = P.z + dz * d; if (Math.abs(x - r.ox) > r.W / 2 - M || (r.camZ ? z < r.camZ[0] + M || z > r.camZ[1] - M : Math.abs(z - r.oz) > r.D / 2 - M) || y > (r.techoEn ? r.techoEn(x, z) : r.alto || 4.5) - .3 || y < .3 || altos.some(b => (b.h || 0) > y && x > b.x0 - pega && x < b.x1 + pega && z > b.z0 - pega && z < b.z1 + pega) || r.cierraCam && r.cierraCam(x, z)) break; } return Math.max(.2, d - .1); };
  const dx = -Math.sin(camYaw) * cp, dz = -Math.cos(camYaw) * cp, dy = Math.sin(camPitch) * .8, q = largo(dx, dy, dz, D), d = camSala = q < camSala ? q : Math.min(q, camSala + dt * 5);
  let cx = P.x + dx * d, cy = ty + dy * d, cz = P.z + dz * d, tx = P.x - dx * 2, y2 = ty - dy * 1.2, tz = P.z - dz * 2;
  // al llegar con una ocurrencia, plano cercano de frente hasta que te muevas
  const v = primera('situación'), k = camCerca = clamp(camCerca + (v && v.pose && P.pose === v.pose ? 9 : -dt * 1.6), 0, 1);
  if (k) { const e = k * k * (3 - 2 * k), a = v && v.cam !== undefined ? v.cam : P.a + .45, L = camera.aspect < 1 ? 5.2 : 3.9, m = (p, w) => p + (w - p) * e; cx = m(cx, clamp(P.x + Math.sin(a) * L, r.ox - r.W / 2 + .4, r.ox + r.W / 2 - .4)); cz = m(cz, clamp(P.z + Math.cos(a) * L, r.oz - r.D / 2 + .5, r.oz + r.D / 2 - .5)); cy = m(cy, 2.1); tx = m(tx, P.x); y2 = m(y2, .95); tz = m(tz, P.z); }
  camera.position.set(cx, cy, cz); camera.lookAt(tx, y2, tz); if (P.mesh && !P.dead) P.mesh.visible = k > .3 || d > .7;
  const n = d < 1.7 ? .12 : .25; if (camera.near !== n) { camera.near = n; camera.updateProjectionMatrix(); }
}
function updateCamera(dt) {
  sigueCamara(dt);
  if (input.camDrag || input.pitchDrag || input.camToca) cambia.camIdle(0); else cambia.camIdle(camIdle + (dt));
  cambia.camYaw(camYaw - (input.camDrag * .008)); cambia.camPitch(clamp(camPitch + input.pitchDrag * .004, .08, 1.1));
  input.camDrag = input.pitchDrag = 0;
  const c = P.car, fov = P.zoom ? 18 : camera.aspect < 1 ? 74 : 62; if (Math.abs(camera.fov - fov) > .5) { camera.fov += (fov - camera.fov) * Math.min(1, dt * 10); camera.updateProjectionMatrix(); }
  if (P.zoom) { camera.position.set(P.x + Math.sin(camYaw) * .6 - Math.cos(camYaw) * .5, P.y + 1.95 + groundH(P.x, P.z), P.z + Math.cos(camYaw) * .6 + Math.sin(camYaw) * .5); camera.lookAt(P.x + Math.sin(camYaw) * 40, P.y + 1.5 - (camPitch - .3) * 26, P.z + Math.cos(camYaw) * 40); alzaCamara(camera, P.x, P.z); return; }
  if (P.inside && P.inside.camara) return P.inside.camara(dt);
  if (camera.near !== .5) { camera.near = .5; camera.updateProjectionMatrix(); }
  if (P.inside) return camaraSala(P.inside, dt);
  if (c && camIdle > 1.2 && Math.abs(c.v) > 1) cambia.camYaw(camYaw + (angDiff(c.a + (c.v < -3 ? Math.PI : 0), camYaw) * Math.min(1, dt * (c.t.plane ? 5 : c.t.big ? .8 : 3))));
  let d = c ? (c.t.lejos || (c.t.plane ? 19 + c.v * .05 : c.t.heli ? 18 : c.t.big ? 14 : 11 + Math.abs(c.v) * .08)) : 7.5;
  const va = vistaActo(); camActo = clamp(camActo + (va ? dt * 2.2 : -dt * 1.4), 0, 1);      // al robar un coche la cámara se acerca y busca el lado bueno, salvo que la lleve el dedo
  if (va && camIdle > .8) { cambia.camYaw(camYaw + angDiff(va.a, camYaw) * Math.min(1, dt * 3.2)); cambia.camPitch(camPitch + (.24 - camPitch) * Math.min(1, dt * 2)); } if (camActo && (va || !c)) d += ((va ? va.cerca : 5) - d) * camActo * camActo * (3 - 2 * camActo);
  if (camera.aspect < 1) d *= 1.4; const arr = !c && primera('cámara arrimada'); if (arr) d += (3.1 - d) * arr;
  const ty = P.y + (c ? 2 : 1.8 - .5 * (P.agK || 0));
  const dx = -Math.sin(camYaw) * Math.cos(camPitch), dz = -Math.cos(camYaw) * Math.cos(camPitch), dy = Math.sin(camPitch);
  // acercar la cámara si hay un edificio en medio
  const lo = !c && primera('cámara en local', dx, dy, dz, ty, d);
  if (!lo || !lo.dentro) for (let s = 1.5; s <= d; s += .5) {
    const x = P.x + dx * s, z = P.z + dz * s, y = ty + dy * s;
    if (P.suelo !== undefined && techoEntre(x, z, ty, y) || near(x, z).some(o => o.big && y < cimaDe(o, x, z) && inSolid(o, x, z, 1.3))) { d = Math.max(2, s - .6); break; }
  }
  if (lo) { d = Math.min(d, lo.d); d = camLocal = d < camLocal ? d : Math.min(d, camLocal + dt * 5); if (P.mesh && !P.dead) P.mesh.visible = d > .7; if (lo.dentro || d < 2.2) { camera.near = .15; camera.updateProjectionMatrix(); } } else camLocal = d;
  camera.position.set(P.x + dx * d, Math.max(.6 + Math.max(0, groundH(P.x + dx * d, P.z + dz * d)), ty + dy * d), P.z + dz * d);
  camera.lookAt(P.x, ty, P.z); alzaCamara(camera, P.x, P.z);
}

export { camaraSala, updateCamera, updateSky };
