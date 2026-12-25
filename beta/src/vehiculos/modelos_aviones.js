/* El reactor de pasajeros: 36 m de largo, ala baja en flecha, dos turbinas y tren de tres patas. Diseño propio. */
import { Batch } from '../motor/gfx.js';
import { aleta, barra, fuselaje, rueda } from './modelos_helicopteros.js';

let cacheReactor = null;
function reactorParts() {
  if (cacheReactor) return cacheReactor;
  const p = new Batch(), d = new Batch(), gl = new Batch(), l = new Batch(), B = { p, d, gl, l };
  const R = 1.95, Y = 4.1, sec = (z, w, y0, y1) => [z, w, y0, y1, 2.05];
  fuselaje([sec(-18, .18, 4.9, 5.4), sec(-14.5, .9, 3.6, 5.85), sec(-9, 1.75, 2.55, 6.02), sec(-4, R, Y - R, Y + R), sec(8, R, Y - R, Y + R), sec(12, R, Y - R, Y + R), sec(14.6, 1.72, 2.3, 5.75), sec(16.4, 1.2, 2.55, 5.0), sec(17.6, .55, 3.0, 4.2), sec(18, .12, 3.4, 3.75)], B,
    (x, y, z, h) => z > 14.7 && z < 16.5 && h > .6 && h < .86 && Math.abs(x) > .05, (x, y, z, h) => h < .22 ? '#c6cbd1' : '#ffffff', 32);
  // ventanillas, puertas y la franja de la compañía
  for (const s of [-1, 1]) {
    for (let z = -8; z < 12; z += .74) if (Math.abs(z - 1) > .5) d.box(s * (R - .005), Y + .35, z, .05, .42, .3, '#1c2633');
    for (const z of [13.1, -9.4, 1]) { const x = s * (z < -9 ? 1.66 : R + .008); d.box(x, Y - .1, z, .04, 1.75, .92, '#8b929b'); d.box(x + s * .012, Y - .1, z, .04, 1.62, .8, '#e9ebee'); d.box(x + s * .03, Y + .3, z, .02, .25, .2, '#1c2633'); }
    d.box(s * (R - .02), Y - .25, 1.5, .05, .16, 20, '#e0397e'); d.box(s * (R - .06), Y - .48, 1.5, .05, .07, 20, '#2a2d5c');
  }
  // alas en flecha con punta doblada, carenado central, turbinas colgadas
  for (const s of [-1, 1]) {
    aleta(p, [[s * 1.4, 3.6], [s * 16.6, -4.6], [s * 16.6, -6.2], [s * 6, -3.2], [s * 1.4, -3]], .34, '#dfe2e6', false, 3.05);
    aleta(d, [[-4.6, 3.1], [-6, 5.3], [-6.7, 5.3], [-6.2, 3.1]], .14, '#2a2d5c', true, s * 16.75);
    for (const [x, z] of [[9, -2.6], [13, -4.4]]) d.box(s * x, 2.82, z, .3, .24, 2.4, '#b9bec5');
    const nac = { p: new Proxy(d, { get: (o, k) => k === 'p' ? { push: (x, y, z) => o.p.push(x + s * 6.2, y, z) } : o[k] }), gl: d };
    fuselaje([[-1.5, .55, 1.35, 2.45, 2], [0, .95, .95, 2.85, 2], [2.4, 1.08, .82, 2.98, 2], [3.4, .98, .92, 2.88, 2]], nac, () => false, (x, y, z) => z > 2.9 ? '#c9ced4' : '#2a2d5c', 24);
    d.cyl(s * 6.2, 1.9, 3.42, .82, .82, .06, '#101216', 24, 'z'); d.cyl(s * 6.2, 1.9, 3.5, .05, .26, .34, '#c9ced4', 12, 'z'); for (let k = 0; k < 12; k++) { const a = k * .5236; barra(d, [s * 6.2, 1.9, 3.46], [s * 6.2 + Math.cos(a) * .8, 1.9 + Math.sin(a) * .8, 3.46], .035, '#4a5058', 4); }
    d.cyl(s * 6.2, 1.9, -1.9, .3, .5, .9, '#4b5058', 18, 'z'); d.box(s * 6.2, 3.0, .6, .22, .5, 2.6, '#b9bec5');
    barra(d, [s * 2.9, 2.9, -1.6], [s * 2.9, .72, -1.6], .16, '#8d949c'); for (const z of [-.95, -2.25]) rueda(d, s * 2.55, .62, z, .62), rueda(d, s * 3.25, .62, z, .62);
    barra(d, [s * 2.9, .66, -.95], [s * 2.9, .66, -2.25], .1, '#8d949c');
  }
  p.ball(0, 2.7, 0, 1.9, .65, 4.6, '#c6cbd1', 20);
  barra(d, [0, 2.4, 13.2], [0, .52, 13.4], .13, '#8d949c'); for (const s of [-.28, .28]) rueda(d, s, .46, 13.4, .46);
  // cola: deriva alta con el emblema y estabilizadores
  aleta(p, [[-10.6, 5.6], [-15.6, 11.6], [-17.8, 11.6], [-16.4, 5.3]], .36, '#ffffff', true);
  for (const s of [-1, 1]) { d.box(s * .26, 9.1, -15.3, .02, 1.6, 1.6, '#e0397e'); d.box(s * .275, 9.1, -15.3, .02, .8, .8, '#ffd166'); aleta(p, [[s * .5, -13.6], [s * 6.3, -17.4], [s * 6.3, -18.5], [s * .4, -16.6]], .2, '#dfe2e6', false, 5.0); }
  for (const [s, c] of [[-1, '#ff2530'], [1, '#25ff6a']]) l.ball(s * 16.8, 3.1, -5.2, .1, .08, .14, c, 8);
  l.ball(0, 11.75, -17, .12, .12, .12, '#ffffff', 8); l.ball(0, 6.15, 0, .14, .1, .14, '#e01020', 8); l.ball(0, 2.0, 0, .14, .1, .14, '#e01020', 8); for (const s of [-1, 1]) l.ball(s * 2.2, 2.75, 3.1, .18, .12, .1, '#fff4d8', 8);
  return cacheReactor = { paint: p.geo(), glass: gl.geo(), parts: d.geo(), lights: l.geo(), wheels: [] };
}

export { reactorParts };
