/* Mobiliario de la Rotonda Norte (escalera al sótano) y la Galería de Escultura; el resto de salas está en alas_*.js. */
import { gfx } from '../../motor/gfx.js';
import { amueblaZonaB } from './alas.js';

function cartelSala(K, id, x, y, z, w, h, a, linea1, linea2, fondo = '#3a2216') {
  const t = K.tex(id, 384, 96, (g, W, H) => {
    g.fillStyle = fondo; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#c8a24a'; g.lineWidth = 4; g.strokeRect(4, 4, W - 8, H - 8);
    g.fillStyle = '#f3ead4'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '700 22px Georgia, serif'; g.fillText(linea1, W / 2, linea2 ? 34 : H / 2, W - 24);
    if (linea2) { g.fillStyle = '#d8bc78'; g.font = '15px Georgia, serif'; g.fillText(linea2, W / 2, 68, W - 24); }
  });
  K.lamina(x, y, z, w, h, a, t);
}

function estatuaTorneada(K, x, z, col, esc = 1) {
  const seg = gfx.low ? 7 : 14;
  K.c(x, 0, z, .95 * esc, 1.05, .95 * esc, '#e5ddcc', true, 'mu_marmol');
  K.c(x, 1.05, z, 1.06 * esc, .09, 1.06 * esc, '#d6ccb8', false, 'mu_marmol');
  const p = [[0, 0], [.28, 0], [.24, .12], [.14, .28], [.26, .68], [.34, 1.15], [.18, 1.48], [.11, 1.62], [.17, 1.82], [.15, 2.02], [0, 2.08]]
    .map(([r, h]) => [r * esc, h * esc]);
  K.torno(x, 1.14, z, p, col, seg, col === '#9e8246' ? 'mu_oro' : 'mu_marmol');
}

function amueblaAlas(K, focos) {
  const seg = gfx.low ? 7 : 14;

  // 3. ROTONDA NORTE: 4 columnas, estatua central en bronce y boca de la Escalera Monumental (E1)
  const pCol = [[0, 0], [.34, 0], [.3, .22], [.24, .36], [.22, 6.2], [.3, 6.45], [.36, 6.7], [0, 6.7]];
  for (const sx of [-4.8, 4.8]) for (const sz of [-23.8, -16.2]) {
    K.torno(sx, 0, sz, pCol, '#ece5d6', seg, 'mu_marmol');
    K.solido(sx, sz, .7, .7, 6.7);
  }
  estatuaTorneada(K, 0, -21.2, '#9e8246', 1.15);
  // Boca de escalera hacia S1 Egipto (E1 en x=0, z=-16.5)
  K.c(0, 0, -16.5, 3.2, .12, 2.2, '#3a342d', false, 'mu_marmol_suelo');
  for (let i = 0; i < 4; i++) K.c(0, .02 - i * .06, -15.9 - i * .34, 2.7, .08, .34, '#d8d0bf', false, 'mu_marmol');
  for (const sx of [-1.6, 1.6]) K.c(sx, 0, -16.5, .16, 1.02, 2.3, '#e5ddcc', true, 'mu_marmol');
  cartelSala(K, 'mu_rot_baja', 0, 1.55, -17.65, 2.2, .52, 0, '▼ PLANTA INFERIOR (-6 m)', 'Arte Antiguo · Egipto y Tesoro del Delfín', '#2b241c');

  // 9. GALERÍA DE ESCULTURA: 4 esculturas clásicas torneadas
  estatuaTorneada(K, 8.2, 12.2, '#ede6d8', .95);
  estatuaTorneada(K, 13.8, 12.2, '#ede6d8', .95);
  estatuaTorneada(K, 15.2, 14.2, '#9e8246', .85);
  estatuaTorneada(K, 6.8, 14.2, '#9e8246', .85);

  // salas 4 a 8, 10 y 11
  amueblaZonaB(K, focos);
}

export { amueblaAlas };
