/* Datos del Sótano del Museo del Prado (Nivel -1, cota -6 m):
   12 salas (Arte Antiguo, Oficinas Subterráneas, Seguridad x2, Bóveda Cero y Metro Fantasma),
   puertas, 13 cámaras en esquinas, 6 guardias tácticos con metralleta, láseres 3D, gas y 4 Secretos de Estado. */

const SOTANO_M = -6;

// [x0, x1, z0, z1, y, alto, nombre, pared, suelo, zona]
// zona: 0 = público subterráneo, 1 = oficinas personal, 2 = seguridad x2 / bóveda, 3 = túnel/escape
const SALAS_S = {
  s_egipto:    [-6, 6, 4, 16, SOTANO_M, 4.8, 'S1 · Egipto y Antigüedad', 'mu_egipto', 'mu_piedra', 0],
  s_delfin:    [-18, -6, 6, 16, SOTANO_M, 4.8, 'S2 · Tesoro del Delfín', 'mu_egipto', 'mu_piedra', 0],
  s_oficinas:  [-6, 6, -6, 4, SOTANO_M, 3.4, 'S3 · Oficinas Subterráneas', 'mu_oficina', 'mu_loseta', 1],
  s_direccion: [-17, -6, -6, 4, SOTANO_M, 3.4, 'S4 · Dirección Subterránea', 'mu_oficina', 'mu_parque', 1],
  s_gas:       [-17, -6, -15, -6, SOTANO_M, 3.4, 'S5 · Climatización y Gas Halón', 'mu_hormigon', 'mu_cemento', 1],
  s_cuartel:   [6, 18, -6, 5, SOTANO_M, 3.6, 'S6 · Cuartel y Armería', 'mu_hormigon', 'mu_cemento', 2],
  s_control:   [6, 18, -15, -6, SOTANO_M, 3.6, 'S7 · Centro Neurálgico', 'mu_acero', 'mu_cemento', 2],
  s_laseres:   [-6, 6, -15, -6, SOTANO_M, 3.8, 'S8 · Corredor Láser 3D', 'mu_acero', 'mu_cemento', 2],
  s_esclusa:   [-4, 4, -22, -15, SOTANO_M, 3.8, 'S9 · Esclusa Biométrica', 'mu_acero', 'mu_cemento', 2],
  s_boveda:    [6, 20, -27, -15, SOTANO_M, 4.5, 'S10 · Bóveda Cero (Secretos)', 'mu_boveda', 'mu_cemento', 2],
  s_ducto:     [-19.2, -17, -20.5, 7, SOTANO_M, 1.5, 'S11 · Conducto Técnico', 'mu_acero', 'mu_acero', 2],
  s_metro:     [20, 30, -25, -17, SOTANO_M, 3.6, 'S12 · Andén Metro Fantasma', 'mu_tunel', 'mu_cemento', 3],
};

// [salaA, salaB, x, z, ancho, tipo]
// tipos: 'hueco', 'libre', 'tarjeta', 'clave', 'esclusa', 'boveda', 'rejilla', 'tunel'
const PUERTAS_S = {
  s_antiguo:  ['s_egipto', 's_delfin', -6, 11, 2.8, 'hueco'],
  s_ofi:      ['s_egipto', 's_oficinas', 0, 4, 2.2, 'tarjeta'],
  s_dir:      ['s_oficinas', 's_direccion', -6, -1, 2.0, 'libre'],
  s_valvula:  ['s_direccion', 's_gas', -11.5, -6, 2.0, 'libre'],
  s_cuar:     ['s_oficinas', 's_cuartel', 6, -1, 2.0, 'tarjeta'],
  s_ctrl:     ['s_cuartel', 's_control', 12, -6, 2.2, 'clave'],
  s_paso_las: ['s_oficinas', 's_laseres', 0, -6, 2.4, 'tarjeta'],
  s_paso_esc: ['s_laseres', 's_esclusa', 0, -15, 2.2, 'clave'],
  s_paso_bov: ['s_esclusa', 's_boveda', 5, -18.5, 2.4, 'boveda'],
  s_rej_delf: ['s_delfin', 's_ducto', -17, 6.2, 1.1, 'rejilla'],
  s_rej_gas:  ['s_gas', 's_ducto', -17, -10.5, 1.1, 'rejilla'],
  s_tunel:    ['s_boveda', 's_metro', 20, -21, 2.2, 'tunel'],
};

const SITIOS_S = {
  sube_rotonda: [0, 14.5],
  sube_peines: [16.2, -7.8],
  sube_rest: [-15.2, 2.2],
  tarjeta_ofi: [-2.2, -2.5],
  caja_dir: [-14.5, -3.5],
  valvula_gas: [-11.5, -13.2],
  armero_gas: [15.5, 2.8],
  consola_s7: [12.0, -13.2],
  falso_fondo: [-16.5, 7.5],
  tunel_frente: [21.6, -21.0],
  escape_calle: [28.4, -21.0],
};

// 13 cámaras en las esquinas del sótano: [x, z, yRel, anguloBase, amplitudBarrido, alcance]
const CAMARAS_S = [
  [-5.6, -14.6, 3.3, .78, .55, 11],
  [5.6, -14.6, 3.3, 2.35, .55, 11],
  [-5.6, -6.4, 3.3, -.78, .55, 11],
  [5.6, -6.4, 3.3, -2.35, .55, 11],
  [6.4, -26.6, 3.9, .78, .5, 11],
  [19.6, -26.6, 3.9, 2.35, .5, 11],
  [6.4, -15.4, 3.9, -.78, .5, 11],
  [19.6, -15.4, 3.9, -2.35, .5, 11],
  [17.6, 4.6, 3.2, -2.35, .5, 10],
  [6.4, 4.6, 3.2, -.78, .5, 10],
  [17.6, -14.6, 3.2, 2.35, .5, 10],
  [5.6, 3.6, 3.0, -2.35, .5, 9],
  [-5.6, -5.6, 3.0, .78, .5, 9],
];

// 6 guardias tácticos con metralleta: { id, r: [[x, z, ang, pose, segs], ...] }
const GUARDIAS_S = [
  { id: 'tactico1', r: [[9.5, 2.5, 0, 'relajado', 5], [14.5, 2.5, Math.PI, 'relajado', 5], [12.0, -2.5, Math.PI / 2, 'relajado', 6]] },
  { id: 'tactico2', r: [[14.5, -2.5, Math.PI, 'relajado', 6], [9.5, -2.5, 0, 'relajado', 6]] },
  { id: 'tactico3', r: [[10.5, -9.5, Math.PI, 'relajado', 7], [15.0, -10.5, -Math.PI / 2, 'relajado', 7]] },
  { id: 'tactico4', r: [[-2.5, -8.0, Math.PI / 2, 'relajado', 6], [2.5, -8.0, -Math.PI / 2, 'relajado', 6]] },
  { id: 'tactico5', r: [[9.0, -17.5, Math.PI / 2, 'relajado', 7], [17.0, -17.5, -Math.PI / 2, 'relajado', 7]] },
  { id: 'tactico6', r: [[13.0, -24.5, 0, 'relajado', 8], [17.0, -24.5, Math.PI, 'relajado', 8]] },
];

// Haces láser móviles en S8 (Corredor Láser 3D)
const LASERES_S = [-13.5, -11.5, -9.5, -7.5];

// 4 Secretos de Estado en Bóveda Cero (S10)
const SECRETOS_S = [
  {
    id: 'escorial', x: 9.2, z: -24.2, valor: 45000,
    nombre: 'Expediente «Operación Escorial 1939»',
    desc: 'Inventario clasificado de obras evacuadas que nunca regresaron al catálogo público.',
  },
  {
    id: 'codice', x: 13.0, z: -21.0, valor: 55000,
    nombre: 'El Códice del Subsuelo de Madrid',
    desc: 'Planos secretos de los túneles antiguos que enlazan Palacio Real, Banco de España y el Prado.',
  },
  {
    id: 'consorcio', x: 16.8, z: -24.2, valor: 80000,
    nombre: 'La Caja Negra del Consorcio',
    desc: 'Actas y discos cifrados que implican al Consorcio de Puerto Neón en operaciones ocultas.',
  },
  {
    id: 'dama', x: 16.8, z: -18.0, valor: 60000,
    nombre: 'Lienzo sin catalogar «La Dama Oculta»',
    desc: 'Retrato del siglo XVII custodiado tras doble bastidor fuera de inventario oficial.',
  },
];

export { CAMARAS_S, GUARDIAS_S, LASERES_S, PUERTAS_S, SALAS_S, SECRETOS_S, SITIOS_S };
