/* Lo que hace creíble un museo: rótulos, salida de emergencia, extintor, sonda de humedad, rejillas de clima,
   cámara, silla del vigilante y cartela de sala. Los rótulos salen todos de una misma hoja. */
import { gfx } from '../../motor/gfx.js';
import { patMueble } from '../banco/patio_piezas.js';

const MB_ROTULOS = [
  ['salida'], ['extintor'], ['sonda'],
  ['SALA 4', 'El Bosco y los flamencos', 'Tabla y óleo · siglos XV y XVI'],
  ['SALA 5', 'Renacimiento', 'Italia y Alemania · 1420-1520'],
  ['SALA 6', 'Goya · pintura de historia', 'Madrid · 1797-1814'],
  ['SALA 7', 'Pinturas Negras', 'De la Quinta del Sordo · 1819-1823'],
  ['SALA 8', 'Barroco español', 'Siglo XVII'],
  ['SOLO PERSONAL', 'Taller de Restauración', 'Llame antes de entrar'],
  ['SOLO PERSONAL', 'Almacén de Peines', 'Obras en reserva'],
  ['SIN FLASH', 'Gracias', 'La luz gasta los colores'],
  ['CLIMA CONTROLADO', '20,5 °C · 50 %', 'No abrir ventanas'],
];
function mbHojaRotulos(K) {
  K.hojas('mb_rot', 4, 3, 256, 128, (g, i, w, h) => {
    const t = MB_ROTULOS[i]; if (!t) return;
    if (t[0] === 'salida') {
      g.fillStyle = '#0f8a50'; g.fillRect(0, 0, w, h); g.fillStyle = '#f4fff8'; g.strokeStyle = '#f4fff8'; g.lineWidth = 9; g.lineCap = 'round';
      g.fillRect(150, 18, 78, 92); g.fillStyle = '#0f8a50'; g.fillRect(160, 28, 58, 82); g.fillStyle = '#f4fff8';
      g.beginPath(); g.arc(106, 30, 10, 0, 7); g.fill();
      g.beginPath(); g.moveTo(100, 46); g.lineTo(86, 74); g.lineTo(62, 100); g.moveTo(86, 74); g.lineTo(112, 86); g.lineTo(112, 110); g.moveTo(98, 50); g.lineTo(126, 64); g.moveTo(96, 50); g.lineTo(70, 56); g.stroke();
      g.beginPath(); g.moveTo(18, 64); g.lineTo(46, 46); g.lineTo(46, 82); g.fill(); g.fillRect(40, 58, 18, 12);
      return;
    }
    if (t[0] === 'extintor') {
      g.fillStyle = '#b4231c'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.fillRect(48, 30, 34, 78); g.fillRect(56, 16, 18, 14); g.fillRect(74, 18, 26, 7);
      g.textAlign = 'center'; g.font = '700 24px system-ui, sans-serif'; g.fillText('EXTINTOR', 172, 60); g.font = '15px system-ui, sans-serif'; g.fillText('CO₂ · 5 kg', 172, 88);
      return;
    }
    if (t[0] === 'sonda') {
      g.fillStyle = '#e9e8e2'; g.fillRect(0, 0, w, h); g.fillStyle = '#9fb8a0'; g.fillRect(22, 18, w - 44, 76);
      g.fillStyle = '#122117'; g.textAlign = 'left'; g.font = '700 40px monospace'; g.fillText('50%', 36, 66); g.font = '700 30px monospace'; g.fillText('20,5°', 130, 64); g.font = '13px monospace'; g.fillText('HR        TEMP', 40, 86);
      g.fillStyle = '#6a6a66'; g.font = '12px system-ui, sans-serif'; g.fillText('SONDA 07 · REVISADA', 30, 116);
      return;
    }
    g.fillStyle = '#211a14'; g.fillRect(0, 0, w, h); g.strokeStyle = '#b8964a'; g.lineWidth = 4; g.strokeRect(6, 6, w - 12, h - 12);
    g.textAlign = 'center'; g.fillStyle = '#d8bc78'; g.font = '700 19px Georgia, serif'; g.fillText(t[0], w / 2, 38, w - 24);
    g.fillStyle = '#f3ead4'; g.font = '700 22px Georgia, serif'; g.fillText(t[1], w / 2, 72, w - 24);
    g.fillStyle = '#b9ac92'; g.font = 'italic 15px Georgia, serif'; g.fillText(t[2], w / 2, 104, w - 24);
  });
}
// pone un rótulo de la hoja en la pared «m», a «u» metros y altura «y»
function mbRotulo(K, m, i, u, y, w = .5, h = .25, v = .03) { const [x, z] = m.pto(u, v); K.hojaPared('mb_rot', i, x, y, z, w, h, m.a); }
function mbCartelaSala(K, m, i, u, y = 1.75) { m.M.b(u, y - .165, .015, .62, .33, .025, '#c9a24a', 'mu_oro', .006); mbRotulo(K, m, i, u, y, .58, .29, .035); }
function mbSalida(K, m, u, y) { m.M.b(u, y - .12, .04, .5, .24, .07, '#e8e8e2', 'liso', .012); mbRotulo(K, m, 0, u, y, .46, .21, .078); m.M.luz(u, y - .135, .05, .4, .012, .04, '#bfffd8'); }
function mbExtintor(K, m, u) {
  const M = m.M;
  M.torno(u, .22, .12, [[0, 0], [.07, 0], [.085, .02], [.085, .42], [.075, .48], [.035, .53], [.025, .57], [0, .57]], '#b4231c', 'liso', 12)
    .cil(u, .79, .12, .02, .05, '#2b2b2c', 'metal', 8).c(u + .035, .84, .12, .09, .016, .025, '#2b2b2c', 'metal').c(u + .03, .815, .12, .08, .014, .022, '#3a3a3c', 'metal', { rz: -.2 })
    .tubo([[u - .015, .83, .13], [u - .11, .76, .15], [u - .115, .52, .16], [u - .1, .36, .19]], .012, '#1a1a1a', 'liso', 8, 4).cil(u - .1, .3, .19, .022, .09, '#1a1a1a', 'liso', 8, .7)
    .c(u, .42, .206, .09, .1, .004, '#e8e4da').c(u, .5, .03, .12, .05, .04, '#54585c', 'metal');
  mbRotulo(K, m, 1, u, 1.3, .34, .17);
}
function mbSonda(K, m, u, y = 2.0) { m.M.b(u, y - .08, .025, .24, .16, .045, '#e9e8e2', 'liso', .012).cil(u + .08, y + .08, .03, .006, .06, '#8a8e90', 'metal', 6); mbRotulo(K, m, 2, u, y, .2, .11, .05); }
// rejilla de clima: marco y lamas
function mbRejilla(m, u, y, w, h) {
  const M = m.M; M.c(u, y, .008, w, h, .012, '#17181a', 'liso');
  for (const s of [-1, 1]) { M.c(u, y + (s > 0 ? h - .02 : 0), .02, w + .04, .02, .014, '#8d8f8a', 'metal'); M.c(u + s * w / 2, y, .02, .02, h, .014, '#8d8f8a', 'metal'); }
  const n = gfx.low ? 4 : Math.round(h / .035);
  for (let i = 1; i < n; i++) M.c(u, y + h * i / n, .02, w, .008, .016, '#8d8f8a', 'metal', { rx: .5 });
}
function mbCamara(K, x, y, z, a) {
  const M = patMueble(K, x, z, a);
  M.cil(0, y, 0, .09, .035, '#e4e4de', 'liso', 14).bola(0, y - .01, 0, .065, .06, .065, '#15191d', 'metal', 10).bola(.02, y - .045, .035, .016, .016, .016, '#4a5a66', 'metal', 6).luz(.055, y - .004, .045, .008, .006, .008, '#ff4030');
}
// silla de vigilante con su radio y un libro olvidado
function mbSilla(K, x, z, a) {
  const M = patMueble(K, x, z, a), m = '#3a2417';
  for (const s of [-1, 1]) for (const v of [-.19, .19]) M.torno(s * .2, 0, v, [[0, 0], [.018, 0], [.024, .12], [.02, .3], [.027, .42], [0, .42]], m, 'mb_madera', 8);
  for (const s of [-1, 1]) M.c(s * .2, .42, -.2, .035, .5, .035, m, 'mb_madera', { rx: -.1 });
  M.b(0, .41, 0, .48, .045, .46, m, 'mb_madera', .012).cojin(0, .445, .01, .44, .075, .42, '#1f3a34', 'mb_tela', 10).b(0, .8, -.238, .42, .14, .03, m, 'mb_madera', .01, { rx: -.1 }).b(0, .64, -.225, .42, .05, .025, m, 'mb_madera', .008, { rx: -.1 });
  M.b(.06, .52, .02, .15, .035, .21, '#6c2b24', 'liso', .004, { ry: .5 }).b(.06, .522, .02, .14, .025, .2, '#e9e2ce', 'liso', .002, { ry: .5 });
  M.b(-.13, .52, .05, .07, .045, .15, '#22262a', 'liso', .01, { ry: -.3 }).cil(-.15, .56, -.01, .006, .09, '#22262a', 'liso', 6);
  M.solido(.5, .5, .9);
}

export { mbCamara, mbCartelaSala, mbExtintor, mbHojaRotulos, mbRejilla, mbRotulo, mbSalida, mbSilla, mbSonda };
