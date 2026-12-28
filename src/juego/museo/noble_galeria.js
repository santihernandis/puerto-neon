/* Galería Central: orden de pilastras, entablamento con dentículos, arcos en los pasos, portada de entrada,
   mostrador con folletos, plano de visita y el equipo de una sala de museo. */
import { PUERTAS_M, SALAS_M } from '../../contenido/museo.js';
import { gfx } from '../../motor/gfx.js';
import { patMoldura, patMueble, patMuro } from '../banco/patio_piezas.js';
import { MARMOL_A, MARMOL_B, ORO_A, nobleArco, nobleColumna, nobleEntablamento, noblePilastra } from './noble_piezas.js';
import { NOGAL_A, bancoNoble, camaraNoble, cartelaSalaNoble, cordonNoble, extintorNoble, papeleraNoble, rejillaClima, salidaNoble, sillaVigilante, sondaHumedad } from './noble_muebles.js';

// ejes de las crujías: pilastras y nervios de la bóveda caen en ellos
const EJES_G = [-13.55, -6.0, -2.35, 2.35, 5.48, 9.4, 13.55];

function texPlano(K) {
  return K.tex('ma_plano', 768, 560, (g, w, h) => {
    g.fillStyle = '#f4eee0'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#8f723b'; g.lineWidth = 8; g.strokeRect(10, 10, w - 20, h - 20);
    g.fillStyle = '#2d1c12'; g.textAlign = 'center'; g.font = '700 34px Georgia, serif'; g.fillText('MUSEO DEL PRADO · PLANTA NOBLE', w / 2, 52);
    // el plano sale de las mismas medidas que las salas
    const e = 7.7, px = x => w / 2 - 6 * e + x * e, pz = z => 78 + (z + 34) * e;
    const nombres = { galeria: ['Galería', 'Central'], meninas: ['Velázquez'], rotonda: ['Rotonda'], flamencos: ['El Bosco'], renacimiento: ['Renaci-', 'miento'], goya: ['Goya'], negras: ['Pinturas', 'Negras'], barroco: ['Barroco'], escultura: ['Escultura'], restauracion: ['Restaura-', 'ción'], almacen: ['Almacén'] };
    for (const [id, s] of Object.entries(SALAS_M)) {
      const no = id === 'almacen' || id === 'restauracion';
      g.fillStyle = no ? '#b9b2a4' : id === 'galeria' ? '#8e3a34' : id === 'meninas' ? '#4f6a55' : id === 'rotonda' ? '#c7a768' : id === 'escultura' ? '#9aa6ad' : '#7d6a86';
      g.fillRect(px(s[0]), pz(s[2]), (s[1] - s[0]) * e, (s[3] - s[2]) * e);
      g.strokeStyle = '#2d1c12'; g.lineWidth = 3; g.strokeRect(px(s[0]), pz(s[2]), (s[1] - s[0]) * e, (s[3] - s[2]) * e);
      g.fillStyle = no ? '#453d33' : '#fff8e8'; g.font = '700 17px system-ui, sans-serif';
      nombres[id].forEach((t, i, a) => g.fillText(t, px((s[0] + s[1]) / 2), pz((s[2] + s[3]) / 2) + 6 + (i - (a.length - 1) / 2) * 19));
    }
    g.fillStyle = '#f4eee0';
    for (const p of Object.values(PUERTAS_M)) { const enZ = SALAS_M[p[0]][2] === p[3] || SALAS_M[p[0]][3] === p[3]; g.fillRect(px(p[2]) - (enZ ? p[4] * e / 2 : 4), pz(p[3]) - (enZ ? 4 : p[4] * e / 2), enZ ? p[4] * e : 8, enZ ? 8 : p[4] * e); }
    g.fillStyle = '#c4231c'; g.beginPath(); g.arc(px(4.2), pz(7), 8, 0, 7); g.fill(); g.textAlign = 'right'; g.font = '700 19px system-ui, sans-serif'; g.fillText('Usted está aquí ➤', px(-17), pz(7) + 6);
    g.fillStyle = '#2d1c12'; g.textAlign = 'center'; g.font = 'italic 19px Georgia, serif'; g.fillText('▼ Arte Antiguo: escalera de la Rotonda Norte', w / 2, h - 54); g.fillText('Zonas grises: solo personal', w / 2, h - 28);
  });
}

function muroGaleria(K) {
  for (const s of [-1, 1]) {
    for (const z of EJES_G) noblePilastra(K, s * 4.85, z, -s * Math.PI / 2, { h: 5.75, w: z === 2.35 || z === -2.35 || z === 5.48 ? .42 : .5 });
    nobleEntablamento(K, s * 4.85, 0, -s * Math.PI / 2, 27.7, 5.75);
  }
  for (const [z, a] of [[13.85, Math.PI], [-13.85, 0]]) {
    nobleEntablamento(K, 0, z, a, 9.7, 5.75);
    for (const x of [-4.55, 4.55, -2.75, 2.75]) noblePilastra(K, x, z, a, { h: 5.75, w: .42 });
  }
  nobleArco(K, 0, -13.85, 0, 4.0, 4.4, { flecha: 1.0 });
  nobleArco(K, -4.85, -4.0, Math.PI / 2, 3.0, 4.4);
  nobleArco(K, -4.85, 7.0, Math.PI / 2, 2.6, 4.4);
  nobleArco(K, 4.85, 0, -Math.PI / 2, 4.0, 4.4, { flecha: 1.0, hondo: 0 });
  // portada monumental hacia Velázquez: dos columnas jónicas sobre el paso
  for (const sz of [-1, 1]) nobleColumna(K, 4.62, sz * 2.42, -Math.PI / 2, { h: 4.6, r: .17, orden: 'jonico', col: '#c9a08c' });
  const M = patMueble(K, 4.6, 0, -Math.PI / 2);
  M.b(0, 4.6, .03, 5.5, .16, .38, MARMOL_A, 'mu_marmol', .02).b(0, 4.76, -.03, 5.3, .44, .26, MARMOL_B, 'mu_marmol', .02).b(0, 5.2, .06, 5.62, .1, .46, MARMOL_A, 'mu_marmol', .03).c(0, 5.185, .06, 5.5, .018, .47, ORO_A, 'mu_oro');
  cartelaSalaNoble(K, 9, 4.73, 4.98, 0, -Math.PI / 2, 1.25);
  cartelaSalaNoble(K, 10, 0, 4.95, -13.85, 0, 1.3);
  cartelaSalaNoble(K, 8, -2.75, 2.35, 13.72, Math.PI, .62);
}

// portada de la calle: hojas de cristal con cuarterones, tiradores, montante y frontón
function entradaGaleria(K, focos) {
  const M = patMueble(K, 0, 13.55, Math.PI), O = 'mu_oro';
  for (const s of [-1, 1]) {
    const u = s * .66;
    M.b(u, 0, -.27, 1.3, .92, .06, NOGAL_A, 'mu_nogal', .012).b(u, .16, -.23, 1.0, .6, .03, '#4a2c1a', 'mu_nogal', .014);
    M.c(u, .92, -.285, 1.14, 2.14, .012, '#ffffff', 'mu_claraboya');
    for (const e of [-1, 0, 1]) M.b(u + e * .6, .92, -.26, e ? .1 : .035, 2.14, .06, NOGAL_A, 'mu_nogal', .01);
    for (const y of [.92, 2.02, 3.06]) M.b(u, y, -.26, 1.3, y === 2.02 ? .05 : .12, .06, NOGAL_A, 'mu_nogal', .01);
    M.eje(s * .09, 1.25, -.19, .016, .5, ORO_A, O, 10).bola(s * .09, 1.01, -.2, .03, .03, .03, ORO_A, O, 8).bola(s * .09, 1.51, -.2, .03, .03, .03, ORO_A, O, 8);
    for (const y of [.3, 1.6, 2.8]) M.cil(s * 1.31, y, -.23, .022, .14, ORO_A, O, 8);
    M.b(s * 1.45, 0, -.2, .24, 3.5, .22, MARMOL_A, 'mu_marmol', .02).b(s * 1.45, 0, -.18, .3, .36, .26, MARMOL_B, 'mu_marmol', .02);
  }
  M.b(0, 3.18, -.23, 2.66, .12, .14, NOGAL_A, 'mu_nogal', .015).c(0, 3.3, -.285, 2.66, .32, .012, '#ffffff', 'mu_claraboya');
  for (let i = -3; i <= 3; i++) M.c(i * .38, 3.3, -.27, .03, .32, .03, NOGAL_A, 'mu_nogal');
  M.b(0, 3.62, -.19, 3.4, .14, .24, MARMOL_A, 'mu_marmol', .02).b(0, 3.76, -.22, 3.2, .44, .18, MARMOL_B, 'mu_marmol', .02).b(0, 4.2, -.15, 3.6, .12, .32, MARMOL_A, 'mu_marmol', .03);
  for (const s of [-1, 1]) M.b(s * .86, 4.52, -.2, 1.96, .12, .24, MARMOL_A, 'mu_marmol', .03, { rz: -s * .3 });
  M.bola(0, 4.62, -.22, .2, .2, .08, ORO_A, O, 12);
  const rot = K.tex('ma_bienv', 768, 112, (g, w, h) => {
    g.fillStyle = '#d9d0bd'; g.fillRect(0, 0, w, h); g.fillStyle = '#4a3416'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '700 62px Georgia, serif'; g.fillText('MUSEO DEL PRADO', w / 2, h / 2 + 3, w - 40);
  });
  K.lamina(0, 3.98, 13.54, 2.9, .42, Math.PI, rot);
  salidaNoble(K, 0, 3.43, 13.6, Math.PI, .6);
  // felpudo encastrado y alfombra de entrada con cenefa
  M.c(0, .002, .55, 3.0, .012, 1.3, '#2c241c', 'liso');
  for (let i = 0; i < (gfx.low ? 10 : 22); i++) M.c(0, .014, -.04 + i * (gfx.low ? .12 : .056), 2.86, .006, .022, '#4a3d2e', 'liso');
  focos.push({ x: 0, y: 2.6, z: 13.0, i: 7, dia: true, al: 11 }, { x: 0, y: 4.9, z: 12.4, c: '#ffefd0', i: 7, al: 7 });
}

// mostrador de entradas: cuarterones de nogal, tapa de mármol, barra de latón y lo que hay encima
function mostradorGaleria(K) {
  const M = patMueble(K, -3.3, 11.2, Math.PI / 2), O = 'mu_oro';      // u a lo largo (hacia -z), v hacia la sala
  M.b(0, 0, .0, 3.34, .1, 1.28, '#3a2416', 'mu_nogal', .015).b(0, .1, 0, 3.3, .9, 1.22, NOGAL_A, 'mu_nogal', .02).b(0, 1.0, 0, 3.38, .05, 1.3, '#4a2c1a', 'mu_nogal', .015);
  M.b(0, 1.05, 0, 3.5, .06, 1.4, '#ece5d6', 'mu_marmol', .022);
  const f = patMuro(-3.3 + .61, 0, 11.2, Math.PI / 2);
  for (const u of [-1.1, 0, 1.1]) patMoldura(M.lote('mu_nogal'), (a, b, d) => f(u + a, .55 + b, d), .92, .68, [[0, 0], [0, .03], [.04, .035], [.07, .008], [.12, .008], [.16, .028], [.34, .028]], '#6e452b');
  for (const u of [-.55, .55, -1.65, 1.65]) M.b(u, .12, .62, .09, .86, .04, '#4a2c1a', 'mu_nogal', .012).aro(u, .82, .645, .025, .007, ORO_A, O, {}, 10);
  M.eje(0, .2, .76, .025, 3.2, ORO_A, O, 10, { rz: Math.PI / 2 });
  for (const u of [-1.4, 0, 1.4]) M.c(u, .185, .69, .03, .03, .14, ORO_A, O);
  M.b(.75, 1.11, -.3, .24, .015, .16, '#2b3035', 'liso', .004).c(.75, 1.11, -.3, .04, .18, .03, '#2b3035', 'mu_oro').b(.75, 1.24, -.3, .52, .33, .035, '#1d2225', 'liso', .008).b(.75, 1.11, -.52, .4, .018, .13, '#30363a', 'liso', .004);
  K.lamina(-3.3 - .322, 1.405, 11.2 - .75, .48, .29, -Math.PI / 2, K.tex('ma_pantalla', 256, 160, (g, w, h) => {
    g.fillStyle = '#15222b'; g.fillRect(0, 0, w, h); g.fillStyle = '#8ad6e0'; g.font = '700 18px system-ui, sans-serif'; g.fillText('TAQUILLA', 14, 28);
    g.fillStyle = '#e8efe8'; g.font = '14px system-ui, sans-serif'; g.fillText('Entrada + audioguía: 12 €', 14, 62); g.fillText('Visitantes hoy: 1.208', 14, 88);
    g.fillStyle = '#6fe08a'; g.fillText('Humedad 49 % · 20,5 °C', 14, 126);
  }), { brilla: true });
  M.b(-.2, 1.11, -.25, .34, .12, .3, '#262b30', 'liso', .02).c(-.2, 1.23, -.25, .2, .004, .1, '#f2ece0');      // impresora de entradas
  M.torno(-.75, 1.11, .25, [[0, 0], [.06, 0], [.062, .012], [.05, .02], [.04, .05], [.02, .062], [.008, .066], [.008, .08], [0, .082]], ORO_A, O, 14);      // timbre
  for (let i = 0; i < 3; i++) { const u = -1.45 + i * .02; M.b(u + i * .24, 1.11, .28, .2, .05, .14, '#4a2c1a', 'mu_nogal', .006); for (let j = 0; j < 4; j++) M.c(u + i * .24, 1.14 + j * .006, .3 - j * .018, .16, .16, .006, ['#e9e2d0', '#d9c9a0', '#c9d4cf'][i], 'liso', { rx: -.25 }); K.hojaPared('ma_rotulos', 14, -3.3 + .345, 1.245, 11.2 - (u + i * .24), .15, .07, Math.PI / 2); }
  M.torno(1.45, 1.11, .1, [[0, 0], [.09, 0], [.09, .015], [.015, .03], [.012, .36], [0, .37]], ORO_A, O, 12).torno(1.45, 1.4, .1, [[.14, 0], [.09, .12], [.02, .13]], '#1f6a48', 'liso', 14).luz(1.45, 1.405, .1, .12, .012, .12, '#ffe7b0');
  K.solido(-3.3, 11.2, 1.45, 3.45, 1.14);
  K.foco(-3.0, 2.4, 10.4, '#ffe2a6', 3, { al: 4 });
}

function folletosGaleria(K) {
  const M = patMueble(K, 3.4, 11.4, -Math.PI / 2), O = 'mu_oro';
  M.torno(0, 0, 0, [[0, 0], [.26, 0], [.26, .04], [.05, .08], [.035, .5], [0, .5]], ORO_A, O, 14);
  for (let f = 0; f < 3; f++) {
    const y = .5 + f * .26, v = .08 - f * .09;
    M.b(0, y, v, .66, .025, .12, NOGAL_A, 'mu_nogal', .006).b(0, y + .025, v + .06, .66, .06, .012, ORO_A, O, .003);
    for (let i = 0; i < 4; i++) { const u = (i - 1.5) * .16; M.c(u, y + .025, v, .13, .2, .03, ['#7c2230', '#2f5d50', '#c29a3c', '#34475a'][(i + f) % 4], 'liso', { rx: -.2 }); const [X, Z] = M.mundo(u, v + .04); K.hojaPared('ma_rotulos', 14, X, y + .15, Z, .12, .06, -Math.PI / 2); }
  }
  for (const s of [-1, 1]) M.eje(s * .34, .86, -.02, .012, .9, ORO_A, O, 8);
  M.solido(.72, .5, 1.3);
}

function planoGaleria(K) {
  const M = patMueble(K, 4.45, 7.0, -Math.PI / 2);      // atril exento en el paño, legible de cerca
  M.b(0, .88, -.22, 1.9, 1.42, .06, NOGAL_A, 'mu_nogal', .015).b(0, .92, -.2, 1.78, 1.34, .04, ORO_A, 'mu_oro', .012);
  for (const s of [-1, 1]) M.torno(s * .82, 0, -.22, [[0, 0], [.11, 0], [.11, .03], [.03, .07], [.028, .9], [0, .9]], ORO_A, 'mu_oro', 10);
  K.lamina(4.45 + .175, 1.59, 7.0, 1.7, 1.24, -Math.PI / 2, texPlano(K));
  K.solido(4.65, 7.0, .4, 1.9, 2.3);
  K.foco(3.9, 2.9, 7.0, '#fff1d0', 3, { al: 3.5 });
}

function tarifasGaleria(K) {
  const t = K.tex('ma_tarifas', 320, 400, (g, w, h) => {
    g.fillStyle = '#f2ece0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#9a7a3c'; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#2d1c12'; g.textAlign = 'center'; g.font = '700 32px Georgia, serif'; g.fillText('TAQUILLA', w / 2, 56);
    g.textAlign = 'left'; g.font = '21px Georgia, serif';
    ['Entrada general ........ 12 €', 'Audioguía ................ incl.', 'Abierto de 8:00 a 21:00', 'Fotos sin flash', 'No tocar las obras', 'Mochilas, en consigna'].forEach((l, i) => g.fillText(l, 24, 112 + i * 44));
  });
  K.c(-4.82, 1.36, 11.2, .06, 1.16, .94, '#b8923e', false, 'mu_oro');
  K.lamina(-4.785, 1.94, 11.2, .86, 1.08, Math.PI / 2, t);
}

function amueblaGaleria(K, focos) {
  muroGaleria(K);
  entradaGaleria(K, focos);
  mostradorGaleria(K);
  folletosGaleria(K);
  planoGaleria(K);
  tarifasGaleria(K);
  bancoNoble(K, 0, -5.6, Math.PI / 2, 2.9, .8);
  bancoNoble(K, 0, 2.6, Math.PI / 2, 2.9, .8);
  cordonNoble(K, [[-4.6, 9.3], [-3.5, 9.3], [-2.45, 9.3]]);
  sillaVigilante(K, 4.45, -4.3, -Math.PI / 2 + .2, true);
  sillaVigilante(K, -4.45, -7.5, Math.PI / 2 - .15);
  papeleraNoble(K, 4.55, 9.9);
  extintorNoble(K, 4.85, 12.5, -Math.PI / 2);
  sondaHumedad(K, -4.85, 1.75, -7.0, Math.PI / 2);
  sondaHumedad(K, 4.85, 1.75, 3.9, -Math.PI / 2);
  for (const z of [-11, -8, -1.4, 1.2, 4.0]) for (const s of [-1, 1]) rejillaClima(K, s * 4.62, z + s * .1, Math.PI / 2, 1.1);
  salidaNoble(K, 0, 5.45, -13.5, 0, .55);
  for (const [x, z, a] of [[-4.35, -13.4, .7], [4.35, 13.4, -2.4]]) camaraNoble(K, x, 5.66, z, a);
}

export { EJES_G, amueblaGaleria };
