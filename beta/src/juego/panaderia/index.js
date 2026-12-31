/* La Miga Eterna (1931): tienda y obrador tras la puerta verde, levantados en su hueco del mapa (sitio.js).
   puerta.js la levanta al acercarse y la suelta al alejarse; el obrador se carga solo al arrimarse a la fachada. */
import { escucha } from '../../nucleo/eventos.js';
import { P, T } from '../../nucleo/estado.js';
import { gfx } from '../../motor/gfx.js';
import { LS } from '../../motor/luz_sala.js';
import { ALTO_PA, ANCHO_PA, OB_Z0_PA, PISO_SO_PA, PUERTA_OB_PA, PUERTA_TR_PA, TR_Z0_PA, Z0_PA, Z1_PA, cajasColisionOB, tapaLuzPA } from './plano.js';
import { materialesTrastiendaSotano } from './ts_mat.js';
import { FOCOS_TRASTIENDA, cajasTrastiendaLocal, construyeTrastiendaPA } from './trastienda.js';
import { FOCOS_SOTANO, cajasSotanoLocal, construyeSotanoPA } from './sotano.js';
import { HUECO_PA, aLocalPA, aMundoPA, alturaPA, enEscalera, ponCajasPA } from './sitio.js';
import { materialesPA } from './mat.js';
import { construyeTiendaPA } from './tienda.js';
import { FOCOS_OB, construyeObradorPA, pasoObradorPA } from './obrador.js';
import { calientaPA } from './calienta.js';

const PANADERIA = {
  id: 'panaderia',
  nombre: 'La Miga Eterna',
  ox: 0, oz: 0, W: ANCHO_PA, D: Z1_PA - TR_Z0_PA, alto: ALTO_PA,
  luzZ: [TR_Z0_PA - 0.1, Z1_PA + 0.1],
  boxes: [], dancers: [], quietos: [], focos: [],
  ritmo: [2.5, 4, .4], // andando, corriendo y lo que ocupa el cuerpo
  hecha: null, lista: false,
  obHecha: null, obLista: false, ob: null, obGen: 0,
  puertaOb: null, puertaAng: 0, mats: null,
  gObrador: null, envRT: null,
  gTras: null, tras: null, trLista: false, trHecha: null, angTR: 0, angSO: 0,
  tapaLuz: (a, b) => tapaLuzPA(a, b),
};

/** El sótano se alumbra aparte, con las alturas medidas desde su piso: sus bombillas y la del descansillo de arriba. */
const SOTANO_PA = {
  id: 'panaderia-sotano', ox: 0, oz: 0, W: ANCHO_PA, D: Z1_PA - TR_Z0_PA, luzZ: [TR_Z0_PA - 0.1, 0], quietos: [], boxes: cajasSotanoLocal(),
  focos: FOCOS_SOTANO.concat(FOCOS_TRASTIENDA.slice(-1)).map(f => Object.assign({}, f, { y: f.y - PISO_SO_PA })),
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
    PANADERIA.boxes = res.boxes.concat(cajasColisionOB(), cajasTrastiendaLocal());
    PANADERIA.focos = res.focos.concat(FOCOS_OB, FOCOS_TRASTIENDA); // todas las habitaciones de una vez: el mapa de luz se calcula solo al entrar
    recortaPA(PANADERIA.g);
    PANADERIA.puertaOb = res.puertaOb || null;
    PANADERIA.puertaAng = 0;
    PANADERIA.lista = true; ponCajasPA({ cajas: res.boxes.concat(cajasColisionOB()) });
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
    PANADERIA.ob = ob; PANADERIA.g.add(ob.hojaTR);
    PANADERIA.obLista = true;
    recortaPA(PANADERIA.gObrador);
    return ob;
  });
  PANADERIA.obHecha = prom;
  return prom;
}

/** Trastienda y sótano: se levantan cuando el obrador ya está listo y se tiene cerca su puerta. */
function levantaTrasPA() {
  if (PANADERIA.trHecha || !PANADERIA.obLista) return PANADERIA.trHecha;
  const gen = PANADERIA.obGen, gTmp = new THREE.Group(), mats = materialesTrastiendaSotano();
  return PANADERIA.trHecha = Promise.all([construyeTrastiendaPA(gTmp, mats), construyeSotanoPA(gTmp, mats)]).then(([tr]) => {
    if (gen !== PANADERIA.obGen) { disponeGrupo(gTmp); return null; }
    gTmp.visible = false; PANADERIA.g.add(gTmp); PANADERIA.gTras = gTmp; PANADERIA.tras = tr; PANADERIA.trLista = true; gTmp.updateMatrixWorld(true); recortaPA(gTmp); return tr;
  });
}
const trasLista = () => PANADERIA.trLista && !!PANADERIA.gTras.userData.caliente;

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
  PANADERIA.gTras = PANADERIA.tras = PANADERIA.trHecha = null; PANADERIA.trLista = false; PANADERIA.angTR = PANADERIA.angSO = 0; SOTANO_PA.luz = null; HUECO_PA.bajo = false;
  PANADERIA.mats = null; PANADERIA.g.visible = false;
  PANADERIA.g.userData = { fijo: true };
  LS.calle = null; ponCajasPA({ cerrada: true, sinObrador: true, sinTras: true }); PANADERIA.hecha = null; PANADERIA.lista = false;
}

// en su sitio del mapa, cuando ya se sabe a qué altura queda la acera
escucha('relieve', () => { const g = PANADERIA.g, [x, z] = aMundoPA(0, 0); g.position.set(x, HUECO_PA.y, z); g.rotation.y = HUECO_PA.A.g; g.updateMatrixWorld(true); });

escucha('paso', dt => {
  if (!PANADERIA.lista || !HUECO_PA.A) return;
  const [px, pz] = aLocalPA(P.x, P.z), cerca = Math.hypot(px, pz - Z1_PA) < 9 || Math.abs(px) < 3 && pz < Z1_PA && pz > TR_Z0_PA - .2, g = PANADERIA.g, A = HUECO_PA.A;
  const lista = !!g.userData.caliente; ponCajasPA({ cerrada: !lista, sinObrador: !obradorListo(), sinTras: !trasLista() });
  const bajo = HUECO_PA.bajo && trasLista(), pisoL = d => (x, z) => alturaPA(x, z) - d;
  LS.calle = lista && g.visible ? bajo ? PANADERIA.enSotano || (PANADERIA.enSotano = { s: SOTANO_PA, x: g.position.x, y: g.position.y + PISO_SO_PA, z: g.position.z, g: A.g, z1: Z1_PA, alto: ALTO_PA - PISO_SO_PA + .1, suelo: pisoL(PISO_SO_PA) }) : PANADERIA.enCalle || (PANADERIA.enCalle = { s: PANADERIA, x: g.position.x, y: g.position.y, z: g.position.z, g: A.g, z1: Z1_PA, alto: ALTO_PA + .1, hondo: -PISO_SO_PA, suelo: pisoL(0) }) : null;
  if (cerca && !PANADERIA.obHecha && lista) levantaObradorPA();
  const dPuerta = Math.hypot(px - (PUERTA_OB_PA.x0 + PUERTA_OB_PA.x1) / 2, pz - Z0_PA), enObrador = Math.abs(px) < 3 && pz < Z0_PA + .1 && pz > OB_Z0_PA - .1, listo = obradorListo();
  const quiere = listo && (enObrador || dPuerta < 1.85) ? -1.35 : dPuerta > 2.55 ? 0 : PANADERIA.puertaAng;
  PANADERIA.puertaAng += (quiere - PANADERIA.puertaAng) * Math.min(1, (dt || .016) * 4.5);
  if (PANADERIA.puertaOb) PANADERIA.puertaOb.rotation.y = PANADERIA.puertaAng;
  const enTras = Math.abs(px) < 3 && pz <= OB_Z0_PA - .1 && pz > TR_Z0_PA - .2, gira = (k, va) => PANADERIA[k] += (va - PANADERIA[k]) * Math.min(1, (dt || .016) * 4.5);
  if (enObrador && listo && !PANADERIA.trHecha) levantaTrasPA();
  const dTR = Math.hypot(px - (PUERTA_TR_PA.x0 + PUERTA_TR_PA.x1) / 2, pz - OB_Z0_PA), trs = trasLista(); gira('angTR', trs && !bajo && (dTR < 1.9 || PANADERIA.angTR > .3 && dTR < 2.6) ? 1.5 : 0); if (PANADERIA.ob) PANADERIA.ob.hojaTR.rotation.y = PANADERIA.angTR;
  gira('angSO', trs && (bajo || enEscalera(px, pz) || Math.hypot(px - 1.6, pz + 10.7) < 1.9) ? 1.52 : 0); if (trs) { PANADERIA.tras.hojaSo.rotation.y = PANADERIA.angSO; PANADERIA.gTras.visible = enTras || bajo || PANADERIA.angTR > .03; }
  const ver = PANADERIA.obLista && !bajo && (enObrador || enTras && PANADERIA.angTR > .03 || Math.abs(PANADERIA.puertaAng) > .04); PANADERIA.gObrador.visible = ver; if (PANADERIA.ob) PANADERIA.ob.hojaTR.visible = ver || trs && PANADERIA.gTras.visible; if (ver) pasoObradorPA(PANADERIA.ob, T);
});
/** Antes de pintar: va preparando la tienda y luego el obrador, un poco en cada fotograma. */
escucha('antes de pintar', r => {
  if (!PANADERIA.lista) return; const u = PANADERIA.g.userData, o = PANADERIA.gObrador.userData;
  if (gfx.flat) { u.caliente = true; if (PANADERIA.obLista) o.caliente = true; if (PANADERIA.trLista) PANADERIA.gTras.userData.caliente = true; return; }
  if (!u.caliente) calientaPA(r, PANADERIA, PANADERIA.g); else if (PANADERIA.obLista && !o.caliente) calientaPA(r, PANADERIA, PANADERIA.gObrador); else if (PANADERIA.trLista && !PANADERIA.gTras.userData.caliente) calientaPA(r, PANADERIA, PANADERIA.gTras);
});

export { PANADERIA, levantaPanaderia, preparaPanaderia, sueltaPanaderia };
