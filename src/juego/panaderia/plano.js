/* La Miga Eterna (panadería de 1931, Carrera de San Francisco, La Latina).
   Medidas reales de barrio en metros de la planta (x, z), techo a 3,25 m. */
const OX_PA = 6100, OZ_PA = 0;
const ANCHO_PA = 5.4, FONDO_PA = 5.8, ALTO_PA = 3.25;
const X0_PA = -ANCHO_PA / 2, X1_PA = ANCHO_PA / 2;   // -2.70 .. +2.70
const Z0_PA = -FONDO_PA / 2, Z1_PA = FONDO_PA / 2;   // -2.90 .. +2.90

// Local real del mapa en La Latina (src/mundo/madrid.js)
const SITIO_PA = { at: 'SFR LAT', f: 0.45, side: 1 };

// Zonas (Entrega 1: tienda; Entrega 2 añadirá obrador, trastienda y sótano)
const SALAS_PA = [
  { id: 'tienda', x0: X0_PA, x1: X1_PA, z0: Z0_PA, z1: Z1_PA, alto: ALTO_PA },
];

// Rectángulos principales del mobiliario de la tienda (para colisiones y colocación)
const MOSTRADOR_PA = { x0: -0.95, x1: 2.55, z0: -0.82, z1: 0.06, h: 1.02 };
const VITRINA_PA   = { x0: -0.85, x1: 1.35, z0: -0.78, z1: -0.06, y0: 1.02, h: 0.62 };
const ESTANTE_PA   = { x0: -2.68, x1: -2.02, z0: -1.70, z1: 1.35, h: 2.15 };
const PUERTA_PA    = { x0: -0.65, x1: 0.55, z: Z1_PA, h: 2.18 };
const PUERTA_OB_PA = { x0: -2.08, x1: -1.08, z: Z0_PA, h: 2.10 };

const salaDePA = (x, z) => {
  for (const s of SALAS_PA) if (x >= s.x0 - 0.1 && x <= s.x1 + 0.1 && z >= s.z0 - 0.1 && z <= s.z1 + 0.1) return s;
  return SALAS_PA[0];
};
const alturaPA = () => 0;

function pasoPA(o) {
  const x = Math.max(X0_PA + 0.35, Math.min(X1_PA - 0.35, o.x - OX_PA));
  const z = Math.max(Z0_PA + 0.35, Math.min(Z1_PA - 0.35, o.z - OZ_PA));
  o.x = OX_PA + x; o.z = OZ_PA + z;
  return x === o.x - OX_PA && z === o.z - OZ_PA;
}

export {
  ALTO_PA, ANCHO_PA, ESTANTE_PA, FONDO_PA, MOSTRADOR_PA, OX_PA, OZ_PA,
  PUERTA_OB_PA, PUERTA_PA, SALAS_PA, SITIO_PA, VITRINA_PA,
  X0_PA, X1_PA, Z0_PA, Z1_PA, alturaPA, pasoPA, salaDePA,
};
