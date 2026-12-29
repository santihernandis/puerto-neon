/* Materiales de trastienda y sótano («La Miga Eterna»):
   Reutiliza el azulejo 15×15, yeso, AO y sombras de contacto de la tienda (tex_pa/tex_pa2). */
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

/** Ladrillo desaturado del sótano con placas grandes de cal desconchada (máscara única, sin repetir). */
function creaBovedaCalUnica() {
  const W = 1024, H = 512, rows = 14, cols = 10, r = seeded(193301);
  const rh = H / rows, cw = W / cols;
  const diff = canvasTex(W, H, (g) => {
    g.fillStyle = '#3f3831'; g.fillRect(0, 0, W, H);
    for (let y = 0; y < rows; y++) {
      const off = (y % 2) * (cw / 2);
      for (let x = -1; x <= cols; x++) {
        const d = (r() - 0.5) * 20;
        const C = v => Math.max(24, Math.min(180, Math.round(v)));
        // Terracota tierra desaturada (sin rojo chillón)
        g.fillStyle = `rgb(${C(96 + d)},${C(72 + d * 0.7)},${C(58 + d * 0.55)})`;
        g.fillRect(x * cw + off + 2, y * rh + 2, cw - 4, rh - 4);
      }
    }
    // Humedad ascendente suave desde el suelo (y = 0 y y = H en la bóveda continua)
    for (const cy of [0, H]) {
      const gr = g.createLinearGradient(0, cy, 0, cy === 0 ? 110 : H - 110);
      gr.addColorStop(0, 'rgba(18,16,12,0.52)'); gr.addColorStop(1, 'rgba(18,16,12,0)');
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
    }
    // Grandes placas irregulares de cal desconchada con borde definido (más arriba que abajo)
    for (let i = 0; i < 7; i++) {
      const px = 80 + r() * (W - 160), py = H * (0.24 + r() * 0.52);
      const rx = 68 + r() * 110, ry = 42 + r() * 68;
      g.save();
      g.beginPath();
      for (let k = 0; k < 14; k++) {
        const a = (k / 14) * Math.PI * 2;
        const rad = 0.78 + r() * 0.36;
        const vx = px + Math.cos(a) * rx * rad, vy = py + Math.sin(a) * ry * rad;
        if (k === 0) g.moveTo(vx, vy); else g.lineTo(vx, vy);
      }
      g.closePath();
      g.fillStyle = 'rgba(192,182,162,0.68)'; g.fill();
      g.strokeStyle = 'rgba(72,62,48,0.65)'; g.lineWidth = 4; g.stroke();
      g.restore();
    }
  });
  diff.wrapS = diff.wrapT = THREE.ClampToEdgeWrapping;
  diff.anisotropy = 4;
  return diff;
}

/** Ladrillo ocre distinto para el horno viejo tapiado de 1931 (mortero claro + hollín en arco). */
function creaLadrilloHornoViejo() {
  const W = 512, H = 512, rows = 12, cols = 4, r = seeded(193312);
  const rh = H / rows, cw = W / cols;
  return canvasTex(W, H, (g) => {
    g.fillStyle = '#afa18b'; g.fillRect(0, 0, W, H);
    for (let y = 0; y < rows; y++) {
      const off = (y % 2) * (cw / 2);
      for (let x = -1; x <= cols; x++) {
        const d = (r() - 0.5) * 24;
        const C = v => Math.max(28, Math.min(210, Math.round(v)));
        g.fillStyle = `rgb(${C(138 + d)},${C(96 + d * 0.65)},${C(72 + d * 0.5)})`;
        g.fillRect(x * cw + off + 4, y * rh + 4, cw - 8, rh - 8);
      }
    }
    // Hollín oscuro concentrado alrededor del arco superior
    const s = g.createRadialGradient(W * 0.5, H * 0.55, 45, W * 0.5, H * 0.48, 220);
    s.addColorStop(0, 'rgba(16,12,8,0.58)'); s.addColorStop(1, 'rgba(16,12,8,0)');
    g.fillStyle = s; g.fillRect(0, 0, W, H);
  });
}

function creaLosaSotanoTS() {
  const r = seeded(193185);
  const diff = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#332e28'; g.fillRect(0, 0, w, h);
    const n = 4, s = w / n;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const d = (r() - 0.5) * 18;
      g.fillStyle = `rgb(${Math.round(78 + d)},${Math.round(72 + d)},${Math.round(64 + d)})`;
      g.fillRect(x * s + 3, y * s + 3, s - 6, s - 6);
    }
    for (let i = 0; i < 8; i++) {
      const cx = r() * w, cy = r() * h, rad = 36 + r() * 72;
      const gr = g.createRadialGradient(cx, cy, 8, cx, cy, rad);
      gr.addColorStop(0, 'rgba(20,22,22,0.34)'); gr.addColorStop(1, 'rgba(20,22,22,0)');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    }
  });
  diff.wrapS = diff.wrapT = THREE.RepeatWrapping; diff.repeat.set(2, 2);
  return diff;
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

/** Etiqueta vintage inventada para latas/botes de almacén. */
function creaEtiquetaLata(texto, bg) {
  return canvasTex(256, 128, (g, w, h) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.fillStyle = '#efe4cc'; g.fillRect(0, 26, w, 76);
    g.strokeStyle = '#6c5334'; g.lineWidth = 3; g.strokeRect(4, 30, w - 8, 68);
    g.fillStyle = '#2a2118'; g.textAlign = 'center';
    g.font = 'bold 26px Georgia, serif'; g.fillText(texto, w / 2, 73);
  });
}

function creaHaloGrieta() {
  return canvasTex(128, 256, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w * 0.48);
    gr.addColorStop(0, 'rgba(255,176,68,0.88)'); gr.addColorStop(0.4, 'rgba(255,108,24,0.34)');
    gr.addColorStop(1, 'rgba(255,80,10,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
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
    ladrilloSO: new THREE.MeshStandardMaterial({ map: creaBovedaCalUnica(), normalMap: plasterNor, normalScale: new THREE.Vector2(0.75, 0.75), roughness: 0.93, metalness: 0.02, envMapIntensity: 0.05, side: THREE.DoubleSide }),
    ladrilloHorno: new THREE.MeshStandardMaterial({ map: creaLadrilloHornoViejo(), normalMap: plasterNor, normalScale: new THREE.Vector2(0.95, 0.95), roughness: 0.95, metalness: 0.0, envMapIntensity: 0.04 }),
    losaSO: new THREE.MeshStandardMaterial({ map: creaLosaSotanoTS(), normalMap: plasterNor, normalScale: new THREE.Vector2(0.6, 0.6), roughness: 0.54, metalness: 0.05, envMapIntensity: 0.12 }),
    peldano: new THREE.MeshStandardMaterial({ map: creaPeldanoTS(), roughness: 0.84, metalness: 0.02 }),
    grietaLuz: new THREE.MeshBasicMaterial({ color: 0xffc66e, toneMapped: false }),
    grietaHalo: new THREE.MeshBasicMaterial({ map: creaHaloGrieta(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }),
    marcaArrastre: new THREE.MeshBasicMaterial({ color: 0x16120e, transparent: true, opacity: 0.58, depthWrite: false }),
    aoEsquina: new THREE.MeshBasicMaterial({ map: creaAOEsquina(), transparent: true, opacity: 0.58, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 }),
    sombraContacto: new THREE.MeshBasicMaterial({ map: creaSombraContacto(), transparent: true, opacity: 0.65, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 }),
    bombilla: new THREE.MeshBasicMaterial({ color: 0xffe0a4, toneMapped: false }),
  };
}

export { materialesTrastiendaSotano };
