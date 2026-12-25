/* El Banco de la Villa por dentro: salas, puertas, controles, cámaras, gente y botín. Todo inventado.
   Medidas en metros desde el centro de la planta: x hacia la derecha al entrar, z hacia la calle. */
const SOTANO = -6;
// id: [x0, x1, z0, z1, suelo, alto, zona, nombre]; zona: 0 pública, 1 solo personal, 2 alta seguridad
const SALAS = {
  zaguan: [-5, 5, 24, 30, 0, 4.4, 0, 'Entrada'],
  hall: [-15, 15, 9, 24, 0, 7.6, 0, 'Patio de operaciones'],
  gestion: [15, 25, 12, 24, 0, 3.5, 0, 'Atención personal'],
  reunion: [-25, -15, 12, 24, 0, 3.5, 0, 'Sala de juntas'],
  cajas: [-13, 5, 5, 9, 0, 3.3, 1, 'Detrás de las cajas'],
  filtro: [6, 15, 5, 9, 0, 3.3, 1, 'Acceso de personal'],
  pasillo: [-25, 25, 1, 5, 0, 3.2, 1, 'Pasillo de personal'],
  descanso: [-25, -14, -8, 1, 0, 3.2, 1, 'Sala de descanso'],
  direccion: [-14, 0, -8, 1, 0, 3.4, 1, 'Dirección'],
  rellano: [0, 8, -4, 1, 0, 3.2, 2, 'Acceso al sótano'],
  recuento: [8, 14, -8, 1, 0, 3.2, 2, 'Sala de recuento'],
  control: [14, 25, -8, 1, 0, 3.2, 2, 'Sala de control'],
  escalera: [2, 6, -14, -4, 0, 3.1, 2, 'Escalera al sótano'],
  antecamara: [-4, 12, -26, -14, SOTANO, 3.8, 2, 'Antecámara'],
  archivo: [-18, -4, -26, -14, SOTANO, 3.4, 2, 'Archivo'],
  cajitas: [12, 24, -26, -14, SOTANO, 3.4, 2, 'Cajas de alquiler'],
  laser: [1, 7, -42, -26, SOTANO, 3.2, 2, 'Galería de láseres'],
  antesala: [-3, 11, -50, -42, SOTANO, 4.4, 2, 'Antesala de la cámara'],
  camara: [-6, 14, -64, -50, SOTANO, 4.2, 2, 'Cámara acorazada'],
};
// id: [sala, sala, x, z, ancho, tipo]; el eje sale solo de las salas que une
const PUERTAS_B = {
  arco: ['zaguan', 'hall', 0, 24, 2.2, 'arco'],
  gestion: ['hall', 'gestion', 15, 18, 1.8, 'libre'],
  reunion: ['hall', 'reunion', -15, 18, 1.8, 'libre'],
  vidrioR: ['hall', 'reunion', -15, 21.6, 3.2, 'vidrio'], vidrioR2: ['hall', 'reunion', -15, 14.4, 3.2, 'vidrio'],
  vidrioG: ['hall', 'gestion', 15, 21.6, 3.2, 'vidrio'],
  ventanilla1: ['hall', 'cajas', -8.5, 9, 3, 'ventanilla'], ventanilla2: ['hall', 'cajas', -4, 9, 3, 'ventanilla'], ventanilla3: ['hall', 'cajas', .5, 9, 3, 'ventanilla'],
  personal: ['hall', 'filtro', 10, 9, 1.8, 'tarjeta'],
  filtro: ['filtro', 'pasillo', 10, 5, 1.8, 'libre'],
  cajas: ['cajas', 'pasillo', -4, 5, 1.8, 'libre'],
  descanso: ['pasillo', 'descanso', -19, 1, 1.8, 'libre'],
  direccion: ['pasillo', 'direccion', -7, 1, 1.8, 'libre'],
  recuento: ['pasillo', 'recuento', 11, 1, 1.8, 'tarjeta'],
  control: ['pasillo', 'control', 19, 1, 1.8, 'tarjeta'],
  sotano: ['pasillo', 'rellano', 4, 1, 1.8, 'clave'],
  baja: ['rellano', 'escalera', 4, -4, 3.7, 'hueco'],
  llega: ['escalera', 'antecamara', 4, -14, 3.7, 'hueco'],
  archivo: ['antecamara', 'archivo', -4, -20, 1.8, 'libre'],
  cajitas: ['antecamara', 'cajitas', 12, -20, 1.8, 'tarjeta'],
  mano: ['antecamara', 'laser', 4, -26, 2, 'mano'],
  sale: ['laser', 'antesala', 4, -42, 2.2, 'hueco'],
  camara: ['antesala', 'camara', 4, -50, 2.6, 'boveda'],
};
// lo que pide cada control: [número, nombre, pista, segundos en forzarlo]
const CONTROLES = {
  tarjeta: ['Control 2', 'Puerta con tarjeta', 'Hace falta la tarjeta de un empleado.\nEn Atención personal son muy despistados', 3.5],
  clave: ['Control 3', 'Puerta con clave', 'Cuatro cifras.\nEn Dirección seguro que alguien las tiene apuntadas', 4.5],
  mano: ['Control 4', 'Lector de mano', 'Tu mano no le gusta.\nSe puede autorizar desde la sala de control', 5],
  boveda: ['Control 5', 'Cámara acorazada', 'Cuarenta centímetros de acero.\nTocará taladrar', 16],
};
// [x, z, altura desde el suelo, hacia dónde mira, cuánto barre, alcance]
const CAMARAS_B = [[14.5, 9.5, 5.2, -.8, .5, 10], [-14.5, 9.5, 5.2, .8, .5, 10], [24.6, 4.6, 2.9, -1.75, .22, 11], [-24.6, 4.6, 2.9, 1.75, .22, 11], [.4, -3.6, 2.9, .8, .45, 6], [11.6, -14.4, 3.4, -2.45, .5, 9], [-2.6, -42.4, 3.9, 2.4, .55, 9]];
const HACES = [-29, -32.2, -35.4, -38.6];      // cortinas de láser
// rutinas: [x, z, hacia dónde mira, postura, segundos]
const GENTE_B = [
  { q: 'guardia', r: [[2.6, 22.6, .4, 'cruzados', 1e9]] },
  { q: 'guardia', r: [[12, 12, -1, 'jarras', 5], [-10.5, 11.5, .9, 'relajado', 5], [-11, 21, 2, 'cruzados', 6], [11, 20.5, -2, 'relajado', 5]] },
  { q: 'guardia', r: [[-19, 3, 1.57, 'relajado', 3], [22, 3, -1.57, 'jarras', 4], [4, 3.2, 0, 'cruzados', 4]] },
  { q: 'guardia', r: [[20.6, -5.2, Math.PI, 'banco', 26], [16.4, -1.6, .6, 'habla', 7]] },
  { q: 'guardia', r: [[8.6, -18, -.6, 'cruzados', 7], [-1.6, -23.6, .8, 'relajado', 5], [-14, -20, 1.57, 'jarras', 5]] },
  { q: 'guardia', r: [[9, -45, -2, 'cruzados', 8], [-1, -46.5, 2, 'relajado', 7]] },
  { q: 'empleado', id: 'gestor', r: [[20, 15.4, 0, 'banco', 15], [-13.2, 12.2, -1.6, 'relajado', 11]] },
  { q: 'empleado', id: 'cajera1', r: [[-8.5, 7.5, 0, 'habla', 1e9]] },
  { q: 'empleado', id: 'cajera3', r: [[.5, 7.5, 0, 'relajado', 1e9]] },
  { q: 'empleado', id: 'jefa', r: [[-7, -5.6, 0, 'banco', 24], [-21.6, -5.6, Math.PI, 'relajado', 16]] },
  { q: 'cliente', r: [[-8.5, 10.6, Math.PI, 'habla', 20], [-7, 17, 0, 'graba', 14]] },
  { q: 'cliente', r: [[.5, 10.6, Math.PI, 'relajado', 24], [6, 16.4, 2, 'jarras', 10]] },
  { q: 'cliente', r: [[12.9, 14.6, -1.57, 'banco', 1e9]] },
  { q: 'cliente', r: [[20, 18.6, Math.PI, 'banco', 1e9]] },
];
// botín suelto: [x, z, qué se lee en el botón, mínimo, máximo, texto al cogerlo]
const BOTIN_B = {
  recuento: [11, -6.1, 'Vaciar la mesa de recuento', 900, 1500, 'Billetes contados. Ahora hay que volver a contarlos'],
  caja1: [22.8, -17, 'Forzar una caja de alquiler', 200, 900, 'Un reloj que atrasa y dinero que no'],
  caja2: [22.8, -23, 'Forzar una caja de alquiler', 150, 1100, 'Cartas de amor, un diente de oro y unos billetes'],
  caja3: [17.5, -25, 'Forzar una caja de alquiler', 0, 700, 'Alguien guardaba aquí cromos. Y algo de dinero'],
  jefa: [-12.6, -6.9, 'Abrir la caja de Dirección', 700, 1300, 'Caja fuerte abierta: la clave era su cumpleaños'],
};

export { BOTIN_B, CAMARAS_B, CONTROLES, GENTE_B, HACES, PUERTAS_B, SALAS, SOTANO };
