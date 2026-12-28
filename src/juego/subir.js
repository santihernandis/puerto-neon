/* Subir y bajar de un vehículo paso a paso: ir hasta la puerta, abrirla, sacar a quien conduce tras un forcejeo, sentarse y dejar que se cierre.
   Mientras dura, P.ocio lleva el mando. enterCar (jugador.js) sigue siendo inmediato: lo usan las misiones y las partidas guardadas. */
import { angDiff, clamp, dist, pick, rand } from '../nucleo/utiles.js';
import { avisa, crime, escucha, exitCar, hurt, maybeCrime, toast } from '../nucleo/eventos.js';
import { P, T, armed, cars, input, peds } from '../nucleo/estado.js';
import { scene } from '../motor/escena.js';
import { groundH } from '../mundo/world.js';
import { animatePerson, desdeCadera } from '../personajes/persona.js';
import { Snd } from '../motor/audio.js';
import { dentroCoche, medidas } from '../vehiculos/cajas.js';
import { abre, cierra, conPuertas, delCoche } from '../vehiculos/puertas.js';
import { asusta } from '../vehiculos/conductores.js';
import { collide } from '../motor/colisiones.js';
import { particle } from '../motor/efectos.js';
import { remata } from '../personajes/cuerpo.js';
import { paraCaer } from '../personajes/coreografia.js';
import { PED_COLORS, makeNPC } from '../personajes/peatones.js';
import { makeCop } from './policia.js';
import { holdWeapon } from './combate.js';
import { enterCar } from './jugador.js';
import { ACTO, acabaActo, empiezaActo, representa, sitioActo } from './robo.js';
import { derriba } from '../personajes/caida.js';
import { updateHead } from '../personajes/rostro.js';
import { act, bubble, dice, genio, huir } from '../personajes/gestos.js';
const ASALTO = { on: false, f: '', t: 0, c: null, lado: 1, k: null }, suaviza = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, mez = (a, b, k) => a + (b - a) * k;
const AGUANTE = { miedoso: .55, simpatico: .8, borde: 1.05, chulo: 1.6, valiente: 1.5 }, QUEJAS = ['¡Eh, eh! ¿Qué haces?', '¡Que es mío!', '¡Suelta la puerta!', '¡Que aún lo estoy pagando!', '¡El cinturón, espera, el cinturón!'];
// un punto del coche (a la izquierda, hacia delante) en el suelo del mundo
const punto = (c, l, f) => ({ x: c.x + Math.cos(c.a) * l + Math.sin(c.a) * f, z: c.z - Math.sin(c.a) * l + Math.cos(c.a) * f }), local = (c, o) => { const x = o.x - c.x, z = o.z - c.z; return [x * Math.cos(c.a) - z * Math.sin(c.a), x * Math.sin(c.a) + z * Math.cos(c.a)]; };
const asiento = c => c.type === 'moto' ? [0, .1, -.38] : [.3, .08, 0], sitioPuerta = c => sitioActo(c);
const cabeEn = (c, lado) => { const [w, f] = sitioPuerta(c), p = punto(c, lado * (w + .2), f); return !collide({ x: p.x, z: p.z }, .4, c.y) && !cars.some(o => o !== c && dentroCoche(o, p.x, p.z, .25)); };

// mientras dura el forcejeo las lunas se aclaran, para que se vea lo que pasa dentro
const CLARAS = new Map();
const PUESTAS = new WeakMap();      // fuera de userData: allí solo puede haber datos que se puedan copiar
function lunas(c, claras) {
  const u = c.mesh.userData, puestas = PUESTAS.get(c); if (!u.glass || u.hecho || claras === !!puestas) return;      // en los coches hechos, las lunas las aclara la puerta (puertas.js)
  let par = puestas; if (claras) { const de = u.glass.material; let a = CLARAS.get(de); if (!a) { const datos = de.userData; de.userData = {}; a = de.clone(); de.userData = datos; a.userData.mate = datos.mate; a.transparent = true; a.opacity = .26; a.depthWrite = false; CLARAS.set(de, a); } par = [de, a]; PUESTAS.set(c, par); }
  const [de, a] = par, x = claras ? de : a, y = claras ? a : de; c.mesh.traverse(m => { if (m.material === x) m.material = y; }); if (!claras) PUESTAS.delete(c);
}

/* ---------- posturas ---------- */
// al volante de algo sin puerta: solo hace falta como postura de partida
function enAsiento(m, c, l, dt) {
  m.visible = true; m.position.copy(delCoche(c, ...l)); m.rotation.set(c.mesh.rotation.x, c.a, c.mesh.rotation.z, 'YXZ'); animatePerson(m, T, 0, false); const u = m.userData;
  u.legL.rotation.x = u.legR.rotation.x = -1.45; u.kneeL.rotation.x = u.kneeR.rotation.x = 1.3; u.torso.rotation.x = -.1; u.armL.rotation.x = u.armR.rotation.x = -1; u.elbL.rotation.x = u.elbR.rotation.x = -.45; desdeCadera(u);
}
function dePie(dt, v, echa = 0) {      // quien juega, de camino a la puerta
  const m = P.mesh; m.visible = true; m.position.set(P.x, groundH(P.x, P.z) + P.y, P.z); m.rotation.set(-echa, P.a, 0, 'YXZ'); animatePerson(m, T, v, false);      // al frenar, el cuerpo se echa atrás
  holdWeapon(true); if (P.gun) P.gun.visible = false; P.manosLibres = true; remata(m, dt, P, false); updateHead(m, 1, 'neutro', null, dt);
}
const mira = (o, dt) => { P.a += angDiff(Math.atan2(o.x - P.x, o.z - P.z), P.a) * Math.min(1, dt * 14); };

/* ---------- subir ---------- */
function acabaSubir(ok) {
  const { c, k } = ASALTO; if (ASALTO.guion) acabaActo(); ASALTO.guion = false; if (c) lunas(c, false); ASALTO.on = false; if (P.ocio === pasoSubir) P.ocio = null; P.manosLibres = false; if (P.gun) P.gun.visible = true; ASALTO.k = null; if (!c) return;
  if (k) { scene.remove(k.mesh); if (c.type === 'moto') { c.rider = k.mesh; scene.add(k.mesh); } } c.atraco = false;
  if (ok) { c.driver = null; enterCar(c); return; } cierra(c, ASALTO.lado); if (cars.includes(c)) asusta(c);
}
function subeA(c) {
  if (P.ocio || P.car || P.dead || P.stun > 0 || !c) return; if (Math.abs(c.v) > 9) { toast('Va demasiado rápido'); return; }
  const hay = c.driver === 'npc' || c.driver === 'cop'; if (c.caja) return enterCar(c);      // volcado: se entra como se pueda
  const [l] = local(c, P), cerca = l > 0 ? 1 : -1; let lado = hay ? 1 : cerca; if (!cabeEn(c, lado)) lado = cabeEn(c, -lado) ? -lado : cerca;
  Object.assign(ASALTO, { on: true, vel: Math.hypot(P.vx || 0, P.vz || 0) || (P.speed || 0), frena: 0, c, hay, cop: c.driver === 'cop', lado, f: 'anda', t: 0, k: null, quita: 0, dura: 0, guion: false }); if (hay) { c.atraco = true; c.chase = null; } P.run = false; P.vx = P.vz = 0; P.aimT = 0; P.ocio = pasoSubir;
}
const fase = f => { ASALTO.f = f; ASALTO.t = 0; };
function pasoSubir(dt) {
  const s = ASALTO, c = s.c; s.t += dt; if (P.stun > 0 || P.dead || !cars.includes(c) || c.dead || c.burn || dist(c, P) > 10) { acabaSubir(false); return false; }
  if (s.hay) c.v -= clamp(c.v, -22 * dt, 22 * dt); const [w, f] = sitioPuerta(c), H = punto(c, s.lado * w, f);
  s.quita = Math.hypot(input.x, input.y) > .6 && (s.f === 'anda' || s.f === 'abre') ? s.quita + dt : 0; if (s.quita > .4) { acabaSubir(false); return false; }      // si te vas, se cancela
  if (s.f === 'anda') {
    // por fuera del coche: si estás al otro lado, se rodea por la esquina más cercana
    const [l, z] = local(c, P), [mw, ml] = medidas(c); let t = H; if (l * s.lado < mw + .15 && Math.abs(z) < ml + .5) t = punto(c, l + Math.sign(l || 1) * .3, (z > 0 ? 1 : -1) * (ml + .8)); else if (l * s.lado < mw + .15) t = punto(c, s.lado * (mw + .7), Math.sign(z) * (ml + .75));
    const d = dist(P, t), quiere = Math.min(5.2, t === H ? Math.sqrt(1.7 + 9.5 * Math.max(0, d - .3)) : 5.2), v0 = s.vel, v = s.vel = v0 + clamp(quiere - v0, -9 * dt, 11 * dt); s.frena += ((v0 - v) / Math.max(dt, .001) - s.frena) * Math.min(1, dt * 8); mira(t, dt); P.x += (t.x - P.x) / (d || 1) * Math.min(d, v * dt); P.z += (t.z - P.z) / (d || 1) * Math.min(d, v * dt); collide(P, .3, P.y); P.speed = v; dePie(dt, v, clamp(s.frena * .022, -.1, .19));
    if (t === H && d < .3 && Math.abs(c.v) < 1 || s.t > 3.2) return conGuion(); return true;
  }
  if (representa(dt)) { const t = ACTO.t, M = ACTO.M; s.f = t < M.grito ? 'abre' : !s.hay ? 'mete' : M.golpe && t < M.golpe + .46 ? 'cabezazo' : t < M.suelta ? 'forcejeo' : t < M.suelta + .4 ? 'aparta' : 'mete'; return true; } acabaSubir(true); return true;
}
// ya en la puerta: a partir de aquí manda el guion (robo.js)
function conGuion() {
  const s = ASALTO, c = s.c, moto = c.type === 'moto', puertas = conPuertas(c); s.f = 'abre'; s.guion = true; if (s.hay) { sacaMuneco(!moto && !puertas); lunas(c, true); }
  const pita = () => { Snd.punch(); Snd.horn(); setTimeout(() => ACTO.on && Snd.horn(), 260); c.bv = (c.bv || 0) + .9 * s.lado; };
  empiezaActo(puertas ? s.hay ? 'robo' : 'vacio' : s.hay ? 'moto' : moto ? 'motoVacia' : 'monta', c, s.lado, s.k && s.k.mesh, { aguante: s.hay ? Math.max(.85, s.dura > 1 ? s.dura * 1.5 : s.dura) : 1, avisos: { grito() { if (s.k) bubble(s.k, s.cop ? '¡Alto! ¡Suelte el vehículo!' : pick(QUEJAS), 'miedo'); }, golpe: pita, suelta: expulsa } });
  return representa(.001);
}
// la persona que iba al volante, ahora a la vista
function sacaMuneco(sienta) {
  const s = ASALTO, c = s.c, k = s.k = s.cop ? makeNPC(c.x, c.z, '#1c2f66', '#111') : makeNPC(c.x, c.z, pick(PED_COLORS), '#333'); if (c.rider) { scene.remove(k.mesh); k.mesh = c.rider; c.rider = null; } if (c.ai && c.ai.gen) { genio(k); k.gen = c.ai.gen; } genio(k); s.dura = s.cop ? 1.3 : AGUANTE[k.gen] * (armed() ? .7 : 1) * (c.type === 'moto' ? .6 : 1); if (sienta) { enAsiento(k.mesh, c, asiento(c), .016); k.x = k.mesh.position.x; k.z = k.mesh.position.z; }
  if (s.cop) crime(30); else maybeCrime(14, .22);
}
function expulsa() {      // al suelo, y que se levante cuando pueda
  const s = ASALTO, c = s.c; let k = s.k; if (!k) return; s.k = null; c.driver = null; c.ai = null; lunas(c, false); const X = Math.cos(c.a) * s.lado, Z = -Math.sin(c.a) * s.lado, atras = 3, fuera = .5, imp = { x: X * fuera - Math.sin(c.a) * atras, y: .3, z: Z * fuera - Math.cos(c.a) * atras, kind: 'shot' }; Snd.punch(); paraCaer(k.mesh);
  if (s.cop) { const m = k.mesh; k = makeCop(k.x, k.z, null); copiaPose(k.mesh, m); scene.remove(m); derriba(k, imp, q => { q.cool = 1; }); return; }
  k.x = k.mesh.position.x; k.z = k.mesh.position.z; peds.push(k); avisa('suceso', 'roboCoche', c.x, c.z, { victima: k }); derriba(k, imp, q => { if (!armed() && /chulo|valiente/.test(q.gen) && dist(q, P) < 14) act(q, 'encara', 5, { luego: () => dice(q, 'paz') }); else huir(q, true); });
}
const copiaPose = (a, b) => { a.position.copy(b.position); a.quaternion.copy(b.quaternion); for (const k of ['legL', 'legR', 'kneeL', 'kneeR', 'armL', 'armR', 'elbL', 'elbR', 'torso']) { a.userData[k].position.copy(b.userData[k].position); a.userData[k].quaternion.copy(b.userData[k].quaternion); } };

// si algo se lo salta (una misión, cambiar de personaje), no queda nadie a medio sacar
escucha('vida', () => { if (ASALTO.on && P.ocio !== pasoSubir) acabaSubir(false); else if (ACTO.on && !P.ocio) acabaActo(); });

/* ---------- bajar ---------- */
escucha('ha bajado', (c, l) => {      // la posición ya es la definitiva: esto solo es el gesto
  if (P.ocio || !P.mesh || c.caja || c.t.air || c.t.big || c.type === 'lancha' || Math.abs(c.v) > 7) return; const lado = Math.sign(l), fin = { x: P.x, z: P.z };
  if (conPuertas(c)) { const h = sitioActo(c), q = punto(c, lado * (h[0] + .1), h[1] + .16); if (cabeEn(c, lado) && Math.hypot(q.x - fin.x, q.z - fin.z) < 2) { fin.x = P.x = q.x; fin.z = P.z = q.z; } empiezaActo('baja', c, lado, null, { fin }); P.ocio = dt => { if (P.dead || P.stun > 0 || Math.abs(c.v) > 4 || !cars.includes(c)) { acabaActo(); return false; } if (representa(dt)) return true; P.x = fin.x; P.z = fin.z; cierra(c, lado); return false; }; P.ocio(.001); return; }
  empiezaActo('desmonta', c, lado, null, { fin }); P.ocio = dt => { if (P.dead || P.stun > 0 || Math.abs(c.v) > 4 || !cars.includes(c)) { acabaActo(); return false; } if (representa(dt)) return true; P.x = fin.x; P.z = fin.z; return false; }; P.ocio(.001);
});
// tirarse en marcha: sales con la velocidad del coche, ruedas por el asfalto y cuesta levantarse
escucha('ha saltado', (c, l, vel) => {
  if (!P.mesh || P.dead) return; const lado = Math.sign(l) || 1, f = Math.sign(vel); let vx = Math.sin(c.a) * vel * .8 + Math.cos(c.a) * lado * 2.6, vz = Math.cos(c.a) * vel * .8 - Math.sin(c.a) * lado * 2.6, t = 0, giro = 0, arriba = 0, roce = 0;
  const rumbo = c.a + (f < 0 ? Math.PI : 0); abre(c, Math.sign(l) || 1); P.run = false; P.vx = P.vz = 0; Snd.punch(); hurt(Math.round(Math.min(60, 2 + Math.abs(vel) * 1.1)), { x: vx, y: 2, z: vz, kind: 'blast' }); if (P.dead) return; toast('¡Te has tirado en marcha!');
  P.ocio = dt => {
    t += dt; if (P.dead) return false; const m = P.mesh, u = m.userData; if (P.gun) P.gun.visible = false; m.visible = true; const v = Math.hypot(vx, vz);
    if (!arriba) {
      // vuelo corto y luego roce con el suelo, que frena mucho
      const frena = Math.max(0, v - (t < .28 ? 2 : 11) * dt); vx *= frena / (v || 1); vz *= frena / (v || 1); P.x += vx * dt; P.z += vz * dt; const antes = { x: P.x, z: P.z }; collide(P, .45, P.y); if (Math.hypot(P.x - antes.x, P.z - antes.z) > .05) { if (v > 7) { hurt(Math.round(v)); Snd.crash(.25); } vx *= .2; vz *= .2; }
      giro += frena * dt * 1.7; const vuelo = Math.max(0, 1 - t / .28), a = rumbo + Math.PI / 2 * lado, y = groundH(P.x, P.z) + .2 + .55 * vuelo;
      m.position.set(P.x + Math.sin(a) * .85, y, P.z + Math.cos(a) * .85); m.rotation.set(-Math.PI / 2 * (1 - vuelo * .7), a, 0, 'YXZ'); m.rotateY(-giro * lado); animatePerson(m, T, 0, false);
      const s = Math.sin(t * 17) * Math.min(1, frena / 8); u.armL.rotation.x = -1.6 + s; u.armR.rotation.x = -.6 - s; u.elbL.rotation.x = u.elbR.rotation.x = -.9; u.legL.rotation.x = -.6 + s * .5; u.legR.rotation.x = .2 - s * .5; u.kneeL.rotation.x = 1.1; u.kneeR.rotation.x = .7; u.torso.rotation.x = .3; desdeCadera(u);
      if ((roce -= dt) <= 0 && frena > 3 && t > .25) { roce = .07; particle(P.x, groundH(P.x, P.z) + .15, P.z, '#8f8a80', rand(.12, .24), rand(-1, 1), rand(.4, 1.4), rand(-1, 1), .5, 0); }
      if (t > .5 && frena < .4) { arriba = t; P.a = rumbo; } P.speed = 0; return true;
    }
    const q = 1 - suaviza((t - arriba) / 1.25), d = Math.sin(Math.min(1, q * 1.3) * Math.PI); m.position.set(P.x, groundH(P.x, P.z) + .16 * q, P.z); m.rotation.set(-Math.PI / 2 * q, P.a, 0, 'YXZ'); animatePerson(m, T, 0, false);
    u.legL.rotation.x = -1.1 * d; u.kneeL.rotation.x = 1.7 * d; u.legR.rotation.x = -.5 * d; u.kneeR.rotation.x = 1.1 * d; u.armR.rotation.x = .9 * d; u.armL.rotation.x = -.7 * d; u.elbL.rotation.x = -1.1 * d; u.torso.rotation.x = .35 * d; desdeCadera(u); P.speed = 0;
    if (q > .001) return true; if (P.gun) P.gun.visible = true; m.rotation.set(0, P.a, 0); return false;
  };
});
// alguien tira de ti desde fuera
escucha('te sacan', p => {
  const c = P.car; if (!c) return; c.v = 0; const [l] = local(c, p), lado = l > 0 ? 1 : -1; abre(c, lado); exitCar(true); const q = punto(c, lado * (medidas(c)[0] + 1.2), .1); P.x = q.x; P.z = q.z; collide(P, .55, 0); P.a = Math.atan2(c.x - P.x, c.z - P.z); P.stun = 1.2; Snd.punch(); hurt(6); const d = dist(p, P); if (d < 1.3) { p.x += Math.cos(c.a) * lado * 1.1; p.z -= Math.sin(c.a) * lado * 1.1; } if (!P.dead) toast('¡Te ha sacado del coche!');
});

export { ASALTO, subeA };
