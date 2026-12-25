/* Ruedas de los coches de calle: neumático con flancos, disco de freno y siete llantas distintas. */
import { Batch, gfx } from '../motor/gfx.js';
const ALU = '#c6cace', OSC = '#1c1e21', cacheR = {};
// lado: 1 izquierda, -1 derecha; la cara de dentro va lisa porque no se ve
function ruedaCoche(tipo, r, w, lado) {
  const k = [tipo, r, w, lado].join(); if (cacheR[k]) return cacheR[k];
  const b = new Batch(), bajo = gfx.low, n = bajo ? 12 : gfx.quality === 'alta' ? 28 : 18, R = r * (tipo === 'acero' ? .6 : tipo === 'clasica' ? .58 : .7), torno = (pts, c, seg = n) => { const g = new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), seg); g.rotateZ(Math.PI / 2); b.add(g, c); };
  torno([[R, -w * .46], [R + .012, -w * .5], [r * .9, -w * .5], [r * .985, -w * .4], [r, -w * .2], [r, w * .2], [r * .985, w * .4], [r * .9, w * .5], [R + .012, w * .5], [R, w * .46]], '#151517');
  if (!bajo) for (const s of [-1, 1]) for (const x of [.1]) torno([[r + .0015, s * w * x - .006], [r + .0015, s * w * x + .006]], '#050506');
  const col = tipo === 'negra' ? '#26292d' : tipo === 'acero' ? '#8d9296' : ALU, h = n > 20 ? 20 : 10;
  b.cyl(-lado * w * .3, 0, 0, R, R, .012, '#0d0e10', n, 'x');
  { const s = lado;
    const X = q => s * w * q, disco = (q, ra, c, g = .012) => b.cyl(X(q), 0, 0, ra, ra, g, c, n, 'x'), radio = (q, a, ancho, r0, r1, c, gr = .035) => { const g = new THREE.BoxGeometry(gr, r1 - r0, ancho); g.translate(X(q), (r0 + r1) / 2, 0); g.rotateX(a); b.add(g, c); };
    disco(.1, R, '#0d0e10'); if (!bajo) disco(.17, R * .72, '#6f757a');
    { const g = new THREE.TorusGeometry(R * .985, .014, 5, n); g.rotateY(Math.PI / 2); g.translate(X(.46), 0, 0); b.add(g, tipo === 'clasica' ? '#dfe2e4' : col); }
    if (tipo === 'cinco' || tipo === 'negra') for (let i = 0; i < 5; i++) for (const d of tipo === 'negra' ? [-.13, .13] : [0]) radio(.36, i * 1.2566 + d, r * (d ? .07 : .17), r * .06, R, col);
    if (tipo === 'multi') for (let i = 0; i < (bajo ? 8 : 12); i++) radio(.36, i * 6.2832 / (bajo ? 8 : 12), r * .055, r * .06, R, col);
    if (tipo === 'aero') { disco(.36, R * .97, '#b3b9be', .02); for (let i = 0; i < 6; i++) radio(.4, i * 1.0472 + .2, r * .07, R * .42, R * .88, OSC, .012); }
    if (tipo === 'acero') { disco(.3, R * .97, col, .03); for (let i = 0; i < 8; i++) { const a = i * .7854; b.cyl(X(.38), Math.cos(a) * R * .72, Math.sin(a) * R * .72, r * .06, r * .06, .02, OSC, 8, 'x'); } }
    if (tipo === 'clasica') { disco(.34, R * .97, '#d9d4c6', .02); const g = new THREE.SphereGeometry(R * .62, h, 8); g.scale(.28, 1, 1); g.translate(X(.36), 0, 0); b.add(g, '#dfe2e4'); }
    else { b.cyl(X(.4), 0, 0, r * .13, r * .15, .05, col, h, 'x'); if (!bajo) for (let i = 0; i < 5; i++) { const a = i * 1.2566 + .6; b.cyl(X(.4) + s * .026, Math.cos(a) * r * .085, Math.sin(a) * r * .085, .009, .009, .012, OSC, 6, 'x'); } }
  }
  return cacheR[k] = b.geo();
}

export { ruedaCoche };
