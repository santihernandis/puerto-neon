/* Enseres de oficina y falso techo: el puesto de trabajo, el archivador de cajones, el rincón del café y la copiadora. */
import { gfx } from '../../motor/gfx.js';
import { bjPlano, bjSala } from './bajo_comun.js';
import { bjFlexo, bjPila, bjPlanta, bjSilla, bjTaza } from './bajo_muebles.js';

// falso techo de placas de 60 cm con pantallas LED, rejillas, aspersores y una placa que falta
function bjTecho(K, id, y, pantallas, luz) {
  const s = bjSala(id), B = K.OB.lote(id, 'metal'), L = K.OB.lote(id, 'luz'), Z = K.OB.lote(id, 'liso');
  bjPlano(K, id, 'mc_placa', s.x0 + .15, s.x1 - .15, s.z0 + .15, s.z1 - .15, y, .6, '#d8d8d4', true);
  for (const [x, z] of pantallas) { B.box(x, y - .012, z, 1.24, .024, .64, '#c8ccd0'); L.box(x, y - .028, z, 1.16, .008, .56, luz); for (const d of [-.19, .19]) B.box(x, y - .033, z + d, 1.16, .006, .02, '#d8dce0'); }
  const cx = (s.x0 + s.x1) / 2, cz = (s.z0 + s.z1) / 2;
  for (const [dx, dz] of [[-1.5, -2.1], [1.5, 2.1]]) { B.box(cx + dx, y - .012, cz + dz, .56, .024, .56, '#b8bec4'); for (let i = 0; i < 5; i++) B.box(cx + dx, y - .026, cz + dz - .2 + i * .1, .46, .006, .03, '#5a6066'); }
  for (const [dx, dz] of [[-1.5, .9], [1.5, -.9], [-4.2, -2.7]]) { B.cyl(cx + dx, y - .04, cz + dz, .015, .015, .08, '#b8bec4', 6); B.cyl(cx + dx, y - .085, cz + dz, .045, .045, .008, '#d8dce0', 8); }
  // el hueco de la placa que falta, con su cable colgando
  Z.box(cx + 1.5, y - .006, cz - 2.1, .59, .008, .59, '#0c0d0f');
  for (const [a, c] of [[.1, '#2a2d32'], [-.12, '#2a5a9a'], [-.04, '#a83a2a']]) { const q = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[a - .2, -.01, .1], [a, -.26, 0], [a + .12, -.16, -.1], [a + .22, -.01, -.15]].map(v => new THREE.Vector3(cx + 1.5 + v[0], y + v[1], cz - 2.1 + v[2]))), 10, .009, 4, false); Z.add(q, c); }
}

// mesa con cajonera, pantalla, teclado, ratón, papeles, teléfono, taza, flexo y su silla
function bjPuesto(S, pap, pant, o) {
  const n = '#1b1d20', md = '#a8774c';
  S.b(0, .72, 0, 1.76, .045, .9, md, 'mu_nogal'); S.b(0, .712, 0, 1.78, .012, .92, '#5a3c24', 'mu_nogal');
  for (const u of [-.82, -.36]) for (const f of [-.38, .38]) if (u < -.5) S.tubo([u, 0, f], [u, .72, f], .025, '#8a9096', 'metal', 8);
  S.b(-.82, .3, 0, .03, .03, .76, '#8a9096', 'metal'); S.b(0, .3, -.4, 1.62, .4, .018, '#4c545c', 'metal');
  S.b(.62, .04, 0, .46, .67, .8, '#c9ccd0', 'metal');
  for (let i = 0; i < 3; i++) { const y = .07 + i * .215, fuera = o.n === 2 && i === 2 ? .2 : 0; S.b(.62, y, .41 + fuera, .43, .2, .016, '#e2e4e6', 'metal'); S.b(.62, y + .14, .428 + fuera, .15, .016, .016, n); if (fuera) { S.b(.62, y, .41, .4, .17, .2, '#9aa0a6', 'metal'); for (let k = 0; k < 5; k++) S.b(.62, y + .08, .34 + k * .045, .36, .14, .01, ['#e8dfd0', '#d9b44a'][k % 2]); } }
  // monitor con su peana y la pantalla encendida
  const mu = o.n % 2 ? .12 : -.16;
  S.b(mu, .765, -.24, .26, .016, .18, n, 'metal'); S.b(mu, .77, -.28, .05, .22, .035, n, 'metal'); S.b(mu, .9, -.25, .66, .42, .03, n); pant.pared(S, o.pantalla, mu, 1.115, -.233, .62, .38); S.b(mu + .26, .905, -.232, .012, .006, .004, '#4fe08a', 'luz');
  if (o.n === 1) { S.b(mu - .62, .765, -.22, .2, .012, .14, n, 'metal'); S.g(mu - .56, .97, -.2, .48, .32, .028, n, 'liso', .45); pant.pared(S, 'estado', mu - .553, .97, -.183, .44, .28, 0, .45); }
  S.b(mu, .765, .1, .46, .018, .17, n); pap.tumbada(S, 'teclado', mu, .785, .1, .44, .15);
  S.b(mu + .36, .765, .12, .14, .004, .18, '#22262c', 'mu_terciopelo'); S.bola(mu + .36, .78, .12, .033, .018, .052, '#2a2d32', 'liso', 8); S.curva([[mu + .36, .775, .07], [mu + .3, .77, -.1], [mu + .1, .77, -.2]], .004, n, 'liso', 10, 4);
  bjTaza(S, o.n % 2 ? -.3 : .42, .765, .16, o.taza, o.n);
  bjPila(S, pap, -.66, .765, -.12, 3 + o.n * 2, .15 - o.n * .1, ['folio1', 'folio2', 'folio3', 'folio1'][o.n]);
  pap.tumbada(S, 'folio2', -.42, .768 + o.n * .001, .2, .21, .297, -.3 + o.n * .2); S.g(-.36, .776, .24, .012, .012, .15, '#1d3a8a', 'liso', .7);
  // teléfono
  S.g(.64, .785, -.18, .2, .045, .2, '#24262a', 'liso', -.3, .18); S.g(.57, .825, -.19, .06, .04, .21, n, 'liso', -.3); for (let i = 0; i < 9; i++) S.b(.65 + (i % 3) * .035, .815, -.2 + (i / 3 | 0) * .035, .022, .01, .022, '#c8ccd0');
  if (o.n % 2 === 0) bjFlexo(S, -.7, .765, .22, o.n ? '#1f4a3a' : '#2a2d31', -1);
  // cubilete con bolis y un marco con foto
  S.torno(.36, .765, -.26, [[0, 0], [.04, 0], [.045, .11], [.04, .11], [.035, .01], [0, .01]], '#6a2a22', 'liso', 10); for (let i = 0; i < 4; i++) S.tubo([.36, .78, -.26], [.36 + (i - 1.5) * .025, .93 + (i % 2) * .02, -.26 + (i % 3 - 1) * .02], .005, ['#1d3a8a', '#b02a26', '#1b1d20', '#e0b02a'][i], 'liso', 4);
  if (o.n > 1) { S.g(-.5, .835, -.3, .18, .13, .012, '#c9a24a', 'mc_oro', .3, -.15); pap.pared(S, o.n === 2 ? 'paisaje' : 'bodegon', -.497, .835, -.29, .155, .105, .15, .3); }
  if (o.n === 3) { S.lupa = [.76, .765, .28, .42]; bjPlanta(S, .76, .28, .5, .765); S.lupa = null; S.cil(.2, .765, .3, .06, .06, .01, '#e8e2d6', 12); S.bola(.2, .8, .3, .05, .03, .05, '#c98a3a', 'liso', 8); }
  bjSilla(Object.assign({}, S, { tubo: (a, b, r, c, k, s) => S.tubo([mu - a[0], a[1], .82 - a[2]], [mu - b[0], b[1], .82 - b[2]], r, c, k, s), bola: (u, y, f, ...r) => S.bola(mu - u, y, .82 - f, ...r), cil: (u, y, f, ...r) => S.cil(mu - u, y, .82 - f, ...r), b: (u, y, f, ...r) => S.b(mu - u, y, .82 - f, ...r) }), o.silla);
  if (o.chaqueta) { // la chaqueta, echada sobre el respaldo: hombros redondos, faldón con pliegues y mangas caídas
    const c = o.chaqueta, q = new THREE.CylinderGeometry(.21, .25, .52, 20, 5, true), p = q.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + Math.sin(Math.atan2(x, z) * 7 + y * 9) * .09 * (.5 - y); p.setXYZ(i, x * k, y, z * k * .3); }
    q.computeVertexNormals(); q.translate(mu, .78, 1.13); S.geo(q, c, 'liso');
    S.bola(mu, 1.035, 1.13, .225, .045, .07, c, 'liso', 16);
    for (const s of [-1, 1]) { S.curva([[mu + s * .17, 1.04, 1.13], [mu + s * .245, .97, 1.15], [mu + s * .27, .78, 1.17], [mu + s * .26, .62, 1.16], [mu + s * .29, .48, 1.12]], .036, c, 'liso', 14, 8); S.g(mu + s * .045, .975, 1.197, .045, .15, .01, '#20242c', 'liso', 0, -.12, s * .5); }
    S.b(mu, .56, 1.196, .008, .34, .006, '#20242c'); for (const s of [-1, 1]) S.b(mu + s * .12, .66, 1.19, .09, .012, .012, '#20242c');
    S.aro(mu, 1.085, 1.12, .07, .022, c, 'liso', Math.PI / 2, 0, 14);
  }
  S.sol(0, 0, 1.8, .94, .9);
}

// archivador metálico de cuatro cajones con etiquetas; «abierto» saca uno y enseña las carpetas
function bjArchivador(S, pap, abierto) {
  S.b(0, 0, 0, .58, 1.34, .6, '#7d868c', 'metal'); S.b(0, 1.34, 0, .6, .02, .62, '#9aa2a8', 'metal');
  for (let i = 0; i < 4; i++) {
    const y = .06 + i * .32, f = abierto === i ? .34 : 0;
    S.b(0, y, .305 + f, .53, .29, .018, '#98a0a6', 'metal'); S.b(0, y + .2, .324 + f, .2, .022, .018, '#2a2e32', 'metal'); S.b(0, y + .1, .316 + f, .13, .055, .004, '#ece6d6'); S.b(0, y + .12, .319 + f, .09, .008, .002, '#4a4a4a');
    if (f) { for (const s of [-1, 1]) S.b(s * .24, y + .02, .46, .016, .2, .32, '#6a7278', 'metal'); for (let k = 0; k < 8; k++) { S.g(0, y + .17, .32 + k * .038, .44, .22, .008, ['#c9a86a', '#d8bc80', '#8a5a3a'][k % 3], 'liso', 0, -.08); S.b(-.14 + (k % 4) * .09, y + .28, .31 + k * .038, .06, .025, .006, '#f2eee0'); } }
  }
  S.sol(0, 0, .58, .62, 1.36);
}

// mueble bajo con cafetera, molinillo, tazas y microondas
function bjCafe(S, pap) {
  S.b(0, 0, 0, 1.35, .86, .6, '#d8d4c8'); S.b(0, .86, 0, 1.4, .04, .64, '#3a3028', 'mu_nogal');
  for (const u of [-.45, 0, .45]) { S.b(u, .06, .305, .42, .76, .012, '#c4c0b2'); S.b(u + .15, .5, .318, .016, .16, .016, '#6a7076', 'metal'); }
  // cafetera de dos grupos
  S.b(-.28, .9, -.04, .5, .34, .38, '#b4282a', 'metal'); S.b(-.28, 1.24, -.04, .54, .04, .42, '#c8ccd0', 'metal'); S.b(-.28, .9, .17, .46, .03, .1, '#c8ccd0', 'metal');
  for (const u of [-.4, -.16]) { S.cil(u, 1.1, .19, .035, .035, .05, '#c8ccd0', 10, 'metal'); S.tubo([u, 1.11, .21], [u, 1.1, .34], .012, '#17181a', 'liso', 6); bjTaza(S, u, .93, .19, '#f2eee4', 1); S.b(u, 1.18, .155, .03, .02, .006, '#4fe08a', 'luz'); }
  S.tubo([-.02, 1.16, .12], [.02, .98, .2], .008, '#c8ccd0', 'metal', 6); S.b(-.28, 1.17, .152, .1, .04, .004, '#ffb84a', 'luz');
  for (let i = 0; i < 4; i++) bjTaza(S, -.45 + i * .11, 1.28, -.08, ['#e8e2d6', '#2f6a8a', '#e0b02a', '#6a2a34'][i], i);
  // microondas, azucarero, galletas y servilletas
  S.b(.36, .9, -.06, .52, .3, .4, '#e2e4e6', 'metal'); S.b(.3, .93, .145, .36, .24, .008, '#1a1e24'); S.b(.55, .94, .146, .09, .22, .006, '#2a2e34'); S.b(.55, 1.1, .15, .06, .025, .004, '#4fe08a', 'luz');
  S.torno(.14, .9, .2, [[0, 0], [.05, 0], [.055, .09], [.03, .1], [.012, .13], [0, .13]], '#f2eee4', 'liso', 12);
  S.cil(.4, .9, .2, .1, .1, .02, '#8a9096', 14, 'metal'); for (let i = 0; i < 5; i++) S.cil(.36 + (i % 3) * .04, .92 + (i / 3 | 0) * .016, .18 + (i % 2) * .04, .032, .032, .014, '#c99a5a', 8);
  pap.pared(S, 'folio3', .05, 1.6, -.28, .22, .3, 0, 0);
  S.b(0, 1.95, -.16, 1.35, .03, .26, '#8a6a48', 'mu_nogal'); for (let i = 0; i < 7; i++) { S.cil(-.55 + i * .18, 2.16 + (i % 3) * .05, -.16, .064, .064, .022, '#8a9096', 10, 'metal'); S.cil(-.55 + i * .18, 1.98, -.16, .06, .06, .18 + (i % 3) * .05, ['#8a2a22', '#c9a24a', '#2f5a44', '#e8e2d6'][i % 4], 10, i % 3 ? 'liso' : 'metal'); }
  S.sol(0, 0, 1.4, .64, 1.25);
}

// fotocopiadora de oficina con bandejas, tapa del escáner a medio abrir y pantallita
function bjCopiadora(S, pap) {
  S.b(0, 0, 0, .8, .06, .64, '#3a3e44'); S.b(0, .06, 0, .76, .68, .6, '#d8dade');
  for (let i = 0; i < 3; i++) { S.b(0, .09 + i * .2, .305, .7, .17, .012, '#c4c8cc'); S.b(0, .2 + i * .2, .318, .24, .025, .012, '#5a6066'); }
  S.b(0, .74, 0, .78, .1, .62, '#4a4e56'); S.b(-.06, .84, 0, .66, .12, .6, '#d8dade'); S.b(-.08, .96, -.01, .52, .012, .4, '#20262c', 'metal');
  S.g(-.08, 1.11, -.3, .6, .045, .46, '#c4c8cc', 'liso', 0, -.75);
  S.g(.3, .99, .24, .2, .03, .16, '#3a3e44', 'liso', 0, .4); S.g(.27, 1.012, .245, .09, .004, .09, '#8ad6e0', 'luz', 0, .4); S.g(.37, 1.012, .245, .035, .004, .035, '#4fe08a', 'luz', 0, .4);
  S.b(-.5, .76, 0, .24, .02, .34, '#c4c8cc'); bjPila(S, pap, -.5, .78, 0, 2, 0, 'foto');
  for (let i = 0; i < (gfx.low ? 2 : 4); i++) S.g(.6, .03 + i * .065, .05, .3, .06, .24, ['#e8e4d8', '#dcd8cc'][i % 2], 'liso', i * .12 - .2);
  pap.pared(S, 'folio1', .12, .55, .32, .14, .19);
  S.sol(0, 0, .8, .66, 1.1);
}

export { bjArchivador, bjCafe, bjCopiadora, bjPuesto, bjTecho };
