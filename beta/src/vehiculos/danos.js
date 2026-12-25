/* Daño y explosión de los vehículos. */
import { dist, rand } from '../nucleo/utiles.js';
import { crime, dropMoney, exitCar, hurt, reune, toast } from '../nucleo/eventos.js';
import { P, mission } from '../nucleo/estado.js';
import { M, blobMat, charred } from '../motor/gfx.js';
import { luzBreve } from '../motor/luces.js';
import { Radio } from '../motor/radio.js';
import { Snd } from '../motor/audio.js';
import { burst } from '../motor/efectos.js';
import { throwRider } from './vehiculos.js';
import { blastImp, knock } from '../personajes/peatones.js';
function damageCar(c, n, byPlayer) {
  if (c.dead) return;
  c.hp -= n;
  if (c.hp <= 0 && !c.burn) { c.burn = 3.5; if (c === P.car) toast('¡El vehículo arde! ¡Sal!'); if (byPlayer) crime(10); }
}
function explode(c) {
  if (mission && mission.d.wreck && !c.contado) { c.contado = true; mission.d.wreck(mission); }
  if (c.type === 'blindado' && !c.saqueado) { c.saqueado = true; for (let i = 0; i < 6; i++) dropMoney(c.x + rand(-4, 4), c.z + rand(-4, 4), rand(120, 320) | 0); }
  c.dead = 14; c.burn = 0; c.v = 0; c.ai = null; Snd.boom(); luzBreve(c.x, c.z, 28, 3.4, .9);
  burst(c.x, c.y + 1.5, c.z, ['#ff5400', '#ffbd00', '#fff', '#333'], 45, 13, .9);
  c.mesh.userData.fx.forEach(o => { o.visible = false; });
  c.mesh.traverse(o => { if (o.isMesh && o.material !== blobMat) o.material = M(charred); });
  if (c.rider) throwRider(c, blastImp(c, { x: c.x + rand(-1, 1), z: c.z + rand(-1, 1) }), true);
  if (dist(c, P) < 60) Radio.event('explosion');
  if (P.car === c) { exitCar(true); hurt(70, blastImp(c, P)); }
  else if (P.car && dist(c, P) < 8) { if (!P.car.t.big) damageCar(P.car, 40); }      // dentro de un vehículo, el golpe se lo lleva la chapa
  else if (!P.inside && dist(c, P) < 8) hurt(45, blastImp(c, P));
  for (const p of reune('gente')) if (!p.down && dist(c, p) < 8) knock(p, 100, true, blastImp(c, p));
}

export { damageCar, explode };
