/* Materiales de trastienda y sótano («La Miga Eterna»):
   Texturas CC0 locales de panaderia/tex/ + canvas procedurales propios (sin marcas reales). */
import { canvasTex, seeded } from '../../motor/gfx.js';

const TEX_BASE_TS = new URL('../../../panaderia/tex/', import.meta.url).href;

function cargaTexTS(file, srgb, rx = 1, ry = 1) {
  const t = new THREE.TextureLoader().load(TEX_BASE_TS + file);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.encoding = srgb ? THREE.sRGBEncoding : THREE.LinearEncoding;
  t.anisotropy = 4;
  return t;
}

/** Azulejo crema gastado 15×15 cm para el zócalo de la trastienda. */
function creaAzulejoTS() {
  const r = seeded(193171);
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#9f9584'; g.fillRect(0, 0, w, h);
    const n = 4, s = w / n;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const d = (r() - 0.5) * 18;
      g.fillStyle = `rgb(${Math.round(226 + d)},${Math.round(218 + d)},${Math.round(198 + d)})`;
      g.fillRect(x * s + 2, y * s + 2, s - 4, s - 4);
      g.fillStyle = `rgba(92,76,56,${0.05 + r() * 0.12})`;
      g.fillRect(x * s + 4 + r() * 24, y * s + 4 + r() * 24, 18 + r() * 20, 12 + r() * 22);
    }
  });
}

/** Ladrillo visto húmedo del sótano (o ladrillo distinto con mortero claro para horno 1931). */
function creaLadrilloTS(esHornoViejo = false) {
  const W = 512, H = 512, rows = 12, cols = 4, r = seeded(esHornoViejo ? 193182 : 193181);
  const rh = H / rows, cw = W / cols;
  const diff = canvasTex(W, H, (g) => {
    g.fillStyle = esHornoViejo ? '#b5a892' : '#4a433b'; g.fillRect(0, 0, W, H);
    for (let y = 0; y < rows; y++) {
      const off = (y % 2) * (cw / 2);
      for (let x = -1; x <= cols; x++) {
        const d = (r() - 0.5) * 30;
        let br = esHornoViejo ? 156 + d : 96 + d;
        let bg = esHornoViejo ? 102 + d * 0.65 : 58 + d * 0.5;
        let bb = esHornoViejo ? 68 + d * 0.45 : 44 + d * 0.4;
        if (!esHornoViejo && r() > 0.72) { br *= 0.75; bg *= 0.78; bb *= 0.80; }
        const C = v => Math.max(20, Math.min(220, Math.round(v)));
        g.fillStyle = `rgb(${C(br)},${C(bg)},${C(bb)})`;
        g.fillRect(x * cw + off + 3, y * rh + 3, cw - 6, rh - 6);
        g.fillStyle = `rgba(18,16,12,${0.10 + r() * 0.22})`;
        g.fillRect(x * cw + off + 5 + r() * 30, y * rh + 5 + r() * 14, 18 + r() * 36, 10 + r() * 16);
      }
    }
    if (!esHornoViejo) {
      // Manchas de cal desconchada y humedad
      for (let i = 0; i < 16; i++) {
        const cx = r() * W, cy = r() * H, rad = 28 + r() * 68;
        const gr = g.createRadialGradient(cx, cy, 4, cx, cy, rad);
        gr.addColorStop(0, r() > 0.45 ? 'rgba(204,196,178,0.28)' : 'rgba(24,22,18,0.34)');
        gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      }
    }
  });
  diff.wrapS = diff.wrapT = THREE.RepeatWrapping; diff.anisotropy = 4;
  return diff;
}

/** Suelo de losa de piedra húmeda para el sótano (con brillos suaves de humedad). */
function creaLosaSotanoTS() {
  const r = seeded(193185);
  const diff = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#332e28'; g.fillRect(0, 0, w, h);
    const n = 4, s = w / n;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const d = (r() - 0.5) * 18;
      g.fillStyle = `rgb(${Math.round(76 + d)},${Math.round(70 + d)},${Math.round(62 + d)})`;
      g.fillRect(x * s + 3, y * s + 3, s - 6, s - 6);
    }
    for (let i = 0; i < 12; i++) {
      const cx = r() * w, cy = r() * h, rad = 32 + r() * 72;
      const gr = g.createRadialGradient(cx, cy, 6, cx, cy, rad);
      gr.addColorStop(0, 'rgba(20,22,22,0.42)'); gr.addColorStop(1, 'rgba(20,22,22,0)');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    }
  });
  diff.wrapS = diff.wrapT = THREE.RepeatWrapping; diff.repeat.set(2, 2);
  return diff;
}

/** Peldaño de piedra con huella gastada más oscura en el centro. */
function creaPeldanoTS() {
  return canvasTex(256, 128, (g, w, h) => {
    g.fillStyle = '#6c655a'; g.fillRect(0, 0, w, h);
    const gr = g.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * 0.45);
    gr.addColorStop(0, 'rgba(38,34,28,0.52)'); gr.addColorStop(1, 'rgba(38,34,28,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
}

/** Calendario de pared de 1931 (sin marcas reales). */
function creaCalendario1931() {
  return canvasTex(256, 384, (g, w, h) => {
    g.fillStyle = '#eee4cc'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#1f4a35'; g.fillRect(0, 0, w, 92);
    g.strokeStyle = '#c9a24a'; g.lineWidth = 4; g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#e8cd86'; g.textAlign = 'center';
    g.font = 'bold 26px Georgia, serif'; g.fillText('1931', w / 2, 42);
    g.font = 'bold 18px Georgia, serif'; g.fillText('ABRIL', w / 2, 72);
    g.fillStyle = '#33291f'; g.font = '13px Georgia, serif';
    g.fillText('LA MIGA ETERNA · LA LATINA', w / 2, 118);
    g.font = 'bold 14px monospace';
    const dias = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
    dias.forEach((d, i) => g.fillText(d, 30 + i * 32, 154));
    g.font = '14px monospace';
    for (let n = 1; n <= 30; n++) {
      const col = (n + 1) % 7, row = Math.floor((n + 1) / 7);
      const px = 30 + col * 32, py = 186 + row * 34;
      if (n === 14) {
        g.strokeStyle = '#a62e22'; g.lineWidth = 2.5;
        g.beginPath(); g.arc(px, py - 4, 13, 0, Math.PI * 2); g.stroke();
      }
      g.fillStyle = col === 6 ? '#9a2c22' : '#2a241e';
      g.fillText(String(n), px, py);
    }
  });
}

/** Corcho con 3 facturas inventadas pinchadas. */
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
      g.font = 'bold 13px Georgia, serif'; g.fillText(l1, x + nw / 2, y + 46);
      g.fillText(l2, x + nw / 2, y + 64);
      g.font = '12px monospace'; g.fillText(l3, x + nw / 2, y + 98);
      g.font = 'bold 14px monospace'; g.fillText(l4, x + nw / 2, y + 126);
    }
  });
}

function materialesTrastiendaSotano() {
  const az = creaAzulejoTS(); az.wrapS = az.wrapT = THREE.RepeatWrapping; az.repeat.set(6, 2);
  const woodDiff = cargaTexTS('wood_diff.webp', true);
  const woodNor = cargaTexTS('wood_nor.webp', false);
  const plasterNor = cargaTexTS('plaster_nor.webp', false);
  const linenDiff = cargaTexTS('linen_diff.webp', true);
  const ladSo = creaLadrilloTS(false); ladSo.repeat.set(4, 2);
  const ladHo = creaLadrilloTS(true); ladHo.repeat.set(2, 2);
  return {
    azulejo: new THREE.MeshStandardMaterial({ map: az, roughness: 0.36, metalness: 0.04, envMapIntensity: 0.14 }),
    yeso: new THREE.MeshStandardMaterial({ color: 0xe6dcc5, normalMap: plasterNor, normalScale: new THREE.Vector2(0.45, 0.45), roughness: 0.94, metalness: 0.0 }),
    sueloTR: new THREE.MeshStandardMaterial({ color: 0x6a4430, map: cargaTexTS('floor_diff.webp', true, 3, 2), roughness: 0.85, metalness: 0.02 }),
    madera: new THREE.MeshStandardMaterial({ color: 0x9c7850, map: woodDiff, normalMap: woodNor, normalScale: new THREE.Vector2(0.5, 0.5), roughness: 0.82, metalness: 0.0 }),
    verdeMarco: new THREE.MeshStandardMaterial({ color: 0x244c36, roughness: 0.65, metalness: 0.04 }),
    hierro: new THREE.MeshStandardMaterial({ color: 0x282624, roughness: 0.72, metalness: 0.42, envMapIntensity: 0.10 }),
    lata: new THREE.MeshStandardMaterial({ color: 0x9b9e96, roughness: 0.52, metalness: 0.58, envMapIntensity: 0.18 }),
    lino: new THREE.MeshStandardMaterial({ map: linenDiff, roughness: 0.94, metalness: 0.0, side: THREE.DoubleSide }),
    calendario: new THREE.MeshStandardMaterial({ map: creaCalendario1931(), roughness: 0.90, metalness: 0.0 }),
    corcho: new THREE.MeshStandardMaterial({ map: creaCorchoFacturas(), roughness: 0.92, metalness: 0.0 }),
    ladrilloSO: new THREE.MeshStandardMaterial({ map: ladSo, normalMap: plasterNor, normalScale: new THREE.Vector2(0.85, 0.85), roughness: 0.92, metalness: 0.02, envMapIntensity: 0.06, side: THREE.DoubleSide }),
    ladrilloHorno: new THREE.MeshStandardMaterial({ map: ladHo, normalMap: plasterNor, normalScale: new THREE.Vector2(0.95, 0.95), roughness: 0.94, metalness: 0.0, envMapIntensity: 0.05 }),
    losaSO: new THREE.MeshStandardMaterial({ map: creaLosaSotanoTS(), normalMap: plasterNor, normalScale: new THREE.Vector2(0.6, 0.6), roughness: 0.52, metalness: 0.05, envMapIntensity: 0.14 }),
    peldano: new THREE.MeshStandardMaterial({ map: creaPeldanoTS(), roughness: 0.82, metalness: 0.02 }),
    grietaLuz: new THREE.MeshBasicMaterial({ color: 0xffaa48, toneMapped: false }),
    marcaArrastre: new THREE.MeshBasicMaterial({ color: 0x16120e, transparent: true, opacity: 0.55, depthWrite: false }),
    bombilla: new THREE.MeshBasicMaterial({ color: 0xffe0a4, toneMapped: false }),
  };
}

export { materialesTrastiendaSotano };
