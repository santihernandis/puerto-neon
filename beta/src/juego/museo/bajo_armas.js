/* La armería de S6: reja, armas largas de silueta propia, máscaras antigás, munición; y los chalecos y las literas. */
import { bjEn } from './bajo_comun.js';

const bjAcero = '#4a525a', bjPavon = '#2a3038';

// chaleco antibalas colgado: placa, hombreras, portacargadores y radio
function bjChaleco(S, u, y, f, col) {
  S.perfil([[-.2, 0], [.2, 0], [.2, .28], [.17, .4], [.08, .34], [-.08, .34], [-.17, .4], [-.2, .28]], u, y - .14, f, .09, col);
  for (const s of [-1, 1]) S.tubo([u + s * .13, y + .22, f], [u + s * .05, y + .36, f - .03], .022, col, 'liso', 6);
  for (let i = -1; i <= 1; i++) { S.b(u + i * .115, y - .11, f + .065, .095, .15, .045, '#3a4232'); S.b(u + i * .115, y + .02, f + .09, .098, .035, .008, '#2a3024'); }
  S.b(u + .11, y + .08, f + .06, .07, .11, .04, '#14161a'); S.tubo([u + .135, y + .19, f + .06], [u + .135, y + .28, f + .06], .006, '#14161a', 'liso', 4);
  S.b(u - .07, y + .1, f + .048, .14, .045, .006, '#c8ccd0');
}

// arma larga de pie: cuatro siluetas genéricas (subfusil, carabina, escopeta y fusil con visor)
function bjArma(S, u, y, f, t) {
  const m = t === 2 ? '#8a5028' : '#343a42', k = t === 2 ? 'mu_nogal' : 'liso';
  S.perfil([[-.055, 0], [.05, .01], [.035, .2], [.018, .3], [-.035, .3], [-.045, .18]], u, y, f, .045, m, k);
  S.b(u, y + .29, f, .075, .26, .05, bjPavon, 'metal'); S.g(u - .065, y + .33, f, .035, .12, .032, m, k, 0, 0, -.35);
  S.aro(u - .045, y + .38, f, .028, .005, bjPavon, 'metal');
  if (t === 0) { S.g(u - .07, y + .44, f, .035, .2, .03, bjPavon, 'metal', 0, 0, -.12); S.tubo([u, y + .55, f], [u, y + .72, f], .02, bjPavon, 'metal', 8); S.tubo([u, y + .72, f], [u, y + .82, f], .028, bjAcero, 'metal', 8); }
  else if (t === 1) { S.g(u - .085, y + .47, f, .045, .17, .03, bjPavon, 'metal', 0, 0, -.3); S.b(u, y + .55, f, .06, .2, .055, m, k); S.tubo([u, y + .75, f], [u, y + .98, f], .012, bjPavon, 'metal', 8); S.b(u - .022, y + .76, f, .012, .09, .012, bjPavon, 'metal'); }
  else if (t === 2) { S.tubo([u - .018, y + .55, f], [u - .018, y + 1.02, f], .016, bjPavon, 'metal', 8); S.tubo([u + .018, y + .55, f], [u + .018, y + .94, f], .014, bjPavon, 'metal', 8); S.b(u, y + .62, f, .075, .17, .05, m, k); }
  else { S.b(u, y + .55, f, .05, .24, .045, bjPavon, 'metal'); S.tubo([u, y + .79, f], [u, y + 1.1, f], .011, bjPavon, 'metal', 8); S.tubo([u + .06, y + .34, f], [u + .06, y + .66, f], .024, '#17191c', 'metal', 10); for (const d of [.4, .58]) S.b(u + .04, y + d, f, .04, .03, .025, bjAcero, 'metal'); }
}

// máscara antigás en su percha: capucha de goma, dos visores, válvula y filtro
function bjMascara(S, u, y, f) {
  S.bola(u, y + .12, f, .085, .105, .07, '#23282a', 'liso', 14);
  for (const s of [-1, 1]) { S.aro(u + s * .036, y + .15, f + .065, .028, .008, '#8a9298', 'metal', 0, s * .25, 14); S.bola(u + s * .036, y + .15, f + .062, .027, .027, .012, '#7ac8d0', 'mc_veta', 10); S.tubo([u + s * .075, y + .17, f], [u + s * .06, y + .25, f - .04], .008, '#14161a', 'liso', 4); }
  S.tubo([u, y + .07, f + .05], [u, y + .05, f + .11], .032, '#3a4238', 'liso', 12); S.tubo([u - .02, y + .06, f + .06], [u - .115, y + .03, f + .09], .042, '#5a6a42', 'metal', 14); S.aro(u - .12, y + .028, f + .091, .03, .006, '#2a3020', 'liso', 0, -1.25, 12);
}

function bjArmeria(K, pap) {
  // armero enrejado contra la pared del fondo, con las armas a la vista
  const A = bjEn(K, 15.5, 4.45, Math.PI);
  A.b(0, 0, -.34, 3.5, 2.3, .03, '#2a3034', 'metal'); A.b(.62, .08, -.315, 2.2, 2.14, .012, '#c4ccc4', 'luz'); for (const u of [-.46, 1.69]) A.b(u, .12, .14, .025, 2.06, .025, '#fff4dc', 'luz');
  A.b(0, 0, -.06, 3.5, .08, .6, bjAcero, 'metal'); A.b(0, 2.24, -.06, 3.56, .07, .62, bjAcero, 'metal');
  for (const u of [-1.73, -.52, 1.73]) A.b(u, .08, -.06, .05, 2.16, .6, bjAcero, 'metal');
  // puertas de reja: la de las máscaras está abierta
  for (let u = -.43; u < 1.72; u += .195) A.tubo([u, .08, .24], [u, 2.24, .24], .009, '#8a9298', 'metal', 5);
  for (const y of [.1, 1.02, 2.2]) A.b(.62, y, .24, 2.22, .04, .03, bjAcero, 'metal'); A.b(.62, .96, .27, .12, .16, .04, bjAcero, 'metal'); A.aro(.62, .95, .3, .025, .007, '#c9a24a', 'mc_oro');
  A.b(.62, .5, -.14, 2.2, .04, .3, '#5a4028', 'mu_nogal'); A.b(.62, 1.3, -.2, 2.2, .04, .14, '#5a4028', 'mu_nogal');
  for (let i = 0; i < 9; i++) { bjArma(A, -.32 + i * .235, .54, -.16, [0, 1, 1, 3, 2, 0, 1, 2, 3][i]); }
  for (let i = 0; i < 5; i++) { A.b(-.2 + i * .42, .1, -.1, .34, .2, .3, '#4a5a38', 'metal'); A.b(-.2 + i * .42, .3, -.1, .35, .03, .31, '#3a4a2c', 'metal'); pap.pared(A, 'cuidado', -.2 + i * .42, .2, .055, .24, .06); }
  // el estante de las máscaras, iluminado
  for (const y of [.72, 1.28, 1.84]) A.b(-1.13, y, -.08, 1.14, .03, .46, '#8a9298', 'metal');
  for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++) bjMascara(A, -1.45 + i * .38, .75 + j * .56, -.02);
  for (let i = 0; i < 5; i++) A.cil(-1.55 + i * .2, 1.87, -.08, .055, .055, .13, i % 2 ? '#5a6a42' : '#6a7078', 12, 'metal');
  A.g(-1.73 - .2, 1.16, .66, .02, 2.1, .9, '#3a4046', 'metal', .45);
  A.b(-1.13, 2.2, .18, 1.0, .02, .05, '#c6f08a', 'luz'); A.b(.62, 2.2, .12, 2.0, .02, .05, '#e8f4ff', 'luz'); A.b(.62, 1.86, -.12, 2.0, .015, .04, '#fff4dc', 'luz');
  pap.pared(A, 'r_armero', 0, 2.56, -.02, 1.8, .49);
  A.sol(0, -.06, 3.5, .66, 2.3);
  // cajas de munición apiladas y la mesa de limpieza
  const C = bjEn(K, 12.7, 4.5, Math.PI);
  for (const [u, y, g] of [[-.55, 0, 0], [0, 0, .06], [.55, 0, -.04], [-.28, .3, .1], [.28, .3, -.08], [0, .6, .2]]) { C.g(u, y + .14, 0, .5, .26, .34, '#4a5a38', 'metal', g); C.g(u, y + .285, 0, .51, .03, .35, '#3a4a2c', 'metal', g); C.g(u, y + .15, .176, .2, .07, .006, '#d8c25a', 'liso', g); }
  C.sol(0, 0, 1.7, .4, .9);
}

// litera de tubo con colchones, mantas, almohadas y lo que cada uno deja encima
function bjLitera(S, n) {
  const c = '#4a5258';
  for (const u of [-.98, .98]) for (const f of [-.4, .4]) S.tubo([u, 0, f], [u, 1.95, f], .028, c, 'metal', 8);
  for (const [y, i] of [[.36, 0], [1.34, 1]]) {
    for (const f of [-.4, .4]) S.tubo([-.98, y, f], [.98, y, f], .025, c, 'metal', 6); for (const u of [-.98, .98]) { S.tubo([u, y, -.4], [u, y, .4], .022, c, 'metal', 6); S.tubo([u, y + .28, -.4], [u, y + .28, .4], .018, c, 'metal', 6); }
    S.b(0, y, 0, 1.9, .15, .76, '#d8d4c4', 'mu_terciopelo');
    const manta = (i + n) % 2 ? '#3a5a3e' : '#2e4264', hecha = i === 1 - n;
    if (hecha) { S.b(-.25, y + .14, 0, 1.38, .035, .79, manta, 'mu_terciopelo'); S.b(.36, y + .15, 0, .16, .035, .8, '#e8e4d8'); }
    else { S.g(-.45, y + .2, .03, 1.0, .09, .76, manta, 'mu_terciopelo', .08); S.bola(-.3, y + .24, .08, .4, .08, .22, manta, 'mu_terciopelo', 10); S.g(.2, y + .17, -.1, .5, .05, .4, manta, 'mu_terciopelo', -.3); }
    S.bola(.68, y + .2, hecha ? 0 : .08, .2, .07, .27, '#eceae0', 'liso', 12);
  }
  for (const u of [.55, .9]) S.tubo([u, .36, .42], [u, 1.34, .42], .016, c, 'metal', 6); for (let y = .55; y < 1.3; y += .22) S.tubo([.55, y, .42], [.9, y, .42], .014, c, 'metal', 6);
  if (n) { S.g(-.1, .55, .1, .2, .012, .28, '#e2c84a', 'liso', .5); S.bola(-.6, .66, -.1, .13, .1, .13, '#a8774c', 'liso', 8); S.bola(-.6, .8, -.1, .09, .09, .09, '#a8774c', 'liso', 8); for (const s of [-1, 1]) S.bola(-.6 + s * .07, .87, -.1, .032, .032, .02, '#a8774c', 'liso', 6); }
  else { S.b(-.3, 1.53, 0, .24, .06, .3, '#8a2a22'); S.tubo([.98, 1.9, .42], [.7, 1.45, .46], .06, '#3a3f4a', 'liso', 8); }
  S.b(-.45, .02, .05, .6, .22, .5, '#3d4a34', 'metal');
  S.sol(0, 0, 2.05, .86, 1.9);
}

export { bjArmeria, bjChaleco, bjLitera };
