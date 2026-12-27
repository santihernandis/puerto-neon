/* Sótano: cuerpo de guardia, recuento, cajas de alquiler, máquinas, archivo, galería de ronda, láseres y antesala. */
import { zonaBanco } from './registro.js';
import { SOT_SALAS, sotMateriales, sotPapeles, sotPiezas } from './sotano_piezas.js';
import { sotAntecamara, sotRecuento } from './sotano_guardia.js';
import { sotCajitas } from './sotano_cajas.js';
import { sotArchivo, sotTecnica } from './sotano_bajos.js';
import { sotAntesala, sotLaser, sotRonda } from './sotano_ronda.js';
import { SOT_BOTIN, SOT_GENTE, sotCada, sotContexto, sotEntra, sotSale } from './sotano_logica.js';
zonaBanco({
  id: 'sotano', salas: SOT_SALAS, luces: Object.fromEntries(SOT_SALAS.map(s => [s, false])),
  acabados: { antecamara: ['sot_cuartel', 'loseta', 3], recuento: ['sot_azulejo', 'loseta', 2.4], cajitas: ['sot_nogal', 'moqueta', 3], tecnica: ['sot_ladrillo', 'sot_solera', 4], archivo: ['hormigon', 'sot_solera', 4], ronda: ['hormigon', 'sot_solera', 4], laser: ['acero', 'sot_chapa', 1.2], antesala: ['sot_piedra', 'marmol', 2.6] },
  techo: { antecamara: '#4a5153', recuento: '#7d8484', cajitas: '#3a2a1f', tecnica: '#2f2a28', archivo: '#4b5053', ronda: '#3a4043', laser: '#30363a', antesala: '#232a28' },
  materiales: sotMateriales,
  amuebla(K) { sotPapeles(K); const Q = sotPiezas(K); sotAntecamara(K, Q); sotRecuento(K, Q); sotCajitas(K, Q); sotTecnica(K, Q); sotArchivo(K, Q); sotRonda(K, Q); sotLaser(K, Q); sotAntesala(K, Q); },
  gente: SOT_GENTE, alEntrar: sotEntra, apaga: sotSale, cada: sotCada, contexto: sotContexto, botin: SOT_BOTIN,
});
