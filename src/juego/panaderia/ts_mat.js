/* Materiales de trastienda y sótano («La Miga Eterna»):
   Reutiliza azulejo 15×15, yeso, AO y sombras de la tienda, y las fotos (CC BY)
   de ladrillo, cal y losa de panaderia/tex/. */
import { canvasTex, seeded } from '../../motor/gfx.js';
import { creaAzulejo15, creaYesoEncalado } from './tex_pa.js';
import { creaAOEsquina, creaSombraContacto } from './tex_pa2.js';

const TEX_BASE_TS = new URL('../../../panaderia/tex/', import.meta.url).href;

function cargaTexTS(file, srgb, rx = 1, ry = 1) {
  const t = new THREE.TextureLoader().load(TEX_BASE_TS + file);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.encoding = srgb ? THREE.sRGBEncoding : THREE.LinearEncoding;
  t.anisotropy = 4;
  return t;
}

/** Ruido de valor suave (2D) para la máscara orgánica de cal desconchada (sin polígonos). */
function ruidoValor2D(x, y, perm) {
  const xi = Math.floor(x) & 255, yi = Math.floor(y) & 255;
  const xf = x - Math.floor(x), yf = y - Math.floor(y);
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const h = (a, b) => perm[(perm[a & 255] + (b & 255)) & 255] / 255;
  const aa = h(xi, yi), ba = h(xi + 1, yi), ab = h(xi, yi + 1), bb = h(xi + 1, yi + 1);
  return (aa + u * (ba - aa)) * (1 - v) + (ab + u * (bb - ab)) * v;
}

/** Pasa ladrillo_diff por canvas una sola vez: saturación 55 % y junta algo más oscura (sin aspecto nuevo). */
function creaLadrilloDesatTex(url) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.encoding = THREE.sRGBEncoding;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  const img = document.createElement('img'); img.crossOrigin = 'anonymous';
  img.onload = () => {
    const W = Math.min(img.width || 512, 1024), H = Math.min(img.height || 512, 1024);
    c.width = W; c.height = H;
    g.drawImage(img, 0, 0, W, H);
    const im = g.getImageData(0, 0, W, H), d = im.data;
    for (let i = 0; i < d.length; i += 4) {
      let r = d[i], gr = d[i + 1], b = d[i + 2];
      const lum = r * 0.299 + gr * 0.587 + b * 0.114;
      // Saturación al 55 %
      r = lum + (r - lum) * 0.55;
      gr = lum + (gr - lum) * 0.55;
      b = lum + (b - lum) * 0.55;
      // Junta más oscura (píxeles poco rojizos o claros tipo mortero)
      const rojizo = r - b;
      const esJunta = Math.max(0, Math.min(1, (26 - rojizo) / 26)) * (lum > 70 ? 1 : 0.4);
      const mul = 1 - esJunta * 0.34;
      d[i] = Math.max(0, Math.min(255, r * mul));
      d[i + 1] = Math.max(0, Math.min(255, gr * mul));
      d[i + 2] = Math.max(0, Math.min(255, b * mul));
    }
    g.putImageData(im, 0, 0);
    tex.needsUpdate = true;
  };
  img.src = url;
  return tex;
}

/** Textura única [0..1] de cal desconchada: cal_diff repetida 5×6 en 1024×1024 con máscara
 *  de ruido fractal (incluye octavas finas de ~3 cm y ~1 cm para borde roto y trocitos sueltos). */
function creaCalDesconchadaTex(url, rx = 5, ry = 6) {
  const W = 1024, H = 1024;
  const r = seeded(193401);
  const perm = Array.from({ length: 256 }, (_, i) => i);
  for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [perm[i], perm[j]] = [perm[j], perm[i]]; }
  const mask = new Uint8Array(W * H);
  for (let py = 0; py < H; py++) {
    const v = py / (H - 1);
    const alto = Math.sin(v * Math.PI); // 0 junto al suelo, 1 en clave de bóveda
    const umbral = 0.60 - alto * 0.23;  // ~15 % abajo, ~60 % en bóveda
    for (let px = 0; px < W; px++) {
      const u = px / (W - 1);
      // Base orgánica + dos octavas finas (~3 cm y ~1 cm) + motas sueltas cerca del borde
      const base = ruidoValor2D(u * 5.8, v * 5.8, perm) * 0.44
                 + ruidoValor2D(u * 13.0, v * 13.0, perm) * 0.22
                 + ruidoValor2D(u * 30.0, v * 30.0, perm) * 0.14;
      const fino = ruidoValor2D(u * 96.0, v * 96.0, perm) * 0.12
                 + ruidoValor2D(u * 210.0, v * 210.0, perm) * 0.08;
      const n = base + fino;
      const dist = n - umbral;
      // Trocitos sueltos en el halo exterior inmediato (1–2 cm del borde roto)
      const mota = dist > -0.048 && dist <= 0 && ruidoValor2D(u * 165.0 + 19, v * 165.0 + 7, perm) > 0.72;
      mask[py * W + px] = (dist > 0 || mota) ? 255 : 0;
    }
  }
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.encoding = THREE.sRGBEncoding;
  tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = 4;
  const pinta = img => {
    if (img) {
      const tw = W / rx, th = H / ry;
      for (let iy = 0; iy < ry; iy++) for (let ix = 0; ix < rx; ix++) g.drawImage(img, ix * tw, iy * th, tw, th);
    } else { g.fillStyle = '#d4cab8'; g.fillRect(0, 0, W, H); }
    const im = g.getImageData(0, 0, W, H), d = im.data;
    for (let py = 0; py < H; py++) {
      // Cal algo más oscura y húmeda junto al suelo
      const alto = Math.sin((py / (H - 1)) * Math.PI);
      const osc = 0.74 + 0.26 * Math.min(1, alto * 2.4);
      const row = py * W;
      for (let px = 0; px < W; px++) {
        const i = (row + px) * 4;
        d[i] = Math.round(d[i] * osc);
        d[i + 1] = Math.round(d[i + 1] * osc);
        d[i + 2] = Math.round(d[i + 2] * (osc * 0.96));
        d[i + 3] = mask[row + px];
      }
    }
    g.putImageData(im, 0, 0);
    tex.needsUpdate = true;
  };
  pinta(null);
  const img = document.createElement('img'); img.crossOrigin = 'anonymous';
  img.onload = () => pinta(img);
  img.src = url;
  return tex;
}

function creaPeldanoTS() {
  return canvasTex(256, 128, (g, w, h) => {
    g.fillStyle = '#6c655a'; g.fillRect(0, 0, w, h);
    const gr = g.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * 0.45);
    gr.addColorStop(0, 'rgba(38,34,28,0.52)'); gr.addColorStop(1, 'rgba(38,34,28,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
}

function creaCalendario1931() {
  return canvasTex(256, 384, (g, w, h) => {
    g.fillStyle = '#eee4cc'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#1f4a35'; g.fillRect(0, 0, w, 92);
    g.strokeStyle = '#c9a24a'; g.lineWidth = 4; g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#e8cd86'; g.textAlign = 'center';
    g.font = 'bold 26px Georgia, serif'; g.fillText('1931', w / 2, 42);
    g.font = 'bold 18px Georgia, serif'; g.fillText('ABRIL', w / 2, 72);
    g.fillStyle = '#33291f'; g.font = '13px Georgia, serif'; g.fillText('LA MIGA ETERNA · LA LATINA', w / 2, 118);
    g.font = 'bold 14px monospace';
    ['L', 'M', 'X', 'J', 'V', 'S', 'D'].forEach((d, i) => g.fillText(d, 30 + i * 32, 154));
    g.font = '14px monospace';
    for (let n = 1; n <= 30; n++) {
      const col = (n + 1) % 7, row = Math.floor((n + 1) / 7), px = 30 + col * 32, py = 186 + row * 34;
      if (n === 14) { g.strokeStyle = '#a62e22'; g.lineWidth = 2.5; g.beginPath(); g.arc(px, py - 4, 13, 0, Math.PI * 2); g.stroke(); }
      g.fillStyle = col === 6 ? '#9a2c22' : '#2a241e'; g.fillText(String(n), px, py);
    }
  });
}

function creaCorchoFacturas() {
  return canvasTex(384, 256, (g, w, h) => {
    g.fillStyle = '#8b6a44'; g.fillRect(0, 0, w, h);
    const notas = [
      [18, 22, 108, 148, 'HARINERA', 'DEL SUR', '12 sacos', '184 pts'],
      [138, 34, 106, 138, 'ENCINA', 'MONTES', '3 cargas', '62 pts'],
      [256, 18, 108, 156, 'LEVADURA', 'Y SAL', '2 cajas', '29 pts'],
    ];
    for (const [x, y, nw, nh, l1, l2, l3, l4] of notas) {
      g.fillStyle = '#f2ead4'; g.fillRect(x, y, nw, nh);
      g.fillStyle = '#9a2b20'; g.beginPath(); g.arc(x + nw / 2, y + 12, 5, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#2d241c'; g.textAlign = 'center';
      g.font = 'bold 13px Georgia, serif'; g.fillText(l1, x + nw / 2, y + 46); g.fillText(l2, x + nw / 2, y + 64);
      g.font = '12px monospace'; g.fillText(l3, x + nw / 2, y + 98);
      g.font = 'bold 14px monospace'; g.fillText(l4, x + nw / 2, y + 126);
    }
  });
}

function creaEtiquetaLata(texto, bg) {
  return canvasTex(256, 128, (g, w, h) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.fillStyle = '#efe4cc'; g.fillRect(0, 26, w, 76);
    g.strokeStyle = '#6c5334'; g.lineWidth = 3; g.strokeRect(4, 30, w - 8, 68);
    g.fillStyle = '#2a2118'; g.textAlign = 'center';
    g.font = 'bold 26px Georgia, serif'; g.fillText(texto, w / 2, 73);
  });
}

function creaHollinArco() {
  return canvasTex(256, 256, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h * 0.62, 18, w / 2, h * 0.48, w * 0.48);
    gr.addColorStop(0, 'rgba(18,12,8,0.68)'); gr.addColorStop(0.5, 'rgba(22,16,12,0.28)');
    gr.addColorStop(1, 'rgba(22,16,12,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
}

function creaHaloGrieta() {
  return canvasTex(128, 256, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w * 0.46);
    gr.addColorStop(0, 'rgba(225,112,28,0.58)'); gr.addColorStop(0.45, 'rgba(190,68,14,0.24)');
    gr.addColorStop(1, 'rgba(120,30,6,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
}

function materialesTrastiendaSotano() {
  const az = creaAzulejo15();
  const azD = az.diff || az, azN = az.nor || null;
  azD.wrapS = azD.wrapT = THREE.RepeatWrapping; azD.repeat.set(3, 1);
  if (azN) { azN.wrapS = azN.wrapT = THREE.RepeatWrapping; azN.repeat.set(3, 1); }
  const yesoTex = creaYesoEncalado();
  const yD = yesoTex.diff || yesoTex, yN = yesoTex.nor || null;
  yD.wrapS = yD.wrapT = THREE.RepeatWrapping; yD.repeat.set(2, 1);
  const woodDiff = cargaTexTS('wood_diff.webp', true), woodNor = cargaTexTS('wood_nor.webp', false);
  const plasterNor = cargaTexTS('plaster_nor.webp', false), linenDiff = cargaTexTS('linen_diff.webp', true);

  // Texturas PBR fotográficas (CC BY) (1,05 m ladrillo desaturado 55 %, 1,20 m losa)
  const ladD = creaLadrilloDesatTex(TEX_BASE_TS + 'ladrillo_diff.webp');
  const ladN = cargaTexTS('ladrillo_nor.webp', false);
  const calTex = creaCalDesconchadaTex(TEX_BASE_TS + 'cal_diff.webp', 5, 6);
  const losaD = cargaTexTS('losa_diff.webp', true);
  const losaN = cargaTexTS('losa_nor.webp', false);

  return {
    azulejo: new THREE.MeshStandardMaterial({ map: azD, normalMap: azN, normalScale: new THREE.Vector2(0.75, 0.75), roughness: 0.62, metalness: 0.02, envMapIntensity: 0.06 }),
    yeso: new THREE.MeshStandardMaterial({ map: yD, normalMap: yN || plasterNor, normalScale: new THREE.Vector2(0.4, 0.4), roughness: 0.94, metalness: 0.0 }),
    sueloTR: new THREE.MeshStandardMaterial({ map: cargaTexTS('floor_diff.webp', true, 3, 2), normalMap: cargaTexTS('floor_nor.webp', false, 3, 2), roughness: 0.78, metalness: 0.02, envMapIntensity: 0.12 }),
    madera: new THREE.MeshStandardMaterial({ color: 0x9c7850, map: woodDiff, normalMap: woodNor, normalScale: new THREE.Vector2(0.5, 0.5), roughness: 0.82, metalness: 0.0 }),
    verdeMarco: new THREE.MeshStandardMaterial({ color: 0x244c36, roughness: 0.65, metalness: 0.04 }),
    hierro: new THREE.MeshStandardMaterial({ color: 0x282624, roughness: 0.76, metalness: 0.38, envMapIntensity: 0.08 }),
    lataTapa: new THREE.MeshStandardMaterial({ color: 0x9b9e96, roughness: 0.55, metalness: 0.55, envMapIntensity: 0.14 }),
    lata1: new THREE.MeshStandardMaterial({ map: creaEtiquetaLata('HARINA', '#2a4d3a'), roughness: 0.58, metalness: 0.25 }),
    lata2: new THREE.MeshStandardMaterial({ map: creaEtiquetaLata('ACEITE', '#6e4c2a'), roughness: 0.58, metalness: 0.25 }),
    lata3: new THREE.MeshStandardMaterial({ map: creaEtiquetaLata('AZÚCAR', '#6c2f26'), roughness: 0.58, metalness: 0.25 }),
    lino: new THREE.MeshStandardMaterial({ map: linenDiff, roughness: 0.95, metalness: 0.0, side: THREE.DoubleSide }),
    calendario: new THREE.MeshStandardMaterial({ map: creaCalendario1931(), roughness: 0.90, metalness: 0.0 }),
    corcho: new THREE.MeshStandardMaterial({ map: creaCorchoFacturas(), roughness: 0.92, metalness: 0.0 }),
    ladrilloSO: new THREE.MeshStandardMaterial({ color: 0x9a8478, map: ladD, normalMap: ladN, normalScale: new THREE.Vector2(1.0, 1.0), roughness: 0.93, metalness: 0.02, envMapIntensity: 0.05, side: THREE.DoubleSide }),
    calSO: new THREE.MeshStandardMaterial({ color: 0xd8cfc0, map: calTex, alphaTest: 0.5, transparent: false, roughness: 0.96, metalness: 0.0, envMapIntensity: 0.03, side: THREE.DoubleSide }),
    ladrilloHorno: new THREE.MeshStandardMaterial({ color: 0xd6bca0, map: ladD, normalMap: ladN, normalScale: new THREE.Vector2(1.05, 1.05), roughness: 0.94, metalness: 0.0, envMapIntensity: 0.05 }),
    losaSO: new THREE.MeshStandardMaterial({ color: 0xbcb6ac, map: losaD, normalMap: losaN, normalScale: new THREE.Vector2(0.85, 0.85), roughness: 0.68, metalness: 0.03, envMapIntensity: 0.10 }),
    peldano: new THREE.MeshStandardMaterial({ map: creaPeldanoTS(), roughness: 0.84, metalness: 0.02 }),
    hollinArco: new THREE.MeshBasicMaterial({ map: creaHollinArco(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 }),
    grietaLuz: new THREE.MeshBasicMaterial({ color: 0xc85c18, toneMapped: false }),
    grietaHalo: new THREE.MeshBasicMaterial({ map: creaHaloGrieta(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }),
    marcaArrastre: new THREE.MeshBasicMaterial({ color: 0x16120e, transparent: true, opacity: 0.58, depthWrite: false }),
    aoEsquina: new THREE.MeshBasicMaterial({ map: creaAOEsquina(), transparent: true, opacity: 0.62, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 }),
    sombraContacto: new THREE.MeshBasicMaterial({ map: creaSombraContacto(), transparent: true, opacity: 0.65, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 }),
    bombilla: new THREE.MeshBasicMaterial({ color: 0xffe0a4, toneMapped: false }),
  };
}

export { materialesTrastiendaSotano };
