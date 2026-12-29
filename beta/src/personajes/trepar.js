/* Trepar: saltando contra cualquier pared más alta que la cintura, el jugador se agarra y sube por ella hasta el tejado.
   Palanca arriba y abajo para subir y bajar, a los lados para moverse; correr acelera; saltar otra vez es soltarse. */
import { angDiff, clamp } from '../nucleo/utiles.js';
import { P, T, camIdle, camYaw, cambia, input } from '../nucleo/estado.js';
import { alturaDe } from '../motor/relieve.js';
import { animatePerson } from './persona.js';
import { Snd } from '../motor/audio.js';
import { muroEn, near, soporte } from '../motor/colisiones.js';
import { updateHead } from './rostro.js';
const BRAZO_P = 1.25, HUECO_P = .48;
// distancia a la pared en una dirección, o infinito si no hay
function rayoPared(x, z, y, a) { const s = Math.sin(a), c = Math.cos(a); for (let d = .1; d <= BRAZO_P; d += .1) if (muroEn(x + s * d, z + c * d, y)) return d; return Infinity; }
// la pared más cercana alrededor de un rumbo: devuelve hacia dónde queda
function buscaPared(x, z, y, a, abre) { let m = null, q = Infinity; for (let i = 0; i <= 8; i++) for (const s of i ? [1, -1] : [1]) { const g = a + s * abre * i / 8, d = rayoPared(x, z, y, g) + i * .012; if (d < q) { q = d; m = g; } } return q < Infinity ? { a: m, d: q } : null; }
function intentaTrepar() {
  if (P.car || P.inside || near(P.x, P.z).dentro || P.ocio || P.dead || P.stun > 0 || P.chute) return false; const m = Math.hypot(input.x, input.y) > .3, w = buscaPared(P.x, P.z, P.y + 1.3, P.a, m ? .8 : .5); if (!w || w.d > (m ? BRAZO_P : .95)) return false;
  P.trepa = { a: w.a, t: 0, ciclo: 0, gira: true, vuelca: 0 }; P.salto = null; P.air = false; P.vx = P.vz = P.vy = P.wg = 0; P.y = Math.max(P.y, .05); Snd.crash(.05); return true;
}
function sueltaPared(empuje) { const t = P.trepa; P.trepa = null; P.vy = empuje ? 4.5 : 0; P.vx = -Math.sin(t.a) * empuje; P.vz = -Math.cos(t.a) * empuje; P.speed = 0; if (empuje) P.a = t.a + Math.PI; }
/* un paso de escalada; devuelve false cuando ya no se está trepando */
function trepa(dt, salta) {
  const t = P.trepa; if (!t) return false; if (P.stun > 0 || P.dead || P.car || P.inside || P.golpeS > 9) { P.trepa = null; return false; } t.t += dt;
  if (salta && t.t > .25) { sueltaPared(5); return false; }
  const s = Math.sin(t.a), c = Math.cos(t.a);
  if (t.vuelca) {      // coronar: el cuerpo pasa por encima del borde
    t.vuelca = Math.min(1, t.vuelca + dt * 2.2); const k = t.vuelca, e = k * k * (3 - 2 * k); P.y = t.y0 + (t.y1 - t.y0) * Math.min(1, e * 1.5); P.x = t.x0 + (t.x1 - t.x0) * clamp(e * 1.8 - .8, 0, 1); P.z = t.z0 + (t.z1 - t.z0) * clamp(e * 1.8 - .8, 0, 1); if (k >= 1) { P.trepa = null; P.suelo = P.y; }
  } else {
    const v = input.b ? 7 : 3.6, sube = clamp(-input.y, -1, 1), lado = Math.abs(input.x) > .25 ? clamp(input.x, -1, 1) : 0, x0 = P.x, z0 = P.z;
    P.y += (Math.abs(sube) > .15 ? sube * v : 0) * dt; P.x += -c * lado * v * .6 * dt; P.z += s * lado * v * .6 * dt; P.y += alturaDe(x0, z0) - alturaDe(P.x, P.z); t.ciclo += (Math.abs(sube) > .15 ? Math.abs(sube) : Math.abs(lado) * .7) * v * dt * 1.7;
    let w = buscaPared(P.x, P.z, P.y + .6, t.a, .9); if (!w && lado) { P.x = x0; P.z = z0; w = buscaPared(P.x, P.z, P.y + .6, t.a, .9); }
    if (w) { t.a += angDiff(w.a, t.a) * Math.min(1, dt * 9); const f = clamp(w.d - HUECO_P, -dt * 3, dt * 3); P.x += Math.sin(w.a) * f; P.z += Math.cos(w.a) * f; t.pierde = 0; }
    else {      // se acabó la pared: al tejado, o a caer por el otro lado
      const X = P.x + s * 1.15, Z = P.z + c * 1.15, h = soporte(X, Z, P.y, 2.6); if (h > P.y - 1.2) Object.assign(t, { vuelca: .001, x0: P.x, z0: P.z, y0: P.y, x1: X, z1: Z, y1: h }); else { P.trepa = null; P.vy = 0; return false; }
    }
    if (P.y <= 0 && sube < 0 || sube < -.15 && soporte(P.x, P.z, P.y, .1) >= P.y - .02 && P.y > 0 && t.t > .3) { P.y = Math.max(0, soporte(P.x, P.z, P.y, .3)); P.trepa = null; return false; } P.y = Math.max(P.y, 0);
  }
  P.a = t.a; P.speed = 0; P.suelo = P.y; P.quieto = true; if (P.trepa) P.trepa.gira = camIdle > .8; if (camIdle > .8) cambia.camYaw(camYaw + clamp(angDiff(t.a, camYaw) * 2.5, -2.2, 2.2) * dt);
  if (P.gun) P.gun.visible = false; pintaTrepa(P.mesh, t); return true;
}
/* brazos y piernas alternos: tira el brazo de un lado mientras empuja la pierna del otro */
function pintaTrepa(m, t) {
  m.visible = true; m.position.set(P.x, P.y, P.z); m.rotation.set(0, P.a, 0, 'YXZ'); animatePerson(m, T, 0, false); const u = m.userData, w = Math.sin(t.ciclo), e = t.vuelca ? Math.sin(t.vuelca * Math.PI) : 0;
  for (const [L, k] of [['L', 1], ['R', -1]]) {
    const b = .5 + .5 * w * k, p = .5 - .5 * w * k, o = L === 'L' ? -1 : 1; u['arm' + L].rotation.x = t.vuelca ? -2.4 + e * 2.1 : -2.1 - b * .75; u['arm' + L].rotation.z = o * (.12 + (1 - b) * .22); u['elb' + L].rotation.x = t.vuelca ? -.4 - e * .6 : -.25 - (1 - b) * 1.15;
    u['leg' + L].rotation.x = t.vuelca ? -e * (k > 0 ? 1.7 : .5) : -.25 - p * 1.15; u['leg' + L].rotation.z = o * (.1 + p * .22); u['knee' + L].rotation.x = t.vuelca ? e * 1.5 : .4 + p * 1.25; u['pie' + L].rotation.x = .25;
  }
  u.torso.rotation.x = t.vuelca ? e * .7 : .08; u.torso.rotation.y = w * .13; u.pelvis.position.x = w * .03; if (u.neck) { u.neck.rotation.x = t.vuelca ? 0 : -.35; u.neck.rotation.y = -w * .12; } updateHead(m, 1, 'enfado', null, 0);
}

export { intentaTrepar, trepa };
