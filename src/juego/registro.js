/* Registrar a los caídos que iban armados: el arma queda en el suelo, junto al cuerpo, hasta que te agachas a por ella. */
import { dist, rand } from '../nucleo/utiles.js';
import { aporta, earn, escucha, save, toast } from '../nucleo/eventos.js';
import { WEAPONS } from '../contenido/armas.js';
import { P, S, T, input } from '../nucleo/estado.js';
import { scene } from '../motor/escena.js';
import { groundH } from '../mundo/world.js';
import { animatePerson } from '../personajes/persona.js';
import { Snd } from '../motor/audio.js';
import { pisoDe } from '../motor/colisiones.js';
import { remata } from '../personajes/cuerpo.js';
import { rags } from '../personajes/ragdoll.js';
import { weaponModel } from './armas.js';
import { updateHead } from '../personajes/rostro.js';
import { updatePlayerPose } from '../personajes/gestos.js';
const CAIDOS = [], DURA = 1.7, balas = { pistola: [4, 9], metra: [14, 28], fusil: [10, 20], escopeta: [2, 5] };
// los agentes siempre sueltan la pistola, con pocas balas; los demás, unas veces el arma, otras munición y otras algo de dinero
escucha('cae armado', (p, r) => {
  const g = p.mesh.userData.hand.children.find(h => h.userData.muz), arma = g ? g.userData.kind : 'pistola', ley = p.cop || p.agente, n = Math.random(), b = balas[arma] || balas.pistola, da = ley || n < .4 ? 'arma' : n < .72 ? 'balas' : 'dinero'; if (g) g.parent.remove(g);
  const m = weaponModel(arma), piso = p.room ? pisoDe(p.room, p.x, p.z) : groundH(p.x, p.z); m.scale.setScalar(.8); m.rotation.set(0, rand(0, 6.28), Math.PI / 2, 'YXZ'); m.position.set(p.x + Math.cos(p.a) * .7, piso + .05, p.z - Math.sin(p.a) * .7); scene.add(m); r.life = 90;
  CAIDOS.push({ r, m, arma, balas: da === 'dinero' ? 0 : Math.round(rand(b[0], b[1])), dinero: da === 'dinero' ? Math.round(rand(20, 70)) : ley ? Math.round(rand(0, 15)) : 0, coge: da === 'arma', room: p.room || null });
});
const quitaCaido = c => { scene.remove(c.m); const i = CAIDOS.indexOf(c); if (i >= 0) CAIDOS.splice(i, 1); };
function limpiaCaidos() { for (const c of [...CAIDOS]) if (!rags.includes(c.r)) quitaCaido(c); }
const caidoCerca = () => { limpiaCaidos(); let b = null, d = 2.5; for (const c of CAIDOS) if (c.room === (P.inside || null) && c.r.t > .8) { const h = c.r.p.hL, k = Math.min(Math.hypot(h.x - P.x, h.z - P.z), dist(c.m.position, P) + .3); if (k < d) { d = k; b = c; } } return b; };
function daBotin(c) {
  const w = WEAPONS[c.arma], lleva = [], tenia = S.ammo[c.arma] > 0; if (c.balas) { if (c.coge || tenia) { S.ammo[c.arma] = (S.ammo[c.arma] || 0) + c.balas; lleva.push(tenia ? `+${c.balas} balas de ${w.name.toLowerCase()}` : `${w.name} con ${c.balas} balas`); if (!tenia && S.weapon === 'punos') S.weapon = c.arma; } else { S.ammo.pistola = (S.ammo.pistola || 0) + 5; lleva.push('+5 balas de pistola'); } }
  if (c.dinero) { earn(c.dinero); lleva.push(`+${c.dinero} €`); } Snd.coin(); toast(lleva.join('\n') || 'No llevaba nada'); quitaCaido(c); save();
}
function registra(c) {
  if (P.ocio) return; const h = c.r.p.hL, s = c.r.p.sL, tx = (h.x + s.x) / 2, tz = (h.z + s.z) / 2; let t = 0, hecho = false, llega = 0; const hp = S.hp;
  P.ocio = dt => {
    const lejos = Math.hypot(tx - P.x, tz - P.z), va = lejos > .72 && llega < 1.6 && !t; if (va) llega += dt; else t += dt; const m = P.mesh, quiere = Math.atan2(tx - P.x, tz - P.z), g = Math.atan2(Math.sin(quiere - P.a), Math.cos(quiere - P.a)); P.a += g * Math.min(1, dt * 9); P.vx = P.vz = 0; P.speed = va ? 1.9 : 0;
    if (va) { P.x += (tx - P.x) / lejos * 1.9 * dt; P.z += (tz - P.z) / lejos * 1.9 * dt; }      // primero se acerca
    const fin = P.dead || t > DURA || !hecho && t + llega > .25 && (Math.hypot(input.x, input.y) > .4 || S.hp < hp - 1); if (fin) { P.manosLibres = false; P.pose = null; if (P.gun) P.gun.visible = true; return false; }
    if (t > 1.05 && !hecho) { hecho = true; if (CAIDOS.includes(c)) daBotin(c); }
    m.visible = true; m.position.set(P.x, P.inside ? pisoDe(P.inside, P.x, P.z) : groundH(P.x, P.z), P.z); m.rotation.set(0, P.a, 0, 'YXZ'); P.manosLibres = true; if (P.gun) P.gun.visible = false; P.aimT = 0; P.pose = !va && t < DURA - .35 ? 'registra' : null; P.poseT = .3; P.poseK = t;
    animatePerson(m, T, P.speed, false); updatePlayerPose(dt); updateHead(m, 1, 'neutro', null, dt); remata(m, dt, P, false); return true;
  };
}
aporta('registrar', () => { if (P.car || P.y > .3 || P.ocio || P.arrastra || P.stun > 0) return null; const c = caidoCerca(); return c && { label: 'Registrar', run: () => registra(c) }; });
