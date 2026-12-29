/* Fuego vivo del horno de leña: lecho de brasas con volumen y ceniza gris,
   carbones, dos troncos partidos ardiendo, llamas bajas animadas y resplandor en la solera. */
import { seeded } from '../../motor/gfx.js';

/** Crea un tronco partido a la mitad (corteza curva detrás, cara plana carbonizada). */
function geoTroncoPartido(radio, largo) {
  const s = new THREE.Shape();
  s.absarc(0, 0, radio, 0, Math.PI, false);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: largo, bevelEnabled: false, curveSegments: 8 });
  g.translate(0, 0, -largo / 2);
  g.rotateY(Math.PI / 2);
  return g;
}

function construyeFuegoHorno(g, est, obm, hx, hy, hz) {
  const r = seeded(193240);
  const fx = hx - 0.06, fz = hz + 0.42;

  /* 1. Montículo de brasas con volumen (malla subdividida y desplazada) */
  const mGeo = new THREE.PlaneGeometry(0.86, 0.72, 18, 16);
  mGeo.rotateX(-Math.PI / 2);
  const pos = mGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i), pz = pos.getZ(i);
    const d = Math.hypot(px / 0.42, pz / 0.34);
    const hump = Math.max(0, 1 - d * d);
    const noise = (Math.sin(px * 27 + pz * 19) * 0.5 + 0.5) * 0.022;
    pos.setY(i, hump * 0.072 + hump * noise);
  }
  mGeo.computeVertexNormals();
  const monticulo = new THREE.Mesh(mGeo, obm.brasas);
  monticulo.position.set(fx, hy + 0.002, fz);
  monticulo.castShadow = false; monticulo.receiveShadow = false;
  monticulo.userData.noMerge = true;
  g.add(monticulo);

  /* 2. Carbones pequeños y ceniza gris medio, medio hundidos entre las grietas */
  const carbGeo = new THREE.IcosahedronGeometry(0.015, 0);
  for (let i = 0; i < 48; i++) {
    const ang = r() * Math.PI * 2;
    const rad = Math.pow(r(), 0.72) * 0.36;
    const cx = fx + Math.cos(ang) * rad;
    const cz = fz + Math.sin(ang) * rad * 0.80;
    const esCeniza = rad > 0.17 && r() > 0.30;
    const c = new THREE.Mesh(carbGeo, esCeniza ? obm.ceniza : obm.carbon);
    const sc = 0.65 + r() * 0.85;
    c.scale.set(sc * (0.9 + r() * 0.5), sc * 0.38, sc * (0.9 + r() * 0.5));
    c.position.set(cx, hy + 0.006 + Math.max(0, 1 - (rad / 0.38) ** 2) * 0.056, cz);
    c.rotation.set(r() * 3, r() * 3, r() * 3);
    c.castShadow = false; c.receiveShadow = false;
    est.add(c);
  }

  /* 3. Dos troncos partidos ardiendo cruzados sobre el lecho */
  const tGeo1 = geoTroncoPartido(0.044, 0.42);
  const t1 = new THREE.Mesh(tGeo1, obm.lenaQuemada);
  t1.position.set(fx - 0.05, hy + 0.068, fz - 0.02);
  t1.rotation.set(-0.35, 0.48, 0.14);
  t1.castShadow = false; est.add(t1);

  const tGeo2 = geoTroncoPartido(0.038, 0.36);
  const t2 = new THREE.Mesh(tGeo2, obm.lenaQuemada);
  t2.position.set(fx + 0.07, hy + 0.074, fz + 0.01);
  t2.rotation.set(0.32, -0.62, -0.18);
  t2.castShadow = false; est.add(t2);

  /* 4. Llamas bajas en capas (se animan en pasoFuegoHorno) */
  const llamas = [];
  const fGeo = new THREE.PlaneGeometry(0.16, 0.24, 1, 2);
  fGeo.translate(0, 0.12, 0);
  const defs = [
    [-0.10, 0.06, -0.02, 0.95, 1.15, 0.12],
    [-0.02, 0.07, -0.04, 1.15, 1.38, -0.15],
    [0.06,  0.07,  0.01, 1.05, 1.24, 0.28],
    [0.12,  0.06, -0.03, 0.80, 0.96, -0.35],
    [-0.05, 0.06,  0.04, 0.88, 1.08, 0.55],
    [0.02,  0.08,  0.02, 0.92, 1.18, -0.68],
    [0.00,  0.06, -0.01, 1.08, 1.32, 1.18],
  ];
  for (let i = 0; i < defs.length; i++) {
    const [ox, oy, oz, sx, sy, ry] = defs[i];
    const fl = new THREE.Mesh(fGeo, obm.llama.clone());
    fl.position.set(fx + ox, hy + oy, fz + oz);
    fl.rotation.y = ry;
    fl.scale.set(sx, sy, 1);
    fl.userData.noMerge = true;
    fl.userData.base = { sx, sy, phase: i * 1.17 };
    g.add(fl);
    llamas.push(fl);
  }

  /* 5. Resplandor cálido sobre la solera y hacia el arco interior */
  const glowSuelo = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 0.92), obm.resplandor.clone());
  glowSuelo.rotation.x = -Math.PI / 2;
  glowSuelo.position.set(fx + 0.02, hy + 0.005, fz + 0.34);
  glowSuelo.userData.noMerge = true;
  g.add(glowSuelo);

  const glowArco = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.68), obm.resplandor.clone());
  glowArco.position.set(fx, hy + 0.30, hz + 0.72);
  glowArco.material.opacity = 0.24;
  glowArco.userData.noMerge = true;
  g.add(glowArco);

  const focoFuego = { x: hx - 0.02, y: hy + 0.30, z: hz + 0.86, c: '#ff6a18', i: 2.85, al: 6.4 };
  return { focoFuego, baseFuego: 2.85, monticulo, llamas, glowSuelo, glowArco };
}

function pasoFuegoHorno(f, t) {
  if (!f || !f.focoFuego) return;
  const flick = 1.0 + Math.sin(t * 7.3) * 0.13 + Math.sin(t * 17.1) * 0.08 + Math.sin(t * 29.4) * 0.04;
  f.focoFuego.i = f.baseFuego * flick;
  if (f.monticulo && f.monticulo.material) {
    f.monticulo.material.emissiveIntensity = 1.48 * (0.92 + flick * 0.12);
  }
  if (f.glowSuelo) f.glowSuelo.material.opacity = 0.44 * flick;
  if (f.glowArco) f.glowArco.material.opacity = 0.20 * flick;
  if (f.llamas) {
    for (const fl of f.llamas) {
      const { sx, sy, phase } = fl.userData.base;
      const w = 1.0 + Math.sin(t * 9.5 + phase) * 0.16 + Math.sin(t * 19.2 + phase * 1.7) * 0.09;
      fl.scale.set(sx * (0.94 + Math.sin(t * 6.8 + phase) * 0.08), sy * w, 1);
      fl.rotation.z = Math.sin(t * 5.4 + phase) * 0.10;
      fl.material.opacity = 0.78 + Math.sin(t * 11.3 + phase) * 0.14;
    }
  }
}

export { construyeFuegoHorno, pasoFuegoHorno };
