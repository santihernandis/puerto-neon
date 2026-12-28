/* Mobiliario de S5 Climatización y gas, S6 Cuartel y armería y S7 Centro de control (cada sala, en su archivo bajo_*.js).
   S8 y S9 están en boveda_laser.js y boveda_esclusa.js. */
import { bjPantalla, bjPapel } from './bajo_papeles.js';
import { bjGas } from './bajo_gas.js';
import { bjCuartel } from './bajo_cuartel.js';
import { bjControl } from './bajo_control.js';

function amueblaSeguridadS(K, focos) {
  const pap = bjPapel(K), pant = bjPantalla(K);
  bjGas(K, focos, pap);
  bjCuartel(K, focos, pap);
  bjControl(K, focos, pap, pant);
}

export { amueblaSeguridadS };
