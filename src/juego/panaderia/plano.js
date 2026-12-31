/* La Miga Eterna (panadería de 1931, Carrera de San Francisco, La Latina).
   Medidas reales de barrio en metros de la planta (x, z), techo a 3,25 m. */
// todo en metros de la tienda, con el origen en su centro; dónde cae en el mapa lo dice sitio.js
const ANCHO_PA = 5.4, FONDO_PA = 5.8, ALTO_PA = 3.25;
const X0_PA = -ANCHO_PA / 2, X1_PA = ANCHO_PA / 2;   // -2.70 .. +2.70
const Z0_PA = -FONDO_PA / 2, Z1_PA = FONDO_PA / 2;   // -2.90 .. +2.90
const OB_Z0_PA = -8.30, OB_Z1_PA = Z0_PA;            // obrador detrás de la pared norte
const TR_Z0_PA = -11.20;                             // trastienda detrás del obrador, hasta el muro de atrás
const PUERTA_TR_PA = { x0: 0.05, x1: 1.05, h: 2.10 }; // del obrador a la trastienda
// la escalera baja hacia el oeste pegada al muro de atrás (17 peldaños) y acaba en un rellano, de donde se pasa al sótano
const ESC_PA = { x1: 1.60, x0: -1.63, z: -10.20, paso: 0.19, n: 17 }, PISO_SO_PA = -3.23, SO_Z1_PA = -4.80;

// Local real del mapa en La Latina (src/mundo/madrid.js)
const SITIO_PA = { at: 'SFR LAT', f: 0.45, side: 1 };

// Rectángulos principales del mobiliario de la tienda (para colisiones y colocación)
const MOSTRADOR_PA = { x0: -0.95, x1: 2.55, z0: -0.82, z1: 0.06, h: 1.02 };
const VITRINA_PA   = { x0: -0.85, x1: 1.35, z0: -0.78, z1: -0.06, y0: 1.02, h: 0.62 };
const ESTANTE_PA   = { x0: -2.68, x1: -2.02, z0: -1.70, z1: 1.35, h: 2.15 };
const PUERTA_PA    = { x0: -0.65, x1: 0.55, z: Z1_PA, h: 2.18 };
const PUERTA_OB_PA = { x0: -2.08, x1: -1.08, z: Z0_PA, h: 2.10 };

/** Colisiones del obrador (horno, mesa, pila de troncos y sacos) dejando pasos >= 0,9 m. */
function cajasColisionOB() {
  return [
    { x0: -2.55, x1: 0.05, z0: -8.00, z1: -5.45, h: 2.30 }, // horno de leña
    { x0: -0.35, x1: 1.80, z0: -5.45, z1: -4.45, h: 0.90 }, // mesa de amasar
    { x0: 1.35, x1: 2.65, z0: -7.90, z1: -6.55, h: 1.00 }, // pila de troncos
    { x0: 1.92, x1: 2.70, z0: -4.20, z1: -2.95, h: 0.70 }, // sacos de harina, en el rincón
  ];
}

/** Evita que el fuego del obrador ilumine la tienda (y viceversa) a través de la pared norte. */
function tapaLuzPA(a, b) {
  if ((a.z - Z0_PA) * (b.z - Z0_PA) < 0 || (a.z - OB_Z0_PA) * (b.z - OB_Z0_PA) < 0) return true;
  return a.z < ESC_PA.z && a.x < ESC_PA.x1 && b.z > ESC_PA.z; // la bombilla del hueco solo alumbra la escalera
}

export { ALTO_PA, ANCHO_PA, ESC_PA, ESTANTE_PA, FONDO_PA, MOSTRADOR_PA, OB_Z0_PA, OB_Z1_PA, PISO_SO_PA, PUERTA_OB_PA, PUERTA_PA, PUERTA_TR_PA, SO_Z1_PA, TR_Z0_PA, VITRINA_PA, X0_PA, X1_PA, Z0_PA, Z1_PA, cajasColisionOB, tapaLuzPA };
