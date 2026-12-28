/* Plano, obras históricas y textos del Museo del Prado (versión reducida).
   Medidas en metros reales; cada obra conserva su proporción y tamaño reales sin recortar. */

// [x0, x1, z0, z1, y, alto, nombre, pared, suelo]
const SALAS_M = {
  galeria: [-5, 5, -14, 14, 0, 7.8, 'Galería Central', 'mu_almagre', 'mu_parque'],
  meninas: [5, 17, -8, 8, 0, 7.2, 'Sala de Las Meninas', 'mu_oliva', 'mu_parque'],
};

// [salaA, salaB, x, z, ancho, tipo]
const PUERTAS_M = {
  paso_meninas: ['galeria', 'meninas', 5, 0, 4.0, 'hueco'],
};

// Sitios interactivos: [x, z] en coordenadas locales del museo
const SITIOS_M = {
  entrada: [0, 12.2],
  taquilla: [-2.1, 11.2],
  folletos: [3.2, 11.5],
  banco_meninas: [11.2, 0],
  caballete: [12.6, 4.6],
  plano_museo: [4.2, 7.0],
};

// Obras históricas expuestas: medidas reales en metros [ancho, alto], posición en pared y textos propios.
// rotZ: inclinación en radianes (solo El Greco está torcido 2.5° por la historia de Anselmo).
const CUADROS_M = [
  {
    id: 'carlos_v', sala: 'galeria', x: 0, y: 2.95, z: -13.84, a: 0, w: 2.79, h: 3.32, marco: 'oro',
    titulo: 'Carlos V en la batalla de Mühlberg', autor: 'Tiziano', anio: '1548',
    cartela: 'Óleo sobre lienzo · 332 × 279 cm · Venecia',
    guia: 'El emperador avanza solo al caer la tarde sobre el Elba. Fíjate en el brillo rojizo de la armadura: Tiziano pintó el reflejo del crepúsculo para que el metal parezca vivo.',
    detalle: 'Busca la lanza larga que cruza casi todo el lienzo en diagonal y equilibra el impulso del caballo.',
  },
  {
    id: 'descendimiento', sala: 'galeria', x: -4.84, y: 2.42, z: -8.6, a: Math.PI / 2, w: 2.62, h: 2.20, marco: 'oro',
    titulo: 'El descendimiento', autor: 'Rogier van der Weyden', anio: 'c. 1435',
    cartela: 'Óleo sobre tabla · 220 × 262 cm · Flandes',
    guia: 'Diez figuras apretadas en una caja dorada poco profunda, como si fueran esculturas policromadas que hubieran cobrado peso y lágrimas de repente.',
    detalle: 'Compara la postura caída de Cristo con la de la Virgen desmayada: forman dos curvas paralelas exactas.',
  },
  {
    id: 'tres_gracias', sala: 'galeria', x: -4.84, y: 2.42, z: -2.2, a: Math.PI / 2, w: 1.81, h: 2.21, marco: 'oro',
    titulo: 'Las tres Gracias', autor: 'Peter Paul Rubens', anio: 'c. 1630-1635',
    cartela: 'Óleo sobre tabla · 221 × 181 cm · Flandes',
    guia: 'Rubens conservó esta tabla en su propia casa hasta el final. La luz resbala por la piel con tonos nacarados y los brazos entrelazados cierran un círculo sereno.',
    detalle: 'A la izquierda asoma una fuente de oro tallada y, al fondo, ciervos diminutos bebiendo en el valle.',
  },
  {
    id: 'caballero', sala: 'galeria', x: -4.84, y: 1.85, z: 3.4, a: Math.PI / 2, w: 0.66, h: 0.82, marco: 'ebano',
    rotZ: 0.044, anselmo: true,
    titulo: 'El caballero de la mano en el pecho', autor: 'El Greco', anio: 'c. 1580',
    cartela: 'Óleo sobre lienzo · 81,8 × 65,8 cm · Toledo',
    guia: 'Un desconocido vestido de negro nos mira de frente con la mano abierta sobre el corazón, como haciendo un juramento en silencio. Y sí: cuelga ligeramente torcido.',
    detalle: 'Si miras la esquina inferior derecha del marco, alguien dejó una muesca diminuta y la fecha «1971» rayada con una ganzúa.',
  },
  {
    id: 'durero', sala: 'galeria', x: -4.84, y: 1.78, z: 6.4, a: Math.PI / 2, w: 0.41, h: 0.52, marco: 'ebano',
    titulo: 'Autorretrato', autor: 'Alberto Durero', anio: '1498',
    cartela: 'Óleo sobre tabla · 52 × 41 cm · Núremberg',
    guia: 'Con veintiséis años, Durero se retrata vestido como un gentilhombre, con guantes de cabritilla y melena rizada, reivindicando que pintar es un arte liberal.',
    detalle: 'Por la ventana abierta detrás de su hombro se distinguen picos alpinos nevados que recordaba de su viaje a Italia.',
  },
  {
    id: 'adoracion', sala: 'galeria', x: 4.84, y: 2.88, z: -8.0, a: -Math.PI / 2, w: 1.80, h: 3.19, marco: 'oro',
    titulo: 'La adoración de los pastores', autor: 'El Greco', anio: '1612-1614',
    cartela: 'Óleo sobre lienzo · 319 × 180 cm · Toledo',
    guia: 'Pintado para su propia capilla funeraria. Las figuras se estiran como llamas hacia lo alto y toda la luz de la noche brota directamente del Niño.',
    detalle: 'Fíjate en el pastor arrodillado de la derecha con el rostro alargado: muchos creen que es el último autorretrato del pintor.',
  },
  {
    id: 'meninas', sala: 'meninas', x: 16.82, y: 2.86, z: 0, a: -Math.PI / 2, w: 2.76, h: 3.18, marco: 'oro', estrella: true,
    titulo: 'Las meninas', autor: 'Diego Velázquez', anio: '1656',
    cartela: 'Óleo sobre lienzo · 318 × 276 cm · Madrid',
    guia: 'Velázquez convierte el cuarto del Alcázar en un espejo del aire. La infanta Margarita detiene la escena mientras el pintor nos mira desde detrás del gran lienzo vuelto.',
    detalle: 'Mira el espejo brillante del fondo: allí están reflejados los reyes, justo en el lugar desde el que ahora miras tú.',
  },
  {
    id: 'breda', sala: 'meninas', x: 11.0, y: 2.82, z: -7.84, a: 0, w: 3.67, h: 3.07, marco: 'oro',
    titulo: 'La rendición de Breda', autor: 'Diego Velázquez', anio: '1635',
    cartela: 'Óleo sobre lienzo · 307 × 367 cm · Madrid',
    guia: 'En lugar de humillar al vencido, Spínola pone la mano en el hombro de Justino de Nassau mientras recibe la llave de la ciudad. Detrás, un bosque vertical de picas impone orden.',
    detalle: 'En el borde derecho, bajo un sombrero de ala ancha, asoma un rostro mirando hacia fuera: se sospecha que es el propio Velázquez.',
  },
  {
    id: 'hilanderas', sala: 'meninas', x: 11.0, y: 2.45, z: 7.84, a: Math.PI, w: 2.89, h: 2.20, marco: 'oro',
    titulo: 'Las hilanderas', autor: 'Diego Velázquez', anio: 'c. 1657',
    cartela: 'Óleo sobre lienzo · 220 × 289 cm · Madrid',
    guia: 'En primer plano, obreras trabajando la lana en penumbra; al fondo, iluminado como un escenario, el mito de Palas y Aracne tejido en un tapiz resplandeciente.',
    detalle: 'Observa la rueca de la izquierda: Velázquez no pintó los radios quietos, sino un halo borroso que gira delante de tus ojos.',
  },
  {
    id: 'baco', sala: 'meninas', x: 5.16, y: 2.15, z: -5.2, a: Math.PI / 2, w: 2.25, h: 1.65, marco: 'oro',
    titulo: 'El triunfo de Baco', autor: 'Diego Velázquez', anio: '1629',
    cartela: 'Óleo sobre lienzo · 165 × 225 cm · Madrid',
    guia: 'Un dios romano coronado de hiedra reparte vino entre paisanos curtidos por el sol de Castilla. Mitología clásica bajada a una taberna de camino.',
    detalle: 'El hombre que levanta el cuenco en el centro te sonríe directamente, invitándote a sumarte a la ronda.',
  },
];

// Frases de los personajes del museo
const DICE_MUSEO = {
  vigilanteDia: [
    'Por favor, mantengan la distancia detrás del cordón.',
    'Sin flash, gracias. Los pigmentos llevan cuatrocientos años descansando.',
    'La sala de Las Meninas está justo cruzando el arco central.',
    '¿El cuadro de El Greco torcido? Lleva así desde el setenta y uno; si lo enderezas, vuelve solo.',
  ],
  vigilanteNoche: [
    'Humedad estable… todo tranquilo en la galería.',
    'Juro que el perro de Las Meninas acaba de mover una oreja.',
    'Última ronda antes de revisar los cierres de Villanueva.',
  ],
  copista: [
    'Estoy peleándome con la luz de la rueca de Velázquez. Parece fácil hasta que coges el pincel.',
    'El secreto no está en dibujar cada hilo, sino en dónde dejas respirar el ocre.',
    'Llevo treinta años copiando aquí y todavía descubro pinceladas nuevas cada martes.',
    'Si te acercas mucho, Las Meninas son manchas sueltas; da tres pasos atrás y aparece el terciopelo.',
  ],
  visitante: [
    'En foto parece más pequeño, pero Las Meninas te comen la sala.',
    '¿Has visto las lanzas de Breda? Parecen un código de barras del siglo XVII.',
    'Mi abuelo decía que el caballero de El Greco te sigue con la mirada.',
  ],
};

export { CUADROS_M, DICE_MUSEO, PUERTAS_M, SALAS_M, SITIOS_M };
