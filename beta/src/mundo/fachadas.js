/* Fachadas de Madrid: nueve estilos dibujados por código, repartidos por barrios */
import { canvasTex, gfx, lampMats, std } from '../motor/gfx.js';
import { rng } from './world.js';
import { barrioAt } from './madrid.js';
/* Cada textura tiene 4 columnas y 8 filas con función propia (de abajo arriba):
   0 planta principal, 1-5 plantas intermedias, 6 ático, 7 medianera casi ciega */
const ESTILO = { austrias: 0, ladrillo: 1, vidrio: 2, piedra: 3, estuco: 4, granvia: 5, salamanca: 6, setenta: 7, lavapies: 8 };
const TONES = [
  ['#e9cf9c', '#d9a06c', '#e2b98a', '#c98660', '#efdcb8', '#d8b26a'], ['#ffffff', '#e8c9b6', '#d9b39c', '#f2ddcf', '#c9a894'], ['#cfe0ea', '#b9cbd3', '#d8d2c4', '#a9c2c9', '#e0e6ea'],
  ['#ffffff', '#e6dccb', '#d3d6d8', '#efe6d6', '#c9ccc8'], ['#f6e3b8', '#eebf9e', '#d8dcc6', '#e6b0a0', '#f3ead8', '#c9d3d6'], ['#fff6e4', '#f1e4cc', '#e9e2d6', '#f6e6d0'],
  ['#ffffff', '#f7efe0', '#eee9e4', '#f3e3d6', '#e6ebee'], ['#ffffff', '#efd2bd', '#dcbfae', '#f3e4d2'], ['#e8a552', '#d6705a', '#7fa9b5', '#e6c867', '#c98fa0', '#9db489', '#f0e6d4'],
];
const TECHO = { teja: [0, 1, 4, 8], pizarra: [6], plano: [2, 3, 7, 5] };
// qué se construye en cada zona
const MEZCLA = {
  via: [5, 5, 5, 5, 3, 2], alto: [2, 3, 5, 2], salamanca: [6, 6, 6, 4, 5, 1], austrias: [0, 0, 0, 4, 0, 1], centro: [4, 0, 6, 4, 5, 1], malasana: [4, 1, 4, 8, 1, 0], lavapies: [8, 8, 8, 1, 0, 7], barrio: [7, 7, 7, 1, 4, 3],
};
function zonaDe(x, z, calle, h) {
  const b = barrioAt(x, z); if (calle === 'Gran Vía') return 'via'; if (h > 34 || /Castellana/.test(calle)) return 'alto';
  if (/Goya|Serrano|Velázquez|Génova|Recoletos|Prado|Alcalá/.test(calle) || /Salamanca|Retiro|Colón|Goya|Cibeles/.test(b)) return 'salamanca';
  if (/Palacio|Latina|Austrias|Mayor/.test(b)) return 'austrias'; if (/Lavap|Rastro|Embajadores/.test(b)) return 'lavapies'; if (/Malasa|Chueca/.test(b)) return 'malasana'; if (/^Sol|Letras|Gran V|Ópera/.test(b)) return 'centro'; return 'barrio';
}
function facadeMat(style, seed) {
  const W = 512, H = 1024, C = 128, r = rng(seed), K = gfx.low || gfx.flat ? 1 : 1.5, glass = [];      // glass: huecos con cristal [x, y, ancho, alto, luz]
  const R = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); }, pick_ = a => a[(r() * a.length) | 0], LUZ = ['#ffd59a', '#ffc27a', '#ffe9c8', '#ffcf96', '#cfe2ff'];
  const map = canvasTex(W * K, H * K, g => {
    g.scale(K, K); R(g, ['#f2ede2', '#a85f48', '#5c6670', '#c9c5bd', '#f4f1ea', '#e6dcc8', '#f6f3ee', '#b06a48', '#f1ebe0'][style], 0, 0, W, H);
    if (style === 1 || style === 7) for (let y = 0, n = 0; y < H; y += 7, n++) for (let x = -(n % 2) * 8; x < W; x += 16) { const k = r(); R(g, `rgba(${k < .5 ? '50,14,6' : '255,196,150'},${.04 + r() * .17})`, x, y, 15, 6); R(g, 'rgba(228,214,198,.32)', x, y + 6, 16, 1); }
    else for (let i = 0; i < 900; i++) { const s = 6 + r() * 40; R(g, r() < .5 ? 'rgba(60,40,20,.02)' : 'rgba(255,255,255,.05)', r() * W, r() * H, s, s * (.4 + r() * 2)); }
    if (style === 8) for (let i = 0; i < 16; i++) { g.fillStyle = `rgba(${pick_(['255,255,255', '120,90,60', '200,190,175'])},${.1 + r() * .16})`; g.beginPath(); const x = r() * W, y = r() * H; for (let k = 0; k < 9; k++) g.lineTo(x + Math.cos(k * .7) * (14 + r() * 30), y + Math.sin(k * .7) * (10 + r() * 24)); g.fill(); }
    if (style === 5) for (let y = 0; y < H; y += 16) R(g, 'rgba(90,70,40,.10)', 0, y, W, 1.5);
    // cristal con reflejo, cortina o persiana
    const pane = (x, y, w, h, o = {}) => {
      const k = r() * 20, d = g.createLinearGradient(x, y, x + w * .5, y + h); d.addColorStop(0, `rgb(${62 + k},${78 + k},${90 + k})`); d.addColorStop(.45, `rgb(${30 + k},${39 + k},${47 + k})`); d.addColorStop(1, `rgb(${15 + k},${20 + k},${26 + k})`);
      g.save(); if (o.arch) { g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, y + w / 2); g.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0); g.lineTo(x + w, y + h); g.clip(); }
      g.fillStyle = d; g.fillRect(x, y, w, h); const t = r();
      if (o.blind && t < .5) { const c = h * pick_([.25, .45, .7, 1]); R(g, o.blind, x, y, w, c); for (let q = y + 4; q < y + c; q += 4) R(g, 'rgba(0,0,0,.16)', x, q, w, 1.2); } else if (t < .75) { const c = `rgba(226,216,200,${.3 + r() * .35})`; if (r() < .6) { R(g, c, x, y, w * .24, h); R(g, c, x + w * .76, y, w * .24, h); } else R(g, c, x, y, w, h * .5); }
      R(g, 'rgba(0,0,0,.42)', x, y, w, 5); R(g, 'rgba(0,0,0,.22)', x, y, 3, h); const f = o.frame || '#e4dfd5'; for (const b of o.bars || [.5]) R(g, f, x + w * b - 1.4, y, 2.8, h); if (o.cross) R(g, f, x, y + h * o.cross, w, 2.6); g.restore();
      glass.push([x, y, w, h, r() < .42 ? pick_(LUZ) : null]);
    };
    // moldura alrededor del hueco
    const trim = (x, y, w, h, c, t, o = {}) => { R(g, 'rgba(0,0,0,.24)', x - t + 2, y - t + 3, w + t * 2 + 1, h + t + 2); g.fillStyle = c; if (o.arch) { g.beginPath(); g.arc(x + w / 2, y + w / 2, w / 2 + t, Math.PI, 0); g.lineTo(x + w + t, y + h); g.lineTo(x - t, y + h); g.fill(); } else g.fillRect(x - t, y - t, w + t * 2, h + t); if (o.sill !== false) { R(g, c, x - t - 3, y + h, w + t * 2 + 6, 6); R(g, 'rgba(0,0,0,.25)', x - t - 2, y + h + 6, w + t * 2 + 4, 4); } R(g, 'rgba(255,255,255,.35)', x - t, y - t, w + t * 2, 1.5); };
    const pediment = (x, y, w, c, round) => { R(g, 'rgba(0,0,0,.2)', x - 5, y + 2, w + 10, 5); g.fillStyle = c; g.beginPath(); if (round) g.ellipse(x + w / 2, y, w / 2 + 6, 13, 0, Math.PI, 0); else { g.moveTo(x - 7, y); g.lineTo(x + w / 2, y - 14); g.lineTo(x + w + 7, y); } g.fill(); R(g, c, x - 7, y - 1, w + 14, 5); };
    const rail = (x, y, w, h, c = '#1f2022', fancy) => { R(g, 'rgba(0,0,0,.35)', x, y + h, w, 5); R(g, '#cfc6b5', x - 2, y + h - 3, w + 4, 5); for (let q = x + 2; q < x + w; q += 5) R(g, c, q, y, 1.5, h - 3); R(g, c, x, y, w, 2.4); if (fancy) { g.strokeStyle = c; g.lineWidth = 1.4; for (let q = x + 10; q < x + w - 6; q += 16) { g.beginPath(); g.arc(q, y + h * .5, 5, 0, 7); g.stroke(); } } };
    const shutters = (x, y, w, h, c) => { for (const q of [x - w * .42, x + w * 1.02]) { R(g, 'rgba(0,0,0,.25)', q + 2, y + 2, w * .4, h); R(g, c, q, y, w * .4, h); for (let k = y + 4; k < y + h - 3; k += 5) R(g, 'rgba(0,0,0,.25)', q + 3, k, w * .4 - 6, 2); } };
    const plants = (x, y, w) => { for (let k = 0; k < w / 6; k++) { g.fillStyle = pick_(['#4f7a3a', '#3e6330', '#6d9148', '#b8434f', '#d9713f']); g.beginPath(); g.arc(x + r() * w, y + (r() - .5) * 8, 2.5 + r() * 4, 0, 7); g.fill(); } }, ac = (x, y) => { R(g, 'rgba(0,0,0,.25)', x + 2, y + 3, 26, 18); R(g, '#d5d4cf', x, y, 26, 18); g.fillStyle = '#8b8c8a'; g.beginPath(); g.arc(x + 10, y + 9, 6.5, 0, 7); g.fill(); };
    for (let row = 0; row < 8; row++) for (let col = 0; col < 4; col++) {
      const x = col * C, y = H - (row + 1) * C, top = row === 6, first = row === 0, odd = col % 2;
      if (row === 7) { R(g, 'rgba(70,55,40,.08)', x, y, C, C); if (col === 1) { trim(x + 46, y + 36, 34, 44, '#d8d2c6', 4); pane(x + 46, y + 36, 34, 44); } if (col === 3) ac(x + 40, y + 50); continue; }
      if (style === 0) {          // Austrias: revoco, recercados de granito, contraventanas y balcón corrido en la principal
        const w = first ? 50 : top ? 42 : 46, h = first ? 98 : top ? 50 : 84, X = x + 64 - w / 2, Y = y + (first ? 18 : top ? 42 : 24); trim(X, Y, w, h, '#b9b0a2', 7, { sill: top }); pane(X, Y, w, h, { cross: .3, frame: '#5b4030' }); if (!top) { if (!first) shutters(X, Y, w, h, odd ? '#4a5f4c' : '#5f4431'); rail(first ? x : X - 12, Y + h - 32, first ? C : w + 24, 34); if (r() < .4) plants(X, Y + h - 32, w); }
        if (first) R(g, '#b9b0a2', x, y + C - 5, C, 5);
      } else if (style === 1) {   // neomudéjar: arcos, impostas y dibujos de ladrillo
        const w = first ? 58 : 50, h = first ? 92 : top ? 62 : 82, X = x + 64 - w / 2, Y = y + (first ? 24 : top ? 40 : 28); trim(X, Y, w, h, '#e6d9c2', 6, { arch: first || top || !odd }); pane(X, Y, w, h, { arch: first || top || !odd, frame: '#e9e2d4', cross: .42 }); if (!first && !top) rail(X - 8, Y + h - 28, w + 16, 30, '#23272a');
        R(g, '#dccbb0', x, y + 2, C, 6); for (let k = 0; k < 8; k++) R(g, k % 2 ? '#7d3f2e' : '#c98a6c', x + k * 16, y + 9, 16, 5); if (top) for (let k = 0; k < 8; k++) { g.fillStyle = '#dccbb0'; g.beginPath(); g.moveTo(x + k * 16, y + 28); g.lineTo(x + k * 16 + 8, y + 17); g.lineTo(x + k * 16 + 16, y + 28); g.fill(); }
      } else if (style === 2) {   // muro cortina
        pane(x + 2, y + 3, C - 4, C - 26, { bars: [.33, .66], frame: '#58626b', blind: '#aeb6ba' }); R(g, ['#46525c', '#3d4750'][row % 2], x, y + C - 23, C, 23); R(g, 'rgba(255,255,255,.18)', x, y + C - 24, C, 2); R(g, '#78838b', x, y, 3, C);
      } else if (style === 3) {   // piedra y hormigón de oficinas: bandas o parteluces según la planta
        R(g, 'rgba(0,0,0,.14)', x, y, C, 3); R(g, 'rgba(0,0,0,.09)', x, y, 2, C); if (top || first) for (const q of [10, 50, 90]) { R(g, 'rgba(0,0,0,.22)', x + q - 3, y + 17, 34, 92); pane(x + q, y + 20, 28, 88, { bars: [], frame: '#4a5058', cross: .7 }); } else { R(g, 'rgba(0,0,0,.25)', x + 4, y + 30, 120, 70); pane(x + 6, y + 34, 116, 62, { bars: [.33, .66], frame: '#4a5058', blind: '#d3cec2' }); if (row === 3 && col === 2) ac(x + 80, y + 100); }
      } else if (style === 4) {   // estuco decimonónico: molduras blancas y persianas
        const w = 48, h = first ? 96 : top ? 64 : 84, X = x + 40, Y = y + (first ? 22 : 30); trim(X, Y, w, h, '#fffdf6', 7); if (first) pediment(X - 7, Y - 7, w + 14, '#fffdf6', odd); else if (!top) R(g, '#fffdf6', X - 12, Y - 11, w + 24, 5); pane(X, Y, w, h, { frame: '#f0ece2', cross: .28, blind: odd ? '#8c9a80' : '#c9b08a' }); if (!top) rail(X - 12, Y + h - 32, w + 24, 34, '#1f2022', first); R(g, 'rgba(255,255,255,.75)', x, y + C - 6, C, 4); R(g, 'rgba(0,0,0,.14)', x, y + C - 2, C, 3); if (top) for (let k = 0; k < 6; k++) R(g, '#efe8da', x + 6 + k * 21, y + 6, 9, 14);
      } else if (style === 5) {   // Gran Vía: pilastras, huecos pareados y arcada en el ático
        for (const q of [0, 118]) { const d = g.createLinearGradient(x + q, 0, x + q + 10, 0); d.addColorStop(0, '#fff8ea'); d.addColorStop(1, '#b9ab90'); g.fillStyle = d; g.fillRect(x + q, y, 10, C); } if (top) { for (const q of [18, 51, 84]) { trim(x + q, y + 30, 25, 84, '#fbf3e2', 4, { arch: 1 }); pane(x + q, y + 30, 25, 84, { arch: 1, bars: [], cross: .5 }); } R(g, '#fbf3e2', x, y + 2, C, 12); R(g, 'rgba(0,0,0,.25)', x, y + 14, C, 5); } else for (const q of [22, 70]) { trim(x + q, y + 20, 36, 88, '#f6ecd8', 4); pane(x + q, y + 20, 36, 88, { frame: '#3f3a33', cross: .25 }); if (first) { g.fillStyle = '#cdbd9d'; g.beginPath(); g.ellipse(x + q + 18, y + 12, 15, 6, 0, 0, 7); g.fill(); } }
        if (!top) rail(x + 16, y + 86, 96, 26, '#2a2622', true); if (first) R(g, '#cbbda2', x, y + C - 9, C, 9);
      } else if (style === 6) {   // barrio de Salamanca: señorial, con miradores blancos acristalados
        if (odd && !top && !first) { R(g, 'rgba(0,0,0,.28)', x + 14, y, 106, C); R(g, '#fbfaf6', x + 10, y, 106, C); for (const q of [16, 50, 84]) { pane(x + q, y + 8, 27, 70, { bars: [], cross: .25, frame: '#fbfaf6' }); R(g, '#e4e1d8', x + q, y + 88, 27, 28); R(g, '#fbfaf6', x + q + 4, y + 92, 19, 20); } R(g, 'rgba(0,0,0,.18)', x + 10, y + C - 5, 106, 5); }
        else { const h = first ? 96 : top ? 60 : 88, Y = y + (top ? 38 : 24); trim(x + 40, Y, 48, h, '#e7dfd0', 6); if (!top) pediment(x + 34, Y - 6, 60, '#e7dfd0', first ? !odd : 0); pane(x + 40, Y, 48, h, { cross: .26, frame: '#fbfaf6' }); if (!top) rail(x + 26, Y + h - 32, 76, 34, '#1b1c1e', true); }
        for (let k = 0; k < C; k += 32) R(g, 'rgba(120,100,70,.13)', x, y + k, C, 2); if (first) { R(g, '#ded4c2', x, y + C - 8, C, 8); } if (top) for (let k = 0; k < 8; k++) R(g, '#ddd3c1', x + 3 + k * 16, y + 4, 8, 12);
      } else if (style === 7) {   // años setenta: terrazas con toldos verdes
        if (odd) { R(g, '#2d2a28', x + 6, y + 12, 116, 104); pane(x + 14, y + 30, 58, 66, { frame: '#a9adb0', blind: '#d9d2c4' }); R(g, '#8a5038', x + 80, y + 24, 36, 72); const a = pick_(['#2f6b45', '#2f6b45', '#386f4c', '#2f6b45', '#a5713a', null]); if (a) { R(g, a, x + 6, y + 12, 116, 34); for (let k = 0; k < 6; k++) R(g, 'rgba(255,255,255,.16)', x + 6 + k * 20, y + 12, 9, 34); R(g, 'rgba(0,0,0,.35)', x + 6, y + 46, 116, 6); } R(g, '#d9d5cb', x + 4, y + 112, 120, 9); if (r() < .5) R(g, '#c9c3b6', x + 4, y + 82, 120, 32); else rail(x + 4, y + 80, 120, 34, '#e3e0d8'); if (r() < .5) plants(x + 14, y + 80, 90); }
        else { trim(x + 34, y + 34, 60, 58, '#d9d5cb', 3); pane(x + 34, y + 34, 60, 58, { frame: '#a9adb0', blind: '#e0d9cb' }); if (r() < .45) ac(x + 50, y + 100); } R(g, 'rgba(235,228,214,.55)', x, y + C - 4, C, 4);
      } else {                    // Lavapiés: color gastado, tiestos y ropa tendida
        const w = 46, h = top ? 58 : 84, X = x + 41 + (odd ? 4 : -4), Y = y + (top ? 40 : 26); trim(X, Y, w, h, '#efe7d8', 5); pane(X, Y, w, h, { frame: odd ? '#4d6f7c' : '#6b4a34', cross: .35, blind: '#7d9a6a' }); if (!top) { rail(X - 14, Y + h - 32, w + 28, 34); const t = r(); if (t < .4) plants(X - 10, Y + h - 32, w + 20); else if (t < .75) for (let k = 0; k < 4; k++) R(g, pick_(['#e9e4da', '#c9505a', '#4f7fa8', '#e0b445', '#e9e4da']), X - 12 + k * 18, Y + h - 30, 13, 18 + r() * 12); } if (r() < .25) ac(x + 4, y + 88); R(g, 'rgba(90,60,40,.10)', x, y + C - 3, C, 3);
      }
      R(g, `rgba(45,38,30,${.03 + r() * .05})`, x + r() * 100, y + 90, 3 + r() * 6, 38);      // chorretones
    }
  });
  const half = f => canvasTex(W / 2, H / 2, g => { g.scale(.5, .5); f(g); }, f.srgb);
  const em = half(g => { g.fillStyle = '#000'; g.fillRect(0, 0, W, H); for (const [x, y, w, h, l] of glass) { if (!l) continue; const d = g.createLinearGradient(0, y, 0, y + h); d.addColorStop(0, l); d.addColorStop(1, '#6b431f'); g.fillStyle = d; g.fillRect(x, y, w, h); g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(x + w * .5 - 1.5, y, 3, h); g.fillRect(x + w * ((x * 7 + y) % 10) / 14, y + h * .55, w * .25, h * .45); } });
  const rf = g => { g.fillStyle = 'rgb(0,225,0)'; g.fillRect(0, 0, W, H); g.fillStyle = 'rgb(0,30,140)'; for (const [x, y, w, h] of glass) g.fillRect(x, y, w, h); }; rf.srgb = false; const rm = half(rf);
  const m = std({ map, emissiveMap: em, emissive: 0xffffff, emissiveIntensity: 0, roughnessMap: rm, metalnessMap: rm, roughness: 1, metalness: 1, vertexColors: true }, style === 2 ? 1.5 : 1.1);
  lampMats.push([m, .85, true]); return m;
}
/* planta baja: doce locales distintos. lit: 0 color, 1 luz de noche, 2 brillo */
const LOCALES = [['TABERNA', '#7b2f2c', 'madera'], ['', '#4a3a2c', 'portal'], ['ULTRAMARINOS', '#2d3f63', 'cierre'], ['CHURRERÍA', '#8a5a22', 'vidrio'], ['FARMACIA', '#e9efe9', 'cruz'], ['LIBRERÍA', '#24493f', 'madera'], ['FRUTERÍA', '#4f7f34', 'fruta'], ['PELUQUERÍA', '#b84a7a', 'vidrio'], ['', '#6a675f', 'garaje'], ['FLORES', '#6d8f63', 'fruta'], ['', '#5a2f28', 'portal'], ['BAR EL CODO', '#1f2a30', 'cierre']];
function shopMat() {
  const N = LOCALES.length, W = 256 * N, H = 256;
  const paintIt = lit => g => {
    const q = rng(17), R = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); }; R(lit === 1 ? '#000' : lit === 2 ? 'rgb(0,200,0)' : '#b9b3a9', 0, 0, W, H);
    const glass = (a, b, w, h, goods) => { if (lit === 2) return R('rgb(0,25,130)', a, b, w, h); const d = g.createLinearGradient(0, b, 0, b + h); if (lit) { d.addColorStop(0, '#fff0cf'); d.addColorStop(1, '#8a6236'); } else { d.addColorStop(0, '#46525c'); d.addColorStop(1, '#171d22'); } g.fillStyle = d; g.fillRect(a, b, w, h); for (let k = 0; k < 8; k++) { const s = 12 + q() * 26; R(lit ? 'rgba(40,20,10,.5)' : `hsla(${goods === undefined ? q() * 360 : goods + q() * 40},45%,55%,.5)`, a + 4 + q() * Math.max(4, w - 26), b + h - s - 6, 12 + q() * 12, s); } if (!lit) R('rgba(255,255,255,.10)', a + w * .1, b, w * .16, h); };
    LOCALES.forEach(([name, col, kind], i) => {
      const x = i * 256; if (!lit) { R(['#b9b3a9', '#c9bda6', '#a9a39a', '#cfc8bc'][i % 4], x, 0, 256, H); R('rgba(0,0,0,.18)', x, 0, 8, H); R('#6b665f', x, H - 26, 256, 26); }
      if (kind === 'portal') { if (!lit) { R('#d8cfbd', x + 74, 22, 108, H); R(col, x + 84, 46, 88, H); for (const p of [90, 132]) { R('rgba(255,255,255,.12)', x + p, 90, 34, 60); R('rgba(0,0,0,.2)', x + p, 166, 34, 74); } R('#d9b25f', x + 124, 158, 4, 18); R('#efe9da', x + 188, 110, 18, 22); g.fillStyle = '#333'; g.font = '700 14px sans-serif'; g.fillText(String(7 + i * 4), x + 190, 126); } glass(x + 92, 52, 72, 26); glass(x + 16, 80, 44, 120); glass(x + 198, 146, 44, 60); return; }
      if (kind === 'cierre' || kind === 'garaje') { if (!lit) { const c = kind === 'garaje' ? ['#7c8086', '#565a60'] : ['#949a9f', '#5f646a']; for (let y = 64; y < H - 4; y += 9) { R(c[0], x + 20, y, 216, 6); R(c[1], x + 20, y + 6, 216, 3); } if (kind === 'cierre') { g.fillStyle = i === 2 ? 'rgba(200,60,130,.6)' : 'rgba(50,150,170,.6)'; g.font = 'italic 900 58px sans-serif'; g.fillText(i === 2 ? 'GATOS' : 'KIOTO', x + 28, 178); } else { R('#e8c33a', x + 20, 44, 216, 12); g.fillStyle = '#222'; g.font = '700 18px sans-serif'; g.fillText('VADO PERMANENTE', x + 44, 34); } } }
      else if (kind === 'fruta') { glass(x + 18, 66, 220, 110, i === 6 ? 20 : 300); if (!lit) for (let k = 0; k < 9; k++) { R('#7a5a38', x + 16 + k * 25, 196, 23, 34); for (let n = 0; n < 9; n++) { g.fillStyle = i === 6 ? ['#d9542f', '#e0a62e', '#5f9a3a', '#a83246'][k % 4] : ['#e8829c', '#f2efe4', '#d94a4a', '#f0c23a'][(k + n) % 4]; g.beginPath(); g.arc(x + 20 + k * 25 + (n % 3) * 7, 192 + (n / 3 | 0) * 6, 4.2, 0, 7); g.fill(); } } }
      else { if (!lit) { R(col, x + 8, 58, 240, H - 58); R('rgba(255,255,255,.14)', x + 8, 214, 240, 3); if (kind === 'madera') for (const p of [14, 104, 160, 238]) R('rgba(0,0,0,.25)', x + p, 60, 4, 190); } glass(x + 22, 72, 78, 132); glass(x + 168, 72, 66, 132); glass(x + 112, 72, 44, 176); }
      if (name) { if (!lit) { R(col, x + 10, 14, 236, 42); R('rgba(0,0,0,.3)', x + 10, 56, 236, 7); g.fillStyle = kind === 'cruz' ? '#1f7a45' : '#f6efdf'; g.font = `700 25px ${i % 3 ? 'Georgia,serif' : 'sans-serif'}`; g.textAlign = 'center'; g.fillText(name, x + 128, 44); g.textAlign = 'left'; } if (kind === 'cruz') { R(lit === 1 ? '#5dff9a' : '#2fae62', x + 214, 20, 26, 9); R(lit === 1 ? '#5dff9a' : '#2fae62', x + 222.5, 11.5, 9, 26); } }
    });
  }, small = (l, s) => canvasTex(W / 2, H / 2, g => { g.scale(.5, .5); paintIt(l)(g); }, s);
  const m = std({ map: canvasTex(W, H, paintIt(0)), emissiveMap: small(1), emissive: 0xffffff, emissiveIntensity: 0, roughnessMap: small(2, false), roughness: 1, metalness: .1, vertexColors: true }, 1);
  lampMats.push([m, .8, true]); return m;
}

export { LOCALES, MEZCLA, TONES, facadeMat, shopMat, zonaDe };
