/* Sala 4, El Bosco y flamencos: gabinete de Flandes. Damasco verde, arrimadero de roble con pliegues de pergamino,
   arcos apuntados, techo de vigas, arañas de latón y suelo en damero. En un atril, la música del Infierno. */
import { toast } from '../../nucleo/eventos.js';
import { gfx, seeded } from '../../motor/gfx.js';
import { Snd } from '../../motor/audio.js';
import { patMueble } from '../banco/patio_piezas.js';
import { mbAnima, mbUso } from './alas_usos.js';
import { mbArquivolta, mbArtesonado, mbCorrida, mbHueco, mbMuros, mbReparte } from './alas_piezas.js';
import { mbCamara, mbCartelaSala, mbExtintor, mbRejilla, mbRotulo, mbSalida, mbSilla, mbSonda } from './alas_museo.js';

const MB_ROBLE = '#6e4a2a', MB_ROBLE_OSC = '#4a2f1a';

// araña de latón de bola y brazos en ese, como las de los cuadros de Flandes
function mbArana(K, x, z, y, tope) {
  const M = patMueble(K, x, z, 0), C = '#c9a24a', n = gfx.low ? 6 : 8;
  M.cil(0, y + .5, 0, .012, tope - y - .5, C, 'mu_oro', 6).torno(0, y - .22, 0, [[0, 0], [.03, .02], [.012, .06], [.1, .1], [.13, .18], [.1, .26], [.03, .3], [.025, .4], [.06, .45], [.025, .5], [.02, .7], [.05, .74], [0, .76]], C, 'mu_oro', 12).aro(0, tope - .03, 0, .06, .012, C, 'mu_oro', { rx: Math.PI / 2 }, 10);
  for (let i = 0; i < n; i++) {
    const a = i * Math.PI * 2 / n, s = Math.sin(a), c = Math.cos(a);
    M.tubo([[s * .08, y - .02, c * .08], [s * .22, y - .2, c * .22], [s * .42, y - .12, c * .42], [s * .52, y + .02, c * .52]], .011, C, 'mu_oro', 8, 4);
    M.torno(s * .52, y + .02, c * .52, [[0, 0], [.05, .025], [.012, .035], [.012, .05]], C, 'mu_oro', 8).cil(s * .52, y + .06, c * .52, .011, .11, '#efe6cc', 'liso', 5).bola(s * .52, y + .2, c * .52, .014, .032, .014, '#ffdf96', 'luz', 5);
  }
  K.foco(x, y + .1, z, '#ffcf8a', 3.5, { al: 5 });
}
// banco de roble con respaldo bajo calado y cojín rojo
function mbBancoRoble(K, x, z, largo, a) {
  const M = patMueble(K, x, z, a), N = 'mb_madera';
  for (const s of [-1, 1]) { M.b(s * (largo / 2 - .1), 0, 0, .09, .05, .72, MB_ROBLE_OSC, N, .012).b(s * (largo / 2 - .1), .05, 0, .07, .34, .5, MB_ROBLE, N, .02).bola(s * (largo / 2 - .1), .66, .3, .045, .055, .045, MB_ROBLE_OSC, N, 8).b(s * (largo / 2 - .1), .39, .3, .07, .24, .07, MB_ROBLE_OSC, N, .01).bola(s * (largo / 2 - .1), .66, -.3, .045, .055, .045, MB_ROBLE_OSC, N, 8).b(s * (largo / 2 - .1), .39, -.3, .07, .24, .07, MB_ROBLE_OSC, N, .01); }
  M.b(0, .38, 0, largo, .07, .7, MB_ROBLE, N, .016).b(0, .13, 0, largo - .2, .06, .07, MB_ROBLE_OSC, N, .012);
  for (let i = 0; i < 4; i++) M.cojin((i - 1.5) * (largo - .24) / 4, .44, 0, (largo - .24) / 4 - .008, .11, .6, '#7c2230', 'mb_tela', 10);
  for (let i = 0; i < 8; i++) M.rombo((i - 3.5) * (largo - .24) / 8, .46, .305, .014, .014, .01, '#d9b45a', 'mu_oro').rombo((i - 3.5) * (largo - .24) / 8, .46, -.305, .014, .014, .01, '#d9b45a', 'mu_oro');
  M.solido(largo, .72, .6);
}

function mbArrimaderoRoble(K, muros) {
  mbCorrida(K, muros, [[.03, 0], [.07, .02], [.07, .14], [.045, .17], [.03, .2]], MB_ROBLE_OSC, 'mb_madera');
  mbCorrida(K, muros, [[.022, .2], [.022, 1.06]], MB_ROBLE, 'mb_madera');
  mbCorrida(K, muros, [[.022, 1.06], [.05, 1.08], [.05, 1.12], [.085, 1.15], [.085, 1.19], [.02, 1.22], [0, 1.22]], [MB_ROBLE_OSC, MB_ROBLE, MB_ROBLE, MB_ROBLE, MB_ROBLE, MB_ROBLE_OSC], 'mb_madera');
  // pliegue de pergamino: cada entrepaño, tres nervios con sus puntas rizadas
  mbReparte(muros, .84, (m, u, w) => {
    const M = m.M;
    M.c(u - w / 2 + .03, .2, .034, .06, .86, .026, MB_ROBLE_OSC, 'mb_madera');
    for (let i = -1; i <= 1; i++) {
      const x = u + .012 + i * w * .2, h = i ? .58 : .66, y = .63 - h / 2;
      M.cil(x, y, .024, .03, h, i ? '#7a5430' : '#86602f', 'mb_madera', 5);
      if (!gfx.low && !i) for (const e of [0, 1]) M.rombo(x, y + e * h, .034, .044, .032, .03, MB_ROBLE, 'mb_madera');
    }
    M.c(u + .012, .25, .028, w - .12, .03, .016, MB_ROBLE_OSC, 'mb_madera').c(u + .012, .98, .028, w - .12, .03, .016, MB_ROBLE_OSC, 'mb_madera');
  });
}

// arco apuntado de piedra, con arquivoltas, columnillas y escudo liso
function mbPortadaGotica(K, m, q) {
  const piedra = '#b9ad98', clara = '#cbc0ab', M = m.M, r = 1.25, spring = q.h - r;
  const pts = mbHueco(K, m, q, 'apuntado', r, '#6f7a68', 'mb_piedra');
  mbArquivolta(m, q, pts, .15, .1, clara, 'mb_piedra', .02);
  mbArquivolta(m, q, pts, .07, .16, piedra, 'mb_piedra', .12);
  mbArquivolta(m, q, pts, .05, .08, '#a3967f', 'mb_piedra', .2);
  for (const s of [-1, 1]) {
    const u = q.u + s * (q.w / 2 + .09);
    M.b(u, 0, .08, .24, .26, .2, piedra, 'mb_piedra', .02).torno(u, .26, .09, [[0, 0], [.085, 0], [.09, .04], [.062, .09], [.06, spring - .5], [.075, spring - .46], [.062, spring - .42], [.11, spring - .28], [0, spring - .28]], clara, 'mb_piedra', 10).b(u, spring - .03, .09, .27, .09, .24, piedra, 'mb_piedra', .02);
    for (let i = 0; i < 5; i++) M.rombo(u + (i - 2) * .035, spring - .14 + (i % 2) * .025, .19, .028, .05, .03, '#a3967f', 'mb_piedra');
  }
  M.rombo(q.u, q.h + .2, .09, .1, .17, .07, '#c9a24a', 'mu_oro').b(q.u, q.h - .08, .06, .17, .24, .14, piedra, 'mb_piedra', .03);
}

// do mayor, despacio: la melodía es nuestra, escrita para las notas que Bosco le pintó a un condenado
const MB_CANTO = [262, 262, 294, 247, 262, 330, 349, 330, 294, 262, 247, 220, 196, 247, 262];
function mbAtril(K, x, z, a) {
  const M = patMueble(K, x, z, a), N = 'mb_madera';
  M.torno(0, 0, 0, [[0, 0], [.2, 0], [.22, .03], [.08, .07], [.05, .2], [.07, .5], [.04, .8], [.06, .92], [0, .92]], MB_ROBLE_OSC, N, 12).b(0, .92, 0, .54, .03, .4, MB_ROBLE, N, .008, { rx: .5 }).b(0, .83, .19, .54, .05, .04, MB_ROBLE_OSC, N, .006);
  K.hojas('mb_partitura', 1, 1, 512, 384, (g, w, h) => {
    g.fillStyle = '#e7d9b4'; g.fillRect(0, 0, 512, 384); const r = seeded(71);
    for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(120,90,40,${r() * .09})`; g.beginPath(); g.arc(r() * 512, r() * 384, 4 + r() * 30, 0, 7); g.fill(); }
    g.fillStyle = '#5a2016'; g.textAlign = 'center'; g.font = 'italic 700 24px Georgia, serif'; g.fillText('Canto escrito en la piel de un condenado', 256, 40);
    for (let k = 0; k < 4; k++) { const y = 80 + k * 72; g.strokeStyle = '#8a5a3a'; g.lineWidth = 1.5; for (let l = 0; l < 4; l++) { g.beginPath(); g.moveTo(30, y + l * 10); g.lineTo(482, y + l * 10); g.stroke(); } g.fillStyle = '#1c120c'; for (let i = 0; i < 12; i++) { const nx = 60 + i * 35, ny = y + ((r() * 7) | 0) * 5; g.save(); g.translate(nx, ny); g.rotate(Math.PI / 4); g.fillRect(-5, -5, 10, 10); g.restore(); g.fillRect(nx + 6, ny - 26, 2, 26); } }
  });
  const h = .5, c = Math.cos(a), s = Math.sin(a), L = K.lote(x, z, 'h_mb_partitura'), y = .958, dy = Math.sin(h) * .17, dv = Math.cos(h) * .17;
  const p = (u, q) => { const v = -q * dv + .012; return [x + u * c + v * s, y + q * dy + .006, z - u * s + v * c]; };
  L.quad(p(-.23, -1), p(.23, -1), p(.23, 1), p(-.23, 1), K.uvHoja('mb_partitura', 0), '#ffffff');
  M.solido(.5, .5, 1.1);
  const notas = [], geo = new THREE.OctahedronGeometry(.045, 0), mat = new THREE.MeshBasicMaterial({ color: 0xffdc8a, toneMapped: false });
  const g = new THREE.Group(); g.position.set(x, 1.1, z); K.suelto(x, z, g);
  for (let i = 0; i < 6; i++) { const n = new THREE.Group(), cab = new THREE.Mesh(geo, mat), palo = new THREE.Mesh(new THREE.BoxGeometry(.008, .13, .008), mat); cab.scale.set(1, .75, .5); palo.position.set(.038, .065, 0); n.add(cab, palo); n.visible = false; g.add(n); notas.push(n); }
  let t = -1;
  mbUso(x + s * .6, z + c * .6, 1.1, () => t >= 0 ? 'La música sigue sonando' : 'Tocar la música del Infierno', () => {
    if (t >= 0) return; t = 0; MB_CANTO.forEach((f, i) => { Snd.nota(f, .55, 'triangle', .09, i * .42); Snd.nota(f / 2, .6, 'sine', .06, i * .42); });
    toast('En el panel del Infierno hay una partitura pintada en las nalgas de un condenado. Así sonaría.', 6);
  });
  mbAnima(dt => {
    if (t < 0) return; t += dt; const fin = MB_CANTO.length * .42 + 1;
    notas.forEach((n, i) => { const f = (t * .55 + i / 6) % 1; n.visible = t < fin; n.position.set(Math.sin(f * 7 + i) * .24, f * 1.1, Math.cos(f * 5 + i * 2) * .1); n.rotation.y = t * 2 + i; });
    if (t > fin) { t = -1; for (const n of notas) n.visible = false; }
  }, () => { t = -1; for (const n of notas) n.visible = false; });
}

function mbFlamencos(K) {
  const muros = mbMuros(K, 'flamencos'), [n, , o, e] = muros;
  mbArrimaderoRoble(K, muros);
  // cornisa y friso de roble bajo las vigas
  mbCorrida(K, muros, [[0, 4.78], [.03, 4.8], [.03, 4.96], [.07, 4.99], [.07, 5.02], [.14, 5.1], [.14, 5.16]], [MB_ROBLE_OSC, MB_ROBLE, MB_ROBLE_OSC, '#c9a24a', MB_ROBLE, MB_ROBLE], 'mb_madera', true);
  if (!gfx.low) mbReparte(muros, .5, (m, u) => m.M.rombo(u, 4.88, .045, .055, .055, .022, '#a9842f', 'mu_oro'));
  mbArtesonado(K, 'flamencos', 4, 4, { prof: .36, viga: .1, perfil: [[0, .36], [.11, .36], [.13, .31], [.17, .3], [.19, .17], [.25, .15]], col: [MB_ROBLE, MB_ROBLE_OSC, MB_ROBLE, MB_ROBLE_OSC, MB_ROBLE], fondo: '#5d4128',
    cada: (M, w, d, y) => { M.bola(0, y - .02, 0, .09, .05, .09, '#c9a24a', 'mu_oro', 8); for (let i = 0; i < 4; i++) M.rombo(Math.sin(i * 1.571) * .2, y - .006, Math.cos(i * 1.571) * .2, .09, .015, .09, '#7a5a30', 'mb_madera'); } });
  // ménsulas bajo las vigas, en las cuatro paredes
  mbReparte(muros, 2.6, (m, u) => m.M.b(u, 4.95, .12, .16, .22, .24, MB_ROBLE_OSC, 'mb_madera', .05).b(u, 4.72, .06, .12, .24, .12, MB_ROBLE, 'mb_madera', .04).rombo(u, 4.66, .07, .07, .08, .06, '#c9a24a', 'mu_oro'), .3);
  for (const m of muros) for (const q of m.huecos) mbPortadaGotica(K, m, q);
  mbArana(K, -10.5, -7.4, 3.9, 5.2); mbArana(K, -10.5, -.6, 3.9, 5.2);
  mbBancoRoble(K, -7.2, -4.0, 2.4, Math.PI / 2);
  mbAtril(K, -9.0, -6.7, Math.PI / 2);
  K.foco(-12.6, 3.6, -4, '#ffe6c0', 7, { al: 6 });      // el dorso del tríptico, con su grisalla
  K.foco(-8.6, 4.6, -4, '#fff0d6', 5, { al: 7 });
  mbRejilla(o, -4.4, .42, .6, .4); mbRejilla(o, 4.4, .42, .6, .4); mbRejilla(n, 4.0, .42, .6, .4);
  mbSonda(K, o, 1.9, 2.2); mbExtintor(K, n, -4.6); mbSalida(K, e, e.huecos[0].u - 2.6, 3.3); mbCartelaSala(K, e, 3, e.huecos[0].u + 2.25); mbRotulo(K, n, 10, 2.1, 1.75, .36, .18);
  mbSilla(K, -15.2, 1.3, Math.PI * .75); mbCamara(K, -15.6, 5.1, -9.6, .8);
}

export { mbFlamencos };
