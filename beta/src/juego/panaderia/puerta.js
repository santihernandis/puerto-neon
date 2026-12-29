/* La puerta de La Miga Eterna. Desde la acera se ve la tienda de verdad por el escaparate (se dibuja en una imagen aparte y los cristales la
   enseñan), y se entra y se sale andando, sin botón: la tienda se levanta al acercarse y se suelta al alejarse. */
import { aporta, escucha, primera } from '../../nucleo/eventos.js';
import { P, S, T, camYaw, cambia, wanted } from '../../nucleo/estado.js';
import { camera, scene } from '../../motor/escena.js';
import { canvasTex, gfx, updateGfx } from '../../motor/gfx.js';
import { places } from '../../mundo/world.js';
import { OCL } from '../../motor/oclusion.js';
import { anclaje } from '../casas/vista.js';
import { ANCHO_PA, OX_PA, Z1_PA } from './plano.js';
import { PANADERIA, levantaPanaderia, sueltaPanaderia } from './index.js';

const UMBRAL = { pl: null, g: null, rt: null, cam: null, esc: null, vidrio: null, ve: 0, cerca: 0, t: 0, tam: new THREE.Vector2(), v: new THREE.Vector3(), q: new THREE.Quaternion(), EJE: new THREE.Vector3(0, 1, 0) };
const RETRANQUEO = 1.38, VE_UM = 17, LEVANTA_UM = 30, SUELTA_UM = 65, PX_UM = -.05;      // del punto de la puerta al cristal; a qué distancia se ve, se levanta y se suelta

/* ---------- fachada propia ---------- */
function rotuloUM(texto, w, h, tam, chico) {
  return canvasTex(w, h, (g, W, H) => {
    g.fillStyle = '#1f4a35'; g.fillRect(0, 0, W, H); for (let i = 0; i < 90; i++) { g.fillStyle = i % 2 ? 'rgba(0,0,0,.07)' : 'rgba(255,255,255,.035)'; g.fillRect((i * 97) % W, 0, 1 + i % 3, H); }
    g.strokeStyle = '#c9a24a'; g.lineWidth = 5; g.strokeRect(12, 12, W - 24, H - 24); g.lineWidth = 1.5; g.strokeRect(21, 21, W - 42, H - 42);
    g.fillStyle = '#e8cd86'; g.textAlign = 'center'; g.textBaseline = 'middle'; texto.forEach((l, i) => { g.font = 'bold ' + (chico && i ? chico : tam) + 'px Georgia, serif'; g.fillText(l, W / 2, H * (i + .5) / texto.length * .8 + H * .1); });
  });
}
function vidrioUM() {
  return new THREE.ShaderMaterial({ uniforms: { t: { value: null }, tam: { value: UMBRAL.tam }, k: { value: 0 }, dia: { value: 1 } },
    vertexShader: 'varying vec2 u; void main() { u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform sampler2D t; uniform vec2 tam; uniform float k, dia; varying vec2 u;
      void main() { vec3 lejos = mix(vec3(.16, .13, .08), vec3(.10, .15, .17), dia) * (.7 + .5 * u.y), c = mix(lejos, texture2D(t, gl_FragCoord.xy / tam).rgb, k);
        float r = smoothstep(.02, .0, abs(fract(u.x * .8 + u.y * .55) - .5) - .07) * .05 * dia; gl_FragColor = vec4(c + r, 1.); }` });
}
function fachadaUM() {
  const A = anclaje(PANADERIA), g = UMBRAL.g = new THREE.Group(), L = c => new THREE.MeshLambertMaterial({ color: new THREE.Color(c).convertSRGBToLinear() });
  const verde = L('#1f4a35'), oscuro = L('#173626'), piedra = L('#9a958a'), oro = L('#b08a3c'), caja = (m, w, h, d, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); };
  const W = ANCHO_PA / 2, v = UMBRAL.vidrio = vidrioUM(), luna = (w, h, x, y) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), v); o.position.set(x, y, .02); g.add(o); };
  caja(piedra, 7.2, .3, .34, 0, .1, -.08); caja(verde, 7.5, 1.6, .3, 0, 3.38, -.08); caja(oro, 7.5, .05, .36, 0, 2.6, -.06); caja(piedra, 7.8, .16, .62, 0, 4.24, .06); caja(oro, 7.5, .05, .4, 0, 4.12, -.04);
  for (const s of [-1, 1]) { caja(verde, 1.05, 2.4, .26, s * (W + .525), 1.4, -.1); caja(oscuro, .62, 1.75, .04, s * (W + .45), 1.5, .04); }      // paños de los lados
  for (const [a, b] of [[-W, -.65], [.55, W]]) { caja(verde, b - a, .42, .2, (a + b) / 2, .4, -.06); luna(b - a - .1, 1.98, (a + b) / 2, 1.6); caja(oro, b - a - .1, .03, .05, (a + b) / 2, .63, .05); }
  for (const x of [-W + .05, -.65, .55, W - .05]) caja(verde, .11, 2.4, .2, x, 1.4, -.02);
  caja(oscuro, 1.1, .07, .1, PX_UM, 2.16, 0); luna(1.1, .36, PX_UM, 2.38); luna(1.1, 1.9, PX_UM, 1.2);      // montante y hueco de la puerta, abierta
  const hoja = new THREE.Group(); hoja.position.set(.5, 0, .04); hoja.rotation.y = 1.35; g.add(hoja); const pieza = (m, w, h, x, y) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, .05), m); o.position.set(x, y, 0); hoja.add(o); };      // la hoja, abierta hacia la calle
  pieza(verde, 1.02, .7, -.53, .6); pieza(verde, 1.02, .12, -.53, 2.06); for (const x of [-.07, -.99]) pieza(verde, .1, 1.9, x, 1.18); pieza(oro, .04, .4, -.93, 1.2);
  const panel = (tex, w, h, x, y, z) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: tex })); o.position.set(x, y, z); g.add(o); };
  panel(rotuloUM(['LA MIGA ETERNA', 'PANADERÍA · HORNO DE LEÑA'], 1024, 152, 66, 30), 6.6, .98, 0, 3.36, .08); panel(rotuloUM(['PAN', 'DE', 'LEÑA'], 192, 512, 58), .58, 1.55, -W - .45, 1.5, .066); panel(rotuloUM(['DESDE', '1931'], 192, 512, 46), .58, 1.55, W + .45, 1.5, .066);
  g.position.set(A.x, 0, A.z); g.rotation.y = A.g; scene.add(g);
}
escucha('montar', () => {
  const pl = UMBRAL.pl = places.find(p => p.id === 'panaderia'); pl.andando = true;
  Object.assign(PANADERIA.def, { fachada: [pl.x - pl.nx * RETRANQUEO, pl.z - pl.nz * RETRANQUEO, pl.nx, pl.nz], haciaZ: true, piso: 0, finge: 3, plano: Z1_PA }); fachadaUM();
  // por dónde se ve la calle desde dentro: las dos lunas y la puerta
  const sala = { id: 'tienda', hs: [] }; for (const [u, w, y0] of [[-1.67, 2.1, .5], [PX_UM, 1.2, 0], [1.62, 2.2, .5]]) sala.hs.push({ tipo: 'ventana', eje: 'z', c: Z1_PA, u, w, y0, y1: 2.65, k: 1, lados: [sala] });
  Object.assign(PANADERIA, { salaDe: () => sala, salas: null, huecos: [], OB: { grupos: {} } });
});

/* ---------- la tienda vista desde la acera ---------- */
const aLaTienda = (x, z) => { const A = anclaje(PANADERIA), a = x - A.x, b = z - A.z; return [a * A.c - b * A.s, a * A.s + b * A.c + A.zf]; };
function pintaTienda(r) {
  const U = UMBRAL; if (!U.g) return; const v = U.vidrio.uniforms, zc = aLaTienda(camera.position.x, camera.position.z)[1]; U.g.visible = P.inside !== PANADERIA && !(T - U.t < 3 && zc < Z1_PA + .15);      // al salir la cámara aún viene de dentro
   v.dia.value = 1 - gfx.night;
  if (P.inside || gfx.flat || !PANADERIA.lista || !PANADERIA.g.userData.caliente) { v.k.value = 0; U.ve = T; return; }
  const A = anclaje(PANADERIA), [x, z] = aLaTienda(camera.position.x, camera.position.z), lejos = Math.hypot(x, z - Z1_PA), k = Math.max(0, Math.min(1, (VE_UM - lejos) / 6)); v.k.value = k * Math.min(1, Math.max(0, T - U.ve) / .7); if (!k || z < Z1_PA + .1) { if (z < Z1_PA + .1) v.k.value = 0; return; }
  camera.updateMatrixWorld(); const p = [9, 9, -9, -9]; let detras = 0;      // trozo de pantalla que ocupa el escaparate
  for (let i = 0; i < 4; i++) { const lx = (i & 1 ? 1 : -1) * ANCHO_PA / 2; U.v.set(A.x + lx * A.c, A.y + (i & 2 ? 2.7 : 0), A.z - lx * A.s).applyMatrix4(camera.matrixWorldInverse); if (U.v.z > -.1) { detras++; continue; } U.v.applyMatrix4(camera.projectionMatrix); p[0] = Math.min(p[0], U.v.x); p[1] = Math.min(p[1], U.v.y); p[2] = Math.max(p[2], U.v.x); p[3] = Math.max(p[3], U.v.y); }
  if (detras === 4) return; if (detras) p.splice(0, 4, -1, -1, 1, 1); for (let i = 0; i < 4; i++) p[i] = Math.max(-1, Math.min(1, p[i])); if (p[2] - p[0] < .01 || p[3] - p[1] < .01) return;
  r.getDrawingBufferSize(U.tam); const e = gfx.quality === 'alta' ? .8 : .6, w = Math.round(U.tam.x * e), h = Math.round(U.tam.y * e);
  if (!U.rt || U.rt.width !== w || U.rt.height !== h) { if (U.rt) U.rt.dispose(); U.rt = new THREE.WebGLRenderTarget(w, h); U.rt.texture.encoding = r.outputEncoding; U.rt.texture.generateMipmaps = false; U.rt.texture.minFilter = THREE.LinearFilter; }
  v.t.value = U.rt.texture; U.rt.scissorTest = true; U.rt.scissor.set(Math.floor((p[0] + 1) / 2 * w), Math.floor((p[1] + 1) / 2 * h), Math.ceil((p[2] - p[0]) / 2 * w) + 1, Math.ceil((p[3] - p[1]) / 2 * h) + 1);
  const c = U.cam || (U.cam = new THREE.PerspectiveCamera()); c.near = .1; c.far = 40; c.fov = camera.fov; c.aspect = camera.aspect; c.updateProjectionMatrix(); c.layers.enable(3);
  c.position.set(OX_PA + x, camera.position.y - A.y, z); c.quaternion.setFromAxisAngle(U.EJE, -A.g).multiply(camera.quaternion); c.updateMatrixWorld();
  // solo la tienda, con las mismas luces que tendrá al entrar: así nada se recompila al cruzar la puerta
  const E = U.esc || (U.esc = new THREE.Scene()); E.fog = scene.fog; E.children.length = 0; E.children.push(PANADERIA.g); for (const o of scene.children) if (o.isLight || o === (scene.children.find(q => q.isLight) || {}).target) E.children.push(o);
  const som = r.shadowMap.autoUpdate, dentro = P.inside, q = OCL.quieta, m = P.mesh && P.mesh.visible, veia = PANADERIA.g.visible; r.shadowMap.autoUpdate = false; OCL.quieta = true; PANADERIA.g.visible = true; P.inside = PANADERIA;
  try { updateGfx(E, c, S.time, T, OX_PA, 0, true); r.setRenderTarget(U.rt); r.render(E, c); } finally { r.setRenderTarget(null); P.inside = dentro; OCL.quieta = q; r.shadowMap.autoUpdate = som; PANADERIA.g.visible = veia; if (P.mesh) P.mesh.visible = m; }
  const f = 26; updateGfx(scene, camera, S.time, T, P.x + Math.sin(camYaw) * f, P.z + Math.cos(camYaw) * f, false);
}
escucha('antes de pintar', pintaTienda);

/* ---------- entrar y salir andando ---------- */
const suelto = () => !P.car && !P.dead && !P.air && !P.chute && !P.ocio && !P.trepa && !(P.stun > 0) && !P.arrastra;
function entraAndando(x) {
  const A = anclaje(PANADERIA), a = P.a, y = camYaw, v = P.speed; primera('entrar en sala', UMBRAL.pl); if (P.inside !== PANADERIA) return;
  P.x = OX_PA + Math.max(-.45, Math.min(.35, x)); P.z = Z1_PA - .55; P.a = a - A.g; P.speed = Math.min(v, PANADERIA.ritmo[0]); cambia.camYaw(y - A.g); UMBRAL.t = T;
}
function saleAndando() {
  const A = anclaje(PANADERIA), a = P.a, y = camYaw, x = P.x - OX_PA, v = P.speed; primera('salir de sala');
  P.x = A.x + x * A.c + A.nx * .75; P.z = A.z - x * A.s + A.nz * .75; P.a = a + A.g; P.speed = v; cambia.camYaw(y + A.g); UMBRAL.t = T; UMBRAL.cerca = 1;
}
escucha('paso', dt => {
  const U = UMBRAL; if (!U.pl) return; const dentro = P.inside === PANADERIA;
  if (dentro) { if (T - U.t > .4 && suelto() && P.z > Z1_PA - .5 && Math.abs(P.x - OX_PA - PX_UM) < .62 && P.speed > .3 && Math.cos(P.a) > .4) saleAndando(); return; }
  const lejos = Math.hypot(P.x - U.pl.x, P.z - U.pl.z); let quiere = 0;
  if (P.inside || lejos > SUELTA_UM) { if (PANADERIA.lista) sueltaPanaderia(); }
  else if (lejos < LEVANTA_UM && (!P.car || Math.abs(P.car.v) < 9)) levantaPanaderia();
  if (!P.inside && lejos < 6 && suelto() && P.y < 1) {
    const A = anclaje(PANADERIA), [x, z] = aLaTienda(P.x, P.z), va = Math.cos(P.a - A.g) < -.45, enfila = Math.abs(x - PX_UM) < .85;
    if (va && enfila && z < Z1_PA + 3) quiere = Math.min(1, (Z1_PA + 3 - z) / 2.2);
    if (wanted <= 2 && T - U.t > .4 && va && enfila && z > Z1_PA - .2 && z < Z1_PA + .62 && P.speed > .3) return entraAndando(x);
  }
  U.cerca += (quiere - U.cerca) * Math.min(1, (dt || .016) * (quiere > U.cerca ? 5 : 2.2));
});
// la cámara se arrima a la espalda al enfilar la puerta: así cabe dentro sin dar un salto
aporta('cámara arrimada', () => UMBRAL.cerca > .01 ? UMBRAL.cerca : 0);
