/* Ático: el despacho de Leandro, su contestador y, detrás de la librería, la cámara con el dinero de verdad. */
import { eur } from '../../nucleo/utiles.js';
import { save, toast } from '../../nucleo/eventos.js';
import { OUTFITS } from '../../contenido/ropa.js';
import { S } from '../../nucleo/estado.js';
import { Batch, canvasTex, lin, seeded } from '../../motor/gfx.js';
import { Snd } from '../../motor/audio.js';
import { closePanel, openPanel } from '../../motor/paneles.js';
import { dressPlayer } from '../jugador.js';
import { pieza } from './plano.js';
import { movil, sentar } from './usos.js';
import { APR, apBarbara, apBrillo, apCuadro, apDisco, apDown, apFoco, apLampara, apRect, apTexto } from './atico_privado_base.js';
const APR_LLAMADAS = [
  ['Lunes, 9:02', 'Don Leandro, soy Maite, del despacho. El juez ha admitido las fotos del yate. Las suyas no: las de su señora. Llámeme.'],
  ['Martes, 23:47', 'Leandro, soy Claudia. Me quedo con el perro, con la casa de la sierra y con el abogado. Sí, con tu socio. No te lo tomes como algo personal. Bueno, sí.'],
  ['Viernes, 13:15', 'Llamamos de la joyería Piñeiro. El anillo de reconciliación que encargó ya está listo. Son cuarenta y ocho mil euros. ¿Sigue habiendo reconciliación?'],
  ['Domingo, 4:30', '(Es su propia voz.) Nota para mañana: no representarme a mí mismo. Repito: no representarme a mí mismo. ¿Dónde están mis zapatos?'],
  ['Jueves, 18:00', 'Soy Maite otra vez. Se representó usted mismo. He dejado las llaves del ático en el juzgado. Quien venga detrás, que las cuide. Y que lea antes de firmar.'],
];
function apContesta(C, i) {
  const [hora, txt] = APR_LLAMADAS[i]; Snd.nota(1000, .25, 'sine', .07); for (let k = 0; k < 7; k++) Snd.soplo(.09, .025, 700 + (k % 3) * 260, .4 + k * .13);
  if (i === 4 && !C.datos().contestador) { C.datos().contestador = true; save(); }
  openPanel(`Contestador · mensaje ${i + 1} de 5`, `${hora}\n\n«${txt}»`, [...(i < 4 ? [{ t: 'Siguiente mensaje', main: true, f: () => { closePanel(); apContesta(C, i + 1); } }] : []), { t: 'Colgar', f: () => { closePanel(); if (i === 4) apBarbara(C, 'Fin de los mensajes. El perro, por cierto, está estupendamente.', 5); } }]);
}
// cuántos fajos se ven según lo que tienes
const apFajos = m => m <= 0 ? 0 : Math.min(324, Math.max(1, Math.round(7 * Math.sqrt(m / 1000))));
function apCaja(C) {
  const c = C.apCaja, n = apFajos(S.money), total = c.fajos.geometry.index ? c.fajos.geometry.index.count : c.fajos.geometry.attributes.position.count;
  c.fajos.geometry.setDrawRange(0, total / 324 * n); c.oro.visible = S.money >= 1000000; c.visto = S.money;
  const g = c.tex.image.getContext('2d'); apRect(g, 0, 0, 512, 128, '#06110c'); apTexto(g, 'SALDO', 256, 30, 30, '#7fc49a', 'monospace'); apTexto(g, eur(S.money), 256, 84, 62, '#b9ffd0', 'monospace', 490); c.tex.needsUpdate = true;
}
function apAbreCamara(C, abre) {
  const h = C.huecos.find(h => h.tipo === 'secreta'); h.quiere = abre;
  const i = C.boxes.indexOf(C.apCierre); if (abre && i >= 0) C.boxes.splice(i, 1); else if (!abre && i < 0) C.boxes.push(C.apCierre);
}
pieza('casa3', {
  acabados: { despacho: ['ap_nogal', 'ap_espiga', 1.6, '#c9bdb2', '#d6ccbc'], secreta: ['ap_acero', 'ap_piedra', 1.2, '#c9ced4', '#8b8e93'] },
  carpinteria: { despacho: [APR.laton, APR.nogal, APR.laton], secreta: ['#8b9096', '#6d7278', '#c9ced4'] },
  amuebla(K, C) {
    const A = C.alto;
    for (const [x, z] of [[2.2, 6.6], [5.6, 6.6], [2.2, 9.9], [5.4, 9.6]]) apDown(C, x, z, 6, '#ffd9a8', null, 6);
    // la librería de la pared del fondo: baldas, lomos y remates
    const tonos = ['#7a2a22', '#24435a', '#2f5a3c', '#8a6a2a', '#3a2a4a', '#d9cbb0', '#5a3324', '#1f2a2e'];
    const lomos = (caja, x0, x1, y, z, semilla) => { const r = seeded(semilla); for (let x = x0; x < x1 - .05;) { const w = .035 + r() * .04, h = .24 + r() * .12, col = tonos[(r() * 8) | 0]; if (r() < .08) { x += .09; continue; } caja(x + w / 2, y, z, w - .004, h, .14 + r() * .03, col); if (r() < .6) caja(x + w / 2, y + h * .7, z - .088, w - .004, .018, .004, APR.laton); x += w; } };
    const pon = (x, y, z, w, h, d, col) => K.c(x, y, z, w, h, d, col);
    for (let i = 0; i <= 4; i++) K.c(1.1 + i * 1.01, 0, 10.81, .05, 2.9, .22, APR.nogal2, false, 'ap_nogal');
    for (const y of [.08, .55, 1.0, 1.45, 1.9, 2.35, 2.82]) K.c(3.12, y, 10.81, 4.06, .035, .22, APR.nogal2, false, 'ap_nogal');
    K.c(3.12, 2.9, 10.8, 4.12, .12, .24, APR.laton, false, 'metal'); K.c(3.12, 0, 10.9, 4.06, 2.9, .02, '#1e120b');
    [.115, .585, 1.035, 1.485, 1.935, 2.385].forEach((y, f) => { for (let i = 0; i < 4; i++) lomos(pon, 1.14 + i * 1.01, 2.07 + i * 1.01, y, 10.8, 90 + f * 7 + i); });
    for (const x of [1.6, 3.6]) { apBrillo(C, null, x, 2.8, 10.72, .8, .015, .03, '#ffd9a0'); apFoco(C, x, 2.7, 10.35, 1.1, '#ffd2a0', null, 2.6); }
    K.solido(3.12, 10.8, 4.12, .24, 2.9); K.solido(6.5, 10.8, 1.0, .24, 1.0);
    // la hoja que se desliza: otra librería igual, colgada del hueco
    const h = C.huecos.find(q => q.tipo === 'secreta'), b = new Batch(), caja = (x, y, z, w, a, d, c) => b.box(x, y + a / 2, z, w, a, d, c);
    caja(.45, 0, -.09, .93, 2.14, .02, '#1e120b'); for (const x of [.01, .91]) caja(x, 0, -.2, .045, 2.14, .22, APR.nogal2); for (const y of [.08, .55, 1.0, 1.45, 1.9, 2.12]) caja(.46, y, -.2, .93, .035, .22, APR.nogal2);
    [.115, .585, 1.035, 1.485].forEach((y, f) => lomos(caja, .04, f === 2 ? .34 : .89, y, -.21, 300 + f)); lomos(caja, .56, .89, 1.035, -.21, 77); lomos(caja, .04, .89, 1.935, -.21, 310);
    const hoja = new THREE.Mesh(b.geo(), C.OB.mats.liso); h.hoja.add(hoja);
    // el paño liso sobre la puerta y el libro que la abre
    K.c(5.6, 2.16, 10.9, .94, .76, .04, APR.nogal, false, 'ap_nogal'); apCuadro(C, 5.6, 2.52, 10.88, .6, .42, Math.PI, 7, false);
    const libro = new THREE.Group(), bl = new Batch(); bl.box(0, .17, 0, .075, .34, .2, '#b1271d').box(0, .26, -.101, .076, .02, .004, APR.laton).box(0, .06, -.101, .076, .02, .004, APR.laton); libro.add(new THREE.Mesh(bl.geo(), C.OB.mats.liso));
    const lomo = new THREE.Mesh(new THREE.PlaneGeometry(.3, .066), new THREE.MeshLambertMaterial({ map: K.tex('ap_libro', 320, 72, g => { apRect(g, 0, 0, 320, 72, '#b1271d'); apTexto(g, 'CÓMO PERDER UN JUICIO', 160, 37, 27, '#f3d98a', 'Georgia, serif', 306); }) })); lomo.rotation.order = 'YXZ'; lomo.rotation.set(0, Math.PI, Math.PI / 2); lomo.position.set(0, .168, -.104); lomo.scale.set(.92, .92, 1); libro.add(lomo);
    libro.position.set(.445, 1.035, -.215); h.hoja.add(libro); const tira = movil(C, k => { libro.rotation.x = -k * .42; }, 3);
    C.apCierre = C.solido(5.12, 6.08, 10.9, 11.1, A);
    C.usa({ x: 5.6, z: 10.25, r: .95, rotulo: () => h.quiere ? 'Cerrar la cámara' : 'Libro: Cómo perder un juicio', run: () => { const abre = !h.quiere; tira.quiere = abre; apAbreCamara(C, abre); Snd.nota(110, .5, 'sawtooth', .06, .15, 70); Snd.soplo(1.2, .07, 320, .2); if (abre) { apCaja(C); if (!C.datos().camara) { C.datos().camara = true; save(); apBarbara(C, 'Vaya. La encontró. A Leandro le llevó una semana, y la puso él.', 5); } } } });
    // mesa de presidente, sillón y sillas de visita
    { const x = 3.2, z = 8.3; K.c(x, .72, z, 2.1, .05, 1.0, APR.nogal2, false, 'ap_nogal'); K.c(x, .771, z + .12, .9, .006, .5, '#1f3a2e'); for (const s of [-1, 1]) K.c(x + s * .82, 0, z, .4, .72, .9, APR.nogal, false, 'ap_nogal'); K.c(x, .2, z - .4, 1.25, .52, .04, APR.nogal, false, 'ap_nogal'); K.c(x, .66, z - .508, 2.1, .012, .012, APR.laton, false, 'metal');
      for (const s of [-1, 1]) for (const y of [.2, .45]) K.c(x + s * .82, y, z + .46, .16, .02, .02, APR.laton, false, 'metal'); K.solido(x, z, 2.1, 1.0, .77);
      apLampara(C, x - .8, .77, z - .2, null, 1.8); K.c(x + .05, .777, z + .2, .3, .004, .22, '#f2ede0'); K.g(x + .24, .781, z + .18, .016, .012, .18, .7, '#111'); K.c(x + .7, .77, z - .25, .24, .08, .16, APR.cuero, false, 'ap_cuero');
      K.lamina(x, .5, z - .428, .6, .12, Math.PI, K.tex('ap_placa', 320, 64, g => { apRect(g, 0, 0, 320, 64, APR.laton); apTexto(g, 'L. AZCONA-VIDAL', 160, 34, 32, '#1d1408', 'Georgia, serif', 300); }));
      const bola = new THREE.Mesh(new THREE.SphereGeometry(.05, 14, 10), new THREE.MeshLambertMaterial({ color: lin('#c8362f') })); bola.position.set(x - .35, .825, z + .15); K.suelto(x, z, bola); C.apBola = { m: bola, k: 0 };
      // sillón
      const sz = z + .95; K.c(x, .36, sz, .68, .12, .6, APR.cuero, false, 'ap_cuero'); K.c(x, .48, sz + .3, .68, .9, .14, APR.cuero, false, 'ap_cuero'); for (const s of [-1, 1]) K.c(x + s * .37, .5, sz, .08, .18, .55, APR.cuero, false, 'ap_cuero'); K.cil(x, .06, sz, .04, .04, .3, APR.laton, 8, 'metal'); K.c(x, .03, sz, .6, .05, .07, APR.laton, false, 'metal'); K.c(x, .03, sz, .07, .05, .6, APR.laton, false, 'metal');
      C.usa({ x: 1.7, z: 9.6, r: 1, rotulo: 'Sentarte en el sillón', run: () => sentar(C, x, sz - .02, Math.PI, .48, { salir: 'Levantarse', dice: 'El sillón todavía tiene la forma de Leandro.' }) });
      C.usa({ x: x - .35, z: 7.4, r: .9, rotulo: 'Apretar la bola antiestrés', run: () => { C.apBola.k = 1; Snd.nota(300, .15, 'sine', .08, 0, 180); S.hp = Math.min(100, S.hp + 2); toast('Ñic. Algo menos de tensión.'); } });
      for (const s of [-.6, .6]) { const vz = z - 1.05; K.c(x + s, .4, vz, .52, .08, .5, APR.cuero, false, 'ap_cuero'); K.c(x + s, .48, vz - .22, .52, .46, .07, APR.cuero, false, 'ap_cuero'); for (const a of [-.22, .22]) for (const c of [-.2, .2]) K.c(x + s + a, 0, vz + c, .03, .4, .03, APR.laton, false, 'metal'); K.solido(x + s, vz, .52, .5, .5); } }
    // globo terráqueo que gira
    { const x = 1.6, z = 6.3; K.cil(x, 0, z, .24, .26, .04, APR.nogal, 16); K.cil(x, .04, z, .03, .04, .62, APR.laton, 8, 'metal'); const t = K.tex('ap_globo', 512, 256, g => { const r = seeded(9); apRect(g, 0, 0, 512, 256, '#c9b68a'); for (let i = 0; i < 26; i++) { let px = r() * 512, py = 45 + r() * 170; for (let k = 0; k < 9; k++) apDisco(g, px += (r() - .5) * 26, py += (r() - .5) * 20, 6 + r() * 15, i % 3 ? '#7c6a3e' : '#94794a'); } g.strokeStyle = 'rgba(60,40,15,.35)'; for (let i = 0; i < 512; i += 43) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.stroke(); } for (let i = 32; i < 256; i += 32) { g.beginPath(); g.moveTo(0, i); g.lineTo(512, i); g.stroke(); } });
      const eje = new THREE.Group(); eje.position.set(x, .95, z); eje.rotation.z = .4; const m = new THREE.Mesh(new THREE.SphereGeometry(.27, 24, 16), new THREE.MeshLambertMaterial({ map: t })), aro = new THREE.Mesh(new THREE.TorusGeometry(.295, .012, 6, 32, Math.PI), C.OB.mats.metal); aro.geometry.setAttribute('color', new THREE.Float32BufferAttribute(new Array(aro.geometry.attributes.position.count * 3).fill(.45), 3)); aro.rotation.z = -Math.PI / 2; eje.add(m, aro); K.suelto(x, z, eje); C.apGlobo = { m, v: .12 }; K.solido(x, z, .55, .55, 1.2);
      C.usa({ x: 2.2, z: 6.5, r: 1, rotulo: 'Girar el globo', run: () => { C.apGlobo.v = 9; Snd.soplo(1, .04, 600); const d = ['Cae en Reikiavik.', 'Cae en mitad del Pacífico. Muy buscado por los divorciados.', 'Cae en Cuenca. Sin paracaídas, mejor no.', 'Cae en Ulán Bator.']; toast(d[(K.r() * 4) | 0], 3); } }); }
    // diplomas y pared derecha: consola con el contestador
    K.hojas('ap_dipl', 2, 2, 256, 190, (g, i, w, h) => { apRect(g, 0, 0, w, h, '#2a1b10'); apRect(g, 12, 12, w - 24, h - 24, '#f0e8d2'); const t = [['LICENCIADO EN DERECHO', 'Universidad de Valdehierro'], ['PREMIO TOGA DE ORO', '214 juicios sin perder'], ['MÁSTER EN LITIGAR', 'Instituto Peñaranda'], ['SOCIO DEL AÑO', 'Azcona, Ruiz & Asociados']][i]; apTexto(g, t[0], w / 2, 50, 17, '#4a3022', 'Georgia, serif', w - 40); apTexto(g, 'D. Leandro Azcona-Vidal', w / 2, 90, 21, '#1d1408', 'Georgia, serif', w - 40); apTexto(g, t[1], w / 2, 122, 14, '#6b4630', 'Georgia, serif', w - 40); apDisco(g, w / 2, 152, 13, i === 1 ? '#b9924c' : '#8a3b2a'); });
    for (let i = 0; i < 4; i++) { const z = 8.55 + (i % 2) * .72, y = 2.3 - (i >> 1) * .56; K.c(6.9, y - .25, z, .03, .5, .66, APR.laton, false, 'metal'); K.hojaPared('ap_dipl', i, 6.882, y, z, .62, .46, -Math.PI / 2); }
    C.usa({ x: 6.1, z: 8.9, r: .9, rotulo: 'Leer los diplomas', run: () => toast('«214 juicios sin perder».\nEl 215 fue el suyo.', 4) });
    { const x = 6.68, z = 7.1; K.c(x, .72, z, .4, .05, 1.0, APR.marmol, false, 'brillo'); for (const s of [-.45, .45]) K.c(x, 0, z + s, .34, .72, .04, APR.laton, false, 'metal'); K.solido(x, z, .4, 1.0, .77); K.c(x, .77, z, .26, .07, .34, '#17181b'); K.c(x - .03, .84, z + .1, .09, .05, .1, '#2a2b30'); K.g(x - .02, .85, z - .06, .06, .05, .25, .25, '#111'); apBrillo(C, null, x - .131, .8, z - .08, .006, .025, .025, '#ff4a3a'); K.cil(x, .77, z - .38, .05, .06, .24, '#cfe6ea', 10, 'ap_cristal'); K.cil(x, .77, z + .38, .09, .05, .12, APR.laton, 12, 'metal');
      C.usa({ x: 6.0, z, r: 1, rotulo: () => C.datos().contestador ? 'Volver a oír mensajes' : 'Contestador: 5 mensajes', run: () => apContesta(C, 0) }); apFoco(C, 6.4, 1.5, z, .6, '#ffd9a0', null, 2); apCuadro(C, 6.915, 1.75, z, .9, .7, -Math.PI / 2, 2); }
    // alfombra
    K.c(3.3, .006, 8.2, 3.4, .012, 2.9, '#4a1f22'); K.c(3.3, .019, 8.2, 3.1, .002, 2.6, APR.laton); K.c(3.3, .021, 8.2, 3.02, .002, 2.52, '#4a1f22');
    /* ---------- la cámara ---------- */
    for (const x of [2.2, 4, 5.8]) apDown(C, x, 11.9, 4, '#e8f1ff', null, 4);
    for (const y of [.55, 1.05, 1.55, 2.05]) { K.c(3.05, y, 12.72, 3.9, .03, .4, '#9aa0a6', false, 'metal'); apBrillo(C, null, 3.05, y - .012, 12.54, 3.8, .012, .02, '#cfe4ff'); } for (const x of [1.12, 2.4, 3.7, 4.98]) K.c(x, 0, 12.72, .04, 2.1, .4, '#6d7278', false, 'metal'); K.solido(3.05, 12.72, 3.9, .42, 2.1);
    // fajos: una sola malla; se dibujan los que correspondan al saldo, de abajo arriba
    const fj = new Batch(); for (let i = 0; i < 324; i++) { const piso = i / 108 | 0, j = i % 108, col = j % 18, fila = j / 18 | 0, x = 1.27 + col * .207 + (col / 6 | 0) * .06, y = [.58, 1.08, 1.58][piso] + fila % 3 * .045, z = 12.63 + (fila / 3 | 0) * .17; fj.box(x, y + .021, z, .17, .042, .09, (i * 7) % 5 ? '#6f9a5e' : '#7fae6c').box(x, y + .022, z, .045, .044, .092, '#e8dfc2'); }
    const fajos = new THREE.Mesh(fj.geo(), C.OB.mats.liso); K.suelto(3, 12, fajos);
    const or = new Batch(); for (let f = 0; f < 4; f++) for (let i = 0; i < 6 - f; i++) for (let j = 0; j < 2; j++) or.box(6.0 + i * .14 + f * .07, .66 + f * .055, 12.55 + j * .22, .12, .05, .2, '#e6b94a'); or.box(6.35, .3, 12.66, .94, .62, .5, '#2a2c31'); const oro = new THREE.Mesh(or.geo(), C.OB.mats.metal); K.suelto(6, 12, oro); K.c(6.35, 0, 12.66, .96, .02, .52, '#111'); K.solido(6.35, 12.66, .95, .52, .9);
    const tex = canvasTex(512, 128, () => {}); K.c(3.05, 2.32, 12.9, 1.56, .46, .03, '#17181b'); K.lamina(3.05, 2.55, 12.882, 1.48, .37, Math.PI, tex, { brilla: true }); C.apCaja = { fajos, oro, tex, visto: -1 }; apCaja(C);
    C.usa({ x: 3.0, z: 12.0, r: 1, rotulo: 'Contar el dinero', run: () => { apCaja(C); for (let i = 0; i < 7; i++) Snd.soplo(.05, .07, 2600, i * .09); toast(S.money < 1000 ? `${eur(S.money)}. Se cuenta rápido.` : `${eur(S.money)} en ${apFajos(S.money)} fajos.\nHuele a papel nuevo.`, 4); } });
    // vitrina de armas en la pared oeste
    { const x = 1.14, z = 11.75; K.c(x, .5, z, .1, 1.7, 1.2, '#6e2a30'); apFoco(C, x + .6, 2.2, z, .9, '#fff2d8', null, 2.2); K.c(x + .1, .5, z, .1, .03, 1.2, '#9aa0a6', false, 'metal'); apBrillo(C, null, x + .12, 2.16, z, .03, .02, 1.1, '#d8ecff'); for (const s of [-.6, .6]) K.c(x + .1, .5, z + s, .1, 1.7, .025, '#9aa0a6', false, 'metal');
      for (const [y, l, c] of [[1.9, .95, '#b9bfc7'], [1.55, .75, '#c9a45a'], [1.2, .85, '#9aa0a8']]) { K.c(x + .09, y, z, .04, .06, l, c, false, 'metal'); K.c(x + .09, y - .13, z + l * .18, .035, .14, .07, c); K.c(x + .09, y - .07, z - l * .3, .035, .08, .2, '#4a3022'); K.c(x + .09, y + .02, z - l * .5 - .06, .025, .025, .14, '#111'); }
      for (const s of [-.3, .05, .35]) { K.c(x + .09, .85, z + s, .035, .05, .2, '#c3c8cf', false, 'metal'); K.c(x + .09, .73, z + s - .05, .035, .12, .06, '#1d1e21'); }
      K.solido(x + .05, z, .22, 1.25, 2.2); C.usa({ x: 1.9, z, r: .9, rotulo: 'Mirar las armas', run: () => { Snd.nota(1500, .05, 'square', .05); toast('Piezas de colección, descargadas y con la etiqueta puesta.\nBajo llave. La llave la tiene el perro.', 4); } }); }
    // el traje en su maniquí
    { const x = 6.6, z = 11.55; K.cil(x, 0, z, .24, .26, .04, APR.nogal, 16); K.cil(x, .04, z, .02, .02, .9, APR.laton, 6, 'metal'); for (const s of [-1, 1]) K.c(x, .25, z + s * .09, .12, .72, .14, '#1e2330'); K.c(x, .94, z, .22, .6, .44, '#1e2330'); K.c(x - .112, 1.14, z, .006, .38, .12, '#f2efe6'); K.c(x - .117, 1.1, z, .006, .4, .05, '#8a2028'); for (const s of [-1, 1]) K.c(x, .9, z + s * .27, .12, .6, .1, '#1e2330'); K.cil(x, 1.54, z, .05, .06, .08, APR.crema, 10); K.bola(x, 1.73, z, .1, .12, .1, APR.crema, 12); K.solido(x, z, .4, .6, 1.8);
      C.usa({ x: 5.9, z: 11.6, r: .9, rotulo: 'Probarte el traje', run: () => apTraje(C) }); }
  },
  alEntrar(C) { apCaja(C); },
  cada(dt, C) {
    if (C.apCaja.visto !== S.money) apCaja(C);
    C.apGlobo.m.rotation.y += dt * C.apGlobo.v; C.apGlobo.v = Math.max(.12, C.apGlobo.v - dt * 2.5);
    const b = C.apBola; b.k = Math.max(0, b.k - dt * 2); const s = Math.sin(b.k * Math.PI * 3) * b.k * .35; b.m.scale.set(1 + s, 1 - s, 1 + s);
  },
  alSalir(C) { if (C.huecos.find(h => h.tipo === 'secreta').quiere) apAbreCamara(C, false); },
});
// el traje de Leandro pasa a tu armario
function apTraje(C) {
  const i = OUTFITS.findIndex(o => o.name === 'Traje negro'); if (i < 0) return toast('No es de su talla.');
  if (!S.outfits.includes(i)) S.outfits.push(i); S.outfit = i; dressPlayer(); save(); Snd.metro('pago'); toast('El traje de Leandro. Le queda como si hubiera ganado algo.', 4);
}
