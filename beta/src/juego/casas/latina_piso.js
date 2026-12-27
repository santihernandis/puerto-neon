/* Segundo en La Latina (casa2): acabados y lo que sorprende — la hornacina del violín, las notas de Valentina, doña Amparo, la guitarra de los tejados y el sol.
   El sol que entra por el balcón lo pone el motor (solPor en contenido/casas.js). Habitaciones: latina_piso_salon/cocina/alcoba. */
import { save, toast } from '../../nucleo/eventos.js';
import { P, S } from '../../nucleo/estado.js';
import { bx, canvasTex, lin } from '../../motor/gfx.js';
import { Snd } from '../../motor/audio.js';
import { pieza } from './plano.js';
import { cosaMano, despide, invita, movil, posar, toma } from './usos.js';
import { LTP, LTP_NOTAS, ltMateriales, ltpC, ltpFunde, ltpNota, ltpR, ltpT, ltpViolin } from './latina_piso_base.js';
import { ltpDisco, ltpSalonPaso } from './latina_piso_salon.js';
const LTP_AMPARO = { croquetas: ['—¡Hijo, que he hecho croquetas de más! Van en la mesa.', '—Las de cocido. No me devuelvas el plato con excusas.', '—Comes poco. Se te nota en el balcón.'], queja: ['—¡Ese tocadiscos! Que mi canario ya se sabe el bolero.', '—Muy bonito el disco, pero son las que son.', '—O lo baja usted o me subo a bailar, y no le conviene.'] };
/* ---------- zócalos y molduras ---------- */
function ltpObra(K, C) {
  for (const s of C.salas) {
    if (s.aire) continue;
    for (const [eje, c, a, b, d] of [['z', s.z0, s.x0, s.x1, 1], ['z', s.z1, s.x0, s.x1, -1], ['x', s.x0, s.z0, s.z1, 1], ['x', s.x1, s.z0, s.z1, -1]]) {
      const tira = (u0, u1, y, h, g, col) => { if (u1 - u0 < .03) return; const m = (u0 + u1) / 2, v = c + d * (.08 + g / 2); if (eje === 'z') K.c(m, y, v, u1 - u0, h, g, col); else K.c(v, y, m, g, h, u1 - u0, col); };
      tira(a + .08, b - .08, C.alto - .07, .07, .05, '#f4efe4'); tira(a + .08, b - .08, C.alto - .14, .025, .025, '#f4efe4');
      let u = a + .08; for (const h of s.hs.filter(h => h.eje === eje && Math.abs(h.c - c) < .01 && !h.y0).sort((p, q) => p.u - q.u)) { tira(u, h.u - h.w / 2 - .05, 0, .11, .018, '#efe9dc'); u = h.u + h.w / 2 + .05; } tira(u, b - .08, 0, .11, .018, '#efe9dc');
    }
  }
}
/* ---------- la pared hueca ---------- */
function ltpHornacina(K, C) {
  const x = 1.22, y = 1.55, PI = LTP.PI, f = '#4a2a18';
  // nicho forrado de terciopelo, con su estante
  K.c(x, y - .34, .612, .52, .68, .008, '#5a1620'); for (const s of [-1, 1]) K.c(x + s * .27, y - .36, .575, .03, .72, .08, f, false, 'lt_veta'); for (const s of [-.36, .33]) K.c(x, y + s, .575, .57, .03, .08, f, false, 'lt_veta');
  K.luz(x, y + .31, .57, .4, .008, .02, '#ffdf9a');
  // el violín va sin sombreado: dentro del nicho, con la luz de la sala no se veía
  const v = new THREE.Group(), pieza_ = {}, mats = {}, mat = c => mats[c] || (mats[c] = new THREE.MeshBasicMaterial({ color: lin(c) })), barniz = mat('#b4561a'), negro = mat('#17120f');
  const bola = (X, Y, sx, sy, sz, m, g) => { const b = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), m); b.scale.set(sx, sy, sz); b.position.set(X, Y, 0); (g || v).add(b); };
  bola(0, -.13, .11, .1, .032, barniz); bola(-.02, -.11, .05, .06, .034, mat('#d9772c')); bola(0, .035, .085, .075, .03, barniz); bola(0, -.05, .065, .08, .028, barniz); bx(v, 0, .17, -.005, .034, .17, .022, mat('#8a4418')); bx(v, 0, .12, -.022, .028, .2, .008, negro); bola(0, .27, .024, .028, .02, barniz); bx(v, 0, -.185, -.036, .035, .05, .008, negro); for (const s of [-1, 1]) { bx(v, s * .048, -.075, -.031, .006, .06, .002, negro); for (const Y of [.232, .252]) bx(v, s * .03, Y, -.005, .022, .009, .009, negro); }
  const gr = () => { const g = new THREE.Group(); v.add(g); return g; };
  pieza_.puente = gr(); bx(pieza_.puente, 0, -.115, -.045, .055, .024, .01, mat('#e6cf9a'));
  pieza_.cuerdas = gr(); for (let i = 0; i < 4; i++) bx(pieza_.cuerdas, -.012 + i * .008, .035, -.052, .0022, .43, .002, mat('#e8e4d8'));
  pieza_.clavija = gr(); for (const s of [-1, 1]) { bx(pieza_.clavija, s * .043, .242, -.006, .012, .02, .016, mat('#d9b45c')); }
  v.position.set(x, y - .01, .555); v.scale.setScalar(1.05); for (const n in pieza_) ltpFunde(pieza_[n]); K.suelto(x, .5, ltpFunde(v));
  // el cuadro, con bisagra a un lado
  const piv = new THREE.Group(), cuadro = new THREE.Group(); piv.position.set(x + .33, y, .525); cuadro.position.x = -.33;
  bx(cuadro, 0, 0, .0, .66, .84, .028, mat('#c9a24a'));
  const tex = canvasTex(256, 320, g => { ltpR(g, 0, 0, 256, 320, '#eadfc8'); ltpC(g, 96, 120, 70, '#1f4a57'); g.fillStyle = '#b4573a'; g.beginPath(); g.moveTo(40, 270); g.lineTo(150, 90); g.lineTo(225, 270); g.fill(); ltpR(g, 150, 40, 62, 120, '#d9a441'); ltpC(g, 180, 210, 36, '#23211f'); g.strokeStyle = '#23211f'; g.lineWidth = 3; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(20, 196 + i * 9); g.bezierCurveTo(90, 160 + i * 9, 160, 250 + i * 9, 240, 190 + i * 9); g.stroke(); } ltpC(g, 70, 228, 9, '#23211f', 7); ltpR(g, 77, 184, 3, 44, '#23211f'); ltpT(g, 'V. O. — «Sostenido»', 128, 300, 17, '#4a3a28', 220, 'italic'); });
  const lienzo = new THREE.Mesh(new THREE.PlaneGeometry(.58, .76), new THREE.MeshLambertMaterial({ map: tex })); lienzo.rotation.y = PI; lienzo.position.z = -.016; cuadro.add(lienzo); piv.add(cuadro); K.suelto(x, .5, piv);
  const h = C.k.horn = { piv, cuadro, piezas: pieza_, violin: v, tuerce: 0, abre: null }; h.abre = movil(C, k => { piv.rotation.y = -k * 1.85; v.visible = k > .02; }, 1.2);
  C.k.violin = () => { const d = ltpViolin(C); for (const n in pieza_) pieza_[n].visible = d.hay.includes(n) && !!d.puesto; };
  C.usa({ x: 1.05, z: .12, r: .55, rotulo: () => !ltpViolin(C).visto ? 'Enderezar el cuadro' : h.abre.quiere ? 'Cerrar el cuadro' : 'Abrir la hornacina', run: () => {
    const d = ltpViolin(C); if (d.visto) { h.abre.alterna(); Snd.soplo(.25, .05, 500); return; }
    h.tuerce = (h.tuerce || 0) + 1; h.quieto = 1.3; Snd.soplo(.12, .05, 900);
    if (h.tuerce < 3) toast(h.tuerce === 1 ? 'Lo enderezas. Se vuelve a torcer. Qué terco.' : 'Otra vez torcido. Ha sonado un «clic» detrás...', 3);
    else { d.visto = true; save(); h.abre.quiere = true; ltpNota(7, .2, 'sine', .08); ltpNota(12, .5, 'sine', .08, .18); toast('¡Clac! Detrás hay una hornacina con un violín diminuto.\nLe faltan el puente, las cuerdas y una clavija.', 6); } } });
  C.usa({ x: 1.3, z: -.3, r: .6, rotulo: () => ltpViolin(C).hecho ? 'Dar cuerda a la caja' : 'Completar el violín', si: () => h.abre.quiere && (ltpViolin(C).hecho || ltpViolin(C).hay.length > (ltpViolin(C).puesto ? 3 : 0)), run: () => ltpCompleta(C) });
}
function ltpCompleta(C) {
  const d = ltpViolin(C); if (d.hay.length < 3) { toast(`Aún faltan piezas (${d.hay.length}/3).`); return; }
  posar(C, { x: 1.22, z: .0, a: 0, pose: 'csManos', quieto: true, dura: 2.4, fin: () => {
    d.puesto = true; C.k.violin(); [0, 4, 7, 12, 11, 7, 9, 5, 4, 7, 2, 0, -5, 0].forEach((n, i) => { ltpNota(n + 24, .5, 'sine', .08, i * .34); ltpNota(n + 36, .25, 'triangle', .02, i * .34); });
    if (!d.hecho) { d.hecho = true; S.money += 1500; Snd.coin(); toast('El violín está entero. Suena una caja de música.\nDebajo había un sobre: «Para quien tuviera paciencia». +1.500 €', 7); } else toast('La caja de música toca «Sostenido».', 4);
    save(); } });
}
/* ---------- las ocho notas ---------- */
// [x, y, z, giro, desde dónde se lee x, z]
const LTP_SITIOS = [[-1.688, 1.45, 3.9, -1.5708, -2.0, 3.85], [-5.405, 1.45, -.72, 1.5708, -4.85, -.55], [-3.45, 1.4, 4.4, 3.1416, -3.45, 3.5], [-.45, 1.5, -4.41, 0, -.5, -3.9], [1.69, 1.35, .613, 3.1416, 1.6, .2], [3.35, 1.5, .07, 3.1416, 3.45, -.3], [4.0, 1.5, .787, 0, 4.0, 1.35], [1.212, 1.5, 3.2, -1.5708, .8, 2.8]];
function ltpNotas(K, C) {
  LTP_SITIOS.forEach(([x, y, z, a, ux, uz], i) => {
    K.hojaPared('ltp_notas', i, x, y, z, .17, .17, a); K.g(x + Math.sin(a) * .003, y + .07, z + Math.cos(a) * .003, .06, .025, .002, a, '#d9d2c0');
    C.usa({ x: ux, z: uz, r: .45, rotulo: 'Leer la nota', run: () => { const d = C.datos(), n = d.notas || (d.notas = []), nueva = !n.includes(i); if (nueva) n.push(i); Snd.soplo(.14, .04, 3500);
      toast(`Nota de Valentina (${n.length}/8)\n${LTP_NOTAS[i]}`, 5.5);
      if (nueva && n.length === 8) { S.money += 200; Snd.coin(); setTimeout(() => { if (P.inside === C) toast('Has leído las ocho. Detrás de la última había 200 €:\n«Para harina. Y lo que sobre, para ti.»', 6); }, 5600); } save(); } });
  });
}
/* ---------- doña Amparo ---------- */
function ltpVisita(C) {
  const k = C.k, queja = k.disco.n >= 0; let t = 0, fuera = false; k.llama = 0;
  const frase = LTP_AMPARO[queja ? 'queja' : 'croquetas'][(C.datos().amparo = (C.datos().amparo || 0) + 1) % 3];
  const anda = (p, z, dt) => { const d = z - p.z, paso = Math.min(Math.abs(d), dt * 1.1); p.z += Math.sign(d) * paso; p.speed = Math.abs(d) > .03 ? 1.1 : 0; return Math.abs(d) < .05; };
  k.amparo = invita(C, -.15, 4.05, '#8a4a6e', '#4a4452', (p, dt) => {
    t += dt; p.x = C.ox - .15; if (!fuera) { if (anda(p, 3.15, dt)) p.a = Math.atan2(P.x - p.x, P.z - p.z); else p.a = Math.PI; p.pose = p.speed ? null : 'csApoya'; if (t > 13) fuera = true; }
    else { p.a = 0; p.pose = null; if (anda(p, 4.05, dt)) { despide(C); k.amparo = null; if (queja && k.disco.n >= 0) { ltpDisco(C, -1); toast('Levantas la aguja. Por la convivencia.'); } } }
  }); k.amparo.charla = () => toast(frase, 4);
  toast(`Doña Amparo, la vecina del tercero:\n${frase}`, 5); if (!queja) { k.croq = 6; k.plato.visible = true; }
}
function ltpPlato(K, C) {
  const g = new THREE.Group(), pl = new THREE.Mesh(new THREE.CylinderGeometry(.14, .11, .018, 22), new THREE.MeshLambertMaterial({ color: lin('#e8f0f4') })), cm = new THREE.MeshLambertMaterial({ color: lin('#c27a2a') }); g.add(pl);
  for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(.028, 8, 6), cm); b.scale.set(1.5, 1, 1); b.position.set(Math.sin(i * 1.26) * (i < 5 ? .07 : 0), .03 + (i === 5 ? .025 : 0), Math.cos(i * 1.26) * (i < 5 ? .07 : 0)); b.rotation.y = i; g.add(b); }
  g.position.set(-2.76, .76, 2.55); g.visible = false; K.suelto(-2.76, 2.55, ltpFunde(g)); C.k.plato = g;
  C.usa({ x: -2.6, z: 3.0, r: .45, rotulo: 'Comer una croqueta', si: () => C.k.croq > 0, run: () => toma(C, { a: LTP.PI, objeto: cosaMano([0, 0, 0, .09, .055, .055, '#c27a2a']), hp: 12, seg: 2, dice: 'Crujiente por fuera, bechamel por dentro. Doña Amparo sabe.', luego: () => { if (--C.k.croq <= 0) { C.k.plato.visible = false; toast('Se acabaron. Habrá que devolver el plato.'); } } }) });
}
function ltpPaso(dt, C) {
  const k = C.k, h = k.horn;
  // el cuadro: torcido hasta que alguien lo endereza, y vuelve a torcerse
  h.quieto = Math.max(0, (h.quieto || 0) - dt); const giro = h.abre.k > .01 || h.quieto > .5 || ltpViolin(C).visto ? 0 : -.13; h.cuadro.rotation.z += (giro - h.cuadro.rotation.z) * Math.min(1, dt * 8);
  ltpSalonPaso(dt, C);
  // timbre
  if (k.llama > 0) { if ((k.llama -= dt) <= 0) toast('Doña Amparo se ha cansado de esperar.'); else if ((k.ding = (k.ding || 0) - dt) < 0) { k.ding = 5; Snd.nota(660, .5, 'sine', .11); Snd.nota(523, .8, 'sine', .11, .45); } }
  else if (!k.amparo && !C.modo && !P.velo && (k.timbre -= dt) < 0) { k.timbre = 150 + Math.random() * 150; k.llama = 22; k.ding = 0; toast('¡Ding, dong! Llaman a la puerta.', 4); }
  // guitarra lejana, de noche, desde el balcón
  const fuera = C.aqui() === C.sala('balcon') || !!C.cam; if (fuera && (S.time >= 21 || S.time < 5)) {
    if (!k.oida) { k.oida = true; toast('Lejos, sobre los tejados, alguien toca una guitarra.', 4); }
    if ((k.guit = (k.guit || 0) - dt) <= 0) { const i = k.nguit = (k.nguit || 0) + 1, A = [[-8, -5, 0, 4], [-10, -3, -1, 2], [-12, -5, -3, 0], [-13, -5, -2, 1]][(i / 8 | 0) % 4]; ltpNota(A[[0, 1, 2, 3, 2, 1, 3, 2][i % 8]], 1.1, 'triangle', .04); ltpNota(A[[0, 1, 2, 3, 2, 1, 3, 2][i % 8]] + 12, .3, 'sine', .012); k.guit = i % 8 === 7 ? .8 : .27; }
  }
}
pieza('casa2', {
  acabados: {
    salon: ['pintura', 'lt_espiga', 2.2, '#d3c4a8', '#e8e0cf'], dormitorio: ['pintura', 'lt_espiga', 2.2, '#2a5a69', '#e9e3d6'], cocina: ['pintura', 'lt_espiga', 2.2, '#d9d2bb', '#e8e2d4'],
    recibidor: ['pintura', 'lt_espiga', 2.2, '#a97560', '#e8e0cf'], bano: ['pintura', 'lt_terrazo', 1.7, '#d9d0c0', '#e8e2d4'], balcon: ['pintura', 'lt_hidra', .6, '#e6ddcc', '#e6e0d4'],
  },
  carpinteria: { salon: ['#efe9dc', '#2f5146', LTP.laton], dormitorio: ['#efe9dc', '#e4dccb', LTP.laton], cocina: ['#efe9dc', '#2f5146', LTP.laton], recibidor: ['#efe9dc', '#2f5146', LTP.laton], bano: ['#efe9dc', '#e4dccb', LTP.laton] },
  materiales(X) { ltMateriales(X); },
  amuebla(K, C) { ltpObra(K, C); ltpHornacina(K, C); ltpNotas(K, C); ltpPlato(K, C);
    C.usa({ x: -.15, z: 2.95, r: .6, rotulo: 'Abrir a doña Amparo', si: () => C.k.llama > 0, run: () => ltpVisita(C) }); },
  alEntrar(C) { const k = C.k, d = ltpViolin(C); k.amparo = null; k.llama = 0; k.croq = 0; k.plato.visible = false; k.timbre = 40 + Math.random() * 60; k.horn.tuerce = 0; k.horn.abre.quiere = false; k.horn.abre.k = 0; k.horn.abre.aplica(0); k.violin(); k.oida = false; if (d.visto) k.horn.cuadro.rotation.z = 0; },
  cada: ltpPaso,
});
