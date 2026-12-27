/* La fiesta del ático: bola de espejos, pista, música propia, invitados que suben en el ascensor, vecinos y el día después.
   asFiesta(C, true|false) la empieza o la acaba (la llaman la mesa de mezclas y el panel de la casa). */
import { save, toast } from '../../nucleo/eventos.js';
import { S, peds } from '../../nucleo/estado.js';
import { scene } from '../../motor/escena.js';
import { Batch, bx, gfx, seeded } from '../../motor/gfx.js';
import { Snd } from '../../motor/audio.js';
import { POSES, bubble } from '../../personajes/gestos.js';
import { pieza } from './plano.js';
import { fundido, invita } from './usos.js';
import { AS_C, asAmbiente, asEst, asRedondo } from './atico_social_muebles.js';
// invitados: [nombre, camisa, pantalón, mujer, sitio x, z, mira, qué hace, ruta, frases]
const AS_GENTE = [
  ['Lola Terrón', '#d9405a', '#1c1d20', true, -1.9, -1.9, .7, 'asBaila', 's', ['Soy notaria. Doy fe de que esto es una fiesta.', 'Esta canción la he bailado antes. Hace dos minutos.']],
  ['Curro', '#e4dccd', '#27384a', false, -.8, -2.1, -.2, 'asBaila2', 's', ['¿Tú de quién eres amigo? Yo de la tortilla.', 'He venido por el ascensor. Es precioso el ascensor.']],
  ['Maru', '#2e6f78', '#141416', true, -1.8, -.9, 2.2, 'asBaila', 's', ['¡Sube eso, que no oigo mis malas decisiones!']],
  ['El Primo Ernesto', '#c9a13f', '#4a3022', false, -4.4, .45, 0, 'asCopa', 's', ['Nadie me ha invitado. Nadie me ha echado. Vamos bien.', 'Este cóctel lleva algo. Lo noto en los pies.']],
  ['Nieves', '#85759f', '#2c2d31', true, -.1, -1.2, -1.7, 'asBaila2', 's', ['Yo conocí a Leandro. Perdía al parchís con abogado.']],
  ['Fabio', '#6f9bb0', '#e4dccd', false, -2.1, -5.4, -1.9, 'relajado', 's', ['Toco el piano de oído. De un oído. El otro está de baja.']],
  ['La del gorro', '#b97342', '#1c1d20', true, -2, -11.8, 3.14, 'csApoya', 't', ['Desde aquí se ve hasta mi alquiler. Qué pena me da.', 'Si tiro un hielo, ¿llega abajo? No contestes.']],
  ['Don Basilio', '#3f5687', '#2e323a', false, 3.8, -11.6, -2.6, 'habla', 't', ['Soy crítico de azoteas. Le doy siete sombrillas.']],
  ['Rita', '#74967a', '#27384a', true, -9, -11.4, 1.6, 'asCopa', 't', ['No me meto en el jacuzzi. Me meto luego. Cuando no mire nadie.']],
  ['Teo', '#8c3f35', '#141416', false, -9.6, -.9, -1.7, 'asCopa', 'c', ['En toda fiesta buena se acaba en la cocina. He venido directo.']],
  ['Pilar', '#e6e2d8', '#5a3324', true, -12.6, -1.2, 1.6, 'habla', 'c', ['¿Has visto el frigorífico? Me quiero casar con él.']],
  ['DJ Croqueta', '#141416', '#77767a', false, 6.4, 1.62, 0, 'asPincha', 's', ['Pincho desde los nueve años. Sobre todo globos.', 'Peticiones por escrito y por triplicado.']],
];
const AS_VECINOS = [
  ['Vecina del cuarto', '#e7a9c0', '#e7a9c0', true, -.6, -.5, 3.3, 'asBaila2', 's', ['Venía a quejarme. Ya no me acuerdo de qué.', 'Mañana madrugo. Mañana es un concepto.']],
  ['Vecino del cuarto', '#9ec2d8', '#9ec2d8', false, -1.1, -1.35, .4, 'asBaila', 's', ['He subido en pijama por principios.']],
];
const AS_RUTAS = { s: [[1.5, 4.2], [1.5, 1.2], [1.5, -.8]], t: [[1.5, 4.2], [1.5, 1.2], [1.5, -5.6], [1.5, -8.6]], c: [[-10.5, 4.2], [-10.5, 1.8], [-10.5, -.6]] };
const AS_CONGA = [[-3, -3.4], [3.2, -3.4], [3.2, .9], [-3, .9]];
const AS_MEZCLAS = [['Verbena eléctrica', 118, [55, 55, 73.4, 65.4], [440, 523, 659, 523, 587, 494, 440, 392]], ['Azotea lenta', 96, [65.4, 49, 58.3, 43.6], [392, 466, 523, 622, 523, 466, 392, 349]], ['Recurso urgente', 132, [49, 58.3, 65.4, 73.4], [587, 587, 698, 880, 784, 698, 587, 523]]];
function asMezcla(C) { const f = asEst(C).fiesta; f.mezcla = (f.mezcla + 1) % 3; f.paso = 0; Snd.soplo(.7, .2, 600); toast('Mezcla: «' + AS_MEZCLAS[f.mezcla][0] + '»'); }
function asMusica(C, f, dt) {
  const [, bpm, bajos, mel] = AS_MEZCLAS[f.mezcla]; if ((f.reloj -= dt) > 0) return; f.reloj += 30 / bpm; if (f.reloj < 0) f.reloj = 0; const p = f.paso++, s = C.aqui(), v = !s || s.id === 'salon' ? 1 : s.id === 'terraza' ? .5 : .35, b = bajos[(p >> 3) % 4];
  if (p % 2 === 0) Snd.nota(130, .16, 'sine', .22 * v, 0, 42); else Snd.soplo(.035, .06 * v, 7000);
  if (p % 4 === 2) Snd.soplo(.11, .11 * v, 2200);
  Snd.nota(b * (p % 4 === 3 ? 2 : 1), .2, 'sawtooth', .05 * v);
  if (p % 16 >= 8 ? p % 2 === 0 : p % 8 === 3) Snd.nota(mel[(p >> 1) % 8], .22, 'square', .028 * v);
  if (p % 8 === 0) for (const k of [2, 2.4, 3]) Snd.nota(b * 2 * k, .9, 'triangle', .025 * v);
}
function asLlega(C, f, d) {
  const [nombre, camisa, pant, mujer, x, z, a, pose, ruta, frases] = d, p = invita(C, -13.9, 4.2, camisa, pant, (q, dt) => asGuion(C, f, q, dt), { v: f.lista.length * 7 + 3, woman: mujer });
  Object.assign(p, { as: { nombre, x, z, a, pose, ruta: [...AS_RUTAS[ruta], [x, z]], k: 0, t: 0, frases, n: 0 }, phase: f.lista.length * 1.7 });
  p.charla = q => { bubble(q, q.as.frases[q.as.n++ % q.as.frases.length]); Snd.nota(300 + q.phase * 20, .08, 'triangle', .05); };
  if (pose === 'asCopa') bx(p.mesh.userData.hand, 0, .03, .03, .06, .11, .06, ['#d9405a', '#e9d36a', '#8fd6d0'][f.lista.length % 3]);
  f.lista.push(p); Snd.nota(1320, .2, 'sine', .07); Snd.nota(990, .3, 'sine', .07, .18);
}
// camina hacia (x, z) de la casa; si se engancha, salta el tramo
function asAnda(C, p, x, z, dt, v = 1.6) {
  const gx = C.ox + x, dx = gx - p.x, dz = z - p.z, d = Math.hypot(dx, dz); if (d < .25) { p.speed = 0; p.as.t = 0; return true; }
  const q = Math.min(d, v * dt); p.x += dx / d * q; p.z += dz / d * q; p.a = Math.atan2(dx, dz); p.speed = v; if ((p.as.t += dt) > d / v + 4) { p.x = gx; p.z = z; p.as.t = 0; } return false;
}
function asGuion(C, f, p, dt) {
  const g = p.as;
  if (g.fuera) { const [x, z] = g.ruta[g.k] || [-13.9, 4.2]; p.pose = null; if (asAnda(C, p, x, z, dt, 2.4) && --g.k < -1) { scene.remove(p.mesh); const i = peds.indexOf(p); if (i >= 0) peds.splice(i, 1); f.lista.splice(f.lista.indexOf(p), 1); } return; }
  if (g.k < g.ruta.length) { p.pose = null; if (asAnda(C, p, g.ruta[g.k][0], g.ruta[g.k][1], dt)) g.k++; return; }
  if (f.conga > 0 && g.cola !== undefined) {
    const L = [6.2, 4.3, 6.2, 4.3]; let s = ((f.tConga * 1.3 - g.cola * .62) % 21 + 21) % 21, i = 0; while (s > L[i]) s -= L[i++]; const [ax, az] = AS_CONGA[i], [bx_, bz] = AS_CONGA[(i + 1) % 4], k = s / L[i];
    if (asAnda(C, p, ax + (bx_ - ax) * k, az + (bz - az) * k, dt, 2.6)) p.speed = 1.3; else if (Math.hypot(C.ox + ax + (bx_ - ax) * k - p.x, az + (bz - az) * k - p.z) < .6) p.a = Math.atan2(bx_ - ax, bz - az); p.pose = 'asConga'; return; }
  if (Math.hypot(C.ox + g.x - p.x, g.z - p.z) > .45) { asAnda(C, p, g.x, g.z, dt, 1.4); return; }
  p.speed = 0; p.a = g.a + (g.pose.startsWith('asBaila') ? Math.sin(f.t * 1.4 + p.phase) * .7 : 0); p.pose = g.pose; p.poseK = 0;
}
function asFiesta(C, si) {
  const E = asEst(C), f = E.fiesta; if (!f || !!si === f.on) return;
  if (si) { f.antes = E.modo; Object.assign(f, { on: true, t: 0, reloj: 0, paso: 0, ola: 0, aviso: 0, conga: 0, tConga: 0 }); for (const p of f.lista) { scene.remove(p.mesh); const i = peds.indexOf(p); if (i >= 0) peds.splice(i, 1); } f.lista.length = 0; f.cola = AS_GENTE.slice(0, gfx.low ? 5 : 12); if (gfx.low) f.cola[4] = AS_GENTE[11]; asAmbiente(C, 'fiesta'); Snd.music(false); toast('Se corre la voz. El ascensor empieza a subir.', 3.5); }
  else {
    f.on = false; f.cola = []; for (const p of f.lista) { const g = p.as; g.fuera = true; g.k = g.k >= g.ruta.length ? g.ruta.length - 1 : g.k - 1; g.t = 0; bubble(p, ['¿Ya? Si acabo de llegar.', 'Me llevo una servilleta de recuerdo.', 'Qué poco aguante.'][(p.phase | 0) % 3]); }
    if (f.t > 12) { C.datos().desorden = true; toast('Se van. La casa queda hecha un cuadro.\nY no de los buenos.', 4); }
    asAmbiente(C, f.antes || (S.time < 7.5 || S.time > 19.5 ? 'noche' : 'dia'));
  }
}
function asPasoFiesta(C, dt) {
  const f = asEst(C).fiesta, t = asEst(C).t;
  f.bola.position.y += ((f.on ? 3.25 : 4.45) - f.bola.position.y) * Math.min(1, dt * 1.2); f.bola.visible = f.bola.position.y < 4.2; f.bola.rotation.y += dt * .9;
  f.luces.visible = f.pista.visible = f.on; f.alfombra.visible = !f.on; f.basura.visible = !f.on && !!C.datos().desorden;
  if (!f.on) return; f.t += dt; asMusica(C, f, dt);
  // oleadas: cuatro, luego cada poco uno más
  if (f.cola.length && f.t > (f.ola < 4 ? .5 + f.ola * .9 : f.ola < 8 ? 9 + (f.ola - 4) * 1.1 : 18 + (f.ola - 8) * 1.2)) { f.ola++; asLlega(C, f, f.cola.shift()); }
  if (f.t > 45 && f.aviso === 0) { f.aviso = 1; Snd.nota(660, .4, 'sine', .14); Snd.nota(523, .6, 'sine', .14, .4); toast('¡Ding, dong!\nLos del cuarto: «¿Es que no hay reloj en esa casa?»', 4.5); }
  if (f.t > 65 && f.aviso === 1) { f.aviso = 2; toast('Los vecinos han subido. En pijama.\nY se quedan.', 4); AS_VECINOS.slice(0, gfx.low ? 2 : 2).forEach(d => asLlega(C, f, d)); }
  if (!f.hecha && f.t > 30) { f.hecha = true; f.conga = 22; f.tConga = 0; f.lista.filter(p => /asBaila|habla|asCopa/.test(p.as.pose) && p.as.ruta.length === 4).slice(0, 6).forEach((p, i) => p.as.cola = i); toast('¡CONGA!'); }
  if (f.conga > 0) { f.tConga += dt; if ((f.conga -= dt) <= 0) { for (const p of f.lista) delete p.as.cola; f.hecha = f.t < 40; } }
  const beat = f.paso >> 1;
  f.mats.forEach((m, i) => m.color.setHSL(((beat * .13 + i * .25) % 1), .85, (beat + i) % 4 === 0 ? .62 : .3));
  f.haces.forEach((h, i) => { h.rotation.z = Math.sin(t * (1 + i * .23) + i * 2) * .7; h.rotation.x = Math.cos(t * (.8 + i * .17) + i) * .6; h.material.color.setHSL((i * .25 + t * .06) % 1, .9, .55); });
  const P_ = f.puntos.geometry.attributes.position;
  for (let i = 0; i < P_.count; i++) { const a = i * 2.4 + t * (i % 2 ? .5 : -.35), r = 1 + (i % 9) * .55; if (i % 3) P_.setXYZ(i, -1 + Math.cos(a) * r, .03, -1.6 + Math.sin(a) * r * .8); else P_.setXYZ(i, -1 + Math.cos(a) * 4, 1 + (i % 7) * .42 + Math.sin(a) * .2, 2.86); }
  P_.needsUpdate = true;
}
function asMontaFiesta(K, C) {
  const E = asEst(C), f = E.fiesta = { on: false, lista: [], cola: [], mezcla: 0, t: 0 }, BX = -1, BZ = -1.4;
  // bola de espejos, escondida en el techo hasta la fiesta
  const bola = f.bola = new THREE.Group(), geo = new THREE.IcosahedronGeometry(.34, 2).toNonIndexed(), col = []; geo.computeVertexNormals(); for (let i = 0; i < geo.attributes.position.count; i += 3) { const v = .35 + ((i * 7) % 11) / 16; for (let k = 0; k < 3; k++) col.push(v, v, v * 1.08); } geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const cable = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, 1, 4), new THREE.MeshBasicMaterial({ color: 0x111111 })); cable.position.y = .82; bola.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false })), cable); bola.position.set(BX, 4.45, BZ); K.suelto(BX, BZ, bola);
  K.cil(BX, 4.16, BZ, .14, .14, .04, AS_C.laton, 14, 'metal');
  // pista encastrada en el suelo
  K.c(BX, 0, BZ, 4.3, .008, 3.3, AS_C.laton, false, 'metal'); K.c(BX, .006, BZ, 4.2, .006, 3.2, '#2a2826', false, 'brillo');
  // de diario, la tapa una alfombra que se enrolla cuando hay fiesta
  const alf = K.tex('as_alfombra', 512, 384, g => { g.fillStyle = '#6e2b26'; g.fillRect(0, 0, 512, 384); for (const [m, c, w] of [[10, '#e4dccd', 6], [24, '#1f3a44', 14], [40, '#c9a060', 4]]) { g.strokeStyle = c; g.lineWidth = w; g.strokeRect(m, m, 512 - m * 2, 384 - m * 2); } const rombo = (x, y, a, b, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x - a, y); g.lineTo(x, y - b); g.lineTo(x + a, y); g.lineTo(x, y + b); g.fill(); }; for (let i = 0; i < 7; i++) for (let j = 0; j < 5; j++) { const x = 76 + i * 60, y = 72 + j * 60; rombo(x, y, 20, 20, (i + j) % 2 ? '#c9a060' : '#1f3a44'); rombo(x, y, 8, 8, '#e4dccd'); } rombo(256, 192, 120, 110, '#1f3a44'); rombo(256, 192, 92, 84, '#c9a060'); rombo(256, 192, 66, 60, '#6e2b26'); rombo(256, 192, 32, 30, '#e4dccd'); });
  f.alfombra = K.lamina(BX, .02, BZ, 4.3, 3.3, 0, alf, { inc: -Math.PI / 2 });
  f.pista = new THREE.Group(); f.mats = [0, 1, 2, 3].map(() => new THREE.MeshBasicMaterial({ toneMapped: false })); const tile = new THREE.PlaneGeometry(.66, .66).rotateX(-Math.PI / 2);
  const lotes = f.mats.map(() => new Batch()); for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) lotes[(i + j * 2 + (i * j) % 3) % 4].add(tile.clone().translate(BX - 1.75 + i * .7, .016, BZ - 1.05 + j * .7), '#ffffff'); lotes.forEach((l, i) => f.pista.add(new THREE.Mesh(l.geo(), f.mats[i])));
  C.g.add(f.pista);
  // haces y motas de luz
  f.luces = new THREE.Group(); const cono = new THREE.ConeGeometry(.55, 3.8, 16, 6, true).translate(0, -1.9, 0), cc = [];      // se apagan hacia abajo: sin borde ni disco en el suelo
  for (let i = 0; i < cono.attributes.position.count; i++) { const v = Math.pow(Math.max(0, 1 + cono.attributes.position.getY(i) / 3.8), 1.8); cc.push(v, v, v); } cono.setAttribute('color', new THREE.Float32BufferAttribute(cc, 3));
  f.haces = [[-3.6, -3], [1.6, -3], [-3.6, .6], [1.6, .6]].map(([x, z]) => { const m = new THREE.Mesh(cono, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); m.position.set(x, 4.1, z); m.renderOrder = 5; f.luces.add(m); return m; });
  const pg = new THREE.BufferGeometry(), np = gfx.low ? 40 : 90, pc = []; for (let i = 0; i < np; i++) { const q = new THREE.Color().setHSL((i * .21) % 1, .9, .65); pc.push(q.r, q.g, q.b); } pg.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(np * 3), 3)); pg.setAttribute('color', new THREE.Float32BufferAttribute(pc, 3));
  f.puntos = new THREE.Points(pg, new THREE.PointsMaterial({ vertexColors: true, map: asRedondo(), size: .085, transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false })); f.puntos.frustumCulled = false; f.luces.add(f.puntos); C.g.add(f.luces);
  for (const [x, z, c] of [[-3.6, -2.4, '#ff3fa0'], [1.6, -2.4, '#3fd0ff'], [-2.4, .4, '#ffd23e'], [.6, .4, '#8a5cff']]) K.foco(x, 3.2, z, c, 5.5, { al: 6, g: 'asF' });
  // el sofá y la cocina, en penumbra cálida y no a oscuras
  for (const [x, z, c, i] of [[6, -3, '#ff9a5c', 4.2], [6, .8, '#c86bff', 3], [-9, -2, '#ffb46a', 4.6], [-12.6, -3.5, '#ff8f6a', 3.2]]) K.foco(x, 3.3, z, c, i, { al: 6.5, g: 'asF' });
  for (const [x, z] of [[-3.6, -2.4], [1.6, -2.4], [-2.4, .4], [.6, .4]]) { K.cil(x, 4.04, z, .07, .1, .14, '#17181b', 8); K.cil(x, 4.03, z, .06, .06, .012, '#ffe0ff', 8, 'as_lF'); }
  // lo que queda al día siguiente
  const bas = new Batch(), r = seeded(77), caja = (x, y, z, w, h, d, c, a) => { const q = new THREE.BoxGeometry(w, h, d); q.rotateY(a || 0); q.translate(x, y, z); bas.add(q, c); };
  for (let i = 0; i < (gfx.low ? 45 : 110); i++) caja(-4.5 + r() * 8.5, .022, -5 + r() * 6.5, .05, .004, .03, ['#d9405a', '#e9d36a', '#3fd0ff', '#e4dccd', '#8a5cff'][i % 5], r() * 3);
  for (const [x, y, z] of [[-2.4, .06, -1], [.6, .06, -2.6], [2.4, .06, .4], [-.4, .06, .7], [-3.1, 1.17, 1.7], [7, .47, -1.4]]) { caja(x, y, z, .08, .12, .08, '#e4dccd'); caja(x + .22, y - .03, z + .1, .12, .05, .07, '#d9405a', 1); }
  caja(-1.6, .04, -3, .46, .05, .46, '#c9a06a', .5); caja(-1.55, .075, -3.02, .3, .02, .1, '#c9602f', 1.2); caja(5.55, .66, -2.2, .1, .02, .5, '#27384a', .4); caja(1.2, .03, -1.5, .09, .05, .22, '#141416', 2); caja(3.2, .06, -3.4, .34, .08, .34, '#e7a9c0', .7);
  f.basura = new THREE.Mesh(bas.geo(), new THREE.MeshLambertMaterial({ vertexColors: true })); C.g.add(f.basura); f.basura.visible = false; f.pista.visible = f.luces.visible = false;
  C.usa({ x: .4, z: -.6, r: 1.3, si: () => !f.on && C.datos().desorden, rotulo: 'Recoger la fiesta', run: () => fundido('Dos horas, tres bolsas y un calcetín sin dueño después…', () => { C.datos().desorden = false; S.time = (S.time + 2) % 24; save(); }) });
}
pieza('casa3', {
  amuebla: asMontaFiesta,
  cada: (dt, C) => asPasoFiesta(C, dt),
  alSalir(C) { const f = asEst(C).fiesta; if (!f) return; if (f.on && f.t > 12) C.datos().desorden = true; if (f.on) asAmbiente(C, 'noche'); f.on = false; f.lista.length = 0; f.cola = []; f.hecha = false; },
});
Object.assign(POSES, {
  asBaila: (t, n) => { const k = Math.sin(t * 6.2 + n); return { aR: [-1.4 - .9 * Math.max(0, k), .35], eR: [-1.1], aL: [-1.4 - .9 * Math.max(0, -k), -.35], eL: [-1.1], hip: .1 * k, kL: .25 + .25 * k, kR: .25 - .25 * k, tw: .3 * Math.sin(t * 3.1 + n) }; },
  asBaila2: (t, n) => { const k = Math.sin(t * 6.2 + n); return { aR: [-.6 + .6 * k, .5], eR: [-1.6], aL: [-.6 - .6 * k, -.5], eL: [-1.6], hip: -.08 * k, kL: .3 * Math.max(0, k), kR: .3 * Math.max(0, -k), nod: .15 * Math.abs(k), tw: .25 * k }; },
  asCopa: (t, n) => ({ aR: [-.7 - .6 * Math.max(0, Math.sin(t * .9 + n)), -.1], eR: [-1.5], aL: [.05, -.15], eL: [-.3], hip: .06 * Math.sin(t * 6.2 + n) }),
  asPincha: (t, n) => ({ aR: [-.9 + .1 * Math.sin(t * 13), .1], eR: [-.6], aL: Math.sin(t * .7) > 0 ? [-2.7, -.3] : [-.9, -.1], eL: [-.4], nod: .18 * Math.abs(Math.sin(t * 6.2)), tilt: -.1 }),
  asConga: (t, n) => ({ aR: [-1.45, -.05], eR: [-.2], aL: [-1.45, .05], eL: [-.2], hip: .14 * Math.sin(t * 6.2 + n) }),
});

export { asFiesta, asMezcla };
