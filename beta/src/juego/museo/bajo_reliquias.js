/* Piezas de la sala de Egipto: vasos canopos con sus cuatro cabezas, estelas con jeroglíficos en relieve,
   amuletos en vitrina de mesa, la gata sentada, columnas papiriformes y ánforas. */
import { gfx } from '../../motor/gfx.js';
import { bjEn } from './bajo_comun.js';

// vitrina: peana de madera, cuerpo de vidrio con aristas de latón y tapa con luz
function bjVitrina(S, w, d, alto, cristal, madera = '#2c201a') {
  S.b(0, 0, 0, w + .06, .08, d + .06, '#15100c'); S.b(0, .08, 0, w, .7, d, madera, 'mu_nogal'); S.b(0, .78, 0, w + .05, .04, d + .05, '#c9a24a', 'mc_oro');
  S.b(0, .82, 0, w - .04, .025, d - .04, '#e6dcc4', 'mu_terciopelo');
  for (const u of [-w / 2 + .02, w / 2 - .02]) for (const f of [-d / 2 + .02, d / 2 - .02]) S.b(u, .82, f, .022, cristal, .022, '#c9a24a', 'mc_oro');
  S.b(0, .82, d / 2 - .02, w - .06, cristal, .006, '#cfe8f0', 'mc_vidrio'); S.b(0, .82, -d / 2 + .02, w - .06, cristal, .006, '#cfe8f0', 'mc_vidrio');
  for (const u of [-w / 2 + .02, w / 2 - .02]) S.b(u, .82, 0, .006, cristal, d - .06, '#cfe8f0', 'mc_vidrio');
  for (const f of [-d / 2 + .02, d / 2 - .02]) S.b(0, .82 + cristal, f, w, .035, .035, '#c9a24a', 'mc_oro');
  for (const u of [-w / 2 + .02, w / 2 - .02]) S.b(u, .82 + cristal, 0, .035, .035, d, '#c9a24a', 'mc_oro');
  S.sol(0, 0, w, d, 1.6);
}

function bjCanopos(K, pap, x, z, a) {
  const S = bjEn(K, x, z, a);
  bjVitrina(S, 2.3, .62, .78, true);
  const cuerpo = [[0, 0], [.09, 0], [.095, .02], [.085, .03], [.12, .14], [.14, .27], [.13, .33], [.09, .355], [.105, .37], [.105, .39], [0, .39]];
  [-.81, -.27, .27, .81].forEach((u, i) => {
    const y = .9, alab = ['#e8d6ac', '#ddc596', '#efe2c0', '#d8c9a4'][i];
    S.b(u, .84, 0, .34, .06, .3, '#2a2420', 'mu_nogal'); S.lupa = [u, y, 0, 1.3]; S.torno(u, y, 0, cuerpo, alab, 'mc_veta', 18);
    S.b(u, y + .12, .133, .055, .17, .008, '#3a5a6a'); for (let k = 0; k < 5; k++) S.b(u, y + .135 + k * .03, .139, .034, .012, .006, '#d8b45a', 'mc_oro');
    const h = y + .39;
    if (i === 0) { // Amset, cabeza humana con peluca
      S.bola(u, h + .085, .012, .062, .078, .062, '#b9764a', 'liso', 9); S.bola(u, h + .12, -.012, .092, .075, .08, '#1c3d5e', 'liso', 12);
      for (const s of [-1, 1]) { S.b(u + s * .072, h, .012, .046, .12, .06, '#1c3d5e'); S.b(u + s * .024, h + .095, .068, .02, .01, .006, '#120d0a'); }
      S.b(u, h + .055, .07, .016, .045, .016, '#a8663e'); S.b(u, h + .012, .05, .022, .04, .022, '#1c3d5e');
    } else if (i === 1) { // Hapy, babuino de hocico largo
      S.bola(u, h + .075, -.01, .088, .09, .08, '#8a7a5e', 'liso', 9); S.bola(u, h + .09, .03, .06, .055, .05, '#c4b08a', 'liso', 10); S.b(u, h + .025, .085, .062, .055, .07, '#b89c72');
      for (const s of [-1, 1]) { S.bola(u + s * .025, h + .11, .072, .013, .013, .01, '#2a1a0e', 'liso', 6); S.bola(u + s * .012, h + .06, .122, .007, .007, .006, '#2a1a0e', 'liso', 6); S.bola(u + s * .09, h + .075, 0, .02, .032, .02, '#8a7a5e', 'liso', 8); }
    } else if (i === 2) { // Duamutef, chacal de orejas tiesas
      S.bola(u, h + .07, -.005, .065, .07, .07, '#211d1c', 'liso', 12); S.g(u, h + .048, .095, .045, .04, .12, '#211d1c', 'liso', 0, .12); S.bola(u, h + .045, .158, .018, .018, .018, '#0c0a0a', 'liso', 6);
      for (const s of [-1, 1]) { S.cil(u + s * .038, h + .12, -.012, .028, .002, .13, '#211d1c', 6, 'liso'); S.cil(u + s * .038, h + .14, .004, .012, .001, .08, '#d8b45a', 5, 'mc_oro'); S.b(u + s * .033, h + .082, .058, .022, .012, .008, '#d8b45a', 'mc_oro'); }
      S.cil(u, h - .005, 0, .085, .06, .045, '#1c3d5e', 12, 'liso');
    } else { // Qebehsenuef, halcón
      S.bola(u, h + .08, -.008, .07, .085, .072, '#d9c8a2', 'liso', 12); S.g(u, h + .085, .075, .03, .03, .06, '#3a2a18', 'liso', 0, .5); S.g(u, h + .058, .098, .018, .035, .022, '#3a2a18', 'liso', 0, .25);
      for (const s of [-1, 1]) { S.bola(u + s * .036, h + .1, .05, .016, .016, .014, '#1a120a', 'liso', 8); S.b(u + s * .04, h + .05, .056, .012, .05, .01, '#3a2a18'); S.b(u + s * .055, h + .088, .045, .035, .008, .006, '#3a2a18'); }
      S.cil(u, h - .005, 0, .09, .065, .05, '#3c6a52', 12, 'liso');
    }
    S.lupa = null;
  });
  S.b(0, 1.66, 0, 2.2, .02, .34, '#fff2cc', 'luz');
  pap.pared(S, 'c_canopos', 0, .5, .316, .52, .21);
}

/* un jeroglífico en relieve dentro de un cuadrado de lado s centrado en (u, y) */
function glifo(S, t, u, y, f, s, col) {
  const b = (x, v, w, h, rz = 0) => S.placa(u + x * s, y + v * s, f, w * s, h * s, .022, col, 'mc_cemento', rz);
  const o = (x, v, rx, ry) => S.disco(u + x * s, y + v * s, f + .012, rx * s, ry * s, col, 'mc_cemento');
  const a = (x, v, R, g) => S.anillo(u + x * s, y + v * s, f + .012, R * s, g * s, col, 'mc_cemento');
  if (t === 0) { o(-.05, 0, .26, .17); o(.14, .24, .12, .11); b(.33, .23, .16, .05, -.5); b(-.34, -.12, .26, .08, .45); b(-.02, -.28, .05, .24); b(.1, -.28, .05, .24); b(.04, -.4, .34, .05); }
  else if (t === 1) { a(0, .24, .13, .045); b(0, -.16, .09, .52); b(0, .05, .46, .09); }
  else if (t === 2) { for (const v of [.14, -.12]) for (let i = 0; i < 6; i++) b(-.32 + i * .128, v + (i % 2 ? .05 : -.02), .18, .06, i % 2 ? -.7 : .7); }
  else if (t === 3) { a(0, 0, .25, .05); o(0, 0, .09, .09); }
  else if (t === 4) { o(0, .04, .22, .11); a(0, .05, .17, .03); o(0, .05, .07, .07); b(0, .3, .66, .06, .08); b(-.06, -.22, .05, .26, .15); b(.2, -.2, .34, .05, -.6); }
  else if (t === 5) { b(-.02, -.06, .07, .7, .1); o(.12, .2, .12, .24); }
  else if (t === 6) { b(-.34, .06, .09, .36, -.3); b(-.2, -.1, .25, .08); b(-.02, .04, .25, .08, .8); b(.18, .1, .25, .08, -.3); o(.36, .06, .1, .08); }
  else if (t === 7) { for (let i = 0; i < 4; i++) b(0, -.3 + i * .14, .34 - i * .05, .07); b(0, -.02, .1, .72); }
  else if (t === 8) { b(0, -.28, .7, .1); b(-.2, .02, .09, .5); b(.2, .02, .09, .5); b(0, .28, .5, .09); }
  else { o(0, .1, .17, .2); b(0, -.22, .5, .08); b(-.22, -.3, .06, .2); b(.22, -.3, .06, .2); o(0, .34, .06, .06); }
}

function bjEstela(K, x, z, a, w, h, puerta, r) {
  const S = bjEn(K, x, z, a), base = puerta ? .12 : .4;
  if (!puerta) { S.b(0, 0, .12, w + .24, .4, .42, '#6e5c44', 'mc_cemento'); S.b(0, .37, .12, w + .28, .03, .46, '#c9a24a', 'mc_oro'); }
  else S.b(0, 0, .1, w + .2, .12, .34, '#6e5c44', 'mc_cemento');
  if (puerta) {
    // falsa puerta: jambas escalonadas, dintel y el hueco oscuro del fondo
    S.b(0, base, .02, w, h - base, .1, '#cdb286', 'mc_cemento');
    for (let i = 0; i < 3; i++) { const m = w / 2 - .09 - i * .17, alto = h - .62 - i * .17; for (const s of [-1, 1]) { S.b(s * m, base, .09 + i * .025, .15, alto, .05, ['#c2a678', '#b4986c', '#a68a60'][i], 'mc_cemento'); for (let k = 0; k < Math.floor(alto / (gfx.low ? .5 : .17)) - 1; k++) glifo(S, (r() * 10) | 0, s * m, base + .2 + k * (gfx.low ? .5 : .17), .128 + i * .025, .13, '#e0c895'); } S.b(0, base + alto, .1 + i * .025, m * 2 + .2, .16, .05, '#c2a678', 'mc_cemento'); }
    S.b(0, base, .085, w - 1.14, h - 1.1, .012, '#2c2216'); S.cil(0, h - .98, .1, .07, .07, w - 1.14, '#c2a678', 10, 'mc_cemento');
    S.b(0, h, .07, w + .16, .1, .2, '#b59a6c', 'mc_cemento'); S.cil(0, h + .09, .08, .05, .05, .001, '#b59a6c', 8, 'mc_cemento');
    for (let k = 0; k < 8; k++) glifo(S, (k * 3 + 1) % 10, -w / 2 + .2 + k * (w - .4) / 7, h - .2, .09, .17, '#e8d09c');
  } else {
    const forma = [[-w / 2, 0], [w / 2, 0], [w / 2, h - base - w * .32]];
    for (let i = 1; i < 12; i++) { const t = i / 12 * Math.PI; forma.push([Math.cos(t) * w / 2, h - base - w * .32 + Math.sin(t) * w * .32]); }
    forma.push([-w / 2, h - base - w * .32]);
    S.perfil(forma, 0, base, .06, .1, '#cdb286', 'mc_cemento');
    const alto = h - base, f = .118;
    // arriba el disco alado; en medio el difunto ante la mesa; abajo, renglones de texto
    S.bola(0, base + alto - .2, f - .006, .085, .085, .02, '#c96a34', 'liso', 12);
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) S.g(s * (.12 + i * .055), base + alto - .2 + i * .008, f, .06, .08 - i * .009, .016, i % 2 ? '#2a6478' : '#d8b45a', 'liso', 0, 0, s * .12);
    const yf = base + alto - .72, t = '#a2643c';
    S.bola(-w * .24, yf + .3, f, .055, .065, .018, t, 'mc_cemento', 10); S.perfil([[-.09, 0], [.09, 0], [.05, .22], [-.07, .22]], -w * .24, yf + .03, f, .024, '#e4d2a8', 'mc_cemento'); S.g(-w * .24 + .1, yf + .19, f, .17, .03, .02, t, 'mc_cemento', 0, 0, .35); for (const s of [-.04, .03]) S.b(-w * .24 + s, yf - .15, f, .034, .19, .02, t, 'mc_cemento');
    S.b(.04, yf + .02, f, .2, .025, .02, '#8a6a40', 'mc_cemento'); S.b(.04, yf - .15, f, .03, .17, .02, '#8a6a40', 'mc_cemento'); for (let i = 0; i < 4; i++) S.bola(-.03 + i * .047, yf + .07, f, .025, .032, .016, ['#c96a34', '#4a6a2a', '#e8d09c', '#8a2a22'][i], 'liso', 6);
    S.bola(w * .27, yf + .28, f, .05, .055, .018, '#2f6a4a', 'mc_cemento', 10); S.cil(w * .27, yf + .33, f, .035, .01, .11, '#e4d2a8', 8, 'mc_cemento'); S.perfil([[-.07, 0], [.07, 0], [.04, .34], [-.05, .34]], w * .27, yf - .15, f, .024, '#3f7a5a', 'mc_cemento');
    const n = Math.floor((w - .1) / (gfx.low ? .27 : .19)), alta_ = gfx.low ? .26 : .19;
    for (let j = 0; yf - .29 - j * alta_ > base + .06; j++) { S.b(0, yf - .2 - j * alta_, f - .006, w - .14, .008, .01, '#7a5c36'); for (let i = 0; i < n; i++) glifo(S, (r() * 10) | 0, -(n - 1) * (gfx.low ? .135 : .095) + i * (gfx.low ? .27 : .19), yf - .3 - j * alta_, f, gfx.low ? .19 : .14, '#e8d4a4'); }
  }
  S.sol(0, .12, w + .24, .44, h);
}

function bjAmuletos(K, pap, x, z, a, r) {
  const S = bjEn(K, x, z, a);
  for (const u of [-.72, .72]) for (const f of [-.3, .3]) S.tubo([u * 1.02, 0, f * 1.05], [u, .8, f], .028, '#2a201a', 'mu_nogal');
  S.b(0, .76, 0, 1.56, .09, .72, '#3a2a20', 'mu_nogal'); S.b(0, .85, 0, 1.46, .012, .62, '#d8ccb0', 'mu_terciopelo');
  for (let j = 0; j < 3; j++) for (let i = 0; i < 7; i += gfx.low && j === 1 ? 2 : 1) {
    const u = -.62 + i * .207 + (r() - .5) * .03, f = -.2 + j * .19 + (r() - .5) * .025, c = ['#2f8a8a', '#1f4f9a', '#b04a2a', '#d8b45a', '#3a6a3a', '#e8dcc0'][(r() * 6) | 0], t = (i + j * 2) % 4, k = c === '#d8b45a' ? 'mc_oro' : 'mc_veta', y = .862;
    if (t === 0) { S.bola(u, y + .012, f, .034, .022, .046, c, k, 8); S.b(u, y + .03, f - .005, .004, .006, .075, '#1a1410'); S.bola(u, y + .015, f - .046, .022, .016, .016, c, k, 6); }
    else if (t === 1) { S.aro(u, y + .006, f - .028, .018, .006, c, k, 1.571, 0, 10); S.b(u, y, f + .022, .014, .01, .066, c, k); S.b(u, y, f, .056, .01, .013, c, k); }
    else if (t === 2) { S.b(u, y, f + .012, .022, .014, .07, c, k); for (let q = 0; q < (gfx.low ? 1 : 4); q++) S.b(u, y, f - .04 + q * .013, .05 - q * .004, .012, .008, c, k); }
    else { S.aro(u, y + .006, f, .03, .006, '#d8b45a', 'mc_oro', 1.571, 0, 12); for (let q = 0; q < (gfx.low ? 0 : 9); q++) S.bola(u + Math.cos(q * .7) * .052, y + .008, f + Math.sin(q * .7) * .052, .009, .009, .009, c, k, 5); }
  }
  for (const u of [-.74, .74]) for (const f of [-.32, .32]) S.b(u, .85, f, .018, .2, .018, '#c9a24a', 'mc_oro');
  for (const f of [-.32, .32]) { S.b(0, .86, f, 1.48, .19, .005, '#cfe8f0', 'mc_vidrio'); S.b(0, 1.05, f, 1.5, .022, .022, '#c9a24a', 'mc_oro'); }
  for (const u of [-.74, .74]) S.b(u, 1.05, 0, .022, .022, .66, '#c9a24a', 'mc_oro');
  S.b(0, 1.06, 0, 1.46, .005, .62, '#cfe8f0', 'mc_vidrio');
  pap.pared(S, 'c_amuleto', 0, .66, .37, .42, .17);
  S.sol(0, 0, 1.56, .72, 1.1);
}

function bjGata(K, x, z, a) {
  const S = bjEn(K, x, z, a), n = '#24262a', k = 'mc_veta';
  S.b(0, 0, 0, .6, .9, .6, '#6e5c44', 'mc_losa'); S.b(0, .9, 0, .66, .05, .66, '#b59a6c', 'mc_losa'); S.b(0, .95, 0, .34, .08, .5, '#3a3430', k);
  S.bola(0, 1.22, -.08, .16, .22, .17, n, k, 14); S.bola(0, 1.37, .01, .11, .17, .1, n, k, 12);
  for (const s of [-1, 1]) { S.tubo([s * .065, 1.36, .07], [s * .065, 1.05, .15], .033, n, k); S.bola(s * .065, 1.05, .17, .042, .028, .058, n, k, 8); S.bola(s * .14, 1.12, -.06, .07, .1, .13, n, k, 10); S.cil(s * .055, 1.66, .02, .038, .002, .11, n, 6, k); S.cil(s * .055, 1.68, .035, .018, .001, .06, '#d8b45a', 4, 'mc_oro'); S.bola(s * .034, 1.605, .1, .016, .01, .008, '#e8c050', 'luz', 6); S.aro(s * .093, 1.62, .015, .022, .005, '#d8b45a', 'mc_oro', 0, 1.571, 10); }
  S.bola(0, 1.59, .03, .083, .078, .08, n, k, 14); S.bola(0, 1.562, .095, .038, .03, .04, n, k, 10); S.bola(0, 1.572, .134, .009, .007, .007, '#d8b45a', 'mc_oro', 6);
  S.aro(0, 1.485, .015, .08, .012, '#d8b45a', 'mc_oro', 1.35); S.aro(0, 1.46, .02, .092, .008, '#1f4f9a', 'liso', 1.3); S.bola(0, 1.415, .11, .024, .024, .012, '#d8b45a', 'mc_oro', 8);
  S.curva([[.02, 1.06, -.22], [.17, 1.05, -.14], [.18, 1.05, .08], [.11, 1.05, .2]], .028, n, k, 14);
  S.sol(0, 0, .66, .66, 1.7);
}

function bjColumna(K, x, z) {
  const S = bjEn(K, x, z, 0);
  S.cil(0, 0, 0, .46, .44, .16, '#8a7354', 18, 'mc_cemento');
  S.torno(0, .16, 0, [[.25, 0], [.31, .25], [.3, .7], [.245, 2.95], [.23, 3.05]], '#d2b88a', 'mc_cemento', 16);
  for (const [y, c] of [[.42, '#1f5c78'], [.52, '#a2402a'], [2.86, '#1f5c78'], [2.93, '#c9962e'], [3.0, '#a2402a'], [3.07, '#2f6a4a'], [3.14, '#c9962e']]) S.cil(0, y, 0, y < 1 ? .318 : .252, y < 1 ? .318 : .252, .055, c, 12, 'liso');
  S.torno(0, 3.2, 0, [[.23, 0], [.25, .12], [.34, .55], [.46, .86], [.5, .95], [.42, .99], [0, .99]], '#c9a86e', 'mc_cemento', 18);
  for (let i = 0; i < (gfx.low ? 6 : 12); i++) { const t = i * Math.PI * 2 / (gfx.low ? 6 : 12); S.tubo([Math.sin(t) * .25, 3.24, Math.cos(t) * .25], [Math.sin(t) * .46, 4.08, Math.cos(t) * .46], .022, i % 2 ? '#2f6a4a' : '#1f5c78', 'liso', 5); }
  S.b(0, 4.19, 0, .62, .2, .62, '#b59a6c', 'mc_cemento');
  S.sol(0, 0, .72, .72, 4.4);
}

function bjAnforas(K, x, z, a) {
  const S = bjEn(K, x, z, a);
  for (const f of [-.24, .24]) S.b(0, .42, f, 1.9, .07, .08, '#4a3525', 'mu_nogal');
  for (const u of [-.93, -.31, .31, .93]) for (const f of [-.24, .24]) S.b(u, 0, f, .07, .46, .07, '#4a3525', 'mu_nogal');
  const perfiles = [[[0, 0], [.035, 0], [.055, .12], [.2, .45], [.23, .68], [.16, .9], [.07, .98], [.065, 1.16], [.1, 1.2], [0, 1.2]], [[0, 0], [.04, 0], [.07, .1], [.25, .35], [.27, .55], [.2, .75], [.09, .84], [.075, .95], [.11, .99], [0, .99]], [[0, 0], [.04, 0], [.1, .25], [.17, .6], [.18, .95], [.1, 1.14], [.06, 1.2], [.09, 1.28], [0, 1.28]]];
  [-.62, 0, .62].forEach((u, i) => {
    const p = perfiles[i], h = p[p.length - 1][1], col = ['#b06a42', '#9a5434', '#c08258'][i];
    S.torno(u, .1, 0, p, col, 'mc_cemento', 16);
    for (const [y, c] of [[h * .5, '#3a2418'], [h * .62, '#e2c89a']]) { const r = p[3][0] + (p[4][0] - p[3][0]) * .5; S.cil(u, .1 + y, 0, r + .004, r + .004, .03, c, 16, 'liso'); }
    for (const s of [-1, 1]) S.curva([[u + s * .075, .1 + h - .06, 0], [u + s * .2, .1 + h - .1, 0], [u + s * .16, .1 + h - .36, 0]], .022, col, 'mc_cemento', 8);
  });
  S.sol(0, 0, 1.95, .6, 1.3);
}

export { bjAmuletos, bjAnforas, bjCanopos, bjColumna, bjEstela, bjGata };
