/* Ático: gimnasio. Cinta, banco de pesas, saco y bicicleta que se usan de verdad; entrenar da fondo físico (blindaje, hasta 40). */
import { save, toast } from '../../nucleo/eventos.js';
import { S, T } from '../../nucleo/estado.js';
import { Batch, canvasTex } from '../../motor/gfx.js';
import { Snd } from '../../motor/audio.js';
import { POSES } from '../../personajes/gestos.js';
import { pieza } from './plano.js';
import { posar } from './usos.js';
import { APR, apBarbara, apBrillo, apDisco, apDown, apPanel, apRect, apTexto } from './atico_privado_base.js';
Object.assign(POSES, {
  apCorre: t => { const s = Math.sin(t * 8.5), c = Math.cos(t * 8.5); return { aR: [.75 * s - .1, .06], eR: [-1.5], aL: [-.75 * s - .1, -.06], eL: [-1.5], lL: -.75 * s - .15, lR: .75 * s - .15, kL: .25 + 1.15 * Math.max(0, c), kR: .25 + 1.15 * Math.max(0, -c), lean: .14, down: .03 + .03 * Math.abs(c) }; },
  apPress: t => { const k = .5 + .5 * Math.sin(t * 2.6); return { aR: [-1.55, .28 - .2 * k], eR: [-1.55 * (1 - k)], aL: [-1.55, -.28 + .2 * k], eL: [-1.55 * (1 - k)], lL: -.55, lR: -.55, kL: 1.5, kR: 1.5, down: 0 }; },
  apGolpe: t => { const s = Math.sin(t * 7), d = Math.max(0, s), i = Math.max(0, -s); return { aR: [-.9 - .65 * d, -.15], eR: [-1.9 + 1.8 * d], aL: [-.9 - .65 * i, .15], eL: [-1.9 + 1.8 * i], lL: -.25, lR: .22, kL: .3, kR: .2, tw: (d - i) * .8, lean: .1, down: .05 }; },
  apBici: t => { const s = Math.sin(t * 7); return { aR: [-.95, .12], eR: [-.45], aL: [-.95, -.12], eL: [-.45], lL: -1.1 + .42 * s, lR: -1.1 - .42 * s, kL: 1.25 + .5 * Math.cos(t * 7), kR: 1.25 - .5 * Math.cos(t * 7), down: .36, lean: .25, nod: -.1 }; },
});
// al terminar una serie entera: cuenta y sube el blindaje sin pasar de 40 (ni bajarlo si ya llevas más)
function apEntrena(C, puntos, que) {
  const d = C.datos(), antes = Math.round(S.armor); d.entrenos = (d.entrenos || 0) + 1; if (S.armor < 40) S.armor = Math.min(40, S.armor + puntos); save();
  const sube = Math.round(S.armor) - antes; toast(`${que}\nEntreno n.º ${d.entrenos}` + (sube > 0 ? ` · fondo físico +${sube}` : ' · fondo físico al máximo'), 4);
  if (d.entrenos % 4 === 0) apBarbara(C, 'Cuatro entrenos. A Leandro la cinta le servía de perchero.');
}
// una serie: la postura, el contador y lo que se mueve; si te bajas antes, no cuenta
function apSerie(C, o, dura, puntos, que) { let t = 0; posar(C, { dura, salir: 'Parar', cara: 'neutro', ...o, cada: (dt, s) => { t = s; if (o.cada) o.cada(dt, s); }, fin: () => { if (o.fin) o.fin(); if (t >= dura - .2) apEntrena(C, puntos, que); } }); }

function apRelojGym(C) {
  const r = C.apReloj, m = Math.floor(S.time * 60); if (r.min === m) return; r.min = m; const g = r.t.image.getContext('2d'); g.clearRect(0, 0, 256, 256); apDisco(g, 128, 128, 124, APR.laton); apDisco(g, 128, 128, 112, '#f4f1ea');
  for (let i = 0; i < 12; i++) { g.save(); g.translate(128, 128); g.rotate(i * Math.PI / 6); apRect(g, -3, -104, 6, i % 3 ? 14 : 26, '#17181b'); g.restore(); }
  for (const [a, l, w] of [[(S.time % 12) / 12, 58, 10], [S.time % 1, 90, 6]]) { g.save(); g.translate(128, 128); g.rotate(a * Math.PI * 2); apRect(g, -w / 2, -l, w, l + 12, '#17181b'); g.restore(); } apDisco(g, 128, 128, 9, '#8a2028'); r.t.needsUpdate = true;
}
pieza('casa3', {
  acabados: { gimnasio: ['ap_piedra', 'ap_moqueta', 1.5, '#c2bfba', '#d6d2c8'] },
  carpinteria: { gimnasio: [APR.laton, APR.nogal, APR.laton] },
  amuebla(K, C) {
    const A = C.alto, oscuro = '#232326';
    // suelo de caucho: se tiñe la moqueta con una tarima encima
    K.lote(-11, 9, 'ap_moqueta').floor(-14.92, -7.08, 5.48, 12.92, .006, 1.5, '#72737a');
    for (const x of [-13, -9.2]) for (const z of [7.2, 11]) apDown(C, x, z, 12, '#f4f6ff', null, 7);
    apDown(C, -11.1, 9.1, 10, '#f4f6ff', null, 7); apDown(C, -9, 9.1, 7, '#f4f6ff', null, 6); apDown(C, -13, 9.1, 7, '#f4f6ff', null, 6);
    // zonas pintadas en el caucho: cardio, peso libre y saco
    const zona = (x, z, w, d, col, tinta, rotulo, id) => { K.c(x, .008, z, w, .004, d, tinta); K.c(x, .012, z, w - .1, .003, d - .1, col); const t = K.tex('ap_zona' + id, 256, 64, g => apTexto(g, rotulo, 128, 34, 40, tinta, 'sans-serif', 240)), m = K.lamina(x, .017, z - d / 2 + .24, 1.1, .275, Math.PI, t, { trans: true, inc: -Math.PI / 2 }); return m; };
    zona(-13.2, 9.6, 2.0, 5.6, '#34454c', '#e9cf8f', 'CARDIO', 0); zona(-9.2, 10.6, 2.6, 3.4, '#4a3a34', '#e9cf8f', 'FUERZA', 1); zona(-8.55, 7.3, 1.9, 2.2, '#4c2f30', '#e4dccd', 'ASALTO', 2);
    // reloj de pared
    { const cara = canvasTex(256, 256, () => {}); C.apReloj = { t: cara, min: -1 }; K.lamina(-13.7, 2.75, 12.88, .72, .72, Math.PI, cara, { trans: true }); apRelojGym(C); }
    // esterillas, rollos, botellas, balones y toallas
    for (const [x, c] of [[-11.35, '#2f6f73'], [-10.5, '#8a3b4a']]) { K.c(x, .014, 7.9, .68, .014, 1.75, c); K.g(x, .03, 6.93, .68, .09, .09, 0, c); }
    for (const [x, c] of [[-11.9, '#c4703f'], [-11.65, '#2f6f73'], [-11.4, '#e4dccd']]) { const q = new THREE.CylinderGeometry(.085, .085, .66, 12); q.rotateX(Math.PI / 2); q.translate(0, .11, 0); K.geo(x, 12.4, q, c); }
    for (const [x, z, r, c] of [[-10.6, 12.45, .28, '#b9924c'], [-14.3, 6.1, .2, '#8a3b4a'], [-7.5, 12.4, .17, '#2f6f73']]) K.bola(x, r, z, r, r, r, c, 16, 'brillo');
    for (const [x, z, y] of [[-7.3, 6.0, 1.1], [-7.3, 6.55, 1.1], [-12.45, 10.6, 0], [-10.1, 10.0, 0]]) { K.cil(x, y, z, .045, .045, .2, '#cfe6ee', 10, 'brillo'); K.cil(x, y + .2, z, .022, .03, .045, APR.laton, 8, 'metal'); }
    K.c(-9.3, .462, 11.3, .36, .03, .22, '#e4dccd'); K.c(-13.55, 1.04, 11.65, .18, .2, .05, '#e4dccd');
    // paredes: espejo con barra al oeste, nogal al fondo
    // el espejo: un reflejo pintado de la sala, con los brillos del cristal
    const espejo = K.tex('ap_espejo', 1024, 420, g => { const grad = (y0, y1, c0, c1) => { const d = g.createLinearGradient(0, y0, 0, y1); d.addColorStop(0, c0); d.addColorStop(1, c1); apRect(g, 0, y0, 1024, y1 - y0, d); };
      grad(0, 70, '#f2f2ee', '#b9bcbc'); grad(70, 290, '#8d9093', '#6c6f74'); grad(290, 420, '#55565d', '#80828a'); for (let x = 30; x < 1024; x += 118) apRect(g, x, 70, 2, 220, 'rgba(30,32,36,.3)');
      for (const x of [150, 430, 720, 940]) { const d = g.createRadialGradient(x, 34, 3, x, 60, 130); d.addColorStop(0, 'rgba(255,250,235,.95)'); d.addColorStop(.25, 'rgba(255,245,220,.35)'); d.addColorStop(1, 'rgba(255,245,220,0)'); apRect(g, x - 130, 0, 260, 250, d); }
      for (let x = 620; x < 1000; x += 28) apRect(g, x, 76, 26, 216, x % 56 > 27 ? '#6b4630' : '#805539'); apRect(g, 90, 186, 9, 136, '#c9ced4'); apRect(g, 250, 186, 9, 136, '#c9ced4'); apRect(g, 56, 194, 240, 7, '#e3e7ea'); apDisco(g, 68, 198, 27, '#232428'); apDisco(g, 282, 198, 27, '#232428'); apDisco(g, 68, 198, 9, APR.laton); apDisco(g, 282, 198, 9, APR.laton); apRect(g, 115, 290, 130, 24, APR.cuero);
      apRect(g, 432, 0, 3, 130, '#3a3c40'); apRect(g, 416, 130, 36, 120, APR.cuero); apRect(g, 416, 160, 36, 9, APR.laton); apRect(g, 480, 330, 120, 40, '#2f6f73'); apDisco(g, 560, 265, 30, '#b9924c'); g.fillStyle = 'rgba(20,20,25,.22)'; for (const x of [170, 434, 800]) { g.beginPath(); g.ellipse(x, 345, 80, 13, 0, 0, 7); g.fill(); }
      for (const [x, w] of [[140, 60], [230, 16], [700, 90]]) { g.fillStyle = 'rgba(225,242,250,.14)'; g.beginPath(); g.moveTo(x, 420); g.lineTo(x + w, 420); g.lineTo(x + w + 150, 0); g.lineTo(x + 150, 0); g.fill(); } });
    K.lamina(-14.912, 1.56, 9.2, 7.2, 2.88, Math.PI / 2, espejo); for (let z = 5.6; z <= 12.81; z += 2.4) K.c(-14.9, .12, z, .025, 2.9, .025, '#c9d8dd', false, 'metal');
    K.c(-14.9, 3.0, 9.2, .03, .06, 7.25, APR.laton, false, 'metal'); K.c(-14.74, 1.02, 9.2, .045, .045, 6.6, APR.nogal2, false, 'ap_nogal'); for (const z of [6.2, 8.2, 10.2, 12.2]) K.c(-14.83, 1.01, z, .18, .025, .025, APR.laton, false, 'metal');
    apPanel(K, 'z', 12.915, -14.9, -7.1, 0, 3.6, -1, 'ap_nogal', 1.2); apBrillo(C, null, -11, 3.62, 12.88, 7.6, .03, .03, '#ffd9a0');
    K.lamina(-11, 2.75, 12.89, 3.6, .6, Math.PI, K.tex('ap_lema', 768, 128, g => { apTexto(g, 'MAÑANA TAMBIÉN', 384, 66, 74, '#e9cf8f', 'Georgia, serif', 740); }), { trans: true });
    // cinta de correr, mirando al fondo
    { const x = -13.1, z = 11.1;
      K.c(x, 0, z, .86, .16, 2.0, oscuro, false, 'metal'); K.solido(x, z, .86, 2.0, .2); for (const s of [-1, 1]) { K.c(x + s * .4, .16, z, .08, .05, 2.0, '#9aa0a6', false, 'metal'); K.c(x + s * .4, .16, z + .85, .06, 1.1, .07, '#9aa0a6', false, 'metal'); K.c(x + s * .4, 1.02, z + .55, .05, .05, .7, oscuro); }
      K.c(x, 1.24, z + .85, .9, .06, .1, oscuro); K.g(x, 1.3, z + .86, .56, .32, .05, 0, '#111316');
      const banda = canvasTex(64, 256, g => { apRect(g, 0, 0, 64, 256, '#17181a'); for (let y = 0; y < 256; y += 32) apRect(g, 0, y, 64, 3, '#3a3d41'); }), m = new THREE.Mesh(new THREE.PlaneGeometry(.66, 1.85), new THREE.MeshLambertMaterial({ map: banda })); m.rotation.x = -Math.PI / 2; m.position.set(x, .164, z); K.suelto(x, z, m); banda.wrapT = THREE.RepeatWrapping;
      const pant = canvasTex(256, 140, g => { apRect(g, 0, 0, 256, 140, '#061310'); apTexto(g, 'LISTA', 128, 70, 46, '#6fe0b0', 'monospace'); }); K.lamina(x, 1.46, z + .83, .52, .29, Math.PI, pant, { brilla: true });
      const pinta = (s, v) => { const g = pant.image.getContext('2d'); apRect(g, 0, 0, 256, 140, '#061310'); apTexto(g, s ? `${Math.floor(s)} s` : 'LISTA', 128, 45, 40, '#6fe0b0', 'monospace'); if (s) apTexto(g, `${v.toFixed(1)} km/h`, 128, 100, 32, '#e9cf8f', 'monospace'); pant.needsUpdate = true; };
      C.usa({ x: x + .95, z: z - .3, r: 1.1, rotulo: 'Correr en la cinta', run: () => { let n = 0; apSerie(C, { x, z, a: 0, pose: 'apCorre', y: .59, cada: (dt, t) => { banda.offset.y += dt * Math.min(3, .6 + t * .5); if ((n += dt) > .25) { n = 0; pinta(t, Math.min(12, 5 + t)); Snd.soplo(.07, .04, 500); } }, fin: () => pinta(0) }, 9, 8, 'Carrera terminada'); } }); }
    // banco de pesas con la barra que sube y baja
    { const x = -9.3, z = 10.7, barra = new THREE.Group(), mt = C.OB.mats.metal;
      K.c(x, .34, z, .42, .12, 1.45, APR.cuero, false, 'ap_cuero'); for (const s of [-.55, .55]) K.c(x, 0, z + s, .34, .34, .08, oscuro, false, 'metal'); K.solido(x, z, .5, 1.45, .46);
      for (const s of [-1, 1]) { K.c(x + s * .46, 0, z + .5, .07, 1.0, .07, '#9aa0a6', false, 'metal'); K.c(x + s * .46, 0, z + .5, .1, .05, .5, oscuro); K.solido(x + s * .46, z + .5, .1, .2, 1.0); }
      const b = new Batch(); b.cyl(0, 0, 0, .016, .016, 1.7, '#d9dde2', 8, 'x'); for (const s of [-1, 1]) { b.cyl(s * .66, 0, 0, .2, .2, .07, '#1a1a1d', 18, 'x'); b.cyl(s * .74, 0, 0, .15, .15, .06, APR.laton, 18, 'x'); b.cyl(s * .8, 0, 0, .03, .03, .06, '#d9dde2', 8, 'x'); }
      const m = new THREE.Mesh(b.geo(), mt); barra.add(m); barra.position.set(x, 1.04, z + .5); K.suelto(x, z, barra);
      C.usa({ x: x + .95, z, r: 1.1, rotulo: 'Levantar la barra', run: () => apSerie(C, { x, z, a: Math.PI, tumbado: .44, pose: 'apPress', cara: 'cansado', cada: () => { barra.position.set(x, .84 + .35 * (.5 + .5 * Math.sin(T * 2.6)), z + .53); }, fin: () => { barra.position.set(x, 1.04, z + .5); Snd.nota(180, .2, 'square', .06); } }, 8, 8, 'Serie de banca') }); }
    // saco colgado del techo
    { const x = -8.3, z = 7.3, pivote = new THREE.Group(), b = new Batch(); b.cyl(0, -.9, 0, .008, .008, 1.8, '#9aa0a6', 5).cyl(0, -1.86, 0, .04, .2, .12, '#2b1b14', 16).cyl(0, -2.4, 0, .21, .21, .96, APR.cuero, 18).cyl(0, -2.94, 0, .2, .12, .12, '#2b1b14', 16).cyl(0, -2.15, 0, .214, .214, .09, APR.laton, 18).cyl(0, -2.65, 0, .214, .214, .09, APR.laton, 18);
      pivote.add(new THREE.Mesh(b.geo(), C.OB.mats.liso)); pivote.position.set(x, A, z); K.suelto(x, z, pivote); K.cil(x, A - .06, z, .1, .1, .06, oscuro, 12); K.solido(x, z, .44, .44, 1.9); C.apSaco = { m: pivote, v: 0, a: 0 };
      C.usa({ x, z: z + .9, r: 1.1, rotulo: 'Pegar al saco', run: () => { let n = 0; apSerie(C, { x: x - .66, z, a: Math.PI / 2, pose: 'apGolpe', cada: (dt, t) => { if ((n += dt) > .449) { n = 0; C.apSaco.v += .65; Snd.soplo(.09, .12, 380); Snd.nota(90, .08, 'sine', .14, 0, 60); } } }, 8, 6, 'Asalto terminado'); } }); }
    // bicicleta estática
    { const x = -13.4, z = 7.2; K.c(x, 0, z, .16, .1, 1.1, oscuro, false, 'metal'); for (const s of [-.5, .5]) K.c(x, 0, z + s, .5, .06, .1, oscuro, false, 'metal'); K.geo(x, z + .36, (() => { const q = new THREE.CylinderGeometry(.26, .26, .09, 20); q.rotateZ(Math.PI / 2); q.translate(0, .36, 0); return q; })(), APR.laton, 'metal');
      K.c(x, .1, z - .28, .07, .48, .07, '#9aa0a6', false, 'metal'); K.c(x, .56, z - .28, .24, .07, .3, APR.cuero); K.c(x, .1, z + .4, .07, .98, .07, '#9aa0a6', false, 'metal'); K.c(x, 1.08, z + .36, .46, .04, .05, oscuro); K.solido(x, z, .5, 1.2, .9);
      C.usa({ x: x + .9, z, r: 1, rotulo: 'Pedalear en la bici', run: () => { let n = 0; apSerie(C, { x, z: z - .26, a: 0, pose: 'apBici', y: .66, cada: dt => { if ((n += dt) > .45) { n = 0; Snd.soplo(.12, .03, 900); } } }, 8, 6, 'Etapa ciclista completada'); } }); }
    // mancuernas, toallas y agua contra la pared de la puerta
    { const x = -7.4, z = 10.0; for (const y of [.35, .75, 1.15]) { K.c(x, y, z, .5, .04, 2.4, oscuro, false, 'metal'); for (let i = 0; i < 6; i++) { const zz = z - 1 + i * .4, r = .05 + i * .008; K.c(x, y + .04 + r * .7, zz, .3, .03, .03, '#cfd3d8', false, 'metal'); for (const s of [-1, 1]) K.g(x + s * .14, y + .04, zz, .08, r * 2, r * 2, 0, i % 2 ? '#54575e' : '#8a8f98'); } } for (const s of [-1.22, 1.22]) K.c(x, 0, z + s, .5, 1.3, .05, oscuro, false, 'metal'); K.solido(x, z, .55, 2.5, 1.3); }
    K.c(-7.3, 0, 6.3, .36, 1.1, .7, APR.nogal, true, 'ap_nogal'); for (let i = 0; i < 4; i++) for (const s of [-.17, .17]) { const q = new THREE.CylinderGeometry(.065, .065, .26, 10); q.rotateZ(Math.PI / 2); q.translate(0, 1.165 + 0, 0); if (i < 2) K.geo(-7.3, 6.3 + s + i * .14 - .07, q, APR.crema); }
    for (const z of [6.1, 6.3, 6.5]) K.cil(-7.3, .66, z, .001, .001, .001, APR.crema, 4);
    C.usa({ x: -8.1, z: 6.3, r: .9, rotulo: 'Coger una toalla', run: () => { toast('Huele a suavizante caro.'); S.hp = Math.min(100, S.hp + 3); Snd.soplo(.3, .06, 1500); } });
    K.c(-10.6, .012, 8.4, .7, .012, 1.7, '#243a40');
  },
  cada(dt, C) { apRelojGym(C); const s = C.apSaco; s.v -= (s.a * 14 + s.v * 1.1) * dt; s.a += s.v * dt; s.m.rotation.z = -s.a * .35; },
});
