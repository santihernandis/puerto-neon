/* La carbonería: medidas, alturas del suelo y por dónde se puede andar. Todo en metros de la planta (x, z);
   el sótano está a -2,6 y se entra por un rellano a la altura de la calle. */
const OX_CA = 5500, HONDO_CA = -2.6, ARRIBA_CA = 8.6, ABAJO_CA = 4.6;
// sótano, escalera y rellano (x0, x1, z0, z1)
const BODEGA_CA = [-7, 7, -6, 5], ESCALERA_CA = [4.6, 6.2, 4.6, 8.6], RELLANO_CA = [4.6, 6.2, 8.6, 10.2];
// el túnel: sale de la pared oeste en la nave norte; tierra hasta 3 m, ladrillo de 1924 hasta 4,5 y hormigón hasta 6
const TZ_CA = -3.3, ANCHO_T = 2.2, LARGO_T = 6, CAPAS_CA = [
  { id: 'tierra', desde: 0, hasta: 3, freno: .2, ritmo: .3, tiembla: .7 },
  { id: 'ladrillo', desde: 3, hasta: 4.5, freno: .3, ritmo: .21, tiembla: .86 },
  { id: 'hormigon', desde: 4.5, hasta: 6, freno: .4, ritmo: .22, tiembla: 1 },
];
const capaDe = d => CAPAS_CA[d < 3 ? 0 : d < 4.5 ? 1 : 2];
// altura del suelo: la escalera baja hacia el norte
function sueloCA(x, z) {
  if (x > ESCALERA_CA[0] - .2 && z > ABAJO_CA) return z >= ARRIBA_CA ? 0 : HONDO_CA * (ARRIBA_CA - z) / (ARRIBA_CA - ABAJO_CA);
  return HONDO_CA;
}
// sección del túnel: paredes rectas hasta 1,45 y bóveda hasta 2,3. u de -1 a 1; devuelve la altura del techo
const techoT = u => 1.45 + .85 * Math.sqrt(Math.max(0, 1 - u * u));
// techo sobre cada punto (para la cámara): dos naves abovedadas a lo largo de x
const NAVES_CA = [[-6, -.6], [-.6, 5]], ARRANQUE_CA = 2.15, CLAVE_CA = 3.35;
function bovedaCA(z, z0, z1) { const u = (z - (z0 + z1) / 2) / ((z1 - z0) / 2); return ARRANQUE_CA + (CLAVE_CA - ARRANQUE_CA) * Math.sqrt(Math.max(0, 1 - u * u)); }
function techoCA(x, z) {
  if (x < -7) return HONDO_CA + techoT((z - TZ_CA) / (ANCHO_T / 2)) - .05;
  if (z > 5) return sueloCA(x, z) + 2.45;
  const n = z < -.6 ? NAVES_CA[0] : NAVES_CA[1];
  return HONDO_CA + Math.max(2.4, bovedaCA(z, n[0], n[1]));
}
/* por dónde se anda: unión de rectángulos ya encogidos lo que abulta el cuerpo. «fondo» es lo que lleva excavado el túnel */
function pisablesCA(fondo) {
  const L = [[-6.65, 6.65, -5.65, 4.65], [4.95, 5.85, 4, 9.9]];
  if (fondo > .9) L.push([-7 - fondo + .4, -6.3, TZ_CA - ANCHO_T / 2 + .38, TZ_CA + ANCHO_T / 2 - .38]);
  return L;
}
function meteCA(o, fondo) {
  const x = o.x - OX_CA, z = o.z; let mejor = null, d2 = 1e9;
  for (const [x0, x1, z0, z1] of pisablesCA(fondo)) {
    if (x >= x0 && x <= x1 && z >= z0 && z <= z1) return true;
    const a = Math.min(x1, Math.max(x0, x)), b = Math.min(z1, Math.max(z0, z)), d = (a - x) ** 2 + (b - z) ** 2;
    if (d < d2) { d2 = d; mejor = [a, b]; }
  }
  o.x = OX_CA + mejor[0]; o.z = mejor[1]; return false;
}

export { ABAJO_CA, ANCHO_T, ARRANQUE_CA, ARRIBA_CA, CAPAS_CA, HONDO_CA, LARGO_T, NAVES_CA, OX_CA, TZ_CA, bovedaCA, capaDe, meteCA, sueloCA, techoCA, techoT };
