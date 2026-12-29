/* Horno de leña de «La Miga Eterna» (reconstrucción de detalle):
   Muro continuo con hilada alineada en las esquinas, arco de 15 dovelas en cuña
   con mortero y cantos gastados, bóveda curva tiznada, losa de piedra gastada y fuego vivo. */
import { seeded } from '../../motor/gfx.js';
import { construyeFuegoHorno } from './horno_fuego.js';

/** Proyecta UVs continuas a escala real (4×12 ladrillos = 1,00×0,96 m) desde el origen del horno. */
function uvMundoLadrillo(geo, hx, hz, tileW = 1.0, tileH = 0.96) {
  const g = geo.index ? geo.toNonIndexed() : geo;
  g.computeVertexNormals();
  const pos = g.attributes.position, nor = g.attributes.normal;
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const ax = Math.abs(nor.getX(i)), ay = Math.abs(nor.getY(i));
    if (ay > 0.5) { uv[i * 2] = (x - hx) / tileW; uv[i * 2 + 1] = (z - hz) / tileH; }
    else if (ax > 0.5) { uv[i * 2] = (z - hz) / tileW; uv[i * 2 + 1] = y / tileH; }
    else { uv[i * 2] = (x - hx) / tileW; uv[i * 2 + 1] = y / tileH; }
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return g;
}

/** Pinta hollín y desgaste por vértice en coordenadas de mundo (sin bandas repetidas). */
function pintaHollinVertice(g, hx, hz, esDovela = false, semilla = 1) {
  const r = seeded(semilla);
  const pos = g.attributes.position;
  const col = new Float32Array(pos.count * 3);
  const jTint = esDovela ? 0.78 + r() * 0.28 : 1.0;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    let shade = 1.0;
    // Hollín subiendo desde la boca hacia la campana
    if (y > 1.25 && z > hz + 0.50) {
      const dx = Math.abs(x - hx);
      const dy = Math.max(0, y - 1.38);
      const plume = Math.exp(-(dx * dx) / 0.22) * Math.min(1, dy / 0.55);
      shade *= 1.0 - plume * 0.52;
    }
    // Leve oscurecimiento en el zócalo junto al suelo
    if (y < 0.28) shade *= 0.68 + (y / 0.28) * 0.32;
    // Dovela más oscura en el intradós / parte superior
    if (esDovela) {
      const t = Math.max(0, Math.min(1, (y - 1.05) / 0.55));
      shade *= jTint * (0.94 - t * 0.28);
    }
    col[i * 3] = shade;
    col[i * 3 + 1] = shade * 0.96;
    col[i * 3 + 2] = shade * 0.93;
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
}

/** Losa de piedra caliza con cantos desgastados y ligeras muescas en el labio frontal. */
function geoLosaGastada(w, h, d, seed = 193250) {
  const g = new THREE.BoxGeometry(w, h, d, 24, 4, 18).toNonIndexed();
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const nx = Math.abs(x) / (w / 2), nz = Math.abs(z) / (d / 2), ny = y / (h / 2);
    // Chaflán redondeado y desgaste orgánico en el labio frontal/lateral
    const edge = Math.max(0, Math.max(nx, nz) - 0.88) / 0.12;
    if (edge > 0) {
      const chip = Math.sin(x * 19 + seed) * 0.006 + Math.sin(x * 47 + z * 31) * 0.003;
      const drop = edge * edge * 0.012 * (ny > 0 ? 1 : 0.4);
      y -= drop - (ny > 0 ? chip * edge : 0);
      if (nz > 0.92) z += Math.sin(x * 14 + seed * 0.3) * 0.008;
      if (nx > 0.92) x += Math.sin(z * 16 + seed * 0.7) * 0.006;
    }
    // Hundimiento muy leve en el centro del apoyo de la pala
    if (ny > 0.2 && z > 0.2) {
      const sag = Math.exp(-(x * x) / 0.25) * 0.005;
      y -= sag;
    }
    pos.setXYZ(i, x, y, z);
  }
  g.computeVertexNormals();
  return g;
}

/** Construye una dovela en cuña biselada con cantos ligeramente rotos. */
function geoDovela(rIn, rOut, a0, a1, prof, seed) {
  const r = seeded(seed);
  const gap = 0.016; // espacio para la junta de mortero visible
  const b0 = a0 + gap, b1 = a1 - gap;
  const s = new THREE.Shape();
  s.moveTo(Math.cos(b0) * rIn, Math.sin(b0) * rIn * 0.88);
  s.lineTo(Math.cos(b0) * rOut, Math.sin(b0) * rOut * 0.90);
  s.lineTo(Math.cos(b1) * rOut, Math.sin(b1) * rOut * 0.90);
  s.lineTo(Math.cos(b1) * rIn, Math.sin(b1) * rIn * 0.88);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, {
    depth: prof, bevelEnabled: true, bevelThickness: 0.005, bevelSize: 0.004, bevelSegments: 1,
  });
  // Desgaste irregular de ladrillo a mano
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const jitter = (r() - 0.5) * 0.005;
    pos.setXYZ(i, pos.getX(i) + jitter, pos.getY(i) + jitter * 0.7, pos.getZ(i) + (r() - 0.5) * 0.006);
  }
  g.computeVertexNormals();
  return g;
}

function construyeHornoPA(g, est, obm, m) {
  const r = seeded(193105);
  const hx = -1.25, hz = -6.75; // Esquina fondo izquierda del obrador, boca mirando +Z
  const archR = 0.45, archOut = 0.61, archY = 1.12;

  const ponMuro = (geo, mat, sem = 1) => {
    const uvG = uvMundoLadrillo(geo, hx, hz);
    pintaHollinVertice(uvG, hx, hz, false, sem);
    const o = new THREE.Mesh(uvG, mat);
    o.castShadow = false; o.receiveShadow = false;
    o.userData.noMerge = true;
    g.add(o); return o;
  };
  const cil = (r0, r1, h, seg, mat, x, y, z) => {
    const o = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), mat);
    o.position.set(x, y, z); o.castShadow = false; o.receiveShadow = false;
    est.add(o); return o;
  };

  /* 1. Basamento continuo con leñera en arco (una sola fachada, hilada continua) */
  const bW = 2.42, bH = 0.90, bD = 1.94;
  const bShape = new THREE.Shape();
  bShape.moveTo(-bW / 2, 0); bShape.lineTo(bW / 2, 0);
  bShape.lineTo(bW / 2, bH); bShape.lineTo(-bW / 2, bH);
  bShape.closePath();
  const nHole = new THREE.Path();
  nHole.moveTo(-0.74, 0); nHole.lineTo(-0.74, 0.42);
  nHole.absellipse(0, 0.42, 0.74, 0.34, Math.PI, 0, true, 0);
  nHole.lineTo(0.74, 0); nHole.closePath();
  bShape.holes.push(nHole);
  const baseGeo = new THREE.ExtrudeGeometry(bShape, { depth: bD, bevelEnabled: false, curveSegments: 20 });
  baseGeo.translate(hx, 0, hz - bD / 2);
  ponMuro(baseGeo, obm.ladrillo, 10);

  // Fondo oscuro interior de la leñera
  const fLen = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.78, 0.12), obm.mortero);
  fLen.position.set(hx, 0.39, hz - 0.52); est.add(fLen);

  // ~18 troncos de leña apilados dentro del hueco inferior
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 6; i++) {
      const lx = hx - 0.52 + i * 0.21 + (row % 2) * 0.04 + (r() - 0.5) * 0.03;
      const ly = 0.08 + row * 0.13;
      const lz = hz + 0.18 + (r() - 0.5) * 0.16;
      const len = 0.68 + r() * 0.18, rad = 0.048 + r() * 0.016;
      const log = cil(rad, rad * 0.90, len, 7, obm.lenaCorteza, lx, ly, lz);
      log.rotation.x = Math.PI / 2 + (r() - 0.5) * 0.08;
      log.rotation.z = (r() - 0.5) * 0.08;
      const end = cil(rad * 0.86, rad * 0.86, 0.015, 7, obm.lenaCorte, lx, ly, lz + len / 2);
      end.rotation.x = Math.PI / 2;
    }
  }

  /* 2. Solera de piedra caliza gastada con canto irregular */
  const solGeo = geoLosaGastada(2.58, 0.12, 2.30);
  const solera = new THREE.Mesh(solGeo, obm.piedra);
  solera.position.set(hx, 0.96, hz + 0.16);
  solera.castShadow = false; solera.receiveShadow = false;
  est.add(solera);
  const shH = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 2.7), m.sombraContacto);
  shH.rotation.x = -Math.PI / 2; shH.position.set(hx, 0.004, hz + 0.12); est.add(shH);

  /* 3. Cuerpo superior continuo (ExtrudeGeometry con hueco de boca integrado, 0 cortes) */
  const uW = 2.42, uH = 1.24, uD = 1.66, uZFront = hz + 0.86;
  const uShape = new THREE.Shape();
  uShape.moveTo(-uW / 2, 0); uShape.lineTo(uW / 2, 0);
  uShape.lineTo(uW / 2, uH); uShape.lineTo(-uW / 2, uH);
  uShape.closePath();
  const mouth = new THREE.Path();
  mouth.moveTo(-archR, 0); mouth.lineTo(-archR, 0.10);
  mouth.absarc(0, 0.10, archR, Math.PI, 0, true);
  mouth.lineTo(archR, 0); mouth.closePath();
  uShape.holes.push(mouth);
  const bodyGeo = new THREE.ExtrudeGeometry(uShape, { depth: uD, bevelEnabled: false, curveSegments: 22 });
  bodyGeo.translate(hx, 1.02, uZFront - uD);
  ponMuro(bodyGeo, obm.ladrillo, 20);

  /* 4. Bóveda de cañón interior tiznada + fondo cerrado de ladrillo oscuro (cero huecos a la pared) */
  const tGeo = new THREE.CylinderGeometry(archR - 0.022, archR - 0.022, uD - 0.08, 22, 1, true, 0, Math.PI);
  tGeo.rotateZ(-Math.PI / 2);
  tGeo.rotateY(Math.PI / 2);
  const tUv = tGeo.attributes.uv;
  for (let i = 0; i < tUv.count; i++) {
    tUv.setXY(i, tUv.getY(i) * 1.5, tUv.getX(i) * 1.2);
  }
  const tunnel = new THREE.Mesh(tGeo, obm.bovedaInterior);
  tunnel.position.set(hx, 1.12, uZFront - uD / 2 - 0.02);
  tunnel.castShadow = false; est.add(tunnel);

  // Fondo cerrado de ladrillo refractario ennegrecido dentro del horno
  const backMat = obm.bovedaInterior.clone();
  backMat.side = THREE.FrontSide;
  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(archR * 2.2, archR * 1.8), backMat);
  backWall.position.set(hx, 1.28, uZFront - uD + 0.12);
  backWall.castShadow = false; est.add(backWall);

  /* 5. Arco de 15 dovelas en cuña con mortero hundido y cantos desgastados */
  const morShape = new THREE.Shape();
  morShape.absarc(0, 0, archOut - 0.01, 0, Math.PI, false);
  morShape.lineTo(-archR - 0.005, 0);
  morShape.absarc(0, 0, archR + 0.005, Math.PI, 0, true);
  morShape.closePath();
  const morGeo = new THREE.ExtrudeGeometry(morShape, { depth: 0.24, bevelEnabled: false, curveSegments: 22 });
  morGeo.scale(1, 0.89, 1);
  morGeo.translate(hx, archY, uZFront - 0.03);
  const morRing = new THREE.Mesh(morGeo, obm.mortero);
  morRing.castShadow = false; est.add(morRing);

  const nDov = 15;
  for (let i = 0; i < nDov; i++) {
    const a0 = (i / nDov) * Math.PI, a1 = ((i + 1) / nDov) * Math.PI;
    const dGeo = geoDovela(archR, archOut, a0, a1, 0.26, 193300 + i * 17);
    dGeo.translate(hx, archY, uZFront - 0.02);
    uvMundoLadrillo(dGeo, hx, hz, 0.96, 0.92);
    pintaHollinVertice(dGeo, hx, hz, true, 193400 + i * 13);
    const dov = new THREE.Mesh(dGeo, obm.dovela);
    dov.castShadow = false; dov.receiveShadow = false;
    dov.userData.noMerge = true;
    g.add(dov);
  }
  // Dos sillares de arranque a ambos lados de la boca
  for (const sx of [-1, 1]) {
    const baseD = uvMundoLadrillo(new THREE.BoxGeometry(0.18, 0.14, 0.27).translate(hx + sx * (archR + 0.08), 1.07, uZFront + 0.10), hx, hz);
    pintaHollinVertice(baseD, hx, hz, true, 193500 + sx);
    const mBase = new THREE.Mesh(baseD, obm.dovela);
    mBase.castShadow = false; mBase.userData.noMerge = true; g.add(mBase);
  }

  // Hollín orgánico subiendo de la boca hacia la campana
  const soot = new THREE.Mesh(new THREE.PlaneGeometry(1.24, 1.05), obm.hollin);
  soot.position.set(hx, 1.80, uZFront + 0.012); est.add(soot);

  /* 6. Campana metálica de tiro + chimenea al techo */
  const campana = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.68, 0.50, 4), obm.hierroForja);
  campana.rotation.y = Math.PI / 4;
  campana.position.set(hx, 2.48, uZFront - 0.12);
  campana.castShadow = false; est.add(campana);
  cil(0.19, 0.21, 0.72, 10, obm.hierroForja, hx, 3.04, uZFront - 0.12);

  /* 7. Fuego vivo dentro de la boca (brasas con volumen, ceniza, carbones, troncos y llamas) */
  const fuego = construyeFuegoHorno(g, est, obm, hx, 1.02, hz);

  /* 8. Puerta de hierro forjado abierta a la derecha */
  const doorG = new THREE.Group();
  doorG.position.set(hx + archR + 0.16, 1.02, uZFront + 0.05);
  doorG.rotation.y = 0.92;
  const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.46, 0.032), obm.hierroForja);
  doorLeaf.position.set(0.27, 0.23, 0); doorLeaf.castShadow = false; doorG.add(doorLeaf);
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.16, 8), m.madera);
  handle.position.set(0.45, 0.23, 0.045); doorG.add(handle);
  est.add(doorG);

  /* 9. Pala de panadero entrando a la boca con hogaza apoyada sobre la pala */
  const pala = new THREE.Group();
  pala.position.set(hx + 0.12, 1.045, hz + 1.24);
  pala.rotation.y = -0.10;
  const paddle = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.018, 0.42), obm.maderaPala);
  paddle.position.set(0, 0, -0.35); paddle.castShadow = false; pala.add(paddle);
  const mango = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.022, 1.65, 8), obm.maderaPala);
  mango.rotation.x = Math.PI / 2; mango.position.set(0, 0, 0.65); mango.castShadow = false; pala.add(mango);
  const loaf = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 8), obm.panHorno);
  loaf.scale.set(1.05, 0.44, 0.92); loaf.position.set(0, 0.056, -0.34); loaf.castShadow = false; pala.add(loaf);
  est.add(pala);

  // Segunda pala apoyada junto al flanco derecho
  const pala2 = new THREE.Group();
  pala2.position.set(hx + 1.38, 0.88, hz + 0.95);
  pala2.rotation.z = -0.12;
  const pad2 = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.018, 0.36), obm.maderaPala);
  pad2.rotation.x = Math.PI / 2; pad2.position.set(0, 0.88, 0); pala2.add(pad2);
  const man2 = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.020, 1.76, 8), obm.maderaPala);
  man2.position.set(0, 0.0, 0); pala2.add(man2);
  est.add(pala2);

  return fuego;
}

export { construyeHornoPA };
