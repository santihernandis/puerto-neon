/* Cámara que se coloca sola detrás de quien camina: se puede jugar solo con la palanca.
   Mover la cámara con el dedo manda siempre; al rato de soltarla, y andando, vuelve a seguir. */
import { angDiff, clamp } from '../nucleo/utiles.js';
import { P, camIdle, camPitch, camYaw, cambia, input } from '../nucleo/estado.js';
const ESPERA = 2.5, ATRAS = 2.3;      // segundos sin tocar la cámara para volver a seguir; ángulo de palanca que cuenta como «hacia atrás»
const SIGUE = { libre: false, mano: false, anda: false, giro: null, t: 0 };
try { SIGUE.libre = localStorage.getItem('neonCamara') === 'libre'; } catch (e) { /* sin almacenamiento */ }
function cambiaSigue() { SIGUE.libre = !SIGUE.libre; SIGUE.giro = null; SIGUE.mano = false; try { localStorage.setItem('neonCamara', SIGUE.libre ? 'libre' : 'sigue'); } catch (e) { /* sin almacenamiento */ } }
const palanca = () => Math.atan2(input.x, -input.y);      // 0 adelante, positivo a la derecha
// rumbo que usa la palanca. Yendo hacia atrás se guarda el de partida: así se sigue recto mientras la cámara da la vuelta
function rumboPalanca() {
  const G = SIGUE.giro; if (!G) return camYaw; if (SIGUE.libre || Math.hypot(input.x, input.y) < .12 || Math.abs(angDiff(palanca(), G.s)) > .8) { SIGUE.giro = null; return camYaw; } return G.yaw;
}
function sigueCamara(dt) {
  if (input.camDrag || input.pitchDrag || input.camToca) { SIGUE.mano = true; cambia.camIdle(0); }
  const m = Math.min(1, Math.hypot(input.x, input.y)), anda = m >= .12;
  if (SIGUE.libre || P.car || P.ocio || P.dead || P.zoom || P.rag || P.stun > 0) { SIGUE.anda = false; SIGUE.giro = null; return; }
  if (SIGUE.mano && camIdle > ESPERA && anda) SIGUE.mano = false;
  if (SIGUE.mano || P.aimT > -.6) { SIGUE.t = 0; return; }      // manda el dedo, o se está apuntando
  if (anda) {
    SIGUE.anda = true; const s = palanca(), G = SIGUE.giro; let g;
    if (G) g = clamp(angDiff(G.yaw - s, camYaw) * 3, -2.6, 2.6);
    else if (Math.abs(s) > ATRAS) { g = 0; if ((SIGUE.t += dt) > .35) SIGUE.giro = { yaw: camYaw, s }; }
    else { SIGUE.t = 0; const k = Math.min(1, Math.abs(s) / .3); g = -Math.sin(s) * 1.7 * k * m * (P.run ? 1.2 : 1); }      // un temblor pequeño de la palanca apenas gira
    cambia.camYaw(camYaw + g * dt);
    const p = clamp(camPitch, .16, .62); if (p !== camPitch) cambia.camPitch(camPitch + (p - camPitch) * Math.min(1, dt * 1.5));      // si se quedó mirando al suelo o al cielo, se nivela
  } else if (SIGUE.anda && P.still > .3) {      // al pararse, termina de colocarse detrás
    const d = angDiff(P.a, camYaw); if (Math.abs(d) < .02) SIGUE.anda = false; else cambia.camYaw(camYaw + clamp(d * 3, -2.4, 2.4) * dt);
  }
}

export { SIGUE, cambiaSigue, rumboPalanca, sigueCamara };
