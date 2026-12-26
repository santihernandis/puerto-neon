/* Conducir y mover cualquier vehículo, con sus choques. */
import { clamp, dist, pick, rand } from '../nucleo/utiles.js';
import { avisa, stunt } from '../nucleo/eventos.js';
import { P, S, T, cars, input, moon, wanted } from '../nucleo/estado.js';
import { desnivel, pendiente } from '../motor/relieve.js';
import { Q, gfx } from '../motor/gfx.js';
import { groundH } from '../mundo/world.js';
import { MAT_PILOTO, isAir } from './modelos.js';
import { WORLD } from '../mundo/madrid.js';
import { enMar } from '../mundo/relieve.js';
import { rampH } from '../mundo/mapa2.js';
import { giraRotores } from './modelos_helicopteros.js';
import { Snd } from '../motor/audio.js';
import { medidas, solape } from './cajas.js';
import { puertasCoche } from './puertas.js';
import { aplasta, choque, dent, golpe } from './choques.js';
import { muelles } from './suspension.js';
import { conduce, dinamica, empujon, inclina, mece } from './dinamica.js';
import { collide, pisaTejado, soporte } from '../motor/colisiones.js';
import { burst, particle } from '../motor/efectos.js';
import { escondido } from '../motor/oclusion.js';
import { fallOff, poseRider, removeCar, throwRider } from './vehiculos.js';
import { esLejano } from './lejanos.js';
import { damageCar, explode } from './danos.js';
import { drivePlane, wreck } from './aviones.js';
import { OUT, knock } from '../personajes/peatones.js';
/* caja de cambios automática: en cada cambio se corta un instante el empuje, y cada marcha tira más a medio régimen */
const CAMBIOS = [0, .15, .3, .48, .7, 1.2];
function marchas(c, gas, dt) {
  if (c.t.big || c.type === 'lancha') return 1; const k = Math.max(0, c.v) / c.t.max; let m = c.marcha || 1; c.corte = Math.max(0, (c.corte || 0) - dt);
  if (m < 5 && k > CAMBIOS[m] && gas) { m++; c.corte = .16; } else if (m > 1 && k < CAMBIOS[m - 1] * .78) m--; c.marcha = m;
  const r = clamp((k - CAMBIOS[m - 1] * .7) / (Math.min(1, CAMBIOS[m]) - CAMBIOS[m - 1] * .7), 0, 1); c.rpm = (c.rpm || .1) + ((gas ? .22 + .78 * r : .12 + .55 * r) - (c.rpm || .1)) * Math.min(1, dt * 9);
  if (gas && c.v < 4 && c.v > -.5 && c.t.acc > 13 && !c.corte && Math.random() < .5) for (const s of [-.75, .75]) particle(c.x - Math.sin(c.a) * 1.4 + Math.cos(c.a) * s, .15, c.z - Math.cos(c.a) * 1.4 - Math.sin(c.a) * s, '#d8d6d2', rand(.2, .45), 0, .8, 0, .45);      // patinan las ruedas al salir
  return c.corte ? .2 : 1 + .22 * Math.sin(r * 3.1);
}
function driveCar(c, dt) {
  const t = c.t, sick = c.ko ? .22 : c.burn ? .55 : 1;
  avisa('gatillo', c, dt);
  if (t.plane) drivePlane(c, dt);
  else if (t.heli) {
    const up = input.a ? 1 : input.b ? -1 : 0;
    const b = soporte(c.x, c.z, c.y, .9); c.y = clamp(c.y + up * 14 * dt, b, 330);
    const air = c.y > b + .5;
    c.v += clamp((air ? -input.y * t.max : 0) - c.v, -t.acc * dt, t.acc * dt);
    if (air) c.a -= input.x * t.turn * dt;
    giraRotores(c.mesh, dt);
    c.mesh.rotation.x = c.v * .006;
  } else if (c.caja) mece(c, input.x);      // volcado: solo se puede balancear
  else if (c.airT > .12) {
    c.a -= input.x * .8 * dt;     // en pleno salto apenas se gobierna
  } else {
    const gas = input.a ? 1 : input.y < -.55 ? 1 : 0, brake = input.b ? 1 : input.y > .6 ? 1 : 0;
    const caja = marchas(c, gas, dt);
    if (gas) c.v += (c.v < 0 ? 30 : t.acc * caja * (S.hero ? 1.2 : 1) * (1 - Math.max(0, c.v) / (t.max * sick) * .75)) * dt;
    else if (brake) c.v -= (c.v > 0 ? 34 : t.acc * .7) * dt;
    else c.v -= c.v * .7 * dt;
    c.v = c.v > t.max * sick ? Math.max(t.max * sick, c.v - 26 * dt) : Math.max(c.v, -10);
    const hand = input.c && c.type !== 'lancha';
    if (hand) c.v -= c.v * 1.3 * dt;
    if (Math.abs(c.v) > .6 && c.type !== 'lancha') c.v -= clamp(pendiente(c.x, c.z, Math.sin(c.a), Math.cos(c.a), 2), -.5, .5) * 9.8 * dt;      // cuesta arriba cuesta; cuesta abajo se lanza
    conduce(c, dt, clamp(input.x + (c.tira || 0) * Math.min(1, Math.abs(c.v) / 12), -1, 1), hand); if (c.type === 'moto' && Math.abs(c.vs) > 11) return fallOff(Math.abs(c.v));      // si la moto se va de lado, al suelo
    if (c.type === 'lancha') {
      c.mesh.rotation.x = -Math.abs(c.v) * .004;
      if (Math.abs(c.v) > 6) particle(c.x - Math.sin(c.a) * 3.5, .1, c.z - Math.cos(c.a) * 3.5, '#eaffff', .6, rand(-2, 2), 2, rand(-2, 2), .5, 6);
    }
  }
}

function moveCar(c, dt) {
  if (c.dead) { c.dead -= dt; if (c.dead <= 0) removeCar(c); else if (Math.random() < .15) particle(c.x, 2, c.z, '#444', rand(.5, 1.1), 0, 3, 0, 1.2); return; }
  if (c.burn) { c.burn -= dt; particle(c.x + rand(-.8, .8), c.y + 1.6, c.z + rand(-.8, .8), pick(['#ff5400', '#ffbd00', '#444']), rand(.3, .8), 0, 4, 0, .5); if (c.burn <= 0) { explode(c); return; } }
  else if (c.hp < c.t.hp * .4 && Math.random() < (c.ko ? .35 : .15)) particle(c.x + Math.sin(c.a) * 1.8, c.y + 1.5, c.z + Math.cos(c.a) * 1.8, '#888', rand(.3, .7), 0, 3, 0, .8);
  if (!c.driver && !c.ai) { c.v -= c.v * (c.suelto ? .55 : 2) * dt; if (c.suelto && Math.abs(c.v) < 1) c.suelto = 0;      // sin nadie, pero lanzado, sigue rodando un trecho
   if (isAir(c) && c.y > 0) { const b = soporte(c.x, c.z, c.y, .9), hi = c.y - b > 5; c.vy = Math.max(-26, (c.vy || 0) - 12 * dt); c.y = Math.max(b, c.y + c.vy * dt); if (c.y <= b) { if (hi || c.vy < -9) wreck(c); c.vy = 0; } } }
  const ox = c.x, oz = c.z; dinamica(c, dt);
  if (c.kx || c.kz) { c.x += c.kx * dt; c.z += c.kz * dt; const q = Math.exp(-4 * dt); c.kx *= q; c.kz *= q; if (Math.abs(c.kx) + Math.abs(c.kz) < .1) c.kx = c.kz = 0; } if (c.giro) { c.a += c.giro * dt; c.giro *= Math.exp(-5 * dt); if (Math.abs(c.giro) < .02) c.giro = 0; }
  const hv = c.t.plane ? c.v * Math.cos(c.pitch || 0) : c.v; c.x += Math.sin(c.a) * hv * dt; c.z += Math.cos(c.a) * hv * dt;
  let hit = false;
  if (c.type === 'lancha') {
    c.x = clamp(c.x, WORLD.x0, WORLD.x1); c.z = clamp(c.z, WORLD.z0, WORLD.z1);
    if (!enMar(c.x + Math.sin(c.a) * 2.5 * Math.sign(c.v || 1), c.z + Math.cos(c.a) * 2.5 * Math.sign(c.v || 1)) || !enMar(c.x, c.z)) { c.x = ox; c.z = oz; hit = true; }
  } else {
    const m = c.t.m && medidas(c), rad = m ? m[0] + .06 : c.type === 'moto' ? .5 : c.t.air ? 2 : c.t.big ? 1.9 : 1.05, f = m ? m[1] - rad : c.type === 'moto' ? .75 : c.t.big ? 1.8 : 1.15;
    for (const off of m ? [f, 0, -f] : [f, -f]) {
      const p = { x: c.x + Math.sin(c.a) * off, z: c.z + Math.cos(c.a) * off }, px = p.x, pz = p.z;
      if (collide(p, rad, c.y + .3)) { const ex = p.x - px, ez = p.z - pz, el = Math.hypot(ex, ez) || 1; c.x += ex; c.z += ez; hit = [px - ex / el * rad, pz - ez / el * rad, ex / el, ez / el]; }
    }
    if (c.y > 1.6 && pisaTejado(c, ox, oz)) c.v *= -.2;
    c.x = clamp(c.x, WORLD.x0, WORLD.x1); c.z = clamp(c.z, WORLD.z0, WORLD.z1);
    if (!c.t.air && enMar(c.x, c.z)) { c.x = ox; c.z = oz; hit = true; }
    const dh = desnivel(ox, oz, c.x, c.z), an = Math.hypot(c.x - ox, c.z - oz); if (c.t.air && an < 20) { if (c.y > .3 || dh > an * .9 + .05) { c.y += dh; if (c.y < 0) { if (c.y < -1.2) { c.y = 0; wreck(c); } else c.y = 0; } } else if (-dh > an * .9 + .05) { c.x = ox; c.z = oz; c.v *= -.2; } }
    if (c.t.heli && c.y <= 0 && enMar(c.x, c.z)) { wreck(c); }
    if (!c.t.air) {      // rampas y saltos
      const f = Math.max(rampH(c.x, c.z), c.y > 1.6 ? soporte(c.x, c.z, c.y, .9) : 0);      // un tejado es suelo
      if (an < 8) { if (c.y > f + .06 || dh > an * .8 + .04) c.y += dh; else if (-dh > an * .9 + .04) { c.x = ox; c.z = oz; c.v *= -.3; } }      // cortados: se cae, no se sube
      if (f - c.y > 1.1) { c.x = ox; c.z = oz; c.v *= -.3; }
      else if (c.y > f + .06) { c.vy -= (moon ? 7 : 20) * dt; c.y += c.vy * dt; c.airT += dt; if (c.y <= f) { c.y = f; stunt(c, c.airT); if (c.vy < -13 && c === P.car) { Snd.crash(.3); damageCar(c, (-c.vy - 13) * 2); } c.vy = 0; c.airT = 0; } }
      else { c.vy = clamp((f - (c.fl || 0)) / dt, 0, 15); c.y = f; c.airT = 0; }
      c.fl = f; const tilt = c.airT || f ? -Math.atan2(c.vy, Math.max(6, Math.abs(c.v))) * Math.sign(c.v || 1) : 0; c.tilt = (c.tilt || 0) + (tilt - (c.tilt || 0)) * Math.min(1, dt * 9); muelles(c, dt); c.mesh.rotation.x = c.tilt - c.sp;
    }
  }
  if (hit && c.t.plane && Math.abs(c.v) > 14) { wreck(c); return; }
  if (hit) {
    if (hit !== true && c.vs) { const n = hit[2] * Math.cos(c.a) - hit[3] * Math.sin(c.a); if (c.vs * n < 0) { if (Math.abs(c.vs) > 4) empujon(c, c.vs * .8); c.vs *= -.15; } }
    // solo cuenta la velocidad con la que se entra en la pared; de refilón apenas frena
    const al = hit === true ? 1 : Math.abs(hit[2] * Math.sin(c.a) + hit[3] * Math.cos(c.a)), sp = Math.abs(c.v) * al;
    if (hit !== true && !c.t.air) dent(c, hit[0], hit[1], hit[2], hit[3], sp);
    if (sp > 9 && T - (c.golT || -9) > .25) { c.golT = T; Snd.crash(sp / 40 * clamp(1 - dist(c, P) / 60, 0, 1)); if (!c.ai) c.t.air ? damageCar(c, (sp - 9) * 1.1) : golpe(c, (sp - 9) * (c.t.big ? .2 : c === P.car ? .9 : .4)); burst(c.x, c.y + 1, c.z, ['#ffd166', '#fff'], 6, 5, .2); }
    if (c === P.car && c.type === 'moto' && sp > 17) { c.v *= -.1; fallOff(sp); }
    else if (c.t.air) c.v *= .5; else if (al > .5) c.v *= sp > 4 ? -.22 : -.05; else c.v *= 1 - al * 1.6 * Math.min(1, dt * 8);
  }
  // choques entre vehículos
  for (const o of cars) {
    if (o === c || Math.abs(o.y - c.y) > 2.5) continue;
    const s = solape(c, o); if (!s) continue; const { nx, nz } = s;
    if (c.t.big && o.flat || o.t.big && c.flat) { const q = c.flat ? o : c; q.alza = .45; continue; }      // las orugas pasan por encima de la chatarra
    const push = s.h / 2, kc = c.t.big && !o.t.big ? .15 : o.t.big && !c.t.big ? 1.85 : 1;
    c.x += nx * push * kc; c.z += nz * push * kc; o.x -= nx * push * (2 - kc); o.z -= nz * push * (2 - kc);
    if (c.t.big !== o.t.big) aplasta(c.t.big ? c : o, c.t.big ? o : c);
    if (o.flat || c.flat) continue; const v0 = Math.abs(c.v - o.v * Math.cos(c.a - o.a)), cv = c.v, ov = o.v;
    if (choque(c, o, s)) {
      for (const m of [c, o]) if (m.rider && v0 > 9) { const w = m === c ? o : c, v = w === c ? cv : ov; throwRider(m, { x: Math.sin(w.a) * v * .7, y: 3.2, z: Math.cos(w.a) * v * .7, kind: 'car' }, true); }
      if (o.ai) o.ai.stuck = 0; const mine = P.car; if (mine && (mine === c || mine === o) && mine.type === 'moto' && v0 > 17) fallOff(v0);
    }
  }
  // atropellos
  if (Math.abs(c.v) > 6 && c.y < 1.5) for (const p of OUT) {
    if (!p.down && dist(c, p) < (c.t.big ? 2.6 : 1.9)) {
      if (c === P.car) { knock(p, Math.abs(c.v) * 5, true, { x: Math.sin(c.a) * c.v * .75, y: 1.6 + Math.abs(c.v) * .13, z: Math.cos(c.a) * c.v * .75, kind: 'car' }); c.v *= .85; Snd.punch(); }
      else if (c.ai || c.driver) c.v = 0;
    }
  }
  c.mesh.position.set(c.x, c.type === 'lancha' ? Math.sin(T * 2 + c.x) * .08 - .35 : c.y + (c.t.air ? Math.max(0, groundH(c.x, c.z)) : 0), c.z);
  if (c.alzaY || c.alza) { c.alzaY = (c.alzaY || 0) + ((c.alza || 0) - (c.alzaY || 0)) * Math.min(1, dt * 8); c.mesh.position.y += c.alzaY; c.alza = 0; if (c.alzaY < .01) c.alzaY = 0; }
  if (c.sy) c.mesh.position.y += Math.max(-.05, c.sy);
  c.mesh.rotation.y = c.a; inclina(c);
  const far = dist(c, P), cubierto = c.tapado = c !== P.car && !c.atraco && !c.t.air && escondido(c.x, c.mesh.position.y, c.z, 4, 4), show = c.mesh.visible = far < Q().far && !cubierto, det = far < Q().lod;
  c.lejano = show && esLejano(c, far); if (c.lejano) c.mesh.visible = false; if (c.puertas) puertasCoche(c, dt);
  if (c.rider) { c.rider.visible = far < Q().pfar; if (c.rider.visible) poseRider(c.rider, c); }
  if (c.det !== det) { c.det = det; for (const d of c.mesh.userData.detail) d.visible = det; }
  if (!show || c.lejano) return;
  { const u = c.mesh.userData, vivo = c.driver || c.ai || c === P.car; if (u.atras) { const n = !vivo || c.dead ? 0 : c.ac < -3 || Math.abs(c.v) < .3 ? 2 : gfx.night > .05 ? 1 : 0; if (u.nivel !== n) { u.nivel = n; u.atras.material = MAT_PILOTO[n]; } } }
  const steer = -(c.st || 0) * (c.type === 'moto' ? .5 / (1 + Math.abs(c.v) * .25) : .68 - .26 * Math.min(1, Math.abs(c.v) / 22));      // parado se giran a tope; con velocidad, menos
  c.mesh.userData.wheels.forEach((w, i) => { w.rotation.x += c.v * dt / w.userData.r; if (i < c.mesh.userData.wheels.length / 2) w.rotation.y += (steer - w.rotation.y) * Math.min(1, dt * 10); });
  if (c.type === 'poli' && c.mesh.userData.red) { const f = wanted && c.driver && Math.floor(T * 5) % 2; c.mesh.userData.red.visible = !wanted || !!f; c.mesh.userData.blue.visible = !wanted || !f; }
}

export { driveCar, moveCar };
