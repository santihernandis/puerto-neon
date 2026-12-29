/* Sótano de «La Miga Eterna» — pulido al nivel de la tienda (sin OX_PA/OZ_PA).
   Bóveda continua con máscara única de cal desconchada (sin repetir), sombras de contacto, AO,
   horno de 1931 con ladrillos irregulares + grieta luminosa y estantería llena (>= 80 %). */
import { MOD_BASE, cargaGLB } from './glb.js';
import { fusionaEstaticos, planoUV } from './lote.js';
import { materialesTrastiendaSotano } from './ts_mat.js';

const SO_X0 = -2.70, SO_X1 = 2.70, SO_Z0 = -10.20, SO_Z1 = -4.80;
const SO_ESC_X1 = 1.60, SO_ESC_X0 = -2.65, SO_ESC_Z0 = -11.20, SO_ESC_Z1 = -10.20;
const SO_N_PEL = 17, SO_H_PEL = 0.19, SO_FON_PEL = 0.25, SO_PISO = -SO_N_PEL * SO_H_PEL;

const FOCOS_SOTANO = [
  { x: 0.0, y: -1.10, z: -7.50, c: '#ffbe6e', i: 2.5, al: 6.8 },
  { x: -1.95, y: -1.55, z: -10.65, c: '#f5b868', i: 1.6, al: 4.5 },
];

function alturaSotanoLocal(x, z) {
  if (z >= SO_ESC_Z0 && z <= SO_ESC_Z1) {
    if (x >= SO_ESC_X0 && x <= SO_ESC_X1) return -Math.max(0, Math.min(SO_N_PEL, Math.floor((SO_ESC_X1 - x) / SO_FON_PEL))) * SO_H_PEL;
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

/** Pared izq + bóveda + pared der en UNA sola malla con UV única [0..1] (cero repetición ni rendija). */
function geoBovedaContinua(w, hMuro, hArco, largo, segs = 28) {
  const pts = [[-w / 2, 0]];
  for (let i = 0; i <= segs; i++) {
    const a = Math.PI - (i / segs) * Math.PI;
    pts.push([Math.cos(a) * (w / 2), hMuro + Math.sin(a) * hArco]);
  }
  pts.push([w / 2, 0]);
  const lens = [0];
  for (let i = 1; i < pts.length; i++) lens.push(lens[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const tot = lens[lens.length - 1] || 1;
  const pos = [], uv = [], idx = [];
  for (let i = 0; i < pts.length; i++) {
    const v = lens[i] / tot;
    pos.push(pts[i][0], pts[i][1], 0, pts[i][0], pts[i][1], largo);
    uv.push(0, v, 1, v);
  }
  for (let i = 0; i < pts.length - 1; i++) {
    const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
    idx.push(a, c, b, b, c, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals(); return g;
}

function extraeTinajaIdx(gltf, idx, altoM) {
  const meshes = [];
  gltf.traverse(o => { if (o.isMesh) meshes.push(o); });
  const src = meshes[idx]; if (!src) return null;
  const g = new THREE.Mesh(src.geometry.clone(), src.material); g.rotation.x = -Math.PI / 2;
  const w = new THREE.Group(); w.add(g); w.updateMatrixWorld(true);
  const sz = new THREE.Box3().setFromObject(w).getSize(new THREE.Vector3());
  w.scale.setScalar(altoM / Math.max(sz.y, 0.001)); w.updateMatrixWorld(true);
  const b2 = new THREE.Box3().setFromObject(w), c = b2.getCenter(new THREE.Vector3());
  g.position.set(-c.x / w.scale.x, -b2.min.y / w.scale.y, -c.z / w.scale.z);
  g.castShadow = false; g.receiveShadow = false; g.frustumCulled = true; return w;
}

async function construyeSotanoPA(gPadre, matsExt) {
  const tm = matsExt || materialesTrastiendaSotano();
  const g = new THREE.Group(); g.name = 'sotano'; gPadre.add(g);
  const est = new THREE.Group(); g.add(est);

  let tinGLB = null, sacoBase = null;
  try { [tinGLB, sacoBase] = await Promise.all([cargaGLB(MOD_BASE + 'tinajas_viejas.glb'), cargaGLB(MOD_BASE + 'saco_arpillera.glb')]); } catch (e) {}

  const pon = (geo, m, x, y, z, rx = 0, ry = 0, rz = 0) => {
    const o = new THREE.Mesh(geo, m);
    o.position.set(x, y, z); o.rotation.set(rx, ry, rz);
    o.castShadow = false; o.receiveShadow = false; o.frustumCulled = true;
    est.add(o); return o;
  };
  const sombra = (w, d, x, y, z) => pon(new THREE.PlaneGeometry(w, d), tm.sombraContacto, x, y + 0.004, z, -Math.PI / 2, 0);

  /* Escalera transversal de piedra gastada + bombilla inferior */
  const escW = SO_ESC_Z1 - SO_ESC_Z0, escCZ = (SO_ESC_Z0 + SO_ESC_Z1) / 2;
  for (let i = 0; i < SO_N_PEL; i++) {
    pon(new THREE.BoxGeometry(SO_FON_PEL + 0.02, SO_H_PEL + 0.04, escW), tm.peldano, SO_ESC_X1 - (i + 0.5) * SO_FON_PEL, -i * SO_H_PEL - SO_H_PEL / 2, escCZ);
  }
  const escLen = SO_ESC_X1 - SO_ESC_X0;
  pon(new THREE.BoxGeometry(escLen + 0.14, 3.60, 0.14), tm.ladrilloSO, (SO_ESC_X0 + SO_ESC_X1) / 2, SO_PISO / 2, SO_ESC_Z0 - 0.06);
  pon(new THREE.BoxGeometry(escLen - 1.0, 3.40, 0.14), tm.ladrilloSO, (SO_ESC_X0 + 1.0 + SO_ESC_X1) / 2, SO_PISO / 2, SO_ESC_Z1 + 0.06);
  pon(new THREE.CylinderGeometry(0.008, 0.008, 0.55, 6), tm.hierro, -1.95, -1.25, -10.65);
  pon(new THREE.SphereGeometry(0.055, 10, 8), tm.bombilla, -1.95, -1.55, -10.65);

  /* Sala principal: paredes + bóveda en UNA malla única + AO suelo-pared */
  const W = SO_X1 - SO_X0, D = SO_Z1 - SO_Z0, cz = (SO_Z0 + SO_Z1) / 2;
  pon(planoUV(W, D, 2.0, 2.0), tm.losaSO, 0, SO_PISO, cz, -Math.PI / 2, 0);
  pon(geoBovedaContinua(W, 1.45, 1.35, D, 28), tm.ladrilloSO, 0, SO_PISO, SO_Z0);
  pon(new THREE.BoxGeometry(W, 2.90, 0.14), tm.ladrilloSO, 0, SO_PISO + 1.45, SO_Z1);
  pon(new THREE.BoxGeometry(W - 1.15, 2.90, 0.14), tm.ladrilloSO, SO_X0 + 1.15 + (W - 1.15) / 2, SO_PISO + 1.45, SO_Z0);
  pon(new THREE.BoxGeometry(1.15, 0.85, 0.14), tm.ladrilloSO, SO_X0 + 0.575, SO_PISO + 2.48, SO_Z0);
  pon(new THREE.PlaneGeometry(W, 0.28), tm.aoEsquina, 0, SO_PISO + 0.14, SO_Z1 - 0.08, 0, Math.PI);
  pon(new THREE.PlaneGeometry(D, 0.28), tm.aoEsquina, SO_X1 - 0.02, SO_PISO + 0.14, cz, 0, -Math.PI / 2);
  pon(new THREE.PlaneGeometry(D, 0.28), tm.aoEsquina, SO_X0 + 0.02, SO_PISO + 0.14, cz, 0, Math.PI / 2);

  /* Tinajas reales separadas + sombra de contacto bajo cada una */
  if (tinGLB) {
    for (const [idx, h, x, z, ry, sw] of [
      [4, 1.10, 2.16, -6.55, 0.35, 1.05],
      [1, 0.88, 2.22, -7.65, -0.82, 0.82],
      [0, 1.02, 2.24, -8.55, 1.45, 0.72],
      [2, 0.64, 1.98, -9.10, 0.65, 0.58],
    ]) {
      const tj = extraeTinajaIdx(tinGLB, idx, h);
      if (tj) { tj.position.set(x, SO_PISO, z); tj.rotation.y = ry; g.add(tj); sombra(sw, sw, x, SO_PISO, z); }
    }
  }

  /* Horno de 1931 tapiado: relieve irregular (dientes de ladrillo) + grieta con halo luminoso */
  pon(new THREE.BoxGeometry(1.68, 1.56, 0.12), tm.ladrilloHorno, 0.08, SO_PISO + 0.78, SO_Z1 - 0.08);
  for (let i = 0; i < 6; i++) {
    const yy = SO_PISO + 0.22 + i * 0.24;
    pon(new THREE.BoxGeometry(0.18 + (i % 2) * 0.12, 0.10, 0.15), tm.ladrilloHorno, -0.78 - (i % 2) * 0.04, yy, SO_Z1 - 0.09);
    pon(new THREE.BoxGeometry(0.18 + ((i + 1) % 2) * 0.12, 0.10, 0.15), tm.ladrilloHorno, 0.94 + ((i + 1) % 2) * 0.04, yy, SO_Z1 - 0.09);
  }
  pon(new THREE.TorusGeometry(0.56, 0.10, 8, 22, Math.PI), tm.ladrilloHorno, 0.08, SO_PISO + 0.72, SO_Z1 - 0.16);
  // Grieta cálida misteriosa bien visible desde la escalera
  pon(new THREE.BoxGeometry(0.036, 0.56, 0.03), tm.grietaLuz, -0.44, SO_PISO + 0.72, SO_Z1 - 0.165);
  pon(new THREE.PlaneGeometry(0.38, 0.96), tm.grietaHalo, -0.44, SO_PISO + 0.72, SO_Z1 - 0.18, 0, Math.PI);

  /* Estantería llena cubriendo >= 80 % del horno + una balda torcida + marcas de arrastre */
  for (const bx of [-0.36, 0.36, 1.06]) pon(new THREE.BoxGeometry(0.05, 1.98, 0.05), tm.madera, bx, SO_PISO + 0.99, SO_Z1 - 0.38);
  pon(new THREE.BoxGeometry(1.52, 0.04, 0.40), tm.madera, 0.36, SO_PISO + 0.34, SO_Z1 - 0.38);
  pon(new THREE.BoxGeometry(1.52, 0.04, 0.40), tm.madera, 0.36, SO_PISO + 0.98, SO_Z1 - 0.38, 0, 0, 0.032); // balda torcida
  pon(new THREE.BoxGeometry(1.52, 0.04, 0.40), tm.madera, 0.36, SO_PISO + 1.56, SO_Z1 - 0.38);
  sombra(1.75, 0.65, 0.36, SO_PISO, SO_Z1 - 0.38);
  // Cajas de madera + botes de 3 tamaños con etiqueta y tapa
  pon(new THREE.BoxGeometry(0.42, 0.28, 0.32), tm.madera, 0.76, SO_PISO + 1.72, SO_Z1 - 0.38);
  pon(new THREE.BoxGeometry(0.34, 0.24, 0.30), tm.madera, -0.06, SO_PISO + 1.70, SO_Z1 - 0.38);
  for (const [lx, ly, r, h, matL] of [
    [-0.22, 1.00, 0.085, 0.26, tm.lata1], [0.02, 1.00, 0.065, 0.19, tm.lata2],
    [0.24,  1.00, 0.075, 0.22, tm.lata3], [0.54, 1.00, 0.082, 0.25, tm.lata1],
    [0.78,  1.00, 0.062, 0.18, tm.lata3], [0.96, 1.00, 0.072, 0.21, tm.lata2],
  ]) {
    pon(new THREE.CylinderGeometry(r, r, h, 12), matL, lx, SO_PISO + ly + h / 2, SO_Z1 - 0.38);
    pon(new THREE.CylinderGeometry(r + 0.004, r + 0.004, 0.016, 12), tm.lataTapa, lx, SO_PISO + ly + h, SO_Z1 - 0.38);
  }
  // 5 sacos de harina reales repartidos en balda baja y media
  if (sacoBase) {
    for (const [sx, sy, sc, ry] of [[-0.20, 0.36, 0.44, 0.2], [0.14, 0.36, 0.40, -0.4], [0.52, 0.36, 0.46, 0.6], [0.86, 0.36, 0.42, -0.3], [0.34, 1.58, 0.34, 0.9]]) {
      const s = sacoBase.clone();
      s.updateMatrixWorld(true);
      const sz = new THREE.Box3().setFromObject(s).getSize(new THREE.Vector3());
      s.scale.setScalar(sc / Math.max(sz.x, sz.y, sz.z, 0.001));
      s.position.set(sx, SO_PISO + sy, SO_Z1 - 0.38); s.rotation.y = ry;
      s.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; o.frustumCulled = true; } });
      g.add(s);
    }
  }
  pon(new THREE.PlaneGeometry(0.68, 0.07), tm.marcaArrastre, -0.05, SO_PISO + 0.004, SO_Z1 - 0.32, -Math.PI / 2, 0);
  pon(new THREE.PlaneGeometry(0.68, 0.07), tm.marcaArrastre, -0.05, SO_PISO + 0.004, SO_Z1 - 0.52, -Math.PI / 2, 0);

  pon(new THREE.CylinderGeometry(0.008, 0.008, 0.68, 6), tm.hierro, 0.0, -0.76, -7.50);
  pon(new THREE.SphereGeometry(0.055, 10, 8), tm.bombilla, 0.0, -1.10, -7.50);

  const mergeInfo = fusionaEstaticos(est);
  g.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; o.frustumCulled = true; } });
  return { grupo: g, focos: FOCOS_SOTANO, mergeInfo };
}

export { FOCOS_SOTANO, SO_PISO, SO_Z0, SO_Z1, alturaSotanoLocal, cajasSotanoLocal, construyeSotanoPA };
