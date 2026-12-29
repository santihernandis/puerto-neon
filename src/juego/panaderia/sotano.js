/* Sótano de «La Miga Eterna» — BLOQUEO (volúmenes y luz, sin detalle fino todavía).
   Escalera de piedra con altura real, bóveda de ladrillo, humedad, tinajas y estantería
   que esconde el horno viejo tapiado. Coordenadas locales de la tienda (sin OX_PA/OZ_PA). */

const SO_X0 = -2.70, SO_X1 = 2.70;
const SO_ESC_Z1 = -11.90, SO_ESC_Z0 = -16.66; // 14 peldaños de 0,34 m
const SO_Z0 = -22.50, SO_Z1 = SO_ESC_Z0;
const SO_PISO = -2.80;                        // 14 × -0,20 m
const SO_N_PEL = 14, SO_H_PEL = 0.20, SO_FON_PEL = 0.34;

const FOCOS_SOTANO = [
  { x: 0.0, y: -0.95, z: -19.25, c: '#ffbe6e', i: 2.5, al: 6.8 },
  { x: -1.65, y: 0.65, z: -13.60, c: '#f2b872', i: 1.15, al: 4.0 },
];

/** Altura real del suelo en escalera y sótano (en coordenadas locales). */
function alturaSotanoLocal(x, z) {
  if (z <= SO_ESC_Z0) return SO_PISO;
  if (z <= SO_ESC_Z1 && x >= -2.25 && x <= -1.05) {
    const t = Math.max(0, Math.min(SO_N_PEL, Math.floor((SO_ESC_Z1 - z) / SO_FON_PEL)));
    return -t * SO_H_PEL;
  }
  return 0;
}

/** Colisiones locales del sótano (tinajas y estantería pegadas a pared). */
function cajasSotanoLocal() {
  return [
    { x0: 1.85, x1: 2.68, z0: -20.85, z1: -17.65, h: 1.25 }, // 3 tinajas pared este
    { x0: -0.85, x1: 0.95, z0: -22.48, z1: -21.75, h: 2.00 }, // estantería sobre el horno tapiado
  ];
}

function construyeSotanoPA(gPadre) {
  const g = new THREE.Group();
  g.name = 'sotano_bloqueo';
  gPadre.add(g);

  const mat = (c, r = 0.92, m = 0.04) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
  const mPiedra = mat(0x5e584f, 0.88);
  const mLad = mat(0x56392c, 0.94);
  const mSuelo = mat(0x3a342e, 0.68); // algo húmedo
  const mTinaja = mat(0x8a5234, 0.86);
  const mMadera = mat(0x6b4e34, 0.88);
  const mTapiado = mat(0x474139, 0.96);

  const pon = (geo, m, x, y, z, rx = 0, ry = 0) => {
    const o = new THREE.Mesh(geo, m);
    o.position.set(x, y, z); o.rotation.set(rx, ry, 0);
    o.castShadow = false; o.receiveShadow = false;
    o.frustumCulled = true;
    g.add(o); return o;
  };

  /* Escalera de piedra (14 escalones reales desde z=-11.90 y=0 hasta z=-16.66 y=-2.80) */
  const sx = -1.65, sw = 1.12;
  for (let i = 0; i < SO_N_PEL; i++) {
    const yTop = -i * SO_H_PEL;
    const zMid = SO_ESC_Z1 - (i + 0.5) * SO_FON_PEL;
    pon(new THREE.BoxGeometry(sw, SO_H_PEL + 0.04, SO_FON_PEL + 0.02), mPiedra, sx, yTop - SO_H_PEL / 2, zMid);
  }
  // Muretes laterales de la caja de escalera + techo inclinado
  const escD = SO_ESC_Z1 - SO_ESC_Z0;
  pon(new THREE.BoxGeometry(0.14, 4.9, escD), mPiedra, sx - sw / 2 - 0.07, -0.45, (SO_ESC_Z0 + SO_ESC_Z1) / 2);
  pon(new THREE.BoxGeometry(0.14, 4.9, escD), mPiedra, sx + sw / 2 + 0.07, -0.45, (SO_ESC_Z0 + SO_ESC_Z1) / 2);
  const pasamano = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, Math.hypot(escD, Math.abs(SO_PISO))), mat(0x2a2724, 0.72, 0.4));
  pasamano.position.set(sx + sw / 2 - 0.06, -0.45, (SO_ESC_Z0 + SO_ESC_Z1) / 2);
  pasamano.rotation.x = Math.atan2(Math.abs(SO_PISO), escD);
  g.add(pasamano);

  /* Sala principal del sótano con bóveda de ladrillo */
  const W = SO_X1 - SO_X0, D = SO_Z1 - SO_Z0, cz = (SO_Z0 + SO_Z1) / 2;
  pon(new THREE.PlaneGeometry(W, D), mSuelo, 0, SO_PISO, cz, -Math.PI / 2, 0);
  // Muros bajos laterales
  const muroH = 1.45;
  pon(new THREE.BoxGeometry(0.14, muroH, D), mLad, SO_X0 - 0.04, SO_PISO + muroH / 2, cz);
  pon(new THREE.BoxGeometry(0.14, muroH, D), mLad, SO_X1 + 0.04, SO_PISO + muroH / 2, cz);
  // Pared sur (con el desembarco de la escalera abierto en sx)
  pon(new THREE.BoxGeometry(SO_X1 - (sx + sw / 2), 3.4, 0.14), mLad, (SO_X1 + sx + sw / 2) / 2, SO_PISO + 1.7, SO_Z1);
  pon(new THREE.BoxGeometry((sx - sw / 2) - SO_X0, 3.4, 0.14), mLad, (SO_X0 + sx - sw / 2) / 2, SO_PISO + 1.7, SO_Z1);
  // Pared fondo norte
  pon(new THREE.BoxGeometry(W, 3.4, 0.14), mLad, 0, SO_PISO + 1.7, SO_Z0);

  // Bóveda de ladrillo de cañón (arco por encima de la cabeza)
  const vMat = mLad.clone(); vMat.side = THREE.BackSide;
  const vGeo = new THREE.CylinderGeometry(W / 2 + 0.06, W / 2 + 0.06, D, 20, 1, true, Math.PI * 0.5, Math.PI);
  vGeo.rotateX(Math.PI / 2);
  const bov = new THREE.Mesh(vGeo, vMat);
  bov.position.set(0, SO_PISO + muroH - 0.05, cz);
  bov.scale.set(1, 0.56, 1);
  bov.frustumCulled = true; g.add(bov);

  /* Tinajas de barro (bloqueo pegado a la pared este) */
  const perfil = [new THREE.Vector2(0.0, 0), new THREE.Vector2(0.24, 0), new THREE.Vector2(0.36, 0.45), new THREE.Vector2(0.32, 0.85), new THREE.Vector2(0.18, 1.05), new THREE.Vector2(0.21, 1.12)];
  const tGeo = new THREE.LatheGeometry(perfil, 12);
  for (const [tz, sc] of [[-18.25, 1.0], [-19.25, 0.88], [-20.20, 1.06]]) {
    const t = pon(tGeo, mTinaja, 2.22, SO_PISO, tz);
    t.scale.setScalar(sc);
  }

  /* Sorpresa: horno viejo tapiado al fondo + estantería de harina delante */
  pon(new THREE.BoxGeometry(1.75, 1.55, 0.24), mTapiado, 0.05, SO_PISO + 0.78, SO_Z0 + 0.14);
  pon(new THREE.TorusGeometry(0.56, 0.10, 8, 16, Math.PI), mLad, 0.05, SO_PISO + 0.68, SO_Z0 + 0.26);
  // Estantería ligeramente apartada para dejar entrever el arco tapiado
  pon(new THREE.BoxGeometry(1.55, 1.90, 0.42), mMadera, 0.35, SO_PISO + 0.95, SO_Z0 + 0.56);

  /* Bombilla colgante única */
  pon(new THREE.CylinderGeometry(0.008, 0.008, 0.85, 6), mat(0x1f1d1b), 0.0, -0.52, -19.25);
  pon(new THREE.SphereGeometry(0.055, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffd28e }), 0.0, -0.95, -19.25);

  return { grupo: g, focos: FOCOS_SOTANO };
}

export { FOCOS_SOTANO, SO_PISO, SO_Z0, SO_Z1, alturaSotanoLocal, cajasSotanoLocal, construyeSotanoPA };
