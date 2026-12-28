/* Sala 6, Goya: la gran sala de historia. Seda ocre, zócalo de mármol, molduras doradas, puertas con frontón,
   bóveda rebajada con lucernario, guirnaldas y un gran sofá capitoné en el centro. */
import { toast } from '../../nucleo/eventos.js';
import { gfx, seeded } from '../../motor/gfx.js';
import { patMoldura, patMueble, patPlano } from '../banco/patio_piezas.js';
import { mbUso } from './alas_usos.js';
import { mbCorrida, mbHueco, mbMuros, mbRecuadro, mbReparte } from './alas_piezas.js';
import { mbCamara, mbCartelaSala, mbExtintor, mbRejilla, mbRotulo, mbSalida, mbSilla, mbSonda } from './alas_museo.js';

const MB_YESO = '#e8e0cc', MB_PAN = '#c9a24a';

function mbPortadaNoble(K, m, q) {
  const M = m.M, H = q.h;
  mbHueco(K, m, q, 'dintel', 0, '#5a2a26', 'mb_piedra');
  for (const s of [-1, 1]) {
    const u = q.u + s * (q.w / 2 + .17);
    M.b(u, 0, .09, .36, .5, .2, '#6c3430', 'mb_piedra', .02).b(u, .5, .07, .28, H - .5, .14, '#d8cfbc', 'mb_piedra', .016).b(u, .7, .15, .1, H - 1.0, .02, '#8c3f3a', 'mb_piedra', .006).b(u, H - .12, .1, .38, .14, .22, MB_YESO, 'mb_piedra', .02);
  }
  M.b(q.u, H, .08, q.w + .72, .26, .16, '#d8cfbc', 'mb_piedra', .016).b(q.u, H + .06, .17, q.w + .2, .13, .01, '#8c3f3a', 'mb_piedra', .004).b(q.u, H + .26, .13, q.w + .96, .08, .26, MB_YESO, 'mb_piedra', .02);
  // frontón triangular con su corona
  const w = q.w / 2 + .42, y = H + .34, sube = .46, a = Math.atan2(sube, w);
  for (const s of [-1, 1]) M.c(q.u + s * w / 2, y + sube / 2 - .045, .11, Math.hypot(w, sube), .09, .22, MB_YESO, 'mb_piedra', { rz: -s * a });
  M.aro(q.u, y + .17, .05, .12, .026, MB_PAN, 'mu_oro', undefined, 12).bola(q.u, y + .17, .04, .06, .06, .04, MB_PAN, 'mu_oro', 8);
}

// guirnalda de laurel colgada entre dos clavos
function mbGuirnalda(m, u, y, w) {
  const M = m.M, n = gfx.low ? 6 : 9;
  for (let i = 0; i <= n; i++) {
    const t = i / n * 2 - 1, X = u + t * w / 2, Y = y - (1 - t * t) * .2, g = .05 * (1.25 - Math.abs(t) * .5);
    for (const s of [-1, 1]) M.rombo(X, Y + s * g * .6, .035, g * 1.4, g * .5, .022, i % 2 ? MB_PAN : '#a57c2e', 'mu_oro', { rz: s * .55 - t * .5 });
  }
  for (const s of [-1, 1]) { M.bola(u + s * w / 2, y, .045, .05, .05, .035, '#e0bd62', 'mu_oro', 6); for (let i = 1; i < 4; i++) M.rombo(u + s * (w / 2 + .01), y - i * .1, .03, .035, .07, .02, '#a57c2e', 'mu_oro'); }
}

// sofá de galería: dos frentes, respaldo central y botones; 3,6 × 1,1 m
function mbSofaGaleria(K, x, z) {
  const M = patMueble(K, x, z, 0), C = '#7c1f2b', N = 'mb_madera', T = 'mb_tela';
  for (const u of [-1.62, -.55, .55, 1.62]) for (const v of [-.42, .42]) M.torno(u, 0, v, [[0, 0], [.035, 0], [.055, .04], [.035, .09], [.06, .2], [0, .2]], '#4a2a16', N, 8).bola(u, .012, v, .034, .014, .034, '#c9a24a', 'mu_oro', 6);
  M.b(0, .18, 0, 3.6, .12, 1.1, '#4a2a16', N, .025).b(0, .22, .556, 3.3, .03, .012, MB_PAN, 'mu_oro', .004).b(0, .22, -.556, 3.3, .03, .012, MB_PAN, 'mu_oro', .004);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) M.cojin((i - 1) * 1.14, .28, s * .34, 1.13, .2, .44, C, T, 12);
  M.cojin(0, .34, 0, 3.4, .66, .24, C, T, 16).eje(0, 1.0, 0, .1, 3.3, C, T, 12, { rz: Math.PI / 2 });
  for (const s of [-1, 1]) { M.cojin(s * 1.72, .26, 0, .17, .42, 1.04, C, T, 10).eje(s * 1.72, .68, 0, .1, 1.04, C, T, 12, { rx: Math.PI / 2 }); for (const v of [-.525, .525]) M.bola(s * 1.72, .68, v, .055, .055, .02, MB_PAN, 'mu_oro', 8); }
  for (const s of [-1, 1]) for (let i = 0; i < 14; i++) for (let j = 0; j < 2; j++) M.rombo((i + j * .5 - 6.75) * .23, .62 + j * .2, s * (.122 - j * .004), .016, .016, .012, '#d9b45a', 'mu_oro');
  M.solido(3.6, 1.1, .9);
}

function mbBovedaGoya(K) {
  const x = 14, z = -15, w = 13.7, d = 13.7, y = 6.5, L = K.lote(x, z, 'liso'), O = K.lote(x, z, 'mu_oro'), f = patPlano(y, x, z);
  // escocia en cuatro pasos hasta el plafón plano y el hueco del lucernario
  patMoldura(L, f, w + .02, d + .02, [[0, 1.0], [.12, .98], [.16, .86], [.4, .62], [.75, .42], [1.15, .3], [1.55, .26]], [MB_YESO, MB_PAN, '#d6c9a8', '#ded3b6', '#e4dac0', MB_YESO]);
  patMoldura(L, f, w - 3.1, d - 3.1, [[0, .26], [1.0, .26], [1.08, .34], [1.2, .34], [1.28, .2], [1.45, .2], [1.55, .05]], [MB_YESO, '#d6c9a8', MB_YESO, '#d6c9a8', MB_YESO, '#ded3b6']);
  patMoldura(O, f, w - 3.1, d - 3.1, [[.5, .255], [.54, .3], [.6, .255]], MB_PAN);
  const a = (w - 3.1 - 3.1) / 2, q = y - .17, C = K.lote(x, z, 'mu_claraboya');
  C.quad([x - a, q, z + a], [x - a, q, z - a], [x + a, q, z - a], [x + a, q, z + a], [[0, 0], [0, 2], [2, 2], [2, 0]], '#ffffff');
  for (let i = -1; i <= 1; i++) { L.box(x + i * a * .5, q - .05, z, .09, .1, a * 2, '#8c7a52'); L.box(x, q - .05, z + i * a * .5, a * 2, .1, .09, '#8c7a52'); }
  const M = patMueble(K, x, z, 0), r = w / 2 - 2.05;
  for (const [sx, sz] of [[-1, -1], [-1, 1], [1, -1], [1, 1], [0, -1], [0, 1], [-1, 0], [1, 0]]) { const u = sx * r, v = sz * r; M.aro(u, y - .29, v, .24, .035, MB_PAN, 'mu_oro', { rx: Math.PI / 2 }, 12).bola(u, y - .28, v, .09, .08, .09, MB_PAN, 'mu_oro', 8); for (let i = 0; i < 6; i++) M.rombo(u + Math.sin(i * 1.047) * .15, y - .275, v + Math.cos(i * 1.047) * .15, .05, .02, .1, '#d9b45a', 'mu_oro', { ry: i * 1.047 }); }
}

function mbGoya(K) {
  const muros = mbMuros(K, 'goya'), [n, s, o, e] = muros;
  // zócalo de mármol rojo con tableros claros
  mbCorrida(K, muros, [[.05, 0], [.075, .02], [.075, .16], [.035, .2], [.022, .22], [.022, .88], [.05, .91], [.05, .95], [.08, .99], [.08, 1.04], [.01, 1.08]], ['#4a2624', '#4a2624', '#4a2624', '#4a2624', '#4a2624', '#d8cfbc', '#d8cfbc', '#d8cfbc', '#d8cfbc', '#d8cfbc'], 'mb_piedra');
  mbReparte(muros, 1.7, (m, u, w) => { mbRecuadro(K, m, u, .56, w - .24, .52, [[0, .022], [.02, .046], [.05, .028]], '#d8cfbc', 'mb_piedra'); mbRecuadro(K, m, u, .56, w - .34, .42, [[0, .025], [.012, .03]], '#8c3f3a', 'mb_piedra'); m.M.rombo(u, .56, .02, (w - .5) / 2, .18, .008, '#a85a50', 'mb_piedra'); });
  // cornisa con modillones y friso dorado
  mbCorrida(K, muros, [[.02, 4.92], [.05, 4.96], [.05, 5.0], [.03, 5.03], [.03, 5.24], [.08, 5.28], [.1, 5.34], [.24, 5.4], [.24, 5.47], [.3, 5.52]], [MB_PAN, MB_PAN, MB_YESO, '#d6c9a8', MB_YESO, MB_PAN, MB_YESO, MB_YESO, MB_PAN], 'mb_piedra', true);
  for (const m of muros) for (let i = 0, k = Math.floor(m.largo / .62); i < k; i++) { const u = (i + .5 - k / 2) * .62; m.M.c(u, 5.29, .14, .13, .11, .2, MB_YESO, 'mb_piedra').rombo(u, 5.14, .045, .09, .075, .02, MB_PAN, 'mu_oro'); }
  // entrepaños dorados con guirnalda, entre cuadro y cuadro
  const panos = [[n, [-4.9, 4.9], 2.3], [s, [-5.4, -1.6], 1.9], [o, [-5.6, 2.2], 1.5], [e, [-4.1, 4.1], 1.5]];
  for (const [m, us, w] of panos) for (const u of us) { mbRecuadro(K, m, u, 3.0, w, 3.2, [[0, 0], [.03, .04], [.06, .022], [.085, .034], [.1, .004]], ['#8f6a24', '#e6c56c', '#a57b2c', '#d9b45a'], 'mu_oro'); mbGuirnalda(m, u, 4.3, w * .72); }
  for (const m of muros) for (const q of m.huecos) mbPortadaNoble(K, m, q);
  mbBovedaGoya(K);
  K.foco(14, 5.6, -15, '#fff4de', 11, { al: 12 }); K.foco(14, 5.8, -15, '', 7, { dia: true, al: 12 });
  for (const [fx, fz] of [[10, -11], [18, -11], [10, -19], [18, -19]]) K.foco(fx, 5.0, fz, '#ffeccc', 5, { al: 7 });
  mbSofaGaleria(K, 14, -15);
  // vitrina con un plano de Madrid y las cosas de un testigo de 1808
  const V = patMueble(K, 8.6, -20.6, Math.PI / 4), N = 'mb_madera';
  for (const u of [-.55, .55]) for (const v of [-.26, .26]) V.torno(u, 0, v, [[0, 0], [.022, 0], [.04, .1], [.025, .5], [.04, .8], [0, .8]], '#3a2212', N, 8);
  V.b(0, .8, 0, 1.24, .1, .66, '#4a2a16', N, .015).b(0, .9, 0, 1.16, .012, .58, '#2f4a3a', 'mb_tela', .003);
  K.hojas('mb_plano1808', 1, 1, 256, 192, (g, i0, W, H) => {
    g.fillStyle = '#e4d4ac'; g.fillRect(0, 0, W, H); const r = seeded(808);
    g.strokeStyle = '#6a4a28'; g.lineWidth = 2; for (let i = 0; i < 46; i++) { g.save(); g.translate(30 + r() * 190, 36 + r() * 130); g.rotate(r() * .8 - .4); g.strokeRect(0, 0, 8 + r() * 22, 6 + r() * 14); g.restore(); }
    g.strokeStyle = '#3a6a8a'; g.lineWidth = 7; g.beginPath(); g.moveTo(8, 150); g.bezierCurveTo(50, 190, 70, 120, 40, 20); g.stroke();
    g.fillStyle = '#7c1f2b'; g.beginPath(); g.arc(128, 96, 6, 0, 7); g.fill();
    g.fillStyle = '#2a1a0c'; g.font = 'italic 700 17px Georgia, serif'; g.textAlign = 'center'; g.fillText('MADRID · MDCCCVIII', W / 2, 22);
  });
  const [px, pz] = V.mundo(-.2, 0); K.hoja('mb_plano1808', 0, px, .915, pz, .62, .46, Math.PI / 4);
  V.eje(.3, .93, .02, .018, .42, '#8a8f92', 'metal', 8, { rz: Math.PI / 2, ry: .5 }).b(.42, .912, -.05, .12, .03, .05, '#3a2212', N, .006, { ry: .5 }).cil(.34, .912, .17, .035, .012, '#b99440', 'mu_oro', 10).cil(.22, .912, .18, .035, .012, '#b99440', 'mu_oro', 10);
  V.b(0, .915, 0, 1.18, .28, .6, '#dff2ff', 'mb_vidrio', .01).b(0, 1.195, 0, 1.2, .014, .62, '#8a7038', 'mu_oro', .002);
  V.solido(1.1, .8, 1.2);
  mbUso(9.3, -19.9, 1.2, () => 'Mirar la vitrina de 1808', () => toast('Un plano de Madrid con la Puerta del Sol marcada en rojo, dos monedas y una navaja que nadie reclamó.', 4.5));
  mbRejilla(o, 6.0, .34, .5, .44); mbRejilla(e, -.6, 4.45, 1.0, .34); mbRejilla(s, -6.3, .34, .45, .44);
  mbSonda(K, n, 5.9, 2.2); mbExtintor(K, n, 6.45); mbSalida(K, o, o.huecos[0].u + 2.4, 3.2); mbCartelaSala(K, o, 5, o.huecos[0].u - 2.3); mbRotulo(K, s, 10, 6.3, 1.7, .36, .18);
  mbSilla(K, 20.2, -21.2, -Math.PI / 4); mbCamara(K, 7.45, 5.52, -21.55, .8);
}

export { mbGoya };
