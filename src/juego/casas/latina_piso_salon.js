/* La Latina, salón y balcón: sofá de terciopelo, butaca de lectura, televisor, tocadiscos, biblioteca, bicicleta, el cuadro torcido y la calle. */
import { toast } from '../../nucleo/eventos.js';
import { P } from '../../nucleo/estado.js';
import { bx, canvasTex, gfx, lin, seeded } from '../../motor/gfx.js';
import { Snd } from '../../motor/audio.js';
import { back, closePanel, openPanel } from '../../motor/paneles.js';
import { enciendeGrupo, pieza } from './plano.js';
import { asomar, cosaMano, interruptor, movil, posar, sentar } from './usos.js';
import { LTP, ltpBrillo, ltpC, ltpCuadro, ltpFalta, ltpFunde, ltpHalla, ltpMarco, ltpNota, ltpPlanta, ltpR, ltpT, ltpTubo } from './latina_piso_base.js';
const LTP_DISCOS = [
  { t: 'Los Faroles Lentos', s: '«Calle abajo, sin prisa»', c: '#b4573a', paso: .34, onda: 'triangle', bajo: [-12, -5, -10, -7], m: [4, 7, 9, 7, 4, null, 2, 4, 5, 9, 12, 9, 7, null, 4, null, 2, 5, 9, 5, 2, null, 0, 2, 4, 7, 4, 2, 0, null, null, null] },
  { t: 'Marisa del Puente', s: '«Bolero de la azotea»', c: '#1f4a57', paso: .42, onda: 'sine', bajo: [-15, -10, -8, -13], m: [9, null, 12, 11, 9, 8, 9, null, 5, null, 9, 7, 5, 4, 5, null, 4, null, 7, 11, 14, 12, 11, null, 9, 8, 9, 12, 9, null, null, null] },
  { t: 'Cuarteto Mediodía', s: '«Tres croquetas en fa»', c: '#d9a441', paso: .22, onda: 'square', bajo: [-7, -7, -2, -12], m: [5, 9, 12, 9, 10, 9, 7, null, 5, 7, 9, 5, 7, null, 0, null, 10, 14, 17, 14, 12, 10, 9, null, 7, 9, 10, 7, 5, null, 5, null] }];
const LTP_CANALES = ['EL TIEMPO DE LA ISLA', 'CROQUETAS AL LÍMITE', 'PALOMAS DE PASIÓN'];
// cada canal se pinta entero en cada refresco (256×144)
function ltpCanal(g, n, t) {
  const w = 256, h = 144;
  if (n === 0) {
    ltpR(g, 0, 0, w, h, '#2b7fb8'); for (let i = 0; i < 9; i++) { g.strokeStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.arc((i * 61 + t * 6) % 300 - 20, 30 + i * 13, 12, 3.5, 5.9); g.stroke(); }
    g.fillStyle = '#d9c68a'; g.beginPath(); g.moveTo(40, 80); g.bezierCurveTo(50, 30, 120, 55, 140, 35); g.bezierCurveTo(190, 25, 180, 80, 160, 90); g.bezierCurveTo(130, 130, 60, 120, 40, 80); g.fill(); ltpC(g, 100, 75, 26, '#5a9448', 18); ltpC(g, 138, 60, 14, '#3f8244', 11);
    const sx = 130 + Math.sin(t * .2) * 10; ltpC(g, sx, 48, 11, '#ffd94a'); for (let i = 0; i < 2; i++) { const x = (t * (12 + i * 7) + i * 140) % 320 - 40, y = 55 + i * 35; for (const [a, b, r] of [[0, 0, 11], [12, -5, 13], [25, 1, 10]]) ltpC(g, x + a, y + b, r, 'rgba(245,248,250,.92)'); }
    ltpT(g, `${22 + (t / 4 | 0) % 3}°`, 72, 66, 18, '#22201e'); ltpT(g, '19°', 140, 92, 15, '#22201e'); ltpR(g, 196, 62, 36, 60, '#7b2d26'); ltpC(g, 214, 50, 14, '#e8b48c'); ltpR(g, 201, 36, 27, 9, '#3a2316'); ltpC(g, 214, 56, 4, '#7b2d26', 1 + Math.abs(Math.sin(t * 9)) * 3); g.save(); g.translate(198, 74); g.rotate(-2.4 + Math.sin(t * 2) * .3); ltpR(g, 0, -3, 30, 6, '#e8b48c'); g.restore();
  } else if (n === 1) {
    ltpR(g, 0, 0, w, h, '#7a2230'); for (let i = 0; i < 12; i++) ltpC(g, 12 + i * 22, 24, 4, (i + (t * 4 | 0)) % 2 ? '#ffe28a' : '#b98a2c');
    for (let k = 0; k < 2; k++) { const x = 50 + k * 156, b = Math.abs(Math.sin(t * 5 + k * 2)) * 4; ltpR(g, x - 18, 62 - b, 36, 44, k ? '#2f6a48' : '#1f4a57'); ltpC(g, x, 50 - b, 14, '#e8b48c'); ltpR(g, x - 13, 28 - b, 26, 12, '#f6f1e6'); ltpC(g, x - 5, 49 - b, 1.8, '#222'); ltpC(g, x + 5, 49 - b, 1.8, '#222'); ltpC(g, x, 57 - b, 4, '#6a2a24', 2 + b / 2); }
    ltpR(g, 0, 100, w, 44, '#d8cbb0'); for (let k = 0; k < 2; k++) { const num = 1 + ((t * (k ? .9 : 1.1)) | 0) % 9; ltpC(g, 70 + k * 116, 108, 38, '#fff', 11); for (let i = 0; i < num; i++) ltpC(g, 50 + k * 116 + (i % 5) * 10, 105 - (i / 5 | 0) * 8, 6.5, '#c9862e', 4.5); ltpT(g, String(num), 70 + k * 116, 66, 26, '#ffe28a'); }
  } else {
    const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, '#c95c7a'); d.addColorStop(1, '#f1b26a'); g.fillStyle = d; g.fillRect(0, 0, w, h); ltpR(g, 0, 108, w, 36, '#8e3f2a'); for (let x = 0; x < w; x += 18) ltpC(g, x, 108, 10, '#a9502f', 5);
    const c = Math.sin(t * .6) * 16; for (let k = 0; k < 2; k++) { const s = k ? -1 : 1, x = 128 - s * (48 - c), cab = Math.sin(t * 4 + k * 3) * 4; ltpC(g, x, 88, 24, k ? '#d9d4cc' : '#7d8290', 17); ltpC(g, x + s * (17 + cab), 66, 11, k ? '#e6e2da' : '#8d93a2'); ltpC(g, x + s * (21 + cab), 63, 2.4, '#20201e'); g.fillStyle = '#d9a441'; g.beginPath(); g.moveTo(x + s * (27 + cab), 66); g.lineTo(x + s * (36 + cab), 69); g.lineTo(x + s * (26 + cab), 71); g.fill(); ltpC(g, x - s * 8, 86, 14, k ? '#b9b4ac' : '#5e6372', 8); if (k) { ltpR(g, x - 8 - cab, 50, 16, 5, '#7b2d26'); } }
    for (let i = 0; i < 3; i++) { const p = (t * .35 + i / 3) % 1; g.globalAlpha = 1 - p; ltpT(g, '♥', 128 + Math.sin(p * 9 + i) * 14, 74 - p * 54, 14 + p * 10, '#b3142c'); g.globalAlpha = 1; }
  }
  ltpR(g, 0, 0, w, 18, 'rgba(10,10,14,.6)'); ltpT(g, `CANAL ${n + 1} · ${LTP_CANALES[n]}`, 128, 9, 11, '#f4ead2', 250);
  const sub = [['Mañana: sol, y por la tarde, también sol.', 'Marea con ganas en la cala norte.', 'Viento flojo. Las cabras, tranquilas.'], ['¡Van siete y quedan diez segundos!', '«La mía lleva jamón del bueno.»', 'El jurado pide agua.'], ['—Zureo... ¿quién es esa tórtola?', '—Gertrudis, te lo puedo explicar.', '—¡En la cornisa de mi madre no!']][n][(t / 3.5 | 0) % 3];
  ltpR(g, 0, 124, w, 20, 'rgba(0,0,0,.68)'); ltpT(g, sub, 128, 134, 12, '#fff', 248);
}
/* ---------- aparatos ---------- */
function ltpTele(C, canal) {
  const t = C.k.tv; t.n = canal; t.m.visible = canal >= 0; t.tic = 0; C.apagadas.tv = canal < 0; enciendeGrupo(C, 'tv', canal >= 0); Snd.nota(canal < 0 ? 300 : 880 + canal * 110, .08, 'square', .06);
}
function ltpDisco(C, i) {
  const d = C.k.disco; d.n = i; d.paso = 0; d.t = 1.4; d.brazo.quiere = i >= 0; if (i >= 0) { d.etiqueta.color.set(LTP_DISCOS[i].c); Snd.soplo(.5, .05, 500, .9); toast(`Suena ${LTP_DISCOS[i].t}\n${LTP_DISCOS[i].s}`, 3); }
}
const ltpEligeDisco = C => openPanel('Tocadiscos', 'Los discos de Valentina. ¿Cuál bajamos de la funda?', [...LTP_DISCOS.map((d, i) => ({ t: d.t + ' · ' + d.s, f: () => { closePanel(); ltpDisco(C, i); } })), ...(C.k.disco.n >= 0 ? [{ t: 'Levantar la aguja', f: () => { closePanel(); ltpDisco(C, -1); toast('Silencio. Solo la calle.'); } }] : []), back('Dejarlo')]);
function ltpSalon(K, C) {
  const PI = LTP.PI, q = (a, b, c, d, uv, m, col) => K.lote(a[0], a[2], m).quad(a, b, c, d, uv, col || '#ffffff');
  // paño de ladrillo encalado en la pared de poniente
  q([-5.41, 0, .62], [-5.41, 0, -4.42], [-5.41, 3.4, -4.42], [-5.41, 3.4, .62], [[0, 0], [3.4, 0], [3.4, 2.27], [0, 2.27]], 'lt_ladrillo');
  for (const x of [-4.2, -2.4, -.6, 1.15]) { K.c(x, 3.2, -1.9, .17, .2, 5.04, '#6a4326', false, 'lt_veta'); K.c(x, 3.17, -4.36, .22, .06, .12, '#2c2a28', false, 'metal'); K.c(x, 3.17, .56, .22, .06, .12, '#2c2a28', false, 'metal'); }
  /* sofá de terciopelo verde, mirando a la tele */
  { const F = ltpMarco(K, -2.85, -1.95, -PI / 2), v = '#1f6a4c', o = '#185740';
    F.red(0, .1, 0, 2.16, .22, .92, .05, o); for (const u of [-.47, .47]) { F.red(u, .29, .06, .92, .17, .74, .07, v); F.red(u, .42, -.27, .9, .46, .22, .1, v); }
    F.red(0, .3, -.37, 2.16, .52, .17, .07, o); for (const u of [-1.02, 1.02]) F.red(u, .28, .02, .2, .4, .9, .09, v); F.patas(2.1, .86, .11, LTP.laton, .028, 'metal');
    F.red(-.72, .46, -.12, .42, .34, .14, .07, '#d9a441'); F.red(.74, .46, -.12, .4, .34, .14, .07, '#b4573a'); F.red(.76, .46, .04, .3, .27, .1, .05, '#e9dfc8'); F.c(-1.02, .685, .1, .23, .02, .5, '#cdbfa6'); for (let i = 0; i < 6; i++) F.c(-1.14, .5, -.08 + i * .075, .015, .19, .05, '#cdbfa6');
    K.solido(-2.85, -1.95, .92, 2.16, .86); }
  /* alfombra bereber y mesa baja */
  q([-4.95, .008, -.65], [-2.75, .008, -.65], [-2.75, .008, -3.25], [-4.95, .008, -3.25], [[0, 0], [1, 0], [1, 1], [0, 1]], 'lt_bereber');
  for (const z of [-3.25, -.65]) for (let x = -4.93; x < -2.75; x += .07) K.c(x, .002, z + (z < -2 ? -.05 : .05), .012, .006, .1, '#e9e0cc');
  K.cil(-4.3, .37, -1.95, .34, .34, .05, '#9a6a3e', 24, 'lt_veta'); K.cil(-4.3, .15, -1.95, .24, .24, .025, '#9a6a3e', 20, 'lt_veta'); for (let i = 0; i < 3; i++) K.cil(-4.3 + Math.sin(i * 2.1) * .24, 0, -1.95 + Math.cos(i * 2.1) * .24, .016, .012, .38, LTP.laton, 8, 'metal'); K.solido(-4.3, -1.95, .58, .58, .45);
  K.g(-4.38, .42, -2.05, .24, .035, .17, .3, '#7b2d26'); K.g(-4.38, .455, -2.05, .21, .03, .15, .15, '#e9dfc8'); K.cil(-4.18, .42, -1.82, .04, .035, .08, '#e9e2d2', 12, 'brillo'); ltpPlanta(K, -4.24, -2.14, 'hierba', .42, .5, '#e9e2d2'); K.c(-4.4, .175, -1.9, .2, .04, .28, '#2f5f66');
  /* mueble de la tele */
  { const F = ltpMarco(K, -5.19, -1.95, PI / 2); F.c(0, .16, 0, 1.9, .38, .44, LTP.nogal, 'lt_veta'); for (let i = -2; i <= 2; i++) { F.c(i * .37, .19, .223, .34, .32, .008, '#6b4128', 'lt_veta'); for (let k = -5; k <= 5; k++) F.c(i * .37 + k * .028, .21, .229, .008, .28, .006, '#3a2316'); F.cil(i * .37 + .13, .34, .235, .012, .012, .012, LTP.laton, 8, 'metal'); } F.patas(1.86, .4, .16, LTP.laton, .022, 'metal');
    F.c(0, .54, -.04, .34, .02, .2, '#23211f', 'metal'); F.c(0, .55, -.08, .09, .14, .04, '#23211f', 'metal'); F.red(0, .66, -.08, 1.32, .78, .06, .02, '#141416'); F.c(0, .695, -.049, 1.24, .71, .004, '#0b1014', 'brillo');
  }
  { const tex = canvasTex(256, 144, g => ltpCanal(g, 0, 0)), m = K.lamina(-5.21, 1.05, -1.95, 1.23, .69, PI / 2, tex, { brilla: true }); m.visible = false; C.k.tv = { n: -1, m, tex, g: tex.image.getContext('2d'), t: 0, tic: 0 }; K.foco(-4.8, 1.05, -1.95, '#9fc4ff', 2.6, { al: 3, g: 'tv' }); C.apagadas.tv = true; }
  K.torno(-5.2, .54, -1.14, [[0, 0], [.07, 0], [.09, .07], [.05, .16], [.028, .21], [.045, .25]], '#2f5f66', 16, 'brillo'); ltpPlanta(K, -5.2, -2.76, 'cuelga', .54, .62, '#e9e2d2');
  ltpCuadro(K, 4, -5.4, 2.25, -1.95, .62, .78, PI / 2, '#2c1a10');
  C.usa({ x: -4.35, z: -2.75, r: .9, rotulo: () => C.k.tv.n < 0 ? 'Encender la tele' : C.k.tv.n < 2 ? 'Cambiar de canal' : 'Apagar la tele', run: () => ltpTele(C, C.k.tv.n < 2 ? C.k.tv.n + 1 : -1) });
  C.usa({ x: -3.55, z: -1.95, r: .75, rotulo: 'Sentarse en el sofá', run: () => sentar(C, -2.93, -1.95, -PI / 2, .42, { dice: 'Terciopelo. Te hundes lo justo.', accion: () => ({ label: C.k.tv.n < 0 ? 'Encender la tele' : C.k.tv.n < 2 ? 'Cambiar de canal' : 'Apagar la tele', run: () => ltpTele(C, C.k.tv.n < 2 ? C.k.tv.n + 1 : -1) }) }) });
  /* butaca de lectura y lámpara de arco */
  { const F = ltpMarco(K, -4.65, -3.65, PI / 4), c = '#b8782f';
    F.red(0, .14, 0, .78, .18, .74, .06, '#9c6226'); F.red(0, .29, .03, .6, .16, .62, .07, c); F.red(0, .36, -.29, .72, .66, .18, .09, c); for (const u of [-.37, .37]) F.red(u, .3, 0, .15, .34, .72, .07, c); F.patas(.7, .68, .16, LTP.nogal, .025); F.red(0, .46, -.16, .36, .3, .1, .05, '#2f5f66'); K.solido(-4.65, -3.65, .72, .72, 1);
    C.usa({ x: -3.95, z: -3.2, r: .8, rotulo: 'Leer en la butaca', run: () => sentar(C, -4.63, -3.63, PI / 4, .43, { dice: ['«Nueve tejados», página 41: alguien espera a alguien.', '«La casa que cruje» sostiene que las casas opinan.', '«Manual del lutier paciente»: primero, no tengas prisa.', 'Te quedas en la misma línea cuatro veces. Qué gusto.'][C.k.lee = ((C.k.lee || 0) + 1) % 4] }) }); }
  K.cil(-5.2, 0, -4.18, .16, .17, .05, '#2b2b2e', 20, 'metal'); ltpTubo(K, [[-5.2, .05, -4.18], [-5.25, 1.3, -4.2], [-5.12, 2.05, -4.1], [-4.8, 2.22, -3.82], [-4.55, 1.98, -3.58]], .016, LTP.laton, 'metal', 24);
  K.geo(-4.55, -3.58, new THREE.CylinderGeometry(.05, .2, .17, 18, 1, true).translate(0, 1.89, 0), LTP.laton, 'lt_hoja'); ltpBrillo(K, C, 'salon', -4.55, 1.83, -3.58, new THREE.SphereGeometry(.06, 10, 8), '#ffe9bd'); K.foco(-4.45, 1.7, -3.45, '#ffcf8a', 4.2, { al: 4, g: 'salon' });
  K.cil(-3.95, .5, -4.1, .22, .22, .03, '#9a6a3e', 18, 'lt_veta'); K.cil(-3.95, 0, -4.1, .02, .09, .5, '#2b2b2e', 8, 'metal'); K.g(-3.98, .53, -4.08, .17, .045, .23, .5, '#1f4a57'); K.cil(-3.83, .53, -4.18, .035, .03, .09, '#e9e2d2', 10, 'brillo'); K.solido(-3.95, -4.1, .38, .38, .55);
  /* lámpara grande de papel y latón en el centro */
  K.cil(-1.55, 2.72, -1.9, .006, .006, .68, '#2b2b2e', 5); K.cil(-1.55, 2.68, -1.9, .06, .1, .06, LTP.laton, 14, 'metal'); ltpBrillo(K, C, 'salon', -1.55, 2.44, -1.9, new THREE.SphereGeometry(.26, 18, 12), '#ffefcf'); for (const y of [2.33, 2.55]) K.geo(-1.55, -1.9, new THREE.TorusGeometry(.238, .007, 5, 28).rotateX(PI / 2).translate(0, y, 0), LTP.laton, 'metal'); K.foco(-1.55, 2.3, -1.9, '#ffd9a0', 7, { al: 7, g: 'salon' });
  /* mueble de vinilos y tocadiscos */
  { const F = ltpMarco(K, 1.6, -3.0, -PI / 2), r = seeded(77); F.c(0, .14, 0, 1.56, .06, .42, LTP.roble, 'lt_veta'); F.c(0, .62, 0, 1.56, .05, .42, LTP.roble, 'lt_veta'); F.c(0, .2, -.2, 1.52, .42, .015, '#5f3d24', 'lt_veta'); for (const u of [-.76, -.26, .26, .76]) F.c(u, .2, 0, .035, .42, .4, LTP.roble, 'lt_veta'); F.patas(1.5, .38, .14, '#2b2b2e', .02, 'metal');
    for (let u = -.72; u < .72; u += .034) { if (Math.abs(Math.abs(u) - .26) < .035) continue; const h = .31 + r() * .02; F.c(u, .2, .02, .022, h, .32, ['#b4573a', '#1f4a57', '#d9a441', '#2f6a48', '#e9dfc8', '#23211f', '#7b2d26', '#8c8f9a'][r() * 8 | 0], null, 0); }
    F.red(-.22, .67, .01, .5, .075, .37, .02, '#8a5a34', 'lt_veta'); F.cil(-.27, .745, .01, .15, .15, .012, '#2b2b2e', 24, 'metal'); F.cil(-.03, .745, -.11, .03, .035, .045, LTP.laton, 10, 'metal'); for (let i = 0; i < 2; i++) F.cil(-.03, .745, .08 + i * .06, .014, .014, .02, LTP.laton, 8, 'metal');
    F.red(.5, .67, -.02, .26, .36, .3, .03, '#6b4128', 'lt_veta'); F.c(.5, .7, .132, .2, .3, .006, '#d8cbb0'); for (let i = 0; i < 9; i++) F.c(.5, .72 + i * .03, .137, .18, .008, .004, '#7a6a50');
    K.solido(1.6, -3.0, .44, 1.6, .75);
    const disco = new THREE.Group(), et = new THREE.MeshLambertMaterial({ color: lin('#b4573a') }), n = new THREE.Mesh(new THREE.CylinderGeometry(.14, .14, .008, 28), new THREE.MeshLambertMaterial({ color: lin('#17171a') })), e = new THREE.Mesh(new THREE.CylinderGeometry(.048, .048, .01, 18), et); disco.add(n, e); bx(disco, .07, .006, 0, .05, .002, .012, '#d9d4c8'); const [dx, dz] = F.W(-.27, .01); disco.position.set(dx, .762, dz); K.suelto(dx, dz, disco);
    const piv = new THREE.Group(), [px, pz] = F.W(-.03, -.11); bx(piv, 0, 0, .09, .014, .012, .2, '#d9d4c8'); bx(piv, 0, -.008, .19, .028, .02, .045, '#c9a24a'); piv.position.set(px, .8, pz); K.suelto(px, pz, piv);
    const brazo = movil(C, k => { piv.rotation.y = F.a + .06 - k * .75; }, 1.3); C.k.disco = { n: -1, mesh: disco, brazo, etiqueta: et, paso: 0, t: 0 }; }
  C.usa({ x: 1.05, z: -3.15, r: .8, rotulo: () => C.k.disco.n < 0 ? 'Poner un disco' : 'Cambiar el disco', run: () => ltpEligeDisco(C) });
  C.usa({ x: 1.05, z: -2.45, r: .6, rotulo: 'Revisar las fundas', si: ltpFalta(C, 'cuerdas'), run: () => ltpHalla(C, 'cuerdas', 'Dentro de la funda de un disco, enrolladas') });
  ltpPlanta(K, 1.6, -2.32, 'cuelga', .67, .7, '#b4573a');
  /* bicicleta colgada encima */
  { const x = 1.73, az = '#2f7a78', ch = '#c9ced0'; for (const z of [-3.52, -2.48]) { K.geo(x, z, new THREE.TorusGeometry(.33, .022, 6, 30).rotateY(PI / 2).translate(0, 2.2, 0), '#1c1c1e'); K.geo(x, z, new THREE.TorusGeometry(.3, .008, 4, 30).rotateY(PI / 2).translate(0, 2.2, 0), ch, 'metal'); for (let i = 0; i < 6; i++) K.geo(x, z, new THREE.CylinderGeometry(.002, .002, .6, 3).rotateX(i * PI / 6).translate(0, 2.2, 0), ch, 'metal'); K.cil(x, 2.175, z, .03, .03, .05, LTP.laton, 8, 'metal'); }
    const P0 = [x, 2.2, -3.52], P1 = [x, 2.17, -3.05], P2 = [x, 2.54, -3.16], P3 = [x, 2.56, -2.64], P4 = [x, 2.2, -2.48]; for (const [a, b] of [[P0, P1], [P1, P2], [P2, P0], [P2, P3], [P3, P1], [P3, P4]]) ltpTubo(K, [a, b], .017, az, 'brillo', 2);
    K.c(x, 2.58, -3.18, .06, .04, .2, '#5a3520'); ltpTubo(K, [P3, [x, 2.7, -2.62]], .012, ch, 'metal', 2); ltpTubo(K, [[x - .02, 2.68, -2.72], [x - .04, 2.72, -2.6], [x - .1, 2.7, -2.56]], .012, '#5a3520', 'liso', 8); K.geo(x, -3.05, new THREE.TorusGeometry(.07, .008, 4, 18).rotateY(PI / 2).translate(0, 2.17, 0), ch, 'metal');
    for (const z of [-3.3, -2.75]) { K.c(1.78, 2.5, z, .1, .05, .04, LTP.nogal, false, 'lt_veta'); } }
  /* biblioteca hasta el techo */
  { const X0 = -2.7, X1 = -.98, m = (X0 + X1) / 2, w = X1 - X0; K.c(m, 0, .605, w, 3.18, .02, '#3d2616', false, 'lt_veta'); for (const x of [X0, X1]) K.c(x, 0, .46, .04, 3.2, .32, LTP.nogal, false, 'lt_veta'); K.c(m, 3.16, .45, w + .08, .07, .36, LTP.nogal, false, 'lt_veta'); K.c(m, 0, .46, w, .52, .32, LTP.nogal, false, 'lt_veta');
    for (const s of [-1, 0, 1]) { K.c(m + s * .57, .06, .292, .53, .4, .012, '#6b4128', false, 'lt_veta'); K.cil(m + s * .57 + .18, .28, .275, .014, .014, .02, LTP.laton, 8, 'metal'); }
    for (let i = 0; i < 6; i++) { const y = .52 + i * .44; K.c(m, y, .46, w, .035, .32, LTP.nogal, false, 'lt_veta'); K.hojaPared('ltp_lomos', i, m, y + .17, .335, w - .06, .27, PI); K.c(m, y + .035, .47, w - .06, .25, .24, '#2a1a10'); }
    K.solido(m, .46, w, .34, 3.2); ltpTubo(K, [[X0, 2.34, .24], [X1, 2.34, .24]], .014, LTP.laton, 'metal', 2);
    for (const s of [-.16, .16]) ltpTubo(K, [[-1.25 + s, .02, -.03], [-1.25 + s, 2.34, .22]], .018, LTP.roble, 'lt_veta', 2); for (let i = 1; i < 8; i++) K.c(-1.25, i * .28, -.03 + i * .0302, .32, .025, .07, LTP.roble, false, 'lt_veta'); K.solido(-1.25, .09, .36, .28, 1.6);
    C.usa({ x: -2.15, z: -.1, r: .7, rotulo: 'Curiosear los libros', run: () => toast(['«Atlas de islas dudosas»: tres tienen anotado «fui».', 'Entre dos libros, una partitura con una mancha de café.', '«Cómo hablar con plantas». Está muy subrayado.', '«Cuaderno de Lisboa» tiene las páginas en blanco... menos la primera: «Todavía no».'][C.k.libro = ((C.k.libro || 0) + 1) % 4], 3.5) }); }
  ltpCuadro(K, 2, 1.8, 1.55, .18, .44, .55, -PI / 2, '#2c1a10');
  interruptor(C, 1.5, -.35, 'salon', enciendeGrupo, 'la luz del salón'); K.c(1.815, 1.15, -.55, .012, .11, .09, LTP.laton, false, 'metal');
  /* plantas, cortinas */
  ltpPlanta(K, 1.45, -4.05, 'mata', 0, 1.25, '#e9e2d2'); K.solido(1.45, -4.05, .45, .45, 1.2); ltpPlanta(K, -5.02, .2, 'palmera', 0, 1.3); K.solido(-5.02, .2, .45, .45, 1.4);
  K.cil(-3.3, 2.55, -4.12, .004, .004, .85, '#c9b48a', 4); ltpPlanta(K, -3.3, -4.12, 'cuelga', 2.27, .95);
  const cortina = (x0, x1) => { for (let x = x0, i = 0; x < x1; x += .065, i++) K.cil(x, .03, -4.3 + (i % 2) * .035, .042, .05, 2.86, i % 2 ? '#e6dccb' : '#d9ceba', 6); };
  cortina(-3.02, -2.75); cortina(-1.04, -.72); cortina(1.34, 1.5); cortina(-.05, .12);
  for (const [a, b] of [[-3.12, -.62], [-.14, 1.58]]) { ltpTubo(K, [[a, 2.92, -4.28], [b, 2.92, -4.28]], .014, LTP.laton, 'metal', 2); for (const x of [a, b]) K.bola(x, 2.92, -4.28, .03, .03, .03, LTP.laton, 8, 'metal'); }
  ltpBalcon(K, C);
}
function ltpBalcon(K, C) {
  const PI = LTP.PI, hierro = '#1e2422';
  // vuelo de piedra y barandilla de forja
  K.c(-1.9, -.2, -5.14, 3.14, .2, 1.2, '#b9ae9a'); K.c(-1.9, -.26, -5.72, 3.2, .06, .1, '#a69a86');
  const tramo = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.round(L / .11), a = Math.atan2(x1 - x0, z1 - z0);
    for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n; K.cil(x, 0, z, .009, .009, 1.02, hierro, 6, 'metal'); if (i % 4 === 2) { for (const [y, s] of [[.4, 1], [.64, -1]]) K.geo(x, z, new THREE.TorusGeometry(.052, .007, 4, 14, PI * 1.6).rotateY(a + PI / 2).rotateZ(0).translate(0, y, 0), hierro, 'metal'); K.bola(x, .52, z, .022, .022, .022, hierro, 6, 'metal'); } }
    for (const y of [.09, .9]) ltpTubo(K, [[x0, y, z0], [x1, y, z1]], .012, hierro, 'metal', 2); ltpTubo(K, [[x0, 1.035, z0], [x1, 1.035, z1]], .028, '#6a4326', 'lt_veta', 2); };
  tramo(-3.36, -5.68, -.44, -5.68); tramo(-3.36, -4.6, -3.36, -5.68); tramo(-.44, -5.68, -.44, -4.6);
  for (const x of [-3.36, -.44]) { K.cil(x, 0, -5.68, .026, .026, 1.08, hierro, 8, 'metal'); K.bola(x, 1.11, -5.68, .045, .045, .045, LTP.laton, 10, 'metal'); }
  // macetas: geranios y hierbas
  const flores = new THREE.Group(); ltpPlanta(K, -3.02, -5.42, 'flor', 0, 1.15); ltpPlanta(K, -.78, -5.42, 'hierba', 0, 1.15); ltpPlanta(K, -.66, -4.82, 'flor', 0, .75, '#e9e2d2');
  for (const [x, z] of [[-3.02, -5.42], [-.78, -5.42]]) K.solido(x, z, .34, .34, .5);
  // brotes que salen al regar
  const flor = ['#f4d35e', '#e8607a', '#f6f1e6'].map(c => new THREE.MeshLambertMaterial({ color: lin(c) })); for (let i = 0; i < 3; i++) flores.add(new THREE.Group());
  for (let i = 0; i < 18; i++) { const x = i % 2 ? -3.02 : -.78, a = i * 2.3, m = new THREE.Mesh(new THREE.SphereGeometry(.026, 6, 4), flor[i % 3]); m.position.set(x + Math.sin(a) * .13, .52 + (i % 5) * .025, -5.42 + Math.cos(a) * .13); flores.children[i / 6 | 0].add(m); }
  flores.children.forEach(ltpFunde);
  K.suelto(-1.9, -5.3, flores); C.k.flores = flores;
  // silla plegable y regadera
  { const F = ltpMarco(K, -2.55, -4.93, PI - .35); for (let i = 0; i < 5; i++) F.c(0, .43, -.16 + i * .08, .4, .022, .062, '#2f6a5a'); for (let i = 0; i < 3; i++) F.c(0, .62 + i * .1, -.21 - i * .012, .4, .06, .02, '#2f6a5a'); for (const u of [-.19, .19]) { F.c(u, 0, -.19, .022, .92, .022, hierro, 'metal'); F.c(u, 0, .16, .022, .43, .022, hierro, 'metal'); } }
  K.cil(-.82, 0, -4.82, .08, .09, .17, '#8fa9a0', 12, 'metal'); ltpTubo(K, [[-.88, .06, -4.86], [-1.0, .2, -4.92]], .013, '#8fa9a0', 'metal', 2); ltpTubo(K, [[-.76, .17, -4.82], [-.72, .24, -4.82], [-.82, .24, -4.83], [-.86, .17, -4.84]], .009, '#8fa9a0', 'metal', 10);
  // guirnalda de bombillas sobre la puerta
  { const gr = new THREE.Group(), bm = new THREE.MeshBasicMaterial(); for (let i = 0; i <= 12; i++) { const x = -3.3 + i * .233, y = 2.95 - Math.sin(i / 12 * PI * 3) ** 2 * .14, m = new THREE.Mesh(new THREE.SphereGeometry(.028, 6, 5), bm); K.cil(x, y, -4.66, .008, .008, .04, hierro, 5); m.position.set(x + 1.9, y - 2.93, 0); gr.add(m); }
    ltpBrillo(K, C, 'salon', -1.9, 2.91, -4.66, ltpFunde(gr).children[0].geometry, '#ffdf9a'); }
  ltpTubo(K, [[-3.3, 2.99, -4.66], [-.5, 2.99, -4.66]], .004, hierro, 'liso', 2); K.foco(-1.9, 2.3, -5.0, '#ffc77a', 2.2, { al: 3, g: 'salon' });
  C.usa({ x: -1.85, z: -5.3, r: .65, rotulo: 'Asomarse a la calle', run: () => asomar(C, -1.9, 1.66, -5.86, PI, { dice: 'La Latina ahí abajo. Huele a pan y a tubo de escape.' }) });
  C.usa({ x: -1.0, z: -5.15, r: .55, rotulo: 'Regar las plantas', run: () => posar(C, { x: -1.05, z: -5.1, a: PI * .78, pose: 'csManos', quieto: true, dura: 2.6, mano: cosaMano([0, -.04, 0, .14, .13, .14, '#8fa9a0'], [0, 0, .13, .025, .025, .16, '#8fa9a0']), cada: (dt, t) => { if ((t * 8 | 0) !== ((t - dt) * 8 | 0)) Snd.soplo(.09, .03, 2600); }, fin: () => { const d = C.datos(); d.riegos = Math.min(9, (d.riegos || 0) + 1); ltpFlores(C); toast(d.riegos < 3 ? 'Los geranios lo agradecen.' : 'Han salido flores nuevas. Valentina estaría orgullosa.'); } }) });
  C.usa({ x: -2.3, z: -5.35, r: .55, rotulo: 'Saludar al vecino', run: () => { posar(C, { x: -2.2, z: -5.25, a: PI, pose: 'csManos', quieto: true, dura: 1.6 }); const d = C.k.vec = ((C.k.vec || 0) + 1) % 4; setTimeout(() => { if (P.inside !== C) return; Snd.nota(330, .16, 'triangle', .07); Snd.nota(262, .28, 'triangle', .07, .18); toast(['Desde el balcón de enfrente: «¡Buenas, vecino!»', 'El de enfrente levanta la taza: «¡Que aproveche la vida!»', '«¿Eres el nuevo? ¡A Valentina le gustaban los geranios!»', 'El vecino contesta con dos palmadas y vuelve a su crucigrama.'][d], 3.5); }, 1100); } });
  C.usa({ x: -2.55, z: -4.8, r: .45, rotulo: 'Sentarse en la plegable', run: () => sentar(C, -2.55, -4.95, PI - .35, .45, { dice: 'El sol, la calle y nada que hacer.' }) });
  C.usa({ x: -2.75, z: -5.1, r: .8, rotulo: 'Escarbar en la maceta', si: ltpFalta(C, 'clavija'), run: () => ltpHalla(C, 'clavija', 'Clavada en la tierra, junto al geranio') });
}
const ltpFlores = C => { const n = C.datos().riegos || 0; C.k.flores.children.forEach((m, i) => m.visible = i < n - 1); };
/* ---------- cada fotograma ---------- */
function ltpSalonPaso(dt, C) {
  const t = C.k.tv, d = C.k.disco;
  if (t.n >= 0) { t.t += dt; if ((t.tic -= dt) <= 0) { t.tic = gfx.low ? .25 : .12; ltpCanal(t.g, t.n, t.t); t.tex.needsUpdate = true; if (C.aqui() === C.sala('salon') && Math.random() < .12) Snd.nota([180, 230, 300][t.n] * (1 + Math.random() * .5), .07, t.n === 2 ? 'sine' : 'triangle', .025); } }
  if (d.n < 0) return; const D = LTP_DISCOS[d.n]; d.mesh.rotation.y -= dt * 3.5;
  if ((d.t -= dt) > 0) return; d.t += D.paso; const i = d.paso++, n = D.m[i % D.m.length];
  if (n !== null) ltpNota(n, D.paso * 1.7, D.onda, D.onda === 'square' ? .022 : .065); if (i % 4 === 0) ltpNota(D.bajo[(i / 8 | 0) % 4], D.paso * 3, 'sine', .08); else if (i % 2 === 0) ltpNota(D.bajo[(i / 8 | 0) % 4] + 19, D.paso, 'triangle', .025);
}
pieza('casa2', { materiales(X) { X.lt_bereber = new THREE.MeshLambertMaterial({ vertexColors: true, map: canvasTex(512, 448, g => { const r = seeded(31); ltpR(g, 0, 0, 512, 448, '#e8dfcb'); for (let i = 0; i < 2600; i++) ltpR(g, r() * 512, r() * 448, 1.5, 4 + r() * 6, r() < .5 ? 'rgba(120,100,70,.17)' : 'rgba(255,255,255,.5)'); g.strokeStyle = '#3a2f28'; g.lineWidth = 7; g.lineJoin = 'miter'; for (const y of [60, 224, 388]) { g.beginPath(); for (let x = 0; x <= 512; x += 64) g.lineTo(x + (r() - .5) * 8, y + ((x / 64) % 2 ? 46 : -46) + (r() - .5) * 8); g.stroke(); } g.lineWidth = 4; for (let x = 64; x < 512; x += 128) for (const y of [142, 306]) { g.beginPath(); g.moveTo(x, y - 26); g.lineTo(x + 24, y); g.lineTo(x, y + 26); g.lineTo(x - 24, y); g.closePath(); g.stroke(); ltpC(g, x, y, 6, '#b4573a'); } ltpR(g, 0, 0, 14, 448, '#3a2f28'); ltpR(g, 498, 0, 14, 448, '#3a2f28'); }) }); }, amuebla: ltpSalon, cada: ltpSalonPaso, alEntrar(C) { ltpFlores(C); C.k.tv.n = -1; C.k.tv.m.visible = false; C.apagadas.tv = true; enciendeGrupo(C, 'tv', false); C.k.disco.n = -1; C.k.disco.brazo.quiere = false; } });

export { ltpDisco, ltpSalonPaso };
