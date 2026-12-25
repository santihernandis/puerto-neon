/* Negocios que se pueden comprar. at: [calle, fracción, lado] o bien x, z. pay: lo que rinden cada dos minutos. */
const NEGOCIOS = [
  { id: 'kiosco', name: 'Quiosco de la Latina', at: ['LAT PTO', .6, -1], price: 1500, pay: 90 }, { id: 'terraza', name: 'Terraza del Río', x: -20, z: 385, price: 2500, pay: 150 },
  { id: 'cine', name: 'Cine Callao', at: ['CAL LUI', .3, 1], price: 4000, pay: 260 }, { id: 'gimnasio', name: 'Gimnasio Hierro', at: ['ANT LAV', .5, 1], price: 7000, pay: 480 },
  { id: 'teatro', name: 'Teatro de la Gran Vía', at: ['SBG CAL', .4, -1], price: 12000, pay: 850 }, { id: 'hangar', name: 'Hangar Casa de Campo', x: -898.25, z: 113.5, price: 20000, pay: 1500 },
];

export { NEGOCIOS };
