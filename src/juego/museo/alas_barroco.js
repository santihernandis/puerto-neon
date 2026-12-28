/* Sala 8, Barroco español: damasco granate sobre zócalo de azulejo de Talavera, artesonado oscuro con piñas doradas,
   portada de piedra con frontón partido, barro con olambrillas, un bargueño y el brasero. */
import { toast } from '../../nucleo/eventos.js';
import { gfx } from '../../motor/gfx.js';
import { Snd } from '../../motor/audio.js';
import { patMueble } from '../banco/patio_piezas.js';
import { mbAnima, mbUso } from './alas_usos.js';
import { mbArtesonado, mbCorrida, mbHueco, mbMuros, mbPilastra } from './alas_piezas.js';
import { mbCamara, mbCartelaSala, mbExtintor, mbRejilla, mbSalida, mbSilla, mbSonda } from './alas_museo.js';

const MB_NOGAL_B = '#4a2c1a', MB_PIEDRA_B = '#c9bda4';

// paño de azulejo en todos los tramos, con la baldosa a su tamaño
function mbAzulejos(K, muros, y0, y1) {
  for (const m of muros) for (const [a, b] of m.tramos) {
    const [x, z] = m.pto((a + b) / 2, .2), P = (u, y) => { const [X, Z] = m.pto(u, .024); return [X, y, Z]; };
    K.lote(x, z, 'mb_azulejo').quad(P(a, y0), P(b, y0), P(b, y1), P(a, y1), [[a / .6, 0], [b / .6, 0], [b / .6, (y1 - y0) / .6], [a / .6, (y1 - y0) / .6]], '#ffffff');
  }
}
function mbPortadaBarroca(K, m, q) {
  const M = m.M, H = q.h, P = 'mb_piedra';
  mbHueco(K, m, q, 'dintel', 0, '#8a7a66', P);
  for (const s of [-1, 1]) {
    const u = q.u + s * (q.w / 2 + .2);
    mbPilastra(m, u, H, .28, MB_PIEDRA_B, P, { saliente: .12 });
    // voluta del frontón partido
    M.c(q.u + s * (q.w / 4 + .25), H + .52, .1, q.w / 2 - .1, .11, .2, MB_PIEDRA_B, P, { rz: -s * .3 }).aro(q.u + s * .42, H + .46, .14, .11, .04, MB_PIEDRA_B, P, undefined, 12).aro(q.u + s * .42, H + .46, .14, .045, .025, '#a8997e', P, undefined, 8);
    M.torno(u, H + .42, .1, [[0, 0], [.09, 0], [.04, .08], [.1, .18], [.07, .3], [.02, .36], [0, .42]], MB_PIEDRA_B, P, 8);
  }
  M.b(q.u, H, .1, q.w + .86, .2, .2, MB_PIEDRA_B, P, .02).b(q.u, H + .2, .14, q.w + 1.0, .1, .28, '#d6ccb4', P, .02);
  M.torno(q.u, H + .42, .1, [[0, 0], [.12, 0], [.05, .1], [.14, .24], [.1, .36], [0, .38]], '#c9a24a', 'mu_oro', 10);
  for (let i = -3; i <= 3; i++) M.rombo(q.u + i * q.w / 7.4, H + .1, .21, .08, .07, .03, '#a8997e', P);
}
// bargueño sobre su pie de puente: un cajón se abre
function mbBargueno(K, x, z, a) {
  const M = patMueble(K, x, z, a), N = 'mb_madera', O = 'mu_oro';
  for (const s of [-1, 1]) { M.b(s * .46, 0, 0, .09, .06, .46, MB_NOGAL_B, N, .01).b(s * .46, .72, 0, .09, .05, .42, MB_NOGAL_B, N, .01); for (const v of [-.13, .13]) M.torno(s * .46, .06, v, [[0, 0], [.035, 0], [.022, .08], [.045, .2], [.02, .34], [.045, .48], [.022, .58], [.035, .66], [0, .66]], MB_NOGAL_B, N, 8); }
  M.tubo([[-.46, .12, 0], [-.2, .3, 0], [0, .42, 0], [.2, .3, 0], [.46, .12, 0]], .014, '#7a6a50', 'metal', 10, 5);
  M.b(0, .77, 0, 1.12, .62, .44, MB_NOGAL_B, N, .012).b(0, 1.39, 0, 1.16, .03, .47, '#5a3620', N, .008);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
    const u = (i - 1.5) * .265, y = .8 + j * .145, medio = (i === 1 || i === 2) && (j === 1 || j === 2); if (medio) continue;
    M.b(u, y, .222, .25, .13, .014, '#6a3e22', N, .004).c(u, y + .028, .23, .17, .074, .003, '#c9a24a', O).c(u, y + .04, .232, .14, .05, .003, '#7c2230').bola(u, y + .065, .243, .016, .016, .016, '#e0bd62', O, 6);
    for (const s of [-1, 1]) M.cil(u + s * .065, y + .025, .236, .006, .08, '#efe6cc', 'liso', 5);
  }
  M.b(0, .945, .225, .5, .27, .016, '#6a3e22', N, .004).aro(0, 1.08, .236, .08, .012, '#c9a24a', O, undefined, 14).rombo(0, 1.08, .236, .05, .06, .012, '#e0bd62', O);
  for (const s of [-1, 1]) M.b(s * .2, .945, .236, .03, .27, .014, '#c9a24a', O, .003);
  M.solido(1.2, .5, 1.45);
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = a; K.suelto(x, z, g);
  const caja = new THREE.Mesh(new THREE.BoxGeometry(.24, .1, .3), new THREE.MeshLambertMaterial({ color: 0x3a2010 })), papel = new THREE.Mesh(new THREE.BoxGeometry(.17, .006, .2), new THREE.MeshLambertMaterial({ color: 0xd8c89c }));
  caja.position.set(.397, .862, .06); papel.position.set(0, .052, .02); caja.add(papel); g.add(caja);
  let on = false, k = 0;
  mbUso(x + Math.sin(a) * .7, z + Math.cos(a) * .7, 1.1, () => on ? 'Cerrar el cajón secreto' : 'Tantear los cajones del bargueño', () => {
    on = !on; Snd.soplo(.18, .12, 500); Snd.nota(180, .08, 'square', .06, .15);
    if (on) toast('Un cajón cede sin tirador. Dentro, un billete: «El cordero no se mueve. Lo he mirado cuarenta noches. — El vigilante».', 6);
  });
  mbAnima(dt => { k += ((on ? 1 : 0) - k) * Math.min(1, dt * 5); caja.position.z = .06 + k * .26; }, () => { on = false; k = 0; caja.position.z = .06; });
}
function mbBrasero(K, x, z) {
  const M = patMueble(K, x, z, 0), L = '#b0703a';
  M.aro(0, .24, 0, .42, .05, MB_NOGAL_B, 'mb_madera', { rx: Math.PI / 2 }, 16); for (let i = 0; i < 4; i++) { const a = i * 1.571 + .785; M.torno(Math.sin(a) * .4, 0, Math.cos(a) * .4, [[0, 0], [.035, 0], [.05, .05], [.025, .12], [.04, .24], [0, .24]], MB_NOGAL_B, 'mb_madera', 8); }
  M.torno(0, .16, 0, [[0, 0], [.2, .01], [.34, .08], [.4, .15], [.43, .15], [.43, .17], [.36, .16]], L, 'metal', 18).cil(0, .27, 0, .3, .012, '#2a2422', 'liso', 14);
  for (let i = 0; i < 9; i++) M.rombo(Math.sin(i * 2.4) * .22 * (i / 9), .29, Math.cos(i * 2.4) * .22 * (i / 9), .05, .03, .04, i % 3 ? '#4a3a34' : '#8a4020', 'liso', { ry: i });
  M.solido(.9, .9, .4);
}
function mbBarroco(K) {
  const muros = mbMuros(K, 'barroco'), [n, s, o, e] = muros;
  mbCorrida(K, muros, [[.05, 0], [.05, .1], [.026, .12]], '#3a2214', 'mb_madera');
  mbAzulejos(K, muros, .12, 1.02);
  mbCorrida(K, muros, [[.026, 1.02], [.05, 1.04], [.05, 1.08], [.09, 1.12], [.09, 1.17], [0, 1.2]], ['#3a2214', MB_NOGAL_B, MB_NOGAL_B, '#6a4426', '#3a2214'], 'mb_madera');
  mbCorrida(K, muros, [[.0, 4.6], [.03, 4.62], [.03, 4.92], [.08, 4.95], [.08, 4.98], [.16, 5.06], [.16, 5.14]], [MB_NOGAL_B, '#5c1a1e', '#c9a24a', MB_NOGAL_B, '#c9a24a', '#3a2214'], 'mb_madera', true);
  if (!gfx.low) for (const m of muros) for (let i = 0, k = Math.floor(m.largo / .55); i < k; i++) { const u = (i + .5 - k / 2) * .55; m.M.rombo(u, 4.77, .04, .11, .11, .014, '#a57c2e', 'mu_oro').rombo(u, 4.77, .05, .045, .045, .02, '#e0bd62', 'mu_oro'); }
  mbArtesonado(K, 'barroco', 3, 3, { prof: .38, viga: .12, col: ['#3a2214', '#c9a24a', '#4a2c1a', '#2e1a0e', '#c9a24a'], fondo: '#35200f',
    cada: (M, w, d, y) => {
      for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; M.b(Math.sin(a) * .62, y - .09, Math.cos(a) * .62, .88, .09, .09, '#4a2c1a', 'mb_madera', .02, { ry: a }).b(Math.sin(a) * .57, y - .1, Math.cos(a) * .57, .76, .02, .025, '#c9a24a', 'mu_oro', .004, { ry: a }); }
      M.torno(0, y - .24, 0, [[0, 0], [.035, .03], [.02, .06], [.1, .13], [.12, .17], [.19, .22], [.22, .25]], '#c9a24a', 'mu_oro', 8);
    } });
  for (const q of e.huecos) mbPortadaBarroca(K, e, q);
  for (const [m, us] of [[o, [-2.6, 2.6]], [s, [-3.2, 3.2]]]) for (const u of us) mbPilastra(m, u, 4.6, .34, '#8a6a48', 'mb_madera', { cap: '#c9a24a', kc: 'mu_oro' });
  K.foco(-12, 4.9, -19, '#ffe6c2', 9, { al: 9 }); K.foco(-9, 4.4, -21.5, '#ffd9a8', 4, { al: 6 });
  // banco frailero: tablón de nogal con fiadores de hierro y cuero
  const B = patMueble(K, -12, -19, 0);
  for (const u of [-.86, .86]) { for (const v of [-.24, .24]) B.b(u + Math.sign(u) * .05, 0, v, .085, .4, .085, MB_NOGAL_B, 'mb_madera', .015, { rz: Math.sign(u) * .1, rx: -v * .25 }); }
  for (const s2 of [-1, 1]) B.tubo([[s2 * .88, .08, 0], [s2 * .5, .22, 0], [s2 * .2, .38, 0]], .012, '#2c2c2c', 'metal', 6, 5);
  B.b(0, .38, 0, 2.2, .085, .72, MB_NOGAL_B, 'mb_madera', .015).cojin(0, .455, 0, 2.08, .09, .62, '#7a4426', 'mb_tela', 16);
  for (let i = 0; i < 18; i++) for (const v of [-.29, .29]) B.rombo((i - 8.5) * .117, .49, v, .014, .014, .014, '#c9a24a', 'mu_oro');
  B.solido(2.2, .75, .55);
  mbBargueno(K, -16.35, -15.6, Math.PI / 2);
  mbBrasero(K, -15.6, -22.6);
  mbRejilla(o, -3.9, .34, .5, .4); mbRejilla(s, .2, 4.0, .9, .32);
  mbSonda(K, s, 2.0, 2.0); mbExtintor(K, n, 4.3); mbSalida(K, e, e.huecos[0].u + 2.3, 3.3); mbCartelaSala(K, e, 7, e.huecos[0].u - 2.25);
  mbSilla(K, -7.8, -14.8, Math.PI * 1.25); mbCamara(K, -16.6, 4.5, -23.6, .8);
}

export { mbBarroco };
