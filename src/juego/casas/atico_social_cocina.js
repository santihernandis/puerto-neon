/* Cocina del ático: columnas empotradas, encimera bajo el ventanal, isla de mármol, desayunador y la tortilla. */
import { toast } from '../../nucleo/eventos.js';
import { P } from '../../nucleo/estado.js';
import { bx, lin } from '../../motor/gfx.js';
import { Snd } from '../../motor/audio.js';
import { pieza } from './plano.js';
import { cosaMano, movil, posar, sentar, toma } from './usos.js';
import { AS_C, asAnima, asBotella, asColgante, asCopa, asEst, asMarco, asOlivo, asSilla, asTaburete } from './atico_social_muebles.js';
import { asFoseado, asPlafon } from './atico_social_salon.js';
// puerta que gira sobre un canto; x,z del eje; «lado» ±1 hacia dónde queda la hoja
function asPuerta(K, C, x, z, y, alto, ancho, lado, col, extra) {
  const g = new THREE.Group(); g.position.set(x, 0, z); const h = bx(g, .02, y + alto / 2, lado * ancho / 2, .045, alto - .015, ancho - .012, col); bx(g, .065, y + alto / 2, lado * (ancho - .08), .025, Math.min(.7, alto * .6), .025, AS_C.laton); if (extra) extra(g, h); K.suelto(x, z, g);
  return movil(C, k => { g.rotation.y = lado * k * 1.75; }, 1.8);
}
function asColumnas(K, C) {
  const E = asEst(C), X = -14.68, fr = -14.36, N = '#3a2a22';
  // paneles de nogal de suelo a techo, con huecos para frigorífico, horno, cafetera y vinoteca
  const tramo = (z0, z1, y0, y1) => K.c(X, y0, (z0 + z1) / 2, .64, y1 - y0, z1 - z0, '#ffffff', false, 'as_nogal');
  tramo(-5.9, -5.1, 0, 3.4); tramo(-3.7, -3.4, 0, 3.4); tramo(-3.4, -2.6, 0, .85); tramo(-3.4, -2.6, 1.55, 3.4); tramo(-2.6, -1.6, 0, 1.1); tramo(-2.6, -1.6, 1.8, 3.4); tramo(-1.6, -1.1, 0, 3.4); tramo(-1.1, -.3, 1.85, 3.4); tramo(-.3, 2.2, 0, 3.4); tramo(-5.1, -3.7, 2.35, 3.4);
  for (const z of [-5.9, -5.1, -3.7, -3.4, -2.6, -1.6, -1.1, -.3, .5, 1.35, 2.2]) K.c(fr + .012, 0, z, .012, 3.4, .018, AS_C.laton, false, 'metal'); K.c(fr + .012, 2.35, -1.85, .012, .018, 8.1, AS_C.laton, false, 'metal');
  for (const z of [-.05, .9, 1.8]) K.c(fr + .03, 1.05, z, .02, .6, .025, AS_C.laton, false, 'metal'); K.c(-14.66, 3.4, -1.85, .68, .05, 8.15, AS_C.laton, false, 'metal'); K.solido(X, -1.85, .66, 8.1, 3.4);
  // frigorífico doble: interior de acero con luz y comida de verdad
  const F = asMarco(K, -15, -4.4, Math.PI / 2);      // u: hacia z negativa; v: hacia la cocina
  F.c(0, 0, .03, 1.4, 2.35, .04, '#dfe5e8', 'metal'); for (const u of [-.69, 0, .69]) F.c(u, 0, .34, .025, 2.35, .6, '#e8edef'); F.c(0, 0, .34, 1.4, .12, .6, '#cdd3d6'); F.c(0, 2.28, .34, 1.4, .07, .6, '#cdd3d6'); F.c(0, 2.24, .5, 1.3, .02, .05, '#eaf8ff', 'luz');
  for (const y of [.5, .92, 1.34, 1.76]) for (const u of [-.345, .345]) F.c(u, y, .33, .66, .014, .54, '#cfe4ea', 'brillo');
  for (let i = 0; i < 4; i++) asBotella(F, -.55 + i * .13, .12, .36, ['#2f5a3a', '#cfd9da', '#8a1f2c', '#2f5a3a'][i]);
  for (let i = 0; i < 6; i++) F.bola(-.55 + (i % 3) * .14, .56 + (i / 3 | 0) * .02, .25 + (i / 3 | 0) * .18, .06, .055, .06, i % 2 ? '#e8892e' : '#c9402f', 'brillo');
  F.cil(-.35, .935, .34, .13, .13, .1, '#e9efe9'); F.cil(-.35, 1.03, .34, .135, .135, .02, AS_C.laton, 'metal'); for (let i = 0; i < 8; i++) F.bola(.14 + (i % 4) * .13, .96, .24 + (i / 4 | 0) * .14, .042, .055, .042, '#efe0c8');
  F.p(.34, 1.355, .35, .4, .11, .26, '#e8c56a', .03); F.cil(-.5, 1.355, .35, .07, .07, .22, '#f4f4f0', 'brillo'); F.cil(-.2, 1.355, .35, .09, .09, .14, '#a8323c', 'brillo'); F.p(.3, .935, .35, .38, .08, .3, '#d98a7a', .03); F.torno(.36, 1.775, .33, [[0, 0], [.14, 0], [.14, .06], [.11, .08], [0, .12]], '#f0e6d8');
  F.foco(0, 1.7, .9, '#dff3ff', .9, { al: 2.4 });
  const p1 = asPuerta(K, C, fr, -5.1, .02, 2.32, .7, 1, AS_C.acero), p2 = asPuerta(K, C, fr, -3.7, .02, 2.32, .7, -1, AS_C.acero);
  const abierto = () => p1.quiere;
  C.usa({ x: -13.6, z: -4.4, r: .9, rotulo: () => abierto() ? 'Comer algo' : 'Abrir el frigorífico', run: () => {
    if (!abierto()) { p1.quiere = p2.quiere = true; Snd.metro('pago'); toast('Huele a limpio y a quien no cocina.', 2.5); return; }
    const C_ = [['Jamón en una bandeja con su nombre', 20, '#d98a7a'], ['Una naranja perfecta', 10, '#e8892e'], ['Tarta de queso «NO TOCAR (B.)»', 25, '#e8c56a'], ['Caviar caducado en marzo', 4, '#222226']], c = C_[(E.nev = (E.nev || 0) + 1) % 4];
    P.x = C.ox - 13.25; P.z = -4.4; P.mx = undefined; toma(C, { a: -Math.PI / 2, seg: 3, hp: c[1], objeto: cosaMano([0, 0, .03, .11, .06, .09, c[2]]), dice: c[0] + '.', luego: () => { p1.quiere = p2.quiere = false; } }); } });
  C.usa({ x: -13.5, z: -5.6, r: .8, si: abierto, rotulo: 'Cerrar el frigorífico', run: () => { p1.quiere = p2.quiere = false; } });
  // horno
  K.c(-14.62, .85, -3, .5, .7, .78, '#1a1b1e'); K.c(-14.36, .93, -3, .02, .42, .62, '#0d0e10', false, 'brillo'); K.c(-14.345, 1.4, -3, .012, .09, .7, AS_C.acero, false, 'metal'); K.c(-14.337, 1.43, -3.1, .006, .03, .2, '#5fd0ff', false, 'luz'); K.c(-14.33, 1.37, -3, .025, .02, .6, AS_C.laton, false, 'metal');
  const horno = K.lamina(-14.344, 1.14, -3, .6, .4, Math.PI / 2, K.tex('as_horno', 128, 86, g => { const d = g.createRadialGradient(64, 80, 5, 64, 60, 80); d.addColorStop(0, '#ffb23a'); d.addColorStop(1, '#3a1204'); g.fillStyle = d; g.fillRect(0, 0, 128, 86); g.fillStyle = '#7a3c14'; g.beginPath(); g.ellipse(64, 56, 36, 13, 0, 0, 7); g.fill(); g.strokeStyle = '#d99a4a'; g.lineWidth = 2; for (let y = 24; y < 80; y += 26) { g.beginPath(); g.moveTo(0, y + 20); g.lineTo(128, y + 20); g.stroke(); } }), { brilla: true }); horno.visible = false;
  C.usa({ x: -13.6, z: -3, r: .7, rotulo: () => horno.visible ? 'Sacar lo del horno' : 'Encender el horno', run: () => { if (!horno.visible) { horno.visible = true; Snd.nota(660, .12, 'sine', .08); toast('Alguien dejó una empanadilla dentro. Era hora.'); return; } horno.visible = false; P.x = C.ox - 13.3; P.z = -3; P.mx = undefined; toma(C, { a: -Math.PI / 2, hp: 12, objeto: cosaMano([0, 0, .03, .14, .05, .08, '#c98a3a']), dice: 'Empanadilla. Por dentro, el sol.' }); } });
  // cafetera empotrada
  K.c(-14.66, 1.1, -2.1, .55, .7, .98, '#22242a'); K.c(-14.38, 1.62, -2.1, .02, .16, .9, AS_C.acero, false, 'metal'); K.c(-14.37, 1.68, -2.3, .008, .05, .22, '#8fe0a0', false, 'luz'); for (const z of [-2.0, -1.9, -1.8]) K.cil(-14.36, 1.66, z, .025, .025, .04, AS_C.laton, 10, 'metal'); K.c(-14.36, 1.45, -2.1, .08, .12, .2, AS_C.acero, false, 'metal'); K.c(-14.36, 1.1, -2.1, .22, .025, .42, AS_C.acero, false, 'metal'); K.cil(-14.34, 1.125, -2.1, .038, .044, .08, '#e4dccd', 10);
  C.usa({ x: -13.6, z: -2.1, r: .7, rotulo: 'Hacer café', run: () => { for (let i = 0; i < 14; i++) Snd.soplo(.25, .07, 900 + i * 60, i * .2); Snd.nota(1200, .1, 'sine', .08, 3); posar(C, { x: -13.65, z: -2.1, a: -Math.PI / 2, pose: 'asSenala', dura: 3.2, quieto: true, dice: 'La cafetera muele, piensa y suspira.', fin: () => { if (P.inside === C) setTimeout(() => P.inside === C && toma(C, { pose: 'csBebe', a: -Math.PI / 2, hp: 8, objeto: cosaMano([0, 0, .03, .07, .08, .07, '#e4dccd']), dice: 'Café de 14 € la cápsula. Sabe a café.' }), 30); } }); } });
  // vinoteca de puerta de vidrio
  K.c(-14.95, 0, -.7, .04, 1.85, .78, '#17181b'); for (const z of [-1.09, -.31]) K.c(-14.66, 0, z, .6, 1.85, .025, '#17181b'); K.c(-14.66, 0, -.7, .6, .06, .8, '#17181b'); K.c(-14.66, 1.82, -.7, .6, .03, .8, '#ffe0b0', false, 'luz');
  for (let y = .22; y < 1.7; y += .24) { K.c(-14.62, y, -.7, .5, .02, .74, AS_C.nogal2); for (let i = 0; i < 5; i++) { K.lote(-14.6, -.7).cyl(-14.62, y + .07, -.98 + i * .14, .048, .048, .4, i % 2 ? '#2a3a24' : '#4a1420', 8, 'x'); K.lote(-14.6, -.7).cyl(-14.4, y + .07, -.98 + i * .14, .016, .016, .06, AS_C.laton, 7, 'x'); } }
  K.c(-14.345, .06, -.7, .012, 1.76, .72, '#bcd8de', false, 'vidrio'); for (const z of [-1.08, -.32]) K.c(-14.34, .02, z, .02, 1.83, .04, AS_C.acero, false, 'metal');
  C.usa({ x: -13.6, z: -.7, r: .8, rotulo: 'Sacar un vino', run: () => { P.x = C.ox - 13.35; P.z = -.7; P.mx = undefined; toma(C, { pose: 'csBebe', a: -Math.PI / 2, seg: 4, hp: 10, objeto: cosaMano([0, -.02, .03, .02, .1, .02, '#dfe8ea'], [0, .06, .03, .08, .08, .08, '#6e1426']), dice: 'Reserva de Leandro. La etiqueta dice\n«Para cuando gane el divorcio». Sin abrir hasta hoy.' }); } });
}
/* ---------- encimera bajo el ventanal ---------- */
function asEncimera(K, C) {
  const F = asMarco(K, -10.6, -6.93);
  F.c(0, 0, .3, 7.4, .86, .56, '#ffffff', 'as_nogal'); F.p(0, .86, .33, 7.5, .05, .68, '#ffffff', .012, 'as_marmol'); for (let u = -3.1; u <= 3.11; u += .62) F.c(u, .72, .585, .32, .02, .02, AS_C.laton, 'metal'); F.c(0, .03, .57, 7.3, .03, .02, '#ffcf8a', 'as_lA');
  F.c(.1, .905, .34, .8, .012, .44, '#8b9296', 'metal'); F.c(.1, .912, .34, .7, .008, .36, '#3a3f44', 'metal'); F.cil(.1, .91, .08, .022, .022, .34, AS_C.laton, 'metal'); F.c(.1, 1.25, .18, .03, .03, .22, AS_C.laton, 'metal'); F.cil(.1, 1.19, .28, .016, .016, .06, AS_C.laton, 'metal');
  for (let i = 0; i < 4; i++) { const u = -3.3 + i * .34; F.torno(u, .91, .22, [[0, 0], [.09, 0], [.11, .17], [.12, .18], [0, .17]], '#c9805c'); for (let j = 0; j < 7; j++) F.bola(u + Math.sin(j * 2) * .06, 1.13 + (j % 3) * .035, .22 + Math.cos(j * 3) * .05, .055, .045, .055, j % 2 ? '#4f7a3f' : '#6a9a52', 'liso', 6); }
  F.c(1.3, .91, .3, .5, .03, .34, AS_C.nogal2); F.bola(1.2, .99, .28, .14, .06, .09, '#c9914a'); F.c(1.45, .94, .36, .2, .012, .025, AS_C.acero, 'metal');
  for (let i = 0; i < 3; i++) F.cil(2.1 + i * .2, .91, .2, .075, .075, .22 - i * .03, ['#e4dccd', '#77767a', '#e4dccd'][i], 'brillo'); F.torno(3, .91, .32, [[0, 0], [.1, 0], [.19, .09], [.17, .1], [0, .05]], '#1c1d20', 'brillo'); for (let i = 0; i < 6; i++) F.bola(3 + Math.sin(i) * .08, 1.02 + (i % 2) * .05, .32 + Math.cos(i * 2) * .07, .055, .055, .055, '#e8c53a', 'brillo');
  // cafetera de émbolo, tostadora, cuchillos y batidora
  F.p(-1.5, .91, .26, .34, .2, .2, '#a8323c', .05, 'brillo'); F.c(-1.5, 1.11, .26, .24, .012, .05, '#141416'); F.c(-1.5, 1.1, .26, .08, .05, .04, '#c9914a'); F.c(-.85, .91, .2, .16, .2, .14, AS_C.nogal2); for (let i = 0; i < 4; i++) F.c(-.91 + i * .04, 1.11, .2, .022, .09, .03, '#141416');
  F.p(.85, .91, .22, .24, .06, .3, '#e4dccd', .025, 'brillo'); F.p(.85, .97, .12, .12, .2, .1, '#e4dccd', .04, 'brillo'); F.p(.85, 1.17, .22, .16, .12, .32, '#e4dccd', .05, 'brillo'); F.torno(.85, .97, .3, [[0, 0], [.07, 0], [.1, .11], [.095, .12], [0, .03]], AS_C.acero, 'metal');
  F.solido(0, .3, 7.5, .7, .93);
  C.usa({ x: -10.5, z: -5.8, r: .7, rotulo: 'Lavarse las manos', run: () => { for (let i = 0; i < 8; i++) Snd.soplo(.2, .08, 2600, i * .14); posar(C, { x: -10.5, z: -5.92, a: Math.PI, pose: 'csManos', dura: 2.4, dice: 'Grifo de latón. El agua sale a la temperatura\nexacta que no has elegido.' }); } });
}
/* ---------- isla, taburetes y tortilla ---------- */
function asIsla(K, C) {
  const E = asEst(C), F = asMarco(K, -10.4, -2.4);
  F.c(-.45, 0, 0, 3.7, .86, .8, '#ffffff', 'as_nogal'); F.p(-.45, .86, .1, 3.96, .07, 1.14, '#ffffff', .012, 'as_marmol'); for (const u of [-2.39, 1.49]) F.c(u, 0, .1, .07, .87, 1.14, '#ffffff', 'as_marmol'); F.c(-.45, .02, .41, 3.7, .035, .015, '#ffcf8a', 'as_lA'); F.solido(-.45, .1, 3.96, 1.14, .93);
  // la punta nueva: tabla con pan y queso, ramas en jarrón y el atril de recetas
  F.c(-1.75, .93, .2, .55, .03, .36, AS_C.nogal2); F.bola(-1.87, 1.0, .18, .15, .06, .09, '#c9914a'); F.c(-1.62, .96, .24, .13, .08, .1, '#e8c56a'); F.c(-1.62, .96, .08, .2, .01, .025, AS_C.acero, 'metal'); F.torno(-2.1, .93, -.15, [[0, 0], [.07, 0], [.1, .12], [.045, .24], [.055, .28]], '#e4dccd', 'brillo'); for (let i = 0; i < 5; i++) { F.cil(-2.1 + (i - 2) * .025, 1.18, -.15 + (i % 2) * .03, .004, .004, .3, '#5a6a3a', 'liso', 4); for (let j = 0; j < 5; j++) F.bola(-2.1 + (i - 2) * (.03 + j * .014), 1.28 + j * .055, -.15 + (i % 2) * .03, .035, .012, .018, '#6a8a52', 'liso', 5); } F.inc(-1.3, .93, -.22, .3, .24, .02, .3, AS_C.nogal, .008); F.inc(-1.3, .95, -.2, .26, .19, .008, .3, '#efe6d2', .003);
  for (let u = -1.75; u <= 1.06; u += .7) { F.c(u, .08, -.405, .64, .7, .012, '#3a2a22'); F.c(u, .68, -.42, .28, .018, .02, AS_C.laton, 'metal'); }
  // placa
  F.c(-.8, .93, -.14, .72, .012, .52, '#0c0d0f', 'brillo'); for (const [u, v, r] of [[-.98, -.25, .09], [-.62, -.25, .07], [-.98, -.02, .07], [-.62, -.02, .09]]) F.toro(u, .944, v, r, .004, '#6a6e74');
  F.torno(.7, .93, .05, [[0, 0], [.11, 0], [.2, .09], [.18, .1], [0, .05]], '#e4dccd', 'brillo'); for (let i = 0; i < 7; i++) F.bola(.7 + Math.sin(i * 1.7) * .09, 1.04 + (i % 3) * .05, .05 + Math.cos(i * 1.7) * .08, .06, .058, .06, ['#c9402f', '#e8c53a', '#6a9a3a', '#e8892e'][i % 4], 'brillo');
  asCopa(F, .1, .93, .4, '#e9d36a'); F.c(1.2, .93, .25, .26, .02, .34, '#e9e4d6'); F.c(1.2, .95, .25, .24, .006, .32, '#a8323c');
  for (const u of [-1.75, -.8, .15, 1]) asTaburete(K, -10.4 + u, -1.35);
  for (const x of [-12, -10.8, -9.6]) asColgante(K, x, -2.35, 2.5, 'A', 2.8, 4.5);
  C.usa({ x: -9.4, z: -.9, r: .8, rotulo: 'Sentarse en la isla', run: () => sentar(C, -9.4, -1.35, Math.PI, .75) });
  // tortilla en tres pasos: batir, cuajar y dar la vuelta a tiempo
  const bol = new THREE.Group(); bx(bol, 0, .98, 0, .26, .1, .26, '#e4dccd'); bx(bol, 0, 1.032, 0, .22, .006, .22, '#f2c14a'); bol.position.set(-10.9, 0, -2.55); K.suelto(-10.9, -2.55, bol);
  const sart = new THREE.Group(), hierro = new THREE.MeshLambertMaterial({ color: lin('#232427') }), huevo = new THREE.MeshLambertMaterial({ color: lin('#f4cf55') }), disco = new THREE.Mesh(new THREE.CylinderGeometry(.14, .14, .05, 18), huevo), base = new THREE.Mesh(new THREE.CylinderGeometry(.17, .15, .04, 18), hierro), mango = new THREE.Mesh(new THREE.BoxGeometry(.24, .025, .035), hierro);
  base.position.y = .965; disco.position.y = 1; mango.position.set(-.27, .975, 0); sart.add(base, disco, mango); sart.position.set(-11.2, 0, -2.6); K.suelto(-11.2, -2.6, sart);
  let paso = 0, t = 0, vuelo = -1; bol.visible = sart.visible = false;
  asAnima(C, dt => { if (paso === 2) { t += dt; const q = Math.min(1, t / 9); huevo.color.copy(lin('#f4cf55')).lerp(lin(t > 9 ? '#4a2c10' : '#d99a2e'), t > 9 ? Math.min(1, (t - 9) / 4) : q); if ((E.fri = (E.fri || 0) - dt) < 0) { E.fri = .28; if (C.aqui() && C.aqui().id === 'cocina') Snd.soplo(.3, .05, 4200); } }
    if (vuelo >= 0) { vuelo += dt * 1.4; disco.position.y = 1 + Math.sin(Math.min(1, vuelo) * Math.PI) * .75; disco.rotation.x = Math.min(1, vuelo) * Math.PI; if (vuelo >= 1) { vuelo = -1; disco.position.y = 1; disco.rotation.x = 0; Snd.soplo(.15, .15, 500); } } });
  C.usa({ x: -11.2, z: -3.45, r: .85, rotulo: () => ['Hacer una tortilla', 'Tortilla: echar al fuego', 'Tortilla: ¡dar la vuelta!', 'Comerse la tortilla'][paso], run: () => {
    const yo = o => posar(C, { x: -11.15, z: -3.3, a: 0, quieto: true, ...o });
    if (paso === 0) { paso = 1; bol.visible = true; for (let i = 0; i < 12; i++) Snd.soplo(.05, .09, 1500, i * .17); yo({ pose: 'csManos', dura: 2.4, dice: 'Cuatro huevos, patata y cebolla.\nSí, cebolla. Aquí no se discute.' }); }
    else if (paso === 1) { paso = 2; t = 0; bol.visible = false; sart.visible = true; yo({ pose: 'csManos', dura: 1.4, dice: 'Al fuego. Dale la vuelta cuando dore:\nni antes ni demasiado después.' }); }
    else if (paso === 2) { paso = 3; E.punto = t < 3.5 ? 0 : t > 10 ? 2 : 1; vuelo = 0; Snd.soplo(.2, .1, 900); yo({ pose: 'csManos', dura: 1.2, dice: ['Demasiado pronto: queda babosa. Hay quien la quiere así.', '¡Vuelta perfecta! Ni una gota fuera.', 'Negra por un lado. Leandro la habría recurrido.'][E.punto] }); }
    else { paso = 0; sart.visible = false; toma(C, { a: 0, seg: 4, hp: [20, 45, 8][E.punto], objeto: cosaMano([0, 0, .03, .13, .05, .09, E.punto === 2 ? '#4a2c10' : '#e8b23e']), dice: ['Jugosa. Muy jugosa.', 'La mejor tortilla de Sol, y no hay réplica.', 'Carbón con cebolla. Te la comes por orgullo.'][E.punto] }); }
  } });
}
function asDesayunador(K, C) {
  const F = asMarco(K, -7.7, .7); F.cil(0, 0, 0, .34, .3, .04, AS_C.laton, 'metal', 18); F.cil(0, .04, 0, .045, .045, .68, AS_C.laton, 'metal'); F.cil(0, .72, 0, .62, .62, .045, '#ffffff', 'as_marmol', 28); F.solido(0, 0, 1.1, 1.1, .78);
  F.torno(0, .765, 0, [[0, 0], [.06, 0], [.08, .16], [.04, .22], [.045, .25]], '#27384a', 'brillo'); for (let i = 0; i < 6; i++) F.bola(Math.sin(i * 2.2) * .07, 1.1 + (i % 3) * .05, Math.cos(i * 2.2) * .07, .04, .035, .04, i % 2 ? '#e8c53a' : '#f2e9d8');
  for (const [u, v] of [[.3, .2], [-.34, -.1]]) { F.cil(u, .765, v, .12, .12, .012, '#e4dccd', 'brillo', 18); F.cil(u + .15, .765, v - .05, .035, .04, .08, '#e4dccd', 'brillo'); }
  const sit = [[-7.7, 1.55, Math.PI], [-6.85, .7, -Math.PI / 2], [-7.7, -.15, 0]]; for (const [x, z, a] of sit) { asSilla(K, x, z, a); C.usa({ x, z, r: .65, rotulo: 'Sentarse a desayunar', run: () => sentar(C, x, z, a, .45, { dice: 'Desde aquí se ve la isla, el ventanal y tu vida resuelta.' }) }); }
  asColgante(K, -7.7, .7, 2.3, 'A', 2.2, 4);
}
pieza('casa3', {
  amuebla(K, C) {
    for (const [x, z] of [[-13.2, -4.5], [-13.2, -1.2], [-9, -4.8], [-12.8, 1.4], [-9.6, 1.2], [-7.4, -2.8]]) asPlafon(K, x, z, 4.6);
    asFoseado(K, -15, -6, -7, 3); asColumnas(K, C); asEncimera(K, C); asIsla(K, C); asDesayunador(K, C);
    // láminas de la pared del fondo, balda de cerámica y el cesto de la compra
    K.foco(-13.3, 3.2, -1.6, '#ffc987', 2.4, { al: 4, g: 'asA' }); K.foco(-10.6, 2, -5.6, '#ffd59a', 1.8, { al: 3.5, g: 'asA' });
    const lam = K.tex('as_recetas', 384, 256, g => { g.fillStyle = '#efe6d2'; g.fillRect(0, 0, 384, 256); g.strokeStyle = '#4a3022'; g.lineWidth = 6; g.strokeRect(10, 10, 364, 236); g.fillStyle = '#4a3022'; g.textAlign = 'center'; g.font = '700 30px Georgia'; g.fillText('TEORÍA DE LA TORTILLA', 192, 56); g.font = '18px Georgia'; ['I. La cebolla se presume.', 'II. La vuelta, sin testigos.', 'III. Reposar cinco minutos.', 'IV. El que critica, friega.'].forEach((s, i) => g.fillText(s, 192, 100 + i * 34)); });
    K.c(-7.6, 1.45, 2.93, 1.35, .95, .05, AS_C.laton, false, 'metal'); K.lamina(-7.6, 1.925, 2.895, 1.25, .84, Math.PI, lam);
    for (const y of [1.3, 1.85]) { K.c(-13, y, 2.78, 2.2, .04, .28, AS_C.nogal2); for (let i = 0; i < 7; i++) K.torno(-13.9 + i * .3, y + .04, 2.78, [[0, 0], [.06, 0], [.1, .08 + (i % 3) * .04], [.05, .16 + (i % 3) * .05], [.065, .2 + (i % 3) * .05]], ['#c9805c', '#27384a', '#e4dccd', '#6a8a7a'][(i + (y > 1.5 ? 1 : 0)) % 4], 10, 'brillo'); }
    asOlivo(K, -6.6, -6.3, 2.3); asOlivo(K, -14.3, 2.45, 1.7);
  },
});
