/* Símbolos y leyenda del mapa. sitio: [símbolo, color, categoría]. Un local nuevo sin ficha aquí sale con el símbolo de «Tiendas». */
const PLANO_CAT = { mision: ['Historia', '#b26bff'], casa: ['Casas', '#2fc7a4'], servicio: ['Servicios', '#4d8dff'], tienda: ['Tiendas y ocio', '#ff9f43'], lugar: ['Lugares', '#d9a441'], negocio: ['Negocios', '#37b86a'], viaje: ['Transporte', '#3b9fe0'], aviso: ['Sobre la marcha', '#ff5964'] };
const PLANO_SITIOS = {
  mercado: ['🧺', 'tienda'], taberna: ['🍷', 'tienda'], burger: ['🥪', 'tienda'], churros: ['☕', 'tienda'], ropa: ['👕', 'tienda'], armas: ['🔫', 'tienda'], coches: ['🚗', 'tienda'], casino: ['🎲', 'tienda'], disco: ['🎧', 'tienda'], tablao: ['💃', 'tienda'],
  carboneria: ['🪨', 'lugar'], panaderia: ['🥖', 'lugar'], hospital: ['🏥', 'servicio'], poli: ['🚓', 'servicio'], taller: ['🔧', 'servicio'],
  banco: ['🏦', 'lugar'], prado: ['🖼️', 'lugar'], palacio: ['👑', 'lugar'], catedral: ['⛪', 'lugar'], conservatorio: ['🎺', 'lugar'], atocha: ['🚆', 'viaje'], casa: ['🏠', 'casa'], casa2: ['🏠', 'casa'], casa3: ['🏠', 'casa'],
};
const PLANO_NEGOCIOS = { kiosco: '📰', terraza: '⛱️', cine: '🎬', gimnasio: '🏋️', teatro: '🎭', hangar: '🛩️' };

export { PLANO_CAT, PLANO_NEGOCIOS, PLANO_SITIOS };
