/* Todo lo escrito y dibujado de S1 a S7: cartelas, rótulos, papeles, cuadros de despacho y lo que se ve en cada pantalla. */
import { seeded } from '../../motor/gfx.js';
import { bjAtlas } from './bajo_comun.js';

const bjT = (g, t, x, y, s, c = '#2a2622', al = 'left', w = 600, max, fam = 'system-ui, sans-serif') => { g.fillStyle = c; g.font = `${w} ${s}px ${fam}`; g.textAlign = al; g.textBaseline = 'middle'; g.fillText(t, x, y, max); };
const bjR = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const bjO = (g, c, x, y, rx, ry = rx) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); };
const bjL = (g, c, a, ...p) => { g.strokeStyle = c; g.lineWidth = a; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };

const cartela = (tit, a, b) => [400, 160, (g, w, h) => {
  bjR(g, '#efe8d8', 0, 0, w, h); bjR(g, '#8a6a2c', 0, 0, w, 10);
  bjT(g, tit, 20, 50, 32, '#241d14', 'left', 700, w - 40, 'Georgia, serif'); bjT(g, a, 20, 94, 22, '#453a2a', 'left', 500, w - 40); bjT(g, b, 20, 128, 19, '#6e6150', 'left', 400, w - 40);
}];
const bjRotulo = (fondo, tinta, tit, sub) => [512, 140, (g, w, h) => {
  bjR(g, fondo, 0, 0, w, h); g.strokeStyle = tinta; g.lineWidth = 5; g.strokeRect(9, 9, w - 18, h - 18);
  bjT(g, tit, w / 2, sub ? 54 : h / 2, 44, tinta, 'center', 800, w - 40); if (sub) bjT(g, sub, w / 2, 103, 26, tinta, 'center', 500, w - 40);
}];
const folio = (semilla, tit, sello) => [210, 297, (g, w, h) => {
  const r = seeded(semilla); bjR(g, '#f3f0e6', 0, 0, w, h); bjT(g, tit, 16, 24, 15, '#1d2430', 'left', 800, w - 30); bjR(g, '#1d2430', 16, 36, w - 32, 2);
  for (let y = 52; y < h - 30; y += 11) bjR(g, '#77736a', 16, y, (w - 34) * (.55 + r() * .45), 3);
  if (sello) { g.save(); g.translate(140, 224); g.rotate(-.3); g.strokeStyle = '#b02a26'; g.lineWidth = 4; g.strokeRect(-55, -18, 110, 36); bjT(g, sello, 0, 1, 18, '#b02a26', 'center', 800, 104); g.restore(); }
}];
const lomos = semilla => [512, 256, (g, w, h) => {
  const r = seeded(semilla), C = ['#6b2420', '#1f4536', '#243e66', '#8a6a2e', '#3e2a20', '#cabfa4', '#552c4a'];
  bjR(g, '#1c140e', 0, 0, w, h);
  let x = 2;
  while (x < w - 12) {
    const a = 16 + r() * 22, al = h * (.76 + r() * .22), c = C[(r() * C.length) | 0]; bjR(g, c, x, h - al, a, al); bjR(g, 'rgba(255,255,255,.16)', x + 2, h - al, 3, al);
    for (const f of [.1, .16, .82]) bjR(g, '#d4b25a', x + 2, h - al + al * f, a - 4, 4); bjR(g, c === '#cabfa4' ? '#5a2a22' : '#e8d8a8', x + 4, h - al * .68, a - 8, al * .3);
    x += a + 1;
  }
}];
const oleo = (semilla, tipo) => [300, 220, (g, w, h) => {
  const r = seeded(semilla), d = g.createLinearGradient(0, 0, 0, h);
  d.addColorStop(0, tipo ? '#241a12' : '#7f9ab0'); d.addColorStop(1, tipo ? '#100c08' : '#d8c092'); g.fillStyle = d; g.fillRect(0, 0, w, h);
  if (tipo === 0) { for (const [y, c] of [[130, '#6d7a52'], [160, '#4f5e34'], [188, '#33401f']]) { g.fillStyle = c; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 30) g.lineTo(x, y + Math.sin(x * .03 + y) * 14 + r() * 8); g.lineTo(w, h); g.fill(); } for (let i = 0; i < 14; i++) { const x = 20 + r() * 80 + (i % 2) * 190, y = 100 + r() * 60; bjO(g, '#2c3a1c', x, y, 13 + r() * 12); bjR(g, '#241a10', x - 2, y, 4, 40); } bjO(g, '#f4ead0', 70, 45, 30, 12); }
  else if (tipo === 1) { bjO(g, '#14100c', 150, 205, 90, 80); bjO(g, '#e8dcc4', 150, 128, 40, 17); bjO(g, '#c99a72', 150, 90, 30, 38); bjO(g, '#3a2416', 150, 62, 36, 22); bjO(g, '#2a1a12', 138, 88, 4, 3); bjO(g, '#2a1a12', 164, 88, 4, 3); bjL(g, '#7a3a2a', 3, [140, 112], [160, 112]); bjL(g, '#8a5a3a', 3, [152, 88], [155, 102], [149, 104]); bjR(g, '#c9a24a', 146, 150, 8, 30); }
  else { bjR(g, '#4a2e18', 0, 160, w, 60); for (const [x, y, rr, c] of [[90, 148, 24, '#b23a24'], [130, 154, 20, '#d98a26'], [112, 128, 19, '#c9b02e'], [210, 150, 16, '#4a6a2a']]) { bjO(g, c, x, y, rr); bjO(g, 'rgba(255,255,255,.35)', x - 7, y - 7, rr * .25); } bjO(g, '#8a8f98', 190, 120, 22, 40); bjR(g, '#8a8f98', 183, 60, 14, 30); bjL(g, '#d8dde4', 3, [180, 100], [181, 140]); }
  bjR(g, 'rgba(255,230,170,.07)', 0, 0, w, h);
}];

const PAP = {
  c_sarco: cartela('Sarcófago antropomorfo', 'Madera de sicomoro estucada y pintada', 'Tebas · Dinastía XXI · depósito temporal'),
  c_canopos: cartela('Vasos canopos', 'Los cuatro hijos de Horus', 'Alabastro · Baja Época'),
  c_estela: cartela('Estela de falsa puerta', 'Caliza en relieve', 'Por ella salía el difunto a comer'),
  c_amuleto: cartela('Amuletos y escarabeos', 'Fayenza, cornalina y hueso', 'Se guardaban entre las vendas'),
  c_copa: cartela('Copa agallonada', 'Cristal de roca y oro esmaltado', 'Milán, hacia 1560'),
  c_jarro: cartela('Jarro de jaspe', 'Jaspe sanguíneo, asa de dragón', 'Tesoro del Delfín · s. XVI'),
  c_nave: cartela('Barquilla de lapislázuli', 'Lapislázuli, oro y rubíes', 'Florencia, s. XVI'),
  c_salero: cartela('Salero con sirena', 'Ónice y oro cincelado', 'París, s. XVI'),
  c_bernegal: cartela('Bernegal de ágata', 'Ágata con pie de filigrana', 'Taller lombardo'),
  c_cofre: cartela('Cofrecillo de piedras duras', 'Ébano, jaspes y bronce dorado', 'Aquí falta una llave'),
  pantocrator: [420, 220, (g, w, h) => {
    bjR(g, '#7c2f22', 0, 0, w, h); bjR(g, '#c58a2c', 0, 0, w, 16); bjR(g, '#c58a2c', 0, h - 16, w, 16); bjR(g, '#24456a', 14, 24, 110, h - 48); bjR(g, '#24456a', w - 124, 24, 110, h - 48);
    bjO(g, '#d7a93a', 210, 110, 76, 96); bjO(g, '#1f3f66', 210, 110, 68, 88); bjO(g, '#e2b33c', 210, 66, 30); bjR(g, '#b5402c', 178, 92, 64, 90); bjR(g, '#e7dcc0', 195, 92, 30, 96);
    bjO(g, '#e3c29a', 210, 68, 17, 22); bjO(g, '#4a2c18', 210, 50, 19, 10); for (const x of [203, 217]) bjO(g, '#22140c', x, 66, 3); bjL(g, '#22140c', 2, [210, 66], [208, 78], [213, 79]); bjR(g, '#4a2c18', 200, 84, 20, 8);
    bjL(g, '#e3c29a', 7, [232, 120], [250, 96], [248, 82]); bjR(g, '#efe6d0', 168, 120, 26, 34); bjL(g, '#6a2a1a', 2, [181, 122], [181, 152]);
    for (const x of [40, 98, 322, 380]) { bjO(g, '#d7a93a', x, 70, 18); bjO(g, '#e3c29a', x, 72, 11, 13); g.fillStyle = x % 2 ? '#8c3326' : '#c9b06a'; g.beginPath(); g.moveTo(x, 84); g.lineTo(x + 24, 182); g.lineTo(x - 24, 182); g.fill(); bjL(g, '#3a1a10', 2, [x, 90], [x - 6, 180]); }
    const r = seeded(77); for (let i = 0; i < 700; i++) bjR(g, `rgba(${r() < .5 ? '230,214,180' : '30,14,8'},.22)`, r() * w, r() * h, 2 + r() * 7, 2 + r() * 4);
  }],
  corcho: [400, 260, (g, w, h) => {
    const r = seeded(81); bjR(g, '#a8794a', 0, 0, w, h); for (let i = 0; i < 2500; i++) bjR(g, r() < .5 ? '#8c6038' : '#c39562', r() * w, r() * h, 2, 2);
    const nota = (x, y, a, b, c, t) => { g.save(); g.translate(x, y); g.rotate(r() * .2 - .1); bjR(g, 'rgba(0,0,0,.3)', 4, 5, a, b); bjR(g, c, 0, 0, a, b); bjT(g, t, 6, 14, 13, '#222', 'left', 800, a - 10); for (let k = 30; k < b - 6; k += 9) bjR(g, '#666', 6, k, (a - 12) * (.5 + r() * .5), 2); bjO(g, '#c22', a / 2, 3, 4); g.restore(); };
    nota(14, 14, 110, 80, '#fbf8ea', 'TURNOS AGOSTO'); nota(140, 22, 90, 90, '#ffe46a', 'OJO: GOTERA'); nota(250, 12, 130, 100, '#e7f1fa', 'PLAN EVACUACIÓN'); nota(22, 120, 86, 70, '#ffc2cf', 'CUMPLE LOLA'); nota(120, 128, 120, 110, '#fbf8ea', 'NO TOCAR EL A/A'); nota(258, 130, 80, 80, '#cdf0c0', 'MENÚ 9 €'); nota(300, 196, 84, 56, '#ffe46a', '¿MI TAZA?');
  }],
  plano: [420, 300, (g, w, h) => {
    bjR(g, '#dbe6ea', 0, 0, w, h); bjR(g, '#17405e', 8, 8, w - 16, h - 16); g.strokeStyle = '#bfe0f2'; g.lineWidth = 2;
    for (const [x, y, a, b] of [[30, 40, 130, 110], [160, 70, 90, 80], [30, 150, 100, 100], [270, 60, 120, 170]]) g.strokeRect(x, y, a, b);
    g.setLineDash([8, 5]); bjL(g, '#ffb03a', 4, [392, 150], [300, 150], [250, 118]); g.setLineDash([]); bjT(g, 'PLANTA GEOTÉCNICA -1', 24, 24, 15, '#fff', 'left', 800);
    bjT(g, 'BÓVEDA CERO', 190, 112, 13, '#fff', 'center'); bjT(g, 'ESTACIÓN 1924', 330, 200, 13, '#fff', 'center'); bjT(g, 'ladrillo, 0,4 m', 330, 134, 12, '#ffd27a', 'center');
  }],
  folio1: folio(82, 'PARTE DE INCIDENCIAS', 'URGENTE'), folio2: folio(83, 'INVENTARIO DE DEPÓSITO', 'COPIA'), folio3: folio(84, 'SOLICITUD DE PRÉSTAMO', 'DENEGADO'),
  calendario: [200, 260, (g, w, h) => { bjR(g, '#f4f1e8', 0, 0, w, h); bjR(g, '#9c2b2b', 0, 0, w, 60); bjT(g, 'DICIEMBRE', w / 2, 32, 28, '#fff', 'center', 800); for (let i = 0; i < 31; i++) bjT(g, String(i + 1), 18 + ((i + 1) % 7) * 27, 86 + ((i + 1) / 7 | 0) * 34, 15, (i + 1) % 7 === 6 ? '#b02a26' : '#333', 'center'); g.strokeStyle = '#d22'; g.lineWidth = 3; g.beginPath(); g.arc(45, 188, 15, 0, 7); g.stroke(); }],
  paisaje: oleo(85, 0), retrato: oleo(86, 1), bodegon: oleo(87, 2), lomos: lomos(88), lomos2: lomos(89),
  carpetas: [512, 256, (g, w, h) => {
    const r = seeded(90), C = ['#8c2f2f', '#2f5d50', '#2e4d80', '#b9903a', '#4a4a50']; bjR(g, '#15171a', 0, 0, w, h);
    let c = C[0];
    for (let x = 2, i = 0; x < w - 40; x += 40, i++) { if (i % 3 === 0) c = C[(r() * 5) | 0]; const al = h - (r() < .1 ? 60 : 12); bjR(g, c, x, h - al, 37, al); bjR(g, '#e8e2d0', x + 6, h - al + 34, 25, 90); bjT(g, String(1970 + i * 4), x + 19, h - al + 52, 13, '#222', 'center', 800, 24); for (let k = 70; k < 115; k += 9) bjR(g, '#77736a', x + 10, h - al + k, 17, 2); bjO(g, '#0c0c0e', x + 19, h - 28, 8); }
  }],
  teclado: [300, 100, (g, w, h) => { bjR(g, '#1b1d21', 0, 0, w, h); for (let j = 0; j < 4; j++) for (let i = 0; i < 14; i++) bjR(g, '#4b5058', 6 + i * 20 + j * 3, 8 + j * 17, 17, 14); bjR(g, '#4b5058', 80, 77, 120, 16); }],
  reloj: [128, 128, (g, w) => { bjO(g, '#222', 64, 64, 64); bjO(g, '#f4f2ea', 64, 64, 56); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; bjL(g, '#222', 4, [64 + Math.cos(a) * 44, 64 + Math.sin(a) * 44], [64 + Math.cos(a) * 52, 64 + Math.sin(a) * 52]); } bjL(g, '#111', 7, [64, 64], [40, 50]); bjL(g, '#111', 4, [64, 64], [66, 18]); bjL(g, '#c22', 2, [64, 64], [92, 92]); }],
  r_noble: bjRotulo('#2b241c', '#e2c46a', 'PLANTA NOBLE ▲', 'Rotonda norte'),
  r_delfin: bjRotulo('#14213a', '#e2c46a', 'TESORO DEL DELFÍN', 'Prohibido apoyarse en las vitrinas'),
  r_egipto: bjRotulo('#2b241c', '#e2c46a', 'S1 · EGIPTO', 'Antigüedad y Próximo Oriente'),
  r_seguridad: bjRotulo('#5a161c', '#ffd166', 'ÁREA DE SEGURIDAD', 'Solo personal con tarjeta'),
  r_trampilla: bjRotulo('#26382e', '#e2c46a', 'TRAMPILLA 1819 ▲', 'Sube a Restauración'),
  r_direccion: bjRotulo('#2a1c12', '#e2c46a', 'DIRECCIÓN DE DEPÓSITOS', 'Llamen antes de entrar'),
  r_gas: bjRotulo('#e8c12e', '#1b1a16', '⚠ GAS DE EXTINCIÓN', 'Rueda de purga manual · red S9 / S10'),
  r_electrico: bjRotulo('#e8c12e', '#1b1a16', '⚡ CUADRO GENERAL', 'Riesgo eléctrico · 400 V'),
  r_armero: bjRotulo('#1d2d22', '#c6e86a', 'ARMERÍA', 'Máscaras antigás · firmar al retirar'),
  r_montacargas: bjRotulo('#3a1a1c', '#ffb03a', 'MONTACARGAS M1 ▲', 'Almacén de peines'),
  r_control: bjRotulo('#101b26', '#7fd4e8', 'CENTRO DE CONTROL', 'Sistema de vigilancia del depósito'),
  manometro: [128, 128, (g) => { bjO(g, '#22262a', 64, 64, 64); bjO(g, '#eef1f0', 64, 64, 55); for (let i = 0; i <= 12; i++) { const a = 2.36 + i * .393; bjL(g, i > 9 ? '#c22' : '#222', 3, [64 + Math.cos(a) * 40, 64 + Math.sin(a) * 40], [64 + Math.cos(a) * 51, 64 + Math.sin(a) * 51]); } bjL(g, '#b01e22', 5, [64, 64], [96, 38]); bjO(g, '#222', 64, 64, 7); bjT(g, 'bar', 64, 92, 18, '#222', 'center', 700); }],
  cuadro_el: [200, 280, (g, w, h) => { bjR(g, '#c9ccc6', 0, 0, w, h); for (let j = 0; j < 4; j++) { bjR(g, '#7d827e', 14, 22 + j * 64, 172, 46); for (let i = 0; i < 9; i++) { bjR(g, '#1c1e1e', 18 + i * 19, 26 + j * 64, 15, 36); bjR(g, (i * 3 + j) % 7 ? '#2f8a4a' : '#c0392b', 20 + i * 19, 30 + j * 64 + ((i + j) % 3 ? 0 : 14), 11, 12); } bjT(g, ['CLIMA', 'ALUMBRADO', 'CÁMARAS', 'BOMBAS'][j], 14, 14 + j * 64, 11, '#222', 'left', 800); } }],
  cuidado: [256, 64, (g, w, h) => { bjR(g, '#e3b52c', 0, 0, w, h); for (let x = -64; x < w; x += 48) { g.fillStyle = '#1d1c18'; g.beginPath(); g.moveTo(x, h); g.lineTo(x + 24, h); g.lineTo(x + 88, 0); g.lineTo(x + 64, 0); g.fill(); } }],
  cartas: [100, 140, (g, w, h) => { bjR(g, '#f4f2ea', 0, 0, w, h); bjT(g, '7', 18, 22, 28, '#b22', 'center', 800); bjT(g, '7', 82, 118, 28, '#b22', 'center', 800); for (const [x, y] of [[32, 42], [68, 42], [50, 70], [32, 98], [68, 98], [50, 45], [50, 96]]) { bjO(g, '#d6a020', x, y, 11); bjO(g, '#b22', x, y, 5); } }],
  dorso: [100, 140, (g, w, h) => { bjR(g, '#f4f2ea', 0, 0, w, h); bjR(g, '#21407a', 8, 8, w - 16, h - 16); for (let i = -10; i < 14; i++) bjL(g, '#8aa4d8', 2, [8 + i * 12, 8], [8 + i * 12 + 60, 132]); }],
  pizarra: [420, 220, (g, w, h) => { bjR(g, '#eef0ec', 0, 0, w, h); bjT(g, 'RONDA DE NOCHE', 16, 24, 22, '#1d3a8a', 'left', 800); for (const [i, t] of ['00:00  Puerta redonda — Ramos', '00:30  Láseres S8 — Vidal', '01:00  Sala de gas — Ramos', '01:30  Egipto (¡no dormir!)', '02:00  Cambio de turno'].entries()) bjT(g, t, 20, 58 + i * 27, 16, i === 3 ? '#b02a26' : '#222', 'left', 600); g.strokeStyle = '#1d3a8a'; g.lineWidth = 3; g.strokeRect(290, 50, 110, 80); g.strokeRect(310, 130, 60, 56); bjL(g, '#b02a26', 3, [345, 90], [345, 158], [390, 158]); bjT(g, 'X', 390, 158, 24, '#b02a26', 'center', 800); }],
  taquilla: [128, 64, (g, w, h) => { bjR(g, '#e8e2d0', 0, 0, w, h); bjT(g, 'G. RAMOS', w / 2, h / 2, 24, '#222', 'center', 800, 120); }],
  taquilla2: [128, 64, (g, w, h) => { bjR(g, '#e8e2d0', 0, 0, w, h); bjT(g, 'NO ABRIR', w / 2, h / 2, 24, '#a22', 'center', 800, 120); }],
  taquilla3: [128, 64, (g, w, h) => { bjR(g, '#e8e2d0', 0, 0, w, h); bjT(g, 'M. VIDAL', w / 2, h / 2, 24, '#222', 'center', 800, 120); }],
  taquilla4: [128, 64, (g, w, h) => { bjR(g, '#e8e2d0', 0, 0, w, h); bjT(g, 'R. OTERO', w / 2, h / 2, 24, '#222', 'center', 800, 120); }],
  sismo: [384, 128, (g, w, h) => { bjR(g, '#f2eedc', 0, 0, w, h); for (let x = 0; x < w; x += 24) bjR(g, '#c9b89a', x, 0, 1, h); for (let y = 16; y < h; y += 32) { const r = seeded(91 + y); g.strokeStyle = '#8a1f1a'; g.lineWidth = 1.5; g.beginPath(); for (let x = 0; x <= w; x += 4) g.lineTo(x, y + (r() - .5) * (x > 240 && x < 290 ? 30 : 5)); g.stroke(); } }],
  foto: [300, 220, (g, w, h) => { bjR(g, '#f4f1e8', 0, 0, w, h); bjR(g, '#8d9096', 12, 12, w - 24, h - 40); bjO(g, '#3a3c42', 150, 190, 80, 62); bjO(g, '#c8b8a8', 150, 92, 40, 50); for (const x of [134, 168]) bjO(g, '#222', x, 86, 5); bjL(g, '#553', 4, [136, 118], [150, 122], [166, 116]); bjT(g, 'COPIA 001', w / 2, h - 14, 17, '#222', 'center', 800); }],
};

// lo que se ve por cada cámara: una sala en perspectiva con sus cosas, en el gris verdoso del monitor
const camara = (n, nombre, pinta) => [256, 192, (g, w, h) => {
  bjR(g, '#26302e', 0, 0, w, h); bjR(g, '#3d4a46', 56, 36, 144, 78);
  g.fillStyle = '#515e56'; g.beginPath(); g.moveTo(0, h); g.lineTo(56, 114); g.lineTo(200, 114); g.lineTo(w, h); g.fill();
  g.fillStyle = '#333e3c'; for (const s of [0, 1]) { g.beginPath(); const x = s ? w : 0, a = s ? 200 : 56; g.moveTo(x, 0); g.lineTo(a, 36); g.lineTo(a, 114); g.lineTo(x, h); g.fill(); }
  g.strokeStyle = 'rgba(190,220,200,.25)'; g.lineWidth = 1; for (let i = -2; i < 9; i++) bjL(g, 'rgba(190,220,200,.18)', 1, [56 + i * 24, 114], [-128 + i * 80, h]); for (const y of [128, 150, 178]) bjL(g, 'rgba(190,220,200,.18)', 1, [0, y], [w, y]);
  pinta(g); const r = seeded(100 + n); for (let i = 0; i < 260; i++) bjR(g, `rgba(220,255,230,${r() * .12})`, r() * w, r() * h, 2, 1);
  for (let y = 0; y < h; y += 4) bjR(g, 'rgba(0,0,0,.18)', 0, y, w, 1);
  bjT(g, 'CÁM ' + n + ' · ' + nombre, 8, 13, 14, '#e8fff0', 'left', 800, 190); bjO(g, '#ff3b30', 210, 13, 5); bjT(g, 'REC', 220, 13, 13, '#fff', 'left', 800); bjT(g, '02:1' + n % 10 + ':4' + (n * 3) % 10, 8, h - 11, 13, '#e8fff0', 'left', 700);
}];
const guardia = (g, x, y, k = 1) => { bjO(g, '#0d1110', x, y - 34 * k, 7 * k, 8 * k); bjR(g, '#0d1110', x - 10 * k, y - 27 * k, 20 * k, 30 * k); bjR(g, '#0d1110', x - 8 * k, y, 6 * k, 22 * k); bjR(g, '#0d1110', x + 2 * k, y, 6 * k, 22 * k); bjL(g, '#8a948e', 3 * k, [x - 8, y - 14 * k], [x + 18 * k, y - 8 * k]); };
const escritorio = (brillo, pinta) => [320, 200, (g, w, h) => { bjR(g, brillo, 0, 0, w, h); pinta(g, w, h); bjR(g, '#20242c', 0, h - 16, w, 16); for (let i = 0; i < 6; i++) bjR(g, ['#4a90d9', '#d9a04a', '#5ab96a', '#c25a5a', '#8a7ad0', '#888'][i], 6 + i * 18, h - 13, 11, 10); bjT(g, '02:14', w - 8, h - 8, 11, '#fff', 'right'); }];
const ventana = (g, x, y, a, b, t) => { bjR(g, 'rgba(0,0,0,.25)', x + 5, y + 5, a, b); bjR(g, '#f2f3f5', x, y, a, b); bjR(g, '#2d5a8c', x, y, a, 18); bjT(g, t, x + 6, y + 9, 11, '#fff', 'left', 700, a - 30); bjT(g, '✕', x + a - 9, y + 9, 12, '#fff', 'center'); };

const PANT = {
  catalogo: escritorio('#2a5f78', g => { ventana(g, 16, 14, 288, 156, 'Catálogo del depósito'); for (let i = 0; i < 4; i++) { const x = 28 + i * 68; bjR(g, ['#7a4a2c', '#3c5a6a', '#8a7a3a', '#5a2a3a'][i], x, 42, 56, 68); bjO(g, '#d8b890', x + 28, 66, 12, 15); bjT(g, 'P' + (1171 + i * 37), x + 28, 124, 13, '#222', 'center', 800); bjR(g, '#999', x + 4, 138, 48, 4); bjR(g, '#999', x + 4, 148, 36, 4); } }),
  correo: escritorio('#35506a', g => { ventana(g, 12, 10, 296, 168, 'Correo interno'); for (const [i, t] of ['Ruidos bajo el muro Este', 'RE: la cafetera (otra vez)', 'Cambio de clave de la esclusa', 'Horario de invierno: revisar', 'Lotería de Navidad'].entries()) { bjR(g, i === 0 ? '#cfe2fb' : i % 2 ? '#fff' : '#eceef2', 16, 34 + i * 27, 288, 26); bjO(g, i < 2 ? '#2d7ad6' : '#bbb', 28, 47 + i * 27, 5); bjT(g, t, 42, 47 + i * 27, 14, '#222', 'left', i < 2 ? 800 : 500, 250); } }),
  hoja: escritorio('#1f7a5a', g => { ventana(g, 8, 8, 304, 172, 'Humedad y temperatura'); for (let y = 30; y < 100; y += 14) { bjL(g, '#cdd3d8', 1, [12, y], [308, y]); for (let x = 18; x < 300; x += 48) bjT(g, (18 + ((x * 7 + y) % 90) / 10).toFixed(1), x, y + 7, 10, '#333'); } bjL(g, '#d0453a', 3, [20, 160], [70, 146], [120, 152], [170, 128], [220, 134], [300, 108]); bjL(g, '#2d7ad6', 3, [20, 136], [80, 150], [140, 138], [210, 158], [300, 150]); }),
  solitario: escritorio('#1d6b34', g => { for (let i = 0; i < 7; i++) for (let k = 0; k <= i; k++) { bjR(g, k < i ? '#2a4a8a' : '#f6f4ec', 14 + i * 43, 56 + k * 10, 34, 46); g.strokeStyle = '#111'; g.lineWidth = 1; g.strokeRect(14 + i * 43, 56 + k * 10, 34, 46); if (k === i) bjT(g, ['K♠', '7♥', 'Q♦', '3♣', 'A♥', '9♠', 'J♦'][i], 31 + i * 43, 72 + k * 10, 15, i % 2 ? '#b22' : '#111', 'center', 800); } bjR(g, '#f6f4ec', 14, 6, 34, 46); bjT(g, 'A♠', 31, 26, 16, '#111', 'center', 800); }),
  camaraS1: camara(1, 'EGIPTO', g => { bjR(g, '#8a8e74', 112, 96, 34, 52); bjO(g, '#aab08c', 129, 96, 15, 10); for (const x of [72, 184]) { bjR(g, '#7d857a', x - 7, 50, 14, 82); bjR(g, '#9aa294', x - 11, 44, 22, 8); } guardia(g, 196, 150, .8); }),
  camaraS2: camara(2, 'DELFÍN', g => { for (const [x, y] of [[70, 118], [128, 108], [182, 122], [100, 150], [164, 160]]) { bjR(g, '#1b201f', x - 14, y, 28, 24); bjR(g, 'rgba(200,240,230,.3)', x - 14, y - 26, 28, 26); bjO(g, '#e8f4c0', x, y - 9, 5, 8); } }),
  camaraS3: camara(3, 'OFICINAS', g => { for (const [x, y] of [[58, 140], [190, 136], [90, 108], [166, 106]]) { bjR(g, '#20282a', x - 26, y, 52, 8); bjR(g, '#20282a', x - 24, y, 5, 26); bjR(g, '#20282a', x + 19, y, 5, 26); bjR(g, '#cfe8ff', x - 9, y - 18, 18, 13); } }),
  camaraS6: camara(6, 'CUARTEL', g => { bjR(g, '#242c2a', 88, 122, 80, 30); for (let i = 0; i < 5; i++) bjR(g, i % 2 ? '#66736c' : '#59655f', 202 + i * 10, 40 + i * 3, 9, 100); guardia(g, 74, 138); guardia(g, 172, 108, .7); }),
  camaraS8: camara(8, 'LÁSERES', g => { for (let k = 0; k < 4; k++) bjL(g, '#ff5048', 2, [30 - k * 4, 60 + k * 30], [226 + k * 4, 72 + k * 30]); }),
  camaraS10: camara(10, 'BÓVEDA', g => { for (const [x, y] of [[84, 112], [176, 112], [66, 156], [190, 156]]) { bjO(g, '#171c1c', x, y + 12, 20, 9); bjR(g, '#171c1c', x - 20, y - 4, 40, 16); bjR(g, 'rgba(255,240,190,.35)', x - 15, y - 38, 30, 34); bjR(g, '#e2d48a', x - 7, y - 18, 14, 8); } }),
  camaraS11: camara(11, 'PEINES', g => { for (let i = 0; i < 5; i++) { bjL(g, '#8a958e', 2, [66 + i * 30, 44], [20 + i * 52, 176]); for (let k = 0; k < 3; k++) bjR(g, '#77705a', 60 + i * 34 - k * 6, 58 + k * 34, 22, 20); } }),
  camaraS12: camara(12, 'MURO ESTE', g => { for (let j = 0; j < 7; j++) for (let i = 0; i < 6; i++) bjR(g, '#5e5248', 60 + i * 24 + (j % 2) * 10, 40 + j * 11, 21, 8); bjL(g, '#d8e0d8', 2, [130, 40], [124, 62], [136, 84], [128, 112]); }),
  estado: [256, 192, (g, w, h) => { bjR(g, '#07141c', 0, 0, w, h); bjT(g, 'ESTADO DEL PERÍMETRO', 10, 16, 15, '#7fd4e8', 'left', 800); for (const [i, t] of ['Cámaras 13/13', 'Láser S8', 'Halón 12 bar', 'Geófonos', 'Esclusa', 'Bóveda'].entries()) { bjT(g, t, 14, 48 + i * 24, 15, '#dfeef2'); bjO(g, i === 2 ? '#ffb03a' : '#4fe08a', 224, 48 + i * 24, 7); } }],
  mapa: [256, 192, (g, w, h) => { bjR(g, '#08121a', 0, 0, w, h); g.strokeStyle = '#4db8c4'; g.lineWidth = 2; for (const [x, y, a, b] of [[88, 122, 72, 56], [24, 122, 64, 46], [88, 76, 72, 46], [30, 76, 58, 46], [30, 26, 58, 50], [160, 72, 58, 52], [160, 22, 58, 50], [88, 34, 72, 42]]) g.strokeRect(x, y, a, b); for (const [x, y] of [[120, 100], [190, 96], [188, 48], [60, 96], [124, 55]]) bjO(g, '#ff5048', x, y, 4); bjT(g, 'NIVEL -1', 10, 14, 14, '#7fd4e8', 'left', 800); }],
};

const bjPapel = K => bjAtlas(K, 'mc_pap', 4, 12, 256, PAP);
const bjPantalla = K => bjAtlas(K, 'mc_pant', 4, 4, 256, PANT, true);

export { bjPantalla, bjPapel };
