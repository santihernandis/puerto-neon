/* Trastienda de «La Miga Eterna» — DETALLE en coordenadas locales (sin OX_PA/OZ_PA).
   Azulejo gastado hasta 1,50 m, estantes con sacos y latas, delantales, calendario 1931,
   facturas pinchadas y bici de reparto (bici_reparto.glb a 1,80 m + cesta_mimbre.glb delante). */
import { MOD_BASE, cargaGLB } from './glb.js';
import { fusionaEstaticos, planoUV } from './lote.js';
import { materialesTrastiendaSotano } from './ts_mat.js';

const TR_X0 = -2.70, TR_X1 = 2.70;
const TR_Z0 = -11.20, TR_Z1 = -8.30;
const TR_ALTO = 2.95;
const PUERTA_TR = { x0: 0.05, x1: 1.05, z: TR_Z1, h: 2.10 };
const ESC_TR = { x0: -2.65, x1: 1.60, z0: -11.20, z1: -10.20 };
const PUERTA_SO = { x: 1.60, z0: -11.20, z1: -10.20, h: 2.10 };

const FOCOS_TRASTIENDA = [
  { x: 0.35, y: 2.52, z: -9.45, c: '#ffd08f', i: 2.3, al: 5.8 },
];

function cajasTrastiendaLocal() {
  return [
    { x0: 2.24, x1: 2.70, z0: -9.90, z1: -8.45, h: 2.05 },
    { x0: -2.70, x1: -2.24, z0: -9.95, z1: -8.65, h: 0.90 },
    { x0: -2.55, x1: -0.75, z0: -8.72, z1: -8.32, h: 1.15 },
  ];
}

async function cargaPropTR(archivo, maxM) {
  try {
    const grp = await cargaGLB(MOD_BASE + archivo);
    grp.updateMatrixWorld(true);
    const sz = new THREE.Box3().setFromObject(grp).getSize(new THREE.Vector3());
    grp.scale.setScalar(maxM / Math.max(sz.x, sz.y, sz.z, 0.001));
    grp.updateMatrixWorld(true);
    const b2 = new THREE.Box3().setFromObject(grp), c = b2.getCenter(new THREE.Vector3());
    grp.position.set(-c.x, -b2.min.y, -c.z);
    const w = new THREE.Group(); w.add(grp);
    w.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; o.frustumCulled = true; } });
    return w;
  } catch (e) { return null; }
}

async function construyeTrastiendaPA(gPadre, matsExt) {
  const tm = matsExt || materialesTrastiendaSotano();
  const g = new THREE.Group(); g.name = 'trastienda'; gPadre.add(g);
  const est = new THREE.Group(); g.add(est);

  const [bici, cesta, s1, s2] = await Promise.all([
    cargaPropTR('bici_reparto.glb', 1.80),
    cargaPropTR('cesta_mimbre.glb', 0.34),
    cargaPropTR('saco_arpillera.glb', 0.42),
    cargaPropTR('saco_arpillera.glb', 0.38),
  ]);

  const pon = (geo, m, x, y, z, rx = 0, ry = 0) => {
    const o = new THREE.Mesh(geo, m);
    o.position.set(x, y, z); o.rotation.set(rx, ry, 0);
    o.castShadow = false; o.receiveShadow = false; o.frustumCulled = true;
    est.add(o); return o;
  };
  const W = TR_X1 - TR_X0, D = TR_Z1 - TR_Z0, cz = (TR_Z0 + TR_Z1) / 2, zocH = 1.50;

  /* Suelo con hueco de escalera + techo */
  pon(planoUV(W, TR_Z1 - ESC_TR.z1, 1.5, 1.5), tm.sueloTR, 0, 0, (ESC_TR.z1 + TR_Z1) / 2, -Math.PI / 2, 0);
  pon(planoUV(TR_X1 - ESC_TR.x1, ESC_TR.z1 - TR_Z0, 1.0, 1.0), tm.sueloTR, (TR_X1 + ESC_TR.x1) / 2, 0, (TR_Z0 + ESC_TR.z1) / 2, -Math.PI / 2, 0);
  pon(planoUV(W, D, 1.8, 1.8), tm.yeso, 0, TR_ALTO, cz, Math.PI / 2, 0);

  /* Paredes con zócalo de azulejo gastado hasta 1,50 m */
  const ponPared = (w, x, z, ry) => {
    pon(planoUV(w, zocH, w, zocH), tm.azulejo, x, zocH / 2, z, 0, ry);
    pon(planoUV(w, TR_ALTO - zocH, 1.4, 1.4), tm.yeso, x, zocH + (TR_ALTO - zocH) / 2, z, 0, ry);
    pon(new THREE.BoxGeometry(w, 0.05, 0.06), tm.madera, x, zocH + 0.01, z, 0, ry);
  };
  ponPared(W, 0, TR_Z0 + 0.04, 0);
  ponPared(D, TR_X1 - 0.04, cz, -Math.PI / 2);
  ponPared(D, TR_X0 + 0.04, cz, Math.PI / 2);

  // Pared sur (hacia obrador) partida en el hueco PUERTA_TR
  for (const [xa, xb] of [[TR_X0, PUERTA_TR.x0], [PUERTA_TR.x1, TR_X1]]) {
    ponPared(xb - xa, (xa + xb) / 2, TR_Z1 - 0.04, Math.PI);
  }
  pon(planoUV(PUERTA_TR.x1 - PUERTA_TR.x0, TR_ALTO - PUERTA_TR.h, 1.2, 1.2), tm.yeso, (PUERTA_TR.x0 + PUERTA_TR.x1) / 2, PUERTA_TR.h + (TR_ALTO - PUERTA_TR.h) / 2, TR_Z1 - 0.04, 0, Math.PI);
  // Marco visible en ambos lados
  pon(new THREE.BoxGeometry(0.08, PUERTA_TR.h + 0.06, 0.22), tm.verdeMarco, PUERTA_TR.x0 - 0.02, (PUERTA_TR.h + 0.06) / 2, TR_Z1);
  pon(new THREE.BoxGeometry(0.08, PUERTA_TR.h + 0.06, 0.22), tm.verdeMarco, PUERTA_TR.x1 + 0.02, (PUERTA_TR.h + 0.06) / 2, TR_Z1);
  pon(new THREE.BoxGeometry(PUERTA_TR.x1 - PUERTA_TR.x0 + 0.14, 0.08, 0.22), tm.verdeMarco, (PUERTA_TR.x0 + PUERTA_TR.x1) / 2, PUERTA_TR.h + 0.03, TR_Z1);

  /* Puerta del sótano arriba de la escalera (sin hueco negro sobre la hoja) */
  const dpZ = (PUERTA_SO.z0 + PUERTA_SO.z1) / 2, dpW = PUERTA_SO.z1 - PUERTA_SO.z0;
  pon(new THREE.BoxGeometry(0.12, PUERTA_SO.h + 0.06, 0.08), tm.verdeMarco, PUERTA_SO.x, (PUERTA_SO.h + 0.06) / 2, PUERTA_SO.z0 + 0.04);
  pon(new THREE.BoxGeometry(0.12, PUERTA_SO.h + 0.06, 0.08), tm.verdeMarco, PUERTA_SO.x, (PUERTA_SO.h + 0.06) / 2, PUERTA_SO.z1 - 0.04);
  pon(new THREE.BoxGeometry(0.14, 0.09, dpW + 0.06), tm.verdeMarco, PUERTA_SO.x, PUERTA_SO.h + 0.02, dpZ);
  const hojaSo = new THREE.Group(); hojaSo.position.set(PUERTA_SO.x, 0, PUERTA_SO.z1 - 0.06);
  const hMesh = new THREE.Mesh(new THREE.BoxGeometry(0.055, PUERTA_SO.h, dpW - 0.10), tm.madera);
  hMesh.position.set(0, PUERTA_SO.h / 2, -(dpW - 0.10) / 2); hojaSo.add(hMesh); g.add(hojaSo);

  /* Barandilla del hueco de escalera */
  const escW = ESC_TR.x1 - ESC_TR.x0;
  pon(new THREE.BoxGeometry(escW, 0.04, 0.04), tm.hierro, (ESC_TR.x0 + ESC_TR.x1) / 2, 0.92, ESC_TR.z1);
  for (let i = 0; i <= 4; i++) pon(new THREE.BoxGeometry(0.035, 0.92, 0.035), tm.hierro, ESC_TR.x0 + (i / 4) * escW, 0.46, ESC_TR.z1);

  /* Estantería este con sacos reales y latas */
  for (const bz of [-9.85, -9.15, -8.48]) pon(new THREE.BoxGeometry(0.05, 2.02, 0.05), tm.madera, 2.46, 1.01, bz);
  for (const by of [0.35, 0.98, 1.60]) pon(new THREE.BoxGeometry(0.42, 0.04, 1.44), tm.madera, 2.48, by, -9.16);
  for (const lz of [-9.65, -9.28, -8.92, -8.65]) pon(new THREE.CylinderGeometry(0.075, 0.075, 0.22, 12), tm.lata, 2.48, 1.11, lz);
  for (const lz of [-9.55, -9.05, -8.70]) pon(new THREE.CylinderGeometry(0.065, 0.065, 0.18, 12), tm.lata, 2.48, 1.71, lz);
  if (s1) { s1.position.set(2.45, 0.37, -9.48); s1.rotation.y = 0.22; g.add(s1); }
  if (s2) { s2.position.set(2.45, 0.37, -8.84); s2.rotation.y = -0.35; g.add(s2); }

  /* Mesa archivo, calendario de abril 1931, corcho con facturas y delantales colgados */
  pon(new THREE.BoxGeometry(0.42, 0.86, 1.25), tm.madera, -2.47, 0.43, -9.30);
  pon(new THREE.BoxGeometry(0.02, 0.54, 0.36), tm.calendario, -2.64, 1.68, -9.52);
  pon(new THREE.BoxGeometry(0.02, 0.38, 0.52), tm.corcho, -2.64, 1.56, -8.96);
  for (const dz of [-9.92, -9.70]) {
    pon(new THREE.CylinderGeometry(0.012, 0.012, 0.06, 6), tm.hierro, -2.62, 1.80, dz, 0, 0);
    pon(new THREE.BoxGeometry(0.03, 0.72, 0.18), tm.lino, -2.62, 1.44, dz);
  }

  /* Bici de reparto verde oxidada (1,80 m) pegada a la pared sur-oeste + cesta delante */
  if (bici) {
    bici.position.set(-1.55, 0.0, -8.72);
    bici.rotation.y = Math.PI / 2; // ruedas paralelas a la pared sur
    if (cesta) { cesta.position.set(0.0, 0.80, -0.78); bici.add(cesta); }
    g.add(bici);
  }

  /* Bombilla colgante */
  pon(new THREE.CylinderGeometry(0.008, 0.008, 0.40, 6), tm.hierro, 0.35, TR_ALTO - 0.20, -9.45);
  pon(new THREE.SphereGeometry(0.055, 10, 8), tm.bombilla, 0.35, 2.52, -9.45);

  const mergeInfo = fusionaEstaticos(est);
  g.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; o.frustumCulled = true; } });
  return { grupo: g, focos: FOCOS_TRASTIENDA, hojaSo, mergeInfo };
}

export { ESC_TR, FOCOS_TRASTIENDA, PUERTA_SO, PUERTA_TR, TR_Z0, TR_Z1, cajasTrastiendaLocal, construyeTrastiendaPA };
