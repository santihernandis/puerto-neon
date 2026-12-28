/* La excavadora de la carbonería: diseño propio. Se arma en tres piezas (orugas, cuerpo y brazo) que también se enseñan sueltas.
   En su sistema mira hacia +x; lo que se mueve (eslabones, cilindros, latiguillos, palancas) va instanciado. */
import { Batch, M, canvasTex, gfx, seeded, std } from '../../motor/gfx.js';
import { MEDIO, barraCA, cajaCA, cilCA, minimaCA, pon, tuboCA } from './piezas.js';

const OCRE = '#d8a125', OSCURO_EX = '#34322f', GOMA = '#1b1a19', ACERO_EX = '#8d9498', CROMO = '#d9e0e4';
// medidas del brazo: pivote en la torreta y largos
const PLUMA_L = 1.25, BALANCIN_L = 1.0, FRESA_D = .3, PIVOTE_EX = [.62, .8, -.1], ASIENTO_EX = [-.17, .34];
const EX_M = {};
// degradado para que los haces de luz se apaguen hacia la punta en vez de cortar en seco
const degradadoCA = () => canvasTex(4, 64, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#fff'); q.addColorStop(.55, '#444'); q.addColorStop(1, '#000'); g.fillStyle = q; g.fillRect(0, 0, w, h); });
function materialesEx(mats) {
  if (EX_M.pint) return EX_M;
  // pintura rozada: desconchones con orilla de óxido, churretes y arañazos
  const t = canvasTex(512, 512, (g, w, h) => {
    const r = seeded(404); g.fillStyle = '#efede8'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${r() < .5 ? '60,45,30' : '255,255,255'},${.05 + r() * .12})`; g.fillRect(r() * w, r() * h, 1 + r() * 4, 1 + r() * 3); }
    for (let i = 0; i < 30; i++) { const x = r() * w, y = r() * h, q = 1.5 + r() * r() * 9; for (const [k, c] of [[1.5, 'rgba(120,58,22,.6)'], [1, 'rgba(62,56,50,.92)']]) { g.fillStyle = c; g.beginPath(); for (let a = 0; a < 7; a++) { const d = q * k * (.5 + r() * .7); g.lineTo(x + Math.cos(a * .9) * d, y + Math.sin(a * .9) * d * .7); } g.fill(); } }
    for (let i = 0; i < 80; i++) { const x = r() * w, y = r() * h; g.strokeStyle = r() < .6 ? 'rgba(70,60,52,.7)' : 'rgba(255,255,255,.6)'; g.lineWidth = .8 + r(); g.beginPath(); g.moveTo(x, y); g.lineTo(x + r() * 60 - 30, y + r() * 14 - 7); g.stroke(); }
    for (let i = 0; i < 24; i++) { g.fillStyle = 'rgba(100,60,25,.18)'; g.fillRect(r() * w, r() * h, 2 + r() * 3, 20 + r() * 70); }
  });
  EX_M.pint = gfx.low ? new THREE.MeshLambertMaterial({ map: t, vertexColors: true }) : M(std({ map: t, vertexColors: true, roughness: .46, metalness: .2 }, .8));
  EX_M.metal = mats.ca_metal; EX_M.liso = mats.ca_liso; EX_M.luz = mats.ca_luz;
  return EX_M;
}
// tres lotes (pintura, metal, goma) que acaban como hijos de g
function loteEx(g) {
  const L = { pint: new Batch(), metal: new Batch(), liso: new Batch(), luz: new Batch() };
  L.fin = () => {      // en calidad baja metal y goma comparten material: se funden en una sola malla
    if (EX_M.metal === EX_M.liso) { for (const c of ['p', 'n', 'c', 'u']) for (let i = 0; i < L.liso[c].length; i++) L.metal[c].push(L.liso[c][i]); L.liso = new Batch(); }
    for (const k of ['pint', 'metal', 'liso', 'luz']) if (L[k].p.length) g.add(L[k].mesh(EX_M[k], false, false));
  };
  return L;
}
function instancias(geoFn, mat, n) { const B = new Batch(); geoFn(B); const m = new THREE.InstancedMesh(B.geo(), mat, n); m.frustumCulled = false; return m; }

// orugas: bastidor, ruedas dentadas, rodillos y la cadena de eslabones con tacos
// las cuatro ruedas dentadas son copias de una: dos llamadas de dibujo en vez de ocho
function ruedaEX() {
  const pint = new Batch(), metal = new Batch();
  metal.add(tuboCA(.175, .14, 0, 0, 0, MEDIO, 0, 0, 16), '#5f5a54'); pint.add(tuboCA(.1, .17, 0, 0, 0, MEDIO, 0, 0, 14), OCRE);
  for (let i = 0; i < 12; i += gfx.low ? 2 : 1) metal.add(cajaCA(.055, .06, .12, Math.cos(i * .5236) * .19, Math.sin(i * .5236) * .19, 0, 0, 0, i * .5236), '#77706a');
  for (let i = 0; i < 6; i++) metal.add(tuboCA(.014, .19, Math.cos(i * 1.047) * .062, Math.sin(i * 1.047) * .062, 0, MEDIO, 0, 0, 6), CROMO);
  return [[pint, EX_M.pint], [metal, EX_M.metal]].map(([B, m]) => { const q = new THREE.InstancedMesh(B.geo(), m, 4); q.frustumCulled = false; return q; });
}
function orugasEX() {
  const g = new THREE.Group(), L = loteEx(g), ruedas = [];
  L.pint.add(cajaCA(1.25, .2, .66, 0, .3, 0), OSCURO_EX); L.metal.add(tuboCA(.27, .1, 0, .46, 0, 0, 0, 0, 20), '#5b5752');
  for (const z of [-.51, .51]) {
    L.pint.add(cajaCA(1.44, .15, .13, 0, .23, z), OSCURO_EX);
    for (const x of [-.4, 0, .4]) { L.metal.add(tuboCA(.085, .24, x, .125, z, MEDIO, 0, 0, 12), '#6a655e'); L.metal.add(tuboCA(.035, .27, x, .125, z, MEDIO), ACERO_EX); }
    for (const x of [-.72, .72]) ruedas.push([x, z]);
  }
  L.fin();
  const n = gfx.low ? 26 : 42, cadena = instancias(B => { B.box(0, .0, 0, .088, .045, .28, '#46423d'); if (!minimaCA()) B.box(.004, .033, 0, .03, .035, .28, '#6c655c'); if (!gfx.low) B.box(0, -.035, 0, .04, .03, .07, '#57514a'); }, EX_M.metal, n * 2);
  const llantas = ruedaEX(); g.add(cadena, ...llantas);
  return { g, ruedas, llantas, cadena, n };
}
// coloca los eslabones a lo largo del recorrido ovalado, desplazados «s» metros
const mEx = new THREE.Matrix4(), qEx = new THREE.Quaternion(), vEx = new THREE.Vector3(), unoEx = new THREE.Vector3(1, 1, 1), ezEx = new THREE.Vector3(0, 0, 1);
function rodarEX(O, s) {
  const c = .72, r = .215, recto = 2 * c, total = 2 * recto + 2 * Math.PI * r;
  for (let i = 0; i < O.n; i++) {
    let d = ((i * total / O.n + s) % total + total) % total, x, y, a;
    if (d < recto) { x = c - d; y = .235 - r; a = Math.PI; }
    else if (d < recto + Math.PI * r) { const t = (d - recto) / r; x = -c - Math.sin(t) * r; y = .235 - Math.cos(t) * r; a = Math.PI - t; }
    else if (d < 2 * recto + Math.PI * r) { x = -c + d - recto - Math.PI * r; y = .235 + r; a = 0; }
    else { const t = (d - 2 * recto - Math.PI * r) / r; x = c + Math.sin(t) * r; y = .235 + Math.cos(t) * r; a = -t; }
    qEx.setFromAxisAngle(ezEx, a); mEx.compose(vEx.set(x, y, -.51), qEx, unoEx); O.cadena.setMatrixAt(i, mEx); mEx.compose(vEx.set(x, y, .51), qEx, unoEx); O.cadena.setMatrixAt(i + O.n, mEx);
  }
  O.cadena.instanceMatrix.needsUpdate = true; qEx.setFromAxisAngle(ezEx, s / r);
  for (const m of O.llantas) { O.ruedas.forEach(([x, z], i) => m.setMatrixAt(i, mEx.compose(vEx.set(x, .235, z), qEx, unoEx))); m.instanceMatrix.needsUpdate = true; }
}
// cuerpo: plataforma, contrapeso, motor, depósito, cabina abierta, asiento, pupitre y faro
function cuerpoEX() {
  const g = new THREE.Group(), L = loteEx(g), y = .55;
  L.pint.add(cajaCA(1.55, .1, 1.24, -.08, y + .05, 0), OCRE); L.metal.add(cajaCA(1.57, .035, 1.27, -.08, y, 0), OSCURO_EX);
  for (let i = 0; i < (minimaCA() ? 0 : 9); i++) for (let j = 0; j < 4; j++) L.metal.add(cajaCA(.07, .008, .014, -.2 + i * .08, y + .103, .18 + j * .1, 0, (i + j) % 2 ? .7 : -.7), '#8a8780');
  // contrapeso redondeado y capó del motor con sus rejillas
  const c = cilCA(.62, .62, .5, 16, 1, false, Math.PI, Math.PI); c.scale(.42, 1, 1); L.pint.add(pon(c, -.84, y + .35, 0), OCRE);
  L.pint.add(cajaCA(.36, .5, 1.22, -.67, y + .35, 0), OCRE); L.pint.add(cajaCA(.4, .05, 1.1, -.69, y + .625, 0), '#bd8a1c');
  for (let i = 0; i < 9; i++) L.metal.add(cajaCA(.02, .008, .42, -.84 + i * .037, y + .655, -.22), GOMA);
  for (let i = 0; i < 6; i++) L.metal.add(cajaCA(.012, .022, .5, -1.103, y + .22 + i * .05, 0), GOMA);
  // franjas y pilotos pegados a la curva del contrapeso
  const curva = z => { const q = Math.sqrt(1 - z * z / .3844); return [-.846 - .2604 * q, Math.atan(.2604 * z / (.3844 * Math.max(.25, q)))]; };
  for (let i = 0; i < 8; i++) { const z = -.497 + i * .142, [x, g_] = curva(z); L[i % 2 ? 'metal' : 'pint'].add(cajaCA(.012, .08, .155, x, y + .12, z, 0, g_), i % 2 ? GOMA : '#e6b52a'); }
  for (const z of [-.48, .48]) { const [x, g_] = curva(z); L.luz.add(cajaCA(.014, .05, .09, x, y + .56, z, 0, g_), '#c03a22'); }
  L.metal.add(tuboCA(.04, .6, -.74, y + .9, -.46), '#57473c'); L.metal.add(tuboCA(.052, .22, -.74, y + .82, -.46), '#6e5a4a'); L.metal.add(tuboCA(.046, .07, -.74, y + 1.2, -.46, 0, 0, .3), OSCURO_EX);
  // depósito hidráulico con tapón, visor y bomba
  L.pint.add(cajaCA(.42, .36, .3, -.16, y + .28, -.46), OCRE); L.metal.add(tuboCA(.05, .04, -.24, y + .48, -.46, 0, 0, 0, 10), OSCURO_EX); L.luz.add(cajaCA(.03, .18, .008, .06, y + .27, -.614), '#8a6a1c');
  L.metal.add(tuboCA(.07, .16, .14, y + .18, -.46, 0, 0, MEDIO, 10), ACERO_EX); for (let i = 0; i < 5; i++) L.metal.add(cajaCA(.06, .09, .035, .28 + i * .005, y + .145, -.55 + i * .045), ['#2c3840', '#44525c'][i % 2]);
  // horquilla del pivote del brazo
  for (const z of [-.22, .02]) { L.pint.add(cajaCA(.22, .26, .035, PIVOTE_EX[0], y + .23, z), OCRE); L.metal.add(tuboCA(.055, .03, PIVOTE_EX[0], PIVOTE_EX[1], z + Math.sign(z + .1) * .025, MEDIO, 0, 0, 10), CROMO); }
  // arco de seguridad de tubo, techo de chapa calada y protección delantera
  const post = [[.36, .62], [-.45, .62], [-.45, .06], [.36, .06]];
  for (const [x, z] of post) L.metal.add(barraCA([x, y + .1, z], [x - (x > 0 ? .05 : 0), 2.02, z], .028, 8), OSCURO_EX);
  for (let i = 0; i < 4; i++) { const a = post[i], b = post[(i + 1) % 4]; L.metal.add(barraCA([a[0] - (a[0] > 0 ? .05 : 0), 2.02, a[1]], [b[0] - (b[0] > 0 ? .05 : 0), 2.02, b[1]], .028, 8), OSCURO_EX); }
  for (let i = 0; i <= 6; i++) L.metal.add(barraCA([-.45 + i * .126, 2.03, .06], [-.45 + i * .126, 2.03, .62], .011, 5), '#5a5650'); L.pint.add(cajaCA(.5, .02, .6, -.22, 2.05, .34), OCRE);
  L.metal.add(barraCA([-.45, 1.5, .06], [-.45, 2.02, .34], .016), OSCURO_EX); L.metal.add(barraCA([-.45, 1.3, .62], [-.45, 1.3, .06], .016), OSCURO_EX); L.metal.add(barraCA([.335, 1.55, .62], [-.45, 1.55, .62], .016), OSCURO_EX);
  L.luz.add(tuboCA(.045, .05, -.43, 2.105, .34, 0, 0, 0, 8), '#ff9a1a');
  // asiento con respaldo acolchado y reposacabezas
  const [sx, sz] = ASIENTO_EX;
  L.metal.add(cajaCA(.2, .24, .2, sx, y + .22, sz), OSCURO_EX); L.liso.add(cajaCA(.36, .09, .38, sx, .9, sz), '#2a2724'); L.liso.add(cajaCA(.09, .48, .36, sx - .2, 1.19, sz, 0, 0, .1), '#2a2724');
  for (const d of [-.11, 0, .11]) { L.liso.add(tuboCA(.04, .4, sx - .148, 1.2, sz + d, 0, 0, .1, 6), '#38332e'); L.liso.add(tuboCA(.035, .32, sx + .01, .944, sz + d, 0, 0, MEDIO, 6), '#38332e'); }
  L.liso.add(cajaCA(.07, .13, .2, sx - .245, 1.53, sz, 0, 0, .1), '#2a2724');
  // pupitres de las palancas, salpicadero con relojes y pedales
  for (const d of [-.22, .22]) { L.pint.add(cajaCA(.2, .34, .11, sx + .3, y + .27, sz + d), OCRE); L.liso.add(tuboCA(.055, .06, sx + .3, y + .47, sz + d, 0, 0, 0, 10, .02), GOMA); }
  L.pint.add(cajaCA(.09, .42, .5, .41, y + .31, .36), OCRE); L.liso.add(cajaCA(.02, .18, .36, .362, 1.12, .36, 0, 0, .25), '#1d1f20');
  for (const [dz, k] of [[-.1, '#dfe8e4'], [.02, '#dfe8e4'], [.13, '#e8a020']]) { L.luz.add(tuboCA(.038, .006, .348, 1.125, .36 + dz, 0, 0, MEDIO + .25, 12), k); L.liso.add(cajaCA(.004, .05, .005, .343, 1.13, .36 + dz, .8), '#111'); }
  for (const d of [-.09, .09]) { L.metal.add(cajaCA(.15, .02, .08, .22, .7, sz + d, 0, 0, .35), ACERO_EX); L.metal.add(barraCA([.3, y + .1, sz + d], [.23, .7, sz + d], .012), OSCURO_EX); }
  // faro delantero, retrovisor, asidero, extintor y bidón atado atrás
  L.metal.add(tuboCA(.085, .09, .33, 2.02, .55, 0, 0, MEDIO, 12), OSCURO_EX); L.luz.add(tuboCA(.068, .012, .38, 1.92, .55, 0, 0, MEDIO, 12), '#fff4cc'); for (const d of [-.035, .035]) L.metal.add(barraCA([.39, 1.85, .55 + d], [.39, 1.99, .55 + d], .006, 4), OSCURO_EX);
  L.metal.add(barraCA([.33, 1.6, .62], [.45, 1.66, .73], .01), OSCURO_EX); L.metal.add(cajaCA(.02, .16, .09, .46, 1.66, .75, 0, .2), OSCURO_EX);
  L.metal.add(barraCA([.1, y + .1, .64], [.1, 1.1, .66], .016), '#e6b52a'); L.metal.add(barraCA([.1, 1.1, .66], [-.2, 1.1, .66], .016), '#e6b52a');
  L.metal.add(tuboCA(.07, .3, -.56, 1.34, .46, 0, 0, 0, 10), '#b02a1e'); L.metal.add(tuboCA(.025, .08, -.56, 1.52, .46), OSCURO_EX);
  L.fin();
  const faro = new THREE.Mesh(new THREE.ConeGeometry(.5, 1.9, 18, 1, true).translate(0, -.95, 0).rotateZ(MEDIO - .18), new THREE.MeshBasicMaterial({ color: 0xffe6a8, map: degradadoCA(), transparent: true, opacity: .06, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
  faro.position.set(.39, 1.92, .55); if (!gfx.low) g.add(faro);
  const palancas = instancias(B => { B.add(barraCA([0, 0, 0], [0, .19, 0], .012), ACERO_EX); B.ball(0, .215, 0, .032, .042, .032, GOMA, 8); B.ball(.015, .24, 0, .012, .012, .012, '#c0392b', 6); }, EX_M.metal, 2);
  g.add(palancas);
  return { g, palancas, faro };
}
// viga de caja ahusada de (0,0) a (L,0) con refuerzos, tornillería y los tubos rígidos
function vigaEX(L_, L, a0, a1, ancho, col) {
  const s = new THREE.Shape(); s.moveTo(-.06, -a0 / 2); s.lineTo(L * .45, -a0 * .62); s.lineTo(L + .05, -a1 / 2); s.lineTo(L + .05, a1 / 2); s.lineTo(L * .45, a0 * .7); s.lineTo(-.06, a0 / 2);
  const q = new THREE.ExtrudeGeometry(s, { depth: ancho, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 1 }); q.translate(0, 0, -ancho / 2); L_.pint.add(q, col);
  for (const z of [-1, 1]) {
    L_.metal.add(barraCA([.05, a0 * .3, z * (ancho / 2 + .03)], [L * .85, a1 * .35, z * (ancho / 2 + .03)], .012, 5), ACERO_EX);
    L_.liso.add(barraCA([.02, a0 * .1, z * (ancho / 2 + .035)], [L * .6, a0 * .3, z * (ancho / 2 + .035)], .017, 6), GOMA);
    for (const [x, y] of [[0, 0], [L, 0], [L * .45, -a0 * .45]]) { L_.metal.add(tuboCA(.052, .03, x, y, z * (ancho / 2 + .02), MEDIO, 0, 0, 10), '#77706a'); L_.metal.add(tuboCA(.022, .045, x, y, z * (ancho / 2 + .025), MEDIO, 0, 0, 6), CROMO); }
    L_.pint.add(cajaCA(L * .3, .018, .012, L * .5, -a0 * .1, z * (ancho / 2 + .015)), '#2b2925');
  }
}
// brazo: pluma, balancín y cabeza de fresa con dos tambores de picas
function brazoEX() {
  const pluma = new THREE.Group(), bal = new THREE.Group(), cab = new THREE.Group(), fresa = new THREE.Group();
  let L = loteEx(pluma); vigaEX(L, PLUMA_L, .2, .15, .13, OCRE); L.fin();
  L = loteEx(bal); vigaEX(L, BALANCIN_L, .15, .11, .1, OCRE); L.fin();
  L = loteEx(cab);      // motor hidráulico, soporte y capota
  L.pint.add(cajaCA(.17, .15, .22, .06, 0, 0), OCRE); L.metal.add(tuboCA(.085, .3, .13, 0, 0, MEDIO, 0, 0, 12), '#4b5860'); for (const z of [-.175, .175]) { L.metal.add(cajaCA(.3, .09, .03, .18, 0, z), OSCURO_EX); L.metal.add(tuboCA(.04, .04, FRESA_D, 0, z, MEDIO), CROMO); }
  const capota = cilCA(.27, .27, .86, 14, 1, true, MEDIO + .5, Math.PI - 1); capota.rotateX(MEDIO); L.pint.add(pon(capota, FRESA_D, 0, 0), '#b9861b'); L.liso.add(pon(cilCA(.262, .262, .86, 14, 1, true, MEDIO + .5, Math.PI - 1).rotateX(MEDIO).scale(-1, 1, 1), FRESA_D, 0, 0), '#2a2724');
  for (const z of [-.2, .2]) L.liso.add(barraCA([-.05, .07, z * .4], [.14, .13, z], .017), GOMA);
  L.fin();
  L = loteEx(fresa);
  L.metal.add(tuboCA(.05, .96, 0, 0, 0, MEDIO, 0, 0, 10), CROMO);
  for (const s of [-1, 1]) {
    L.metal.add(tuboCA(.15, .3, 0, 0, s * .29, MEDIO, 0, 0, 14), '#54504a'); L.metal.add(tuboCA(.1, .08, 0, 0, s * .475, MEDIO, 0, 0, 12), '#6a5a4c'); for (let i = 0; i < 6; i++) L.metal.add(cajaCA(.03, .03, .02, Math.cos(i * 1.047) * .07, Math.sin(i * 1.047) * .07, s * .52), CROMO);
    for (let i = 0; i < (gfx.low ? 9 : 17); i++) {      // picas en hélice, con su portapicas y la punta de metal duro
      const a = i * 1.26 * s, z = s * (.15 + (i % 7) * .045), c = Math.cos(a), k = Math.sin(a);
      L.metal.add(cajaCA(.07, .045, .035, c * .165, k * .165, z, 0, 0, a), '#7a3d26');
      const pica = new THREE.ConeGeometry(.026, .11, 6); pica.rotateZ(-MEDIO); pica.translate(.235, 0, 0); pica.rotateZ(a); pica.translate(0, 0, z); L.metal.add(pica, i % 3 ? '#b9b4aa' : '#e8dfc8');
    }
  }
  L.fin();
  bal.position.x = PLUMA_L; cab.position.x = BALANCIN_L; fresa.position.x = FRESA_D; cab.add(fresa); bal.add(cab); pluma.add(bal);
  return { pluma, bal, cab, fresa };
}
function excavadoraEX(mats) {
  materialesEx(mats);
  const g = new THREE.Group(), torreta = new THREE.Group(), O = orugasEX(), C = cuerpoEX(), B = brazoEX();
  torreta.add(C.g); torreta.add(B.pluma); B.pluma.position.set(...PIVOTE_EX); g.add(O.g); g.add(torreta);
  // cilindros (camisa y vástago) y latiguillos, todos en el sistema de la torreta
  const camisas = instancias(b => { b.cyl(0, .5, 0, .046, .046, 1, OSCURO_EX, 10); b.cyl(0, .985, 0, .055, .055, .05, '#8a847a', 10); b.cyl(0, .02, 0, .036, .036, .08, '#8a847a', 8, 'z'); }, EX_M.metal, 4);
  const vastagos = instancias(b => { b.cyl(0, .5, 0, .027, .027, 1, CROMO, 10); b.cyl(0, .02, 0, .034, .034, .075, '#8a847a', 8, 'z'); }, EX_M.metal, 4);
  const mangas = instancias(b => { b.cyl(0, .5, 0, .019, .019, 1.08, GOMA, 6); }, EX_M.liso, 36);
  torreta.add(camisas, vastagos, mangas);
  return { g, torreta, O, C, B, camisas, vastagos, mangas, cuerpo: C.g };
}

export { ASIENTO_EX, BALANCIN_L, FRESA_D, PIVOTE_EX, PLUMA_L, degradadoCA, excavadoraEX, rodarEX };
