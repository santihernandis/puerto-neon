/* Muebles de despacho: mesa de director, sillones capitoné, chéster, biblioteca, caja fuerte, cuadros y globo. */
import { gfx } from '../../motor/gfx.js';
import { bjEn, bjSeg } from './bajo_comun.js';
import { bjPila, bjTaza } from './bajo_muebles.js';

function bjMesaDirector(S, pap) {
  const m = '#8a5232', oro = '#c9a24a';
  S.b(0, .74, 0, 2.6, .06, 1.2, m, 'mu_nogal'); S.b(0, .72, 0, 2.5, .022, 1.1, oro, 'mc_oro');
  for (const u of [-.92, .92]) {
    S.b(u, .1, 0, .66, .62, 1.0, '#6a3c22', 'mu_nogal'); S.b(u, 0, 0, .72, .1, 1.06, '#3a2416', 'mu_nogal');
    for (let i = 0; i < 3; i++) { S.b(u, .13 + i * .195, -.505, .56, .17, .016, '#7a4a2c', 'mu_nogal'); S.aro(u, .2 + i * .195, -.52, .03, .007, oro, 'mc_oro'); }
  }
  S.b(0, .18, .4, 1.18, .54, .03, '#5a3420', 'mu_nogal'); S.b(0, .28, .42, .9, .34, .012, '#7a4a2c', 'mu_nogal');
  S.b(0, .8, -.22, 1.1, .006, .56, '#1f4a36', 'mu_terciopelo');
  // los planos del túnel, desplegados y sujetos con un tintero y una lupa
  pap.tumbada(S, 'plano', -.78, .806, .04, .72, .5, .14);
  S.torno(-1.1, .806, -.2, [[0, 0], [.045, 0], [.05, .045], [.02, .06], [.025, .08], [0, .08]], '#14181c', 'mc_veta', 10);
  S.aro(-.55, .82, .14, .07, .01, oro, 'mc_oro', Math.PI / 2); S.cil(-.55, .808, .14, .066, .066, .006, '#cfe8f0', 16, 'mc_vidrio'); S.tubo([-.5, .82, .2], [-.4, .815, .32], .016, '#2a1a10', 'liso', 8);
  pap.tumbada(S, 'folio1', .02, .808, -.24, .24, .32, .05); S.g(.2, .815, -.2, .014, .014, .17, '#111', 'liso', -.5); S.g(.19, .816, -.12, .018, .018, .03, oro, 'mc_oro', -.5);
  bjPila(S, pap, .62, .8, .12, 5, -.2, 'folio3');
  // lámpara de banquero
  S.cil(1.02, .8, -.3, .09, .08, .025, oro, 14, 'mc_oro'); S.tubo([1.02, .82, -.3], [1.02, 1.1, -.3], .012, oro, 'mc_oro', 8);
  const t = new THREE.CylinderGeometry(.075, .075, .34, bjSeg(14), 1, true, -Math.PI / 2, Math.PI); t.rotateZ(Math.PI / 2); t.translate(1.02, 1.12, -.3); S.geo(t, '#2f8a58', 'mc_veta');
  S.b(1.02, 1.11, -.3, .3, .006, .09, '#fff0c0', 'luz'); for (const u of [.85, 1.19]) S.bola(u, 1.12, -.3, .012, .075, .075, '#1f6a40', 'liso', 8);
  S.tubo([1.1, 1.1, -.26], [1.1, .96, -.24], .003, oro, 'mc_oro', 4);
  // teléfono antiguo, marcos, caja de puros y café
  S.b(-.3, .8, -.36, .2, .06, .15, '#14100c'); S.cil(-.3, .86, -.34, .05, .05, .012, oro, 14, 'mc_oro'); S.curva([[-.42, .9, -.38], [-.38, .94, -.38], [-.22, .94, -.38], [-.18, .9, -.38]], .02, '#14100c', 'liso', 10, 6);
  for (const [u, g, n] of [[.45, -.4, 'retrato'], [.68, -.3, 'paisaje']]) { S.g(u, .9, -.4, .16, .2, .012, oro, 'mc_oro', g, -.14); pap.pared(S, n, u, .9, -.406, .13, .16, -.14, g + Math.PI); }
  S.b(.98, .8, .3, .28, .08, .2, '#5a2a18', 'mu_nogal'); S.b(.98, .88, .3, .29, .012, .21, oro, 'mc_oro');
  bjTaza(S, .3, .8, .2, '#f2eee4', 1); S.cil(.3, .797, .2, .075, .075, .008, '#f2eee4', 14);
  S.sol(0, 0, 2.6, 1.2, .82);
}

// sillón de cuero capitoné; «alto» es el del director
function bjSillon(S, col, alto) {
  const h = alto ? .78 : .52, k = 'liso';
  for (const u of [-.27, .27]) for (const f of [-.24, .24]) S.cil(u, 0, f, .025, .04, .18, '#3a2416', 8, 'mu_nogal');
  S.b(0, .18, 0, .68, .18, .62, col, k); S.bola(0, .38, .03, .27, .07, .27, col, k, 12);
  S.g(0, .36 + h / 2, -.28, .66, h, .13, col, k, 0, -.08); S.g(0, .36 + h, -.31, .7, .12, .15, col, k, 0, -.08);
  for (const s of [-1, 1]) { S.b(s * .34, .18, 0, .13, .38, .62, col, k); S.tubo([s * .34, .58, -.28], [s * .34, .58, .28], .075, col, k, 10); S.bola(s * .34, .58, .3, .075, .075, .03, col, k, 8); }
  if (!gfx.low) for (let j = 0; j < (alto ? 3 : 2); j++) for (let i = 0; i < 3 + (j % 2); i++) S.bola((i - (2 + (j % 2)) / 2) * .15, .56 + j * .16, -.212 - j * .012, .013, .013, .009, '#c9a24a', 'mc_oro', 6);
  S.sol(0, 0, .8, .66, .7);
}

function bjSofa(S) {
  const c = '#2f4a38', k = 'liso';
  for (const u of [-1.02, -.35, .35, 1.02]) for (const f of [-.3, .3]) S.cil(u, 0, f, .028, .042, .14, '#3a2416', 8, 'mu_nogal');
  S.b(0, .14, 0, 2.3, .22, .8, c, k);
  for (const u of [-.6, .6]) { S.b(u, .36, .07, 1.16, .1, .6, c, k); S.bola(u, .46, .08, .55, .05, .29, c, k, 12); }
  S.b(0, .36, -.3, 2.3, .42, .16, c, k); S.tubo([-1.2, .78, -.3], [1.2, .78, -.3], .1, c, k, 10);
  for (const s of [-1, 1]) { S.b(s * 1.14, .14, 0, .18, .56, .8, c, k); S.tubo([s * 1.16, .72, -.32], [s * 1.16, .72, .38], .11, c, k, 10); S.bola(s * 1.16, .72, .4, .11, .11, .03, c, k, 10); }
  if (!gfx.low) for (let j = 0; j < 2; j++) for (let i = 0; i < 8 + j; i++) S.bola((i - (7 + j) / 2) * .24, .52 + j * .14, -.215, .016, .016, .01, '#c9a24a', 'mc_oro', 6);
  S.g(-.82, .62, -.08, .36, .34, .13, '#8a2a30', 'mu_terciopelo', .2, -.18, .12); S.g(.85, .62, -.08, .36, .34, .13, '#c9a86a', 'mu_terciopelo', -.25, -.18, -.1);
  S.sol(0, 0, 2.45, .82, .7);
}

// biblioteca de cuerpo entero con puertas bajas, baldas de libros, un busto y cajas
function bjBiblioteca(S, pap, ancho, lomos) {
  const m = '#6a3e24', n = Math.round(ancho / .95), a = ancho / n;
  S.b(0, 0, -.2, ancho, 2.86, .03, '#2a1a10', 'mu_nogal');
  S.b(0, 0, 0, ancho, .09, .44, '#2a1a10', 'mu_nogal'); S.b(0, .09, -.01, ancho, .8, .42, m, 'mu_nogal'); S.b(0, .89, .01, ancho + .08, .05, .5, '#8a5a36', 'mu_nogal');
  S.b(0, 2.76, 0, ancho + .06, .1, .48, '#8a5a36', 'mu_nogal'); S.b(0, 2.86, 0, ancho + .12, .05, .54, '#c9a24a', 'mc_oro');
  for (let i = 0; i <= n; i++) S.b(-ancho / 2 + i * a, .94, 0, .06, 1.82, .42, '#8a5a36', 'mu_nogal');
  for (let i = 0; i < n; i++) {
    const u = -ancho / 2 + a / 2 + i * a;
    S.b(u, .16, .208, a - .14, .66, .014, '#7a4a2c', 'mu_nogal'); S.b(u, .24, .218, a - .28, .5, .006, '#5a3420', 'mu_nogal'); S.bola(u + (i % 2 ? -1 : 1) * (a / 2 - .12), .5, .235, .02, .02, .02, '#c9a24a', 'mc_oro', 6);
    for (let j = 0; j < 4; j++) {
      const y = .94 + j * .455; if (j) S.b(u, y, 0, a - .06, .028, .4, '#8a5a36', 'mu_nogal');
      if ((i * 3 + j) % 7 === 4) { // hueco con un objeto
        if (j % 2) { S.torno(u - .1, y + .028, .02, [[0, 0], [.07, 0], [.075, .03], [.03, .07], [.09, .13], [.07, .17], [.035, .19], [.03, .23], [0, .23]], '#e8e2d4', 'mc_veta', 12); S.bola(u - .1, y + .31, .02, .065, .082, .07, '#e8e2d4', 'mc_veta', 10); }
        else S.torno(u, y + .028, .02, [[0, 0], [.06, 0], [.03, .04], [.11, .12], [.1, .22], [.04, .28], [.055, .32], [0, .32]], '#2f5a8a', 'mc_veta', 14);
        pap.pared(S, lomos, u + .2, y + .17, .05, a * .34, .27);
      } else { pap.pared(S, lomos, u, y + .2, .1, a - .07, .34, 0, 0, ['#ffffff', '#d8d0c8', '#f4e8d8'][(i + j) % 3]); if (!gfx.low && (i + j) % 3 === 0) S.g(u + a * .2, y + .375, .1, .22, .04, .15, '#6b2420', 'liso', .2); }
    }
  }
  S.sol(0, 0, ancho, .46, 2.9);
}

// caja fuerte antigua: volante, dial, bisagras gruesas y filete
function bjCaja(S, pap) {
  const n = '#2f3a36', oro = '#c9a24a';
  for (const u of [-.46, .46]) for (const f of [-.36, .36]) S.bola(u, .07, f, .08, .075, .08, '#17191a', 'metal', 8);
  S.b(0, .12, 0, 1.14, 1.36, .9, n, 'metal'); S.b(0, 1.48, 0, 1.2, .07, .96, '#24302c', 'metal'); S.b(0, .12, 0, 1.18, .08, .94, '#24302c', 'metal');
  S.b(0, .26, .46, .94, 1.14, .05, '#3a4a44', 'metal');
  for (const [w, y] of [[.82, .34], [.82, 1.31]]) S.b(0, y, .49, w, .012, .006, oro, 'mc_oro'); for (const u of [-.41, .41]) S.b(u, .34, .49, .012, .98, .006, oro, 'mc_oro');
  for (const y of [.45, 1.15]) S.cil(-.49, y, .46, .04, .04, .18, '#8a9096', 10, 'metal');
  S.aro(.12, .72, .53, .16, .018, '#c8ccd0', 'metal'); for (let i = 0; i < 3; i++) { const t = i * Math.PI / 3; S.tubo([.12 - Math.cos(t) * .2, .72 - Math.sin(t) * .2, .53], [.12 + Math.cos(t) * .2, .72 + Math.sin(t) * .2, .53], .014, '#c8ccd0', 'metal', 6); for (const s of [-1, 1]) S.bola(.12 + s * Math.cos(t) * .2, .72 + s * Math.sin(t) * .2, .53, .028, .028, .028, '#17191a', 'liso', 8); }
  S.aro(.12, 1.07, .5, .085, .014, oro, 'mc_oro'); pap.pared(S, 'manometro', .12, 1.07, .494, .16, .16); S.b(-.22, .96, .5, .06, .16, .04, oro, 'mc_oro');
  S.b(.36, 1.05, .495, .07, .09, .008, '#17191a'); S.b(.36, 1.09, .502, .02, .02, .004, '#5fe08a', 'luz');
  S.b(-.2, 1.55, 0, .36, .2, .3, '#a8865a'); pap.tumbada(S, 'folio2', .28, 1.556, .05, .22, .3, .4);
  S.sol(0, 0, 1.18, .96, 1.5);
}

function bjCuadro(S, pap, nombre, u, y, w, h) {
  const oro = '#c9a24a';
  for (const s of [-1, 1]) { S.b(u, y + s * (h / 2 + .05) - .05, 0, w + .2, .1, .07, oro, 'mc_oro'); S.b(u + s * (w / 2 + .05), y - h / 2, 0, .1, h, .07, oro, 'mc_oro'); S.b(u, y + s * (h / 2 + .006) - .009, .018, w + .02, .018, .05, '#3a2416'); }
  for (const a of [-1, 1]) for (const b of [-1, 1]) S.bola(u + a * (w / 2 + .05), y + b * (h / 2 + .05), .04, .075, .075, .03, oro, 'mc_oro', 8);
  pap.pared(S, nombre, u, y, .012, w, h);
  S.tubo([u, y + h / 2 + .1, 0], [u, y + h / 2 + .22, .17], .008, oro, 'mc_oro', 6); S.tubo([u - w * .3, y + h / 2 + .22, .17], [u + w * .3, y + h / 2 + .22, .17], .026, oro, 'mc_oro', 8); S.b(u, y + h / 2 + .19, .17, w * .54, .006, .026, '#fff0c8', 'luz');
}

// globo terráqueo en su pie; devuelve el hemisferio de arriba para abrirlo
function bjGlobo(K, x, z) {
  const S = bjEn(K, x, z, Math.PI), R = .3, y = .92;
  for (let i = 0; i < 3; i++) { const t = i * 2.094; S.curva([[Math.sin(t) * .3, 0, Math.cos(t) * .3], [Math.sin(t) * .17, .2, Math.cos(t) * .17], [Math.sin(t) * .24, .42, Math.cos(t) * .24], [Math.sin(t) * .32, .78, Math.cos(t) * .32]], .028, '#5a341e', 'mu_nogal', 14, 6); }
  S.cil(0, .18, 0, .2, .2, .03, '#5a341e', 16, 'mu_nogal'); S.aro(0, y, 0, .36, .03, '#8a5a36', 'mu_nogal', Math.PI / 2, 0, 28);
  const media = arriba => { const q = new THREE.SphereGeometry(R, bjSeg(20), bjSeg(10), 0, Math.PI * 2, arriba ? 0 : Math.PI / 2, Math.PI / 2); return q; };
  const b = media(false); b.translate(0, y, 0); S.geo(b, '#3a6a8a', 'mc_veta');
  S.cil(0, y - .03, 0, .27, .27, .02, '#7c2230', 20, 'mu_terciopelo');
  S.torno(-.07, y - .01, 0, [[0, 0], [.05, 0], [.055, .16], [.018, .21], [.018, .28], [0, .28]], '#2a5a34', 'mc_roca', 14); for (const u of [.07, .12]) S.torno(u, y - .01, u > .1 ? -.05 : .08, [[0, 0], [.028, 0], [.006, .01], [.006, .05], [.035, .08], [.037, .12], [0, .07]], '#eaf8ff', 'mc_roca', 10);
  S.g(.02, y + .06, -.12, .11, .14, .008, '#f4f1e8', 'liso', .2, -.25);
  S.sol(0, 0, .7, .7, 1.2);
  // tapa: gira por el borde de atrás
  const g = new THREE.Group(); g.position.set(x, y, z + R);
  const q = media(true); q.translate(0, 0, -R);
  const L = new THREE.MeshLambertMaterial({ map: K.OB.mats.mc_veta.map, color: new THREE.Color(.09, .22, .32) });
  g.add(new THREE.Mesh(q, L));
  const B = K.OB.lote('tmp_globo', 'liso');
  for (const [an, el, t] of [[.4, .7, .1], [1.5, .4, .085], [2.8, .9, .07], [3.9, .35, .11], [5.2, .75, .09], [.9, .25, .06]]) {
    const n = new THREE.Vector3(Math.sin(an) * Math.cos(el), Math.sin(el), Math.cos(an) * Math.cos(el)), c = new THREE.SphereGeometry(t, 9, 6);
    c.scale(1, .75, .22); c.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), n))); c.translate(n.x * R * .985, n.y * R * .985, n.z * R * .985 - R); B.add(c, '#9a7c48');
  }
  g.add(new THREE.Mesh(B.geo(), K.OB.mats.liso)); delete K.OB.lotes.tmp_globo;
  K.suelto(x, z, g);
  return g;
}

export { bjBiblioteca, bjCaja, bjCuadro, bjGlobo, bjMesaDirector, bjSillon, bjSofa };
