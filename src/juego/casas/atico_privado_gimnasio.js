/* Ático: gimnasio. Cinta, banco de pesas, saco y bicicleta que se usan de verdad; entrenar da fondo físico (blindaje, hasta 40). */
import { save, toast } from '../../nucleo/eventos.js';
import { S, T } from '../../nucleo/estado.js';
import { Batch, canvasTex } from '../../motor/gfx.js';
import { animatePerson } from '../../personajes/persona.js';
import { Snd } from '../../motor/audio.js';
import { POSES } from '../../personajes/gestos.js';
import { pieza } from './plano.js';
import { posar } from './usos.js';
import { APR, apBarbara, apBrillo, apDisco, apDown, apPanel, apRect, apTexto } from './atico_privado_base.js';
Object.assign(POSES, {
  apCorre: () => ({}),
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

pieza('casa3', {
  acabados: { gimnasio: ['ap_piedra', 'ap_moqueta', 1.5, '#8d8a88', '#c9c4ba'] },
  carpinteria: { gimnasio: [APR.laton, APR.nogal, APR.laton] },
  amuebla(K, C) {
    const A = C.alto, oscuro = '#232326';
    // suelo de caucho: se tiñe la moqueta con una tarima encima
    K.lote(-11, 9, 'ap_moqueta').floor(-14.92, -7.08, 5.48, 12.92, .006, 1.5, '#3a3a3e');
    for (const x of [-13, -9.2]) for (const z of [7.2, 11]) apDown(C, x, z, 9, '#f1f4ff', null, 7);
    apDown(C, -11.1, 9.1, 7, '#f1f4ff', null, 7);
    // paredes: espejo con barra al oeste, nogal al fondo
    // el espejo: un reflejo pintado de la sala, con los brillos del cristal
    const espejo = K.tex('ap_espejo', 1024, 420, g => { apRect(g, 0, 0, 1024, 420, '#3d4248'); apRect(g, 0, 0, 1024, 62, '#8b9096'); apRect(g, 0, 300, 1024, 120, '#202226'); for (let x = 40; x < 1024; x += 128) apRect(g, x, 62, 2, 238, '#2c2f34'); for (const x of [180, 520, 850]) { apDisco(g, x, 30, 9, '#fff6da'); apDisco(g, x, 30, 22, 'rgba(255,246,218,.25)'); }
      for (let x = 610; x < 1000; x += 30) apRect(g, x, 68, 27, 240, x % 60 > 29 ? '#5b3a29' : '#6b4630'); apRect(g, 90, 190, 9, 130, '#9aa0a6'); apRect(g, 250, 190, 9, 130, '#9aa0a6'); apRect(g, 60, 196, 230, 6, '#c9ced4'); apDisco(g, 68, 199, 26, '#17181b'); apDisco(g, 282, 199, 26, '#17181b'); apRect(g, 120, 292, 120, 22, '#5a3324'); apRect(g, 420, 20, 3, 120, '#c9ced4'); apRect(g, 404, 140, 36, 110, '#5a3324'); apRect(g, 404, 170, 36, 8, APR.laton);
      for (const [x, w] of [[140, 60], [230, 18], [700, 90]]) { g.fillStyle = 'rgba(220,240,250,.13)'; g.beginPath(); g.moveTo(x, 420); g.lineTo(x + w, 420); g.lineTo(x + w + 150, 0); g.lineTo(x + 150, 0); g.fill(); } });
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
      C.usa({ x: x + .95, z: z - .3, r: 1.1, rotulo: 'Correr en la cinta', run: () => { let n = 0; apSerie(C, { x, z, a: 0, pose: 'apCorre', y: .59, cada: (dt, t) => { banda.offset.y += dt * Math.min(3, .6 + t * .5); if ((n += dt) > .25) { n = 0; pinta(t, Math.min(12, 5 + t)); Snd.soplo(.07, .04, 500); } }, fin: () => pinta(0), cuerpo: (q, t) => animatePerson(q, t, 5, false) }, 9, 8, 'Carrera terminada'); } }); }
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
  cada(dt, C) { const s = C.apSaco; s.v -= (s.a * 14 + s.v * 1.1) * dt; s.a += s.v * dt; s.m.rotation.z = -s.a * .35; },
});
