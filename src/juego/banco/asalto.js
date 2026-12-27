/* Cierre del banco: al coger la joya caen las persianas, se cortan las tarjetas y bajan los vigilantes en dos oleadas. */
import { SITIOS_B } from '../../contenido/banco.js';
import { T } from '../../nucleo/estado.js';
import { Snd } from '../../motor/audio.js';
import { zonaBanco } from './registro.js';
import { empleaB } from '../banco.js';
const BOTE = SITIOS_B.montacargas, AS = { olas: [] };
function asaltaBanco(BK) { AS.olas = [[T + .1, [[5, -52], [13, -45]]], [T + 22, [[-8, -52], [-8, -60]]]]; Snd.boom(); BK.suena('Cierre total: que no salga nadie', 60); }
zonaBanco({ id: 'asalto', salas: [], alEntrar() { AS.olas = []; }, apaga() { AS.olas = []; },
  cada(dt, x, z, BK) { while (AS.olas.length && T > AS.olas[0][0]) { for (const [a, b] of AS.olas.shift()[1]) empleaB({ q: 'guardia', chaleco: 1, r: [[a, b, 0, 'alerta', 1e9]] }); BK.suena('Refuerzos en el sótano', 5); } } });

export { BOTE, asaltaBanco };
