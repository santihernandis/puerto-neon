/* Mobiliario de museo de la planta noble: rótulos (todos en un solo atlas), bancos tapizados, sillas de vigilante,
   sondas de humedad, rejillas de clima, extintor, salida de emergencia, papelera, cámaras y cordones. */
import { gfx } from '../../motor/gfx.js';
import { patMueble } from '../banco/patio_piezas.js';
import { ORO_A } from './noble_piezas.js';
import { ESTATUAS_M } from './noble_estatuas.js';

const NOGAL_A = '#5f3b24', VINO_A = '#7c2230';

/* celdas del atlas: 0-5 cartelas de escultura, 6 salida, 7 extintor, 8-11 salas, 12 no tocar, 13 bajada, 14 folleto */
function rotulosNobles(K) {
  const placas = ['#3a2216', '#c8a24a', '#f3ead4'];
  K.hojas('ma_rotulos', 3, 5, 384, 128, (g, i, w, h) => {
    const placa = (fondo, filo, lineas) => {
      g.fillStyle = fondo; g.fillRect(0, 0, w, h); g.strokeStyle = filo; g.lineWidth = 5; g.strokeRect(6, 6, w - 12, h - 12);
      g.textAlign = 'center'; g.textBaseline = 'middle';
      for (const [t, y, f, c] of lineas) { g.font = f; g.fillStyle = c; g.fillText(t, w / 2, y, w - 30); }
    };
    if (i < 6) { const e = ESTATUAS_M[i]; placa('#ece3cc', '#8a6d2c', [[e.t, 44, '700 32px Georgia, serif', '#22180f'], [e.d, 90, 'italic 21px Georgia, serif', '#5b3a22']]); }
    else if (i === 6) {
      placa('#0f7a45', '#e9f6ee', [['SALIDA DE EMERGENCIA', 98, '700 27px system-ui, sans-serif', '#ffffff']]);
      g.strokeStyle = '#fff'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(186, 36); g.lineTo(176, 56); g.lineTo(196, 66); g.lineTo(192, 80); g.moveTo(176, 56); g.lineTo(158, 76); g.moveTo(184, 40); g.lineTo(208, 52); g.moveTo(182, 42); g.lineTo(162, 46); g.stroke();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(196, 24, 9, 0, 7); g.fill(); g.fillRect(232, 46, 46, 14); g.beginPath(); g.moveTo(276, 34); g.lineTo(304, 53); g.lineTo(276, 72); g.fill();
    } else if (i === 7) placa('#a8241c', '#fff', [['EXTINTOR', 46, '700 40px system-ui, sans-serif', '#fff'], ['Polvo ABC · 6 kg · revisado', 92, '20px system-ui, sans-serif', '#ffe2dc']]);
    else if (i < 12) {
      const [n, t] = [['1', 'Galería Central'], ['2', 'Sala de Velázquez'], ['3', 'Rotonda Norte'], ['9', 'Galería de Escultura']][i - 8];
      placa(placas[0], placas[1], [['SALA ' + n, 38, '700 24px Georgia, serif', '#d8bc78'], [t, 82, '700 36px Georgia, serif', placas[2]]]);
    } else if (i === 12) placa('#ece3cc', '#8a6d2c', [['NO TOCAR', 46, '700 38px Georgia, serif', '#22180f'], ['La grasa de la mano mancha el mármol', 92, 'italic 19px Georgia, serif', '#5b3a22']]);
    else if (i === 13) placa('#2b241c', '#c8a24a', [['▼ PLANTA INFERIOR', 46, '700 32px Georgia, serif', '#f3ead4'], ['Egipto · Tesoro del Delfín', 92, '23px Georgia, serif', '#d8bc78']]);
    else {
      g.fillStyle = '#7c2230'; g.fillRect(0, 0, w, h); g.fillStyle = '#f3ead4'; g.fillRect(12, 12, w - 24, h - 24);
      g.fillStyle = '#7c2230'; g.textAlign = 'center'; g.font = '700 46px Georgia, serif'; g.fillText('GUÍA', w / 2, 58); g.font = '24px Georgia, serif'; g.fillText('Planta noble y sótano', w / 2, 96);
    }
  });
}

// banco de sala: bastidor de nogal, asiento capitoné con vivo y patas torneadas. (x, z) centro; «a» gira el lado largo (eje u)
function bancoNoble(K, x, z, a, largo, ancho = .72, col = VINO_A) {
  const M = patMueble(K, x, z, a), n = gfx.low ? 6 : 8;
  M.b(0, .3, 0, largo, .1, ancho, NOGAL_A, 'mu_nogal', .02).b(0, .28, 0, largo - .08, .025, ancho - .08, ORO_A, 'mu_oro', .006);
  M.cojin(0, .38, 0, largo - .02, .15, ancho - .02, col, 'mu_terciopelo', 12);
  for (const s of [-1, 1]) {
    M.eje(0, .43, s * (ancho / 2 - .035), .013, largo - .12, '#4d121c', 'mu_terciopelo', 6, { rz: Math.PI / 2 });
    M.eje(s * (largo / 2 - .035), .43, 0, .013, ancho - .12, '#4d121c', 'mu_terciopelo', 6, { rx: Math.PI / 2 });
  }
  const nb = Math.round(largo / .34);
  for (let i = 0; i < nb; i++) for (const v of [-ancho * .2, ancho * .2]) M.bola((i + .5 - nb / 2) * (largo - .2) / nb, .524, v, .018, .007, .018, '#4d121c', 'mu_terciopelo', 6);
  if (!gfx.low) for (let i = 0, m = Math.round(largo / .17); i < m; i++) for (const s of [-1, 1]) M.rombo((i + .5 - m / 2) * largo / m, .385, s * (ancho / 2 + .003), .011, .011, .008, ORO_A, 'mu_oro_fino');
  const patas = largo > 2 ? [-1, 0, 1] : [-1, 1];
  for (const u of patas) for (const v of [-1, 1]) M.torno(u * (largo / 2 - .09), 0, v * (ancho / 2 - .09), [[0, 0], [.024, 0], [.03, .025], [.022, .05], [.03, .09], [.046, .19], [.052, .23], [.028, .26], [.04, .28], [.04, .31], [0, .31]], NOGAL_A, 'mu_nogal', n);
  if (largo > 1.5) M.eje(0, .1, 0, .018, largo - .2, NOGAL_A, 'mu_nogal', 8, { rz: Math.PI / 2 });
  M.solido(largo, ancho, .55);
}

// silla de vigilante: curvada, con la chaqueta colgada y el termo al lado
function sillaVigilante(K, x, z, a, extra) {
  const M = patMueble(K, x, z, a);
  for (const s of [-1, 1]) { M.c(s * .19, 0, .18, .035, .46, .035, NOGAL_A, 'mu_nogal', { rx: .05 }).c(s * .19, 0, -.19, .035, .93, .035, NOGAL_A, 'mu_nogal', { rx: -.08 }); }
  M.cojin(0, .43, 0, .46, .07, .44, '#2f4a3c', 'mu_terciopelo', 10).b(0, .41, 0, .44, .035, .42, NOGAL_A, 'mu_nogal', .01).b(0, .84, -.255, .44, .1, .035, NOGAL_A, 'mu_nogal', .014).c(0, .66, -.24, .4, .045, .025, NOGAL_A, 'mu_nogal');
  if (extra) M.cojin(0, .5, -.29, .5, .44, .07, '#28364a', 'liso', 10, { rx: -.08 }).cil(.34, 0, .02, .045, .26, '#8f979c', 'mu_oro_fino', 10).cil(.34, .26, .02, .035, .05, '#22282c', 'liso', 8);
  M.solido(.5, .5, .9);
}

// sonda de humedad y temperatura en la pared: caja con pantalla, piloto y cable
function sondaHumedad(K, x, y, z, a) {
  const M = patMueble(K, x + Math.sin(a) * .3, z + Math.cos(a) * .3, a);
  M.b(0, y, -.275, .11, .15, .045, '#e9e6de', 'liso', .012).c(0, y + .075, -.25, .075, .045, .004, '#9fc4a8', 'luz').luz(.032, y + .035, -.25, .012, .012, .004, '#5dff86').c(0, y + .15, -.285, .008, .5, .008, '#cfcac0');
  for (let i = 0; i < 3; i++) M.c(0, y + .018 + i * .012, -.252, .07, .004, .004, '#8d8a84');
}

// rejilla de climatización en el suelo
function rejillaClima(K, x, z, a, largo = 1.2) {
  const M = patMueble(K, x, z, a);
  M.c(0, .001, 0, largo, .008, .26, '#8a7440', 'mu_oro').c(0, .008, 0, largo - .06, .003, .2, '#15120d', 'liso');
  const L = M.lote('mu_oro_fino');
  for (let i = 0, n = Math.round(largo / (gfx.low ? .2 : .11)); i < n; i++) { const u = (i + .5 - n / 2) * (largo - .06) / n, p = (e, v) => { const [X, Z] = M.mundo(u + e, v); return [X, .013, Z]; }; L.quad(p(-.014, .1), p(.014, .1), p(.014, -.1), p(-.014, -.1), [[0, 0], [1, 0], [1, 1], [0, 1]], '#a58c4e'); }
}

function extintorNoble(K, x, z, a) {
  const M = patMueble(K, x + Math.sin(a) * .3, z + Math.cos(a) * .3, a);
  M.torno(0, .42, -.2, [[0, 0], [.07, 0], [.08, .02], [.08, .4], [.065, .45], [.03, .475], [.03, .5], [0, .5]], '#b4231b', 'mu_oro_fino', 14);
  M.cil(0, .92, -.2, .022, .05, '#22272b', 'mu_oro_fino', 8).b(.035, .965, -.2, .11, .016, .025, '#22272b', 'mu_oro_fino', .004).tubo([[-.02, .94, -.19], [-.12, .92, -.17], [-.13, .7, -.14], [-.07, .52, -.13]], .014, '#14171a', 'liso', 10);
  M.c(0, .62, -.119, .09, .13, .003, '#efe9d8').b(0, .84, -.285, .06, .06, .03, '#4a5054', 'mu_oro_fino', .006);
  K.hojaPared('ma_rotulos', 7, x + Math.sin(a) * .015, 1.3, z + Math.cos(a) * .015, .34, .114, a);
}

// señal verde de salida, con su caja
function salidaNoble(K, x, y, z, a, w = .5) {
  const M = patMueble(K, x + Math.sin(a) * .3, z + Math.cos(a) * .3, a);
  M.b(0, y - w / 6 - .012, -.27, w + .03, w / 3 + .024, .06, '#d7d9d4', 'liso', .006);
  K.hojaPared('ma_rotulos', 6, x + Math.sin(a) * .065, y, z + Math.cos(a) * .065, w, w / 3, a);
}

// cartela de sala en bronce dorado
function cartelaSalaNoble(K, i, x, y, z, a, w = .72) {
  const M = patMueble(K, x + Math.sin(a) * .3, z + Math.cos(a) * .3, a);
  M.b(0, y - w / 6 - .025, -.285, w + .05, w / 3 + .05, .025, ORO_A, 'mu_oro', .008);
  K.hojaPared('ma_rotulos', i, x + Math.sin(a) * .03, y, z + Math.cos(a) * .03, w, w / 3, a);
}

function papeleraNoble(K, x, z) {
  const M = patMueble(K, x, z, 0);
  M.torno(0, 0, 0, [[0, 0], [.16, 0], [.17, .04], [.15, .06], [.15, .62], [.18, .66], [.18, .7], [.14, .72], [.12, .66], [0, .66]], '#77633a', 'mu_oro_fino', 14).aro(0, .5, 0, .152, .008, ORO_A, 'mu_oro_fino', { rx: Math.PI / 2 }, 16);
  M.solido(.36, .36, .75);
}

// cámara de bóveda en lo alto de una esquina
function camaraNoble(K, x, y, z, a) {
  const M = patMueble(K, x, z, a);
  M.b(0, y, 0, .09, .05, .09, '#d5d8d6', 'liso', .01).bola(0, y - .02, 0, .065, .06, .065, '#14181c', 'mu_oro_fino', 10).luz(0, y + .012, .046, .012, .012, .004, '#ff3b30');
}

// postes de latón con cordón de terciopelo entre los puntos dados
function cordonNoble(K, pts) {
  const n = gfx.low ? 6 : 8;
  for (const [x, z] of pts) patMueble(K, x, z).torno(0, 0, 0, [[0, 0], [.15, 0], [.15, .025], [.07, .06], [.028, .09], [.024, .8], [.045, .83], [.05, .89], [.028, .93], [0, .95]], '#c8a24a', 'mu_oro', n);
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, az] = pts[i], [bx, bz] = pts[i + 1], mx = (ax + bx) / 2, mz = (az + bz) / 2;
    patMueble(K, mx, mz).tubo([[ax - mx, .86, az - mz], [(ax - mx) * .45, .72, (az - mz) * .45], [0, .69, 0], [(bx - mx) * .45, .72, (bz - mz) * .45], [bx - mx, .86, bz - mz]], .022, '#7d1e2b', 'mu_terciopelo', gfx.low ? 6 : 10, 6);
    K.solido(mx, mz, Math.abs(bx - ax) + .2, Math.abs(bz - az) + .2, .9);
  }
}

export { NOGAL_A, bancoNoble, camaraNoble, cartelaSalaNoble, cordonNoble, extintorNoble, papeleraNoble, rejillaClima, rotulosNobles, salidaNoble, sillaVigilante, sondaHumedad };
