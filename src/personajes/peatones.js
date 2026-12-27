/* Gente de la calle: aparición, paseo, heridas y pánico. */
import { angDiff, clamp, dist, pick, rand } from '../nucleo/utiles.js';
import { avisa, crime, dropMoney, hurt, netHit } from '../nucleo/eventos.js';
import { TELAS } from '../contenido/habitantes.js';
import { P, S, T, camYaw, cops, melee_, peds } from '../nucleo/estado.js';
import { scene } from '../motor/escena.js';
import { alturaDe } from '../motor/relieve.js';
import { Q } from '../motor/gfx.js';
import { PLAZAS } from '../mundo/alumbrado.js';
import { groundH } from '../mundo/world.js';
import { animatePerson, makePerson } from './persona.js';
import { EDGES, andaPor, edgePt, isWater } from '../mundo/madrid.js';
import { Snd } from '../motor/audio.js';
import { tiraDe } from '../vehiculos/conductores.js';
import { collide, pisoDe } from '../motor/colisiones.js';
import { particle } from '../motor/efectos.js';
import { escondido } from '../motor/oclusion.js';
import { remata, sacude, tambaleo } from './cuerpo.js';
import { altoPiso, mismaPlanta, pisaPlanta } from './pisos.js';
import { startRag } from './ragdoll.js';
import { caida, sueltaCaida } from './caida.js';
import { tirotea } from './cobertura.js';
import { sinEquilibrio } from './equilibrio.js';
import { updateHead } from './rostro.js';
import { GENIO, applyPose, dice, escapa, genio, pelear, sentidos, updateAct } from './gestos.js';
import { corrillos, eligeOficio, enCalzada, esquiva, guia, nace, retoma, separa, tapado, vestir, vive } from './vida_calle.js';
import { atiende } from './percepcion.js';
/* ---------- peatones ---------- */
const PED_COLORS = TELAS;
function makeNPC(x, z, shirt, pants, look) {
  const mesh = makePerson(shirt, pants, null, look); mesh.ropa = [shirt, pants]; scene.add(mesh); mesh.position.set(x, 0, z);
  return { x, z, a: 0, mesh, hp: 60, down: 0, flee: 0, cool: rand(.5, 1.5), speed: 0, phase: rand(0, 9) };
}
// cuánta gente hay en la calle según la hora
const gentio = () => Q().peds * (S.time > 1 && S.time < 6 ? .4 : S.time >= 22.5 || S.time <= 1 || S.time < 7.5 ? .65 : 1);
// ¿lo tiene el jugador en pantalla? Nadie aparece ni se quita mientras sea que sí
const enPantalla = (x, z) => !P.inside && (Math.hypot(x - P.x, z - P.z) < 9 || Math.abs(angDiff(Math.atan2(x - P.x, z - P.z), camYaw)) < 1.15 && !escondido(x, alturaDe(x, z), z, 1.5, 3));
// la gente aparece donde se la ve: sobre todo en las calles y plazas que rodean al jugador
const ALREDEDOR = { x: 1e9, z: 0, calles: [], plazas: [] };
function alrededor() {
  if (Math.hypot(ALREDEDOR.x - P.x, ALREDEDOR.z - P.z) < 12) return ALREDEDOR; Object.assign(ALREDEDOR, { x: P.x, z: P.z, calles: [], plazas: PLAZAS.filter(q => Math.hypot(q[0] - P.x, q[1] - P.z) < Q().pfar + Math.max(q[2], q[3])) });
  ALREDEDOR.calles = tramosCerca(Q().pfar + 10); return ALREDEDOR;
}
// trozos de calle a menos de R metros; los más próximos salen repetidos para que toquen más
function tramosCerca(R) {
  const L = []; for (const e of EDGES) { const t = Math.min(e.len, Math.max(0, (P.x - e.a.x) * e.dx + (P.z - e.a.z) * e.dz)), d = Math.hypot(e.a.x + e.dx * t - P.x, e.a.z + e.dz * t - P.z); if (d < R) { const m = Math.sqrt(R * R - d * d), q = [e, Math.max(0, t - m), Math.min(e.len, t + m)]; for (let k = d < 15 ? 4 : d < 45 ? 2 : 1; k > 0; k--) L.push(q); } }
  return L;
}
function spawnPed(far) {
  for (let tries = 0; tries < 50; tries++) {
    let sitio, x, z; const aqui = alrededor(), plz = Math.random() < .3 && aqui.plazas.length && pick(aqui.plazas);
    if (plz) { x = plz[0] + rand(-plz[2], plz[2]); z = plz[1] + rand(-plz[3], plz[3]); sitio = { plz }; }
    else { const c = aqui.calles.length && pick(aqui.calles); if (!c) return; const e = c[0], a = Math.max(c[1], e.a.cl || 5), b = Math.min(c[2], e.len - (e.b.cl || 5)); if (b - a < 8) continue; const s = e.ped ? 1 : Math.random() < .5 ? 1 : -1, l = rand(-1, 1), q = edgePt(e, rand(a, b), s * andaPor(e, l)); x = q.x; z = q.z; sitio = { e, s, l, dir: Math.random() < .5 ? 1 : -1 }; }
    const d = Math.hypot(x - P.x, z - P.z); if ((far && (d < 34 || enPantalla(x, z))) || d > Q().pfar + 20 || tapado(x, z, .6) || enCalzada(x, z)) continue;      // junto a un cruce, la acera de una calle puede caer en la calzada de otra
    const of = eligeOficio(), p = makeNPC(x, z, ...vestir(of)); nace(p, of, sitio); p.a = sitio.e ? Math.atan2(sitio.e.dx * sitio.dir, sitio.e.dz * sitio.dir) : rand(0, 6.28); peds.push(p); return;
  }
}
function walkTo(p, tx, tz, sp, dt) {
  if (p.room && p.room.rumbo) [tx, tz] = p.room.rumbo(p, tx, tz);
  const h = Math.atan2(tx - p.x, tz - p.z); if (!(T - p.vT < .15)) p.va = 0; p.vT = T; p.va += clamp(sp - p.va, -16 * dt, 15 * dt); const v = p.speed = p.va;      // arrancar cuesta
  const g = angDiff(h, p.a), w = clamp(g * 12, -11, 11); p.a += Math.abs(w * dt) > Math.abs(g) ? g : w * dt;
  p.x += Math.sin(h) * v * dt; p.z += Math.cos(h) * v * dt;
}
function placeNPC(p, dt) {
  const vis = p.mesh.visible = dist(p, P) < Q().pfar + 35 && !(!p.room && escondido(p.x, alturaDe(p.x, p.z) + altoPiso(p), p.z, 1.5, 3)); if (!vis) return;
  p.mesh.position.set(p.x, p.room ? pisoDe(p.room, p.x, p.z) : groundH(p.x, p.z) + altoPiso(p), p.z); p.mesh.rotation.set(0, p.a, 0, 'YXZ');
  const tr = tambaleo(p, dt || 0); if (tr) p.mesh.position.x = p.x, p.mesh.position.z = p.z; if (p.hitT > 0) p.hitT -= dt || 0; if (p.golpeo > 0) p.golpeo -= dt || 0; if (p.kick) p.kick = p.mesh.kick = Math.max(0, p.kick - (dt || 0) * 2.6);
  animatePerson(p.mesh, T + p.phase, Math.max(p.speed, tr * 1.3), p.aim); applyPose(p.mesh, p, dt || 0); updateHead(p.mesh, dist(p, P), p.aim || p.thug || p.pose === 'encara' || p.pose === 'molesto' ? 'enfado' : p.pose === 'risa' || p.pose === 'habla' ? 'alegre' : p.pose === 'huye' || p.pose === 'manos' || p.pose === 'miedo' || p.pose === 'cartera' || p.flee > 0 || p.scared || p.hitT > 0 ? 'miedo' : 'neutro', p.flee > 0 ? null : p.mirada ? p.mirada : P, dt); remata(p.mesh, dt || 0, p, p.aim);
}
// solo: qué gente toca ahora (dentro de una casa, la calle y la habitación se mueven por separado)
function updatePeds(dt, solo) {
  for (let i = peds.length - 1; i >= 0; i--) {
    const p = peds[i], x0 = p.x, z0 = p.z; if (!p || solo && !solo(p)) continue; if (caida(p, dt) || sinEquilibrio(p, dt)) continue; if (!p.thug && !p.act) p.pose = null; sentidos(p, dt); if (p.mirada && (p.mirada.t -= dt) <= 0) p.mirada = null;
    if (p.act || p.flee > 0 || p.thug) p.vuelve = true; else if (p.vuelve) { p.vuelve = false; retoma(p); }
    if (p.thug) {
      const d = dist(p, P);
      if (p.gun) {      // pistoleros
        if (P.inside || d > 60) { p.speed = 0; p.aim = false; p.cob = null; p.pose = null; }
        else tirotea(p, dt, p.boss ? { arma: 'metra', dano: 6, acierto: .42, rafaga: 5, cada: .3 } : { arma: 'pistola', dano: 6, acierto: .42, rafaga: 2, cada: .55 });
      } else if ((P.inside || null) === (p.room || null) && d < 40) {
        if (d > (P.car ? 2.3 : 1.8)) walkTo(p, P.x, P.z, 4.4, dt); else if (p.riña && tiraDe(p, dt)) { p.speed = 0; p.a = Math.atan2(P.x - p.x, P.z - p.z); p.pose = 'empuja'; }
        else { p.speed = 0; p.a = Math.atan2(P.x - p.x, P.z - p.z); p.cool -= dt; if (p.cool <= 0 && !P.car) { p.cool = 1.1; p.golpeo = p.golpeoT = .42; p.puño = !p.puño; hurt(p.riña ? 6 : 9, shotImp(p, P, 2.6)); Snd.punch(); } }
      } else p.speed = 0;
    } else if (!p.room && !p.thug && esquiva(p, dt)) { if (p.act && /mira|graba|charla|senala/.test(p.act.k)) p.act = null;
    } else if (p.act && mismaPlanta(p, P)) { updateAct(p, dt); if (!peds.includes(p)) continue;
    } else if (p.flee > 0) {
      p.flee -= dt; p.pose = 'huye'; escapa(p, P, p.hp < 35 ? 3 : 6.4, dt);
    } else if (p.guion) p.guion(p, dt);
    else if (p.hold > 0) { p.speed = 0; }
    else if (p.room) p.room.viajero(p, dt);
    else if (p.loop) {      // recorrido fijo: gente de misiones, del parque o de una escena
      const t = p.loop[p.k], d = Math.hypot(t.x - p.x, t.z - p.z); if (p.loop.length === 1 && d < .4) p.speed = 0;
      else { guia(p, t.x, t.z, p.walk, dt); if (d < .8 && p.loop.length > 1 || p.atasco > 4) { p.k = (p.k + 1) % p.loop.length; p.atasco = 0; } }
    } else { if (!p.vida) nace(p, eligeOficio(), null); if (vive(p, dt) === 'fuera') { scene.remove(p.mesh); peds.splice(i, 1); continue; } }
    if (p.room) p.room.paso(p); else { collide(p, .5, altoPiso(p)); pisaPlanta(p); } if (!p.room && isWater(p.x, p.z)) { p.x = x0; p.z = z0; p.sonda = 0; } separa(p, dt);
    placeNPC(p, dt);
  }
  atiende(dt); if ((turno -= dt) <= 0) { turno = 1.5; corrillos(); }
}
let turno = 0;
let OUT = [];      // gente en la calle, recalculada una vez por fotograma
const shotImp = (a, b, f) => { const d = dist(a, b) || 1; return { x: (b.x - a.x) / d * f, y: f * .18, z: (b.z - a.z) / d * f, kind: 'shot' }; };
const blastImp = (a, b) => { const d = Math.max(.6, dist(a, b)), f = 11 - Math.min(7, d); return { x: (b.x - a.x) / d * f, y: 4 + f * .45, z: (b.z - a.z) / d * f, kind: 'blast' }; };
function knock(p, dmg, byPlayer, imp) {
  if (p.remote) { if (byPlayer && !(p.bump > 0)) { if (imp && imp.kind === 'car') p.bump = .7; netHit(p, dmg, imp); } return; }
  if (p.down) return; if (p.caido) { if (p.hp > dmg) dmg = Math.min(dmg, p.hp); else sueltaCaida(p); }
  p.hp -= dmg; p.hitT = .4; imp = imp || { x: 0, y: 0, z: 0, kind: 'shot' }; if (p.hp > 0 && p.mesh) sacude(p.mesh, imp);
  if (imp.kind !== 'blast') for (let i = 0; i < 5; i++) particle(p.x, 1.35 + altoPiso(p) + pisoDe(p.room, p.x, p.z), p.z, '#5e0a0a', rand(.05, .11), imp.x * .3 + rand(-1, 1), rand(0, 1.6), imp.z * .3 + rand(-1, 1), rand(.25, .5), 9);
  if (p.hp <= 0) {
    p.down = T || .01; p.aim = false;
    // el cuerpo pasa a la física y deja de ser peatón, policía o dependiente
    const caido = startRag(p.mesh, imp, { vx: Math.sin(p.a) * p.speed || 0, vz: Math.cos(p.a) * p.speed || 0, room: p.room, y: altoPiso(p) });
    for (const l of [peds, cops]) if (l.includes(p)) l.splice(l.indexOf(p), 1);
    const armado = p.cop || p.agente || p.thug && p.gun; if (armado) avisa('cae armado', p, caido);
    if (!armado && !p.clerk && byPlayer) dropMoney(p.x + 1, p.z, p.thug ? 60 : rand(8, 45) | 0);
    if (byPlayer && !p.thug) crime(p.cop || p.agente ? 18 : 13); if (!p.thug && !p.cop) avisa('cae', p, !!byPlayer, imp);
  } else if (byPlayer && !p.cop && !p.thug) { genio(p); if (melee_(S.weapon) && !P.car && !p.clerk && Math.random() < .3 - GENIO[p.gen].f * .5) pelear(p); else { p.act = null; p.flee = 6; if (!p.clerk) dice(p, 'huye', 'miedo'); } p.scared = true; crime(4); avisa('suceso', 'pelea', p.x, p.z, { victima: p }); }
}
function ponOUT(v) { return OUT = v; }

export { OUT, PED_COLORS, blastImp, enPantalla, gentio, knock, makeNPC, placeNPC, ponOUT, shotImp, spawnPed, tramosCerca, updatePeds, walkTo };
