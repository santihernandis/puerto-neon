/* S4 · Dirección de Depósitos: artesonado, boiserie, alfombra, la mesa del director con los planos del túnel,
   la biblioteca, la caja fuerte, los cuadros y la escala de la trampilla. La sorpresa: el globo terráqueo. */
import { toast } from '../../nucleo/eventos.js';
import { gfx } from '../../motor/gfx.js';
import { Snd } from '../../motor/audio.js';
import { BJ, bjEn, bjLuces, bjPlano, bjSeg, bjZocalo } from './bajo_comun.js';
import { bjAbrigo, bjPila, bjPlanta } from './bajo_muebles.js';
import { bjBiblioteca, bjCaja, bjCuadro, bjGlobo, bjMesaDirector, bjSillon, bjSofa } from './bajo_nobles.js';

function bjDireccion(K, focos, pap) {
  const id = 's_direccion';
  // alfombra anudada sobre el parqué
  const A = K.OB.lote(id, 'mc_alfombra'); A.quad([-14.4, .012, -3.1], [-14.4, .012, 1.3], [-8.6, .012, 1.3], [-8.6, .012, -3.1], [[0, 0], [0, 1], [1, 1], [1, 0]], '#ffffff');
  bjPlano(K, id, 'mc_arteson', -16.85, -6.15, -5.85, 3.85, 3.26, 1.35, '#cdb894', true);
  for (let i = 1; i < 4; i++) bjEn(K, -16.85 + i * 2.675, -1, 0).b(0, 3.16, 0, .16, .12, 9.7, '#5a3a24', 'mu_nogal');
  for (let j = 1; j < 3; j++) bjEn(K, -11.5, -5.85 + j * 3.233, 0).b(0, 3.2, 0, 10.7, .08, .14, '#5a3a24', 'mu_nogal');
  // boiserie de nogal y damasco verde hasta la cornisa
  bjZocalo(K, id, 0, .12, .05, '#3a2416', 'mu_nogal'); bjZocalo(K, id, .12, 1.05, .022, '#7a5030', 'mu_nogal'); bjZocalo(K, id, 1.05, 1.12, .055, '#8a5c38', 'mu_nogal');
  bjZocalo(K, id, 1.12, 3.0, .012, '#3e6a54', 'mu_terciopelo'); bjZocalo(K, id, 3.0, 3.06, .03, '#c9a24a', 'mc_oro'); bjZocalo(K, id, 3.06, 3.16, .07, '#d8ccb0', 'mc_cemento'); bjZocalo(K, id, 3.16, 3.26, .13, '#e4d8bc', 'mc_cemento');
  for (const z of [-4.4, -2.6, 1.0, 2.6]) for (const [x, a] of [[-6.17, -Math.PI / 2], [-16.83, Math.PI / 2]]) { const P = bjEn(K, x, z, a); P.b(0, .3, .016, 1.0, .03, .012, '#a8774c', 'mu_nogal'); P.b(0, .84, .016, 1.0, .03, .012, '#a8774c', 'mu_nogal'); for (const s of [-1, 1]) P.b(s * .5, .3, .016, .03, .57, .012, '#a8774c', 'mu_nogal'); }

  bjMesaDirector(bjEn(K, -11.5, -1.2, 0), pap);
  bjSillon(bjEn(K, -11.5, -2.55, 0), '#5a1e24', true);
  for (const x of [-12.45, -10.55]) bjSillon(bjEn(K, x, .35, Math.PI + (x < -11.5 ? .2 : -.2)), '#6a3a22', false);
  // biblioteca a los dos lados de la puerta de climatización, y en la pared oeste
  bjBiblioteca(bjEn(K, -14.55, -5.62, 0), pap, 3.6, 'lomos'); bjBiblioteca(bjEn(K, -8.5, -5.62, 0), pap, 3.0, 'lomos2');
  bjBiblioteca(bjEn(K, -16.6, -.9, Math.PI / 2), pap, 3.0, 'lomos');
  bjCaja(bjEn(K, -14.65, -3.5, Math.PI / 2), pap);

  // cuadros con su luz en la pared norte, sobre el chéster
  bjCuadro(bjEn(K, -13.0, 3.83, Math.PI), pap, 'retrato', 0, 2.15, .85, 1.0);
  bjCuadro(bjEn(K, -11.0, 3.83, Math.PI), pap, 'paisaje', 0, 2.1, 1.55, 1.05);
  bjCuadro(bjEn(K, -9.0, 3.83, Math.PI), pap, 'bodegon', 0, 2.15, 1.0, .8);
  bjSofa(bjEn(K, -11.0, 3.28, Math.PI));
  const M = bjEn(K, -11.0, 2.1, 0);
  for (const u of [-.52, .52]) for (const f of [-.24, .24]) M.cil(u, 0, f, .025, .035, .4, '#4a2e1c', 8, 'mu_nogal');
  M.b(0, .4, 0, 1.25, .045, .64, '#6a4228', 'mu_nogal'); bjPila(M, pap, -.3, .445, 0, 3, .3, 'folio3');
  M.cil(.3, .445, 0, .16, .16, .012, '#c8ccd0', 18, 'metal'); M.torno(.26, .457, -.03, [[0, 0], [.07, 0], [.075, .09], [.04, .16], [.018, .19], [.02, .24], [0, .25]], '#c88a3a', 'mc_roca', 14); for (const u of [.38, .34]) M.torno(u, .457, u > .36 ? .06 : .09, [[0, 0], [.03, 0], [.034, .07], [0, .07]], '#eaf8ff', 'mc_roca', 10); M.sol(0, 0, 1.25, .64, .45);

  // reloj de pie
  const R = bjEn(K, -6.45, -4.8, -Math.PI / 2);
  R.b(0, 0, 0, .52, .3, .34, '#4a2a18', 'mu_nogal'); R.b(0, .3, 0, .38, 1.3, .26, '#5a341e', 'mu_nogal'); R.b(0, .5, .135, .22, .9, .012, '#cfe8f0', 'mc_vidrio'); R.tubo([0, 1.45, .12], [.02, .8, .12], .008, '#c9a24a', 'mc_oro', 6); R.bola(.02, .78, .12, .06, .06, .012, '#c9a24a', 'mc_oro', 12);
  R.b(0, 1.6, 0, .5, .48, .32, '#4a2a18', 'mu_nogal'); R.aro(0, 1.84, .165, .17, .016, '#c9a24a', 'mc_oro'); pap.pared(R, 'reloj', 0, 1.84, .175, .3, .3); R.cil(0, 2.08, 0, .28, .06, .14, '#4a2a18', 4, 'mu_nogal'); R.bola(0, 2.27, 0, .04, .05, .04, '#c9a24a', 'mc_oro', 8); R.sol(0, 0, .52, .34, 2.2);

  // escala de la trampilla de 1819
  const E = bjEn(K, -16.35, 2.2, Math.PI / 2);
  for (const s of [-1, 1]) E.tubo([s * .27, 0, .22], [s * .27, 3.2, -.3], .035, '#6a4a2a', 'mu_nogal', 8);
  for (let y = .3; y < 3.05; y += .3) E.b(0, y, .22 - y * .1625, .54, .035, .09, '#8a6238', 'mu_nogal');
  E.b(0, 3.19, -.1, .9, .05, .8, '#3a2416', 'mu_nogal'); E.b(0, 3.17, -.1, .76, .02, .66, '#0c0a08'); E.g(0, 2.99, .35, .76, .04, .5, '#5a3a22', 'mu_nogal', 0, .7); E.aro(.18, 2.9, .46, .05, .009, '#8a9096', 'metal'); E.sol(0, 0, .7, .7, .9);
  pap.pared(bjEn(K, -16.83, 3.2, Math.PI / 2), 'r_trampilla', 0, 2.3, 0, 1.1, .3);
  pap.pared(bjEn(K, -6.17, -1, -Math.PI / 2), 'r_direccion', 0, 2.72, .004, 1.5, .4);

  // perchero, plantas y paragüero
  const H = bjEn(K, -6.55, 1.2, -Math.PI / 2);
  H.cil(0, 0, 0, .2, .2, .03, '#2a1c12', 14, 'mu_nogal'); H.cil(0, .03, 0, .022, .022, 1.76, '#5a3a22', 8, 'mu_nogal'); bjAbrigo(H, 0, 1.82, -.02, '#23262e', '#d8c8a0'); H.cil(0, 1.8, 0, .2, .2, .012, '#2a2220', 16); H.cil(0, 1.81, 0, .11, .1, .1, '#2a2220', 14); H.sol(0, 0, .5, .5, 1.8);
  bjPlanta(bjEn(K, -6.55, 3.25, 0), 0, 0, 1.3); bjPlanta(bjEn(K, -16.3, -3.6, 0), 0, 0, 1.0);

  // lámpara colgante sobre la mesa
  const L = bjEn(K, -11.5, -1.2, 0);
  L.tubo([0, 3.2, 0], [0, 2.62, 0], .012, '#c9a24a', 'mc_oro', 6); L.bola(0, 2.6, 0, .07, .09, .07, '#c9a24a', 'mc_oro', 12);
  for (let i = 0; i < 6; i++) { const t = i * Math.PI / 3, x = Math.sin(t), z = Math.cos(t); L.curva([[0, 2.58, 0], [x * .2, 2.46, z * .2], [x * .38, 2.54, z * .38]], .011, '#c9a24a', 'mc_oro', bjSeg(10), 5); L.cil(x * .38, 2.54, z * .38, .045, .045, .012, '#c9a24a', 10, 'mc_oro'); L.cil(x * .38, 2.55, z * .38, .013, .013, .09, '#f2eee4', 8); L.bola(x * .38, 2.67, z * .38, .022, .04, .022, '#ffe2a0', 'luz', 8); if (!gfx.low) L.bola(x * .2, 2.4, z * .2, .02, .032, .02, '#eaf8ff', 'mc_roca', 6); }

  // el globo terráqueo que se abre
  const g = bjGlobo(K, -7.4, 3.0);
  let abre = 0, meta = 0;
  BJ.vivos.push(dt => { abre += Math.sign(meta - abre) * Math.min(Math.abs(meta - abre), dt * 1.2); g.rotation.x = -abre * 2; });
  BJ.usos.push({ x: -7.4, z: 2.35, r: .9, label: () => meta ? 'Cerrar el globo' : 'Girar el globo terráqueo', run: () => { meta = meta ? 0 : 1; Snd.metro('pago'); toast(meta ? 'Se abre por el ecuador: dentro, una botella, dos copas\ny una foto de una señora que sonríe junto a la puerta redonda.' : 'Cerrado. El mundo vuelve a estar entero.', 4.5); } });

  bjLuces(focos, id, [[-11.5, 2.4, -1.2, '#ffdfae', 6.5, 6], [-14.6, 2.6, -3.0, '#ffd8a0', 3, 5], [-8.4, 2.6, -3.6, '#ffd8a0', 3, 5], [-11, 2.7, 2.7, '#ffe8c4', 4.5, 4.5], [-15.2, 2.5, .6, '#ffd8a0', 3, 5], [-7.6, 2.5, .4, '#ffd8a0', 2.5, 5], [-7.6, 2.2, 2.2, '#ffe0b0', 2, 3.5], [-10.5, 1.2, -1.5, '#a8f0b0', .8, 2]]);
}

export { bjDireccion };
