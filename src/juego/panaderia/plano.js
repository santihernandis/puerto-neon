/* La Miga Eterna (panadería de 1931, Carrera de San Francisco, La Latina).
   Medidas reales de barrio en metros de la planta (x, z), techo a 3,25 m. */
const OX_PA = 6100, OZ_PA = 0;
const ANCHO_PA = 5.4, FONDO_PA = 5.8, ALTO_PA = 3.25;
const X0_PA = -ANCHO_PA / 2, X1_PA = ANCHO_PA / 2;   // -2.70 .. +2.70
const Z0_PA = -FONDO_PA / 2, Z1_PA = FONDO_PA / 2;   // -2.90 .. +2.90
const OB_Z0_PA = -8.30, OB_Z1_PA = Z0_PA;            // obrador detrás de la pared norte

// Local real del mapa en La Latina (src/mundo/madrid.js)
const SITIO_PA = { at: 'SFR LAT', f: 0.45, side: 1 };

// Rectángulos principales del mobiliario de la tienda (para colisiones y colocación)
const MOSTRADOR_PA = { x0: -0.95, x1: 2.55, z0: -0.82, z1: 0.06, h: 1.02 };
const VITRINA_PA   = { x0: -0.85, x1: 1.35, z0: -0.78, z1: -0.06, y0: 1.02, h: 0.62 };
const ESTANTE_PA   = { x0: -2.68, x1: -2.02, z0: -1.70, z1: 1.35, h: 2.15 };
const PUERTA_PA    = { x0: -0.65, x1: 0.55, z: Z1_PA, h: 2.18 };
const PUERTA_OB_PA = { x0: -2.08, x1: -1.08, z: Z0_PA, h: 2.10 };

const alturaPA = () => 0;

/** Colisiones del obrador (horno, mesa, pila de troncos y sacos) dejando pasos >= 0,9 m. */
function cajasColisionOB() {
  return [
    { x0: OX_PA - 2.55, x1: OX_PA + 0.05, z0: -8.00, z1: -5.45, h: 2.30 }, // horno de leña
    { x0: OX_PA - 0.35, x1: OX_PA + 1.80, z0: -5.45, z1: -4.45, h: 0.90 }, // mesa de amasar
    { x0: OX_PA + 1.35, x1: OX_PA + 2.65, z0: -7.90, z1: -6.55, h: 1.00 }, // pila de troncos
    { x0: OX_PA + 1.45, x1: OX_PA + 2.60, z0: -6.30, z1: -5.20, h: 0.70 }, // sacos de harina
  ];
}

/** Evita que el fuego del obrador ilumine la tienda (y viceversa) a través de la pared norte. */
function tapaLuzPA(a, b) {
  return (a.z - Z0_PA) * (b.z - Z0_PA) < 0;
}

/** La cámara no cruza la pared norte: solo pasa por el hueco de la puerta verde. */
function camaraCortaPA(o, x, z) {
  const oz = o.z - OZ_PA;
  if ((oz - Z0_PA) * (z - Z0_PA) >= 0) return Math.abs(z - Z0_PA) < 0.22 && !(x > PUERTA_OB_PA.x0 + 0.1 && x < PUERTA_OB_PA.x1 - 0.1);
  return true;
}

/** Límites caminables: tienda, paso por la puerta verde (PUERTA_OB_PA) y obrador. */
function pasoPA(o, abierta = true) {
  const ox = o.x - OX_PA, oz = o.z - OZ_PA;
  const x = Math.max(X0_PA + 0.35, Math.min(X1_PA - 0.35, ox));
  const enPuerta = abierta && x > PUERTA_OB_PA.x0 + 0.14 && x < PUERTA_OB_PA.x1 - 0.14;
  let z = Math.max(OB_Z0_PA + 0.35, Math.min(Z1_PA - 0.35, oz));
  if (!enPuerta) {
    // Impide atravesar la pared norte fuera del hueco de la puerta verde
    if (oz > Z0_PA - 0.34 && oz < Z0_PA + 0.34) {
      z = oz >= Z0_PA ? Z0_PA + 0.34 : Z0_PA - 0.34;
    }
  }
  o.x = OX_PA + x; o.z = OZ_PA + z;
  return x === ox && z === oz;
}

export { ALTO_PA, ANCHO_PA, ESTANTE_PA, FONDO_PA, MOSTRADOR_PA, OB_Z0_PA, OB_Z1_PA, OX_PA, OZ_PA, PUERTA_OB_PA, PUERTA_PA, VITRINA_PA, X0_PA, X1_PA, Z0_PA, Z1_PA, alturaPA, cajasColisionOB, camaraCortaPA, pasoPA, tapaLuzPA };
