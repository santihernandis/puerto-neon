/* Trastienda de «La Miga Eterna» — BLOQUEO corregido dentro de la huella real (z: -11,20 .. -8,30).
   Escalera transversal al sótano pegada a la pared norte (x: +1,60 -> -2,65), paso >= 1 m libre,
   puertas con marco y hoja sin huecos negros. Coordenadas locales de la tienda (sin OX_PA/OZ_PA). */

const TR_X0 = -2.70, TR_X1 = 2.70;
const TR_Z0 = -11.20, TR_Z1 = -8.30; // dentro del edificio real (acaba en z ≈ -11,5)
const TR_ALTO = 2.95;

const PUERTA_TR = { x0: 0.05, x1: 1.05, z: TR_Z1, h: 2.10 };   // obrador <-> trastienda
const ESC_TR = { x0: -2.65, x1: 1.60, z0: -11.20, z1: -10.20 }; // hueco escalera transversal (4,25 × 1,00 m)
const PUERTA_SO = { x: 1.60, z0: -11.20, z1: -10.20, h: 2.10 }; // puerta arriba de la escalera

const FOCOS_TRASTIENDA = [
  { x: 0.35, y: 2.52, z: -9.45, c: '#ffd08f', i: 2.2, al: 5.8 },
];

/** Cajas de colisión locales (todo pegado a pared, corredor libre >= 1,15 m). */
function cajasTrastiendaLocal() {
  return [
    { x0: 2.24, x1: 2.70, z0: -9.90, z1: -8.45, h: 2.05 },   // estantería pared este
    { x0: -2.70, x1: -2.24, z0: -9.95, z1: -8.65, h: 0.90 }, // mesa/archivo pared oeste
    { x0: -2.55, x1: -0.95, z0: -8.66, z1: -8.32, h: 1.15 }, // bici de reparto pegada al sur-oeste
  ];
}

function construyeTrastiendaPA(gPadre) {
  const g = new THREE.Group();
  g.name = 'trastienda_bloqueo';
  gPadre.add(g);

  const mat = (color, r = 0.92) => new THREE.MeshStandardMaterial({ color, roughness: r, metalness: 0.04 });
  const mSuelo = mat(0x6b5642, 0.90);
  const mPared = mat(0xd8ccb4, 0.95);
  const mTecho = mat(0xcabca2, 0.96);
  const mMadera = mat(0x7c5c3e, 0.85);
  const mMarco = mat(0x284d38, 0.78);
  const mSaco = mat(0xb59c72, 0.96);
  const mLata = mat(0x8e928b, 0.55);
  const mTela = mat(0xe6dec9, 0.95);
  const mHierro = mat(0x2b2d30, 0.65);

  const pon = (geo, m, x, y, z, rx = 0, ry = 0) => {
    const o = new THREE.Mesh(geo, m);
    o.position.set(x, y, z); o.rotation.set(rx, ry, 0);
    o.castShadow = false; o.receiveShadow = false;
    o.frustumCulled = true; g.add(o); return o;
  };
  const W = TR_X1 - TR_X0, D = TR_Z1 - TR_Z0, cz = (TR_Z0 + TR_Z1) / 2;

  /* Suelo con hueco real para la escalera transversal (x: -2,65..1,60, z: -11,20..-10,20) */
  pon(new THREE.PlaneGeometry(W, ESC_TR.z1 - TR_Z1 < 0 ? TR_Z1 - ESC_TR.z1 : 1.90), mSuelo, 0, 0, (ESC_TR.z1 + TR_Z1) / 2, -Math.PI / 2, 0);
  pon(new THREE.PlaneGeometry(TR_X1 - ESC_TR.x1, ESC_TR.z1 - TR_Z0), mSuelo, (TR_X1 + ESC_TR.x1) / 2, 0, (TR_Z0 + ESC_TR.z1) / 2, -Math.PI / 2, 0);
  pon(new THREE.PlaneGeometry(W, D), mTecho, 0, TR_ALTO, cz, Math.PI / 2, 0);

  // Paredes norte, este y oeste
  pon(new THREE.BoxGeometry(W, TR_ALTO, 0.14), mPared, 0, TR_ALTO / 2, TR_Z0);
  pon(new THREE.BoxGeometry(0.14, TR_ALTO, D), mPared, TR_X1 + 0.02, TR_ALTO / 2, cz);
  pon(new THREE.BoxGeometry(0.14, TR_ALTO, D), mPared, TR_X0 - 0.02, TR_ALTO / 2, cz);

  // Pared sur (hacia obrador) con hueco real y marco doble cara
  for (const [xa, xb] of [[TR_X0, PUERTA_TR.x0], [PUERTA_TR.x1, TR_X1]]) {
    pon(new THREE.BoxGeometry(xb - xa, TR_ALTO, 0.14), mPared, (xa + xb) / 2, TR_ALTO / 2, TR_Z1);
  }
  pon(new THREE.BoxGeometry(PUERTA_TR.x1 - PUERTA_TR.x0, TR_ALTO - PUERTA_TR.h, 0.14), mPared, (PUERTA_TR.x0 + PUERTA_TR.x1) / 2, PUERTA_TR.h + (TR_ALTO - PUERTA_TR.h) / 2, TR_Z1);
  pon(new THREE.BoxGeometry(0.08, PUERTA_TR.h + 0.06, 0.22), mMarco, PUERTA_TR.x0 - 0.02, (PUERTA_TR.h + 0.06) / 2, TR_Z1);
  pon(new THREE.BoxGeometry(0.08, PUERTA_TR.h + 0.06, 0.22), mMarco, PUERTA_TR.x1 + 0.02, (PUERTA_TR.h + 0.06) / 2, TR_Z1);
  pon(new THREE.BoxGeometry(PUERTA_TR.x1 - PUERTA_TR.x0 + 0.14, 0.08, 0.22), mMarco, (PUERTA_TR.x0 + PUERTA_TR.x1) / 2, PUERTA_TR.h + 0.03, TR_Z1);

  /* Puerta del sótano arriba de la escalera (x = 1,60, hoja EXACTA hasta dintel sin hueco negro) */
  const dpZ = (PUERTA_SO.z0 + PUERTA_SO.z1) / 2, dpW = PUERTA_SO.z1 - PUERTA_SO.z0;
  pon(new THREE.BoxGeometry(0.12, PUERTA_SO.h + 0.06, 0.08), mMarco, PUERTA_SO.x, (PUERTA_SO.h + 0.06) / 2, PUERTA_SO.z0 + 0.04);
  pon(new THREE.BoxGeometry(0.12, PUERTA_SO.h + 0.06, 0.08), mMarco, PUERTA_SO.x, (PUERTA_SO.h + 0.06) / 2, PUERTA_SO.z1 - 0.04);
  pon(new THREE.BoxGeometry(0.14, 0.09, dpW + 0.06), mMarco, PUERTA_SO.x, PUERTA_SO.h + 0.02, dpZ);
  // Hoja llena hasta el dintel (sin rendija superior)
  const hojaSo = new THREE.Group();
  hojaSo.position.set(PUERTA_SO.x, 0, PUERTA_SO.z1 - 0.06);
  const hMesh = new THREE.Mesh(new THREE.BoxGeometry(0.055, PUERTA_SO.h, dpW - 0.10), mMadera);
  hMesh.position.set(0, PUERTA_SO.h / 2, -(dpW - 0.10) / 2);
  hojaSo.add(hMesh); g.add(hojaSo);

  /* Barandilla a lo largo del hueco de la escalera (z = -10,20) */
  const escW = ESC_TR.x1 - ESC_TR.x0;
  pon(new THREE.BoxGeometry(escW, 0.04, 0.04), mHierro, (ESC_TR.x0 + ESC_TR.x1) / 2, 0.92, ESC_TR.z1);
  for (let i = 0; i <= 4; i++) {
    pon(new THREE.BoxGeometry(0.035, 0.92, 0.035), mHierro, ESC_TR.x0 + (i / 4) * escW, 0.46, ESC_TR.z1);
  }

  /* Estantería este (pegada a pared, deja > 1,15 m libres hacia escalera) */
  for (const bz of [-9.85, -9.15, -8.48]) pon(new THREE.BoxGeometry(0.05, 2.02, 0.05), mMadera, 2.46, 1.01, bz);
  for (const by of [0.35, 0.98, 1.60]) pon(new THREE.BoxGeometry(0.42, 0.04, 1.44), mMadera, 2.48, by, -9.16);
  for (const sz of [-9.55, -8.85]) pon(new THREE.BoxGeometry(0.32, 0.42, 0.24), mSaco, 2.48, 0.58, sz);
  for (const lz of [-9.65, -9.25, -8.85]) pon(new THREE.CylinderGeometry(0.08, 0.08, 0.22, 10), mLata, 2.48, 1.11, lz);

  /* Mesa/archivo, calendario 1931, facturas y delantales (pared oeste) */
  pon(new THREE.BoxGeometry(0.42, 0.86, 1.25), mMadera, -2.47, 0.43, -9.30);
  pon(new THREE.BoxGeometry(0.04, 0.50, 0.34), mTela, -2.64, 1.56, -9.55); // calendario 1931
  pon(new THREE.BoxGeometry(0.04, 0.36, 0.46), mSaco, -2.64, 1.48, -8.98); // corcho facturas
  for (const dz of [-9.92, -9.68]) pon(new THREE.BoxGeometry(0.05, 0.76, 0.20), mTela, -2.64, 1.38, dz); // delantales

  /* Bici de reparto pegada a la pared sur-oeste (cero estorbo en corredor) */
  pon(new THREE.TorusGeometry(0.32, 0.028, 8, 16), mHierro, -2.18, 0.34, -8.52);
  pon(new THREE.TorusGeometry(0.32, 0.028, 8, 16), mHierro, -1.32, 0.34, -8.52);
  pon(new THREE.BoxGeometry(0.88, 0.04, 0.04), mHierro, -1.75, 0.68, -8.52);
  pon(new THREE.BoxGeometry(0.38, 0.22, 0.26), mMadera, -2.26, 0.79, -8.52);

  /* Bombilla colgante */
  pon(new THREE.CylinderGeometry(0.008, 0.008, 0.40, 6), mHierro, 0.35, TR_ALTO - 0.20, -9.45);
  pon(new THREE.SphereGeometry(0.055, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffe4b0 }), 0.35, 2.52, -9.45);

  return { grupo: g, focos: FOCOS_TRASTIENDA, hojaSo };
}

export { ESC_TR, FOCOS_TRASTIENDA, PUERTA_SO, PUERTA_TR, TR_Z0, TR_Z1, cajasTrastiendaLocal, construyeTrastiendaPA };
