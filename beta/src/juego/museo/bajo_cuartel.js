/* S6 · Cuartel y armería: taquillas, literas, la mesa con la partida y la cena a medias, percheros con chalecos,
   la cocina, el armero enrejado con las armas a la vista y las máscaras antigás. */
import { gfx } from '../../motor/gfx.js';
import { bjEn, bjLuces, bjPlano, bjSeg, bjZocalo } from './bajo_comun.js';
import { bjSilla, bjTaza } from './bajo_muebles.js';
import { bjArmeria, bjChaleco, bjLitera } from './bajo_armas.js';

// taquilla con rejillas, cierre y nombre; la «abierta» enseña lo que guarda
function bjTaquilla(S, pap, u, n) {
  const c = n % 2 ? '#5a6a74' : '#4e5e68';
  S.b(u, 0, -.02, .7, .08, .56, '#22262a', 'metal');
  if (n !== 2) {
    S.b(u, .08, 0, .68, 1.98, .58, c, 'metal'); S.b(u, .12, .295, .62, 1.9, .012, n % 2 ? '#66767f' : '#5a6a73', 'metal');
    for (const y of [1.74, .24]) for (let i = 0; i < 4; i++) S.b(u, y + i * .045, .303, .34, .016, .006, '#1a1e22');
    S.b(u + .22, 1.02, .31, .035, .12, .02, '#c8ccd0', 'metal'); if (n % 3 === 0) { S.aro(u + .22, .96, .325, .025, .007, '#c9a24a', 'mc_oro'); S.b(u + .22, .9, .325, .05, .05, .02, '#c9a24a', 'mc_oro'); }
    pap.pared(S, ['taquilla', 'taquilla2', 'taquilla3', 'taquilla4', 'taquilla3', 'taquilla', 'taquilla4'][n], u, 1.56, .306, .22, .11);
    if (n === 4) { pap.pared(S, 'foto', u - .1, 1.3, .306, .2, .15, 0, 0); pap.pared(S, 'calendario', u + .08, .72, .306, .16, .2); }
  } else {
    for (const s of [-1, 1]) S.b(u + s * .33, .08, 0, .02, 1.98, .58, c, 'metal'); S.b(u, .08, -.28, .68, 1.98, .02, c, 'metal'); for (const y of [.08, 1.66, 2.04]) S.b(u, y, 0, .66, .025, .56, c, 'metal');
    S.g(u - .52, 1.07, .55, .02, 1.9, .6, '#66767f', 'metal', .72);
    bjChaleco(S, u, 1.55, -.06, '#22303a'); S.bola(u, 1.82, 0, .14, .11, .14, '#2a3228', 'liso', 10); for (const s of [-.14, .14]) S.g(u + s, .2, .05, .13, .16, .28, '#161412', 'liso');
    pap.pared(S, 'foto', u - .46, 1.3, .62, .2, .15, 0, 2.29);
  }
  if (n % 2) { S.g(u, 2.17, 0, .42, .2, .36, '#3d4a34', 'liso', .15); S.tubo([u - .1, 2.29, 0], [u + .1, 2.29, 0], .014, '#1a1c18', 'liso', 6); } else S.bola(u - .08, 2.17, 0, .15, .12, .16, '#20262c', 'liso', 10);
  S.sol(u, 0, .7, .6, 2.1);
}

function bjPlato(S, pap, u, f, comida) {
  S.torno(u, .79, f, [[0, 0], [.09, 0], [.125, .018], [.12, .022], [.085, .008], [0, .008]], '#e8e6e0', 'liso', 14);
  if (comida === 0) { for (let i = 0; i < 4; i++) S.g(u - .045 + i * .03, .805 + (i % 2) * .006, f - .01, .022, .018, .09, '#e0b048', 'liso', i * .2); S.bola(u + .03, .81, f + .04, .045, .022, .035, '#8a4a28', 'liso', 8); }
  else if (comida === 1) { S.bola(u, .806, f, .065, .02, .065, '#e8b83a', 'liso', 12); S.bola(u - .02, .812, f + .01, .02, .014, .02, '#f2eee0', 'liso', 6); }
  S.g(u + .15, .793, f, .012, .006, .18, '#c8ccd0', 'metal', .1); S.g(u - .15, .793, f, .012, .006, .18, '#c8ccd0', 'metal', -.1);
}

function bjCuartel(K, focos, pap) {
  const id = 's_cuartel';
  K.OB.lote(id, 'mc_resina').quad([6.15, .008, -5.85], [6.15, .008, 4.85], [17.85, .008, 4.85], [17.85, .008, -5.85], [[0, 1], [0, 0], [1, 0], [1, 1]], '#ffffff');
  bjPlano(K, id, 'mc_placa', 6.15, 17.85, -5.85, 4.85, 3.46, 1.2, '#b8bab2', true);
  bjZocalo(K, id, 0, .14, .04, '#262a26', 'liso'); bjZocalo(K, id, .14, 1.35, .014, '#546a58', 'mc_pintura', 1.3); bjZocalo(K, id, 1.35, 1.41, .025, '#262a26', 'liso'); bjZocalo(K, id, 1.41, 3.46, .008, '#d2cdbc', 'mc_pintura', 2);
  // conductos redondos y bandeja por el techo
  const T = bjEn(K, 12, -.5, 0);
  T.tubo([-5.85, 3.24, -2.4], [5.85, 3.24, -2.4], .18, '#aeb4b8', 'metal', 16); for (let u = -5; u < 5.5; u += 1.6) { T.aro(u, 3.24, -2.4, .19, .014, '#80878c', 'metal', 0, Math.PI / 2, 18); T.tubo([u + .8, 3.42, -2.4], [u + .8, 3.45, -2.4], .03, '#40464c', 'metal', 6); }
  for (const u of [-2, 2.6]) { T.b(u, 3.0, -2.4, .5, .07, .3, '#80878c', 'metal'); for (let i = 0; i < 4; i++) T.b(u, 2.995, -2.5 + i * .065, .44, .004, .025, '#1a1d20'); }
  for (const f of [3.1, 3.34]) T.b(0, 3.24, f, 11.4, .06, .02, '#80878c', 'metal'); for (let u = -5.6; u < 5.7; u += .5) T.b(u, 3.24, 3.22, .04, .012, .26, '#80878c', 'metal'); T.tubo([-5.8, 3.28, 3.18], [5.8, 3.28, 3.18], .022, '#17181a', 'liso', 6); T.tubo([-5.8, 3.28, 3.27], [5.8, 3.28, 3.27], .018, '#2a4a7a', 'liso', 6);

  // la mesa: partida de cartas a un lado, la cena a medias al otro
  const M = bjEn(K, 12, -.4, 0);
  M.b(0, .74, 0, 3.1, .05, 1.4, '#a8774c', 'mu_nogal'); M.b(0, .71, 0, 3.0, .03, 1.3, '#3a4046', 'metal');
  for (const u of [-1.35, 1.35]) { for (const f of [-.55, .55]) M.tubo([u, 0, f], [u, .72, f], .035, '#3a4046', 'metal', 8); M.tubo([u, .15, -.55], [u, .15, .55], .025, '#3a4046', 'metal', 6); }
  M.b(-.72, .79, 0, 1.0, .006, .9, '#1f5a3a', 'mu_terciopelo');
  for (const [u, f, g] of [[-.72, -.33, 0], [-.72, .33, Math.PI], [-1.1, 0, Math.PI / 2], [-.34, 0, -Math.PI / 2]]) for (let i = 0; i < 4; i++) pap.tumbada(M, 'dorso', u + Math.cos(g) * (i - 1.5) * .05, .798 + i * .001, f - Math.sin(g) * (i - 1.5) * .05, .065, .095, g + (i - 1.5) * .18);
  for (let i = 0; i < 5; i++) pap.tumbada(M, 'cartas', -.8 + i * .045, .803 + i * .001, (i % 3 - 1) * .045, .065, .095, i * .7);
  M.b(-.56, .796, .1, .07, .025, .095, '#e8e4d8');
  for (const [u, f, n] of [[-1.0, -.25, 6], [-.94, -.2, 3], [-.45, .28, 8], [-.5, -.3, 2], [-1.05, .3, 4]]) for (let i = 0; i < n; i++) M.cil(u, .796 + i * .007, f, .022, .022, .006, ['#c0392b', '#e8e2d6', '#2a5a9a', '#2a2a2c'][(i + n) % 4], 8);
  bjPlato(M, pap, .45, -.38, 0); bjPlato(M, pap, .5, .36, 1); bjPlato(M, pap, 1.2, -.36, 2);
  M.cil(.92, .79, 0, .17, .17, .09, '#8a9096', 18, 'metal'); M.cil(.92, .88, 0, .175, .06, .035, '#9aa2a8', 18, 'metal'); M.bola(.92, .925, 0, .025, .02, .025, '#1a1c1e', 'liso', 8);
  M.bola(.55, .815, 0, .13, .045, .07, '#c99a58', 'liso', 10); for (let i = 0; i < 3; i++) M.g(.51 + i * .04, .858, 0, .012, .006, .1, '#e8c888', 'liso', .5);
  for (const [u, f] of [[.22, -.16], [1.36, .18], [-.18, .42], [.78, .46]]) { M.cil(u, .79, f, .033, .033, .12, '#b0261e', 10, 'metal'); M.cil(u, .91, f, .028, .028, .006, '#c8ccd0', 10, 'metal'); }
  M.torno(1.34, .79, -.06, [[0, 0], [.04, 0], [.04, .18], [.016, .24], [.016, .29], [0, .29]], '#2a6a3a', 'mc_roca', 10);
  bjTaza(M, -.12, .79, -.45, '#3a4a5a', 1); M.cil(-1.3, .79, -.45, .06, .055, .025, '#3a3c40', 10, 'metal');
  M.sol(0, 0, 3.1, 1.4, .82);
  for (const dx of [-.9, .9]) for (const dz of [-1.12, 1.12]) bjSilla(bjEn(K, 12 + dx + (dz > 0 ? .08 : -.1) * dx, -.4 + dz, dz > 0 ? Math.PI + .25 * dx : -.2 * dx), '#2a3440', false);

  // taquillas y su banco en la pared este
  const L = bjEn(K, 17.52, -1.4, -Math.PI / 2);
  for (let i = 0; i < 7; i++) bjTaquilla(L, pap, -2.55 + i * .72, i);
  const B = bjEn(K, 16.2, -1.6, -Math.PI / 2);
  for (const f of [-.15, 0, .15]) B.b(0, .42, f, 4.0, .045, .13, '#a8774c', 'mu_nogal'); for (const u of [-1.85, 0, 1.85]) { B.b(u, 0, 0, .06, .42, .42, '#3a4046', 'metal'); }
  B.g(-1.2, .5, 0, .5, .1, .34, '#2f3a2a', 'liso', .2); B.bola(.6, .53, .02, .16, .1, .18, '#20262c', 'liso', 10); for (const u of [1.3, 1.48]) B.g(u, .08, .34, .13, .16, .3, '#161412', 'liso', u - 1.4);
  B.sol(0, 0, 4.0, .46, .5);

  bjLitera(bjEn(K, 6.68, -4.35, Math.PI / 2), 0); bjLitera(bjEn(K, 6.68, 1.6, Math.PI / 2), 1);
  // percheros con chalecos y cascos a los lados de la puerta de control
  for (const [x, n] of [[9.2, 4], [15.1, 3]]) {
    const P = bjEn(K, x, -5.7, 0);
    P.b(0, 1.78, -.1, n * .56, .1, .03, '#a8774c', 'mu_nogal'); P.b(0, 2.1, .04, n * .58, .025, .34, '#3a4046', 'metal');
    for (let i = 0; i < n; i++) { const u = (i - (n - 1) / 2) * .54; P.tubo([u, 1.82, -.1], [u, 1.8, .03], .012, '#c8ccd0', 'metal', 5); if (!(i === 1 && x > 12)) bjChaleco(P, u, 1.42, .02, ['#22303a', '#2a3426', '#1c1e22'][i % 3]); P.bola(u, 2.2, .04, .14, .11, .15, i % 2 ? '#2a3228' : '#1c2228', 'liso', 12); P.aro(u, 2.17, .04, .142, .012, '#14161a', 'liso', Math.PI / 2, 0, 16); }
  }
  // cocina: encimera, nevera, microondas y el hornillo
  const C = bjEn(K, 9.4, 4.5, Math.PI);
  C.b(0, 0, 0, 2.2, .86, .6, '#8a9298', 'metal'); C.b(0, .86, 0, 2.26, .04, .64, '#3a3e42', 'mc_cemento'); for (const u of [-.73, 0, .73]) { C.b(u, .08, .305, .68, .72, .012, '#a0a8ae', 'metal'); C.b(u, .68, .32, .22, .022, .014, '#2a2e32'); }
  C.b(-.6, .9, -.04, .54, .3, .38, '#d8dade', 'metal'); C.b(-.66, .93, .155, .36, .24, .008, '#1a1e24'); C.b(-.4, 1.1, .16, .06, .025, .004, '#4fe08a', 'luz');
  for (const u of [.02, .3]) { C.cil(u, .9, .05, .11, .11, .014, '#17181a', 16); C.aro(u, .916, .05, .07, .006, '#c8501e', 'luz', Math.PI / 2, 0, 16); } C.cil(.02, .92, .05, .1, .11, .11, '#8a9096', 16, 'metal'); C.tubo([.12, .99, .05], [.28, 1.0, .14], .012, '#17181a', 'liso', 6);
  bjTaza(C, .6, .9, .1, '#e8e2d6', 2); bjTaza(C, .72, .9, -.06, '#6a2a34', 4); for (let i = 0; i < 5; i++) C.cil(.95, .9 + i * .014, -.08, .11, .11, .012, '#e8e6e0', 14);
  C.b(1.55, 0, 0, .72, 1.8, .62, '#d8dade', 'metal'); C.b(1.55, 1.14, .316, .7, .012, .006, '#6a7076'); for (const y of [1.3, .7]) C.b(1.26, y, .34, .03, .34, .03, '#8a9096', 'metal'); pap.pared(C, 'folio1', 1.62, 1.48, .318, .18, .25); pap.pared(C, 'foto', 1.46, .82, .318, .22, .16, 0, .12);
  C.sol(.35, 0, 3.0, .66, 1.3);
  // televisor, pizarra de rondas, diana y rótulos
  const W = bjEn(K, 9.2, 4.83, Math.PI);
  W.b(0, 1.42, 0, 2.3, 1.22, .03, '#9aa2a8', 'metal'); pap.pared(W, 'pizarra', 0, 2.03, .02, 2.22, 1.14); W.b(0, 1.4, .05, 1.0, .03, .08, '#9aa2a8', 'metal'); for (const [u, c] of [[-.2, '#b02a26'], [-.08, '#1d3a8a'], [.04, '#17181a']]) W.tubo([u, 1.445, .06], [u + .1, 1.445, .06], .012, c, 'liso', 6);
  const D = bjEn(K, 6.17, 3.9, Math.PI / 2); D.tubo([0, 1.75, 0], [0, 1.75, .04], .23, '#17181a', 'liso', 24); for (const [r, c] of [[.18, '#e8e2d0'], [.13, '#1f5a3a'], [.08, '#e8e2d0'], [.035, '#b02a26']]) D.tubo([0, 1.75, .04], [0, 1.75, .04 + (.2 - r) * .03], r, c, 'liso', bjSeg(24)); for (const [u, v] of [[.04, .03], [-.09, -.06], [.31, .12]]) D.tubo([u, 1.75 + v, .05], [u + .01, 1.76 + v, .13], .005, '#c9a227', 'metal', 4);
  pap.pared(bjEn(K, 12, -5.83, 0), 'r_control', 0, 2.75, .004, 1.6, .44);

  bjArmeria(K, pap);
  // lámparas de fluorescentes
  const luces = [[9, -2.8], [15, -2.8], [9, 1.8], [15, 1.8]];
  for (const [x, z] of luces) { const Q = bjEn(K, x, z, 0); Q.b(0, 3.38, 0, 1.3, .08, .34, '#c8ccd0', 'metal'); for (const f of [-.08, .08]) Q.tubo([-.6, 3.36, f], [.6, 3.36, f], .03, '#f4f8ff', 'luz', bjSeg(8)); }
  const P = bjEn(K, 12, -.4, 0); P.tubo([0, 3.46, 0], [0, 2.3, 0], .008, '#17181a', 'liso', 4); P.torno(0, 2.1, 0, [[.34, 0], [.31, .06], [.15, .18], [.04, .22], [0, .23]], '#2f4a3a', 'metal', 18); P.bola(0, 2.12, 0, .1, .07, .1, '#ffd27a', 'luz', 10); P.cil(0, 2.095, 0, .3, .3, .004, '#ffe2a8', 18, 'luz');
  bjLuces(focos, id, [...luces.map(([x, z]) => [x, 2.7, z, '#f4f0e4', gfx.low ? 5 : 4.6, 6]), [12, 1.95, -.4, '#ffb45c', 7, 3.6], [15.2, 2.2, 3.0, '#fff2dc', 4.5, 3.5], [9.4, 2.3, 3.6, '#ffe4bc', 2.4, 3.5]]);
}

export { bjCuartel };
