/* S7 · Centro de control: la pared de pantallas con lo que ven las cámaras, la consola curva, los armarios de
   servidores con sus cables, el sismógrafo de tambor y las sillas de los operadores. */
import { gfx } from '../../motor/gfx.js';
import { BJ, bjEn, bjLuces, bjPlano, bjSeg, bjZocalo } from './bajo_comun.js';
import { bjPila, bjSilla, bjTaza } from './bajo_muebles.js';

// pantalla con su marco fino, un poco girada hacia el centro
function bjPantallaPared(S, pant, n, u, y, f, w, h, giro) {
  const s = Math.sin(giro), c = Math.cos(giro);
  S.g(u - s * .025, y, f - c * .025, w + .05, h + .05, .04, '#0e1013', 'liso', giro);
  pant.pared(S, n, u, y, f, w, h, 0, giro);
}

// armario de servidores: puerta abierta a la vista de equipos, pilotos y mazos de cables
function bjArmario(S, n) {
  const n1 = '#1a1e24';
  S.b(0, 0, -.06, .8, 2.5, .74, n1, 'metal'); for (const u of [-.385, .385]) S.b(u, 0, .34, .03, 2.5, .05, '#3a4048', 'metal'); S.b(0, 2.47, .34, .8, .03, .05, '#3a4048', 'metal');
  for (let i = 0; i < 9; i++) {
    const y = .14 + i * .255, alto = i % 3 === 2 ? .09 : .2;
    S.b(0, y, .31, .72, alto, .03, ['#2a2f37', '#353b44', '#20242a'][(i + n) % 3], 'metal');
    if (i % 3 === 2) { for (let k = 0; k < 10; k++) { S.b(-.3 + k * .066, y + .03, .328, .038, .03, .006, '#0a0c0e'); if ((k + i + n) % 3) S.b(-.3 + k * .066, y + .068, .328, .012, .008, .004, '#5fe08a', 'luz'); } }
    else { for (let k = 0; k < 4; k++) S.b(-.22 + k * .125, y + .03, .329, .105, .14, .008, '#14171b', 'metal'); S.b(.3, y + .14, .33, .022, .022, .004, (i + n) % 4 ? '#4db8ff' : '#ffb04a', 'luz'); S.b(.3, y + .09, .33, .022, .022, .004, '#5fe08a', 'luz'); }
  }
  const C = ['#2a6ad0', '#d8a22a', '#c0392b', '#2f9a5a'];
  for (let i = 0; i < (gfx.low ? 3 : 7); i++) { const u = -.3 + i * .09, y = .14 + ((i * 2 + 2) % 8) * .255; S.curva([[u, y + .08, .33], [u - .04, y - .1, .45 + (i % 3) * .03], [-.36, y - .3, .42], [-.37, .06, .34]], .009, C[(i + n) % 4], 'liso', 10, 4); }
  S.sol(0, 0, .8, .86, 2.5);
}

function bjControl(K, focos, pap, pant) {
  const id = 's_control';
  bjPlano(K, id, 'mc_tecnico', 6.15, 17.85, -14.85, -6.15, .008, .6, '#7c848c');
  bjPlano(K, id, 'mc_placa', 6.15, 17.85, -14.85, -6.15, 3.46, .6, '#4a5058', true);
  bjZocalo(K, id, 0, .14, .05, '#14171c', 'liso'); bjZocalo(K, id, .14, 3.2, .012, '#8e98a4', 'mc_acustico', 1.15); bjZocalo(K, id, .14, .17, .03, '#9fd4ff', 'luz'); bjZocalo(K, id, 3.2, 3.26, .08, '#4db8ff', 'luz'); bjZocalo(K, id, 3.26, 3.46, .16, '#20262e', 'liso');
  // una placa del suelo levantada, con los cables de abajo
  const H = bjEn(K, 14.9, -8.2, 0);
  H.b(0, .006, 0, .6, .006, .6, '#08090a'); for (const [a, c] of [[-.18, '#2a6ad0'], [-.04, '#17181a'], [.08, '#d8a22a'], [.19, '#17181a']]) H.curva([[a, .016, -.29], [a + .08, .03, -.1], [a - .06, .024, .1], [a + .02, .016, .29]], .016, c, 'liso', 10, 5); H.g(.62, .06, .06, .58, .03, .58, '#7c848c', 'mc_tecnico', .4, 0, .12);

  /* la pared de pantallas, en tres paños en arco; tapa la lámina antigua de la obra */
  const W = bjEn(K, 12, -14.78, 0);
  W.b(0, .9, -.02, 5.7, 2.28, .1, '#171b21', 'metal'); W.b(0, 3.18, .02, 5.8, .05, .2, '#2a3038', 'metal'); W.b(0, .84, .05, 5.8, .06, .24, '#2a3038', 'metal');
  const V = [['camaraS1', 'camaraS2', 'camaraS3', 'camaraS6', 'camaraS8'], ['camaraS10', 'camaraS11', 'mapa', 'camaraS12', 'estado'], ['camaraS8', 'camaraS6', 'camaraS10', 'camaraS1', 'camaraS2']];
  for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) {
    const g = i === 0 ? .26 : i === 4 ? -.26 : 0;
    bjPantallaPared(W, pant, V[j][i], (i - 2) * 1.1, 2.82 - j * .7, i === 0 || i === 4 ? .2 : .07, 1.02, .64, g);
  }
  for (let i = 0; i < 24; i++) W.b(-2.5 + i * .217, .95, .06, .1, .04, .012, ['#5fe08a', '#5fe08a', '#ffb04a', '#4db8ff'][(i * 7) % 4], 'luz');

  /* consola en arco: cinco tramos con su tablero inclinado, botones, pantallas y teclados */
  const cz = -10.95, R = 2.35;
  const pilotos = ['#ff5048', '#5fe08a', '#ffb04a', '#4db8ff', '#f2f2ee'];
  for (let i = -2; i <= 2; i++) {
    const t = i * .46, x = 12 + Math.sin(t) * R, z = cz - Math.cos(t) * R, S = bjEn(K, x, z, -t), a = 2 * (R - .05) * Math.tan(.23) + .02;
    S.b(0, 0, -.12, a, .08, .5, '#101216', 'metal'); S.b(0, .08, -.16, a, .68, .46, '#2b333d', 'metal'); S.b(0, .2, .075, a - .12, .42, .012, '#39424e', 'metal'); S.b(0, .66, .085, a - .12, .014, .006, '#4db8ff', 'luz');
    S.b(0, .76, .02, a + .03, .045, .84, '#c8ccd0', 'metal'); S.b(0, .752, .45, a + .03, .04, .05, '#17191c', 'liso');
    S.g(0, .88, -.27, a - .04, .03, .36, '#2a3038', 'metal', 0, .55);
    for (let k = 0; k < (gfx.low ? 6 : 12); k++) for (let j = 0; j < 3; j++) { const u = -a / 2 + .12 + k * (a - .24) / (gfx.low ? 5 : 11), d = j * .085; S.g(u, .985 - d * .52, -.35 + d * .85, .035, .016, .035, pilotos[(k * 3 + j * 5 + i + 10) % 5], (k + j * 2 + i + 9) % 4 ? 'liso' : 'luz', 0, .55); }
    if (i % 2 === 0) { S.b(0, .805, -.1, .24, .015, .16, '#17191c', 'liso'); S.b(0, .81, -.13, .04, .24, .03, '#17191c', 'metal'); S.g(0, 1.18, -.12, .56, .35, .025, '#101216', 'liso'); pant.pared(S, i ? (i < 0 ? 'mapa' : 'hoja') : 'estado', 0, 1.18, -.104, .53, .32); S.b(0, .805, .2, .44, .016, .16, '#17191c'); pap.tumbada(S, 'teclado', 0, .823, .2, .42, .14); S.bola(.32, .815, .22, .032, .018, .05, '#17191c', 'liso', 8); }
    else { for (let k = 0; k < 4; k++) { S.cil(-.3 + k * .2, .805, .1, .045, .04, .025, '#2a2e34', 12, 'metal'); S.b(-.3 + k * .2, .83, .08, .008, .004, .03, '#f2f2ee'); } S.b(-.2, .805, .28, .16, .025, .1, '#b0261e', 'metal'); S.cil(-.2, .83, .28, .035, .03, .02, '#ff5048', 12, 'luz'); S.tubo([.28, .805, .24], [.28, .97, .12], .008, '#17191c', 'metal', 5); S.bola(.28, .98, .11, .02, .03, .02, '#17191c', 'liso', 6); }
    if (i === -1) bjPila(S, pap, .32, .806, .24, 3, .3, 'folio1');
    if (i === 1) { bjTaza(S, .34, .806, .26, '#e8e2d6', 0); S.cil(.14, .806, .3, .09, .09, .012, '#e8e6e0', 12); S.aro(.14, .84, .3, .038, .022, '#c99a5a', 'liso', Math.PI / 2, 0, 12); }
    if (Math.abs(i) !== 1) S.sol(0, -.05, a, .9, 1.0);
  }
  for (const t of [-.52, 0, .52]) bjSilla(bjEn(K, 12 + Math.sin(t) * (R - .95), cz - Math.cos(t) * (R - .95), Math.PI - t), '#1f2833');
  K.solido(12, -13.2, 3.6, .9, 1);

  /* armarios de servidores a los lados de la pared de pantallas */
  [7.0, 7.9, 16.1, 17.0].forEach((x, i) => bjArmario(bjEn(K, x, -14.35, 0), i));
  const T = bjEn(K, 12, -14.5, 0);
  for (const s of [-1, 1]) { for (const u of [3.6, 5.4]) T.tubo([s * u, 2.55, 0], [s * u, 3.4, 0], .008, '#5a6066', 'metal', 4); T.b(s * 4.5, 2.56, .1, 1.9, .04, .34, '#6a7278', 'metal'); for (const [d, c] of [[-.1, '#2a6ad0'], [0, '#17181a'], [.08, '#d8a22a']]) T.curva([[s * 5.4, 2.62, .1 + d], [s * 4.2, 2.63, .14 + d], [s * 3.2, 2.66, .08 + d], [s * 2.9, 3.4, d]], .022, c, 'liso', 12, 5); }

  /* sismógrafo de tambor sobre su mesa, mirando a la sala */
  const M = bjEn(K, 8.1, -11.2, Math.PI / 2);
  for (const u of [-.55, .55]) for (const f of [-.3, .3]) M.tubo([u, 0, f], [u, .76, f], .025, '#3a4046', 'metal', 6);
  M.b(0, .76, 0, 1.3, .05, .74, '#5a3a22', 'mu_nogal'); M.b(0, .81, -.05, .92, .05, .46, '#2a2e34', 'metal');
  for (const u of [-.4, .4]) M.b(u, .86, -.08, .05, .2, .12, '#c9a24a', 'mc_oro');
  M.tubo([-.38, 1.0, -.08], [.38, 1.0, -.08], .012, '#c9a24a', 'mc_oro', 6); M.tubo([-.34, 1.0, -.08], [.34, 1.0, -.08], .128, '#e8e2cc', 'liso', bjSeg(24));
  for (const u of [-.36, .36]) M.tubo([u - .015, 1.0, -.08], [u + .015, 1.0, -.08], .14, '#c9a24a', 'mc_oro', 18);
  M.tubo([.2, .9, .2], [.16, 1.08, .1], .008, '#c9a24a', 'mc_oro', 5); M.tubo([.16, 1.08, .1], [.02, 1.05, .05], .005, '#c8ccd0', 'metal', 4); M.bola(.02, 1.048, .05, .008, .008, .008, '#b02a26', 'luz', 5);
  M.g(.02, .93, .12, .6, .006, .24, '#f2eedc', 'liso', 0, .5); pap.pared(M, 'sismo', .02, .815, .12, .58, .2, -1.05);
  pap.pared(M, 'sismo', 0, 1.0, .052, .62, .15);
  for (let i = 0; i < 3; i++) { M.cil(.54, .81 + i * .012, -.2 + i * .18, .03, .025, .03, '#17191c', 10); }
  M.sol(0, 0, 1.3, .74, 1.1);
  const S2 = bjEn(K, 8.1, -11.2, Math.PI / 2); pap.pared(S2, 'r_control', -.2, 2.2, -1.93, 1.3, .36);
  // la aguja que escribe
  const aguja = new THREE.Mesh(new THREE.BoxGeometry(.012, .012, .03), new THREE.MeshBasicMaterial({ color: 0xc02a22 }));
  aguja.position.set(8.155, 1.0, -11.2); K.suelto(8.1, -11.2, aguja);
  let t = 0, golpe = 0;
  BJ.vivos.push(dt => { t += dt; golpe = Math.max(0, golpe - dt * .6); aguja.position.y = 1.0 + Math.sin(t * 23) * (.006 + golpe * .06) * Math.sin(t * 3.1); });
  BJ.usos.push({ x: 9.15, z: -11.2, r: .8, label: () => 'Golpear la mesa del sismógrafo', run: () => { golpe = 1; } });

  /* armario de llaves, cafetera de goteo, reloj y extintor */
  const L = bjEn(K, 17.83, -8.4, -Math.PI / 2);
  L.b(0, 1.2, .03, .8, .62, .06, '#8a9298', 'metal'); for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) { L.b(-.3 + i * .12, 1.68 - j * .18, .065, .012, .012, .02, '#17181a'); if ((i + j * 2) % 5) { L.aro(-.3 + i * .12, 1.645 - j * .18, .072, .018, .004, '#c9a24a', 'mc_oro'); L.b(-.3 + i * .12, 1.56 - j * .18, .072, .028, .055, .006, ['#c0392b', '#2a6ad0', '#2f9a5a'][(i + j) % 3]); } }
  pap.pared(bjEn(K, 6.17, -9.6, Math.PI / 2), 'reloj', 0, 2.5, .004, .36, .36); pap.pared(bjEn(K, 17.83, -11.4, -Math.PI / 2), 'plano', 0, 1.9, .004, 1.5, 1.05);
  const N = bjEn(K, 17.35, -12.6, -Math.PI / 2); N.b(0, 0, 0, 1.0, .9, .5, '#3a424c', 'metal'); N.b(0, .9, 0, 1.04, .03, .54, '#c8ccd0', 'metal'); N.b(-.2, .93, -.05, .22, .36, .24, '#17191c'); N.cil(-.2, .95, .1, .07, .07, .14, '#8a5a3a', 12, 'mc_roca'); bjTaza(N, .12, .93, .08, '#c0392b', 1); bjTaza(N, .28, .93, -.06, '#e8e2d6', 3); N.sol(0, 0, 1.0, .5, 1);

  // focos empotrados
  for (const [x, z] of [[9, -8], [12, -8], [15, -8], [9, -11], [15, -11], [12, -10.6]]) { const F = bjEn(K, x, z, 0); F.cil(0, 3.43, 0, .13, .13, .03, '#8a9298', 16, 'metal'); F.cil(0, 3.422, 0, .09, .09, .012, '#e4f2ff', 16, 'luz'); }
  bjLuces(focos, id, [[9, 2.6, -8.4, '#dcebff', 4.6, 6], [15, 2.6, -8.4, '#dcebff', 4.6, 6], [12, 2.6, -10.4, '#e4f0ff', 4.2, 5], [7.4, 3.0, -10.5, '#8cc8ff', 2.4, 3.5], [16.6, 3.0, -10.5, '#8cc8ff', 2.4, 3.5], [12, 1.9, -13.6, '#7fd8ff', 3, 4], [8, 2.5, -12.4, '#ffe0b0', 3, 4], [16.4, 2.5, -12.4, '#9fc8ff', 3, 4]]);
}

export { bjControl };
