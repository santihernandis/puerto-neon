/* Quien dispara no viene de frente: busca un coche o una esquina, se esconde, asoma lo justo para tirar y cambia de sitio.
   Lo usan policías, soldados y pistoleros. Cada uno guarda su plan en k.cob. */
import { clamp, dist, pick, rand } from '../nucleo/utiles.js';
import { hurt } from '../nucleo/eventos.js';
import { GRITOS } from '../contenido/gritos.js';
import { P, T, cars, cops, peds } from '../nucleo/estado.js';
import { Voz } from '../motor/voces.js';
import { Snd } from '../motor/audio.js';
import { medidas } from '../vehiculos/cajas.js';
import { blockedLine, collide, inSolid, near, pisoDe } from '../motor/colisiones.js';
import { tracer } from '../motor/efectos.js';
import { damageCar } from '../vehiculos/danos.js';
import { altoPiso, forjado } from './pisos.js';
import { shotImp, walkTo } from './peatones.js';
import { bubble } from './gestos.js';
import { guia } from './vida_calle.js';
const SEP = .52, ALCANCE = 19;
let turnoGrito = -9;
// un grito cada poco, no todos a la vez; con voz si la tiene grabada
function grita(k, que, espera = 2.2) {
  if (T - turnoGrito < espera && T >= turnoGrito) return false; const q = k.cop ? k.mesh.userData.woman ? 'agenta' : 'agente' : 'maton', l = GRITOS[q][que]; if (!l) return false;
  turnoGrito = T; const t = pick(l); bubble(k, t, 'ira'); if (!Voz.quien && dist(k, P) < 32) Voz.di(q, t, 'calle'); return true;
}
/* ---------- líneas de tiro ---------- */
// ¿hay una pared grande justo en medio? Mira cada medio metro, para que las esquinas cuenten
function tapaTiro(a, b) {
  if (blockedLine(a, b) || forjado(a, b)) return true; if (a.room || b.room || a.inside || b.inside) return false;
  const n = Math.ceil(dist(a, b) / .55); for (let i = 1; i < n; i++) { const x = a.x + (b.x - a.x) * i / n, z = a.z + (b.z - a.z) * i / n; for (const s of near(x, z)) if (s.big && s.h > 1.9 && inSolid(s, x, z)) return true; } return false;
}
// el parapeto como una caja con su centro, medidas y giro, sea coche o murete
const cajaDe = o => o.t ? { x: o.x, z: o.z, w: medidas(o)[0], l: medidas(o)[1], c: Math.cos(o.a), s: -Math.sin(o.a) } : o.r ? { x: o.r.cx, z: o.r.cz, w: o.r.hw, l: o.r.hd, c: o.r.c, s: o.r.s } : { x: (o.x0 + o.x1) / 2, z: (o.z0 + o.z1) / 2, w: (o.x1 - o.x0) / 2, l: (o.z1 - o.z0) / 2, c: 1, s: 0 };
const enCaja = (q, x, z) => { const dx = x - q.x, dz = z - q.z; return [dx * q.c + dz * q.s, -dx * q.s + dz * q.c]; };
const aMundo = (q, x, z) => ({ x: q.x + x * q.c - z * q.s, z: q.z + x * q.s + z * q.c });
// ¿la bala que va de a hasta b pasa por ese parapeto?
function tapa(o, a, b) { const q = cajaDe(o), [ax, az] = enCaja(q, a.x, a.z), [bx, bz] = enCaja(q, b.x, b.z); for (let i = 1; i < 40; i++) { const k = i / 40; if (Math.abs(ax + (bx - ax) * k) < q.w && Math.abs(az + (bz - az) * k) < q.l) return true; } return false; }
const vale = c => !c.dead && !c.burn && c !== P.car && c.y < 1 && Math.abs(c.v) < 1 && !c.t.air && c.type !== 'moto' && c.type !== 'lancha';
/* ---------- elegir sitio ---------- */
const cabeAhi = (x, z) => { const p = { x, z }; return !collide(p, .38, P.suelo > 1 && !P.inside ? P.suelo : 0) && !cars.some(c => !c.dead && c.y < 1 && Math.abs(c.x - x) < 7 && Math.abs(c.z - z) < 7 && (([a, b]) => Math.abs(a) < medidas(c)[0] + .3 && Math.abs(b) < medidas(c)[1] + .3)(enCaja(cajaDe(c), x, z))); };
const ocupado_c = (k, p) => { for (const l of [cops, peds]) for (const o of l) if (o !== k && o.cob && T - o.cob.vivo < 1 && o.cob.x !== undefined && Math.hypot(o.cob.x - p.x, o.cob.z - p.z) < 1.25) return true; return false; };
function buscaCobertura(k, foe) {
  const quiere = k.hp < 32 ? 24 : k.boss ? 11 : 14, viejo = k.cob; let mejor = null, nota = 1e9;
  const prueba = (ref, bajo, p, asoma) => {
    const d = dist(k, p), f = dist(foe, p); if (d > ALCANCE || f < 5.5 || f > 40) return; let n = d + Math.abs(f - quiere) * .55 + (bajo ? 0 : 1.5) + Math.random() * 3; if (viejo && viejo.x !== undefined && Math.hypot(viejo.x - p.x, viejo.z - p.z) < 1.5) n += 9;
    // para llegar no se cruza por delante de quien le dispara
    const t = clamp(((foe.x - k.x) * (p.x - k.x) + (foe.z - k.z) * (p.z - k.z)) / (d * d || 1), 0, 1); if (Math.hypot(k.x + (p.x - k.x) * t - foe.x, k.z + (p.z - k.z) * t - foe.z) < 4.5) return;
    if (n >= nota || ocupado_c(k, p) || !cabeAhi(p.x, p.z)) return; if (bajo ? !tapa(ref, foe, p) || tapaTiro(p, foe) : !tapaTiro(p, foe) || !cabeAhi(asoma.x, asoma.z) || tapaTiro(asoma, foe)) return;
    nota = n; mejor = { ref, bajo, x: p.x, z: p.z, ax: asoma.x, az: asoma.z };
  };
  const bajos = cars.filter(c => vale(c) && dist(c, k) < ALCANCE + 2), muros = [];
  for (const [i, j] of [[0, 0], [14, 0], [-14, 0], [0, 14], [0, -14]]) for (const s of near(k.x + i, k.z + j)) if (!muros.includes(s)) { muros.push(s); const w = s.r ? s.r.hw : (s.x1 - s.x0) / 2, l = s.r ? s.r.hd : (s.z1 - s.z0) / 2; if (s.h > .7 && s.h < 1.9 && Math.max(w, l) > .7) bajos.push(s); }
  for (const o of bajos) {
    const q = cajaDe(o), [x, z] = enCaja(q, foe.x, foe.z), sx = x > 0 ? -1 : 1, sz = z > 0 ? -1 : 1, lado = Math.abs(x) / q.w > Math.abs(z) / q.l;
    for (const e of [-.62, 0, .62]) { const p = lado ? aMundo(q, sx * (q.w + SEP), e * q.l) : aMundo(q, e * q.w, sz * (q.l + SEP)); prueba(o, true, p, p); }
  }
  for (const s of muros) { if (!s.big || !(s.h > 1.9)) continue; const q = cajaDe(s); for (const i of [-1, 1]) for (const j of [-1, 1]) { const e = aMundo(q, i * q.w, j * q.l); if (Math.hypot(e.x - k.x, e.z - k.z) > ALCANCE) continue; prueba(s, false, aMundo(q, i * (q.w + SEP), j * (q.l - .65)), aMundo(q, i * (q.w + SEP), j * (q.l + .75))); prueba(s, false, aMundo(q, i * (q.w - .65), j * (q.l + SEP)), aMundo(q, i * (q.w + .75), j * (q.l + SEP))); } }
  return mejor;
}
// lo que protege a quien está agachado detrás de algo
const parapeto = k => k.cob && T - k.cob.vivo < .3 && k.cob.modo === 'oculto' && k.cob.bajo ? k.cob.ref : null;
// tú, agachado tras un mueble o un murete: también para las balas
function tuParapeto(k) {
  if (!P.agachado || P.car) return null; for (const s of P.inside ? P.inside.boxes : near(P.x, P.z)) if (s.h >= .75 && s.h < 1.9 && s.x1 > P.x - 2.4 && s.x0 < P.x + 2.4 && s.z1 > P.z - 2.4 && s.z0 < P.z + 2.4 && tapa(s, k, P)) return s; return null;
}
/* ---------- disparar al jugador ---------- */
function bala(k, o) {
  const d = dist(k, P), g = k.mesh.userData.hand.children.find(h => h.userData.muz); Snd.shot(o.arma, d); const de = (o.boca && o.boca(g, k, o.arma)) || { x: k.x + Math.sin(k.a) * .6, y: 1.45 + pisoDe(k.room, k.x, k.z), z: k.z + Math.cos(k.a) * .6 };
  const coche = !P.car && !P.inside && cars.find(c => vale(c) && dist(c, P) < 4.2 && tapa(c, k, P)), y = P.y + 1.2 + pisoDe(k.room, P.x, P.z);
  if (coche && Math.random() < .6) { tracer(de, { x: coche.x, y: .9, z: coche.z }); damageCar(coche, 2); return; }      // si te cubres tras un coche, se lleva él las balas
  const muro = tuParapeto(k); if (muro && Math.random() < .85) { const q = cajaDe(muro); tracer(de, { x: q.x + rand(-.4, .4), y: y - .5, z: q.z + rand(-.4, .4) }); return; }
  tracer(de, { x: P.x + rand(-1, 1), y: y - .55 * (P.agK || 0), z: P.z + rand(-1, 1) }); if (Math.random() < o.acierto * clamp(1.25 - d / 60, .5, 1)) P.car ? damageCar(P.car, P.car.t.big ? 1 : 5) : hurt(o.dano, shotImp(k, P, 2.7));
}
/* ---------- el plan de cada uno ---------- */
const encara = (k, o, dt) => { k.a += clamp(Math.atan2(Math.sin(Math.atan2(o.x - k.x, o.z - k.z) - k.a), Math.cos(Math.atan2(o.x - k.x, o.z - k.z) - k.a)), -9 * dt, 9 * dt); };
const muevete = (k, x, z, v, dt) => k.room ? walkTo(k, x, z, v, dt) : guia(k, x, z, v, dt);
function recula(k, v, dt) { const x = k.x, z = k.z; k.x -= Math.sin(k.a) * v * dt; k.z -= Math.cos(k.a) * v * dt; if (!k.room) collide(k, .5, altoPiso(k)); k.speed = Math.hypot(k.x - x, k.z - z) / dt; }
/* o: { arma, dano, acierto, rafaga, cada, boca } */
function tirotea(k, dt, o) {
  const c = k.cob && T - k.cob.vivo < 1.5 ? k.cob : (k.cob = { modo: 'busca', t: 0, n: 0, tiros: 0, visto: T, hp: k.hp }), d = dist(k, P); c.vivo = T; c.t -= dt; c.mira = (c.mira || 0) - dt; k.cool -= dt; k.speed = 0; k.aim = false; k.pose = null;
  const revisa = c.mira <= 0; if (revisa) { c.mira = .28; c.ve = !tapaTiro(k, P) && P.y < 40; } if (c.ve) c.visto = T;
  if (P.dead) { k.pose = 'alerta'; return; }
  if (k.hp < c.hp) { if (c.modo === 'asoma') { c.modo = 'va'; c.t = 3; c.n++; } else if (c.modo === 'abierto') c.modo = 'busca'; if (k.hp < 40 && !c.herido) c.herido = grita(k, 'herido', .8); } c.hp = k.hp;
  // el parapeto deja de servir si se mueve o si lo rodeas
  if (revisa && c.x !== undefined && (c.modo === 'va' || c.modo === 'oculto') && (c.bajo ? !tapa(c.ref, P, c) || c.ref.t && !vale(c.ref) : !tapaTiro(c, P)) || d < 4.2 && c.modo === 'oculto') c.modo = 'busca';
  if (c.modo === 'busca') {
    const q = !k.room && buscaCobertura(k, P); if (q) { Object.assign(c, q, { modo: 'va', t: 6, n: 0 }); if (dist(k, q) > 4 && Math.random() < .5) grita(k, 'cubre', 5); } else { c.modo = 'abierto'; c.x = undefined; c.t = rand(2.5, 4.5); }
  }
  if (c.modo === 'va') {
    const e = Math.hypot(c.x - k.x, c.z - k.z); if (e < .3) { c.modo = 'oculto'; c.t = rand(.6, 1.7); } else if (c.t <= 0 || k.atasco > 2) { c.modo = 'abierto'; c.x = undefined; c.t = 3; k.atasco = 0; } else if (e < 1.6) { walkTo(k, c.x, c.z, 3.4, dt); } else muevete(k, c.x, c.z, 6, dt); return;
  }
  if (c.modo === 'oculto') {
    encara(k, P, dt); k.pose = c.bajo ? 'agazapado' : 'pegado'; if (c.t > 0) return;
    if (T - c.visto > 7 || d > 32) { c.modo = 'avanza'; c.t = 5; } else if (c.n >= (k.boss ? 2 : 3)) c.modo = 'busca'; else { c.modo = 'asoma'; c.t = rand(1.9, 2.7); c.tiros = o.rafaga + (Math.random() * 2 | 0); k.cool = rand(.45, .8); }
    return;
  }
  if (c.modo === 'asoma') {
    const e = Math.hypot(c.ax - k.x, c.az - k.z); if (e > .22) { k.x += (c.ax - k.x) / e * 2.6 * dt; k.z += (c.az - k.z) / e * 2.6 * dt; k.speed = 2; } encara(k, P, dt); k.aim = true; k.pose = 'apunta';
    if (k.cool <= 0 && c.tiros > 0 && c.ve) { k.cool = o.cada * rand(.8, 1.3); c.tiros--; bala(k, o); } if (c.t <= 0 || c.tiros <= 0 && k.cool < o.cada * .5) { c.modo = 'va'; c.t = 3; c.n++; } return;
  }
  if (c.modo === 'avanza') { k.pose = null; muevete(k, P.inside ? P.back.x : P.x, P.inside ? P.back.z : P.z, 4.8, dt); if (c.ve && d < 27 || c.t <= 0) c.modo = 'busca'; return; }
  // sin nada donde meterse: guarda la distancia y tira con una rodilla en el suelo
  const lejos = k.room ? 8 : 23; if (!c.ve || d > lejos) { muevete(k, P.x, P.z, 4.8, dt); if (c.t <= 0) c.modo = 'busca'; return; }
  encara(k, P, dt); k.aim = true; if (d < 6.5 && !P.car) { recula(k, 2.4, dt); k.pose = 'apunta'; } else k.pose = d > 9 ? 'rodilla' : 'apunta';
  if (k.cool <= 0) { bala(k, o); k.cool = o.cada * rand(1.4, 2.6); } if (c.t <= 0) c.modo = 'busca';
}

export { bala, encara, grita, parapeto, recula, tapaTiro, tirotea };
