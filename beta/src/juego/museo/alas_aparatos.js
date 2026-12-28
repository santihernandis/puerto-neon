/* Aparatos del Taller de Restauración: lupa, microscopio, pigmentos, radiografía, caballetes, bastidores
   y la lámpara ultravioleta que saca a la luz un dibujo tapado. */
import { toast } from '../../nucleo/eventos.js';
import { P } from '../../nucleo/estado.js';
import { gfx, seeded } from '../../motor/gfx.js';
import { LS } from '../../motor/luz_sala.js';
import { Snd } from '../../motor/audio.js';
import { patMueble } from '../banco/patio_piezas.js';
import { OX_M } from './plano.js';
import { mbAnima, mbUso } from './alas_usos.js';
import { mbBusto } from './alas_peines.js';

const MB_METAL = '#b9bfc2', MB_NEGRO = '#22262a';

function mbLupa(K, x, z) {
  const M = patMueble(K, x, z, 0), P = 'metal';
  M.b(-.2, .84, .56, .12, .09, .12, MB_NEGRO, P, .02).tubo([[-.2, .92, .56], [-.3, 1.42, .48]], .016, '#e4e6e2', P, 1, 8).tubo([[-.3, 1.42, .48], [.05, 1.52, .22]], .016, '#e4e6e2', P, 1, 8).bola(-.3, 1.42, .48, .035, .035, .035, MB_NEGRO, P, 8);
  M.aro(.14, 1.45, .14, .15, .032, '#e4e6e2', P, { rx: Math.PI / 2 - .35 }, 22).aro(.14, 1.443, .14, .115, .007, '#dff4ff', 'luz', { rx: Math.PI / 2 - .35 }, 22).cil(.14, 1.444, .14, .118, .012, '#bfe6ff', 'mb_vidrio', 18, 1, { rx: -.35 });
  K.foco(x + .14, 1.5, z + .14, '#f2faff', 2.2, { al: 2.2 });
}
// microscopio estereoscópico en brazo articulado, con su pantalla
function mbMicroscopio(K, x, z) {
  const M = patMueble(K, x, z, 0), P = 'metal';
  for (const u of [-.8, .8]) for (const v of [-.3, .3]) M.b(u, 0, v, .06, .76, .06, '#5a6266', P, .01);
  M.b(0, .76, 0, 1.8, .05, .76, '#e4e6e2', 'liso', .012).b(.55, .5, 0, .5, .24, .6, '#8a9296', 'liso', .012);
  M.b(-.52, .81, -.1, .34, .05, .34, MB_NEGRO, P, .015).cil(-.62, .86, -.18, .025, .62, MB_METAL, P, 10).tubo([[-.62, 1.46, -.18], [-.45, 1.56, -.05], [-.2, 1.42, .08]], .022, MB_METAL, P, 10, 8).bola(-.62, 1.47, -.18, .042, .042, .042, MB_NEGRO, P, 8);
  M.b(-.2, 1.24, .08, .17, .15, .14, '#e4e6e2', 'liso', .035).cil(-.2, 1.13, .08, .045, .11, MB_NEGRO, P, 14, 1.2).aro(-.2, 1.135, .08, .052, .008, '#dff4ff', 'luz', { rx: Math.PI / 2 }, 14);
  for (const s of [-1, 1]) M.cil(-.2 + s * .042, 1.36, .12, .027, .13, MB_NEGRO, P, 10, 1.1, { rx: .65, rz: -s * .12 });
  for (const s of [-1, 1]) M.eje(-.2 + s * .1, 1.31, .08, .03, .035, '#8a9296', P, 12, { rz: Math.PI / 2 });
  M.b(-.2, .81, .08, .2, .025, .16, '#c9b084', 'mb_madera', .004);
  // pantalla con la estratigrafía de una muestra
  M.cil(.3, .81, -.2, .09, .015, MB_NEGRO, P, 12).c(.3, .82, -.22, .045, .2, .025, MB_NEGRO, P).b(.3, .96, -.2, .62, .4, .035, MB_NEGRO, 'liso', .01);
  K.tex('mb_estrato', 384, 240, (g, w, h) => {
    const r = seeded(91); g.fillStyle = '#0c0f10'; g.fillRect(0, 0, w, h);
    const capas = [['#d8cfb8', 150], ['#8a3a24', 118], ['#2f5a9a', 84], ['#e8e0c8', 70], ['#8a6a20', 48]];
    for (const [c, y] of capas) { g.fillStyle = c; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 16) g.lineTo(x, y + r() * 14 - 7); g.lineTo(w, h); g.fill(); }
    for (let i = 0; i < 1800; i++) { g.fillStyle = `rgba(${r() < .5 ? '0,0,0' : '255,240,220'},${r() * .35})`; g.fillRect(r() * w, 46 + r() * (h - 46), 2 + r() * 4, 2 + r() * 3); }
    g.fillStyle = '#9fe0c0'; g.font = '14px monospace'; g.fillText('MUESTRA 14 · ×200 · lapislázuli', 10, 22); g.fillRect(290, 222, 70, 3); g.fillText('50 µm', 298, 216);
  });
  K.lamina(x + .3, 1.165, z - .18, .58, .36, 0, K.tex('mb_estrato', 384, 240), { brilla: true });
  for (let i = 0; i < 4; i++) M.b(.05 + i * .02, .81 + i * .014, .22, .09, .012, .03, '#e8ecee', 'mb_vidrio', .002, { ry: .3 });
  M.solido(1.8, .76, .85);
  mbUso(x + .5, z + .9, 1.2, () => 'Mirar por el microscopio', () => { Snd.nota(900, .08, 'sine', .08); toast('Cinco capas: preparación, tierra roja, azul de lapislázuli, blanco de plomo y el barniz amarillo de un siglo después.', 6); });
}
// botes de pigmento con su etiqueta y el mueble de debajo
function mbPigmentos(K, m) {
  const nombres = [['Lapislázuli', '#1f3f9a'], ['Azurita', '#2f6aa8'], ['Bermellón', '#c23a1c'], ['Laca carmín', '#7a1830'], ['Ocre amarillo', '#c08a22'], ['Siena tostada', '#8a4420'], ['Sombra', '#4a3422'], ['Blanco de plomo', '#eee9da'], ['Negro de hueso', '#17140f'], ['Verdigrís', '#2f8a6a'], ['Malaquita', '#3f8a40'], ['Amarillo de estaño', '#e6c83a'], ['Esmalte', '#5a6ab0'], ['Tierra verde', '#6a7a4a'], ['Oropimente', '#e0a818'], ['Minio', '#d85a1c']];
  K.hojas('mb_botes', 4, 4, 128, 64, (g, i, w, h) => { const [n, c] = nombres[i]; g.fillStyle = '#efe8d4'; g.fillRect(0, 0, w, h); g.fillStyle = c; g.fillRect(0, 0, w, 14); g.strokeStyle = '#6a5a3a'; g.lineWidth = 2; g.strokeRect(1, 1, w - 2, h - 2); g.fillStyle = '#2a1c10'; g.textAlign = 'center'; g.font = 'italic 700 17px Georgia, serif'; g.fillText(n, w / 2, 40, w - 8); g.font = '10px monospace'; g.fillText('n.º ' + (101 + i * 7), w / 2, 56); });
  const M = m.M, u0 = -.9, N = 'mb_madera';
  // bajo mueble con cajones
  M.b(u0, 0, .29, 5.4, .86, .54, '#cfd3ce', 'liso', .012).b(u0, .86, .3, 5.5, .045, .6, '#4a4e50', 'liso', .01);
  for (let i = 0; i < 8; i++) for (let j = 0; j < 3; j++) { const u = u0 - 2.36 + i * .675; M.b(u, .1 + j * .25, .563, .65, .23, .012, '#dde0da', 'liso', .004).b(u, .25 + j * .25, .578, .18, .022, .016, MB_METAL, 'metal', .004); }
  M.solido(5.5, .6, .9, u0, .3);
  // tres baldas con escuadras
  for (const y of [1.35, 1.82, 2.29]) { M.b(u0, y, .14, 5.3, .035, .28, '#a8825a', N, .006); for (const s of [-1, -.33, .33, 1]) M.b(u0 + s * 2.55, y - .16, .03, .03, .16, .04, MB_METAL, 'metal', .002).c(u0 + s * 2.55, y - .09, .1, .02, .02, .22, MB_METAL, 'metal', { rx: -.7 }); }
  const seg = gfx.low ? 6 : 9;
  for (let j = 0; j < 3; j++) for (let i = 0; i < 17; i++) {
    const u = u0 - 2.45 + i * .306 + (j % 2) * .03, y = 1.385 + j * .47, k = (i * 5 + j * 7) % 16, col = nombres[k][1], h = .17 + ((i * 3 + j) % 4) * .022, q = .062 + ((i + j * 2) % 3) * .007;
    M.torno(u, y, .15, [[0, 0], [q, 0], [q, h * .76], [q * .55, h * .9], [q * .55, h]], col, 'liso', seg).cil(u, y + h, .15, q * .62, .032, (i + j) % 4 ? '#8a6a44' : MB_NEGRO, 'liso', seg);
    const [x, z] = m.pto(u, .15 + q + .003); K.hojaPared('mb_botes', k, x, y + h * .42, z, q * 1.7, q * .85, m.a);
  }
  // en la encimera: mortero, moleta, pinceles y una placa de mezclas
  M.torno(u0 - 1.9, .905, .3, [[0, 0], [.08, 0], [.13, .1], [.115, .11], [.07, .04], [0, .04]], '#e4e0d6', 'mb_piedra', 14).eje(u0 - 1.85, 1.02, .3, .022, .18, '#e4e0d6', 'mb_piedra', 8, { rz: -.6 });
  M.b(u0 - 1.0, .905, .32, .5, .018, .36, '#cfd8da', 'liso', .004); for (let i = 0; i < 12; i++) M.bola(u0 - 1.17 + (i % 4) * .11, .924, .23 + (i / 4 | 0) * .09, .03, .008, .025, nombres[(i * 3) % 16][1], 'liso', 8);
  for (const du of [.4, 1.5]) { M.torno(u0 + du, .905, .3, [[0, 0], [.06, 0], [.066, .15], [.058, .16]], '#8a5a3a', 'liso', 10); for (let i = 0; i < 9; i++) { const g = i * 2.4; M.cil(u0 + du + Math.sin(g) * .025, .95, .3 + Math.cos(g) * .025, .005, .24, '#3a2416', 'liso', 4, .7, { rx: Math.cos(g) * .26, rz: -Math.sin(g) * .26 }).bola(u0 + du + Math.sin(g) * .088, 1.195, .3 + Math.cos(g) * .088, .008, .028, .008, i % 3 ? '#c8a878' : '#3a2a20', 'liso', 5); } }
  M.b(u0 + 2.3, .905, .3, .34, .2, .28, '#c23a2a', 'liso', .02).luz(u0 + 2.3, 1.02, .444, .09, .035, .004, '#ffb040');
}
// negatoscopio con la radiografía: debajo de la escena hay otra persona
function mbRadiografia(K, m) {
  const M = m.M, u = -.1, y = 1.2;
  M.b(u, y - .05, .045, 1.44, 1.8, .08, '#d8dcda', 'liso', .02).b(u, y + 1.76, .06, 1.44, .06, .11, '#aab2b6', 'metal', .012);
  for (const s of [-.55, 0, .55]) M.b(u + s, y + 1.69, .095, .09, .05, .025, MB_METAL, 'metal', .006);
  M.b(u, 0, .27, 1.6, .9, .5, '#8a9296', 'liso', .014); for (let j = 0; j < 5; j++) M.b(u, .08 + j * .16, .525, 1.52, .14, .012, '#9aa2a6', 'liso', .004).b(u, .17 + j * .16, .54, .4, .018, .016, MB_METAL, 'metal', .003);
  M.solido(1.6, .52, .92, u, .27);
  const tex = K.tex('mb_radio', 384, 512, (g, w, h) => {
    const r = seeded(1895); g.fillStyle = '#10161a'; g.fillRect(0, 0, w, h);
    const luz = (x, y0, rx, ry, a, giro = 0) => { const d = g.createRadialGradient(x, y0, 0, x, y0, Math.max(rx, ry)); d.addColorStop(0, `rgba(214,228,232,${a})`); d.addColorStop(1, 'rgba(214,228,232,0)'); g.fillStyle = d; g.beginPath(); g.ellipse(x, y0, rx, ry, giro, 0, 7); g.fill(); };
    g.filter = 'blur(2px)';
    // la figura pintada y, a su lado, la que el pintor tapó
    luz(150, 140, 62, 76, .85); luz(150, 330, 110, 170, .55); luz(108, 290, 32, 110, .5, .5); luz(150, 128, 26, 14, .9);
    luz(272, 190, 40, 50, .42); luz(280, 350, 60, 120, .3); g.strokeStyle = 'rgba(214,228,232,.45)'; g.lineWidth = 9; g.beginPath(); g.moveTo(262, 260); g.quadraticCurveTo(210, 250, 180, 300); g.stroke();
    g.fillStyle = 'rgba(8,10,14,.75)'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(150 + s * 20, 138, 9, 6, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(272 + s * 13, 188, 6, 4, 0, 0, 7); g.fill(); }
    g.filter = 'none';
    for (let i = 0; i < 22; i++) { g.fillStyle = 'rgba(214,228,232,.3)'; g.fillRect(20 + i * 16, 8, 3, 3); g.fillRect(20 + i * 16, h - 12, 3, 3); }
    for (let y0 = 40; y0 < h; y0 += 78) { g.fillStyle = 'rgba(240,248,255,.55)'; g.beginPath(); g.arc(12, y0, 4, 0, 7); g.arc(w - 12, y0, 4, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(214,228,232,.16)'; g.lineWidth = 2; for (let x = 0; x < w; x += 7) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    for (let i = 0; i < 1200; i++) { g.fillStyle = `rgba(214,228,232,${r() * .14})`; g.fillRect(r() * w, r() * h, 2, 2); }
    g.fillStyle = '#d6e4e8'; g.font = '15px monospace'; g.fillText('RX 0274 · 40 kV', 24, h - 26);
  });
  const [x, z] = m.pto(u, .092), placa = K.lamina(x, y + .84, z, 1.26, 1.62, m.a, tex, { brilla: true });
  const [fx, fz] = m.pto(u, .6); K.foco(fx, 2.0, fz, '#cfe4f0', 2.2, { al: 2.6 });
  let on = true;
  const pon = v => { on = v; placa.material.color.setHex(v ? 0xffffff : 0x1a1f22); };
  const [ux, uz] = m.pto(u, 1.1);
  mbUso(ux, uz, 1.25, () => on ? 'Apagar el negatoscopio' : 'Encender el negatoscopio', () => {
    pon(!on); Snd.nota(on ? 420 : 220, .12, 'square', .05);
    if (on) toast('Rayos X: a la derecha del retrato hay una segunda persona que el pintor tapó. Tiene el brazo extendido, como pidiendo algo.', 6);
  });
  mbAnima(() => { }, () => pon(true));
}
// bastidor apoyado en la pared, visto por detrás
function mbBastidor(K, x, z, a, w, h) {
  const M = patMueble(K, x, z, a), N = 'mb_madera', C = '#c9a873', o = { rx: -.12 }, p = y => -y * .12;
  M.c(0, .02, p(h / 2) - .012, w - .04, h - .04, .006, '#b9a680', 'mb_tela', o);
  for (const y of [.02, h / 2 - .03, h - .06]) M.c(0, y, p(y), w, .06, .025, C, N, o);
  for (const s of [-1, 1]) M.c(s * (w / 2 - .03), .02, p(h / 2), .06, h - .04, .024, C, N, o);
  for (const s of [-1, 1]) for (const y of [.1, h - .1]) M.rombo(s * (w / 2 - .09), y, p(y) + .018, .035, .035, .012, '#a8875a', N);
}
function mbCaballete(K, x, z, a, del_reves) {
  const M = patMueble(K, x, z, a), N = 'mb_madera', C = '#7a5030';
  for (const s of [-1, 1]) M.b(s * .42, 0, .1, .07, 2.25, .06, C, N, .01, { rz: s * .08 }).b(s * .5, 0, .18, .12, .07, .7, C, N, .012);
  M.b(0, 0, .18, 1.0, .06, .09, C, N, .012).b(0, 0, -.22, .07, 2.15, .06, C, N, .01, { rx: .14 }).b(0, 2.12, .08, .5, .08, .1, C, N, .012).b(0, .72, .14, 1.05, .07, .14, '#6a4426', N, .012).b(0, 1.95, .12, .3, .09, .11, '#6a4426', N, .012);
  M.eje(0, .6, .17, .025, .22, MB_METAL, 'metal', 10, { rx: Math.PI / 2 }).aro(0, .6, .29, .07, .012, '#22262a', 'metal', undefined, 12);
  if (del_reves) { mbBastidor(K, x + Math.sin(a) * .15, z + Math.cos(a) * .15, a, .85, 1.1); M.b(.18, 1.45, .12, .2, .14, .004, '#efe9da', 'liso', .001); } else M.b(0, .79, .1, .86, 1.14, .035, '#c9a873', N, .006);
  M.solido(1.0, .7, 1.8);
}
// el cuadro del caballete bajo luz normal y bajo ultravioleta
function mbRetrato(g, w, h, uv) {
  const r = seeded(1656);
  g.save(); g.scale(w / 192, h / 224); mbBusto(g, 192, 224, seeded(31), 1); g.restore();
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${r() < .5 ? '0,0,0' : '255,240,210'},${r() * .13})`; g.fillRect(r() * w, r() * h, 2 + r() * 5, 1 + r() * 2); }
  if (!uv) return;
  g.globalCompositeOperation = 'multiply'; g.fillStyle = '#6a58d8'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'screen'; g.fillStyle = '#1c1466'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over';
  // repintes en manchas negras, el dibujo de debajo y el mensaje
  for (const [x, y, q] of [[262, 360, 30], [96, 90, 20], [310, 150, 16]]) { g.fillStyle = '#05030f'; g.beginPath(); for (let i = 0; i <= 12; i++) g.lineTo(x + Math.cos(i / 1.9) * q * (.6 + r() * .6), y + Math.sin(i / 1.9) * q * (.6 + r() * .6)); g.fill(); }
  g.strokeStyle = '#b8ffd8'; g.lineWidth = 2.5; g.shadowColor = '#6fffc0'; g.shadowBlur = 8;
  g.beginPath(); g.arc(300, 300, 34, 0, 7); g.moveTo(276, 276); g.quadraticCurveTo(250, 250, 258, 296); g.moveTo(324, 276); g.quadraticCurveTo(350, 250, 342, 296); g.moveTo(300, 334); g.quadraticCurveTo(300, 420, 340, 440); g.stroke();
  for (const s of [-1, 1]) { g.beginPath(); g.arc(300 + s * 12, 295, 4, 0, 7); g.stroke(); } g.beginPath(); g.arc(300, 318, 6, 0, 7); g.stroke();
  g.font = 'italic 700 25px Georgia, serif'; g.textAlign = 'center'; g.fillStyle = '#d8ffe8'; g.fillText('No miréis abajo', w / 2, 448); g.font = 'italic 19px Georgia, serif'; g.fillText('de la cámara redonda · 1819', w / 2, 476); g.shadowBlur = 0;
}
function mbUltravioleta(K, x, z, a) {
  const normal = K.tex('mb_retrato', 384, 512, (g, w, h) => mbRetrato(g, w, h, false)), sn = Math.sin(a), cs = Math.cos(a);
  const cuadro = K.lamina(x + sn * .122, 1.36, z + cs * .122, .8, 1.06, a, normal);
  const oculto = K.lamina(x + sn * .128, 1.36, z + cs * .128, .8, 1.06, a, K.tex('mb_retrato_uv', 384, 512, (g, w, h) => mbRetrato(g, w, h, true)), { brilla: true, trans: true });
  // lámpara de pie con dos tubos violeta
  const lx = x + sn * 1.05 - cs * .55, lz = z + cs * 1.05 + sn * .55, M = patMueble(K, lx, lz, a + Math.PI - .45);
  for (let i = 0; i < 3; i++) M.c(Math.sin(i * 2.09) * .17, 0, Math.cos(i * 2.09) * .17, .035, .035, .34, MB_NEGRO, 'metal', { ry: i * 2.09 });
  M.cil(0, .02, 0, .016, 1.45, MB_METAL, 'metal', 8).b(0, 1.42, .02, .54, .22, .09, MB_NEGRO, 'metal', .02); M.solido(.4, .4, 1.6);
  const g = new THREE.Group(); g.position.set(lx, 0, lz); g.rotation.y = a + Math.PI - .45; K.suelto(lx, lz, g);
  const apagado = new THREE.MeshLambertMaterial({ color: 0x3a2a5a }), violeta = new THREE.MeshBasicMaterial({ color: 0xa070ff, toneMapped: false }), tubos = [];
  for (const y of [1.48, 1.575]) { const t = new THREE.Mesh(new THREE.CylinderGeometry(.028, .028, .46, 10), apagado); t.rotation.z = Math.PI / 2; t.position.set(0, y, .075); g.add(t); tubos.push(t); }
  const cono = new THREE.Mesh(new THREE.ConeGeometry(.62, 1.15, 20, 1, true), new THREE.MeshBasicMaterial({ color: 0x6a30e0, transparent: true, opacity: .09, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
  cono.rotation.x = -Math.PI / 2; cono.position.set(0, 1.45, .66); g.add(cono);
  let on = false, k = 0;
  const pinta = () => { for (const t of tubos) t.material = on ? violeta : apagado; cono.visible = on; oculto.visible = k > .01; oculto.material.opacity = k; cuadro.visible = k < .99; };
  pinta();
  mbUso(lx - .25, lz + .55, 1.25, () => on ? 'Apagar la ultravioleta' : 'Encender la lámpara ultravioleta', () => {
    on = !on; Snd.nota(on ? 120 : 90, .5, 'sawtooth', .05); pinta();
    if (on) toast('Bajo la ultravioleta los repintes salen negros… y alguien dibujó un perro y escribió algo debajo de la pintura.', 6);
  });
  mbAnima(dt => { k += ((on ? 1 : 0) - k) * Math.min(1, dt * 2.5); pinta(); const x = P.x - OX_M; if (on && x < -5 && x > -15 && P.z < -24) LS.corte *= .22; }, () => { on = false; k = 0; pinta(); });
}

export { mbBastidor, mbCaballete, mbLupa, mbMicroscopio, mbPigmentos, mbRadiografia, mbUltravioleta };
