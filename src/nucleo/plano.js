/* De las coordenadas del plano a las del mundo. La ciudad crece ESC veces alrededor del Retiro, que se queda como está;
   lo que se construye en coordenadas del plano (los monumentos) crece entero, y la base, el aeródromo y la isla solo cambian de sitio. */
const ESC = 1.5, FIJO = { x: 344, z: 59 };
const enX = x => FIJO.x + (x - FIJO.x) * ESC, enZ = z => FIJO.z + (z - FIJO.z) * ESC;
const alMundo = (x, z) => [enX(x), enZ(z)], alPlano = (x, z) => [FIJO.x + (x - FIJO.x) / ESC, FIJO.z + (z - FIJO.z) / ESC];
// cuánto se mueven los terrenos de fuera de la ciudad
const MUDA = { base: [57.75, .5], campo: [-344.25, 35.5], isla: [-142, 116] };

export { ESC, MUDA, alMundo, alPlano, enX, enZ };
