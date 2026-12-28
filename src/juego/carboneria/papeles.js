/* Los papeles de la carbonería en una sola lámina: calendario, libro de cuentas, fotos, precios, recibo, nota y planos. */
import { seeded } from '../../motor/gfx.js';

function renglones(g, x, y, w, n, paso, r, col = '#3b3426') {
  g.strokeStyle = col; g.lineWidth = 1.6;
  for (let i = 0; i < n; i++) { let u = x; const v = y + i * paso; g.beginPath(); g.moveTo(u, v); while (u < x + w * (.55 + r() * .45)) { u += 4; g.lineTo(u, v - 3 + r() * 6); } g.stroke(); }
}
const texto = (g, t, x, y, font, col = '#2b241a') => { g.fillStyle = col; g.font = font; g.textAlign = 'center'; g.fillText(t, x, y); };
// foto sepia: fondo, figuras y marco blanco
function foto(g, w, h, r, pinta) {
  g.fillStyle = '#e9dfc8'; g.fillRect(0, 0, w, h); const d = g.createLinearGradient(0, 14, 0, h - 40); d.addColorStop(0, '#c9b794'); d.addColorStop(1, '#8a7656'); g.fillStyle = d; g.fillRect(14, 14, w - 28, h - 54); pinta();
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${r() < .5 ? '60,40,20' : '255,245,220'},.12)`; g.fillRect(14 + r() * (w - 28), 14 + r() * (h - 54), 2, 2); }
}
function hombre(g, x, y, s) { g.fillStyle = '#3a2c1c'; g.fillRect(x - 11 * s, y - 52 * s, 22 * s, 34 * s); g.fillRect(x - 10 * s, y - 20 * s, 8 * s, 22 * s); g.fillRect(x + 2 * s, y - 20 * s, 8 * s, 22 * s); g.fillStyle = '#b59a74'; g.beginPath(); g.arc(x, y - 61 * s, 9 * s, 0, 7); g.fill(); g.fillStyle = '#2a2014'; g.fillRect(x - 11 * s, y - 72 * s, 22 * s, 6 * s); g.fillRect(x - 7 * s, y - 76 * s, 14 * s, 6 * s); }

function dibujaPapelCA(g, i, w, h) {
  const r = seeded(40 + i * 13), papel = () => { g.fillStyle = ['#efe8d4', '#e8dfc4', '#f1ead8'][i % 3]; g.fillRect(0, 0, w, h); for (let k = 0; k < 9; k++) { g.fillStyle = 'rgba(150,110,50,.09)'; g.beginPath(); g.arc(r() * w, r() * h, 6 + r() * 26, 0, 7); g.fill(); } };
  if (i === 0) {      // calendario de pared con estampa
    papel(); g.fillStyle = '#6d8aa0'; g.fillRect(10, 10, w - 20, 104); g.fillStyle = '#56704a'; g.beginPath(); g.moveTo(10, 114); g.lineTo(80, 50); g.lineTo(150, 96); g.lineTo(200, 62); g.lineTo(246, 114); g.fill(); g.fillStyle = '#e8c86a'; g.beginPath(); g.arc(196, 40, 16, 0, 7); g.fill();
    texto(g, 'COLONIALES HNOS. BERRUEZO', w / 2, 132, '700 13px Georgia,serif', '#7a2a20'); texto(g, 'FEBRERO 1987', w / 2, 152, '700 17px sans-serif');
    for (let d = 1; d <= 28; d++) { const x = 30 + ((d + 5) % 7) * 33, y = 174 + Math.floor((d + 5) / 7) * 17; texto(g, String(d), x, y, '12px sans-serif', (d + 5) % 7 === 6 ? '#a3261d' : '#2b241a'); if (d < 18) { g.strokeStyle = '#4a4238'; g.beginPath(); g.moveTo(x - 7, y + 1); g.lineTo(x + 7, y - 9); g.stroke(); } }
  } else if (i === 1) {      // libro de cuentas abierto
    papel(); g.fillStyle = 'rgba(90,60,30,.25)'; g.fillRect(w / 2 - 3, 0, 6, h); g.strokeStyle = 'rgba(160,60,50,.5)'; g.lineWidth = 1.4; for (const x of [36, 92, 164, 220]) { g.beginPath(); g.moveTo(x, 8); g.lineTo(x, h - 8); g.stroke(); }
    g.strokeStyle = 'rgba(70,100,130,.35)'; for (let y = 34; y < h - 8; y += 15) { g.beginPath(); g.moveTo(6, y); g.lineTo(w - 6, y); g.stroke(); }
    texto(g, 'DEBE', 64, 24, '700 13px serif'); texto(g, 'HABER', 192, 24, '700 13px serif'); renglones(g, 10, 44, 74, 13, 15, r); renglones(g, 136, 44, 74, 13, 15, r); renglones(g, 96, 44, 26, 11, 15, r); renglones(g, 224, 44, 24, 11, 15, r, '#8a2a22');
  } else if (i === 2) {      // el abuelo con la mula y el carro de sacos
    foto(g, w, h, r, () => { g.fillStyle = '#5a4830'; g.fillRect(14, 180, w - 28, 36); g.fillStyle = '#4a3a26'; g.fillRect(110, 130, 100, 34); for (let k = 0; k < 5; k++) { g.fillStyle = k % 2 ? '#6b5638' : '#5c4930'; g.beginPath(); g.ellipse(122 + k * 19, 122, 13, 19, 0, 0, 7); g.fill(); } g.strokeStyle = '#2a2014'; g.lineWidth = 6; for (const x of [130, 190]) { g.beginPath(); g.arc(x, 176, 18, 0, 7); g.stroke(); } g.fillStyle = '#3f3020'; g.fillRect(36, 128, 52, 28); g.fillRect(74, 104, 16, 34); g.fillRect(78, 100, 30, 16); g.fillRect(80, 84, 5, 18); g.fillRect(92, 84, 5, 18); for (const x of [40, 52, 72, 82]) g.fillRect(x, 150, 6, 38); hombre(g, 222, 204, 1.2); });
    texto(g, 'Reparto en Huertas, 1929', w / 2, h - 16, 'italic 16px Georgia,serif');
  } else if (i === 3) {      // la tienda el día de la inauguración
    foto(g, w, h, r, () => { g.fillStyle = '#6e5a3e'; g.fillRect(34, 44, 188, 170); g.fillStyle = '#d8c8a4'; g.fillRect(46, 54, 164, 30); texto(g, 'CARBONES ARRILUCE', 128, 75, '700 14px serif'); g.fillStyle = '#2c2216'; g.fillRect(98, 108, 60, 106); g.fillRect(48, 108, 36, 50); g.fillRect(172, 108, 36, 50); hombre(g, 70, 210, .9); hombre(g, 192, 212, 1); });
    texto(g, 'Apertura · 1924', w / 2, h - 16, 'italic 17px Georgia,serif');
  } else if (i === 4) {      // cartel de precios
    papel(); g.strokeStyle = '#2b241a'; g.lineWidth = 4; g.strokeRect(10, 10, w - 20, h - 20); texto(g, 'PRECIOS', w / 2, 48, '700 34px Georgia,serif');
    [['Carbón de encina', '42'], ['Hulla', '36'], ['Cisco y picón', '28'], ['Leña, el haz', '95'], ['Subirlo al piso', '+ 15']].forEach(([a, b], k) => { g.textAlign = 'left'; g.font = '17px Georgia,serif'; g.fillStyle = '#2b241a'; g.fillText(a, 26, 92 + k * 28); g.textAlign = 'right'; g.fillText(b + ' pts', w - 26, 92 + k * 28); });
    texto(g, 'NO SE FÍA. Ni al sereno.', w / 2, h - 28, '700 17px sans-serif', '#8a2a22');
  } else if (i === 5) {      // recibo con sello
    papel(); texto(g, 'E. ARRILUCE · CARBONES', w / 2, 34, '700 17px serif'); texto(g, 'Recibo n.º 1147', w / 2, 58, '14px serif'); renglones(g, 24, 96, w - 48, 6, 24, r); g.strokeStyle = 'rgba(120,40,130,.55)'; g.lineWidth = 4; g.beginPath(); g.arc(176, 204, 30, 0, 7); g.stroke(); texto(g, 'PAGADO', 176, 209, '700 13px sans-serif', 'rgba(120,40,130,.7)');
  } else {      // planos del museo (6) y nota de obra (7)
    g.fillStyle = i === 6 ? '#2b517a' : '#efe8d4'; g.fillRect(0, 0, w, h); const c = i === 6 ? '#dbe8f4' : '#2b241a'; g.strokeStyle = c; g.lineWidth = 2;
    if (i === 6) { for (const [x, y, a, b] of [[20, 40, 216, 150], [20, 40, 60, 60], [80, 40, 96, 60], [176, 40, 60, 60], [20, 130, 60, 60], [176, 130, 60, 60], [104, 100, 48, 90]]) g.strokeRect(x, y, a, b); g.beginPath(); g.arc(128, 70, 20, 0, 7); g.stroke(); texto(g, 'SÓTANO -1 · BÓVEDA', w / 2, 26, '700 14px sans-serif', c); g.strokeStyle = '#ff9a70'; g.lineWidth = 3; g.setLineDash([7, 5]); g.beginPath(); g.moveTo(10, 232); g.lineTo(90, 210); g.lineTo(196, 164); g.stroke(); g.setLineDash([]); texto(g, '6 m · tierra / 1924 / H.A.', w / 2, 244, '12px sans-serif', c); g.strokeRect(186, 146, 24, 24); }
    else { texto(g, 'OJO', w / 2, 44, '700 32px sans-serif', '#a3261d'); ['Tierra: sin miedo.', 'Ladrillo del 24: despacio.', 'Hormigón: que no', 'tiemble. El sismógrafo', 'oye hasta los pasos.'].forEach((t, k) => texto(g, t, w / 2, 90 + k * 28, 'italic 20px Georgia,serif')); texto(g, '— Tito', 190, 236, 'italic 18px Georgia,serif'); }
  }
}

export { dibujaPapelCA };
