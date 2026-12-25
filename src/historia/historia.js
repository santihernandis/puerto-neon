/* Historia: diálogos, compañera, misiones por actos y el atraco planificado */
'use strict';
const VERA_LOOK = { id: 'vera' };
const CAST = {
  nico: ['Nico Salcedo', '#ff8fc0'], vera: ['Vera Montoya', '#8dff9a'], chata: ['La Chata', '#ffd166'], cangrejo: ['El Cangrejo', '#ff8c42'], marques: ['El Marqués', '#ff5964'], robles: ['Inspectora Robles', '#7db4ff'],
  wifi: ['Tito Wifi', '#3ee6e0'], maruja: ['Maruja', '#e3b8ff'], bruno: ['Bruno Motores', '#c9c4b8'], paca: ['Paca, la castañera', '#e0a060'], julian: ['Julián, el guitarrista', '#7dd87d'], samira: ['Samira, la repartidora', '#ffb84a'], anselmo: ['Don Anselmo', '#cfe0ff'], vecino: ['Vecino', '#ffffff'],
};
/* ---------- diálogos ---------- */
let scene_ = null;
// lines: [quién, texto] o {choice:[[texto, función]]}
function talkScene(lines, done) {
  if (P.car) P.car.v *= .2; scene_ = { lines, i: -1, done }; cambia.paused(true); releaseAll(); Radio.frame(0, true); Snd.engine(-1); Snd.siren(0); $('dlg').classList.add('on'); cineStart(lines); nextLine();
}
function nextLine() {
  const s = scene_; if (!s) return; const l = s.lines[++s.i];
  cineLine(l); if (!l) { scene_ = null; cineEnd(); $('dlg').classList.remove('on'); cambia.paused(false); if (s.done) s.done(); return; }
  document.body.classList.toggle('elige', !!l.choice); const box = $('dlgChoices'); box.textContent = ''; $('dlgNext').style.display = l.choice ? 'none' : '';
  if (l.choice) { l.choice.forEach(([t, f], k) => { const b = document.createElement('button'); b.className = 'btn' + (k ? '' : ' main'); b.textContent = t; b.onclick = e => { e.stopPropagation(); const more = f(); if (more) s.lines.splice(s.i + 1, 0, ...more); nextLine(); }; box.appendChild(b); }); return; }
  const c = CAST[l[0]] || [l[0], '#fff']; $('dlgWho').textContent = c[0]; $('dlgWho').style.color = c[1]; $('dlgFace').textContent = c[0].replace(/^(La|El|Don|Inspectora) /, '')[0]; $('dlgFace').style.background = c[1]; $('dlgText').textContent = CINE.on ? '' : l[1];
}
function skipTalk() { let n = 0; while (scene_ && n++ < 60) { const l = scene_.lines[scene_.i]; if (l && l.choice) $('dlgChoices').firstChild.click(); else nextLine(); } }
$('dlg').addEventListener('click', () => { tapTalk(); });
function tapTalk() { if (!scene_ || scene_.lines[scene_.i].choice) return; if (cineTyping()) cineFinish(); else nextLine(); }
// salta hasta la siguiente decisión
$('dlgSkip').addEventListener('click', e => { e.stopPropagation(); while (scene_ && !scene_.lines[scene_.i].choice) nextLine(); });
let subT = 0;
function sub(who, text) { const c = CAST[who]; $('sub').innerHTML = ''; const b = document.createElement('b'); b.textContent = c[0].split(' ')[0] + ': '; b.style.color = c[1]; $('sub').append(b, text); subT = 2 + text.length * .05; }

/* ---------- compañera ---------- */
const mate = { x: 0, z: 0, a: 0, mesh: null, speed: 0, cool: 0, phase: 3, ride: false, hero: -1, hitT: 0, wait: 0, adios: 0 };
const hasMate = () => S.vera && !S.veraGone;
function heroMesh(h) { const o = OUTFITS[S.outfit]; return h ? makePerson('#3f5a43', '#2b2b33', '#d9c08a', VERA_LOOK) : makePerson(o.shirt, o.pants, '#2b1b12'); }
function dressMate() {
  if (mate.mesh) scene.remove(mate.mesh); mate.hero = S.hero ? 0 : 1; mate.mesh = heroMesh(mate.hero); scene.add(mate.mesh);
  const g = weaponModel('pistola'); g.scale.setScalar(.72); g.visible = false; mate.gun = g; mate.mesh.userData.hand.add(g);
}
const BANTER = {
  vera: ['Madrid sin tráfico no existe. Ni en una isla.', 'Mi padre decía que un motor nunca miente. La gente, sí.', '¿Paramos a por un bocata de calamares? Luego. Vale. Luego.', 'Si salimos de esta, abro el taller y no vuelvo a correr. Bueno, a correr menos.', 'Ese semáforo estaba en ámbar tirando a rojo.', 'Desde el Viaducto se ve toda la isla. Un día te llevo.'],
  nico: ['Vine para tres días. Llevo tres años.', '¿Tú sabes aparcar o solo robar?', 'Aquí todo el mundo conoce a alguien que conoce a alguien.', 'La Chata nos va a hacer fregar vasos si volvemos sin nada.', 'Si preguntan, estábamos en el cine.'],
};
const ADIOS = { vera: ['Me voy a lo mío. Llámame si explota algo.', 'Hasta luego. No me esperes a cenar.', 'Tengo cosas que hacer. No preguntes cuáles.'], nico: ['Yo me abro. Tengo un asunto.', 'Nos vemos, Vera. Si preguntan, no me has visto.', 'Me voy a dar una vuelta. Una legal, creo.'] };
let banterT = 40;
function updateMate(dt) {
  if ((subT -= dt) <= 0 && $('sub').textContent) $('sub').textContent = '';
  // solo acompaña en las misiones de los dos; al acabar se despide y sigue con su vida
  if (hasMate() && misionDeDos()) { if (mate.adios <= 0) mate.dicho = false; mate.adios = 14; } else if (mate.adios > 0 && !(mate.ride && P.car && Math.abs(P.car.v) > 3)) { mate.adios -= dt; if (!mate.dicho) { mate.dicho = true; if (mate.mesh) sub(mate.hero ? 'vera' : 'nico', pick(ADIOS[mate.hero ? 'vera' : 'nico'])); } if (P.inside || dist(mate, P) > 38) mate.adios = 0; }
  if (!conmigo()) { if (mate.mesh) { scene.remove(mate.mesh); mate.mesh = null; mate.ride = false; } return; }
  if (!mate.mesh || mate.hero === S.hero) { dressMate(); mate.x = P.x + 1.5; mate.z = P.z + 1.5; }
  if ((banterT -= dt) < 0) { banterT = rand(45, 90); if (!wanted && !P.dead && !P.inside && dist(mate, P) < 12) sub(mate.hero ? 'vera' : 'nico', pick(BANTER[mate.hero ? 'vera' : 'nico'])); }
  const c = P.car, m = mate.mesh, va = mate.dicho && !misionDeDos();
  if (va) {
    if (mate.ride) { mate.ride = false; mate.x = (c || P).x - Math.cos((c || P).a) * 2.4; mate.z = (c || P).z + Math.sin((c || P).a) * 2.4; collide(mate, .5, 0); }
    if (mate.rumbo === undefined || mate.adios > 13.9) mate.rumbo = Math.atan2(mate.x - P.x, mate.z - P.z); walkTo(mate, mate.x + Math.sin(mate.rumbo) * 9, mate.z + Math.cos(mate.rumbo) * 9, 4.6, dt); if (collide(mate, .5, 0)) mate.rumbo += 1.1; if (isWater(mate.x, mate.z)) mate.adios = 0; mate.room = null;
  } else if (c) {
    if (!mate.ride) { mate.wait += dt; const d = dist(mate, P); if (d < 3.2 || d > 22 || mate.wait > 3) { mate.ride = true; mate.wait = 0; } else { walkTo(mate, P.x, P.z, 9, dt); collide(mate, .5, 0); } }
    if (mate.ride) { mate.x = c.x; mate.z = c.z; m.visible = c.type === 'moto'; if (m.visible) poseRider(m, { x: c.x - Math.sin(c.a) * .62, y: c.y + .08, z: c.z - Math.cos(c.a) * .62, a: c.a, mesh: c.mesh }); shootMate(dt, true); return; }
  } else {
    mate.wait = 0;
    if (mate.ride) { mate.ride = false; mate.x = P.x - Math.cos(P.a) * 2; mate.z = P.z + Math.sin(P.a) * 2; collide(mate, .5, 0, P.inside ? P.inside.boxes : undefined); }
    if ((mate.room || null) !== (P.inside || null)) { mate.room = P.inside || null; mate.x = P.x + 1.3; mate.z = P.z + (P.inside ? -.6 : .8); }
    const d = dist(mate, P); mate.speed = 0;
    if (d > 45 || (isWater(mate.x, mate.z) && !isWater(P.x, P.z))) { mate.x = P.x - Math.sin(camYaw) * 6; mate.z = P.z - Math.cos(camYaw) * 6; if (isWater(mate.x, mate.z)) { mate.x = P.x; mate.z = P.z; } }
    else if (P.y < 3) { const sx = P.x - Math.cos(camYaw) * 1.9 + Math.sin(camYaw) * .7, sz = P.z + Math.sin(camYaw) * 1.9 + Math.cos(camYaw) * .7, e = Math.hypot(sx - mate.x, sz - mate.z); if (d > (mate.aim ? 7 : 2.8) || (e > 1.6 && !P.speed)) walkTo(mate, sx, sz, d > 9 ? 10.5 : d > 4.5 ? 7.4 : 4, dt); else if (!P.speed) mate.a = P.a; }
    if (mate.room && mate.room.paso) mate.room.paso(mate); else if (mate.room) { const r = mate.room; mate.x = clamp(mate.x, r.ox - r.W / 2 + .5, r.ox + r.W / 2 - .5); mate.z = clamp(mate.z, r.oz - r.D / 2 + .5, r.oz + r.D / 2 - .5); collide(mate, .5, 0, r.boxes); } else collide(mate, .5, 0);
    if (d < 1.1 && d > .01) { mate.x += (mate.x - P.x) / d * (1.1 - d); mate.z += (mate.z - P.z) / d * (1.1 - d); }
  }
  if (va) mate.aim = false; else shootMate(dt, false); m.visible = dist(mate, P) < Q().pfar; mate.gun.visible = !!mate.aim;
  m.position.set(mate.x, isWater(mate.x, mate.z) ? -1.75 : mate.room ? pisoDe(mate.room, mate.x, mate.z) : groundH(mate.x, mate.z), mate.z); m.rotation.set(0, mate.a, 0, 'YXZ'); animatePerson(m, T + 1, mate.speed, mate.aim); updateHead(m, dist(mate, P), mate.aim ? 'enfado' : mate.speed ? 'neutro' : 'calido', mate.aim ? null : P, dt); if (P.arrest) handsUp(m, 0);
}
function shootMate(dt, car) {
  mate.cool -= dt; mate.aim = false; if (P.dead) return;
  let best = null, bd = car ? 24 : 28;
  for (const t of (P.inside ? cops.filter(k => k.room === P.inside) : peds.filter(p => p.thug).concat(wanted > 1 ? cops.filter(k => !k.room && k.mesh) : []))) { const d = dist(t, mate); if (!t.down && d < bd && (!mission || !mission.d.quietMate)) { bd = d; best = t; } }
  if (!best || (!P.inside && blockedLine(mate, best))) return;
  mate.aim = true; mate.a = Math.atan2(best.x - mate.x, best.z - mate.z);
  if (mate.cool <= 0) { mate.cool = rand(.55, .95); Snd.shot('pistola', 3); tracer(muzzle(mate.gun, mate, 'pistola') || { x: mate.x, y: 1.4, z: mate.z }, { x: best.x, y: 1.2, z: best.z }); if (Math.random() < .7) knock(best, best.cop ? 20 : 26, false, shotImp(mate, best, 2.6)); }
}

/* ---------- ayudas de misión ---------- */
const place = id => places.find(p => p.id === id), S_ = (k, f, s, e) => curbAt(k, f, s, e);
function gang(list) { return list.map(([x, z, boss]) => { const k = makeNPC(x, z, boss ? '#1d1b26' : '#b8501c', '#370617', boss && { id: 'marques' }); Object.assign(k, { thug: true, keep: true, gun: true, hp: boss ? 420 : 90, boss }); const g = weaponModel(boss ? 'metra' : 'pistola'); g.scale.setScalar(.72); k.mesh.userData.hand.add(g); peds.push(k); return k; }); }
function endGang(m) { for (const k of m.thugs || []) { k.keep = false; k.thug = false; if (!k.down) { scene.remove(k.mesh); if (peds.includes(k)) peds.splice(peds.indexOf(k), 1); } } }
const hoop = new THREE.Mesh(new THREE.TorusGeometry(11, .7, 8, 28), new THREE.MeshBasicMaterial({ color: 0xffd166, toneMapped: false })); hoop.visible = false;
const ring = new THREE.Mesh(new THREE.TorusGeometry(1.1, .1, 8, 24), new THREE.MeshBasicMaterial({ color: 0xffd166, toneMapped: false })); ring.rotation.x = Math.PI / 2; ring.visible = false;
const bags = [];
function bar(f) { $('rob').style.display = f === null ? 'none' : 'block'; if (f !== null) $('rob').firstElementChild.style.width = clamp(f, 0, 1) * 100 + '%'; }

/* ---------- el atraco: elección y minijuegos ---------- */
const PLANS = {
  sigilo: { n: 'Sigilo', d: 'Anular las alarmas y entrar como fantasmas. Hace falta un inhibidor que está en la Isla del Tesorillo.', loot: 24000, gear: 'Recoge el inhibidor en la Isla del Tesorillo (lancha o helicóptero)' },
  disfraz: { n: 'Disfraz', d: 'Entrar por la puerta como la contrata de limpieza. Hace falta su furgoneta y memorizar datos del banco.', loot: 28000, gear: 'Roba la furgoneta de limpieza y tráela a la taberna' },
  bruto: { n: 'A lo bruto', d: 'Explosivos, ruido y mucha policía. Hace falta un todoterreno militar. Es el mayor botín.', loot: 38000, gear: 'Roba un todoterreno militar y tráelo a la taberna' },
};
const CREW = { hacker: [['wifi', 'Tito Wifi · 15 %', 15, 'Rápido y presumido. Secuencias cortas.'], ['maruja', 'Maruja · 7 %', 7, 'Cajera jubilada del banco. Va despacio, pero avisa antes de la alarma.']], driver: [['bruno', 'Bruno Motores · 12 %', 12, 'Coche de huida blindado y rápido.'], ['nadie', 'Conduce Vera · 0 %', 0, 'Nos apañamos con lo que robemos.']] };
const newHeist = () => ({ plan: null, hacker: null, driver: null, recon: [], gear: false, car: false });
function heistCut() { const h = S.heist, f = (k, id) => (CREW[k].find(c => c[0] === id) || [0, 0, 0])[2]; return f('hacker', h.hacker) + f('driver', h.driver) + (h.plan === 'bruto' && !S.cangrejoLibre ? 10 : 0); }
function openBoard() {
  const h = S.heist, crew = (k, title) => openPanel(title, k === 'hacker' ? '¿Quién se ocupa de las alarmas?' : '¿Quién espera con el motor en marcha?', CREW[k].map(c => ({ t: `${c[1]}: ${c[3]}`, main: h[k] === c[0], f: () => { h[k] = c[0]; save(); openBoard(); } })));
  const ok = v => v ? '✅' : '⬜', ready = h.plan && h.hacker && h.driver;
  openPanel('La pizarra del golpe', `Objetivo: Banco de la Villa, junto a Cibeles.\n${h.plan ? `Botín estimado: ${PLANS[h.plan].loot} €. Reparto del equipo: ${heistCut()} %.` : 'Primero, el plan.'}\n\n${ready ? `${ok(h.recon.length > 2)} Reconocer el banco (${h.recon.length}/3)\n${ok(h.gear)} ${PLANS[h.plan].gear}\n${ok(h.car)} Dejar un vehículo rápido en la salida de emergencia` : ''}${h.plan === 'bruto' && S.cangrejoLibre ? '\nEl Cangrejo os debe una: pone los hombres gratis.' : ''}`, [
    { t: `1 · Plan: ${h.plan ? PLANS[h.plan].n : 'elegir'}`, main: !h.plan, off: h.gear, f: () => openPanel('Elige el plan', '', Object.keys(PLANS).map(k => ({ t: `${PLANS[k].n}: ${PLANS[k].d}`, f: () => { h.plan = k; save(); openBoard(); } }))) },
    { t: `2 · Alarmas: ${h.hacker ? CAST[h.hacker][0] : 'elegir'}`, main: h.plan && !h.hacker, off: !h.plan, f: () => crew('hacker', 'El equipo') }, { t: `3 · Conductor: ${h.driver ? (CAST[h.driver] || ['Vera'])[0] : 'elegir'}`, main: h.hacker && !h.driver, off: !h.plan, f: () => crew('driver', 'El equipo') }, back(ready ? 'A preparar el golpe' : 'Cerrar')]);
}
// memoriza y repite una secuencia
function memoryGame(len, rounds, done) {
  const sy = ['🔴', '🟢', '🔵', '🟡']; let seq = Array.from({ length: len }, () => pick(sy)), got = 0;
  const ask = () => openPanel(`Repite el código (${got}/${seq.length})`, `Quedan ${rounds} código${rounds > 1 ? 's' : ''}.`, sy.map(s => ({ t: s, f: () => { if (seq[got] !== s) { closePanel(); return done(false); } if (++got < seq.length) return ask(); Snd.coin(); if (--rounds < 1) { closePanel(); return done(true); } got = 0; seq = Array.from({ length: seq.length + 1 }, () => pick(sy)); show(); } })));
  const show = () => openPanel('Memoriza el código', seq.join('  '), [{ t: 'Lo tengo', main: true, f: ask }]); show();
}
const INTEL = [['la supervisora de limpieza', 'Remedios', ['Encarna', 'Dolores', 'Remedios']], ['la clave de hoy', 'Azotea 12', ['Azotea 12', 'Verbena 7', 'Retiro 20']], ['la planta que toca', 'Sótano 2', ['Planta 3', 'Sótano 2', 'Entresuelo']]];
function quiz(i, done) { if (i >= INTEL.length) { closePanel(); return done(true); } openPanel('El vigilante os para', `«A ver, ¿cuál es ${INTEL[i][0]}?»`, INTEL[i][2].map(t => ({ t, f: () => { if (t !== INTEL[i][1]) { closePanel(); done(false); } else quiz(i + 1, done); } }))); }
function heistAlarm(m, why) { if (m.alarm) return; m.alarm = true; Snd.alarm(); toast('¡ALARMA!\n' + why, 3); crime(75); const r = interiors.banco; for (let k = 0; k < 2 + (S.heist.plan === 'bruto' ? 1 : 0); k++) { const g = makeCop(r.ox - 6 + k * 6, r.oz + 7.5, null); g.room = r; g.cool = 1.5 + k * .5; } }

/* ---------- misiones ---------- */
const RACE = ['CAL', 'GAL', 'CIB', 'NEP', 'ATO', 'EMB', 'PTO', 'SFR', 'ALM', 'ESP'];
const jetHome = () => cars.find(c => c.type === 'caza' && !c.dead);
MISSIONS.push(
  { act: 'ACTO I · Los que llegan', name: '1 · El paquete', pay: 300, brief: 'La Chata lleva cuarenta años tras la barra de su taberna de Lavapiés. Sabe quién entra, quién sale y quién debe dinero.',
    intro: [['chata', 'Así que tú eres Nico. Traes una maleta, dos deudas y cara de no haber cenado.'], ['nico', 'La maleta es prestada.', 'ironia'], ['chata', 'Me gusta. Hay un paquete junto a la estatua del oso, en Sol. Llévalo al palacio de cristal del Retiro.', 'orgullo'], ['nico', '¿Qué lleva dentro?'], ['chata', 'Lleva dentro que no preguntes.', 'serio']],
    start(m) { m.step = 0; m.target = { x: 20, z: -8 }; }, text: m => m.step ? 'Entrega el paquete en el palacio de cristal del Retiro' : 'Recoge el paquete en la Puerta del Sol',
    update(m) { if (!P.inside && dist(P, m.target) < (m.step ? 9 : 4)) { if (!m.step) { m.step = 1; m.target = { x: 344, z: 96 }; toast('Paquete recogido'); Snd.coin(); } else return true; } },
    outro: [['chata', 'Puntual y callado. Pasa por la taberna cuando quieras: hay plato y, a veces, faena.', 'calido']] },
  { name: '2 · Dos ladrones y un coche', pay: 800, brief: 'Hay un deportivo rojo aparcado frente a la Comisaría de Centro. Alguien paga por verlo en el taller.',
    intro: [['chata', 'Deportivo rojo, en la mismísima puerta de la comisaría.'], ['nico', '¿Quién aparca ahí un coche robado?'], ['chata', 'Alguien con más morro que tú. Al taller y sin rayones.', 'ironia']],
    start(m) { const p = S_('TRI QUE', .4, -1, -1.5); m.car = spawnCar('deportivo', p.x, p.z, p.along, '#ff1f3d'); m.car.keep = true; m.target = m.car; }, text: m => P.car === m.car ? 'Lleva el deportivo al taller (T)' : 'Roba el deportivo rojo',
    update(m) {
      if (m.car.dead || m.car.burn) return 'Has destrozado el coche'; const t = place('taller');
      if (P.car === m.car) { if (!m.stolen && S.vera) { m.stolen = true; crime(35); } if (!m.stolen) { m.stolen = true; talkScene([['vera', 'Ocupado.', 'enfado'], ['nico', '¿Qué haces debajo del salpicadero?', 'sorpresa'], ['vera', 'Mi trabajo. Llevo diez minutos con este puente y vienes tú a sentarte encima.', 'enfado'], ['nico', 'Nico.'], ['vera', 'Vera. Conducía ambulancias hasta que dije lo que pensaba de mi jefe. Arranca, que ese del bigote nos está mirando.', 'orgullo'], ['nico', '¿A medias?'], ['vera', 'A medias. Y si lo calas, me bajo.', 'ironia']], () => { S.vera = true; mate.ride = true; crime(35); toast('Vera Montoya se une a ti\nCambia de personaje con ⇄', 4); save(); }); } m.target = t; if (dist(P, t) < 7) { m.car.v = 0; exitCar(true); removeCar(m.car); clearWanted(); return true; } } else m.target = m.car;
    }, outro: [['vera', 'No lo has calado. Punto para ti.', 'alegre'], ['nico', 'Este taller te gusta demasiado para ser de otro.', 'calido'], ['vera', 'Era de mi padre. Se lo quedó un tipo al que llaman El Marqués, con una firma que mi padre nunca hizo.', 'triste'], ['nico', '¿Y qué vas a hacer?'], ['vera', 'De momento, cobrar. ¿Hoy cenas solo?', 'calido']] },
  { name: '3 · La vuelta al centro', pay: 1200, brief: 'Vera quiere saber si puede fiarse de tus manos. Diez puntos de control por todo el centro.',
    intro: [['vera', 'Callao, Cibeles, Neptuno, Atocha, las rondas y vuelta por Bailén. Dos minutos.'], ['nico', '¿Y si gano?'], ['vera', 'Te dejo elegir la emisora.', 'alegre']],
    start(m) { m.pts = RACE.map(k => NODES[k]); m.i = 0; m.time = 125; m.target = m.pts[0]; }, text: m => m.i === 0 ? 'Sube a un vehículo y ve a Callao' : `Control ${m.i}/${m.pts.length} · ${Math.ceil(m.time)} s`,
    update(m, dt) { if (m.i > 0) { m.time -= dt; if (m.time <= 0) return 'Se acabó el tiempo'; } if (P.car && !isAir(P.car) && dist(P, m.target) < 16) { m.i++; Snd.coin(); if (m.i >= m.pts.length) { const t = 125 - m.time; if (!S.raceBest || t < S.raceBest) S.raceBest = t; return true; } m.target = m.pts[m.i]; } },
    outro: [['vera', 'Has cogido la curva de Neptuno como quien aparca un carrito.', 'ironia'], ['nico', '¿Eso es un cumplido?'], ['vera', 'Es un «mañana sigues aquí». No te acostumbres.']] },
  { name: '4 · Cuentas pendientes', pay: 1500, brief: 'Los Cangrejos cobran «protección» a los puestos del Rastro. La Chata está harta. Lleva un arma.',
    intro: [['chata', 'El Cangrejo le ha volcado el puesto a la Tere. Era de aquí, de este barrio, y ahora nos cobra por respirar.', 'enfado'], ['vera', '¿Quieres que hablemos con él?'], ['chata', 'Quiero que os escuche.', 'enfado']],
    start(m) { const e = edgeBy('CAS', 'RTO'); m.thugs = gang([.35, .45, .55, .65, .75].map((f, i) => { const p = edgePt(e, e.len * f, i % 2 ? .8 : -.8); return [p.x, p.z]; })); m.target = m.thugs[0]; }, text: m => `Derrota a Los Cangrejos en el Rastro (${m.thugs.filter(k => k.down).length}/${m.thugs.length})`,
    update(m) { const a = m.thugs.find(k => !k.down); if (!a) return true; m.target = a; }, end: endGang,
    outro: [['cangrejo', '¡Vale, vale! ¡Que me rindo!', 'miedo'], ['vera', '¿Para quién cobras?'], ['cangrejo', 'Para El Marqués. Compra las deudas, espanta a los vecinos y luego los edificios le salen a precio de saldo. A mi madre también la echó.', 'triste'], { choice: [['Vete. Y no vuelvas a cobrar aquí', () => { S.cangrejoLibre = true; return [['cangrejo', 'Te debo una. Y yo las deudas las pago.', 'calido']]; }], ['Vacía los bolsillos primero (+1500 €)', () => { S.cangrejoLibre = false; S.money += 1500; return [['cangrejo', 'Quédatelo. Me acordaré de tu cara.', 'enfado']]; }]] }] },
  { act: 'ACTO II · El Marqués', name: '5 · Papeles mojados', pay: 2500, brief: 'Un furgón blindado de El Marqués circula por el centro con sus contratos. Hay que reventarlo y recoger la documentación.',
    intro: [['vera', 'Los contratos falsos viajan en un furgón blindado. Si está la firma de mi padre, está todo.'], ['nico', '¿Cómo lo abrimos?'], ['vera', 'Sin sutileza.', 'orgullo']],
    start(m) { const e = edgeBy('NEP', 'ATO'), p = laneAt(e, 1, 40); m.car = spawnCar('blindado', p.x, p.z, Math.atan2(e.dx, e.dz)); m.car.driver = 'npc'; m.car.keep = true; m.car.ai = { e, dir: 1, q: [], stuck: 0 }; m.target = m.car; }, text: m => m.cash ? 'Recoge los documentos' : 'Destruye el furgón blindado',
    update(m) { if (!m.cash && (m.car.dead || !cars.includes(m.car))) { m.cash = { x: m.car.x, z: m.car.z }; m.target = m.cash; } if (m.cash && dist(P, m.cash) < 5) return true; },
    outro: [['vera', 'Aquí está. La firma de mi padre, fechada tres semanas después de su entierro.', 'triste'], ['nico', 'Lo siento.', 'triste'], ['vera', 'No lo sientas. Mira la siguiente hoja: la taberna de La Chata. Vienen mañana.', 'enfado']] },
  { name: '6 · El desahucio', pay: 3000, brief: 'Los matones de El Marqués van a vaciar la taberna por las malas. No lo permitas.',
    intro: [['chata', 'Cuarenta años abriendo a las siete. No me saca nadie con un papel falso.', 'enfado'], ['vera', 'Métase detrás de la barra.', 'serio'], ['chata', 'Hija, yo la escopeta la guardo detrás de la barra.', 'orgullo']],
    start(m) { m.wave = 0; m.home = place('taberna'); m.target = m.home; }, text: m => m.wave ? `Defiende la taberna · oleada ${m.wave}/3 · quedan ${m.thugs.filter(k => !k.down).length}` : 'Ve a la taberna (V)',
    update(m) { const d = P.inside ? 0 : dist(P, m.home); if (!m.wave) { if (d > 14) return; } else if (d > 95) return 'Has abandonado la taberna';
      if (!m.wave || m.thugs.every(k => k.down)) { if (m.wave === 3) return true; m.wave++; const e = edgeBy('TIR', 'LAV'), old = m.thugs || []; m.thugs = gang(Array.from({ length: 2 + m.wave }, (_, i) => { const p = edgePt(e, i % 2 ? 6 : e.len - 6, (i - 2) * 1.6); return [p.x, p.z]; })); m.old = (m.old || []).concat(old); toast(`¡Vienen! Oleada ${m.wave}/3`); } m.target = m.thugs.find(k => !k.down) || m.home; }, end: endGang,
    outro: [['chata', 'Invita la casa. Pero los cristales los barréis vosotros.', 'alegre'], ['nico', 'Volverá con más gente.'], ['chata', 'Entonces habrá que darle donde le duele. Ese hombre guarda todo su dinero en un solo sitio.', 'enfado']] },
  { name: '7 · Cielo caliente', pay: 8000, brief: 'Una compradora paga una fortuna por un caza de la Base Fuerte Manzanares. Con eso se financia lo que viene. Con velocidad, joystick arriba para despegar.',
    intro: [['vera', 'Ambulancias, furgonetas, motos… Un caza no será tan distinto.'], ['nico', 'Es completamente distinto.', 'miedo'], ['vera', 'Pues sujétate completamente.', 'alegre']],
    start(m) { m.pts = [[440, 50, 60], [300, 70, -40], [110, 85, -60], [-90, 70, 20], [-330, 50, 130]]; m.i = 0; m.target = jetHome() || { x: 590, z: 118 }; },
    text: m => !P.car || P.car.type !== 'caza' ? 'Roba un caza en la base militar (este)' : m.i < 5 ? `Atraviesa los aros (${m.i}/5)` : 'Aterriza en el aeródromo de la Casa de Campo y detente',
    update(m) {
      if (!P.car || P.car.type !== 'caza') { const c = jetHome(); if (!c && !m.gone) { m.gone = 1; spawnCar('caza', 590, 130, Math.PI / 2, '#7d8791').keep = true; } m.target = c || { x: 590, z: 118 }; hoop.visible = false; return; }
      if (m.i < 5) { const [x, y, z] = m.pts[m.i]; m.target = { x, z }; hoop.visible = true; hoop.position.set(x, y, z); hoop.lookAt(P.x, P.y, P.z); if (Math.hypot(P.x - x, P.y - y, P.z - z) < 18) { m.i++; Snd.coin(); } }
      else { hoop.visible = false; m.target = { x: -520, z: 130 }; if (P.y < 1 && Math.abs(P.car.v) < 6 && Math.abs(P.x + 522) < 125 && Math.abs(P.z - 130) < 45) return true; }
    }, end() { hoop.visible = false; }, outro: [['nico', 'No siento las piernas.', 'miedo'], ['vera', 'Yo no siento culpa. Oye, Nico… mañana tengo que hacer una cosa sola. No me esperes.', 'triste']] },
  { name: '8 · La gata que se fue', pay: 1000, brief: 'Vera no contesta. La han visto entrar en la comisaría por su propio pie.',
    intro: [['chata', 'La vieron ayer hablando con la inspectora Robles. En la comisaría. Sin esposas.', 'serio'], ['nico', 'Tiene que haber una explicación.', 'sorpresa'], ['chata', 'Siempre la hay. Otra cosa es que guste.', 'triste']],
    start(m) { if (S.hero) { S.hero = 0; dressPlayer(); } S.veraGone = true; m.step = 0; m.target = place('poli'); }, text: m => ['Busca a Vera en la comisaría (P)', 'Ve al templo de Debod, al atardecer', wanted ? 'Despista a la policía con Vera' : ''][m.step],
    update(m) {
      if (m.step === 0 && (P.inside ? P.inside.id === 'poli' : dist(P, m.target) < 5)) { m.step = 1; m.target = { x: -272, z: -166 }; S.time = 20.4; talkScene([['robles', 'Nico Salcedo. Se ahorra usted un viaje.', 'ironia'], ['nico', '¿Dónde está Vera?', 'enfado'], ['robles', 'Se fue hace una hora. Me trajo unos contratos falsos y yo le ofrecí un trato: su nombre limpio a cambio del suyo. Dijo que lo pensaría en el templo.']]); }
      else if (m.step === 1 && !P.car && dist(P, m.target) < 9) { m.step = 2; m.target = null; talkScene([['vera', 'Desde aquí se ve la casa donde nací. Bueno, el hotel que han puesto encima.', 'triste'], ['nico', '¿Me has vendido?', 'enfado'], ['vera', 'Fui a venderte. Llevaba la frase preparada. Y no me salió.', 'triste'], ['nico', '¿Por qué fuiste?', 'triste'], ['vera', 'Porque estoy cansada de perder cosas y pensé que esta vez, por lo menos, elegiría yo cuál.', 'cansado'], { choice: [['Te creo. Seguimos', () => { S.trust = 1; return [['vera', 'No me lo merezco. Te lo voy a deber hasta que me lo merezca.', 'triste']]; }], ['No te lo perdono, pero te necesito', () => { S.trust = -1; return [['vera', 'Es justo. Trabajo es trabajo.', 'triste']]; }]] }, ['vera', 'Una cosa más: me han seguido.', 'miedo']], () => { S.veraGone = false; crime(62); }); }
      else if (m.step === 2 && !S.veraGone && !wanted) return true;
    }, end(m) { S.veraGone = false; }, outro: [['vera', 'Robles es honrada. Si un día le damos a El Marqués envuelto, no mirará quién hizo el lazo.'], ['nico', 'Entonces hay que vaciarle la caja primero.']] },
  { act: 'ACTO III · El golpe', name: '9 · La pizarra', pay: 1000, brief: 'El Marqués guarda su fortuna en el Banco de la Villa. Tú eliges el plan, el equipo y los preparativos. Las decisiones cambian el golpe.',
    intro: [['chata', 'El Banco de la Villa, junto a Cibeles. Todo lo que ha robado al barrio está en esa cámara.'], ['vera', 'Hay una pizarra al fondo de la taberna. Se acabó improvisar.'], ['nico', 'Con lo bien que se nos da.', 'ironia']],
    start(m) { if (!S.heist || S.heist.done) S.heist = newHeist(); m.seen = false; },
    text(m) { const h = S.heist; return !h.plan || !h.hacker || !h.driver ? 'Decide el plan en la pizarra de la taberna (V)' : h.recon.length < 3 ? `Reconoce el banco por dentro (${h.recon.length}/3)` : !h.gear ? (m.van && P.car === m.van ? 'Lleva el vehículo a la taberna (V)' : PLANS[h.plan].gear) : !h.car ? 'Deja un coche rápido o una moto en la salida de emergencia, detrás del banco' : 'Vuelve a la pizarra'; },
    update(m) {
      const h = S.heist, tab = place('taberna'); ring.visible = false;
      if (!h.plan || !h.hacker || !h.driver) { m.target = tab; return; }
      if (h.recon.length < 3) { m.target = place('banco'); const r = interiors.banco; if (P.inside !== r) return; const spots = [[r.ox - 11, -7.4], [r.ox + 10.5, 4.5], [r.vault.x, r.vault.z + 1]], i = [0, 1, 2].find(k => !h.recon.includes(k)); ring.visible = true; ring.position.set(spots[i][0], .3, spots[i][1]);
        if (Math.hypot(P.x - spots[i][0], P.z - spots[i][1]) < 1.8) { h.recon.push(i); Snd.coin(); talkScene([[['vera', 'Las cámaras barren el vestíbulo. En el tablón pone que la supervisora de limpieza se llama Remedios.'], ['nico', 'El vigilante canta la clave de hoy al relevo: «Azotea 12». Discreto no es.'], ['vera', 'La cámara acorazada. El montacargas de limpieza viene del Sótano 2. Lo tengo todo.']][i]]); save(); } return; }
      if (!h.gear) {
        if (h.plan === 'sigilo') { m.target = { x: ISLAND.x, z: ISLAND.z - 8 }; if (!P.car && P.y < 2 && dist(P, m.target) < 5) { h.gear = true; Snd.coin(); toast('Inhibidor conseguido'); save(); } return; }
        if (h.plan === 'disfraz' && (!m.van || !cars.includes(m.van) || m.van.dead)) { const p = S_('EMB ARG', .75, -1, -1.6); m.van = spawnCar('furgo', p.x, p.z, p.along, '#d8f0ea'); m.van.keep = true; }
        if (h.plan === 'bruto') m.van = P.car && P.car.type === 'jeep' ? P.car : cars.filter(c => c.type === 'jeep' && !c.dead && c.x > 480)[0] || cars.find(c => c.type === 'jeep' && !c.dead) || spawnCar('jeep', 542, 40, 1.57, '#5f6b45');
        m.target = P.car === m.van ? tab : m.van; if (P.car === m.van && dist(P, tab) < 13) { h.gear = true; const v = m.van; exitCar(true); removeCar(v); m.van = null; clearWanted(); Snd.coin(); toast('Material listo'); save(); } return;
      }
      if (!h.car) { m.target = HEIST_EXIT; const c = P.car; if (c && ['deportivo', 'moto', 'poli'].includes(c.type) && dist(P, HEIST_EXIT) < 6 && Math.abs(c.v) < 4) { h.car = c.type; exitCar(true); removeCar(c); Snd.coin(); toast('Vehículo de huida preparado'); save(); } return; }
      m.target = tab; if (P.inside && P.inside.id === 'taberna') return true;
    }, end() { ring.visible = false; }, outro: [['wifi', 'Señores, señora: el sistema es del siglo pasado. Como yo, pero sin encanto.', 'orgullo'], ['vera', 'Descansad. Cuando queráis, vamos.']] },
  { name: '10 · El golpe de la Villa', pay: 0, bank: true, brief: 'Es el día. El plan, el equipo y la huida son los que elegisteis en la pizarra. Ve con un arma y chaleco si puedes.',
    intro: [['nico', '¿Miedo?'], ['vera', 'Hambre. El miedo me viene luego, cuando ya ha salido todo bien.', 'ironia']],
    start(m) { if (!S.heist || !S.heist.plan) S.heist = Object.assign(newHeist(), { plan: 'bruto', hacker: 'wifi', driver: 'nadie', recon: [0, 1, 2], gear: true, car: 'deportivo' }); m.step = 0; m.target = place('banco'); m.got = 0; const e = HEIST_EXIT; m.run = spawnCar(S.heist.driver === 'bruno' ? 'deportivo' : S.heist.car || 'deportivo', e.x, e.z, e.along, '#1d1b26'); m.run.keep = true; if (S.heist.driver === 'bruno') { m.run.t = Object.assign({}, m.run.t, { max: 50, acc: 27, hp: 320 }); m.run.hp = 320; } },
    text: m => ['Entra en el Banco de la Villa (B)', 'Infiltraos', `${S.heist.plan === 'bruto' ? 'Vuela' : 'Taladra'} la cámara: no te alejes`, `Recoge las sacas (${m.got}/5) y sal${m.alarm ? '' : ` · ${Math.ceil(m.time)} s`}`, 'Sube al vehículo de huida, detrás del banco', wanted ? 'Despista a la policía' : 'Vuelve a la taberna (V)'][m.step],
    update(m, dt) {
      const h = S.heist, r = interiors.banco, pl = PLANS[h.plan];
      if (m.step === 0) { if (P.inside !== r) return; m.step = 1; const go = ok => { if (!ok) heistAlarm(m, 'Os han descubierto'); m.step = 2; m.t = 0; };
        if (h.plan === 'bruto') { heistAlarm(m, '¡Todo el mundo al suelo!'); m.step = 2; m.t = 0; } else if (h.plan === 'disfraz') talkScene([['vera', 'Monos, gorras y cara de lunes. Acuérdate de lo que vimos.']], () => quiz(0, go));
        else talkScene([[h.hacker, h.hacker === 'wifi' ? 'Inhibidor en marcha. Os canto los códigos y los repetís.' : 'Yo cerré esta caja treinta años, hijos. Despacito y buena letra.']], () => memoryGame((h.hacker === 'wifi' ? 3 : 4) - (S.arcs.anselmo > 2 ? 1 : 0), 2, go)); return; }
      if (m.step === 1) { heistAlarm(m, 'Os habéis quedado en blanco'); m.step = 2; m.t = 0; }
      if (m.step === 2 || m.step === 3) { if (P.inside !== r) { if (m.step === 2 || !m.got) { bar(null); ring.visible = false; return 'Has salido sin el botín'; } } }
      if (m.step === 2) { const v = r.vault, near = Math.hypot(P.x - v.x, P.z - v.z) < 3; ring.visible = true; ring.position.set(v.x, .3, v.z); const need = (h.plan === 'bruto' ? 7 : 13) * (S.arcs.anselmo > 2 ? .6 : 1) * (S.hero ? 1 : .85); if (near) m.t += dt; bar(m.t / need); if (near && T % .6 < dt) Snd.punch();
        if (m.t >= need) { bar(null); ring.visible = false; m.step = 3; m.time = h.hacker === 'maruja' ? 34 : 26; if (h.plan === 'bruto') Snd.boom(); for (let k = 0; k < 5; k++) { const b = new THREE.Group(); bx(b, 0, .3, 0, .9, .6, .6, '#5f6b45'); bx(b, 0, .65, 0, .5, .12, .12, '#2b2b2b'); b.position.set(r.ox + 11.4 - k * 2.9, 0, r.oz - 7 + (k % 2) * 1.6); scene.add(b); bags.push(b); } toast('¡La cámara está abierta!'); } return; }
      if (m.step === 3) { if (!m.alarm) { m.time -= dt; if (m.time <= 0) heistAlarm(m, 'Se acabó el tiempo'); }
        for (let i = bags.length - 1; i >= 0; i--) if (Math.hypot(bags[i].position.x - P.x, bags[i].position.z - P.z) < 1.5) { scene.remove(bags[i]); bags.splice(i, 1); m.got++; Snd.coin(); }
        if (P.inside !== r) { clearBags(); m.step = 4; crime(m.alarm ? 85 : 25); sub('vera', m.alarm ? '¡Al coche! ¡Corre!' : 'Camina. No corras. Vale, corre un poco.'); } return; }
      if (m.step === 4) { m.target = m.run; if (m.run.dead || !cars.includes(m.run)) { m.step = 5; sub('vera', 'Adiós al coche. ¡Improvisa!'); } else if (P.car === m.run) m.step = 5; else if (P.car && dist(P, m.run) > 60) m.step = 5; return; }
      if (m.step === 5) { m.target = wanted ? null : place('taberna'); if (!wanted && (P.inside ? P.inside.id === 'taberna' : dist(P, m.target) < 6)) { const gross = Math.round(pl.loot * m.got / 5 * (S.trust > 0 ? 1.1 : 1)), cut = Math.round(gross * heistCut() / 100); m.net = gross - cut; S.money += m.net; h.done = true; m.report = [['chata', `He contado dos veces: ${gross} €. El equipo se lleva ${cut} €.`], ['nico', `Quedan ${m.net} €.`]]; return true; } }
    }, end(m) { bar(null); ring.visible = false; clearBags(); if (m.run) m.run.keep = false; },
    outro: m => [...m.report, ['vera', 'Entre los billetes venía esto: la escritura original del taller. A nombre de mi padre.', 'triste'], ['nico', 'Pues ya es tuyo.', 'alegre'], ['vera', 'Todavía no. Mientras ese hombre siga ahí arriba, no hay nada nuestro.', 'enfado']] },
  { name: '11 · El Marqués', pay: 15000, brief: 'Arruinado y furioso, El Marqués se ha encerrado al pie de las Cuatro Torres con lo que le queda de guardia. Esto termina hoy.',
    intro: [['chata', 'Acaba de llamar. Que o le devolvemos lo suyo o quema el barrio entero.', 'miedo'], ['vera', '«Lo suyo», dice.', 'enfado'], ['nico', 'Vamos a explicarle el posesivo.']],
    start(m) { m.thugs = gang([[165, -304, true], [155, -303], [175, -303], [145, -302], [185, -302], [160, -300], [170, -300], [190, -304]]); m.boss = m.thugs[0]; m.boss.hp = 700; m.target = m.boss; }, text: m => m.beaten ? 'Acércate a El Marqués' : `Abriros paso hasta El Marqués (quedan ${m.thugs.filter(k => !k.down && k !== m.boss).length})`,
    update(m) { const b = m.boss, left = m.thugs.find(k => !k.down && k !== b); if (b.down) { S.ending = 'caido'; return true; }
      if (!m.beaten) { if (left) b.hp = Math.max(b.hp, 330); m.target = left || b; if (!left && b.hp < 300) { m.beaten = true; b.thug = false; b.gun = false; b.aim = false; b.hp = 9999; b.loop = [{ x: b.x, z: b.z }, { x: b.x + .1, z: b.z }]; b.k = 0; b.walk = 0; } return; }
      m.target = b; b.speed = 0; handsUp(b.mesh, T); if (dist(P, b) < 5 && !m.done) { m.done = true; talkScene([['marques', '¡Todo esto era una ruina cuando llegué! ¡Yo le di valor!', 'enfado'], ['vera', 'Era una ruina con gente dentro.', 'enfado'], ['marques', '¿Qué queréis? ¿Dinero? Aún me queda alguno.', 'miedo'], { choice: [['Entregarlo a la inspectora Robles', () => { S.ending = 'justicia'; return [['robles', 'Ochenta y cuatro contratos falsos. Con esto no sale ni en Navidad. A ustedes dos… no los he visto.']]; }], ['Coger su dinero y desterrarlo (+20000 €)', () => { S.ending = 'destierro'; S.money += 20000; return [['marques', 'Quedaos con vuestra isla.', 'enfado'], ['vera', 'Eso pensábamos hacer.', 'alegre']]; }]] }], () => { m.over = true; }); } if (m.over) return true; }, end: endGang,
    outro: () => [['chata', 'Esta noche no se cobra. Bueno, a los de fuera sí.', 'alegre'], ['vera', S.ending === 'justicia' ? 'Robles me ha devuelto las llaves del taller. En mano.' : 'He cambiado la cerradura del taller. Ya no la abre nadie más.'], ['nico', '¿Y ahora qué?'], ['vera', S.trust > 0 ? 'Ahora el cartel. «Montoya y Salcedo». El orden no se discute.' : 'Ahora te debo una buena. Empieza por invitarme a unos churros y ya veremos.'], ['cangrejo', S.cangrejoLibre ? 'He montado un puesto en el Rastro. Legal. Casi todo.' : 'Pago lo que rompí. Díselo a la Tere.'], ['nico', 'Tres días, dije. Me quedaba tres días.', 'calido']] },
  { act: 'EPÍLOGO', name: '12 · Mano dura', pay: 9000, brief: 'Quedan coches de la inmobiliaria por toda la ciudad. Consigue un tanque y convierte ocho vehículos en chatarra en dos minutos.', intro: [['vera', 'Siempre he querido conducir uno.'], ['nico', 'Eso me temía.', 'cansado']],
    start(m) { m.t = 120; m.n = 0; m.target = cars.find(c => c.type === 'tanque' && !c.dead) || { x: 568, z: -4 }; }, text: m => m.on ? `Destruye vehículos: ${m.n}/8 · ${Math.ceil(m.t)} s` : 'Roba un tanque en la base militar',
    update(m, dt) { if (!m.on) { if (P.car && P.car.type === 'tanque') { m.on = true; m.target = null; } else { const c = cars.find(k => k.type === 'tanque' && !k.dead); if (!c && !m.gone) { m.gone = 1; spawnCar('tanque', 568, -4, 0, '#5f6b45'); } m.target = c || { x: 568, z: -4 }; } return; } m.t -= dt; if (m.n >= 8) return true; if (m.t <= 0) return 'Se acabó el tiempo'; }, wreck(m) { if (m.on) m.n++; }, outro: [['vera', '¿Podemos quedárnoslo?', 'alegre'], ['nico', 'No cabe en el taller.'], ['vera', 'De momento.', 'alegre']] });
// misiones en las que van los dos; en el resto del juego cada uno hace su vida
for (const n of [1, 2, 3, 4, 5, 6, 9, 10, 11]) MISSIONS[n].duo = true;
MISSIONS[7].duo = m => m.step === 2; MISSIONS[8].duo = m => !!(S.heist && S.heist.driver && S.heist.recon.length < 3);
const HEIST_EXIT = S_('CIB NEP', .55, 1, -2);
function clearBags() { for (const b of bags) scene.remove(b); bags.length = 0; }
// escena en la taberna: La Chata comenta cómo va la historia
const CHATA = ['El que trabaja aquí come aquí. Lo del paquete sigue en pie.', 'Cuentan que hay un coche rojo muy mal aparcado.', 'Esa chica conduce como si la persiguiera alguien. Y suele perseguirla alguien.', 'En el Rastro andan revueltos con Los Cangrejos.', 'El Marqués… Ese no compra casas, compra miedos.', 'Mañana abro a las siete. Pase lo que pase.', 'Para pelear con uno así hace falta dinero. Mucho.', 'Vera tiene algo dentro que no cuenta. Dale tiempo.', 'Las cosas grandes, en la pizarra. Que luego se olvidan.', 'Comed algo antes. Los golpes, con el estómago lleno.', 'Ya falta poco, hijos.', 'Míralos. Y yo que no daba un duro por vosotros.', 'Cuarenta y un años abriendo a las siete. Y los que queden.'];
function ponSubT(v) { return subT = v; }
