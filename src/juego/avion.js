/* El reactor por dentro y lo que pasa al llevárselo: se entra por la pasarela, se recorre, se toma la cabina y se vuela con el pasaje a bordo. */
import { $, angDiff, clamp, dist, pick, rand } from '../nucleo/utiles.js';
import { aporta, avisa, crime, escucha, exitCar, toast } from '../nucleo/eventos.js';
import { P, S, armed, camPitch, camYaw, cambia, cars, cops, heat, peds, wanted } from '../nucleo/estado.js';
import { camera, scene } from '../motor/escena.js';
import { gfx } from '../motor/gfx.js';
import { TERMI } from '../mundo/terminal.js';
import { EMBARQUES } from '../mundo/aeropuerto.js';
import { Voz } from '../motor/voces.js';
import { Snd } from '../motor/audio.js';
import { soporte } from '../motor/colisiones.js';
import { tracer } from '../motor/efectos.js';
import { removeCar, spawnCar } from '../vehiculos/vehiculos.js';
import { damageCar } from '../vehiculos/danos.js';
import { PED_COLORS, makeNPC, walkTo } from '../personajes/peatones.js';
import { enterCar } from './jugador.js';
import { FRASES_AV, TORRE } from '../contenido/avion.js';
import { ALTO_AV, LARGO_AV, OX_AV, asientosAv, levantaAvion } from './avion_cabina.js';
import { POSES, bubble } from '../personajes/gestos.js';
const AV = { sala: null, c: null, abierta: false, panico: 0, fuerza: 0, gente: [], pilotos: [], turbina: 0 }, VUELO = { c: null, t: 0, paso: 0, cazas: [], dice: 6, tiro: 0, aire: 0 };
const dentroAv = () => !!AV.sala && P.inside === AV.sala, volando = c => !!c && c.y > soporte(c.x, c.z, c.y, .9) + 3;
Object.assign(POSES, {
  agarrado: (t, n) => ({ aR: [-2.45, -.3], eR: [-1.75 + .05 * Math.sin(t * 23 + n)], aL: [-2.45, .3], eL: [-1.75], lL: -1.5, lR: -1.5, kL: 1.5, kR: 1.5, down: .46, lean: .3, nod: .45 + .03 * Math.sin(t * 17 + n) }),
  mandos: (t, n) => ({ aR: [-1.15 + .04 * Math.sin(t + n), -.1], eR: [-.6], aL: [-1.1, .1], eL: [-.7], lL: -1.45, lR: -1.45, kL: 1.3, kR: 1.35, down: .44, nod: .1 + .08 * Math.sin(t * .6 + n) }),
});
/* ---------- la sala ---------- */
function preparaAvion() {
  const o = levantaAvion(scene), s = AV.sala = { id: 'avion', g: o.g, ox: OX_AV, oz: 0, W: 3.9, D: LARGO_AV, alto: ALTO_AV, boxes: o.boxes, dancers: [], focos: o.focos, hoja: o.hoja, cielo: o.cielo, suelo: o.suelo };
  s.tope = { x0: OX_AV - .44, x1: OX_AV + .44, z0: -11.56, z1: -11.44, h: 2.3 }; s.boxes.push(s.tope); s.tapaLuz = (a, b) => a.z < -11.5 !== b.z < -11.5;
  s.paso = q => { if (q.sitio) { q.x = OX_AV + q.sitio.x; q.z = q.sitio.z; return; } q.x = clamp(q.x, OX_AV - 1.35, OX_AV + 1.35); q.z = clamp(q.z, -14.2, 13.7); };
  s.contexto = contextoAv; s.camara = camaraAv; s.fijas = s.boxes; return s;
}
function camaraAv() {      // por el pasillo, a la espalda de quien juega
  const L = camera.aspect < 1 ? 2.7 : 2.3, x = P.x - Math.sin(camYaw) * L, z = P.z - Math.cos(camYaw) * L, y = clamp(1.5 + camPitch * .9, 1.55, 2.02); camera.position.set(clamp(x, OX_AV - .85, OX_AV + .85), y, clamp(z, -14.6, 14)); if (P.z > -11.5 && camera.position.z < -11.3 && !AV.abierta) camera.position.z = -11.3;
  camera.lookAt(P.x + Math.sin(camYaw) * 2.4, 1.62 - camPitch * .9, P.z + Math.cos(camYaw) * 2.4); if (camera.near !== .1) { camera.near = .1; camera.updateProjectionMatrix(); }
  if (P.mesh && !P.dead) P.mesh.visible = Math.hypot(camera.position.x - P.x, camera.position.z - P.z) > .75;
}
const quitaAv = p => { const i = peds.indexOf(p); if (i >= 0) peds.splice(i, 1); scene.remove(p.mesh); };
function genteAv(x, z, a, ropa, pose, sitio) { const p = makeNPC(OX_AV + x, z, ...ropa); Object.assign(p, { a, room: AV.sala, keep: true, fijo: true, sitio, posa: pose, guion: guionAv }); if (sitio) p.a = Math.PI; peds.push(p); return p; }
function guionAv(p, dt) {
  p.speed = 0; if (p.va) { if (Math.hypot(p.va.x - p.x, p.va.z - p.z) > .25) { walkTo(p, p.va.x, p.va.z, 2.6, dt); return; } p.va = null; }
  if (AV.panico && p.sitio) { p.pose = p.phase % 3 < 2.2 ? 'agarrado' : 'llora'; return; } p.pose = AV.panico && !p.piloto ? 'cubre' : p.posa; if (!p.sitio && !AV.panico && dist(p, P) < 3.5) p.a += angDiff(Math.atan2(P.x - p.x, P.z - p.z), p.a) * Math.min(1, dt * 5);
}
function llenaAv(n) {
  const l = asientosAv(), tope = Math.min(n, { alta: 32, media: 22, baja: 13, minima: 8 }[gfx.quality]); for (let i = 0; i < tope; i++) { const [s] = l.splice(Math.random() * l.length | 0, 1); AV.gente.push(genteAv(s.x, s.z, Math.PI, AV.c.trajes ? i ? [pick(['#23232e', '#2b2f3a', '#3a2f38']), '#1d1b26', { v: i }] : ['#5a1230', '#1d1b26', { id: 'regina' }] : [pick(PED_COLORS), pick(['#2c2d31', '#2b3f5c', '#5c5a4a'])], Math.random() < .3 ? 'duerme' : 'sentada', s)); }
  const uni = ['#2a2d5c', '#1b1f2c']; AV.gente.push(genteAv(.45, -9.1, -2.2, uni, 'relajado'), genteAv(.1, 12.6, Math.PI, uni, 'relajado'));
}
function vaciaAv() { for (const p of AV.gente.concat(AV.pilotos)) quitaAv(p); AV.gente = []; AV.pilotos = []; for (let i = cops.length - 1; i >= 0; i--) if (cops[i].room === AV.sala) { scene.remove(cops[i].mesh); cops.splice(i, 1); } if (AV.sala) AV.sala.g.visible = false; }
/* ---------- entrar y salir ---------- */
const pasarela = () => TERMI.pasarelas.find(q => Math.hypot(P.x - q.x, P.z - q.z) < 2.6 && P.y > 3.6 && P.y < 6), avionEn = q => cars.find(c => c.type === 'reactor' && !c.dead && !c.burn && Math.hypot(c.x - EMBARQUES[q.k], c.z + 235) < 5 && Math.abs(c.v) < 1);
function entraAvion(c, cabina) {
  const s = AV.sala || preparaAvion(); if (c.pasaje === undefined) { c.pasaje = 40 + Math.floor(rand(0, 32)); c.tripula = 2; } AV.c = c; c.driver = 'auto'; AV.fuerza = 0; AV.abierta = !!cabina; AV.panico = cabina ? 1 : 0;
  P.back = { x: P.x, z: P.z, y: P.y, a: 0 }; s.g.visible = true; if (c.pasaje) llenaAv(c.pasaje); if (!cabina && c.tripula) for (const x of [-.66, .66]) { const p = genteAv(x, -12.75, Math.PI, ['#f4f5f6', '#1b1f2c'], 'mandos', { x, z: -12.75 }); p.piloto = true; AV.pilotos.push(p); }
  P.inside = s; P.x = OX_AV + (cabina ? 0 : -.5); P.z = cabina ? -12.1 : -10; P.y = 0; P.vx = P.vz = 0; P.a = cabina ? 0 : Math.PI / 2; cambia.camYaw(cabina ? 0 : .5); s.hoja.rotation.y = cabina ? 1.45 : 0;
  if (cabina) toast('Piloto automático'); else { toast('Vuelo ' + (100 + EMBARQUES.indexOf(EMBARQUES.reduce((a, b) => Math.abs(b - c.x) < Math.abs(a - c.x) ? b : a)) * 7) + '\n' + c.pasaje + ' pasajeros a bordo'); if (AV.gente.length) bubble(AV.gente[AV.gente.length - 2], pick(FRASES_AV.hola), 'calido'); }
}
function saleAvion() {
  const c = AV.c, aire = volando(c); for (const k of cops) if (k.room === AV.sala) { k.room = null; k.wait = rand(.8, 2); k.x = P.back.x; k.z = P.back.z + rand(1, 3); } vaciaAv(); P.inside = null; AV.c = null; Snd.engine(-1);
  if (aire) { P.car = c; c.driver = 'player'; exitCar(false); return; } c.driver = null; const q = TERMI.pasarelas.find(q => Math.hypot(c.x - EMBARQUES[q.k], c.z + 235) < 5);
  if (q) { P.x = q.x; P.z = q.z + .3; P.y = P.suelo = soporte(q.x, q.z, 5); P.a = 0; } else { P.x = c.x - Math.cos(c.a) * 4.5 + Math.sin(c.a) * 13; P.z = c.z + Math.sin(c.a) * 4.5 + Math.cos(c.a) * 13; P.y = P.suelo = soporte(P.x, P.z, c.y + .5); P.a = c.a; } cambia.camYaw(P.a);
}
/* ---------- tomar el avión ---------- */
function cundeAv(t) { if (AV.panico) return; AV.panico = 1; for (const p of AV.gente) if (Math.random() < .3) bubble(p, pick(FRASES_AV.panico), 'miedo'); toast(t); crime(Math.max(0, 54 - heat)); }
function abreAv() {
  AV.abierta = true; Snd.metro('puerta'); cundeAv('¡Has tomado la cabina!'); AV.pilotos.forEach((p, i) => { p.sitio = null; p.posa = 'manos'; p.va = { x: OX_AV + (i ? .25 : -.55), z: i ? -8.9 : -9 }; bubble(p, pick(FRASES_AV.piloto), 'miedo'); });
}
function tomaMandos() {
  const c = AV.c, nuevo = VUELO.c !== c; vaciaAv(); P.inside = null; AV.c = null; P.x = c.x; P.z = c.z; c.driver = null; c.tripula = 0; enterCar(c); if (nuevo) Object.assign(VUELO, { c, t: 0, paso: 0, dice: 6, aire: 0 });
  if (!volando(c) && Math.abs(c.z + 235) < 6 && c.x > TERMI.X0 && c.x < TERMI.X1) { c.remolque = 8.4; toast('Saliendo de la puerta…\nAcelera para cortar el remolque'); } cambia.camYaw(c.a);
}
function contextoAv() {
  const x = P.x - OX_AV, z = P.z, aire = volando(AV.c), arma = armed(); if (P.stun > 0) return null;
  if (z < -11.7) return { label: 'Tomar los mandos', run: tomaMandos };
  if (!AV.abierta && z < -10.5 && Math.abs(x) < 1) return arma ? { label: 'Que abran la cabina', run: abreAv } : { label: AV.fuerza ? 'Sigue empujando' : 'Forzar la cabina', run() { AV.fuerza += .26; Snd.punch(); P.golpeo = P.golpeoT = .42; if (AV.fuerza > .3) cundeAv('¡La tripulación pide ayuda!'); if (AV.fuerza >= 1) abreAv(); } };
  if (z > -10.9 && z < -8.9 && x < .2) return { label: aire ? 'Saltar en paracaídas' : 'Salir del avión', run: saleAvion };
  const p = AV.gente.filter(p => !p.down && peds.includes(p)).sort((a, b) => dist(a, P) - dist(b, P))[0]; if (p && dist(p, P) < 1.5) return { label: 'Hablar', run() { bubble(p, pick(AV.panico ? FRASES_AV.panico : p.sitio ? FRASES_AV.pasaje : FRASES_AV.tripulacion), AV.panico ? 'miedo' : 'calido'); } };
  return null;
}
aporta('acción en la calle', () => { if (P.car || P.air || P.y < 3.6) return null; const q = pasarela(), c = q && avionEn(q); return c ? { label: 'Subir al avión', run: () => entraAvion(c) } : null; });
aporta('acción a bordo', () => {
  const c = P.car; if (!c || c.type !== 'reactor' || c.remolque > 0) return null; if (volando(c)) return { label: 'Ir a la cabina', run() { P.car = null; Snd.music(false); entraAvion(c, true); } };
  return c.pasaje && Math.abs(c.v) < 2 ? { label: 'Soltar al pasaje', run() { c.pasaje = 0; cambia.heat(Math.max(0, heat - 35)); radioT('gracias'); } } : null;
});
/* ---------- el vuelo: remolque, radio, pasaje y cazas ---------- */
function radioT(k) { const t = TORRE[k]; avisa('rótulo', 'Torre', t); Snd.metro('aviso'); setTimeout(() => { if (P.car || dentroAv()) Voz.di('megafonia', t, 'metro'); }, 500); }
escucha('rótulo', (quien, txt, voz) => { if (voz) Voz.di(voz, txt, 'cine'); $('sub').textContent = ''; const b = document.createElement('b'); b.textContent = quien + ': '; b.style.color = '#ffd166'; $('sub').append(b, txt); avisa('subtítulo', 3 + txt.length * .05); });
function piloto(c, dt) {      // piloto automático: círculos amplios frente a la costa, por encima de las torres
  const X = -1230, Z = -360, R = 210, a = Math.atan2(c.x - X, c.z - Z), d = Math.hypot(c.x - X, c.z - Z), rumbo = a + Math.PI / 2 + clamp((R - d) / 160, -1, 1) * -.9, g = angDiff(rumbo, c.a);
  c.v += (52 - c.v) * dt * .5; c.a += clamp(g, -.35, .35) * dt; c.roll += (clamp(-g, -.5, .5) - c.roll) * dt; c.y += clamp(285 - c.y, -8, 9) * dt; c.pitch = 0; c.mesh.rotation.x = 0; c.mesh.rotation.z = (c.roll || 0) * .9;
}
function cazas(c, dt) {
  const V = VUELO, huye = V.paso < 4 || !c || !wanted || !volando(c); if (!huye && !V.cazas.length && !V.sinCazas) for (const s of [-1, 1]) { const k = spawnCar('caza', c.x + s * 90 - Math.sin(c.a) * 170, c.z - Math.cos(c.a) * 170, c.a); Object.assign(k, { driver: 'escolta', lado: s, y: c.y + 25, v: 0, va: c.a }); V.cazas.push(k); }
  for (const k of [...V.cazas]) {
    if (!cars.includes(k) || k.dead) { V.cazas.splice(V.cazas.indexOf(k), 1); V.sinCazas = 20; continue; }
    if (huye) { k.ido = (k.ido || 0) + dt; k.x += Math.sin(k.a) * 85 * dt; k.z += Math.cos(k.a) * 85 * dt; k.y += 22 * dt; k.mesh.rotation.x = -.3; if (k.ido > 6) { removeCar(k); V.cazas.splice(V.cazas.indexOf(k), 1); } continue; }
    const tx = c.x + Math.cos(c.a) * 21 * k.lado - Math.sin(c.a) * 16, tz = c.z - Math.sin(c.a) * 21 * k.lado - Math.cos(c.a) * 16, d = Math.hypot(tx - k.x, tz - k.z), v = Math.min(95, d * 1.6), f = Math.min(1, dt * 2.4); k.x += (tx - k.x) / (d || 1) * v * dt; k.z += (tz - k.z) / (d || 1) * v * dt; k.y += (c.y + 4 - k.y) * Math.min(1, dt * 1.4); const g = angDiff(d > 40 ? Math.atan2(tx - k.x, tz - k.z) : c.a, k.a); k.a += g * f; k.v = 0; k.mesh.rotation.x = -(c.pitch || 0) * .7; k.mesh.rotation.z = clamp(-g * 1.6, -1, 1) + (c.roll || 0) * .8;
    if (k.mesh.userData.burner) k.mesh.userData.burner.visible = true;
  }
  if (V.sinCazas) V.sinCazas = Math.max(0, V.sinCazas - dt); if (V.paso > 5 && !huye && (V.tiro -= dt) <= 0) { V.tiro = rand(.7, 1.5); const k = pick(V.cazas); if (k && dist(k, c) < 60) { Snd.shot(); for (let i = 0; i < 3; i++) tracer({ x: k.x, y: k.y + .6, z: k.z }, { x: c.x + rand(-3, 3), y: c.y + 4 + rand(-2, 2), z: c.z + rand(-7, 7) }); if (Math.random() < .5) damageCar(c, 15); } }
}
function vueloAv(dt) {
  const V = VUELO, c = V.c; if (!c) return; if (!cars.includes(c) || c.dead) { V.paso = 0; cazas(null, dt); if (!V.cazas.length) V.c = null; return; } const a = P.car === c, dentro = AV.c === c; if (dentro && volando(c)) { piloto(c, dt); P.back.x = c.x; P.back.z = c.z; }
  if (c.remolque > 0) { c.remolque -= dt; if (!a || c.v > 1) c.remolque = 0; else { const k = c.remolque; c.v = 0; const v = k > .8 ? 6.5 : k * 6; c.x -= Math.sin(c.a) * v * dt; c.z -= Math.cos(c.a) * v * dt; if (k < 5.6 && k > .6) c.a -= .31 * dt; if (k - dt <= 0) toast('Todo tuyo. A la pista y a fondo'); } }
  if (!a && !dentro) { cazas(null, dt); if (!V.cazas.length) V.c = null; return; } V.t += dt; const aire = volando(c); V.aire = aire ? V.aire + dt : 0;
  if (c.pasaje) { const dice = (n, k) => { if (V.paso === n) { V.paso++; radioT(k); return true; } }; if (V.t > 3) dice(0, 'quieto'); if (aire && V.paso < 2) { V.paso = 1; dice(1, 'vuelve'); cambia.heat(Math.max(heat, 76)); crime(1); } if (V.aire > 16) dice(2, 'cazas'); if (V.paso === 3 && V.aire > 21) V.paso = 4; if (V.aire > 40) dice(4, 'aviso'); if (V.paso === 5 && V.aire > 58) { V.paso = 6; radioT('fuego'); } if (aire) cambia.hidden(0); }
  cazas(c, dt);
  if (a && c.pasaje && (V.dice -= dt) <= 0 && aire) { const k = Math.abs(c.roll || 0) > .75 ? 'gira' : (c.pitch || 0) < -.3 ? 'baja' : V.paso > 5 ? 'panico' : 'pasaje_aire'; V.dice = rand(8, 13); avisa('rótulo', 'Pasaje', pick(FRASES_AV[k])); }
}
escucha('vida', dt => {
  if (AV.c && !dentroAv()) { if (AV.c.driver === 'auto') AV.c.driver = null; vaciaAv(); AV.c = null; }
  if (dentroAv()) {
    const s = AV.sala, h = s.hoja, noche = gfx.night, y = volando(AV.c); s.tope.x0 = AV.abierta ? 1e6 : OX_AV - .44; s.tope.x1 = AV.abierta ? 1e6 : OX_AV + .44; h.rotation.y += ((AV.abierta ? 1.45 : 0) - h.rotation.y) * Math.min(1, dt * 5); s.cielo.color.setRGB(.07 + .72 * (1 - noche), .1 + .76 * (1 - noche), .2 + .76 * (1 - noche)); s.suelo.visible = !y; if (y) Snd.engine(30, 'caza');
    if (S.weapon !== 'punos' && armed() && P.aimT > 0 && !AV.panico) cundeAv('¡Pánico a bordo!'); if (AV.panico && Math.random() < dt * .5) { const p = pick(AV.gente); if (p && !p.down) bubble(p, pick(FRASES_AV.panico), 'miedo'); }
  }
  vueloAv(dt);
});
