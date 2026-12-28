/* Mobiliario rico de S1 Egipto, S2 Tesoro del Delfín, S3 Oficinas y S4 Dirección Subterránea.
   Todo en lotes (K.c, K.g, K.cil, K.torno, K.hoja/hojaPared) para máximo detalle y mínimo coste. */
import { gfx } from '../../motor/gfx.js';

function sillaOficina(K, x, z, a, col = '#2a343d') {
  const s = Math.sin(a), k = Math.cos(a);
  K.cil(x, 0, z, .26, .04, .06, '#22262a', 6, 'metal');
  K.cil(x, .06, z, .035, .035, .38, '#383e44', 6, 'metal');
  K.g(x, .44, z, .46, .06, .44, a, col, 'liso');
  K.g(x - s * .21, .72, z - k * .21, .44, .46, .06, a, col, 'liso');
}

function escritorioOficina(K, x, z, a, hojaId, idxPant) {
  const s = Math.sin(a), k = Math.cos(a);
  const p = (u, v) => [x + u * k + v * s, z - u * s + v * k];
  // tablero y cajoneras con patas
  K.g(x, .72, z, 1.85, .06, .92, a, '#6d4c30', 'mu_nogal');
  for (const u of [-.78, .78]) {
    const [px, pz] = p(u, 0);
    K.g(px, 0, pz, .18, .72, .84, a, '#3b4248', 'metal');
  }
  const [cx, cz] = p(.58, 0); K.g(cx, .04, cz, .44, .66, .76, a, '#523822', 'mu_nogal');
  // monitor + pie + teclado + taza + pila de expedientes
  const [mx, mz] = p(-.1, -.22);
  K.g(mx, .78, mz, .12, .16, .08, a, '#22262a', 'metal');
  K.g(mx, .92, mz, .56, .34, .05, a, '#1c2024', 'liso');
  K.hojaPared(hojaId, idxPant, mx + s * .03, 1.09, mz + k * .03, .5, .28, a);
  const [tx, tz] = p(-.1, .14); K.g(tx, .78, tz, .42, .025, .15, a, '#2a2e32', 'liso');
  const [kx, kz] = p(.38, .18); K.cil(kx, .78, kz, .045, .042, .1, '#e8e2d6', 8, 'liso');
  const [px2, pz2] = p(-.62, .08);
  for (let i = 0; i < 4; i++) K.g(px2, .78 + i * .032, pz2, .26, .028, .32, a + i * .08, ['#e8dfd0', '#c85a3a', '#4a7a96', '#d9b44a'][i], 'liso');
  const [sx, sz] = p(0, .74); sillaOficina(K, sx, sz, a + Math.PI);
  K.solido(x, z, Math.abs(k) * 1.9 + Math.abs(s) * 1.1, Math.abs(s) * 1.9 + Math.abs(k) * 1.1, .9);
}

function estanteriaArchivo(K, x, z, a, ancho = 2.0, alto = 2.2) {
  const s = Math.sin(a), k = Math.cos(a), cols = ['#8c2f2f', '#2f5d50', '#33507a', '#c79a3a', '#d8d0be', '#4a3b33'];
  K.g(x, 0, z, ancho, alto, .42, a, '#485056', 'metal');
  for (let nv = 0; nv < 4; nv++) {
    const y = .14 + nv * .5;
    for (let i = 0; i < 9; i++) {
      const u = -ancho / 2 + .14 + i * (ancho - .28) / 8;
      const h = .28 + ((i * 5 + nv * 3) % 4) * .035;
      K.g(x + u * k + s * .05, y, z - u * s + k * .05, .14, h, .28, a, cols[(i * 3 + nv * 2) % 6], 'liso');
    }
  }
  K.solido(x, z, Math.abs(k) * ancho + Math.abs(s) * .48, Math.abs(s) * ancho + Math.abs(k) * .48, alto);
}

function amueblaAntiguoYOficinas(K, focos) {
  const seg = gfx.low ? 6 : 12;

  /* ---------- S1 · EGIPTO Y ANTIGÜEDAD ---------- */
  for (let i = 0; i < 6; i++) K.c(0, i * .22, 14.2 + i * .26, 2.8, .22, .28, '#d8d0bf', false, 'mu_marmol');
  K.hojaPared('sot_papeles', 0, 0, 2.45, 15.82, 2.5, .6, Math.PI);
  // Pasillo alfombrado oscuro y sarcófago real escalonado con máscara dorada y 4 vasos canopos
  K.c(0, .01, 10.0, 4.4, .03, 9.2, '#3d2a20', false, 'mu_terciopelo');
  K.c(0, 0, 9.6, 2.1, .28, 3.4, '#5a4d3c', true, 'mu_piedra');
  K.c(0, .28, 9.6, 1.55, .28, 2.8, '#6e5e49', false, 'mu_piedra');
  K.c(0, .56, 9.6, 1.05, .74, 2.25, '#8c724c', false, 'mu_egipto');
  K.c(0, 1.3, 9.6, 1.12, .18, 2.34, '#c8a24a', false, 'mu_oro');
  // Máscara dorada esculpida sobre la tapa
  K.torno(0, 1.48, 8.95, [[0, 0], [.22, 0], [.24, .12], [.18, .22], [0, .24]], '#e2bf58', seg, 'mu_oro');
  // Cartuchos jeroglíficos en los costados del sarcófago
  K.hojaPared('sot_papeles', 1, -.54, .95, 9.6, 1.8, .48, -Math.PI / 2);
  K.hojaPared('sot_papeles', 1, .54, .95, 9.6, 1.8, .48, Math.PI / 2);
  // 4 vasos canopos torneados en pedestales alrededor del sarcófago
  const pCan = [[0, 0], [.12, 0], [.14, .18], [.17, .38], [.11, .48], [.13, .62], [0, .66]];
  for (const sx of [-1.85, 1.85]) for (const sz of [8.2, 11.0]) {
    K.c(sx, 0, sz, .52, .95, .52, '#4a3d30', true, 'mu_piedra');
    K.torno(sx, .95, sz, pCan, '#d8c5a0', seg, 'mu_marmol');
  }
  // 4 columnas papiriformes + 6 ánforas grecorromanas torneadas junto a las paredes
  const pPap = [[0, 0], [.36, 0], [.28, .24], [.22, 3.6], [.34, 4.1], [.28, 4.35], [0, 4.35]];
  for (const sx of [-4.2, 4.2]) for (const sz of [6.5, 12.5]) { K.torno(sx, 0, sz, pPap, '#c9b28a', seg, 'mu_egipto'); K.solido(sx, sz, .7, .7, 4.4); }
  const pAnf = [[0, 0], [.08, 0], [.24, .34], [.28, .66], [.12, .92], [.17, 1.05], [0, 1.05]];
  for (const [ax, az, col] of [[4.8, 5.8, '#b56e45'], [4.8, 8.2, '#a35b38'], [4.8, 10.6, '#c8875a'], [4.8, 13.6, '#9c5234'], [-4.8, 5.8, '#b56e45'], [-4.8, 14.2, '#c8875a']]) {
    K.c(ax, 0, az, .72, .55, .72, '#4c4134', true, 'mu_piedra');
    K.torno(ax, .55, az, pAnf, col, seg, 'liso');
  }
  // Estela funeraria iluminada en pared Este y bancos de piedra
  K.c(5.65, 0, 9.6, .35, 2.7, 1.9, '#b59d78', true, 'mu_egipto');
  K.hojaPared('sot_papeles', 1, 5.46, 1.5, 9.6, 1.6, 1.9, -Math.PI / 2);
  K.c(-2.6, 0, 6.0, 2.0, .46, .68, '#d8d0bf', true, 'mu_marmol');
  K.c(2.6, 0, 6.0, 2.0, .46, .68, '#d8d0bf', true, 'mu_marmol');
  focos.push({ x: 0, y: 4.1, z: 9.6, c: '#ffe3ad', i: 15, al: 11 }, { x: 4.2, y: 3.6, z: 9.6, c: '#ffd998', i: 9, al: 7 });

  /* ---------- S2 · TESORO DEL DELFÍN Y ROMÁNICO ---------- */
  const pCopa = [[0, 0], [.14, 0], [.05, .14], [.04, .32], [.18, .48], [.2, .64], [.14, .68], [0, .68]];
  const pRel = [[0, 0], [.18, 0], [.18, .12], [.12, .22], [.16, .48], [.22, .62], [0, .78]];
  for (const [vx, vz, tipo] of [[-12, 11.2, 0], [-9.2, 13.8, 1], [-14.8, 13.8, 0], [-9.2, 8.2, 1], [-14.8, 8.2, 0], [-16.2, 11.2, 1]]) {
    K.c(vx, 0, vz, 1.15, 1.02, 1.15, '#2b2520', true, 'mu_ebano');
    K.c(vx, 1.02, vz, 1.2, .06, 1.2, '#c8a24a', false, 'mu_oro');
    K.torno(vx, 1.08, vz, tipo ? pRel : pCopa, tipo ? '#e2c058' : '#d4af37', seg, 'mu_oro');
    // columnas finas de latón en las 4 esquinas de la vitrina (sin caja opaca que tape el tesoro!)
    for (const dx of [-.52, .52]) for (const dz of [-.52, .52]) K.c(vx + dx, 1.08, vz + dz, .04, .92, .04, '#c8a24a', false, 'mu_oro');
    K.c(vx, 2.0, vz, 1.16, .06, 1.16, '#2b2520', false, 'mu_ebano');
    K.luz(vx, 1.97, vz, .5, .02, .5, '#fff1cc');
  }
  // Fresco románico en pared Norte y banco central
  K.hojaPared('sot_papeles', 2, -12, 2.5, 15.82, 4.2, 2.2, Math.PI);
  K.c(-12, 0, 7.2, 2.4, .46, .75, '#4e2e1b', true, 'mu_nogal');
  K.c(-12, .46, 7.2, 2.32, .08, .68, '#7c2230', false, 'mu_terciopelo');
  // Vitrina especial con falso fondo al Conducto S11 en (-16.6, 6.8)
  K.c(-16.5, 0, 7.5, .85, 1.0, .85, '#3b2e22', true, 'mu_nogal');
  K.hojaPared('sot_papeles', 3, -16.5, 1.5, 6.18, 1.1, .55, 0);

  /* ---------- S3 · OFICINAS SUBTERRÁNEAS Y ARCHIVO ---------- */
  escritorioOficina(K, -3.2, -2.5, 0, 'sot_papeles', 4);
  escritorioOficina(K, 2.8, -2.5, 0, 'sot_papeles', 5);
  escritorioOficina(K, -3.2, 1.4, Math.PI, 'sot_papeles', 4);
  escritorioOficina(K, 2.8, 1.4, Math.PI, 'sot_papeles', 5);
  // Tarjeta de seguridad brillante sobre escritorio (-2.2, -2.2)
  K.c(-2.4, .79, -2.2, .18, .02, .12, '#3ee6e0', false, 'luz');
  // Estanterías de archivo llenas + máquina de café + fotocopiadora + tablón de corcho
  estanteriaArchivo(K, -5.65, -4.2, Math.PI / 2, 2.4, 2.3);
  estanteriaArchivo(K, 5.65, -4.2, -Math.PI / 2, 2.4, 2.3);
  estanteriaArchivo(K, 5.65, 1.6, -Math.PI / 2, 2.4, 2.3);
  K.c(-4.8, 0, 3.3, .85, 1.65, .75, '#2b3036', true, 'metal'); // máquina de café
  K.luz(-4.8, 1.25, 2.91, .45, .14, .03, '#ffb84a');
  K.hojaPared('sot_papeles', 6, 0, 2.5, -5.82, 2.8, .65, 0); // aviso seguridad x2
  K.hojaPared('sot_papeles', 7, -5.82, 1.85, 1.5, 1.6, 1.0, Math.PI / 2); // tablón de corcho con notas

  /* ---------- S4 · DIRECCIÓN SUBTERRÁNEA ---------- */
  K.c(-11.5, .01, -1.0, 5.8, .025, 4.4, '#6e1f2b', false, 'mu_terciopelo'); // alfombra noble
  K.c(-11.5, 0, -1.2, 2.8, .78, 1.25, '#4e2e1b', true, 'mu_nogal');
  K.c(-11.5, .78, -1.2, 1.1, .02, .65, '#21543d', false, 'liso'); // vade verde
  K.hoja('sot_papeles', 8, -12.3, .8, -1.1, .65, .48, .12); // plano del túnel desplegado en la mesa!
  // Lámpara de banquero con tulipa verde + sillón director + 2 sillones de visitas
  K.cil(-10.5, .78, -1.5, .09, .05, .32, '#c8a24a', 8, 'mu_oro');
  K.luz(-10.5, 1.12, -1.5, .28, .1, .16, '#5fe08a');
  sillaOficina(K, -11.5, -2.15, 0, '#5a1e24');
  for (const dx of [-.85, .85]) sillaOficina(K, -11.5 + dx, .1, Math.PI, '#4a2b1c');
  // Librerías llenas de pared a pared + caja fuerte blindada + llegada Trampilla T1
  estanteriaArchivo(K, -11.5, -5.68, 0, 5.2, 2.5);
  estanteriaArchivo(K, -16.68, -1.0, Math.PI / 2, 3.6, 2.5);
  K.c(-14.6, 0, -3.5, 1.15, 1.45, .95, '#32383e', true, 'metal');
  K.luz(-14.01, 1.05, -3.5, .04, .16, .24, '#5fe08a');
  K.hojaPared('sot_papeles', 9, -15.2, 2.3, 3.82, 2.2, .52, Math.PI); // rótulo Trampilla 1819
}

export { amueblaAntiguoYOficinas, estanteriaArchivo, sillaOficina };
