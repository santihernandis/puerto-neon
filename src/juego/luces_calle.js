/* Qué luces hay encendidas en cada fotograma: farolas, faros, frenos, sirenas y deslumbramiento. */
import { $, clamp, sstep } from '../nucleo/utiles.js';
import { escucha, primera } from '../nucleo/eventos.js';
import { P, T, cars, started, wanted } from '../nucleo/estado.js';
import { alturaDe, pendiente } from '../motor/relieve.js';
import { gfx } from '../motor/gfx.js';
import { LZ, destello, lampSpots, lzFin, lzMalla, lzMat, mancha, medidaLuces, montaDestellos, montaFarolillos, portales } from '../motor/luces.js';
import { farolasPlaza } from '../mundo/alumbrado.js';
import { lightMat } from '../vehiculos/modelos.js';
import { blockedLine } from '../motor/colisiones.js';
import { haz, montaHaces, pintaHaces, vaciaHaces } from './haces.js';
import { FH } from './foco_heli.js';
function montaLuces() {
  const r = gfx.renderer, half = r.capabilities.isWebGL2 && (r.extensions.has('EXT_color_buffer_float') || r.extensions.has('EXT_color_buffer_half_float'));
  LZ.tipo = half ? THREE.HalfFloatType : THREE.UnsignedByteType; LZ.sa = new THREE.Scene(); LZ.sb = new THREE.Scene(); LZ.cam = new THREE.Camera();
  const redonda = lzMat(`void main() { float d = length(vp - vm.xy), q = d / vm.z; if (q > 1.) discard; float c = 1. - q * q, f = d / (vm.z * .36); gl_FragColor = vk * c * c / pow(1. + f * f, 1.2); }`);
  // las farolas no se mueven: una sola malla para toda la ciudad
  farolasPlaza(); const L = LZ.farolas = lampSpots, F = lzMalla((L.length + portales.length) * 6, redonda, true); for (const l of L) mancha(F, l[0], l[1], 13, [.95, 0, 0, 0]); for (const l of portales) mancha(F, l[0], l[1], 8, [0, 0, 0, .55]); lzFin(F); LZ.sa.add(F.mesh);
  LZ.sueltas = lzMalla(6 * 90, redonda); LZ.sa.add(LZ.sueltas.mesh);
  montaHaces();
  montaFarolillos(L); montaDestellos();
  const ui = document.createElement('div'); ui.id = 'ciega'; ui.innerHTML = '<i></i><b></b>'; document.body.insertBefore(ui, $('hud')); LZ.velo = ui.firstChild; LZ.huella = ui.lastChild;
  try { LZ.suave = localStorage.getItem('neonCiega') === '0'; } catch (e) { /* sin almacenamiento */ }
}

/* ---------- cada fotograma ---------- */
const lzV = new THREE.Vector3(), lzM = new THREE.Vector3(); let lzT = 0, lzK = 0;
const conFaros = c => (c.driver || c.ai || c === P.car) && !c.dead && !c.flat && !c.t.air && c.type !== 'lancha' && (c.mesh.visible || c.tapado || c.lejano);
/* las lámparas van atornilladas al coche: se mueven con él al cabecear, balancear, tumbarse o subir una cuesta */
const luM = new THREE.Matrix4(), luE = new THREE.Euler(0, 0, 0, 'YXZ'), luQ = new THREE.Quaternion(), luP = new THREE.Vector3(), luU = new THREE.Vector3(1, 1, 1), luF = new THREE.Vector3();
function postura(c) { const m = c.mesh, s = Math.sin(c.a), q = Math.cos(c.a), llano = m.position.y > 1 ? 0 : 1; luE.set(m.rotation.x - llano * Math.atan(pendiente(c.x, c.z, s, q, 1.5)), c.a, m.rotation.z + llano * Math.atan(pendiente(c.x, c.z, q, -s, 1)), 'YXZ'); return luM.compose(luP.set(m.position.x, alturaDe(c.x, c.z) + m.position.y, m.position.z), luQ.setFromEuler(luE), luU); }
const lampara = (l, i) => (LAM[i] || (LAM[i] = new THREE.Vector3())).set(l[0], l[1], l[2]).applyMatrix4(luM), LAM = [], FD = [[-.66, .7, 2.2], [.66, .7, 2.2]], FT = [[-.66, .8, -2.2], [.66, .8, -2.2]];
function apagaLuces() { LZ.w.value.w = 0; if (LZ.halos) { LZ.halos.visible = LZ.dest.mesh.visible = false; } LZ.ciego = 0; }
function updateLuces(cam, t, inside) {
  if (!LZ.sa || !started && !LZ.halos) return; const n = gfx.night, r = gfx.renderer, dt = clamp(t - lzT, 0, .1); lzT = t; medidaLuces();
  LZ.cristal.color.setRGB(.62, .6, .54).lerp(lzCol, n); lightMat.color.setScalar(.6 + n * .6);
  if (inside || n < .02) { apagaLuces(); ojos(dt, 0); return; }
  const W = LZ.w.value, L = LZ.lado, tx = L / LZ.px; cam.getWorldDirection(lzV); const hl = Math.hypot(lzV.x, lzV.z) || 1, ad = cam.position.y - alturaDe(cam.position.x, cam.position.z) > 40 ? 0 : L * .36;
  W.set(Math.round((cam.position.x + lzV.x / hl * ad - L / 2) / tx) * tx, Math.round((cam.position.z + lzV.z / hl * ad - L / 2) / tx) * tx, 1 / L, n);
  const S_ = LZ.sueltas, D = LZ.dest; S_.n = D.n = 0; vaciaHaces(); let ciego = 0, deCara = 0; const reparto = 1 / (1 + Math.max(0, (LZ.deCara || 0) - 2) * .12); lzK++;      // con muchos faros de cara, cada uno pesa menos: el ojo se acostumbra
  const dentro = (x, z, m) => x > W.x - m && x < W.x + L + m && z > W.y - m && z < W.y + L + m, h = innerHeight; LZ.halos.visible = D.mesh.visible = true;
  let i = 0; const lista = started ? cars : [];
  for (const c of lista) {
    i++; const poli = c.type === 'poli' && wanted && c.driver && !c.dead; if (c.burn) mancha(S_, c.x, c.z, 13, [0, 0, 0, .7 + Math.random() * .4]);
    const on = conFaros(c); if (!on && !poli) continue;
    const s = Math.sin(c.a), q = Math.cos(c.a), moto = c.type === 'moto', z0 = moto ? 1.02 : c.t.m ? c.t.m.L : 2.3, al0 = alturaDe(c.x, c.z), fo = c.mesh.userData.focos, del = fo && fo.del.length ? fo.del : FD; postura(c); const A_ = lampara(del[0], 0), B_ = lampara(del[del.length - 1], 1), fx = (A_.x + B_.x) / 2, fz = (A_.z + B_.z) / 2, y = (A_.y + B_.y) / 2, ancho = moto ? 0 : Math.abs(del[0][0]), pit = Math.asin(clamp(luF.set(0, 0, 1).applyQuaternion(luQ).y, -1, 1)), rol = (A_.y - B_.y) * Math.sign(del[0][0] - del[del.length - 1][0] || 1), cerca = dentro(c.x, c.z, 30);
    const pitS = pit - Math.atan(pendiente(c.x, c.z, s, q, 1.5)); if (on && cerca) {
      // con el morro arriba el haz llega más lejos y se aclara; al frenar se acorta
      const al = clamp(13 * (1 + pitS * 14), 5, 34), fu = (c.tuerto ? .55 : 1) * clamp(1.15 - pitS * 4, .55, 1.4) * (moto ? 1.1 : .85), ladeo = clamp(1 + (moto ? 0 : rol * 1.6), .75, 1.25), k = moto ? [0, 0, al, fu * .5] : [c.tuerto ? ancho : -ancho, ancho, al, fu * (c.tuerto ? .5 : 1)]; haz(c, fx, fz, s, q, k, ladeo);
    }
    const freno = on && (c.ac < -3 || Math.abs(c.v) < .3); const tr = fo && fo.tras.length ? fo.tras : FT; if (on && cerca) mancha(S_, c.x - s * (z0 + .9), c.z - q * (z0 + .9), freno ? 5.5 : 3.4, [0, freno ? .4 : .14, 0, 0]);
    if (poli && cerca) { const f = Math.floor(T * 5) % 2; mancha(S_, c.x, c.z, 15, f ? [0, .8, 0, 0] : [0, 0, .9, 0]); }
    // lo que ve la cámara
    lzM.set(fx, y, fz); const dx = cam.position.x - fx, dz = cam.position.z - fz, dy = cam.position.y - y, d = Math.hypot(dx, dz) || 1; if (d > 330) continue;
    if ((lzK + i) % 4 === 0 || c.vis === undefined) { c.ve = blockedLine({ x: fx, z: fz }, cam.position) && dy < 14 ? 0 : 1; if (c.vis === undefined) c.vis = c.ve; } c.vis += (c.ve - c.vis) * Math.min(1, dt * 12 + .02); if (c.vis < .02) continue;
    const frente = (dx * s + dz * q) / d, th = Math.acos(clamp(frente, -1, 1)), ex = -q, ez = s;      // (ex, ez): hacia un lado
    if (on && frente > .15) { deCara += c.vis * Math.min(1, 40 / d);
      // luz de cruce: por encima del corte casi nada; un bache sube el corte hasta tus ojos
      const el = Math.atan2(dy, d) - pit, dentroHaz = 1 - sstep(-.03, .004, el), hor = Math.exp(-Math.pow(th / .24, 2)), lejos = 1 / (1 + Math.pow(d / 95, 2)), I = dentroHaz * hor * c.vis * lejos;
      const s0 = c.vis * (.2 + .18 * frente * frente + I * .4) * reparto, tam = clamp((.026 + .02 * frente + I * .1) * (.35 + .65 / (1 + d / 50)) + .35 / d, .008, .2); for (let j = 0; j < del.length; j++) if (!c.tuerto || del[j][0] > 0) destello(LAM[j].x, LAM[j].y, LAM[j].z, [1, .93, .8], tam, Math.min(1, s0));
      if (I > .1 && c !== P.car) { lzV.copy(lzM).project(cam); if (lzV.z < 1 && Math.abs(lzV.x) < 1.15 && Math.abs(lzV.y) < 1.15) { const b = I * (d < 7 ? d / 7 : 1) * .42; if (b > ciego) { ciego = b; LZ.px_ = (lzV.x + 1) * 50; LZ.py_ = (1 - lzV.y) * 50; } } }
    } else if (on && frente < -.1 && d > 34) for (let j = 0; j < tr.length; j++) { const p = lampara(tr[j], 2); destello(p.x, p.y, p.z, [1, .07, .04], clamp((freno ? .02 : .012) + .2 / d, .006, .04), c.vis * (freno ? .7 : .34) * -frente * clamp((d - 34) / 30, 0, 1)); }      // de cerca brilla el propio piloto; de lejos, donde ya no se distingue, un punto
    if (poli) { const f = Math.floor(T * 5) % 2; destello(c.x, al0 + c.mesh.position.y + 1.9, c.z, f ? [1, .08, .1] : [.12, .25, 1], .06 + 1.2 / (d + 6), c.vis * .9); }
  }
  for (let j = LZ.breves.length - 1; j >= 0; j--) { const b = LZ.breves[j]; if ((b.t -= dt) <= 0) { LZ.breves.splice(j, 1); continue; } const u = b.t / b.T; mancha(S_, b.x, b.z, b.r, [0, 0, 0, b.k * u * u]); }
  // la lámpara del helicóptero: un punto de lado; de frente, si el haz te da en los ojos, deslumbra
  if (started && FH.on) { const o = FH.o, dx = cam.position.x - o.x, dy = cam.position.y - o.y, dz = cam.position.z - o.z, d = Math.hypot(dx, dy, dz), a = Math.acos(clamp((dx * FH.d.x + dy * FH.d.y + dz * FH.d.z) / d, -1, 1)), I = Math.exp(-Math.pow(a / .16, 2)) * (d < FH.L + 12 ? 1 : 0);
    destello(o.x, o.y, o.z, [.86, .94, 1], clamp(.03 + 1.1 / (d + 8) + I * .3, .02, .42), FH.k * (.3 + .7 * I)); if (I > .1) { lzV.copy(o).project(cam); const b = I * .4 * FH.k; if (lzV.z < 1 && Math.abs(lzV.x) < 1.1 && Math.abs(lzV.y) < 1.1 && b > ciego) { ciego = b; LZ.px_ = (lzV.x + 1) * 50; LZ.py_ = (1 - lzV.y) * 50; } } }
  LZ.deCara = deCara; lzFin(S_); for (const a of ['position', 'c', 't']) D.g.attributes[a].needsUpdate = true; D.g.setDrawRange(0, D.n);
  const alto = r.getRenderTarget() ? r.getRenderTarget().height : r.domElement.height; LZ.halo.uniforms.n.value = n; LZ.halo.uniforms.h.value = alto / 2; D.mat.uniforms.h.value = alto;
  const antes = r.getRenderTarget(), auto = r.autoClear, sh = r.shadowMap.autoUpdate; r.getClearColor(lzCl); const ca = r.getClearAlpha(); r.setClearColor(0, 0); r.autoClear = true; r.shadowMap.autoUpdate = false;
  r.setRenderTarget(LZ.ta); r.render(LZ.sa, LZ.cam); pintaHaces(r, cam); r.setRenderTarget(antes); r.setClearColor(lzCl, ca); r.autoClear = auto; r.shadowMap.autoUpdate = sh;
  ojos(dt, primera('escena abierta') || !started || P.dead ? 0 : ciego);
}
const lzCol = new THREE.Color(1.6, 1.25, .82), lzCl = new THREE.Color();
// el ojo se ciega al instante, se cierra y tarda en volver a ver en la oscuridad
function ojos(dt, b) {
  if (!LZ.velo) return; if (LZ.suave) b *= .3; LZ.ciego += (b - LZ.ciego) * Math.min(1, dt * (b > LZ.ciego ? 26 : 7)); LZ.ojo = b > LZ.ojo ? Math.min(1, LZ.ojo + (b - LZ.ojo) * Math.min(1, dt * 9)) : Math.max(0, LZ.ojo - dt * .42);
  const c = LZ.ciego, hue = Math.max(0, LZ.ojo - c) * .5, v = LZ.velo.style, k = LZ.huella.style; gfx.renderer.toneMappingExposure = 1 - .3 * LZ.ojo;
  if (c > .015) { v.opacity = Math.min(1, c * 1.15); v.background = `radial-gradient(circle at ${LZ.px_}% ${LZ.py_}%, #fffdf2 0, rgba(255,247,222,${.55 + c * .4}) ${8 + c * 16}%, rgba(255,240,205,${.25 + c * .35}) ${26 + c * 26}%, rgba(255,236,196,${c * .4}) 100%)`; k.background = `radial-gradient(circle at ${LZ.px_}% ${LZ.py_}%, rgba(70,120,90,.75) 0, rgba(60,50,95,.5) 9%, transparent 19%)`; } else if (v.opacity !== '0') v.opacity = 0;
  const o = hue > .02 ? Math.min(.8, hue).toFixed(2) : '0'; if (k.opacity !== o) k.opacity = o;
}

escucha('luces', updateLuces);

export { montaLuces };
