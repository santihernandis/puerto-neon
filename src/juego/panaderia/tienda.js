/* La Miga Eterna (1931) — Tienda (mostrador, vitrina curva, objetos, luz y colisiones). */
import { seeded } from '../../motor/gfx.js';
import {
  ALTO_PA, ESTANTE_PA, MOSTRADOR_PA, OX_PA, VITRINA_PA, Z0_PA, Z1_PA,
} from './plano.js';
import { cajaUV, fusionaEstaticos } from './lote.js';
import { MOD_BASE, cargaGLB } from './glb.js';
import { cargaCatalogoPan, creaInstanciasPan, generaColocacionesPan } from './pan_instancias.js';
import { construyeArqPA } from './tienda_arq.js';

async function colocaGLB(parent, file, opts) {
  try {
    const grp = await cargaGLB(MOD_BASE + file, { envMapIntensity: opts.env || 0.85 });
    grp.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(grp);
    const size = box.getSize(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z, 0.001);
    grp.scale.setScalar((opts.scaleTo || 0.3) / maxDim);
    grp.updateMatrixWorld(true);
    const box2 = new THREE.Box3().setFromObject(grp);
    const center = box2.getCenter(new THREE.Vector3());
    const target = opts.ry ? new THREE.Group() : grp;
    if (opts.ry) {
      target.position.set(opts.x || 0, opts.y || 0, opts.z || 0);
      grp.position.set(-center.x, -box2.min.y, -center.z);
      target.rotation.y = opts.ry;
      target.add(grp);
    } else {
      grp.position.set((opts.x || 0) - center.x, (opts.y || 0) - box2.min.y, (opts.z || 0) - center.z);
    }
    target.traverse(o => {
      if (o.isMesh) {
        o.castShadow = false;
        o.receiveShadow = false;
        if (opts.noMerge) o.userData.noMerge = true;
      }
    });
    parent.add(target);
    return target;
  } catch (err) {
    console.warn('No se pudo cargar prop GLB:', file, err);
    return null;
  }
}

function creaVitrinaCurvaGeo(vw, zBack, zFront, yBot, yKnee, yTop, segs = 18) {
  const geo = new THREE.BufferGeometry();
  const pos = [], uv = [], idx = [];
  for (let i = 0; i <= segs; i++) {
    const t = i / segs, mt = 1 - t;
    const z = mt * mt * zBack + 2 * mt * t * (zFront + 0.02) + t * t * zFront;
    const y = mt * mt * yTop + 2 * mt * t * yTop + t * t * yKnee;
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

function creaCostadoCurvoShape(zBack, zFront, yBot, yKnee, yTop) {
  const sh = new THREE.Shape();
  sh.moveTo(zBack, yBot);
  sh.lineTo(zFront, yBot);
  sh.lineTo(zFront, yKnee);
  sh.quadraticCurveTo(zFront + 0.02, yTop, zBack, yTop);
  sh.closePath();
  return sh;
}

function cajasColisionPA() {
  const c = (x0, x1, z0, z1, h) => ({ x0: OX_PA + x0, x1: OX_PA + x1, z0, z1, h });
  return [
    // Mostrador + vitrina (deja paso >= 0,8 m entre mostrador y estantería/escaparate)
    c(MOSTRADOR_PA.x0, MOSTRADOR_PA.x1, MOSTRADOR_PA.z0, MOSTRADOR_PA.z1 + 0.04, 1.55),
    // Estantería oeste
    c(ESTANTE_PA.x0, ESTANTE_PA.x1 + 0.04, ESTANTE_PA.z0, ESTANTE_PA.z1, ESTANTE_PA.h),
    // Peana escaparate sur
    c(-2.60, -0.72, Z1_PA - 0.63, Z1_PA, 0.90),
    // Cestas de mimbre y saco de harina
    c(-1.70, -1.22, -0.70, -0.22, 0.62),
    c(-2.08, -1.62, 0.12, 0.58, 0.58),
    c(1.96, 2.44, -1.64, -1.16, 0.60),
    c(1.90, 2.40, Z0_PA + 0.18, Z0_PA + 0.66, 0.52),
  ];
}

async function construyeTiendaPA(g, m) {
  const r = seeded(193102);
  const est = new THREE.Group();
  g.add(est);

  const caja = (w, h, d, mat, x, y, z, tileM) => {
    const o = new THREE.Mesh(tileM ? cajaUV(w, h, d, tileM) : new THREE.BoxGeometry(w, h, d), mat);
    o.position.set(x, y, z); o.castShadow = false; o.receiveShadow = false;
    est.add(o); return o;
  };
  const cil = (r0, r1, h, seg, mat, x, y, z) => {
    const o = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), mat);
    o.position.set(x, y, z); o.castShadow = false; o.receiveShadow = false;
    est.add(o); return o;
  };
  const sombra = (w, d, x, y, z) => {
    const s = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m.sombraContacto);
    s.rotation.x = -Math.PI / 2; s.position.set(x, y + 0.002, z);
    s.castShadow = false; s.receiveShadow = false;
    est.add(s); return s;
  };

  // Arquitectura (suelo, paredes 15×15, escaparate con cristalCalle, estantería, techo y lámparas)
  const lampsPos = construyeArqPA(g, est, m, { caja, cil, sombra });

  /* ---------- Mostrador verde botella + mármol continuo con canto redondeado ---------- */
  const mw = MOSTRADOR_PA.x1 - MOSTRADOR_PA.x0;
  const md = MOSTRADOR_PA.z1 - MOSTRADOR_PA.z0;
  const mx = (MOSTRADOR_PA.x0 + MOSTRADOR_PA.x1) / 2;
  const mz = (MOSTRADOR_PA.z0 + MOSTRADOR_PA.z1) / 2;
  const cy = MOSTRADOR_PA.h;

  caja(mw - 0.06, cy - 0.06, md - 0.06, m.verde, mx, (cy - 0.06) / 2, mz, 0.9);
  caja(mw - 0.04, 0.11, md - 0.04, m.negro, mx, 0.055, mz);
  sombra(mw + 0.28, md + 0.32, mx, 0.0, mz);
  const underCounter = new THREE.Mesh(new THREE.PlaneGeometry(mw + 0.42, 0.55), m.aoEsquina);
  underCounter.rotation.x = -Math.PI / 2; underCounter.position.set(mx, 0.004, MOSTRADOR_PA.z1 + 0.24);
  est.add(underCounter);

  caja(mw, 0.062, md + 0.06, m.marmol, mx, cy - 0.031, mz + 0.01);
  cil(0.031, 0.031, mw, 14, m.marmol, mx, cy - 0.031, MOSTRADOR_PA.z1 + 0.04).rotation.z = Math.PI / 2;
  caja(mw + 0.01, 0.018, 0.022, m.laton, mx, cy - 0.072, MOSTRADOR_PA.z1 + 0.032);

  /* ---------- Vitrina de cristal curvo real + bandejas con papel de horno mate ---------- */
  const vw = VITRINA_PA.x1 - VITRINA_PA.x0;
  const vx = (VITRINA_PA.x0 + VITRINA_PA.x1) / 2;
  const vz = (VITRINA_PA.z0 + VITRINA_PA.z1) / 2;
  const vy0 = VITRINA_PA.y0, vh = VITRINA_PA.h;
  const zBack = VITRINA_PA.z0 + 0.02, zFront = VITRINA_PA.z1;
  const yKnee = vy0 + vh * 0.42, yTop = vy0 + vh;

  caja(vw - 0.04, 0.014, zFront - zBack - 0.04, m.bandeja, vx, vy0 + 0.007, vz);
  caja(vw - 0.09, 0.006, zFront - zBack - 0.09, m.papelHorno, vx, vy0 + 0.017, vz);
  sombra(vw + 0.12, zFront - zBack + 0.12, vx, vy0, vz);

  const curvaMesh = new THREE.Mesh(creaVitrinaCurvaGeo(vw - 0.02, zBack, zFront, vy0, yKnee, yTop, 18), m.cristal);
  curvaMesh.position.x = vx; est.add(curvaMesh);
  caja(vw - 0.02, yKnee - vy0, 0.016, m.cristal, vx, vy0 + (yKnee - vy0) / 2, zFront);

  const sideShape = creaCostadoCurvoShape(zBack, zFront, vy0, yKnee, yTop);
  for (const sx of [VITRINA_PA.x0, VITRINA_PA.x1]) {
    const sg = new THREE.ShapeGeometry(sideShape);
    const p = sg.attributes.position;
    for (let i = 0; i < p.count; i++) p.setXYZ(i, sx, p.getY(i), p.getX(i));
    sg.computeVertexNormals();
    est.add(new THREE.Mesh(sg, m.cristal));
    caja(0.028, vh, 0.028, m.laton, sx, vy0 + vh / 2, zBack);
    caja(0.028, yKnee - vy0, 0.028, m.laton, sx, vy0 + (yKnee - vy0) / 2, zFront);
    const pts = [];
    for (let i = 0; i <= 14; i++) {
      const t = i / 14, mt = 1 - t;
      pts.push(new THREE.Vector3(sx, mt * mt * yTop + 2 * mt * t * yTop + t * t * yKnee, mt * mt * zBack + 2 * mt * t * (zFront + 0.02) + t * t * zFront));
    }
    est.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.013, 6, false), m.laton));
  }
  caja(vw + 0.02, 0.024, 0.024, m.laton, vx, yTop, zBack);
  caja(vw + 0.02, 0.022, 0.022, m.laton, vx, yKnee, zFront);
  caja(vw + 0.02, 0.022, 0.022, m.laton, vx, vy0 + 0.012, zFront);

  const vy1 = vy0 + 0.29;
  caja(vw - 0.06, 0.012, 0.44, m.bandeja, vx, vy1, vz - 0.06);
  caja(vw - 0.11, 0.006, 0.39, m.papelHorno, vx, vy1 + 0.009, vz - 0.06);

  /* ---------- Props del mostrador ---------- */
  const tx = 1.46, tz = -0.09;
  caja(0.16, 0.025, 0.14, m.hierro, tx, cy + 0.0125, tz);
  cil(0.082, 0.088, 0.20, 14, m.rojo, tx, cy + 0.125, tz);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.082, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), m.rojo);
  dome.position.set(tx, cy + 0.225, tz); est.add(dome);
  const trn = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.15), m.turno);
  trn.position.set(tx, cy + 0.13, tz + 0.088); est.add(trn);
  caja(0.06, 0.012, 0.025, m.negro, tx, cy + 0.045, tz + 0.085);
  sombra(0.24, 0.22, tx, cy, tz);

  caja(0.11, 0.055, 0.16, m.negro, 2.36, cy + 0.028, -0.14);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.09, 0.11), m.datafono);
  scr.rotation.x = -Math.PI / 2 + 0.28; scr.position.set(2.36, cy + 0.062, -0.14); est.add(scr);
  sombra(0.18, 0.22, 2.36, cy, -0.14);

  for (let i = 0; i < 6; i++) {
    caja(0.17, 0.0035, 0.24, m.papel, 2.04 + i * 0.003, cy + 0.002 + i * 0.0042, -0.16 + (i % 2) * 0.008).rotation.y = (i - 2.5) * 0.08;
  }
  const bx = 2.16, bz = -0.26, bw = 0.10, bd = 0.065, bh = 0.15;
  caja(bw, bh, 0.003, m.papel, bx, cy + bh / 2, bz - bd / 2);
  caja(bw, bh, 0.003, m.papel, bx, cy + bh / 2, bz + bd / 2);
  caja(0.003, bh, bd, m.papel, bx - bw / 2, cy + bh / 2, bz);
  caja(0.003, bh, bd, m.papel, bx + bw / 2, cy + bh / 2, bz);
  sombra(0.28, 0.34, 2.06, cy, -0.18);

  cil(0.042, 0.042, 0.068, 14, m.lino, 2.26, cy + 0.036, -0.44);
  cil(0.015, 0.015, 0.076, 10, m.madera, 2.26, cy + 0.039, -0.44);
  sombra(0.12, 0.12, 2.26, cy, -0.44);
  caja(0.26, 0.018, 0.19, m.lino, 1.88, cy + 0.009, -0.14, 0.35);

  const hMost = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.42), m.harina);
  hMost.rotation.x = -Math.PI / 2; hMost.position.set(1.86, cy + 0.004, -0.22);
  hMost.userData.noMerge = true; hMost.castShadow = false; g.add(hMost);
  for (let i = 0; i < 28; i++) {
    caja(0.009 + r() * 0.012, 0.007, 0.009 + r() * 0.012, m.miga, 1.56 + r() * 0.68, cy + 0.004, -0.28 + r() * 0.28).rotation.y = r() * Math.PI;
  }

  /* ---------- Héroes GLB y ~140 panes instanciados (sin proyectar sombras) ---------- */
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

  sombra(0.56, 0.48, 1.82, cy, -0.46); sombra(0.68, 0.42, 1.98, cy, -0.62);
  sombra(0.34, 0.30, 2.34, cy, -0.56); sombra(0.48, 0.34, 1.38, cy, -0.52);
  sombra(0.60, 0.60, -1.46, 0, -0.46); sombra(0.54, 0.54, -1.85, 0, 0.35); sombra(0.57, 0.57, 2.20, 0, -1.40);

  const panStats = creaInstanciasPan(catalogoPan, generaColocacionesPan({ ESTANTE_PA, VITRINA_PA, Z1_PA }));
  g.add(panStats.grupo);

  /* ---------- Luz simétrica (mismo yeso en pared izq y der) ---------- */
  g.add(new THREE.HemisphereLight(0xaec8e8, 0x3f2e1e, 0.32));
  const calle = new THREE.DirectionalLight(0xa8ccf4, 0.84);
  calle.position.set(0.0, 2.35, 5.2);
  g.add(calle);
  const calleFill = new THREE.PointLight(0x98c4f2, 0.48, 5.4, 1.7);
  calleFill.position.set(0.0, 1.85, 2.55);
  g.add(calleFill);
  for (const [lx, lz] of lampsPos) {
    const p = new THREE.PointLight(0xffc070, 1.25, 3.6, 2.0);
    p.position.set(lx, ALTO_PA - 0.85, lz);
    g.add(p);
  }

  const mergeInfo = fusionaEstaticos(est);
  // Sin castShadow en las mallas fusionadas: el pan/objetos no doblan el conteo en la pasada de sombra
  est.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });

  return {
    piezasPan: panStats.totalPiezas,
    panCalls: panStats.llamadas,
    mergeInfo,
    boxes: cajasColisionPA(),
    luces: g.children.filter(c => c.isLight),
  };
}

export { construyeTiendaPA };
