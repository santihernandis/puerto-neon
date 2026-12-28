/* Mobiliario táctico e industrial de Seguridad x2 en el Sótano:
   S5 Gas Halón y Calderas, S6 Cuartel y Armería (metralletas y máscaras antigás),
   S7 Centro Neurálgico (16 monitores, racks, sismógrafo, 3 puestos), S8 Láseres 3D y S9 Esclusa Biométrica. */
import { LASERES_S } from '../../contenido/museo_sotano.js';
import { gfx } from '../../motor/gfx.js';
import { bjPantalla, bjPapel } from './bajo_papeles.js';
import { bjGas } from './bajo_gas.js';
import { bjCuartel } from './bajo_cuartel.js';
import { bjControl } from './bajo_control.js';

function amueblaSeguridadS(K, focos) {
  const seg = gfx.low ? 6 : 12;

  const pap = bjPapel(K), pant = bjPantalla(K);
  bjGas(K, focos, pap);
  bjCuartel(K, focos, pap);
  bjControl(K, focos, pap, pant);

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
  focos.push({ x: 0, y: 3.2, z: -18.5, c: '#ffe0cc', i: 10, al: 8 });
}

export { amueblaSeguridadS };
