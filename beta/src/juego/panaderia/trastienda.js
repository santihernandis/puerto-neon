/* Trastienda de «La Miga Eterna» — pulida al nivel de la tienda (sin OX_PA/OZ_PA).
   Azulejo 15×15 y baldosa de la tienda, latas con etiqueta y tapa, delantales con pliegues,
   mesa con patas/cajón/libro, calendario y corcho sobre la moldura, AO y luz en el rellano. */
import { fusionaEstaticos, planoUV } from './lote.js';
import { MOD_BASE, cargaGLB } from './glb.js';
import { materialesTrastiendaSotano } from './ts_mat.js';

const TR_X0 = -2.70, TR_X1 = 2.70, TR_Z0 = -11.20, TR_Z1 = -8.30, TR_ALTO = 2.95;
const PUERTA_TR = { x0: 0.05, x1: 1.05, z: TR_Z1, h: 2.10 };
const ESC_TR = { x0: -2.65, x1: 1.60, z0: -11.20, z1: -10.20 };
const PUERTA_SO = { x: 1.60, z0: -11.20, z1: -10.20, h: 2.10 };

const FOCOS_TRASTIENDA = [
  { x: 0.35, y: 2.52, z: -9.45, c: '#ffd08f', i: 2.2, al: 5.8 },
  { x: -2.15, y: -0.95, z: -10.65, c: '#f5b868', i: 0.5, al: 4.5 }, // la de abajo de la escalera
  { x: 2.05, y: 2.48, z: -10.65, c: '#ffd8a0', i: 1.65, al: 4.5 }, // ilumina rellano y puerta sótano
];

function cajasTrastiendaLocal() {
  return [
    { x0: 2.30, x1: 2.70, z0: -9.78, z1: -8.45, h: 2.05 },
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

/** Delantal de lino con pliegues verticales suaves y cinta al cuello. */
function geoDelantal() {
  const g = new THREE.PlaneGeometry(0.24, 0.72, 10, 8);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i);
    const fold = Math.sin(x * 38) * 0.012 * (1 - (y + 0.36) * 0.8);
    p.setZ(i, fold);
  }
  g.computeVertexNormals();
  return g;
}

/** Lata cilíndrica con etiqueta vintage, borde y tapa metálica. */
function ponLata(pon, tm, x, y, z, r, h, matEtiq) {
  pon(new THREE.CylinderGeometry(r, r, h, 14), matEtiq, x, y + h / 2, z);
  pon(new THREE.CylinderGeometry(r + 0.004, r + 0.004, 0.018, 14), tm.lataTapa, x, y + h - 0.006, z);
  pon(new THREE.CylinderGeometry(r + 0.003, r + 0.003, 0.012, 14), tm.lataTapa, x, y + 0.006, z);
}

async function construyeTrastiendaPA(gPadre, matsExt) {
  const tm = matsExt || materialesTrastiendaSotano();
  const g = new THREE.Group(); g.name = 'trastienda'; gPadre.add(g);
  const est = new THREE.Group(); g.add(est);

  const [bici, cesta, s1, s2] = await Promise.all([
    cargaPropTR('bici_reparto.glb', 1.80),
    cargaPropTR('cesta_mimbre.glb', 0.32),
    cargaPropTR('saco_arpillera.glb', 0.42),
    cargaPropTR('saco_arpillera.glb', 0.38),
  ]);

  const pon = (geo, m, x, y, z, rx = 0, ry = 0) => {
    const o = new THREE.Mesh(geo, m);
    o.position.set(x, y, z); o.rotation.set(rx, ry, 0);
    o.castShadow = false; o.receiveShadow = false; o.frustumCulled = true;
    est.add(o); return o;
  };
  const sombra = (w, d, x, y, z) => pon(new THREE.PlaneGeometry(w, d), tm.sombraContacto, x, y + 0.004, z, -Math.PI / 2, 0);
  const W = TR_X1 - TR_X0, D = TR_Z1 - TR_Z0, cz = (TR_Z0 + TR_Z1) / 2, zocH = 1.50;

  /* Suelo (baldosa real de la tienda) con hueco de escalera + techo */
  pon(planoUV(W, TR_Z1 - ESC_TR.z1, 1.25, 1.25), tm.sueloTR, 0, 0, (ESC_TR.z1 + TR_Z1) / 2, -Math.PI / 2, 0);
  pon(planoUV(TR_X1 - ESC_TR.x1, ESC_TR.z1 - TR_Z0, 1.25, 1.25), tm.sueloTR, (TR_X1 + ESC_TR.x1) / 2, 0, (TR_Z0 + ESC_TR.z1) / 2, -Math.PI / 2, 0);
  pon(planoUV(W, D, 1.8, 1.8), tm.yeso, 0, TR_ALTO, cz, Math.PI / 2, 0);

  /* Paredes con zócalo de azulejo 15×15 real de la tienda + AO en suelo-pared */
  const ponPared = (w, x, z, ry) => {
    pon(planoUV(w, zocH, 0.60, 0.60), tm.azulejo, x, zocH / 2, z, 0, ry);
    pon(planoUV(w, TR_ALTO - zocH, 1.4, 1.4), tm.yeso, x, zocH + (TR_ALTO - zocH) / 2, z, 0, ry);
    pon(new THREE.BoxGeometry(w, 0.05, 0.06), tm.madera, x, zocH + 0.01, z, 0, ry);
    pon(new THREE.PlaneGeometry(w, 0.26), tm.aoEsquina, x, 0.13, z + (ry === 0 ? 0.015 : ry === Math.PI ? -0.015 : 0), 0, ry);
  };
  ponPared(W, 0, TR_Z0 + 0.04, 0);
  ponPared(D, TR_X1 - 0.04, cz, -Math.PI / 2);
  ponPared(D, TR_X0 + 0.04, cz, Math.PI / 2);
  for (const [xa, xb] of [[TR_X0, PUERTA_TR.x0], [PUERTA_TR.x1, TR_X1]]) ponPared(xb - xa, (xa + xb) / 2, TR_Z1 - 0.04, Math.PI);
  pon(planoUV(PUERTA_TR.x1 - PUERTA_TR.x0, TR_ALTO - PUERTA_TR.h, 1.2, 1.2), tm.yeso, (PUERTA_TR.x0 + PUERTA_TR.x1) / 2, PUERTA_TR.h + (TR_ALTO - PUERTA_TR.h) / 2, TR_Z1 - 0.04, 0, Math.PI);
  pon(new THREE.BoxGeometry(0.08, PUERTA_TR.h + 0.06, 0.22), tm.verdeMarco, PUERTA_TR.x0 - 0.02, (PUERTA_TR.h + 0.06) / 2, TR_Z1);
  pon(new THREE.BoxGeometry(0.08, PUERTA_TR.h + 0.06, 0.22), tm.verdeMarco, PUERTA_TR.x1 + 0.02, (PUERTA_TR.h + 0.06) / 2, TR_Z1);
  pon(new THREE.BoxGeometry(PUERTA_TR.x1 - PUERTA_TR.x0 + 0.14, 0.08, 0.22), tm.verdeMarco, (PUERTA_TR.x0 + PUERTA_TR.x1) / 2, PUERTA_TR.h + 0.03, TR_Z1);

  /* Puerta del sótano arriba de la escalera (sin hueco negro) */
  const dpZ = (PUERTA_SO.z0 + PUERTA_SO.z1) / 2, dpW = PUERTA_SO.z1 - PUERTA_SO.z0;
  pon(new THREE.BoxGeometry(0.12, PUERTA_SO.h + 0.06, 0.08), tm.verdeMarco, PUERTA_SO.x, (PUERTA_SO.h + 0.06) / 2, PUERTA_SO.z0 + 0.04);
  pon(new THREE.BoxGeometry(0.12, PUERTA_SO.h + 0.06, 0.08), tm.verdeMarco, PUERTA_SO.x, (PUERTA_SO.h + 0.06) / 2, PUERTA_SO.z1 - 0.04);
  pon(new THREE.BoxGeometry(0.14, 0.09, dpW + 0.06), tm.verdeMarco, PUERTA_SO.x, PUERTA_SO.h + 0.02, dpZ);
  const hojaSo = new THREE.Group(); hojaSo.position.set(PUERTA_SO.x, 0, PUERTA_SO.z0 + 0.06);
  const hMesh = new THREE.Mesh(new THREE.BoxGeometry(0.055, PUERTA_SO.h, dpW - 0.10), tm.madera);
  hMesh.position.set(0, PUERTA_SO.h / 2, (dpW - 0.10) / 2); hojaSo.add(hMesh); g.add(hojaSo);

  /* Barandilla del hueco de escalera */
  const escW = ESC_TR.x1 - ESC_TR.x0;
  pon(new THREE.BoxGeometry(escW, 0.04, 0.04), tm.hierro, (ESC_TR.x0 + ESC_TR.x1) / 2, 0.92, ESC_TR.z1);
  for (let i = 0; i <= 4; i++) pon(new THREE.BoxGeometry(0.035, 0.92, 0.035), tm.hierro, ESC_TR.x0 + (i / 4) * escW, 0.46, ESC_TR.z1);

  /* Estantería este con sacos reales y latas etiquetadas + sombra contacto */
  for (const bz of [-9.85, -9.15, -8.48]) pon(new THREE.BoxGeometry(0.05, 2.02, 0.05), tm.madera, 2.46, 1.01, bz);
  for (const by of [0.35, 0.98, 1.60]) pon(new THREE.BoxGeometry(0.42, 0.04, 1.44), tm.madera, 2.48, by, -9.16);
  sombra(0.68, 1.68, 2.44, 0, -9.16);
  ponLata(pon, tm, 2.48, 1.00, -9.65, 0.075, 0.22, tm.lata1);
  ponLata(pon, tm, 2.48, 1.00, -9.28, 0.068, 0.19, tm.lata2);
  ponLata(pon, tm, 2.48, 1.00, -8.92, 0.078, 0.24, tm.lata3);
  ponLata(pon, tm, 2.48, 1.62, -9.55, 0.062, 0.17, tm.lata2);
  ponLata(pon, tm, 2.48, 1.62, -9.02, 0.072, 0.20, tm.lata1);
  if (s1) { s1.position.set(2.45, 0.37, -9.48); s1.rotation.y = 0.22; g.add(s1); }
  if (s2) { s2.position.set(2.45, 0.37, -8.84); s2.rotation.y = -0.35; g.add(s2); }

  /* Mesa con patas, cajón con tirador, libro de cuentas, lápiz y taza (pared oeste) */
  pon(new THREE.BoxGeometry(0.46, 0.045, 1.28), tm.madera, -2.44, 0.84, -9.30); // tablero
  pon(new THREE.BoxGeometry(0.40, 0.14, 1.18), tm.madera, -2.44, 0.74, -9.30);  // faldón/cajón
  pon(new THREE.CylinderGeometry(0.016, 0.016, 0.035, 8), tm.lataTapa, -2.22, 0.74, -9.30, 0, Math.PI / 2); // tirador
  for (const [lx, lz] of [[-2.62, -9.88], [-2.26, -9.88], [-2.62, -8.72], [-2.26, -8.72]]) pon(new THREE.BoxGeometry(0.05, 0.82, 0.05), tm.madera, lx, 0.41, lz);
  sombra(0.68, 1.48, -2.42, 0, -9.30);
  pon(new THREE.BoxGeometry(0.24, 0.025, 0.32), tm.verdeMarco, -2.44, 0.875, -9.45); // libro de cuentas
  pon(new THREE.CylinderGeometry(0.006, 0.006, 0.16, 6), tm.hierro, -2.38, 0.868, -9.12, Math.PI / 2, 0.3); // lápiz
  pon(new THREE.CylinderGeometry(0.038, 0.034, 0.09, 12), tm.lino, -2.48, 0.908, -8.94); // taza

  /* Calendario 1931 y corcho 25 cm más altos (sin pisar la moldura) + delantales con pliegues */
  pon(new THREE.BoxGeometry(0.02, 0.54, 0.36), tm.calendario, -2.64, 1.96, -9.52);
  pon(new THREE.BoxGeometry(0.02, 0.38, 0.52), tm.corcho, -2.64, 1.88, -8.96);
  const dGeo = geoDelantal();
  for (const dz of [-9.96, -9.70]) {
    pon(new THREE.CylinderGeometry(0.010, 0.010, 0.06, 6), tm.hierro, -2.63, 2.02, dz, 0, Math.PI / 2);
    const ap = pon(dGeo, tm.lino, -2.60, 1.64, dz, 0, Math.PI / 2);
    ap.rotation.y = Math.PI / 2;
  }

  /* Bici de reparto verde oxidada (1,80 m) + cesta delante + sombra de contacto */
  if (bici) {
    bici.position.set(-1.55, 0.0, -8.72);
    bici.rotation.y = Math.PI / 2;
    if (cesta) { cesta.position.set(0.0, 0.78, -0.72); bici.add(cesta); }
    g.add(bici);
    sombra(1.95, 0.55, -1.55, 0, -8.72);
  }

  /* Bombillas colgantes (centro y rellano escalera) */
  for (const [bx, bz, by] of [[0.35, -9.45, 2.52], [2.05, -10.65, 2.48]]) {
    pon(new THREE.CylinderGeometry(0.008, 0.008, TR_ALTO - by, 6), tm.hierro, bx, (TR_ALTO + by) / 2, bz);
    pon(new THREE.SphereGeometry(0.052, 10, 8), tm.bombilla, bx, by, bz);
  }

  const mergeInfo = fusionaEstaticos(est);
  g.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; o.frustumCulled = true; } });
  return { grupo: g, focos: FOCOS_TRASTIENDA, hojaSo, mergeInfo };
}

export { FOCOS_TRASTIENDA, cajasTrastiendaLocal, construyeTrastiendaPA };
