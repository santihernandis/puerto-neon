/* Crear y quitar vehículos, motoristas y caídas. */
import { pick, rand } from '../nucleo/utiles.js';
import { avisa, crime, dropMoney, escucha, exitCar, hurt, toast } from '../nucleo/eventos.js';
import { CAR_TYPES, PAINT } from '../contenido/vehiculos.js';
import { P, cars } from '../nucleo/estado.js';
import { scene } from '../motor/escena.js';
import { M, glassMat, paint } from '../motor/gfx.js';
import { animatePerson, makePerson } from '../personajes/persona.js';
import { makeCar } from './modelos.js';
import { Snd } from '../motor/audio.js';
import { dropDents } from './choques.js';
import { PED_COLORS } from '../personajes/peatones.js';
import { startRag } from '../personajes/ragdoll.js';
/* ---------- vehículos ---------- */
function spawnCar(type, x, z, a, color) {
  const mesh = makeCar(type, color || CAR_TYPES[type].pintura || pick(CAR_TYPES[type].colores || PAINT));
  mesh.rotation.order = 'YXZ';
  scene.add(mesh);
  const c = { type, t: CAR_TYPES[type], x, z, y: 0, a, v: 0, hp: CAR_TYPES[type].hp, mesh, driver: null, ai: null, burn: 0, dead: 0, vy: 0, airT: 0, color: '#' + mesh.userData.paint.material.color.clone().convertLinearToSRGB().getHexString() };
  mesh.position.set(x, 0, z); mesh.rotation.y = a; cars.push(c); return c;
}
// llega un modelo hecho: los que ya circulan cambian de carrocería sin dejar de ser el mismo coche
escucha('modelo', tipo => { for (const c of cars) if (c.type === tipo && !c.puertas && !c.mesh.userData.golpes) { const g = c.mesh; g.clear(); for (const k in g.userData) delete g.userData[k]; makeCar(tipo, c.color, g); c.det = undefined; } });
function removeCar(c) { dropDents(c); scene.remove(c.mesh); if (c.rider) scene.remove(c.rider); cars.splice(cars.indexOf(c), 1); }
function poseRider(m, c) {
  m.position.set(c.x - Math.sin(c.a) * .38, c.y + .1, c.z - Math.cos(c.a) * .38); m.rotation.set(.22, c.a, c.mesh.rotation.z, 'YXZ'); animatePerson(m, 0, 0, true);
  const u = m.userData; u.legL.rotation.x = u.legR.rotation.x = -1.25; u.kneeL.rotation.x = u.kneeR.rotation.x = 1.5; u.armL.rotation.x = u.armR.rotation.x = -1.25; u.armL.rotation.z = .12; u.elbL.rotation.x = u.elbR.rotation.x = -.2;
}
function addRider(c) {
  const m = c.rider = makePerson(pick(PED_COLORS), pick(['#333', '#1d3557', '#4a4038'])), h = new THREE.Mesh(helmetGeo, paint(pick(PAINT)));
  h.position.set(0, .235, .02); m.userData.neck.add(h); const v = new THREE.Mesh(visorGeo, M(glassMat)); v.position.set(0, .235, .05); m.userData.neck.add(v); scene.add(m);
}
const helmetGeo = new THREE.SphereGeometry(.185, 16, 12), visorGeo = new THREE.SphereGeometry(.17, 14, 8, 0, 6.29, 1.15, .75);
// el motorista sale despedido
function throwRider(c, imp, byPlayer) {
  const m = c.rider; if (!m) return;
  c.rider = null; c.driver = null; c.ai = null;
  startRag(m, imp, { vx: Math.sin(c.a) * c.v, vz: Math.cos(c.a) * c.v }); Snd.punch();
  if (byPlayer) { crime(13); dropMoney(c.x, c.z, rand(10, 60) | 0); avisa('suceso', 'explosion', c.x, c.z); }
}
// caída del jugador yendo en moto
function fallOff(sp) { exitCar(true); hurt(sp * .9, { x: Math.sin(P.a) * sp * .6, y: 3, z: Math.cos(P.a) * sp * .6, kind: 'blast' }); if (!P.dead) { P.stun = 1.3; toast('¡Menuda caída!'); } }

export { addRider, fallOff, poseRider, removeCar, spawnCar, throwRider };
