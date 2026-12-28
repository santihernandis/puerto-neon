/* Muebles de trabajo de la zona C: sillas, mesas con cajones, archivadores, estanterías de archivo,
   tazas, papeles, lámparas, plantas y abrigos. Todo en el marco del mueble (ver bajo_comun.js). */
import { gfx } from '../../motor/gfx.js';

// silla de oficina con cinco patas, asiento mullido y brazos; f positivo es el frente
function bjSilla(S, col = '#2a343d', brazos = true, u = 0, f = 0) {
  const n = '#1b1d20';
  for (let i = 0; i < 5; i++) { const t = i * Math.PI * .4; S.tubo([u, .09, f], [u + Math.sin(t) * .28, .06, f + Math.cos(t) * .28], .022, n, 'metal', 5); S.bola(u + Math.sin(t) * .28, .035, f + Math.cos(t) * .28, .03, .035, .03, n, 'liso', 6); }
  S.cil(u, .08, f, .03, .03, .34, '#8a9096', 8, 'metal'); S.b(u, .42, f, .46, .03, .44, n);
  S.b(u, .45, f, .44, .045, .42, col); S.bola(u, .495, f, .2, .025, .19, col, 'liso', 10);
  S.tubo([u, .43, f - .18], [u, .68, f - .27], .022, n, 'metal', 6);
  S.perfil([[-.17, 0], [.17, 0], [.21, .12], [.2, .4], [.13, .47], [-.13, .47], [-.2, .4], [-.21, .12]], u, .6, f - .255, .055, col); S.bola(u, .73, f - .225, .15, .065, .018, col, 'liso', 8);
  if (brazos) for (const s of [-1, 1]) { S.tubo([u + s * .22, .45, f - .05], [u + s * .27, .65, f - .02], .016, n, 'metal', 5); S.b(u + s * .27, .65, f, .055, .03, .27, n); }
}

// estantería abierta con cajas y archivadores de anillas; la espalda hacia -f
function bjArchivo(S, ancho, alto) {
  const C = ['#8c2f2f', '#2f5d50', '#33507a', '#c79a3a', '#d8d0be', '#4a3b33'], n = '#50565c';
  for (const u of [-ancho / 2 + .02, 0, ancho / 2 - .02]) for (const f of [-.2, .2]) S.b(u, 0, f, .035, alto, .035, n, 'metal');
  S.b(0, 0, -.21, ancho, alto, .012, '#383d42', 'metal');
  const baldas = Math.floor((alto - .1) / .42);
  for (let j = 0; j <= baldas; j++) S.b(0, .1 + j * .42, 0, ancho, .028, .44, n, 'metal');
  for (let j = 0; j < baldas; j++) {
    const y = .128 + j * .42; let u = -ancho / 2 + .1, i = j * 5;
    while (u < ancho / 2 - .2) {
      i++;
      if ((i * 7) % 11 < 3) { const a = .3; if (u + a > ancho / 2 - .06) break; S.b(u + a / 2, y, .03, a, .25, .34, '#a8865a'); S.b(u + a / 2, y + .25, .03, a + .01, .035, .35, '#8a6c46'); S.b(u + a / 2, y + .09, .202, .13, .07, .004, '#efe9da'); u += a + .03; continue; }
      const a = .075 + (i % 3) * .012, h = .3 + (i % 4) * .012, c = C[(i * 5 + j) % 6], cae = (i % 13) === 0;
      S.g(u + a / 2 + (cae ? .03 : 0), y + h / 2, .03, a - .008, h, .3, c, 'liso', 0, 0, cae ? -.22 : 0);
      if (!gfx.low) { S.b(u + a / 2, y + h * .55, .182, a * .6, .09, .004, '#e8e2d2'); S.b(u + a / 2, y + .05, .183, .022, .022, .006, '#17181a'); }
      u += a + (cae ? .07 : .002);
    }
  }
  S.sol(0, 0, ancho, .46, alto);
}

// taza con asa y café
function bjTaza(S, u, y, f, col = '#e8e2d6', asa = 0) {
  S.torno(u, y, f, [[0, 0], [.036, 0], [.042, .012], [.043, .098], [.037, .098], [.036, .03], [0, .026]], col, 'liso', 10);
  S.cil(u, y + .05, f, .037, .037, .03, '#3a2416', 10); S.aro(u + Math.cos(asa) * .05, y + .052, f + Math.sin(asa) * .05, .025, .007, col, 'liso', 0, -asa, 8);
}
// pila de papeles y carpetas, cada uno un poco torcido
function bjPila(S, pap, u, y, f, n, giro = 0, hoja = 'folio1') {
  const C = ['#e8dfd0', '#c8603a', '#4a7a96', '#d9b44a', '#e8e4da', '#5a7a4a'];
  for (let i = 0; i < n; i++) S.g(u + ((i * 7) % 5 - 2) * .006, y + .008 + i * .016, f + ((i * 3) % 5 - 2) * .005, .23, .015, .31, C[(i * 5 + n) % 6], 'liso', giro + ((i * 11) % 7 - 3) * .045);
  pap.tumbada(S, hoja, u, y + n * .016 + .004, f, .21, .297, giro + .08);
}
// flexo articulado encendido
function bjFlexo(S, u, y, f, col = '#2a2d31', lado = 1) {
  S.cil(u, y, f, .08, .075, .025, col, 12, 'metal'); S.tubo([u, y + .02, f], [u + lado * .06, y + .26, f - .02], .009, col, 'metal', 5); S.tubo([u + lado * .06, y + .26, f - .02], [u - lado * .09, y + .42, f + .06], .009, col, 'metal', 5);
  S.torno(u - lado * .11, y + .34, f + .08, [[.075, 0], [.06, .045], [.03, .085], [0, .095]], col, 'metal', 10); S.cil(u - lado * .11, y + .345, f + .08, .05, .05, .006, '#ffeab0', 10, 'luz');
}
// planta en maceta: hojas anchas en abanico sobre tallos
function bjPlanta(S, u, f, alto = 1.1, y = 0) {
  S.torno(u, y, f, [[0, 0], [.13, 0], [.18, .3], [.2, .32], [.17, .33], [.16, .29], [0, .29]], '#a85a3a', 'liso', 14); S.cil(u, y + .27, f, .15, .15, .03, '#2a1a10', 12);
  const n = gfx.low ? 8 : 15;
  for (let i = 0; i < n; i++) {
    const t = i * 2.4, q = .08 + (i % 4) * .05, h = y + .3 + alto * (.35 + .65 * ((i * 7) % n) / n), x = u + Math.sin(t) * q, z = f + Math.cos(t) * q;
    S.tubo([u, y + .28, f], [x, h - .08, z], .006, '#3a5a2a', 'liso', 4);
    S.g(x + Math.sin(t) * .09, h, z + Math.cos(t) * .09, .12, .006, .22, ['#2f6a34', '#3c7c3e', '#28582e', '#4a8a3a'][i % 4], 'liso', t, -.45 + (i % 3) * .2);
    S.bola(x + Math.sin(t) * .19, h + .04 - (i % 3) * .02, z + Math.cos(t) * .19, .045, .008, .045, '#336e36', 'liso', 6);
  }
}
// abrigo colgado de un gancho: hombros, cuerpo que cae, mangas y bufanda
function bjAbrigo(S, u, y, f, col, bufanda) {
  S.bola(u, y - .05, f, .03, .03, .03, '#8a9096', 'metal', 6);
  S.bola(u, y - .2, f + .06, .24, .1, .09, col, 'liso', 10);
  S.torno(u, y - 1.02, f + .06, [[0, 0], [.19, 0], [.165, .4], [.2, .76], [.14, .86], [0, .9]], col, 'liso', 10);
  for (const s of [-1, 1]) S.tubo([u + s * .2, y - .2, f + .06], [u + s * .25, y - .78, f + .09], .052, col, 'liso', 8);
  S.b(u, y - .7, f + .24, .01, .5, .006, '#15161a');
  if (bufanda) S.curva([[u - .1, y - .65, f + .2], [u - .07, y - .17, f + .15], [u, y - .09, f + .08], [u + .08, y - .2, f + .15], [u + .09, y - .5, f + .2]], .032, bufanda, 'liso', 12);
}

export { bjAbrigo, bjArchivo, bjFlexo, bjPila, bjPlanta, bjSilla, bjTaza };
