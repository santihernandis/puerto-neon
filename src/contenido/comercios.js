/* Tipos de comercios de calle que se pueden abrir, con nombres y rótulos inventados.
   El índice en COMERCIO_DE_LOCAL coincide con el de LOCALES en src/mundo/fachadas.js. */
const COMERCIO_DE_LOCAL = {
  0: 'taberna_barrio',
  2: 'ultramarinos',
  3: 'panaderia',
  4: 'farmacia',
  5: 'libreria',
  6: 'fruteria',
  7: 'peluqueria',
  9: 'floristeria',
  11: 'cafeteria',
};

const TIPOS_COMERCIO = {
  taberna_barrio: {
    etiqueta: 'Taberna', accion: 'Pedir en la barra', suelo: 'wood', colores: ['#7a4f32', '#8c3b32'], luz: ['#ffd29c', 1.25], camisa: '#7a2f2a', tam: [14, 12],
    nombres: ['Taberna El Rincón', 'Casa Rufino', 'Taberna La Espuma', 'Mesón El Barril', 'Taberna del Gato'],
  },
  ultramarinos: {
    etiqueta: 'Ultramarinos', accion: 'Comprar provisiones', suelo: 'tile', colores: ['#cfc6b4', '#364b6e'], luz: ['#ffe9c4', 1.05], camisa: '#2d3f63', tam: [14, 12],
    nombres: ['Ultramarinos La Despensa', 'Colmado El Peso Justo', 'Ultramarinos Doña Clara', 'Tienda El Saco', 'Colmado La Esquina'],
  },
  panaderia: {
    etiqueta: 'Panadería', accion: 'Pedir en el horno', suelo: 'tile', colores: ['#e6decb', '#8a5a22'], luz: ['#ffcf8a', 1.15], camisa: '#c98a4b', tam: [14, 12],
    nombres: ['Horno La Miga Dorada', 'Churrería El Rizo', 'Tahona del Trigo', 'Panadería La Hogaza', 'Horno Don Bollito'],
  },
  farmacia: {
    etiqueta: 'Farmacia', accion: 'Mostrador de farmacia', suelo: 'tile', colores: ['#e6f2ee', '#cde3dc'], luz: ['#e8fff6', 1.3], camisa: '#ffffff', tam: [14, 12],
    nombres: ['Farmacia del Reloj', 'Botica La Cruz Verde', 'Farmacia Los Tilares', 'Botica San Cosme', 'Farmacia El Mortero'],
  },
  libreria: {
    etiqueta: 'Librería', accion: 'Hojear libros', suelo: 'wood', colores: ['#6e4e35', '#2a4d42'], luz: ['#ffdca8', 1.05], camisa: '#24493f', tam: [15, 13],
    nombres: ['Librería El Marcapáginas', 'Libros La Hoja Seca', 'Librería Papel y Tinta', 'Lecturas del Sur', 'Librería El Lomo'],
  },
  fruteria: {
    etiqueta: 'Frutería', accion: 'Comprar fruta', suelo: 'tile', colores: ['#d9d4c5', '#4e7838'], luz: ['#fff2d6', 1.15], camisa: '#4f7f34', tam: [14, 12],
    nombres: ['Frutería El Huerto', 'La Cesta de la Huerta', 'Frutas El Sol', 'Verdulería La Rama', 'Frutería Don Melón'],
  },
  peluqueria: {
    etiqueta: 'Peluquería', accion: 'Pedir corte', suelo: 'tile', colores: ['#d8d0d6', '#8f4a6a'], luz: ['#ffe8f2', 1.2], camisa: '#b84a7a', tam: [14, 12],
    nombres: ['Peluquería Tijera Fina', 'Salón El Peine de Oro', 'Barbería Don Bigote', 'Estudio El Rizo', 'Peluquería La Navaja'],
  },
  floristeria: {
    etiqueta: 'Floristería', accion: 'Comprar flores', suelo: 'tile', colores: ['#c8cfc0', '#5f7d58'], luz: ['#f5ffe4', 1.15], camisa: '#6d8f63', tam: [14, 12],
    nombres: ['Floristería El Tallo Verde', 'Flores La Maceta', 'Jardín de Barrio', 'Floristería El Pétalo', 'Taller de Ramos'],
  },
  cafeteria: {
    etiqueta: 'Cafetería', accion: 'Pedir en barra', suelo: 'wood', colores: ['#856146', '#28363d'], luz: ['#ffddb0', 1.15], camisa: '#1f2a30', tam: [14, 12],
    nombres: ['Café El Codo', 'Cafetería La Taza Rota', 'Bar El Azucarillo', 'Café del Reloj', 'Bar La Servilleta'],
  },
};

export { COMERCIO_DE_LOCAL, TIPOS_COMERCIO };
