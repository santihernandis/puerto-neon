/* Sala 10, Taller de Restauración: la mesa de succión con el cuadro a medio limpiar, el extractor, la lupa, el microscopio,
   los pigmentos en sus botes, la radiografía a contraluz, la lámpara ultravioleta y la trampilla de 1819. */
import { gfx, seeded } from '../../motor/gfx.js';
import { patMueble } from '../banco/patio_piezas.js';
import { mbCorrida, mbMuros } from './alas_piezas.js';
import { mbCamara, mbCartelaSala, mbExtintor, mbRejilla, mbRotulo, mbSalida, mbSonda } from './alas_museo.js';
import { mbBastidor, mbCaballete, mbLupa, mbMicroscopio, mbPigmentos, mbRadiografia, mbUltravioleta } from './alas_aparatos.js';

const MB_ACERO = '#b9bfc2', MB_BLANCO = '#e4e6e2', MB_GRIS = '#5a6266';

function mbHojasTaller(K) {
  // el cuadro de la mesa: un bodegón con la mitad bajo barniz oxidado
  K.hojas('mb_mesa', 1, 1, 768, 512, (g, i0, w, h) => {
    const r = seeded(1780), toque = (x, y, rx, ry, col, giro = 0) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, giro, 0, 7); g.fill(); };
    const cielo = g.createLinearGradient(0, 0, 0, 300); cielo.addColorStop(0, '#2f4a66'); cielo.addColorStop(.6, '#7d96a4'); cielo.addColorStop(1, '#d8c39a'); g.fillStyle = cielo; g.fillRect(0, 0, w, h);
    // nubes, sierra, arboleda y río a base de pinceladas cortas
    for (let i = 0; i < 700; i++) { const x = r() * w, y = 30 + r() * 150 + Math.sin(x * .012) * 30; toque(x, y, 8 + r() * 26, 3 + r() * 8, `rgba(${230 + r() * 25 | 0},${215 + r() * 25 | 0},${190 + r() * 30 | 0},${.04 + r() * .12})`, r() * .5 - .25); }
    for (const [base, alt, col] of [[270, 90, '#55677a'], [300, 60, '#465a54']]) { g.fillStyle = col; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 24) g.lineTo(x, base - alt * Math.max(0, Math.sin(x * .011 + base)) - r() * 18); g.lineTo(w, h); g.fill(); }
    const suelo = g.createLinearGradient(0, 300, 0, h); suelo.addColorStop(0, '#6e6a38'); suelo.addColorStop(1, '#2c2414'); g.fillStyle = suelo; g.fillRect(0, 318, w, h);
    g.strokeStyle = '#8fa8ae'; g.lineWidth = 26; g.beginPath(); g.moveTo(520, 318); g.bezierCurveTo(440, 360, 560, 400, 420, 520); g.stroke();
    for (let i = 0; i < 2600; i++) { const y = 310 + r() * 200; toque(r() * w, y, 2 + r() * 7, 1 + r() * 2.5, `rgba(${[`150,130,60`, `90,100,40`, `40,34,18`, `190,160,90`][r() * 4 | 0]},${.2 + r() * .5})`, r() - .5); }
    for (const [cx, cy, q] of [[90, 230, 105], [190, 290, 60], [690, 210, 120], [620, 300, 55]]) {
      g.strokeStyle = '#2a1c10'; g.lineWidth = q / 9; g.beginPath(); g.moveTo(cx, cy + q * 1.5); g.quadraticCurveTo(cx + 8, cy + q * .5, cx - 6, cy); g.stroke();
      for (let i = 0; i < q * 6; i++) { const a = r() * 6.3, d = Math.sqrt(r()) * q, luz = Math.sin(a) < -.2 && r() < .5; toque(cx + Math.cos(a) * d, cy + Math.sin(a) * d * .85, 2 + r() * 6, 1.5 + r() * 3.5, luz ? `rgba(150,150,60,${.4 + r() * .5})` : `rgba(${24 + r() * 30 | 0},${38 + r() * 34 | 0},22,.85)`, r() * 3); }
    }
    // una pastora con manto rojo y sus ovejas
    g.fillStyle = '#8a1c14'; g.beginPath(); g.moveTo(330, 440); g.quadraticCurveTo(340, 330, 372, 322); g.quadraticCurveTo(420, 340, 432, 440); g.fill();
    g.fillStyle = '#e8e0cc'; g.beginPath(); g.moveTo(362, 330); g.lineTo(378, 380); g.lineTo(396, 330); g.fill(); toque(377, 305, 17, 21, '#d9ad84'); toque(377, 291, 21, 14, '#3a2414'); toque(346, 366, 8, 30, '#b4322a', .5);
    for (const [x, y] of [[268, 436], [232, 456], [478, 448], [520, 432]]) { for (let i = 0; i < 26; i++) toque(x + r() * 34 - 17, y + r() * 16 - 8, 7, 6, `rgba(226,218,196,${.6 + r() * .4})`); toque(x + 20, y - 6, 8, 7, '#4a3a2a'); g.fillStyle = '#3a2c1c'; g.fillRect(x - 10, y + 8, 3, 14); g.fillRect(x + 8, y + 8, 3, 14); }
    // barniz viejo en la mitad izquierda, con una ventana de prueba limpia
    g.fillStyle = 'rgba(128,88,20,.62)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(372, 0); for (let y = 0; y <= h; y += 32) g.lineTo(372 + r() * 22 - 11, y); g.lineTo(0, h); g.fill();
    g.strokeStyle = 'rgba(40,24,6,.5)'; g.lineWidth = 1; for (let i = 0; i < 700; i++) { const x = r() * 370, y = r() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + r() * 14 - 7, y + r() * 14 - 7); g.stroke(); }
    g.save(); g.beginPath(); g.rect(60, 60, 96, 70); g.clip(); g.globalCompositeOperation = 'screen'; g.fillStyle = 'rgba(80,120,170,.45)'; g.fillRect(60, 60, 96, 70); g.restore();
    g.strokeStyle = '#d8d0bc'; g.lineWidth = 2; g.strokeRect(60, 60, 96, 70);
    g.fillStyle = 'rgba(245,240,224,.9)'; for (let i = 0; i < 12; i++) g.fillRect(390 + r() * 330, 30 + r() * 420, 3 + r() * 7, 2 + r() * 4);
  });
  // corcho con fichas, fotos y la tabla de limpieza
  K.hojas('mb_corcho', 1, 1, 512, 320, (g, i0, w, h) => {
    const r = seeded(77); g.fillStyle = '#a9814f'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(${r() < .5 ? '60,36,14' : '230,200,150'},.35)`; g.fillRect(r() * w, r() * h, 2, 2); }
    const ficha = (x, y, a, b, c, t, filas) => { g.save(); g.translate(x, y); g.rotate(c); g.fillStyle = '#f2ecdc'; g.fillRect(0, 0, a, b); g.fillStyle = '#7c2230'; g.font = '700 14px Georgia, serif'; g.fillText(t, 8, 18, a - 14); g.fillStyle = '#3a342c'; for (let i = 0; i < filas; i++) g.fillRect(8, 30 + i * 11, (a - 20) * (.5 + r() * .5), 3); g.fillStyle = '#b4231c'; g.beginPath(); g.arc(a / 2, 4, 5, 0, 7); g.fill(); g.restore(); };
    ficha(18, 20, 150, 200, -.04, 'ACTA DE ESTADO', 15); ficha(184, 14, 140, 100, .05, 'PRUEBA DE LIMPIEZA', 6); ficha(190, 128, 130, 170, -.03, 'SOLVENTES', 12); ficha(340, 170, 150, 120, .04, 'NO TOCAR · SECANDO', 8);
    for (const [x, y] of [[344, 20], [420, 70]]) { g.fillStyle = '#e8e4da'; g.fillRect(x, y, 74, 86); g.fillStyle = '#3a4a3a'; g.fillRect(x + 6, y + 6, 62, 60); g.fillStyle = '#c89b6e'; g.beginPath(); g.ellipse(x + 37, y + 32, 14, 18, 0, 0, 7); g.fill(); }
  });
}

// mesa de succión: tablero de acero perforado, faldón con mandos y la bomba con su manguera
function mbMesa(K, x, z) {
  const M = patMueble(K, x, z, 0), A = 'metal';
  for (const u of [-1.42, -.45, .45, 1.42]) for (const v of [-.62, .62]) M.cil(u, 0, v, .035, .76, MB_GRIS, A, 10).cil(u, 0, v, .055, .03, '#222426', A, 10);
  for (const v of [-.62, .62]) M.b(0, .16, v, 2.84, .05, .05, MB_GRIS, A, .01);
  M.b(0, .72, 0, 3.0, .12, 1.4, MB_BLANCO, 'liso', .02).b(0, .84, 0, 2.9, .015, 1.3, MB_ACERO, A, .004);
  if (!gfx.low) for (let i = 0; i < 23; i++) for (let j = 0; j < 10; j++) if (Math.abs(i - 11) > 6 || j < 1 || j > 8) M.c((i - 11) * .12, .8553, (j - 4.5) * .12, .014, .001, .014, '#3a4044', 'liso');
  for (let i = 0; i < 4; i++) M.eje(-1.1 + i * .13, .78, .71, .028, .03, i ? '#22262a' : '#c23a2a', A, 10, { rx: Math.PI / 2 });
  M.c(-.45, .745, .702, .2, .07, .004, '#16332a', 'liso').luz(-.45, .765, .706, .13, .03, .002, '#7fe8a8').luz(-1.25, .77, .704, .02, .02, .004, '#60ff80');
  M.b(.95, .18, 0, .7, .34, .5, MB_GRIS, A, .03).cil(.95, .52, 0, .12, .07, '#3a4044', A, 14).tubo([[.95, .58, 0], [.75, .66, .1], [.45, .6, .15], [.2, .72, .1]], .04, '#2a2c2e', 'liso', 14, 8);
  // el cuadro tumbado, en su bastidor, con listones de protección
  K.hoja('mb_mesa', 0, x - .1, .8955, z, 1.5, 1.0);
  M.b(-.1, .855, 0, 1.56, .038, 1.06, '#c9b084', 'mb_madera', .006);
  for (const s of [-1, 1]) M.b(-.1 + s * .84, .855, 0, .06, .04, 1.14, MB_BLANCO, 'liso', .008);
  // bandeja de hisopos, frascos y espátulas a la derecha
  M.b(1.12, .856, .2, .46, .018, .34, MB_ACERO, A, .004);
  for (let i = 0; i < 9; i++) M.eje(1.0 + i * .028, .88, .2 + (i % 3 - 1) * .02, .004, .2, '#d8c8a0', 'liso', 4, { rx: Math.PI / 2, ry: (i % 4 - 2) * .06 }).bola(1.0 + i * .028 + (i % 4 - 2) * .006, .881, .1 + (i % 3 - 1) * .02, .009, .009, .016, i % 2 ? '#f4f0e6' : '#c89a40', 'liso', 6);
  M.torno(1.26, .874, .12, [[0, 0], [.045, 0], [.05, .09], [.044, .092]], '#e8ecee', 'liso', 10);
  for (let i = 0; i < 5; i++) M.cil(1.26 + Math.sin(i * 1.3) * .02, .9, .12 + Math.cos(i * 1.3) * .02, .0035, .16, '#d8c8a0', 'liso', 4, 1, { rx: Math.cos(i * 1.3) * .3, rz: -Math.sin(i * 1.3) * .3 }).bola(1.26 + Math.sin(i * 1.3) * .07, 1.055, .12 + Math.cos(i * 1.3) * .07, .009, .012, .009, '#f8f4ea', 'liso', 5);
  for (const [u, v, c, h] of [[1.05, -.32, '#7a4a20', .17], [1.2, -.38, '#cfe0e6', .21], [1.32, -.22, '#7a4a20', .13]]) M.torno(u, .855, v, [[0, 0], [.05, 0], [.052, h * .7], [.02, h * .85], [.02, h], [0, h]], c, 'liso', 10).cil(u, .855 + h, v, .024, .025, '#22262a', 'liso', 8).cil(u, .855 + h * .2, v, .0535, h * .34, '#efe9da', 'liso', 10);
  for (let i = 0; i < 3; i++) M.c(1.02 + i * .1, .857, .46, .012, .006, .19, MB_ACERO, A, { ry: .2 - i * .15 }).c(1.02 + i * .1 + .02 - i * .014, .857, .56, .02, .01, .08, '#4a2c19', 'mb_madera', { ry: .2 - i * .15 });
  M.solido(3.0, 1.4, .86);
}
// extractor de brazo: baja del techo y acaba en una campana sobre la mesa
function mbExtractor(K) {
  const M = patMueble(K, -10, -29.5, 0), C = '#c8ccce', p = [[-1.5, 3.45, -1.1], [-1.45, 2.85, -.95], [-.95, 2.5, -.6], [-.6, 1.98, -.36]];
  M.cil(-1.5, 3.27, -1.1, .2, .18, MB_GRIS, 'metal', 14);
  for (let i = 1; i < p.length; i++) { M.tubo([p[i - 1], p[i]], .075, C, 'metal', 2, 10).bola(...p[i - 1], .11, .11, .11, MB_GRIS, 'metal', 10); }
  M.torno(-.6, 1.66, -.36, [[.3, 0], [.31, .02], [.24, .1], [.11, .22], [.085, .34], [0, .34]], C, 'metal', 18).aro(-.6, 1.67, -.36, .3, .016, '#d4a62a', 'metal', { rx: Math.PI / 2 }, 20);
}
// techo técnico: conducto visto con rejillas, bandeja de cables y paneles de luz fría
function mbTechoTaller(K) {
  const M = patMueble(K, -10, -28.5, 0), y = 3.45;
  M.c(0, y, 0, 9.72, .02, 8.72, '#dfe1dc', 'liso');
  M.eje(2.9, y - .24, 0, .21, 8.6, '#b9c0c4', 'metal', 14, { rx: Math.PI / 2 });
  for (let i = -3; i <= 3; i++) M.aro(2.9, y - .24, i * 1.3, .215, .018, '#8a9296', 'metal', undefined, 14);
  for (const v of [-2.6, 0, 2.6]) M.c(2.9, y - .48, v, .3, .05, .5, MB_GRIS, 'metal').luz(2.9, y - .485, v, .22, .004, .4, '#2a2e30');
  M.c(-3.6, y - .1, 0, .34, .02, 8.6, '#7a8286', 'metal'); for (const s of [-1, 1]) M.c(-3.6 + s * .17, y - .1, 0, .015, .07, 8.6, '#7a8286', 'metal');
  for (const [i, c] of [[-.08, '#1a1a1a'], [0, '#2a5a8a'], [.07, '#c23a2a']]) M.eje(-3.6 + i, y - .07, 0, .014, 8.6, c, 'liso', 6, { rx: Math.PI / 2 });
  for (const [u, v] of [[-1.7, -1.9], [1.2, -1.9], [-1.7, 1.9], [1.2, 1.9]]) { M.b(u, y - .07, v, 1.25, .07, .62, MB_BLANCO, 'liso', .015).luz(u, y - .078, v, 1.15, .01, .52, '#eef7ff'); K.foco(-10 + u, 3.0, -28.5 + v, '#e8f4ff', 6, { al: 5 }); }
}
function mbTrampilla(K) {
  const M = patMueble(K, -13.2, -26, 0), N = 'mb_madera';
  M.b(0, 0, 0, 1.44, .022, 1.44, '#5a4630', 'mb_piedra', .006);
  for (let i = 0; i < 6; i++) M.b((i - 2.5) * .215, .012, 0, .205, .028, 1.28, ['#6b4a2b', '#5a3c22', '#745232'][i % 3], N, .004);
  for (const v of [-.42, .42]) { M.b(0, .038, v, 1.28, .01, .09, '#2e2c2a', 'metal', .002); for (let i = 0; i < 6; i++) M.bola((i - 2.5) * .215, .049, v, .016, .009, .016, '#4a4642', 'metal', 6); M.b(-.66, .02, v, .09, .035, .11, '#2e2c2a', 'metal', .004); }
  M.aro(.34, .056, 0, .1, .016, '#b99440', 'mu_oro', { rx: Math.PI / 2 }, 14).b(.34, .03, -.1, .07, .03, .05, '#b99440', 'mu_oro', .004).b(-.1, .042, 0, .34, .005, .12, '#b99440', 'mu_oro', .001);
  K.tex('mb_1819', 128, 48, (g, w, h) => { g.fillStyle = '#c9a24a'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a1c08'; g.font = '700 30px Georgia, serif'; g.textAlign = 'center'; g.fillText('1819', w / 2, 35); });
  K.lamina(-13.3, .0485, -26, .3, .1, 0, K.tex('mb_1819', 128, 48), { inc: -Math.PI / 2 });
}

function mbTaller(K) {
  mbHojasTaller(K);
  const muros = mbMuros(K, 'restauracion'), [n, s, o, e] = muros;
  mbCorrida(K, muros, [[.03, 0], [.03, .14], [0, .16]], '#4a5458', 'liso');
  mbCorrida(K, muros, [[0, .92], [.03, .93], [.045, .98], [.03, 1.03], [0, 1.04]], '#aab2b6', 'metal');
  mbCorrida(K, muros, [[0, 3.32], [.05, 3.37], [.05, 3.45]], '#e4e6e2', 'liso', true);
  mbTechoTaller(K);
  mbMesa(K, -10, -29.5);
  mbExtractor(K);
  mbLupa(K, -11.25, -29.0);
  mbMicroscopio(K, -13.7, -31.7);
  mbPigmentos(K, n);
  mbRadiografia(K, o);
  mbCaballete(K, -6.4, -31.7, -Math.PI / 5, 0);
  mbUltravioleta(K, -6.4, -31.7, -Math.PI / 5);
  mbCaballete(K, -6.2, -26.0, -Math.PI * .72, 1);
  for (const [u, w, h, i] of [[0, .9, 1.15, 0], [.2, .7, .9, 1], [-.95, .5, .65, 2]]) mbBastidor(K, -5.3 - i * .06, -31.0 + u, -Math.PI / 2, w, h);
  mbTrampilla(K);
  // pila con grifo de pedal y secadero
  const P = patMueble(K, -6.9, -24.55, Math.PI);
  P.b(0, 0, 0, 1.3, .82, .6, '#d8dcd8', 'liso', .02).b(0, .82, 0, 1.36, .05, .66, MB_ACERO, 'metal', .012).b(-.25, .872, .02, .6, .004, .4, '#4a5458', 'metal', .001).tubo([[-.25, .87, -.24], [-.25, 1.17, -.24], [-.25, 1.2, -.08], [-.25, 1.1, -.02]], .018, MB_ACERO, 'metal', 10, 6);
  for (const u of [-.32, .32]) P.c(u, .06, .304, .012, .68, .004, '#8a9296', 'metal'); P.c(0, .06, .302, .006, .72, .002, '#6a7276');
  for (let i = 0; i < 5; i++) P.cil(.24 + i * .08, .87, -.12 + (i % 2) * .1, .03, .12 + (i % 3) * .03, ['#e8ecee', '#7a4a20', '#cfe0e6'][i % 3], 'liso', 8);
  P.b(0, 1.55, -.27, 1.2, .04, .08, '#aab2b6', 'metal', .008); for (let i = 0; i < 4; i++) P.c(-.45 + i * .3, 1.18, -.27, .2, .37, .012, ['#3a5a4a', '#e8e4da', '#3a4a6a', '#e8e4da'][i], 'mb_tela');
  P.solido(1.36, .66, .9);
  // carro de herramientas y taburete
  const C = patMueble(K, -8.0, -30.9, .3);
  for (const u of [-.28, .28]) for (const v of [-.2, .2]) C.cil(u, .05, v, .014, .82, MB_ACERO, 'metal', 6).bola(u, .035, v, .035, .035, .035, '#222426', 'liso', 6);
  for (const y of [.2, .52, .82]) C.b(0, y, 0, .64, .025, .46, MB_GRIS, 'metal', .006);
  for (let i = 0; i < 7; i++) C.cil(-.22 + i * .07, .845, -.1 + (i % 3) * .07, .025, .08 + (i % 4) * .025, ['#d9a92f', '#5fa8d3', '#c85a3a', '#e8e4d8'][i % 4], 'liso', 8).b(-.2 + i * .065, .545, .02, .05, .09, .3, ['#8a9296', '#4a6a5a'][i % 2], 'liso', .006);
  C.solido(.66, .48, .9);
  const T = patMueble(K, -9.3, -28.25, 0);
  for (let i = 0; i < 5; i++) T.c(Math.sin(i * 1.257) * .13, .03, Math.cos(i * 1.257) * .13, .04, .03, .27, '#3a4044', 'metal', { ry: i * 1.257 });
  T.cil(0, .05, 0, .025, .5, MB_ACERO, 'metal', 8).aro(0, .24, 0, .15, .012, MB_ACERO, 'metal', { rx: Math.PI / 2 }, 14).cojin(0, .53, 0, .38, .09, .38, '#2a2e32', 'mb_tela', 12);
  // corcho, batas colgadas, rejillas y detalles
  e.M.b(-2.9, 1.3, .015, 1.5, .96, .02, '#4a3018', 'mb_madera', .006);
  { const [x, z] = e.pto(-2.9, .03); K.hojaPared('mb_corcho', 0, x, 1.78, z, 1.44, .9, e.a); }
  for (const u of [2.2, 2.75]) { e.M.cil(u, 1.82, .06, .018, .06, MB_ACERO, 'metal', 6).bola(u, 1.82, .09, .09, .05, .04, MB_BLANCO, 'mb_tela', 8).cojin(u, .95, .075, .4, .86, .11, '#e8e8e0', 'mb_tela', 12); }
  mbRejilla(s, 3.0, 2.6, .7, .4); mbRejilla(s, -3.2, 2.6, .7, .4); mbRejilla(n, -4.2, .25, .6, .34);
  mbSonda(K, s, -1.75, 1.9); mbExtintor(K, s, 1.7); mbSalida(K, s, 0, 3.24); mbSalida(K, e, e.huecos[0].u, 3.24); mbRotulo(K, e, 11, -.0 + e.huecos[0].u - 1.45, 2.3, .36, .18);
  mbCartelaSala(K, s, 8, 2.3); mbCamara(K, -14.6, 3.2, -24.4, 2.4);
}

export { mbTaller };
