/* Obrador de «La Miga Eterna» (Entrega 2):
   Horno de leña encendido + mesa de amasar en haya clara con masa orgánica, paño plegado,
   tamiz con malla y modelos CC-BY (leña partida, pila de troncos, sacos, rodillo y cuenco). */
import { canvasTex, seeded } from '../../motor/gfx.js';
import { ALTO_PA, ANCHO_PA, OB_Z0_PA, OB_Z1_PA, PUERTA_OB_PA, PUERTA_TR_PA, X0_PA, X1_PA } from './plano.js';
import { fusionaEstaticos, planoUV } from './lote.js';
import { MOD_BASE, cargaGLB } from './glb.js';
import { materialesObrador } from './obrador_mat.js';
import { pasoFuegoHorno } from './horno_fuego.js';
import { construyeHornoPA } from './horno.js';

/** Luces del obrador: fuego, lámpara de la mesa y dos de techo. Van aparte para calcular la luz de toda la panadería de una vez. */
const FOCOS_OB = [
  { x: -1.27, y: 1.32, z: -5.89, c: '#ff6a18', i: 2.85, al: 6.4 },
  { x: 0.72, y: ALTO_PA - 1.15, z: -4.95, c: '#ffcb82', i: 1.25, al: 4.2 },
  { x: -1.3, y: 2.7, z: -4.1, c: '#ffdcae', i: 1.7, al: 4.5 },
  { x: 1.4, y: 2.7, z: -4.4, c: '#ffdcae', i: 1.2, al: 4 },
];

const OB_FONDO_PA = OB_Z1_PA - OB_Z0_PA;

/** Carga un GLB, lo escala a `maxM`, centra en XZ, apoya su base en y=0 y desactiva sombras. */
async function cargaPropOB(archivo, maxM) {
  try {
    const grp = await cargaGLB(MOD_BASE + archivo);
    grp.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(grp);
    const sz = box.getSize(new THREE.Vector3());
    const mMax = Math.max(sz.x, sz.y, sz.z, 0.001);
    const sc = maxM / mMax;
    grp.scale.setScalar(sc);
    grp.updateMatrixWorld(true);
    const b2 = new THREE.Box3().setFromObject(grp);
    const c = b2.getCenter(new THREE.Vector3());
    grp.position.set(-c.x, -b2.min.y, -c.z);
    const wrap = new THREE.Group();
    wrap.add(grp);
    wrap.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
    return wrap;
  } catch (e) {
    return null;
  }
}

/** Masa fermentada que pesa: base aplastada, bultos irregulares y ligero pliegue. */
function geoMasaPesada(rad, sem) {
  const g = new THREE.SphereGeometry(rad, 20, 14);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    // Aplastada en la base por el propio peso
    if (y < 0) y *= 0.24;
    else y *= 0.68;
    const lump = 1.0 + Math.sin(x * 26 + sem) * 0.065 + Math.cos(z * 23 - sem * 0.7) * 0.06;
    x *= lump * 1.08;
    z *= lump;
    // Pequeño pliegue superior de boleado manual
    if (y > rad * 0.22) {
      const crease = Math.exp(-((x - z * 0.35) ** 2) / (rad * rad * 0.08));
      y -= crease * rad * 0.09;
    }
    pos.setXYZ(i, x, y, z);
  }
  g.computeVertexNormals();
  return g;
}

/** Paño doblado de panadero con dos capas y pliegues suaves reales. */
function geoPanoPlegado(w, d) {
  const g = new THREE.PlaneGeometry(w, d, 14, 10);
  g.rotateX(-Math.PI / 2);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    const wave = Math.sin(x * 24) * 0.008 + Math.cos(z * 19 + x * 8) * 0.006;
    const droop = Math.max(0, Math.abs(x) / (w / 2) - 0.7) * 0.008;
    pos.setY(i, 0.016 + wave - droop);
  }
  g.computeVertexNormals();
  return g;
}

function construyeMesaAmasar(g, est, obm, m, mods) {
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

  // Tablero grueso de haya clara gastada con harina en la veta y cortes
  caja(mw, 0.08, md, obm.maderaMesa, mx, mh - 0.04, mz);
  caja(mw - 0.14, 0.12, md - 0.14, obm.maderaHaya, mx, mh - 0.14, mz);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    caja(0.09, mh - 0.08, 0.09, obm.maderaHaya, mx + sx * (mw / 2 - 0.11), (mh - 0.08) / 2, mz + sz * (md / 2 - 0.11));
  }
  caja(mw - 0.24, 0.038, md - 0.24, obm.maderaHaya, mx, 0.22, mz);
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(mw + 0.45, md + 0.42), m.sombraContacto);
  sh.rotation.x = -Math.PI / 2; sh.position.set(mx, 0.004, mz); est.add(sh);

  // Banetones en la balda inferior con masa orgánica
  for (const bx of [0.34, 0.68]) {
    cil(0.14, 0.11, 0.11, 12, m.mimbre, mx + bx, 0.295, mz + 0.06);
    const dB = new THREE.Mesh(geoMasaPesada(0.115, bx * 17), obm.masaCruda);
    dB.position.set(mx + bx, 0.355, mz + 0.06); est.add(dB);
  }

  // Harina espolvoreada orgánica sobre el tablero
  const hTab = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 0.82), m.harinaSuelo);
  hTab.rotation.x = -Math.PI / 2; hTab.position.set(mx - 0.10, mh + 0.003, mz);
  est.add(hTab);

  // 3 bolas de masa fermentada con peso real y sombra de contacto
  for (const [dx, dz, s, sem] of [[-0.62, -0.14, 1.0, 1.2], [-0.32, 0.18, 0.88, 3.7], [-0.12, -0.20, 0.94, 6.1]]) {
    const b = new THREE.Mesh(geoMasaPesada(0.125 * s, sem), obm.masaCruda);
    b.position.set(mx + dx, mh + 0.029 * s, mz + dz);
    b.castShadow = false; est.add(b);
    const sb = new THREE.Mesh(new THREE.PlaneGeometry(0.32 * s, 0.30 * s), m.sombraContacto);
    sb.rotation.x = -Math.PI / 2; sb.position.set(mx + dx, mh + 0.004, mz + dz); est.add(sb);
  }

  // Lámina irregular de masa estirada
  const dEst = new THREE.Mesh(geoMasaPesada(0.21, 9.4), obm.masaCruda);
  dEst.scale.set(1.22, 0.18, 0.90); dEst.position.set(mx + 0.26, mh + 0.012, mz + 0.08);
  est.add(dEst);

  // Rodillo real (rodillo.glb)
  if (mods.rodillo) {
    mods.rodillo.position.set(mx + 0.28, mh, mz - 0.04);
    mods.rodillo.rotation.y = 0.48;
    mods.rodillo.userData.noMerge = true;
    g.add(mods.rodillo);
  }

  // Cuenco de madera real (cuenco_madera.glb) lleno de masa subida
  if (mods.cuenco) {
    mods.cuenco.position.set(mx + 0.72, mh, mz - 0.18);
    mods.cuenco.userData.noMerge = true;
    g.add(mods.cuenco);
  }
  const mCu = new THREE.Mesh(geoMasaPesada(0.082, 11.3), obm.masaCruda);
  mCu.scale.set(1.0, 0.65, 1.0);
  mCu.position.set(mx + 0.72, mh + 0.024, mz - 0.18); est.add(mCu);

  // Rasqueta metálica con mango de madera
  caja(0.14, 0.004, 0.09, m.acero || m.bandeja, mx + 0.02, mh + 0.004, mz + 0.28).rotation.y = -0.35;
  cil(0.012, 0.012, 0.13, 8, obm.maderaPala, mx + 0.03, mh + 0.012, mz + 0.25).rotation.z = Math.PI / 2 - 0.35;

  // Tamiz metálico con aro hueco mate (sin reflejo azulado) y malla fina real
  const tx = mx - 0.84, tz = mz + 0.22;
  const aro = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.055, 20, 1, true), obm.aroTamiz);
  aro.position.set(tx, mh + 0.028, tz); aro.userData.noMerge = true; g.add(aro);
  const malla = new THREE.Mesh(new THREE.CircleGeometry(0.093, 20), obm.mallaTamiz);
  malla.rotation.x = -Math.PI / 2; malla.position.set(tx, mh + 0.016, tz);
  malla.userData.noMerge = true; g.add(malla);

  // Paño de lino doblado con pliegues suaves (2 capas)
  const pInf = new THREE.Mesh(geoPanoPlegado(0.30, 0.22), obm.panoLino);
  pInf.position.set(mx + 0.74, mh - 0.002, mz + 0.22); pInf.rotation.y = 0.20;
  est.add(pInf);
  const pSup = new THREE.Mesh(geoPanoPlegado(0.24, 0.18), obm.panoLino);
  pSup.position.set(mx + 0.73, mh + 0.012, mz + 0.21); pSup.rotation.y = 0.32;
  est.add(pSup);

  // Lámpara baja sobre la mesa de amasar
  cil(0.008, 0.008, 0.92, 6, m.hierro, mx, ALTO_PA - 0.46, mz);
  cil(0.032, 0.038, 0.08, 10, m.laton, mx, ALTO_PA - 0.93, mz);
  const camp = new THREE.Mesh(new THREE.ConeGeometry(0.21, 0.14, 18, 1, true), m.pantalla);
  camp.position.set(mx, ALTO_PA - 1.02, mz); est.add(camp);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.044, 10, 8), m.bombilla);
  bulb.position.set(mx, ALTO_PA - 1.03, mz); est.add(bulb);
  return { x: mx, y: ALTO_PA - 1.15, z: mz, r };
}

const rotuloSalida = () => canvasTex(512, 122, (g, W, H) => { g.fillStyle = '#1f4a35'; g.fillRect(0, 0, W, H); g.strokeStyle = '#c9a24a'; g.lineWidth = 5; g.strokeRect(9, 9, W - 18, H - 18); g.fillStyle = '#f0dca0'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = 'bold 62px Georgia, serif'; g.fillText('A LA TIENDA', W / 2, H / 2 + 4); });

async function construyeObradorPA(g, m) {
  const obm = materialesObrador();
  const est = new THREE.Group();
  g.add(est);

  // Cargar modelos CC-BY de obrador y hogaza escaneada en paralelo
  const [pilaNicho, pilaPared, lenaBoca, rodillo, cuenco, hogaza, s1, s2, s3] = await Promise.all([
    cargaPropOB('pila_troncos.glb', 1.08),
    cargaPropOB('pila_troncos.glb', 1.18),
    cargaPropOB('lena_partida.glb', 0.42),
    cargaPropOB('rodillo.glb', 0.44),
    cargaPropOB('cuenco_madera.glb', 0.42),
    cargaPropOB('hogaza_therendercode.glb', 0.26),
    cargaPropOB('saco_arpillera.glb', 0.62),
    cargaPropOB('saco_arpillera.glb', 0.56),
    cargaPropOB('saco_arpillera.glb', 0.54),
  ]);

  const cz = (OB_Z0_PA + OB_Z1_PA) / 2;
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
  // la pared de atrás, con la puerta de la trastienda entre el horno y los troncos
  const T = PUERTA_TR_PA, cT = (T.x0 + T.x1) / 2, zN = OB_Z0_PA + 0.04; ponPared(T.x0 - X0_PA, (X0_PA + T.x0) / 2, zN, 0); ponPared(X1_PA - T.x1, (T.x1 + X1_PA) / 2, zN, 0);
  const dinT = new THREE.Mesh(planoUV(1, ALTO_PA - T.h, 1.40, 1.40), m.yeso); dinT.position.set(cT, (T.h + ALTO_PA) / 2, zN); est.add(dinT);
  const hojaTR = new THREE.Group(); hojaTR.position.set(T.x0 + 0.03, 0, OB_Z0_PA); g.add(hojaTR); // se ve también desde la trastienda: index.js la cuelga aparte
  for (const [w, h, d, x, y, mat] of [[0.94, T.h - 0.02, 0.05, 0.47, T.h / 2, m.verde], [0.70, 0.75, 0.07, 0.47, 0.55, m.madera], [0.70, 0.75, 0.07, 0.47, 1.50, m.madera], [0.05, 0.05, 0.16, 0.86, 1.02, m.laton]]) { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); o.position.set(x, y, 0); hojaTR.add(o); }
  // la pared de la tienda, con el hueco de la puerta: marco por este lado y rótulo de salida
  const { x0: p0, x1: p1, h: pH } = PUERTA_OB_PA, zS = OB_Z1_PA - 0.04;
  ponPared(p0 - X0_PA, (X0_PA + p0) / 2, zS, Math.PI); ponPared(X1_PA - p1, (p1 + X1_PA) / 2, zS, Math.PI);
  const dintel = new THREE.Mesh(planoUV(p1 - p0, ALTO_PA - pH, 1.40, 1.40), m.yeso); dintel.position.set((p0 + p1) / 2, (pH + ALTO_PA) / 2, zS); dintel.rotation.y = Math.PI; est.add(dintel);
  const madera = (w, h, d, x, y, z, mat) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat || m.madera); o.position.set(x, y, z); est.add(o); };
  for (const x of [p0 - 0.05, p1 + 0.05]) madera(0.13, pH + 0.12, 0.20, x, (pH + 0.12) / 2, OB_Z1_PA - 0.02);
  madera(p1 - p0 + 0.26, 0.13, 0.20, (p0 + p1) / 2, pH + 0.06, OB_Z1_PA - 0.02); madera(p1 - p0, 0.02, 0.22, (p0 + p1) / 2, 0.01, OB_Z1_PA, m.laton);
  madera(0.94, 0.27, 0.03, (p0 + p1) / 2, pH + 0.33, zS - 0.02, m.verde);
  const rs = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 0.21), new THREE.MeshStandardMaterial({ map: rotuloSalida(), roughness: 0.7 })); rs.position.set((p0 + p1) / 2, pH + 0.33, zS - 0.038); rs.rotation.y = Math.PI; est.add(rs);
  ponPared(OB_FONDO_PA, X0_PA + 0.04, cz, Math.PI / 2);
  ponPared(OB_FONDO_PA, X1_PA - 0.04, cz, -Math.PI / 2);

  for (const bz of [-4.2, -6.4]) {
    const viga = new THREE.Mesh(new THREE.BoxGeometry(ANCHO_PA + 0.16, 0.18, 0.20), m.viga);
    viga.position.set(0, ALTO_PA - 0.09, bz); est.add(viga);
  }

  // Harina derramada junto a la mesa
  const hs = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.3), m.harinaSuelo);
  hs.rotation.x = -Math.PI / 2; hs.position.set(0.65, 0.005, -4.90);
  hs.userData.noMerge = true; g.add(hs);

  // Pila de troncos contra la pared derecha del fondo
  if (pilaPared) {
    pilaPared.position.set(1.88, 0.0, -7.25);
    pilaPared.rotation.y = -Math.PI / 2;
    pilaPared.userData.noMerge = true;
    g.add(pilaPared);
  }

  // Tres sacos de arpillera apoyados entre sí (no en fila)
  const sacos = [[s1, 2.34, -3.30, 0.35, -0.08], [s2, 2.36, -3.86, -0.58, -0.10], [s3, 2.02, -3.24, 1.12, 0.06]];
  for (const [s, sx, sz, ry, rz] of sacos) {
    if (!s) continue;
    s.position.set(sx, 0.0, sz); s.rotation.set(0, ry, rz);
    s.userData.noMerge = true; g.add(s);
  }

  const horno = construyeHornoPA(g, est, obm, m, { pilaNicho, lenaBoca, hogaza });
  construyeMesaAmasar(g, est, obm, m, { rodillo, cuenco });

  const mergeInfo = fusionaEstaticos(est);
  est.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });

  return { horno, hojaTR, mergeInfo };
}

function pasoObradorPA(ob, t) {
  if (!ob || !ob.horno) return;
  pasoFuegoHorno(ob.horno, t);
}

export { FOCOS_OB, construyeObradorPA, pasoObradorPA };
