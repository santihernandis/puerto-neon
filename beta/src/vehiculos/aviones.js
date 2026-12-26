/* Vuelo de los aviones. */
import { angDiff, clamp, rand } from '../nucleo/utiles.js';
import { input } from '../nucleo/estado.js';
import { WORLD } from '../mundo/madrid.js';
import { enMar } from '../mundo/relieve.js';
import { soporte } from '../motor/colisiones.js';
function drivePlane(c, dt) {
  const t = c.t, m = c.mesh; c.pitch = c.pitch || 0; c.roll = c.roll || 0;
  const gas = input.a, brake = input.b, piso = soporte(c.x, c.z, c.y, .9), air = c.y > piso + .3;
  c.v += (gas ? t.acc : brake ? -(air ? t.acc * .8 : 26) : air ? -1.5 : -c.v * .5) * dt; c.v = clamp(c.v, air ? 0 : -4, t.max * (c.burn ? .6 : 1));
  const lift = clamp((c.v - t.vmin * .6) / (t.vmin * .4), 0, 1);
  if (air) {
    c.roll += (input.x * 1.05 - c.roll) * Math.min(1, dt * 3.2); c.a -= c.roll * t.turn * dt;
    // sin velocidad el morro cae solo
    const want = lift < 1 ? -.55 * (1 - lift) - input.y * .5 * lift : -input.y * .75; c.pitch += (want - c.pitch) * Math.min(1, dt * 2.2);
  } else { c.roll *= .8; c.a -= input.x * 1.3 * clamp(c.v / 6, -1, 1) * dt; c.pitch = lift > .9 && input.y < -.2 ? Math.max(.12, -input.y * .5) : Math.max(0, c.pitch - dt); }
  // al llegar al borde del mapa, el avión vira hacia el centro
  if (air && (c.x < WORLD.x0 + 30 || c.x > WORLD.x1 - 30 || c.z < WORLD.z0 + 30 || c.z > WORLD.z1 - 40)) c.a += clamp(angDiff(Math.atan2(-70 - c.x, 10 - c.z), c.a), -1, 1) * 2.4 * dt;
  const py = c.y; c.y += Math.sin(c.pitch) * c.v * dt - (1 - lift) * (air ? 9 : 0) * dt; c.vy = (c.y - py) / dt;
  if (!air && c.pitch < .02) c.y = piso;
  if (c.y > 330) c.y = 330;
  if (c.y <= piso) { c.y = piso; if (air) { if (!piso && enMar(c.x, c.z) || c.vy < -11 || Math.abs(c.roll) > .7) { wreck(c); return; } c.pitch = 0; } }
  m.rotation.x = -c.pitch; m.rotation.z = c.roll * .9; if (m.userData.rotor) m.userData.rotor.rotation.z += (6 + c.v) * dt;
  if (m.userData.burner) { m.userData.burner.visible = gas; m.userData.burner.scale.z = rand(.85, 1.1); }
}
function wreck(c) { c.hp = 0; c.burn = .02; }

export { drivePlane, wreck };
