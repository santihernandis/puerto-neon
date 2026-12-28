/* S2 · Tesoro del Delfín: la sala de las joyas. Vasos de cristal de roca y piedras duras con guarniciones de oro,
   cada pieza distinta, en vitrinas de vidrio con luz propia sobre terciopelo. La última esconde el falso fondo. */
import { gfx } from '../../motor/gfx.js';
import { BJ, bjEn, bjLuces, bjPlano, bjZocalo } from './bajo_comun.js';
import { bjDestellos, creaBrillos } from './bajo_brillo.js';
import { bjTapiz } from './bajo_tapiz.js';
import { bjBrillos, bjVaso } from './bajo_joyas.js';

/* vitrina exenta: basamento de ébano, grada de terciopelo, seis paños de vidrio, montantes de bronce dorado y cabeza con luz */
function vitrinaD(K, pap, x, z, a, w, cartela) {
  const S = bjEn(K, x, z, a), oro = '#d2a948', e = '#2a1c14', H = 1.02;
  S.b(0, 0, 0, w + .08, .1, w + .08, '#0e0a08'); S.b(0, .1, 0, w - .08, .66, w - .08, e, 'mu_nogal');
  for (const s of [-1, 1]) { S.b(s * (w / 2 - .05), .1, w / 2 - .05, .06, .66, .06, oro, 'mc_orot'); S.b(s * (w / 2 - .05), .1, -w / 2 + .05, .06, .66, .06, oro, 'mc_orot'); }
  S.b(0, .76, 0, w + .02, .05, w + .02, e, 'mu_nogal'); S.b(0, .81, 0, w + .06, .02, w + .06, oro, 'mc_orot'); S.b(0, .83, 0, w, .05, w, e, 'mu_nogal');
  S.b(0, .88, 0, w - .06, .03, w - .06, '#3a0d20', 'mu_terciopelo');
  // la mancha de luz del foco sobre el terciopelo
  const h = w / 2 - .05, P = (u, f) => { const q = S.p(u, f); return [q[0], .911, q[1]]; };
  K.OB.lote(S.id, 'mc_charco').quad(P(-h, h), P(h, h), P(h, -h), P(-h, -h), [[0, 0], [1, 0], [1, 1], [0, 1]], '#ffffff');
  for (const u of [-w / 2 + .02, w / 2 - .02]) for (const f of [-w / 2 + .02, w / 2 - .02]) S.b(u, .88, f, .018, H, .018, oro, 'mc_orot');
  for (const s of [-1, 1]) { S.b(0, .9, s * (w / 2 - .02), w - .05, H - .03, .004, '#d8f0f8', 'mc_vidrio'); S.b(s * (w / 2 - .02), .9, 0, .004, H - .03, w - .05, '#d8f0f8', 'mc_vidrio'); }
  const t = .88 + H;
  S.b(0, t, 0, w + .03, .03, w + .03, oro, 'mc_orot'); S.b(0, t + .03, 0, w - .02, .09, w - .02, e, 'mu_nogal'); S.b(0, t + .12, 0, w - .14, .03, w - .14, oro, 'mc_orot');
  S.cil(0, t - .012, 0, w * .22, w * .22, .012, '#fffaf0', 16, 'luz'); S.aro(0, t - .01, 0, w * .18, .012, oro, 'mc_orot', Math.PI / 2, 0, 16);
  // galón de luz al pie, para que el terciopelo recoja el brillo
  if (!gfx.low) for (const s of [-1, 1]) { S.b(0, .912, s * (w / 2 - .07), w - .16, .006, .012, '#ffe4a8', 'luz'); S.b(s * (w / 2 - .07), .912, 0, .012, .006, w - .16, '#ffe4a8', 'luz'); }
  pap.pared(S, cartela, 0, .52, w / 2 - .036, .36, .145);
  S.sol(0, 0, w + .1, w + .1, 1.3);
  return S;
}

function bjDelfin(K, focos, pap) {
  const id = 's_delfin';
  creaBrillos(K.OB.mats); bjBrillos.length = 0;
  if (!K.OB.mats.mc_charco) K.OB.mats.mc_charco = new THREE.MeshBasicMaterial({ vertexColors: true, map: K.tex('mc_charco', 256, 256, g => {
    const d = g.createRadialGradient(128, 128, 8, 128, 128, 175); d.addColorStop(0, '#c2466a'); d.addColorStop(.35, '#80203f'); d.addColorStop(1, '#23060f'); g.fillStyle = d; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 1800; i++) { g.fillStyle = i % 2 ? 'rgba(0,0,0,.14)' : 'rgba(255,190,200,.09)'; g.fillRect((i * 97) % 256, (i * 57 + (i / 7 | 0)) % 256, 2, 2); }
  }) });
  bjPlano(K, id, 'mc_damero', -17.85, -6.15, 6.15, 15.85, .008, 1.3, '#ffffff');
  bjPlano(K, id, 'mc_arteson', -17.85, -6.15, 6.15, 15.85, 4.5, 1.6, '#4c3426', true);
  for (let i = 1; i < 7; i++) { const x = -17.85 + i * 1.671; bjEn(K, x, 11, 0).b(0, 4.36, 0, .14, .14, 9.7, '#241810', 'mu_nogal'); }
  for (let j = 1; j < 6; j++) bjEn(K, -12, 6.15 + j * 1.617, 0).b(0, 4.4, 0, 11.7, .1, .12, '#241810', 'mu_nogal');
  // paredes enteladas en azul noche, con junquillos dorados
  bjZocalo(K, id, 0, .18, .05, '#171310', 'liso'); bjZocalo(K, id, .18, .9, .03, '#4a2e1c', 'mu_nogal'); bjZocalo(K, id, .9, .95, .05, '#d8aa40', 'mc_orot');
  bjZocalo(K, id, .95, 3.5, .015, '#2c3c70', 'mu_terciopelo'); bjZocalo(K, id, 3.5, 3.56, .05, '#d8aa40', 'mc_orot'); bjZocalo(K, id, 3.56, 4.25, .02, '#2a1c14', 'mu_nogal'); bjZocalo(K, id, 4.25, 4.45, .14, '#c2a060', 'mc_oro');

  const V = [[-12, 11.2, 0, 1.2, 'c_copa', 'copa'], [-9.2, 13.8, Math.PI, .96, 'c_jarro', 'jarro'], [-14.8, 13.8, Math.PI, .96, 'c_nave', 'nave'], [-9.2, 8.2, 0, .96, 'c_salero', 'salero'], [-14.8, 8.2, 0, .96, 'c_bernegal', 'bernegal'], [-16.3, 11.2, Math.PI / 2, .96, 'c_cofre', 'cofre']];
  V.forEach(([x, z, a, w, c, tipo]) => bjVaso(vitrinaD(K, pap, x, z, a, w, c), tipo, w));
  // hornacinas de la pared norte y sur con más piezas
  for (const [x, z, a, t] of [[-8.4, 15.66, Math.PI, 'frasco'], [-15.6, 15.66, Math.PI, 'taza'], [-9.0, 6.34, 0, 'aguamanil'], [-13.0, 6.34, 0, 'copa2']]) {
    const S = bjEn(K, x, z, a);
    S.b(0, 1.12, 0, .84, .06, .3, '#d8aa40', 'mc_orot'); S.b(0, 1.18, -.11, .72, .92, .02, '#3a0d20', 'mu_terciopelo');
    for (const s of [-1, 1]) { S.b(s * .39, 1.18, -.02, .06, .92, .2, '#d8aa40', 'mc_orot'); S.b(s * .37, 1.18, .12, .012, .92, .012, '#d8aa40', 'mc_orot'); }
    S.b(0, 2.1, 0, .84, .09, .3, '#d8aa40', 'mc_orot'); S.b(0, 2.09, .03, .62, .01, .16, '#fff4d6', 'luz'); S.b(0, 1.2, .13, .74, .89, .004, '#d8f0f8', 'mc_vidrio');
    bjVaso(S, t, .8, 1.18);
    S.b(0, .99, .03, .36, .12, .04, '#241810', 'mu_nogal');
  }
  bjTapiz(K);
  pap.pared(bjEn(K, -6.17, 11, -Math.PI / 2), 'r_delfin', 0, 3.34, .03, 1.1, .3);
  // banco capitoné
  const B = bjEn(K, -12, 7.3, 0);
  for (const u of [-1.05, 1.05]) for (const f of [-.27, .27]) B.cil(u, 0, f, .025, .045, .3, '#c9a24a', 8, 'mc_oro');
  B.b(0, .29, 0, 2.3, .1, .7, '#3a2416', 'mu_nogal'); B.b(0, .39, 0, 2.24, .07, .64, '#7c2230', 'mu_terciopelo');
  for (let i = 0; i < 9; i++) for (const f of [-.16, .16]) B.bola(-.96 + i * .24, .45, f, .12, .045, .16, '#86263a', 'mu_terciopelo', 8);
  B.sol(0, 0, 2.3, .72, .46);
  // vitrina del falso fondo: vacía a la vista, con su panel trasero
  const Q = vitrinaD(K, pap, -16.5, 7.5, 0, .86, 'c_cofre');
  Q.b(0, .93, -.3, .72, .74, .03, '#4a2e1c', 'mu_nogal'); Q.aro(.24, 1.3, -.278, .035, .008, '#d8aa40', 'mc_orot'); Q.torno(-.05, .91, .05, [[0, 0], [.09, 0], [.02, .06], [.02, .2], [.1, .3], [.12, .4], [.11, .4], [0, .28]], '#e8f6ff', 'mc_roca', 16);
  const R = bjEn(K, -16.5, 6.2, 0); R.b(0, 1.5, 0, .5, .3, .02, '#3a3f44', 'metal'); for (let i = 0; i < 5; i++) R.b(0, 1.53 + i * .05, .015, .44, .018, .008, '#15171a', 'metal');
  // termohigrógrafo y cámara de datos sobre su peana: lo que mira quien cuida la sala
  const H = bjEn(K, -6.4, 14.9, -Math.PI / 2); H.b(0, 0, 0, .4, 1.0, .4, '#2a1c14', 'mu_nogal'); H.b(0, 1.0, 0, .34, .16, .22, '#3a3f44', 'metal'); H.cil(-.05, 1.16, 0, .07, .07, .14, '#efe9da', 12); H.b(.1, 1.16, 0, .08, .1, .1, '#26292c', 'metal'); H.tubo([.08, 1.24, .02], [-.05, 1.23, .09], .004, '#b02a26', 'liso', 4); H.sol(0, 0, .4, .4, 1.1);
  const k = gfx.low ? 1.1 : 1;
  bjDestellos(K, -12, 11, bjBrillos, BJ.vivos);
  // cada vitrina tiene su charco de luz; la sala queda en penumbra
  bjLuces(focos, id, [...V.map(([x, z]) => [x, 2.3, z, '#ffe6b4', 3.4 * k, 2.3]), [-12, 3.3, 14.8, '#ffd9a0', 4, 4.5], [-12, 3.0, 7.6, '#ffd9a0', 2.4, 4], [-7.5, 3.2, 11, '#ffe2b8', 2.6, 4.5], [-16.8, 2.6, 8.4, '#c8d8ff', 1.2, 3], [-12, 3.6, 11.2, '#b8c4ff', 1.4 * k, 8]]);
}

export { bjDelfin };
