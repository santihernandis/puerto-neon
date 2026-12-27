/* Historia: diálogos, compañera, misiones por actos y el atraco planificado */
import { $, clamp, dist, pick, rand } from '../nucleo/utiles.js';
import { escucha, releaseAll } from '../nucleo/eventos.js';
import { CAST } from '../contenido/personajes.js';
import { P, S, T, camYaw, cambia, cops, mate, mission, peds, wanted } from '../nucleo/estado.js';
import { scene } from '../motor/escena.js';
import { Q } from '../motor/gfx.js';
import { groundH } from '../mundo/world.js';
import { animatePerson } from '../personajes/persona.js';
import { isWater } from '../mundo/madrid.js';
import { enMar } from '../mundo/relieve.js';
import { Voz } from '../motor/voces.js';
import { Radio } from '../motor/radio.js';
import { Snd } from '../motor/audio.js';
import { blockedLine, collide, pisoDe } from '../motor/colisiones.js';
import { tracer } from '../motor/efectos.js';
import { poseRider } from '../vehiculos/vehiculos.js';
import { remata } from '../personajes/cuerpo.js';
import { knock, shotImp, walkTo } from '../personajes/peatones.js';
import { heroMesh } from '../juego/jugador.js';
import { handsUp } from '../juego/robos.js';
import { muzzle, weaponModel } from '../juego/armas.js';
import { updateHead } from '../personajes/rostro.js';
import { CINE, cineEnd, cineFinish, cineLine, cineStart, cineTyping } from './cine.js';
import { hoop, ring } from './ayudas.js';
import { conmigo, misionDeDos } from './vidas.js';
/* ---------- diálogos ---------- */
let scene_ = null;
// lines: [quién, texto] o {choice:[[texto, función]]}
escucha('escena', function talkScene(lines, done) {
  if (P.car) P.car.v *= .2; scene_ = { lines, i: -1, done }; cambia.paused(true); releaseAll(); Radio.frame(0, true, true); Snd.engine(-1); Snd.siren(0); $('dlg').classList.add('on'); cineStart(lines); oyeEscena(0); nextLine();
});
// baja con antelación las frases que vienen
function oyeEscena(i) { const l = scene_.lines.slice(i, i + 3).filter(Array.isArray); Voz.prepara(l); }
function nextLine() {
  const s = scene_; if (!s) return; const l = s.lines[++s.i];
  cineLine(l); if (!l || l.choice) Voz.calla(); else { Voz.di(l[0], l[1], 'cine'); oyeEscena(s.i + 1); } if (!l) { scene_ = null; cineEnd(); $('dlg').classList.remove('on'); cambia.paused(false); if (s.done) s.done(); return; }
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
function sub(who, text) { const c = CAST[who]; $('sub').innerHTML = ''; const b = document.createElement('b'); b.textContent = c[0].split(' ')[0] + ': '; b.style.color = c[1]; $('sub').append(b, text); subT = Math.max(2 + text.length * .05, Voz.dura(who, text) + .6); if (Voz.modo !== 'cine') Voz.di(who, text, 'calle'); }

/* ---------- compañera ---------- */
const hasMate = () => S.vera && !S.veraGone;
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
    const d = dist(mate, P); mate.speed = 0; if (mate.ocio) { mate.aim = false; shootMate(dt, false); if (mate.ocio(dt)) return; }
    if (d > 45 || (isWater(mate.x, mate.z) && !isWater(P.x, P.z))) { mate.x = P.x - Math.sin(camYaw) * 6; mate.z = P.z - Math.cos(camYaw) * 6; if (isWater(mate.x, mate.z)) { mate.x = P.x; mate.z = P.z; } }
    else if (P.y < 3) { const sx = P.x - Math.cos(camYaw) * 1.9 + Math.sin(camYaw) * .7, sz = P.z + Math.sin(camYaw) * 1.9 + Math.cos(camYaw) * .7, e = Math.hypot(sx - mate.x, sz - mate.z); if (d > (mate.aim ? 7 : 2.8) || (e > 1.6 && !P.speed)) walkTo(mate, sx, sz, d > 9 ? 10.5 : d > 4.5 ? 7.4 : 4, dt); else if (!P.speed) mate.a = P.a; }
    if (mate.room && mate.room.paso) mate.room.paso(mate); else if (mate.room) { const r = mate.room; mate.x = clamp(mate.x, r.ox - r.W / 2 + .5, r.ox + r.W / 2 - .5); mate.z = clamp(mate.z, r.oz - r.D / 2 + .5, r.oz + r.D / 2 - .5); collide(mate, .5, 0, r.boxes); } else collide(mate, .5, 0);
    if (d < 1.1 && d > .01) { mate.x += (mate.x - P.x) / d * (1.1 - d); mate.z += (mate.z - P.z) / d * (1.1 - d); }
  }
  if (va) mate.aim = false; else shootMate(dt, false); m.visible = dist(mate, P) < Q().pfar; mate.gun.visible = !!mate.aim;
  m.position.set(mate.x, enMar(mate.x, mate.z) ? -1.75 : mate.room ? pisoDe(mate.room, mate.x, mate.z) : groundH(mate.x, mate.z), mate.z); m.rotation.set(0, mate.a, 0, 'YXZ'); animatePerson(m, T + 1, mate.speed, mate.aim); updateHead(m, dist(mate, P), mate.aim ? 'enfado' : mate.speed ? 'neutro' : 'calido', mate.aim ? null : P, dt); mate.kick = m.kick = Math.max(0, (mate.kick || 0) - dt * 2.6); remata(m, dt, mate, mate.aim); if (P.arrest) handsUp(m, 0);
}
function shootMate(dt, car) {
  mate.cool -= dt; mate.aim = false; if (P.dead) return;
  let best = null, bd = car ? 24 : 28;
  for (const t of (P.inside ? cops.filter(k => k.room === P.inside) : peds.filter(p => p.thug).concat(wanted > 1 ? cops.filter(k => !k.room && k.mesh) : []))) { const d = dist(t, mate); if (!t.down && d < bd && (!mission || !mission.d.quietMate)) { bd = d; best = t; } }
  if (!best || blockedLine(mate, best)) return;
  mate.aim = true; mate.a = Math.atan2(best.x - mate.x, best.z - mate.z);
  if (mate.cool <= 0) { mate.cool = rand(.55, .95); Snd.shot('pistola', 3); tracer(muzzle(mate.gun, mate, 'pistola') || { x: mate.x, y: 1.4 + pisoDe(mate.room, mate.x, mate.z), z: mate.z }, { x: best.x, y: 1.2 + pisoDe(mate.room, best.x, best.z), z: best.z }); if (Math.random() < .7) knock(best, best.cop ? 20 : 26, false, shotImp(mate, best, 2.6)); }
}

// escena en la taberna: La Chata comenta cómo va la historia
const CHATA = ['El que trabaja aquí come aquí. Lo del paquete sigue en pie.', 'Cuentan que hay un coche rojo muy mal aparcado.', 'Esa chica conduce como si la persiguiera alguien. Y suele perseguirla alguien.', 'En el Rastro andan revueltos con Los Cangrejos.', 'El Marqués… Ese no compra casas, compra miedos.', 'Mañana abro a las siete. Pase lo que pase.', 'Para pelear con uno así hace falta dinero. Mucho.', 'Vera tiene algo dentro que no cuenta. Dale tiempo.', 'Las cosas grandes, en la pizarra. Que luego se olvidan.', 'Comed algo antes. Los golpes, con el estómago lleno.', 'Ya falta poco, hijos.', 'Míralos. Y yo que no daba un duro por vosotros.', 'Cuarenta y un años abriendo a las siete. Y los que queden.'];
escucha('subtítulo', s => { subT = s; });

escucha('montar', () => scene.add(hoop, ring));
escucha('compañía', updateMate);

export { CHATA, dressMate, hasMate, scene_, sub, tapTalk };
