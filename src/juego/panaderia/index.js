/* La Miga Eterna (1931): tienda y obrador tras la puerta verde, levantados en su hueco del mapa (sitio.js).
   puerta.js la levanta al acercarse y la suelta al alejarse; el obrador se carga solo al arrimarse a la fachada. */
import { escucha } from '../../nucleo/eventos.js';
import { P, T } from '../../nucleo/estado.js';
import { gfx } from '../../motor/gfx.js';
import { LS } from '../../motor/luz_sala.js';
import { ALTO_PA, ANCHO_PA, OB_Z0_PA, PUERTA_OB_PA, Z0_PA, Z1_PA, cajasColisionOB, tapaLuzPA } from './plano.js';
import { HUECO_PA, aLocalPA, aMundoPA, ponCajasPA } from './sitio.js';
import { materialesPA } from './mat.js';
import { construyeTiendaPA } from './tienda.js';
import { FOCOS_OB, construyeObradorPA, pasoObradorPA } from './obrador.js';
import { calientaPA } from './calienta.js';

const PANADERIA = {
  id: 'panaderia',
  nombre: 'La Miga Eterna',
  ox: 0, oz: 0, W: ANCHO_PA, D: Z1_PA - OB_Z0_PA, alto: ALTO_PA,
  luzZ: [OB_Z0_PA - 0.1, Z1_PA + 0.1],
  boxes: [], dancers: [], quietos: [], focos: [],
  ritmo: [2.5, 4],
  hecha: null, lista: false,
  obHecha: null, obLista: false, ob: null, obGen: 0,
  puertaOb: null, puertaAng: 0, mats: null,
  gObrador: null, envRT: null,
  tapaLuz: (a, b) => tapaLuzPA(a, b),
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
  PANADERIA.g.visible = false;
  PANADERIA.g.userData.fijo = true;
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
    PANADERIA.lista = true; ponCajasPA({ cajas: PANADERIA.boxes });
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
  PANADERIA.g.userData = { fijo: true };
  LS.calle = null; ponCajasPA({ cerrada: true, sinObrador: true }); PANADERIA.hecha = null; PANADERIA.lista = false;
}

// en su sitio del mapa, cuando ya se sabe a qué altura queda la acera
escucha('relieve', () => { const g = PANADERIA.g, [x, z] = aMundoPA(0, 0); g.position.set(x, HUECO_PA.y, z); g.rotation.y = HUECO_PA.A.g; g.updateMatrixWorld(true); });

escucha('paso', dt => {
  if (!PANADERIA.lista || !HUECO_PA.A) return;
  const [px, pz] = aLocalPA(P.x, P.z), cerca = Math.hypot(px, pz - Z1_PA) < 9 || Math.abs(px) < 3 && pz < Z1_PA && pz > OB_Z0_PA, g = PANADERIA.g, A = HUECO_PA.A;
  const lista = !!g.userData.caliente; ponCajasPA({ cerrada: !lista, sinObrador: !obradorListo() });
  LS.calle = lista && g.visible ? PANADERIA.enCalle || (PANADERIA.enCalle = { s: PANADERIA, x: g.position.x, y: g.position.y, z: g.position.z, g: A.g, z1: Z1_PA, alto: ALTO_PA + .1 }) : null;
  if (cerca && !PANADERIA.obHecha && lista) levantaObradorPA();
  const dPuerta = Math.hypot(px - (PUERTA_OB_PA.x0 + PUERTA_OB_PA.x1) / 2, pz - Z0_PA), enObrador = Math.abs(px) < 3 && pz < Z0_PA + .1 && pz > OB_Z0_PA - .1, listo = obradorListo();
  const quiere = listo && (enObrador || dPuerta < 1.85) ? -1.35 : dPuerta > 2.55 ? 0 : PANADERIA.puertaAng;
  PANADERIA.puertaAng += (quiere - PANADERIA.puertaAng) * Math.min(1, (dt || .016) * 4.5);
  if (PANADERIA.puertaOb) PANADERIA.puertaOb.rotation.y = PANADERIA.puertaAng;
  const ver = PANADERIA.obLista && (enObrador || Math.abs(PANADERIA.puertaAng) > .04); PANADERIA.gObrador.visible = ver; if (ver) pasoObradorPA(PANADERIA.ob, T);
});
/** Antes de pintar: va preparando la tienda y luego el obrador, un poco en cada fotograma. */
escucha('antes de pintar', r => {
  if (!PANADERIA.lista) return; const u = PANADERIA.g.userData, o = PANADERIA.gObrador.userData;
  if (gfx.flat) { u.caliente = true; if (PANADERIA.obLista) o.caliente = true; return; }
  if (!u.caliente) calientaPA(r, PANADERIA, PANADERIA.g); else if (PANADERIA.obLista && !o.caliente) calientaPA(r, PANADERIA, PANADERIA.gObrador);
});

export { PANADERIA, levantaPanaderia, preparaPanaderia, sueltaPanaderia };
