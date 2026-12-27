/* Ático: baño con vestidor (ducha de lluvia, bañera de piedra, tocador, ropa por colores) y dormitorio mirando a la plaza. */
import { toast } from '../../nucleo/eventos.js';
import { S } from '../../nucleo/estado.js';
import { Batch, canvasTex, lin, seeded } from '../../motor/gfx.js';
import { Snd } from '../../motor/audio.js';
import { enciendeGrupo, pieza } from './plano.js';
import { asomar, dormir, movil, posar, sentar, tumbar } from './usos.js';
import { abreHogar } from './casas.js';
import { APR, apArte, apBarbara, apBrillo, apCuadro, apDisco, apDown, apFoco, apFoseado, apFoseadoZ, apLampara, apPanel, apRect, apTexto } from './atico_privado_base.js';
const APR_ROPA = ['#f4f1ea', '#d9ccb2', '#b08a5a', '#8a3b2a', '#c4703f', '#2f5a3c', '#2c5a7a', '#24314f', '#4a4d55', '#17181b'];
// prenda colgada vista de lado al armario: cuello, hombros que caen y bajo con algo de vuelo
function apPrenda(largo, ancho, vuelo) {
  const a = ancho / 2, y = 1.93, s = new THREE.Shape(); s.moveTo(-.035, y); s.quadraticCurveTo(-.07, y - .035, -a + .05, y - .075); s.quadraticCurveTo(-a, y - .09, -a, y - .15); s.lineTo(-a + .045, y - .36); s.lineTo(-a + .03 - vuelo, y - largo); s.quadraticCurveTo(0, y - largo - .035, a - .03 + vuelo, y - largo); s.lineTo(a - .045, y - .36); s.lineTo(a, y - .15); s.quadraticCurveTo(a, y - .09, a - .05, y - .075); s.quadraticCurveTo(.07, y - .035, .035, y); s.quadraticCurveTo(0, y - .06, -.035, y);
  const g = new THREE.ExtrudeGeometry(s, { depth: .022, bevelEnabled: true, bevelSize: .014, bevelThickness: .018, bevelSegments: 1, curveSegments: 3 }); g.translate(0, 0, -.011); return g;
}
// gotas o burbujas: una sola malla de cubitos que se reciclan
function apGotas(C, n, x0, x1, z0, z1, y0, y1, w, h, col, op, vel) {
  const b = new Batch(), r = seeded(n + (x0 * 7 | 0)), alto = y1 - y0; for (let i = 0; i < n; i++) { const x = x0 + r() * (x1 - x0), z = z0 + r() * (z1 - z0), y = r() * alto; b.box(x, y0 + y, z, w, h, w, col).box(x, y0 + y + alto, z, w, h, w, col); }
  const m = new THREE.Mesh(b.geo(), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: op, depthWrite: false })); m.visible = false; C.K.suelto((x0 + x1) / 2, (z0 + z1) / 2, m); return { m, alto, vel, y: 0, mueve(dt) { this.y = (this.y + dt * this.vel + this.alto) % this.alto; this.m.position.y = -this.y; } };
}
function apDucha(C) {
  const d = C.apAgua; let n = 0; d.m.visible = true;
  posar(C, { x: 13.95, z: 12.05, a: Math.PI, pose: 'csDucha', quieto: true, dura: 6, cara: 'feliz', cada: dt => { S.hp = Math.min(100, S.hp + dt * 5); if ((n += dt) > .2) { n = 0; Snd.soplo(.3, .06, 3200); } }, fin: () => { d.m.visible = false; toast('Lluvia tropical. Ocho minutos de agua caliente sin un solo grito.', 4); } });
}
function apBano(C) {
  C.apBurbujas.m.visible = true; let n = 0;
  posar(C, { x: 11.8, z: 11.75, a: Math.PI / 2, tumbado: .3, pose: 'csTumba', cara: 'feliz', salir: 'Salir del agua', cada: dt => { S.hp = Math.min(100, S.hp + dt * 7); if ((n += dt) > .7) { n = 0; Snd.nota(300 + Math.random() * 300, .1, 'sine', .04, 0, 700); } }, fin: () => { C.apBurbujas.m.visible = false; } });
}
// lenguas de fuego superpuestas, de fuera (rojas) a dentro (casi blancas), que ondulan
function apLlamas(g, t) {
  g.clearRect(0, 0, 256, 160); g.save(); g.globalCompositeOperation = 'lighter';
  const brasa = g.createLinearGradient(0, 160, 0, 118); brasa.addColorStop(0, 'rgba(255,120,30,.75)'); brasa.addColorStop(1, 'rgba(255,60,10,0)'); apRect(g, 14, 118, 228, 42, brasa);
  for (const [col, k, n] of [['rgba(190,40,8,.55)', 1, 11], ['rgba(255,110,15,.55)', .72, 10], ['rgba(255,185,60,.55)', .46, 8], ['rgba(255,240,190,.55)', .24, 6]]) for (let i = 0; i < n; i++) {
    const x = 34 + (i + .5) * 188 / n + Math.sin(t * 2.3 + i * 1.7 + k * 5) * 9, alto = k * (78 + 34 * Math.sin(t * (4.1 + i % 3) + i * 2.4) + 20 * Math.sin(t * 9.7 + i * 5.3)) * (1 - Math.abs(i - (n - 1) / 2) / n * .7), a = 17 * (.5 + k * .6), lado = Math.sin(t * 5.3 + i * 2.9 + k) * 13 * k, y = 150;
    g.fillStyle = col; g.beginPath(); g.moveTo(x - a, y); g.bezierCurveTo(x - a * 1.2, y - alto * .45, x + lado - a * .25, y - alto * .6, x + lado, y - alto); g.bezierCurveTo(x + lado * .2 + a * .5, y - alto * .55, x + a * 1.25, y - alto * .35, x + a, y); g.quadraticCurveTo(x, y + 8, x - a, y); g.fill(); }
  for (let i = 0; i < 9; i++) { const v = (t * (.5 + i % 4 * .17) + i * .37) % 1; apDisco(g, 50 + i * 19 + Math.sin(t * 3 + i) * 8, 130 - v * 120, 1.4, `rgba(255,190,90,${1 - v})`); }
  g.restore();
}
function apFuego(C, si) { C.apLumbre = si; C.apLlamas.visible = si; enciendeGrupo(C, 'ap_chim', si); }
// el cuadro que es televisor: cuadro, o un paisaje que se mueve
function apTele(C, t) {
  const g = C.apPantalla.image.getContext('2d'), d = g.createLinearGradient(0, 0, 0, 288); d.addColorStop(0, '#f1b56a'); d.addColorStop(.6, '#e88a6a'); d.addColorStop(1, '#2b4a66'); apRect(g, 0, 0, 512, 288, d); apDisco(g, 380, 150 + Math.sin(t * .2) * 8, 34, '#ffe0a0');
  for (let i = 0; i < 26; i++) apRect(g, (i * 97 + t * (14 + i % 5 * 6)) % 540 - 20, 190 + (i * 31) % 90, 22 + i % 4 * 9, 2, 'rgba(255,232,190,.5)');
  const bx_ = (t * 16) % 640 - 60; apRect(g, bx_, 196, 62, 9, '#1d1416'); g.fillStyle = '#f6ead2'; g.beginPath(); g.moveTo(bx_ + 30, 194); g.lineTo(bx_ + 30, 140); g.lineTo(bx_ + 66, 194); g.fill(); apTexto(g, 'CANAL SOSIEGO · atardecer en una isla inventada', 256, 268, 17, '#fff4df', 'sans-serif', 490); C.apPantalla.needsUpdate = true;
}
pieza('casa3', {
  acabados: { spa: ['ap_crema', 'ap_crema', 1.5, '#c2bdb4', '#d8d4cc'], dormitorio: ['ap_crema', 'ap_espiga', 1.8, '#bdb9b2', '#d0cbc2'] },
  carpinteria: { dormitorio: [APR.nogal, APR.nogal2, APR.laton] },
  amuebla(K, C) {
    const A = C.alto;
    /* ---------- vestidor, al oeste ---------- */
    for (const [x, z] of [[8.6, 6.8], [8.6, 9.4], [8.6, 11.8], [11.4, 6.8], [13.6, 6.8], [11.4, 9.6], [13.6, 9.6], [12.6, 11.9]]) apDown(C, x, z, x > 10.5 ? 4.2 : 5.5, '#fff0dc', null, 6);
    K.lote(8.6, 9, 'ap_espiga').floor(7.08, 10.15, 5.48, 12.92, .008, 1.6, '#c9bdb2');
    // armarios abiertos: la ropa colgada va por colores y cada balda tiene su luz
    for (let z0 = 5.7, i = 0; i < 5; i++, z0 += 1.4) {
      const z = z0 + .7, x = 7.37; K.c(7.1, 0, z, .03, 2.9, 1.4, APR.nogal, false, 'ap_nogal'); for (const s of [-.69, .69]) K.c(x, 0, z + s, .55, 2.9, .035, APR.nogal2, false, 'ap_nogal');
      for (const y of [.06, .5, 2.18, 2.86]) K.c(x, y, z, .55, .035, 1.4, APR.nogal2, false, 'ap_nogal'); for (const y of [2.15, 2.83]) apBrillo(C, null, 7.58, y, z, .02, .015, 1.3, '#ffe1ae'); apFoco(C, 7.9, 2.1, z, .5, '#ffd9a0', null, 1.8);
      if (i === 2) { for (const y of [.95, 1.35, 1.75]) { K.c(x, y, z, .55, .03, 1.36, APR.nogal2); for (let j = 0; j < 4; j++) for (let k = 0; k < 3; k++) K.c(x + .02, y + .03 + k * .045, z - .48 + j * .32, .34, .042, .25, APR_ROPA[(j * 3 + (y * 5 | 0) + k / 3 | 0) % 10]); } }
      else { K.c(x, 2.02, z, .02, .02, 1.34, APR.laton, false, 'metal'); for (let j = 0; j < 13; j++) { const col = APR_ROPA[Math.min(9, (i > 2 ? i - 1 : i) * 2 + (j / 7 | 0) + (i > 2 ? 2 : 0))], zz = z - .6 + j * .1, largo = (i < 2 ? .98 : .74) + (j * 7 % 5) * .055; K.c(x, 1.96, zz, .008, .07, .008, '#c9ced4'); K.geo(x, zz, apPrenda(largo, .42 + (j % 3) * .015, i < 2 ? .06 : .01), col); } }
      // encima: cajas de sombrero, sombreros y maletas
      if (i % 3 === 0) { for (const [s, r] of [[-.38, .19], [.3, .15]]) { K.cil(x, 2.215, z + s, r, r, .2, APR.crema, 18); K.cil(x, 2.395, z + s, r + .012, r + .012, .035, APR.cuero, 18); K.cil(x, 2.29, z + s, r + .004, r + .004, .025, APR.laton, 18, 'metal'); } }
      else if (i % 3 === 1) { for (const [s, c] of [[-.33, APR.cuero], [.36, '#24314f']]) { K.c(x, 2.215, z + s, .4, .34, .55, c, false, 'ap_cuero'); for (const q of [-.17, .17]) K.c(x + .203, 2.215, z + s + q, .006, .34, .035, APR.laton, false, 'metal'); K.c(x + .21, 2.42, z + s, .03, .03, .14, '#17181b'); } }
      else for (const [s, c] of [[-.4, '#d9ccb2'], [.02, '#2a2b30'], [.42, '#8a5a38']]) { K.cil(x + .04, 2.215, z + s, .17, .17, .014, c, 20); K.torno(x + .04, 2.228, z + s, [[.1, 0], [.095, .09], [.06, .125], [0, .12]], c, 18); K.cil(x + .04, 2.23, z + s, .103, .102, .025, '#17181b', 18); }
      for (let j = 0; j < 4; j++) { const zz = z - .48 + j * .32; K.c(x + .04, .1, zz, .3, .09, .12, ['#2a1b12', '#f1ede4', '#6b3a22', '#111214'][(i + j) % 4]); K.c(x - .06, .19, zz, .1, .05, .12, ['#2a1b12', '#f1ede4', '#6b3a22', '#111214'][(i + j) % 4]); }
    }
    K.solido(7.38, 9.2, .58, 7.0, 2.9);
    // isla de relojes con tapa de cristal
    { const x = 9.0, z = 9.2; K.c(x, 0, z, .7, .86, 1.5, APR.nogal, false, 'ap_nogal'); K.c(x, .86, z, .74, .02, 1.54, APR.laton, false, 'metal'); K.c(x, .881, z, .64, .006, 1.42, '#163029'); apBrillo(C, null, x, .02, z, .62, .03, 1.42, '#ffd99a');
      for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const rx = x - .15 + j * .3, rz = z - .5 + i * .33; K.c(rx, .887, rz, .055, .01, .24, j ? '#5a3324' : '#1a1a1d'); K.cil(rx, .897, rz, .05, .05, .016, i % 2 ? '#c9ced4' : APR.laton, 16, 'metal'); K.cil(rx, .913, rz, .038, .038, .002, i % 3 ? '#f4f1ea' : '#101319', 16); }
      K.c(x, .89, z, .72, .06, 1.52, '#dfeef2', false, 'ap_cristal'); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) K.c(x + s * .355, .2 + i * .24, z, .012, .018, .4, APR.laton, false, 'metal'); K.solido(x, z, .74, 1.54, .95);
      C.usa({ x: 9.9, z, r: .9, rotulo: 'Mirar los relojes', run: () => { const h = Math.floor(S.time), m = Math.floor((S.time % 1) * 60); toast(`Ocho relojes y los ocho dicen las ${h}:${String(m).padStart(2, '0')}.\nLeandro llegaba tarde igual.`, 4); Snd.nota(2400, .03, 'square', .04); Snd.nota(2400, .03, 'square', .04, .5); } }); }
    C.usa({ x: 8.1, z: 7.2, r: 1.1, rotulo: 'Vestidor: cambiarte', run: () => abreHogar(C) });
    // zapatos en el fondo y espejo de cuerpo entero
    { const z = 12.75; for (const y of [.1, .48, .86, 1.24]) { K.c(8.75, y, z, 1.9, .025, .34, APR.nogal2, false, 'ap_nogal'); apBrillo(C, null, 8.75, y + .3, 12.9, 1.8, .012, .012, '#ffe1ae'); for (let i = 0; i < 5; i++) for (const s of [-.07, .07]) { const col = ['#17181b', '#6b3a22', '#f1ede4', '#8a3b2a', '#c9a45a'][(i + (y * 9 | 0)) % 5]; K.c(7.99 + i * .38 + s, y + .025, z, .1, .06, .27, col); K.c(7.99 + i * .38 + s, y + .085, z + .08, .09, .055, .11, col); } } K.solido(8.75, z, 1.9, .34, 1.4);
      C.usa({ x: 8.7, z: 12.0, r: .9, rotulo: 'Mirar los zapatos', run: () => toast('Cuarenta pares. Todos del 44.\nLa izquierda de uno no aparece.', 4) }); }
    // mampara de lamas entre vestidor y baño, con paso ancho junto a la puerta
    for (let z = 8.2; z < 12.95; z += .2) K.c(10.25, 0, z, .12, 2.9, .07, APR.nogal2, false, 'ap_nogal'); K.c(10.25, 2.9, 10.55, .16, .07, 4.8, APR.laton, false, 'metal'); K.solido(10.25, 10.55, .14, 4.8, 2.9);
    /* ---------- baño ---------- */
    apPanel(K, 'x', 14.915, 5.5, 9.45, 0, A, -1, 'ap_nogal', 1.2); apPanel(K, 'z', 5.485, 12.55, 14.915, 0, A, 1, 'ap_nogal', 1.2); apPanel(K, 'z', 12.915, 10.32, 13.0, 0, A, -1, 'ap_nogal', 1.2);
    for (const x of [10.34, 13.0]) K.c(x, 0, 12.9, .025, A - .3, .02, APR.laton, false, 'metal'); apFoseado(C, 7.1, 14.9, 12.92, -1, null); apFoseado(C, 7.1, 14.9, 5.48, 1, null);
    apCuadro(C, 11.7, 2.05, 12.905, 1.5, 1.05, Math.PI, 12); apCuadro(C, 13.8, 1.85, 5.49, 1.1, 1.4, 0, 13);
    // ducha de lluvia tras el vidrio
    { const x = 13.95, z = 11.95; K.c(x, .006, z, 1.9, .012, 1.9, APR.marmol, false, 'ap_marmol'); apPanel(K, 'x', 14.91, 11.0, 12.9, 0, A, -1, 'ap_marmol', 1.5); apPanel(K, 'z', 12.91, 13.0, 14.9, 0, A, -1, 'ap_marmol', 1.5);
      K.c(13.0, 0, 12.4, .02, 2.3, 1.0, '#dfeef2', false, 'ap_cristal'); K.c(14.45, 0, 11.0, .9, 2.3, .02, '#dfeef2', false, 'ap_cristal'); K.c(13.0, 0, 11.9, .035, 2.32, .035, APR.laton, false, 'metal'); K.c(14.0, 0, 11.0, .035, 2.32, .035, APR.laton, false, 'metal'); K.c(13.0, 2.3, 12.4, .035, .035, 1.0, APR.laton, false, 'metal'); K.c(14.45, 2.3, 11.0, .9, .035, .035, APR.laton, false, 'metal'); K.solido(13.0, 12.4, .06, 1.0, 2.3); K.solido(14.45, 11.0, .9, .06, 2.3);
      K.cil(x, 2.45, 12.05, .28, .28, .035, APR.laton, 20, 'metal'); K.c(14.45, 2.49, 12.05, .9, .025, .025, APR.laton, false, 'metal'); K.c(14.88, 1.1, 12.05, .03, .14, .14, APR.laton, false, 'metal'); K.c(14.8, 1.3, 11.5, .16, .02, .4, APR.laton, false, 'metal'); for (const [s, c] of [[-.1, '#e4dccd'], [.05, '#8a3b2a']]) K.cil(14.8, 1.32, 11.5 + s, .035, .035, .18, c, 8, 'brillo');
      C.apAgua = apGotas(C, 70, 13.72, 14.18, 11.82, 12.28, .02, 2.42, .007, .14, '#bfe0f0', .55, 3.4); C.usa({ x: 13.55, z: 11.3, r: .9, rotulo: 'Ducha de lluvia', run: () => apDucha(C) }); }
    // bañera exenta de piedra
    { const x = 11.75, z = 11.75, piedra = '#cfc8ba'; K.c(x, .02, z, 1.85, .14, .9, piedra); for (const s of [-1, 1]) { K.c(x, .14, z + s * .41, 1.85, .46, .09, piedra, false, 'brillo'); K.c(x + s * .89, .14, z, .1, .46, .9, piedra, false, 'brillo'); K.c(x, .6, z + s * .41, 1.9, .03, .11, APR.crema, false, 'brillo'); K.c(x + s * .89, .6, z, .12, .03, .93, APR.crema, false, 'brillo'); }
      K.c(x, .16, z, 1.68, .3, .73, '#8fc4cc', false, 'ap_cristal'); for (let i = 0; i < 46; i++) { const r = K.r; K.bola(x - .3 + r() * 1.05, .46, z - .3 + r() * .6, .06 + r() * .05, .035 + r() * .03, .06 + r() * .05, '#f6f8f8', 7); } K.solido(x, z, 1.9, .94, .62);
      K.cil(10.68, 0, 11.75, .025, .025, .95, APR.laton, 8, 'metal'); K.c(10.8, .93, 11.75, .28, .03, .03, APR.laton, false, 'metal'); K.c(x + .1, .63, z, .14, .025, .95, APR.nogal2, false, 'ap_nogal'); K.cil(x + .1, .655, z + .22, .035, .035, .1, '#f4ecd8', 10); apBrillo(C, null, x + .1, .76, z + .22, .016, .035, .016, '#ffc060'); K.torno(x + .1, .655, z - .25, [[.025, 0], [.006, .01], [.006, .08], [.04, .11], [.035, .17]], '#e9d9a0', 10, 'ap_cristal');
      C.apBurbujas = apGotas(C, 40, 11.1, 12.55, 11.45, 12.05, .45, .85, .022, .022, '#ffffff', .8, -.25); C.usa({ x: 11.8, z: 10.8, r: 1, rotulo: 'Darte un baño', run: () => apBano(C) }); }
    // tocador con dos senos y espejo con luz
    { const x = 14.62, z = 7.7; K.c(x, .45, z, .55, .4, 2.6, APR.nogal, false, 'ap_nogal'); K.c(x - .01, .85, z, .6, .05, 2.66, APR.marmol, false, 'ap_marmol'); K.solido(x, z, .6, 2.66, .9);
      for (const s of [-.65, .65]) { K.torno(x - .03, .9, z + s, [[.1, 0], [.21, .05], [.23, .13], [.21, .13], [.18, .06], [0, .04]], '#f4f2ee', 20, 'brillo'); K.c(14.82, .9, z + s, .04, .28, .04, APR.laton, false, 'metal'); K.c(14.73, 1.15, z + s, .2, .03, .03, APR.laton, false, 'metal');
        apBrillo(C, null, 14.908, 1.3, z + s, .008, 1.24, .94, '#ffe6b8'); K.lamina(14.895, 1.92, z + s, .86, 1.16, -Math.PI / 2, K.tex('ap_azogue', 256, 340, g => { const d = g.createLinearGradient(0, 0, 256, 340); d.addColorStop(0, '#8fa6ad'); d.addColorStop(.5, '#c9d6d8'); d.addColorStop(1, '#76898f'); apRect(g, 0, 0, 256, 340, d); g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.moveTo(30, 340); g.lineTo(110, 340); g.lineTo(230, 0); g.lineTo(150, 0); g.fill(); apRect(g, 20, 210, 50, 130, 'rgba(70,45,30,.35)'); })); apFoco(C, 14.3, 2.0, z + s, .8, '#ffe0b0', null, 2.4); }
      for (const [s, h, c] of [[-.12, .2, '#c9a45a'], [0, .13, '#8a3b2a'], [.12, .16, '#dfeef2']]) { K.cil(x + .08, .9, z + s, .03, .036, h, c, 10, 'brillo'); K.cil(x + .08, .9 + h, z + s, .014, .014, .03, APR.laton, 8, 'metal'); }
      for (let i = 0; i < 3; i++) K.c(x - .05, .9 + i * .045, z + 1.15, .3, .042, .24, i % 2 ? APR.crema : '#f4f2ee');
      C.usa({ x: 13.9, z: z - .65, r: .9, rotulo: 'Perfumarte', run: () => { Snd.soplo(.25, .09, 4200); S.hp = Math.min(100, S.hp + 3); toast('«Alegato nº 7». Huele a madera y a minuta cara.', 4); } });
      C.usa({ x: 13.9, z: z + .65, r: .9, rotulo: 'Lavarte la cara', run: () => { Snd.soplo(.9, .08, 1800); S.hp = Math.min(100, S.hp + 4); toast('Agua fresca. El de ahí enfrente tiene mejor cara.'); } }); }
    // váter tras su medio muro, y toallero
    { const x = 14.55, z = 9.95; apPanel(K, 'z', 9.45, 13.9, 14.92, 0, 1.6, 1, 'ap_nogal', 1.2); K.c(14.4, 0, 9.41, 1.05, 1.6, .07, APR.nogal); K.c(14.4, 1.6, 9.43, 1.09, .03, .13, APR.laton, false, 'metal'); K.solido(14.4, 9.43, 1.05, .12, 1.6);
      K.c(x + .12, 0, z, .36, .36, .3, '#f4f2ee', false, 'brillo'); K.cil(x - .05, .36, z, .2, .17, .06, '#f4f2ee', 16, 'brillo'); K.cil(x - .05, .42, z, .14, .14, .004, '#c9d4d8', 16); K.c(14.86, .36, z, .12, .5, .4, '#f4f2ee', false, 'brillo'); K.solido(x, z, .7, .45, .45);
      K.cil(14.87, 1.0, 9.7, .05, .05, .11, '#f4f2ee', 10); C.usa({ x: 13.6, z, r: .9, rotulo: 'Sentarte en el váter', run: () => sentar(C, x - .06, z, -Math.PI / 2, .44, { salir: 'Tirar y salir', dice: 'Asiento calefactado. Aquí se han preparado muchos alegatos.' }) }); }
    K.c(12.1, 0, 5.62, .9, .04, .24, APR.laton, false, 'metal'); for (const y of [.75, 1.15]) { K.c(12.1, y, 5.52, .8, .025, .025, APR.laton, false, 'metal'); K.c(12.1, y - .3, 5.55, .5, .32, .04, y > 1 ? APR.crema : '#3d5a63'); }
    K.c(12.3, .008, 10.65, 1.1, .02, .6, APR.crema);

    /* ---------- dormitorio ---------- */
    for (const [x, z] of [[10.3, -5.6], [13.7, -5.6], [10.3, -1.4], [13.7, -1.4], [12, 1.6]]) apDown(C, x, z, 3.7, '#fff0dc', 'ap_dorm', 6.5);
    apFoseado(C, 9.1, 14.9, 2.93, -1, 'ap_dorm'); apFoseadoZ(C, -6.9, 2.9, 9.08, 1, 'ap_dorm'); apFoseadoZ(C, -6.9, 2.9, 14.92, -1, 'ap_dorm');
    // nogal en la pared del fondo y en la del oeste; la piedra queda solo en la de la chimenea
    for (const [a, b, y0] of [[9.085, 11.45, 0], [11.45, 12.55, 2.15], [12.55, 14.915, 0]]) apPanel(K, 'z', 2.915, a, b, y0, A, -1, 'ap_nogal', 1.2);
    for (const [a, b, y0] of [[-6.915, -6.15, 0], [-6.15, -5.05, 2.15], [-5.05, 2.915, 0]]) apPanel(K, 'x', 9.085, a, b, y0, A, 1, 'ap_nogal', 1.2);
    for (const z of [-3.9, -.5, 1.9]) K.c(9.096, 0, z, .016, A - .3, .022, APR.laton, false, 'metal'); for (const x of [10.9, 13.1]) K.c(x, 0, 2.904, .022, A - .3, .016, APR.laton, false, 'metal');
    // pared oeste: gran lienzo, consola flotante con luz debajo y piezas
    apCuadro(C, 9.09, 1.95, -2.2, 2.0, 1.3, Math.PI / 2, 10); K.c(9.29, .55, -2.2, .4, .14, 2.3, APR.marmol, false, 'ap_marmol'); K.c(9.29, .69, -2.2, .42, .02, 2.32, APR.laton, false, 'metal'); apBrillo(C, null, 9.3, .535, -2.2, .3, .012, 2.2, '#ffd9a0'); apFoco(C, 9.55, .5, -2.2, .5, '#ffcf94', null, 1.8); K.solido(9.29, -2.2, .42, 2.32, .75);
    K.torno(9.29, .71, -2.95, [[.07, 0], [.14, .1], [.11, .28], [.04, .38], [.055, .42]], APR.crema, 16, 'brillo'); K.bola(9.29, .82, -1.45, .11, .11, .11, APR.laton, 14, 'metal'); K.c(9.29, .71, -1.9, .24, .04, .34, '#24435a'); K.c(9.29, .75, -1.9, .22, .035, .3, APR.cuero);
    apCuadro(C, 10.2, 2.0, 2.905, 1.0, 1.35, Math.PI, 11);
    // cabecero de cuero a media altura de la estancia, con nogal detrás
    { const x = 12, z = -.5; K.c(x, 0, z + .14, 3.9, 1.85, .1, APR.nogal, false, 'ap_nogal'); K.c(x, 1.85, z + .14, 3.94, .04, .14, APR.laton, false, 'metal'); for (let i = 0; i < 6; i++) K.c(x - 1.375 + i * .55, .3, z + .04, .53, 1.3, .11, APR.cuero, false, 'ap_cuero'); K.solido(x, z + .1, 3.9, .2, 1.85);
      apPanel(K, 'z', z + .089, x - 1.95, x + 1.95, 0, 1.85, -1, 'ap_nogal', 1.2); apBrillo(C, 'ap_dorm', x, 1.895, z + .14, 3.8, .012, .04, '#ffd9a0'); apFoco(C, x, 1.9, z - .25, .8, '#ffd2a0', 'ap_dorm', 2.2);
      // por detrás: panelado y biblioteca baja con su luz, lámpara y piezas
      apPanel(K, 'z', z + .191, x - 1.95, x + 1.95, 0, 1.85, 1, 'ap_nogal', 1.2);
      for (const s of [-1.9, -.65, .65, 1.9]) K.c(x + s, 0, z + .34, .035, 1.32, .3, APR.laton, false, 'metal'); for (const y of [.08, .5, .9, 1.3]) K.c(x, y, z + .34, 3.84, .03, .3, APR.nogal2, false, 'ap_nogal');
      apBrillo(C, null, x, 1.284, z + .45, 3.7, .012, .02, '#ffd9a0'); apFoco(C, x, 1.25, z + .9, .8, '#ffd6a8', null, 2.2);
      { const r = seeded(512), tonos = ['#7a2a22', '#24435a', '#2f5a3c', '#8a6a2a', '#e4dccd', '#5a3324']; for (const [y, x0, x1] of [[.11, -1.84, -.75], [.53, -.55, .25], [.11, .75, 1.82], [.93, .8, 1.4]]) for (let q = x0; q < x1;) { const w = .04 + r() * .04; K.c(x + q + w / 2, y, z + .34, w - .005, .22 + r() * .12, .18, tonos[(r() * 6) | 0]); q += w; }
        K.torno(x - 1.3, .53, z + .34, [[.06, 0], [.12, .08], [.05, .24], [.07, .3]], APR.laton, 14, 'metal'); K.torno(x + 1.3, .53, z + .34, [[.08, 0], [.13, .07], [.12, .1]], APR.crema, 14, 'brillo'); K.bola(x, .22, z + .34, .12, .12, .12, APR.marmol, 14, 'brillo'); K.torno(x - .2, .93, z + .34, [[.05, 0], [.09, .12], [.03, .28], [.045, .32]], APR.crema, 14, 'brillo'); apLampara(C, x - 1.3, 1.33, z + .34, 'ap_dorm', 1.3); }
      K.solido(x, z + .34, 3.9, .3, 1.33);
      // la cama, con los pies hacia la plaza
      const cz = -1.73; K.c(x, .06, cz, 2.3, .28, 2.36, APR.nogal, false, 'ap_nogal'); apBrillo(C, null, x, .012, cz, 2.0, .03, 2.1, '#e8a860'); K.c(x, .34, cz, 2.16, .2, 2.24, '#f4f1ea'); K.c(x, .54, cz - .33, 2.2, .07, 1.6, APR.crema); K.c(x, .56, cz - .82, 2.24, .07, .55, APR.cuero); K.c(x, .4, cz - .33, 2.24, .16, 1.58, APR.crema); K.c(x, .545, cz + .52, 2.18, .03, .2, '#f9f7f2');
      for (const s of [-.55, .55]) { K.bola(x + s, .66, cz + .86, .42, .11, .2, '#f7f5f0', 12); K.bola(x + s, .68, cz + .66, .24, .1, .13, s < 0 ? APR.piedra : APR.laton, 10); } K.solido(x, cz, 2.3, 2.36, .6);
      for (const s of [-1.55, 1.55]) { K.c(x + s, .28, z - .2, .52, .22, .42, APR.nogal2, false, 'ap_nogal'); K.c(x + s, .385, z - .418, .2, .016, .012, APR.laton, false, 'metal'); apLampara(C, x + s, .5, z - .2, 'ap_dorm', 1.7); K.solido(x + s, z - .2, .52, .42, .5); }
      K.c(10.45, .5, -.75, .14, .02, .2, '#24435a'); K.cil(13.62, .5, -.82, .03, .03, .11, '#dfeef2', 10, 'ap_cristal');
      C.usa({ x: 10.35, z: -1.8, r: 1.1, rotulo: 'Dormir en la cama', run: () => { const tarde = S.time >= 16 && S.time < 19; dormir(C, x - .4, -1.7, Math.PI, .6, { luego: () => { if (tarde) apBarbara(C, 'Ha dormido desde las cinco de la tarde. Como un ministro.', 5); } }); } });
      C.usa({ x: 13.65, z: -1.8, r: 1.1, rotulo: 'Echarte un rato', run: () => tumbar(C, x + .4, -1.7, Math.PI, .6, { salir: 'Levantarse', cara: 'feliz', dice: 'Mil doscientos hilos. Se cuentan solos.' }) });
      // banqueta a los pies
      K.c(x, .36, -3.25, 1.6, .12, .44, APR.cuero, false, 'ap_cuero'); for (const s of [-.72, .72]) K.c(x + s, 0, -3.25, .05, .36, .4, APR.laton, false, 'metal'); K.solido(x, -3.25, 1.6, .44, .48);
      C.usa({ x, z: -3.8, r: .8, rotulo: 'Sentarte en la banqueta', run: () => sentar(C, x, -3.27, Math.PI, .48) }); }
    K.c(12, .006, -2.4, 3.8, .014, 3.6, '#8d8577'); K.c(12, .021, -2.4, 3.5, .002, 3.3, APR.crema);
    // rincón de la conversación tras el cabecero: butacas y mesita
    { for (const [x, a, s] of [[10.5, Math.PI / 2, 1], [13.5, -Math.PI / 2, -1]]) { const z = 1.2; K.c(x, .16, z, .74, .26, .74, APR.crema, false, 'ap_cuero'); K.c(x - s * .3, .42, z, .16, .52, .74, APR.crema, false, 'ap_cuero'); for (const q of [-.34, .34]) K.c(x, .42, z + q, .7, .2, .1, APR.crema, false, 'ap_cuero'); for (const p of [-.3, .3]) for (const q of [-.3, .3]) K.c(x + p, 0, z + q, .04, .16, .04, APR.laton, false, 'metal'); K.solido(x, z, .74, .76, .6); C.usa({ x: x + s * .75, z, r: .8, rotulo: 'Sentarte en la butaca', run: () => sentar(C, x + s * .04, z, a, .46) }); } K.cil(12, 0, 1.2, .2, .24, .03, APR.laton, 20, 'metal'); K.cil(12, .03, 1.2, .025, .025, .42, APR.laton, 8, 'metal'); K.cil(12, .45, 1.2, .34, .34, .035, APR.marmol, 24, 'brillo'); K.c(11.95, .486, 1.25, .26, .03, .2, '#8a3b2a'); K.solido(12, 1.2, .68, .68, .48); apCuadro(C, 14.915, 2.0, 1.1, 1.3, 1.5, -Math.PI / 2, 9); }
    // chimenea de mármol en la pared este, y encima el cuadro que es televisor
    { const x = 14.72, z = -4.3; K.c(x, 0, z, .38, .3, 2.2, APR.marmol, false, 'ap_marmol'); for (const s of [-.85, .85]) K.c(x, .3, z + s, .38, .75, .5, APR.marmol, false, 'ap_marmol'); K.c(x, 1.05, z, .38, .22, 2.2, APR.marmol, false, 'ap_marmol'); K.c(x - .02, 1.27, z, .46, .05, 2.3, APR.laton, false, 'metal'); K.c(14.89, .3, z, .03, .75, 1.2, '#0b0908'); for (let i = 0; i < 5; i++) K.g(x - .06, .3, z - .4 + i * .2, .09, .07, .3, .5 - i * .25, '#2b1a10'); K.solido(x, z, .4, 2.2, 1.3);
      C.apLumbreTex = canvasTex(256, 160, g => apLlamas(g, 0)); C.apLlamas = K.lamina(14.76, .68, z, 1.18, .72, -Math.PI / 2, C.apLumbreTex, { brilla: true, trans: true }); C.apLlamas.material.depthWrite = false; C.apLlamas.visible = false;
      apFoco(C, 14.2, .8, z, 2.6, '#ff8a3a', 'ap_chim', 4.5);
      C.usa({ x: 13.9, z: z + .5, r: .9, rotulo: () => C.apLumbre ? 'Apagar la chimenea' : 'Encender la chimenea', run: () => { apFuego(C, !C.apLumbre); Snd.soplo(.5, .1, 500); } });
      K.c(14.9, 1.62, z, .03, 1.08, 1.82, APR.laton, false, 'metal'); C.apLienzo = K.lamina(14.878, 2.16, z, 1.74, 1.0, -Math.PI / 2, K.tex('ap_arte8', 512, 294, (g, w, h) => apArte(g, w, h, 8)));
      C.apPantalla = canvasTex(512, 288, () => {}); C.apVideo = K.lamina(14.872, 2.16, z, 1.74, 1.0, -Math.PI / 2, C.apPantalla, { brilla: true }); C.apVideo.visible = false;
      C.usa({ x: 13.9, z: z - .7, r: .9, rotulo: () => C.apVideo.visible ? 'Volver al cuadro' : 'Encender el cuadro-tele', run: () => { const v = !C.apVideo.visible; C.apVideo.visible = v; C.apLienzo.visible = !v; if (v) { apTele(C, C.t); Snd.nota(523, .6, 'sine', .05); Snd.nota(659, .7, 'sine', .05, .25); } } }); }
    // cortinas motorizadas ante el ventanal de la plaza
    { const tela = new THREE.MeshLambertMaterial({ color: lin('#b9ac96') }), hojas = [[9.5, 1], [14.5, -1]].map(([x0, s]) => { const g = new THREE.Group(), b = new Batch(); for (let i = 0; i < 16; i++) b.box(s * (.08 + i * .157), 1.72, (i % 2) * .07, .165, 3.42, .045, i % 2 ? '#b9ac96' : '#a2957f'); g.add(new THREE.Mesh(b.geo(), C.OB.mats.liso)); g.position.set(x0, 0, -6.84); g.scale.x = .2; return K.suelto(12, -6.8, g); });
      K.c(12, 3.46, -6.8, 5.3, .08, .22, APR.laton, false, 'metal'); C.apCortinas = movil(C, k => { for (const g of hojas) g.scale.x = .2 + .8 * k; }, .7);
      C.usa({ x: 9.9, z: -6.2, r: .9, rotulo: () => C.apCortinas.quiere ? 'Abrir las cortinas' : 'Cerrar las cortinas', run: () => { C.apCortinas.alterna(); Snd.soplo(1.4, .04, 260); } });
      C.usa({ x: 12, z: -6.3, r: 1.1, si: () => C.apCortinas.k < .5, rotulo: 'Contemplar la plaza', run: () => asomar(C, 12, 1.68, -6.72, Math.PI, { atras: .35 }) }); }
  },
  alEntrar(C) { apFuego(C, false); },
  cada(dt, C) {
    for (const g of [C.apAgua, C.apBurbujas]) if (g.m.visible) g.mueve(dt);
    if (C.apLumbre && C.ve && C.ve.has(C.sala('dormitorio')) && (C.apLumbreT = (C.apLumbreT || 0) + dt) > .06) { C.apLumbreT = 0; apLlamas(C.apLumbreTex.image.getContext('2d'), C.t); C.apLumbreTex.needsUpdate = true; }
    if (C.apVideo.visible && C.ve && C.ve.has(C.sala('dormitorio')) && (C.apTeleT = (C.apTeleT || 0) + dt) > .12) { C.apTeleT = 0; apTele(C, C.t); }
  },
  alSalir(C) { C.apAgua.m.visible = C.apBurbujas.m.visible = false; },
});
