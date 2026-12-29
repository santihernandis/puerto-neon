/* Arquitectura de «La Miga Eterna» (suelo, paredes 15×15 con cenefa, escaparate,
   estantería con pletinas, vigas ancladas, tubo eléctrico con abrazaderas y lámparas). */
import { ALTO_PA, ANCHO_PA, ESTANTE_PA, FONDO_PA, PUERTA_OB_PA, PUERTA_PA, X0_PA, X1_PA, Z0_PA, Z1_PA } from './plano.js';
import { planoUV } from './lote.js';

function construyeArqPA(g, est, m, H) {
  const { caja, cil, sombra } = H;

  /* ---------- 1. Suelo, techo y paredes (azulejo 15×15 cm en metros + cenefa) ---------- */
  const suelo = new THREE.Mesh(planoUV(ANCHO_PA, FONDO_PA, 1.25, 1.25), m.suelo);
  suelo.rotation.x = -Math.PI / 2; suelo.position.y = 0; est.add(suelo);

  const techo = new THREE.Mesh(planoUV(ANCHO_PA, FONDO_PA, 1.50, 1.50), m.yeso);
  techo.rotation.x = Math.PI / 2; techo.position.y = ALTO_PA; est.add(techo);

  const zocH = 1.50, cenH = 0.15, moldY = zocH + cenH, altoYeso = ALTO_PA - moldY;

  // Norte (z = Z0_PA): partida alrededor del hueco de la puerta verde (PUERTA_OB_PA)
  const d0 = PUERTA_OB_PA.x0, d1 = PUERTA_OB_PA.x1, dH = PUERTA_OB_PA.h;
  const ponTramoN = (xa, xb, y0, y1, mat, tW, tH, zOff) => {
    const w = xb - xa, h = y1 - y0;
    if (w <= 0.01 || h <= 0.01) return;
    const o = new THREE.Mesh(planoUV(w, h, tW, tH), mat);
    o.position.set((xa + xb) / 2, (y0 + y1) / 2, Z0_PA + zOff);
    est.add(o);
  };
  for (const [xa, xb] of [[X0_PA, d0], [d1, X1_PA]]) {
    ponTramoN(xa, xb, 0, zocH, m.azulejo, 0.60, 0.60, 0.04);
    ponTramoN(xa, xb, zocH, moldY, m.cenefa, 0.60, 0.15, 0.042);
    ponTramoN(xa, xb, moldY, ALTO_PA, m.yeso, 1.40, 1.40, 0.04);
    caja(xb - xa, 0.055, 0.075, m.madera, (xa + xb) / 2, moldY + 0.01, Z0_PA + 0.05, 0.8);
    caja(xb - xa, 0.12, 0.06, m.verde, (xa + xb) / 2, 0.06, Z0_PA + 0.05, 0.8);
  }
  ponTramoN(d0, d1, dH, ALTO_PA, m.yeso, 1.40, 1.40, 0.04);

  // Este (x = X1_PA)
  const pAzE = new THREE.Mesh(planoUV(FONDO_PA, zocH, 0.60, 0.60), m.azulejo);
  pAzE.rotation.y = -Math.PI / 2; pAzE.position.set(X1_PA - 0.04, zocH / 2, 0); est.add(pAzE);
  const pCeE = new THREE.Mesh(planoUV(FONDO_PA, cenH, 0.60, 0.15), m.cenefa);
  pCeE.rotation.y = -Math.PI / 2; pCeE.position.set(X1_PA - 0.042, zocH + cenH / 2, 0); est.add(pCeE);
  const pYeE = new THREE.Mesh(planoUV(FONDO_PA, altoYeso, 1.40, 1.40), m.yeso);
  pYeE.rotation.y = -Math.PI / 2; pYeE.position.set(X1_PA - 0.04, moldY + altoYeso / 2, 0); est.add(pYeE);
  caja(0.075, 0.055, FONDO_PA, m.madera, X1_PA - 0.05, moldY + 0.01, 0, 0.8);
  caja(0.06, 0.12, FONDO_PA, m.verde, X1_PA - 0.05, 0.06, 0, 0.8);

  // Oeste (x = X0_PA)
  const pAzW = new THREE.Mesh(planoUV(FONDO_PA, zocH, 0.60, 0.60), m.azulejo);
  pAzW.rotation.y = Math.PI / 2; pAzW.position.set(X0_PA + 0.04, zocH / 2, 0); est.add(pAzW);
  const pCeW = new THREE.Mesh(planoUV(FONDO_PA, cenH, 0.60, 0.15), m.cenefa);
  pCeW.rotation.y = Math.PI / 2; pCeW.position.set(X0_PA + 0.042, zocH + cenH / 2, 0); est.add(pCeW);
  const pYeW = new THREE.Mesh(planoUV(FONDO_PA, altoYeso, 1.40, 1.40), m.yeso);
  pYeW.rotation.y = Math.PI / 2; pYeW.position.set(X0_PA + 0.04, moldY + altoYeso / 2, 0); est.add(pYeW);
  caja(0.075, 0.055, FONDO_PA, m.madera, X0_PA + 0.05, moldY + 0.01, 0, 0.8);
  caja(0.06, 0.12, FONDO_PA, m.verde, X0_PA + 0.05, 0.06, 0, 0.8);

  // AO horizontal en encuentros suelo-pared + degradado horizontal suave en rincones
  const aoH = 0.28;
  const aoN = new THREE.Mesh(new THREE.PlaneGeometry(ANCHO_PA, aoH), m.aoEsquina);
  aoN.position.set(0, aoH / 2, Z0_PA + 0.085); est.add(aoN);
  const aoE = new THREE.Mesh(new THREE.PlaneGeometry(FONDO_PA, aoH), m.aoEsquina);
  aoE.rotation.y = -Math.PI / 2; aoE.position.set(X1_PA - 0.085, aoH / 2, 0); est.add(aoE);
  const aoW = new THREE.Mesh(new THREE.PlaneGeometry(FONDO_PA, aoH), m.aoEsquina);
  aoW.rotation.y = Math.PI / 2; aoW.position.set(X0_PA + 0.085, aoH / 2, 0); est.add(aoW);

  for (const [cxA, czA, ryA] of [
    [X0_PA + 0.11, Z0_PA + 0.11, Math.PI / 4],
    [X1_PA - 0.11, Z0_PA + 0.11, -Math.PI / 4],
    [X0_PA + 0.11, Z1_PA - 0.11, 3 * Math.PI / 4],
    [X1_PA - 0.11, Z1_PA - 0.11, -3 * Math.PI / 4],
  ]) {
    const aoV = new THREE.Mesh(new THREE.PlaneGeometry(0.76, ALTO_PA), m.aoRincon);
    aoV.rotation.y = ryA; aoV.position.set(cxA, ALTO_PA / 2, czA); est.add(aoV);
  }

  // UNA sola mancha irregular orgánica de harina detrás del mostrador (paso obrador)
  const harinaSuelo = new THREE.Mesh(new THREE.PlaneGeometry(2.15, 1.55), m.harinaSuelo);
  harinaSuelo.rotation.x = -Math.PI / 2;
  harinaSuelo.position.set(0.55, 0.005, -1.55);
  harinaSuelo.userData.noMerge = true;
  harinaSuelo.castShadow = false;
  g.add(harinaSuelo);

  /* ---------- 2. Escaparate sur de cristal (detrás se ve la calle real, casas/vista.js) + puerta abierta + campanilla ---------- */
  caja(ANCHO_PA, 0.65, 0.14, m.verde, 0, ALTO_PA - 0.325, Z1_PA, 1.0);
  caja(2.05, 0.56, 0.14, m.verde, X0_PA + 1.025, 0.28, Z1_PA, 1.0);
  caja(2.15, 0.56, 0.14, m.verde, X1_PA - 1.075, 0.28, Z1_PA, 1.0);
  for (const px of [X0_PA + 0.08, PUERTA_PA.x0, PUERTA_PA.x1, X1_PA - 0.08]) {
    caja(0.11, ALTO_PA, 0.16, m.verde, px, ALTO_PA / 2, Z1_PA, 1.0);
  }
  const vL = new THREE.Mesh(new THREE.PlaneGeometry(1.90, 2.02), m.cristal);
  vL.rotation.y = Math.PI; vL.position.set(-1.62, 1.57, Z1_PA - 0.01); est.add(vL);
  const vR = new THREE.Mesh(new THREE.PlaneGeometry(2.00, 2.02), m.cristal);
  vR.rotation.y = Math.PI; vR.position.set(1.62, 1.57, Z1_PA - 0.01); est.add(vR);
  const campana = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.075, 12), m.laton);
  campana.position.set(0.32, 2.26, Z1_PA - 0.14); est.add(campana);
  caja(0.015, 0.14, 0.08, m.hierro, 0.32, 2.34, Z1_PA - 0.10);

  // Peana del escaparate vista desde dentro + escuadras con tirante y tornillos
  caja(1.88, 0.06, 0.62, m.madera, -1.66, 0.59, Z1_PA - 0.32, 0.9);
  for (const bx of [-2.42, -1.66, -0.90]) {
    caja(0.036, 0.28, 0.018, m.hierro, bx, 0.43, Z1_PA - 0.065);
    caja(0.032, 0.024, 0.48, m.hierro, bx, 0.548, Z1_PA - 0.30);
    const diag = caja(0.024, 0.024, 0.38, m.hierro, bx, 0.435, Z1_PA - 0.24);
    diag.rotation.x = 0.58;
    cil(0.008, 0.008, 0.022, 6, m.laton, bx, 0.50, Z1_PA - 0.075).rotation.x = Math.PI / 2;
    cil(0.008, 0.008, 0.022, 6, m.laton, bx, 0.34, Z1_PA - 0.075).rotation.x = Math.PI / 2;
  }
  caja(1.80, 0.010, 0.54, m.papelHorno, -1.66, 0.625, Z1_PA - 0.32);
  sombra(1.92, 0.68, -1.66, 0.56, Z1_PA - 0.32);

  /* ---------- 3. Pared norte: rótulo 1931, repisa «Remedios», puerta obrador abatible ---------- */
  const poW = PUERTA_OB_PA.x1 - PUERTA_OB_PA.x0;
  const poX = (PUERTA_OB_PA.x0 + PUERTA_OB_PA.x1) / 2;
  // Marco fijo (jambas + dintel) dejando el hueco abierto
  caja(0.08, PUERTA_OB_PA.h + 0.06, 0.10, m.madera, PUERTA_OB_PA.x0 - 0.02, (PUERTA_OB_PA.h + 0.06) / 2, Z0_PA + 0.05, 0.8);
  caja(0.08, PUERTA_OB_PA.h + 0.06, 0.10, m.madera, PUERTA_OB_PA.x1 + 0.02, (PUERTA_OB_PA.h + 0.06) / 2, Z0_PA + 0.05, 0.8);
  caja(poW + 0.14, 0.08, 0.10, m.madera, poX, PUERTA_OB_PA.h + 0.03, Z0_PA + 0.05, 0.8);

  // Hoja verde abatible (bisagra en jamba izquierda)
  const puertaOb = new THREE.Group();
  puertaOb.position.set(PUERTA_OB_PA.x0 + 0.02, 0, Z0_PA + 0.085);
  puertaOb.userData.noMerge = true;
  const hoja = new THREE.Mesh(new THREE.BoxGeometry(poW - 0.04, PUERTA_OB_PA.h - 0.02, 0.045), m.verde);
  hoja.position.set((poW - 0.04) / 2, (PUERTA_OB_PA.h - 0.02) / 2, 0); puertaOb.add(hoja);
  const vid = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.52, 0.052), m.cristal);
  vid.position.set((poW - 0.04) / 2, 1.54, 0); puertaOb.add(vid);
  const pomo = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.085, 10), m.laton);
  pomo.rotation.x = Math.PI / 2; pomo.position.set(poW - 0.16, 1.02, 0.045); puertaOb.add(pomo);
  g.add(puertaOb);

  caja(2.68, 0.72, 0.05, m.laton, 0.55, 2.52, Z0_PA + 0.065);
  const rot = new THREE.Mesh(new THREE.PlaneGeometry(2.58, 0.64), m.rotulo);
  rot.position.set(0.55, 2.52, Z0_PA + 0.095); est.add(rot);

  caja(2.90, 0.05, 0.34, m.madera, 0.65, 1.66, Z0_PA + 0.22, 0.9);
  for (const bx of [-0.55, 0.65, 1.85]) caja(0.04, 0.22, 0.28, m.hierro, bx, 1.54, Z0_PA + 0.19);
  cil(0.11, 0.105, 0.30, 16, m.cristal, 0.15, 1.84, Z0_PA + 0.22);
  cil(0.095, 0.092, 0.20, 14, m.masa, 0.15, 1.79, Z0_PA + 0.22);
  cil(0.118, 0.115, 0.045, 14, m.lino, 0.15, 2.00, Z0_PA + 0.22);
  const etq = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.088), m.remedios);
  etq.position.set(0.15, 1.82, Z0_PA + 0.335); est.add(etq);
  for (let i = 0; i < 3; i++) {
    const lx = 0.85 + i * 0.38;
    cil(0.085, 0.085, 0.22 + (i % 2) * 0.04, 12, i === 1 ? m.laton : m.verde, lx, 1.79 + (i % 2) * 0.02, Z0_PA + 0.22);
    cil(0.09, 0.09, 0.025, 12, m.laton, lx, 1.91 + (i % 2) * 0.04, Z0_PA + 0.22);
    sombra(0.22, 0.22, lx, 1.685, Z0_PA + 0.22);
  }
  cil(0.24, 0.20, 0.44, 12, m.lino, 2.15, 0.22, Z0_PA + 0.42);
  cil(0.22, 0.22, 0.05, 12, m.harinaSolida, 2.15, 0.44, Z0_PA + 0.42);
  sombra(0.62, 0.62, 2.15, 0.0, Z0_PA + 0.42);

  /* ---------- 4. Estantería oeste con pletinas y tornillos + pizarra ---------- */
  const ex = (ESTANTE_PA.x0 + ESTANTE_PA.x1) / 2;
  const eLen = ESTANTE_PA.z1 - ESTANTE_PA.z0;
  const eZ = (ESTANTE_PA.z0 + ESTANTE_PA.z1) / 2;
  for (const lz of [ESTANTE_PA.z0 + 0.06, eZ, ESTANTE_PA.z1 - 0.06]) {
    for (const [px, ph] of [[X0_PA + 0.14, ESTANTE_PA.h], [ESTANTE_PA.x1 - 0.04, ESTANTE_PA.h - 0.12]]) {
      caja(0.042, ph, 0.042, m.hierro, px, ph / 2, lz);
      caja(0.095, 0.016, 0.095, m.hierro, px, 0.008, lz);
      cil(0.008, 0.008, 0.022, 6, m.laton, px + 0.032, 0.018, lz + 0.032);
      cil(0.008, 0.008, 0.022, 6, m.laton, px - 0.032, 0.018, lz - 0.032);
    }
    cil(0.028, 0.028, 0.022, 10, m.laton, X0_PA + 0.14, ESTANTE_PA.h + 0.011, lz);
    cil(0.028, 0.028, 0.022, 10, m.laton, ESTANTE_PA.x1 - 0.04, ESTANTE_PA.h - 0.109, lz);
  }
  for (const by of [0.68, 1.24, 1.78]) {
    const tab = caja(0.56, 0.04, eLen, m.madera, ex + 0.03, by, eZ, 0.9);
    tab.rotation.z = -0.18;
    caja(0.025, 0.06, eLen, m.laton, ex + 0.30, by - 0.02, eZ);
    sombra(0.64, eLen + 0.08, ex + 0.03, by - 0.56 + 0.02, eZ);
  }
  sombra(0.75, eLen + 0.2, ex + 0.04, 0.0, eZ);

  caja(0.055, 1.20, 0.98, m.madera, X0_PA + 0.075, 1.72, 2.02, 0.8);
  const piz = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 1.10), m.pizarra);
  piz.rotation.y = Math.PI / 2; piz.position.set(X0_PA + 0.105, 1.72, 2.02); est.add(piz);

  /* ---------- 5. Techo: vigas ancladas, tubo con abrazaderas y 3 lámparas altas ---------- */
  for (const bz of [-1.45, 0.85]) {
    caja(ANCHO_PA + 0.16, 0.18, 0.20, m.viga, 0, ALTO_PA - 0.09, bz, 1.2);
    for (const sx of [X0_PA + 0.07, X1_PA - 0.07]) caja(0.08, 0.22, 0.24, m.hierro, sx, ALTO_PA - 0.14, bz);
  }
  const pipeZ = -0.35;
  cil(0.015, 0.015, ANCHO_PA - 0.12, 8, m.tubo, 0, ALTO_PA - 0.032, pipeZ).rotation.z = Math.PI / 2;
  for (let ax = -2.25; ax <= 2.25; ax += 0.90) caja(0.022, 0.045, 0.056, m.hierro, ax, ALTO_PA - 0.022, pipeZ);
  for (const bx2 of [-1.6, 0.75, 2.0]) caja(0.11, 0.055, 0.11, m.tubo, bx2, ALTO_PA - 0.032, pipeZ);

  const lampsPos = [[-1.32, -0.30], [0.55, 0.18], [1.92, -0.30]];
  for (const [lx, lz] of lampsPos) {
    cil(0.008, 0.008, 0.56, 6, m.hierro, lx, ALTO_PA - 0.28, lz);
    cil(0.032, 0.038, 0.08, 10, m.laton, lx, ALTO_PA - 0.57, lz);
    const camp = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.14, 18, 1, true), m.pantalla);
    camp.position.set(lx, ALTO_PA - 0.66, lz); est.add(camp);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 8), m.bombilla);
    bulb.position.set(lx, ALTO_PA - 0.67, lz); est.add(bulb);
  }
  return { lampsPos, puertaOb };
}

export { construyeArqPA };
