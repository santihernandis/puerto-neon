/* Trastienda de «La Miga Eterna» — BLOQUEO (volúmenes y luz, sin detalle fino todavía).
   Coordenadas locales de la tienda (origen en su centro, Z negativa hacia el fondo),
   sin OX_PA/OZ_PA ni posiciones de mundo. Pasos libres >= 1,4 m; puerta visible en ambos lados. */

const TR_X0 = -2.70, TR_X1 = 2.70;
const TR_Z0 = -11.90, TR_Z1 = -8.30; // detrás de la pared norte del obrador
const TR_ALTO = 2.95;

const PUERTA_TR = { x0: 0.05, x1: 1.05, z: TR_Z1, h: 2.10 };   // obrador <-> trastienda
const PUERTA_SO = { x0: -2.20, x1: -1.10, z: TR_Z0, h: 2.10 }; // trastienda <-> sótano

const FOCOS_TRASTIENDA = [
  { x: 0.15, y: 2.52, z: -10.10, c: '#ffd08f', i: 2.2, al: 5.8 },
];

/** Cajas de colisión locales (todo pegado a pared, centro despejado). */
function cajasTrastiendaLocal() {
  return [
    { x0: 2.16, x1: 2.70, z0: -11.65, z1: -8.65, h: 2.05 },  // estantería pared este
    { x0: -2.70, x1: -2.20, z0: -11.20, z1: -9.05, h: 0.90 }, // mesa/archivo pared oeste
    { x0: 0.25, x1: 1.85, z0: -11.86, z1: -11.26, h: 1.15 },  // bici de reparto pegada al norte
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
  const mBici = mat(0x2b2d30, 0.65);

  const pon = (geo, m, x, y, z, rx = 0, ry = 0) => {
    const o = new THREE.Mesh(geo, m);
    o.position.set(x, y, z);
    o.rotation.set(rx, ry, 0);
    o.castShadow = false; o.receiveShadow = false;
    o.frustumCulled = true;
    g.add(o);
    return o;
  };
  const W = TR_X1 - TR_X0, D = TR_Z1 - TR_Z0, cz = (TR_Z0 + TR_Z1) / 2;

  /* Suelo, techo y paredes con huecos reales de puerta */
  pon(new THREE.PlaneGeometry(W, D), mSuelo, 0, 0, cz, -Math.PI / 2, 0);
  pon(new THREE.PlaneGeometry(W, D), mTecho, 0, TR_ALTO, cz, Math.PI / 2, 0);
  // Este y Oeste
  pon(new THREE.BoxGeometry(0.10, TR_ALTO, D), mPared, TR_X1 + 0.02, TR_ALTO / 2, cz);
  pon(new THREE.BoxGeometry(0.10, TR_ALTO, D), mPared, TR_X0 - 0.02, TR_ALTO / 2, cz);

  // Pared con hueco (sur hacia obrador, norte hacia sótano)
  const muroConHueco = (z, h0, h1, hH) => {
    const tramos = [[TR_X0, h0], [h1, TR_X1]];
    for (const [xa, xb] of tramos) {
      if (xb - xa > 0.05) pon(new THREE.BoxGeometry(xb - xa, TR_ALTO, 0.14), mPared, (xa + xb) / 2, TR_ALTO / 2, z);
    }
    pon(new THREE.BoxGeometry(h1 - h0, TR_ALTO - hH, 0.14), mPared, (h0 + h1) / 2, hH + (TR_ALTO - hH) / 2, z);
    // Marco visible desde ambos lados
    pon(new THREE.BoxGeometry(0.08, hH + 0.06, 0.22), mMarco, h0 - 0.02, (hH + 0.06) / 2, z);
    pon(new THREE.BoxGeometry(0.08, hH + 0.06, 0.22), mMarco, h1 + 0.02, (hH + 0.06) / 2, z);
    pon(new THREE.BoxGeometry(h1 - h0 + 0.14, 0.08, 0.22), mMarco, (h0 + h1) / 2, hH + 0.03, z);
  };
  muroConHueco(TR_Z1, PUERTA_TR.x0, PUERTA_TR.x1, PUERTA_TR.h);
  muroConHueco(TR_Z0, PUERTA_SO.x0, PUERTA_SO.x1, PUERTA_SO.h);

  // Hoja abatible de la puerta al sótano (visible en ambos lados)
  const hojaSo = new THREE.Group();
  hojaSo.position.set(PUERTA_SO.x0 + 0.02, 0, TR_Z0);
  const hMesh = new THREE.Mesh(new THREE.BoxGeometry(PUERTA_SO.x1 - PUERTA_SO.x0 - 0.04, PUERTA_SO.h - 0.04, 0.05), mMadera);
  hMesh.position.set((PUERTA_SO.x1 - PUERTA_SO.x0 - 0.04) / 2, (PUERTA_SO.h - 0.04) / 2, 0);
  hojaSo.add(hMesh); g.add(hojaSo);

  /* Estantería este con sacos y latas (bloqueo pegado a pared) */
  for (const bz of [-11.55, -10.15, -8.75]) pon(new THREE.BoxGeometry(0.06, 2.02, 0.06), mMadera, 2.40, 1.01, bz);
  for (const by of [0.35, 0.98, 1.60]) pon(new THREE.BoxGeometry(0.50, 0.04, 2.95), mMadera, 2.42, by, -10.15);
  for (const sz of [-11.15, -10.55, -9.45]) pon(new THREE.BoxGeometry(0.36, 0.44, 0.26), mSaco, 2.42, 0.59, sz);
  for (const lz of [-11.2, -10.7, -10.2, -9.6, -9.1]) pon(new THREE.CylinderGeometry(0.09, 0.09, 0.24, 10), mLata, 2.42, 1.12, lz);

  /* Delantales colgados + calendario 1931 + facturas pinchadas (pared oeste) */
  pon(new THREE.BoxGeometry(0.46, 0.86, 1.95), mMadera, -2.44, 0.43, -10.10); // mesa archivo
  pon(new THREE.BoxGeometry(0.04, 0.52, 0.36), mTela, -2.64, 1.56, -10.85);   // calendario 1931
  pon(new THREE.BoxGeometry(0.04, 0.38, 0.52), mSaco, -2.64, 1.48, -9.85);    // corcho facturas
  for (const dz of [-9.05, -8.72]) pon(new THREE.BoxGeometry(0.06, 0.78, 0.24), mTela, -2.62, 1.38, dz); // delantales

  /* Volumen bici de reparto pegada a la pared norte (no estorba el paso) */
  pon(new THREE.TorusGeometry(0.34, 0.03, 8, 16), mBici, 0.65, 0.36, -11.55);
  pon(new THREE.TorusGeometry(0.34, 0.03, 8, 16), mBici, 1.55, 0.36, -11.55);
  pon(new THREE.BoxGeometry(0.95, 0.04, 0.04), mBici, 1.10, 0.72, -11.55);
  pon(new THREE.BoxGeometry(0.42, 0.24, 0.28), mMadera, 0.52, 0.84, -11.55); // cesta trasera

  /* Bombilla colgante */
  pon(new THREE.CylinderGeometry(0.008, 0.008, 0.40, 6), mBici, 0.15, TR_ALTO - 0.20, -10.10);
  pon(new THREE.SphereGeometry(0.055, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffe4b0 }), 0.15, 2.52, -10.10);

  return { grupo: g, focos: FOCOS_TRASTIENDA, hojaSo };
}

export { FOCOS_TRASTIENDA, PUERTA_SO, PUERTA_TR, TR_Z0, TR_Z1, cajasTrastiendaLocal, construyeTrastiendaPA };
