/* Materiales del obrador (horno de leña tiznado, bóveda muy oscura de hollín,
   brasas con ceniza y grietas rojas, llama irregular, haya clara enharinada y tamiz). */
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

/** Ladrillo rústico de horno a escala real (4×12 hiladas = ~1,00 × 0,96 m). */
function creaLadrilloHorno(modo = 'muro') {
  const W = 512, H = 512, rows = 12, cols = 4;
  const r = seeded(modo === 'boveda' ? 193202 : modo === 'dovela' ? 193203 : 193201);
  const rh = H / rows, cw = W / cols;
  const esBoveda = modo === 'boveda', esDovela = modo === 'dovela';

  const diff = canvasTex(W, H, (g) => {
    g.fillStyle = esBoveda ? '#0d0a08' : '#7b7163';
    g.fillRect(0, 0, W, H);
    for (let i = 0; i < 800; i++) {
      const a = 0.06 + r() * 0.12;
      g.fillStyle = r() > 0.5 ? `rgba(215,204,186,${a})` : `rgba(28,22,18,${a})`;
      g.fillRect(r() * W, r() * H, 2 + r() * 3, 2 + r() * 2);
    }
    for (let y = 0; y < rows; y++) {
      const off = (y % 2) * (cw / 2);
      for (let x = -1; x <= cols; x++) {
        const bx = x * cw + off + 3 + (r() - 0.5) * 1.2, by = y * rh + 3 + (r() - 0.5);
        const bw = cw - 6 - r() * 1.2, bh = rh - 6 - r();
        const d = (r() - 0.5) * 32;
        let br = 136 + d, bg = 74 + d * 0.58, bb = 48 + d * 0.42;
        if (esDovela) { br = 112 + d * 0.8; bg = 56 + d * 0.45; bb = 36 + d * 0.32; }
        if (esBoveda) { br = 22 + d * 0.22; bg = 15 + d * 0.15; bb = 12 + d * 0.12; }
        if (!esBoveda && r() > 0.78) { br *= 0.72; bg *= 0.68; bb *= 0.68; }
        const C = v => Math.max(10, Math.min(210, Math.round(v)));
        g.fillStyle = `rgb(${C(br)},${C(bg)},${C(bb)})`;
        g.fillRect(bx, by, bw, bh);
        for (let k = 0; k < 5; k++) {
          g.fillStyle = r() > 0.35 ? `rgba(14,10,8,${0.12 + r() * 0.25})` : `rgba(190,140,100,${esBoveda ? 0.04 : 0.10})`;
          g.fillRect(bx + r() * bw * 0.65, by + r() * bh * 0.65, 8 + r() * bw * 0.4, 4 + r() * bh * 0.45);
        }
      }
    }
  });
  diff.wrapS = diff.wrapT = THREE.RepeatWrapping; diff.anisotropy = 4;

  const nor = canvasTex(W, H, (g) => {
    g.fillStyle = 'rgb(128,128,195)'; g.fillRect(0, 0, W, H);
    for (let y = 0; y < rows; y++) {
      const off = (y % 2) * (cw / 2);
      for (let x = -1; x <= cols; x++) {
        const bx = x * cw + off + 4, by = y * rh + 4, bw = cw - 8, bh = rh - 8;
        g.fillStyle = 'rgb(128,128,255)'; g.fillRect(bx, by, bw, bh);
        g.fillStyle = 'rgb(68,128,232)'; g.fillRect(bx, by, 4, bh);
        g.fillStyle = 'rgb(188,128,232)'; g.fillRect(bx + bw - 4, by, 4, bh);
        g.fillStyle = 'rgb(128,188,232)'; g.fillRect(bx, by, bw, 4);
        g.fillStyle = 'rgb(128,68,232)'; g.fillRect(bx, by + bh - 4, bw, 4);
      }
    }
  });
  nor.encoding = THREE.LinearEncoding;
  nor.wrapS = nor.wrapT = THREE.RepeatWrapping; nor.anisotropy = 4;
  return { diff, nor };
}

/** Piedra caliza/granito de la solera con ceniza junto a la boca y harina. */
function creaPiedraSolera() {
  const r = seeded(193215);
  return canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#80786c'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1600; i++) {
      const a = 0.04 + r() * 0.12;
      g.fillStyle = r() > 0.5 ? `rgba(176,168,154,${a})` : `rgba(50,44,38,${a})`;
      g.fillRect(r() * w, r() * h, 2 + r() * 14, 2 + r() * 9);
    }
    g.fillStyle = 'rgba(42,36,30,0.45)';
    g.fillRect(w * 0.34, 0, 3, h); g.fillRect(w * 0.68, 0, 3, h);
    const ash = g.createRadialGradient(w * 0.48, h * 0.58, 12, w * 0.48, h * 0.58, w * 0.34);
    ash.addColorStop(0, 'rgba(22,18,16,0.78)'); ash.addColorStop(0.5, 'rgba(72,66,58,0.44)');
    ash.addColorStop(1, 'rgba(90,85,78,0)'); g.fillStyle = ash; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9; i++) {
      const fx = w * (0.38 + r() * 0.48), fy = h * (0.64 + r() * 0.28), fr = 18 + r() * 50;
      const fl = g.createRadialGradient(fx, fy, 4, fx, fy, fr);
      fl.addColorStop(0, `rgba(238,232,216,${0.26 + r() * 0.24})`);
      fl.addColorStop(1, 'rgba(238,232,216,0)'); g.fillStyle = fl; g.fillRect(0, 0, w, h);
    }
  });
}

/** Tablero de haya clara gastada en el centro, con cortes de rasqueta y harina en la veta. */
function creaHayaMesa() {
  const r = seeded(193260);
  return canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#c8a87e'; g.fillRect(0, 0, w, h);
    // Tablones horizontales con ligera variación de tono haya
    const nT = 5, th = h / nT;
    for (let t = 0; t < nT; t++) {
      const d = (r() - 0.5) * 18;
      g.fillStyle = `rgb(${Math.round(202 + d)},${Math.round(169 + d * 0.85)},${Math.round(126 + d * 0.7)})`;
      g.fillRect(0, t * th, w, th - 2);
      g.fillStyle = 'rgba(92,66,42,0.45)'; g.fillRect(0, t * th + th - 2, w, 2);
    }
    // Veta fina longitudinal de haya
    for (let i = 0; i < 650; i++) {
      const y = r() * h;
      g.fillStyle = r() > 0.42 ? `rgba(145,108,72,${0.08 + r() * 0.14})` : `rgba(236,214,180,${0.08 + r() * 0.10})`;
      g.fillRect(0, y, w, 1 + r() * 2);
    }
    // Centro gastado y harina metida en la veta
    const fl = g.createRadialGradient(w * 0.46, h * 0.52, 24, w * 0.46, h * 0.52, w * 0.46);
    fl.addColorStop(0, 'rgba(244,238,224,0.62)'); fl.addColorStop(0.55, 'rgba(236,226,204,0.28)');
    fl.addColorStop(1, 'rgba(236,226,204,0)'); g.fillStyle = fl; g.fillRect(0, 0, w, h);
    // Rayas finas de corte/rasqueta en el centro
    g.strokeStyle = 'rgba(110,80,50,0.34)'; g.lineWidth = 1.2;
    for (let i = 0; i < 38; i++) {
      const x0 = w * (0.20 + r() * 0.60), y0 = h * (0.18 + r() * 0.64);
      const ang = (r() - 0.5) * 0.9, len = 18 + r() * 52;
      g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + Math.cos(ang) * len, y0 + Math.sin(ang) * len); g.stroke();
    }
  });
}

/** Brasas con ceniza gris encima y rojo vivo solo en las grietas entre carbones. */
function creaBrasas() {
  const r = seeded(193225);
  return canvasTex(256, 256, (g, w, h) => {
    // Base carbón oscuro y ceniza gris
    g.fillStyle = '#332f2b'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 85; i++) {
      const cx = r() * w, cy = r() * h, rad = 8 + r() * 24;
      const gr = g.createRadialGradient(cx, cy, 2, cx, cy, rad);
      gr.addColorStop(0, r() > 0.45 ? 'rgba(128,124,118,0.58)' : 'rgba(22,18,16,0.88)');
      gr.addColorStop(1, 'rgba(40,36,32,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    }
    // Grietas finas incandescentes solo en el núcleo
    g.lineCap = 'round';
    for (let i = 0; i < 28; i++) {
      const ang = r() * Math.PI * 2, d = Math.pow(r(), 0.9) * w * 0.32;
      const x0 = w / 2 + Math.cos(ang) * d, y0 = h / 2 + Math.sin(ang) * d;
      const x1 = x0 + (r() - 0.5) * 44, y1 = y0 + (r() - 0.5) * 44;
      g.strokeStyle = r() > 0.35 ? 'rgba(255,86,14,0.92)' : 'rgba(255,196,72,0.95)';
      g.lineWidth = 2 + r() * 4;
      g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
    }
  });
}

/** Llama irregular baja con punta más transparente. */
function creaLlamaTex() {
  return canvasTex(128, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, h * 0.96, 0, h * 0.08);
    gr.addColorStop(0.00, 'rgba(255,244,185,0.96)');
    gr.addColorStop(0.28, 'rgba(255,162,38,0.84)');
    gr.addColorStop(0.65, 'rgba(218,56,10,0.42)');
    gr.addColorStop(1.00, 'rgba(120,18,4,0.0)');
    g.fillStyle = gr;
    g.beginPath();
    g.moveTo(w * 0.50, h * 0.98);
    g.bezierCurveTo(w * 0.88, h * 0.88, w * 0.94, h * 0.54, w * 0.62, h * 0.34);
    g.bezierCurveTo(w * 0.72, h * 0.22, w * 0.56, h * 0.14, w * 0.44, h * 0.04);
    g.bezierCurveTo(w * 0.42, h * 0.20, w * 0.26, h * 0.28, w * 0.34, h * 0.46);
    g.bezierCurveTo(w * 0.10, h * 0.64, w * 0.12, h * 0.88, w * 0.50, h * 0.98);
    g.fill();
  });
}

/** Malla metálica fina para el tamiz de harina. */
function creaMallaTamiz() {
  return canvasTex(128, 128, (g, w, h) => {
    g.fillStyle = 'rgba(225,218,200,0.34)'; g.fillRect(0, 0, w, h); // harina posada
    g.strokeStyle = 'rgba(92,86,78,0.82)'; g.lineWidth = 1.5;
    for (let i = 0; i <= w; i += 8) {
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke();
      g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke();
    }
  });
}

function creaHollin() {
  const r = seeded(193230);
  return canvasTex(256, 256, (g, w, h) => {
    for (let i = 0; i < 6; i++) {
      const cx = w * (0.36 + r() * 0.28), cy = h * (0.58 - i * 0.08 + r() * 0.08);
      const rad = 60 + r() * 68;
      const gr = g.createRadialGradient(cx, cy, 8, cx, cy, rad);
      gr.addColorStop(0, `rgba(10,8,6,${0.62 - i * 0.06})`);
      gr.addColorStop(0.55, `rgba(16,12,10,${0.28 - i * 0.03})`);
      gr.addColorStop(1, 'rgba(16,12,10,0)');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    }
  });
}

function creaResplandor() {
  return canvasTex(256, 256, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h / 2, 8, w / 2, h / 2, w / 2);
    gr.addColorStop(0, 'rgba(255,136,42,0.48)');
    gr.addColorStop(0.45, 'rgba(255,74,14,0.22)');
    gr.addColorStop(1, 'rgba(255,50,10,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
}

/** Textura radial de 15 dovelas de ladrillo y mortero para el arco de una sola pieza. */
function creaArcoDovelas() {
  const W = 512, H = 128, n = 15, r = seeded(193277);
  return canvasTex(W, H, (g) => {
    g.fillStyle = '#8b7f6e'; g.fillRect(0, 0, W, H); // mortero claro visible
    const bw = W / n;
    for (let i = 0; i < n; i++) {
      const d = (r() - 0.5) * 30;
      const t = Math.sin((i / (n - 1)) * Math.PI);
      const soot = 1.0 - t * 0.24;
      const C = v => Math.max(28, Math.min(220, Math.round(v * soot)));
      g.fillStyle = `rgb(${C(168 + d)},${C(92 + d * 0.55)},${C(62 + d * 0.4)})`;
      g.fillRect(i * bw + 4, 4, bw - 8, H - 8);
      for (let k = 0; k < 5; k++) {
        g.fillStyle = `rgba(24,14,10,${0.12 + r() * 0.22})`;
        g.fillRect(i * bw + 4 + r() * (bw - 14), 4 + r() * (H - 18), 6 + r() * 12, 8 + r() * 20);
      }
    }
    const gr = g.createLinearGradient(0, H, 0, 0);
    gr.addColorStop(0, 'rgba(10,8,6,0.72)');
    gr.addColorStop(0.28, 'rgba(14,10,8,0.28)');
    gr.addColorStop(0.65, 'rgba(14,10,8,0.08)');
    gr.addColorStop(1, 'rgba(14,10,8,0.24)');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
  });
}

function materialesObrador() {
  const ladM = creaLadrilloHorno('muro'), ladB = creaLadrilloHorno('boveda');
  const woodDiff = cargaTexOB('wood_diff.webp', true), brasasTex = creaBrasas();
  const hayaTex = creaHayaMesa();
  const arcoTex = creaArcoDovelas();
  return {
    ladrillo: new THREE.MeshStandardMaterial({
      map: ladM.diff, normalMap: ladM.nor, normalScale: new THREE.Vector2(1.15, 1.15),
      roughness: 0.92, metalness: 0.02, envMapIntensity: 0.12, vertexColors: true,
    }),
    dovela: new THREE.MeshStandardMaterial({
      map: arcoTex, roughness: 0.95, metalness: 0.0, envMapIntensity: 0.03,
    }),
    mortero: new THREE.MeshStandardMaterial({ color: 0x3b332c, roughness: 0.99, metalness: 0.0, envMapIntensity: 0.02 }),
    bovedaInterior: new THREE.MeshStandardMaterial({
      map: ladB.diff, normalMap: ladB.nor, normalScale: new THREE.Vector2(0.95, 0.95),
      roughness: 0.97, metalness: 0.0, envMapIntensity: 0.02, side: THREE.BackSide,
    }),
    piedra: new THREE.MeshStandardMaterial({
      map: creaPiedraSolera(), normalMap: cargaTexOB('plaster_nor.webp', false),
      normalScale: new THREE.Vector2(0.75, 0.75), roughness: 0.88, metalness: 0.02, envMapIntensity: 0.14,
    }),
    hierroForja: new THREE.MeshStandardMaterial({
      color: 0x221f1c, normalMap: cargaTexOB('brass_nor.webp', false),
      normalScale: new THREE.Vector2(0.45, 0.45), roughnessMap: cargaTexOB('brass_rough.webp', false),
      roughness: 0.80, metalness: 0.35, envMapIntensity: 0.06,
    }),
    aroTamiz: new THREE.MeshStandardMaterial({
      color: 0x4a453e, roughness: 0.78, metalness: 0.32, envMapIntensity: 0.06, side: THREE.DoubleSide,
    }),
    brasas: new THREE.MeshStandardMaterial({
      map: brasasTex, emissive: new THREE.Color(0xff520c), emissiveMap: brasasTex,
      emissiveIntensity: 1.55, roughness: 0.96, metalness: 0.0,
    }),
    carbon: new THREE.MeshStandardMaterial({
      color: 0x161210, emissive: new THREE.Color(0xd63206), emissiveIntensity: 0.42,
      roughness: 0.99, metalness: 0.0, flatShading: true,
    }),
    ceniza: new THREE.MeshStandardMaterial({ color: 0x4d4945, roughness: 0.99, metalness: 0.0, flatShading: true }),
    llama: new THREE.MeshBasicMaterial({
      map: creaLlamaTex(), transparent: true, opacity: 0.88,
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false,
    }),
    resplandor: new THREE.MeshBasicMaterial({
      map: creaResplandor(), transparent: true, opacity: 0.40,
      blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false,
      polygonOffset: true, polygonOffsetFactor: -2,
    }),
    hollin: new THREE.MeshBasicMaterial({
      map: creaHollin(), transparent: true, opacity: 0.92, depthWrite: false,
      polygonOffset: true, polygonOffsetFactor: -1,
    }),
    maderaMesa: new THREE.MeshStandardMaterial({
      map: hayaTex, normalMap: cargaTexOB('wood_nor.webp', false),
      normalScale: new THREE.Vector2(0.45, 0.45), roughnessMap: cargaTexOB('wood_rough.webp', false),
      roughness: 0.76, metalness: 0.0, envMapIntensity: 0.14,
    }),
    maderaHaya: new THREE.MeshStandardMaterial({
      color: 0xd0b48c, map: hayaTex, normalMap: cargaTexOB('wood_nor.webp', false),
      normalScale: new THREE.Vector2(0.4, 0.4), roughness: 0.80, metalness: 0.0, envMapIntensity: 0.12,
    }),
    maderaPala: new THREE.MeshStandardMaterial({ color: 0xa47a4b, map: woodDiff, roughness: 0.78, metalness: 0.0 }),
    lenaQuemada: new THREE.MeshStandardMaterial({
      color: 0x160e0a, emissive: new THREE.Color(0x8a1e04), emissiveIntensity: 0.36, roughness: 0.98, metalness: 0.0,
    }),
    masaCruda: new THREE.MeshStandardMaterial({
      color: 0xbaa078, normalMap: cargaTexOB('plaster_nor.webp', false),
      normalScale: new THREE.Vector2(0.32, 0.32), roughness: 0.97, metalness: 0.0, envMapIntensity: 0.06,
    }),
    mallaTamiz: new THREE.MeshStandardMaterial({
      map: creaMallaTamiz(), transparent: true, opacity: 0.92,
      roughness: 0.90, metalness: 0.25, side: THREE.DoubleSide,
    }),
    panoLino: new THREE.MeshStandardMaterial({
      color: 0xe2d5bc, normalMap: cargaTexOB('linen_nor.webp', false),
      normalScale: new THREE.Vector2(0.75, 0.75), roughness: 0.96, metalness: 0.0, side: THREE.DoubleSide,
    }),
  };
}

export { materialesObrador };
