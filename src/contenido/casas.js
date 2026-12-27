/* Las tres casas: dónde están, cuánto cuestan y su plano. El guion, en docs/CASAS.md; los muebles, en src/juego/casas/.
   Metros de la planta: x a la derecha, z hacia la puerta de entrada; la fachada mira a z negativa.
   fachada: [x, z, nx, nz] del mundo y normal hacia la calle; piso: altura del suelo sobre la acera; plano: z a partir de la cual se ve la ciudad de verdad.
   salas: [x0, x1, z0, z1, nombre, 'aire' si es exterior]
   huecos: [eje, c, u, ancho, tipo, y0, y1] — eje 'z': pared de z constante c, centrado en x = u; eje 'x': pared de x constante c, centrado en z = u.
   tipos: puerta (se abre sola), hueco, entrada (la de la calle), ventana (no se pasa), balcon (puerta de vidrio), cristalera (vidrio de suelo a techo, no se pasa) */
const CASAS = {
  casa: {
    n: 'Tu cuarto de la Ronda', precio: 0, icono: 'C', color: '#3ee6e0', via: 'RTO EMB', ox: 4200, W: 12, D: 10, alto: 2.5, piso: 12.4, fachada: [-222.3, 342.7, .04, -1], plano: -4.5, entrada: [-3.6, 3.5, Math.PI], libre: [-.9, .2],
    salas: { salon: [-5, .8, -4.5, 4.5, 'Cocina y salón'], cuarto: [.8, 5, -4.5, 4.5, 'Cuarto'] },
    huecos: [['z', 4.5, -3.6, .95, 'entrada'], ['x', .8, 1.2, .95, 'hueco'], ['z', -4.5, -2.3, 1.5, 'ventana', .95, 2.15], ['z', -4.5, 3, 1, 'ventana', 1.05, 2.05]],
  },
  casa2: {
    n: 'Segundo en La Latina', precio: 800000, icono: 'L', color: '#8fd16a', via: 'TOL LAT', ox: 4500, W: 12, D: 12, alto: 3.4, piso: 6.6, fachada: [-320, 194.1, -.87, -.5], plano: -4.55, entrada: [-.15, 3.4, Math.PI], libre: [-1.2, -1.6], solPor: [-2.65, -1.15, .2, 2.65, -4.5, .7, .8], anuncio: 'Segundo exterior con balcón a la calle. Suelo de madera, techos altos y vecinos que saludan. Para entrar a vivir y presumir.',
    salas: { salon: [-5.5, 1.9, -4.5, .7, 'Salón'], dormitorio: [1.9, 5.5, -4.5, .7, 'Dormitorio'], cocina: [-5.5, -1.6, .7, 4.5, 'Cocina'], recibidor: [-1.6, 1.3, .7, 4.5, 'Recibidor'], bano: [1.3, 5.5, .7, 4.5, 'Baño'], balcon: [-3.4, -.4, -5.7, -4.5, 'Balcón', 'aire'] },
    huecos: [['z', 4.5, -.15, 1, 'entrada'], ['z', .7, -.15, 1.5, 'hueco'], ['z', .7, -3.6, 1.6, 'hueco'], ['x', 1.9, -1.2, .95, 'puerta'], ['z', .7, 4.6, .9, 'puerta'], ['x', 1.3, 2.6, .85, 'puerta'], ['z', -4.5, -1.9, 1.6, 'balcon', 0, 2.7], ['z', -4.5, .7, 1.2, 'ventana', .5, 2.7], ['z', -4.5, 3.7, 1.2, 'ventana', .5, 2.7]],
  },
  casa3: {
    n: 'Ático de la Puerta del Sol', precio: 6000000, icono: 'S', color: '#ffd166', via: 'SOL CAL', ox: 4800, W: 31, D: 31, alto: 4.2, piso: 21.8, fachada: [-177.5, -71, 0, 1], portal: [-174.05, -77.81, .4299, .9029], azotea: [-176.89, -83.78], plano: -15, entrada: [-14, 4.2, Math.PI / 2], libre: [1.5, -.6], solPor: [-5.7, 8.5, 0, 3.35, -7, 3, 1.7], anuncio: 'Ático con ascensor propio y terraza sobre la plaza. Desde aquí se retransmiten las campanadas. Si pregunta el precio, no es para usted.',
    salas: {
      terraza: [-15, 15, -15, -7, 'Terraza', 'aire'], salon: [-6, 9, -7, 3, 'Salón'], cocina: [-15, -6, -7, 3, 'Cocina'], dormitorio: [9, 15, -7, 3, 'Dormitorio'], galeria: [-15, 15, 3, 5.4, 'Galería'],
      gimnasio: [-15, -7, 5.4, 13, 'Gimnasio'], cine: [-7, 1, 5.4, 13, 'Cine'], despacho: [1, 7, 5.4, 11, 'Despacho'], secreta: [1, 7, 11, 13, 'Cámara'], spa: [7, 15, 5.4, 13, 'Baño y vestidor'],
    },
    huecos: [['x', -15, 4.2, 1.3, 'entrada'], ['x', -6, -2, 4.6, 'hueco', 0, 3.2], ['z', 3, 1.5, 4, 'hueco', 0, 3.2], ['z', 3, -10.5, 1.6, 'hueco', 0, 2.6], ['x', 9, -5.6, 1, 'puerta'], ['z', 3, 12, 1, 'puerta'], ['z', 5.4, -11, 1.8, 'hueco', 0, 2.6], ['z', 5.4, -3, 1.2, 'puerta'], ['z', 5.4, 4, 1.2, 'puerta'], ['z', 5.4, 11, 1, 'puerta'], ['z', 11, 5.6, .9, 'secreta'],
      ['z', -7, 1.5, 3.4, 'balcon', 0, 3.4], ['z', -7, -3.2, 5, 'cristalera', 0, 3.4], ['z', -7, 6.1, 4.8, 'cristalera', 0, 3.4], ['z', -7, -10.5, 7.4, 'cristalera', .95, 3.4], ['z', -7, 12, 4.8, 'cristalera', 0, 3.4]],
  },
};
const LISTA_CASAS = Object.keys(CASAS);

export { CASAS, LISTA_CASAS };
