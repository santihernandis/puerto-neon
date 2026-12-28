/* S5 · Climatización y gas: depósitos de halón con sus manómetros, la rueda de purga, tubería redonda con bridas,
   la enfriadora, los conductos, las bombas, el cuadro general y un suelo de taller con sumidero.
   El color avisa, pero poco: tubería aislada en gris con anillos de color. */
import { gfx } from '../../motor/gfx.js';
import { bjEn, bjLuces, bjPlano, bjSeg, bjZocalo } from './bajo_comun.js';
import { bjPila, bjTaza } from './bajo_muebles.js';

const bjGalva = '#aeb6bb', bjNegro = '#2a2e32';

// tubería horizontal o vertical entre dos puntos, con bridas y anillos de color
function bjCano(S, P, Q, r, col, banda, bridas = 1.6) {
  S.tubo(P, Q, r, col, 'metal', 12);
  const d = [Q[0] - P[0], Q[1] - P[1], Q[2] - P[2]], l = Math.hypot(...d), n = Math.max(1, Math.round(l / bridas)), en = t => [P[0] + d[0] * t, P[1] + d[1] * t, P[2] + d[2] * t], e = k => d.map(v => v / l * k);
  for (let i = 0; i <= n; i++) { const c = en(i / n), v = e(.022); S.tubo([c[0] - v[0], c[1] - v[1], c[2] - v[2]], [c[0] + v[0], c[1] + v[1], c[2] + v[2]], r * 1.45, '#6e767c', 'metal', 12); S.tubo([c[0] - v[0] * 1.2, c[1] - v[1] * 1.2, c[2] - v[2] * 1.2], [c[0] + v[0] * 1.2, c[1] + v[1] * 1.2, c[2] + v[2] * 1.2], r * 1.08, '#40464c', 'metal', 8); }
  if (banda) for (let i = 0; i < n; i++) { const c = en((i + .45) / n), v = e(.09); S.tubo([c[0] - v[0], c[1] - v[1], c[2] - v[2]], [c[0] + v[0], c[1] + v[1], c[2] + v[2]], r * 1.04, banda, 'liso', 12); }
}
const bjCodo = (S, p, r, col) => S.bola(p[0], p[1], p[2], r * 1.25, r * 1.25, r * 1.25, col, 'metal', 10);
// válvula de compuerta con su volante
function bjValvula(S, u, y, f, R, col = '#9a2a24') {
  S.cil(u, y - .02, f, R * .45, R * .35, R * .7, '#5a6066', 10, 'metal'); S.cil(u, y + R * .6, f, .014, .014, R * .9, bjGalva, 6, 'metal');
  S.aro(u, y + R * 1.5, f, R, R * .11, col, 'metal', Math.PI / 2, 0, 18);
  for (let i = 0; i < 3; i++) { const t = i * Math.PI / 3; S.tubo([u - Math.cos(t) * R, y + R * 1.5, f - Math.sin(t) * R], [u + Math.cos(t) * R, y + R * 1.5, f + Math.sin(t) * R], R * .07, col, 'metal', 5); }
}
function bjManometro(S, pap, u, y, f, R = .09) { S.tubo([u, y, f - .1], [u, y, f - .02], R * .2, '#8a9096', 'metal', 6); S.tubo([u, y, f - .04], [u, y, f], R * 1.08, bjNegro, 'metal', 16); pap.pared(S, 'manometro', u, y, f + .004, R * 1.9, R * 1.9); }

// depósito a presión: patas, fondo y tapa abombados, cinchas, válvula, manómetro y placa
function bjDeposito(K, pap, x, z, n) {
  const S = bjEn(K, x, z, 0), R = .56, c = '#9c2f28';
  S.b(0, 0, 0, 1.36, .1, 1.3, '#6a7076', 'mc_cemento');
  for (const u of [-.36, .36]) for (const f of [-.36, .36]) { S.b(u, .1, f, .09, .34, .09, bjNegro, 'metal'); S.b(u, .1, f, .16, .025, .16, bjNegro, 'metal'); }
  S.torno(0, .28, 0, [[0, 0], [R * .45, .02], [R * .82, .08], [R, .22], [R, 1.86], [R * .82, 2.0], [R * .45, 2.08], [.09, 2.11], [0, 2.11]], c, 'metal', 24);
  for (const y of [.5, 1.3, 2.12]) S.aro(0, y, 0, R + .004, .022, '#5a1a16', 'metal', Math.PI / 2, 0, 28);
  S.cil(0, 1.66, 0, R + .006, R + .006, .2, '#d8d4c4', 24);
  S.cil(0, 2.39, 0, .1, .1, .1, '#8a9096', 12, 'metal'); bjValvula(S, 0, 2.52, 0, .14, '#d8a22a');
  bjManometro(S, pap, .02, 1.42, R + .1, .11);
  pap.pared(S, n ? 'taquilla2' : 'cuidado', 0, .95, R + .006, .34, n ? .17 : .09);
  S.sol(0, 0, 1.36, 1.3, 2.4);
}

function bjGas(K, focos, pap) {
  const id = 's_gas';
  bjPlano(K, id, 'mc_cemento', -16.85, -6.15, -14.85, -6.15, .008, 3.2, '#8f9896');
  bjPlano(K, id, 'mc_obra', -16.85, -6.15, -14.85, -6.15, 3.34, 3, '#8a8e92', true);
  for (let i = 1; i < 4; i++) bjEn(K, -11.5, -15 + i * 2.25, 0).b(0, 3.16, 0, 10.7, .2, .28, '#8a8e92', 'liso');
  // rodapié amarillo y negro y franja de pintura en la pared
  bjZocalo(K, id, 0, .16, .03, '#d8aa28', 'liso'); bjZocalo(K, id, .16, 1.2, .012, '#7c8a84', 'mc_cemento', 1.4); bjZocalo(K, id, 1.2, 1.25, .012, '#d8aa28', 'liso');
  // líneas de paso pintadas y rejilla del sumidero
  const P = bjEn(K, -11.5, -10.5, 0);
  for (const u of [-1.35, 1.35]) P.b(u, .009, 0, .09, .002, 6.4, '#caa62c');
  for (const f of [-1.45, 3.2]) P.b(0, .009, f, 2.7, .002, .09, '#caa62c');
  P.b(0, .008, .4, .9, .006, .9, '#16181a', 'metal'); for (let i = 0; i < 9; i++) P.b(-.36 + i * .09, .012, .4, .035, .008, .82, '#6a7278', 'metal'); for (const f of [-.04, .84]) P.b(0, .012, f, .9, .012, .05, '#8a9298', 'metal');
  P.cil(.7, .009, .9, .34, .34, .002, '#4a5456', 20); P.cil(.9, .0095, 1.15, .17, .17, .002, '#3e4a4e', 14);

  [-14.9, -12.95].forEach((x, i) => bjDeposito(K, pap, x, -13.9, i));
  bjDeposito(K, pap, -10.05, -13.9, 0);
  // colector de los depósitos hasta la rueda de purga y subida al techo
  const C = bjEn(K, -11.5, -13.9, 0);
  bjCano(C, [-3.4, 2.82, 0], [1.45, 2.82, 0], .075, bjGalva, '#c9a227');
  for (const u of [-3.4, -1.45, 1.45]) { C.tubo([u, 2.6, 0], [u, 2.82, 0], .05, bjGalva, 'metal', 8); bjCodo(C, [u, 2.82, 0], .075, bjGalva); }
  bjCano(C, [0, 2.82, 0], [0, 2.82, 1.5], .09, bjGalva, '#c9a227'); bjCano(C, [0, 2.82, 1.5], [0, .1, 1.5], .09, bjGalva, '#c9a227', 1.3); bjCodo(C, [0, 2.82, 1.5], .09, bjGalva); bjCodo(C, [0, 2.82, 0], .09, bjGalva);
  // la rueda de purga, grande y roja, mirando a quien entra
  C.cil(0, 0, 1.5, .2, .2, .06, '#4a5056', 16, 'metal');
  C.tubo([0, 1.32, 1.5], [0, 1.32, 1.72], .05, '#5a6066', 'metal', 10); C.aro(0, 1.32, 1.74, .32, .035, '#b0261e', 'metal', 0, 0, 28); for (let i = 0; i < 4; i++) { const t = i * Math.PI / 4; C.tubo([-Math.cos(t) * .32, 1.32 - Math.sin(t) * .32, 1.74], [Math.cos(t) * .32, 1.32 + Math.sin(t) * .32, 1.74], .018, '#b0261e', 'metal', 6); } C.bola(0, 1.32, 1.76, .06, .06, .04, '#d8a22a', 'metal', 10);
  bjManometro(C, pap, 0, 1.9, 1.68, .1);
  pap.pared(C, 'r_gas', -3.4, 2.1, -.9, 1.6, .44); pap.pared(C, 'r_gas', 2.95, 2.45, -.9, 1.5, .41);
  C.sol(0, 1.5, .5, .5, 1.6);

  // tubería de agua y contra incendios colgada del techo, con varillas
  const T = bjEn(K, -11.5, -10.5, 0);
  for (const [u, r, col, banda] of [[-3.6, .11, '#c8ccca', '#2f6fb0'], [-3.25, .11, '#c8ccca', '#3f8a5a'], [2.2, .06, '#8e2a22', null], [-2.2, .05, bjGalva, null]]) {
    bjCano(T, [u, 2.92, -4.3], [u, 2.92, 4.3], r, col, banda, 1.7);
    for (let f = -3.5; f < 4; f += 2.4) { T.tubo([u, 2.92 + r, f], [u, 3.3, f], .008, '#5a6066', 'metal', 4); T.aro(u, 2.92, f, r + .012, .009, '#5a6066', 'metal', 0, 0, 12); }
  }
  for (const [u, col] of [[-3.6, '#2f6fb0'], [-3.25, '#3f8a5a']]) { bjValvula(T, u, 2.92, 2.6, .12); bjCodo(T, [u, 2.92, -4.3], .11, '#c8ccca'); }
  // bandeja de cables
  for (const u of [-.14, .14]) T.b(u + .9, 3.02, 0, .02, .07, 8.6, '#9aa2a6', 'metal');
  for (let f = -4.2; f < 4.3; f += .35) T.b(.9, 3.02, f, .28, .012, .04, '#9aa2a6', 'metal');
  for (const [du, col] of [[-.08, '#17181a'], [-.02, '#2a4a7a'], [.05, '#17181a'], [.1, '#7a2a22']]) T.curva([[.9 + du, 3.05, -4.3], [.9 + du * .6, 3.04, -1], [.9 + du * 1.2, 3.06, 1.6], [.9 + du, 3.05, 4.3]], .018, col, 'liso', 12, 5);

  // conducto de aire rectangular por la pared este, con sus juntas y rejillas
  const A = bjEn(K, -6.55, -11.4, -Math.PI / 2);
  A.b(0, 2.52, 0, 6.2, .5, .56, bjGalva, 'metal'); for (let u = -3.1; u <= 3.11; u += 1.033) A.b(u, 2.49, 0, .045, .56, .62, '#8a9298', 'metal');
  for (const u of [-1.55, 1.55]) { A.b(u, 2.6, .285, .7, .32, .012, '#4a5056', 'metal'); for (let i = 0; i < 5; i++) A.g(u, 2.645 + i * .057, .3, .64, .012, .045, '#b8bec2', 'metal', 0, .5); }
  A.b(3.0, 1.5, 0, .5, 1.05, .5, bjGalva, 'metal');

  // enfriadora: bancada, carcasa con lamas, dos ventiladores enrejados y su cuadro
  const E = bjEn(K, -7.55, -13.75, 0);
  E.b(0, 0, 0, 2.4, .14, 1.5, '#6a7076', 'mc_cemento'); E.b(0, .14, 0, 2.2, 1.5, 1.3, '#c4c8c4', 'metal');
  for (let i = 0; i < 10; i++) E.g(-.45, .34 + i * .1, .662, 1.1, .02, .05, '#6a7278', 'metal', 0, .6);
  E.b(.66, .3, .66, .7, 1.15, .02, '#b8bcb8', 'metal'); E.b(.66, 1.12, .676, .34, .2, .008, '#101418'); E.b(.62, 1.16, .682, .16, .07, .002, '#58d0a0', 'luz'); E.b(.82, 1.16, .682, .04, .04, .002, '#ffb04a', 'luz'); E.cil(.8, .75, .69, .045, .045, .03, '#b0261e', 12, 'metal'); pap.pared(E, 'cuidado', .66, .5, .674, .5, .125);
  for (const u of [-.55, .55]) { E.cil(u, 1.64, 0, .46, .44, .12, '#4a5056', 24, 'metal'); E.cil(u, 1.66, 0, .4, .4, .11, '#14171a', 24); for (let i = 0; i < 5; i++) E.g(u + Math.cos(i * 1.256) * .2, 1.775, Math.sin(i * 1.256) * .2, .34, .012, .13, '#3a4046', 'metal', -i * 1.256, .3); for (const r of [.14, .27, .4]) E.aro(u, 1.8, 0, r, .009, '#b8bec2', 'metal', Math.PI / 2, 0, 20); for (let i = 0; i < 4; i++) E.tubo([u - Math.cos(i * .785) * .43, 1.8, -Math.sin(i * .785) * .43], [u + Math.cos(i * .785) * .43, 1.8, Math.sin(i * .785) * .43], .008, '#b8bec2', 'metal', 4); }
  E.sol(0, 0, 2.4, 1.5, 1.8);

  // dos bombas con su motor sobre bancada, junto a la tubería
  for (const z of [-8.4, -9.7]) {
    const B = bjEn(K, -7.7, z, -Math.PI / 2);
    B.b(0, 0, 0, .62, .16, 1.0, '#6a7076', 'mc_cemento'); B.b(0, .16, 0, .4, .05, .86, bjNegro, 'metal');
    B.tubo([0, .42, -.4], [0, .42, .02], .18, '#2f5a7a', 'metal', 16); for (let i = 0; i < 6; i++) B.aro(0, .42, -.36 + i * .06, .185, .008, '#24465e', 'metal', 0, 0, 18); B.tubo([0, .42, -.46], [0, .42, -.4], .14, bjNegro, 'metal', 14); B.b(0, .58, -.18, .14, .09, .18, bjNegro, 'metal');
    B.tubo([0, .42, .02], [0, .42, .14], .07, '#8a9096', 'metal', 10); B.tubo([0, .42, .14], [0, .42, .36], .2, '#3f7a5a', 'metal', 18);
    bjCano(B, [0, .6, .25], [0, 1.6, .25], .08, bjGalva, '#3f8a5a', 1.0); bjCano(B, [0, 1.6, .25], [0, 1.6, -.95], .08, bjGalva, null, 1.2); bjCodo(B, [0, 1.6, .25], .08, bjGalva); bjValvula(B, 0, 1.6, -.4, .11); bjManometro(B, pap, -.18, 1.1, .34, .07);
    B.sol(0, 0, .62, 1.0, .75);
  }

  // cuadro general con armarios, pilotos y sus bandejas
  const Q = bjEn(K, -16.62, -8.1, Math.PI / 2);
  Q.b(0, 0, 0, 1.9, .1, .44, bjNegro, 'metal');
  for (const [u, abierto] of [[-.63, 0], [0, 1], [.63, 0]]) {
    Q.b(u, .1, -.02, .6, 1.95, .38, '#c4c8c4', 'metal');
    if (abierto) { pap.pared(Q, 'cuadro_el', u, 1.15, .175, .52, 1.6); Q.g(u - .46, 1.15, .42, .03, 1.75, .56, '#c4c8c4', 'metal', -.45); }
    else { Q.b(u, .14, .18, .57, 1.87, .012, '#d0d4d0', 'metal'); Q.b(u + .2, 1.0, .195, .035, .16, .02, bjNegro, 'metal'); for (let i = 0; i < 3; i++) { Q.cil(u - .16 + i * .11, 1.72, .19, .025, .025, .02, '#8a9096', 8, 'metal'); Q.b(u - .16 + i * .11, 1.745, .2, .025, .025, .008, ['#5fe08a', '#ffb84a', '#ff5048'][i], 'luz'); } pap.pared(Q, 'manometro', u - .05, 1.52, .19, .14, .14); pap.pared(Q, 'cuidado', u, .5, .19, .42, .105); }
  }
  pap.pared(Q, 'r_electrico', 0, 2.34, .1, 1.3, .36);
  for (const u of [-.6, .1, .55]) Q.tubo([u, 2.05, -.1], [u, 3.3, -.1], .035, '#6a7076', 'metal', 8);
  Q.sol(0, 0, 1.9, .44, 2.05);

  // banco de taller con panel de herramientas, planos y caja roja
  const M = bjEn(K, -16.3, -13.0, Math.PI / 2);
  for (const u of [-.75, .75]) for (const f of [-.3, .3]) M.b(u, 0, f, .06, .86, .06, bjNegro, 'metal');
  M.b(0, .86, 0, 1.7, .06, .76, '#a8774c', 'mu_nogal'); M.b(0, .25, 0, 1.56, .03, .62, '#5a6066', 'metal');
  M.b(0, 1.15, -.37, 1.6, .8, .02, '#8a9298', 'metal');
  for (let i = 0; i < 6; i++) { const u = -.66 + i * .15, l = .24 + i * .035; M.b(u, 1.82 - l, -.35, .025, l, .012, bjGalva, 'metal'); M.aro(u, 1.82, -.35, .028, .008, bjGalva, 'metal'); }
  M.g(.38, 1.55, -.35, .04, .34, .02, '#8a5a2a', 'mu_nogal', 0, 0, .1); M.g(.4, 1.72, -.35, .16, .05, .04, '#3a4046', 'metal', 0, 0, .1); for (const u of [.56, .66]) { M.tubo([u, 1.3, -.345], [u, 1.48, -.345], .022, '#c9a227', 'liso', 8); M.tubo([u, 1.48, -.345], [u, 1.68, -.345], .007, bjGalva, 'metal', 6); }
  M.b(.55, .92, .02, .46, .18, .24, '#a8231c', 'metal'); M.b(.55, 1.1, .02, .47, .04, .25, '#8a1a14', 'metal'); M.tubo([.42, 1.17, .02], [.68, 1.17, .02], .012, bjNegro, 'liso', 6);
  pap.tumbada(M, 'plano', -.3, .924, .06, .66, .47, -.1); bjPila(M, pap, -.68, .92, -.1, 3, .4, 'folio2'); bjTaza(M, .12, .92, .22, '#d8a22a', 2);
  for (let i = 0; i < 3; i++) M.cil(-.4 + i * .3, .28, 0, .11, .11, .22 + i * .04, ['#3a6a8a', '#8a8f94', '#a8231c'][i], 14, 'metal');
  M.sol(0, 0, 1.7, .76, .9);
  // extintores de carro y cubo con fregona
  const X = bjEn(K, -16.4, -14.4, 0); X.cil(0, .14, 0, .17, .17, .7, '#b0261e', 16, 'metal'); X.bola(0, .84, 0, .17, .1, .17, '#b0261e', 'metal', 14); for (const s of [-1, 1]) X.tubo([s * .2, .1, .02], [s * .2, .1, -.02], .1, bjNegro, 'liso', 12); X.curva([[0, .94, 0], [.2, .9, .1], [.22, .4, .18], [.05, .6, .19]], .022, bjNegro, 'liso', 14);
  const F = bjEn(K, -9.0, -7.0, 0); F.torno(0, 0, 0, [[0, .02], [.16, .02], [.2, .34], [.185, .34], [.15, .05], [0, .05]], '#d8a22a', 'liso', 14); F.tubo([.02, .08, 0], [.3, 1.35, -.2], .014, '#8a5a2a', 'mu_nogal', 6); for (let i = 0; i < (gfx.low ? 5 : 10); i++) F.tubo([.03, .2, 0], [Math.sin(i) * .14, .34, Math.cos(i * 1.7) * .14], .012, '#c8c4b0', 'liso', 4);

  // lámparas estancas colgadas
  const luces = [[-14, -11.5], [-9, -11.5], [-14, -8], [-9, -8], [-11.5, -12]];
  for (const [x, z] of luces.slice(0, 4)) { const L = bjEn(K, x, z, 0); for (const u of [-.4, .4]) L.tubo([u, 2.72, 0], [u, 3.34, 0], .006, '#5a6066', 'metal', 4); L.b(0, 2.66, 0, 1.15, .08, .2, '#9aa2a8', 'metal'); L.tubo([-.55, 2.655, 0], [.55, 2.655, 0], .045, '#f2f8ff', 'luz', bjSeg(8)); }
  bjLuces(focos, id, [...luces.slice(0, 4).map(([x, z]) => [x, 2.45, z, '#e4f0f8', 4.6, 6]), [-11.5, 2.4, -12.2, '#ffe8c8', 3, 5], [-15.4, 2.2, -13.4, '#e8f2ff', 2, 4], [-8, 2.4, -13, '#e8f2ff', 2, 4]]);
}

export { bjGas };
