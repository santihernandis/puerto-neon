/* Materiales de «La Miga Eterna» — PBR CC0 en WebP (panaderia/tex/) + azulejo 15×15 y cenefa. */
import {
  creaAzulejo15, creaCenefa, creaMaderaVerde, creaMarmolContinuo,
  creaMimbre, creaPapelHorno, creaYesoEncalado,
} from './tex_pa.js';
import {
  creaAOEsquina, creaAORincon, creaAlfaHarina, creaDatafono,
  creaHarinaMancha, creaPizarra, creaRemedios, creaRotulo,
  creaSombraContacto, creaTurno,
} from './tex_pa2.js';

const TEX_BASE = new URL('../../../panaderia/tex/', import.meta.url).href;

function cargaTex(file, srgb, rx = 1, ry = 1) {
  const t = new THREE.TextureLoader().load(TEX_BASE + file);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.encoding = srgb ? THREE.sRGBEncoding : THREE.LinearEncoding;
  t.anisotropy = 4;
  return t;
}

/** Genera entorno PMREM interior coherente ( escaparate frío +Z, 3 lámparas cálidas). */
function creaEntornoPA(renderer) {
  if (!THREE.PMREMGenerator) return null;
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const env = new THREE.Scene();
  env.background = new THREE.Color(0x2c241d);

  const win = new THREE.Mesh(
    new THREE.PlaneGeometry(5.0, 2.2),
    new THREE.MeshBasicMaterial({ color: 0xaad0f5, side: THREE.DoubleSide })
  );
  win.position.set(0, 1.5, 3.0); env.add(win);

  for (const [lx, lz] of [[-1.32, -0.30], [0.55, 0.18], [1.92, -0.30]]) {
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.26, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffd79e }));
    bulb.position.set(lx, 2.6, lz); env.add(bulb);
  }
  const wallMat = new THREE.MeshBasicMaterial({ color: 0x615547, side: THREE.DoubleSide });
  const wN = new THREE.Mesh(new THREE.PlaneGeometry(6, 3.5), wallMat); wN.position.set(0, 1.7, -3.0); env.add(wN);
  const wW = new THREE.Mesh(new THREE.PlaneGeometry(6, 3.5), wallMat); wW.rotation.y = Math.PI / 2; wW.position.set(-3.0, 1.7, 0); env.add(wW);
  const wE = new THREE.Mesh(new THREE.PlaneGeometry(6, 3.5), wallMat); wE.rotation.y = -Math.PI / 2; wE.position.set(3.0, 1.7, 0); env.add(wE);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.MeshBasicMaterial({ color: 0x3b2a1e, side: THREE.DoubleSide }));
  fl.rotation.x = -Math.PI / 2; env.add(fl);

  const rt = pmrem.fromScene(env, 0.035);
  pmrem.dispose();
  return rt;
}

function materialesPA() {
  const az = creaAzulejo15();
  const yesoTex = creaYesoEncalado(); yesoTex.wrapS = yesoTex.wrapT = THREE.RepeatWrapping;
  const verdeTex = creaMaderaVerde(); verdeTex.wrapS = verdeTex.wrapT = THREE.RepeatWrapping;
  const papelHornoTex = creaPapelHorno(); papelHornoTex.wrapS = papelHornoTex.wrapT = THREE.RepeatWrapping;

  const floorDiff = cargaTex('floor_diff.webp', true);
  const floorNor = cargaTex('floor_nor.webp', false);
  const floorRough = cargaTex('floor_rough.webp', false);
  const marbleNor = cargaTex('marble_nor.webp', false);
  const marbleRough = cargaTex('marble_rough.webp', false);
  const woodDiff = cargaTex('wood_diff.webp', true);
  const woodNor = cargaTex('wood_nor.webp', false);
  const woodRough = cargaTex('wood_rough.webp', false);
  const plasterNor = cargaTex('plaster_nor.webp', false);
  const plasterRough = cargaTex('plaster_rough.webp', false);
  const linenDiff = cargaTex('linen_diff.webp', true);
  const linenNor = cargaTex('linen_nor.webp', false);
  const linenRough = cargaTex('linen_rough.webp', false);
  const brassNor = cargaTex('brass_nor.webp', false);
  const brassRough = cargaTex('brass_rough.webp', false);
  const harinaTex = cargaTex('harina_diff.webp', true, 2, 2);

  return {
    suelo: new THREE.MeshStandardMaterial({
      map: floorDiff, normalMap: floorNor, normalScale: new THREE.Vector2(0.85, 0.85),
      roughnessMap: floorRough, roughness: 0.78, metalness: 0.04, envMapIntensity: 0.30,
    }),
    azulejo: new THREE.MeshStandardMaterial({
      map: az.diff, normalMap: az.nor, normalScale: new THREE.Vector2(1.0, 1.0),
      roughnessMap: az.rough, roughness: 0.95, metalness: 0.04, envMapIntensity: 0.85,
    }),
    cenefa: new THREE.MeshStandardMaterial({
      map: creaCenefa(), normalMap: az.nor, normalScale: new THREE.Vector2(0.65, 0.65),
      roughness: 0.24, metalness: 0.05, envMapIntensity: 0.80,
    }),
    yeso: new THREE.MeshStandardMaterial({
      color: 0xebe1ce, map: yesoTex, normalMap: plasterNor,
      normalScale: new THREE.Vector2(0.28, 0.28),
      roughnessMap: plasterRough, roughness: 0.95, metalness: 0.0, envMapIntensity: 0.16,
    }),
    marmol: new THREE.MeshStandardMaterial({
      color: 0xe6e0d4, map: creaMarmolContinuo(), normalMap: marbleNor,
      normalScale: new THREE.Vector2(0.20, 0.20),
      roughnessMap: marbleRough, roughness: 0.36, metalness: 0.02, envMapIntensity: 0.52,
    }),
    madera: new THREE.MeshStandardMaterial({
      color: 0xb0865a, map: woodDiff, normalMap: woodNor,
      normalScale: new THREE.Vector2(0.75, 0.75),
      roughnessMap: woodRough, roughness: 0.70, metalness: 0.02, envMapIntensity: 0.28,
    }),
    viga: new THREE.MeshStandardMaterial({
      color: 0x5c422c, map: woodDiff, normalMap: woodNor,
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughnessMap: woodRough, roughness: 0.84, metalness: 0.0, envMapIntensity: 0.16,
    }),
    verde: new THREE.MeshStandardMaterial({
      map: verdeTex, normalMap: woodNor, normalScale: new THREE.Vector2(0.36, 0.36),
      roughness: 0.62, metalness: 0.04, envMapIntensity: 0.28,
    }),
    lino: new THREE.MeshStandardMaterial({
      color: 0xdccdb0, map: linenDiff, normalMap: linenNor,
      normalScale: new THREE.Vector2(0.55, 0.55),
      roughnessMap: linenRough, roughness: 0.96, metalness: 0.0, envMapIntensity: 0.10,
    }),
    papelHorno: new THREE.MeshStandardMaterial({ map: papelHornoTex, roughness: 0.96, metalness: 0.0, envMapIntensity: 0.05 }),
    bandeja: new THREE.MeshStandardMaterial({ color: 0x7c8185, roughness: 0.42, metalness: 0.80, envMapIntensity: 0.78 }),
    mimbre: new THREE.MeshStandardMaterial({ map: creaMimbre(), roughness: 0.88, metalness: 0.0, envMapIntensity: 0.12 }),
    laton: new THREE.MeshStandardMaterial({
      color: 0xb89042, normalMap: brassNor, normalScale: new THREE.Vector2(0.35, 0.35),
      roughnessMap: brassRough, roughness: 0.46, metalness: 0.86, envMapIntensity: 1.05,
    }),
    hierro: new THREE.MeshStandardMaterial({ color: 0x2c3236, roughness: 0.58, metalness: 0.70, envMapIntensity: 0.55 }),
    tubo: new THREE.MeshStandardMaterial({
      color: 0x6f757a, normalMap: brassNor, normalScale: new THREE.Vector2(0.25, 0.25),
      roughness: 0.48, metalness: 0.76, envMapIntensity: 0.75,
    }),
    cristal: new THREE.MeshPhysicalMaterial({
      color: 0xdcebf7, transparent: true, opacity: 0.16, roughness: 0.05, metalness: 0.06,
      reflectivity: 0.98, clearcoat: 1.0, clearcoatRoughness: 0.03,
      side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 2.1,
    }),
    harina: new THREE.MeshStandardMaterial({
      color: 0xeee5d2, map: harinaTex, alphaMap: creaAlfaHarina(),
      transparent: true, opacity: 0.42, roughness: 1.0, metalness: 0.0,
      depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1,
    }),
    harinaSuelo: new THREE.MeshBasicMaterial({
      map: creaHarinaMancha(), transparent: true, opacity: 0.65,
      depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1,
    }),
    harinaSolida: new THREE.MeshStandardMaterial({ color: 0xe6dcc6, map: harinaTex, roughness: 1.0, metalness: 0.0 }),
    papel: new THREE.MeshStandardMaterial({ color: 0xa47a49, roughness: 0.96, metalness: 0.0, side: THREE.DoubleSide }),
    masa: new THREE.MeshStandardMaterial({ color: 0xd8c49c, roughness: 0.88, metalness: 0.0 }),
    negro: new THREE.MeshStandardMaterial({ color: 0x1a1a1c, roughness: 0.52, metalness: 0.15 }),
    rojo: new THREE.MeshStandardMaterial({ color: 0x761510, roughness: 0.44, metalness: 0.18, envMapIntensity: 0.45 }),
    miga: new THREE.MeshStandardMaterial({ color: 0xbd955c, roughness: 0.95, metalness: 0.0 }),
    pantalla: new THREE.MeshStandardMaterial({ color: 0x193f2d, roughness: 0.30, metalness: 0.12, side: THREE.DoubleSide, envMapIntensity: 0.65 }),
    bombilla: new THREE.MeshBasicMaterial({ color: 0xffdea0 }),
    sombraContacto: new THREE.MeshBasicMaterial({
      map: creaSombraContacto(), transparent: true, opacity: 0.85,
      depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2,
    }),
    aoEsquina: new THREE.MeshBasicMaterial({
      map: creaAOEsquina(), transparent: true, opacity: 0.72,
      depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1,
    }),
    aoRincon: new THREE.MeshBasicMaterial({
      map: creaAORincon(), transparent: true, opacity: 0.62,
      depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1,
    }),
    rotulo: new THREE.MeshStandardMaterial({ map: creaRotulo(), roughness: 0.36, metalness: 0.18 }),
    pizarra: new THREE.MeshStandardMaterial({ map: creaPizarra(), roughness: 0.94, metalness: 0.0 }),
    remedios: new THREE.MeshStandardMaterial({ map: creaRemedios(), roughness: 0.88, metalness: 0.0 }),
    turno: new THREE.MeshStandardMaterial({ map: creaTurno(), roughness: 0.38, metalness: 0.1 }),
    datafono: new THREE.MeshBasicMaterial({ map: creaDatafono() }),
  };
}

export { creaEntornoPA, materialesPA };
