/* Lo que llena la Bóveda Cero fuera del boquete y de los pasos: dos filas más de compacto entreabierto,
   mesas de catalogación, cajas precintadas, la escalera de biblioteca con ruedas y la jaula de las cintas. */
import { gfx, seeded } from '../../motor/gfx.js';
import { loteD } from './mat_d.js';
import { rotuloD } from './boveda_rotulos.js';
import { carpetasD } from './boveda_archivo.js';

// fila de carros que corren a lo largo de z: cabeceros con volante a los dos pasillos, entreabierta por medio
function filaCompactaD(K, x, z0, semilla, letra) {
  const r = seeded(semilla), L = loteD(K, x, z0), W = 1.0, G = .74;
  for (const d of [-.36, .36]) L.caja('metal', x + d, .012, z0 + 1.3, .07, .024, 2.66, '#5a6066').caja('metal', x + d, .03, z0 + 1.3, .025, .012, 2.66, '#c4cacf');
  [0, G + .02, 2 * G + .42].forEach((u, i) => {
    const z = z0 + u + G / 2;
    L.caja('metal', x, .12, z, W, .12, G, '#2f353a').caja('metal', x, 2.27, z, W, .06, G, '#6d757b');
    for (const dx of [-.48, .48]) for (const dz of [-G / 2 + .025, G / 2 - .025]) L.caja('metal', x + dx, 1.2, z + dz, .04, 2.1, .04, '#4c5459');
    for (let n = 0; n < 5; n += gfx.low ? 2 : 1) L.caja('metal', x, .2 + n * .42, z, W - .08, .022, G - .03, '#5c656b');
    // caras con carpetas: las que dan al hueco abierto
    if (i === 1) for (let n = 0; n < 5; n++) carpetasD(K, x, .212 + n * .42, z + G / 2 - .13, 0, W - .1, r, .22);
    if (i === 2) for (let n = 0; n < 5; n++) carpetasD(K, x, .212 + n * .42, z - G / 2 + .13, Math.PI, W - .1, r, .22);
    L.caja('metal', x, 1.2, z, W - .1, 2.08, .03, '#3c4348');
    // los dos testeros de la fila van cerrados con chapa
    if (i !== 1) { const s = i ? 1 : -1, fz = z + s * (G / 2 - .008); L.caja('metal', x, 1.2, fz, W - .03, 2.12, .016, '#8f9a92').caja('metal', x, 1.2, fz + s * .012, W - .2, 1.9, .008, '#a7b1a6'); }
    for (const s of [-1, 1]) {
      const fx = x + s * (W / 2 + .008);
      L.caja('metal', fx, 1.2, z, .016, 2.16, G - .06, '#a7b1a6').caja('metal', fx + s * .009, .22, z, .006, .08, G - .14, '#6c756c');
      L.toro('metal', fx + s * .06, 1.08, z, .17, .016, '#1c2024', 'x', Math.PI * 2, 18);
      for (let k = 0; k < 3; k++) L.caja('metal', fx + s * .06, 1.08, z, .016, .016, .33, '#c4cacf', 0, 0, k * Math.PI / 3);
      L.cil('metal', fx + s * .04, 1.08, z, .04, .04, .07, '#b8934a', 10, 'x');
      rotuloD(K, letra + i, fx + s * .012, 1.82, z, .4, .1, s * Math.PI / 2);
    }
  });
  K.solido(x, z0 + 1.31, W + .08, 2.66, 2.3);
}
// mesa de catalogación: tablero, cajoneras, flexo, fichero, libro abierto y lupa
function mesaCatalogoD(K, x, z, semilla, focos) {
  const r = seeded(semilla), L = loteD(K, x, z);
  L.caja('mu_nogal', x, .76, z, 1.6, .06, .8, '#7a4d2e').caja('liso', x, .793, z, 1.2, .006, .56, '#2f4a3a');
  for (const dx of [-.72, .72]) for (const dz of [-.32, .32]) L.caja('mu_nogal', x + dx, .37, z + dz, .08, .74, .08, '#5a3a24');
  L.caja('mu_nogal', x - .48, .56, z, .5, .3, .7, '#5a3a24'); for (const s of [-1, 1]) for (let i = 0; i < 2; i++) L.caja('metal', x - .48, .5 + i * .13, z + s * .356, .14, .018, .012, '#c8a24a');
  // flexo de brazo con su charco de luz
  L.cil('metal', x + .62, .805, z + .2, .085, .085, .025, '#2b2f33', 14).tubo('metal', [[x + .62, .81, z + .2], [x + .66, 1.14, z + .2], [x + .46, 1.3, z + .1], [x + .34, 1.24, z + .05]], .012, '#b8934a', 10);
  L.cil('metal', x + .33, 1.21, z + .05, .1, .045, .1, '#1f6b45', 14).cil('luz', x + .33, 1.157, z + .05, .075, .075, .006, '#ffe8b0', 14);
  // fichero de madera con sus fichas, expedientes en pila y el que están catalogando
  L.caja('mu_nogal', x - .55, .87, z - .14, .34, .15, .3, '#8a5a36'); for (let i = 0; i < 9; i++) L.caja('liso', x - .66 + i * .028, .955 + r() * .02, z - .14, .008, .06, .24, i % 4 ? '#e9e2cc' : '#d9b44a');
  for (let i = 0; i < 6; i++) L.caja('liso', x + .56 + r() * .04, .81 + i * .028, z - .16, .24, .026, .31, ['#c9a86a', '#8d3b32', '#d6c8a4'][i % 3], (r() - .5) * .3);
  for (const s of [-1, 1]) L.caja('liso', x + s * .13, .805, z, .25, .016, .33, '#ece4cc', 0, s * .06);
  L.caja('liso', x, .806, z, .012, .022, .34, '#8d1f22');
  L.toro('metal', x + .24, .81, z + .24, .06, .012, '#c8a24a', 'y', Math.PI * 2, 16).caja('metal', x + .33, .81, z + .27, .1, .016, .022, '#2b2f33', -.3);
  // taburete
  L.cil('mu_nogal', x + .1, .5, z + .6, .18, .18, .05, '#5a3a24', 14); for (let i = 0; i < 3; i++) L.tubo('metal', [[x + .1 + Math.sin(i * 2.09) * .16, 0, z + .6 + Math.cos(i * 2.09) * .16], [x + .1, .48, z + .6]], .016, '#2b2f33', 2);
  K.solido(x, z, 1.65, .85, .85);
  focos.push({ x: x + .2, y: 1.4, z, c: '#ffdf9a', i: 2.4, al: 2.6 });
}
// pila de cajas de archivo precintadas con fleje, sello de lacre y etiqueta
function cajasD(K, x, z, semilla, alto = 3) {
  const r = seeded(semilla), L = loteD(K, x, z); let y = 0;
  for (let i = 0; i < alto; i++) {
    const w = .62 - r() * .08, h = .34 + r() * .06, d = .5 - r() * .06, a = (r() - .5) * .3, c = Math.cos(a), s = Math.sin(a), px = x + (r() - .5) * .06, pz = z + (r() - .5) * .06;
    L.caja('liso', px, y + h / 2, pz, w, h, d, ['#8a6a44', '#9c7a4c', '#73583a'][i % 3], a).caja('liso', px, y + h - .03, pz, w + .014, .06, d + .014, '#a8875a', a);
    if (gfx.low) { y += h; continue; }
    L.caja('metal', px - .17 * c, y + h / 2, pz + .17 * s, .04, h + .012, d + .02, '#3a4248', a);
    for (const e of [-1, 1]) {
      const fx = px + e * s * (d / 2 + .006), fz = pz + e * c * (d / 2 + .006);
      L.caja('liso', fx + .08 * c, y + h * .5, fz - .08 * s, .22, .13, .004, '#e9e2cc', a);
      L.cil('metal', fx - .08 * c, y + h - .07, fz + .08 * s, .032, .032, .016, '#9c1f22', 10, 'z');
    }
    y += h;
  }
  K.solido(x, z, .72, .6, Math.min(1.15, y));
}
// escalera rodante de biblioteca, con peldaños, barandilla y plataforma; sube hacia «-z + e·»
function escaleraD(K, x, z) {
  const L = loteD(K, x, z), mad = '#8a5a36', h = 1.7;
  for (const s of [-.3, .3]) {
    L.tubo('mu_nogal', [[x + s, .12, z - .55], [x + s, h, z + .25]], .035, mad, 2).tubo('mu_nogal', [[x + s, .12, z + .42], [x + s, h, z + .3]], .035, mad, 2);
    L.tubo('metal', [[x + s, .95, z - .45], [x + s, h + .75, z + .24], [x + s, h + .75, z + .48], [x + s, h, z + .46]], .016, '#c8a24a', 12);
    for (const dz of [-.55, .42]) { L.cil('metal', x + s, .075, z + dz, .075, .075, .05, '#15171a', 12, 'x'); L.caja('metal', x + s, .13, z + dz, .06, .06, .09, '#c8a24a'); }
  }
  for (let i = 1; i < 7; i++) { const t = i / 7; L.caja('mu_nogal', x, .12 + (h - .12) * t, z - .55 + .8 * t, .6, .035, .17, mad); }
  L.caja('mu_nogal', x, h, z + .36, .68, .045, .3, mad).caja('metal', x, .3, z + .42, .62, .025, .025, '#c8a24a');
  K.solido(x, z - .05, .75, 1.05, 1.1);
}
// jaula de malla con su puerta entornada y el candado, encerrando la estantería de las cintas vivas
function jaulaD(K) {
  const L = loteD(K, 8.2, -16.2), X0 = 6.1, X1 = 10.15, Z = -16.7, ZF = -15.08, H = 2.75, col = '#4a525a';
  const pano = (x0, z0, x1, z1) => {
    const dx = x1 - x0, dz = z1 - z0, l = Math.hypot(dx, dz), a = Math.atan2(-dz, dx), mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, paso = gfx.low ? .46 : .17;
    for (const y of [.08, 1.2, H]) L.caja('metal', mx, y, mz, l, .05, .05, col, a);
    for (let u = paso; u < l; u += paso) L.caja('metal', x0 + dx * u / l, H / 2, z0 + dz * u / l, .009, H - .08, .009, '#7d868e', a);
    for (let y = .24; y < H; y += paso * 1.5) L.caja('metal', mx, y, mz, l, .009, .009, '#7d868e', a);
    for (const [px, pz] of [[x0, z0], [x1, z1]]) { L.caja('metal', px, H / 2, pz, .07, H, .07, col); L.caja('metal', px, .012, pz, .16, .024, .16, col); }
  };
  pano(X0, Z, 7.7, Z); pano(8.7, Z, X1, Z); pano(X1, Z, X1, ZF);
  // la hoja, abierta hacia dentro, con travesaño de aviso y candado colgando
  pano(8.7, Z, 8.25, Z + .88);
  L.caja('metal', 8.2, H + .06, Z, 1.2, .08, .09, col).toro('metal', 7.72, 1.12, Z - .05, .045, .012, '#c4cacf', null, Math.PI, 10).caja('metal', 7.72, 1.06, Z - .05, .1, .1, .05, '#c8a24a');
  rotuloD(K, 29, 9.45, 1.62, Z - .035, .8, .2, Math.PI);
  // más cajas de cinta dentro
  for (const [x, n] of [[6.5, 4], [9.75, 3]]) for (let i = 0; i < n; i++) L.caja('metal', x, .06 + i * .1, -16.1, .36, .09, .36, i % 2 ? '#8d959b' : '#a9b0b5', i * .14).caja('liso', x, .06 + i * .1, -16.29, .18, .05, .005, '#e9e2cc', i * .14);
  K.solido((X0 + 7.7) / 2, Z, 7.7 - X0, .1, 2.7); K.solido((8.7 + X1) / 2, Z, X1 - 8.7, .1, 2.7); K.solido(X1, (Z + ZF) / 2, .1, ZF - Z, 2.7);
}
function amueblaMobiliarioD(K, focos) {
  filaCompactaD(K, 10.3, -22.55, 301, 12);
  filaCompactaD(K, 15.7, -22.55, 302, 14);
  mesaCatalogoD(K, 11.65, -23.55, 311, focos);
  mesaCatalogoD(K, 14.25, -23.55, 312, focos);
  cajasD(K, 6.6, -26.45, 321, 4); cajasD(K, 7.35, -26.55, 322, 2); cajasD(K, 6.55, -25.6, 323, 3);
  cajasD(K, 15.35, -26.35, 324, 3); cajasD(K, 16.1, -26.45, 325, 5); cajasD(K, 16.85, -26.3, 326, 2);
  cajasD(K, 6.55, -20.3, 327, 3); cajasD(K, 19.35, -15.55, 328, 4);
  escaleraD(K, 16.3, -16.35);
  jaulaD(K);
}

export { amueblaMobiliarioD };
