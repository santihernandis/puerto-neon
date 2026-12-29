/* La Miga Eterna (1931) — Tienda (Entrega 1 v2).
   9 panes escaneados CC0/CC-BY en ~155 instancias, texturas fotográficas CC0 Poly Haven,
   azulejo 15×15 cm biselado con UVs en metros y cenefa pintada, vitrina de cristal curvo real,
   caja registradora de museo CC0, balanza de platos CC-BY, luz fría/cálida + AO y fusión estática. */
import { seeded } from '../../motor/gfx.js';
import {
  ALTO_PA, ANCHO_PA, ESTANTE_PA, FONDO_PA, MOSTRADOR_PA,
  PUERTA_OB_PA, PUERTA_PA, VITRINA_PA, X0_PA, X1_PA, Z0_PA, Z1_PA,
} from './plano.js';
import { cajaUV, fusionaEstaticos, planoUV } from './lote.js';
import { cargaGLB } from './glb.js';
import { cargaCatalogoPan, creaInstanciasPan, generaColocacionesPan } from './pan_instancias.js';

const MOD_BASE = new URL('../../../panaderia/modelos/', import.meta.url).href;

/** Crea y normaliza un modelo GLB para que su lado mayor sea targetSize y su base toque y = 0. */
async function colocaGLB(parent, file, opts) {
  try {
    const grp = await cargaGLB(MOD_BASE + file, { envMapIntensity: opts.env || 0.85 });
    grp.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(grp);
    const size = box.getSize(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z, 0.001);
    const s = (opts.scaleTo || 0.3) / maxDim;
    grp.scale.setScalar(s);
    grp.updateMatrixWorld(true);
    const box2 = new THREE.Box3().setFromObject(grp);
    const center = box2.getCenter(new THREE.Vector3());
    grp.position.set(
      (opts.x || 0) - center.x,
      (opts.y || 0) - box2.min.y,
      (opts.z || 0) - center.z
    );
    if (opts.ry) {
      const wrap = new THREE.Group();
      wrap.position.set(opts.x || 0, opts.y || 0, opts.z || 0);
      grp.position.set(-center.x, -box2.min.y, -center.z);
      wrap.rotation.y = opts.ry;
      wrap.add(grp);
      if (opts.noMerge) wrap.traverse(o => { if (o.isMesh) o.userData.noMerge = true; });
      parent.add(wrap);
      return wrap;
    }
    if (opts.noMerge) grp.traverse(o => { if (o.isMesh) o.userData.noMerge = true; });
    parent.add(grp);
    return grp;
  } catch (err) {
    console.warn('No se pudo cargar prop GLB:', file, err);
    return null;
  }
}

/** Construye la superficie de cristal curvo de la vitrina (arco frontal exacto en el plano Z-Y). */
function creaVitrinaCurvaGeo(vw, zBack, zFront, yBot, yKnee, yTop, segs = 18) {
  const geo = new THREE.BufferGeometry();
  const pos = [];
  const uv = [];
  const idx = [];
  // Curva Bézier cuadrática desde el borde superior trasero al frente curvo inferior
  const p0z = zBack, p0y = yTop;
  const p1z = zFront + 0.02, p1y = yTop;
  const p2z = zFront, p2y = yKnee;

  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const mt = 1 - t;
    const z = mt * mt * p0z + 2 * mt * t * p1z + t * t * p2z;
    const y = mt * mt * p0y + 2 * mt * t * p1y + t * t * p2y;
    pos.push(-vw / 2, y, z); uv.push(0, t);
    pos.push(vw / 2, y, z);  uv.push(1, t);
  }
  for (let i = 0; i < segs; i++) {
    const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
    idx.push(a, c, b, b, c, d);
  }
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

/** Perfil lateral curvo de vidrio/latón para los costados de la vitrina. */
function creaCostadoCurvoShape(zBack, zFront, yBot, yKnee, yTop, segs = 16) {
  const sh = new THREE.Shape();
  sh.moveTo(zBack, yBot);
  sh.lineTo(zFront, yBot);
  sh.lineTo(zFront, yKnee);
  sh.quadraticCurveTo(zFront + 0.02, yTop, zBack, yTop);
  sh.closePath();
  return sh;
}

async function construyeTiendaPA(g, m) {
  const r = seeded(193102);

  // Grupo para estáticos (se fusionan al final para bajar drásticamente las draw calls)
  const est = new THREE.Group();
  g.add(est);

  const caja = (w, h, d, mat, x, y, z, tileM) => {
    const geo = tileM ? cajaUV(w, h, d, tileM) : new THREE.BoxGeometry(w, h, d);
    const o = new THREE.Mesh(geo, mat);
    o.position.set(x, y, z);
    est.add(o);
    return o;
  };
  const cil = (r0, r1, h, seg, mat, x, y, z) => {
    const o = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), mat);
    o.position.set(x, y, z);
    est.add(o);
    return o;
  };
  const sombra = (w, d, x, y, z, op = 1.0) => {
    const s = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m.sombraContacto);
    s.rotation.x = -Math.PI / 2;
    s.position.set(x, y + 0.002, z);
    est.add(s);
    return s;
  };

  /* ---------- 1. Suelo, techo y paredes (azulejo 15×15 cm en metros + cenefa pintada) ---------- */
  const suelo = new THREE.Mesh(planoUV(ANCHO_PA, FONDO_PA, 1.25, 1.25), m.suelo);
  suelo.rotation.x = -Math.PI / 2; suelo.position.y = 0; est.add(suelo);

  const techo = new THREE.Mesh(planoUV(ANCHO_PA, FONDO_PA, 1.50, 1.50), m.yeso);
  techo.rotation.x = Math.PI / 2; techo.position.y = ALTO_PA; est.add(techo);

  // Zócalo 1,50 m = 10 filas exactas de azulejo 15×15 cm + cenefa de 0,15 m arriba (1,50..1,65 m)
  const zocH = 1.50, cenH = 0.15, moldY = zocH + cenH, altoYeso = ALTO_PA - moldY;

  // Norte (z = Z0_PA, mirando +Z)
  const pAzN = new THREE.Mesh(planoUV(ANCHO_PA, zocH, 0.60, 0.60), m.azulejo);
  pAzN.position.set(0, zocH / 2, Z0_PA + 0.04); est.add(pAzN);
  const pCeN = new THREE.Mesh(planoUV(ANCHO_PA, cenH, 0.60, 0.15), m.cenefa);
  pCeN.position.set(0, zocH + cenH / 2, Z0_PA + 0.042); est.add(pCeN);
  const pYeN = new THREE.Mesh(planoUV(ANCHO_PA, altoYeso, 1.40, 1.40), m.yeso);
  pYeN.position.set(0, moldY + altoYeso / 2, Z0_PA + 0.04); est.add(pYeN);
  caja(ANCHO_PA, 0.055, 0.075, m.madera, 0, moldY + 0.01, Z0_PA + 0.05, 0.8);
  caja(ANCHO_PA, 0.12, 0.06, m.verde, 0, 0.06, Z0_PA + 0.05, 0.8);

  // Este (x = X1_PA, mirando -X)
  const pAzE = new THREE.Mesh(planoUV(FONDO_PA, zocH, 0.60, 0.60), m.azulejo);
  pAzE.rotation.y = -Math.PI / 2; pAzE.position.set(X1_PA - 0.04, zocH / 2, 0); est.add(pAzE);
  const pCeE = new THREE.Mesh(planoUV(FONDO_PA, cenH, 0.60, 0.15), m.cenefa);
  pCeE.rotation.y = -Math.PI / 2; pCeE.position.set(X1_PA - 0.042, zocH + cenH / 2, 0); est.add(pCeE);
  const pYeE = new THREE.Mesh(planoUV(FONDO_PA, altoYeso, 1.40, 1.40), m.yeso);
  pYeE.rotation.y = -Math.PI / 2; pYeE.position.set(X1_PA - 0.04, moldY + altoYeso / 2, 0); est.add(pYeE);
  caja(0.075, 0.055, FONDO_PA, m.madera, X1_PA - 0.05, moldY + 0.01, 0, 0.8);
  caja(0.06, 0.12, FONDO_PA, m.verde, X1_PA - 0.05, 0.06, 0, 0.8);

  // Oeste (x = X0_PA, mirando +X)
  const pAzW = new THREE.Mesh(planoUV(FONDO_PA, zocH, 0.60, 0.60), m.azulejo);
  pAzW.rotation.y = Math.PI / 2; pAzW.position.set(X0_PA + 0.04, zocH / 2, 0); est.add(pAzW);
  const pCeW = new THREE.Mesh(planoUV(FONDO_PA, cenH, 0.60, 0.15), m.cenefa);
  pCeW.rotation.y = Math.PI / 2; pCeW.position.set(X0_PA + 0.042, zocH + cenH / 2, 0); est.add(pCeW);
  const pYeW = new THREE.Mesh(planoUV(FONDO_PA, altoYeso, 1.40, 1.40), m.yeso);
  pYeW.rotation.y = Math.PI / 2; pYeW.position.set(X0_PA + 0.04, moldY + altoYeso / 2, 0); est.add(pYeW);
  caja(0.075, 0.055, FONDO_PA, m.madera, X0_PA + 0.05, moldY + 0.01, 0, 0.8);
  caja(0.06, 0.12, FONDO_PA, m.verde, X0_PA + 0.05, 0.06, 0, 0.8);

  // AO suave en encuentros suelo-pared (elimina aspecto plano de maqueta)
  const aoH = 0.28;
  const aoN = new THREE.Mesh(new THREE.PlaneGeometry(ANCHO_PA, aoH), m.aoEsquina);
  aoN.position.set(0, aoH / 2, Z0_PA + 0.085); est.add(aoN);
  const aoE = new THREE.Mesh(new THREE.PlaneGeometry(FONDO_PA, aoH), m.aoEsquina);
  aoE.rotation.y = -Math.PI / 2; aoE.position.set(X1_PA - 0.085, aoH / 2, 0); est.add(aoE);
  const aoW = new THREE.Mesh(new THREE.PlaneGeometry(FONDO_PA, aoH), m.aoEsquina);
  aoW.rotation.y = Math.PI / 2; aoW.position.set(X0_PA + 0.085, aoH / 2, 0); est.add(aoW);

  // Polvo de harina fotográfico en el suelo frente al mostrador y puerta del obrador
  for (const [fx, fz, rad] of [
    [-1.45, -1.85, 0.55], [-0.4, 0.48, 0.48], [0.75, 0.55, 0.42],
    [1.65, 0.42, 0.50], [-1.75, -0.35, 0.36], [2.05, -1.15, 0.44],
  ]) {
    const patch = new THREE.Mesh(new THREE.PlaneGeometry(rad * 2, rad * 2), m.harina);
    patch.rotation.x = -Math.PI / 2;
    patch.rotation.z = r() * Math.PI * 2;
    patch.position.set(fx, 0.005, fz);
    patch.userData.noMerge = true;
    g.add(patch);
  }

  /* ---------- 2. Escaparate sur de 1931 + puerta + campanilla ---------- */
  caja(ANCHO_PA, 0.65, 0.14, m.verde, 0, ALTO_PA - 0.325, Z1_PA, 1.0);
  caja(2.05, 0.56, 0.14, m.verde, X0_PA + 1.025, 0.28, Z1_PA, 1.0);
  caja(2.15, 0.56, 0.14, m.verde, X1_PA - 1.075, 0.28, Z1_PA, 1.0);
  for (const px of [X0_PA + 0.08, PUERTA_PA.x0, PUERTA_PA.x1, X1_PA - 0.08]) {
    caja(0.11, ALTO_PA, 0.16, m.verde, px, ALTO_PA / 2, Z1_PA, 1.0);
  }
  caja(1.90, 2.02, 0.02, m.cristal, -1.62, 1.57, Z1_PA);
  caja(2.00, 2.02, 0.02, m.cristal, 1.62, 1.57, Z1_PA);
  caja(PUERTA_PA.x1 - PUERTA_PA.x0, 0.72, 0.06, m.verde, -0.05, 0.36, Z1_PA, 0.8);
  caja(PUERTA_PA.x1 - PUERTA_PA.x0 - 0.18, 1.38, 0.02, m.cristal, -0.05, 1.42, Z1_PA);
  caja(0.05, 0.42, 0.08, m.laton, 0.38, 1.12, Z1_PA - 0.07);
  // Campanilla de latón
  const campana = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.075, 12), m.laton);
  campana.position.set(0.32, 2.26, Z1_PA - 0.14); est.add(campana);
  caja(0.015, 0.14, 0.08, m.hierro, 0.32, 2.34, Z1_PA - 0.10);

  // Peana del escaparate vista desde dentro + papel de horno + escuadras de hierro con pletina y tornillos
  caja(1.88, 0.06, 0.62, m.madera, -1.66, 0.59, Z1_PA - 0.32, 0.9);
  for (const bx of [-2.42, -1.66, -0.90]) {
    caja(0.036, 0.28, 0.018, m.hierro, bx, 0.43, Z1_PA - 0.065); // pletina muro
    caja(0.032, 0.024, 0.48, m.hierro, bx, 0.548, Z1_PA - 0.30); // brazo horizontal
    const diag = caja(0.024, 0.024, 0.38, m.hierro, bx, 0.435, Z1_PA - 0.24);
    diag.rotation.x = 0.58; // tirante diagonal
    cil(0.008, 0.008, 0.022, 6, m.laton, bx, 0.50, Z1_PA - 0.075).rotation.x = Math.PI / 2;
    cil(0.008, 0.008, 0.022, 6, m.laton, bx, 0.34, Z1_PA - 0.075).rotation.x = Math.PI / 2;
  }
  caja(1.80, 0.010, 0.54, m.papelHorno, -1.66, 0.625, Z1_PA - 0.32);
  sombra(1.92, 0.68, -1.66, 0.56, Z1_PA - 0.32);

  /* ---------- 3. Pared norte: rótulo 1931, repisa «Remedios», puerta obrador ---------- */
  const poW = PUERTA_OB_PA.x1 - PUERTA_OB_PA.x0;
  const poX = (PUERTA_OB_PA.x0 + PUERTA_OB_PA.x1) / 2;
  caja(poW + 0.14, PUERTA_OB_PA.h + 0.08, 0.04, m.madera, poX, (PUERTA_OB_PA.h + 0.08) / 2, Z0_PA + 0.06, 0.8);
  caja(poW - 0.04, PUERTA_OB_PA.h - 0.02, 0.045, m.verde, poX, (PUERTA_OB_PA.h - 0.02) / 2, Z0_PA + 0.095, 0.8);
  caja(0.46, 0.52, 0.02, m.cristal, poX, 1.54, Z0_PA + 0.12);
  cil(0.026, 0.026, 0.07, 10, m.laton, poX + 0.34, 1.02, Z0_PA + 0.135);

  // Rótulo vintage «LA MIGA ETERNA · 1931»
  caja(2.68, 0.72, 0.05, m.laton, 0.55, 2.52, Z0_PA + 0.065);
  const rot = new THREE.Mesh(new THREE.PlaneGeometry(2.58, 0.64), m.rotulo);
  rot.position.set(0.55, 2.52, Z0_PA + 0.095); est.add(rot);

  // Repisa trasera de madera con tarro de masa madre «Remedios · 1931»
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
  // Saco de harina en esquina trasera derecha + sombra de contacto
  cil(0.24, 0.20, 0.44, 12, m.lino, 2.15, 0.22, Z0_PA + 0.42);
  cil(0.22, 0.22, 0.05, 12, m.harinaSolida, 2.15, 0.44, Z0_PA + 0.42);
  sombra(0.62, 0.62, 2.15, 0.0, Z0_PA + 0.42);

  /* ---------- 4. Estantería de barras inclinadas (oeste) con pletinas y tornillos + pizarra ---------- */
  const ex = (ESTANTE_PA.x0 + ESTANTE_PA.x1) / 2;
  const eLen = ESTANTE_PA.z1 - ESTANTE_PA.z0;
  const eZ = (ESTANTE_PA.z0 + ESTANTE_PA.z1) / 2;
  for (const lz of [ESTANTE_PA.z0 + 0.06, eZ, ESTANTE_PA.z1 - 0.06]) {
    for (const [px, ph] of [[X0_PA + 0.14, ESTANTE_PA.h], [ESTANTE_PA.x1 - 0.04, ESTANTE_PA.h - 0.12]]) {
      caja(0.042, ph, 0.042, m.hierro, px, ph / 2, lz);
      // Pletina de suelo con remache de latón
      caja(0.095, 0.016, 0.095, m.hierro, px, 0.008, lz);
      cil(0.008, 0.008, 0.022, 6, m.laton, px + 0.032, 0.018, lz + 0.032);
      cil(0.008, 0.008, 0.022, 6, m.laton, px - 0.032, 0.018, lz - 0.032);
    }
    // Remates superiores de latón
    cil(0.028, 0.028, 0.022, 10, m.laton, X0_PA + 0.14, ESTANTE_PA.h + 0.011, lz);
    cil(0.028, 0.028, 0.022, 10, m.laton, ESTANTE_PA.x1 - 0.04, ESTANTE_PA.h - 0.109, lz);
  }
  const baldas = [0.68, 1.24, 1.78];
  baldas.forEach((by) => {
    const tab = caja(0.56, 0.04, eLen, m.madera, ex + 0.03, by, eZ, 0.9);
    tab.rotation.z = -0.18;
    // Tope frontal de latón con tornillos laterales
    caja(0.025, 0.06, eLen, m.laton, ex + 0.30, by - 0.02, eZ);
  });
  sombra(0.75, eLen + 0.2, ex + 0.04, 0.0, eZ);

  // Pizarra de precios escrita a mano (pared oeste, cerca del escaparate)
  caja(0.055, 1.20, 0.98, m.madera, X0_PA + 0.075, 1.72, 2.02, 0.8);
  const piz = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 1.10), m.pizarra);
  piz.rotation.y = Math.PI / 2;
  piz.position.set(X0_PA + 0.105, 1.72, 2.02); est.add(piz);

  /* ---------- 5. Mostrador verde botella + mármol continuo con canto redondeado + vitrina curva ---------- */
  const mw = MOSTRADOR_PA.x1 - MOSTRADOR_PA.x0;
  const md = MOSTRADOR_PA.z1 - MOSTRADOR_PA.z0;
  const mx = (MOSTRADOR_PA.x0 + MOSTRADOR_PA.x1) / 2;
  const mz = (MOSTRADOR_PA.z0 + MOSTRADOR_PA.z1) / 2;
  const cy = MOSTRADOR_PA.h;

  // Base machihembrada verde botella + zócalo oscuro + sombra en el suelo
  caja(mw - 0.06, cy - 0.06, md - 0.06, m.verde, mx, (cy - 0.06) / 2, mz, 0.9);
  caja(mw - 0.04, 0.11, md - 0.04, m.negro, mx, 0.055, mz);
  sombra(mw + 0.28, md + 0.32, mx, 0.0, mz);

  // UN SOLO tablero continuo de mármol blanco veteado (sin tileM repetido!) + canto redondeado
  caja(mw, 0.062, md + 0.06, m.marmol, mx, cy - 0.031, mz + 0.01);
  const bullnose = cil(0.031, 0.031, mw, 14, m.marmol, mx, cy - 0.031, MOSTRADOR_PA.z1 + 0.04);
  bullnose.rotation.z = Math.PI / 2;
  caja(mw + 0.01, 0.018, 0.022, m.laton, mx, cy - 0.072, MOSTRADOR_PA.z1 + 0.032);

  // VITRINA DE CRISTAL CURVO REAL (arco Bézier paramétrico + molduras latón + reflejo PMREM)
  const vw = VITRINA_PA.x1 - VITRINA_PA.x0;
  const vx = (VITRINA_PA.x0 + VITRINA_PA.x1) / 2;
  const vz = (VITRINA_PA.z0 + VITRINA_PA.z1) / 2;
  const vy0 = VITRINA_PA.y0, vh = VITRINA_PA.h;
  const zBack = VITRINA_PA.z0 + 0.02, zFront = VITRINA_PA.z1;
  const yKnee = vy0 + vh * 0.42, yTop = vy0 + vh;

  // Bandeja metálica + papel de horno mate en base de la vitrina (adiós arpillera brillante!)
  caja(vw - 0.04, 0.014, zFront - zBack - 0.04, m.bandeja, vx, vy0 + 0.007, vz);
  caja(vw - 0.09, 0.006, zFront - zBack - 0.09, m.papelHorno, vx, vy0 + 0.017, vz);
  sombra(vw + 0.12, zFront - zBack + 0.12, vx, vy0, vz);

  // Frente curvo de cristal + tramo vertical frontal inferior
  const curvaGeo = creaVitrinaCurvaGeo(vw - 0.02, zBack, zFront, vy0, yKnee, yTop, 18);
  const curvaMesh = new THREE.Mesh(curvaGeo, m.cristal);
  curvaMesh.position.x = vx;
  est.add(curvaMesh);
  caja(vw - 0.02, yKnee - vy0, 0.016, m.cristal, vx, vy0 + (yKnee - vy0) / 2, zFront);

  // Costados curvos de cristal + arcos de latón en ambos extremos
  const sideShape = creaCostadoCurvoShape(zBack, zFront, vy0, yKnee, yTop, 16);
  for (const sx of [VITRINA_PA.x0, VITRINA_PA.x1]) {
    const sg = new THREE.ShapeGeometry(sideShape);
    const p = sg.attributes.position;
    for (let i = 0; i < p.count; i++) p.setXYZ(i, sx, p.getY(i), p.getX(i));
    sg.computeVertexNormals();
    const sideMesh = new THREE.Mesh(sg, m.cristal);
    est.add(sideMesh);
    // Montante trasero latón + frente inferior + arco latón superior
    caja(0.028, vh, 0.028, m.laton, sx, vy0 + vh / 2, zBack);
    caja(0.028, yKnee - vy0, 0.028, m.laton, sx, vy0 + (yKnee - vy0) / 2, zFront);
    const pts = [];
    for (let i = 0; i <= 14; i++) {
      const t = i / 14, mt = 1 - t;
      pts.push(new THREE.Vector3(
        sx,
        mt * mt * yTop + 2 * mt * t * yTop + t * t * yKnee,
        mt * mt * zBack + 2 * mt * t * (zFront + 0.02) + t * t * zFront
      ));
    }
    const arcGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.013, 6, false);
    est.add(new THREE.Mesh(arcGeo, m.laton));
  }
  // Barras longitudinales de latón de la vitrina
  caja(vw + 0.02, 0.024, 0.024, m.laton, vx, yTop, zBack);
  caja(vw + 0.02, 0.022, 0.022, m.laton, vx, yKnee, zFront);
  caja(vw + 0.02, 0.022, 0.022, m.laton, vx, vy0 + 0.012, zFront);

  // Balda interior: bandeja metálica + papel de horno mate
  const vy1 = vy0 + 0.29;
  caja(vw - 0.06, 0.012, 0.44, m.bandeja, vx, vy1, vz - 0.06);
  caja(vw - 0.11, 0.006, 0.39, m.papelHorno, vx, vy1 + 0.009, vz - 0.06);

  /* ---------- Props del mostrador: caja museo CC0 + balanza CC-BY + uso diario ---------- */
  // Dispensador de turno mejorado (forma curva metálica, pie y ranura de ticket)
  const tx = 1.46, tz = -0.09;
  caja(0.16, 0.025, 0.14, m.hierro, tx, cy + 0.0125, tz);
  cil(0.082, 0.088, 0.20, 14, m.rojo, tx, cy + 0.125, tz);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.082, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), m.rojo);
  dome.position.set(tx, cy + 0.225, tz); est.add(dome);
  const trn = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.15), m.turno);
  trn.position.set(tx, cy + 0.13, tz + 0.088); est.add(trn);
  caja(0.06, 0.012, 0.025, m.negro, tx, cy + 0.045, tz + 0.085);
  sombra(0.24, 0.22, tx, cy, tz);

  // Datáfono moderno negro/azul
  caja(0.11, 0.055, 0.16, m.negro, 2.36, cy + 0.028, -0.14);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.09, 0.11), m.datafono);
  scr.rotation.x = -Math.PI / 2 + 0.28;
  scr.position.set(2.36, cy + 0.062, -0.14); est.add(scr);
  sombra(0.18, 0.22, 2.36, cy, -0.14);

  // Bolsas de papel kraft FINAS dobladas + 1 bolsa abierta de pie con pliegue
  for (let i = 0; i < 6; i++) {
    const bag = caja(0.17, 0.0035, 0.24, m.papel, 2.04 + i * 0.003, cy + 0.002 + i * 0.0042, -0.16 + (i % 2) * 0.008);
    bag.rotation.y = (i - 2.5) * 0.08;
  }
  // Bolsa kraft abierta de pie (4 paredes finas)
  const bx = 2.16, bz = -0.26, bw = 0.10, bd = 0.065, bh = 0.15;
  caja(bw, bh, 0.003, m.papel, bx, cy + bh / 2, bz - bd / 2);
  caja(bw, bh, 0.003, m.papel, bx, cy + bh / 2, bz + bd / 2);
  caja(0.003, bh, bd, m.papel, bx - bw / 2, cy + bh / 2, bz);
  caja(0.003, bh, bd, m.papel, bx + bw / 2, cy + bh / 2, bz);
  sombra(0.28, 0.34, 2.06, cy, -0.18);

  // Bobina de cordel de panadero sobre eje vertical
  cil(0.042, 0.042, 0.068, 14, m.lino, 2.26, cy + 0.036, -0.44);
  cil(0.015, 0.015, 0.076, 10, m.madera, 2.26, cy + 0.039, -0.44);
  sombra(0.12, 0.12, 2.26, cy, -0.44);
  // Paño de lino doblado, harina espolvoreada y migas bien visibles sobre el mármol (delante y junto a caja)
  caja(0.26, 0.018, 0.19, m.lino, 1.88, cy + 0.009, -0.14, 0.35);
  const hMost = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.42), m.harina);
  hMost.rotation.x = -Math.PI / 2; hMost.position.set(1.86, cy + 0.004, -0.22);
  hMost.userData.noMerge = true; g.add(hMost);
  const hMost2 = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.32), m.harina);
  hMost2.rotation.x = -Math.PI / 2; hMost2.position.set(1.52, cy + 0.004, -0.34);
  hMost2.userData.noMerge = true; g.add(hMost2);
  for (let i = 0; i < 32; i++) {
    const cr = new THREE.Mesh(new THREE.BoxGeometry(0.009 + r() * 0.012, 0.007, 0.009 + r() * 0.012), m.miga);
    cr.position.set(1.56 + r() * 0.68, cy + 0.004, -0.28 + r() * 0.28);
    cr.rotation.y = r() * Math.PI;
    est.add(cr);
  }

  /* ---------- Sombras de contacto/AO en huecos, bajo baldas, tras la caja y rincones ---------- */
  // Bajo cada balda de la estantería oeste
  for (const by of [0.68, 1.24, 1.78]) {
    sombra(0.64, eLen + 0.08, ex + 0.03, by - 0.56 + 0.02, eZ);
  }
  // Tras la caja registradora y balanza (pared/mostrador)
  sombra(0.68, 0.42, 1.98, cy, -0.62);
  // Rincones verticales de la tienda (AO suave en esquinas)
  for (const [cxA, czA, ryA] of [
    [X0_PA + 0.10, Z0_PA + 0.10, Math.PI / 4],
    [X1_PA - 0.10, Z0_PA + 0.10, -Math.PI / 4],
    [X0_PA + 0.10, Z1_PA - 0.10, 3 * Math.PI / 4],
    [X1_PA - 0.10, Z1_PA - 0.10, -3 * Math.PI / 4],
  ]) {
    const aoV = new THREE.Mesh(new THREE.PlaneGeometry(0.32, ALTO_PA), m.aoEsquina);
    aoV.rotation.y = ryA;
    aoV.position.set(cxA, ALTO_PA / 2, czA);
    est.add(aoV);
  }
  // Sombra oscura en hueco bajo el mostrador
  const underCounter = new THREE.Mesh(new THREE.PlaneGeometry(mw + 0.42, 0.55), m.aoEsquina);
  underCounter.rotation.x = -Math.PI / 2;
  underCounter.position.set(mx, 0.004, MOSTRADOR_PA.z1 + 0.24);
  est.add(underCounter);

  /* ---------- 6. Techo: vigas ancladas muro a muro, tubos con abrazaderas y 3 lámparas altas ---------- */
  for (const bz of [-1.45, 0.85]) {
    caja(ANCHO_PA + 0.16, 0.18, 0.20, m.viga, 0, ALTO_PA - 0.09, bz, 1.2);
    for (const sx of [X0_PA + 0.07, X1_PA - 0.07]) {
      caja(0.08, 0.22, 0.24, m.hierro, sx, ALTO_PA - 0.14, bz);
    }
  }
  const pipeZ = -0.35;
  const pipe = cil(0.015, 0.015, ANCHO_PA - 0.12, 8, m.tubo, 0, ALTO_PA - 0.032, pipeZ);
  pipe.rotation.z = Math.PI / 2;
  for (let ax = -2.25; ax <= 2.25; ax += 0.90) {
    caja(0.022, 0.045, 0.056, m.hierro, ax, ALTO_PA - 0.022, pipeZ);
  }
  for (const bx2 of [-1.6, 0.75, 2.0]) {
    caja(0.11, 0.055, 0.11, m.tubo, bx2, ALTO_PA - 0.032, pipeZ);
  }

  // 3 lámparas colgantes más altas y abiertas para dejar LIBRE el rótulo «LA MIGA ETERNA»
  const lampsPos = [[-1.32, -0.30], [0.55, 0.18], [1.92, -0.30]];
  for (const [lx, lz] of lampsPos) {
    cil(0.008, 0.008, 0.56, 6, m.hierro, lx, ALTO_PA - 0.28, lz);
    cil(0.032, 0.038, 0.08, 10, m.laton, lx, ALTO_PA - 0.57, lz);
    const camp = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.14, 18, 1, true), m.pantalla);
    camp.position.set(lx, ALTO_PA - 0.66, lz); est.add(camp);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 8), m.bombilla);
    bulb.position.set(lx, ALTO_PA - 0.67, lz); est.add(bulb);
  }

  /* ---------- 7. Carga en paralelo de héroes GLB y ~130 panes instanciados (con LOD) ---------- */
  const [catalogoPan] = await Promise.all([
    cargaCatalogoPan(),
    colocaGLB(g, 'caja_registradora.glb', { x: 1.82, y: cy, z: -0.46, scaleTo: 0.46, ry: -0.22, env: 0.95, noMerge: true }),
    colocaGLB(g, 'balanza_metal_bajo_poli.glb', { x: 2.34, y: cy, z: -0.56, scaleTo: 0.34, ry: 0.38, env: 0.9, noMerge: true }),
    colocaGLB(g, 'tabla_cortar.glb', { x: 1.38, y: cy, z: -0.52, scaleTo: 0.42, ry: 0.08, env: 0.25, noMerge: true }),
    colocaGLB(g, 'cuchillo_pan.glb', { x: 1.48, y: cy + 0.025, z: -0.38, scaleTo: 0.28, ry: 0.65, env: 1.0, noMerge: true }),
    colocaGLB(g, 'cesta_mimbre.glb', { x: -1.46, y: 0, z: -0.46, scaleTo: 0.46, ry: 0.2, env: 0.18, noMerge: true }),
    colocaGLB(g, 'cesta_mimbre.glb', { x: -1.85, y: 0, z: 0.35, scaleTo: 0.42, ry: 1.1, env: 0.18, noMerge: true }),
    colocaGLB(g, 'cesta_mimbre.glb', { x: 2.20, y: 0, z: -1.40, scaleTo: 0.44, ry: -0.4, env: 0.18, noMerge: true }),
  ]);

  sombra(0.56, 0.48, 1.82, cy, -0.46);
  sombra(0.34, 0.30, 2.34, cy, -0.56);
  sombra(0.48, 0.34, 1.38, cy, -0.52);
  sombra(0.60, 0.60, -1.46, 0, -0.46);
  sombra(0.54, 0.54, -1.85, 0, 0.35);
  sombra(0.57, 0.57, 2.20, 0, -1.40);

  const colocaciones = generaColocacionesPan({ ESTANTE_PA, VITRINA_PA, Z1_PA });
  const panStats = creaInstanciasPan(catalogoPan, colocaciones);
  g.add(panStats.grupo);

  /* ---------- 8. Luz equilibrada (-35% general): mandan escaparate frío y charcos cálidos ---------- */
  const hemi = new THREE.HemisphereLight(0xa3c2e6, 0x3b2a1b, 0.28);
  g.add(hemi);

  // Luz fría azulada entrando desde el escaparate (+Z)
  const calle = new THREE.DirectionalLight(0xa4c9f5, 0.86);
  calle.position.set(0.35, 2.35, 5.2);
  g.add(calle);
  const calleFill = new THREE.PointLight(0x8bbcf0, 0.48, 5.2, 1.7);
  calleFill.position.set(-0.2, 1.85, 2.55);
  g.add(calleFill);

  // 3 charcos cálidos más cortos y contrastados bajo las lámparas
  for (const [lx, lz] of lampsPos) {
    const p = new THREE.PointLight(0xffbe68, 1.25, 3.4, 2.0);
    p.position.set(lx, ALTO_PA - 0.85, lz);
    g.add(p);
  }

  /* ---------- 9. Fusionar geometría estática por material (<= 60 draw calls) ---------- */
  const mergeInfo = fusionaEstaticos(est);

  return {
    piezasPan: panStats.totalPiezas,
    panCalls: panStats.llamadas,
    mergeInfo,
    luces: g.children.filter(c => c.isLight),
  };
}

export { construyeTiendaPA };
