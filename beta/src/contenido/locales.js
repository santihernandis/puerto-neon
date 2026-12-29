/* Locales en edificios corrientes, botines y trenes. Lo que vende cada uno está en cartas.js; el interior, en src/juego/interiores.js. */
// locales en edificios corrientes: calle, fracción, lado
const SHOPS = [
  { id: 'casa', portal: true, name: 'Portal del Pez', icon: 'C', color: '#3ee6e0', at: 'SBE TRI', f: .5, side: 1 }, { id: 'taberna', name: 'Taberna La Chata', icon: 'V', color: '#ff5964', at: 'TIR LAV', f: .5, side: 1 },
  { id: 'armas', name: 'Armería El Trueno', icon: 'A', color: '#ff5964', at: 'LAV ARG', f: .45, side: 1 }, { id: 'burger', name: 'Bar El Calamar', icon: 'H', color: '#ffb000', at: 'JAC TIR', f: .5, side: -1 },
  { id: 'ropa', name: 'Modas Serrano', icon: 'R', color: '#c77dff', at: 'VEL ALC', f: .45, side: 1 }, { id: 'casino', name: 'Casino La Perla', icon: 'J', color: '#ffd166', at: 'CED SOL', f: .55, side: 1 },
  { id: 'disco', name: 'Sala Castiza', icon: 'D', color: '#ff4fa3', at: 'CHU ALO', f: .5, side: 1 }, { id: 'hospital', name: 'Hospital', icon: '+', color: '#ffffff', at: 'EMB ARG', f: .5, side: 1 },
  { id: 'poli', name: 'Comisaría de Centro', icon: 'P', color: '#4d8dff', at: 'TRI QUE', f: .5, side: 1 }, { id: 'coches', name: 'Autos Goya', icon: '$', color: '#00c2a8', at: 'COL VEL', f: .5, side: 1 },
  { id: 'churros', name: 'Chocolatería La Porra', icon: 'O', color: '#c98a4b', at: 'SOL OPE', f: .5, side: 1 }, { id: 'tablao', name: 'Tablao La Candela', icon: 'F', color: '#ff3d5a', at: 'ANT NEP', f: .45, side: -1 },
  { id: 'taller', name: 'Taller Chapa Rápida', icon: 'T', color: '#ff8c42', at: 'PTO RTO', f: .5, side: -1, drive: true },
  { id: 'panaderia', name: 'Panadería La Miga Eterna', icon: 'B', color: '#c8a252', at: 'SFR LAT', f: .45, side: 1, fachadaPropia: true },
];
// botín mínimo, máximo, segundos hasta vaciar la caja, gravedad del delito, probabilidad de que el dependiente se defienda
const LOOT = {
  armas: [600, 1100, 6, 40, .8], burger: [180, 420, 4, 26, .1], ropa: [250, 600, 4.5, 26, .1], banco: [1400, 2800, 9, 65, .25], casino: [1100, 2200, 8, 55, .5],
  disco: [400, 800, 5, 30, .3], hospital: [250, 500, 5, 34, 0], coches: [700, 1300, 6, 34, .2], taller: [250, 500, 5, 26, .3],
  churros: [150, 350, 4, 24, .05], mercado: [500, 950, 5.5, 32, .25], prado: [2600, 5200, 10, 70, .4], atocha: [600, 1200, 6, 40, .3], tablao: [450, 900, 5, 30, .3],
};
// destinos desde Atocha: [nombre, precio, x, z, orientación]
const TRAINS = [['Aeródromo de la Casa de Campo', 6, -764, 153.5, -1.57], ['Puerta de la Base Fuerte Manzanares', 8, 565.7, 57.5, 1.57], ['Embarcadero', 4, -82, 400, 0]];

export { LOOT, SHOPS, TRAINS };
