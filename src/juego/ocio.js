/* Ratos libres en el Retiro: alquilar una barca y remar, o sentarse en un banco. Mientras dura, P.ocio lleva el mando de quien juega. */
import { angDiff, clamp } from '../nucleo/utiles.js';
import { aporta, escucha, toast } from '../nucleo/eventos.js';
import { P, S, camYaw, cambia, input } from '../nucleo/estado.js';
import { scene } from '../motor/escena.js';
import { M, std } from '../motor/gfx.js';
import { animatePerson } from '../personajes/persona.js';
import { LAKE, isWater } from '../mundo/madrid.js';
import { AGUA, MUELLE } from '../mundo/retiro.js';
import { BANCOS } from '../mundo/jardin.js';
import { Snd } from '../motor/audio.js';
import { nearestCar } from './jugador.js';
import { BARCAS, casco, estelaTex, remo, sienta } from './barcas.js';
import { nearPed } from '../personajes/gestos.js';
const OCIO = { modo: null, t: 0, x: 0, z: 0, banco: null, barca: null, puesto: null, v: 0, fase: 0, sale: 0 };
const PRECIO_BARCA = 5, enMuelle = () => P.x > MUELLE.x0 && P.x < MUELLE.x1 && P.z > MUELLE.z1 - 2.6 && P.z < MUELLE.z1 + .8 && !P.y;
const mandoFuerte = () => Math.hypot(input.x, input.y) > .3;

function montaBarcaPropia() {
  const mt = M(std({ vertexColors: true, roughness: .55, side: THREE.DoubleSide }, .8)), g = new THREE.Group(), c = new THREE.Mesh(casco('#c9333f'), mt), rg = remo(); c.castShadow = true; g.add(c); g.rotation.order = 'YXZ'; g.visible = false;
  const remos = [-1, 1].map(l => { const o = new THREE.Mesh(rg, mt); o.position.set(l * .66, .46, .1); o.rotation.order = 'YZX'; o.userData.l = l; g.add(o); return o; });
  const eg = new THREE.PlaneGeometry(2.6, 5); eg.rotateX(-Math.PI / 2); const e = new THREE.Mesh(eg, new THREE.MeshBasicMaterial({ map: estelaTex(), transparent: true, depthWrite: false, opacity: 0 })); e.renderOrder = 2; e.visible = false; scene.add(g, e); OCIO.barca = { g, remos, e, x: 0, z: 0, a: 0 };
}
escucha('montar', montaBarcaPropia);

// deja libre a quien juega; si algo lo ha movido de sitio (misión, cambio de personaje, hospital), no lo toca
function acaba(x, z) {
  if (OCIO.modo === 'barca') { OCIO.barca.g.visible = OCIO.barca.e.visible = false; if (OCIO.puesto) OCIO.puesto.fuera = false; }
  OCIO.modo = OCIO.puesto = OCIO.banco = null; P.ocio = null; if (x !== undefined) { P.x = x; P.z = z; P.y = P.vy = 0; } if (P.gun) P.gun.visible = true;
}
function empieza(modo, lleva) { OCIO.modo = modo; OCIO.t = OCIO.v = OCIO.sale = 0; P.run = false; P.speed = 0; P.ocio = dt => { if (P.stun > 0 || Math.hypot(P.x - OCIO.x, P.z - OCIO.z) > 3) { acaba(); return false; } OCIO.t += dt; if (P.gun) P.gun.visible = false; return lleva(dt); }; }

/* ---------- barca ---------- */
const LIMITE = () => ({ x0: LAKE.x - LAKE.hw + 2.6, x1: LAKE.x + LAKE.hw - 3.4, z0: LAKE.z - LAKE.hd + 2.6, z1: LAKE.z + LAKE.hd - 2.6 });
function alquila() {
  if (S.money < PRECIO_BARCA) return toast('No te llega para la barca.\nMirar el agua es gratis');
  S.money -= PRECIO_BARCA; Snd.coin(); const b = OCIO.barca, libres = BARCAS.filter(k => !k.va); OCIO.puesto = libres.sort((p, q) => Math.abs(p.x - P.x) - Math.abs(q.x - P.x))[0]; if (OCIO.puesto) OCIO.puesto.fuera = true;
  b.x = clamp(P.x, MUELLE.x0 + 1, MUELLE.x1 - 1); b.z = MUELLE.z1 + 4.6; b.a = 0; cambia.camYaw(0); P.x = OCIO.x = b.x; P.z = OCIO.z = b.z; P.y = P.vy = 0; empieza('barca', rema); toast('Mueve la palanca para remar.\nVuelve al embarcadero para devolverla', 4);
}
function aparta(b) {      // orillas, embarcadero y las demás barcas
  const L = LIMITE(), x = b.x, z = b.z; b.x = clamp(b.x, L.x0, L.x1); b.z = clamp(b.z, L.z0, L.z1); if (b.x < MUELLE.x1 + 2.6 && b.z < MUELLE.z1 + 4.2) { if (MUELLE.x1 + 2.6 - b.x < MUELLE.z1 + 4.2 - b.z) b.x = MUELLE.x1 + 2.6; else b.z = MUELLE.z1 + 4.2; }
  for (const k of BARCAS) if (k.va) { const d = Math.hypot(b.x - k.x, b.z - k.z) || 1; if (d < 3) { b.x += (b.x - k.x) / d * (3 - d); b.z += (b.z - k.z) / d * (3 - d); } } return Math.hypot(b.x - x, b.z - z) > .001;
}
function rema(dt) {
  const b = OCIO.barca, m = Math.min(1, Math.hypot(input.x, input.y)), boga = m > .12; if (boga) OCIO.fase += dt * (1.9 + m * (input.b ? 1.9 : .9)); const s = Math.sin(OCIO.fase), c = Math.cos(OCIO.fase);
  if (boga) {
    const vx = Math.sin(camYaw) * -input.y - Math.cos(camYaw) * input.x, vz = Math.cos(camYaw) * -input.y + Math.sin(camYaw) * input.x, d = angDiff(Math.atan2(vx, vz), b.a); b.a += clamp(d, -1, 1) * Math.min(1, dt * 1.5);
    if (c < 0) OCIO.v += -c * dt * (input.b ? 5.4 : 3.4) * m * Math.max(0, Math.cos(d)); if (c < 0 && !OCIO.palada) { OCIO.palada = true; Snd.animal('remo'); } if (c > 0) OCIO.palada = false;
  }
  OCIO.v *= Math.exp(-dt * .55); b.x += Math.sin(b.a) * OCIO.v * dt; b.z += Math.cos(b.a) * OCIO.v * dt; if (aparta(b)) OCIO.v *= Math.exp(-dt * 4);
  P.x = OCIO.x = b.x; P.z = OCIO.z = b.z; P.y = P.vy = 0; P.a = b.a; P.speed = 0;
  const y = AGUA + .02 + Math.sin(OCIO.t * 1.3) * .025; b.g.visible = true; b.g.position.set(b.x, y, b.z); b.g.rotation.set(Math.sin(OCIO.t * 1.1) * .02 - OCIO.v * .012, b.a, Math.sin(OCIO.t * .9) * .035);
  for (const o of b.remos) { const l = o.userData.l; o.rotation.y = (l > 0 ? 0 : Math.PI) + l * s * .5; o.rotation.z = -.24 + Math.max(0, c) * .3; }
  b.e.visible = OCIO.v > .25; b.e.material.opacity = Math.min(.5, OCIO.v * .25); b.e.position.set(b.x - Math.sin(b.a) * 3.6, AGUA + .025, b.z - Math.cos(b.a) * 3.6); b.e.rotation.y = b.a;
  const q = P.mesh, u = q.userData; animatePerson(q, OCIO.t, 0, false); sienta(q, true); q.visible = true; q.position.set(b.x - Math.sin(b.a) * .12, y - .56, b.z - Math.cos(b.a) * .12); q.rotation.set(s * .13, b.a + Math.PI, 0, 'YXZ'); u.armL.rotation.x = u.armR.rotation.x = -.95 - s * .3; u.elbL.rotation.x = u.elbR.rotation.x = -.55 + s * .45; return true;
}
function desembarca() { const b = OCIO.barca; if (enOrilla()) acaba(clamp(b.x, MUELLE.x0 + 1, MUELLE.x1 - 1), MUELLE.z1 - 1.4); else { acaba(b.x + Math.cos(b.a) * 1.3, b.z - Math.sin(b.a) * 1.3); toast('¡Al agua!\nLa barca vuelve sola a su sitio'); } }
const enOrilla = () => OCIO.barca.z < MUELLE.z1 + 7 && OCIO.barca.x < MUELLE.x1 + 4;

/* ---------- bancos ---------- */
const bancoCerca = () => { let b = null, d = 1.5; for (const k of BANCOS) { const q = Math.hypot(k[0] + Math.sin(k[2]) * .5 - P.x, k[1] + Math.cos(k[2]) * .5 - P.z); if (q < d) { d = q; b = k; } } return b; };
function sentarse(b) { OCIO.banco = b; P.x = OCIO.x = b[0]; P.z = OCIO.z = b[1]; P.y = P.vy = 0; P.a = b[2]; cambia.camYaw(b[2] + .5); empieza('banco', descansa); }
function descansa(dt) {
  const [x, z, a] = OCIO.banco; if (OCIO.t > .5 && mandoFuerte()) { if ((OCIO.sale += dt) > .12) { levanta(); return false; } } else OCIO.sale = 0;
  P.x = OCIO.x = x; P.z = OCIO.z = z; P.a = a; P.speed = 0; if (S.hp < 100) S.hp = Math.min(100, S.hp + dt * 2.5);
  const q = P.mesh, u = q.userData, k = Math.min(1, OCIO.t * 3), w = Math.sin(OCIO.t * .7); animatePerson(q, OCIO.t, 0, false); q.visible = true; q.position.set(x + Math.sin(a) * .06, -.36 * k, z + Math.cos(a) * .06); q.rotation.set(-.1 * k, a, 0, 'YXZ');
  u.legL.rotation.x = -1.42 * k; u.legR.rotation.x = -1.36 * k; u.kneeL.rotation.x = 1.4 * k; u.kneeR.rotation.x = 1.3 * k; u.armL.rotation.x = u.armR.rotation.x = (-.42 + w * .02) * k; u.elbL.rotation.x = u.elbR.rotation.x = -.42 * k; if (u.neck) u.neck.rotation.y = Math.sin(OCIO.t * .4) * .5; return true;
}
function levanta() { const [x, z, a] = OCIO.banco; if (P.mesh.userData.neck) P.mesh.userData.neck.rotation.y = 0; acaba(x + Math.sin(a) * .95, z + Math.cos(a) * .95); }

aporta('acción en la calle', () => {
  if (P.car || P.inside) return null;
  if (OCIO.modo === 'barca') return enOrilla() ? { label: 'Devolver la barca', run: desembarca } : { label: 'Tirarse al agua', run: desembarca };
  if (OCIO.modo === 'banco') return { label: 'Levantarse', run: levanta };
  if (enMuelle()) return { label: `Alquilar una barca · ${PRECIO_BARCA} €`, run: alquila };
  if (P.x < 299 || P.x > 389 || isWater(P.x, P.z) || P.y) return null; const b = bancoCerca(); return b && !nearPed() && !nearestCar() ? { label: 'Sentarse', run: () => sentarse(b) } : null;
});
