/* Trato con la gente: hablar, provocar y atracar; carácter, emociones y lenguaje corporal */
import { $, angDiff, clamp, dist, pick, rand } from '../nucleo/utiles.js';
import { avisa, crime, earn, hurt, maybeCrime, primera, toast } from '../nucleo/eventos.js';
import { DICHOS, HABITANTES } from '../contenido/habitantes.js';
import { P, S, T, armed, melee_, mission, peds, taxi } from '../nucleo/estado.js';
import { camera } from '../motor/escena.js';
import { alturaDe } from '../motor/relieve.js';
import { bx } from '../motor/gfx.js';
import { barrioAt } from '../mundo/madrid.js';
import { mismaPlanta } from './pisos.js';
import { walkTo } from './peatones.js';
import { guia, motivoDe, tapado } from './vida_calle.js';
/* ---------- posturas: giros de cada articulación [x, z]; se mezclan con suavidad sobre la animación base ---------- */
const s_ = Math.sin, wob = (t, n) => s_(t * 1.9 + n) * .6 + s_(t * 3.1 + n * 2.3) * .4;
const POSES = {
  habla: (t, n) => ({ aR: [-.45 - .3 * wob(t * 1.6, n), .16], eR: [-1.25 - .4 * s_(t * 4.1 + n)], aL: [-.2 - .22 * Math.max(0, wob(t * 1.3, n + 4)), -.14], eL: [-.7 - .5 * Math.max(0, s_(t * 2.7 + n))], hip: .035 * s_(t * .9 + n), nod: .05 * s_(t * 4.6), tw: .1 * s_(t * 1.4 + n), kL: .12 }),
  jarras: (t, n) => ({ aR: [.28, .72], eR: [-.45, -1.55], aL: [.28, -.72], eL: [-.45, 1.55], hip: .06, nod: .04 * s_(t * 2), kR: .2, tw: .04 * s_(t + n) }),
  cruzados: (t, n) => ({ aR: [-.5, .02], eR: [-1.05, -1.25], aL: [-.42, -.02], eL: [-1.12, 1.25], hip: -.045, tilt: .1, nod: .03 * s_(t * 1.7 + n), kL: .18 }),
  relajado: (t, n) => ({ aR: [-.12, .1], eR: [-.45], aL: [-.35, -.1], eL: [-1.15 + .1 * s_(t + n)], hip: .05 * s_(t * .5 + n), kR: .15, tilt: .05 * s_(t * .7) }),
  risa: (t) => ({ aR: [-.55, -.1], eR: [-1.7], aL: [-.1, -.2], eL: [-.5], lean: .1 + .05 * s_(t * 13), nod: .2 * s_(t * 13), kL: .2, kR: .2 }),
  encara: (t, n) => ({ aR: s_(t * 2.2 + n) > .1 ? [-1.25 + .12 * s_(t * 11), 0] : [.3, .75], eR: s_(t * 2.2 + n) > .1 ? [-.35] : [-.5], aL: [.25, -.7 - .15 * s_(t * 3)], eL: [-.55], lean: .13, nod: .1 * s_(t * 7), hip: .03 * s_(t * 5), tw: .12 * s_(t * 3) }),
  empuja: () => ({ aR: [-1.5, -.08], eR: [-.1], aL: [-1.5, .08], eL: [-.1], lean: .26, lR: -.5, lL: .35 }),
  molesto: (t) => ({ aR: [-1.1 - .35 * s_(t * 7), .2], eR: [-1.1], aL: [.05, -.25], eL: [-.4], lean: -.05, nod: .06 * s_(t * 6), tilt: -.12, tw: .18 }),
  miedo: (t, n) => ({ aR: [-1.05 + .03 * s_(t * 31), -.1], eR: [-1.45 + .04 * s_(t * 27)], aL: [-1.15 + .03 * s_(t * 29 + n), .1], eL: [-1.3], lean: -.15, nod: -.1, kL: .32, kR: .22, lL: -.18, tw: .03 * s_(t * 23), hip: .012 * s_(t * 33) }),
  manos: (t, n) => ({ aR: [-2.55 + .05 * s_(t * 17), .32], eR: [-.55], aL: [-2.6 + .05 * s_(t * 19 + n), -.32], eL: [-.5], lean: -.06, nod: .08 * s_(t * 3), kL: .24, kR: .24, lL: -.12, lR: -.12, hip: .01 * s_(t * 30) }),
  cartera: (t, n, k) => k < .5 ? { aR: [.45, .15], eR: [-.9], aL: [-2.3, -.35], eL: [-.7], nod: .25, kL: .24, kR: .24 } : { aR: [-1.35 + .04 * s_(t * 25), .05], eR: [-.15], aL: [-2.2, -.3], eL: [-.7], lean: -.08, nod: .15, kL: .24, kR: .24 },
  llama: (t, n) => ({ aR: [-.95, .28], eR: [-2.25], aL: [-.35 - .4 * Math.abs(s_(t * 2.6 + n)), -.2], eL: [-1.1 - .4 * s_(t * 5)], tilt: -.16, hip: .05 * s_(t * 1.7), tw: .35 * s_(t * .9 + n), nod: .06 * s_(t * 5) }),
  graba: (t) => ({ aR: [-1.35 + .02 * s_(t * 2), -.14], eR: [-.45], aL: [-1.25, .2], eL: [-.65], lean: -.03, kR: .15 }),
  huye: (t, n) => ({ aR: [-1.7 + .8 * s_(t * 13 + n), .5], eR: [-.9], aL: [-1.7 - .8 * s_(t * 13 + n), -.5], eL: [-.9], lean: .2, tw: .1 * s_(t * 11), back: s_(t * 1.7 + n) > .55 ? 1 : 0 }),
  cubre: (t, n) => ({ aR: [-2.5, -.35], eR: [-1.9 + .03 * s_(t * 29)], aL: [-2.5, .35], eL: [-1.9], lean: .42, nod: .5, lL: -1.55, lR: -1.25, kL: 2.2, kR: 2.1, down: .5, hip: .008 * s_(t * 35 + n) }),
  // tiro y detención
  apunta: (t, n) => ({ lean: .1, lL: -.42, kL: .55, lR: .16, kR: .42, down: .055 + .004 * s_(t * 2 + n), nod: .06 }),
  rodilla: () => ({ lean: .06, lL: -1.5, kL: 1.5, lR: .04, kR: 1.52, down: .45, nod: .03 }),
  agazapado: (t, n) => ({ aR: [-1.15, -.1], eR: [-1.75], aL: [-1.0, .12], eL: [-1.6], lean: .3, lL: -1.75, kL: 1.95, lR: -.35, kR: 1.75, down: .5, nod: .12 + .05 * s_(t * 1.3 + n), tw: .2 * s_(t * .8 + n) }),
  pegado: (t, n) => ({ aR: [-.75, -.12], eR: [-1.95], aL: [-.65, .14], eL: [-1.75], lean: -.04, lL: -.14, kL: .26, lR: .1, kR: .22, down: .02, tw: .22 * s_(t * .7 + n), nod: .05 }),
  alerta: (t, n) => ({ aR: [-.5, -.1], eR: [-.7], aL: [-.55, .1], eL: [-.8], nod: .1, kL: .12, tw: .12 * s_(t * .8 + n) }),
  // k: pasos de la rendición (detencion.js); de 10 a 11, las manos van a la espalda
  rendido: (t, n, k) => {
    const e = (a, d) => { const x = clamp((k - a) / d, 0, 1); return x * x * (3 - 2 * x); }, m = (a, b, q) => a + (b - a) * q, u = e(1.2, 1.3), c = e(2.5, 1.1), r1 = e(3.6, 1), r2 = e(4.7, 1), x = e(10, 1), tr = .02 * s_(t * 17 + n) * (1 - x);
    const ax = m(m(m(-.1, -2.5, u), -2.62, c), .62, x) + tr, az = m(m(m(.1, .3, u), .62, c), -.02, x), ex = m(m(m(-.25, -.45, u), -2.2, c), -.4, x), ez = m(m(0, -.35, c), -.95, x);
    return { aR: [ax, az], eR: [ex, ez], aL: [ax - tr * 2, -az], eL: [ex, -ez], lL: m(-1.5 * r1, .04, r2), kL: 1.52 * r1, lR: .04 * r1, kR: 1.52 * r1, down: .455 * r1, nod: .12 * c + .22 * x, lean: .04 * r1 + .07 * x + .1 * Math.sin(Math.PI * r1) };
  },
  esposa: t => ({ aR: [-.85 + .06 * s_(t * 5), -.12], eR: [-.45 + .1 * s_(t * 7)], aL: [-.85 - .06 * s_(t * 6), .12], eL: [-.45], lean: .42, lL: -.75, kL: .95, lR: -.3, kR: .75, down: .14, nod: .3 }),
  registra: (t, n, k) => ({ aR: [-1.05 + .22 * s_(k * 7), -.05 + .2 * s_(k * 4)], eR: [-.25 - .15 * s_(k * 9)], aL: [-.75, .1 * s_(k * 5)], eL: [-.55], lean: .5, lL: -1.75, kL: 1.7, lR: -.25, kR: 1.75, down: .47, nod: .25, tw: -.12 }),
  pelea: (t, n, k) => ({ aR: k > 0 ? [-1.5, -.1] : [-.95 + .06 * s_(t * 6), .05], eR: k > 0 ? [-.05] : [-1.95], aL: [-1.15 + .06 * s_(t * 6 + 1), .05], eL: [-1.7], lean: .1 + (k > 0 ? .12 : 0), lL: -.25, lR: .22, kL: .3, kR: .25, tw: k > 0 ? .35 : -.18 + .06 * s_(t * 6), nod: .12, down: .03 + .02 * s_(t * 9) }),
};
// el teléfono aparece en la mano mientras llama o graba
function cosaMovil(u, o) { if (o.phone === undefined) return; const want = o.pose === 'llama' || o.pose === 'graba'; if (want && !o.phone) o.phone = bx(u.hand, 0, .0, .03, .035, .14, .075, '#15171b'); else if (!want && o.phone) { u.hand.remove(o.phone); o.phone = null; } }
const JO = { aR: 'armR', aL: 'armL', eR: 'elbR', eL: 'elbL', lR: 'legR', lL: 'legL', kR: 'kneeR', kL: 'kneeL' }, EXTRA = ['lean', 'hip', 'nod', 'tilt', 'tw', 'down', 'back'];
// o: quien actúa (pose, poseK, phase); se llama justo después de la animación de andar
function applyPose(mesh, o, dt) {
  const u = mesh.userData, on = o.pose && !(u.cuerpo && u.cuerpo.gesto(o.pose, o.speed > .3)) && POSES[o.pose]; o.pw = clamp((o.pw || 0) + (on ? dt * 5 : -dt * 4), 0, 1); cosaMovil(u, o); if (!o.pw) { o.pc = null; return; }
  const c = o.pc || (o.pc = {}), w = o.pw * o.pw * (3 - 2 * o.pw), r = Math.min(1, dt * 11), P2 = on ? on(T, o.phase || 0, o.poseK || 0) : null, moving = o.speed > .3;
  for (const k in JO) { const g = u[JO[k]]; let t = P2 && P2[k]; if (typeof t === 'number') t = [t]; if (moving && 'lRlLkRkL'.includes(k)) t = null; const has = k + '1'; if (t) { if (c[k] === undefined) { c[k] = g.rotation.x; c[k + 'z'] = g.rotation.z; c[has] = 0; } c[k] += (t[0] - c[k]) * r; if (t[1] !== undefined) c[k + 'z'] += (t[1] - c[k + 'z']) * r; c[has] = Math.min(1, c[has] + dt * 6); } else if (c[has]) c[has] = Math.max(0, c[has] - dt * 5); if (c[has]) { const v = w * c[has]; g.rotation.x += (c[k] - g.rotation.x) * v; g.rotation.z += (c[k + 'z'] - g.rotation.z) * v; } }
  for (const k of EXTRA) c[k] = (c[k] || 0) + (((P2 && P2[k]) || 0) - (c[k] || 0)) * r;
  // inclinar el cuerpo entero y compensar con las piernas para que los pies no se despeguen
  mesh.rotation.x += c.lean * w; mesh.rotation.z += c.hip * w; if (!moving) { u.legL.rotation.x -= c.lean * w; u.legR.rotation.x -= c.lean * w; u.legL.rotation.z = u.legR.rotation.z = -c.hip * w; } mesh.position.y -= c.down * w * mesh.scale.y;
  u.torso.rotation.y = c.tw * w * .5; if (u.neck) { u.neck.rotation.x = c.nod * w; u.neck.rotation.z = c.tilt * w; if (c.back > .1) u.neck.rotation.y = 1.1 * c.back * w; }
}

/* ---------- bocadillos sobre las cabezas ---------- */
const bubbles = [], bv = new THREE.Vector3();
function bubble(who, text, cls) {
  let b = bubbles.find(k => k.who === who); if (!b) { if (bubbles.length > 4) dropBubble(0); b = { who, el: document.createElement('div') }; $('bubbles').appendChild(b.el); bubbles.push(b); } b.el.className = 'bub ' + (cls || ''); b.el.textContent = text; b.t = 1.8 + text.length * .055; return b;
}
function dropBubble(i) { bubbles[i].el.remove(); bubbles.splice(i, 1); }
function updateBubbles(dt) {
  for (let i = bubbles.length - 1; i >= 0; i--) { const b = bubbles[i], m = b.who.mesh; b.t -= dt; if (b.t <= 0 || b.who.down || !m || !m.visible) { dropBubble(i); continue; } bv.set(m.position.x, m.position.y + alturaDe(m.position.x, m.position.z) + (b.who.alto || 2.35), m.position.z).project(camera); if (bv.z > 1 || Math.abs(bv.x) > 1.1) { b.el.style.opacity = 0; continue; } b.el.style.opacity = Math.min(1, b.t * 3); b.sx = clamp((bv.x + 1) / 2 * innerWidth, 95, innerWidth - 95); b.sy = Math.max(44, (1 - bv.y) / 2 * innerHeight); for (const o of bubbles) if (o !== b && o.sx && bubbles.indexOf(o) > i && Math.abs(o.sx - b.sx) < 190 && Math.abs(o.sy - b.sy) < 40) b.sy = Math.max(40, o.sy - 42); b.el.style.transform = `translate(${b.sx | 0}px,${b.sy | 0}px) translate(-50%,-100%)`; }
}

/* ---------- carácter ---------- */
const GENIO = { miedoso: { f: .4, e: -.15 }, simpatico: { f: .08, e: -.1 }, borde: { f: 0, e: .22 }, chulo: { f: -.15, e: .38 }, valiente: { f: -.3, e: .12 } };
const DICE = {
  tu: ['Buenas. ¿Todo bien?', 'Oye, una cosita.', '¿Qué se cuece por aquí?'], pulla: ['¿Tú qué miras, espantapájaros?', 'Con esa cara, ¿cobras entrada?', '¡Aparta, que tapas el sol!', '¿Te has vestido a oscuras?'], dame: ['La cartera. Despacito.', 'Suelta lo que lleves. Ya.', 'Esto es un atraco. Sin tonterías.'],
  arma: ['Oiga… ¿eso es de verdad?', 'Guarda eso, por favor te lo pido.', 'Yo no he visto nada, ¿eh? Nada.'], frio: ['Contigo no tengo nada que hablar.', 'Que me dejes en paz.', 'Ni agua te doy.'], molesto: ['Muy gracioso. Mucho.', 'Ay, qué pereza de gente.', 'Pues anda que tú.', '¿Has terminado?'],
  encara: ['¿Cómo has dicho? Repítelo.', '¡Eso me lo dices a la cara!', '¡Tú a mí no me hablas así!', '¿Buscas jaleo? Lo has encontrado.'], pelea: ['¡Se acabó, ven aquí!', '¡Te vas a enterar!', '¡Sujetadme el abrigo!'], susto: ['Vale, vale… ya me voy.', '¡No me hagas nada!', '¡Tranquilo, tranquilo!'], huye: ['¡Socorro!', '¡Que está fatal!', '¡Ay, madre!', '¡Corred!'],
  manos: ['¡Toma, toma, llévatelo!', '¡Tengo hijos! Bueno, un gato.', '¡No dispares, por favor!'], da: ['Es todo lo que llevo, te lo juro.', 'Ahí va. El bonobús me lo dejas, ¿no?', 'Toma. Hoy era día de cobro…'], no: ['¿Con quién te crees que hablas? ¡Ni hablar!', '¡A mí no me atraca nadie!', '¡Inténtalo, valiente!'], llama: ['¿Policía? ¡Me acaban de atracar!', '¡Sí, sí, en plena calle!', '¡Vengan rápido, por favor!'], cuelga: ['¡No, no, era mi madre!', '¡Cuelgo, cuelgo!'], choque: ['¡Eh! ¡Mira por dónde vas!', '¡Los codos, por favor!', '¡Que hay más gente!'], risa: ['¡Ja! Eso te lo compro.', '¡Qué cosas tienes!'], mirones: ['¿Has visto eso?', 'Uy, uy, uy…', 'Esto lo subo.'], paz: ['Bah, no mereces la pena.', 'La próxima te enteras.'],
};
function genio(p) { if (!p.gen) { p.gen = pick(['miedoso', 'miedoso', 'simpatico', 'simpatico', 'borde', 'chulo', 'valiente']); p.miedo = 0; p.ira = 0; p.phone = null; } return GENIO[p.gen]; }
const dice = (p, k, cls) => bubble(p, pick(DICE[k]), cls), yo = () => ({ get mesh() { return P.mesh; } }), YO = yo();
function act(p, k, t, o) { p.act = Object.assign({ k, t, t0: t }, o); p.hold = 0; p.flee = 0; p.poseK = 0; }
const gesto = (pose, t) => { P.pose = pose; P.poseT = t; P.a = P.trato ? Math.atan2(P.trato.x - P.x, P.trato.z - P.z) : P.a; };
function sentir(p, miedo, ira) { const g = genio(p); p.miedo = clamp(p.miedo + (miedo > 0 ? miedo + g.f * .5 : miedo), 0, 1); p.ira = clamp(p.ira + (ira > 0 ? ira + g.e * .5 : ira), 0, 1); }
// los de alrededor también reaccionan, cada cual en su medida (percepcion.js)
const mirones = (p, tipo) => avisa('suceso', tipo, p.x, p.z, { victima: p });
function huir(p, grito) { act(p, 'huye', rand(5, 9)); if (grito) dice(p, 'huye', 'miedo'); }
function pelear(p) { if (p.agente) { dice(p, 'encara', 'ira'); return crime(12); } p.act = null; p.thug = true; p.riña = 18; p.gun = false; p.hp = Math.max(p.hp, p.gen === 'chulo' ? 85 : 70); p.cool = .6; dice(p, 'pelea', 'ira'); }

const NAMES = [['Paco', 'Manolo', 'Iker', 'Adrián', 'Omar', 'Luis', 'Fermín', 'Chen', 'Mateo', 'Yeray'], ['Carmen', 'Pilar', 'Noa', 'Fátima', 'Rocío', 'Inés', 'Lola', 'Wei', 'Marta', 'Abril']];
const HELLO = ['¡Buenas!', '¿Qué pasa, majo?', 'Hombre, por fin alguien que saluda.', 'Hola, hola. Con prisa, pero hola.', '¿Nos conocemos?', 'De Madrid al cielo, y yo aquí en la acera.'];
function persona(p) { if (!p.who) { const w = p.mesh.userData.woman ? 1 : 0; const o = HABITANTES[p.oficio || pick(Object.keys(HABITANTES).filter(k => !HABITANTES[k].agente))]; p.who = { name: pick(NAMES[w]), job: [o.nombre[w], o.di], mood: (Math.random() * 3 | 0) - 1 }; } return p.who; }
function nearPed() { if (P.car || (P.inside && !P.inside.gente) || P.air || P.y > (P.suelo || 0) + 1) return null; let b = null, d = 2.3; for (const p of peds) if (mismaPlanta(p, P) && !p.thug && !(p.flee > 0) && !p.boss && !p.fijo && !(p.act && /huye|cubre|llama/.test(p.act.k))) { const k = dist(p, P); if (k < d) { d = k; b = p; } } return b; }

function hablar(p) {
  const w = persona(p), g = genio(p); P.trato = p; gesto('habla', 1.6); bubble(YO, pick(DICE.tu), 'yo'); P.aimT = 0;
  const mo = motivoDe(p); if (p.sabe && T - p.sabe.t < 600 && !p.agente) { dice(p, 'frio', 'miedo'); return act(p, 'aleja', 5, { de: { x: P.x, z: P.z } }); }
  if (mo && p.vida.m === 'prisa' && p.gen !== 'simpatico') { bubble(p, mo.cuenta); p.mirada = { x: P.x, z: P.z, t: 1.5 }; return; }      // tiene prisa: contesta sin pararse
  if (p.ira > .55 || w.mood < -1) { act(p, 'molesto', 2.5); p.dirá = ['frio']; return; }
  if (armed() && !melee_(S.weapon) && p.gen !== 'valiente') { sentir(p, .22, 0); act(p, p.miedo > .7 ? 'miedo' : 'charla', 3.5, { tenso: true }); setTimeout(() => p.act && dice(p, 'arma', 'miedo'), 600); if (p.miedo > .9) huir(p, true); return; }
  // cada vez que insistes, la conversación avanza
  const n = w.n = (w.n || 0) + 1, listo = [() => pick(HELLO), () => mo && !w.contó ? (w.contó = true, mo.cuenta) : w.job[1], ...(mo ? [() => w.job[1]] : []), () => primera('rumor'), () => { p.act.ríe = 1.6; return pick(DICE.risa) + ' ' + pick(['Me alegras la mañana.', 'Cuéntame otro.']); }, () => pick([`Aquí en ${barrioAt(P.x, P.z)} nos conocemos todos.`, S.time > 21 || S.time < 6 ? 'A estas horas solo quedamos los buenos y tú.' : 'Con este sol, terraza o terraza.', S.mission > 5 ? 'Dicen que a El Marqués le han plantado cara. Ya era hora.' : 'Un tal Marqués está comprando media calle. No me gusta.'])];
  w.mood = clamp(w.mood + .5, -2, 2); sentir(p, -.2, -.2); act(p, 'charla', 5.5); if (n === 1) S.rep = Math.min(100, S.rep + 1);
  if (n === 4 && !mission && !taxi && w.mood > 0 && !w.asked) { w.asked = true; return avisa('favor', p, w); }
  const text = listo[(n - 1) % listo.length](); p.act.di = { t: .9, text: `${n === 1 ? w.name + ': ' : ''}${text}` };
}
function provocar(p) {
  genio(p); P.trato = p; gesto('encara', 1.5); if (p.agente) { bubble(YO, pick(DICE.pulla), 'yo'); setTimeout(() => peds.includes(p) && bubble(p, pick(DICHOS.circulen), 'ira'), 700); act(p, 'cruza', 2.6); p.aviso = (p.aviso || 0) + 1; if (p.aviso > 2) crime(12); return; } bubble(YO, pick(DICE.pulla), 'yo'); S.rep = Math.max(-50, S.rep - 1); const w = persona(p); w.mood = clamp(w.mood - 1, -2, 2);
  sentir(p, armed() ? .38 : .12, .3); act(p, 'aguanta', .55, { luego: () => {
    if (p.miedo > .62 && p.miedo > p.ira) { if (p.miedo > .8 || Math.random() < .5) return huir(p, true); dice(p, 'susto', 'miedo'); return act(p, 'miedo', 3.2, { luego: () => huir(p) }); }
    if (p.ira > .85) { act(p, 'empuja', .45, { luego: () => { if (dist(p, P) < 2.6 && !P.car) { hurt(4); P.stunT = 0; } pelear(p); } }); return; }
    if (p.ira > .4) { dice(p, 'encara', 'ira'); return act(p, 'encara', 5, { luego: () => { p.ira -= .15; dice(p, 'paz'); } }); }
    dice(p, 'molesto'); act(p, 'molesto', 2.4);
  } }); mirones(p, 'bronca');
}
function atracar(p) {
  genio(p); if (p.agente) { bubble(p, pick(DICHOS.agente), 'ira'); return crime(14); } const gun = armed() && !melee_(S.weapon); P.trato = p; bubble(YO, pick(DICE.dame), 'yo'); if (gun) P.aimT = 2.2; else gesto('encara', 2); S.rep = Math.max(-50, S.rep - 4); sentir(p, gun ? .6 : .3, .15);
  if (p.robado) { dice(p, 'susto', 'miedo'); return act(p, 'miedo', 2, { luego: () => huir(p, true) }); }
  const planta = { miedoso: .02, simpatico: .08, borde: .2, chulo: .4, valiente: .55 }[p.gen] * (gun ? .5 : 1.4);
  if (Math.random() < planta) { act(p, 'aguanta', .5, { luego: () => { dice(p, 'no', 'ira'); act(p, 'encara', .9, { luego: () => pelear(p) }); } }); return mirones(p, 'robo'); }
  act(p, 'manos', 1.3, { cerca: true, luego: () => { dice(p, 'da', 'miedo'); act(p, 'cartera', 1.5, { cerca: true, luego: () => { const n = (p.woman ? 0 : 0) + rand(15, 95) | 0; p.robado = true; earn(n); toast(`+${n} €`); p.denuncia = Math.random() < .55; huir(p, Math.random() < .5); } }); } }); setTimeout(() => p.act && p.act.k === 'manos' && dice(p, 'manos', 'miedo'), 350); mirones(p, 'robo'); maybeCrime(14, .04);
}
// alejarse de un punto por donde haya salida, no contra la pared; se decide de nuevo cada poco
function escapa(p, de, sp, dt) {
  if (p.room) return walkTo(p, p.x * 2 - de.x, p.z * 2 - de.z, sp, dt);
  if (!p.fuga || p.fuga.t < T || p.atasco > 0) { const lejos = Math.atan2(p.x - de.x, p.z - de.z); let best = lejos, nota = -9; for (let i = 0; i < 9; i++) { const h = lejos + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * .42; let l = 1; while (l < 10 && !tapado(p.x + Math.sin(h) * l, p.z + Math.cos(h) * l, .45)) l += 1.5; const n = Math.cos(h - lejos) * 1.2 + Math.min(l, 10) * .2 + (p.fuga && Math.abs(angDiff(h, p.fuga.h)) < .3 ? .4 : 0); if (n > nota) { nota = n; best = h; } } p.fuga = { h: best, t: T + .7 + Math.random() * .4 }; p.atasco = 0; }
  guia(p, p.x + Math.sin(p.fuga.h) * 9, p.z + Math.cos(p.fuga.h) * 9, sp, dt);
}
/* ---------- qué hace cada cual mientras dura su reacción ---------- */
function updateAct(p, dt) {
  const a = p.act, at = a.at || P, d = dist(p, P), face = o => { p.a += angDiff(Math.atan2(o.x - p.x, o.z - p.z), p.a) * Math.min(1, dt * 8); }; a.t -= dt; p.speed = 0; let pose = a.k;
  switch (a.k) {
    case 'aguanta': face(P); pose = 'cruzados'; break;
    case 'charla': face(P); if (a.di && (a.di.t -= dt) <= 0) { bubble(p, a.di.text); a.habla = 1 + a.di.text.length * .05; a.di = null; } a.habla = (a.habla || 0) - dt; a.ríe = (a.ríe || 0) - dt; pose = a.tenso ? 'miedo' : a.ríe > 0 ? 'risa' : a.habla > 0 ? 'habla' : ['jarras', 'cruzados', 'relajado'][(p.phase * 7 | 0) % 3]; if (d > 3.6 || P.speed > 6) a.t = 0; break;
    case 'molesto': if (p.dirá) { dice(p, p.dirá[0]); p.dirá = null; } face(P); break;
    case 'encara': face(P); if (d > 1.35 && d < 8) walkTo(p, P.x, P.z, 1.5, dt); if (d > 9) a.t = 0; if (Math.random() < dt * .35) dice(p, 'encara', 'ira'); break;
    case 'miedo': face(P); if (d < 3.2) { p.x -= Math.sin(p.a) * 1.1 * dt; p.z -= Math.cos(p.a) * 1.1 * dt; p.speed = .5; } break;
    case 'manos': case 'cartera': face(P); p.poseK = 1 - a.t / a.t0; if (d > 7) { p.act = null; return huir(p, true); } break;
    case 'mira': case 'graba': face(at); if (a.back && dist(p, at) < 6) { p.x -= Math.sin(p.a) * .7 * dt; p.z -= Math.cos(p.a) * .7 * dt; p.speed = .4; } if (a.k === 'mira') pose = (p.phase * 5 | 0) % 2 ? 'cruzados' : 'miedo'; break;
    case 'huye': pose = 'huye'; escapa(p, a.de || P, p.hp < 35 ? 3 : 6.4, dt); if (a.t <= 0 && dist(p, a.de || P) < 14 && (a.más = (a.más || 0) + 1) < 5) a.t = 1; break;
    case 'aleja': pose = null; escapa(p, a.de || P, 2.9, dt); p.mirada = Math.sin(T * 1.6 + p.phase) > .5 ? { x: (a.de || P).x, z: (a.de || P).z, t: .3 } : null; if (dist(p, a.de || P) > 26) a.t = 0; break;
    case 'sobresalto': face(at); pose = 'aparta'; break;
    case 'senala': face(at); break;
    case 'cruza': face(P); pose = 'cruzados'; break;
    case 'acude': pose = null; if (guia(p, at.x + 1, at.z, 4.2, dt) < .9 || p.atasco > 1) a.t = 0; break;
    case 'socorre': face(at); break;
    case 'cubre': if (d > 25) a.t = 0; break;
    case 'llama': if (!a.testigo && d < 5.5) { dice(p, 'cuelga', 'miedo'); p.denuncia = false; return huir(p); } if (a.t < a.t0 - .5 && !a.dicho) { a.dicho = true; a.testigo ? bubble(p, pick(DICHOS.testigo), 'miedo') : dice(p, 'llama', 'miedo'); } break;
  }
  p.pose = pose;
  if (a.t > 0) return; p.act = null; p.pose = null;
  if (a.luego) return a.luego();
  if (a.k === 'huye' && p.denuncia) return act(p, 'llama', 5); if (a.k === 'huye' && p.testigo) { p.testigo = false; return act(p, 'llama', 5, { testigo: true }); } if (a.k === 'llama' && !a.testigo) { p.denuncia = false; crime(14); toast('Tu víctima ha llamado a la policía'); }
}
// llamado para cada peatón en cada fotograma, antes de colocarlo
function sentidos(p, dt) {
  if (p.miedo) p.miedo = Math.max(0, p.miedo - dt * .02); if (p.ira) p.ira = Math.max(0, p.ira - dt * .015);
  if (p.thug) { if (!p.gun) { p.pose = 'pelea'; p.poseK = 0; if (p.riña && ((p.riña -= dt) <= 0 || dist(p, P) > 24 || p.hp < 28)) { p.thug = false; p.riña = 0; p.pose = null; p.hp < 28 ? huir(p, true) : dice(p, 'paz'); } } return; }
  if (p.act || (P.inside && P.inside !== p.room) || p.agente && P.aimT > 0) return; const d = dist(p, P); if (d > 9) return;
  // encañonar a alguien basta para que levante las manos; chocar con alguien, para que proteste
  if (P.aimT > 0 && armed() && !melee_(S.weapon) && !P.car && d < 7 && Math.abs(angDiff(Math.atan2(p.x - P.x, p.z - P.z), P.a)) < .35) { genio(p); return act(p, p.gen === 'miedoso' ? 'cubre' : 'manos', 2.2, { luego: () => huir(p, true) }); }
  if (!P.car && d < 1.05 && P.speed > 6 && !p.keep) { genio(p); sentir(p, 0, .3); dice(p, 'choque', 'ira'); if (p.agente) return act(p, 'cruza', 2); act(p, p.ira > .6 ? 'encara' : 'molesto', 2.4); }
}
function updatePlayerPose(dt) { if ((P.poseT = (P.poseT || 0) - dt) <= 0 || P.speed > .3 || P.aimT > 0) P.pose = null; P.phase = 1; applyPose(P.mesh, P, dt); }

export { GENIO, POSES, YO, act, applyPose, atracar, bubble, bubbles, dice, dropBubble, escapa, genio, hablar, huir, nearPed, pelear, provocar, s_, sentidos, sentir, updateAct, updateBubbles, updatePlayerPose };
