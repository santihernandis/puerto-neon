/* Marcos de los cuadros del Prado, distintos según la época, y la obra de museo que sostiene el tríptico:
   perfiles tallados con varios escalones, esquinas con hojas, entrecalle y bisagras de hierro. */
import { Batch, gfx } from '../../motor/gfx.js';
import { patMoldura } from '../banco/patio_piezas.js';

const MB_M = { m: new THREE.Matrix4(), q: new THREE.Quaternion(), p: new THREE.Vector3(), s: new THREE.Vector3(), e: new THREE.Euler(), geo: null, perla: null };
const mbPlano = (u, v, d) => [u, v, d];
// hoja o perla: un octaedro aplastado, que cuesta ocho triángulos
function mbGota(B, x, y, z, a, b, c, col, giro = 0, perla = false) {
  if (!MB_M.geo) for (const [k, g] of [['geo', new THREE.OctahedronGeometry(1, 0)], ['perla', new THREE.TetrahedronGeometry(1.25, 0)]]) { MB_M[k] = g; g.setIndex([...Array(g.attributes.position.count).keys()]); }
  MB_M.e.set(0, 0, giro); MB_M.m.compose(MB_M.p.set(x, y, z), MB_M.q.setFromEuler(MB_M.e), MB_M.s.set(a, b, c)); B.add(perla ? MB_M.perla : MB_M.geo, col, MB_M.m);
}
const mbCaja = (B, x, y, z, w, h, d, col) => B.box(x, y, z, w, h, d, col);
// recorre los cuatro lados a «e» metros del borde exterior: f(x, y, ángulo, i)
function mbRonda(W, H, e, paso, f) {
  const a = W / 2 - e, b = H / 2 - e; let i = 0;
  for (const [x0, y0, x1, y1] of [[-a, b, a, b], [a, b, a, -b], [a, -b, -a, -b], [-a, -b, -a, b]]) {
    const l = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.round(l / paso / 1.35)), an = Math.atan2(y1 - y0, x1 - x0);
    for (let k = 0; k < n; k++) f(x0 + (x1 - x0) * (k + .5) / n, y0 + (y1 - y0) * (k + .5) / n, an, i++);
  }
}
// ramo de acanto: abanico de hojas desde (x, y) hacia «a»
function mbRamo(B, x, y, z, a, t, col) {
  for (let i = -2; i <= 2; i += gfx.low ? 2 : 1) { const q = a + i * .62, l = t * (1 - Math.abs(i) * .17); mbGota(B, x + Math.cos(q) * l * .6, y + Math.sin(q) * l * .6, z - Math.abs(i) * .004, l * .7, l * .24, .022, col, q); }
  mbGota(B, x, y, z + .008, t * .3, t * .3, .024, '#f0d488');
}
const MB_ORO = ['#7a5a20', '#caa24a', '#e6c56c', '#a57b2c', '#dcb65a', '#8f6a24', '#f0d488', '#b48a36'];

// c: la ficha del cuadro. Devuelve los lotes por material, en medidas del propio cuadro (z sale de la pared)
function mbEstilo(c) {
  if (c.sala === 'renacimiento' || c.id === 'descendimiento') return 'tabernaculo';
  if (c.sala === 'flamencos') return 'ondulado';
  if (c.sala === 'goya') return 'clasico';
  if (c.sala === 'negras') return 'sobrio';
  return c.marco === 'ebano' || c.sala === 'meninas' ? 'negro_oro' : 'barroco';
}
function mbMarco(c) {
  const oro = new Batch(), negro = new Batch(), W = c.w, H = c.h, est = mbEstilo(c), gr = Math.max(W, H);
  const g = Math.min(.2, .07 + gr * .042), w = W + g * 2, h = H + g * 2, rico = !gfx.low;
  const perfil = (B, pts, cols) => patMoldura(B, mbPlano, w, h, pts.map(p => [p[0] * g, p[1]]), cols);
  const fin = [1.05, .04];
  if (est === 'barroco') {
    perfil(oro, [[0, 0], [0, .062], [.09, .09], [.18, .066], [.27, .074], [.36, .112], [.47, .122], [.57, .1], [.66, .062], [.78, .056], [.84, .072], [.91, .06], fin], MB_ORO);
    if (rico) { mbRonda(w, h, g * .46, .17, (x, y, a, i) => mbGota(oro, x, y, .122, .07, i % 2 ? .024 : .036, .018, i % 2 ? '#a57b2c' : '#eac96e', a + .55, true)); mbRonda(w, h, g * .85, .16, (x, y) => mbGota(oro, x, y, .072, .019, .019, .013, '#f0d488', 0, true)); }
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) mbRamo(oro, sx * (w / 2 - g * .5), sy * (h / 2 - g * .5), .128, Math.atan2(-sy, -sx), g * 1.5, '#dcb65a');
    if (gr > 1.4) for (const [x, y, a] of [[0, h / 2 - g * .45, Math.PI / 2], [0, -h / 2 + g * .45, -Math.PI / 2], [w / 2 - g * .45, 0, 0], [-w / 2 + g * .45, 0, Math.PI]]) { mbRamo(oro, x, y, .128, a, g * .95, '#dcb65a'); mbRamo(oro, x, y, .124, a + Math.PI, g * .55, '#caa24a'); }
  } else if (est === 'negro_oro') {
    perfil(negro, [[0, 0], [0, .058], [.12, .086], [.3, .07], [.34, .07]], ['#241a14', '#38281c', '#2a1e16']);
    perfil(oro, [[.3, .07], [.36, .09], [.44, .07]], MB_ORO.slice(1));
    perfil(negro, [[.44, .07], [.52, .056], [.7, .058], [.76, .07]], ['#1d1510', '#2b1f17', '#241a14']);
    perfil(oro, [[.76, .07], [.83, .084], [.93, .06], fin], ['#caa24a', '#e6c56c', '#8f6a24']);
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) { const x = sx * (w / 2 - g * .52), y = sy * (h / 2 - g * .52); mbRamo(oro, x, y, .082, Math.atan2(-sy, -sx), g * 1.25, '#caa24a'); }
    if (gr > 1.4) for (const [x, y, a] of [[0, h / 2 - g * .4, -Math.PI / 2], [0, -h / 2 + g * .4, Math.PI / 2], [w / 2 - g * .4, 0, Math.PI], [-w / 2 + g * .4, 0, 0]]) mbRamo(oro, x, y, .084, a, g * .7, '#caa24a');
    if (rico) mbRonda(w, h, g * .37, .15, (x, y) => mbGota(oro, x, y, .091, .02, .02, .01, '#f0d488', 0, true));
  } else if (est === 'ondulado') {
    perfil(negro, [[0, 0], [0, .05], [.08, .07], [.2, .056], [.26, .074], [.42, .094], [.54, .072], [.6, .08], [.72, .056], [.8, .06]], ['#17110d', '#33261d', '#1f1712', '#3a2c22']);
    perfil(oro, [[.8, .06], [.87, .074], [.93, .056], fin], ['#e6c56c', '#a57b2c', '#caa24a']);
    // el dibujo ondulado de los marcos de ébano flamencos
    for (const [e, z, col] of [[g * .14, .068, '#4a382a'], [g * .66, .074, '#53402f']]) if (rico) mbRonda(w, h, e, .075, (x, y, a, i) => mbGota(negro, x, y, z, .042, .024 + (i % 2) * .008, .012, col, a, true));
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) { const x = sx * (w / 2 - g * .42), y = sy * (h / 2 - g * .42); mbCaja(negro, x, y, .088, g * .62, g * .62, .03, '#2a1f18'); mbGota(oro, x, y, .106, g * .16, g * .16, .014, '#caa24a'); }
  } else if (est === 'tabernaculo') {
    perfil(oro, [[0, 0], [0, .066], [.1, .09], [.18, .064], [.22, .064]], MB_ORO.slice(1));
    perfil(negro, [[.22, .064], [.74, .064]], ['#1b2b4c']);      // entrecalle azul
    perfil(oro, [[.74, .064], [.8, .086], [.88, .062], fin], MB_ORO.slice(2));
    // grutescos dorados sobre el azul
    mbRonda(w, h, g * .48, Math.max(.18, g * 1.3), (x, y, a, i) => { if (i % 2) { mbGota(oro, x, y, .066, g * .16, g * .16, .01, '#e6c56c'); mbGota(oro, x, y, .07, g * .07, g * .07, .012, '#f0d488'); } else for (const s of [-1, 1]) mbGota(oro, x + Math.cos(a) * s * g * .18, y + Math.sin(a) * s * g * .18, .066, g * .24, g * .06, .008, '#caa24a', a + s * .5); });
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) { const x = sx * (w / 2 - g * .48), y = sy * (h / 2 - g * .48); mbCaja(oro, x, y, .07, g * .46, g * .46, .02, '#caa24a'); mbRamo(oro, x, y, .084, Math.PI / 2, g * .2, '#e6c56c'); mbRamo(oro, x, y, .082, -Math.PI / 2, g * .2, '#e6c56c'); }
    // entablamento y banco, como un retablo pequeño
    const t = g * .72, yc = h / 2;
    mbCaja(oro, 0, yc + t * .14, .05, w + t * .25, t * .28, .1, '#caa24a'); mbCaja(negro, 0, yc + t * .52, .035, w, t * .48, .07, '#1b2b4c'); mbCaja(oro, 0, yc + t * .84, .058, w + t * .5, t * .16, .116, '#e6c56c'); mbCaja(oro, 0, yc + t * 1.0, .068, w + t * .8, t * .16, .136, '#a57b2c');
    for (let i = -3; i <= 3; i++) mbRamo(oro, i * w / 7.5, yc + t * .5, .074, Math.PI / 2, t * .24, '#caa24a');
    if (rico) for (let i = 0, n = Math.round(w / .14); i < n; i++) mbCaja(oro, (i + .5) / n * w - w / 2, yc + t * .72, .075, .03, .035, .05, '#dcb65a');
    mbCaja(oro, 0, -yc - t * .12, .06, w + t * .5, t * .24, .12, '#caa24a'); mbCaja(negro, 0, -yc - t * .48, .035, w, t * .48, .07, '#1b2b4c'); mbCaja(oro, 0, -yc - t * .84, .055, w + t * .3, t * .24, .11, '#a57b2c');
    for (let i = -4; i <= 4; i++) mbGota(oro, i * w / 9.6, -yc - t * .48, .072, t * .1, t * .16, .012, '#e6c56c', i % 2 ? .5 : -.5);
  } else if (est === 'clasico') {
    perfil(oro, [[0, 0], [0, .074], [.07, .092], [.14, .074], [.18, .082], [.26, .06], [.56, .052], [.62, .082], [.74, .096], [.82, .07], [.88, .074], fin], ['#8f6a24', '#e6c56c', '#a57b2c', '#dcb65a', '#7a5a20', '#b99440']);
    // laurel en la entrecalle, ovas en el borde y rosetas en tacos en las esquinas
    if (rico) { mbRonda(w, h, g * .42, .27, (x, y, a, i) => { for (const s of [-1, 1]) mbGota(oro, x + Math.sin(a) * s * g * .06, y - Math.cos(a) * s * g * .06, .06, .12, .028, .01, i % 2 ? '#e6c56c' : '#caa24a', a - s * .55, true); }); mbRonda(w, h, g * .73, .19, (x, y, a) => mbGota(oro, x, y, .097, .032, .027, .013, '#f0d488', a, true)); }
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) { const x = sx * (w / 2 - g * .5), y = sy * (h / 2 - g * .5); mbCaja(oro, x, y, .056, g * 1.04, g * 1.04, .112, '#b48a36'); mbCaja(oro, x, y, .12, g * .78, g * .78, .016, '#dcb65a'); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; mbGota(oro, x + Math.cos(a) * g * .2, y + Math.sin(a) * g * .2, .132, g * .17, g * .08, .014, '#f0d488', a); } mbGota(oro, x, y, .14, g * .09, g * .09, .02, '#a57b2c'); }
  } else {
    perfil(negro, [[0, 0], [0, .07], [.14, .078], [.7, .05], [.82, .056]], ['#141110', '#2c2620', '#201b17']);
    perfil(oro, [[.82, .056], [.9, .062], fin], ['#a8904e', '#6e5a2c']);
  }
  return { mu_oro: oro, mu_ebano: negro };
}

/* bisagras, herrajes y marco de una tabla del tríptico, en las medidas de su grupo; w × h de la tabla, x0 su centro */
function mbTabla(grupo, mats, w, h, x0, z0, lado, caja) {
  const oro = new Batch(), negro = new Batch();
  negro.box(x0, 0, caja[0], caja[1], caja[2], caja[3], '#2b1d14');
  patMoldura(negro, (u, v, d) => [x0 + u, v, z0 + d], w + .14, h + .14, [[0, -.05], [0, .002], [.02, .014], [.045, .006]], ['#1b130f', '#35271d', '#241a14']);
  patMoldura(oro, (u, v, d) => [x0 + u, v, z0 + d], w + .14, h + .14, [[.045, .006], [.057, .016], [.074, -.004]], ['#e0bd62', '#8f6a24']);
  for (const sy of [-1, 1]) for (const sx of [-1, 1]) {      // cantoneras de hierro
    const x = x0 + sx * (w / 2 + .045), y = sy * (h / 2 + .045);
    mbCaja(oro, x - sx * .05, y, z0 + .018, .14, .028, .008, '#8a7038'); mbCaja(oro, x, y - sy * .05, z0 + .018, .028, .14, .008, '#8a7038');
    mbGota(oro, x, y, z0 + .024, .016, .016, .01, '#f0d488');
  }
  if (lado) for (const y of [-h * .34, 0, h * .34]) {      // bisagra en el canto que gira y su pala
    const x = x0 - lado * (w / 2 + .07);
    oro.cyl(x, y, z0 - .03, .024, .024, .2, '#b99440', 10); mbGota(oro, x, y + .12, z0 - .03, .022, .03, .022, '#e0bd62'); mbGota(oro, x, y - .12, z0 - .03, .022, .03, .022, '#e0bd62');
    mbCaja(oro, x + lado * .06, y, z0 + .016, .11, .034, .008, '#8a7038'); mbGota(oro, x + lado * .12, y, z0 + .018, .03, .03, .008, '#b99440');
  }
  for (const [B, k] of [[oro, 'mu_oro'], [negro, 'mu_ebano']]) grupo.add(new THREE.Mesh(B.geo(), mats[k]));
}

export { mbMarco, mbTabla };
