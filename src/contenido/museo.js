/* Plano completo de Planta Noble del Museo del Prado (11 salas, Nivel 0) y catálogo de 25 obras PD-Art.
   Medidas en metros reales; cada obra conserva su proporción y tamaño reales sin recortar. */

// [x0, x1, z0, z1, y, alto, nombre, pared, suelo]
const SALAS_M = {
  galeria:      [-5, 5, -14, 14, 0, 7.8, '1 · Galería Central', 'mu_almagre', 'mu_parque'],
  meninas:      [5, 17, -8, 8, 0, 7.2, '2 · Sala de Las Meninas', 'mu_oliva', 'mu_parque'],
  rotonda:      [-7, 7, -26, -14, 0, 8.4, '3 · Rotonda Norte', 'mu_piedra_noble', 'mu_marmol_suelo'],
  flamencos:    [-16, -5, -10, 2, 0, 5.5, '4 · El Bosco y Flamencos', 'mu_bosco', 'mu_parque'],
  renacimiento: [-16, -5, 2, 12, 0, 5.5, '5 · Renacimiento', 'mu_pizarra', 'mu_parque'],
  goya:         [7, 21, -22, -8, 0, 6.5, '6 · Sala Goya · Historia', 'mu_ocre', 'mu_parque'],
  negras:       [21, 29, -20, -10, 0, 4.8, '7 · Pinturas Negras', 'mu_plomo', 'mu_parque'],
  barroco:      [-17, -7, -24, -14, 0, 5.5, '8 · Barroco Español', 'mu_almagre', 'mu_parque'],
  escultura:    [5, 17, 8, 16, 0, 5.5, '9 · Galería de Escultura', 'mu_piedra_noble', 'mu_marmol_suelo'],
  restauracion: [-15, -5, -33, -24, 0, 3.6, '10 · Taller de Restauración', 'mu_oficina', 'mu_loseta'],
  almacen:      [-5, 7, -34, -26, 0, 3.6, '11 · Almacén de Peines', 'mu_hormigon', 'mu_cemento'],
};

// [salaA, salaB, x, z, ancho, tipo]
const PUERTAS_M = {
  paso_meninas: ['galeria', 'meninas', 5, 0, 4.0, 'hueco'],
  paso_rotonda: ['galeria', 'rotonda', 0, -14, 4.0, 'hueco'],
  paso_flam:    ['galeria', 'flamencos', -5, -4, 3.0, 'hueco'],
  paso_rena:    ['galeria', 'renacimiento', -5, 7, 2.6, 'hueco'],
  paso_fl_re:   ['flamencos', 'renacimiento', -10.5, 2, 2.6, 'hueco'],
  paso_rot_goy: ['rotonda', 'goya', 7, -18, 3.2, 'hueco'],
  paso_men_goy: ['meninas', 'goya', 11, -8, 3.2, 'hueco'],
  paso_negras:  ['goya', 'negras', 21, -15, 2.6, 'hueco'],
  paso_barroco: ['rotonda', 'barroco', -7, -19, 2.8, 'hueco'],
  paso_escult:  ['meninas', 'escultura', 11, 8, 3.0, 'hueco'],
  paso_rest:    ['barroco', 'restauracion', -10, -24, 1.8, 'libre'],
  paso_almacen: ['rotonda', 'almacen', 0, -26, 2.0, 'libre'],
  paso_re_al:   ['restauracion', 'almacen', -5, -29, 1.8, 'libre'],
};

const SITIOS_M = {
  entrada: [0, 12.2],
  taquilla: [-2.1, 11.2],
  folletos: [3.2, 11.5],
  banco_meninas: [11.2, 0],
  caballete: [12.6, 4.6],
  plano_museo: [4.2, 7.0],
  triptico: [-10.5, -4.0],
  escalera_baja: [0, -16.5],
  trampilla_rest: [-13.2, -26.0],
  montacargas_baja: [4.6, -27.8],
  mesa_rest: [-10.0, -29.5],
  peines: [0.5, -30.5],
};

// 25 obras históricas expuestas: medidas reales en metros [w, h] y textos propios
const CUADROS_M = [
  // 1. Galería Central
  {
    id: 'carlos_v', sala: 'galeria', x: 4.84, y: 2.95, z: -8.2, a: -Math.PI / 2, w: 2.79, h: 3.32, marco: 'oro',
    titulo: 'Carlos V en la batalla de Mühlberg', autor: 'Tiziano', anio: '1548',
    cartela: 'Óleo sobre lienzo · 332 × 279 cm · Venecia',
    guia: 'El emperador avanza solo al caer la tarde sobre el Elba. Fíjate en el brillo rojizo de la armadura: Tiziano pintó el reflejo del crepúsculo para que el metal parezca vivo.',
    detalle: 'Busca la lanza larga que cruza casi todo el lienzo en diagonal y equilibra el impulso del caballo.',
  },
  {
    id: 'descendimiento', sala: 'galeria', x: -4.84, y: 2.42, z: -10.5, a: Math.PI / 2, w: 2.62, h: 2.20, marco: 'oro',
    titulo: 'El descendimiento', autor: 'Rogier van der Weyden', anio: 'c. 1435',
    cartela: 'Óleo sobre tabla · 220 × 262 cm · Flandes',
    guia: 'Diez figuras apretadas en una caja dorada poco profunda, como si fueran esculturas policromadas que hubieran cobrado peso y lágrimas de repente.',
    detalle: 'Compara la postura caída de Cristo con la de la Virgen desmayada: forman dos curvas paralelas exactas.',
  },
  {
    id: 'tres_gracias', sala: 'galeria', x: -4.84, y: 2.42, z: 0.4, a: Math.PI / 2, w: 1.81, h: 2.21, marco: 'oro',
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
    id: 'durero', sala: 'galeria', x: -4.84, y: 1.78, z: 4.9, a: Math.PI / 2, w: 0.41, h: 0.52, marco: 'ebano',
    titulo: 'Autorretrato', autor: 'Alberto Durero', anio: '1498',
    cartela: 'Óleo sobre tabla · 52 × 41 cm · Núremberg',
    guia: 'Con veintiséis años, Durero se retrata vestido como un gentilhombre, con guantes de cabritilla y melena rizada, reivindicando que pintar es un arte liberal.',
    detalle: 'Por la ventana abierta detrás de su hombro se distinguen picos alpinos nevados que recordaba de su viaje a Italia.',
  },
  {
    id: 'adoracion', sala: 'galeria', x: 4.84, y: 2.88, z: -12.0, a: -Math.PI / 2, w: 1.80, h: 3.19, marco: 'oro',
    titulo: 'La adoración de los pastores', autor: 'El Greco', anio: '1612-1614',
    cartela: 'Óleo sobre lienzo · 319 × 180 cm · Toledo',
    guia: 'Pintado para su propia capilla funeraria. Las figuras se estiran como llamas hacia lo alto y toda la luz de la noche brota directamente del Niño.',
    detalle: 'Fíjate en el pastor arrodillado de la derecha con el rostro alargado: muchos creen que es el último autorretrato del pintor.',
  },
  // 2. Sala de Las Meninas
  {
    id: 'meninas', sala: 'meninas', x: 16.82, y: 2.86, z: 0, a: -Math.PI / 2, w: 2.76, h: 3.18, marco: 'oro', estrella: true,
    titulo: 'Las meninas', autor: 'Diego Velázquez', anio: '1656',
    cartela: 'Óleo sobre lienzo · 318 × 276 cm · Madrid',
    guia: 'Velázquez convierte el cuarto del Alcázar en un espejo del aire. La infanta Margarita detiene la escena mientras el pintor nos mira desde detrás del gran lienzo vuelto.',
    detalle: 'Mira el espejo brillante del fondo: allí están reflejados los reyes, justo en el lugar desde el que ahora miras tú.',
  },
  {
    id: 'breda', sala: 'meninas', x: 14.6, y: 2.82, z: -7.84, a: 0, w: 3.67, h: 3.07, marco: 'oro',
    titulo: 'La rendición de Breda', autor: 'Diego Velázquez', anio: '1635',
    cartela: 'Óleo sobre lienzo · 307 × 367 cm · Madrid',
    guia: 'En lugar de humillar al vencido, Spínola pone la mano en el hombro de Justino de Nassau mientras recibe la llave de la ciudad. Detrás, un bosque vertical de picas impone orden.',
    detalle: 'En el borde derecho, bajo un sombrero de ala ancha, asoma un rostro mirando hacia fuera: se sospecha que es el propio Velázquez.',
  },
  {
    id: 'hilanderas', sala: 'meninas', x: 14.6, y: 2.45, z: 7.84, a: Math.PI, w: 2.89, h: 2.20, marco: 'oro',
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
  // 4. Sala de El Bosco y Flamencos
  {
    id: 'jardin', sala: 'flamencos', x: -10.5, y: 2.35, z: -4.0, a: Math.PI / 2, w: 3.89, h: 2.20, marco: 'ebano', triptico: true, estrella: true,
    titulo: 'El jardín de las delicias', autor: 'El Bosco', anio: 'c. 1490-1500',
    cartela: 'Tríptico al óleo sobre tabla · 220 × 389 cm · Países Bajos',
    guia: 'Tres mundos en un mueble con alas móviles: del Paraíso sereno al frenesí de frutas gigantes y al Infierno musical. Puedes cerrar sus puertas para ver la Creación en grisalla.',
    detalle: 'En el panel derecho, un hombre-árbol con cáscara de huevo nos mira con calma mientras la música se vuelve instrumento de tormento.',
  },
  {
    id: 'muerte', sala: 'flamencos', x: -15.84, y: 2.1, z: -4.0, a: Math.PI / 2, w: 1.62, h: 1.17, marco: 'ebano',
    titulo: 'El triunfo de la Muerte', autor: 'Pieter Brueghel el Viejo', anio: 'c. 1562',
    cartela: 'Óleo sobre tabla · 117 × 162 cm · Flandes',
    guia: 'Un ejército de esqueletos barre un paisaje árido y humeante donde ni reyes ni soldados escapan. Un teatro moral lleno de detalles minúsculos.',
    detalle: 'En la esquina inferior derecha, dos enamorados siguen tocando el laúd sin darse cuenta de que un esqueleto les acompaña.',
  },
  {
    id: 'estigia', sala: 'flamencos', x: -10.5, y: 1.95, z: -9.84, a: 0, w: 1.03, h: 0.64, marco: 'ebano',
    titulo: 'El paso de la laguna Estigia', autor: 'Joachim Patinir', anio: 'c. 1520-1524',
    cartela: 'Óleo sobre tabla · 64 × 103 cm · Flandes',
    guia: 'Caronte rema en medio de un río azul turquesa infinito: a la izquierda, el sendero estrecho al Paraíso; a la derecha, las llamas fáciles del Hades.',
    detalle: 'El alma diminuta en la barca gira la cabeza justo hacia el lado oscuro: el paisaje entero es la decisión.',
  },
  // 5. Renacimiento Italiano y Alemán
  {
    id: 'anunciacion', sala: 'renacimiento', x: -15.84, y: 2.35, z: 7.0, a: Math.PI / 2, w: 1.94, h: 1.94, marco: 'oro',
    titulo: 'La Anunciación', autor: 'Fra Angelico', anio: 'c. 1425-1426',
    cartela: 'Temple sobre tabla · 194 × 194 cm · Florencia',
    guia: 'Oro purísimo, columnas esbeltas y un azul lapislázuli que todavía deslumbra seis siglos después. La luz dorada desciende en rayo recto desde la esquina superior.',
    detalle: 'A la izquierda, entre flores diminutas del jardín del Edén, Adán y Eva abandonan el paraíso en el mismo instante.',
  },
  {
    id: 'cardenal', sala: 'renacimiento', x: -10.5, y: 1.95, z: 11.84, a: Math.PI, w: 0.61, h: 0.79, marco: 'oro',
    titulo: 'El Cardenal', autor: 'Rafael', anio: 'c. 1510-1511',
    cartela: 'Óleo sobre tabla · 79 × 61 cm · Roma',
    guia: 'Seda roja encendida contra un fondo oscuro sereno. Rafael construye una pirámide perfecta que transmite inteligencia fría y autoridad silenciosa.',
    detalle: 'Fíjate en cómo la luz del brazo izquierdo hace crujir el brillo satinado de la muceta roja.',
  },
  // 6. Sala Goya: Historia y Majas
  {
    id: 'tres_mayo', sala: 'goya', x: 14.0, y: 2.75, z: -21.84, a: 0, w: 3.47, h: 2.68, marco: 'oro', estrella: true,
    titulo: 'El tres de mayo de 1808 en Madrid', autor: 'Francisco de Goya', anio: '1814',
    cartela: 'Óleo sobre lienzo · 268 × 347 cm · Madrid',
    guia: 'Un farol en el suelo ilumina la camisa blanca del hombre con los brazos abiertos frente a una hilera de fusiles sin rostro. Nace aquí la pintura moderna de la guerra.',
    detalle: 'Observa las palmas abiertas del protagonista: Goya pintó estigmas sutiles en la luz de la noche madrileña.',
  },
  {
    id: 'dos_mayo', sala: 'goya', x: 7.16, y: 2.75, z: -12.5, a: Math.PI / 2, w: 3.47, h: 2.68, marco: 'oro',
    titulo: 'El dos de mayo de 1808 en Madrid', autor: 'Francisco de Goya', anio: '1814',
    cartela: 'Óleo sobre lienzo · 268 × 347 cm · Madrid',
    guia: 'Puro caos de caballos encabritados, navajas y polvo en la Puerta del Sol. Sin héroes limpios ni banderas triunfales: solo furia y miedo.',
    detalle: 'En el centro, el caballo blanco caído refleja el espanto mejor que cualquier rostro humano.',
  },
  {
    id: 'carlos_iv', sala: 'goya', x: 16.5, y: 2.75, z: -8.16, a: Math.PI, w: 3.36, h: 2.80, marco: 'oro',
    titulo: 'La familia de Carlos IV', autor: 'Francisco de Goya', anio: '1800',
    cartela: 'Óleo sobre lienzo · 280 × 336 cm · Madrid',
    guia: 'Trece miembros de la familia real en seda y medallas, pintados con una sinceridad tan cruda que parece un guiño directo a Las Meninas.',
    detalle: 'En la penumbra del fondo izquierdo asoma el propio Goya tras un gran lienzo, observándolo todo en silencio.',
  },
  {
    id: 'maja_v', sala: 'goya', x: 20.84, y: 2.1, z: -19.2, a: -Math.PI / 2, w: 1.90, h: 0.95, marco: 'oro',
    titulo: 'La maja vestida', autor: 'Francisco de Goya', anio: 'c. 1800-1805',
    cartela: 'Óleo sobre lienzo · 95 × 190 cm · Madrid',
    guia: 'Pincelada suelta, vibrante y eléctrica en la chaquetilla amarilla y la faja rosa. Durante años ocultó mediante un mecanismo de poleas a su pareja desnuda.',
    detalle: 'Las pinceladas del vestido se vuelven casi abstractas si te acercas: puro ritmo de color.',
  },
  {
    id: 'maja_d', sala: 'goya', x: 20.84, y: 2.1, z: -11.0, a: -Math.PI / 2, w: 1.90, h: 0.97, marco: 'oro',
    titulo: 'La maja desnuda', autor: 'Francisco de Goya', anio: 'c. 1797-1800',
    cartela: 'Óleo sobre lienzo · 97 × 190 cm · Madrid',
    guia: 'Sin pretexto mitológico ni Venus disfrazada: una mujer real recostada sobre almohadones de encaje que mira de frente con absoluta naturalidad.',
    detalle: 'El verde azulado del diván de terciopelo potencia la luminosidad fría de la escena.',
  },
  // 7. Gabinete de Pinturas Negras
  {
    id: 'saturno', sala: 'negras', x: 28.84, y: 2.15, z: -15.0, a: -Math.PI / 2, w: 0.81, h: 1.43, marco: 'ebano',
    titulo: 'Saturno devorando a su hijo', autor: 'Francisco de Goya', anio: '1819-1823',
    cartela: 'Óleo sobre revoco trasladado a lienzo · 143 × 81 cm',
    guia: 'Arrancada de las paredes de la Quinta del Sordo. Un gigante aterrorizado devora el tiempo entre ocres, negros y ojos desorbitados.',
    detalle: 'No es triunfo lo que se lee en los ojos de Saturno, sino pánico absoluto.',
  },
  {
    id: 'perro', sala: 'negras', x: 25.0, y: 2.1, z: -19.84, a: 0, w: 0.79, h: 1.31, marco: 'ebano',
    titulo: 'Perro semihundido', autor: 'Francisco de Goya', anio: '1819-1823',
    cartela: 'Óleo sobre revoco trasladado a lienzo · 131 × 79 cm',
    guia: 'Solo una pequeña cabeza asomando sobre un plano oscuro inclinado frente a un vacío ocre inmenso. Una de las imágenes más modernas y solitarias del arte.',
    detalle: 'Más de tres cuartas partes del cuadro son aire vacío: el silencio pesa tanto como la pintura.',
  },
  {
    id: 'duelo', sala: 'negras', x: 25.0, y: 2.1, z: -10.16, a: Math.PI, w: 2.66, h: 1.23, marco: 'ebano',
    titulo: 'Duelo a garrotazos', autor: 'Francisco de Goya', anio: '1819-1823',
    cartela: 'Óleo sobre revoco trasladado a lienzo · 123 × 266 cm',
    guia: 'Dos hombres hundidos hasta las rodillas golpeándose sin poder huir ni retroceder bajo un cielo crepuscular.',
    detalle: 'Las piernas enterradas convierten la pelea en una condena compartida.',
  },
  // 8. Barroco Español
  {
    id: 'san_felipe', sala: 'barroco', x: -16.84, y: 2.55, z: -19.0, a: Math.PI / 2, w: 2.34, h: 2.34, marco: 'oro',
    titulo: 'El martirio de San Felipe', autor: 'José de Ribera', anio: '1639',
    cartela: 'Óleo sobre lienzo · 234 × 234 cm · Nápoles',
    guia: 'Luz cortante, anatomía real sin idealizar y un cielo azul mediterráneo que contrasta con la dureza de las cuerdas y la madera.',
    detalle: 'El peso físico del cuerpo tirado hacia arriba se siente en cada músculo del brazo.',
  },
  {
    id: 'agnus', sala: 'barroco', x: -12.0, y: 1.9, z: -14.16, a: Math.PI, w: 0.62, h: 0.38, marco: 'ebano',
    titulo: 'Agnus Dei', autor: 'Francisco de Zurbarán', anio: 'c. 1635-1640',
    cartela: 'Óleo sobre lienzo · 38 × 62 cm · Sevilla',
    guia: 'Un cordero atado sobre una mesa de piedra desnuda, pintado pelo a pelo con un silencio y una ternura que sobrecogen en apenas sesenta centímetros.',
    detalle: 'La luz lateral hace brillar cada rizo de lana sobre el fondo casi negro.',
  },
];

const DICE_MUSEO = {
  vigilanteDia: [
    'Por favor, mantengan la distancia detrás del cordón.',
    'Sin flash, gracias. Los pigmentos llevan cuatrocientos años descansando.',
    'La escalera al sótano de Arte Antiguo baja desde la Rotonda Norte.',
    '¿El cuadro de El Greco torcido? Lleva así desde el setenta y uno; si lo enderezas, vuelve solo.',
  ],
  vigilanteNoche: [
    'Humedad estable… todo tranquilo en la galería.',
    'Juro que el perro de Las Meninas acaba de mover una oreja.',
    'Abajo en la Bóveda Cero no se acerca nadie sin código de seis cifras.',
  ],
  copista: [
    'Estoy peleándome con la luz de la rueca de Velázquez. Parece fácil hasta que coges el pincel.',
    'El secreto no está en dibujar cada hilo, sino en dónde dejas respirar el ocre.',
    'Llevo treinta años copiando aquí y todavía descubro pinceladas nuevas cada martes.',
  ],
  visitante: [
    'En foto parece más pequeño, pero Las Meninas te comen la sala.',
    '¿Has visto las alas móviles de El jardín de las delicias? Qué locura.',
    'En el Gabinete de Pinturas Negras se te ponen los pelos de punta.',
  ],
};

export { CUADROS_M, DICE_MUSEO, PUERTAS_M, SALAS_M, SITIOS_M };
