/* Vida en la calle: conversar con la gente, encargos, vecinos con historia, metro, trenes y combates en Las Ventas */
'use strict';
/* ---------- conversación con cualquiera ---------- */
const NAMES = [['Paco', 'Manolo', 'Iker', 'Adrián', 'Omar', 'Luis', 'Fermín', 'Chen', 'Mateo', 'Yeray'], ['Carmen', 'Pilar', 'Noa', 'Fátima', 'Rocío', 'Inés', 'Lola', 'Wei', 'Marta', 'Abril']];
const JOBS = [['turista', 'Llevo una hora buscando el centro. ¿Es esto? ¿Todo?'], ['camarero/camarera', 'Doce mesas, dos manos y una terraza al sol. Haz cuentas.'], ['opositor/opositora', 'Me sé la Constitución entera. Pregúntame lo que quieras. Bueno, no.'], ['taxista', 'Por la M-30 se llegaba antes, cuando había M-30.'], ['jubilado/jubilada', 'Esa obra la empezaron mal. La miro todos los días y te lo digo.'], ['músico/música', 'Toco en tres grupos y vivo en un cuarto. En un cuarto de cuarto.'], ['repartidor/repartidora', 'Tercero sin ascensor. Siempre es tercero sin ascensor.'], ['informático/informática', 'He dejado de contestar «¿lo has reiniciado?». Ahora solo miro.'], ['portero/portera', 'Yo no cotilleo. Yo documento.'], ['estudiante', 'El examen era ayer, ¿verdad? Lo sabía.'], ['cocinero/cocinera', 'La tortilla, con cebolla. Y no hay más que hablar.'], ['paseador de perros/paseadora de perros', 'Hoy traía cuatro. Ahora no quiero pensar en cuántos traigo.']];
const HELLO = ['¡Buenas!', '¿Qué pasa, majo?', 'Hombre, por fin alguien que saluda.', 'Hola, hola. Con prisa, pero hola.', '¿Nos conocemos?', 'De Madrid al cielo, y yo aquí en la acera.'], JOKES = [['¿Qué hace un gato en la Gran Vía? Buscar piso, como todos.', 'Ja. Me ha dolido, pero ja.'], ['Me he comprado un reloj en el Rastro: acierta dos veces al día.', '¡Qué malo! Cuéntame otro.'], ['En esta isla el metro es sumergible y nadie nos ha avisado.', 'Eso explica las goteras.']];
const RUDE = ['¡Pero tú de qué vas!', '¡Se lo digo a mi primo, que es más ancho que tú!', 'Encima de feo, maleducado.', '¡Anda y que te multen!'];
function persona(p) { if (!p.who) { const w = p.mesh.userData.woman ? 1 : 0; const [j, say] = pick(JOBS), f = j.split('/'); p.who = { name: pick(NAMES[w]), job: [f[w] || f[0], say], mood: (Math.random() * 3 | 0) - 1 }; } return p.who; }
function nearPed() { if (P.car || P.inside || P.y > 1) return null; let b = null, d = 2.3; for (const p of peds) if (!p.thug && !(p.flee > 0) && !p.boss) { const k = dist(p, P); if (k < d) { d = k; b = p; } } return b; }
const MOOD = ['furia', 'mal humor', 'indiferencia', 'buen humor', 'encanto'];
function tipoff() {      // un rumor útil: marca algo cercano en el mapa
  const list = pkgs.filter(k => !S.packages.includes(k.i)).map(k => ['Vi brillar un gato de cristal por allí. Te lo marco.', k]).concat(guns.filter(g => g.wait <= 0).map(g => [`Alguien ha escondido algo que pesa. ${WEAPONS[g.k].name}, diría yo.`, g]), DEALS.filter(d => !S.deals.includes(d.id)).map(d => [`Se vende ${d.name}. Un chollo, dicen.`, d]), VECINOS.filter(v => S.arcs[v.id] < 3).map(v => [`${CAST[v.id][0]} anda buscando ayuda.`, v]));
  if (!list.length) return 'Ya te lo sabes todo.'; list.sort((a, b) => dist(a[1], P) - dist(b[1], P)); const t = pick(list.slice(0, 4)); waypoint = { x: t[1].x, z: t[1].z }; return t[0];
}
function talkPed(p, line) {
  const w = persona(p); p.hold = 5; p.a = Math.atan2(P.x - p.x, P.z - p.z); const m = d => { w.mood = clamp(w.mood + d, -2, 2); }, say = t => talkPed(p, `«${t}»`);
  openPanel(`${w.name}, ${w.job[0]}`, `${line || `«${pick(HELLO)}»`}\n\nTe mira con ${MOOD[w.mood + 2]}. Tu fama en el barrio: ${S.rep}`, [
    { t: '💬 Charlar', f: () => { if (!w.chat) { w.chat = 1; m(1); return say(w.job[1]); } say(pick([`Aquí en ${barrioAt(P.x, P.z)} nos conocemos todos.`, S.time > 21 || S.time < 6 ? 'A estas horas solo quedamos los buenos y tú.' : 'Con este sol, terraza o terraza.', S.mission > 5 ? 'Dicen que a El Marqués le han plantado cara en Lavapiés. Ya era hora.' : 'Un tal Marqués está comprando media calle. No me gusta.'])); } },
    { t: '🗺️ Preguntar qué se cuece', f: () => say(w.mood < 0 ? 'Compra un periódico.' : tipoff()) },
    { t: '😂 Contar un chiste', f: () => { const j = pick(JOKES), ok = Math.random() < .65; m(ok ? 1 : -1); talkPed(p, `Tú: «${j[0]}»\n«${ok ? j[1] : 'No lo pillo. Ni quiero.'}»`); } },
    { t: '🤝 ¿Te ayudo en algo?', off: !!mission || !!taxi, f: () => { if (w.asked || w.mood < 0) return say('No, gracias. De ti, menos.'); w.asked = true; if (Math.random() < .6) offerFavor(p, w); else say('Por hoy me apaño. Pero gracias por preguntar.'); } },
    { t: '💶 Darle 10 €', off: S.money < 10, f: () => { S.money -= 10; m(2); S.rep = Math.min(100, S.rep + 2); say('¿En serio? ¡Eres un sol!'); } },
    { t: '📸 Hacerse una foto', f: () => { if (w.mood < 0) return say('A mí no me saques.'); if (!w.photo) { w.photo = 1; S.rep = Math.min(100, S.rep + 1); } flashWhite(); say('¡A ver! Salgo con los ojos cerrados. Me encanta.'); } },
    { t: '🤬 Provocar', f: () => { S.rep = Math.max(-50, S.rep - 2); m(-2); closePanel(); toast(`«${pick(RUDE)}»`); if (Math.random() < .45) { p.thug = true; p.gun = false; p.hp = 70; } else p.flee = 6; } },
    { t: '🔫 «La cartera, rápido»', off: !armed(), f: () => { closePanel(); S.rep = Math.max(-50, S.rep - 5); P.aimT = 1; if (Math.random() < .15) { p.thug = true; p.hp = 80; toast('«¡Conmigo no puedes!»'); } else { const n = rand(12, 75) | 0; earn(n); toast(`Te da la cartera: ${n} €`); p.flee = 9; } maybeCrime(14, .45); } }, back('Despedirse')]);
}
let flashT = 0;
function flashWhite() { $('flash').style.opacity = 1; setTimeout(() => { $('flash').style.opacity = 0; }, 90); Snd.coin(); }

/* ---------- encargos ---------- */
const favor = (name, pay, o) => Object.assign({ name, pay, side: true }, o);
function launch(d) { mission = { d }; d.start(mission); toast(d.name); }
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
const VECINOS = [
  { id: 'paca', x: 8, z: -13, shirt: '#7a3f55', pants: '#3b2f2a', hair: '#8d8a86', look: { v: 4, woman: true, style: 'moño' }, steps: [
    { say: [['paca', '¡Castañas calentitas! Bueno, templadas: me he quedado sin carbón y no puedo dejar el puesto.'], ['nico', 'Yo se lo traigo.']], task: () => TASKS.llevar(150, 'EMB ARG', .3, 1, 95, 'el pedido de carbón'), end: [['paca', 'Un cielo. Toma, el cucurucho grande.']] },
    { say: [['paca', 'Unos trajeados dicen que mi esquina ahora es de una inmobiliaria. Que me vaya o me volcarán el carro.']], task: () => TASKS.matones(500, [[20, -20], [-18, -18], [14, -6]], 'Echa a los matones de Sol'), end: [['paca', 'Treinta inviernos en esta esquina y nunca me había defendido nadie.']] },
    { say: [['paca', 'He pedido un permiso en condiciones y me han robado el sobre con los papeles.']], task: () => TASKS.ladron(400, 'los papeles de Paca', 30, -45), end: [['paca', '¡Puesto con licencia! Desde hoy aquí no pagas nunca. Y come, que estás en los huesos.']] }], after: ['paca', '¡Pasa, pasa! Tus castañas, recién hechas.'] },
  { id: 'julian', x: 344, z: 10, shirt: '#4d6a4a', pants: '#2f3d55', hair: '#1d1816', look: { v: 2, woman: false, style: 'gorra' }, steps: [
    { say: [['julian', 'Tocaba aquí cada tarde hasta que un listo salió corriendo con la guitarra.']], task: () => TASKS.ladron(300, 'la guitarra', 344, 130), end: [['julian', '¡Está entera! Le falta una cuerda, como a mí.']] },
    { say: [['julian', 'En el Tablao La Candela hacen pruebas. Me tiemblan las manos solo de pensarlo. ¿Preguntas por mí?']], task: () => TASKS.ir(200, 'tablao', 'Habla con el Tablao La Candela (F)'), end: [['julian', '¿Que sí? ¿Que me escuchan el viernes? ¡Ay, madre!']] },
    { say: [['julian', 'Es la noche. Me he dejado la guitarra buena en Chueca y quedan dos minutos para salir.']], task: () => TASKS.llevar(600, 'ANT NEP', .45, -1, 130, 'la guitarra de Julián al tablao'), end: [['julian', 'Lloraban. En la segunda fila lloraban. Tienes mesa en La Candela para siempre.']] }], after: ['julian', 'Esta la he escrito yo. Se llama «Isla sin mar que la quiera».'] },
  { id: 'samira', at: ['LAV ANT', .4, -1, 2.4], shirt: '#e0a21c', pants: '#24303f', hair: '#1d1816', look: { v: 6, woman: true, style: '' }, steps: [
    { say: [['samira', 'Se me ha roto la moto con el último pedido dentro. Si llega tarde, me lo descuentan.']], task: () => TASKS.llevar(200, 'CHU GAL', .5, 1, 100, 'el pedido de Samira'), end: [['samira', 'Cinco estrellas. Las mereces tú, pero me las quedo yo.']] },
    { say: [['samira', 'Estamos montando una cooperativa de reparto y a la empresa no le hace gracia. Han mandado gente.']], task: () => TASKS.matones(700, [[60, 165], [52, 140], [66, 146], [40, 160]], 'Protege la cooperativa en Lavapiés'), end: [['samira', 'Nueve repartidores, cero jefes. Ha merecido la pena.']] },
    { say: [['samira', 'Primer gran encargo: una cena entera hasta Goya. Si sale bien, arrancamos.']], task: () => TASKS.llevar(900, 'VEL GOY', .6, 1, 105, 'la cena de la cooperativa'), end: [['samira', '¡Somos legales! Esta moto es para ti: socia fundadora honoraria o como se diga.']], prize() { if (S.garage.length < 4) { S.garage.push('moto'); spawnCar('moto', ...GARAGE(S.garage.length - 1), '#e0a21c'); } else S.money += 1500; } }], after: ['samira', 'Doce repartidores ya. Y nadie corre por cinco euros.'] },
  { id: 'anselmo', x: -66, z: 58, shirt: '#5a5f55', pants: '#3b3a34', hair: '#b9b6b0', look: { v: 1, woman: false, style: 'gorra' }, steps: [
    { say: [['anselmo', 'Siéntate, joven. ¿Juegas al ajedrez? Yo jugaba con cajas fuertes. Hace mucho. Ya prescribió.'], ['nico', '¿Era usted ladrón?'], ['anselmo', 'Cerrajero creativo. Hazme un favor: hay un cuadro en el Prado que no veo desde hace años. Entra y dime si sigue torcido.']], task: () => TASKS.ir(250, 'prado', 'Visita el Museo del Prado (p)'), end: [['anselmo', '¿Sigue torcido? Lo torcí yo, en el setenta y uno. Qué alegría.']] },
    { say: [['anselmo', 'Mi antiguo socio dejó una libreta en su moto. La lleva puesta un raterillo.']], task: () => TASKS.ladron(400, 'la libreta de Anselmo', -74, 110), end: [['anselmo', 'Aquí está todo: ruedas, muelles, tiempos… y el nombre de la banda que lo delató.']] },
    { say: [['anselmo', 'Los que vendieron a mi amigo se reúnen junto a San Francisco. Yo ya no tengo edad para reproches.']], task: () => TASKS.matones(1200, [[-222, 186], [-218, 178], [-222, 194], [-214, 190]], 'Ajusta las cuentas de Anselmo'), end: [['anselmo', 'Gracias. Toma la libreta. La cámara del Banco de la Villa la monté yo: con esto se abre casi sola.']] }], after: ['anselmo', 'Jaque. No, no te muevas, si ya es mate.'] },
].map(v => v.at ? Object.assign(v, (p => ({ x: p.x, z: p.z, a0: p.a }))(curbAt(...v.at))) : v);
function buildVecinos() {
  for (const v of VECINOS) { v.a = v.a0 || 0; v.phase = v.x; v.speed = 0; v.mesh = makePerson(v.shirt, v.pants, v.hair, v.look); scene.add(v.mesh); v.bang = nameTag('!', '#ffd166'); v.bang.scale.set(4, .75, 1); }
  const g = new THREE.Group(); bx(g, 0, .6, 0, 1.6, .9, .9, '#5a4630'); bx(g, 0, 1.1, 0, 1.3, .12, .8, '#2b2b2b'); for (const x of [-.7, .7]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, .08, 14), mat('#222222')); w.rotation.z = Math.PI / 2; w.position.set(x + Math.sign(x) * .15, .3, 0); g.add(w); } bx(g, 0, 2.3, 0, 1.8, .08, 1.3, '#b3392f'); for (const x of [-.75, .75]) bx(g, x, 1.7, -.4, .05, 1.2, .05, '#555'); g.position.set(8, 0, -11.6); scene.add(g);
  bx(scene, -66, .4, 59.4, .9, .8, .9, '#6b4a2b');
}
function updateVecinos(dt) {
  for (const v of VECINOS) { const d = P.inside ? 999 : dist(v, P), vis = v.mesh.visible = d < Q().pfar; v.bang.visible = vis && S.arcs[v.id] < 3 && !mission; if (!vis) continue; if (d < 6) v.a = Math.atan2(P.x - v.x, P.z - v.z); v.mesh.position.set(v.x, 0, v.z); v.mesh.rotation.set(0, v.a, 0, 'YXZ'); animatePerson(v.mesh, T + v.phase, 0, false); v.bang.position.set(v.x, 2.8 + Math.sin(T * 3) * .1, v.z); }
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
const nearMetro = () => !P.car && !P.inside && METRO.find(m => dist(m, P) < 3.4);
function travel(x, z, a, msg) { P.x = x; P.z = z; P.a = camYaw = a || 0; P.y = 0; P.inside = null; mate.ride = false; mate.room = null; mate.x = x + 1.5; mate.z = z; collide(P, .55, 0); S.time = (S.time + .3) % 24; toast(msg); save(); }
function openMetro(st) {
  if (wanted > 2) return toast('Han cerrado la estación por la policía');
  openPanel('Metro · ' + st.name, `Billete sencillo: 2 €\nDinero: ${S.money} €`, [...METRO.filter(m => m !== st).map(m => ({ t: m.name, off: S.money < 2, f: () => { S.money -= 2; closePanel(); travel(m.x + Math.sin(m.a || 0) * 3, m.z + Math.cos(m.a || 0) * 3, m.a, 'Próxima estación: ' + m.name); } })), back('Salir')]);
}
const TRAINS = [['Aeródromo de la Casa de Campo', 6, -420, 118, -1.57], ['Puerta de la Base Fuerte Manzanares', 8, 508, 57, 1.57], ['Embarcadero', 4, 60, 284, 0]];

/* ---------- Las Ventas ---------- */
const ARENA = { x: 306, z: -246 };
const nearArena = () => !P.car && !P.inside && !mission && dist(P, ARENA) < 6;
function openArena() {
  openPanel('Combate en Las Ventas', `Cinco rondas contra luchadores cada vez más numerosos. Aquí ya no hay toros: solo gente con muchas ganas.\nPremio: 2500 €${S.arena ? `\nVictorias: ${S.arena}` : ''}`, [{ t: 'Saltar al ruedo', main: true, f: () => { closePanel(); launch(favor('Combate en Las Ventas', 2500, { quietMate: true, start(m) { m.w = 0; m.target = null; m.thugs = []; m.all = []; }, text: m => `Ronda ${m.w}/5 · rivales ${m.thugs.filter(k => !k.down).length}`,
    update(m) { heat = Math.min(heat, 7); if (dist(P, ARENA) > 32) return 'Has abandonado el ruedo'; if (m.thugs.every(k => k.down)) { if (m.w === 5) { S.arena = (S.arena || 0) + 1; return true; } m.w++; S.hp = Math.min(100, S.hp + 25); m.thugs = Array.from({ length: m.w + 1 }, (_, i) => { const a = i / (m.w + 1) * 6.28, k = makeNPC(ARENA.x + Math.cos(a) * 14, ARENA.z + Math.sin(a) * 14, pick(['#b3392f', '#33507a', '#c79a3a']), '#222'); k.thug = true; k.keep = true; k.hp = 60 + m.w * 8; peds.push(k); return k; }); m.all.push(...m.thugs); toast(`Ronda ${m.w}`); } }, end(m) { endGang({ thugs: m.all }); } })); } }, back('Mejor otro día')]);
}

/* ---------- acciones en los locales ---------- */
function roomAction(r) {
  if (r.id === 'palacio' && Math.hypot(P.x - r.ox, P.z + 5) < 3) return { label: 'Probar el trono', run: () => { P.x = r.ox; P.z = r.oz - 5.2; P.a = 0; toast(pick(['Cómodo no es. Ahora se entienden muchas cosas.', '«¡Baje de ahí inmediatamente!»'])); if (Math.random() < .4) crime(8); } };
  if (r.id === 'catedral' && P.z < r.oz - 6) return { label: 'Encender una vela', run: () => { S.hp = 100; toast('Un momento de calma\nSalud completa'); } };
  if (r.id === 'taberna' && P.x < r.ox - 6 && Math.abs(P.z - r.oz + 3) < 2.6) return { label: 'Pizarra', run: () => S.heist && mission && mission.d.name.startsWith('9') ? openBoard() : toast('Una pizarra en blanco.\nDe momento.') };
  if (r.id === 'prado' && P.z < r.oz - 4.5 && Math.abs(P.x - r.ox) > 4) return { label: 'Mirar el cuadro', run: () => toast(pick(['«Tarde en la isla», óleo. Parece una discusión entre naranjas.', '«Retrato de mi casera». Los ojos te siguen. El alquiler, también.', '«Niebla sobre Cibeles». Te gusta y no sabes por qué.', '«Composición número 7». Nadie encuentra las otras seis.'])) };
  return null;
}
