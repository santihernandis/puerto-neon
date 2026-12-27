/* El cuarto de la Ronda: dibujos (gotelé, terrazo, atlas de papeles y manchas) y todo lo que hay puesto en la casa.
   Lo que se mueve o cambia se guarda en C.af para que lo maneje afueras.js. */
import { Batch, bx, canvasTex, lin, seeded } from '../../motor/gfx.js';

const afR = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const afC = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const afT = (g, t, x, y, px, c, al = 'center', f = 'system-ui,sans-serif') => { g.fillStyle = c; g.font = `700 ${px}px ${f}`; g.textAlign = al; g.textBaseline = 'middle'; g.fillText(t, x, y); };
const afLineas = (g, x, y, w, n, paso, c, r) => { for (let i = 0; i < n; i++) afR(g, x, y + i * paso, w * (.55 + r() * .45), 3, c); };
const AF_MANO = '"Comic Sans MS","Segoe Print",cursive';
// mancha blanda e irregular
const afMancha = (g, x, y, rx, ry, col, a, r, n = 26) => { for (let i = 0; i < n; i++) { const px = x + (r() - .5) * rx, py = y + (r() - .5) * ry, q = (rx + ry) * (.08 + r() * .14), d = g.createRadialGradient(px, py, 0, px, py, q); d.addColorStop(0, `rgba(${col},${a})`); d.addColorStop(.8, `rgba(${col},${a * .5})`); d.addColorStop(1, `rgba(${col},0)`); g.fillStyle = d; g.fillRect(px - q, py - q, q * 2, q * 2); } };

/* ---------- atlas: [x, y, w, h] en un lienzo de 2048 ---------- */
const AF_AT = {
  rombos: [0, 0, 420, 600], flores: [430, 0, 300, 520], bano: [740, 0, 300, 200], humedad: [1050, 0, 480, 360], gotera: [1540, 0, 420, 420],
  cerco: [0, 620, 440, 300], azulejo: [450, 620, 512, 384], ducha: [970, 430, 300, 512], peces: [1280, 430, 512, 512], felpudo: [740, 210, 300, 180],
  abelardo: [0, 940, 300, 360], nota: [310, 1020, 300, 300], cajaA: [620, 1020, 300, 160], cajaB: [620, 1190, 300, 160], cajaC: [930, 960, 300, 160],
  guia: [930, 1130, 260, 180], yogur: [1200, 960, 160, 120], lata: [1200, 1090, 200, 100], cuadro: [1420, 960, 260, 320], reloj: [1690, 960, 200, 200],
  grieta: [1800, 430, 240, 300], tiza: [1800, 750, 240, 190], libro: [1690, 1170, 200, 260], espejo: [0, 1340, 360, 480], sello: [370, 1340, 340, 240], redonda: [730, 1340, 400, 400],
};
function afPintaAtlas(g) {
  const r = seeded(91), en = (n, f) => { const [x, y, w, h] = AF_AT[n]; g.save(); g.translate(x, y); g.beginPath(); g.rect(0, 0, w, h); g.clip(); f(w, h); g.restore(); };
  en('rombos', (w, h) => { afR(g, 14, 22, w - 28, h - 44, '#6b4226'); for (let i = 0; i < 40; i++) { afR(g, 18 + i * 9.8, 2, 3, 22, '#b89a70'); afR(g, 18 + i * 9.8, h - 24, 3, 22 - r() * 12, '#b89a70'); }
    afR(g, 30, 38, w - 60, h - 76, '#c9691c'); afR(g, 46, 54, w - 92, h - 108, '#5a341e');
    for (let j = 0; j < 4; j++) for (let i = 0; i < 2; i++) { const cx = w / 2 - 80 + i * 160, cy = 120 + j * 120; [[70, 56, '#d97a22'], [50, 40, '#4a2a17'], [30, 24, '#e2a33a'], [12, 10, '#7c2f14']].forEach(([a, b, c]) => { g.fillStyle = c; g.beginPath(); g.moveTo(cx - a, cy); g.lineTo(cx, cy - b); g.lineTo(cx + a, cy); g.lineTo(cx, cy + b); g.fill(); }); }
    for (let i = 0; i < 2200; i++) afR(g, 30 + r() * (w - 60), 38 + r() * (h - 76), 2, 5, `rgba(${r() < .5 ? '40,20,8' : '235,200,150'},.3)`); afMancha(g, w * .5, h * .56, 200, 300, '178,160,130', .2, r, 34); afMancha(g, 110, 140, 90, 70, '40,25,15', .25, r, 10); });
  en('flores', (w, h) => { afR(g, 8, 8, w - 16, h - 16, '#8a9a4a'); afR(g, 22, 22, w - 44, h - 44, '#c9b96a'); for (let j = 0; j < 7; j++) for (let i = 0; i < 4; i++) { const x = 50 + i * 66 + (j % 2) * 30, y = 56 + j * 68; for (let k = 0; k < 6; k++) afC(g, x + Math.cos(k * 1.047) * 16, y + Math.sin(k * 1.047) * 16, 12, (i + j) % 3 ? '#a9507a' : '#5f6fae'); afC(g, x, y, 10, '#e8d23a'); afC(g, x + 32, y + 30, 8, '#5d7a34'); } for (let i = 0; i < 700; i++) afR(g, r() * w, r() * h, 2, 4, 'rgba(60,50,20,.25)'); });
  en('bano', (w, h) => { afR(g, 6, 6, w - 12, h - 12, '#3fb8ae'); for (let i = 0; i < 2400; i++) afC(g, 10 + r() * (w - 20), 10 + r() * (h - 20), 2 + r() * 4, r() < .5 ? '#55cfc2' : '#2f9a93'); afC(g, 150, 100, 52, '#e98aa8'); afC(g, 132, 88, 8, '#402030'); afC(g, 168, 88, 8, '#402030'); g.strokeStyle = '#402030'; g.lineWidth = 6; g.beginPath(); g.arc(150, 104, 26, .3, 2.8); g.stroke(); });
  en('redonda', (w, h) => { ['#7a3f6a', '#c9a02c', '#5f7a3a', '#c2642a', '#7a3f6a', '#8fa3a0', '#c9a02c', '#9a3a3a'].forEach((c, i) => afC(g, w / 2, h / 2, 196 - i * 24, c)); for (let i = 0; i < 1600; i++) { const a = r() * 6.29, q = Math.sqrt(r()) * 192; afR(g, w / 2 + Math.cos(a) * q, h / 2 + Math.sin(a) * q, 7, 3, r() < .5 ? 'rgba(30,20,10,.3)' : 'rgba(240,225,190,.3)'); } afMancha(g, 250, 250, 130, 110, '70,50,25', .25, r, 16); });
  en('humedad', (w, h) => { afMancha(g, w / 2, h * .42, w * .7, h * .5, '118,92,48', .16, r, 40); afMancha(g, w * .4, h * .34, w * .34, h * .26, '96,78,40', .2, r, 18); for (let i = 0; i < 140; i++) afC(g, w * .2 + r() * w * .45, h * .1 + r() * h * .4, 1 + r() * 2.5, 'rgba(52,62,38,.6)'); });
  en('gotera', (w, h) => { for (const [q, a] of [[180, .14], [130, .14], [80, .18], [40, .25]]) afMancha(g, w / 2, h / 2, q * 1.4, q * 1.2, '128,96,46', a, r, 16); });
  en('cerco', (w, h) => { afR(g, 0, 0, w, h, 'rgba(70,52,28,.3)'); afR(g, 14, 14, w - 28, h - 28, 'rgba(236,222,186,.55)'); afT(g, 'aquí había una tele', w / 2, h / 2 - 30, 44, 'rgba(70,52,30,.95)', 'center', AF_MANO); for (const [x, y] of [[40, 40], [w - 40, 40], [40, h - 40], [w - 40, h - 40]]) { afC(g, x, y, 7, '#4a4338'); afC(g, x, y, 3, '#a59a84'); } afT(g, 'se la llevó el sobrino', w / 2, h - 80, 34, '#8a7c5e', 'center', AF_MANO); });
  en('azulejo', (w, h) => { for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) { const x = i * 128, y = j * 128, c = ['#d8d2b4', '#cfc9a8', '#ded8ba'][(i + j * 2) % 3]; afR(g, x, y, 128, 128, '#8b8466'); afR(g, x + 3, y + 3, 122, 122, c); if ((i * 3 + j) % 4 === 1) { for (let k = 0; k < 8; k++) afC(g, x + 64 + Math.cos(k * .785) * 24, y + 64 + Math.sin(k * .785) * 24, 10, '#c9691c'); afC(g, x + 64, y + 64, 14, '#7a8a3a'); } } afMancha(g, 300, 260, 200, 120, '150,100,30', .22, r, 24); g.strokeStyle = '#6c654c'; g.lineWidth = 2; g.beginPath(); g.moveTo(140, 8); g.lineTo(186, 70); g.lineTo(178, 126); g.stroke(); });
  en('ducha', (w, h) => { afR(g, 0, 0, w, h, '#8f9a8c'); for (let j = 0; j < 12; j++) for (let i = 0; i < 6; i++) { afR(g, i * 50 + 2, j * 44 + 2, 47, 41, r() < .08 ? '#7d9a92' : ['#b9c7b6', '#c2cdbd', '#b0c0b0'][(i + j) % 3]); } afMancha(g, w / 2, h - 40, 300, 100, '70,80,40', .2, r, 20); });
  en('peces', (w, h) => { afR(g, 0, 0, w, h, '#bfe3e6'); for (let x = 0; x < w; x += 40) afR(g, x, 0, 18, h, 'rgba(255,255,255,.25)'); for (let j = 0; j < 6; j++) for (let i = 0; i < 4; i++) { const x = 70 + i * 128 + (j % 2) * 60 - 30, y = 50 + j * 84, c = ['#e8742c', '#d9435f', '#e8b32c', '#3b7fc4'][(i + j * 3) % 4], s = (i + j) % 2 ? 1 : -1; g.fillStyle = c; g.beginPath(); g.ellipse(x, y, 34, 19, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(x - s * 28, y); g.lineTo(x - s * 56, y - 20); g.lineTo(x - s * 56, y + 20); g.fill(); afC(g, x + s * 17, y - 5, 6, '#fff'); afC(g, x + s * 18, y - 5, 3, '#222'); afC(g, x + s * 44, y - 22, 4, 'rgba(255,255,255,.9)'); } afMancha(g, w / 2, h, w, 90, '110,100,50', .25, r, 16); });
  en('felpudo', (w, h) => { afR(g, 0, 0, w, h, '#8a6a3c'); for (let i = 0; i < 1500; i++) afR(g, r() * w, r() * h, 2, 6, r() < .5 ? '#a8854e' : '#6a4f2a'); afT(g, 'BIENVENIDO', w / 2, h / 2 - 22, 40, '#3a2812'); afT(g, '(más o menos)', w / 2, h / 2 + 32, 26, '#3a2812'); });
  en('abelardo', (w, h) => { afR(g, 0, 0, w, h, '#efe6d2'); afR(g, 18, 18, w - 36, h - 76, '#b9a583'); afC(g, 150, 132, 58, '#caa27e'); afR(g, 88, 190, 124, 94, '#4d5a52'); afC(g, 120, 82, 14, '#d8d4cc'); afC(g, 182, 84, 14, '#d8d4cc'); g.strokeStyle = '#3a2a1c'; g.lineWidth = 4; for (const x of [126, 174]) { g.beginPath(); g.arc(x, 126, 17, 0, 7); g.stroke(); } afR(g, 143, 124, 14, 4, '#3a2a1c'); afR(g, 122, 160, 56, 14, '#d8d4cc'); afR(g, 108, 196, 84, 8, '#e0b44a'); afT(g, 'Abelardo · 1978', w / 2, h - 32, 27, '#3a2a1c', 'center', AF_MANO); });
  en('nota', (w, h) => { afR(g, 0, 0, w, h, '#f4e7a1'); afR(g, 100, 0, 100, 30, 'rgba(200,190,150,.8)'); ['Para el que venga:', 'el agua caliente', 'dura 8 segundos.', 'El sofá muerde.', 'La casa es buena.', 'Cuídala.  — A.'].forEach((t, i) => afT(g, t, w / 2, 58 + i * 42, i === 0 ? 29 : 26, '#33406a', 'center', AF_MANO)); });
  const caja = (n, a, b) => en(n, (w, h) => { afR(g, 0, 0, w, h, '#b08a58'); afR(g, 0, 0, w, 26, '#c8a873'); afMancha(g, 240, 120, 120, 80, '80,50,20', .2, r, 10); afT(g, a, w / 2, 68, 40, '#1d1a16', 'center', AF_MANO); afT(g, b, w / 2, 118, 27, '#1d1a16', 'center', AF_MANO); });
  caja('cajaA', 'COCINA ?', 'o baño. ni idea'); caja('cajaB', 'LIBROS', 'pesa un muerto'); caja('cajaC', 'VARIOS', '¡¡NO ABRIR!!');
  en('guia', (w, h) => { afR(g, 0, 0, w, h, '#e8c22a'); afT(g, 'GUÍA', w / 2, 46, 52, '#222'); afT(g, 'TELEFÓNICA DE LA RONDA', w / 2, 98, 18, '#222'); afT(g, 'Páginas amarillentas · 1997', w / 2, 130, 17, '#222'); afT(g, '☎', w / 2, 160, 30, '#222'); });
  en('yogur', (w, h) => { afR(g, 0, 0, w, h, '#fbfbf6'); afR(g, 0, 74, w, 46, '#d9435f'); afT(g, 'YOGUR', w / 2, 30, 34, '#b02a48'); afT(g, 'del montón', w / 2, 58, 19, '#555'); afT(g, 'sabor fresa-ish', w / 2, 98, 18, '#fff'); });
  en('lata', (w, h) => { afR(g, 0, 0, w, h, '#2f6a9a'); afR(g, 0, 0, w, 14, '#e0b44a'); afT(g, 'SARDINILLAS', w / 2, 42, 28, '#fff'); afT(g, 'La Gaviota Tuerta', w / 2, 74, 19, '#f4d88a'); });
  en('cuadro', (w, h) => { afR(g, 0, 0, w, h, '#7a5a2c'); afR(g, 16, 16, w - 32, h - 32, '#9fc4d6'); afR(g, 16, 190, w - 32, 114, '#4f7f9a'); afC(g, 190, 80, 30, '#f2d46a'); g.fillStyle = '#8c3a2a'; g.beginPath(); g.moveTo(60, 214); g.lineTo(180, 214); g.lineTo(154, 242); g.lineTo(86, 242); g.fill(); g.fillStyle = '#f2eee2'; g.beginPath(); g.moveTo(122, 100); g.lineTo(122, 206); g.lineTo(66, 206); g.fill(); afT(g, 'Recuerdo de la playa', w / 2, h - 36, 18, '#10202a'); });
  en('reloj', (w, h) => { afC(g, 100, 100, 98, '#a33a2c'); afC(g, 100, 100, 82, '#f4efdd'); for (let i = 1; i <= 12; i++) afT(g, i, 100 + Math.sin(i * .5236) * 64, 100 - Math.cos(i * .5236) * 64, 19, '#222'); g.strokeStyle = '#222'; g.lineWidth = 7; g.beginPath(); g.moveTo(100, 100); g.lineTo(68, 80); g.moveTo(100, 100); g.lineTo(108, 40); g.stroke(); afT(g, 'atrasa', 100, 134, 17, '#8a3a2a'); });
  en('grieta', (w, h) => { g.strokeStyle = 'rgba(50,40,28,.75)'; let x = 120, y = 0; g.beginPath(); g.moveTo(x, y); while (y < h) { x += (r() - .5) * 44; y += 14 + r() * 18; g.lineWidth = 3 - y / h * 2; g.lineTo(x, y); if (r() < .25) { g.lineTo(x + (r() - .5) * 90, y + 30); g.moveTo(x, y); } } g.stroke(); });
  en('tiza', (w, h) => { g.strokeStyle = 'rgba(60,45,30,.8)'; g.lineWidth = 3; for (let j = 0; j < 3; j++) for (let k = 0; k < 4; k++) { const x = 16 + k * 56, y = 20 + j * 52; if (j === 2 && k > 1) break; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(x + i * 9, y); g.lineTo(x + i * 9 + 3, y + 34); g.stroke(); } g.beginPath(); g.moveTo(x - 6, y + 28); g.lineTo(x + 36, y + 6); g.stroke(); } afT(g, 'días sin ascensor', w / 2, h - 16, 21, '#4a3a28', 'center', AF_MANO); });
  en('libro', (w, h) => { afR(g, 0, 0, w, h, '#6a2a2a'); afR(g, 10, 10, w - 20, h - 20, '#83363a'); afT(g, 'AMOR EN', w / 2, 70, 30, '#f0d9a0'); afT(g, 'EL TERCERO', w / 2, 108, 27, '#f0d9a0'); afT(g, 'IZQUIERDA', w / 2, 142, 27, '#f0d9a0'); afT(g, 'R. Valdelomar', w / 2, 220, 20, '#f0d9a0'); });
  en('espejo', (w, h) => { const d = g.createLinearGradient(0, 0, w, h); d.addColorStop(0, '#93a7ac'); d.addColorStop(.45, '#c9d8da'); d.addColorStop(.55, '#a9bcc0'); d.addColorStop(1, '#6c8288'); g.fillStyle = d; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(20,30,34,.8)'; const c = [250, 140]; for (let k = 0; k < 9; k++) { const a = k * .7 + .2; g.lineWidth = 2; g.beginPath(); g.moveTo(...c); g.lineTo(c[0] + Math.cos(a) * 110 + r() * 40, c[1] + Math.sin(a) * 120); g.lineTo(c[0] + Math.cos(a) * 420, c[1] + Math.sin(a) * 440); g.stroke(); } afC(g, ...c, 7, '#3a4a50'); afT(g, '¡GUAPO!', 110, 420, 40, 'rgba(190,40,70,.85)', 'center', AF_MANO); afMancha(g, 30, 470, 140, 100, '60,60,40', .3, r, 12); });
  en('sello', (w, h) => { afR(g, 0, 0, w, h, '#eee8d8'); afT(g, 'CERRAJERÍA PACHÓN', w / 2, 34, 25, '#8c2a22'); afT(g, '24 horas · casi todas', w / 2, 70, 21, '#333'); afLineas(g, 30, 105, 280, 5, 24, '#9a9486', r); });
}
/* ---------- materiales propios ---------- */
function afMateriales(M) {
  const rep = (w, h, f) => { const r = seeded(w + h + 3); return canvasTex(w, h, g => f(g, w, h, r)); }, lam = t => new THREE.MeshLambertMaterial({ map: t, vertexColors: true });
  // pared: una repetición cubre los 2,5 m de alto
  M.af_gotele = lam(rep(512, 512, (g, w, h, r) => { afR(g, 0, 0, w, h, '#e6e1d2'); for (let i = 0; i < 4200; i++) { const x = r() * w, y = r() * h, q = .7 + r() * 1.5; afC(g, x + 1.4, y + 1.6, q, 'rgba(70,55,30,.17)'); afC(g, x, y, q, 'rgba(255,253,240,.55)'); } const d = g.createLinearGradient(0, h, 0, h * .72); d.addColorStop(0, 'rgba(70,50,24,.34)'); d.addColorStop(1, 'rgba(70,50,24,0)'); g.fillStyle = d; g.fillRect(0, h * .72, w, h * .28); afR(g, 0, h - 16, w, 16, '#6e5a44'); afR(g, 0, h - 19, w, 3, '#cbbfa6'); }));
  M.af_terrazo = lam(rep(512, 512, (g, w, h, r) => { for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const c = 148 + r() * 10 | 0; afR(g, i * 128, j * 128, 128, 128, `rgb(${c},${c - 5},${c - 15})`); } for (let i = 0; i < 7500; i++) afC(g, r() * w, r() * h, .6 + r() * r() * 3.2, ['#66625a', '#c4bfb1', '#86705a', '#55514a', '#a5a095'][r() * 5 | 0]); for (let i = 0; i <= 4; i++) { afR(g, i * 128 - 2, 0, 3, h, '#6e685a'); afR(g, 0, i * 128 - 2, w, 3, '#6e685a'); } for (let i = 0; i < 40; i++) afMancha(g, 30 + r() * (w - 60), 30 + r() * (h - 60), 50, 40, '74,56,30', .05, r, 8); g.strokeStyle = 'rgba(50,42,30,.45)'; g.lineWidth = 1.5; for (let i = 0; i < 14; i++) { const x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + r() * 50 - 25, y + r() * 50 - 25); g.stroke(); } }));
  M.af_terrazo.map.repeat.set(2.08, 2.08);      // la pared usa 2,5 m por repetición; el suelo, 1,2
  const t = canvasTex(2048, 2048, afPintaAtlas); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  M.af_deco = new THREE.MeshLambertMaterial({ map: t, vertexColors: true, transparent: true, alphaTest: .02, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
}
const afUV = n => { const [x, y, w, h] = AF_AT[n], a = x / 2048, b = (x + w) / 2048, c = 1 - (y + h) / 2048, d = 1 - y / 2048; return [[a, c], [b, c], [b, d], [a, d]]; };
// en pared (mirando a «a»), en el suelo y en el techo
const afPared = (K, n, x, y, z, w, h, a = 0) => { const s = Math.sin(a), k = Math.cos(a), p = (u, v) => [x + u * k, y + v, z - u * s]; K.lote(x, z, 'af_deco').quad(p(-w / 2, -h / 2), p(w / 2, -h / 2), p(w / 2, h / 2), p(-w / 2, h / 2), afUV(n), '#ffffff'); };
const afSuelo = (K, n, x, z, w, d, a = 0, y = .006) => { const s = Math.sin(a), k = Math.cos(a), p = (u, v) => [x + u * k + v * s, y, z - u * s + v * k]; K.lote(x, z, 'af_deco').quad(p(-w / 2, d / 2), p(w / 2, d / 2), p(w / 2, -d / 2), p(-w / 2, -d / 2), afUV(n), '#ffffff'); };
const afTecho = (K, n, x, z, w, d, y) => { const p = (u, v) => [x + u, y, z + v]; K.lote(x, z, 'af_deco').quad(p(-w / 2, -d / 2), p(w / 2, -d / 2), p(w / 2, d / 2), p(-w / 2, d / 2), afUV(n), '#ffffff'); };
// lámina suelta con un trozo del atlas (para lo que se mueve)
function afPlano(M, n, w, h) { const g = new THREE.PlaneGeometry(w, h), [a, b, c, d] = afUV(n), u = g.attributes.uv; [d, c, a, b].forEach((p, i) => u.setXY(i, p[0], p[1])); g.setAttribute('color', new THREE.Float32BufferAttribute(new Array(12).fill(1), 3)); return new THREE.Mesh(g, M.af_deco); }
const afGrupo = (K, x, z, y = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); K.suelto(x, z, g); (K.C.af.grupos || (K.C.af.grupos = [])).push(g); return g; };
// cada pieza suelta acaba en una malla por material; las de color liso comparten uno
function afFunde(g, liso) {
  const lotes = new Map();
  for (const o of [...g.children]) {
    if (!o.isMesh) { afFunde(o, liso); continue; } const m = o.material, propio = m.map || m.isMeshBasicMaterial, k = propio ? m : liso; let b = lotes.get(k); if (!b) lotes.set(k, b = new Batch()); o.updateMatrix();
    b.add(o.geometry, propio ? '#ffffff' : '#' + m.color.clone().convertLinearToSRGB().getHexString(), o.matrix); g.remove(o);
  }
  for (const [m, b] of lotes) g.add(new THREE.Mesh(b.geo(), m));
}
const afBrillo = c => new THREE.MeshBasicMaterial({ color: lin(c), toneMapped: false });
// cilindro entre dos puntos cualesquiera (patas torcidas, tubos, cables)
function afPalo(K, a, b, r, col, mat, seg = 6) { const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), l = d.length(), q = new THREE.CylinderGeometry(r, r, l, seg); q.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()))); K.geo((a[0] + b[0]) / 2, (a[2] + b[2]) / 2, q.translate(0, (a[1] + b[1]) / 2, 0), col, mat); }

/* ---------- cocina y salón ---------- */
function afCocina(K, C) {
  const A = C.af, M = C.OB.mats;
  // azulejo sobre la encimera y encimera corta
  for (const z of [-.35, .65]) afPared(K, 'azulejo', -4.905, 1.22, z, 1, .66, Math.PI / 2);
  // fogón de camping sobre mueble sin puerta
  for (const z of [-.87, -.05]) K.c(-4.66, 0, z, .52, .84, .04, '#8a6a46'); K.c(-4.9, 0, -.46, .03, .84, .8, '#6d5236'); K.c(-4.66, .4, -.46, .5, .03, .8, '#8a6a46'); K.c(-4.66, .84, -.46, .58, .045, .9, '#a98a62'); K.solido(-4.66, -.46, .56, .9, .9);
  K.cil(-4.66, .43, -.62, .15, .17, .13, '#5a5f62', 12, 'metal'); K.cil(-4.66, .56, -.62, .185, .185, .02, '#3c4042', 12, 'metal'); K.c(-4.66, .43, -.24, .2, .24, .16, '#d9c27a'); K.c(-4.6, .06, -.55, .16, .22, .18, '#3f7a52'); K.cil(-4.6, .06, -.25, .07, .07, .3, '#c9582c', 9);
  K.c(-4.66, .885, -.5, .36, .09, .56, '#2f5f8a', 0, 'metal'); K.c(-4.47, .9, -.5, .02, .05, .1, '#d8d2c4'); for (const z of [-.64, -.36]) { K.cil(-4.66, .975, z, .085, .085, .012, '#1c1e20', 12, 'metal'); for (let i = 0; i < 4; i++) K.g(-4.66, .987, z, .19, .012, .016, i * .785, '#111316'); }
  // bombona azul
  K.cil(-4.62, 0, -1.2, .15, .15, .46, '#2a6fb0', 14, 'liso'); K.bola(-4.62, .47, -1.2, .15, .07, .15, '#2a6fb0', 12); K.cil(-4.62, .5, -1.2, .03, .03, .08, '#c9a24a', 8, 'metal'); afPalo(K, [-4.62, .57, -1.2], [-4.72, .9, -.9], .012, '#d96a2c'); K.solido(-4.62, -1.2, .3, .3, .55);
  // fregadero con el plato en remojo y cortinilla de cuadros debajo
  K.c(-4.66, .84, .5, .58, .05, .96, '#c8ccca', 0, 'metal'); K.c(-4.66, .89, .5, .42, .004, .6, '#56646a', 0, 'metal'); for (const [x, z, w, d] of [[-4.45, .5, .03, .64], [-4.87, .5, .03, .64], [-4.66, .19, .44, .03], [-4.66, .81, .44, .03]]) K.c(x, .89, z, w, .03, d, '#d6dad8', 0, 'metal');
  K.cil(-4.64, .895, .44, .11, .13, .016, '#efe9da', 14); K.cil(-4.64, .912, .44, .07, .07, .004, '#c08a3a', 10); K.g(-4.6, .915, .5, .16, .012, .02, .7, '#b9bfc0', 'metal'); K.cil(-4.68, .9, .68, .045, .05, .09, '#d9c8a0', 9);
  afPalo(K, [-4.86, .89, .5], [-4.86, 1.12, .5], .018, '#b9c0c0', 'metal'); afPalo(K, [-4.86, 1.12, .5], [-4.66, 1.08, .5], .016, '#b9c0c0', 'metal'); K.cil(-4.86, .92, .62, .022, .022, .05, '#b9c0c0', 8, 'metal');
  for (let i = 0; i < 9; i++) K.c(-4.43 - (i % 2) * .012, .3, .08 + i * .105, .015, .54, .1, i % 2 ? '#b8433a' : '#d9cdb4', 0, 'tela'); afPalo(K, [-4.43, .845, .02], [-4.43, .845, .98], .007, '#8d8f90', 'metal'); for (const z of [.03, .97]) K.c(-4.66, 0, z, .52, .84, .03, '#7a5c3c'); K.solido(-4.66, .5, .58, .96, .92);
  A.gota = afGrupo(K, -4.66, .5, 1.06); bx(A.gota, 0, 0, 0, .016, .026, .016, '#9fd0e0');
  // balda con botes, sartén colgada y trapo
  K.c(-4.82, 1.66, .05, .18, .03, 1.7, '#8a6a46'); for (const z of [-.7, .8]) K.g(-4.86, 1.56, z, .1, .1, .03, 0, '#5a4430');
  [['#c9582c', -.68, .16], ['#d9cdb4', -.5, .2], ['#7a8a3a', -.33, .13]].forEach(([c, z, h]) => { K.cil(-4.82, 1.69, z, .065, .065, h, c, 10); K.cil(-4.82, 1.69 + h, z, .05, .05, .025, '#5a4430', 9); });
  K.c(-4.82, 1.69, .02, .12, .23, .16, '#e0b44a'); K.c(-4.82, 1.69, .2, .11, .19, .1, '#3f6f9a'); K.cil(-4.82, 1.69, .38, .05, .05, .2, '#4f7a3f', 9); K.cil(-4.82, 1.89, .38, .018, .03, .06, '#4f7a3f', 8);
  A.lata = afGrupo(K, -4.8, .66, 1.69); for (const [y, z] of [[.025, 0], [.075, .01]]) { bx(A.lata, 0, y, z, .09, .045, .16, '#a8b0b4'); const e = afPlano(M, 'lata', .15, .044); e.position.set(.047, y, z); e.rotation.y = Math.PI / 2; A.lata.add(e); }
  K.cil(-4.82, 1.69, .84, .09, .07, .08, '#b9c0c4', 12, 'metal'); afPalo(K, [-4.88, 1.56, -.2], [-4.88, 1.42, -.2], .008, '#55595c'); K.g(-4.875, 1.14, -.2, .03, .28, .28, 0, '#22262a', 'metal'); K.c(-4.875, 1.4, -.2, .02, .05, .03, '#22262a');
  K.c(-4.87, 1.2, .98, .02, .36, .2, '#c8b25a', 0, 'tela'); K.c(-4.858, 1.26, .98, .005, .05, .2, '#a5443a', 0, 'tela');
  // nevera pequeña, hueca para poder abrirla
  const nz = 1.45; K.c(-4.88, 0, nz, .08, 1.34, .62, '#e4e2d6'); for (const s of [-1, 1]) K.c(-4.66, 0, nz + s * .29, .48, 1.34, .04, '#e4e2d6'); K.c(-4.66, 0, nz, .48, .12, .54, '#d4d2c6'); K.c(-4.66, 1.28, nz, .48, .06, .54, '#e4e2d6'); K.c(-4.835, .12, nz, .01, 1.16, .54, '#f2f6f4');
  for (const y of [.42, .74, 1.02]) K.c(-4.66, y, nz, .42, .012, .54, '#c4d4d8', 0, 'metal'); K.solido(-4.68, nz, .52, .62, 1.34);
  const d = A.puerta = afGrupo(K, -4.42, nz + .31); bx(d, .03, .67, -.31, .06, 1.32, .62, '#dfddd0'); bx(d, .075, .9, -.56, .03, .32, .03, '#9aa1a3'); bx(d, -.02, .5, -.31, .05, .06, .5, '#c4d4d8');
  [['#d9435f', 1.14, -.12, .06, .06], ['#e8b32c', 1.2, -.24, .07, .05], ['#3b7fc4', 1.06, -.22, .05, .07], ['#4f9a5a', .72, -.45, .09, .05], ['#e8742c', .6, -.14, .06, .06]].forEach(([c, y, z, w, h]) => bx(d, .065, y, z, .012, h, w, c));
  const cal = new THREE.Mesh(new THREE.PlaneGeometry(.26, .38), new THREE.MeshLambertMaterial({ map: canvasTex(256, 384, g => { afR(g, 0, 0, 256, 384, '#f6f1e2'); afR(g, 0, 0, 256, 96, '#c0392b'); afT(g, 'TALLERES PISTÓN', 128, 30, 24, '#fff'); afT(g, '& Hijos (uno)', 128, 58, 18, '#ffe0d0'); afT(g, 'Frenos · Embragues · Fe', 128, 82, 15, '#fff'); afC(g, 128, 160, 46, '#3a3e42'); afC(g, 128, 160, 24, '#b9c0c4'); for (let i = 0; i < 8; i++) afC(g, 128 + Math.cos(i * .785) * 50, 160 + Math.sin(i * .785) * 50, 9, '#3a3e42'); afT(g, 'NOVIEMBRE', 128, 232, 26, '#222'); for (let i = 0; i < 30; i++) afT(g, i + 1, 32 + i % 7 * 32, 266 + (i / 7 | 0) * 24, 16, i % 7 === 6 ? '#c0392b' : '#333'); g.strokeStyle = '#2a4aa0'; g.lineWidth = 3; g.beginPath(); g.arc(128, 290, 14, 0, 7); g.stroke(); afT(g, 'ITV del gato', 128, 372, 17, '#2a4aa0', 'center', AF_MANO); }) }));
  cal.position.set(.062, .83, -.3); cal.rotation.y = Math.PI / 2; d.add(cal);
  A.luzNevera = afGrupo(K, -4.8, nz, 1.2); bx(A.luzNevera, 0, 0, 0, .03, .07, .2, afBrillo('#fff6cf'));
  const comida = A.comida = {}, co = (n, y, z, x = -4.64) => comida[n] = afGrupo(K, x, z, y);
  let g = co('limon', .754, nz - .17); const li = new THREE.Mesh(new THREE.SphereGeometry(.05, 10, 8, 0, Math.PI), new THREE.MeshLambertMaterial({ color: lin('#e8cf2a') })); li.position.y = .045; li.rotation.y = -Math.PI / 2; g.add(li); bx(g, 0, .045, .005, .08, .08, .006, '#f6ecae');
  g = co('taper', .754, nz + .12); bx(g, 0, .045, 0, .2, .09, .18, '#cfe0d8'); bx(g, .002, .035, 0, .2, .06, .17, '#8a5a2a'); bx(g, 0, .097, 0, .21, .016, .19, '#c9483a');
  comida.yogures = [-.15, -.02, .11].map(z => { const y = afGrupo(K, -4.62, nz + z, 1.034); bx(y, 0, .05, 0, .08, .1, .085, '#f4f2ea'); bx(y, 0, .104, 0, .088, .008, .093, '#c8ccd0'); const e = afPlano(M, 'yogur', .08, .06); e.position.set(.042, .048, 0); e.rotation.y = Math.PI / 2; y.add(e); return y; });
  g = co('huevos', .434, nz - .1); bx(g, 0, .02, 0, .2, .04, .24, '#9a9284'); for (let i = 0; i < 3; i++) for (const x of [-.045, .045]) bx(g, x, .065, -.07 + i * .07, .05, .065, .05, '#e2b98a');
  g = co('cerveza', .434, nz + .17); bx(g, 0, .09, 0, .07, .18, .07, '#3f6a2c'); bx(g, 0, .215, 0, .03, .08, .03, '#3f6a2c'); bx(g, 0, .262, 0, .036, .016, .036, '#d9b45c'); bx(g, .037, .09, 0, .003, .06, .06, '#efe6c8');
  // encima: radio vieja
  K.c(-4.7, 1.34, nz, .16, .2, .34, '#7a4a2c'); K.c(-4.615, 1.38, nz - .07, .008, .12, .15, '#c9b98a'); for (const z of [.06, .12]) K.cil(-4.61, 1.43, nz + z, .022, .022, .015, '#e8e0c8', 8); afPalo(K, [-4.72, 1.54, nz + .15], [-4.8, 1.92, nz + .3], .005, '#b9c0c4', 'metal');
  afSuelo(K, 'bano', -3.98, .5, .55, .85, .04);
}
function afMesaSofa(K, C) {
  const A = C.af, x = -2.55, z = .7;
  // mesa coja calzada con la guía
  K.c(x, .72, z, .84, .045, .76, '#b0855a', 0, 'madera'); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1]]) K.c(x + a * .36, 0, z + b * .32, .05, .72, .05, '#6d4b2e'); K.c(x + .36, .1, z + .32, .05, .62, .05, '#6d4b2e'); K.c(x + .36, 0, z + .32, .22, .05, .17, '#e8c22a'); K.c(x + .36, .05, z + .32, .21, .045, .165, '#efe6c8'); afPared(K, 'guia', x + .36, .05, z + .408, .2, .09); K.solido(x, z, .84, .76, .8);
  afSuelo(K, 'nota', x - .14, z + .1, .2, .2, .25, .767); K.cil(x + .22, .765, z - .15, .05, .06, .14, '#4a7a6a', 10); for (const [a, b, c] of [[-.02, .02, '#d9435f'], [.03, 0, '#e8b32c'], [0, -.03, '#e8e2d0']]) { afPalo(K, [x + .22, .88, z - .15], [x + .22 + a * 2, 1.04, z - .15 + b * 2], .005, '#5a7a3a'); K.bola(x + .22 + a * 2, 1.05, z - .15 + b * 2, .025, .02, .025, c, 7); }
  K.c(x + .12, .766, z + .16, .14, .008, .2, '#eee8d8'); afSuelo(K, 'sello', x + .12, z + .16, .14, .2, -.3, .776);
  // silla de cocina (mira a -z) y silla de playa (mira a +z)
  const sz = z + .7; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) K.c(x + a * .19, 0, sz + b * .18, .04, .43, .04, '#7a5232'); K.c(x, .42, sz, .46, .04, .44, '#a0713f', 0, 'madera'); for (const a of [-1, 1]) K.c(x + a * .19, .46, sz + .2, .04, .5, .035, '#7a5232'); for (const y of [.66, .86]) K.c(x, y, sz + .2, .4, .09, .028, '#8a6038'); K.c(x, .46, sz - .01, .4, .035, .38, '#a5443a', 0, 'tela');
  const pz = z - .7; for (const a of [-.25, .25]) { afPalo(K, [x + a, 0, pz + .24], [x + a, .62, pz - .2], .016, '#c4cacc', 'metal'); afPalo(K, [x + a, 0, pz - .26], [x + a, .46, pz + .2], .016, '#c4cacc', 'metal'); afPalo(K, [x + a, .4, pz - .13], [x + a, .98, pz - .33], .016, '#c4cacc', 'metal'); K.c(x + a, .6, pz + .0, .05, .03, .4, '#e8e2d0'); }
  for (let i = 0; i < 6; i++) { const u = -.19 + i * .076, c = i % 2 ? '#f2ead6' : '#2f8a9a'; K.c(x + u, .42, pz + .02, .076, .025, .42, c, 0, 'tela'); afPalo(K, [x + u, .5, pz - .2], [x + u, .97, pz - .345], .036, c, 'tela', 4); }
  // sofá de dos plazas mirando a la pared de la tele, con manta de ganchillo
  const sx = -1.75, so = -2.4, T = '#6f5a3e';
  K.c(sx, .1, so, .84, .2, 1.56, '#5e4c34', 0, 'tela'); for (const s of [-.33, .33]) K.c(sx + .07, .3, so + s, .68, .13, .63, T, 0, 'tela'); K.c(sx - .34, .28, so, .2, .62, 1.56, T, 0, 'tela'); for (const s of [-.32, .32]) K.c(sx - .22, .44, so + s, .14, .38, .6, '#7b6546', 0, 'tela');
  for (const s of [-1, 1]) { K.c(sx + .02, .1, so + s * .73, .82, .48, .17, T, 0, 'tela'); K.geo(sx + .02, so + s * .73, new THREE.CylinderGeometry(.1, .1, .82, 10).rotateZ(Math.PI / 2).translate(0, .58, 0), T, 'tela'); for (const a of [-.34, .36]) K.cil(sx + a, 0, so + s * .72, .025, .035, .1, '#3a2616', 8); }
  K.solido(sx, so, .86, 1.64, .7); K.c(sx + .2, .431, so - .36, .16, .004, .12, '#4a3b28', 0, 'tela');      // parche
  const col = ['#c9483a', '#e8b32c', '#4f9a8a', '#8a5aa0', '#e8e0cc'];
  for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const zz = so + .12 + i * .1, y = [.93, .9, .8, .68][j]; K.c(sx - (j < 2 ? .34 : .225 - (j - 2) * .0), j ? y - .06 : .9, zz, j < 2 ? .21 : .02, j < 2 ? .02 : .12, .098, col[(i + j * 2) % 5], 0, 'tela'); }
  for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) K.c(sx - .455, .66 + j * .12, so + .12 + i * .1, .012, .115, .098, col[(i + j) % 5], 0, 'tela');
  K.g(sx - .06, .43, so + .56, .12, .28, .3, .25, '#c2763a', 'tela');
  // donde iría la tele: cerco limpio, dos cables y la planta de plástico
  afPared(K, 'cerco', .715, 1.36, so, 1.05, .72, -Math.PI / 2);
  afPalo(K, [.71, 1.2, so - .12], [.66, .7, so - .2], .008, '#1c1e20'); afPalo(K, [.66, .7, so - .2], [.7, .12, so - .05], .008, '#1c1e20'); K.c(.69, .08, so - .05, .03, .06, .05, '#1c1e20'); afPalo(K, [.71, 1.2, so + .14], [.68, .82, so + .24], .007, '#e8e4d8'); K.bola(.68, .8, so + .245, .018, .025, .018, '#c9a24a', 7);
  for (const s of [-1, 1]) K.c(.53, 0, so + s * .22, .42, .36, .03, '#c23a2e'); for (const y of [0, .16, .31]) K.c(.53, y, so, .4, .04, .42, '#d8473a');
  K.cil(.52, .35, so, .09, .12, .18, '#b5653a', 12); for (let i = 0; i < 22; i++) { const a = i * 2.4, q = .04 + (i % 5) * .03, y = .56 + (i % 7) * .045; afPalo(K, [.52, .52, so], [.52 + Math.cos(a) * q, y, so + Math.sin(a) * q], .004, '#2f7a3a'); K.bola(.52 + Math.cos(a) * q, y, so + Math.sin(a) * q, .045, .012, .026, i % 4 ? '#35b04a' : '#2f9a40', 6, 'brillo'); } K.solido(.55, so, .4, .5, .7);
  afSuelo(K, 'rombos', -.6, so + .05, 1.55, 2.25, .06);
}
// la máquina de coser de Abelardo sobre su mesa de hierro, y un perro de porcelana
function afCostura(K, C) {
  const x = -4.66, z = 3.25; K.c(x, .72, z, .48, .045, .96, '#8a5a34', 0, 'madera');
  for (const s of [-.4, .4]) { afPalo(K, [x - .18, 0, z + s], [x + .12, .72, z + s], .018, '#1c1e20', 'metal'); afPalo(K, [x + .18, 0, z + s], [x - .12, .72, z + s], .018, '#1c1e20', 'metal'); } afPalo(K, [x, .34, z - .4], [x, .34, z + .4], .014, '#1c1e20', 'metal'); K.g(x + .02, .07, z, .28, .025, .4, 0, '#2a2c2e', 'metal'); K.geo(x + .06, z + .24, new THREE.TorusGeometry(.14, .012, 6, 22).rotateY(Math.PI / 2).translate(0, .42, 0), '#1c1e20', 'metal');
  K.c(x, .765, z + .05, .14, .05, .42, '#15171a', 0, 'brillo'); K.c(x, .81, z + .2, .1, .2, .09, '#15171a', 0, 'brillo'); K.c(x, .99, z + .02, .09, .08, .44, '#15171a', 0, 'brillo'); K.c(x, .89, z - .16, .08, .12, .08, '#15171a', 0, 'brillo'); afPalo(K, [x, .9, z - .16], [x, .82, z - .16], .004, '#c4cacc', 'metal'); K.geo(x, z + .28, new THREE.TorusGeometry(.07, .014, 6, 18).translate(0, 1.0, 0), '#c9a24a', 'metal');
  for (let i = 0; i < 4; i++) K.c(x + .048, .995 + (i % 2) * .02, z - .08 + i * .06, .003, .02, .04, '#d9b45c', 0, 'metal'); K.cil(x, 1.07, z + .1, .025, .025, .06, '#c9483a', 8); K.c(x + .06, .766, z - .26, .2, .006, .24, '#7a8a9a', 0, 'tela');
  K.c(x - .07, .766, z - .36, .2, .004, .2, '#efe9da', 0, 'tela'); K.bola(x - .08, .83, z - .36, .055, .065, .07, '#f4f0e6', 10, 'brillo'); K.bola(x - .04, .92, z - .36, .045, .045, .045, '#f4f0e6', 10, 'brillo'); for (const s of [-1, 1]) { K.bola(x - .05, .93, z - .36 + s * .045, .018, .035, .018, '#8a5a34', 7, 'brillo'); K.bola(x + .002, .932, z - .36 + s * .018, .007, .007, .007, '#111111', 6); } K.bola(x + .008, .908, z - .36, .01, .008, .01, '#111111', 6);
  K.solido(x, z, .5, .98, .9);
}
// una prenda colgada de frente: hombros, mangas y bajo con caída. (x, y) es el cuello
function afPrenda(K, x, y, z, largo, col, pantalon, giro = 0) {
  const sg = Math.sin(giro), cg = Math.cos(giro), P3 = (u, v, w) => [x + u * cg + w * sg, v, z - u * sg + w * cg];
  const f = new THREE.Shape();
  if (pantalon) { f.moveTo(-.15, 0); f.lineTo(.15, 0); f.quadraticCurveTo(.17, -.2, .14, -largo); f.lineTo(.035, -largo - .02); f.quadraticCurveTo(.02, -.45, 0, -.24); f.quadraticCurveTo(-.03, -.5, -.045, -largo + .05); f.lineTo(-.15, -largo + .03); f.quadraticCurveTo(-.18, -.2, -.15, 0); }
  else { f.moveTo(-.055, .012); f.quadraticCurveTo(0, -.05, .055, .012); f.quadraticCurveTo(.17, -.025, .215, -.085); f.quadraticCurveTo(.27, -.22, .255, -.44); f.lineTo(.19, -.455); f.quadraticCurveTo(.175, -.28, .14, -.2); f.quadraticCurveTo(.12, -.4, .185, -largo); f.quadraticCurveTo(.09, -largo - .05, .02, -largo); f.quadraticCurveTo(-.08, -largo + .045, -.175, -largo - .015); f.quadraticCurveTo(-.115, -.4, -.14, -.2); f.quadraticCurveTo(-.175, -.28, -.195, -.44); f.lineTo(-.258, -.425); f.quadraticCurveTo(-.27, -.22, -.215, -.085); f.quadraticCurveTo(-.17, -.025, -.055, .012); }
  K.geo(x, z, new THREE.ExtrudeGeometry(f, { depth: .034, bevelEnabled: true, bevelThickness: .022, bevelSize: .014, bevelSegments: 2, curveSegments: 8 }).translate(0, 0, -.017).rotateY(giro).translate(0, y, 0), col, 'tela');
  const osc = '#' + new THREE.Color(col).multiplyScalar(.6).getHexString();
  if (pantalon) afPalo(K, P3(-.13, y - .045, .042), P3(.13, y - .045, .042), .007, osc, 'tela'); else for (const k of [-1, 1]) { for (const [a, b] of [[-.07, -.02], [.06, .09]]) afPalo(K, P3(a, y - .2, k * .042), P3(b, y - largo + .06, k * .042), .006, osc, 'tela', 4); for (const q of [-1, 1]) afPalo(K, P3(q * .12, y - .08, k * .04), P3(q * .145, y - .24, k * .04), .005, osc, 'tela', 4); }
}
const afZapato = (K, x, z, a, c) => { K.g(x, 0, z, .095, .06, .24, a, c); K.g(x + Math.sin(a) * .06, .055, z + Math.cos(a) * .06, .085, .035, .09, a, '#2a1a10'); };
const afRevistas = (K, x, z, n) => { for (let i = 0; i < n; i++) K.g(x + (i % 3 - 1) * .012, i * .022, z + (i % 2) * .015, .23, .02, .3, (i * 1.7 % 5 - 2) * .12, ['#c9483a', '#e8e2d0', '#3b6f9a', '#e0b44a', '#cfc8b4'][i % 5]); if (n > 4) K.solido(x, z, .25, .32, n * .022); };
function afTrastos(K, C) {
  // tendedero plegable con la colada puesta
  const x = -.95, z = -.68; for (const s of [-.5, .5]) { afPalo(K, [x - .26, 0, z + s], [x + .26, .92, z + s], .012, '#c4cacc', 'metal'); afPalo(K, [x + .26, 0, z + s], [x - .26, .92, z + s], .012, '#c4cacc', 'metal'); }
  for (let i = 0; i < 5; i++) { const u = -.26 + i * .13; afPalo(K, [x + u, .92, z - .52], [x + u, .92, z + .52], .007, '#e8e4da', 'metal'); }
  [[-.26, -.2, .34, .5, '#c9483a'], [-.13, .28, .36, .3, '#e8e4da'], [0, -.24, .28, .42, '#3b5f8a'], [.13, .12, .4, .56, '#8fbcae'], [.26, -.28, .18, .34, '#e8b32c'], [.26, .2, .14, .26, '#6a6e72']].forEach(([u, v, w, h, c]) => { K.c(x + u, .925, z + v, .075, .012, w, c, 0, 'tela'); for (const k of [-1, 1]) K.g(x + u + k * .034, .925 - h * (k > 0 ? 1 : .7), z + v, .012, h * (k > 0 ? 1 : .7), w - .02, 0, c, 'tela'); });
  K.solido(x, z, .56, 1.06, .95);
  afSuelo(K, 'redonda', -2.55, .7, 1.95, 1.95, .2, .004);
  afRevistas(K, -2.32, -1.45, 11); afRevistas(K, -2.02, -1.42, 5); afRevistas(K, -4.62, 2.45, 8);
  // bolsas junto a la puerta
  for (const [bx_, bz, r, c] of [[-1.5, 4.18, .19, '#4a5058'], [-1.14, 4.24, .15, '#5a6068']]) { K.torno(bx_, 0, bz, [[0, 0], [r * .85, .005], [r * 1.08, r * .6], [r * .9, r * 1.35], [r * .35, r * 1.8], [r * .14, r * 1.93], [r * .4, r * 2.25], [0, r * 2.05]], c, 9, 'brillo'); K.geo(bx_, bz, new THREE.TorusGeometry(r * .17, .012, 5, 10).rotateX(Math.PI / 2).translate(0, r * 1.92, 0), '#e8b32c'); K.solido(bx_, bz, r * 1.8, r * 1.8, r * 2); }
  K.c(-.86, 0, 4.22, .24, .3, .18, '#e8e4d8'); K.c(-.86, .1, 4.128, .16, .09, .004, '#3f8a52'); for (const k of [-.08, .08]) afPalo(K, [-.86 + k, .29, 4.22], [-.86 + k * .4, .4, 4.22], .008, '#e8e4d8'); afPalo(K, [-.9, .2, 4.24], [-.96, .52, 4.28], .03, '#d9b06a'); K.cil(-.8, .28, 4.2, .03, .03, .14, '#3f6a2c', 8);
  for (const [a, b, g, c] of [[-1.15, -3.35, .5, '#e8e2d0'], [-1.0, -3.5, .9, '#e8e2d0'], [-2.75, 3.95, 2.2, '#3b5f8a'], [-2.55, 4.15, 1.6, '#3b5f8a']]) afZapato(K, a, b, g, c);
  // cuarto: maleta abierta a medio deshacer sobre otra alfombra, silla-ropero y más revistas
  afSuelo(K, 'rombos', 2.7, .85, 1.25, 1.8, .5, .0045);
  const mx = 2.65, mz = .75; K.c(mx, 0, mz, .72, .15, .48, '#6a4a2c'); K.c(mx, .151, mz, .66, .004, .42, '#c9b98a', 0, 'tela'); K.geo(mx, mz - .25, new THREE.BoxGeometry(.72, .46, .06).translate(0, .23, 0).rotateX(-.5).translate(0, .14, 0), '#6a4a2c'); for (const k of [-.24, .24]) K.c(mx + k, 0, mz, .05, .155, .485, '#3a2616');
  [[-.18, .0, .17, .06, .15, '#3b5f8a'], [.1, -.05, .2, .07, .14, '#8a3a3a'], [.14, .12, .13, .05, .09, '#e8e4da'], [-.08, .13, .12, .05, .08, '#4f7a5a']].forEach(([u, v, a, b, c, col]) => K.bola(mx + u, .17, mz + v, a, b, c, col, 9, 'tela')); K.g(mx + .34, .09, mz + .22, .2, .025, .34, .3, '#4f7a5a', 'tela'); K.solido(mx, mz, .72, .55, .4);
  const sx = 3.75, sz = .85; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) K.c(sx + a * .18, 0, sz + b * .18, .04, .44, .04, '#9a7048'); K.c(sx, .43, sz, .43, .04, .43, '#b0855a'); for (const a of [-1, 1]) K.c(sx + .19, .47, sz + a * .18, .035, .45, .04, '#9a7048'); K.c(sx + .19, .82, sz, .035, .09, .4, '#b0855a');
  [[0, .47, 0, .34, .06, .34, .1, '#2a2e34'], [.02, .53, -.02, .3, .05, .3, -.25, '#c9483a'], [-.02, .58, .02, .27, .045, .26, .35, '#cfc8b4'], [-.06, .625, .0, .2, .04, .18, -.5, '#3b5f8a']].forEach(([a, y, b, w, h, d, g, col]) => K.g(sx + a, y, sz + b, w, h, d, g, col, 'tela')); K.g(sx + .225, .5, sz + .04, .04, .4, .3, .05, '#3b5f8a', 'tela'); K.g(sx - .22, .2, sz - .06, .03, .3, .16, .1, '#c9483a', 'tela'); K.solido(sx, sz, .45, .45, .9);
  afRevistas(K, 4.62, -1.15, 9); K.bola(3.35, .06, -1.55, .2, .07, .16, '#8a9ab8', 9, 'tela'); K.bola(3.5, .05, -1.42, .13, .05, .12, '#e8e4da', 8, 'tela');
  for (const [a, b, g, c] of [[3.45, -3.75, .3, '#6a3a22'], [3.62, -3.72, -.1, '#6a3a22']]) afZapato(K, a, b, g, c);
}
function afSalon(K, C) {
  const A = C.af, M = C.OB.mats;
  afCocina(K, C); afMesaSofa(K, C); afTrastos(K, C);
  // escoba en el rincón
  A.escoba = afGrupo(K, -4.72, -4.24); A.escoba.rotation.set(.1, 0, .12); bx(A.escoba, 0, .7, 0, .03, 1.2, .03, '#b0855a'); bx(A.escoba, 0, .12, 0, .3, .09, .09, '#a33a2c'); bx(A.escoba, 0, .035, 0, .33, .09, .06, '#d9b45c');
  // cubo de la gotera
  K.cil(-.28, 0, -1.3, .13, .17, .3, '#c23a2e', 14); K.cil(-.28, .24, -1.3, .155, .155, .008, '#6a8a9a', 14, 'brillo'); K.geo(-.28, -1.3, new THREE.TorusGeometry(.175, .006, 5, 18, Math.PI).translate(0, .29, 0), '#b9c0c4', 'metal'); K.solido(-.28, -1.3, .34, .34, .32);
  afTecho(K, 'gotera', -.28, -1.3, .95, .95, 2.495); A.gotera = afGrupo(K, -.28, -1.3, 2.4); bx(A.gotera, 0, 0, 0, .018, .04, .018, '#bfe0ee');
  // humedades, grieta, cuadro, reloj que atrasa y palotes
  afPared(K, 'humedad', -4.915, 2.05, -3.6, 1.5, .9, Math.PI / 2); afPared(K, 'humedad', -.2, 2.1, 4.415, 1.7, .8, Math.PI); afPared(K, 'grieta', .715, 1.85, -.3, .7, 1.2, -Math.PI / 2); afPared(K, 'humedad', .25, 2.1, -4.415, 1, .8);
  afPared(K, 'cuadro', -1.0, 1.55, 4.405, .42, .52, Math.PI); afPared(K, 'abelardo', -.35, 1.6, 4.405, .34, .41, Math.PI); afPared(K, 'reloj', -4.915, 2.08, 1.4, .34, .34, Math.PI / 2); afPared(K, 'tiza', -4.915, 1.45, 2.35, .5, .4, Math.PI / 2); afCostura(K, C);
  // el retrato, en su marco
  for (const [u, y, w, h] of [[-.35, 1.82, .38, .03], [-.35, 1.37, .38, .03], [-.53, 1.385, .03, .45], [-.17, 1.385, .03, .45]]) K.c(u, y, 4.41, w, h, .025, '#4a2e1a');
  // entrada: felpudo, zapatos, cuadro de luces
  afSuelo(K, 'felpudo', -3.6, 4.05, .8, .48, Math.PI);
  for (const [x, z, a, c] of [[-4.45, 4.2, .2, '#6a3a22'], [-4.27, 4.22, -.15, '#6a3a22'], [-4.05, 4.24, .3, '#d9435f'], [-3.9, 4.2, -.2, '#d9435f']]) { K.g(x, 0, z, .1, .07, .25, a, c); K.g(x + Math.sin(a) * .06, .06, z + Math.cos(a) * .06, .09, .04, .09, a, '#2a1a10'); }
  K.c(-2.15, 1.4, 4.39, .46, .56, .1, '#cfcab8'); K.c(-2.15, 1.45, 4.335, .36, .3, .012, '#6a6e70', 0, 'metal'); for (let i = 0; i < 4; i++) K.c(-2.27 + i * .08, 1.54, 4.32, .045, .1, .02, '#1c1e20'); A.dif = [-2.27 + 3 * .08, 1.6, 4.3];
  A.palanca = afGrupo(K, A.dif[0], 4.31, 1.59); bx(A.palanca, 0, 0, 0, .03, .05, .03, '#e8742c'); afPalo(K, [-2.15, 1.96, 4.4], [-2.15, 2.5, 4.4], .012, '#d8d2c4');
  K.c(.69, 1.05, 2.05, .02, .12, .09, '#e8e2d0'); K.c(.675, 1.09, 2.05, .012, .045, .03, '#b9b2a0');
  // las herencias del tapicero: rollos de tela, butaca a medio tapizar, costurero
  [['#7a2a2a', .5, 4.2, 1.25], ['#2f5a6a', .3, 4.27, 1.05], ['#c9a24a', .55, 3.95, .9]].forEach(([c, x, z, h]) => { K.cil(x, 0, z, .09, .09, h, c, 10, 'tela'); K.cil(x, h, z, .025, .025, .07, '#d9cdb4', 8); }); K.solido(.45, 4.15, .5, .5, 1.2);
  const bxx = -.45, bz = 3.42; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) K.c(bxx + a * .24, 0, bz + b * .24, .055, .34, .055, '#6d4b2e'); K.c(bxx, .32, bz, .56, .06, .56, '#b0855a'); for (const s of [-.14, 0, .14]) K.c(bxx + s, .381, bz, .07, .012, .52, '#8a8a62', 0, 'tela'); for (const s of [-.14, .1]) K.c(bxx, .385, bz + s, .52, .012, .07, '#8a8a62', 0, 'tela');
  for (const s of [-1, 1]) K.c(bxx + .25, .38, bz + s * .24, .06, .55, .06, '#6d4b2e'); K.c(bxx + .25, .86, bz, .07, .09, .56, '#6d4b2e'); K.c(bxx + .24, .5, bz + .1, .05, .36, .25, '#7a2a2a', 0, 'tela'); K.bola(bxx - .05, .42, bz - .06, .14, .06, .13, '#e8e0cc', 8, 'tela'); K.solido(bxx, bz, .6, .6, .9);
  K.c(.45, 0, 2.55, .24, .16, .3, '#8a5f3e', 0, 'madera'); for (let i = 0; i < 5; i++) K.cil(.4 + i % 2 * .09, .16, 2.45 + i * .045, .022, .022, .05, ['#c9483a', '#e8b32c', '#3b7fc4'][i % 3], 8);
  // tendedero por fuera de la ventana
  for (const z of [-4.68, -4.79]) afPalo(K, [-3.2, .9, z], [-1.4, .9, z], .006, '#e8e4d8'); for (const x of [-3.2, -1.4]) afPalo(K, [x, .9, -4.55], [x, .9, -4.8], .012, '#8d8f90', 'metal');
  [[-2.95, .34, .46, '#e8e4da'], [-2.55, .2, .3, '#c9483a'], [-2.3, .1, .34, '#3b5f8a'], [-1.94, .44, .52, '#6fae9a'], [-1.56, .12, .2, '#e8b32c']].forEach(([x, w, h, c]) => { K.c(x, .9 - h, -4.73, w, h, .014, c, 0, 'tela'); for (const s of [-1, 1]) K.c(x + s * (w / 2 - .03), .87, -4.73, .02, .07, .03, '#b0855a'); });
  // contraventana de tela en la ventana
  afPalo(K, [-3.2, 2.27, -4.36], [-1.4, 2.27, -4.36], .012, '#8d8f90', 'metal'); for (let i = 0; i < 4; i++) K.c(-3.12 + i * .07, 1, -4.36 - (i % 2) * .025, .075, 1.26, .02, i % 2 ? '#b8862c' : '#a0711f', 0, 'tela');
}
/* ---------- cuarto y baño ---------- */
function afCuarto(K, C) {
  const A = C.af, M = C.OB.mats, mx = 4.32, mz = -2.7;
  // colchón en el terrazo, sábana corta, almohada sin funda y manta hecha un gurruño
  K.c(mx, 0, mz, .96, .17, 1.92, '#d8d0bc', 0, 'tela'); for (let i = 0; i < 7; i++) K.c(mx, .171, mz - .84 + i * .28, .962, .002, .035, '#8a9ab8', 0, 'tela'); K.c(mx, .173, mz + .02, .99, .022, 1.35, '#a9c4cc', 0, 'tela'); K.c(mx, .196, mz - .56, .99, .016, .2, '#e8ecea', 0, 'tela');
  K.g(mx - .03, .17, mz - .73, .56, .1, .34, .1, '#e6dcc4', 'tela'); K.g(mx + .02, .196, mz + .44, .92, .07, .34, .16, '#8c4a5a', 'tela'); K.g(mx - .2, .25, mz + .52, .42, .07, .26, -.5, '#8c4a5a', 'tela'); K.solido(mx, mz, .96, 1.92, .22);
  afSuelo(K, 'flores', 3.28, mz + .1, .8, 1.4, -.05);
  // caja de fruta como mesilla: despertador, novela y vaso
  for (const y of [0, .17, .34]) K.c(4.66, y, -4.1, .44, .035, .34, '#b0855a'); for (const s of [-1, 1]) K.c(4.66 + s * .2, 0, -4.1, .035, .37, .34, '#9a7048'); K.solido(4.66, -4.1, .46, .36, .4);
  K.cil(4.56, .375, -4.06, .065, .065, .07, '#c9483a', 12, 'metal'); K.bola(4.56, .5, -4.06, .07, .07, .03, '#c9483a', 12); afPared(K, 'reloj', 4.56, .5, -4.028, .11, .11); for (const s of [-1, 1]) K.bola(4.56 + s * .05, .565, -4.06, .025, .02, .025, '#c9a24a', 8, 'metal');
  K.c(4.77, .375, -4.12, .15, .03, .21, '#83363a'); afSuelo(K, 'libro', 4.77, -4.12, .15, .2, .2, .407); K.cil(4.72, .375, -3.99, .03, .035, .1, '#cfe4ea', 9, 'vidrio');
  // radiador de hierro bajo la ventana
  for (let i = 0; i < 9; i++) { const x = 2.68 + i * .08; K.c(x, .14, -4.35, .05, .66, .11, '#d8cfb4'); K.bola(x, .8, -4.35, .025, .03, .055, '#d8cfb4', 6); } for (const y of [.22, .72]) afPalo(K, [2.62, y, -4.35], [3.38, y, -4.35], .024, '#c4b998', 'metal'); afPalo(K, [3.4, .22, -4.35], [3.55, .0, -4.35], .022, '#a89a78', 'metal'); K.cil(3.38, .72, -4.28, .03, .03, .05, '#8a3a2a', 8); K.solido(3, -4.36, .8, .16, .85);
  afPalo(K, [2.35, 2.17, -4.38], [3.65, 2.17, -4.38], .01, '#8d8f90', 'metal'); for (let i = 0; i < 4; i++) K.c(3.36 + i * .07, 1.05, -4.37 - (i % 2) * .02, .075, 1.11, .018, i % 2 ? '#8a9a6a' : '#76875a', 0, 'tela');
  // ventilador de pie
  const vx = 1.55, vz = -3.85; K.cil(vx, 0, vz, .2, .22, .04, '#d8d4c6', 16); K.cil(vx, .04, vz, .022, .022, .98, '#b9b4a6', 8, 'metal'); K.c(vx, .98, vz - .08, .13, .13, .16, '#d8d4c6');
  for (const d of [.04, .14]) K.geo(vx, vz, new THREE.TorusGeometry(.21, .008, 5, 26).translate(0, 1.05, d), '#8d9092', 'metal'); for (let i = 0; i < 10; i++) { const a = i * .628; afPalo(K, [vx, 1.05, vz + .15], [vx + Math.cos(a) * .21, 1.05 + Math.sin(a) * .21, vz + .14], .003, '#8d9092', 'metal', 4); }
  A.aspas = afGrupo(K, vx, vz + .09, 1.05); for (let i = 0; i < 3; i++) { const p = new THREE.Group(); p.rotation.z = i * 2.094; bx(p, 0, .09, 0, .085, .17, .01, '#4f9ab0'); A.aspas.add(p); } bx(A.aspas, 0, 0, .02, .05, .05, .03, '#e8e4d8'); K.solido(vx, vz, .42, .42, 1.25);
  // calefactor de resistencias
  const hx = 3.0, hz = -.95; K.c(hx, .04, hz, .38, .3, .14, '#8a8f92', 0, 'metal'); K.c(hx, .09, hz + .072, .31, .2, .004, '#1c1e20'); for (const s of [-1, 1]) K.c(hx + s * .15, 0, hz, .03, .04, .18, '#3a3e42');
  A.res = afGrupo(K, hx, hz + .078); const mr = afBrillo('#ff6a20'); for (let i = 0; i < 3; i++) bx(A.res, 0, .13 + i * .055, 0, .28, .013, .006, mr); for (let i = 0; i < 6; i++) K.c(hx - .14 + i * .056, .09, hz + .082, .006, .2, .006, '#d8dcde', 0, 'metal'); K.solido(hx, hz, .4, .2, .36); afPalo(K, [hx + .18, .08, hz], [4.0, .012, -1.2], .007, '#1c1e20'); afPalo(K, [4.0, .012, -1.2], [4.94, .25, -1.35], .007, '#1c1e20');
  // cajas de mudanza sin abrir
  const caja = (x, y, z, w, h, d, n) => { K.c(x, y, z, w, h, d, '#b08a58'); K.c(x, y + h, z, .08, .004, d + .004, '#c9b07a'); afPared(K, n, x - w / 2 - .003, y + h * .52, z, d * .86, h * .7, -Math.PI / 2); };
  caja(4.62, 0, -.45, .6, .42, .6, 'cajaA'); caja(4.64, 0, .25, .55, .5, .62, 'cajaB'); caja(4.64, .424, -.4, .48, .34, .5, 'cajaC'); caja(4.68, .5, .24, .42, .3, .44, 'cajaA'); K.solido(4.64, -.1, .62, 1.34, .9);
  // perchero de tubería
  const px = 1.12; for (const z of [-1.9, -.5]) { afPalo(K, [px, 0, z], [px, 1.72, z], .022, '#6a6e72', 'metal', 8); K.c(px, 0, z, .36, .03, .07, '#4a4e52', 0, 'metal'); K.bola(px, 1.72, z, .033, .033, .033, '#8a5a3a', 8, 'metal'); } afPalo(K, [px, 1.7, -1.9], [px, 1.7, -.5], .022, '#6a6e72', 'metal', 8); K.solido(px, -1.2, .42, 1.46, 1.75);
  [['#3b5f8a', -1.74, .72], ['#8a3a3a', -1.5, .64], ['#2a2e34', -1.27, .86], ['#c9b98a', -1.04, .6, 1], ['#4f7a5a', -.82, .7]].forEach(([c, z, h, pant]) => {
    afPalo(K, [px, 1.7, z], [px, 1.6, z], .006, '#b9c0c4', 'metal'); const g = .72, ex = .19 * Math.cos(g), ez = .19 * Math.sin(g); afPalo(K, [px, 1.61, z], [px - ex, 1.52, z + ez], .009, '#b0855a'); afPalo(K, [px, 1.61, z], [px + ex, 1.52, z - ez], .009, '#b0855a'); afPrenda(K, px, 1.57, z, h, c, pant, g);
  });
  K.cil(1.12, .012, -.66, .09, .09, .02, '#2a2a2a', 10); K.g(1.06, .02, -.66, .12, .09, .27, .2, '#7a4a2c'); K.g(1.24, .02, -.7, .12, .09, .27, -.3, '#7a4a2c');
  // interruptor, manchas y calzoncillos de la suerte en una alcayata
  K.c(.91, 1.05, .45, .02, .12, .09, '#e8e2d0'); K.c(.925, 1.09, .45, .012, .045, .03, '#b9b2a0'); afPared(K, 'humedad', 4.915, 2.0, -3.3, 1.5, .9, -Math.PI / 2); afPared(K, 'grieta', 1.7, 1.9, -4.415, .6, 1.1); afPared(K, 'humedad', 2.2, 2.15, 4.415, 1.4, .7, Math.PI); afTecho(K, 'gotera', 4.3, 3.9, 1.2, 1.2, 2.495);
  afBano(K, C);
}
function afBano(K, C) {
  const A = C.af;
  // azulejo a media altura tras el váter y el lavabo, con su remate
  for (const z of [2.24, 2.97]) afPared(K, 'ducha', 4.917, .54, z, .73, 1.06, -Math.PI / 2); afPared(K, 'ducha', 4.917, .54, 3.47, .27, 1.06, -Math.PI / 2); K.c(4.905, 1.07, 2.74, .025, .035, 1.73, '#6f8a80', 0, 'brillo');
  // tuberías vistas: la bajante, la toma de la cisterna y el sifón
  afPalo(K, [4.87, 0, 1.84], [4.87, 2.5, 1.84], .035, '#8a8f88', 'metal', 9); for (const y of [.35, 1.3, 2.2]) K.cil(4.87, y, 1.84, .045, .045, .05, '#5a5f5a', 9, 'metal'); afPalo(K, [4.87, .2, 1.84], [4.87, .2, 2.4], .022, '#8a8f88', 'metal'); afPalo(K, [4.87, .2, 2.36], [4.85, .44, 2.36], .01, '#b9c0c4', 'metal');
  afPalo(K, [4.84, .72, 3.12], [4.84, .5, 3.12], .022, '#b9c0c4', 'metal'); afPalo(K, [4.84, .5, 3.12], [4.91, .42, 3.12], .022, '#b9c0c4', 'metal'); afPalo(K, [4.895, 1.95, 1.84], [4.895, 1.95, 3.55], .014, '#b8774a', 'metal');
  // balda con botes sobre la cisterna y repisa en la ducha
  K.c(4.84, 1.22, 2.4, .14, .025, .6, '#b0855a'); [['#d9435f', 2.18, .14, .03], ['#3b9a9a', 2.27, .19, .035], ['#e8b32c', 2.38, .11, .04], ['#e8e4d8', 2.5, .16, .03], ['#7a5aa0', 2.6, .1, .032]].forEach(([c, z, h, r]) => { K.cil(4.84, 1.245, z, r, r, h, c, 9, 'brillo'); K.cil(4.84, 1.245 + h, z, r * .45, r * .45, .025, '#2a2e32', 7); });
  K.c(4.85, 1.02, 4.28, .11, .015, .22, '#c4cacc', 0, 'metal'); K.cil(4.85, 1.035, 4.23, .028, .028, .15, '#7a5aa0', 8); K.c(4.85, 1.035, 4.33, .06, .03, .08, '#f0d9d0');
  // alfombrilla de rizo y cesto de la ropa sucia
  K.c(3.55, 0, 4.0, .46, .014, .72, '#c9a0a8', 0, 'tela'); for (const z of [3.72, 3.8, 4.2, 4.28]) K.c(3.55, .0145, z, .46, .002, .035, '#8a5a6a', 0, 'tela');
  K.cil(4.66, 0, 1.45, .17, .21, .46, '#b08a50', 14); for (let i = 0; i < 6; i++) K.geo(4.66, 1.45, new THREE.TorusGeometry(.174 + i * .0065, .007, 5, 18).rotateX(Math.PI / 2).translate(0, .05 + i * .075, 0), '#8a6a3a'); K.bola(4.63, .47, 1.42, .15, .07, .14, '#e8e4da', 9, 'tela'); K.bola(4.71, .5, 1.5, .1, .06, .11, '#3b5f8a', 8, 'tela'); K.g(4.5, .22, 1.45, .02, .26, .12, 0, '#e8e4da', 'tela'); K.solido(4.66, 1.45, .4, .4, .5);
  // azulejos solo en la esquina de la ducha
  afPared(K, 'ducha', 4.915, .96, 4.05, .92, 1.92, -Math.PI / 2); afPared(K, 'ducha', 4.42, .96, 4.415, .98, 1.92, Math.PI);
  K.c(4.43, 0, 4.02, .98, .07, .8, '#e2ded0', 0, 'brillo'); K.c(4.43, .071, 4.02, .84, .004, .66, '#b9b8aa', 0, 'brillo'); K.cil(4.55, .075, 4.05, .045, .045, .004, '#6a6e70', 10, 'metal');
  afPalo(K, [4.9, 1.05, 4.05], [4.9, 2.08, 4.05], .014, '#c4cacc', 'metal'); afPalo(K, [4.9, 2.08, 4.05], [4.66, 2.05, 4.05], .014, '#c4cacc', 'metal'); K.cil(4.64, 1.99, 4.05, .085, .04, .05, '#b9c0c4', 12, 'metal'); K.cil(4.89, 1.05, 3.98, .03, .03, .04, '#c9483a', 8); K.cil(4.89, 1.05, 4.12, .03, .03, .04, '#3b7fc4', 8);
  K.cil(4.82, .075, 4.3, .035, .035, .22, '#e8742c', 9); K.cil(4.72, .075, 4.32, .03, .03, .17, '#4f9a8a', 9);
  afPalo(K, [3.9, 2.0, 3.58], [4.93, 2.0, 3.58], .012, '#c4cacc', 'metal'); afPalo(K, [3.9, 2.0, 3.58], [3.9, 2.0, 4.42], .012, '#c4cacc', 'metal'); afPalo(K, [3.9, 2.0, 3.58], [3.9, 2.5, 3.58], .006, '#8d8f90', 'metal');
  // cortina de peces: dos paños que se corren
  A.cortina = []; const paño = (x, z, ancho, giro) => { const g = afGrupo(K, x, z); g.rotation.y = giro; for (let i = 0; i < 6; i++) { const m = afPlano(C.OB.mats, 'peces', ancho / 6, 1.72), u = m.geometry.attributes.uv, a = AF_AT.peces[0] / 2048, w = AF_AT.peces[2] / 2048 / 6; for (let k = 0; k < 4; k++) u.setX(k, a + w * (i + (k % 2))); m.material = C.af.matCortina || (C.af.matCortina = new THREE.MeshLambertMaterial({ map: C.OB.mats.af_deco.map, side: 2, vertexColors: true })); m.position.set(ancho / 6 * (i + .5), 1.11, (i % 2) * .03); m.rotation.y = (i % 2 ? 1 : -1) * .18; g.add(m); } A.cortina.push(g); };
  paño(4.9, 3.58, .98, Math.PI); paño(3.9, 4.41, .82, Math.PI / 2);
  // váter a la vista, con su rollo
  const tx = 4.56, tz = 2.4; K.cil(tx, 0, tz, .12, .15, .22, '#f0eee4', 14, 'brillo'); K.torno(tx - .03, 0, tz, [[.09, .2], [.2, .32], [.22, .4], [.17, .41], [.12, .33], [0, .28]], '#f4f2e8', 18, 'brillo'); K.geo(tx - .03, tz, new THREE.TorusGeometry(.18, .032, 8, 22).rotateX(Math.PI / 2).translate(0, .425, 0), '#b0855a'); K.cil(tx - .03, .29, tz, .12, .12, .008, '#9fc0c8', 14, 'brillo');
  K.c(4.83, .42, tz, .19, .36, .44, '#f0eee4', 0, 'brillo'); K.c(4.83, .78, tz, .21, .035, .46, '#e8e6da', 0, 'brillo'); K.cil(4.8, .815, tz, .025, .025, .02, '#c4cacc', 8, 'metal'); K.solido(4.66, tz, .52, .48, .5);
  K.cil(4.92, .7, 2.02, .012, .012, .08, '#c4cacc', 8, 'metal'); K.geo(4.86, 2.02, new THREE.CylinderGeometry(.055, .055, .1, 14).rotateX(Math.PI / 2).translate(0, .66, 0), '#f6f2e6'); K.c(4.81, .48, 2.02, .004, .17, .098, '#f6f2e6');
  K.cil(4.75, 0, 2.0, .06, .05, .12, '#8a9092', 10, 'metal'); afPalo(K, [4.75, .1, 2.0], [4.78, .42, 1.98], .008, '#e8e4d8');
  // lavabo con espejo roto
  const lz = 3.05; K.cil(4.78, 0, lz, .07, .1, .72, '#e8e6da', 10, 'brillo'); K.c(4.72, .72, lz, .4, .12, .5, '#f2f0e6', 0, 'brillo'); K.c(4.69, .841, lz, .28, .004, .36, '#b9ccd0', 0, 'brillo'); afPalo(K, [4.9, .84, lz], [4.9, .97, lz], .016, '#c4cacc', 'metal'); afPalo(K, [4.9, .97, lz], [4.76, .94, lz], .013, '#c4cacc', 'metal');
  K.cil(4.84, .842, lz + .18, .03, .03, .09, '#3b9a9a', 8); afPalo(K, [4.84, .9, lz + .18], [4.83, 1.02, lz + .22], .006, '#d9435f'); K.c(4.82, .842, lz - .18, .07, .025, .1, '#e8c22a');
  afPared(K, 'espejo', 4.91, 1.42, lz, .46, .62, -Math.PI / 2); for (const [y, z, h, w] of [[1.73, 0, .025, .52], [1.08, 0, .025, .52], [1.09, -.25, .66, .025], [1.09, .25, .66, .025]]) K.c(4.91, y, lz + z, .03, h, w, '#8a5a3a'); K.solido(4.74, lz, .42, .5, .9);
  K.c(4.905, 1.0, 1.66, .02, .5, .3, '#e8b32c', 0, 'tela'); K.c(4.9, 1.49, 1.66, .03, .03, .36, '#c4cacc', 0, 'metal');
}
// todo lo que está puesto
function afObra(K, C) {
  afSalon(K, C); afCuarto(K, C);
  // bombillas: cable y casquillo (la bombilla que brilla va aparte para poder apagarla)
  C.af.bombillas = {};
  for (const [g, x, z] of [['af_salon', -2.3, .4], ['af_cuarto', 2.9, .2]]) {
    afPalo(K, [x, 2.5, z], [x + .03, 2.26, z], .007, '#1c1e20'); K.cil(x + .03, 2.19, z, .03, .022, .08, '#2a2a26', 10);
    const b = afGrupo(K, x + .03, z, 2.14), mt = afBrillo('#ffe0a0'), m = new THREE.Mesh(new THREE.SphereGeometry(.055, 12, 10), mt); m.scale.y = 1.2; b.add(m); C.af.bombillas[g] = mt;
    K.foco(x + .03, 2.12, z, '#ffbc60', 6.3, { al: 7, g });
  }
}

export { AF_MANO, afBrillo, afFunde, afGrupo, afMateriales, afObra, afR, afSuelo, afT };
