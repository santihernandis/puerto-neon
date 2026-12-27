/* Vida en la calle: conversar con la gente, encargos, vecinos con historia, metro, trenes y combates en Las Ventas */
import { dist, eur, pick } from '../nucleo/utiles.js';
import { aporta, crime, escucha, save, talkScene, toast } from '../nucleo/eventos.js';
import { WEAPONS } from '../contenido/armas.js';
import { CAST } from '../contenido/personajes.js';
import { ARCOS, P, S, T, cambia, heat, mate, mission, peds, wanted } from '../nucleo/estado.js';
import { scene } from '../motor/escena.js';
import { Q, bx, mat } from '../motor/gfx.js';
import { animatePerson, makePerson } from '../personajes/persona.js';
import { METRO, NODES, curbAt, findRoute } from '../mundo/madrid.js';
import { Snd } from '../motor/audio.js';
import { back, closePanel, openPanel } from '../motor/paneles.js';
import { collide } from '../motor/colisiones.js';
import { nameTag } from '../motor/efectos.js';
import { ROADS } from '../vehiculos/trafico.js';
import { makeNPC } from '../personajes/peatones.js';
import { pkgs } from '../juego/objetos.js';
import { guns } from '../juego/combate.js';
import { DEALS } from '../juego/negocios.js';
import { updateHead } from '../personajes/rostro.js';
import { applyPose } from '../personajes/gestos.js';
import { S_, endGang, gang, place } from './ayudas.js';
import { openBoard } from './golpe.js';
import { entraMetro } from '../juego/metro.js';
import { nearOtro } from './vidas.js';
/* ---------- conversación con cualquiera ---------- */
function tipoff() {      // un rumor útil: marca algo cercano en el mapa
  const list = pkgs.filter(k => !S.packages.includes(k.i)).map(k => ['Vi brillar un gato de cristal por allí. Te lo marco.', k]).concat(guns.filter(g => g.wait <= 0).map(g => [`Alguien ha escondido algo que pesa. ${WEAPONS[g.k].name}, diría yo.`, g]), DEALS.filter(d => !S.deals.includes(d.id)).map(d => [`Se vende ${d.name}. Un chollo, dicen.`, d]), VECINOS.filter(v => S.arcs[v.id] < 3).map(v => [`${CAST[v.id][0]} anda buscando ayuda.`, v]));
  if (!list.length) return 'Ya te lo sabes todo.'; list.sort((a, b) => dist(a[1], P) - dist(b[1], P)); const t = pick(list.slice(0, 4)); cambia.waypoint({ x: t[1].x, z: t[1].z }); return t[0];
}
/* ---------- encargos ---------- */
const favor = (name, pay, o) => Object.assign({ name, pay, side: true }, o);
function launch(d) { cambia.mission({ d }); d.start(mission); toast(d.name); }
const TASKS = {
  llevar: (pay, k, f, s, secs, what) => favor(`Encargo: ${what}`, pay, { start(m) { m.target = S_(k, f, s); m.t = secs; }, text: m => `Lleva ${what} a tiempo · ${Math.ceil(m.t)} s`, update(m, dt) { m.t -= dt; if (dist(P, m.target) < 5) return true; if (m.t <= 0) return 'Has llegado tarde'; } }),
  ladron: (pay, what, x, z) => favor(`¡Al ladrón! Recupera ${what}`, pay, { start(m) { const q0 = S_(...pick([['SOL CAL', .3, 1], ['TIR LAV', .4, 1], ['ANT NEP', .4, 1]])), n = x === undefined ? q0 : { x, z }; m.k = makeNPC(n.x, n.z, '#2b2b2b', '#5a3a2c'); m.k.keep = true; m.k.loop = [{ x: n.x, z: n.z }]; m.k.k = 0; m.k.walk = 0; peds.push(m.k); m.target = m.k; }, text: () => 'Alcanza al ladrón', update(m) { const k = m.k; if (k.down) { m.target = { x: k.x, z: k.z }; if (dist(P, k) < 4) return true; return; } const d = dist(k, P); k.flee = 0; if (d < 26) { m.go = 1; if (!m.way || dist(k, m.way) < 3 || T > m.wt) { const n = Object.values(NODES).filter(q => dist(q, k) < 130 && dist(q, k) > 12 && dist(q, P) > dist(q, k)).sort((a, b) => dist(a, k) - dist(b, k))[0]; const rr = findRoute(k, n || NODES.SOL); m.way = { x: rr[Math.min(2, rr.length - 1)][0], z: rr[Math.min(2, rr.length - 1)][1] }; m.wt = T + 4; } k.loop = [m.way]; k.k = 0; k.walk = 6.6; } if (d < 2) { k.flee = 8; k.keep = false; return true; } }, end(m) { m.k.keep = false; m.k.walk = 2; } }),
  matones: (pay, list, txt) => favor(txt, pay, { start(m) { m.thugs = gang(list); m.target = m.thugs[0]; }, text: m => `${txt} (${m.thugs.filter(k => k.down).length}/${m.thugs.length})`, update(m) { const a = m.thugs.find(k => !k.down); if (!a) return true; m.target = a; }, end: endGang }),
  ir: (pay, id, txt) => favor(txt, pay, { start(m) { m.target = place(id); }, text: () => txt, update(m) { if (P.inside && P.inside.id === id) return true; } }),
};
function offerFavor(p, w) {
  const e = pick(ROADS.filter(k => k.len > 50 && dist(k.a, P) > 110 && dist(k.a, P) < 320)) || ROADS[0], far = dist(e.a, P), t = Math.random() < .5 ? TASKS.llevar(60 + Math.round(far * .7), e.a.id + ' ' + e.b.id, .5, 1, 30 + far / 5, pick(['unas llaves', 'un táper de croquetas', 'un violín', 'los apuntes', 'una tarta'])) : TASKS.ladron(180, pick(['su bolso', 'su móvil', 'su mochila']));
  const h = t.text({ t: 30 + far / 5 }); openPanel(`${w.name} necesita ayuda`, `«${t.name.startsWith('¡Al') ? 'Me acaban de robar. Se ha ido corriendo, ¡por favor!' : `¿Me harías un recado? Son ${Math.round(far)} metros y voy justísimo de tiempo.`}»\n\n${h}\nRecompensa: ${t.pay} €`, [{ t: 'Aceptar', main: true, f: () => { closePanel(); S.rep = Math.min(100, S.rep + 3); launch(t); } }, back('Lo siento, no puedo')]);
}

/* ---------- vecinos con historia propia ---------- */
const VECINOS = [];      // cada uno en src/historia/vecinos/
function vecino(v) { if (v.at) { const p = curbAt(...v.at); Object.assign(v, { x: p.x, z: p.z, a0: p.a }); } VECINOS.push(v); ARCOS[v.id] = 0; if (!(v.id in S.arcs)) S.arcs[v.id] = 0; }
function buildVecinos() {
  for (const v of VECINOS) { v.a = v.a0 || 0; v.phase = v.x; v.speed = 0; v.mesh = makePerson(v.shirt, v.pants, v.hair, { id: v.id }); scene.add(v.mesh); v.bang = nameTag('!', '#ffd166'); v.bang.scale.set(4, .75, 1); }
  const g = new THREE.Group(); bx(g, 0, .6, 0, 1.6, .9, .9, '#5a4630'); bx(g, 0, 1.1, 0, 1.3, .12, .8, '#2b2b2b'); for (const x of [-.7, .7]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, .08, 14), mat('#222222')); w.rotation.z = Math.PI / 2; w.position.set(x + Math.sign(x) * .15, .3, 0); g.add(w); } bx(g, 0, 2.3, 0, 1.8, .08, 1.3, '#b3392f'); for (const x of [-.75, .75]) bx(g, x, 1.7, -.4, .05, 1.2, .05, '#555'); g.position.set(8, 0, -11.6); scene.add(g);
  bx(scene, -66, .4, 59.4, .9, .8, .9, '#6b4a2b');
}
function updateVecinos(dt) {
  for (const v of VECINOS) { const d = P.inside ? 999 : dist(v, P), vis = v.mesh.visible = d < Q().pfar; v.bang.visible = vis && S.arcs[v.id] < 3 && !mission; if (!vis) continue; if (d < 6) v.a = Math.atan2(P.x - v.x, P.z - v.z); v.mesh.position.set(v.x, 0, v.z); v.mesh.rotation.set(0, v.a, 0, 'YXZ'); animatePerson(v.mesh, T + v.phase, 0, false); v.pose = d < 6 ? 'habla' : 'relajado'; applyPose(v.mesh, v, dt); updateHead(v.mesh, d, d < 6 ? 'calido' : 'neutro', P, dt); v.bang.position.set(v.x, 2.8 + Math.sin(T * 3) * .1, v.z); }
  for (const p of peds) if (p.hold > 0) p.hold -= dt;
}
const nearVecino = () => !P.car && !P.inside && VECINOS.find(v => dist(v, P) < 3);
function talkVecino(v) {
  const n = S.arcs[v.id], st = v.steps[n];
  if (!st) { if (v.id === 'paca') S.hp = 100; if (v.id === 'julian') Snd.win(); return talkScene([v.after]); }
  if (mission) return talkScene([[v.id, 'Te veo con prisa. Vuelve cuando acabes lo que tienes entre manos.']]);
  talkScene([...st.say, { choice: [['Cuenta conmigo', () => { v.yes = true; }], ['Ahora no puedo', () => { v.yes = false; }]] }], () => { if (!v.yes) return; const t = st.task(); t.outro = st.end; t.name = `${CAST[v.id][0]} · ${n + 1}/3`; t.win = () => { S.arcs[v.id]++; S.rep = Math.min(100, S.rep + 6); if (st.prize) st.prize(); if (S.arcs[v.id] === 3) toast('Historia completada', 3); }; launch(t); });
}

/* ---------- metro y trenes ---------- */
const nearMetro = () => !P.car && !P.inside && P.y < 1.5 && METRO.find(m => dist(m, P) < 3.4);
function travel(x, z, a, msg) { P.x = x; P.z = z; P.a = cambia.camYaw(a || 0); P.y = 0; P.inside = null; mate.ride = false; mate.room = null; mate.x = x + 1.5; mate.z = z; collide(P, .55, 0); S.time = (S.time + .3) % 24; toast(msg); save(); }
function openMetro(st) {
  if (wanted > 2) return toast('Han cerrado la estación por la policía');
  openPanel('Metro · ' + st.name, `Billete sencillo: 2 €\nDinero: ${eur(S.money)}`, [...METRO.filter(m => m !== st).map(m => ({ t: m.name, off: S.money < 2, f: () => { S.money -= 2; closePanel(); travel(m.x + Math.sin(m.a || 0) * 3, m.z + Math.cos(m.a || 0) * 3, m.a, 'Próxima estación: ' + m.name); } })), back('Salir')]);
}

/* ---------- Las Ventas ---------- */
const ARENA = { x: 287, z: -398.5 };
const nearArena = () => !P.car && !P.inside && !mission && dist(P, ARENA) < 6;
function openArena() {
  openPanel('Combate en Las Ventas', `Cinco rondas contra luchadores cada vez más numerosos. Aquí ya no hay toros: solo gente con muchas ganas.\nPremio: 2500 €${S.arena ? `\nVictorias: ${S.arena}` : ''}`, [{ t: 'Saltar al ruedo', main: true, f: () => { closePanel(); launch(favor('Combate en Las Ventas', 2500, { quietMate: true, start(m) { m.w = 0; m.target = null; m.thugs = []; m.all = []; }, text: m => `Ronda ${m.w}/5 · rivales ${m.thugs.filter(k => !k.down).length}`,
    update(m) { cambia.heat(Math.min(heat, 7)); if (dist(P, ARENA) > 32) return 'Has abandonado el ruedo'; if (m.thugs.every(k => k.down)) { if (m.w === 5) { S.arena = (S.arena || 0) + 1; return true; } m.w++; S.hp = Math.min(100, S.hp + 25); m.thugs = Array.from({ length: m.w + 1 }, (_, i) => { const a = i / (m.w + 1) * 6.28, k = makeNPC(ARENA.x + Math.cos(a) * 14, ARENA.z + Math.sin(a) * 14, pick(['#b3392f', '#33507a', '#c79a3a']), '#222'); k.thug = true; k.keep = true; k.hp = 60 + m.w * 8; peds.push(k); return k; }); m.all.push(...m.thugs); toast(`Ronda ${m.w}`); } }, end(m) { endGang({ thugs: m.all }); } })); } }, back('Mejor otro día')]);
}

/* ---------- acciones en los locales ---------- */
function roomAction(r) {
  const o = nearOtro(); if (o) return o;
  if (r.id === 'palacio' && Math.hypot(P.x - r.ox, P.z + 5) < 3) return { label: 'Probar el trono', run: () => { P.x = r.ox; P.z = r.oz - 5.2; P.a = 0; toast(pick(['Cómodo no es. Ahora se entienden muchas cosas.', '«¡Baje de ahí inmediatamente!»'])); if (Math.random() < .4) crime(8); } };
  if (r.id === 'catedral' && P.z < r.oz - 6) return { label: 'Encender una vela', run: () => { S.hp = 100; toast('Un momento de calma\nSalud completa'); } };
  if (r.id === 'taberna' && P.x < r.ox - 6 && Math.abs(P.z - r.oz + 3) < 2.6) return { label: 'Pizarra', run: () => S.heist && mission && mission.d.name.startsWith('9') ? openBoard() : toast('Una pizarra en blanco.\nDe momento.') };
  if (r.id === 'prado' && P.z < r.oz - 4.5 && Math.abs(P.x - r.ox) > 4) return { label: 'Mirar el cuadro', run: () => toast(pick(['«Tarde en la isla», óleo. Parece una discusión entre naranjas.', '«Retrato de mi casera». Los ojos te siguen. El alquiler, también.', '«Niebla sobre Cibeles». Te gusta y no sabes por qué.', '«Composición número 7». Nadie encuentra las otras seis.'])) };
  return null;
}

// botón de acción: vecinos, metro y ruedo
aporta('acción en la calle', () => {
  const v = nearVecino(); if (v) return { label: 'Hablar: ' + CAST[v.id][0].split(',')[0], run: () => talkVecino(v) };
  const st = nearMetro(); if (st) return { label: 'Bajar al metro: ' + st.name, run: () => entraMetro(st) };
  if (nearArena()) return { label: 'Combate en el ruedo', run: openArena };
  return null;
});
aporta('acción en sala', roomAction); aporta('rumor', tipoff); escucha('favor', offerFavor); escucha('metro directo', openMetro);
escucha('montar vecinos', buildVecinos); escucha('vecinos', updateVecinos);

export { TASKS, VECINOS, talkVecino, travel, vecino };
