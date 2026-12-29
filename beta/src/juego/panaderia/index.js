/* La Miga Eterna (1931) — módulo del interior de la panadería.
   puerta.js la levanta al acercarse y la suelta al alejarse; aquí se montan las cajas de choque y los focos. */
import { primera } from '../../nucleo/eventos.js';
import { ALTO_PA, ANCHO_PA, FONDO_PA, OX_PA, OZ_PA, alturaPA, pasoPA } from './plano.js';
import { materialesPA } from './mat.js';
import { construyeTiendaPA } from './tienda.js';

const PANADERIA = {
  id: 'panaderia',
  nombre: 'La Miga Eterna',
  ox: OX_PA, oz: OZ_PA, W: ANCHO_PA, D: FONDO_PA, alto: ALTO_PA,
  luzZ: [-2.8, 2.8], boxes: [], dancers: [], quietos: [], focos: [],
  def: { entrada: [-0.05, 2.15, Math.PI] },
  ritmo: [2.5, 4],      // andar y correr aquí dentro
  hecha: null,
  lista: false,
  envRT: null,
  vivo: false,
  piso: () => alturaPA(),
  paso: o => pasoPA(o),
  contexto: () => primera('acción en sala', PANADERIA),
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
    PANADERIA.boxes = res.boxes;
    PANADERIA.focos = res.focos;
    PANADERIA.lista = true;
    if (!PANADERIA.conFocos) { PANADERIA.luz = null; PANADERIA.conFocos = true; }      // el mapa de luz se calcula una vez, ya con muebles y focos, y se guarda: son tres texturas diminutas
    return res;
  });
  PANADERIA.hecha = prom;
  return prom;
}

function sueltaPanaderia() {
  if (!PANADERIA.g || !PANADERIA.lista) return;      // a medio levantar no se toca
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
  PANADERIA.lista = false;
}

PANADERIA.alEntrar = () => {
  PANADERIA.g.visible = true;
  PANADERIA.vivo = true;
  levantaPanaderia();
};

export { PANADERIA, levantaPanaderia, preparaPanaderia, sueltaPanaderia };
