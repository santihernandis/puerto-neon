/* Vidas separadas: Nico y Vera van cada uno por su lado. Al cambiar, el otro está en casa o en plena ocurrencia. */
import { $, dist, pick, rand } from '../nucleo/utiles.js';
import { aporta, crime, escucha, exitCar, primera, releaseAll, save, toast } from '../nucleo/eventos.js';
import { CAST } from '../contenido/personajes.js';
import { P, S, T, cambia, cars, mate, mission, peds, wanted } from '../nucleo/estado.js';
import { scene } from '../motor/escena.js';
import { bx, gfx } from '../motor/gfx.js';
import { groundH } from '../mundo/world.js';
import { animatePerson } from '../personajes/persona.js';
import { isAir } from '../vehiculos/modelos.js';
import { LAKE, NODES, barrioAt, curbAt, edgeBy, edgePt, isWater } from '../mundo/madrid.js';
import { Snd } from '../motor/audio.js';
import { dent } from '../vehiculos/choques.js';
import { collide } from '../motor/colisiones.js';
import { burst } from '../motor/efectos.js';
import { spawnCar } from '../vehiculos/vehiculos.js';
import { laneAt } from '../vehiculos/trafico.js';
import { PED_COLORS, knock, makeNPC } from '../personajes/peatones.js';
import { clearWanted } from '../juego/policia.js';
import { dressPlayer, enterCar, heroMesh } from '../juego/jugador.js';
import { enter, leave } from '../juego/acciones.js';
import { rob } from '../juego/robos.js';
import { chute } from '../juego/paracaidas.js';
import { updateHead } from '../personajes/rostro.js';
import { POSES, YO, act, applyPose, bubble, bubbles, dropBubble, genio, huir, s_ } from '../personajes/gestos.js';
import { dressMate, hasMate, sub } from './historia.js';
import { place } from './ayudas.js';
import { miHogar } from '../juego/casas/casas.js';
Object.assign(POSES, {
  sentado: (t, n) => ({ aR: [-.75, .12], eR: [-.8 - .05 * s_(t * 9)], aL: [-.75, -.12], eL: [-.8 - .05 * s_(t * 8 + n)], lL: -1.5, lR: -1.42, kL: .25, kR: .12, down: .82, nod: .06 * s_(t * 1.3) }),
  trono: (t) => ({ aR: s_(t * .8) > .2 ? [-1.9, .5] : [-.6, .4], eR: s_(t * .8) > .2 ? [-.6 - .3 * s_(t * 5)] : [-.9], aL: [-.6, -.4], eL: [-.9], lL: -1.5, lR: -1.5, kL: 1.5, kR: 1.45, down: .3, nod: -.1, tilt: .1 * s_(t * .8) }),
  duerme: (t) => ({ aR: [-2.7, .5], eR: [-1.2], aL: [-2.7, -.5], eL: [-1.2], lean: -1.5, lL: -1.5, lR: -1.3, kR: .5, down: -.22 + .015 * s_(t * 1.6) }),
  cava: (t) => ({ aR: [-1.1 - .5 * s_(t * 3), -.1], eR: [-.5], aL: [-.8 - .5 * s_(t * 3), .25], eL: [-.9], lean: .32 + .16 * s_(t * 3), lL: -.4, kL: .5, kR: .3, down: .08, tw: .25 * s_(t * 1.5), nod: .2 }),
  dirige: (t) => { const k = (t * .55 | 0) % 3; return { aR: k === 0 ? [-1.55, 0] : k === 1 ? [-3, .1] : [-1.4, 1.2], eR: [k === 2 ? -1.1 - .8 * s_(t * 7) : -.1], aL: k === 0 ? [-.1, -1.5] : [.1, -.3], eL: [k === 0 ? 0 : -1.4], tw: .35 * (k - 1), nod: .05 * s_(t * 6) }; },
  baila: (t) => ({ aR: [-2.7 + .4 * s_(t * 5), .3], eR: [-.9 - .5 * s_(t * 5)], aL: s_(t * 1.2) > 0 ? [-2.6 - .4 * s_(t * 5), -.35] : [.3, -.75], eL: [-1], hip: .13 * s_(t * 5), lL: -.35 * Math.max(0, s_(t * 5)), kL: .7 * Math.max(0, s_(t * 5)), lR: -.35 * Math.max(0, -s_(t * 5)), kR: .7 * Math.max(0, -s_(t * 5)), tw: .4 * s_(t * 2.5), nod: -.12 }),
  agachado: (t) => ({ aR: [-1.35 + .18 * s_(t * 6), .1], eR: [-.4], aL: [-1.3, -.15], eL: [-.5 + .2 * s_(t * 5)], lL: -1.6, lR: -1, kL: 2.1, kR: 2.1, lean: .25, down: .42, nod: .2 }),
  lanza: (t) => { const k = (t % 3.2) / 3.2; return { aR: [k > .78 ? -1.4 : k > .5 ? -3.3 : -.4, .15], eR: [k > .78 ? -.1 : -1], aL: [k > .5 ? -1.3 : -.3, -.2], eL: [-.4], lean: k > .78 ? .2 : 0, tw: k > .5 && k < .78 ? .5 : 0 }; },
});

const VIDA = { v: null, props: [], gente: [], coches: [], t: 0, cambia: false, casa: null };
const HERO = ['Nico', 'Vera'], heroId = h => h ? 'vera' : 'nico';
/* ---------- ayudas para montar cada situación (u: a la derecha, f: hacia delante, desde el personaje) ---------- */
const V_ = {
  at: (u, f) => ({ x: P.x - Math.cos(P.a) * u + Math.sin(P.a) * f, z: P.z + Math.sin(P.a) * u + Math.cos(P.a) * f }),
  pon(k, f, side, extra, giro) { const p = curbAt(k, f, side, extra); P.x = p.x; P.z = p.z; P.a = p.a + (giro || 0); },
  vecino(u, f, o) {
    o = o || {}; const q = V_.at(u, f), k = makeNPC(q.x, q.z, o.camisa || pick(PED_COLORS), o.pants || '#2f3542'); k.keep = true; k.a = Math.atan2(P.x - q.x, P.z - q.z); k.loop = [{ x: q.x, z: q.z }, { x: q.x + 5, z: q.z }, { x: q.x + 5, z: q.z + 5 }, { x: q.x, z: q.z + 5 }]; k.k = 0; k.walk = 2; peds.push(k); VIDA.gente.push(k); genio(k);
    if (o.act) act(k, o.act, o.t || 60, { cerca: true, luego: () => huir(k, true) }); if (o.di) VIDA.habla.push([o.cuando || 2.6, k, o.di]); if (o.ko) knock(k, 999, false, { x: rand(-2, 2), y: 1, z: rand(-2, 2), kind: 'shot' }); return k;
  },
  coche(tipo, u, f, giro, color) { const q = V_.at(u, f), c = spawnCar(tipo, q.x, q.z, P.a + (giro || 0), color); c.keep = c.vida = true; VIDA.coches.push(c); return c; },
  sube(tipo, v, color) { const c = V_.coche(tipo, 0, 0, 0, color); c.used = true; c.driver = 'player'; P.car = c; c.v = v || 0; cambia.camIdle(9); Snd.music(true); return c; },
  caja(u, y, f, w, h, d, col, giro) { const q = V_.at(u, f), g = new THREE.Group(); bx(g, 0, 0, 0, w, h, d, col); g.position.set(q.x, y + (P.inside ? 0 : groundH(q.x, q.z)), q.z); g.rotation.y = P.a + (giro || 0); scene.add(g); VIDA.props.push(g); return g; },
  sala(id, dx, dz, a) { if (id === 'casa') { const C = miHogar(); enter(place(C.id)); [P.x, P.z] = [C.ox + C.def.libre[0], C.def.libre[1]]; P.mx = undefined; P.a = a; return; } enter(place(id)); const r = P.inside; P.x = r.ox + dx; P.z = r.oz + dz; P.a = a; },
};
/* ---------- las ocurrencias ---------- */
const VIDAS = [
  // Nico
  { id: 'casa-n', who: 0, casa: true, n: 'En casa, enganchado a la consola', pose: 'sentado', di: 'Una partida más y me acuesto. Lo dije a las cuatro.', go() { V_.sala('casa', 4.2, -1.6, Math.PI); V_.caja(-1, .08, .3, .5, .1, .5, '#d9b06a'); V_.caja(1.1, .12, .2, .12, .24, .12, '#c0392b'); } },
  { id: 'casa-n2', who: 0, casa: true, n: 'En casa, durmiendo en el suelo con la cama libre', pose: 'duerme', cam: .9, h: [2, 9], di: 'Mmm… La cama cruje. El suelo no opina.', go() { V_.sala('casa', -.5, 1.4, 0); } },
  { id: 'trono', who: 0, n: 'Colado en el Palacio Real, dando audiencia', pose: 'trono', off: [0, .75, -1.35], h: [22, 27], di: '¡Que pase el siguiente! ¿Nadie? Pues queda abolido el lunes.', go() { V_.sala('palacio', 0, -5.2, 0); } },
  { id: 'trafico', who: 0, n: 'Dirigiendo el tráfico en Callao sin que nadie se lo pida', pose: 'dirige', h: [10, 20], di: 'Tú, pasa. Tú, no. Tú… me caes mal, tú das la vuelta.', go() { P.x = NODES.CAL.x; P.z = NODES.CAL.z; P.a = 2; for (const [u, f, g] of [[1, 9, Math.PI], [-2, 15, Math.PI], [10, 1, -Math.PI / 2], [-10, -1, Math.PI / 2]]) V_.coche(pick(['taxi', 'sedan', 'furgo']), u, f, g); V_.vecino(5, 7, { act: 'graba', di: '¿Este señor es del Ayuntamiento?' }); }, tick(t) { if (t % 2.3 < .034) Snd.horn(); } },
  { id: 'hoyo', who: 0, n: 'Enterrando una alfombra en la Casa de Campo', pose: 'cava', h: [23, 28], di: 'Es una alfombra. Las alfombras también merecen descanso.', go() { P.x = -814.25; P.z = 97.5; P.a = 1; V_.caja(0, .02, 1.5, 1.3, .06, 2.4, '#2c2018', Math.PI / 2); V_.caja(1.9, .25, 1.5, 1.2, .5, 1.6, '#5b4330'); V_.caja(-2.3, .28, .8, .55, .5, 2.2, '#7a2434'); for (const d of [-.16, .16]) V_.caja(-2.3 + d, .3, 2.05, .16, .3, .34, '#1c1a1f'); const c = V_.coche('furgo', -5, -2, .6, '#8a8d80'); c.used = true; } },
  { id: 'estatua', who: 0, n: 'Discutiendo con una estatua viviente en Sol', pose: 'encara', h: [11, 21], di: '¡Has pestañeado! ¡Devuélveme el euro!', go() { P.x = -166; P.z = -38.5; P.a = 2.6; V_.caja(0, .2, 1.7, .9, .4, .9, '#8a6d1f'); V_.vecino(0, 1.7, { camisa: '#c9a227', pants: '#c9a227', act: 'aguanta', t: 9, di: '…', cuando: 2.4 }); V_.vecino(3, 2.6, { act: 'graba' }); V_.vecino(-3, 2.2, { act: 'mira', di: 'Lleva así veinte minutos.', cuando: 4.6 }); } },
  { id: 'bocadillo', who: 0, n: 'Interrogando a alguien por un bocadillo desaparecido', pose: 'jarras', arma: 'bate', h: [21, 29], di: 'Última vez que pregunto: ¿quién se ha comido mi bocadillo?', go() { V_.pon('LAV ANT', .55, 1, 1.4); V_.vecino(0, 1.7, { act: 'cubre', t: 40, di: '¡Era de mortadela! ¡Creí que era de todos!' }); V_.caja(1.3, .1, 1.2, .5, .06, .3, '#e8e2d2'); } },
  { id: 'patos', who: 0, n: 'En guerra naval con los patos del Retiro', h: [9, 20], di: '¡Ha empezado el pato! ¡El de la izquierda!', go() { P.x = LAKE.x - 12; P.z = LAKE.z; P.a = Math.PI / 2; V_.sube('lancha', 3, '#f2efe6'); VIDA.patos = [[6, 7], [2, 9], [-4, 11], [-7, 6], [8, 13]].map(([u, f]) => { const g = V_.caja(u, -.42, f, .35, .25, .6, '#f7f7f2'); bx(g, 0, .28, .28, .18, .3, .18, '#f7f7f2'); bx(g, 0, .3, .43, .1, .06, .14, '#e08a1e'); return g; }); }, tick(t) { VIDA.patos.forEach((g, i) => { g.rotation.y += .02; g.position.y = -.38 + Math.sin(t * 3 + i) * .06; }); } },
  { id: 'tablao', who: 0, n: 'Subido al tablao sin saber bailar', pose: 'baila', h: [21, 27], di: '¡Esto por bulerías se arregla! ¡Que alguien me diga qué es una bulería!', go() { V_.sala('tablao', 0, 1.2, 0); } },
  { id: 'siesta', who: 0, n: 'Echando la siesta en mitad de la Gran Vía', pose: 'duerme', h: [14, 18], di: 'Cinco minutos más, agente…', go() { const e = edgeBy('CAL', 'LUI'), p = edgePt(e, e.len * .5, 0); P.x = p.x; P.z = p.z; P.a = Math.atan2(e.dx, e.dz) + Math.PI / 2; V_.caja(0, .04, 0, 1.6, .05, 2.4, '#b08a55'); V_.coche('taxi', 7, 1, Math.PI / 2); V_.coche('sedan', -7, -1, -Math.PI / 2); V_.vecino(2, 3, { act: 'graba', di: '¿Está vivo? Ha roncado. Está vivo.' }); }, tick(t) { if (t % 3 < .034) Snd.horn(); } },
  { id: 'pelea', who: 0, n: 'Último en pie de una discusión de fútbol', pose: 'pelea', h: [22, 28], di: 'Han empezado ellos. Creo. ¿De qué hablábamos?', go() { P.x = -283; P.z = 36.5; P.a = .4; for (const [u, f] of [[2.4, 1.5], [-2, 2.6], [.6, 4], [-3, -1.4]]) V_.vecino(u, f, { ko: true }); V_.vecino(3, 5, { act: 'miedo', t: 8, di: '¡Que yo soy del mismo equipo que tú!' }); } },
  { id: 'taxista', who: 0, n: 'Taxista por accidente, con patrulla detrás', h: [18, 30], di: 'El taxímetro está apagado, señora. De nada.', go() { const e = edgeBy('CIB', 'NEP'), p = laneAt(e, 1, 20); P.x = p.x; P.z = p.z; P.a = Math.atan2(e.dx, e.dz); V_.sube('taxi', 17); crime(16); } },
  // Vera
  { id: 'casa-v', who: 1, casa: true, n: 'En casa, desmontando un motor en el salón', pose: 'agachado', di: 'Sobran tres piezas. Siempre sobran tres piezas. Y luego arranca.', go() { V_.sala('casa', .5, .5, 0); V_.caja(0, .4, 1.1, 1.1, .7, .8, '#6d7278'); V_.caja(0, .8, 1.1, .7, .15, .5, '#c0392b'); for (const [u, f] of [[1.2, .4], [-1.1, .3], [1.5, 1.3], [-1.6, 1.4]]) V_.caja(u, .06, f, .25, .1, .2, '#3a3f45', u); } },
  { id: 'casa-v2', who: 1, casa: true, n: 'En casa, gritándole a la televisión', pose: 'encara', di: '¡Esa curva se toma por dentro! ¡Por dentro! ¡Cobran por esto!', go() { V_.sala('casa', 4.6, -2.4, Math.PI); } },
  { id: 'pesca', who: 1, n: 'Pescando con granadas en el embarcadero', pose: 'lanza', arma: 'granada', h: [6, 21], di: 'Tres lubinas y medio patinete. La caña está sobrevalorada.', go() { P.x = -82; P.z = 432; P.a = 0; V_.caja(1.3, .5, -.6, .6, .4, .6, '#2a6f97'); V_.caja(1.3, .75, -.6, .5, .08, .16, '#b9c6cc', .5); }, tick(t) { if ((t + 1.1) % 3.2 < .034) { const x = P.x + rand(-9, 9), z = P.z + rand(20, 26); Snd.boom(); burst(x, .4, z, ['#dff4ff', '#8fd3ee', '#ffffff'], gfx.flat ? 14 : 34, 11, .9); } } },
  { id: 'salto', who: 1, n: 'Cayendo sobre las Cuatro Torres por una apuesta', h: [8, 19], di: '¡Me debes veinte euros, Bruno!', go() { P.x = -22; P.z = -457; P.a = 1.8; P.y = 330; P.vy = -4; P.air = true; } },
  { id: 'doblefila', who: 1, n: 'Dando una clase práctica sobre la doble fila', pose: 'pelea', arma: 'bate', h: [9, 22], di: '¡Doble fila! ¡Y sin intermitente! ¡Esto es pedagogía!', go() { V_.pon('ALC RNE', .4, 1, -.6, Math.PI); const c = V_.coche('sedan', 0, 2.6, Math.PI / 2, '#f4f1ea'); for (const [u, f] of [[-1.2, 1.7], [.4, 1.7], [1.6, 1.8]]) { const q = V_.at(u, f); dent(c, q.x, q.z, Math.sin(P.a), Math.cos(P.a), 17); } V_.vecino(3.4, .6, { act: 'manos', t: 30, di: '¡Que era un minuto! ¡Un minutito!' }); }, tick(t) { P.poseK = t % 1.1 < .3 ? 1 : 0; if (t % 1.1 < .034) { Snd.punch(); const q = V_.at(0, 1.7); burst(q.x, 1, q.z, ['#cfe8ff', '#ffffff'], 5, 3, .4); } } },
  { id: 'patrulla', who: 1, n: 'Llevándose piezas de una patrulla en la puerta de la comisaría', pose: 'agachado', h: [0, 6], di: 'Tomo prestado el alternador. Ellos toman prestados mis impuestos.', go() { V_.pon('TRI QUE', .4, -1, -.2, Math.PI); const c = V_.coche('poli', 0, 3, 0); c.hp = 45; const q = V_.at(0, .8); dent(c, q.x, q.z, Math.sin(P.a), Math.cos(P.a), 9); V_.caja(1.4, .2, .5, .5, .4, .4, '#6d7278'); V_.caja(1.9, .06, 1, .2, .1, .3, '#3a3f45'); } },
  { id: 'tanque', who: 1, n: 'Probando un tanque que «estaba abierto»', h: [7, 21], di: 'Solo quería ver los mandos. Pues ya los he visto. Son buenísimos.', go() { const e = edgeBy('RNE', 'RTE'), p = edgePt(e, e.len * .3, 0); P.x = p.x; P.z = p.z; P.a = Math.atan2(e.dx, e.dz); for (const [u, f] of [[2.2, 11], [-2.4, 17], [1, 25]]) V_.coche(pick(['sedan', 'taxi', 'deportivo']), u, f, rand(-1, 1)); V_.sube('tanque', 8, '#5f6b45'); crime(32); } },
  { id: 'megafono', who: 1, n: 'Dando los buenos días en helicóptero, a las seis', h: [6, 8], di: '¡Señora del quinto! ¡Esas sábanas se le van a mojar!', go() { P.x = -172; P.z = -20.5; P.a = 0; const c = V_.sube('heli', 0); c.y = P.y = 46; } },
  { id: 'ajedrez', who: 1, n: 'Perdiendo al ajedrez con muy mala deportividad', pose: 'encara', h: [10, 20], di: 'Eso no es jaque. Eso es una provocación.', go() { P.x = -271; P.z = 63.5; P.a = Math.PI; for (let i = 0; i < 7; i++) V_.caja(rand(-1.8, 1.8), .06, rand(-.6, 1.2), .1, .12, .1, i % 2 ? '#f2ecdf' : '#241c18', i); V_.vecino(2.6, 1.6, { act: 'mira', di: 'Es la cuarta mesa que tira.' }); } },
  { id: 'nomires', who: 1, n: 'Alejándose de un coche de la inmobiliaria con mucho estilo', pose: 'relajado', h: [20, 29], di: 'No mires atrás. No mires atrás. Bueno, un poquito.', go() { const e = edgeBy('GAL', 'CIB'), p = edgePt(e, e.len * .45, 0); P.x = p.x; P.z = p.z; P.a = Math.atan2(e.dx, e.dz); const c = V_.coche('deportivo', .8, -10, .5, '#16161c'); c.burn = 2.2; c.used = true; } },
  { id: 'disco', who: 1, n: 'Ganando un concurso de baile al que no está apuntada', pose: 'baila', h: [23, 29], di: '¡Dejadme sitio! ¡Que me lesiono!', go() { V_.sala('disco', 0, 1.5, 0); } },
  { id: 'moto', who: 1, n: 'Enseñando a la policía cómo se toma una curva', h: [9, 23], di: '¡Os espero en Cibeles! ¡Traed merienda!', go() { const e = edgeBy('ATO', 'NEP'), p = laneAt(e, 1, 25); P.x = p.x; P.z = p.z; P.a = Math.atan2(e.dx, e.dz); V_.sube('moto', 22, '#ff4fa3'); crime(16); } },
  { id: 'vela', who: 1, n: 'Durmiendo la mona en el suelo de la Almudena', pose: 'duerme', cam: .9, h: [5, 10], di: '¿Ya es la hora? ¿De qué? Da igual, no voy.', go() { V_.sala('catedral', 0, 3, 0); } },
];
function limpiaVida() {
  for (const g of VIDA.props) scene.remove(g); VIDA.props = []; for (const k of VIDA.gente) k.keep = false; VIDA.gente = []; for (const c of VIDA.coches) c.keep = false; VIDA.coches = []; VIDA.v = null; VIDA.habla = []; VIDA.patos = null;
}
function eligeVida(h) {
  const S_v = S.vistas || (S.vistas = []); let l = VIDAS.filter(v => v.who === h && !!v.casa === (Math.random() < .3) && !S_v.includes(v.id));
  if (!l.length) { S.vistas = S_v.filter(id => VIDAS.find(v => v.id === id)?.who !== h).concat(S_v.filter(id => VIDAS.find(v => v.id === id)?.who === h).slice(-1)); l = VIDAS.filter(v => v.who === h && !S.vistas.includes(v.id)); }
  const v = pick(l); S.vistas.push(v.id); return v;
}
function montaVida(v) {
  limpiaVida(); P.y = P.vy = 0; P.air = P.chute = P.run = false; P.trato = null; P.speed = 0; P.stun = 0;
  if (v.h && !(S.time >= v.h[0] && S.time <= v.h[1]) && !(S.time + 24 <= v.h[1])) S.time = rand(v.h[0], v.h[1]) % 24;
  VIDA.habla = [[.7, null, v.di]]; v.go(); if (v.arma) { if (!(S.ammo[v.arma] > 0)) S.ammo[v.arma] = v.arma === 'bate' ? 1 : 3; S.weapon = v.arma; } else if (!P.car) S.weapon = 'punos';
  if (!P.inside && !P.car && P.y < 1 && !(v.id === 'pesca')) collide(P, .55, 0);
  VIDA.v = v; VIDA.t = 0; VIDA.sala = P.inside; VIDA.x = P.x; VIDA.z = P.z; if (v.pose) { P.pose = v.pose; P.poseT = 1e4; P.pw = 1; P.pc = null; }
  // la cámara empieza de cara, para que se vea qué está haciendo
  cambia.camYaw(P.car || P.inside ? P.a : P.a + 2.5); cambia.camPitch(.3); cambia.camIdle(P.car ? 9 : 0);
}
function updateVida(dt) {
  if (P.inside && P.inside.casa && VIDA.casa === null) VIDA.casa = hasMate() && !conmigo() && !VIDA.v && !(S.otro && Date.now() - S.otro.cuando < 45000) && Math.random() < .4 ? otroEnCasa() : false;
  if (!P.inside && VIDA.casa !== null) { if (VIDA.casa) scene.remove(VIDA.casa.mesh); VIDA.casa = null; }
  if (VIDA.casa) { const k = VIDA.casa, d = dist(k, P); k.mesh.position.set(k.x, 0, k.z); k.mesh.rotation.set(0, k.a, 0, 'YXZ'); animatePerson(k.mesh, T, 0, false); applyPose(k.mesh, k, dt); updateHead(k.mesh, d, 'calido', P, dt); }
  const v = VIDA.v; if (!v) return; VIDA.t += dt;
  for (let i = VIDA.habla.length - 1; i >= 0; i--) { const h = VIDA.habla[i]; if (VIDA.t > h[0]) { VIDA.habla.splice(i, 1); h[1] ? !h[1].down && bubble(h[1], h[2]) : v.pose && !P.inside ? bubble(YO, h[2], 'yo') : sub(heroId(v.who), h[2]); } }
  if (v.tick && (P.pose === v.pose || !v.pose) && VIDA.t < 90) v.tick(VIDA.t);
  if (v.off && P.pose === v.pose) { P.mesh.position.x += v.off[0]; P.mesh.position.y += v.off[1]; P.mesh.position.z += v.off[2]; }
  if (v.pose && P.pose !== v.pose && P.poseT > 100) P.poseT = 0;
  if (P.dead || mission || VIDA.sala !== P.inside || Math.hypot(P.x - VIDA.x, P.z - VIDA.z) > 75) limpiaVida();
}
function otroEnCasa() {
  const h = S.hero ? 0 : 1, r = P.inside, k = { x: r.ox + r.def.libre[0], z: r.def.libre[1], a: h ? .5 : Math.PI * .8, mesh: heroMesh(h), pose: h ? 'agachado' : 'sentado', phase: 2, speed: 0 }; scene.add(k.mesh); return k;
}
const EN_CASA = { vera: ['Si vienes a pedirme el coche, no.', '¿Tú no vivías en la calle hoy?', 'Hay tortilla. Con cebolla. No se discute.'], nico: ['Chist. Que voy ganando.', '¿Has traído pan?', 'Hoy no salgo. Hoy soy un ciudadano ejemplar.'] };
const nearOtro = () => VIDA.casa && dist(VIDA.casa, P) < 2.3 ? { label: 'Hablar con ' + HERO[S.hero ? 0 : 1], run: () => { const id = heroId(S.hero ? 0 : 1); sub(id, pick(EN_CASA[id])); } } : null;

/* ---------- ¿van juntos? Solo en las misiones de los dos ---------- */
const misionDeDos = () => !!mission && (typeof mission.d.duo === 'function' ? !!mission.d.duo(mission) : !!mission.d.duo);
const conmigo = () => hasMate() && (misionDeDos() || mate.adios > 0);

/* ---------- cambiar de vida ---------- */
function guardaVida() {
  const c = P.car, h = P.inside ? P.back : P;
  return { h: S.hero, x: h.x, z: h.z, a: P.a, hp: S.hp, armor: S.armor, weapon: S.weapon, sala: P.inside ? P.inside.id : null, car: c && !isAir(c) ? c.type : null, color: c && c.color, cuando: Date.now() };
}
function swapHero(forzada) {
  if (VIDA.cambia) return;
  if (!hasMate()) return toast('Aún trabajas en solitario');
  if (P.dead || P.stun > 0 || rob) return toast('Ahora no');
  if (misionDeDos() && !forzada) return cambioEnMision();
  if (mission) return toast('Termina antes la misión');
  if (!forzada) { if (wanted) return toast('Despista antes a la policía'); if (P.air || P.y > 2 || (P.car && isAir(P.car) && P.car.y > 1)) return toast('Aterriza primero'); }
  const de = P.inside ? { x: P.back.x, z: P.back.z } : { x: P.x, z: P.z }, h = S.hero ? 0 : 1, mia = guardaVida(), suya = S.otro && S.otro.h === h ? S.otro : null; VIDA.cambia = true; mate.adios = 0;
  const llega = () => {
    if (P.car) { const c = P.car; exitCar(true); if (VIDA.coches.includes(c)) VIDA.coches.splice(VIDA.coches.indexOf(c), 1); } if (P.inside) leave(); clearWanted(); cambia.taxi(null); if (VIDA.casa) { scene.remove(VIDA.casa.mesh); } VIDA.casa = null; limpiaVida(); while (bubbles.length) dropBubble(0);
    S.hero = h; S.otro = mia; S.hp = suya ? Math.max(40, suya.hp) : 100; S.armor = suya ? suya.armor : 0; S.weapon = suya && (suya.weapon === 'punos' || S.ammo[suya.weapon] > 0) ? suya.weapon : 'punos'; dressPlayer(); chute.visible = false;
    if (!forzada && suya && Date.now() - suya.cuando < 45000) { P.x = suya.x; P.z = suya.z; P.a = cambia.camYaw(suya.a); P.y = P.vy = 0; if (suya.car) { const c = cars.find(k => k.type === suya.car && !k.driver && !k.dead && dist(k, P) < 6) || spawnCar(suya.car, P.x, P.z, P.a, suya.color); enterCar(c); } else { collide(P, .55, 0); if (suya.sala) enter(place(suya.sala)); } }
    else montaVida(forzada || eligeVida(h));
    P.mesh.visible = !P.car; toast('', 0); return P.inside ? { x: P.back.x, z: P.back.z } : { x: P.x, z: P.z };
  };
  planoCambio(de, h, llega, () => { VIDA.cambia = false; save(); });
}
// en las misiones de los dos, el cambio es inmediato y en el sitio
function cambioEnMision() {
  S.hero = S.hero ? 0 : 1; if (!P.car && !P.inside && P.y < 1 && !mate.ride && dist(mate, P) < 60 && !isWater(mate.x, mate.z)) { const x = P.x, z = P.z; P.x = mate.x; P.z = mate.z; mate.x = x; mate.z = z; cambia.camYaw(P.a = mate.a); }
  dressPlayer(); dressMate(); toast(S.hero ? 'Vera\nConduce mejor' : 'Nico\nAtraca más rápido'); save();
}
/* ---------- transición: una línea de metro sobre el plano une a los dos ---------- */
function planoCambio(de, h, llega, fin) {
  cambia.paused(true); releaseAll(); Snd.engine(-1); Snd.siren(0); const el = $('cambio'), cvs = $('cambioCv'), g = cvs.getContext('2d'); el.classList.add('on');
  const W = cvs.width = Math.min(1100, innerWidth), H = cvs.height = Math.round(W * innerHeight / innerWidth), t0 = performance.now(), D = VIDA.rapido ? 60 : 2300, col = h ? '#8dff9a' : '#ff8fc0'; let a = null, hora = S.time; const h0 = S.time;
  const { MAP, mapBase } = primera('plano'), px = p => [(p.x - MAP.x0) * MAP.s, (p.z - MAP.z0) * MAP.s];
  const paso = now => {
    const k = Math.min(1, (now - t0) / D); if (!a && k > .22) { a = llega(); hora = S.time; $('cambioQuien').textContent = CAST[heroId(h)][0]; $('cambioQuien').style.color = col; $('cambioDonde').textContent = barrioAt(a.x, a.z); }
    const A = px(de), B = px(a || de), c = Math.min(1, Math.max(0, (k - .24) / .5)), e = c * c * (3 - 2 * c), v = Math.min(W, H) / (MAP.s * (260 + 330 * Math.sin(e * Math.PI))), dx = B[0] - A[0], dz = B[1] - A[1], q = Math.min(Math.abs(dx), Math.abs(dz)), M = Math.abs(dx) > Math.abs(dz) ? [B[0] - Math.sign(dx) * q, A[1]] : [A[0], B[1] - Math.sign(dz) * q];
    const l1 = Math.hypot(M[0] - A[0], M[1] - A[1]), l2 = Math.hypot(B[0] - M[0], B[1] - M[1]), s = e * (l1 + l2), pt = s < l1 ? [A[0] + (M[0] - A[0]) * s / (l1 || 1), A[1] + (M[1] - A[1]) * s / (l1 || 1)] : [M[0] + (B[0] - M[0]) * (s - l1) / (l2 || 1), M[1] + (B[1] - M[1]) * (s - l1) / (l2 || 1)];
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#1f8aa6'; g.fillRect(0, 0, W, H); g.setTransform(v, 0, 0, v, W / 2 - pt[0] * v, H / 2 - pt[1] * v); g.drawImage(mapBase, 0, 0); g.fillStyle = '#140f2a99'; g.fillRect(-3000, -3000, 8000, 8000);
    g.lineCap = g.lineJoin = 'round'; g.lineWidth = 11 / v; g.strokeStyle = col; g.beginPath(); g.moveTo(...A); if (s > l1) g.lineTo(...M); g.lineTo(...pt); g.stroke();
    for (const [p, on] of [[A, true], [B, c >= 1]]) if (on) { g.beginPath(); g.arc(p[0], p[1], 11 / v, 0, 7); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 5 / v; g.strokeStyle = '#140f2a'; g.stroke(); }
    const ho = (h0 + ((hora - h0 + 24) % 24) * e) % 24; $('cambioHora').textContent = String(ho | 0).padStart(2, '0') + ':' + String(ho % 1 * 60 | 0).padStart(2, '0');
    el.style.opacity = Math.min(1, k / .1, (1 - k) / .12); if (k < 1) return requestAnimationFrame(paso);
    el.classList.remove('on'); cambia.paused(false); fin();
  };
  $('cambioQuien').textContent = CAST[heroId(1 - h)][0]; $('cambioQuien').style.color = '#fff'; $('cambioDonde').textContent = barrioAt(de.x, de.z); requestAnimationFrame(paso);
}

escucha('vida', updateVida); aporta('situación', () => VIDA.v);

export { HERO, VIDA, VIDAS, conmigo, limpiaVida, misionDeDos, nearOtro, swapHero };
