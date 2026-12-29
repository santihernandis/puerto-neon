/* La Miga Eterna (1931) — módulo del interior de la panadería (tienda + obrador tras puerta verde).
   puerta.js levanta la tienda al acercarse y la suelta al alejarse; el obrador se carga solo al
   arrimarse a la puerta verde y se oculta mientras está cerrada (tampoco se dibuja desde la acera). */
import { escucha, primera } from '../../nucleo/eventos.js';
import { P, T } from '../../nucleo/estado.js';
import { gfx } from '../../motor/gfx.js';
import { ALTO_PA, ANCHO_PA, OB_Z0_PA, OX_PA, OZ_PA, PUERTA_OB_PA, Z0_PA, Z1_PA, alturaPA, cajasColisionOB, camaraCortaPA, pasoPA, tapaLuzPA } from './plano.js';
import { materialesPA } from './mat.js';
import { construyeTiendaPA } from './tienda.js';
import { FOCOS_OB, construyeObradorPA, pasoObradorPA } from './obrador.js';
import { calientaPA } from './calienta.js';

const PANADERIA = {
  id: 'panaderia',
  nombre: 'La Miga Eterna',
  ox: OX_PA, oz: OZ_PA, W: ANCHO_PA, D: Z1_PA - OB_Z0_PA, alto: ALTO_PA,
  luzZ: [OB_Z0_PA - 0.1, Z1_PA + 0.1],
  boxes: [], dancers: [], quietos: [], focos: [],
  def: { entrada: [-0.05, 2.15, Math.PI] },
  ritmo: [2.5, 4],
  hecha: null, lista: false,
  obHecha: null, obLista: false, ob: null, obGen: 0,
  puertaOb: null, puertaAng: 0, mats: null,
  gObrador: null, envRT: null, vivo: false,
  piso: () => alturaPA(),
  paso: o => pasoPA(o, obradorListo()), // hasta que el obrador está listo, la puerta verde no deja pasar
  camZ: [OB_Z0_PA, Z1_PA],
  cierraCam: (x, z) => camaraCortaPA(P, x - OX_PA, z - OZ_PA),
  tapaLuz: (a, b) => tapaLuzPA(a, b),
  contexto: () => primera('acción en sala', PANADERIA),
};

/** Lo que queda a la espalda de la cámara no se dibuja. */
function recortaPA(grp) {
  grp.traverse(o => { if (o.isMesh && !o.isInstancedMesh) { if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); o.frustumCulled = true; } });
}

const obradorListo = () => PANADERIA.obLista && !!PANADERIA.gObrador.userData.caliente;

function disponeGrupo(grp) {
  if (!grp) return;
  const vMat = new Set(), vGeo = new Set(), vTex = new Set();
  grp.traverse(o => {
    if (o.geometry && !vGeo.has(o.geometry)) { vGeo.add(o.geometry); if (o.geometry.dispose) o.geometry.dispose(); }
    const list = Array.isArray(o.material) ? o.material : (o.material ? [o.material] : []);
    for (const m of list) {
      if (vMat.has(m)) continue;
      vMat.add(m);
      for (const k of ['map', 'normalMap', 'roughnessMap', 'alphaMap', 'metalnessMap', 'emissiveMap']) {
        if (m[k] && !vTex.has(m[k])) { vTex.add(m[k]); if (m[k].dispose) m[k].dispose(); }
      }
      if (m.dispose) m.dispose();
    }
  });
  while (grp.children.length) grp.remove(grp.children[0]);
}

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
  const mats = PANADERIA.mats = materialesPA();
  const gOb = PANADERIA.gObrador = new THREE.Group();
  gOb.visible = false;
  PANADERIA.g.add(gOb);
  const prom = construyeTiendaPA(PANADERIA.g, mats).then(res => {
    PANADERIA.boxes = res.boxes.concat(cajasColisionOB());
    PANADERIA.focos = res.focos.concat(FOCOS_OB); // las dos habitaciones de una vez: el mapa de luz se calcula solo al entrar
    recortaPA(PANADERIA.g);
    PANADERIA.puertaOb = res.puertaOb || null;
    PANADERIA.puertaAng = 0;
    PANADERIA.lista = true;
    if (!PANADERIA.conFocos) { PANADERIA.luz = null; PANADERIA.conFocos = true; }
    return res;
  });
  PANADERIA.hecha = prom;
  return prom;
}

function levantaObradorPA() {
  if (PANADERIA.obHecha || !PANADERIA.lista || !PANADERIA.gObrador) return PANADERIA.obHecha;
  const gen = PANADERIA.obGen;
  const gTmp = new THREE.Group();
  const prom = construyeObradorPA(gTmp, PANADERIA.mats).then(ob => {
    if (gen !== PANADERIA.obGen || !PANADERIA.gObrador) {
      disponeGrupo(gTmp); // la tienda se soltó mientras el obrador estaba cargando
      return null;
    }
    while (gTmp.children.length) PANADERIA.gObrador.add(gTmp.children[0]);
    PANADERIA.ob = ob;
    PANADERIA.obLista = true;
    recortaPA(PANADERIA.gObrador);
    return ob;
  });
  PANADERIA.obHecha = prom;
  return prom;
}

function sueltaPanaderia() {
  PANADERIA.obGen++; // invalida cualquier carga del obrador en curso
  if (!PANADERIA.g || !PANADERIA.lista) return;
  disponeGrupo(PANADERIA.gObrador);
  disponeGrupo(PANADERIA.g);
  if (PANADERIA.envRT) {
    if (PANADERIA.envRT.dispose) PANADERIA.envRT.dispose();
    PANADERIA.envRT = null;
  }
  PANADERIA.boxes = []; PANADERIA.focos = [];
  PANADERIA.gObrador = null; PANADERIA.puertaOb = null; PANADERIA.puertaAng = 0;
  PANADERIA.ob = null; PANADERIA.obHecha = null; PANADERIA.obLista = false;
  PANADERIA.mats = null; PANADERIA.g.visible = false;
  PANADERIA.g.userData = { local: true };
  PANADERIA.vivo = false; PANADERIA.hecha = null; PANADERIA.lista = false;
}

PANADERIA.alEntrar = () => {
  PANADERIA.g.visible = true;
  PANADERIA.vivo = true;
  levantaPanaderia();
};

escucha('paso', dt => {
  if (P.inside !== PANADERIA || !PANADERIA.lista) {
    if (PANADERIA.gObrador) PANADERIA.gObrador.visible = false;
    return;
  }
  const px = P.x - OX_PA, pz = P.z - OZ_PA;
  const poX = (PUERTA_OB_PA.x0 + PUERTA_OB_PA.x1) / 2;
  const dPuerta = Math.hypot(px - poX, pz - Z0_PA);
  if (!PANADERIA.obHecha && PANADERIA.g.userData.caliente) levantaObradorPA(); // en cuanto la tienda está lista, para que la puerta no tenga que esperar
  const enObrador = pz < Z0_PA + 0.1;
  const listo = obradorListo();
  const quiere = enObrador || (listo && dPuerta < 1.85) ? -1.35 : (dPuerta > 2.55 ? 0 : PANADERIA.puertaAng);
  const k = Math.min(1, (dt || 0.016) * 4.5);
  PANADERIA.puertaAng += (quiere - PANADERIA.puertaAng) * k;
  if (PANADERIA.puertaOb) PANADERIA.puertaOb.rotation.y = PANADERIA.puertaAng;
  if (PANADERIA.gObrador) {
    const ver = PANADERIA.obLista && (enObrador || Math.abs(PANADERIA.puertaAng) > 0.04);
    PANADERIA.gObrador.visible = ver;
    if (ver) pasoObradorPA(PANADERIA.ob, T);
  }
});
/** Antes de pintar: va preparando la tienda (desde la calle) y luego el obrador (desde la tienda). */
escucha('antes de pintar', r => {
  if (!PANADERIA.lista || gfx.flat) { if (PANADERIA.g && PANADERIA.lista) PANADERIA.g.userData.caliente = true; if (PANADERIA.obLista) PANADERIA.gObrador.userData.caliente = true; return; }
  if (!PANADERIA.g.userData.caliente) calientaPA(r, PANADERIA, PANADERIA.g);
  else if (PANADERIA.obLista && P.inside === PANADERIA) calientaPA(r, PANADERIA, PANADERIA.gObrador);
});

export { PANADERIA, levantaPanaderia, preparaPanaderia, sueltaPanaderia };
