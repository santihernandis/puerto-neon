/* La Miga Eterna (1931) — módulo del interior de la panadería.
   Estructura igual que src/juego/carboneria/index.js.
   Entrega 1: tienda completa + vitrina con 12 piezas de pan. */
import { OX_PA, OZ_PA, ANCHO_PA, FONDO_PA, ALTO_PA, alturaPA, pasoPA } from './plano.js';
import { materialesPA } from './mat.js';
import { construyeTiendaPA } from './tienda.js';

const PANADERIA = {
  id: 'panaderia',
  nombre: 'La Miga Eterna',
  ox: OX_PA, oz: OZ_PA, W: ANCHO_PA, D: FONDO_PA, alto: ALTO_PA,
  luzZ: [-2.8, 2.8], boxes: [], dancers: [], quietos: [], focos: [],
  def: { entrada: [-0.05, 2.15, Math.PI] },
  hecha: null,
  piso: () => alturaPA(),
  paso: o => pasoPA(o),
};

function preparaPanaderia(sc) {
  PANADERIA.g = new THREE.Group();
  PANADERIA.g.position.set(OX_PA, 0, OZ_PA);
  PANADERIA.g.visible = false;
  PANADERIA.g.userData.local = true;
  sc.add(PANADERIA.g);
  return PANADERIA;
}

function levantaPanaderia() {
  if (PANADERIA.hecha) return PANADERIA.hecha;
  const mats = materialesPA();
  PANADERIA.hecha = construyeTiendaPA(PANADERIA.g, mats);
  return PANADERIA.hecha;
}

export { PANADERIA, levantaPanaderia, preparaPanaderia };
