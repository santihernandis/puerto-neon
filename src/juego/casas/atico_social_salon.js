/* Salón del ático: chimenea y televisor, sofá en L, piano de cola, acuario, barra, discos y mesa de mezclas. */
import { toast } from '../../nucleo/eventos.js';
import { P } from '../../nucleo/estado.js';
import { gfx, lin } from '../../motor/gfx.js';
import { Snd } from '../../motor/audio.js';
import { back, closePanel, openPanel } from '../../motor/paneles.js';
import { POSES } from '../../personajes/gestos.js';
import { enciendeGrupo, pieza } from './plano.js';
import { cosaMano, posar, sentar, sueltaCasa, toma } from './usos.js';
import { AS_C, asAnima, asBotella, asColgante, asCopa, asEst, asMarco, asOlivo, asTaburete } from './atico_social_muebles.js';
import { asFiesta, asMezcla } from './atico_social_fiesta.js';
// techo: foseado perimetral con luz escondida
function asFoseado(K, x0, x1, z0, z1) {
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, W = x1 - x0, D = z1 - z0;
  for (const s of [-1, 1]) { K.c(cx, 3.93, cz + s * (D / 2 - .35), W, .1, .7, '#d8d0c0'); K.c(cx + s * (W / 2 - .35), 3.93, cz, .7, .1, D - 1.4, '#d8d0c0');
    K.c(cx, 3.905, cz + s * (D / 2 - .72), W - 1.4, .03, .05, '#ffd59a', false, 'as_lA'); K.c(cx + s * (W / 2 - .72), 3.905, cz, .05, .03, D - 1.4, '#ffd59a', false, 'as_lA'); }
  for (const [x, z] of [[x0 + 2, z0 + .9], [x1 - 2, z0 + .9], [x0 + 2, z1 - .9], [x1 - 2, z1 - .9]]) K.foco(x, 3.7, z, '#ffcd8a', 2.4, { al: 4.5, g: 'asA' });
}
// ojo de buey en el techo
function asPlafon(K, x, z, fuerza) { K.cil(x, 4.15, z, .14, .14, .05, AS_C.laton, 16, 'metal'); K.cil(x, 4.135, z, .1, .1, .015, '#fff0d0', 14, 'as_lG'); K.foco(x, 4, z, '#ffe7c2', fuerza, { al: 6.5, g: 'asG' }); }
function asCortina(K, x, z, ancho) { for (let i = 0; i < ancho / .11; i++) K.cil(x - ancho / 2 + i * .11, .02, z + (i % 2) * .05, .075, .055, 3.7, i % 3 ? '#cdc3b0' : '#bfb49f', 7); }
/* ---------- chimenea y televisor ---------- */
function asChimenea(K, C) {
  const E = asEst(C), F = asMarco(K, 8.92, -1.8, -Math.PI / 2);      // u: hacia z positiva; v: hacia el salón
  // paneles de nogal en toda la pared y el hogar de mármol negro
  for (let z = -4.9; z < 2.9; z += .62) K.c(8.9, 0, z, .05, 3.93, .56, z % 1.2 < .6 ? AS_C.nogal2 : AS_C.nogal, false, 'as_nogal');
  F.c(-1.55, 0, .2, .7, 3.35, .4, '#ffffff', 'as_marmol'); F.c(1.55, 0, .2, .7, 3.35, .4, '#ffffff', 'as_marmol'); F.c(0, 1.05, .2, 2.4, 2.3, .4, '#ffffff', 'as_marmol'); F.c(0, 0, .2, 2.4, .32, .4, '#ffffff', 'as_marmol');
  F.c(0, .32, .03, 2.4, .73, .04, '#0b0a0a'); F.c(0, 1.05, .41, 2.5, .03, .04, AS_C.laton, 'metal'); F.c(0, .3, .41, 2.5, .03, .04, AS_C.laton, 'metal');
  for (let i = 0; i < 5; i++) F.cil(-.8 + i * .4, .34, .22 + (i % 2) * .04, .05, .045, .09, '#3a2a20', 'liso', 7);
  F.c(0, 0, .62, 3.9, .05, .45, '#ffffff', 'as_marmol'); F.solido(0, .2, 3.85, .5, 3.4);
  // repisa con cosas de Leandro
  F.p(-1.5, 1.32, .44, .3, .05, .2, AS_C.laton, .02, 'metal'); F.torno(-1.55, 1.37, .46, [[0, 0], [.05, 0], [.02, .05], [.09, .16], [.06, .24], [.02, .27], [0, .27]], AS_C.laton, 'metal'); F.c(1.5, 1.32, .42, .32, .045, .22, '#7a2b26'); F.c(1.52, 1.365, .42, .28, .04, .2, '#27384a'); F.bola(1.62, 1.49, .44, .08, .09, .08, '#e4dccd', 'brillo');
  // llamas
  // llamas: dos tandas de conos instanciados (una de cada tres, más clara)
  const mf = new THREE.MeshBasicMaterial({ color: 0xff6410, transparent: true, opacity: .7, blending: THREE.AdditiveBlending, depthWrite: false }), m2 = mf.clone(); m2.color.set(0xff9a20);
  const cono = new THREE.ConeGeometry(.065, .34, 6), tandas = [mf, m2].map((m, k) => { const q = new THREE.InstancedMesh(cono, m, k ? 9 : 17); q.frustumCulled = false; q.visible = false; K.suelto(8.5, -1.8, q); return q; }), mm = new THREE.Matrix4();
  const luz = () => enciendeGrupo(C, 'asFuego', E.fuego); C.apagadas.asFuego = true; F.foco(0, .7, .8, '#ff9a42', 3.4, { al: 5, g: 'asFuego' });
  asAnima(C, (dt, t) => { for (const q of tandas) q.visible = E.fuego; if (E.fuego) { const n = [0, 0]; for (let i = 0; i < 26; i++) { const k = .75 + .3 * Math.sin(t * 9 + i * 1.7) + .18 * Math.sin(t * 17 + i * 3), g = .8 + (i % 3) * .2, c = i % 3 ? 0 : 1; mm.makeScale(g, k * (.8 + (i % 5) * .1), g).setPosition(8.5 - (i % 2) * .03, .4 + .17 * k, -2.75 + i * .076); tandas[c].setMatrixAt(n[c]++, mm); } for (const q of tandas) q.instanceMatrix.needsUpdate = true; if ((E.chisp = (E.chisp || 0) - dt) < 0) { E.chisp = .2 + Math.random() * .7; if (C.aqui() && C.aqui().id === 'salon') Snd.soplo(.04, .03, 3200); } } });
  C.usa({ x: 7.7, z: -3.6, r: 1.1, rotulo: () => E.fuego ? 'Apagar la chimenea' : 'Encender la chimenea', run: () => { E.fuego = !E.fuego; luz(); Snd.soplo(.5, .15, 700); toast(E.fuego ? 'Fuego sin leña, sin humo y sin deshollinador.\nLeandro lo llamaba «la única llama que no me ha pedido pensión».' : 'El fuego se apaga con un suspiro de gas.', 3.5); } });
  // televisor con un canal propio que se mueve
  F.c(0, 1.78, .43, 2.9, 1.62, .05, '#0c0d0f', 'brillo');
  const cv = document.createElement('canvas'); cv.width = 384; cv.height = 216; const g = cv.getContext('2d'), tex = new THREE.CanvasTexture(cv); tex.encoding = THREE.sRGBEncoding;
  const pant = K.lamina(8.46, 2.59, -1.8, 2.8, 1.52, -Math.PI / 2, tex, { brilla: true });
  const canales = [
    t => { g.fillStyle = '#10243a'; g.fillRect(0, 0, 384, 216); for (let i = 0; i < 5; i++) { g.fillStyle = `hsl(${205 + i * 8},45%,${22 + i * 7}%)`; g.beginPath(); g.moveTo(0, 216); for (let x = 0; x <= 384; x += 16) g.lineTo(x, 110 + i * 22 + Math.sin(x * .02 + t * (1 + i * .3) + i) * 9); g.lineTo(384, 216); g.fill(); } g.fillStyle = '#ffd98a'; g.beginPath(); g.arc(300, 58, 24, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = '600 22px system-ui'; g.fillText('TELEFARO · La mar en calma', 16, 34); g.font = '15px system-ui'; g.fillText('Tres horas de olas. Sin anuncios. Sin abogados.', 16, 58); },
    t => { g.fillStyle = '#3a1030'; g.fillRect(0, 0, 384, 216); g.fillStyle = '#ffd166'; g.fillRect(0, 160, 384, 56); g.fillStyle = '#2a0c22'; g.font = '700 24px system-ui'; g.fillText('SUBASTA DE SILLAS', 70, 188); g.font = '16px system-ui'; const p = 40 + (t * 7 | 0) % 60; g.fillText(`Puja actual: ${p} €  ·  quedan ${9 - (t | 0) % 9} s`, 70, 208); g.strokeStyle = '#e4dccd'; g.lineWidth = 10; const x = 192 + Math.sin(t) * 14; g.beginPath(); g.moveTo(x - 40, 150); g.lineTo(x - 40, 35); g.moveTo(x - 40, 95); g.lineTo(x + 40, 95); g.lineTo(x + 40, 150); g.moveTo(x - 40, 45); g.lineTo(x - 40, 45); g.stroke(); },
    t => { g.fillStyle = '#0d3a2c'; g.fillRect(0, 0, 384, 216); g.strokeStyle = '#cfe8da'; g.lineWidth = 3; g.strokeRect(16, 40, 352, 160); g.beginPath(); g.moveTo(192, 40); g.lineTo(192, 200); g.arc(192, 120, 34, 1.57, 7.86); g.stroke(); for (let i = 0; i < 10; i++) { g.fillStyle = i < 5 ? '#ff6b57' : '#57b7ff'; g.beginPath(); g.arc(192 + Math.sin(t * (.5 + i * .07) + i * 2) * 150, 120 + Math.cos(t * (.7 + i * .05) + i) * 64, 7, 0, 7); g.fill(); } g.fillStyle = '#fff'; g.beginPath(); g.arc(192 + Math.sin(t * 1.7) * 130, 120 + Math.sin(t * 2.3) * 60, 4, 0, 7); g.fill(); g.font = '600 18px system-ui'; g.fillText('LIGA DE BARRIO · Latoneros 2 – 2 Vidrieros', 26, 27); },
  ];
  const apaga = () => { g.fillStyle = '#07090b'; g.fillRect(0, 0, 384, 216); g.fillStyle = 'rgba(160,190,210,.07)'; g.beginPath(); g.moveTo(40, 0); g.lineTo(150, 0); g.lineTo(60, 216); g.lineTo(0, 216); g.fill(); tex.needsUpdate = true; };
  apaga(); E.canal = 0; let ult = 0;
  asAnima(C, (dt, t) => { if (!E.tv || t - ult < .1 || !pant.parent.visible) return; ult = t; canales[E.canal](t); tex.needsUpdate = true; });
  C.usa({ x: 7.7, z: -.7, r: 1.1, rotulo: () => !E.tv ? 'Encender la tele' : E.canal < 2 ? 'Cambiar de canal' : 'Apagar la tele', run: () => { if (!E.tv) { E.tv = true; E.canal = 0; } else if (++E.canal > 2) { E.tv = false; E.canal = 0; apaga(); } Snd.nota(880, .05, 'square', .05); } });
}
/* ---------- sofá en L, mesa baja con la maqueta, alfombra ---------- */
function asSofas(K, C) {
  const cuero = AS_C.cuero, c2 = '#66402e';
  K.c(6.7, 0, -1.6, 3.9, .012, 4.9, '#8c8272'); K.c(6.7, .012, -1.6, 3.6, .004, 4.6, '#a39a89');
  const L = asMarco(K, 5.55, -1.9, Math.PI / 2);      // largo: mira a la chimenea
  L.p(0, .08, 0, 3.5, .3, 1.02, cuero, .08); for (let i = -1; i <= 1; i++) { L.p(i * 1.1, .34, .1, 1.08, .17, .82, c2, .08); L.inc(i * 1.1, .48, -.27, 1.04, .46, .22, .16, c2, .09); }
  L.p(0, .3, -.43, 3.5, .5, .18, cuero, .07); for (const s of [-1, 1]) L.p(s * 1.77, .08, 0, .2, .55, 1.02, cuero, .08);
  for (const [u, v] of [[-1.7, -.42], [1.7, -.42], [-1.7, .42], [1.7, .42]]) L.cil(u, 0, v, .02, .03, .09, AS_C.laton, 'metal');
  L.inc(-1.35, .52, -.08, .44, .4, .13, .3, '#e4dccd', .06); L.inc(1.3, .52, -.08, .42, .38, .13, .3, '#27384a', .06); L.p(1.55, .52, .2, .34, .05, .6, '#b08a50', .02);
  L.solido(0, -.05, 3.7, 1.05, .9);
  const B = asMarco(K, 6.75, .62, Math.PI);      // la pata corta, de espaldas a la barra
  B.p(0, .08, 0, 1.4, .3, 1, cuero, .08); B.p(0, .34, .1, 1.36, .17, .78, c2, .08); B.p(0, .3, -.42, 1.4, .5, .18, cuero, .07); B.inc(0, .48, -.28, 1.3, .44, .2, .16, c2, .09); B.p(-.72, .08, 0, .18, .55, 1, cuero, .08);
  B.solido(-.05, -.05, 1.55, 1, .9);
  for (const [x, z, a] of [[5.75, -1.05, Math.PI / 2], [5.75, -2.9, Math.PI / 2], [6.8, .48, Math.PI]]) C.usa({ x: x === 6.8 ? 6.8 : 6.45, z: x === 6.8 ? -.25 : z, r: .9, rotulo: 'Sentarse en el sofá', run: () => sentar(C, x, z, a, .42, { dice: 'El cuero cruje como un juez acomodándose.' }) });
  // mesa baja de mármol sobre latón, con la maqueta de la plaza
  const M2 = asMarco(K, 7.15, -1.85); M2.p(0, .34, 0, .95, .07, 1.7, '#ffffff', .02, 'as_marmol'); for (const i of [-1, 1]) for (const j of [-1, 1]) M2.c(i * .42, 0, j * .78, .03, .34, .03, AS_C.laton, 'metal'); M2.solido(0, 0, .95, 1.7, .5);
  M2.c(0, .41, .15, .72, .025, 1, '#2b241e'); M2.c(0, .435, .15, .68, .008, .96, '#cfc3a8');
  M2.c(0, .443, .56, .56, .13, .1, '#c9805c'); M2.c(0, .573, .56, .12, .1, .08, '#e4dccd'); M2.cil(0, .673, .56, .025, .02, .07, '#e4dccd'); M2.cil(0, .625, .5, .035, .035, .006, '#fff6d8', 'liso', 14);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) M2.c(s * .27, .443, .34 - i * .24, .11, .1 + (i % 2) * .02, .2, ['#d9a066', '#c9805c', '#e4c9a0'][i]);
  M2.cil(0, .443, .05, .06, .05, .012, '#8a9a9c', 'brillo', 14); M2.cil(.14, .443, .28, .012, .012, .05, '#5a3324'); M2.bola(.14, .51, .28, .018, .022, .018, '#5a3324');
  M2.c(.02, .41, -.55, .3, .03, .22, '#27384a'); M2.c(0, .44, -.54, .28, .025, .2, '#e9e1cf'); asCopa(M2, -.28, .41, -.62, '#8a2a3a');
  C.usa({ x: 7.95, z: -1.85, r: .8, rotulo: 'Mirar la maqueta', run: () => toast('La Puerta del Sol a escala. Hay una figurita diminuta\nen un balcón. Es Leandro, saludando. Nadie le mira.', 4) });
  // lámpara de arco
  const A = asMarco(K, 5.1, .75); A.cil(0, 0, 0, .2, .2, .05, AS_C.marmol, 'brillo', 16); A.cil(0, .05, 0, .014, .014, 1.95, AS_C.laton, 'metal'); for (let i = 0; i < 6; i++) A.bola(i * .13, 2 + Math.sin(i / 5 * 2.4) * .18, -i * .17, .025, .025, .025, AS_C.laton, 'metal', 6); A.c(.33, 2.12, -.42, .02, .02, .55, AS_C.laton, 'metal', Math.PI * -.21);
  A.torno(.66, 1.93, -.86, [[.22, 0], [.19, .09], [.1, .15], [0, .16]], AS_C.laton, 'metal'); A.cil(.66, 1.93, -.86, .14, .14, .012, '#ffe3b0', 'as_lA', 14); A.foco(.66, 1.8, -.86, '#ffcb85', 2.6, { al: 4, g: 'asA' }); A.solido(0, 0, .4, .4, 2);
  // araña de dos aros sobre los sofás
  const R = asMarco(K, 6.7, -1.7); for (const [r, y] of [[.85, 3.3], [.55, 3.05]]) { R.toro(0, y, 0, r, .028, AS_C.laton, 'metal'); R.toro(0, y - .025, 0, r, .012, '#ffe9c0', 'as_lG'); for (let i = 0; i < 3; i++) R.cil(Math.sin(i * 2.1) * r, y, Math.cos(i * 2.1) * r, .004, .004, 4.2 - y, AS_C.negro, 'liso', 4); } R.foco(0, 3, 0, '#ffdcaa', 3.5, { al: 6, g: 'asG' });
}
/* ---------- foseado central, consola y rincón de lectura ---------- */
function asRincon(K, C) {
  const E = asEst(C);
  for (const s of [-1, 1]) { K.c(-.6, 4.16, -2 + s * 2.3, 6.4, .03, .09, '#ffd59a', false, 'as_lA'); K.c(-.6 + s * 3.2, 4.16, -2, .09, .03, 4.6, '#ffd59a', false, 'as_lA'); }
  for (const [x, z] of [[-2.8, -3.2], [1.6, -3.2], [-2.8, -.6], [1.6, -.6], [-.6, -4.6], [-.6, .6]]) K.foco(x, 3.6, z, '#ffc982', 2.6, { al: 5, g: 'asA' });
  const F = asMarco(K, 4.72, -1.85, -Math.PI / 2);      // consola a la espalda del sofá
  F.p(0, .76, 0, 2.9, .06, .36, '#ffffff', .012, 'as_marmol'); for (const u of [-1.35, 1.35]) { F.c(u, 0, 0, .05, .76, .3, AS_C.laton, 'metal'); } F.c(0, .2, 0, 2.7, .03, .3, AS_C.nogal2); F.solido(0, 0, 2.9, .36, .85);
  for (const u of [-1.05, 1.05]) { F.torno(u, .82, 0, [[0, 0], [.09, 0], [.11, .1], [.05, .24], [.015, .28], [0, .28]], '#27384a', 'brillo'); F.cil(u, 1.1, 0, .006, .006, .12, AS_C.laton, 'metal', 6); F.cil(u, 1.18, 0, .17, .12, .22, '#ffdfae', 'as_lA', 16); F.foco(u, 1.35, .1, '#ffbf70', 2, { al: 3.6, g: 'asA' }); }
  for (let i = 0; i < 4; i++) F.c(-.25, .82 + i * .045, 0, .3 - i * .02, .043, .22, ['#7a2b26', '#27384a', '#e4dccd', '#3f5a44'][i]); F.bola(.35, .93, 0, .1, .11, .1, AS_C.laton, 'metal'); for (let i = 0; i < 6; i++) F.c(-.8 + i * .06, .23, 0, .045, .26 + (i % 3) * .03, .2, ['#5a3324', '#1f3a44', '#8a6a34'][i % 3]);
  // butaca de lectura, velador y lámpara de pie
  const B = asMarco(K, 3.9, -4.7, -.55); B.p(0, .12, 0, .8, .28, .78, '#1f3a44', .09); B.p(0, .36, .07, .62, .14, .6, '#2b4c58', .07); B.inc(0, .4, -.29, .72, .66, .18, .16, '#1f3a44', .09); for (const s of [-.39, .39]) B.p(s, .12, .02, .14, .52, .76, '#1f3a44', .06); for (const u of [-.33, .33]) for (const v of [-.3, .3]) B.cil(u, 0, v, .018, .028, .13, AS_C.laton, 'metal'); B.inc(.02, .5, -.17, .4, .34, .1, .28, '#c9a060', .05); B.solido(0, 0, .9, .85, .9);
  K.c(3.85, 0, -4.6, 2, .01, 1.9, '#b9ad97'); const V = asMarco(K, 4.65, -4.25); V.cil(0, 0, 0, .16, .14, .02, AS_C.laton, 'metal', 14); V.cil(0, .02, 0, .02, .02, .52, AS_C.laton, 'metal'); V.cil(0, .54, 0, .26, .26, .025, '#ffffff', 'as_marmol', 20); V.c(-.04, .565, 0, .2, .04, .15, '#7a2b26'); asCopa(V, .12, .565, .07, '#b9602a'); V.solido(0, 0, .45, .45, .6);
  const P_ = asMarco(K, 4.55, -5.35); P_.cil(0, 0, 0, .17, .17, .03, AS_C.marmol, 'brillo', 16); P_.cil(0, .03, 0, .012, .012, 1.5, AS_C.laton, 'metal'); P_.cil(0, 1.5, 0, .24, .16, .28, '#ffdfae', 'as_lA', 18); P_.foco(-.2, 1.55, .2, '#ffc27a', 2.8, { al: 4, g: 'asA' }); P_.solido(0, 0, .35, .35, 1.8);
  C.usa({ x: 3.3, z: -3.95, r: .85, rotulo: 'Leer en la butaca', run: () => sentar(C, 3.85, -4.6, -.55, .45, { dice: ['«Memorias de un pleito», capítulo uno:\nyo tenía razón.', '«Cómo dividir un piano entre dos».\nPáginas subrayadas con furia.', 'Un atlas de islas sin juzgados.\nHay una marcada con un clip.'][(E.libro = (E.libro || 0) + 1) % 3] }) });
}
/* ---------- piano de cola ---------- */
function asPiano(K, C) {
  const F = asMarco(K, -3.6, -4.1), N = '#101012';      // teclado en v = 0; la cola hacia v negativa
  const forma = (k, h) => { const s = new THREE.Shape(); s.moveTo(-.74 * k, 0); s.lineTo(.74 * k, 0); s.lineTo(.74 * k, .55); s.bezierCurveTo(.72 * k, 1, .22, .9, .18, 1.35); s.bezierCurveTo(.14, 2.05 * k, -.74 * k, 2.05 * k, -.74 * k, 1.45); s.lineTo(-.74 * k, 0); const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: gfx.low ? 5 : 12 }); g.rotateX(-Math.PI / 2); return g; };
  F.geo(0, .72, -.12, forma(1, .27), N, 'brillo'); F.geo(0, .99, -.13, forma(1.015, .03), N, 'brillo'); F.geo(0, .985, -.16, forma(.93, .006), '#8a6a34', 'metal');
  F.c(0, .72, -.02, 1.48, .06, .24, N, 'brillo'); for (const s of [-1, 1]) F.c(s * .71, .78, -.02, .07, .1, .24, N, 'brillo'); F.c(0, .84, -.12, 1.38, .12, .02, N, 'brillo');
  for (let i = 0; i < 36; i++) F.c(-.646 + i * .0369, .78, .005, .034, .015, .17, '#f1ece0'); for (let i = 0; i < 35; i++) if (![2, 6].includes(i % 7)) F.c(-.628 + i * .0369, .795, -.035, .021, .018, .1, '#141416', 'brillo');
  F.c(0, 1.02, -.3, .6, .02, .02, N, 'brillo'); F.inc(0, 1.04, -.3, .66, .3, .02, .22, N, .006, 'brillo'); F.c(-.12, 1.06, -.275, .2, .24, .003, '#efe6d0'); F.c(.12, 1.06, -.275, .2, .24, .003, '#efe6d0'); for (let i = 0; i < 10; i++) F.c((i % 2 ? .12 : -.12), 1.09 + (i >> 1) * .042, -.272, .17, .004, .002, '#3a342c');
  for (const [u, v] of [[-.62, -.22], [.62, -.22], [-.45, -1.7]]) { F.cil(u, .04, v, .035, .06, .69, N, 'brillo'); F.bola(u, .035, v, .035, .035, .035, AS_C.laton, 'metal'); }
  F.cil(0, .05, -.2, .02, .02, .68, N, 'brillo'); for (const s of [-.07, 0, .07]) F.c(s, .08, -.15, .03, .015, .09, AS_C.laton, 'metal');
  F.solido(0, -.95, 1.55, 2.05, 1.05);
  F.torno(-.42, 1.02, -1.15, [[0, 0], [.07, 0], [.09, .1], [.035, .2], [.05, .24]], '#e4dccd', 'brillo'); for (let i = 0; i < 7; i++) F.bola(-.42 + Math.sin(i * 2.4) * .09, 1.34 + (i % 3) * .05, -1.15 + Math.cos(i * 2.4) * .09, .045, .04, .045, i % 3 ? '#f2e9d8' : '#c9505c');
  F.p(0, .42, .5, .8, .09, .36, AS_C.cuero, .035); for (const i of [-1, 1]) for (const j of [-1, 1]) F.c(i * .35, 0, .5 + j * .13, .04, .43, .04, N, 'brillo');
  asColgante(K, -3.6, -4.9, 3.1, 'A', 2.2, 4.5);
  C.usa({ x: -3.6, z: -3.25, r: 1, rotulo: 'Tocar el piano', run: () => asTocaPiano(C) });
}
const AS_NOTAS = [261.6, 293.7, 329.6, 349.2, 392, 440, 493.9, 523.3, 587.3, 659.3], AS_TECLAS = ['KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG', 'KeyH', 'KeyJ', 'KeyK', 'KeyL', 'Semicolon'];
// pieza propia: «Vals del recurso desestimado», en grados de la escala
const AS_VALS = [0, 2, 4, 7, 6, 4, 5, 3, 1, 4, -1, 2, 7, 9, 8, 7, 5, 3, 6, 5, 4, 2, 1, 0];
function asSuena(i, v = .14) { const f = AS_NOTAS[i]; Snd.nota(f, 1.1, 'triangle', v); Snd.nota(f * 2, .5, 'sine', v * .25); }
function asTocaPiano(C) {
  const E = asEst(C); let caja, teclas = [], auto = -1, t0 = 0, puls = [];
  const pulsa = i => { asSuena(i); puls[i] = .18; const e = teclas[i]; if (e) { e.style.background = '#e6c26a'; setTimeout(() => e.style.background = '#f4efe2', 160); } };
  const tecla = ev => { const i = AS_TECLAS.indexOf(ev.code); if (i < 0) return; ev.preventDefault(); ev.stopImmediatePropagation(); if (!ev.repeat) pulsa(i); };
  const cierra = () => { window.removeEventListener('keydown', tecla, true); if (caja) caja.remove(); caja = null; E.cierraPiano = null; };
  if (E.cierraPiano) E.cierraPiano();
  posar(C, { x: -3.6, z: -3.62, a: Math.PI, y: .45, pose: 'asToca', quieto: true, dice: 'Teclas A a L, o con el dedo.',
    cada: dt => { if (auto >= 0) { t0 -= dt; if (t0 <= 0) { pulsa(AS_VALS[auto] < 0 ? 0 : AS_VALS[auto]); if (auto % 3 === 0) Snd.nota(AS_NOTAS[AS_VALS[auto] > 0 ? AS_VALS[auto] : 0] / 2, 1.3, 'sine', .09); t0 = auto % 3 === 0 ? .46 : .32; if (++auto >= AS_VALS.length) auto = -1; } } },
    accion: () => ({ label: 'Dejar el piano', run: () => sueltaCasa(C) }), fin: cierra });
  caja = document.createElement('div'); caja.id = 'as-piano'; caja.style.cssText = 'position:fixed;left:50%;top:12%;transform:translateX(-50%);z-index:35;background:#141416ee;border:2px solid #b9924c;border-radius:10px;padding:8px;width:min(92vw,520px);font:600 12px system-ui;color:#e4dccd;text-align:center;touch-action:none';
  const fila = document.createElement('div'); fila.style.cssText = 'display:flex;gap:3px;height:92px';
  'ASDFGHJKLÑ'.split('').forEach((l, i) => { const b = document.createElement('div'); b.textContent = l; b.style.cssText = 'flex:1;background:#f4efe2;color:#6a5f4c;border-radius:0 0 5px 5px;display:flex;align-items:flex-end;justify-content:center;padding-bottom:5px;cursor:pointer;user-select:none'; b.addEventListener('pointerdown', ev => { ev.preventDefault(); ev.stopPropagation(); pulsa(i); }); teclas[i] = b; fila.append(b); });
  const vals = document.createElement('div'); vals.textContent = '▶ Tocar «Vals del recurso desestimado»'; vals.style.cssText = 'margin-top:7px;cursor:pointer;color:#e6c26a;padding:5px'; vals.addEventListener('pointerdown', ev => { ev.preventDefault(); ev.stopPropagation(); auto = 0; t0 = 0; });
  caja.append(fila, vals); document.body.append(caja); window.addEventListener('keydown', tecla, true); E.cierraPiano = cierra;
}
/* ---------- acuario ---------- */
function asAcuario(K, C) {
  const E = asEst(C), F = asMarco(K, -5.92, -5.6, Math.PI / 2);      // u: hacia z negativa
  F.c(0, 0, .22, 2.3, .72, .44, '#ffffff', 'as_nogal'); for (const u of [-.55, .55]) F.c(u, .42, .45, .3, .025, .02, AS_C.laton, 'metal'); F.c(0, 2.02, .22, 2.3, .22, .44, '#ffffff', 'as_nogal'); F.c(0, .72, .02, 2.2, 1.3, .03, '#1f6f8c', 'luz');
  for (const u of [-1.12, 1.12]) F.c(u, .72, .22, .06, 1.3, .44, AS_C.laton, 'metal'); F.c(0, .72, .22, 2.2, .07, .4, '#cbb894'); F.c(0, 2, .22, 2.18, .015, .4, '#dff6ff', 'luz');
  for (let i = 0; i < 6; i++) F.bola(-.9 + i * .36 + (i % 2) * .05, .8, .14 + (i % 3) * .06, .08 + (i % 3) * .03, .06, .07, ['#8d8578', '#6f6a62', '#a4998a'][i % 3]);
  for (let i = 0; i < 16; i++) { const u = -1 + (i * .53) % 2; F.cil(u, .78, .08 + (i % 4) * .02, .018, .004, .22 + (i * 7 % 5) * .1, ['#3f9a5a', '#62b06a', '#c2557a'][i % 5 > 3 ? 2 : i % 2], 'liso', 5); }
  F.c(0, .79, .44, 2.2, 1.2, .012, '#cfeef7', 'vidrio'); F.foco(0, 1.5, .9, '#59c6e6', 2, { al: 3.4 }); F.solido(0, .23, 2.3, .46, 2.2);
  const peces = [], cols = ['#ff9a2e', '#ffd23e', '#4fb6ff', '#ff5a6e', '#f2f2f2', '#b07cff'];
  for (let i = 0; i < (gfx.low ? 6 : 11); i++) { const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: lin(cols[i % 6]) }), c = new THREE.Mesh(new THREE.SphereGeometry(.06, 7, 5), m), q = new THREE.Mesh(new THREE.ConeGeometry(.04, .07, 4), m); c.scale.set(1.35, .85, .45); q.rotation.z = -Math.PI / 2; q.position.x = -.11; q.scale.z = .3; g.add(c, q); g.position.set(-5.66, 1.3, -5.6); K.suelto(-5.7, -5.6, g); peces.push({ g, f: i * 1.9, v: .25 + (i % 4) * .09, y: 1 + (i % 5) * .19, d: i % 2 ? 1 : -1 }); }
  asAnima(C, (dt, t) => { const mano = t < E.pecesT; for (const p of peces) { const a = t * p.v + p.f; let z = -5.6 + Math.sin(a) * .92, y = p.y + Math.sin(a * 2.3) * .07; if (mano) { z = -5.6 + Math.sin(p.f * 3 + t * 2) * .2; y = 1.3 + Math.sin(p.f * 5 + t * 2.6) * .17; } const o = p.g.position; o.z += (z - o.z) * Math.min(1, dt * 2.5); o.y += (y - o.y) * Math.min(1, dt * 2.5); o.x = -5.66 + Math.sin(p.f * 7) * .12; p.g.rotation.y = Math.cos(a) * p.d > 0 ? Math.PI / 2 : -Math.PI / 2; p.g.rotation.y = Math.cos(a) > 0 ? -Math.PI / 2 : Math.PI / 2; } });
  C.usa({ x: -5, z: -5.1, r: .9, rotulo: 'Acercar la mano', run: () => { E.pecesT = E.t + 6; posar(C, { x: -5.05, z: -5.4, a: -Math.PI / 2, pose: 'asSenala', dura: 4, dice: 'Los peces vienen a ver si eres comida\no abogado. Se quedan por si acaso.' }); Snd.nota(520, .12, 'sine', .08, .2, 900); } });
  C.usa({ x: -5, z: -6.3, r: .8, rotulo: 'Dar de comer a los peces', run: () => { E.pecesT = E.t + 5; toast('Un pellizco de escamas. El naranja se llama Magistrado\ny se come la parte de todos.', 3.5); Snd.soplo(.2, .06, 2500); } });
}
/* ---------- barra de cócteles ---------- */
const AS_COCTELES = [['La Sentencia Firme', '#c9713a', 'Amargo, oscuro y sin recurso posible.'], ['Kilómetro Cero', '#d9405a', 'Granada, hielo y burbujas. Sabe a estar en el centro de todo.'], ['El Sereno', '#e9d36a', 'Limón, miel y jengibre. Te abre el portal de los sueños.'], ['Niebla de Diciembre', '#8fd6d0', 'Menta helada. A la tercera uva no sientes la lengua.']];
function asCoctel(C) {
  openPanel('La barra de Leandro', 'Cuatro cócteles de la casa. Ninguno figura en ningún libro.', AS_COCTELES.map(([n, col, dice]) => ({ t: n, f: () => { closePanel(); P.x = C.ox - 2.75; P.z = .95; P.mx = undefined; for (let i = 0; i < 6; i++) Snd.soplo(.07, .1, 1800 + (i % 2) * 900, i * .11); toma(C, { pose: 'csBebe', a: 0, seg: 4, hp: 12, objeto: cosaMano([0, -.02, .03, .03, .11, .03, '#dfe8ea'], [0, .06, .03, .08, .07, .08, col]), dice: n + '. ' + dice }); } })).concat(back('Hoy no bebo')));
}
function asBarra(K, C) {
  // trasbarra: nogal, baldas de vidrio y botellas a contraluz
  const P_ = asMarco(K, -3.3, 2.92, Math.PI);
  P_.c(0, 0, .02, 4.4, 3.9, .05, '#ffffff', 'as_nogal'); P_.c(0, .9, .07, 3.5, 1.75, .03, '#e8a455', 'luz'); P_.c(0, 0, .25, 4, .9, .42, '#ffffff', 'as_marmol');
  for (const y of [1.28, 1.72, 2.16]) { P_.c(0, y, .22, 3.6, .03, .28, AS_C.laton, 'metal'); for (let i = 0; i < 17; i++) asBotella(P_, -1.66 + i * .208 + (i % 3) * .01, y + .03, .2, ['#2f5a3a', '#7a3b1c', '#cfd9da', '#8a1f2c', '#33486a', '#b98a2a'][(i * 7 + (y * 10 | 0)) % 6], .75 + (i * 5 % 4) * .08); }
  for (const u of [-1.8, 1.8]) P_.c(u, .9, .2, .07, 1.75, .3, AS_C.laton, 'metal'); for (let i = 0; i < 6; i++) asCopa(P_, -1 + i * .4, .9, .3, '#dfe8ea'); P_.foco(0, 1.9, .9, '#ffb460', 2.2, { al: 3.6 }); P_.solido(0, .22, 4, .45, 2.4);
  // mostrador
  const F = asMarco(K, -3.3, 1.75);
  F.c(0, 0, 0, 3.2, 1.04, .45, '#ffffff', 'as_nogal'); for (let i = 0; i < 16; i++) F.c(-1.5 + i * .2, .1, -.235, .05, .86, .02, AS_C.nogal); F.p(0, 1.04, -.03, 3.4, .07, .66, '#ffffff', .015, 'as_marmol'); F.c(0, .02, -.24, 3.2, .03, .02, '#ffcf8a', 'as_lA'); F.c(0, .18, -.34, 3.1, .03, .03, AS_C.laton, 'metal'); F.solido(0, -.02, 3.4, .62, 1.11);
  asCopa(F, -.2, 1.11, -.05, '#d9405a'); asCopa(F, .1, 1.11, .08, '#e9d36a'); F.torno(.75, 1.11, 0, [[0, 0], [.06, 0], [.075, .16], [.05, .2], [.045, .26], [0, .28]], AS_C.acero, 'metal'); F.cil(-1.2, 1.11, 0, .1, .12, .16, AS_C.laton, 'metal', 14); F.bola(1.3, 1.16, -.05, .11, .05, .11, '#e8c53a');
  for (const x of [-4.4, -3.3, -2.2]) asTaburete(K, x, 1.05);
  for (const x of [-4.2, -2.4]) asColgante(K, x, 1.6, 2.45, 'A', 1.8, 3.5);
  C.usa({ x: -2.75, z: .9, r: .7, rotulo: 'Prepararse un cóctel', run: () => asCoctel(C) });
  C.usa({ x: -4.4, z: .7, r: .7, rotulo: 'Sentarse en la barra', run: () => sentar(C, -4.4, 1.05, 0, .75) });
}
/* ---------- discos y mesa de mezclas ---------- */
function asDiscos(K, C) {
  const E = asEst(C), F = asMarco(K, 6.4, 2.92, Math.PI);      // u: hacia x negativa
  for (let u = -2.2; u <= 2.21; u += .55) F.c(u, 0, .02, .5, 3.9, .04, '#2a2422');
  let n = 0; for (const y of [1.55, 2.35, 3.15]) for (const u of [-1.6, -.8, 0, .8, 1.6]) { F.c(u, y - .34, .055, .68, .68, .03, AS_C.nogal2); F.c(u, y - .31, .07, .62, .62, .012, ['#e4dccd', '#14141a', '#27384a'][n % 3]); const q = new THREE.CircleGeometry(.24, gfx.low ? 14 : 28); F.geo(u, y, .078, q, n % 4 ? '#d9ad4a' : '#cfd4d8', 'metal'); F.geo(u, y, .079, new THREE.RingGeometry(.17, .175, 24), '#8a6a24', 'metal'); F.geo(u, y, .08, new THREE.CircleGeometry(.085, 16), ['#a8323c', '#2f6fb5', '#3f8a5a', '#27384a', '#b97342'][n % 5]); F.c(u, y - .29, .08, .2, .05, .005, AS_C.laton, 'metal'); n++; }
  // mesa de mezclas y bafles
  F.c(0, 0, .52, 2.3, .9, .6, '#17181b'); F.c(0, .9, .52, 2.4, .05, .68, '#ffffff', 'as_marmol'); F.c(0, .3, .83, 2.1, .03, .012, '#ff4fa0', 'as_lA');
  for (const s of [-.75, .75]) { F.c(s, .95, .52, .55, .06, .46, '#24262b'); F.cil(s - .04, 1.01, .52, .19, .19, .012, '#0b0b0d', 'brillo', 22); F.cil(s - .04, 1.022, .52, .06, .06, .004, s < 0 ? '#d9405a' : '#e9d36a', 'liso', 14); F.c(s + .2, 1.02, .46, .02, .02, .22, AS_C.acero, 'metal', -.35); }
  F.c(0, .95, .52, .62, .07, .48, '#2e3138'); for (let i = 0; i < 5; i++) { for (let j = 0; j < 3; j++) F.cil(-.2 + i * .1, 1.02, .37 + j * .07, .018, .015, .025, AS_C.acero, 'metal', 8); F.c(-.2 + i * .1, 1.02, .66, .03, .02, .05, '#e4dccd'); F.c(-.2 + i * .1, 1.022, .66, .008, .002, .14, '#0b0b0d'); } for (let i = 0; i < 10; i++) F.c(-.22 + i * .048, 1.022, .59, .03, .004, .012, i < 6 ? '#3ee68a' : i < 8 ? '#e9d36a' : '#ff5a4e', 'luz');
  for (const s of [-1.85, 1.85]) { F.p(s, 0, .34, .55, 1.45, .45, '#17181b', .04); for (const [y, r] of [[.45, .19], [.95, .14], [1.27, .06]]) { F.geo(s, y, .57, new THREE.CircleGeometry(r, 20), '#2c2e33'); F.geo(s, y, .575, new THREE.RingGeometry(r * .82, r, 20), AS_C.laton, 'metal'); F.bola(s, y, .57, r * .3, r * .3, .025, '#0b0b0d', 'brillo'); } F.solido(s, .34, .55, .45, 1.45); }
  F.solido(0, .52, 2.4, .68, 1); F.foco(0, 3.4, 1.2, '#ffd7a0', 3, { al: 4.5, g: 'asA' }); F.c(0, 3.68, .14, 3.8, .04, .07, AS_C.laton, 'metal'); F.c(0, 3.665, .16, 3.7, .012, .04, '#ffe3b0', 'as_lA');
  C.usa({ x: 7.1, z: 1.55, r: .95, rotulo: () => E.fiesta && E.fiesta.on ? 'Cambiar la mezcla' : 'Montar una fiesta', run: () => E.fiesta && E.fiesta.on ? asMezcla(C) : asFiesta(C, true) });
  C.usa({ x: 5, z: 1.55, r: .8, si: () => E.fiesta && E.fiesta.on, rotulo: 'Echar a la gente', run: () => asFiesta(C, false) });
  C.usa({ x: 8.2, z: 1.7, r: .9, rotulo: 'Mirar los discos', run: () => toast('Quince discos de oro que no son suyos. Los aceptaba\nen pago de clientes sin liquidez. «Grandes Éxitos del Embargo».', 4) });
}
pieza('casa3', {
  amuebla(K, C) {
    asEst(C); C.apagadas.asF = true;
    asFoseado(K, -6, 9, -7, 3); for (const [x, z] of [[-3.8, -4.4], [-3.8, -.8], [.2, -4.4], [.2, -.8], [3.4, -4.4], [3.4, -.6], [6.8, -4.6], [-1.6, 1], [1.5, 1.5]]) asPlafon(K, x, z, 4.6);
    for (const [x, w] of [[-5.55, .7], [-.45, .5], [3.45, .5], [8.6, .6]]) asCortina(K, x, -6.82, w);
    asChimenea(K, C); asSofas(K, C); asRincon(K, C); asPiano(K, C); asAcuario(K, C); asBarra(K, C); asDiscos(K, C);
    asOlivo(K, 3.65, -6.3, 2.2); asOlivo(K, 8.35, -6.4, 2.4); asOlivo(K, -5.45, 2.3, 2);
  },
  alSalir(C) { const E = asEst(C); if (E.cierraPiano) E.cierraPiano(); E.tv = E.fuego = false; },
});
Object.assign(POSES, {
  asToca: t => ({ aR: [-.82 + .05 * Math.sin(t * 9), .12], eR: [-.7 - .08 * Math.sin(t * 11)], aL: [-.82 - .05 * Math.sin(t * 8), -.12], eL: [-.7 + .08 * Math.sin(t * 10)], lL: -1.5, lR: -1.4, kL: 1.5, kR: 1.35, down: .36, nod: .15 + .05 * Math.sin(t * 2), lean: .05 }),
  asSenala: t => ({ aR: [-1.45, .05 + .06 * Math.sin(t * 2)], eR: [-.15], nod: .1, lean: .08 }),
});

export { asFoseado, asPlafon };
