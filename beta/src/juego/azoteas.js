/* Colocar al jugador en lo alto de algo, ya de pie. Los tejados son suelo: los resuelve motor/colisiones.js y se sube trepando (personajes/trepar.js) o volando. */
import { P, cambia } from '../nucleo/estado.js';
import { soporte } from '../motor/colisiones.js';
function ponAlto(x, z, y, a) { P.x = x; P.z = z; P.y = P.suelo = y === undefined ? soporte(x, z, 500) : y; P.vx = P.vz = P.vy = 0; P.salto = P.trepa = null; P.a = a || 0; P.air = false; cambia.camYaw(P.a); }
