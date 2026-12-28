/* Sala 11, Almacén de Peines: rejas de malla que corren por raíles, con cuadros colgados por las dos caras,
   cajas de transporte, el montacargas de obra y una caja de préstamo que se puede abrir. */
import { toast } from '../../nucleo/eventos.js';
import { seeded } from '../../motor/gfx.js';
import { Snd } from '../../motor/audio.js';
import { patMoldura, patMueble } from '../banco/patio_piezas.js';
import { mbAnima, mbUso } from './alas_usos.js';
import { mbCorrida, mbMuros } from './alas_piezas.js';
import { mbCamara, mbCartelaSala, mbExtintor, mbRejilla, mbRotulo, mbSalida, mbSonda } from './alas_museo.js';
import { mbSuelto } from './alas_puertas.js';

const PEINE_M = { grupo: null, abierto: false, x0: .5, k: 0 };
const MB_HIERRO = '#7d868c', MB_PINO = '#c39a62';

// 8 obras de reserva pintadas aquí y 4 dorsos con sus etiquetas
function mbHojaReserva(K) {
  K.hojas('mb_reserva', 4, 3, 192, 224, (g, i, w, h) => {
    const r = seeded(900 + i * 17), toque = (x, y, rx, ry, col, a = 0) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, 7); g.fill(); };
    const grano = n => { for (let k = 0; k < n; k++) toque(r() * w, r() * h, 1 + r() * 4, .5 + r() * 1.5, `rgba(${r() < .5 ? '0,0,0' : '255,235,200'},${r() * .14})`, r() * 3); };
    if (i >= 8) {      // dorso: lienzo crudo, sellos, número y etiqueta de préstamo
      g.fillStyle = ['#b9a47c', '#a8946e', '#c2b08a', '#9a8a6a'][i - 8]; g.fillRect(0, 0, w, h);
      for (let x = 0; x < w; x += 3) { g.fillStyle = 'rgba(60,40,16,.12)'; g.fillRect(x, 0, 1, h); g.fillRect(0, x * h / w, w, 1); }
      for (let k = 0; k < 16; k++) toque(r() * w, r() * h, 6 + r() * 30, 6 + r() * 30, `rgba(90,60,24,${r() * .12})`);
      g.fillStyle = '#efe9da'; g.fillRect(26, 42, 108, 70); g.strokeStyle = '#2a4a8a'; g.lineWidth = 3; g.strokeRect(30, 46, 100, 62);
      g.fillStyle = '#1c1c22'; g.textAlign = 'left'; g.font = '700 13px monospace'; g.fillText(['PRÉSTAMO', 'RESERVA', 'EN ESTUDIO', 'DEPÓSITO'][i - 8], 36, 62); g.font = '10px monospace'; g.fillText('P-' + (2000 + i * 137), 36, 78); g.fillText('PEINE ' + (i - 7) + ' · CARA B', 36, 92); g.fillRect(36, 97, 70, 2);
      g.save(); g.translate(124, 166); g.rotate(-.2); g.strokeStyle = 'rgba(150,30,26,.75)'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 30, 0, 7); g.stroke(); g.fillStyle = 'rgba(150,30,26,.8)'; g.textAlign = 'center'; g.font = '700 11px Georgia, serif'; g.fillText('MUSEO', 0, -2); g.fillText('1819', 0, 13); g.restore();
      return;
    }
    const tipo = i % 4;
    if (tipo === 0 || tipo === 3) {      // retrato de medio cuerpo
      mbBusto(g, w, h, r, i);
    } else if (tipo === 1) {      // paisaje
      const c = g.createLinearGradient(0, 0, 0, 140); c.addColorStop(0, '#4a6a8a'); c.addColorStop(1, '#e0c89a'); g.fillStyle = c; g.fillRect(0, 0, w, h);
      for (let k = 0; k < 120; k++) toque(r() * w, 20 + r() * 70, 6 + r() * 16, 3 + r() * 6, `rgba(240,230,210,${r() * .2})`);
      g.fillStyle = '#4a5a62'; g.beginPath(); g.moveTo(0, 150); for (let x = 0; x <= w; x += 24) g.lineTo(x, 120 - r() * 34); g.lineTo(w, 150); g.fill(); g.fillStyle = '#5a5228'; g.fillRect(0, 144, w, h);
      for (let k = 0; k < 700; k++) toque(r() * w, 146 + r() * 78, 2 + r() * 6, 1 + r() * 2, `rgba(${r() < .5 ? '150,120,50' : '40,40,16'},.5)`);
      for (const cx of [34, 156]) for (let k = 0; k < 220; k++) { const a = r() * 6.3, d = Math.sqrt(r()) * 34; toque(cx + Math.cos(a) * d, 112 + Math.sin(a) * d * 1.3, 2 + r() * 4, 1.5 + r() * 2.5, `rgba(${20 + r() * 40 | 0},${40 + r() * 34 | 0},22,.85)`); }
    } else {      // bodegón
      g.fillStyle = '#17120e'; g.fillRect(0, 0, w, h); g.fillStyle = '#5a3a20'; g.fillRect(0, 160, w, 64); g.fillStyle = '#d8d0bc'; g.beginPath(); g.moveTo(30, 160); g.lineTo(100, 160); g.lineTo(78, 214); g.lineTo(46, 200); g.fill();
      toque(128, 118, 30, 46, i > 4 ? '#6a4a1c' : '#2a4a5a'); toque(128, 70, 11, 20, '#2a3a3a'); toque(116, 108, 5, 24, 'rgba(255,255,240,.35)');
      for (const [x, y, c] of [[52, 144, '#9a2a1c'], [76, 150, '#c2801c'], [64, 128, '#b4501c'], [98, 152, '#7a8a2a'], [160, 152, '#c2a01c']]) { const d = g.createRadialGradient(x - 6, y - 6, 2, x, y, 17); d.addColorStop(0, '#ffe2a0'); d.addColorStop(.35, c); d.addColorStop(1, '#2a1408'); toque(x, y, 16, 16, d); }
    }
    grano(520);
    const v = g.createRadialGradient(w / 2, h / 2, 50, w / 2, h / 2, 150); v.addColorStop(0, 'rgba(120,80,20,.06)'); v.addColorStop(1, 'rgba(20,10,0,.55)'); g.fillStyle = v; g.fillRect(0, 0, w, h);
  });
}

// retrato a manchas: luz de un lado, sombra del otro, sin contornos
function mbBusto(g, w, h, r, i) {
  const toque = (x, y, rx, ry, col, a = 0) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, 7); g.fill(); }, lado = i % 2 ? 1 : -1, cx = 96 + lado * 6;
  const fondo = g.createRadialGradient(96 - lado * 40, 70, 10, 96, 110, 170); fondo.addColorStop(0, ['#6a5636', '#4a5648', '#62443a'][i % 3]); fondo.addColorStop(1, '#120c08'); g.fillStyle = fondo; g.fillRect(0, 0, w, h);
  g.filter = 'blur(1.6px)';
  toque(96, 240, 80, 94, ['#17110e', '#4a1a18', '#18233a'][i % 3]); toque(96 + lado * 30, 210, 26, 60, 'rgba(0,0,0,.35)', lado * .4);
  if (i % 4) { toque(cx, 151, 32, 12, '#cfc6b0'); for (let k = -5; k <= 5; k++) toque(cx + k * 6, 151 + Math.abs(k) * -.8, 3.5, 11, k % 2 ? '#ece5d2' : '#b4ab96', -k * .1); } else toque(cx, 158, 22, 16, '#d8d0bc');
  const piel = g.createLinearGradient(cx - lado * 26, 80, cx + lado * 28, 130); piel.addColorStop(0, '#e2bc94'); piel.addColorStop(.55, '#b88660'); piel.addColorStop(1, '#4a2e20');
  toque(cx, 143, 12, 16, '#8a5a3c'); toque(cx, 108, 26, 36, piel);
  for (let k = 0; k < 90; k++) toque(cx - lado * 8 + (r() - .5) * 32, 108 + (r() - .5) * 56, 2 + r() * 4, 1 + r() * 3, `rgba(${[`236,200,166`, `176,110,80`, `120,80,56`][r() * 3 | 0]},${r() * .28})`, r() * 3);
  const pelo = ['#1c1008', '#4a2c14', '#6a5a48', '#0c0a08'][(i >> 1) % 4];
  toque(cx + lado * 4, 80, 30, 17, pelo); toque(cx + lado * 23, 102, 10, 32, pelo, -lado * .12); toque(cx - lado * 24, 92, 6, 18, pelo, lado * .2);
  if (i % 3 === 0) { toque(cx, 75, 44, 7, '#0e0b0a', lado * .09); toque(cx + lado * 3, 63, 24, 15, '#120e0c'); }
  for (const s of [-1, 1]) { toque(cx + s * 10 - lado * 3, 103, 7, 4, 'rgba(70,40,24,.55)'); toque(cx + s * 10 - lado * 3, 103.5, 2.6, 1.8, '#1c100a'); toque(cx + s * 10 - lado * 3, 98, 8, 1.6, 'rgba(50,28,16,.6)', s * .1); }
  toque(cx + lado * 2, 112, 3.5, 11, 'rgba(100,58,36,.5)'); toque(cx - lado * 2, 110, 1.8, 9, 'rgba(250,220,190,.55)'); toque(cx - lado, 126, 9, 3, '#8a3c30'); toque(cx - lado, 129, 7, 2, 'rgba(210,130,110,.6)');
  if (i % 4 === 3) { toque(cx - lado, 136, 15, 13, 'rgba(36,20,10,.82)'); toque(cx - lado, 121, 13, 3.5, 'rgba(36,20,10,.8)'); }
  toque(96 - lado * 34, 208, 13, 9, '#b08462', .5);
  g.filter = 'none';
}
// reja de 4,2 m de fondo en el plano u = 0; «obras»: [cara, v, y, ancho, alto, hoja]
function mbReja(K, M, obras) {
  const H = 2.95, L = 4.1;
  for (const v of [-L / 2, -L / 6, L / 6, L / 2]) M.b(0, .16, v, .055, H - .16, .055, MB_HIERRO, 'metal', .008);
  for (const y of [.16, 1.2, 2.2, H]) M.c(0, y, 0, .045, .045, L, MB_HIERRO, 'metal');
  const a = L / .4, b = (H - .2) / .4;
  M.lote('mb_malla').quad(M.punto(0, .2, L / 2), M.punto(0, .2, -L / 2), M.punto(0, H, -L / 2), M.punto(0, H, L / 2), [[0, 0], [a, 0], [a, b], [0, b]], '#c9d0d4');
  // carros que ruedan por el raíl, rueda de abajo y tirador en la testa
  for (const v of [-L / 2 + .3, L / 2 - .3]) { M.b(0, H + .04, v, .09, .24, .2, '#4a5258', 'metal', .012).eje(0, H + .33, v, .075, .07, '#26292c', 'metal', 14, { rz: Math.PI / 2 }).eje(0, H + .33, v, .025, .12, '#b9bfc2', 'metal', 8, { rz: Math.PI / 2 }).eje(0, .075, v, .06, .05, '#26292c', 'metal', 12, { rz: Math.PI / 2 }).c(0, .1, v, .03, .07, .05, '#4a5258', 'metal'); }
  M.tubo([[0, .85, L / 2 + .02], [0, .9, L / 2 + .11], [0, 1.45, L / 2 + .11], [0, 1.5, L / 2 + .02]], .018, '#d4a62a', 'metal', 14, 6).eje(0, 1.175, L / 2 + .11, .028, .3, '#1c1e20', 'liso', 10);
  M.b(0, 1.72, L / 2 + .04, .14, .14, .02, '#e8e4da', 'liso', .003);
  const col = [['#8f6a24', '#d9b45a', '#a57c2e'], ['#20150e', '#4a3222', '#2a1c12']];
  obras.forEach(([s, v, y, w, h, i], n) => {
    const x = s * .075, f = (p, q, d) => M.punto(x + s * d, y + q, v - s * p);
    patMoldura(M.lote(n % 3 ? 'mu_oro' : 'mu_ebano'), f, w + .14, h + .14, [[0, -.035], [0, .03], [.025, .045], [.05, .022], [.075, .012]], col[n % 3 ? 0 : 1]);
    const [nx, ny] = [4, 3], u0 = (i % nx) / nx, v0 = 1 - (i / nx | 0) / ny, e = .006;
    M.lote('h_mb_reserva').quad(f(-w / 2, -h / 2, .014), f(w / 2, -h / 2, .014), f(w / 2, h / 2, .014), f(-w / 2, h / 2, .014), [[u0 + e, v0 - 1 / ny + e], [u0 + 1 / nx - e, v0 - 1 / ny + e], [u0 + 1 / nx - e, v0 - e], [u0 + e, v0 - e]], '#ffffff');
    if (i >= 8) {      // el bastidor visto por detrás
      for (const q of [-h / 2 + .035, 0, h / 2 - .035]) M.c(x + s * .03, y + q - .025, v, .02, .05, w - .02, MB_PINO, 'mb_madera');
      for (const p of [-w / 2 + .035, w / 2 - .035]) M.c(x + s * .032, y - h / 2 + .01, v + p, .022, h - .02, .05, MB_PINO, 'mb_madera');
    }
    for (const p of [-w / 3, w / 3]) M.c(s * .045, y + h / 2 + .06, v + p, .012, .14, .02, '#b9bfc2', 'metal');
  });
}
// patMueble sin la comodidad de los puntos sueltos: se los pone para las láminas inclinadas
function mbConPunto(M) { M.punto = (u, y, v) => { const [X, Z] = M.mundo(u, v); return [X, y, Z]; }; return M; }

const MB_CARGA = [
  [[1, -1.2, 1.9, 1.0, 1.2, 0], [1, .15, 2.15, 1.1, .8, 1], [1, .15, .9, .9, .75, 2], [1, 1.45, 1.6, .8, 1.0, 3], [-1, -1.1, 1.6, 1.2, 1.4, 8], [-1, .9, 2.0, 1.5, 1.0, 9]],
  [[1, -1.0, 1.55, 1.5, 1.15, 5], [1, .8, 2.1, .8, .95, 4], [1, 1.0, .9, 1.1, .7, 1], [-1, -1.25, 2.2, .9, .7, 10], [-1, -.1, 1.15, 1.2, 1.35, 8], [-1, 1.35, 1.9, .9, 1.15, 7]],
  [[1, -1.3, 2.1, .8, 1.0, 7], [1, -.1, 1.3, 1.3, 1.55, 11], [1, 1.35, 2.0, .9, .7, 5], [-1, -.9, 1.9, 1.7, 1.2, 1], [-1, 1.0, 1.5, 1.0, 1.25, 3], [-1, 1.0, .55, .8, .55, 6]],
  [[1, -.9, 2.0, 1.4, 1.1, 2], [1, .9, 1.5, 1.2, 1.5, 0], [-1, -1.2, 1.4, .9, 1.1, 4], [-1, .2, 2.1, 1.1, .85, 11], [-1, 1.35, 1.2, .8, 1.0, 9]],
];

// caja de transporte: tablas, listones, cantoneras, asas y sus rótulos
function mbCajaObra(K, x, z, a, w, h, d, abierta) {
  const M = patMueble(K, x, z, a), N = 'mb_madera', C = '#c9a46c', L = '#a8804a', y0 = .1;
  for (const s of [-1, 1]) M.c(s * (w / 2 - .1), 0, 0, .1, y0, d, L, N);
  if (!abierta) M.b(0, y0, 0, w, h, d, C, N, .01);
  else { M.c(0, y0, 0, w, .05, d, C, N); for (const s of [-1, 1]) M.c(s * (w / 2 - .02), y0, 0, .04, h, d, C, N).c(0, y0, s * (d / 2 - .02), w - .08, h, .04, C, N); }
  for (const s of [-1, 1]) for (const v of [-1, 1]) M.c(s * (w / 2 - .035), y0 - .005, v * (d / 2 + .006), .07, h + .01, .014, L, N);
  for (const v of [-1, 1]) for (const y of [y0, y0 + h - .07]) M.c(0, y, v * (d / 2 + .006), w - .14, .07, .014, L, N);
  for (const s of [-1, 1]) for (const v of [-1, 1]) for (const y of [y0, y0 + h - .08]) M.b(s * (w / 2 - .03), y, v * (d / 2 - .02), .08, .08, .08, '#6a7276', 'metal', .012);
  for (const s of [-1, 1]) M.tubo([[s * (w / 2), y0 + h * .55, -.1], [s * (w / 2 + .05), y0 + h * .55, -.06], [s * (w / 2 + .05), y0 + h * .55, .06], [s * (w / 2), y0 + h * .55, .1]], .012, '#3a3a3c', 'metal', 8, 4);
  const [X, Z] = M.mundo(0, d / 2 + .016); K.hojaPared('mb_estarcido', 0, X, y0 + h * .52, Z, Math.min(w * .7, .9), Math.min(w * .7, .9) * .5, a);
  M.solido(w, d, h + y0);
  return M;
}
function mbCajaPrestamo(K) {
  const x = 5.9, z = -32.4, a = -Math.PI / 2, w = 1.5, h = .5, d = .9, M = mbCajaObra(K, x, z, a, w, h, d, true), y = .1 + h;
  M.b(0, .15, 0, w - .08, .22, d - .08, '#4a4e54', 'mb_tela', .02);
  for (const s of [-1, 1]) M.b(s * (w / 2 - .14), .34, 0, .18, .2, d - .1, '#5a6068', 'mb_tela', .025).b(0, .34, s * (d / 2 - .1), w - .46, .2, .12, '#5a6068', 'mb_tela', .025);
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = a; K.suelto(x, z, g);
  const dentro = new THREE.Mesh(new THREE.PlaneGeometry(.9, .58), K.OB.mats.h_mb_dentro || (K.hojas('mb_dentro', 1, 1, 384, 256, mbDentro), K.OB.mats.h_mb_dentro));
  dentro.geometry.setAttribute('color', new THREE.Float32BufferAttribute(new Array(12).fill(1), 3)); dentro.rotation.x = -Math.PI / 2; dentro.position.y = .375; g.add(dentro);
  const tapa = mbSuelto(); tapa.M.b(0, 0, d / 2, w, .06, d, '#c9a46c', 'mb_madera', .01).b(0, -.012, d / 2, w - .14, .012, d - .14, '#4a4e54', 'mb_tela', .003);
  for (const s of [-1, 1]) tapa.M.c(s * (w / 2 - .06), .06, d / 2, .08, .016, d, '#a8804a', 'mb_madera');
  const t = tapa.monta(new THREE.Group(), K.OB.mats); t.position.set(0, y, -d / 2); g.add(t);
  let on = false, k = 0;
  mbUso(4.8, -31.9, 1.25, () => on ? 'Cerrar la caja de préstamo' : 'Abrir la caja de préstamo', () => {
    on = !on; Snd.soplo(.35, .16, 700); Snd.nota(110, .2, 'triangle', .1, .1);
    if (on) toast('Entre la espuma no hay un cuadro: hay un plano del sótano con una puerta redonda rodeada en rojo. Alguien ha estado aquí antes.', 6);
  });
  mbAnima(dt => { k += ((on ? 1 : 0) - k) * Math.min(1, dt * 3); t.rotation.x = -k * 1.9; }, () => { on = false; k = 0; t.rotation.x = 0; });
}
function mbDentro(g, i, w, h) {
  g.fillStyle = '#d8ccaa'; g.fillRect(0, 0, w, h); g.strokeStyle = '#3a4a6a'; g.lineWidth = 2;
  for (let x = 0; x < w; x += 24) { g.globalAlpha = .18; g.strokeRect(x, 0, 24, h); } g.globalAlpha = 1;
  g.strokeRect(30, 46, 120, 70); g.strokeRect(150, 70, 90, 46); g.strokeRect(240, 46, 100, 150); g.strokeRect(60, 116, 60, 90); g.beginPath(); g.moveTo(120, 180); g.lineTo(240, 180); g.stroke();
  g.strokeStyle = '#b4231c'; g.lineWidth = 4; g.beginPath(); g.arc(290, 120, 30, 0, 7); g.stroke(); g.beginPath(); g.arc(290, 120, 40, .3, 5.6); g.stroke();
  g.fillStyle = '#2a2018'; g.font = '700 18px Georgia, serif'; g.fillText('SÓTANO · NIVEL −1', 30, 30); g.fillStyle = '#b4231c'; g.font = 'italic 17px Georgia, serif'; g.fillText('¿horario de invierno?', 190, 232);
}
function mbMontacargas(K) {
  const M = patMueble(K, 4.6, -26.3, Math.PI), A = 'metal';
  M.c(0, 0, -.06, 2.5, 2.6, .1, '#4a5258', A).b(0, 2.45, .04, 2.5, .2, .16, '#6a7276', A, .02);
  for (const s of [-1, 1]) {
    M.b(s * 1.17, 0, .04, .17, 2.45, .16, '#6a7276', A, .02).b(s * .535, .02, .02, 1.05, 2.4, .05, '#9aa2a8', A, .008);
    M.c(s * .535, 1.55, .048, .34, .5, .006, '#1a2228', 'liso').c(s * .535, 1.8, .052, .36, .012, .006, '#6a7276', A);
    for (const y of [.45, 1.2]) M.c(s * .535, y, .048, .95, .03, .01, '#7a8288', A);
    for (let i = 0; i < 9; i++) M.c(s * (.09 + i * .11), .06, .048, .06, .2, .004, i % 2 ? '#1a1a1a' : '#d4a62a');
    M.cil(s * 1.3, 0, .34, .05, .9, '#d4a62a', A, 10).bola(s * 1.3, .9, .34, .055, .04, .055, '#d4a62a', A, 8); M.solido(.12, .12, .9, s * 1.3, .34);
  }
  M.c(0, .02, .048, .012, 2.4, .006, '#1a1c1e').b(1.38, 1.05, .08, .16, .34, .05, '#2a2e32', A, .012).eje(1.38, 1.3, .11, .024, .02, '#d4a62a', A, 10, { rx: Math.PI / 2 }).eje(1.38, 1.16, .11, .024, .02, '#22c060', 'luz', 10, { rx: Math.PI / 2 });
  M.luz(0, 2.72, .08, .45, .09, .04, '#ff9f1c').b(0, 2.69, .05, .55, .15, .06, '#1a1c1e', 'liso', .012);
  K.tex('mb_monta', 384, 80, (g, w, h) => { g.fillStyle = '#3a1a1c'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d4a62a'; g.lineWidth = 5; g.strokeRect(5, 5, w - 10, h - 10); g.fillStyle = '#f3ead4'; g.textAlign = 'center'; g.font = '700 25px Georgia, serif'; g.fillText('MONTACARGAS DE OBRAS', w / 2, 38); g.fillStyle = '#d8bc78'; g.font = '16px Georgia, serif'; g.fillText('Baja a S7 · Seguridad Sótano', w / 2, 63); });
  K.lamina(4.6, 2.99, -26.4, 1.7, .36, Math.PI, K.tex('mb_monta', 384, 80));
}

function mbPeines(K) {
  mbHojaReserva(K);
  K.hojas('mb_estarcido', 1, 1, 256, 128, (g, i, w, h) => {
    g.fillStyle = '#c9a46c'; g.fillRect(0, 0, w, h); g.fillStyle = '#7a1c14'; g.strokeStyle = '#7a1c14'; g.lineWidth = 5; g.textAlign = 'center'; g.font = '700 34px system-ui, sans-serif'; g.fillText('FRÁGIL', 156, 48, 180);
    g.font = '700 16px monospace'; g.fillText('OBRA DE ARTE · 18-21 °C', 158, 80, 180); g.fillText('NO APILAR', 158, 104, 180);
    g.beginPath(); g.moveTo(20, 20); g.lineTo(58, 20); g.quadraticCurveTo(56, 56, 39, 60); g.quadraticCurveTo(22, 56, 20, 20); g.fill(); g.fillRect(36, 60, 6, 40); g.fillRect(22, 100, 34, 7);
  });
  const muros = mbMuros(K, 'almacen'), [n, s, o] = muros;
  mbCorrida(K, muros, [[.03, 0], [.03, .12], [0, .14]], '#3a4044', 'liso');
  mbCorrida(K, muros, [[0, .95], [.07, .97], [.07, 1.11], [0, 1.13]], '#2a2c2e', 'liso');
  mbCorrida(K, muros, [[.075, 1.0], [.075, 1.08]], '#d4a62a', 'liso');
  // techo: losa, vigas, conducto, rociadores, raíles en C y luces
  const T = patMueble(K, 1, -30, 0), y = 3.45;
  T.c(0, y, 0, 11.72, .02, 7.72, '#8a8e8c', 'liso');
  for (const u of [-3.4, .6, 4.6]) T.c(u, y - .09, 0, .18, .09, 7.72, '#767a78', 'liso');
  for (const v of [-2.9, 2.6]) { T.eje(0, y - .22, v, .024, 11.7, '#a8281c', 'metal', 8, { rz: Math.PI / 2 }); for (let i = -4; i <= 4; i += 2) T.cil(i * 1.2, y - .3, v, .014, .07, '#c9a24a', 'metal', 6).bola(i * 1.2, y - .3, v, .035, .012, .035, '#c9a24a', 'metal', 6); }
  T.b(0, y - .42, 3.35, 11.6, .28, .42, '#b9c0c4', 'metal', .02); for (let i = -5; i <= 5; i++) T.c(i * 1.1, y - .43, 3.35, .03, .3, .44, '#8a9296', 'metal');
  for (const x of [-3.2, -1.6, .5, 2.2]) { const R = patMueble(K, x, -30.5, 0); R.c(0, 3.4, 0, .15, .02, 6.6, '#4a5056', 'metal'); for (const q of [-1, 1]) R.c(q * .068, 3.31, 0, .014, .09, 6.6, '#4a5056', 'metal').c(q * .045, 3.31, 0, .04, .012, 6.6, '#4a5056', 'metal'); R.b(0, 3.29, 3.3, .17, .14, .06, '#d4a62a', 'metal', .006); }
  for (const [x, z] of [[-4.0, -31.5], [-.55, -31.5], [4.3, -30.5], [-.5, -27.3]]) { const F = patMueble(K, x, z, 0); F.b(0, 3.3, 0, .24, .07, 1.3, '#d8dad6', 'liso', .012).luz(0, 3.29, 0, .17, .012, 1.2, '#f4f8ff'); K.foco(x, 3.0, z, '#e8f0ff', 6.5, { al: 5.5 }); }
  // los tres peines fijos y el que corre
  [-3.2, -1.6, 2.2].forEach((x, i) => { mbReja(K, mbConPunto(patMueble(K, x, -31.0, 0)), MB_CARGA[i]); K.solido(x, -31.0, .2, 4.2, 3.0); });
  const q = mbSuelto(); mbReja(K, mbConPunto(q.M), MB_CARGA[3]);
  const pg = q.monta(new THREE.Group(), K.OB.mats); pg.position.set(PEINE_M.x0, 0, -31.0); K.suelto(.5, -30.5, pg);
  PEINE_M.grupo = pg; PEINE_M.abierto = false; PEINE_M.k = 0;
  // número de cada peine colgado del raíl
  K.hojas('mb_numeros', 4, 1, 64, 64, (g, i, w, h) => { g.fillStyle = '#d4a62a'; g.fillRect(0, 0, w, h); g.fillStyle = '#17140f'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 46px system-ui, sans-serif'; g.fillText(String(i + 1), w / 2, h / 2 + 3); });
  [-3.2, -1.6, .5, 2.2].forEach((x, i) => K.hojaPared('mb_numeros', i, x, 3.12, -27.12, .26, .26, 0));
  // pintura en el suelo: pasillo y zona de maniobra
  for (const [u, v, w, d] of [[-1, 1.85, 6.6, .08], [-4.35, -1.0, .08, 5.7], [3.35, -1.0, .08, 5.7], [-.5, -3.75, 7.8, .08]]) T.c(u, .004, v, w, .004, d, '#e0b020', 'liso');
  mbCajaObra(K, 6.25, -30.0, -Math.PI / 2, 1.5, 1.15, .55); mbCajaObra(K, 6.3, -28.55, -Math.PI / 2, .9, .8, .5); mbCajaObra(K, 4.0, -33.45, 0, 1.8, .9, .6); const arriba = patMueble(K, 4.0, -33.45, 0); arriba.b(-.2, 1.02, 0, 1.0, .5, .52, '#b8925a', 'mb_madera', .012).b(.55, 1.02, 0, .34, .34, .4, '#9a7444', 'mb_madera', .012);
  mbCajaPrestamo(K);
  // transpaleta aparcada
  const V = patMueble(K, 4.2, -29.6, .25);
  for (const u of [-.22, .22]) V.b(u, .05, .1, .16, .07, 1.1, '#c23a1c', 'metal', .012).eje(u, .04, .55, .04, .1, '#22262a', 'liso', 10, { rz: Math.PI / 2 });
  V.b(0, .05, -.52, .62, .3, .16, '#c23a1c', 'metal', .03).tubo([[0, .3, -.55], [0, .95, -.68], [0, 1.1, -.7]], .025, '#c23a1c', 'metal', 6, 6).eje(0, 1.1, -.7, .022, .34, '#22262a', 'liso', 8, { rz: Math.PI / 2 }); V.solido(.7, 1.3, .5);
  mbMontacargas(K);
  mbRejilla(o, 2.0, 2.4, .8, .45); mbRejilla(n, -3.5, 2.6, .8, .45); mbRejilla(n, 2.0, 2.6, .8, .45);
  mbSonda(K, o, -2.8, 1.8); mbExtintor(K, s, s.huecos[0].u - 1.55); mbSalida(K, o, o.huecos[0].u, 3.0); mbSalida(K, s, s.huecos[0].u, 3.0); mbCartelaSala(K, s, 9, s.huecos[0].u + 1.6); mbRotulo(K, o, 11, -2.0, 1.75, .36, .18);
  mbCamara(K, 6.6, 3.2, -33.6, -.8);
}

export { PEINE_M, mbBusto, mbPeines };
