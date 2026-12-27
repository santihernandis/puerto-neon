/* La Latina, dormitorio y baño: cama con cabecero de rejilla, armario con espejo, máquina de escribir, bañera de patas, ducha y lavabo doble. */
import { save, toast } from '../../nucleo/eventos.js';
import { S } from '../../nucleo/estado.js';
import { canvasTex, gfx, lin, seeded } from '../../motor/gfx.js';
import { Snd } from '../../motor/audio.js';
import { enciendeGrupo, pieza } from './plano.js';
import { dormir, interruptor, posar, sentar, tumbar } from './usos.js';
import { abreHogar } from './casas.js';
import { LTP, ltpBrillo, ltpC, ltpCuadro, ltpFalta, ltpFunde, ltpHalla, ltpMarco, ltpPlanta, ltpR, ltpRedondo, ltpTubo } from './latina_piso_base.js';
const LTP_NOVELAS = ['«El afinador llegó un martes que parecía jueves.»', '«Nadie en la calle del Almendro sabía que la paloma llevaba gafas.»', '«Mi abuela guardaba las tormentas en tarros de mermelada.»', '«Antes de mentirle, le serví café; eso lo hizo más difícil.»', '«Cuando el balcón se despegó de la casa, yo estaba regando.»', '«Todo empezó por una croqueta que no era de jamón.»', '«El violín sonaba solo, pero únicamente los días de cobro.»', '«Lisboa queda lejos si vas andando, y yo iba andando.»', '«Heredé un piso, una masa madre y ocho problemas.»', '«La vecina llamó tres veces: la cuarta ya era otra persona.»'];
function ltpFolio(C, texto) {
  const t = C.k.folio, g = t.image.getContext('2d'); ltpR(g, 0, 0, 256, 192, '#f6f0df'); g.fillStyle = '#2a2420'; g.textAlign = 'left'; g.textBaseline = 'top'; g.font = 'bold 15px "Courier New",monospace'; g.fillText('CAPÍTULO PRIMERO', 18, 14);
  let l = '', y = 48; for (const p of texto.split(' ')) { if (g.measureText(l + p).width > 218 && l) { g.fillText(l, 18, y); y += 22; l = ''; } l += p + ' '; } g.fillText(l, 18, y); t.needsUpdate = true;
}
function ltpEscribe(C) {
  const d = C.datos(), frase = LTP_NOVELAS[(d.novelas || 0) % LTP_NOVELAS.length];
  posar(C, { x: 3.7, z: -3.56, a: Math.PI, pose: 'csManos', y: .46, quieto: true, dura: 3.4, cada: (dt, t) => { if (t < 2.8 && (t * 9 | 0) !== ((t - dt) * 9 | 0)) { Snd.nota(1500 + Math.random() * 900, .025, 'square', .03); ltpFolio(C, frase.slice(0, Math.ceil(frase.length * t / 2.7)) + '▌'); } },
    fin: () => { ltpFolio(C, frase); Snd.nota(2100, .5, 'sine', .08); d.novelas = (d.novelas || 0) + 1; save(); toast(`Primera frase de la novela n.º ${d.novelas}:\n${frase}`, 5); } });
}
function ltpDormitorio(K, C) {
  const PI = LTP.PI, q = (a, b, c, d, uv, m) => K.lote(a[0], a[2], m).quad(a, b, c, d, uv, '#ffffff');
  /* cama con cabecero de rejilla */
  { const F = ltpMarco(K, 4.38, -2.1, -PI / 2), m = '#9a6a3e';
    F.red(0, .14, 0, 1.68, .2, 2.04, .04, m, 'lt_veta'); F.patas(1.66, 2.0, .15, m, .035, 'lt_veta'); F.red(0, .32, .02, 1.58, .2, 1.96, .07, '#f1ece0');
    F.red(0, .47, .28, 1.66, .11, 1.5, .05, '#e9e2d2'); F.red(0, .545, .74, 1.7, .06, .52, .028, '#c9862e'); for (let i = -5; i <= 5; i++) F.c(i * .15, .607, .74, .03, .004, .5, '#a8641e'); F.red(0, .575, -.42, 1.66, .045, .26, .02, '#fbf7ee');
    for (const u of [-.4, .4]) { F.red(u, .51, -.76, .68, .17, .38, .08, '#fbf7ee'); F.red(u * .7, .55, -.55, .42, .16, .3, .075, u < 0 ? '#2f6a48' : '#b4573a'); }
    K.solido(4.38, -2.1, 2.06, 1.68, .62); }
  for (const z of [-2.93, -1.27]) K.c(5.38, 0, z, .06, 1.2, .07, '#9a6a3e', false, 'lt_veta');
  q([5.385, .5, -2.9], [5.385, .5, -1.3], [5.385, 1.2, -1.3], [5.385, 1.2, -2.9], [[0, 0], [4, 0], [4, 1.75], [0, 1.75]], 'lt_rejilla');
  { const arco = []; for (let i = 0; i <= 14; i++) { const t = i / 14; arco.push([5.38, 1.2 + Math.sin(t * PI) * .28, -2.93 + t * 1.66]); } ltpTubo(K, arco, .035, '#9a6a3e', 'lt_veta', 30); ltpTubo(K, [[5.38, 1.2, -2.93], [5.38, 1.2, -1.27]], .022, '#9a6a3e', 'lt_veta', 2);
    for (let i = 1; i < 14; i++) { const t = i / 14, h = Math.sin(t * PI) * .26; if (h > .05) K.c(5.392, 1.2, -2.93 + t * 1.66, .008, h, .03, '#c9a06a', false, 'lt_veta'); } }
  C.usa({ x: 4.2, z: -.98, r: .6, rotulo: 'Dormir (8 h)', run: () => dormir(C, 4.42, -2.1, -PI / 2, .56, { horas: 8, texto: 'Las persianas de la calle bajan una a una…\n8 horas después', despierta: 'Has dormido como quien paga 800.000 euros' }) });
  C.usa({ x: 3.0, z: -2.1, r: .6, rotulo: 'Echarse un rato', run: () => tumbar(C, 4.42, -2.1, -PI / 2, .56, { dice: 'Cinco minutos. Las vigas no se mueven.' }) });
  /* mesillas con lámparas de papel */
  for (const z of [-3.22, -.98]) {
    K.c(5.18, .14, z, .42, .4, .42, '#8a5a34', false, 'lt_veta'); K.c(4.968, .36, z, .008, .13, .36, '#a8713f', false, 'lt_veta'); K.bola(4.955, .425, z, .018, .018, .018, LTP.laton, 8, 'metal'); for (const dx of [-.16, .16]) for (const dz of [-.16, .16]) K.cil(5.18 + dx, 0, z + dz, .018, .012, .15, '#6b4128', 8, 'lt_veta'); K.solido(5.18, z, .44, .44, .56);
    K.cil(5.2, .54, z, .07, .08, .025, '#23211f', 14); K.cil(5.2, .56, z, .006, .006, .1, '#23211f', 5); ltpBrillo(K, C, 'dorm', 5.2, .79, z, new THREE.SphereGeometry(.15, 16, 12), '#ffe6b8'); for (let i = -2; i <= 2; i++) K.geo(5.2, z, new THREE.TorusGeometry(Math.sqrt(.152 ** 2 - (i * .055) ** 2), .003, 3, 24).rotateX(PI / 2).translate(0, .79 + i * .055, 0), '#c9b48a'); K.foco(5.0, .95, z, '#ffc987', 2.6, { al: 3.2, g: 'dorm' });
  }
  K.g(5.08, .54, -3.34, .13, .04, .18, .25, '#1f4a57'); K.cil(5.08, .54, -.86, .03, .03, .1, '#dcecef', 10, 'vidrio'); K.g(5.05, .54, -1.1, .11, .03, .15, -.2, '#b4573a');
  C.usa({ x: 4.75, z: -.82, r: .45, rotulo: 'Abrir el cajón', si: ltpFalta(C, 'puente'), run: () => ltpHalla(C, 'puente', 'En la mesilla, entre horquillas') });
  /* alfombra */
  K.c(3.55, .003, -2.1, 1.9, .008, 2.5, '#b4573a'); K.c(3.55, .012, -2.1, 1.7, .002, 2.3, '#e3d6bd'); for (let i = 0; i < 9; i++) K.c(3.55, .015, -3.1 + i * .25, 1.56, .002, .07, i % 2 ? '#1f4a57' : '#d9a441');
  /* armario con espejo */
  { const x = 2.82, z = .36, m = '#8a5a34'; K.c(x, .12, z, 1.56, 2.28, .5, m, false, 'lt_veta'); K.c(x, 2.4, z - .02, 1.66, .08, .58, '#6b4128', false, 'lt_veta'); for (const dx of [-.74, .74]) K.cil(x + dx, 0, z - .18, .035, .022, .13, '#6b4128', 10, 'lt_veta');
    for (const dx of [-.52, .52]) { K.c(x + dx, .2, z - .26, .48, 2.1, .015, '#a06c40', false, 'lt_veta'); K.c(x + dx, .34, z - .271, .36, .8, .008, m, false, 'lt_veta'); K.c(x + dx, 1.28, z - .271, .36, .9, .008, m, false, 'lt_veta'); }
    K.c(x, .2, z - .262, .5, 2.1, .012, LTP.laton, false, 'metal'); K.c(x, .24, z - .272, .44, 2.02, .004, '#b9cbd2', false, 'brillo'); for (const [dx, a] of [[-.08, 1.5], [.02, .9]]) K.geo(x + dx, z - .276, new THREE.BoxGeometry(.02, a, .001).rotateZ(-.3).translate(0, 1.35, 0), '#eef7fa', 'luz');
    for (const dx of [-.3, .3]) K.c(x + dx, 1.05, z - .285, .018, .22, .02, LTP.laton, false, 'metal');
    K.c(x - .4, 2.48, z, .4, .2, .34, '#c9b48a'); K.c(x - .4, 2.58, z - .172, .1, .03, .006, '#5a3520'); K.cil(x + .42, 2.48, z, .17, .17, .2, '#2f6a5a', 18); K.solido(x, z, 1.58, .54, 2.5); }
  C.usa({ x: 2.82, z: -.3, r: .6, rotulo: 'Armario y espejo (ropa)', run: () => abreHogar(C) });
  /* escritorio y máquina de escribir */
  { const x = 3.7, z = -4.12, m = '#6b4128'; K.c(x, .73, z, 1.2, .045, .56, '#8a5a34', false, 'lt_veta'); K.c(x, .62, z - .02, 1.1, .11, .5, m, false, 'lt_veta'); for (const dx of [-.55, .55]) for (const dz of [-.23, .23]) K.cil(x + dx, 0, z + dz, .024, .014, .73, m, 8, 'lt_veta'); K.solido(x, z, 1.2, .56, .8);
    const v = '#2f6a5a'; { const F = ltpMarco(K, x, z + .04, 0); F.red(0, .775, 0, .38, .07, .3, .025, v, 'brillo'); F.red(0, .83, -.08, .36, .08, .13, .03, v, 'brillo'); for (let j = 0; j < 4; j++) for (let i = 0; i < 9; i++) F.cil(-.14 + i * .035 + (j % 2) * .008, .835 - j * .012, .0 + j * .037, .012, .012, .016, j === 3 && i > 2 && i < 7 ? v : '#f4ead2', 8); }
    K.geo(x, z - .1, new THREE.CylinderGeometry(.03, .03, .42, 14).rotateZ(PI / 2).translate(0, .93, 0), '#1c1a18'); for (const s of [-.23, .23]) K.geo(x + s, z - .1, new THREE.CylinderGeometry(.036, .036, .025, 12).rotateZ(PI / 2).translate(0, .93, 0), LTP.laton, 'metal');
    const t = canvasTex(256, 192, g => ltpR(g, 0, 0, 256, 192, '#f6f0df')); K.lamina(x, 1.055, z - .11, .25, .19, 0, t, { inc: -.22, brilla: true, doble: true }); C.k.folio = t;
    for (let i = 0; i < 6; i++) K.g(x + .42, .776 + i * .005, z + .03, .2, .004, .27, (i % 3 - 1) * .06, '#f4ead2'); K.cil(x - .42, .775, z + .12, .038, .034, .09, '#b4573a', 14, 'brillo');
    K.cil(x - .46, .775, z - .14, .08, .09, .02, LTP.laton, 16, 'metal'); ltpTubo(K, [[x - .46, .79, z - .14], [x - .46, 1.12, z - .17], [x - .38, 1.18, z - .1]], .01, LTP.laton, 'metal', 10); K.geo(x - .36, z - .08, new THREE.CylinderGeometry(.045, .09, .08, 16, 1, true).translate(0, 1.15, 0), '#2f6a48', 'lt_hoja'); ltpBrillo(K, C, 'dorm', x - .36, 1.12, z - .08, new THREE.SphereGeometry(.028, 8, 6), '#ffe9bd'); K.foco(x - .25, 1.3, z + .15, '#ffd9a0', 1.8, { al: 2.4, g: 'dorm' });
    const F = ltpMarco(K, x, -3.52, PI); F.cil(0, .42, 0, .22, .22, .04, '#8a5a34', 20, 'lt_veta'); F.red(0, .455, 0, .36, .04, .36, .018, '#d9a441'); F.patas(.38, .36, .43, m, .018, 'lt_veta'); for (const u of [-.16, .16]) F.c(u, .45, -.18, .03, .42, .025, m, 'lt_veta'); F.red(0, .72, -.19, .38, .14, .035, .015, '#8a5a34', 'lt_veta'); }
  C.usa({ x: 3.7, z: -3.15, r: .55, rotulo: 'Teclear la novela', run: () => ltpEscribe(C) });
  /* cortinas, cuadros, planta, lámpara del techo */
  for (const [a, b] of [[2.72, 3.08], [4.34, 4.7]]) for (let x = a, i = 0; x < b; x += .065, i++) K.cil(x, .03, -4.31 + (i % 2) * .035, .042, .052, 2.86, i % 2 ? '#d9a441' : '#c99032', 6);
  ltpTubo(K, [[2.62, 2.92, -4.29], [4.8, 2.92, -4.29]], .014, LTP.laton, 'metal', 2);
  ltpCuadro(K, 3, 5.41, 2.15, -2.1, .72, .9, -PI / 2, '#c9a24a'); ltpCuadro(K, 5, 1.99, 1.75, -3.0, .5, .62, PI / 2, '#c9a24a'); ltpCuadro(K, 2, 1.99, 1.7, -3.75, .4, .5, PI / 2, '#c9a24a');
  ltpPlanta(K, 2.32, -4.08, 'mata', 0, .95, '#d9a441'); K.solido(2.32, -4.08, .36, .36, 1); ltpPlanta(K, 5.1, -4.12, 'palmera', 0, 1.05, '#e9e2d2'); K.solido(5.1, -4.12, .36, .36, 1.2);
  K.cil(3.4, 2.82, -2.0, .005, .005, .58, '#23211f', 5); ltpBrillo(K, C, 'dorm', 3.4, 2.6, -2.0, new THREE.SphereGeometry(.24, 18, 12).scale(1, .75, 1), '#ffedc8'); for (let i = -2; i <= 2; i++) K.geo(3.4, -2.0, new THREE.TorusGeometry(Math.sqrt(.242 ** 2 - (i * .09) ** 2), .004, 3, 28).rotateX(PI / 2).translate(0, 2.6 + i * .067, 0), '#c9b48a'); K.foco(3.4, 2.4, -2.0, '#ffdcae', 4.6, { al: 5, g: 'dorm' });
  interruptor(C, 2.3, -1.75, 'dorm', enciendeGrupo, 'la luz del cuarto'); K.c(1.99, 1.15, -1.82, .012, .11, .09, LTP.laton, false, 'metal');
}
function ltpBano(K, C) {
  const PI = LTP.PI, blanco = '#f3f0ea';
  /* bañera de patas */
  { const x = 3.6, z = 3.72, perfil = [[0, .13], [.3, .13], [.37, .22], [.4, .5], [.43, .6], [.415, .625], [.385, .61], [.36, .5], [.32, .25], [0, .22]], g = new THREE.LatheGeometry(perfil.map(p => new THREE.Vector2(...p)), gfx.low ? 20 : 36); g.scale(2.05, 1, .95); g.translate(0, .02, 0); K.geo(x, z, g, blanco, 'brillo');
    for (const dx of [-.55, .55]) for (const dz of [-.27, .27]) { K.bola(x + dx, .045, z + dz, .055, .048, .055, LTP.laton, 10, 'metal'); ltpTubo(K, [[x + dx, .06, z + dz], [x + dx * .96, .14, z + dz * .85], [x + dx * .9, .21, z + dz * .75]], .028, LTP.laton, 'metal', 6); }
    ltpTubo(K, [[4.64, 0, 3.6], [4.64, .84, 3.6], [4.56, .9, 3.62], [4.4, .84, 3.66]], .022, LTP.laton, 'metal', 14); K.cil(4.64, .82, 3.6, .035, .035, .06, LTP.laton, 10, 'metal'); K.c(4.64, .84, 3.53, .015, .015, .12, LTP.laton, false, 'metal'); K.solido(x, z, 1.76, .8, .62);
    const espuma = new THREE.Group(), em = new THREE.MeshLambertMaterial({ color: lin('#fbfdff') }), r = seeded(23); for (let i = 0; i < (gfx.low ? 40 : 90); i++) { const a = r() * 6.28, d = Math.sqrt(r()), b = new THREE.Mesh(new THREE.SphereGeometry(.035 + r() * .055, 7, 5), em); b.position.set(x + Math.cos(a) * d * .66, .5 + r() * .07, z + Math.sin(a) * d * .28); espuma.add(b); } espuma.visible = false; K.suelto(x, z, ltpFunde(espuma));
    { const agua = new THREE.Mesh(new THREE.CircleGeometry(.375, 32).rotateX(-PI / 2).scale(2.02, 1, .93), new THREE.MeshLambertMaterial({ color: lin('#9fd4d8') })); agua.position.set(x, .47, z); K.suelto(x, z, agua); }
    const pato = new THREE.Group(), am = new THREE.MeshLambertMaterial({ color: lin('#ffd21e') }), bola = (X, Y, sx, sy, sz, m) => { const b = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), m || am); b.scale.set(sx, sy, sz); b.position.set(X, Y, 0); pato.add(b); }; bola(0, .045, .085, .055, .065); bola(.055, .12, .046, .044, .044); bola(.105, .11, .03, .012, .026, new THREE.MeshLambertMaterial({ color: lin('#e8721c') })); bola(-.08, .07, .032, .028, .03); const ojo = new THREE.MeshBasicMaterial({ color: 0x111111 }); for (const s of [-1, 1]) { const o = new THREE.Mesh(new THREE.SphereGeometry(.007, 6, 4), ojo); o.position.set(.085, .135, s * .032); pato.add(o); }
    pato.position.set(3.95, .49, 3.68); pato.rotation.y = 2.6; pato.scale.setScalar(1.15); K.suelto(3.95, 3.68, ltpFunde(pato)); C.k.pato = pato; C.k.espuma = espuma; }
  C.usa({ x: 3.4, z: 2.95, r: .65, rotulo: 'Darse un baño de espuma', run: () => { C.k.espuma.visible = true; Snd.soplo(1.8, .07, 900); posar(C, { x: 3.25, z: 3.72, a: PI / 2, pose: 'csSuelo', y: .5, dice: 'Agua caliente de verdad. Y dura más de ocho segundos.', cada: (dt, t) => { S.hp = Math.min(100, S.hp + dt * 7); if (Math.random() < dt * 1.5) Snd.nota(500 + Math.random() * 700, .05, 'sine', .025); }, fin: () => { C.k.espuma.visible = false; Snd.soplo(1, .06, 600); }, salir: 'Salir de la bañera' }); } });
  C.usa({ x: 4.4, z: 2.95, r: .5, rotulo: 'Apretar el patito', run: () => { Snd.nota(900, .12, 'square', .06, 0, 1600); Snd.nota(1500, .16, 'square', .05, .13, 700); C.k.salto = 1; toast('¡Cuic!'); } });
  // balda con frascos y velas sobre la bañera
  K.c(3.6, 1.3, 4.32, 1.3, .03, .2, '#9a6a3e', false, 'lt_veta'); for (const [x, h, c] of [[3.05, .2, '#2f6a5a'], [3.18, .14, '#d9a441'], [3.3, .17, '#e9e2d2'], [4.05, .12, '#b4573a']]) { K.cil(x, 1.33, 4.32, .045, .05, h, c, 12, 'brillo'); K.cil(x, 1.33 + h, 4.32, .018, .018, .035, LTP.laton, 8, 'metal'); } for (const x of [3.75, 3.87, 4.18]) { K.cil(x, 1.33, 4.31, .035, .035, .08, '#f1e8d4', 12); K.luz(x, 1.41, 4.31, .014, .035, .014, '#ffb347'); } ltpPlanta(K, 4.15, 4.3, 'cuelga', 1.0, .5, null);
  ltpCuadro(K, 0, 3.6, 2.0, 4.41, .6, .75, PI, '#c9a24a');
  /* ducha con mampara */
  { const x = 1.9, z = 3.95; K.c(x, 0, z, 1.0, .05, .94, '#d9d4c8', false, 'brillo'); K.cil(x, .05, z + .1, .05, .05, .004, '#8d8f90', 12, 'metal'); K.c(2.44, .05, z, .012, 2.05, .94, '#cfe4ea', false, 'vidrio'); for (const Z of [3.48, 4.41]) K.c(2.44, 0, Z, .035, 2.12, .035, LTP.laton, false, 'metal'); K.c(2.44, 2.1, z, .035, .035, .96, LTP.laton, false, 'metal'); K.solido(2.44, z, .06, .94, 2.1);
    ltpTubo(K, [[1.9, 1.0, 4.4], [1.9, 2.3, 4.4], [1.9, 2.42, 4.3], [1.9, 2.36, 4.02]], .018, LTP.laton, 'metal', 16); K.cil(1.9, 2.32, 4.02, .13, .13, .03, LTP.laton, 22, 'metal'); for (const dx of [-.1, .1]) K.geo(1.9 + dx, 4.39, new THREE.CylinderGeometry(.035, .035, .05, 12).rotateX(PI / 2).translate(0, 1.1, 0), LTP.laton, 'metal'); K.c(1.52, 1.2, 4.33, .2, .025, .14, LTP.laton, false, 'metal'); K.cil(1.49, 1.22, 4.33, .035, .035, .17, '#2f6a5a', 10, 'brillo'); K.g(1.57, 1.225, 4.32, .08, .03, .06, .4, '#e8b8c0');
    const r = seeded(41), n = gfx.low ? 25 : 55, gotas = new THREE.InstancedMesh(new THREE.BoxGeometry(.008, .09, .008), new THREE.MeshBasicMaterial({ color: 0xcdeeff, transparent: true, opacity: .75 }), n); gotas.userData.p = [...Array(n)].map(() => [x + (r() - .5) * .36, r() * 2.2, 4.02 + (r() - .5) * .36]); gotas.frustumCulled = false; gotas.visible = false; K.suelto(x, z, gotas); C.k.gotas = gotas; }
  C.usa({ x: 1.85, z: 3.2, r: .55, rotulo: 'Darse una ducha', run: () => posar(C, { x: 1.9, z: 4.0, a: PI, pose: 'csDucha', quieto: true, dura: 4, deja: [1.9, 3.2], cada: (dt, t) => { C.k.gotas.visible = true; S.hp = Math.min(100, S.hp + dt * 6); if ((t * 7 | 0) !== ((t - dt) * 7 | 0)) Snd.soplo(.18, .045, 3500); }, fin: () => { C.k.gotas.visible = false; toast('Fresco como una lechuga de balcón.'); } }) });
  /* váter */
  { const x = 2.15; K.c(x, .38, .87, .42, .4, .17, blanco, false, 'brillo'); K.c(x, .78, .875, .45, .035, .19, blanco, false, 'brillo'); K.cil(x, .815, .87, .025, .025, .012, LTP.laton, 10, 'metal'); K.cil(x, 0, 1.14, .14, .1, .24, blanco, 18, 'brillo'); K.torno(x, .22, 1.17, [[0, 0], [.14, .02], [.2, .14], [.21, .18], [.17, .185], [.13, .12], [0, .07]], blanco, 22, 'brillo'); K.geo(x, 1.17, new THREE.TorusGeometry(.17, .028, 6, 26).rotateX(PI / 2).scale(1, .6, 1.1).translate(0, .41, 0), '#8a5a34', 'lt_veta'); K.solido(x, 1.05, .46, .5, .8);
    K.cil(1.75, 0, .95, .09, .09, .28, LTP.laton, 14, 'metal'); K.c(2.55, .72, .82, .16, .012, .09, LTP.laton, false, 'metal'); K.geo(2.55, .9, new THREE.CylinderGeometry(.058, .058, .11, 16).rotateZ(PI / 2).translate(0, .66, 0), '#f6f1e6'); }
  C.usa({ x: 2.15, z: 1.62, r: .5, rotulo: 'Sentarse en el váter', run: () => sentar(C, 2.15, 1.2, 0, .45, { dice: 'El azulejo de enfrente tiene forma de pato. O no.', fin: () => { Snd.soplo(1.6, .09, 700); toast('Cisterna de latón. Qué poderío.'); } }) });
  /* lavabo doble */
  { const x = 5.17, z = 2.2; K.c(x, .42, z, .48, .4, 1.52, '#8a5a34', false, 'lt_veta'); K.c(x - .005, .82, z, .52, .035, 1.58, '#e8e4dc', false, 'brillo'); for (const dz of [-.38, .38]) { K.c(4.925, .46, z + dz, .008, .32, .7, '#a8713f', false, 'lt_veta'); K.bola(4.91, .64, z + dz - dz * .5, .018, .018, .018, LTP.laton, 8, 'metal'); }
    K.c(x, .17, z, .4, .025, 1.4, '#9a6a3e', false, 'lt_veta'); for (const [dz, c] of [[-.45, '#2f6a5a'], [0, '#e9e2d2'], [.45, '#b4573a']]) { K.geo(x, z + dz, ltpRedondo(.32, .14, .34, .05).translate(0, .265, 0), c); } for (const s of [-.74, .74]) K.cil(x, 0, z + s * .98, .022, .016, .42, LTP.laton, 8, 'metal'); K.solido(x, z, .5, 1.58, .9);
    for (const dz of [-.4, .4]) { K.torno(x - .03, .855, z + dz, [[0, .005], [.13, .005], [.2, .1], [.215, .13], [.195, .13], [.17, .08], [0, .035]], blanco, 24, 'brillo'); ltpTubo(K, [[5.38, .855, z + dz], [5.38, 1.12, z + dz], [5.3, 1.16, z + dz], [5.2, 1.08, z + dz]], .015, LTP.laton, 'metal', 10);
      K.geo(5.4, z + dz, new THREE.TorusGeometry(.29, .022, 8, 36).rotateY(PI / 2).translate(0, 1.66, 0), LTP.laton, 'metal'); K.geo(5.405, z + dz, new THREE.CylinderGeometry(.285, .285, .008, 36).rotateZ(PI / 2).translate(0, 1.66, 0), '#b9cbd2', 'brillo'); K.geo(5.398, z + dz - .06, new THREE.BoxGeometry(.001, .3, .03).rotateX(.7).translate(0, 1.72, 0), '#eef7fa', 'luz'); }
    K.cil(5.12, .855, z, .035, .035, .1, '#dcecef', 10, 'vidrio'); for (const s of [-.015, .015]) K.cil(5.12, .9, z + s, .006, .006, .14, s < 0 ? '#d0342c' : '#1f4a57', 6); K.g(5.05, .855, z + .02, .06, .12, .06, .5, '#d9a441', 'brillo');
    K.cil(5.36, 2.05, z, .02, .02, .1, LTP.laton, 8, 'metal'); ltpBrillo(K, C, 'bano', 5.32, 2.2, z, new THREE.SphereGeometry(.09, 14, 10), '#fff0d2'); K.foco(4.85, 2.2, z, '#ffe4bc', 3.8, { al: 4, g: 'bano' }); }
  C.usa({ x: 4.6, z: 2.2, r: .55, rotulo: 'Lavarse la cara', run: () => posar(C, { x: 4.68, z: 2.6, a: PI / 2, pose: 'csManos', quieto: true, dura: 2, cada: (dt, t) => { if ((t * 5 | 0) !== ((t - dt) * 5 | 0)) Snd.soplo(.16, .04, 2800); }, fin: () => { S.hp = Math.min(100, S.hp + 3); toast('Dos lavabos. Puedes elegir cuál ensuciar.'); } }) });
  // toallero, alfombrín, planta, plafón
  ltpTubo(K, [[3.0, 1.35, .86], [3.75, 1.35, .86]], .014, LTP.laton, 'metal', 2); for (const x of [3.0, 3.75]) K.c(x, 1.33, .82, .03, .04, .09, LTP.laton, false, 'metal'); for (const [x, c] of [[3.18, '#1f6a4c'], [3.55, '#d9a441']]) { K.c(x, .72, .885, .28, .64, .025, c); K.c(x, .82, .9, .28, .04, .006, '#f4ead2'); }
  K.c(3.5, .004, 2.95, .95, .018, .55, '#e9dfc8'); for (let i = -3; i <= 3; i++) K.c(3.5 + i * .12, .022, 2.95, .035, .003, .45, '#2f6a5a');
  ltpPlanta(K, 5.05, 4.08, 'mata', 0, 1.0, '#2f5f66'); K.solido(5.05, 4.08, .34, .34, 1); K.cil(1.68, 2.85, 1.08, .004, .004, .55, '#c9b48a', 4); ltpPlanta(K, 1.68, 1.08, 'cuelga', 2.58, .75);
  K.cil(3.2, 3.3, 2.4, .2, .2, .06, LTP.laton, 24, 'metal'); ltpBrillo(K, C, 'bano', 3.2, 3.29, 2.4, new THREE.SphereGeometry(.17, 18, 8, 0, 6.29, PI / 2, PI / 2), '#fff3d8'); K.foco(3.2, 2.9, 2.4, '#ffe9c8', 4.4, { al: 5.5, g: 'bano' });
  interruptor(C, 1.75, 2.0, 'bano', enciendeGrupo, 'la luz del baño'); K.c(1.39, 1.15, 1.95, .012, .11, .09, LTP.laton, false, 'metal');
}
pieza('casa2', {
  materiales(X) { X.lt_rejilla = new THREE.MeshLambertMaterial({ vertexColors: true, side: 2, map: canvasTex(128, 128, g => { ltpR(g, 0, 0, 128, 128, '#d9b27a'); for (let y = 0; y < 128; y += 16) for (let x = 0; x < 128; x += 16) { ltpC(g, x + 8, y + 8, 4.5, '#3d2a18'); } g.strokeStyle = 'rgba(120,80,35,.8)'; g.lineWidth = 2; for (let i = -128; i < 256; i += 16) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 128, 128); g.moveTo(i, 128); g.lineTo(i + 128, 0); g.stroke(); } }) }); X.lt_rejilla.map.wrapS = X.lt_rejilla.map.wrapT = THREE.RepeatWrapping; },
  amuebla(K, C) { ltpDormitorio(K, C); ltpBano(K, C); },
  alEntrar(C) { C.k.espuma.visible = C.k.gotas.visible = false; C.k.salto = 0; ltpFolio(C, LTP_NOVELAS[Math.max(0, (C.datos().novelas || 0) - 1) % LTP_NOVELAS.length]); },
  cada(dt, C) { const p = C.k.pato; C.k.salto = Math.max(0, (C.k.salto || 0) - dt * 1.6); p.position.y = .49 + Math.sin(C.t * 1.8) * .006 + Math.sin(C.k.salto * Math.PI) * .25; p.rotation.y = 2.6 + Math.sin(C.t * .4) * .3 + C.k.salto * 6.283; const g = C.k.gotas; if (g.visible) { const m = new THREE.Matrix4(); g.userData.p.forEach((q, i) => { q[1] -= dt * 3.6; if (q[1] < .1) q[1] += 2.15; g.setMatrixAt(i, m.makeTranslation(q[0], q[1], q[2])); }); g.instanceMatrix.needsUpdate = true; } },
});
