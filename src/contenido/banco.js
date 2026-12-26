/* El Banco de España del juego, por dentro: plano, puertas, controles y sitios clave. Recreación libre, no copia el edificio real ni sus obras.
   Medidas en metros desde el centro: x hacia la derecha al entrar, z hacia la calle. El plano dibujado está en docs/BANCO.md.
   Aquí va lo que comparten todas las zonas; los muebles, la gente y lo que se puede hacer en cada una, en src/juego/banco/<zona>.js. */
const SOTANO = -6;
// id: [x0, x1, z0, z1, suelo, alto, zona, nombre]; zona: 0 pública, 1 solo personal, 2 alta seguridad
const SALAS = {
  // planta noble
  zaguan: [-5, 5, 38, 45, 0, 5, 0, 'Vestíbulo'],
  hall: [-18, 18, 16, 38, 0, 9.6, 0, 'Patio de operaciones'],
  gestion: [18, 28, 27, 38, 0, 3.8, 0, 'Atención personal'],
  juntas: [-28, -18, 27, 38, 0, 3.8, 0, 'Sala de juntas'],
  gabinete: [-28, -18, 16, 27, 0, 4.2, 0, 'Gabinete de monedas'],
  notaria: [18, 28, 16, 27, 0, 3.8, 0, 'Notaría'],
  cajas: [-14, 10, 12, 16, 0, 3.6, 1, 'Detrás de las cajas'],
  filtro: [10, 18, 12, 16, 0, 3.4, 1, 'Acceso de personal'],
  vestuario: [-28, -14, 12, 16, 0, 3.2, 1, 'Vestuario de vigilantes'],
  // oficinas
  pasillo: [-28, 28, 7, 12, 0, 4.2, 1, 'Galería de personal'],
  becarios: [-28, -6, -13, 7, 0, 3.8, 1, 'Becarios y almacén'],
  jefes: [-28, -17, -22, -13, 0, 3.4, 1, 'Jefatura de sección'],
  subdireccion: [-17, -6, -22, -13, 0, 3.6, 1, 'Subdirección'],
  secretaria: [-17, -6, -31, -22, 0, 3.8, 1, 'Secretaría de Dirección'],
  director: [-32, -17, -36, -22, 0, 5.4, 1, 'Despacho del director'],
  pasadizo: [-20, -17, -50, -36, 0, 2.7, 2, 'Pasadizo'],
  // privados y seguridad
  mafia: [-6, 4, -3, 7, 0, 3.4, 1, 'Sala privada 1'],
  famoso: [4, 14, -3, 7, 0, 3.4, 1, 'Sala privada 2'],
  descanso: [14, 28, -3, 7, 0, 3.4, 1, 'Sala de descanso'],
  seguridad: [-6, 28, -8, -3, 0, 3.2, 2, 'Pasillo de seguridad'],
  control: [14, 28, -17, -8, 0, 3.4, 2, 'Sala de control'],
  armeria: [4, 14, -17, -8, 0, 3.2, 2, 'Armería'],
  rellano: [-4, 4, -17, -8, 0, 3.2, 2, 'Acceso al sótano'],
  conducto: [-6, -4, -17, -8, 0, 1.2, 1, 'Conducto'],
  escalera: [-3, 1, -29, -17, 0, 3.1, 2, 'Escalera al sótano'],
  // sótano
  antecamara: [-6, 16, -42, -29, SOTANO, 3.8, 2, 'Cuerpo de guardia'],
  recuento: [16, 28, -42, -29, SOTANO, 3.6, 2, 'Sala de recuento'],
  cajitas: [16, 28, -56, -42, SOTANO, 3.6, 2, 'Cajas de alquiler'],
  tecnica: [-17, -6, -50, -36, SOTANO, 3.8, 2, 'Sala de máquinas'],
  archivo: [-26, -6, -64, -50, SOTANO, 3.6, 2, 'Archivo'],
  ronda: [-6, 16, -56, -42, SOTANO, 4.4, 2, 'Galería de ronda'],
  laser: [1, 9, -74, -56, SOTANO, 3.4, 2, 'Galería de láseres'],
  antesala: [-6, 16, -86, -74, SOTANO, 5, 2, 'Antesala de la cámara'],
  camara: [-14, 24, -112, -86, SOTANO, 7.4, 2, 'Cámara del oro'],
};
// salas en cuesta: bajan de la planta noble al sótano entre dos z
const RAMPAS_B = { escalera: [-17, -29], pasadizo: [-36, -50] };
/* id: [sala, sala, x, z, ancho, tipo]; el eje sale solo de las salas que une.
   Tipos: libre, hueco, arco, vidrio, ventanilla; con control: tarjeta, clave, timbre, mano, boveda; solo a gatas: rejilla; librería que gira: oculta */
const PUERTAS_B = {
  arco: ['zaguan', 'hall', 0, 38, 2.6, 'arco'],
  gestion: ['hall', 'gestion', 18, 31, 1.8, 'libre'], vidrioG: ['hall', 'gestion', 18, 35, 3.2, 'vidrio'],
  juntas: ['hall', 'juntas', -18, 31, 1.8, 'libre'], vidrioJ: ['hall', 'juntas', -18, 35, 3.2, 'vidrio'],
  gabinete: ['hall', 'gabinete', -18, 21, 2, 'libre'],
  notaria: ['hall', 'notaria', 18, 21, 1.8, 'libre'],
  ventanilla1: ['hall', 'cajas', -11, 16, 2.6, 'ventanilla'], ventanilla2: ['hall', 'cajas', -7, 16, 2.6, 'ventanilla'], ventanilla3: ['hall', 'cajas', -3, 16, 2.6, 'ventanilla'], ventanilla4: ['hall', 'cajas', 1, 16, 2.6, 'ventanilla'], ventanilla5: ['hall', 'cajas', 5, 16, 2.6, 'ventanilla'],
  personal: ['hall', 'filtro', 14, 16, 1.8, 'tarjeta'],
  filtro: ['filtro', 'pasillo', 14, 12, 1.8, 'libre'],
  cajas: ['cajas', 'pasillo', -2, 12, 1.8, 'libre'],
  vestuario: ['vestuario', 'pasillo', -21, 12, 1.8, 'libre'],
  becarios: ['pasillo', 'becarios', -17, 7, 2.4, 'libre'],
  mafia: ['pasillo', 'mafia', -1, 7, 1.7, 'libre'],
  famoso: ['pasillo', 'famoso', 9, 7, 1.7, 'libre'],
  descanso: ['pasillo', 'descanso', 21, 7, 1.8, 'libre'],
  jefes: ['becarios', 'jefes', -22.5, -13, 1.8, 'libre'],
  subdireccion: ['jefes', 'subdireccion', -17, -17.5, 1.8, 'tarjeta'],
  secretaria: ['subdireccion', 'secretaria', -11.5, -22, 1.8, 'libre'],
  director: ['secretaria', 'director', -17, -26.5, 2, 'timbre'],
  libreria: ['director', 'pasadizo', -18.5, -36, 1.5, 'oculta'],
  sotanillo: ['pasadizo', 'archivo', -18.5, -50, 2.7, 'hueco'],
  seguridad: ['descanso', 'seguridad', 21, -3, 1.8, 'tarjeta'],
  control: ['seguridad', 'control', 24, -8, 1.8, 'tarjeta'],
  armeria: ['seguridad', 'armeria', 9, -8, 1.8, 'tarjeta'],
  sotano: ['seguridad', 'rellano', 0, -8, 1.8, 'clave'],
  rejilla1: ['becarios', 'conducto', -6, -10.5, 1.5, 'rejilla'], rejilla2: ['conducto', 'rellano', -4, -14.5, 1.5, 'rejilla'],
  baja: ['rellano', 'escalera', -1, -17, 3.7, 'hueco'], llega: ['escalera', 'antecamara', -1, -29, 3.7, 'hueco'],
  recuento: ['antecamara', 'recuento', 16, -35, 1.8, 'tarjeta'], cajitas2: ['recuento', 'cajitas', 22, -42, 1.8, 'libre'],
  tecnica: ['antecamara', 'tecnica', -6, -39, 1.8, 'libre'], tecArchivo: ['tecnica', 'archivo', -11.5, -50, 1.8, 'libre'],
  rejilla3: ['tecnica', 'ronda', -6, -46, 1.5, 'rejilla'], archivo: ['archivo', 'ronda', -6, -53, 1.8, 'tarjeta'],
  mano: ['antecamara', 'ronda', 5, -42, 2, 'mano'], cajitas: ['ronda', 'cajitas', 16, -49, 1.8, 'tarjeta'],
  laser: ['ronda', 'laser', 5, -56, 2.4, 'hueco'], sale: ['laser', 'antesala', 5, -74, 2.4, 'hueco'],
  camara: ['antesala', 'camara', 5, -86, 3.2, 'boveda'],
};
// puertas que no se abren: [x, z, giro (hacia dónde mira la hoja), rótulo, lo que pasa al probarla]
const FALSAS_B = [
  [-27.85, 9.5, 1.57, 'ARCHIVO MUERTO', 'Cerrada. Dentro se oye toser a alguien'],
  [27.85, 9.5, -1.57, 'OBJETOS PERDIDOS', 'Cerrada. La llave también se ha perdido'],
  [-24.5, 7.15, 0, 'LIMPIEZA', 'Cerrada. Huele a lejía y a secretos'],
  [4, 11.85, 3.14, 'NO MOLESTAR', 'Cerrada. Alguien contesta: «¡Ocupado hasta 2031!»'],
  [15.6, 7.15, 0, 'COMITÉ DE COMITÉS', 'Cerrada. Están decidiendo si abren'],
  [-10, 11.85, 3.14, 'QUEJAS', 'Cerrada, tapiada por dentro y con telarañas'],
  [-14.2, 0, -1.57, 'SERVIDORES', 'Cerrada. Hace un calor sospechoso'],
];
// lo que pide cada control: [nombre corto, nombre, pista, segundos en forzarlo]
const CONTROLES = {
  tarjeta: ['Control de tarjeta', 'Puerta con tarjeta', 'Hace falta la tarjeta de un empleado.\nEn Atención personal son muy despistados', 3.5],
  timbre: ['Control de secretaría', 'Puerta con timbre', 'La abre la secretaria desde su mesa.\nHay un botón debajo', 4],
  clave: ['Control de clave', 'Puerta con clave', 'Cuatro cifras.\nEn Subdirección seguro que alguien las tiene apuntadas', 4.5],
  mano: ['Control de mano', 'Lector de mano', 'Tu mano no le gusta.\nSe puede autorizar desde la sala de control', 5],
  boveda: ['Cámara', 'Cámara del oro', 'Cuarenta centímetros de acero.\nTocará taladrar', 16],
};
/* sitios que usa la lógica: cada zona pone ahí el mueble u objeto que toque. [x, z] */
const SITIOS_B = {
  tarjeta: [23.9, 32.2], maqueta: [-23, 32.4], tablon: [-17.7, 26], turno: [3, 35.4], saldo: [-16.6, 18.4], uniforme: [-26.6, 14],
  nota: [-11.2, -17.6], timbre: [-12.4, -26.6], cafe: [26.8, 3], consola: [21, -14.6], chaleco: [12.8, -12.5], silenciador: [6, -16],
  montacargas: [-24.4, -57], libreria: [-18.5, -35], boveda: [5, -84.4], recuento: [22, -36.5],
};
// [x, z, altura, hacia dónde mira, cuánto barre, alcance]
const CAMARAS_B = [
  [17.4, 16.6, 5.6, -.8, .5, 12], [-17.4, 16.6, 5.6, .8, .5, 12], [27.4, 11.5, 3.6, -1.75, .2, 14], [-27.4, 7.6, 3.6, 1.4, .2, 14], [-6.6, 6.4, 3.3, -2.4, .5, 11], [-6.5, -22.6, 3.3, -2.4, .45, 9],
  [27.4, -3.6, 2.9, -1.75, .25, 13], [3.4, -8.6, 2.9, -2.5, .45, 8], [15.4, -29.6, 3.4, -2.4, .5, 12], [-5.4, -55.4, 3.9, .8, .5, 12], [15.4, -42.6, 3.9, -2.4, .5, 12], [-5.4, -74.6, 4.4, 2.4, .55, 12], [15.4, -74.6, 4.4, -2.4, .55, 12],
];
const HACES = [-59.5, -62.5, -65.5, -68.5, -71.5];      // cortinas de láser

export { CAMARAS_B, CONTROLES, FALSAS_B, HACES, PUERTAS_B, RAMPAS_B, SALAS, SITIOS_B, SOTANO };
