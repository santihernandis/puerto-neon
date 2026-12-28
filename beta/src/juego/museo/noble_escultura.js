/* Galería de Escultura: hornacinas pompeyanas con arco al fondo, pilastras y entablamento, las peanas
   y lo que hace falta para mirar estatuas un rato: bancos, carteles y luz rasante. */
import { gfx } from '../../motor/gfx.js';
import { patMueble } from '../banco/patio_piezas.js';
import { MARMOL_A, MARMOL_B, ORO_A, nobleArco, nobleEntablamento, noblePilastra } from './noble_piezas.js';
import { ESTATUAS_M, peanaNoble } from './noble_estatuas.js';
import { bancoNoble, camaraNoble, extintorNoble, rejillaClima, salidaNoble, sillaVigilante, sondaHumedad } from './noble_muebles.js';

// paño rojo con arco de medio punto: hace que el mármol blanco salte
function hornacina(K, x, z, a, w, alto, col = '#6d2420') {
  const s = Math.sin(a), c = Math.cos(a), r = w / 2, y0 = alto - r, L = K.lote(x + s * .3, z + c * .3, 'liso'), n = gfx.low ? 8 : 18;
  const P = (u, y, d) => [x + u * c + d * s, y, z - u * s + d * c], uv = [[0, 0], [1, 0], [1, 1], [0, 1]];
  L.quad(P(-r, .1, .012), P(r, .1, .012), P(r, y0, .012), P(-r, y0, .012), uv, col, [.75, .75, 1.05, 1.05]);
  const M = K.lote(x + s * .3, z + c * .3, 'mu_marmol'), O = K.lote(x + s * .3, z + c * .3, 'mu_oro');
  for (let i = 0; i < n; i++) {
    const t = q => Math.PI * (1 - q / n), p = (q, m, d) => P(Math.cos(t(q)) * (r + m), y0 + Math.sin(t(q)) * (r + m), d);
    L.quad(P(0, y0, .012), p(i + 1, 0, .012), p(i, 0, .012), p(i, 0, .012), uv, col);
    M.quad(p(i, 0, .09), p(i + 1, 0, .09), p(i + 1, .13, .09), p(i, .13, .09), uv, MARMOL_A);
    M.quad(p(i, 0, .012), p(i + 1, 0, .012), p(i + 1, 0, .09), p(i, 0, .09), uv, MARMOL_B, [.7, .7, .7, .7]);
    O.quad(p(i, .13, .07), p(i + 1, .13, .07), p(i + 1, .18, .07), p(i, .18, .07), uv, ORO_A);
  }
  const H = patMueble(K, x + s * .3, z + c * .3, a);
  for (const e of [-1, 1]) H.b(e * (r + .065), 0, -.25, .13, y0, .1, MARMOL_A, 'mu_marmol', .012).b(e * (r + .065), y0 - .1, -.24, .2, .1, .12, MARMOL_B, 'mu_marmol', .02).b(e * (r + .065), 0, -.24, .2, .24, .12, MARMOL_B, 'mu_marmol', .02);
  H.b(0, alto + .1, -.23, .2, .24, .14, MARMOL_A, 'mu_marmol', .03);
}

function amueblaEscultura(K) {
  for (const [x, z, a, l] of [[11, 8.15, 0, 11.7], [11, 15.85, Math.PI, 11.7], [5.15, 12, Math.PI / 2, 7.7], [16.85, 12, -Math.PI / 2, 7.7]]) nobleEntablamento(K, x, z, a, l, 4.6);
  for (const x of [5.5, 9.15, 12.85, 16.5]) noblePilastra(K, x, 15.85, Math.PI, { h: 4.6, w: .42 });
  for (const sx of [-1, 1]) for (const z of [8.55, 12, 15.45]) noblePilastra(K, 11 + sx * 5.85, z, -sx * Math.PI / 2, { h: 4.6, w: .42 });
  for (const x of [5.5, 9.15, 12.85, 16.5]) noblePilastra(K, x, 8.15, 0, { h: 4.6, w: .42 });
  for (const x of [7.3, 11, 14.7]) hornacina(K, x, 15.85, Math.PI, 2.1, 3.85);
  for (const z of [10.3, 13.7]) { hornacina(K, 5.15, z, Math.PI / 2, 1.8, 3.5, '#33463f'); hornacina(K, 16.85, z, -Math.PI / 2, 1.8, 3.5, '#33463f'); }
  nobleArco(K, 11, 8.15, 0, 3.0, 4.4, { flecha: .75 });
  ESTATUAS_M.forEach((e, i) => {
    if (!i) return;
    peanaNoble(K, e, i);
    const s = Math.sin(e.giro), c = Math.cos(e.giro);
    K.foco(e.x + s * 1.1 + c * .7, 3.6, e.z + c * 1.1 - s * .7, e.bronce ? '#ffe4b0' : '#fff4e2', 4.6, { al: 3.6 });
  });
  bancoNoble(K, 11, 11.7, 0, 1.9, .62, '#3b4b5c');
  K.hojaPared('ma_rotulos', 12, 5.16, 1.45, 12, .5, .167, Math.PI / 2);
  K.hojaPared('ma_rotulos', 12, 16.84, 1.45, 12, .5, .167, -Math.PI / 2);
  sillaVigilante(K, 16.3, 8.75, -.9, true);
  extintorNoble(K, 5.15, 15.0, Math.PI / 2);
  sondaHumedad(K, 16.85, 1.75, 12.45, -Math.PI / 2);
  for (const z of [10.3, 13.7]) { rejillaClima(K, 5.45, z, Math.PI / 2); rejillaClima(K, 16.55, z, Math.PI / 2); }
  salidaNoble(K, 11, 4.98, 8.15, 0, .55);
  camaraNoble(K, 5.55, 4.5, 8.5, .8);
}

export { amueblaEscultura };
