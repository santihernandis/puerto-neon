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
  prado: { texto: '«Bienvenido al Museo del Prado. Galería Central y Sala de Las Meninas abiertas al público; obras históricas en dominio público».', carta: [['Entrada y audioguía', 12, { fama: 1 }, 'Audioguía activada. Acércate a cualquier obra para escuchar su comentario.']] },
  tablao: { texto: () => S.arcs.julian > 2 ? '«La mesa de Julián está siempre reservada».' : '«Hoy canta la casa entera».',
    carta: [['Pedir un vino y ver el espectáculo', 15, { salud: 25 }, '¡Olé!'], ['Echar unas monedas al guitarrista', 5, { fama: 1 }, 'Te dedica la siguiente.']] },
  atocha: { texto: 'Panel de salidas. El jardín tropical está a los lados.' },
};

export { CARTAS };
