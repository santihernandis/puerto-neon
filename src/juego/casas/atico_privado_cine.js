/* Ático: cine de dos filas con escalón, proyector con su haz de polvo, palomitero y tres cortos propios dibujados en lienzo. */
import { P, S } from '../../nucleo/estado.js';
import { camera } from '../../motor/escena.js';
import { canvasTex } from '../../motor/gfx.js';
import { Snd } from '../../motor/audio.js';
import { enciendeGrupo, pieza } from './plano.js';
import { cosaMano, posar, sueltaCasa, toma } from './usos.js';
import { APR, apBarbara, apBrillo, apDisco, apDown, apFoco, apPanelTexto, apRect, apTexto } from './atico_privado_base.js';
const APR_DUR = 30, apMezcla = (a, b, k) => a + (b - a) * Math.max(0, Math.min(1, k));
function apCielo(g, c0, c1) { const d = g.createLinearGradient(0, 0, 0, 270); d.addColorStop(0, c0); d.addColorStop(1, c1); apRect(g, 0, 0, 480, 270, d); }
function apEstrellas(g, t, n) { for (let i = 0; i < n; i++) apDisco(g, (i * 97 + 13) % 480, (i * 53 + 7) % 170, .8 + .7 * Math.abs(Math.sin(t * 2 + i)), '#f4ecd2'); }
function apOlas(g, t, y, c) { for (let k = 0; k < 3; k++) { g.fillStyle = c[k]; g.beginPath(); g.moveTo(0, 270); for (let x = 0; x <= 480; x += 12) g.lineTo(x, y + k * 18 + Math.sin(x * .03 + t * (1.4 + k * .5) + k * 2) * (5 + k)); g.lineTo(480, 270); g.fill(); } }
function apOjos(g, x, y, t, r) { for (const s of [-1, 1]) { if ((t % 3.1) < .14) apRect(g, x + s * r - 3, y, 7, 2, '#15110d'); else { apDisco(g, x + s * r, y, 4, '#fff'); apDisco(g, x + s * r + 1, y + 1, 2.2, '#15110d'); } } }
// melodías: [segundo, nota (semitonos sobre do4), duración, onda]
const apMelodia = (notas, paso, onda, desde) => notas.map((n, i) => [desde + i * paso, n, paso * .9, onda]).filter(n => n[1] !== null);
const APR_PELIS = [
  { n: 'El farero y la luna', son: [...apMelodia([0, 4, 7, 4, 5, 9, 7, null, 2, 5, 9, 5, 7, 4, 0, null], .55, 'triangle', 2), ...apMelodia([12, 11, 9, 7, 9, 11, 12, null, 16, null, 19], .7, 'sine', 14), ...apMelodia([0, 7, 12, 16, 19, 24], .25, 'triangle', 26)],
    pinta(g, t) {
      apCielo(g, '#0c1230', '#2b3a6b'); apEstrellas(g, t, 46); const baja = apMezcla(52, 176, (t - 9) / 8), sube = apMezcla(0, 1, (t - 22) / 5), lx = apMezcla(390, 150, (t - 9) / 8), ly = apMezcla(baja, 52, sube), llx = apMezcla(lx, 390, sube);
      apDisco(g, llx, ly, 34, '#f3e7b0'); apDisco(g, llx - 12, ly - 8, 6, '#d9cc92'); apDisco(g, llx + 13, ly + 11, 4, '#d9cc92'); apOjos(g, llx, ly - 2, t, 10); g.strokeStyle = '#15110d'; g.lineWidth = 2; g.beginPath(); g.arc(llx, ly + 9, 7, t < 19 ? 3.5 : .2, t < 19 ? 5.9 : 2.9); g.stroke();
      apRect(g, 60, 110, 44, 120, '#e9e2d4'); for (const y of [130, 175]) apRect(g, 60, y, 44, 18, '#b0432f'); apRect(g, 54, 100, 56, 12, '#33231c'); apRect(g, 66, 72, 32, 28, '#ffe49a'); apRect(g, 60, 66, 44, 8, '#33231c');
      if (t < 9 || t > 27) { g.fillStyle = 'rgba(255,230,150,.18)'; const a = Math.sin(t * .9) * .5 - .2; g.beginPath(); g.moveTo(82, 86); g.lineTo(82 + Math.cos(a) * 420, 86 + Math.sin(a) * 420 - 40); g.lineTo(82 + Math.cos(a) * 420, 86 + Math.sin(a) * 420 + 40); g.fill(); }
      const fx = apMezcla(116, 126, t / 3); apRect(g, fx - 9, 190, 18, 34, '#d69a2d'); apDisco(g, fx, 180, 11, '#e8b890'); apRect(g, fx - 13, 168, 26, 7, '#d69a2d'); apOjos(g, fx, 179, t, 4);
      if (t > 9 && sube < .1) { g.strokeStyle = '#cfc2a0'; g.lineWidth = 2; g.beginPath(); g.moveTo(fx + 8, 195); g.quadraticCurveTo((fx + llx) / 2, Math.max(ly, 190) + 24, llx - 20, ly + 18); g.stroke(); }
      apOlas(g, t, 222, ['#1d4a63', '#173a52', '#102a3d']);
      return t < 2 ? 'EL FARERO Y LA LUNA' : t < 9 ? 'Cada noche, el farero le hacía señas.' : t < 17 ? 'Hasta que un día tiró de ella.' : t < 22 ? '—Sin mí, el mar no sabe subir.' : t < 27 ? 'Así que la devolvió. Con cuidado.' : 'FIN · ella aún le guiña';
    } },
  { n: 'La croqueta astronauta', son: [...apMelodia([0, 0, 7, 0, 5, 4, 2, 0, 0, 0, 7, 0, 10, 9, 7, 5], .3, 'square', 1), ...apMelodia([12, null, 7, null, 14, null, 9, null, 16, null, 12], .75, 'sine', 8), ...apMelodia([7, 9, 11, 12, 14, 16, 19, 24], .22, 'square', 19), ...apMelodia([0, 4, 7, 12, 7, 12], .4, 'triangle', 25)],
    pinta(g, t) {
      const croq = (x, y, a, e) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(e, e); g.fillStyle = '#c47f2e'; g.beginPath(); g.ellipse(0, 0, 40, 23, 0, 0, 7); g.fill(); for (let i = 0; i < 18; i++) apDisco(g, -30 + (i * 23) % 62, -13 + (i * 11) % 27, 2, i % 2 ? '#e3a74f' : '#8d561c'); apOjos(g, 8, -4, t, 9); g.strokeStyle = '#15110d'; g.lineWidth = 2; g.beginPath(); g.arc(8, 6, 6, .2, 2.9); g.stroke(); g.restore(); };
      if (t < 7) { apCielo(g, '#e8b36a', '#f4dcae'); apRect(g, 0, 210, 480, 60, '#7a4a2c'); g.fillStyle = '#44484e'; g.beginPath(); g.ellipse(240, 200, 150, 26, 0, 0, 7); g.fill(); apRect(g, 385, 192, 90, 14, '#2a2d31'); for (let i = 0; i < 14; i++) apDisco(g, 110 + i * 20, 196 - Math.abs(Math.sin(t * 6 + i)) * 14, 4, '#f7d774'); croq(240, t < 5 ? 186 - Math.abs(Math.sin(t * 3)) * 6 : 186 - (t - 5) ** 2 * 90, t > 5 ? (t - 5) * 3 : 0, 1.2); }
      else { apCielo(g, '#07060f', '#1c1338'); apEstrellas(g, t, 90); apDisco(g, apMezcla(560, 330, (t - 7) / 10), 110, 58, '#4f8ab5'); apDisco(g, apMezcla(545, 315, (t - 7) / 10), 92, 20, '#5f9a62'); g.strokeStyle = 'rgba(235,210,150,.7)'; g.lineWidth = 5; g.beginPath(); g.ellipse(apMezcla(560, 330, (t - 7) / 10), 110, 90, 20, -.3, 0, 7); g.stroke();
        const x = t < 18 ? 110 + Math.sin(t * .8) * 40 : apMezcla(110, 330, (t - 18) / 5), y = t < 18 ? 140 + Math.sin(t * 1.7) * 25 : apMezcla(140, 66, (t - 18) / 5); croq(x, y, Math.sin(t) * .5, t < 23 ? 1 : .7); g.strokeStyle = 'rgba(210,235,255,.85)'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 49 * (t < 23 ? 1 : .7), 0, 7); g.stroke();
        if (t > 23) { apRect(g, 362, 22, 3, 42, '#ddd'); apRect(g, 365, 22, 34, 20, '#c9502f'); apDisco(g, 382, 32, 6, '#f3e7b0'); } }
      return t < 2.5 ? 'LA CROQUETA ASTRONAUTA' : t < 7 ? 'Nadie creía en ella. La sartén, menos.' : t < 13 ? 'Pero rebotó más alto que ninguna.' : t < 18 ? 'Arriba hacía frío. Seguía crujiente.' : t < 23 ? 'Buscaba un sitio donde no la mojaran en salsa.' : t < 27 ? 'Y lo reclamó.' : 'FIN · bechamel para la humanidad';
    } },
  { n: 'El paraguas y el mar', son: [...apMelodia([7, null, 4, 7, 9, null, 7, null, 5, null, 2, 5, 7, null, 4, null], .5, 'sine', 1), ...apMelodia([-3, 0, 4, 9, 7, 4, 0, -3, 2, 5, 9, 14], .45, 'triangle', 11), ...apMelodia([0, 4, 7, 11, 12, null, 16, null, 19, 24], .5, 'sine', 22)],
    pinta(g, t) {
      const mar = t > 19; apCielo(g, mar ? '#f0a05a' : t > 11 ? '#8fb7d4' : '#525c70', mar ? '#f7d8a0' : t > 11 ? '#cfe0e6' : '#8b93a3');
      let x = 150, y = 165, abre = 1, giro = 0;
      if (t < 11) { for (let i = 0; i < 6; i++) apRect(g, i * 86 - 10, 70 + (i * 37) % 60, 74, 200, '#39404f'); for (let i = 0; i < 90; i++) apRect(g, (i * 61) % 480, (i * 47 + t * 260) % 270, 1.5, 10, 'rgba(210,225,255,.55)'); apRect(g, 0, 232, 480, 38, '#2a2f3a'); abre = t > 6 ? 1 : .25; x = 150; giro = t > 8 ? Math.sin(t * 9) * .2 : 0; }
      else if (!mar) { for (let i = 0; i < 5; i++) { const cx = (i * 130 + 600 - (t - 11) * 70) % 620 - 70; apDisco(g, cx, 60 + (i % 3) * 30, 22, '#fff'); apDisco(g, cx + 24, 66 + (i % 3) * 30, 17, '#fff'); } for (let i = 0; i < 12; i++) apRect(g, (i * 55 + 900 - (t - 11) * 130) % 640 - 80, 240 - (i % 4) * 14, 40, 60, i % 2 ? '#a4553a' : '#c99a62'); x = 220 + Math.sin(t) * 40; y = 130 + Math.sin(t * 2.2) * 22; giro = Math.sin(t * 1.7) * .4; }
      else { apDisco(g, 360, 150, 38, '#ffd27a'); apOlas(g, t, 170, ['#3f7f94', '#2f6a80', '#24546a']); apRect(g, 0, 238, 480, 32, '#e3c48a'); x = apMezcla(90, 180, (t - 19) / 4); y = 186 + Math.sin(t * 2) * 3; giro = t > 26 ? Math.PI - .25 : -.25; if (t > 26) x = apMezcla(180, 260, (t - 26) / 4); }
      g.save(); g.translate(x, y); g.rotate(giro); g.strokeStyle = '#3a2a1c'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, -30); g.lineTo(0, 40); g.arc(9, 40, 9, Math.PI, 0, true); g.stroke(); g.fillStyle = '#c8362f'; g.beginPath(); g.ellipse(0, -28, 24 + 40 * abre, 44 - 8 * abre, 0, Math.PI, 0); g.fill(); apOjos(g, 0, -48, t, 9); g.restore();
      return t < 2.5 ? 'EL PARAGUAS Y EL MAR' : t < 8 ? 'Conocía toda el agua, pero solo la que cae.' : t < 11 ? 'Una ráfaga preguntó: ¿te llevo?' : t < 19 ? 'Sobre tejados, ropa tendida y un señor enfadado.' : t < 26 ? 'El mar no caía. Estaba allí, quieto y enorme.' : 'FIN · hoy hace de barca';
    } },
];
function apFotograma(C, t) {
  const c = C.apCine, g = c.tex.image.getContext('2d'); g.save();
  if (c.peli) { const sub = c.peli.pinta(g, t); apRect(g, 0, 240, 480, 30, 'rgba(0,0,0,.62)'); apTexto(g, sub, 240, 255, t < 2.5 || t > 27 ? 20 : 16, '#fdf6e3', 'Georgia, serif', 466); if (t < .8) apRect(g, 0, 0, 480, 270, `rgba(0,0,0,${1 - t / .8})`); }
  else { apRect(g, 0, 0, 480, 270, '#191520'); g.strokeStyle = APR.laton; g.lineWidth = 3; g.strokeRect(16, 16, 448, 238); apTexto(g, 'CINE AZCONA', 240, 60, 40, '#e9cf8f'); apTexto(g, 'En cartel esta noche', 240, 98, 18, '#b9ad96'); APR_PELIS.forEach((p, i) => apTexto(g, p.n, 240, 138 + i * 34, 23, '#f2e9d6')); apTexto(g, 'Siéntese y elija. Entrada: gratis para el dueño.', 240, 238, 13, '#8f8577'); }
  g.restore(); c.tex.needsUpdate = true;
}
function apProyecta(C, peli) {
  const c = C.apCine; c.peli = peli; c.t = 0; c.n = 0; c.haz.visible = !!peli; enciendeGrupo(C, 'ap_cine', !peli); enciendeGrupo(C, 'ap_pant', !!peli); apFotograma(C, 0); if (peli) Snd.nota(520, .12, 'square', .05);
}
function apElige(C) {
  apPanelTexto('Cine Azcona', 'Tres cortos, medio minuto cada uno. Sin anuncios.', [...APR_PELIS.map(p => ['▶ ' + p.n, () => apProyecta(C, p)]), ...(C.apCine.peli ? [['Parar la película', () => apProyecta(C, null)]] : []), ['Levantarse de la butaca', () => sueltaCasa(C)]]);
}
function apButaca(C, x, z, y) {
  posar(C, { x, z, a: 0, y, pose: 'csSofa', accion: () => ({ label: C.apCine.peli ? 'Cambiar o parar' : 'Elegir película', run: () => apElige(C) }), cada: dt => { if (S.hp < 100) S.hp = Math.min(100, S.hp + dt * 2); }, fin: () => { if (C.apCine.peli) apProyecta(C, null); C.cam = null; } });
  C.cam = null;
}
pieza('casa3', {
  acabados: { cine: ['ap_moqueta', 'ap_moqueta', 1.6, '#4a2226', '#1d1719'] },
  carpinteria: { cine: [APR.laton, APR.cuero, APR.laton] },
  amuebla(K, C) {
    const A = C.alto, cx = -3;
    K.lote(cx, 9, 'ap_moqueta').floor(-6.92, .92, 5.48, 12.92, .006, 1.6, '#3b1a1e');
    for (const [x, z] of [[-5.8, 6.4], [-.2, 6.4], [-3, 8.6], [-5.8, 10.6], [-.2, 10.6]]) apDown(C, x, z, 8, '#ffd6a0', 'ap_cine', 7);
    // balizas del suelo y apliques: se quedan encendidas
    for (const z of [6, 7.5, 9, 10.5, 12]) for (const x of [-6.9, .9]) apBrillo(C, null, x, .06, z, .03, .05, .22, '#e0a050');
    for (const z of [6.8, 9.6, 12]) for (const x of [-6.9, .9]) { K.c(x, 1.9, z, .06, .5, .16, APR.laton, false, 'metal'); apBrillo(C, null, x + (x < 0 ? .045 : -.045), 1.95, z, .03, .4, .1, '#ffb866'); apFoco(C, x + (x < 0 ? .25 : -.25), 2.1, z, .55, '#ff9e50', null, 2.8); }
    // pantalla con marco, telones y tarima
    const tex = canvasTex(480, 270, () => {}); C.apCine = { tex, peli: null, t: 0, n: 0, q: 0 };
    K.c(cx, .72, 12.9, 5.45, 3.08, .05, '#08070a'); K.lamina(cx, 2.26, 12.855, 5.2, 2.92, Math.PI, tex, { brilla: true });
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) K.cil(cx + s * (2.86 + i * .17), 0, 12.78 - (i % 2) * .07, .11, .12, A - .35, i % 2 ? '#7c1f2a' : '#661722', 8);
    K.c(cx, A - .42, 12.74, 7.9, .42, .2, '#5a141e'); K.c(cx, A - .46, 12.65, 7.9, .05, .03, APR.laton, false, 'metal');
    K.c(cx, 0, 12.55, 7.5, .16, .7, APR.nogal, false, 'ap_nogal'); K.solido(cx, 12.55, 7.5, .7, .3); apBrillo(C, null, cx, .11, 12.19, 7.2, .02, .02, '#d99a4a');
    // butacas: fila delantera al suelo y fila trasera en escalón
    K.c(cx, 0, 7.6, 4.3, .25, 1.35, APR.nogal, false, 'ap_nogal'); K.solido(cx, 7.6, 4.3, 1.35, .7); apBrillo(C, null, cx, .2, 8.29, 4.2, .018, .012, '#e0a050');
    // acolchados de cantos redondos: un rectángulo romo extruido con bisel
    const romo = (x, y, z, w, h, d, r, col, k) => { const s = new THREE.Shape(), a = w / 2 - .025, b = h - .05, q = Math.min(r, a, b / 2); s.moveTo(-a + q, 0); s.lineTo(a - q, 0); s.quadraticCurveTo(a, 0, a, q); s.lineTo(a, b - q); s.quadraticCurveTo(a, b, a - q, b); s.lineTo(-a + q, b); s.quadraticCurveTo(-a, b, -a, b - q); s.lineTo(-a, q); s.quadraticCurveTo(-a, 0, -a + q, 0);
      const g = new THREE.ExtrudeGeometry(s, { depth: d - .05, bevelEnabled: true, bevelSize: .025, bevelThickness: .025, bevelSegments: 2, curveSegments: 4 }); g.translate(0, y + .025, -(d - .05) / 2); K.geo(x, z, g, col, k); };
    const butaca = (x, z, y) => { romo(x, y, z + .02, .64, .3, .64, .05, '#3a2117'); romo(x, y + .28, z + .07, .62, .17, .6, .08, APR.cuero); romo(x, y + .34, z - .34, .66, .68, .2, .2, APR.cuero); romo(x, y + .94, z - .31, .48, .27, .17, .13, '#6a3d2a');
      for (const s of [-.14, .14]) { K.c(x + s, y + .452, z + .08, .008, .006, .5, '#c9955f'); K.c(x + s, y + .46, z - .235, .008, .46, .006, '#c9955f'); K.c(x + s, y + .46, z - .445, .008, .46, .006, '#c9955f'); } K.c(x, y + .72, z - .236, .46, .008, .006, '#c9955f'); K.c(x, y + .72, z - .446, .46, .008, .006, '#c9955f');
      for (const s of [-1, 1]) { romo(x + s * .39, y, z, .14, .63, .74, .07, '#4a281b'); const q = new THREE.CylinderGeometry(.075, .075, .66, 10); q.rotateX(Math.PI / 2); q.translate(0, y + .61, 0); K.geo(x + s * .39, z, q, APR.cuero); K.cil(x + s * .39, y + .68, z + .26, .042, .042, .012, APR.laton, 12, 'metal'); } };
    [-4.45, -3.48, -2.52, -1.55].forEach((x, i) => { butaca(x, 9.4, 0); butaca(x, 7.6, .25); });
    K.solido(cx, 9.4, 4.0, .8, 1.0);
    C.usa({ x: -5.5, z: 9.4, r: 1.2, rotulo: 'Butaca de primera fila', run: () => apButaca(C, -3.48, 9.5, .45) });
    C.usa({ x: -5.5, z: 7.6, r: 1.2, rotulo: 'Butaca de arriba', run: () => apButaca(C, -2.52, 7.7, .7) });
    // palomitero junto a la puerta
    { const x = .35, z = 6.1; K.c(x, 0, z, .7, .9, .55, '#8c2029', true); K.c(x, .9, z, .72, .04, .57, APR.laton, false, 'metal'); K.c(x, .94, z, .66, .6, .5, '#f4ecd8', false, 'ap_cristal'); for (const s of [-1, 1]) for (const t of [-1, 1]) K.c(x + s * .33, .94, z + t * .25, .03, .6, .03, APR.laton, false, 'metal'); K.c(x, 1.54, z, .74, .18, .59, '#8c2029');
      for (let i = 0; i < 90; i++) { const r = K.r; K.bola(x - .27 + r() * .54, .96 + r() * r() * .24, z - .2 + r() * .4, .028, .024, .028, r() < .6 ? '#f7e7a6' : '#fff6da', 6); } K.cil(x, 1.34, z, .07, .1, .1, '#b8bcc2', 10, 'metal'); apBrillo(C, null, x, 1.5, z, .5, .02, .34, '#ffd489'); apFoco(C, x, 1.45, z + .4, .7, '#ffc870', null, 2.4);
      K.lamina(x, 1.63, z + .3, .62, .15, 0, K.tex('ap_palom', 256, 64, g => { apRect(g, 0, 0, 256, 64, '#f4ecd8'); apTexto(g, 'PALOMITAS', 128, 34, 38, '#8c2029'); }));
      C.usa({ x: x - .15, z: z + .8, r: 1, rotulo: 'Coger palomitas', run: () => toma(C, { pose: 'csCome', a: Math.PI, objeto: cosaMano([0, -.02, .04, .13, .17, .13, '#c5303a'], [0, .075, .04, .14, .05, .14, '#f7e7a6']), hp: 8, seg: 2.8, dice: 'Con extra de mantequilla. Invita la casa.' }) }); }
    // proyector en el techo, a la espalda, y el haz
    { const z = 6.0, y = A - .45; K.c(cx, y, z, .5, .22, .55, '#2a2a2e', false, 'metal'); K.c(cx, y + .22, z, .06, A - y - .22, .06, APR.laton, false, 'metal'); K.cil(cx, y - .002, z, .001, .001, .001, APR.laton, 4); apBrillo(C, null, cx, y + .05, z + .285, .12, .1, .02, '#bcd4ff');
      const q = new THREE.BufferGeometry(), a = [cx, y + .1, z + .3], e = [[cx - 2.6, 3.72, 12.82], [cx + 2.6, 3.72, 12.82], [cx + 2.6, .8, 12.82], [cx - 2.6, .8, 12.82]], v = [], col = []; for (let i = 0; i < 4; i++) { v.push(...a, ...e[i], ...e[(i + 1) % 4]); col.push(.5, .55, .7, 0, 0, 0, 0, 0, 0); } q.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); q.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      const haz = new THREE.Mesh(q, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: 2, opacity: .3 })); haz.visible = false; C.apCine.haz = K.suelto(cx, 9, haz); }
    apFoco(C, cx, 2.3, 11.6, 6, '#9db7ff', 'ap_pant', 8);
    // carteles
    APR_PELIS.forEach((p, i) => { const x = [-6.0, -4.9, -1.2][i], t = K.tex('ap_cartel' + i, 256, 360, g => { g.save(); g.translate(-112, 40); apRect(g, 112, -40, 256, 360, '#12101a'); p.pinta(g, [11, 15, 22][i]); g.restore(); apRect(g, 0, 0, 256, 40, '#12101a'); apRect(g, 0, 310, 256, 50, '#12101a'); apTexto(g, 'CINE AZCONA', 128, 21, 20, '#e9cf8f'); apTexto(g, p.n, 128, 335, 22, '#f2e9d6', 'Georgia, serif', 244); g.strokeStyle = APR.laton; g.lineWidth = 8; g.strokeRect(0, 0, 256, 360); }); K.lamina(i < 2 ? -6.915 : .915, 2.0, [8.2, 10.8, 8.9][i], .8, 1.12, i < 2 ? Math.PI / 2 : -Math.PI / 2, t); });
    apFotograma(C, 0);
  },
  alEntrar(C) { enciendeGrupo(C, 'ap_pant', false); },
  cada(dt, C) {
    const c = C.apCine, p = c.peli; if (!p) return; c.t += dt;
    // mientras estás en la butaca, la cámara se adelanta y mira la pantalla
    if (C.modo && C.modo.accion && !C.cam) C.cam = () => { const v = camera.aspect < 1; camera.near = .1; camera.position.set(C.ox - 3, v ? 2.7 : 2.05, v ? 6.9 : 9.75); camera.lookAt(C.ox - 3, v ? 2.3 : 2.15, 13); camera.updateProjectionMatrix(); P.mesh.visible = false; };
    while (c.n < p.son.length) { const [s, n, d, o] = p.son[c.n]; if (s > c.t) break; const f = 261.6 * Math.pow(2, n / 12); Snd.nota(f, d, o, o === 'square' ? .035 : .075); if (c.n % 3 === 0) Snd.nota(f / 4, d * 2, 'sine', .06); c.n++; }
    if ((c.q += dt) > 1 / 15) { c.q = 0; apFotograma(C, Math.min(c.t, APR_DUR)); c.haz.material.opacity = .24 + Math.random() * .14; }
    if (c.t > APR_DUR) { apProyecta(C, null); C.cam = null; P.mesh.visible = true; if (C.modo) apBarbara(C, 'Fin de la sesión. Ha llorado un poco. No lo anoto.'); }
  },
  alSalir(C) { if (C.apCine.peli) apProyecta(C, null); },
});
