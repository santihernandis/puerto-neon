/* La vida de la terminal: colas de facturación, familias que se despiden, gente que llega, vigilantes, bares y quien pierde el vuelo.
   Cada persona lleva un guion (p.guion) que solo manda mientras nadie la moleste. */
import { angDiff, pick, rand } from '../nucleo/utiles.js';
import { avisa, crime, escucha } from '../nucleo/eventos.js';
import { P, S, peds, wanted } from '../nucleo/estado.js';
import { scene } from '../motor/escena.js';
import { Batch, gfx } from '../motor/gfx.js';
import { CX, N1, N2, ZC } from '../mundo/terminal.js';
import { EMBARQUES } from '../mundo/aeropuerto.js';
import { Voz } from '../motor/voces.js';
import { Snd } from '../motor/audio.js';
import { altoPiso, mismaPlanta, rutaPiso } from '../personajes/pisos.js';
import { PED_COLORS, enPantalla, makeNPC, walkTo } from '../personajes/peatones.js';
import { enTerminal } from './terminal_viva.js';
import { POSES, bubble } from '../personajes/gestos.js';
const VJ = { t: 0, grupos: [], flujo: [], vivo: false, reparte: 0, prisa: 20, voz: 9, arco: 0, mat: null, geo: [], cartel: null, colas: [[], []] };
const COLAS = [CX - 94.5, CX + 61.5];      // facturación: una cola por compañía, delante del segundo mostrador
const topeV = () => ({ alta: 26, media: 18, baja: 10, minima: 6 })[gfx.quality];
Object.assign(POSES, {
  abraza: (t, n) => ({ aR: [-1.35, -.35], eR: [-.75], aL: [-1.25, .35], eL: [-.85], lean: .1, tilt: .16, hip: .04 * Math.sin(t * .9 + n), nod: .16 }),
  saluda: (t, n) => ({ aR: [-2.65, .2 + .28 * Math.sin(t * 7 + n)], eR: [-.35], aL: [-.1, -.1], eL: [-.3], tilt: .07 }),
  llora: (t, n) => ({ aR: [-1.5, -.2], eR: [-2.05 + .05 * Math.sin(t * 9)], aL: [-.35, .1], eL: [-1.3], nod: .28 + .03 * Math.sin(t * 11 + n), lean: .06 }),
  muestra: () => ({ aR: [-1.05, -.12], eR: [-1.05], aL: [-1.05, .12], eL: [-1.05], lean: -.02 }),
  duerme: (t, n) => ({ aR: [-.3, -.1], eR: [-1.2], aL: [-.35, .1], eL: [-1.1], lL: -1.35, lR: -1.42, kL: 1.1, kR: 1.2, down: .46, lean: -.2, tilt: .3, nod: .32 + .03 * Math.sin(t * 1.1 + n) }),
  sentada: (t, n) => ({ aR: [-.7, -.05], eR: [-1.1 + .1 * Math.sin(t * .8 + n)], aL: [-.6, .05], eL: [-1.0], lL: -1.5, lR: -1.5, kL: 1.5, kR: 1.45, down: .46, nod: .08 * Math.sin(t * .5 + n) }),
});
/* ---------- maletas y cartel ---------- */
function preparaV() {
  VJ.mat = new THREE.MeshLambertMaterial({ vertexColors: true }); for (const c of ['#c2453a', '#2f6fb5', '#23272b', '#c9852b', '#5b8f6a', '#8a5a9a']) { const b = new Batch(); b.box(0, .4, 0, .4, .6, .24, c).box(0, .4, .125, .3, .5, .02, '#1b1c1f').box(0, .4, -.125, .3, .5, .02, '#1b1c1f'); for (const e of [-.15, .15]) b.cyl(e, .05, 0, .05, .05, .06, '#111214', 8, 'x').box(e * .8, .88, -.08, .02, .4, .02, '#b9bec5'); b.box(0, 1.08, -.08, .27, .04, .04, '#1b1c1f'); VJ.geo.push(b.geo()); }
  const c = new Batch(); c.box(0, 1.24, .48, .74, .46, .02, '#fbf6e8').box(0, 1.33, .493, .52, .07, .005, '#c2453a').box(-.05, 1.22, .493, .42, .05, .005, '#23272b').box(.02, 1.12, .493, .5, .05, .005, '#23272b'); VJ.cartel = c.geo();
}
const maleta = p => { const m = new THREE.Mesh(VJ.geo[Math.random() * VJ.geo.length | 0], VJ.mat); m.position.set(.34, 0, -.42); m.rotation.x = -.32; m.castShadow = true; p.mesh.add(m); p.maleta = m; };
/* ---------- andar por la terminal: escaleras, control y rodeos ---------- */
/* del control a una puerta de embarque: se bordean las máquinas, se va por el pasillo y se baja por el hueco de la puerta de destino */
function pasillo(p, x, z) {
  if (Math.abs(altoPiso(p) - N1) > .6 || p.z > ZC || z > -178.4) return null; let g = EMBARQUES.reduce((a, b) => Math.abs(b + 7.5 - x) < Math.abs(a + 7.5 - x) ? b : a) + 7.5; const u = p.x - CX; for (const [a, b] of [[-92.6, -73.4], [69.4, 88.6]]) if (g > CX + a && g < CX + b) g = CX + (a < 0 ? b : a);      // detrás de una tienda no se baja
  if (p.z < -178) return Math.abs(x - p.x) > 2.2 && p.z < -179 ? { x: p.x, z: -178.36 } : Math.abs(x - p.x) > .6 ? { x, z: -178.36 } : null;
  if (Math.abs(p.x - g) < .8) return { x: g, z: -178.4 - .1 }; if (Math.abs(u) < 9.6) return p.z > -174.3 && Math.abs(u) < 9 ? { x: p.x, z: -174.7 } : { x: CX + Math.sign(g - p.x) * 10, z: -174.7 };
  return Math.abs(p.z + 172.7) > .5 ? { x: p.x + Math.sign(g - p.x) * .8, z: -172.6 } : { x: g, z: -172.6 };
}
function vaA(p, x, y, z, v, dt) {      // verdadero al llegar
  const o = { x, y, z }, r = rutaPiso(p, o) || pasillo(p, x, z), q = r || o, d = Math.hypot(q.x - p.x, q.z - p.z); if (!r && d < .35) { p.speed = 0; return true; }
  const x0 = p.x, z0 = p.z; walkTo(p, q.x, q.z, v, dt); p.trabado = Math.hypot(p.x - x0, p.z - z0) < v * dt * .25 ? (p.trabado || 0) + dt : 0; if (p.trabado > 1.2) { p.x += rand(-.6, .6); p.trabado = 0; } return false;
}
const miraV = (p, a, dt) => { p.a += angDiff(a, p.a) * Math.min(1, dt * 6); }, haciaV = (p, o) => Math.atan2(o.x - p.x, o.z - p.z);
function nuevoV(x, y, z, a, ropa) { const p = makeNPC(x, z, ...(ropa || [pick(PED_COLORS), pick(['#2c2d31', '#2b3f5c', '#5c5a4a', '#4a3b33'])])); p.y = y; p.a = a || 0; p.keep = true; p.loop = [{ x, z }]; p.k = 0; p.walk = 1.6; p.deT = true; peds.push(p); return p; }
const quitaV = p => { const i = peds.indexOf(p); if (i >= 0) peds.splice(i, 1); scene.remove(p.mesh); for (const c of VJ.colas) { const j = c.indexOf(p); if (j >= 0) c.splice(j, 1); } }, sigueV = p => p && !p.down && peds.includes(p);
/* ---------- viajeros: puerta → cola → control → puerta de embarque ---------- */
function nuevoViajero(fase) {
  const c = Math.random() * 2 | 0, g = pick(EMBARQUES.filter(x => Math.abs(x - CX) < 130)), p = nuevoV(CX + pick([-44, 0, 44, 88]) + rand(-2, 2), 0, -146 + rand(0, 1), Math.PI); maleta(p);
  p.v = { f: 'llega', c, g, t: 0, prisa: rand(1.7, 2.4), sitio: null }; p.guion = guionViajero; const v = p.v;
  if (fase === 'cola') { v.f = 'cola'; VJ.colas[c].push(p); const q = puestoCola(c, VJ.colas[c].length - 1); p.x = q.x; p.z = q.z; p.y = N1; } if (fase === 'puerta') { esperaV(p); p.x = v.x; p.z = v.z; p.y = N1; }
  if (fase === 'paseo') { v.f = 'control'; p.y = N1; p.x = CX + rand(-40, 40); p.z = rand(-168, -163); } return p;
}
const puestoCola = (c, i) => { const f = Math.floor(i / 6), k = i % 6; return { x: COLAS[c] + (f % 2 ? 5 - k : k) * 1.5, z: -167.6 + f * 1.7, a: Math.PI }; };
function esperaV(p) { const v = p.v, s = Math.random() < .55; v.f = 'puerta'; v.t = 0; if (s) { v.x = v.g + pick([-13, -5]) + .4 + (Math.random() * 8 | 0) * .8; v.z = gfx.low ? -181.55 : pick([-183.75, -180.15]); v.pose = Math.random() < .3 ? 'duerme' : 'sentada'; v.a = 0; } else { v.x = v.g + rand(2, 6.6); v.z = rand(-184, -180); v.pose = pick(['graba', 'relajado', 'cruzados', 'graba']); v.a = Math.PI; } if (VJ.flujo.some(o => o !== p && o.v && o.v.f === 'puerta' && Math.abs(o.v.x - v.x) < .5 && Math.abs(o.v.z - v.z) < .5)) { v.x += .8; } }
function guionViajero(p, dt) {
  const v = p.v; p.speed = 0; v.t += dt;
  if (v.f === 'llega') { const q = { x: COLAS[v.c] + 4, z: -163.4 }; if (vaA(p, q.x, N1, q.z, v.prisa, dt)) { if (VJ.colas[v.c].length < 11) { VJ.colas[v.c].push(p); v.f = 'cola'; } else v.f = 'control'; } return; }
  if (v.f === 'cola') { const i = VJ.colas[v.c].indexOf(p), q = puestoCola(v.c, Math.max(0, i)); if (!vaA(p, q.x, N1, q.z, 1.5, dt)) { v.t = 0; return; } miraV(p, i ? (Math.floor(i / 6) % 2 ? Math.PI / 2 : i % 6 ? -Math.PI / 2 : Math.PI) : Math.PI, dt); p.pose = i ? ['relajado', 'graba', 'cruzados', 'jarras'][(p.phase * 7 | 0) % 4] : 'habla'; if (!i && v.t > 10) { VJ.colas[v.c].shift(); if (p.maleta && Math.random() < .7) { p.mesh.remove(p.maleta); p.maleta = null; } v.f = 'control'; v.t = 0; } return; }
  if (v.f === 'control') { if (vaA(p, v.g + 6, N1, -179, v.prisa, dt)) esperaV(p); return; }
  if (v.f === 'puerta') { if (Math.hypot(p.x - v.x, p.z - v.z) > 1.4 || v.t < 0) { vaA(p, v.x, N1, v.z, v.prisa, dt); return; } p.x = v.x; p.z = v.z; miraV(p, v.a, dt); p.pose = v.pose; }
}
/* quien pierde el vuelo: sube corriendo, pide paso y cruza el control */
function tardon() { const p = nuevoV(CX - 44 + rand(-2, 2), 0, -146, Math.PI); maleta(p); const g = pick(EMBARQUES.filter(x => Math.abs(x - CX) < 130)); p.v = { f: 'corre', t: 0, d: 0 }; p.guion = (q, dt) => { const v = q.v; q.speed = 0; v.t += dt; if (vaA(q, g + 8, N1, -184, 5.6, dt)) { miraV(q, Math.PI, dt); q.pose = 'molesto'; if (!v.d) { v.d = 1; bubble(q, '¡Que me esperen, que ya estoy!', 'miedo'); } } else if (v.t > 3 && Math.hypot(q.x - P.x, q.z - P.z) < 22 && mismaPlanta(q, P) && !(v.g > 0)) { v.g = 9; bubble(q, pick(['¡Que pierdo el vuelo!', '¡Perdón, perdón, paso!', '¡Última llamada, que es el mío!']), 'miedo'); } v.g = (v.g || 0) - dt; }; VJ.flujo.push(p); return p; }
/* ---------- grupos fijos ---------- */
const puestoV = (x, z, a, pose, mas) => Object.assign({ x, z, a, pose }, mas);
const charla = (l, cada) => ({ l, cada, t: 3, i: 0 });
const GRUPOS = [
  { id: 'despedida', y: N1, x: CX - 19, z: -165, gente: [puestoV(0, 0, Math.PI / 2, 'abraza', { maleta: 1 }), puestoV(.62, 0, -Math.PI / 2, 'abraza'), puestoV(1.7, .5, -1.9, 'llora'), puestoV(1.5, -.8, -1.3, 'saluda', { nino: 1 })], habla: charla([[1, 'Llama en cuanto aterrices.'], [0, 'Que sí, mamá.'], [2, 'Yo no lloro. Es el aire acondicionado.'], [3, '¿Me traes un avión?'], [1, '¿Llevas el bocadillo?']], 5), alt: ['saluda', 'habla'] },
  { id: 'novios', y: N1, x: CX + 21, z: -166, gente: [puestoV(0, 0, Math.PI / 2, 'abraza', { maleta: 1 }), puestoV(.6, 0, -Math.PI / 2, 'abraza')], habla: charla([[0, 'Son solo tres meses.'], [1, 'Eso dijiste la otra vez.'], [0, 'La otra vez eran cuatro.']], 6), alt: ['habla', 'cruzados'] },
  { id: 'llegada', y: 0, x: CX - 30, z: -158, gente: [puestoV(0, 0, Math.PI, 'muestra', { cartel: 1 }), puestoV(1.1, .2, Math.PI, 'relajado'), puestoV(-1, .3, Math.PI, 'saluda', { nino: 1 })], habla: charla([[1, '¿Seguro que era hoy?'], [0, 'Lo pone en el cartel.'], [2, '¡Abuelaaa!']], 7) },
  { id: 'reclama', y: N1, x: CX + 86, z: -167.4, gente: [puestoV(0, 0, Math.PI, 'encara'), puestoV(1.6, .8, Math.PI, 'jarras')], habla: charla([[0, '¿Cómo que overbooking?'], [1, 'Déjalo, Ramón.'], [0, '¡Ni Ramón ni nada!']], 6) },
  { id: 'cafe', y: 0, x: CX + 53, z: -153.4, gente: [puestoV(-.75, 0, Math.PI / 2, 'sentada'), puestoV(.75, 0, -Math.PI / 2, 'sentada'), puestoV(4.45, 0, Math.PI / 2, 'sentada')], habla: charla([[0, 'Cinco euros un café.'], [1, 'Es que lleva vistas.']], 11) },
  { id: 'barAlto', y: N2, x: CX - 61, z: -183.4, gente: [puestoV(-.75, 0, Math.PI / 2, 'sentada'), puestoV(.75, 0, -Math.PI / 2, 'sentada')], habla: charla([[0, 'Dos horas de retraso.'], [1, 'Pues otra ronda.']], 9) },
  { id: 'mirador', y: N2, x: CX + 10, z: -186.2, gente: [puestoV(0, 0, Math.PI, 'graba'), puestoV(1.2, .1, Math.PI, 'saluda', { nino: 1 }), puestoV(-6, 0, Math.PI, 'jarras')], habla: charla([[1, '¡Ese, ese es el nuestro!'], [0, 'El nuestro es el pequeño.']], 8) },
  ...[-13.5, 13.5].map(o => ({ id: 'guardia', y: N1, x: CX + o, z: ZC + 1.4, gente: [puestoV(0, 0, 0, 'alerta', { agente: 1 })], habla: null })),
  ...[-4, 4].map(o => ({ id: 'control', y: N1, x: CX + o, z: ZC - 3.4, gente: [puestoV(0, 0, 0, o < 0 ? 'habla' : 'relajado', { uniforme: 1 })], habla: charla([[0, pick(['Líquidos y portátiles fuera.', 'El cinturón también, sí.', 'Las botas a la bandeja.'])]], 12) })),
  ...COLAS.map((x, k) => ({ id: 'mostrador' + k, y: N1, x, z: -170, gente: [puestoV(0, 0, 0, 'habla', { uniforme: 1, fijo: 1 }), puestoV(3.6, 0, 0, 'relajado', { uniforme: 1, fijo: 1 })], habla: charla([[0, '¿Ventanilla o pasillo?'], [0, 'Se pasa cuatro kilos.'], [0, 'Puerta tres. Corra un poquito.']], 10) })),
  { id: 'info', y: 0, x: CX, z: -167.3, gente: [puestoV(0, 0, 0, 'relajado', { uniforme: 1, fijo: 1 }), puestoV(.4, 2.9, Math.PI, 'habla')], habla: charla([[1, '¿Y los aseos?'], [0, 'Donde los ha dejado usted.']], 9) },
];
function guionPuesto(p, dt) {
  const g = p.puesto, G = p.grupo, x = G.x + g.x, z = G.z + g.z; p.speed = 0; if (Math.hypot(p.x - x, p.z - z) > .9) { vaA(p, x, G.y, z, 2.2, dt); return; }
  p.x = x; p.z = z; let a = g.a, q = g.pose; if (G.alt && VJ.t % 26 > 15) q = G.alt[G.gente.indexOf(g) % 2]; if (g.agente && Math.hypot(P.x - p.x, P.z - p.z) < 8 && mismaPlanta(p, P)) a = haciaV(p, P); miraV(p, a, dt); p.pose = q;
}
function montaV(G) {
  G.l = G.gente.map(g => { const p = nuevoV(G.x + g.x, G.y, G.z + g.z, g.a, g.agente ? ['#1c2f66', '#16181d'] : g.uniforme ? ['#2a2d5c', '#1b1c1f'] : null); p.puesto = g; p.grupo = G; p.guion = guionPuesto; if (g.nino) p.mesh.scale.setScalar(.64); if (g.maleta) maleta(p); if (g.agente) p.agente = true; if (g.fijo) p.fijo = true; if (g.cartel) p.mesh.userData.torso.add(new THREE.Mesh(VJ.cartel, VJ.mat)); return p; }); G.on = true;
}
function llevaV(G, dt) {
  const d = Math.hypot(P.x - G.x, P.z - G.z), lim = gfx.low ? 55 : 95;
  if (!G.on) { if (d < lim && !(G.baja > VJ.t)) montaV(G); return; }
  if (d > lim + 25) { G.l.forEach(p => sigueV(p) && quitaV(p)); G.on = false; return; }
  if (G.l.some(p => !sigueV(p)) && d > 40) { G.l.forEach(p => sigueV(p) && !enPantalla(p) && quitaV(p)); if (!G.l.some(sigueV)) { G.on = false; G.baja = VJ.t + 120; } }
  const h = G.habla; if (h && d < 11 && mismaPlanta({ y: G.y }, P) && !wanted && (h.t -= dt) <= 0) { h.t = h.cada * rand(.7, 1.2); const [q, t] = h.l[h.i++ % h.l.length], p = G.l[q]; if (sigueV(p) && !p.act && !(p.flee > 0)) bubble(p, t); }
}
/* ---------- megafonía ---------- */
const AVISOS = ['Última llamada para el vuelo a La Isla. Puerta uno.', 'El vuelo con destino a Bilbao lleva retraso. Nosotros también lo sentimos.', 'No dejen su equipaje sin vigilar. Ni el de los demás.', 'Se ruega al dueño de una maleta con ruedas que pase por información. Hay ochenta.', 'Los pasajeros a Tenerife embarcan por la puerta cinco. Con calma, que cabemos todos.', 'Se ha encontrado un niño en el mirador. Dice que no se ha perdido él.'];
function anunciaV() { const t = AVISOS[VJ.n = ((VJ.n ?? -1) + 1) % AVISOS.length]; Snd.metro('aviso'); setTimeout(() => { if (enTerminal(P) && !P.car) { Voz.di('megafonia', t, 'metro'); avisa('aviso terminal', t); } }, 750); }
/* ---------- arco del control ---------- */
function arcoV() {
  const l = P.z > ZC ? 1 : -1; if (VJ.lado && l !== VJ.lado && P.y > 3.5 && P.y < 6 && Math.abs(P.x - CX) < 8) { const arma = S.weapon !== 'punos', g = peds.find(p => p.agente && p.deT && Math.hypot(p.x - P.x, p.z - P.z) < 16); if (l < 0) { Snd.metro('aviso'); if (g) bubble(g, arma ? '¡Eso es un arma! ¡Quieto ahí!' : pick(['Pase, pase. Será el cinturón.', 'Ha pitado. Siempre pita.']), arma ? 'ira' : ''); if (arma) crime(9); } } VJ.lado = l;
}
/* ---------- todo junto ---------- */
function vaciaV() { for (const p of [...peds]) if (p.deT) quitaV(p); VJ.flujo = []; VJ.colas = [[], []]; for (const G of GRUPOS) G.on = false; VJ.vivo = false; }
escucha('luces', (cam, t) => {
  const dt = Math.min(.1, Math.max(0, t - VJ.t)); VJ.t = t; const cerca = !P.inside && Math.hypot(Math.max(0, Math.abs(P.x - CX) - 100), P.z + 168) < 90 && P.y < 40; if (!cerca) { if (VJ.vivo) vaciaV(); return; }
  if (!VJ.mat) preparaV(); if (!VJ.vivo) { VJ.vivo = true; const n = topeV(); for (let i = 0; i < n; i++) VJ.flujo.push(nuevoViajero(i < n * .42 ? 'cola' : i < n * .85 ? 'puerta' : 'paseo')); }
  for (const G of GRUPOS) llevaV(G, dt);
  if ((VJ.reparte -= dt) <= 0) { VJ.reparte = 1.6; VJ.flujo = VJ.flujo.filter(sigueV); const viejo = VJ.flujo.find(p => (p.v.f === 'puerta' && p.v.t > 80 || p.v.d && p.v.t > 60 || p.v.t > 240) && !p.act && Math.hypot(p.x - P.x, p.z - P.z) > 12 && !enPantalla(p)); if (viejo) { quitaV(viejo); VJ.flujo.splice(VJ.flujo.indexOf(viejo), 1); } if (VJ.flujo.length < topeV() && Math.hypot(P.x - CX, P.z + 146) > 14) VJ.flujo.push(nuevoViajero('llega')); }
  if (P.car || !enTerminal(P)) return; if ((VJ.prisa -= dt) <= 0) { VJ.prisa = rand(38, 60); if (!wanted) tardon(); } if ((VJ.voz -= dt) <= 0) { VJ.voz = rand(28, 45); anunciaV(); } arcoV();
});
