/* Sala 5, Renacimiento: logia florentina. Azul profundo entre pilastras de piedra serena, arcos de medio punto,
   artesonado claro con rosetones dorados, pavimento de barro y pórfido, y una esfera armilar. */
import { toast } from '../../nucleo/eventos.js';
import { gfx } from '../../motor/gfx.js';
import { Snd } from '../../motor/audio.js';
import { patMueble } from '../banco/patio_piezas.js';
import { mbAnima, mbUso } from './alas_usos.js';
import { mbArquivolta, mbArtesonado, mbCorrida, mbHueco, mbMuros, mbPilastra, mbRecuadro, mbReparte } from './alas_piezas.js';
import { mbCamara, mbCartelaSala, mbExtintor, mbRejilla, mbSalida, mbSilla, mbSonda } from './alas_museo.js';

const MB_SERENA = '#8c9493', MB_SERENA_CL = '#a9b0ac', MB_ESTUCO = '#e9e0c9';

function mbPortadaClasica(K, m, q) {
  const M = m.M, r = q.w / 2 - .15, spring = q.h - r;
  const pts = mbHueco(K, m, q, 'medio', r, '#7d8890', 'mb_piedra');
  mbArquivolta(m, q, pts, .13, .1, MB_SERENA_CL, 'mb_piedra', .02);
  mbArquivolta(m, q, pts, .06, .14, MB_SERENA, 'mb_piedra', .1);
  for (const s of [-1, 1]) {
    mbPilastra(m, q.u + s * (q.w / 2 + .2), spring + .1, .26, MB_SERENA, 'mb_piedra', { saliente: .1, cap: MB_SERENA_CL });
    // medallón en la enjuta
    const u = q.u + s * (q.w / 2 - .12);
    M.eje(u, q.h - .08, .03, .2, .05, MB_SERENA_CL, 'mb_piedra', 14, { rx: Math.PI / 2 }).aro(u, q.h - .08, .06, .17, .022, '#c9a24a', 'mu_oro', undefined, 14).bola(u, q.h - .08, .06, .08, .08, .05, '#c9a24a', 'mu_oro', 8);
  }
  M.b(q.u, q.h - .2, .09, .2, .36, .18, MB_SERENA_CL, 'mb_piedra', .03).rombo(q.u, q.h - .02, .2, .07, .12, .04, '#c9a24a', 'mu_oro');
}

// esfera armilar sobre pedestal: gira cuando se la empuja
function mbEsfera(K, x, z) {
  const M = patMueble(K, x, z, 0), P = 'mb_piedra';
  M.b(0, 0, 0, .66, .12, .66, MB_SERENA, P, .02).torno(0, .12, 0, [[0, 0], [.26, 0], [.27, .06], [.14, .14], [.12, .4], [.19, .62], [.15, .74], [.24, .82], [.27, .9], [0, .9]], '#ded5c0', P, 14);
  M.torno(0, 1.02, 0, [[0, 0], [.13, 0], [.14, .02], [.05, .05], [.03, .2], [0, .2]], '#b99440', 'mu_oro', 12);
  M.solido(.7, .7, 1.7);
  const g = new THREE.Group(); g.position.set(x, 1.55, z); K.suelto(x, z, g);
  const oro = K.OB.mats.mu_oro, aro = (r, rx, rz, col) => { const q = new THREE.TorusGeometry(r, .012, 4, gfx.low ? 18 : 32), n = q.attributes.position.count, c = new THREE.Color(col).convertSRGBToLinear(), a = []; for (let i = 0; i < n; i++) a.push(c.r, c.g, c.b); q.setAttribute('color', new THREE.Float32BufferAttribute(a, 3)); const o = new THREE.Mesh(q, oro); o.rotation.set(rx, 0, rz); g.add(o); return o; };
  aro(.31, 0, 0, '#d9b45a'); aro(.31, Math.PI / 2, 0, '#b99440'); aro(.31, 0, Math.PI / 2, '#d9b45a'); aro(.3, Math.PI / 2, .41, '#8f6a24'); aro(.17, Math.PI / 2, -.5, '#e6c56c');
  const eje = new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, .74, 6), new THREE.MeshLambertMaterial({ color: 0x8a7040 })); eje.rotation.z = .41;
  const tierra = new THREE.Mesh(new THREE.SphereGeometry(.07, 14, 10), new THREE.MeshLambertMaterial({ color: 0x35608a })); g.add(eje, tierra);
  let v = 0;
  mbUso(x + .9, z + .7, 1.3, () => 'Hacer girar la esfera armilar', () => { v = 5; Snd.nota(1320, .5, 'sine', .05); Snd.nota(1760, .7, 'sine', .04, .2); toast('Los anillos giran con la Tierra quieta en el centro, como se pensaba cuando se pintó esta sala.', 4.5); });
  mbAnima(dt => { if (v < .01) return; g.rotation.y += v * dt; v *= Math.exp(-dt * .55); }, () => { v = 0; });
}

// banco de nogal con patas de garra y asiento capitoné azul
function mbBancoNogal(K, x, z, largo, a) {
  const M = patMueble(K, x, z, a), N = 'mb_madera', C = '#5a3620';
  for (const s of [-1, 1]) for (const v of [-.26, .26]) M.torno(s * (largo / 2 - .14), 0, v, [[0, 0], [.07, 0], [.062, .045], [.028, .07], [.045, .16], [.062, .27], [.038, .33], [0, .33]], C, N, 8);
  M.b(0, .31, 0, largo, .12, .7, C, N, .02).b(0, .355, .355, largo - .3, .04, .015, '#c9a24a', 'mu_oro', .004).b(0, .355, -.355, largo - .3, .04, .015, '#c9a24a', 'mu_oro', .004);
  M.cojin(0, .415, 0, largo - .04, .13, .68, '#2f4a70', 'mb_tela', 14);
  for (let i = 0; i < 9; i++) for (const v of [-.14, .14]) M.rombo((i - 4) * (largo - .3) / 8, .542, v, .016, .008, .016, '#c9a24a', 'mu_oro');
  M.solido(largo, .72, .56);
}

function mbRenacimiento(K) {
  const muros = mbMuros(K, 'renacimiento'), [n, s, o, e] = muros;
  // basamento de piedra serena con tableros
  mbCorrida(K, muros, [[.05, 0], [.08, .02], [.08, .14], [.04, .18], [.022, .2], [.022, 1.0], [.05, 1.03], [.05, 1.07], [.09, 1.11], [.09, 1.17], [.01, 1.2]], MB_SERENA, 'mb_piedra');
  mbReparte(muros, 1.5, (m, u, w) => {
    mbRecuadro(K, m, u, .6, w - .28, .58, [[0, .022], [.025, .048], [.055, .03], [.075, .03]], MB_SERENA_CL, 'mb_piedra');
    m.M.rombo(u, .6, .028, Math.min(.4, w * .25), .13, .012, '#6c3a44', 'mb_piedra');
  });
  // pilastras y entablamento con dentículos
  for (const [m, us] of [[n, [-4.3, -2.7, 2.7, 4.3]], [s, [-4.3, -2.2, 2.2, 4.3]], [o, [-3.7, -1.9, 1.9, 3.7]], [e, [-3.0, 3.0, 4.2]]]) for (const u of us) mbPilastra(m, u, 4.5, .34, MB_SERENA, 'mb_piedra', { cap: MB_SERENA_CL });
  mbCorrida(K, muros, [[.1, 4.5], [.12, 4.53], [.12, 4.68], [.08, 4.7], [.08, 4.9], [.13, 4.93], [.13, 4.96], [.2, 5.02], [.2, 5.1], [.26, 5.14]], [MB_SERENA_CL, MB_SERENA_CL, MB_SERENA, MB_ESTUCO, MB_SERENA, '#c9a24a', MB_ESTUCO, MB_ESTUCO, MB_SERENA_CL], 'mb_piedra', true);
  if (!gfx.low) for (const m of muros) for (let i = 0, k = Math.floor(m.largo / .5); i < k; i++) m.M.c((i + .5 - k / 2) * .5, 4.93, .14, .12, .08, .07, MB_ESTUCO, 'mb_piedra');
  mbArtesonado(K, 'renacimiento', 4, 4, { prof: .36, viga: .09, k: 'mb_piedra', col: ['#e4dac2', '#c9a24a', '#d8ceb4', '#c9a24a', '#e4dac2'], fondo: '#3a5078',
    cada: (M, w, d, y) => { M.aro(0, y - .02, 0, .24, .03, '#c9a24a', 'mu_oro', { rx: Math.PI / 2 }, 12).bola(0, y - .04, 0, .09, .07, .09, '#e0bd62', 'mu_oro', 8); for (let i = 0; i < 6; i++) M.rombo(Math.sin(i * 1.047) * .15, y - .015, Math.cos(i * 1.047) * .15, .05, .02, .09, '#c9a24a', 'mu_oro', { ry: i * 1.047 }); } });
  for (const m of muros) for (const q of m.huecos) mbPortadaClasica(K, m, q);
  // linternas colgadas y luz de tarde
  for (const x of [-13, -8]) { const M = patMueble(K, x, 7, 0); M.cil(0, 4.45, 0, .008, .7, '#8a7038', 'mu_oro', 5).torno(0, 4.02, 0, [[0, 0], [.05, .02], [.13, .08], [0, .08]], '#b99440', 'mu_oro', 8).torno(0, 4.1, 0, [[.12, 0], [.15, .12], [.12, .28]], '#ffe7b0', 'luz', 8).torno(0, 4.38, 0, [[.16, 0], [.05, .08], [0, .14]], '#b99440', 'mu_oro', 8); K.foco(x, 4.1, 7, '#ffe2b0', 9, { al: 8 }); }
  K.foco(-10.5, 4.9, 4.2, '#fff2d8', 6, { al: 7 });
  mbBancoNogal(K, -10.5, 7.0, 2.4, 0);
  mbEsfera(K, -14.6, 3.5);
  // jarrones de loza sobre columnillas, a los lados de la Anunciación
  for (const [u, col] of [[-2.75, '#2f5c8c'], [2.75, '#8c5a2c']]) { const M = o.M; M.b(u, 0, .3, .34, .9, .34, '#c9c0aa', 'mb_piedra', .02).b(u, .9, .3, .42, .06, .42, MB_SERENA_CL, 'mb_piedra', .012).torno(u, .96, .3, [[0, 0], [.08, 0], [.1, .03], [.17, .16], [.15, .3], [.07, .38], [.065, .46], [.1, .5], [0, .5]], col, 'liso', 14).aro(u, 1.19, .3, .165, .014, '#d9b45a', 'mu_oro', { rx: Math.PI / 2 }, 12); M.solido(.42, .42, 1.4, u, .3); }
  mbRejilla(o, -4.3, .4, .55, .4); mbRejilla(s, 3.4, .4, .55, .4); mbSonda(K, s, -3.3, 2.1); mbExtintor(K, s, 4.85);
  mbSalida(K, e, e.huecos[0].u - 2.3, 3.4); mbCartelaSala(K, n, 4, n.huecos[0].u + 2.1);
  mbSilla(K, -5.8, 11.2, Math.PI * 1.25); mbCamara(K, -15.6, 4.45, 11.6, 2.4);
}

export { mbRenacimiento };
