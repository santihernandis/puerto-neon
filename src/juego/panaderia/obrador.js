/* Obrador de «La Miga Eterna» (Entrega 2 — Fase 1):
   Sala trasera conectada tras la puerta verde: horno de leña + mesa de amasar enharinada. */
import { seeded } from '../../motor/gfx.js';
import { ALTO_PA, ANCHO_PA, X0_PA, X1_PA } from './plano.js';
import { fusionaEstaticos, planoUV } from './lote.js';
import { materialesObrador } from './obrador_mat.js';
import { construyeHornoPA } from './horno.js';
import { pasoFuegoHorno } from './horno_fuego.js';

const OB_Z0_PA = -8.30, OB_Z1_PA = -2.90, OB_FONDO_PA = OB_Z1_PA - OB_Z0_PA;

function construyeMesaAmasar(est, obm, m) {
  const r = seeded(193148);
  const mx = 0.72, mz = -4.95, mw = 2.10, md = 0.96, mh = 0.88;

  const caja = (w, h, d, mat, x, y, z) => {
    const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    o.position.set(x, y, z); o.castShadow = false; o.receiveShadow = false;
    est.add(o); return o;
  };
  const cil = (r0, r1, h, seg, mat, x, y, z) => {
    const o = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), mat);
    o.position.set(x, y, z); o.castShadow = false; o.receiveShadow = false;
    est.add(o); return o;
  };

  // Tablero grueso de haya gastada
  caja(mw, 0.08, md, obm.maderaMesa, mx, mh - 0.04, mz);
  // Faldón perimetral
  caja(mw - 0.14, 0.12, md - 0.14, obm.maderaPala, mx, mh - 0.14, mz);
  // 4 patas cuadradas robustas + travesaños + balda inferior
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    caja(0.09, mh - 0.08, 0.09, obm.maderaPala, mx + sx * (mw / 2 - 0.11), (mh - 0.08) / 2, mz + sz * (md / 2 - 0.11));
  }
  caja(mw - 0.24, 0.038, md - 0.24, obm.maderaPala, mx, 0.22, mz);
  // Sombra de contacto en suelo
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(mw + 0.45, md + 0.42), m.sombraContacto);
  sh.rotation.x = -Math.PI / 2; sh.position.set(mx, 0.004, mz); est.add(sh);

  // Sacos de harina + banetones en la balda inferior
  for (const sx of [-0.62, -0.18]) {
    cil(0.18, 0.16, 0.34, 10, m.lino, mx + sx, 0.41, mz);
    cil(0.16, 0.16, 0.04, 10, m.harinaSolida, mx + sx, 0.58, mz);
  }
  for (const bx of [0.32, 0.68]) {
    cil(0.14, 0.11, 0.11, 12, m.mimbre, mx + bx, 0.295, mz + 0.08);
    const dB = new THREE.Mesh(new THREE.SphereGeometry(0.115, 12, 8), obm.masaCruda);
    dB.scale.set(1.0, 0.42, 1.0); dB.position.set(mx + bx, 0.362, mz + 0.08); est.add(dB);
  }

  // Harina espolvoreada orgánica sobre el tablero
  const hTab = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 0.82), m.harinaSuelo);
  hTab.rotation.x = -Math.PI / 2; hTab.position.set(mx - 0.10, mh + 0.003, mz);
  est.add(hTab);

  // 3 bolas de masa fermentando + sombra de contacto
  for (const [dx, dz, s] of [[-0.64, -0.14, 1.0], [-0.34, 0.18, 0.85], [-0.14, -0.20, 0.92]]) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.13 * s, 14, 10), obm.masaCruda);
    b.scale.set(1.08, 0.62, 1.0); b.position.set(mx + dx, mh + 0.055 * s, mz + dz);
    b.castShadow = false; est.add(b);
    const sb = new THREE.Mesh(new THREE.PlaneGeometry(0.32 * s, 0.30 * s), m.sombraContacto);
    sb.rotation.x = -Math.PI / 2; sb.position.set(mx + dx, mh + 0.004, mz + dz); est.add(sb);
  }

  // Masa estirada + rodillo de madera con mangos torneados
  const dough = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.21, 0.022, 16), obm.masaCruda);
  dough.scale.set(1.25, 1, 0.92); dough.position.set(mx + 0.28, mh + 0.011, mz + 0.08);
  est.add(dough);
  const rodG = new THREE.Group();
  rodG.position.set(mx + 0.28, mh + 0.048, mz + 0.02);
  rodG.rotation.y = 0.42;
  const rC = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.34, 10), obm.maderaPala);
  rC.rotation.z = Math.PI / 2; rodG.add(rC);
  for (const s of [-1, 1]) {
    const mhH = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.11, 8), obm.maderaPala);
    mhH.rotation.z = Math.PI / 2; mhH.position.x = s * 0.22; rodG.add(mhH);
  }
  est.add(rodG);

  // Artesón / cuenco de madera con masa subida
  cil(0.19, 0.14, 0.14, 14, obm.maderaPala, mx + 0.72, mh + 0.07, mz - 0.18);
  const mCu = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 8), obm.masaCruda);
  mCu.scale.set(1, 0.52, 1); mCu.position.set(mx + 0.72, mh + 0.13, mz - 0.18); est.add(mCu);

  // Rasqueta metálica con mango de madera + tamiz
  caja(0.14, 0.004, 0.09, m.acero || m.bandeja, mx + 0.02, mh + 0.004, mz + 0.28).rotation.y = -0.35;
  cil(0.012, 0.012, 0.13, 8, obm.maderaPala, mx + 0.03, mh + 0.012, mz + 0.25).rotation.z = Math.PI / 2 - 0.35;
  cil(0.095, 0.095, 0.055, 14, m.bandeja, mx - 0.84, mh + 0.028, mz + 0.22);

  // Paño doblado de panadero
  caja(0.28, 0.022, 0.20, m.lino, mx + 0.74, mh + 0.011, mz + 0.22).rotation.y = 0.18;

  // Lámpara baja sobre la mesa de amasar
  cil(0.008, 0.008, 0.92, 6, m.hierro, mx, ALTO_PA - 0.46, mz);
  cil(0.032, 0.038, 0.08, 10, m.laton, mx, ALTO_PA - 0.93, mz);
  const camp = new THREE.Mesh(new THREE.ConeGeometry(0.21, 0.14, 18, 1, true), m.pantalla);
  camp.position.set(mx, ALTO_PA - 1.02, mz); est.add(camp);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.044, 10, 8), m.bombilla);
  bulb.position.set(mx, ALTO_PA - 1.03, mz); est.add(bulb);
  return { x: mx, y: ALTO_PA - 1.15, z: mz, r };
}

function construyeObradorPA(g, m) {
  const obm = materialesObrador();
  const est = new THREE.Group();
  g.add(est);

  const caja = (w, h, d, mat, x, y, z) => {
    const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    o.position.set(x, y, z); o.castShadow = false; o.receiveShadow = false;
    est.add(o); return o;
  };
  const cz = (OB_Z0_PA + OB_Z1_PA) / 2;

  /* Suelo, techo y paredes de azulejo hasta media altura + yeso crema */
  const suelo = new THREE.Mesh(planoUV(ANCHO_PA, OB_FONDO_PA, 1.25, 1.25), m.suelo);
  suelo.rotation.x = -Math.PI / 2; suelo.position.set(0, 0, cz); est.add(suelo);
  const techo = new THREE.Mesh(planoUV(ANCHO_PA, OB_FONDO_PA, 1.50, 1.50), m.yeso);
  techo.rotation.x = Math.PI / 2; techo.position.set(0, ALTO_PA, cz); est.add(techo);

  const zocH = 1.50, altoYeso = ALTO_PA - zocH;
  const ponPared = (w, x, z, ry) => {
    const a = new THREE.Mesh(planoUV(w, zocH, 0.60, 0.60), m.azulejo);
    a.position.set(x, zocH / 2, z); a.rotation.y = ry; est.add(a);
    const y = new THREE.Mesh(planoUV(w, altoYeso, 1.40, 1.40), m.yeso);
    y.position.set(x, zocH + altoYeso / 2, z); y.rotation.y = ry; est.add(y);
  };
  ponPared(ANCHO_PA, 0, OB_Z0_PA + 0.04, 0);
  ponPared(ANCHO_PA, 0, OB_Z1_PA - 0.04, Math.PI);
  ponPared(OB_FONDO_PA, X0_PA + 0.04, cz, Math.PI / 2);
  ponPared(OB_FONDO_PA, X1_PA - 0.04, cz, -Math.PI / 2);

  // Vigas oscuras de madera ancladas muro a muro
  for (const bz of [-4.2, -6.4]) {
    caja(ANCHO_PA + 0.16, 0.18, 0.20, m.viga, 0, ALTO_PA - 0.09, bz);
  }

  // Harina derramada junto a la mesa
  const hs = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.3), m.harinaSuelo);
  hs.rotation.x = -Math.PI / 2; hs.position.set(0.65, 0.005, -4.90);
  hs.userData.noMerge = true; g.add(hs);

  // Horno de leña (estrella) + mesa de amasar
  const horno = construyeHornoPA(g, est, obm, m);
  const lamp = construyeMesaAmasar(est, obm, m);

  // Focos en formato luz_sala.js (sin luces de Three.js: el motor gestiona todos los focos)
  const focos = [
    horno.focoFuego,
    { x: lamp.x, y: lamp.y, z: lamp.z, c: '#ffcb82', i: 1.25, al: 4.2 },
  ];

  const mergeInfo = fusionaEstaticos(est);
  est.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });

  return { horno, focos, mergeInfo };
}

function pasoObradorPA(ob, t) {
  if (!ob || !ob.horno) return;
  pasoFuegoHorno(ob.horno, t);
}

export { OB_Z0_PA, OB_Z1_PA, construyeObradorPA, pasoObradorPA };
