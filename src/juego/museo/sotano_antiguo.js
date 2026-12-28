/* Mobiliario de S1 Egipto, S2 Tesoro del Delfín, S3 Oficinas y S4 Dirección (cada sala, en su archivo bajo_*.js).
   Aquí quedan la silla y la estantería de archivo, que usan también otras salas. */
import { creaMaterialesBajo } from './mat_c.js';
import { BJ, bjEn } from './bajo_comun.js';
import { bjPantalla, bjPapel } from './bajo_papeles.js';
import { bjArchivo, bjSilla } from './bajo_muebles.js';
import { bjEgipto } from './bajo_egipto.js';
import { bjDelfin } from './bajo_delfin.js';
import { bjOficinas } from './bajo_oficinas.js';
import { bjDireccion } from './bajo_direccion.js';

function sillaOficina(K, x, z, a, col = '#2a343d') { bjSilla(bjEn(K, x, z, a), col); }

function estanteriaArchivo(K, x, z, a, ancho = 2.0, alto = 2.2) { bjArchivo(bjEn(K, x, z, a), ancho, alto); }

function amueblaAntiguoYOficinas(K, focos) {
  creaMaterialesBajo(K.OB.mats);
  BJ.usos.length = 0; BJ.vivos.length = 0;
  const pap = bjPapel(K), pant = bjPantalla(K);
  bjEgipto(K, focos, pap, pant);
  bjDelfin(K, focos, pap);
  bjOficinas(K, focos, pap, pant);
  bjDireccion(K, focos, pap);
}

export { amueblaAntiguoYOficinas, estanteriaArchivo };
