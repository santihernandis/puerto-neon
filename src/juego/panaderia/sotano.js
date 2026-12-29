/* Sótano de «La Miga Eterna» — BLOQUEO corregido bajo trastienda/obrador (z: -10,20 .. -4,80).
   17 peldaños de 0,19 × 0,25 m pegados a la pared norte (z: -11,20 .. -10,20).
   Suelo a -3,23 m y bóveda completa por debajo de -0,40 m (clave en y = -0,43 m), sin rendijas. */

const SO_X0 = -2.70, SO_X1 = 2.70;
const SO_Z0 = -10.20, SO_Z1 = -4.80; // debajo de trastienda y parte norte del obrador
const SO_ESC_X1 = 1.60, SO_ESC_X0 = -2.65; // 17 × 0,25 m = 4,25 m
const SO_ESC_Z0 = -11.20, SO_ESC_Z1 = -10.20;
const SO_N_PEL = 17, SO_H_PEL = 0.19, SO_FON_PEL = 0.25;
const SO_PISO = -SO_N_PEL * SO_H_PEL; // -3,23 m

const FOCOS_SOTANO = [
  { x: 0.0, y: -1.10, z: -7.50, c: '#ffbe6e', i: 2.6, al: 6.8 },
  { x: -1.20, y: -1.35, z: -10.65, c: '#f2b872', i: 1.25, al: 4.5 },
];

/** Altura real del suelo en escalera transversal y sótano (coordenadas locales). */
function alturaSotanoLocal(x, z) {
  if (z >= SO_ESC_Z0 && z <= SO_ESC_Z1) {
    if (x >= SO_ESC_X0 && x <= SO_ESC_X1) {
      const t = Math.max(0, Math.min(SO_N_PEL, Math.floor((SO_ESC_X1 - x) / SO_FON_PEL)));
      return -t * SO_H_PEL;
    }
    if (x < SO_ESC_X0) return SO_PISO;
    return 0;
  }
  if (z > SO_Z0 && z <= SO_Z1 && x >= SO_X0 && x <= SO_X1) return SO_PISO;
  return 0;
}

/** Colisiones locales del sótano (tinajas pegadas a pared este y estantería en pared sur). */
function cajasSotanoLocal() {
  return [
    { x0: 1.85, x1: 2.68, z0: -8.95, z1: -6.05, h: 1.25 }, // 3 tinajas pared este
    { x0: -0.75, x1: 1.15, z0: -5.36, z1: -4.82, h: 1.95 }, // estantería pegada al fondo (horno tapiado)
  ];
}

function construyeSotanoPA(gPadre) {
  const g = new THREE.Group();
  g.name = 'sotano_bloqueo';
  gPadre.add(g);

  const mat = (c, r = 0.92, m = 0.04) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
  const mPiedra = mat(0x5e584f, 0.88);
  const mLad = mat(0x56392c, 0.94);
  const mSuelo = mat(0x3a342e, 0.68);
  const mTinaja = mat(0x8a5234, 0.86);
  const mMadera = mat(0x6b4e34, 0.88);
  const mTapiado = mat(0x474139, 0.96);
  const mMarca = new THREE.MeshBasicMaterial({ color: 0x1a1510, transparent: true, opacity: 0.48 });

  const pon = (geo, m, x, y, z, rx = 0, ry = 0) => {
    const o = new THREE.Mesh(geo, m);
    o.position.set(x, y, z); o.rotation.set(rx, ry, 0);
    o.castShadow = false; o.receiveShadow = false;
    o.frustumCulled = true; g.add(o); return o;
  };

  /* Escalera transversal de piedra (17 peldaños de 0,19 × 0,25 m bajando hacia -X) */
  const escW = SO_ESC_Z1 - SO_ESC_Z0, escCZ = (SO_ESC_Z0 + SO_ESC_Z1) / 2;
  for (let i = 0; i < SO_N_PEL; i++) {
    const yTop = -i * SO_H_PEL;
    const xMid = SO_ESC_X1 - (i + 0.5) * SO_FON_PEL;
    pon(new THREE.BoxGeometry(SO_FON_PEL + 0.02, SO_H_PEL + 0.04, escW), mPiedra, xMid, yTop - SO_H_PEL / 2, escCZ);
  }
  // Murete norte y murete sur cerrando la caja de escalera
  const escLen = SO_ESC_X1 - SO_ESC_X0;
  pon(new THREE.BoxGeometry(escLen + 0.14, 3.60, 0.14), mPiedra, (SO_ESC_X0 + SO_ESC_X1) / 2, SO_PISO / 2, SO_ESC_Z0 - 0.06);
  pon(new THREE.BoxGeometry(escLen - 1.0, 3.40, 0.14), mPiedra, (SO_ESC_X0 + 1.0 + SO_ESC_X1) / 2, SO_PISO / 2, SO_ESC_Z1 + 0.06);

  /* Sala principal bajo el edificio (suelo y = -3,23 m, bóveda entera < -0,40 m) */
  const W = SO_X1 - SO_X0, D = SO_Z1 - SO_Z0, cz = (SO_Z0 + SO_Z1) / 2;
  pon(new THREE.PlaneGeometry(W, D), mSuelo, 0, SO_PISO, cz, -Math.PI / 2, 0);
  const muroH = 1.52; // solapa 0,07 m dentro de la bóveda para CERO rendija negra
  pon(new THREE.BoxGeometry(0.14, muroH, D), mLad, SO_X0 - 0.02, SO_PISO + muroH / 2, cz);
  pon(new THREE.BoxGeometry(0.14, muroH, D), mLad, SO_X1 + 0.02, SO_PISO + muroH / 2, cz);
  // Pared sur (fondo del sótano) y pared norte (con hueco de entrada desde la escalera)
  pon(new THREE.BoxGeometry(W, 2.90, 0.14), mLad, 0, SO_PISO + 1.45, SO_Z1);
  pon(new THREE.BoxGeometry(W - 1.15, 2.90, 0.14), mLad, SO_X0 + 1.15 + (W - 1.15) / 2, SO_PISO + 1.45, SO_Z0);
  pon(new THREE.BoxGeometry(1.15, 0.85, 0.14), mLad, SO_X0 + 0.575, SO_PISO + 2.48, SO_Z0);

  // Bóveda de ladrillo arrancando exactamente sobre los muros (clave en y = -0,43 m < -0,40 m)
  const vMat = mLad.clone(); vMat.side = THREE.BackSide;
  const vGeo = new THREE.CylinderGeometry(W / 2, W / 2, D, 24, 1, true, Math.PI * 0.5, Math.PI);
  vGeo.rotateX(Math.PI / 2);
  const bov = new THREE.Mesh(vGeo, vMat);
  bov.position.set(0, SO_PISO + 1.45, cz);
  bov.scale.set(1, 0.50, 1); // -3,23 + 1,45 + 2,70*0,50 = -0,43 m
  bov.frustumCulled = true; g.add(bov);

  /* Tinajas pegadas a la pared este */
  const perfil = [new THREE.Vector2(0.0, 0), new THREE.Vector2(0.24, 0), new THREE.Vector2(0.35, 0.45), new THREE.Vector2(0.31, 0.85), new THREE.Vector2(0.18, 1.05), new THREE.Vector2(0.21, 1.12)];
  const tGeo = new THREE.LatheGeometry(perfil, 12);
  for (const [tz, sc] of [[-6.55, 1.0], [-7.55, 0.88], [-8.50, 1.06]]) {
    const t = pon(tGeo, mTinaja, 2.24, SO_PISO, tz);
    t.scale.setScalar(sc);
  }

  /* Sorpresa: horno viejo tapiado empotrado en pared sur + estantería PEGADA delante con marcas de arrastre */
  pon(new THREE.BoxGeometry(1.75, 1.55, 0.18), mTapiado, 0.05, SO_PISO + 0.78, SO_Z1 - 0.12);
  pon(new THREE.TorusGeometry(0.56, 0.09, 8, 18, Math.PI), mLad, 0.05, SO_PISO + 0.68, SO_Z1 - 0.21);
  // Estantería pegada a la pared (solo 0,06 m delante, ligeramente corrida a la derecha)
  pon(new THREE.BoxGeometry(1.48, 1.88, 0.36), mMadera, 0.38, SO_PISO + 0.94, SO_Z1 - 0.42);
  // Marcas de arrastre en el suelo mostrando que la estantería se ha movido
  pon(new THREE.PlaneGeometry(0.55, 0.06), mMarca, -0.05, SO_PISO + 0.004, SO_Z1 - 0.34, -Math.PI / 2, 0);
  pon(new THREE.PlaneGeometry(0.55, 0.06), mMarca, -0.05, SO_PISO + 0.004, SO_Z1 - 0.56, -Math.PI / 2, 0);

  /* Bombilla colgante única */
  pon(new THREE.CylinderGeometry(0.008, 0.008, 0.68, 6), mat(0x1f1d1b), 0.0, -0.76, -7.50);
  pon(new THREE.SphereGeometry(0.055, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffd28e }), 0.0, -1.10, -7.50);

  return { grupo: g, focos: FOCOS_SOTANO };
}

export { FOCOS_SOTANO, SO_PISO, SO_Z0, SO_Z1, alturaSotanoLocal, cajasSotanoLocal, construyeSotanoPA };
