/* Lo que vende cada local: [artículo, precio, efecto, frase, tope]. Efectos: salud, chaleco, fama (se suman, hasta 100). tope: no se vende si eso ya está a 100. */
import { S } from '../nucleo/estado.js';
const CARTAS = {
  armas: { carta: [['Chaleco antibalas', 400, { chaleco: 100 }, 'Chaleco puesto.', 'chaleco']] },
  burger: { texto: '«¿Lo de siempre?»', carta: [['Refresco (+25 salud)', 8, { salud: 25 }], ['Bocadillo de calamares (salud completa)', 25, { salud: 100 }, '¡Qué rico!']] },
  hospital: { carta: [['Curarme', 40, { salud: 100 }, 'Como nuevo.', 'salud']] },
  disco: { texto: '«¿Qué te pongo?»  Quédate quieto en la pista para bailar.', carta: [['Invitar a una ronda', 50, {}, '¡La pista entera te aplaude!']] },
  taberna: { carta: [['Caña y tapa de tortilla (+50 salud)', 6, { salud: 50 }, '«La tapa la pongo yo».'], ['Cocido completo (salud completa)', 18, { salud: 100 }, '«Y rebaña el plato».']] },
  churros: { texto: '«¿Chocolate con churros o con porras?»', carta: [['Chocolate con churros (salud completa)', 7, { salud: 100 }], ['Porras para llevar (+40 salud)', 4, { salud: 40 }]] },
  mercado: { texto: 'Huele a queso, a aceitunas y a gastarse el sueldo.', carta: [['Pincho de tortilla (+30 salud)', 5, { salud: 30 }], ['Ración de jamón (salud completa)', 16, { salud: 100 }],
    ['Delantal de carnicero reforzado (+50 chaleco)', 180, { chaleco: 50 }, 'Para el pollo es demasiado. Para ti, no.', 'chaleco']] },
  prado: { texto: '«Bienvenido al Museo del Prado. Las obras expuestas en este juego son inventadas».', carta: [['Entrada y audioguía', 12, { fama: 1 }, 'Ahora sabes decir «claroscuro» con seguridad.']] },
  tablao: { texto: () => S.arcs.julian > 2 ? '«La mesa de Julián está siempre reservada».' : '«Hoy canta la casa entera».',
    carta: [['Pedir un vino y ver el espectáculo', 15, { salud: 25 }, '¡Olé!'], ['Echar unas monedas al guitarrista', 5, { fama: 1 }, 'Te dedica la siguiente.']] },
  atocha: { texto: 'Panel de salidas. El jardín tropical está a los lados.' },
  taberna_barrio: { texto: '«¿Qué te pongo, vecino?»', carta: [['Tapa de aceitunas y caña (+35 salud)', 5, { salud: 35 }, '«De las buenas.»'], ['Plato del día (salud completa)', 15, { salud: 100 }, '«Hecho esta mañana.»']] },
  ultramarinos: { texto: '«Aquí hay de todo, desde garbanzos hasta jabón.»', carta: [['Refresco frío (+25 salud)', 4, { salud: 25 }], ['Bocadillo de queso curado (+60 salud)', 9, { salud: 60 }, '«Recién cortado.»'], ['Cesta de provisiones (salud completa)', 16, { salud: 100 }]] },
  panaderia: { texto: 'Huele a pan recién salido del horno.', carta: [['Bollo de mantequilla (+30 salud)', 4, { salud: 30 }], ['Hogaza caliente (+70 salud)', 8, { salud: 70 }, '«Cruje por fuera.»'], ['Docena de porras (salud completa)', 12, { salud: 100 }]] },
  farmacia: { texto: '«Buenas. ¿Qué necesitas hoy?»', carta: [['Tiritas y vendas (+45 salud)', 12, { salud: 45 }, '«Con esto aguantas el día.»'], ['Botiquín completo (salud completa)', 30, { salud: 100 }, 'Como nuevo.', 'salud']] },
  libreria: { texto: 'Estanterías hasta el techo y olor a papel viejo.', carta: [['Novela de bolsillo (+1 fama)', 10, { fama: 1 }, 'Te da tema de conversación para toda la semana.'], ['Guía antigua del barrio (+2 fama)', 22, { fama: 2 }, 'Ahora conoces atajos que ni los taxistas saben.']] },
  fruteria: { texto: '«¡Naranjas dulces y tomates de huerta!»', carta: [['Manzana brillante (+25 salud)', 3, { salud: 25 }], ['Bolsa de fruta variada (+65 salud)', 8, { salud: 65 }, '«Pesa un poco más, te lo regalo.»']] },
  peluqueria: { texto: '«Siéntate, que en diez minutos sales nuevo.»', carta: [['Corte clásico (+1 fama)', 14, { fama: 1 }, '«Impecable.»'], ['Arreglo completo y colonia (+2 fama)', 26, { fama: 2 }, 'Sales oliendo a limpio desde la esquina.']] },
  floristeria: { texto: 'Cubos de flores frescas y tierra húmeda.', carta: [['Clavel para la solapa (+1 fama)', 6, { fama: 1 }, '«Muy castizo.»'], ['Ramo de temporada (+2 fama)', 18, { fama: 2 }, '«Para quedar de diez.»']] },
  cafeteria: { texto: '«Café recién molido y tostadas al momento.»', carta: [['Café solo (+25 salud)', 3, { salud: 25 }, '«Bien cargado.»'], ['Desayuno completo (+75 salud)', 9, { salud: 75 }, '«Con zumo natural.»']] },
};

export { CARTAS };
