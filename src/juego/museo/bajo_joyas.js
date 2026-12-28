/* Las piezas del Tesoro: torno con gallones, asas, guarniciones de oro y pedrería. Cada una distinta. */
import { gfx } from '../../motor/gfx.js';
import { bjSeg } from './bajo_comun.js';

const bjOro = '#ffc446', bjRocaC = '#dcf4ff', bjBrillos = [];
// cada guarnición apunta un sitio donde puede saltar un destello
function bjChispa(S, u, y, f, R) { const g = S.lupa, a = bjBrillos.length * 2.4; let q = [u + Math.sin(a) * (R + .006), y, f + Math.cos(a) * (R + .006)]; if (g) q = q.map((v, i) => g[i] + (v - g[i]) * g[3]); bjBrillos.push(S.mundo(q[0], q[1], q[2])); }

// torno cuyo radio ondula en «n» gallones; «giro» los retuerce con la altura
function gallon(S, u, y, f, perfil, col, k, n = 0, hondo = .12, giro = 0) {
  const q = new THREE.LatheGeometry(perfil.map(v => new THREE.Vector2(v[0], v[1])), n ? Math.min(gfx.low ? 12 : 30, n * (gfx.low ? 2 : 3)) : bjSeg(18));
  if (n) {
    const p = q.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), a = Math.atan2(x, z) + p.getY(i) * giro, m = 1 - hondo + hondo * Math.pow(Math.abs(Math.sin(a * n / 2)), .5); p.setX(i, x * m); p.setZ(i, z * m); }
    q.computeVertexNormals();
  }
  q.translate(u, y, f); S.geo(q, col, k);
}
// cabujones alrededor de un aro
function pedreria(S, u, y, f, R, n, cols, t = .012) {
  for (let i = 0; i < (gfx.low ? Math.ceil(n / 2) : n); i++) { const a = i * Math.PI * 2 / (gfx.low ? Math.ceil(n / 2) : n), q = new THREE.OctahedronGeometry(t, 0); q.translate(u + Math.sin(a) * R, y, f + Math.cos(a) * R); S.geo(q, cols[i % cols.length], 'luz'); }
}
const virola = (S, u, y, f, R, g = .008) => { bjChispa(S, u, y, f, R); if (gfx.low && R < .11) return; S.aro(u, y, f, R, g, bjOro, 'mc_orot', Math.PI / 2, 0, R > .1 ? 18 : 12); };
const perla = (S, u, y, f, r = .012) => S.bola(u, y, f, r, r, r, '#f2eee4', 'mc_orot', 6);
// pie común de las monturas: plato, nudo y balaustre de oro
function pie(S, u, y, f, r, alto) {
  S.torno(u, y, f, [[0, 0], [r, 0], [r * .96, .012], [r * .6, .026], [r * .24, .05], [r * .17, alto * .5], [r * .38, alto * .6], [r * .17, alto * .7], [r * .15, alto * .88], [r * .46, alto], [0, alto]], bjOro, 'mc_orot', 18);
  pedreria(S, u, y + .018, f, r * .8, 10, ['#e0303c', '#2fbf74', '#3c6ee0'], r * .08); virola(S, u, y + alto * .6, f, r * .4);
}

const bjPiezas = {
  copa(S, y) { // cristal de roca agallonado con tapa
    pie(S, 0, y, 0, .13, .2);
    gallon(S, 0, y + .2, 0, [[0, 0], [.07, 0], [.15, .05], [.19, .12], [.175, .17], [.19, .2]], bjRocaC, 'mc_roca', 10, .16);
    // aristas talladas entre gallón y gallón: cogen la luz
    for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; S.curva([[.07, 0], [.15, .05], [.19, .12], [.175, .17], [.19, .2]].map(([r, h]) => [Math.sin(a) * r * 1.01, y + .2 + h, Math.cos(a) * r * 1.01]), .0035, '#ffffff', 'mc_roca', 8, 3); }
    virola(S, 0, y + .4, 0, .19, .012); pedreria(S, 0, y + .4, 0, .2, 16, ['#e0303c', '#f2eee4']);
    gallon(S, 0, y + .41, 0, [[.19, 0], [.16, .04], [.08, .08], [.03, .095], [0, .1]], bjRocaC, 'mc_roca', 10, .16);
    S.torno(0, y + .5, 0, [[0, 0], [.035, 0], [.012, .025], [.028, .05], [0, .09]], bjOro, 'mc_orot', 10); perla(S, 0, y + .6, 0, .016);
    for (const s of [-1, 1]) { S.curva([[s * .185, y + .4, 0], [s * .29, y + .38, 0], [s * .27, y + .27, 0], [s * .16, y + .25, 0]], .012, bjOro, 'mc_orot', 16); S.bola(s * .29, y + .38, 0, .022, .022, .022, bjOro, 'mc_orot', 8); }
  },
  jarro(S, y) { // jaspe verde con sangre, pico y asa de dragón
    const c = '#356b47'; pie(S, 0, y, 0, .11, .13);
    S.torno(0, y + .13, 0, [[0, 0], [.05, 0], [.13, .06], [.16, .15], [.13, .25], [.06, .31], [.052, .4], [.085, .45], [.07, .46], [0, .46]], c, 'mc_veta', 24);
    for (const [h, r] of [[.0, .05], [.14, .158], [.31, .062], [.45, .086]]) virola(S, 0, y + .13 + h, 0, r);
    pedreria(S, 0, y + .27, 0, .163, 12, ['#e0303c', '#f2eee4'], .013);
    S.curva([[-.07, y + .57, 0], [-.2, y + .63, 0], [-.25, y + .5, 0], [-.19, y + .36, 0], [-.14, y + .29, 0]], .018, bjOro, 'mc_orot', 20);
    S.bola(-.075, y + .575, 0, .035, .025, .028, bjOro, 'mc_orot', 8); for (const s of [-1, 1]) { perla(S, -.06, y + .595, s * .02, .007); S.tubo([-.1, y + .59, s * .015], [-.13, y + .66, s * .04], .006, bjOro, 'mc_orot', 5); }
    S.tubo([.06, y + .55, 0], [.17, y + .63, 0], .022, c, 'mc_veta', 8); virola(S, .1, y + .58, 0, .024, .006);
  },
  nave(S, y) { // barquilla de lapislázuli con mascarón de oro
    const c = '#2341a0'; pie(S, 0, y, 0, .12, .17);
    const casco = new THREE.SphereGeometry(1, bjSeg(28), bjSeg(12), 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), p = casco.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setXYZ(i, x * .27, p.getY(i) * .12 + Math.pow(Math.abs(x), 3) * .06, p.getZ(i) * .13 * (1 - .25 * x * x)); }
    casco.computeVertexNormals(); casco.translate(0, y + .29, 0); S.geo(casco, c, 'mc_veta');
    const borde = []; for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI * 2, x = Math.cos(a); borde.push([x * .27, y + .29 + Math.pow(Math.abs(x), 3) * .06, Math.sin(a) * .13 * (1 - .25 * x * x)]); }
    S.curva(borde, .01, bjOro, 'mc_orot', 36); borde.forEach((q, i) => { if (i % 2 && !gfx.low) S.bola(q[0], q[1] + .012, q[2], .011, .011, .011, i % 4 === 1 ? '#e0303c' : '#f2eee4', 'luz', 6); });
    S.curva([[.25, y + .33, 0], [.33, y + .38, 0], [.33, y + .48, 0], [.27, y + .5, 0]], .019, bjOro, 'mc_orot'); S.bola(.265, y + .505, 0, .038, .028, .026, bjOro, 'mc_orot', 8); perla(S, .25, y + .52, .02, .007);
    for (const s of [-1, 1]) S.g(.2, y + .41, s * .06, .11, .08, .006, bjOro, 'mc_orot', s * .4, 0, .5);
    S.curva([[-.26, y + .33, 0], [-.34, y + .4, 0], [-.31, y + .46, 0], [-.27, y + .42, 0]], .013, bjOro, 'mc_orot');
    S.tubo([0, y + .25, 0], [0, y + .58, 0], .007, bjOro, 'mc_orot', 6); S.perfil([[0, 0], [.13, -.035], [0, -.09]], 0, y + .57, 0, .006, '#b5202c', 'liso'); S.bola(0, y + .6, 0, .016, .016, .016, bjOro, 'mc_orot', 8);
  },
  salero(S, y) { // sirena de oro que sostiene un cuenco de ónice
    S.torno(0, y, 0, [[0, 0], [.17, 0], [.17, .03], [.13, .05], [0, .05]], '#1c1418', 'mc_veta', 20); virola(S, 0, y + .03, 0, .173); pedreria(S, 0, y + .045, 0, .14, 14, ['#2fbf74', '#f2eee4'], .01);
    S.curva([[.11, y + .09, .02], [.05, y + .06, .1], [-.08, y + .07, .06], [-.07, y + .13, -.05], [.01, y + .18, -.02], [0, y + .25, 0]], .03, bjOro, 'mc_orot', 24);
    for (const s of [-1, 1]) S.g(.14, y + .1, .02 + s * .035, .09, .008, .06, bjOro, 'mc_orot', s * -.6, 0, .3);
    S.torno(0, y + .24, 0, [[0, 0], [.035, 0], [.028, .04], [.047, .1], [.02, .13], [0, .13]], bjOro, 'mc_orot', 12); S.bola(0, y + .41, .005, .033, .04, .033, bjOro, 'mc_orot', 10); S.bola(0, y + .425, -.022, .042, .045, .032, '#c8942c', 'mc_orot', 10);
    for (const s of [-1, 1]) S.curva([[s * .035, y + .34, .01], [s * .11, y + .36, .03], [s * .09, y + .46, .01]], .011, bjOro, 'mc_orot', 10);
    S.torno(0, y + .46, 0, [[0, 0], [.04, 0], [.13, .04], [.17, .09], [.16, .09], [.12, .06], [0, .035]], '#c99a5a', 'mc_veta', 24); virola(S, 0, y + .55, 0, .168, .009); perla(S, 0, y + .51, 0, .025);
  },
  bernegal(S, y) { // ágata en gallones retorcidos, sobre filigrana
    pie(S, 0, y, 0, .12, .1);
    gallon(S, 0, y + .1, 0, [[0, 0], [.08, 0], [.17, .05], [.22, .13], [.235, .17], [.215, .17], [.15, .08], [0, .05]], '#d8894e', 'mc_veta', 8, .2, 2.5);
    virola(S, 0, y + .27, 0, .215, .007); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; S.curva([[Math.sin(a) * .07, y + .1, Math.cos(a) * .07], [Math.sin(a) * .19, y + .16, Math.cos(a) * .19], [Math.sin(a) * .225, y + .275, Math.cos(a) * .225]], .005, bjOro, 'mc_orot', 8, 4); perla(S, Math.sin(a) * .235, y + .285, Math.cos(a) * .235, .011); }
  },
  cofre(S, y) { // cofrecillo de ébano con placas de jaspe
    for (const u of [-.2, .2]) for (const f of [-.12, .12]) S.bola(u, y + .03, f, .032, .032, .032, bjOro, 'mc_orot', 8);
    S.b(0, y + .06, 0, .48, .22, .3, '#1a1210', 'mu_nogal');
    for (const [h, m] of [[.06, .5], [.27, .5]]) S.b(0, y + h, 0, m, .018, .32, bjOro, 'mc_orot');
    for (const u of [-.15, 0, .15]) { S.b(u, y + .1, .151, .11, .14, .006, ['#8a2a20', '#2f6a5a', '#8a2a20'][u < 0 ? 0 : u ? 2 : 1], 'mc_veta'); for (const [du, dv] of [[-.058, .07], [.058, .07]]) S.b(u + du, y + .1, .153, .008, .14, .008, bjOro, 'mc_orot'); S.b(u, y + .235, .153, .124, .008, .008, bjOro, 'mc_orot'); S.b(u, y + .1, .153, .124, .008, .008, bjOro, 'mc_orot'); }
    const tapa = new THREE.CylinderGeometry(.15, .15, .48, bjSeg(20), 1, false, 0, Math.PI); tapa.rotateZ(Math.PI / 2); tapa.scale(1, .6, 1); tapa.translate(0, y + .29, 0); S.geo(tapa, '#2341a0', 'mc_veta');
    for (const u of [-.23, -.08, .08, .23]) { const q = new THREE.TorusGeometry(.152, .008, 5, bjSeg(14), Math.PI); q.rotateY(Math.PI / 2); q.scale(1, .6, 1); q.translate(u, y + .29, 0); S.geo(q, bjOro, 'mc_orot'); }
    S.torno(0, y + .37, 0, [[0, 0], [.04, 0], [.015, .02], [.025, .05], [0, .08]], bjOro, 'mc_orot', 10); S.b(0, y + .19, .158, .045, .06, .012, bjOro, 'mc_orot'); pedreria(S, 0, y + .292, 0, .16, 4, ['#e0303c'], .016);
  },
  frasco(S, y) { pie(S, 0, y, 0, .08, .07); gallon(S, 0, y + .07, 0, [[0, 0], [.04, 0], [.13, .09], [.11, .2], [.035, .27], [.03, .38], [.05, .41], [0, .41]], bjRocaC, 'mc_roca', 12, .1); for (const [h, r] of [[.35, .033], [.48, .05]]) virola(S, 0, y + h, 0, r); S.torno(0, y + .48, 0, [[0, 0], [.035, 0], [.02, .04], [0, .09]], bjOro, 'mc_orot', 10); pedreria(S, 0, y + .2, 0, .125, 10, ['#3c6ee0', '#f2eee4']); },
  taza(S, y) { pie(S, 0, y, 0, .09, .12); gallon(S, 0, y + .12, 0, [[0, 0], [.05, 0], [.15, .08], [.17, .17], [.155, .17], [.12, .08], [0, .03]], '#8a2a4a', 'mc_veta', 6, .1); virola(S, 0, y + .29, 0, .165, .009); for (const s of [-1, 1]) S.aro(s * .2, y + .23, 0, .055, .011, bjOro, 'mc_orot', 0, 0, 16); perla(S, 0, y + .14, .1); },
  aguamanil(S, y) { pie(S, 0, y, 0, .09, .1); gallon(S, 0, y + .1, 0, [[0, 0], [.04, 0], [.12, .11], [.1, .24], [.05, .33], [.09, .43], [.08, .43], [0, .36]], bjRocaC, 'mc_roca', 9, .18, 4); virola(S, 0, y + .34, 0, .112); virola(S, 0, y + .53, 0, .09); S.curva([[-.08, y + .52, 0], [-.19, y + .5, 0], [-.17, y + .33, 0], [-.1, y + .28, 0]], .012, bjOro, 'mc_orot'); },
  copa2(S, y) { pie(S, 0, y, 0, .1, .26); gallon(S, 0, y + .26, 0, [[0, 0], [.05, 0], [.1, .05], [.12, .2], [.14, .24], [.125, .24], [.09, .08], [0, .04]], '#e8c86a', 'mc_roca', 14, .1); virola(S, 0, y + .5, 0, .137, .009); virola(S, 0, y + .31, 0, .102); pedreria(S, 0, y + .31, 0, .11, 12, ['#e0303c', '#2fbf74']); },
};

// la pieza principal con su peana y dos menudencias a los lados
function bjVaso(S, tipo, w, base = .91) {
  if (w < .85) { S.lupa = [0, base, 0, 1.22]; bjPiezas[tipo](S, base + .01); S.lupa = null; return; }
  S.b(0, base, 0, .36, .05, .36, '#3a0d20', 'mu_terciopelo'); virola(S, 0, base + .052, 0, .15, .005);
  const n = w >= .96 ? { copa: 1.55, jarro: 1.4, nave: 1.34, salero: 1.34, bernegal: 1.75, cofre: 1.42 }[tipo] || 1.3 : 1.18; S.lupa = [0, base + .05, 0, n]; bjPiezas[tipo](S, base + .05); S.lupa = null;
  for (const [i, s] of [[0, -1], [1, 1]]) {
    const u = s * (w / 2 - .17), f = w / 2 - .18;
    S.b(u, base, f, .15, .035, .15, '#3a0d20', 'mu_terciopelo'); virola(S, u, base + .036, f, .06, .004);
    if ((tipo.length + i) % 2) { S.torno(u, base + .035, f, [[0, 0], [.03, 0], [.012, .02], [.012, .05], [.055, .09], [.06, .12], [.05, .12], [0, .08]], i ? bjRocaC : '#7a2a5a', i ? 'mc_roca' : 'mc_veta', 14); virola(S, u, base + .155, f, .058, .004); }
    else { S.aro(u, base + .05, f, .045, .01, bjOro, 'mc_orot', Math.PI / 2, 0, 20); pedreria(S, u, base + .062, f, .045, 8, ['#e0303c', '#f2eee4', '#3c6ee0'], .011); S.bola(u, base + .06, f, .022, .016, .022, i ? '#2fbf74' : '#e0303c', 'luz', 8); }
  }
}

export { bjBrillos, bjVaso };
