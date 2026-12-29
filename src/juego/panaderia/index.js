/* La Miga Eterna (1931) — módulo del interior de la panadería.
   Carga al entrar (alEntrar), llena PANADERIA.boxes para colisiones y libera GPU/PMREM al salir. */
import { escucha } from '../../nucleo/eventos.js';
import { P } from '../../nucleo/estado.js';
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
  envRT: null,
  vivo: false,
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
  const prom = construyeTiendaPA(PANADERIA.g, mats).then(res => {
    if (res && res.boxes) PANADERIA.boxes = res.boxes;
    return res;
  });
  PANADERIA.hecha = prom;
  return prom;
}

function sueltaPanaderia() {
  if (!PANADERIA.g) return;
  const vistasMat = new Set();
  const vistasGeo = new Set();
  const vistasTex = new Set();
  PANADERIA.g.traverse(o => {
    if (o.geometry && !vistasGeo.has(o.geometry)) {
      vistasGeo.add(o.geometry);
      if (o.geometry.dispose) o.geometry.dispose();
    }
    const list = Array.isArray(o.material) ? o.material : (o.material ? [o.material] : []);
    for (const m of list) {
      if (vistasMat.has(m)) continue;
      vistasMat.add(m);
      for (const k of ['map', 'normalMap', 'roughnessMap', 'alphaMap', 'metalnessMap', 'emissiveMap']) {
        if (m[k] && !vistasTex.has(m[k])) {
          vistasTex.add(m[k]);
          if (m[k].dispose) m[k].dispose();
        }
      }
      if (m.dispose) m.dispose();
    }
  });
  if (PANADERIA.envRT) {
    if (PANADERIA.envRT.dispose) PANADERIA.envRT.dispose();
    PANADERIA.envRT = null;
  }
  while (PANADERIA.g.children.length) PANADERIA.g.remove(PANADERIA.g.children[0]);
  PANADERIA.boxes = [];
  PANADERIA.g.visible = false;
  PANADERIA.vivo = false;
  PANADERIA.hecha = null;
}

PANADERIA.alEntrar = () => {
  PANADERIA.g.visible = true;
  PANADERIA.vivo = true;
  levantaPanaderia();
};

escucha('paso', () => {
  if (PANADERIA.vivo && P.inside !== PANADERIA) sueltaPanaderia();
});

export { PANADERIA, levantaPanaderia, preparaPanaderia, sueltaPanaderia };
