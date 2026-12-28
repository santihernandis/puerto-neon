/* Sala 7, Pinturas Negras: la Quinta del Sordo en penumbra. Revoco oscuro agrietado, tarima negra, techo bajo con vigas,
   un carril de focos que solo alumbra los cuadros, banco de cuero y el sombrero de velas con el que Goya pintaba. */
import { toast } from '../../nucleo/eventos.js';
import { CUADROS_M } from '../../contenido/museo.js';
import { P } from '../../nucleo/estado.js';
import { gfx, seeded } from '../../motor/gfx.js';
import { LS } from '../../motor/luz_sala.js';
import { Snd } from '../../motor/audio.js';
import { patMueble } from '../banco/patio_piezas.js';
import { OX_M } from './plano.js';
import { mbAnima, mbUso } from './alas_usos.js';
import { mbArquivolta, mbCorrida, mbHueco, mbMuros } from './alas_piezas.js';
import { mbCamara, mbCartelaSala, mbExtintor, mbRejilla, mbSalida, mbSilla, mbSonda } from './alas_museo.js';

const MB_VIGA = '#2e2016';

// techo bajo de la casa de campo: vigas de madera vieja sobre yeso negro
function mbTechoQuinta(K) {
  const M = patMueble(K, 25, -15, 0), y = 4.55;
  M.c(0, y + .075, 0, 7.72, .04, 9.72, '#15110e', 'liso');
  for (let i = -3; i <= 3; i++) M.b(i * 1.16, y - .03, 0, .17, .18, 9.72, MB_VIGA, 'mb_madera', .025);
  for (const v of [-4.78, 4.78]) M.b(0, y - .1, v, 7.72, .22, .2, MB_VIGA, 'mb_madera', .03);
}
// foco de carril que apunta a cada cuadro de la sala
function mbFocos(K) {
  const M = patMueble(K, 25, -15, 0);
  for (const v of [-3.3, 3.3]) M.c(0, 4.43, v, 5.6, .045, .07, '#232426', 'metal');
  M.c(2.6, 4.43, 0, .07, .045, 6.6, '#232426', 'metal');
  for (const c of CUADROS_M) {
    if (c.sala !== 'negras') continue;
    const s = Math.round(Math.sin(c.a)), k = Math.round(Math.cos(c.a)), dist = 1.55, x = c.x + s * dist, z = c.z + k * dist, F = patMueble(K, x, z, c.a);
    const inc = Math.atan2(dist, 4.33 - c.y);
    F.c(0, 4.33, 0, .03, .11, .03, '#232426', 'metal').eje(0, 4.27, -.03, .075, .22, '#1a1b1d', 'metal', 12, { rx: inc }).eje(0, 4.27 - Math.cos(inc) * .112, -.03 - Math.sin(inc) * .112, .058, .008, '#ffd9a0', 'luz', 12, { rx: inc });
    K.foco(c.x + s * .75, c.y + .9, c.z + k * .75, '#ffcf94', 2.6, { al: 3.4 });
  }
}
// banco de cuero negro cosido, con una luz baja que dibuja su silueta
function mbBancoCuero(K, x, z) {
  const M = patMueble(K, x, z, Math.PI / 2), N = 'mb_madera';
  for (const s of [-1, 1]) for (const v of [-.26, .26]) M.b(s * .94, 0, v, .08, .2, .08, '#4a3320', N, .012).cil(s * .94, 0, v, .046, .03, '#b99440', 'mu_oro', 8);
  M.b(0, .2, 0, 2.2, .1, .72, '#4a3320', N, .02).b(0, .235, .365, 2.1, .022, .008, '#c9a24a', 'mu_oro', .002).b(0, .235, -.365, 2.1, .022, .008, '#c9a24a', 'mu_oro', .002);
  for (let i = -1; i <= 1; i++) M.cojin(i * .72, .29, 0, .715, .19, .7, '#4b3a34', 'mb_tela', 14);
  for (let i = 0; i < 6; i++) for (const v of [-.14, .14]) M.rombo((i - 2.5) * .36, .478, v, .018, .008, .018, '#8a7038', 'mu_oro');
  M.luz(0, .19, 0, 1.7, .008, .4, '#b97a3c');
  M.solido(2.2, .72, .5);
  K.foco(x, 1.6, z, '#ffb870', 2.4, { al: 2.6 });
  K.foco(x - .9, 3.6, z, '#8fa0c0', 2.6, { al: 4.5 });
}
// sombrero con velas en una vitrina: al encenderlo asoma en la pared la sombra de lo que hubo
function mbQuinque(K, x, z) {
  const M = patMueble(K, x, z, -Math.PI / 4), N = 'mb_madera';
  M.b(0, 0, 0, .6, .08, .6, '#241a14', N, .015).b(0, .08, 0, .46, .86, .46, '#3a2a1e', N, .012).b(0, .94, 0, .56, .06, .56, '#4a3424', N, .015);
  M.torno(0, 1.0, 0, [[0, .012], [.24, 0], [.245, .014], [.13, .03], [.125, .2], [.1, .23], [0, .24]], '#2a2420', 'mb_tela', 14).aro(0, 1.055, 0, .132, .014, '#6a5a44', 'metal', { rx: Math.PI / 2 }, 14);
  const velas = [];
  for (let i = 0; i < 7; i++) { const a = i * .9, s = Math.sin(a) * .185, c = Math.cos(a) * .185; M.cil(s, 1.02, c, .016, .012, '#8a8078', 'metal', 6).cil(s, 1.032, c, .01, .07 + (i % 3) * .018, '#e9dfc4', 'liso', 6); velas.push([s, 1.115 + (i % 3) * .018, c]); }
  M.b(0, 1.0, 0, .54, .5, .54, '#cfe4f4', 'mb_vidrio', .01).b(0, 1.5, 0, .56, .02, .56, '#8a7038', 'mu_oro', .003);
  M.solido(.6, .6, 1.5);
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = -Math.PI / 4; K.suelto(x, z, g);
  const llama = new THREE.MeshBasicMaterial({ color: 0xffc060, toneMapped: false }), geo = new THREE.SphereGeometry(1, 6, 5);
  const fl = velas.map(([u, y, v]) => { const m = new THREE.Mesh(geo, llama); m.position.set(u, y, v); m.scale.set(.012, .03, .012); g.add(m); return m; });
  // las sombras del revoco arrancado, en la pared del fondo
  const tex = K.tex('mb_sombra', 512, 256, (q, w, h) => {
    const r = seeded(1823), mancha = (x0, y0, rx, ry, col, giro = 0) => { q.fillStyle = col; q.beginPath(); q.ellipse(x0, y0, rx, ry, giro, 0, 7); q.fill(); };
    q.filter = 'blur(3px)';
    // una romería de caras a brochazos: cada figura son cien manchas sueltas
    for (const [x0, y0, e] of [[92, 128, .9], [150, 96, 1.2], [214, 138, .75], [262, 104, 1.05], [330, 126, 1.3], [398, 108, .85], [444, 146, .8]]) {
      for (let i = 0; i < 110; i++) { const t = r(); mancha(x0 + (r() - .5) * (30 + t * 100) * e, y0 + t * (h - y0), 3 + r() * 13, 2 + r() * 8, `rgba(214,152,92,${.025 + r() * .06})`, r() * 3); }
      for (let i = 0; i < 46; i++) mancha(x0 + (r() - .5) * 28 * e, y0 - 8 + (r() - .5) * 36 * e, 3 + r() * 7, 3 + r() * 6, `rgba(240,188,126,${.05 + r() * .12})`, r() * 3);
      for (const s of [-1, 1]) mancha(x0 + s * 8 * e, y0 - 14 * e, 5.5 * e, 4 * e, 'rgba(0,0,0,.85)', s * .3);
      mancha(x0 + (r() - .5) * 4, y0 + 5 * e, (4 + r() * 4) * e, (5 + r() * 7) * e, 'rgba(0,0,0,.8)', r() - .5);
    }
    q.filter = 'none';
  });
  const sombra = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2.1), new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending }));
  sombra.position.set(21.17, 2.3, -18.05); sombra.rotation.y = Math.PI / 2; sombra.scale.x = .8; K.suelto(21.6, -18, sombra);
  let on = false, k = 0;
  const pinta = () => { for (const f of fl) f.visible = on; sombra.visible = k > .01; sombra.material.opacity = k * .6; };
  pinta();
  K.foco(x - .25, 2.4, z + .25, '#ffd9a0', 1.6, { al: 2.4 });
  mbUso(x - .8, z + .8, 1.3, () => on ? 'Apagar las velas' : 'Encender el sombrero de velas', () => {
    on = !on; Snd.soplo(.25, .08, on ? 2600 : 900); pinta();
    if (on) toast('Goya pintaba de noche con velas en el sombrero. A su luz, el revoco recuerda a los que se quedaron en la Quinta.', 5.5);
  });
  mbAnima((dt, t) => {
    k += ((on ? 1 : 0) - k) * Math.min(1, dt * 1.6); pinta(); if (!on) return;
    fl.forEach((f, i) => { const q = 1 + Math.sin(t * 13 + i * 2.1) * .18 + Math.sin(t * 7.3 + i) * .12; f.scale.set(.012, .03 * q, .012); });
    const x = P.x - OX_M; if (x > 21 && x < 29 && P.z > -20 && P.z < -10) LS.corte *= .72 + Math.sin(t * 9) * .025;
  }, () => { on = false; k = 0; pinta(); });
}

function mbNegras(K) {
  const muros = mbMuros(K, 'negras'), [, s, o, e] = muros;
  // zócalo de tabla renegrida y una línea de luz a ras de suelo
  mbCorrida(K, muros, [[.02, .06], [.035, .08], [.035, .84], [.06, .88], [.06, .93], [0, .96]], ['#2a1d15', '#231810', '#3a2a1c', '#3a2a1c', '#2a1d15'], 'mb_madera');
  if (!gfx.low) for (const m of muros) for (const [a, b] of m.tramos) for (let u = a + .2; u < b - .1; u += .42) m.M.c(u, .1, .036, .008, .74, .006, '#0c0806', 'liso');
  mbCorrida(K, muros, [[.05, .03], [.05, .05]], '#7a4a22', 'luz');
  // jambas de cal ennegrecida y arco rebajado
  for (const q of o.huecos) { const pts = mbHueco(K, o, q, 'rebajado', .7, '#3a322a', 'mb_piedra'); mbArquivolta(o, q, pts, .2, .08, '#4a4036', 'mb_piedra', .04); for (const lado of [-1, 1]) o.M.b(q.u + lado * (q.w / 2 + .1), 0, .04, .22, q.h - .68, .08, '#4a4036', 'mb_piedra', .025); }
  mbTechoQuinta(K);
  mbFocos(K);
  mbBancoCuero(K, 25, -15);
  // de noche la sala no se apaga del todo mientras se está dentro
  mbAnima(() => { const x = P.x - OX_M; if (LS.corte < .5 && x > 20.6 && x < 29 && P.z > -20 && P.z < -10) LS.corte = .55; });
  mbQuinque(K, 27.9, -18.9);
  mbRejilla(e, -3.8, .28, .6, .3); mbRejilla(e, 3.8, .28, .6, .3);
  mbSonda(K, s, -2.6, 1.9); mbExtintor(K, o, o.huecos[0].u + 3.2); mbSalida(K, o, o.huecos[0].u - 2.3, 2.9); mbCartelaSala(K, s, 6, 2.55);
  mbSilla(K, 21.8, -10.8, Math.PI * .7); mbCamara(K, 28.5, 4.4, -10.5, -2.4);
}

export { mbNegras };
