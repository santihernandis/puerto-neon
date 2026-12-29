/* Materiales del obrador (horno de leña tiznado, ladrillo real con junta de mortero,
   bóveda de hollín, losa gastada con ceniza/harina, brasas, llamas y madera). */
import { canvasTex, seeded } from '../../motor/gfx.js';

const TEX_BASE_OB = new URL('../../../panaderia/tex/', import.meta.url).href;

function cargaTexOB(file, srgb, rx = 1, ry = 1) {
  const t = new THREE.TextureLoader().load(TEX_BASE_OB + file);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.encoding = srgb ? THREE.sRGBEncoding : THREE.LinearEncoding;
  t.anisotropy = 4;
  return t;
}

/** Ladrillo rústico de horno a escala real (4×12 hiladas = ~1,00 × 0,96 m).
    Sin degradado vertical para que no salgan rayas al envolver esquinas. */
function creaLadrilloHorno(modo = 'muro') {
  const W = 512, H = 512, rows = 12, cols = 4;
  const r = seeded(modo === 'boveda' ? 193202 : modo === 'dovela' ? 193203 : 193201);
  const rh = H / rows, cw = W / cols;
  const esBoveda = modo === 'boveda', esDovela = modo === 'dovela';

  const diff = canvasTex(W, H, (g) => {
    // Mortero de cal envejecido y arenoso
    g.fillStyle = esBoveda ? '#1b1613' : '#7b7163';
    g.fillRect(0, 0, W, H);
    for (let i = 0; i < 900; i++) {
      const a = 0.08 + r() * 0.14;
      g.fillStyle = r() > 0.5 ? `rgba(215,204,186,${a})` : `rgba(42,34,26,${a})`;
      g.fillRect(r() * W, r() * H, 2 + r() * 3, 2 + r() * 2);
    }

    for (let y = 0; y < rows; y++) {
      const off = (y % 2) * (cw / 2);
      for (let x = -1; x <= cols; x++) {
        const jx = 3 + (r() - 0.5) * 1.4, jy = 3 + (r() - 0.5) * 1.0;
        const bx = x * cw + off + jx, by = y * rh + jy;
        const bw = cw - 6 - r() * 1.2, bh = rh - 6 - r() * 1.0;
        const d = (r() - 0.5) * 34;
        let br = 136 + d, bg = 74 + d * 0.58, bb = 48 + d * 0.42;
        if (esDovela) { br = 122 + d; bg = 62 + d * 0.5; bb = 40 + d * 0.38; }
        if (esBoveda) { br = 44 + d * 0.45; bg = 29 + d * 0.3; bb = 22 + d * 0.25; }
        // Ocasional ladrillo más quemado (clinker)
        if (r() > 0.78) { br *= 0.72; bg *= 0.68; bb *= 0.68; }
        g.fillStyle = `rgb(${Math.max(18, Math.min(210, Math.round(br)))},${Math.max(14, Math.min(150, Math.round(bg)))},${Math.max(12, Math.min(115, Math.round(bb)))})`;
        g.fillRect(bx, by, bw, bh);

        // Micro-variación de cocción y poro cerámico
        for (let k = 0; k < 5; k++) {
          g.fillStyle = r() > 0.38 ? `rgba(26,16,12,${0.08 + r() * 0.20})` : `rgba(205,152,110,${0.06 + r() * 0.12})`;
          g.fillRect(bx + r() * bw * 0.65, by + r() * bh * 0.65, 8 + r() * bw * 0.4, 4 + r() * bh * 0.45);
        }
        // Canto superior ligeramente más claro, inferior sombreado
        g.fillStyle = esBoveda ? 'rgba(90,65,48,0.10)' : 'rgba(225,190,150,0.14)';
        g.fillRect(bx, by, bw, 2.5);
        g.fillStyle = 'rgba(18,12,8,0.28)';
        g.fillRect(bx, by + bh - 3, bw, 3);
      }
    }
  });
  diff.wrapS = diff.wrapT = THREE.RepeatWrapping;
  diff.anisotropy = 4;

  const nor = canvasTex(W, H, (g) => {
    g.fillStyle = 'rgb(128,128,195)'; g.fillRect(0, 0, W, H);
    for (let y = 0; y < rows; y++) {
      const off = (y % 2) * (cw / 2);
      for (let x = -1; x <= cols; x++) {
        const bx = x * cw + off + 4, by = y * rh + 4, bw = cw - 8, bh = rh - 8;
        g.fillStyle = 'rgb(128,128,255)'; g.fillRect(bx, by, bw, bh);
        // Bisel del ladrillo contra la junta hundida
        g.fillStyle = 'rgb(64,128,232)'; g.fillRect(bx, by, 5, bh);
        g.fillStyle = 'rgb(192,128,232)'; g.fillRect(bx + bw - 5, by, 5, bh);
        g.fillStyle = 'rgb(128,192,232)'; g.fillRect(bx, by, bw, 5);
        g.fillStyle = 'rgb(128,64,232)'; g.fillRect(bx, by + bh - 5, bw, 5);
      }
    }
  });
  nor.encoding = THREE.LinearEncoding;
  nor.wrapS = nor.wrapT = THREE.RepeatWrapping;
  nor.anisotropy = 4;

  return { diff, nor };
}

/** Piedra caliza/granito de la solera con desgaste, ceniza junto a la boca y harina. */
function creaPiedraSolera() {
  const r = seeded(193215);
  return canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#7e7669'; g.fillRect(0, 0, w, h);
    // Veta mineral y porosidad
    for (let i = 0; i < 1600; i++) {
      const a = 0.04 + r() * 0.12;
      g.fillStyle = r() > 0.5 ? `rgba(176,168,154,${a})` : `rgba(54,48,40,${a})`;
      g.fillRect(r() * w, r() * h, 2 + r() * 14, 2 + r() * 9);
    }
    // Junta sutil de losas
    g.fillStyle = 'rgba(42,36,30,0.45)';
    g.fillRect(w * 0.34, 0, 3, h);
    g.fillRect(w * 0.68, 0, 3, h);
    // Mancha de ceniza y hollín frente a la boca (centro)
    const ash = g.createRadialGradient(w * 0.48, h * 0.58, 12, w * 0.48, h * 0.58, w * 0.34);
    ash.addColorStop(0, 'rgba(26,22,19,0.72)');
    ash.addColorStop(0.5, 'rgba(72,66,58,0.44)');
    ash.addColorStop(1, 'rgba(90,85,78,0)');
    g.fillStyle = ash; g.fillRect(0, 0, w, h);
    // Manchas irregulares de harina espolvoreada en el labio frontal derecho
    for (let i = 0; i < 9; i++) {
      const fx = w * (0.38 + r() * 0.48), fy = h * (0.64 + r() * 0.28);
      const fr = 18 + r() * 52;
      const fl = g.createRadialGradient(fx, fy, 4, fx, fy, fr);
      fl.addColorStop(0, `rgba(238,232,216,${0.26 + r() * 0.24})`);
      fl.addColorStop(1, 'rgba(238,232,216,0)');
      g.fillStyle = fl; g.fillRect(0, 0, w, h);
    }
  });
}

/** Lecho de brasas con carbón vivo y ceniza gris en los bordes. */
function creaBrasas() {
  const r = seeded(193222);
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#3d3935'; g.fillRect(0, 0, w, h); // ceniza gris base
    // Núcleo incandescente
    for (let i = 0; i < 65; i++) {
      const ang = r() * Math.PI * 2, radD = Math.pow(r(), 0.75) * w * 0.42;
      const cx = w / 2 + Math.cos(ang) * radD, cy = h / 2 + Math.sin(ang) * radD;
      const rad = 8 + r() * 28;
      const gr = g.createRadialGradient(cx, cy, 1, cx, cy, rad);
      const hot = radD < w * 0.24 && r() > 0.25;
      gr.addColorStop(0, hot ? 'rgba(255,228,118,0.98)' : 'rgba(255,98,18,0.92)');
      gr.addColorStop(0.48, 'rgba(195,46,10,0.72)');
      gr.addColorStop(1, 'rgba(30,22,20,0)');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    }
    // Fragmentos de carbón negro y ceniza clara
    for (let i = 0; i < 90; i++) {
      g.fillStyle = r() > 0.35 ? 'rgba(20,16,14,0.88)' : 'rgba(165,160,152,0.42)';
      g.fillRect(r() * w, r() * h, 4 + r() * 14, 3 + r() * 8);
    }
  });
}

/** Llama orgánica baja (alfa + color aditivo). */
function creaLlamaTex() {
  return canvasTex(128, 256, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h * 0.78, 6, w / 2, h * 0.62, w * 0.56);
    gr.addColorStop(0, 'rgba(255,248,195,1.0)');
    gr.addColorStop(0.28, 'rgba(255,168,46,0.92)');
    gr.addColorStop(0.62, 'rgba(225,62,12,0.52)');
    gr.addColorStop(1, 'rgba(90,14,4,0)');
    g.fillStyle = gr;
    g.beginPath();
    g.moveTo(w * 0.5, h * 0.04);
    g.bezierCurveTo(w * 0.88, h * 0.42, w * 0.96, h * 0.84, w * 0.5, h * 0.98);
    g.bezierCurveTo(w * 0.04, h * 0.84, w * 0.12, h * 0.42, w * 0.5, h * 0.04);
    g.fill();
  });
}

/** Mancha negra de hollín irregular subiendo desde la boca del horno. */
function creaHollin() {
  const r = seeded(193230);
  return canvasTex(256, 256, (g, w, h) => {
    for (let i = 0; i < 6; i++) {
      const cx = w * (0.36 + r() * 0.28), cy = h * (0.58 - i * 0.08 + r() * 0.08);
      const rad = 60 + r() * 68;
      const gr = g.createRadialGradient(cx, cy, 8, cx, cy, rad);
      gr.addColorStop(0, `rgba(12,9,7,${0.55 - i * 0.06})`);
      gr.addColorStop(0.55, `rgba(18,14,12,${0.26 - i * 0.03})`);
      gr.addColorStop(1, 'rgba(18,14,12,0)');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    }
  });
}

function creaResplandor() {
  return canvasTex(256, 256, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h / 2, 8, w / 2, h / 2, w / 2);
    gr.addColorStop(0, 'rgba(255,148,52,0.58)');
    gr.addColorStop(0.45, 'rgba(255,82,18,0.28)');
    gr.addColorStop(1, 'rgba(255,60,10,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
}

function materialesObrador() {
  const ladM = creaLadrilloHorno('muro');
  const ladD = creaLadrilloHorno('dovela');
  const ladB = creaLadrilloHorno('boveda');
  const woodDiff = cargaTexOB('wood_diff.webp', true);
  const brasasTex = creaBrasas();

  return {
    ladrillo: new THREE.MeshStandardMaterial({
      map: ladM.diff, normalMap: ladM.nor, normalScale: new THREE.Vector2(1.15, 1.15),
      roughness: 0.92, metalness: 0.02, envMapIntensity: 0.14, vertexColors: true,
    }),
    dovela: new THREE.MeshStandardMaterial({
      map: ladD.diff, normalMap: ladD.nor, normalScale: new THREE.Vector2(1.1, 1.1),
      roughness: 0.97, metalness: 0.0, envMapIntensity: 0.04, vertexColors: true,
    }),
    mortero: new THREE.MeshStandardMaterial({
      color: 0x5c5246, roughness: 0.99, metalness: 0.0, envMapIntensity: 0.04,
    }),
    bovedaInterior: new THREE.MeshStandardMaterial({
      map: ladB.diff, normalMap: ladB.nor, normalScale: new THREE.Vector2(1.0, 1.0),
      roughness: 0.94, metalness: 0.0, envMapIntensity: 0.04, side: THREE.BackSide,
    }),
    piedra: new THREE.MeshStandardMaterial({
      map: creaPiedraSolera(), normalMap: cargaTexOB('plaster_nor.webp', false),
      normalScale: new THREE.Vector2(0.85, 0.85), roughness: 0.88, metalness: 0.02,
      envMapIntensity: 0.16,
    }),
    hierroForja: new THREE.MeshStandardMaterial({
      color: 0x242220, normalMap: cargaTexOB('brass_nor.webp', false),
      normalScale: new THREE.Vector2(0.5, 0.5), roughnessMap: cargaTexOB('brass_rough.webp', false),
      roughness: 0.60, metalness: 0.78, envMapIntensity: 0.45,
    }),
    brasas: new THREE.MeshStandardMaterial({
      map: brasasTex, emissive: new THREE.Color(0xff5210), emissiveMap: brasasTex,
      emissiveIntensity: 1.45, roughness: 0.95, metalness: 0.0,
    }),
    carbon: new THREE.MeshStandardMaterial({
      color: 0x16110e, emissive: new THREE.Color(0xff3806), emissiveIntensity: 0.48,
      roughness: 0.98, metalness: 0.0, flatShading: true,
    }),
    ceniza: new THREE.MeshStandardMaterial({
      color: 0x6b655e, roughness: 0.99, metalness: 0.0, flatShading: true,
    }),
    llama: new THREE.MeshBasicMaterial({
      map: creaLlamaTex(), transparent: true, opacity: 0.92,
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
      toneMapped: false,
    }),
    resplandor: new THREE.MeshBasicMaterial({
      map: creaResplandor(), transparent: true, opacity: 0.46,
      blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false,
      polygonOffset: true, polygonOffsetFactor: -2,
    }),
    hollin: new THREE.MeshBasicMaterial({
      map: creaHollin(), transparent: true, opacity: 0.90, depthWrite: false,
      polygonOffset: true, polygonOffsetFactor: -1,
    }),
    maderaMesa: new THREE.MeshStandardMaterial({
      color: 0xc29e74, map: woodDiff, normalMap: cargaTexOB('wood_nor.webp', false),
      normalScale: new THREE.Vector2(0.55, 0.55), roughnessMap: cargaTexOB('wood_rough.webp', false),
      roughness: 0.78, metalness: 0.0, envMapIntensity: 0.16,
    }),
    maderaPala: new THREE.MeshStandardMaterial({
      color: 0xa47a4b, map: woodDiff, roughness: 0.78, metalness: 0.0,
    }),
    lenaCorteza: new THREE.MeshStandardMaterial({
      color: 0x463120, map: woodDiff, roughness: 0.94, metalness: 0.0,
    }),
    lenaCorte: new THREE.MeshStandardMaterial({ color: 0xc9a87c, roughness: 0.92, metalness: 0.0 }),
    lenaQuemada: new THREE.MeshStandardMaterial({
      color: 0x180f0a, emissive: new THREE.Color(0x9e2404), emissiveIntensity: 0.45,
      roughness: 0.98, metalness: 0.0,
    }),
    masaCruda: new THREE.MeshStandardMaterial({ color: 0xefe3c6, roughness: 0.92, metalness: 0.0 }),
    panHorno: new THREE.MeshStandardMaterial({ color: 0xb87638, roughness: 0.88, metalness: 0.0 }),
  };
}

export { materialesObrador };
