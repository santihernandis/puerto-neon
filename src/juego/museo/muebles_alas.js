/* Mobiliario de las 9 salas restantes de Planta Noble: Rotonda Norte (escalera al sótano),
   El Bosco, Renacimiento, Goya, Pinturas Negras, Barroco, Escultura, Restauración (trampilla) y Peines (montacargas). */
import { gfx, lin } from '../../motor/gfx.js';

const PEINE_M = { grupo: null, abierto: false, x0: .5, k: 0 };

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

  // 4 y 5. EL BOSCO Y RENACIMIENTO: bancos de contemplación
  K.c(-7.2, 0, -4.0, .75, .44, 2.4, '#4e2e1b', true, 'mu_nogal');
  K.c(-7.2, .44, -4.0, .7, .09, 2.34, '#7c2230', false, 'mu_terciopelo');
  K.c(-10.5, 0, 7.0, 2.4, .44, .75, '#4e2e1b', true, 'mu_nogal');
  K.c(-10.5, .44, 7.0, 2.34, .09, .7, '#34475a', false, 'mu_terciopelo');

  // 6 y 7. GOYA Y PINTURAS NEGRAS
  K.c(14.0, 0, -15.0, 3.6, .44, 1.1, '#4e2e1b', true, 'mu_nogal');
  K.c(14.0, .44, -15.0, 3.5, .1, 1.04, '#7c2230', false, 'mu_terciopelo');
  cartelSala(K, 'mu_rot_neg', 20.8, 3.7, -15.0, 2.4, .5, -Math.PI / 2, 'PINTURAS NEGRAS', 'Francisco de Goya · 1819-1823', '#1f1f21');
  K.c(25.0, 0, -15.0, .72, .44, 2.2, '#222120', true, 'mu_ebano');

  // 8. BARROCO ESPAÑOL: banco y rótulo hacia Taller de Restauración
  K.c(-12.0, 0, -19.0, 2.2, .44, .75, '#3a2214', true, 'mu_nogal');
  cartelSala(K, 'mu_rot_rest', -10.0, 2.65, -23.82, 2.0, .46, 0, 'SOLO PERSONAL', 'Taller de Restauración y Conservación', '#24453a');

  // 9. GALERÍA DE ESCULTURA: 4 esculturas clásicas torneadas
  estatuaTorneada(K, 8.2, 12.2, '#ede6d8', .95);
  estatuaTorneada(K, 13.8, 12.2, '#ede6d8', .95);
  estatuaTorneada(K, 15.2, 14.2, '#9e8246', .85);
  estatuaTorneada(K, 6.8, 14.2, '#9e8246', .85);

  // 10. TALLER DE RESTAURACIÓN: mesa con cuadro a medio limpiar, frascos y Trampilla Secreta 1819 (T1)
  K.c(-10.0, 0, -29.5, 3.0, .86, 1.4, '#6b4a2b', true, 'mu_nogal');
  const texLimp = K.tex('mu_rest_cuadro', 256, 192, (g, w, h) => {
    // mitad izquierda con barniz oxidado amarillento, mitad derecha limpia y vibrante
    g.fillStyle = '#5e4b28'; g.fillRect(0, 0, w / 2, h);
    g.fillStyle = '#2d5c8a'; g.fillRect(w / 2, 0, w / 2, h * .55);
    g.fillStyle = '#9c362c'; g.fillRect(w / 2, h * .55, w / 2, h * .45);
    g.fillStyle = '#8b7140'; g.beginPath(); g.arc(w * .35, h * .5, 34, 0, 7); g.fill();
    g.fillStyle = '#f2d084'; g.beginPath(); g.arc(w * .65, h * .5, 34, 0, 7); g.fill();
    g.strokeStyle = '#ffffff'; g.lineWidth = 3; g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.stroke();
    g.fillStyle = '#f5f0e2'; g.font = '700 12px system-ui, sans-serif';
    g.fillText('BARNIZ 1780', 12, 18); g.fillText('LIMPIO', w / 2 + 12, 18);
  });
  K.lamina(-10.0, .89, -29.5, 1.4, 1.0, 0, texLimp, { inc: -Math.PI / 2 });
  // frascos de disolvente y lámpara flexo sobre la mesa
  for (let i = 0; i < 4; i++) K.cil(-11.1 + i * .22, .86, -29.1, .05, .04, .18, ['#d9a92f', '#5fa8d3', '#c85a3a', '#e8e4d8'][i], 8, 'liso');
  K.c(-8.9, .86, -29.8, .08, .75, .08, '#303438', false, 'metal');
  K.luz(-9.2, 1.56, -29.6, .35, .06, .18, '#fff7e0');
  focos.push({ x: -10.0, y: 2.3, z: -29.5, c: '#fff6e0', i: 11, al: 7 });
  // Trampilla Secreta de 1819 (T1 en -13.2, -26.0)
  K.c(-13.2, .01, -26.0, 1.3, .04, 1.3, '#4a3220', false, 'mu_nogal');
  K.c(-13.2, .05, -26.0, .2, .03, .2, '#c8a24a', false, 'mu_oro');

  // 11. ALMACÉN DE PEINES: raíles en techo, 3 peines fijos + 1 peine móvil deslizable + Montacargas (M1)
  for (const x of [-3.2, -1.6, 0.5, 2.2]) K.c(x, 3.42, -30.5, .09, .12, 6.2, '#4a5056', false, 'metal');
  for (const x of [-3.2, -1.6, 2.2]) {
    K.c(x, .25, -31.0, .1, 2.9, 4.2, '#5c646b', true, 'metal');
    K.c(x + .07, 1.2, -31.0, .06, 1.5, 2.0, '#b89448', false, 'mu_oro');
  }
  // Peine móvil deslizable (PEINE_M)
  const pg = new THREE.Group(); pg.position.set(.5, 0, -31.0);
  const rej = new THREE.Mesh(new THREE.BoxGeometry(.1, 2.9, 4.0), new THREE.MeshLambertMaterial({ color: lin('#6d767e') }));
  rej.position.y = 1.7;
  const emb = new THREE.Mesh(new THREE.BoxGeometry(.08, 1.6, 2.1), new THREE.MeshLambertMaterial({ color: lin('#c8a24a') }));
  emb.position.set(.08, 1.7, 0);
  pg.add(rej, emb);
  K.suelto(.5, -30.5, pg);
  PEINE_M.grupo = pg; PEINE_M.abierto = false; PEINE_M.k = 0;

  // Montacargas de Obras (M1 en x=4.6, z=-27.8)
  K.c(4.6, 0, -26.3, 2.5, 2.6, .18, '#4a5258', false, 'metal');
  K.luz(4.6, 2.75, -26.42, .45, .12, .04, '#ff9f1c');
  cartelSala(K, 'mu_rot_monta', 4.6, 2.2, -26.42, 1.9, .42, 0, 'MONTACARGAS OBRAS', 'Baja a S7 · Seguridad Sótano', '#3a1a1c');
}

export { PEINE_M, amueblaAlas };
