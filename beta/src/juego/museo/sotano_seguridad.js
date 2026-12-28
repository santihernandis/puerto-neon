/* Mobiliario táctico e industrial de Seguridad x2 en el Sótano:
   S5 Gas Halón y Calderas, S6 Cuartel y Armería (metralletas y máscaras antigás),
   S7 Centro Neurálgico (16 monitores, racks, sismógrafo, 3 puestos), S8 Láseres 3D y S9 Esclusa Biométrica. */
import { LASERES_S } from '../../contenido/museo_sotano.js';
import { gfx } from '../../motor/gfx.js';
import { sillaOficina } from './sotano_antiguo.js';

function amueblaSeguridadS(K, focos) {
  const seg = gfx.low ? 6 : 12;

  /* ---------- S5 · CLIMATIZACIÓN, CALDERAS Y GAS HALÓN ---------- */
  // 3 depósitos presurizados con cúpula semiesférica, patas de acero y manómetros legibles
  for (let i = 0; i < 3; i++) {
    const gx = -14.8 + i * 2.2;
    K.cil(gx, .25, -13.4, .62, .62, 2.2, '#d4a62a', seg, 'metal');
    K.bola(gx, 2.45, -13.4, .62, .35, .62, '#c69820', 8, 'metal');
    K.c(gx, 0, -13.4, 1.35, .25, 1.35, '#3b4248', true, 'metal');
    K.hojaPared('sot_papeles', 10, gx, 1.65, -12.76, .42, .42, 0); // manómetro legible
  }
  // Red de tuberías aéreas (Gas Halón verde lima + Agua azul + Contraincendios roja)
  K.c(-11.5, 2.95, -10.5, .22, .22, 8.2, '#a8e61d', false, 'metal');
  K.c(-13.8, 2.85, -10.5, .14, .14, 8.2, '#e63946', false, 'metal');
  K.c(-9.2, 2.85, -10.5, .14, .14, 8.2, '#3a86ff', false, 'metal');
  // Rueda roja de purga manual con válvula y tubo bajante en (-11.5, -13.0)
  K.cil(-11.5, 0, -12.4, .12, .12, 2.95, '#a8e61d', 8, 'metal');
  K.torno(-11.5, 1.32, -12.22, [[0, 0], [.32, 0], [.32, .08], [.24, .08], [.24, .02], [0, .02]], '#e63946', 10, 'metal');
  // Mesa de mantenimiento con planos, caja de herramientas y cuadro eléctrico
  K.c(-8.0, 0, -12.2, 2.2, .85, 1.0, '#4c545c', true, 'metal');
  K.hoja('sot_papeles', 8, -8.2, .87, -12.2, .75, .55, 0);
  K.c(-7.2, .85, -12.1, .45, .22, .26, '#c1121f', false, 'metal'); // caja herramientas roja
  K.c(-16.75, 1.1, -9.5, .22, 1.4, 1.6, '#394047', true, 'metal'); // cuadro eléctrico
  for (let i = 0; i < 4; i++) K.luz(-16.62, 1.55, -10.0 + i * .32, .03, .08, .08, i % 2 ? '#5fe08a' : '#ffb84a');
  K.hojaPared('sot_papeles', 11, -11.5, 2.4, -14.82, 3.2, .68, 0);

  /* ---------- S6 · CUARTEL DE GUARDIA Y ARMERÍA TÁCTICA ---------- */
  // Mesa táctica central con mapa de operaciones y 4 sillas alrededor
  K.c(12.0, 0, -.4, 3.2, .82, 1.5, '#343b42', true, 'metal');
  K.hoja('sot_papeles', 8, 12.0, .84, -.4, 1.6, 1.0, 0);
  for (const dx of [-.9, .9]) for (const dz of [-1.2, 1.2]) sillaOficina(K, 12.0 + dx, -.4 + dz, dz > 0 ? Math.PI : 0, '#222830');
  // Taquillas de los guardias con banco de vestuario delante
  for (let i = 0; i < 6; i++) {
    K.c(17.45, 0, -4.4 + i * 1.1, .65, 2.15, 1.0, i % 2 ? '#3b454e' : '#323b44', true, 'metal');
    K.c(17.11, 1.2, -4.4 + i * 1.1, .03, .18, .04, '#c8a24a', false, 'mu_oro');
  }
  K.c(15.6, 0, -1.5, .55, .44, 4.2, '#6a4b30', true, 'mu_nogal');
  // Armero táctico con metralletas colgadas, cajas de munición y 4 Máscaras Antigás en estante iluminado
  K.c(15.5, 0, 4.35, 3.2, 2.1, .65, '#252b30', true, 'metal');
  K.luz(15.5, 1.92, 4.02, 2.8, .06, .04, '#a8e61d');
  // 4 Máscaras Antigás modeladas (visor + filtros laterales)
  for (let i = 0; i < 4; i++) {
    const mx = 14.4 + i * .72;
    K.cil(mx, 1.22, 4.18, .12, .14, .22, '#1a1e22', 8, 'liso');
    K.cil(mx - .11, 1.18, 4.08, .055, .055, .1, '#4a543c', 6, 'metal');
    K.cil(mx + .11, 1.18, 4.08, .055, .055, .1, '#4a543c', 6, 'metal');
    K.c(mx, 1.32, 4.05, .16, .08, .03, '#88e0e8', false, 'luz');
  }
  // Cajas de munición verde militar y armero de metralletas en pared Oeste de S6
  for (let i = 0; i < 3; i++) K.c(7.2 + i * .75, 0, 4.2, .62, .38, .42, '#3d4f34', true, 'metal');
  K.c(7.2, .38, 4.2, .56, .34, .38, '#4a5c40', false, 'metal');
  K.hojaPared('sot_papeles', 12, 15.5, 2.45, 4.02, 2.4, .52, Math.PI); // rótulo Armero Máscaras
  K.hojaPared('sot_papeles', 13, 9.2, 1.9, 4.82, 2.4, 1.2, Math.PI); // pizarra táctica de turnos

  /* ---------- S7 · CENTRO NEURÁLGICO (16 MONITORES, 3 PUESTOS, RACKS Y SISMÓGRAFO) ---------- */
  // Consola en U con 3 puestos de operadores, teclados y sillas
  K.c(12.0, 0, -13.2, 5.2, .9, 1.1, '#232930', true, 'metal');
  K.c(9.2, 0, -11.6, 1.0, .9, 2.4, '#232930', true, 'metal');
  K.c(14.8, 0, -11.6, 1.0, .9, 2.4, '#232930', true, 'metal');
  for (const ox of [10.4, 12.0, 13.6]) {
    K.c(ox, .92, -13.0, .55, .03, .22, '#181c20', false, 'liso');
    sillaOficina(K, ox, -12.0, Math.PI, '#1f2833');
  }
  // Pantalla de sismógrafo en vivo en el ala izquierda de la consola
  K.c(9.2, .92, -11.4, .18, .42, .68, '#1a2026', false, 'metal');
  K.hojaPared('sot_papeles', 14, 9.3, 1.15, -11.4, .6, .36, Math.PI / 2);
  // 4 Racks de servidores con LEDs parpadeantes flanqueando el muro de monitores
  for (const rx of [7.2, 8.2, 15.8, 16.8]) {
    K.c(rx, 0, -14.35, .82, 2.45, .85, '#1d2228', true, 'metal');
    for (let j = 0; j < 6; j++) K.luz(rx, .45 + j * .34, -13.91, .52, .04, .02, j % 2 ? '#4db8ff' : '#5fe08a');
  }
  K.hojaPared('sot_papeles', 15, 16.2, 2.25, -6.18, 2.1, .48, Math.PI); // rótulo Montacargas M1

  /* ---------- S8 · CORREDOR LÁSER 3D Y BALDOSAS ACÚSTICAS ---------- */
  // Cuadrícula real de baldosas de presión acústica con marcos ámbar en el suelo
  for (let bx = -4.5; bx <= 4.5; bx += 2.25) for (let bz = -13.5; bz <= -7.5; bz += 2.0) {
    K.c(bx, .01, bz, 1.9, .025, 1.65, '#2b3036', false, 'metal');
    K.luz(bx, .038, bz, 1.94, .01, .04, '#ff6b35');
  }
  // Columnas emisoras láser industriales a izquierda y derecha de cada plano
  for (const lz of LASERES_S) for (const sx of [-5.68, 5.68]) {
    K.c(sx, 0, lz, .28, 3.2, .36, '#22262c', true, 'metal');
    for (let k = 0; k < 4; k++) K.luz(sx - Math.sign(sx) * .15, .4 + k * .65, lz, .03, .08, .08, '#ff2030');
  }
  K.hojaPared('sot_papeles', 6, -4.0, 2.2, -6.18, 2.2, .55, Math.PI);

  /* ---------- S9 · ESCLUSA BIOMÉTRICA ESTANCA ---------- */
  // Plataforma circular de báscula en el centro del suelo + lector de retina + 4 boquillas de Gas Halón
  K.cil(0, 0, -18.5, 1.35, 1.42, .08, '#3b4248', 14, 'metal');
  K.luz(0, .09, -18.5, 1.9, .015, .06, '#4db8ff');
  K.c(-2.4, 0, -18.5, .36, 1.45, .36, '#2b3238', true, 'metal'); // poste escáner de retina
  K.luz(-2.2, 1.35, -18.5, .04, .18, .22, '#3ee6e0');
  for (const sx of [-3.2, 3.2]) for (const sz of [-21.2, -15.8]) {
    K.cil(sx, 3.45, sz, .18, .26, .35, '#a8e61d', 8, 'metal'); // 4 boquillas de gas en el techo
    K.luz(sx, 3.42, sz, .16, .04, .16, '#ffb84a');
  }
  focos.push({ x: 12.0, y: 3.1, z: -12.0, c: '#c8ecff', i: 11, al: 9 }, { x: 0, y: 3.2, z: -18.5, c: '#ffe0cc', i: 10, al: 8 });
}

export { amueblaSeguridadS };
