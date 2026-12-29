/* Sótano de «La Miga Eterna» — DETALLE en coordenadas locales (sin OX_PA/OZ_PA).
   Pared y bóveda en UNA sola malla continua (cero rendija), escalera de piedra gastada,
   bombilla abajo, tinajas reales (tinajas_viejas.glb) y horno de 1931 tapiado con grieta de luz. */
import { MOD_BASE, cargaGLB } from './glb.js';
import { fusionaEstaticos, planoUV } from './lote.js';
import { materialesTrastiendaSotano } from './ts_mat.js';

const SO_X0 = -2.70, SO_X1 = 2.70;
const SO_Z0 = -10.20, SO_Z1 = -4.80;
const SO_ESC_X1 = 1.60, SO_ESC_X0 = -2.65;
const SO_ESC_Z0 = -11.20, SO_ESC_Z1 = -10.20;
const SO_N_PEL = 17, SO_H_PEL = 0.19, SO_FON_PEL = 0.25;
const SO_PISO = -SO_N_PEL * SO_H_PEL; // -3,23 m

const FOCOS_SOTANO = [
  { x: 0.0, y: -1.10, z: -7.50, c: '#ffbe6e', i: 2.6, al: 6.8 },
  { x: -1.95, y: -1.55, z: -10.65, c: '#f5b868', i: 1.8, al: 4.8 }, // invita a bajar la escalera
];

function alturaSotanoLocal(x, z) {
  if (z >= SO_ESC_Z0 && z <= SO_ESC_Z1) {
    if (x >= SO_ESC_X0 && x <= SO_ESC_X1) {
      return -Math.max(0, Math.min(SO_N_PEL, Math.floor((SO_ESC_X1 - x) / SO_FON_PEL))) * SO_H_PEL;
    }
    return x < SO_ESC_X0 ? SO_PISO : 0;
  }
  return (z > SO_Z0 && z <= SO_Z1 && x >= SO_X0 && x <= SO_X1) ? SO_PISO : 0;
}

function cajasSotanoLocal() {
  return [
    { x0: 1.85, x1: 2.68, z0: -8.95, z1: -6.05, h: 1.25 },
    { x0: -0.75, x1: 1.15, z0: -5.36, z1: -4.82, h: 1.95 },
  ];
}

/** Construye pared lateral izquierda + bóveda + pared lateral derecha en UNA sola malla continua. */
function geoBovedaContinua(w, hMuro, hArco, largo, segs = 28) {
  const pts = [[-w / 2, 0]];
  for (let i = 0; i <= segs; i++) {
    const a = Math.PI - (i / segs) * Math.PI;
    pts.push([Math.cos(a) * (w / 2), hMuro + Math.sin(a) * hArco]);
  }
  pts.push([w / 2, 0]);
  const pos = [], uv = [], idx = [];
  let acc = 0;
  for (let i = 0; i < pts.length; i++) {
    if (i > 0) acc += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    pos.push(pts[i][0], pts[i][1], 0, pts[i][0], pts[i][1], largo);
    uv.push(0, acc / 2.2, largo / 2.2, acc / 2.2);
  }
  for (let i = 0; i < pts.length - 1; i++) {
    const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
    idx.push(a, c, b, b, c, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** Extrae y normaliza una pieza de tinajas_viejas.glb por índice de malla (cargaGLB no copia nombres). */
function extraeTinajaIdx(gltf, idx, altoM) {
  const meshes = [];
  gltf.traverse(o => { if (o.isMesh) meshes.push(o); });
  const src = meshes[idx];
  if (!src) return null;
  const g = new THREE.Mesh(src.geometry.clone(), src.material);
  g.rotation.x = -Math.PI / 2;
  const w = new THREE.Group(); w.add(g);
  w.updateMatrixWorld(true);
  const sz = new THREE.Box3().setFromObject(w).getSize(new THREE.Vector3());
  w.scale.setScalar(altoM / Math.max(sz.y, 0.001));
  w.updateMatrixWorld(true);
  const b2 = new THREE.Box3().setFromObject(w), c = b2.getCenter(new THREE.Vector3());
  g.position.set(-c.x / w.scale.x, -b2.min.y / w.scale.y, -c.z / w.scale.z);
  g.castShadow = false; g.receiveShadow = false; g.frustumCulled = true;
  return w;
}

async function construyeSotanoPA(gPadre, matsExt) {
  const tm = matsExt || materialesTrastiendaSotano();
  const g = new THREE.Group(); g.name = 'sotano'; gPadre.add(g);
  const est = new THREE.Group(); g.add(est);

  let tinGLB = null, s1 = null, s2 = null;
  try {
    [tinGLB, s1, s2] = await Promise.all([
      cargaGLB(MOD_BASE + 'tinajas_viejas.glb'),
      cargaGLB(MOD_BASE + 'saco_arpillera.glb'),
      cargaGLB(MOD_BASE + 'saco_arpillera.glb'),
    ]);
  } catch (e) { /* sigue sin GLBs si faltan */ }

  const pon = (geo, m, x, y, z, rx = 0, ry = 0) => {
    const o = new THREE.Mesh(geo, m);
    o.position.set(x, y, z); o.rotation.set(rx, ry, 0);
    o.castShadow = false; o.receiveShadow = false; o.frustumCulled = true;
    est.add(o); return o;
  };

  /* Escalera transversal de piedra gastada en el centro + bombilla abajo */
  const escW = SO_ESC_Z1 - SO_ESC_Z0, escCZ = (SO_ESC_Z0 + SO_ESC_Z1) / 2;
  for (let i = 0; i < SO_N_PEL; i++) {
    const yTop = -i * SO_H_PEL, xMid = SO_ESC_X1 - (i + 0.5) * SO_FON_PEL;
    pon(new THREE.BoxGeometry(SO_FON_PEL + 0.02, SO_H_PEL + 0.04, escW), tm.peldano, xMid, yTop - SO_H_PEL / 2, escCZ);
  }
  const escLen = SO_ESC_X1 - SO_ESC_X0;
  pon(new THREE.BoxGeometry(escLen + 0.14, 3.60, 0.14), tm.ladrilloSO, (SO_ESC_X0 + SO_ESC_X1) / 2, SO_PISO / 2, SO_ESC_Z0 - 0.06);
  pon(new THREE.BoxGeometry(escLen - 1.0, 3.40, 0.14), tm.ladrilloSO, (SO_ESC_X0 + 1.0 + SO_ESC_X1) / 2, SO_PISO / 2, SO_ESC_Z1 + 0.06);
  // Bombilla cálida al pie de la escalera que invita a bajar
  pon(new THREE.CylinderGeometry(0.008, 0.008, 0.55, 6), tm.hierro, -1.95, -1.25, -10.65);
  pon(new THREE.SphereGeometry(0.055, 10, 8), tm.bombilla, -1.95, -1.55, -10.65);

  /* Sala principal: paredes + bóveda en UNA sola malla continua (cero línea de puntos) */
  const W = SO_X1 - SO_X0, D = SO_Z1 - SO_Z0, cz = (SO_Z0 + SO_Z1) / 2;
  pon(planoUV(W, D, 2.0, 2.0), tm.losaSO, 0, SO_PISO, cz, -Math.PI / 2, 0);
  const bovGeo = geoBovedaContinua(W, 1.45, 1.35, D, 28); // clave: -3,23 + 1,45 + 1,35 = -0,43 m
  pon(bovGeo, tm.ladrilloSO, 0, SO_PISO, SO_Z0);
  // Tímpanos sur y norte
  pon(new THREE.BoxGeometry(W, 2.90, 0.14), tm.ladrilloSO, 0, SO_PISO + 1.45, SO_Z1);
  pon(new THREE.BoxGeometry(W - 1.15, 2.90, 0.14), tm.ladrilloSO, SO_X0 + 1.15 + (W - 1.15) / 2, SO_PISO + 1.45, SO_Z0);
  pon(new THREE.BoxGeometry(1.15, 0.85, 0.14), tm.ladrilloSO, SO_X0 + 0.575, SO_PISO + 2.48, SO_Z0);

  /* Tinajas reales separadas por índice glTF (0=SkinnyTall, 1=Handles, 2=Small, 4=Large) */
  if (tinGLB) {
    const defs = [
      [4, 1.10, 2.16, -6.55, 0.35],
      [1, 0.88, 2.22, -7.65, -0.82],
      [0, 1.02, 2.24, -8.55, 1.45],
      [2, 0.64, 1.98, -9.10, 0.65],
    ];
    for (const [idx, h, x, z, ry] of defs) {
      const tj = extraeTinajaIdx(tinGLB, idx, h);
      if (tj) { tj.position.set(x, SO_PISO, z); tj.rotation.y = ry; g.add(tj); }
    }
  }

  /* Horno viejo de 1931 tapiado (ladrillo distinto + mortero claro + grieta de luz cálida) */
  pon(new THREE.BoxGeometry(1.78, 1.62, 0.18), tm.ladrilloHorno, 0.08, SO_PISO + 0.81, SO_Z1 - 0.10);
  pon(new THREE.TorusGeometry(0.56, 0.09, 8, 20, Math.PI), tm.ladrilloHorno, 0.08, SO_PISO + 0.72, SO_Z1 - 0.20);
  // Grieta vertical fina por la que asoma una luz cálida misteriosa
  pon(new THREE.BoxGeometry(0.028, 0.42, 0.02), tm.grietaLuz, -0.34, SO_PISO + 0.68, SO_Z1 - 0.205);

  /* Estantería de harina casi cubriendo el horno + sacos + latas + marcas de arrastre */
  for (const bx of [-0.34, 0.38, 1.08]) pon(new THREE.BoxGeometry(0.05, 1.92, 0.05), tm.madera, bx, SO_PISO + 0.96, SO_Z1 - 0.40);
  for (const by of [0.35, 0.98, 1.62]) pon(new THREE.BoxGeometry(1.48, 0.04, 0.38), tm.madera, 0.38, SO_PISO + by, SO_Z1 - 0.40);
  for (const lx of [-0.08, 0.22, 0.56, 0.88]) pon(new THREE.CylinderGeometry(0.08, 0.08, 0.22, 12), tm.lata, lx, SO_PISO + 1.11, SO_Z1 - 0.40);
  for (const [s, sx] of [[s1, 0.04], [s2, 0.72]]) {
    if (!s) continue;
    s.updateMatrixWorld(true);
    const sz = new THREE.Box3().setFromObject(s).getSize(new THREE.Vector3());
    s.scale.setScalar(0.42 / Math.max(sz.x, sz.y, sz.z, 0.001));
    s.position.set(sx, SO_PISO + 0.37, SO_Z1 - 0.40);
    s.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; o.frustumCulled = true; } });
    g.add(s);
  }
  pon(new THREE.PlaneGeometry(0.62, 0.07), tm.marcaArrastre, -0.05, SO_PISO + 0.004, SO_Z1 - 0.32, -Math.PI / 2, 0);
  pon(new THREE.PlaneGeometry(0.62, 0.07), tm.marcaArrastre, -0.05, SO_PISO + 0.004, SO_Z1 - 0.52, -Math.PI / 2, 0);

  /* Bombilla central */
  pon(new THREE.CylinderGeometry(0.008, 0.008, 0.68, 6), tm.hierro, 0.0, -0.76, -7.50);
  pon(new THREE.SphereGeometry(0.055, 10, 8), tm.bombilla, 0.0, -1.10, -7.50);

  const mergeInfo = fusionaEstaticos(est);
  g.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; o.frustumCulled = true; } });
  return { grupo: g, focos: FOCOS_SOTANO, mergeInfo };
}

export { FOCOS_SOTANO, SO_PISO, SO_Z0, SO_Z1, alturaSotanoLocal, cajasSotanoLocal, construyeSotanoPA };
