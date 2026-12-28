/* Modo película: monta a los personajes de cada diálogo, elige planos cortos y desenfoca la ciudad del fondo */
import { $, angDiff, clamp, rand } from '../nucleo/utiles.js';
import { aporta, avisa, resize } from '../nucleo/eventos.js';
import { OUTFITS } from '../contenido/ropa.js';
import { P, S, T, camYaw, cars, cops, mate, peds } from '../nucleo/estado.js';
import { camera, renderer, scene } from '../motor/escena.js';
import { alturaDe } from '../motor/relieve.js';
import { blobMat, gfx, sv, updateGfx } from '../motor/gfx.js';
import { groundH } from '../mundo/world.js';
import { creaActor, sueltaActor, tieneActor } from '../personajes/actores.js';
import { personGeos } from '../personajes/persona.js';
import { isWater } from '../mundo/madrid.js';
import { enMar } from '../mundo/relieve.js';
import { Voz } from '../motor/voces.js';
import { collide, pisoDe } from '../motor/colisiones.js';
import { clerks } from '../juego/robos.js';
import { LOOKS, MOODS, VISEME, clothTex, filmMats, makeActor, plain } from '../personajes/rostro.js';
import { VECINOS } from './vecinos.js';
const sinActor = new Set();
const CINE = { on: false, actors: {}, cast: [], cam: null, scene: null };
// gesto según el texto cuando la línea no lo indica
function moodOf(who, t) {
  const s = plain(t);
  if (/jaj|gracias|cielo|que alegria|enhorabuena|somos legales|recien hech|licencia/.test(s)) return 'alegre';
  if (/lo siento|perder|me tiemblan|robado|entierro|no me lo merezco|nunca me habia|no veo desde/.test(s)) return 'triste';
  if (/malditos|quema|cobra|fuera|traidor|matones|vendieron|falsos|ladron/.test(s)) return 'enfado';
  if (/^¿.*(que|como|quien)/.test(t.toLowerCase()) || /\?$/.test(t)) return 'duda';
  if (/!/.test(t)) return 'sorpresa'; if (/…|bueno,/.test(s)) return 'ironia';
  return { nico: 'serio', vera: 'ironia', chata: 'orgullo', robles: 'serio', ines: 'serio', marques: 'orgullo', regina: 'orgullo', wifi: 'alegre', paca: 'calido', anselmo: 'calido', julian: 'calido', samira: 'calido', maruja: 'calido' }[who] || 'neutro';
}
const REACT = { alegre: 'calido', calido: 'calido', triste: 'triste', enfado: 'serio', sorpresa: 'duda', miedo: 'duda', ironia: 'ironia', duda: 'neutro', serio: 'serio', orgullo: 'neutro' };

function cineInit() {
  const s = CINE.scene = new THREE.Scene(); CINE.cam = new THREE.PerspectiveCamera(24, 1, .1, 30); CINE.back = new THREE.PerspectiveCamera(24, 1, .4, 900);
  const k = CINE.key = new THREE.DirectionalLight(0xffffff, 2); k.castShadow = true; k.shadow.mapSize.set(1024, 1024); Object.assign(k.shadow.camera, { left: -1.7, right: 1.7, top: 1.5, bottom: -1.5, near: .5, far: 9 }); k.shadow.bias = -.0012; k.shadow.normalBias = .006; k.shadow.radius = 3;
  CINE.rim = new THREE.DirectionalLight(0xbfd4ff, 1.5); CINE.fill = new THREE.HemisphereLight(0xffffff, 0x7a5a48, .5); s.add(k, k.target, CINE.rim, CINE.rim.target, CINE.fill);
  CINE.rt = new THREE.WebGLRenderTarget(4, 4, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); CINE.rt.texture.encoding = THREE.sRGBEncoding;
  const u = CINE.u = { t: { value: CINE.rt.texture }, r: { value: new THREE.Vector2() }, dim: { value: 1 } }, taps = gfx.low ? 10 : 28;
  // desenfoque de disco con espiral áurea; oscurece un poco los bordes
  const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, toneMapped: false, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy,0.,1.); }',
    fragmentShader: `uniform sampler2D t; uniform vec2 r; uniform float dim; varying vec2 v; void main(){ vec3 c = vec3(0.); float w = 0.; for(int i=0;i<${taps};i++){ float f = float(i), k = sqrt((f+.5)/${taps}.), a = f*2.39996; vec3 s = texture2D(t, v + vec2(cos(a),sin(a))*k*r).rgb; float g = 1. + dot(s,s)*1.4; c += s*g; w += g; } c /= w; vec2 e = v-.5; gl_FragColor = vec4(c*dim*(1.-dot(e,e)*.7),1.); }` }));
  q.frustumCulled = false; CINE.quad = new THREE.Scene(); CINE.quad.add(q); CINE.flatCam = new THREE.Camera();
  // gama baja: el fondo ya desenfocado se guarda y solo se copia en cada fotograma
  CINE.rt2 = new THREE.WebGLRenderTarget(4, 4, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); CINE.rt2.texture.encoding = THREE.sRGBEncoding;
  const cp = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: { t: { value: CINE.rt2.texture } }, depthTest: false, depthWrite: false, toneMapped: false, vertexShader: q.material.vertexShader, fragmentShader: 'uniform sampler2D t; varying vec2 v; void main(){ gl_FragColor = vec4(texture2D(t,v).rgb,1.); }' })); cp.frustumCulled = false; CINE.copy = new THREE.Scene(); CINE.copy.add(cp);
}
function cineActor(id) {
  const o = OUTFITS[S.outfit], tag = id === 'nico' ? S.outfit : 0, c = CINE.actors[id]; if (c && c.tag === tag) return c;
  if (c && c.nuevo && !c.falla) return c; if (id === 'nico') Object.assign(LOOKS.nico, { cloth: o.shirt, pants: o.pants });
  if (c) cineDrop(id); const a = tieneActor(id) && !sinActor.has(id) ? creaActor(id) : makeActor(id); a.tag = tag; a.noise = rand(0, 99); a.body.visible = false; CINE.scene.add(a.body); return CINE.actors[id] = a;
}
function cineDrop(id) { const a = CINE.actors[id]; if (!a) return; CINE.scene.remove(a.body); if (a.nuevo) { sueltaActor(a); delete CINE.actors[id]; return; } a.body.traverse(m => { if (m.isMesh) { if (!personShared(m.geometry)) m.geometry.dispose(); const k = m.material; if (k.map && k.map !== clothTex) k.map.dispose(); if (k.bumpMap && k.bumpMap !== clothTex) k.bumpMap.dispose(); k.dispose(); filmMats.splice(filmMats.indexOf(k) >>> 0, filmMats.includes(k) ? 1 : 0); } }); delete CINE.actors[id]; }
const personShared = g => Object.values(personGeos).some(l => l.includes(g));

const SLOTS = [[-.56, 0], [.56, 0], [-.05, -.95], [.95, -.85], [-1, -.85]];
// busca un hueco despejado cerca, con sitio para la cámara y la luz de cara
function cineSpot() {
  const C = CINE, ins = P.inside; C.air = !ins && (P.y > 3 || enMar(P.x, P.z)); C.y = ins ? pisoDe(ins, P.x, P.z) : C.air ? Math.max(P.y, 1) : 0;
  const free = (x, z, r) => {
    if (ins && ins.pisable) return ins.pisable(x, z) && !collide({ x, z }, r, 0, ins.boxes);
    if (ins) { if (Math.abs(x - ins.ox) > ins.W / 2 - r || Math.abs(z - ins.oz) > ins.D / 2 - r) return false; return !collide({ x, z }, r, 0, ins.boxes); }
    return !isWater(x, z) && !collide({ x, z }, r, 0) && !cars.some(c => Math.hypot(c.x - x, c.z - z) < r + 1.9);
  };
  // salas sencillas (sin mapa de por dónde se pisa): la cámara no puede salirse de las cuatro paredes
  const sala = ins && !ins.pisable, dentro = (x, z) => Math.abs(x - ins.ox) < ins.W / 2 - .3 && Math.abs(z - ins.oz) < ins.D / 2 - .3;
  let best = null, sc = -1e9; const sx = sv.x, sz = sv.z, dirs = ins ? [0, .35, -.35] : [0, 1, 2, 3, 4, 5, 6, 7].map(i => i * Math.PI / 4);
  if (!C.air) for (let r = 0; r <= 14; r += r < 4 ? 1 : 2) { for (let k = 0; k < (r ? 10 : 1); k++) { const x = P.x + Math.sin(k * .628) * r, z = P.z + Math.cos(k * .628) * r; if (!free(x, z, .5)) continue;
    for (const d of dirs) { const dx = Math.sin(d), dz = Math.cos(d), at = (a, b) => [x + dz * a + dx * b, z - dx * a + dz * b];
      let s = -r * .5 + (ins ? -Math.abs(d) : (dx * sx + dz * sz) * 1.5); for (const [a, b, q, w] of [[-.6, 0, .4, 4], [.6, 0, .4, 4], [0, 1.7, .25, 2], [-.9, 1.5, .25, 2], [.9, 1.5, .25, 2], [0, -1, .3, 1]]) if (!free(...at(a, b), q)) s -= w;
      if (sala && !dentro(...at(0, 3.5))) s -= 9;      // el plano de conjunto se rueda a 3,4 m: fuera de la sala solo se vería la espalda del muro
      if (s > sc) { sc = s; best = [x, z, d]; } } } if (sc > -r * .5 - 1) break; }
  [C.x, C.z, C.d] = best || [P.x, P.z, ins ? 0 : C.air ? Math.atan2(sx, sz) : camYaw + Math.PI];
  if (!ins && !C.air) C.y = groundH(C.x, C.z);
}
function cineStart(lines) {
  const C = CINE; if (!C.scene) cineInit(); C.on = true; C.t = 0; C.cast = []; C.queue = []; C.shot = null; C.line = null; C.bg = 0; C.typed = 0; C.first = true; cineSpot();
  for (const l of lines) if (Array.isArray(l) && !C.queue.includes(l[0])) C.queue.push(l[0]);
  for (const id in C.actors) { C.actors[id].body.visible = false; if (!C.queue.includes(id) && Object.keys(C.actors).length > (gfx.low ? 3 : 5)) cineDrop(id); }
  // esconde los modelos de juego que ocuparían el mismo sitio
  C.hid = []; const hide = m => { if (m && m.visible) { m.visible = false; C.hid.push(m); } }; hide(P.mesh); hide(mate.mesh); for (const l of [peds, cops, clerks, VECINOS]) for (const p of l) if (p.mesh && Math.hypot(p.mesh.position.x - C.x, p.mesh.position.z - C.z) < 5) hide(p.mesh);
  document.body.classList.add('cine');
}
function cineEnd() {
  const C = CINE; if (!C.on) return; C.on = false; for (const m of C.hid) m.visible = true; for (const id in C.actors) C.actors[id].body.visible = false; document.body.classList.remove('cine'); avisa('redibuja'); resize();
}
function cinePlace(id) { if (!LOOKS[id]) id = 'nico'; let i = CINE.cast.indexOf(id); if (i < 0) { i = CINE.cast.push(id) - 1; const a = cineActor(id), [p, q] = SLOTS[i % 5], C = CINE, dx = Math.sin(C.d), dz = Math.cos(C.d); a.slot = i; if (!a.sh) { a.sh = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1), blobMat); a.sh.rotation.x = -Math.PI / 2; a.sh.position.y = .01; a.body.add(a.sh); } a.sh.visible = !C.air; a.x = C.x + dz * p + dx * q; a.z = C.z - dx * p + dz * q; a.face = i === 0 ? C.d + 1.05 : i === 1 ? C.d - 1.05 : C.d; a.body.position.set(a.x - C.x, 0, a.z - C.z); a.body.rotation.y = a.face; a.hx = 0; a.hy = 0; a.want = {}; } return CINE.actors[id]; }
function cineLine(l) {
  const C = CINE; if (!C.on) return; C.line = l; C.lt = 0; C.react = false;
  if (!l || l.choice) { C.cut = true; return; }
  const prev = C.who; C.who = LOOKS[l[0]] ? l[0] : 'nico'; if (prev && prev !== C.who && C.cast.includes(prev)) C.other = prev; C.mood = l[2] || moodOf(l[0], l[1]); C.text = plain(l[1]); C.typed = 0; C.cut = true;
}
const cineTyping = () => CINE.on && CINE.line && !CINE.line.choice && CINE.typed < CINE.text.length;
function cineFinish() { CINE.typed = CINE.text.length; $('dlgText').textContent = CINE.line[1]; }
function cineShot(kind, id) { const C = CINE; C.shot = { kind, id, t: 0, side: rand(-1, 1), in: Math.random() < .7 ? 1 : -1 }; C.bg = 0; }
const headOf = (a, v) => v.set(a.body.position.x, a.ojos || 1.85 * a.body.scale.y, a.body.position.z);
const cv1 = new THREE.Vector3(), cv2 = new THREE.Vector3(), cv3 = new THREE.Vector3();

function cineFrame(dt) {
  const C = CINE, r = renderer; C.t += dt;
  // un personaje por fotograma mientras la pantalla sigue en negro
  if (C.queue.length) { cinePlace(C.queue.shift()); if (C.cast.length > 1 && !C.other) C.other = C.cast[1]; if (C.queue.length) { r.setClearColor(0); r.clear(); return; } C.t = 0; }
  // los cuerpos se están trayendo: la pantalla sigue en negro; si alguno no llega, entra el muñeco de reserva
  for (const id of C.cast) { const a = C.actors[id]; if (!a.nuevo || a.listo) continue; if (!a.falla && C.t < 8) { r.setClearColor(0); r.clear(); return; } sinActor.add(id); const { slot, x, z, face } = a; cineDrop(id); const o = Object.assign(cineActor(id), { slot, x, z, face, hx: 0, hy: 0, want: {} }); o.body.position.set(x - C.x, 0, z - C.z); o.body.rotation.y = face; }
  const l = C.line, choice = l && l.choice; if (C.who) cinePlace(C.who); const sp = CINE.actors[C.who] || CINE.actors[C.cast[0]]; if (!sp) return;
  let ot = C.actors[C.other]; if (!ot || ot === sp || !C.cast.includes(C.other)) { const o = C.cast.find(k => k !== sp.id); ot = o ? C.actors[o] : null; }
  if (l && !choice) { C.lt += dt; if (C.typed < C.text.length) { C.typed = Math.min(C.text.length, Voz.quien === C.who && Voz.modo === 'cine' ? Voz.esperando && C.lt < 2.5 ? C.typed : Math.max(C.typed, Voz.avance * C.text.length) : C.typed + dt * 27); $('dlgText').textContent = l[1].slice(0, Math.ceil(C.typed)); } }
  const suena = l && !choice && Voz.modo === 'cine' && !Voz.esperando, talking = suena || l && !choice && !Voz.esperando && C.typed < C.text.length;
  if (C.cut) { C.cut = false; if (choice) { cineShot('medio', C.actors.nico && C.cast.includes('nico') ? 'nico' : ot ? ot.id : sp.id); C.actors[C.shot.id].thinks = true; } else if (C.first && ot && !C.air) { cineShot('dos', sp.id); C.first = false; } else if (!C.shot || C.shot.id !== sp.id || C.shot.kind === 'dos') cineShot(['cerca', 'cerca', 'medio', C.air || !ot || sp.slot > 1 || ot.slot > 1 ? 'cerca' : 'hombro'][Math.random() * 4 | 0], sp.id); }
  if (C.shot.kind === 'dos' && C.shot.t > 2.1 && l && !choice) cineShot('cerca', sp.id);
  else if (l && !choice && !talking && ot && !C.react && C.lt > Math.max(C.text.length / 27, Voz.dura(C.who, l[1])) + 1.5) { C.react = true; cineShot('cerca', ot.id); }
  const sh = C.shot; sh.t += dt; const sub = C.actors[sh.id];
  // actuación
  for (const id of C.cast) {
    const a = C.actors[id], me = a === sp && !choice, u = a.u, n = a.noise, t = C.t, mood = me ? C.mood : choice ? (a === sub ? 'duda' : 'neutro') : REACT[C.mood] || 'neutro', m = MOODS[mood], want = {};
    a.body.visible = sh.kind !== 'cerca' && sh.kind !== 'medio' || a === sub;
    const g = me ? 1 : .75; for (const k in m) want[k] = k === 'lid' ? 1 + (m[k] - 1) * g : m[k] * g; 
    if (me && talking) { const v = VISEME[C.text[suena ? Voz.avance * C.text.length | 0 : C.typed | 0]] || { jaw: .16, wide: .15 }, dyn = suena ? .12 + 1.05 * Voz.fuerza : .55 + .3 * Math.sin(t * 5 + n); for (const k in v) want[k] = (want[k] || 0) * (k === 'press' ? 0 : .5) + v[k] * dyn; want.press = v.press ? v.press * .8 : 0; want.smileL = (want.smileL || 0) * .7; want.smileR = (want.smileR || 0) * .7; const em = Math.max(0, Math.sin(t * 2.1 + n)) ** 4 * .45; want.browUpL = (want.browUpL || 0) + em; want.browUpR = (want.browUpR || 0) + em; }
    else want.jaw = Math.min(want.jaw || 0, .1);
    const b = me ? ot : sp; let yaw = 0, pit = 0; if (b && b !== a) { yaw = angDiff(Math.atan2(b.x - a.x, b.z - a.z), a.face); pit = (b.body.scale.y - a.body.scale.y) * .8; } else if (!b) yaw = .25;
    const away = me && (mood === 'triste' || mood === 'duda' || mood === 'cansado') && Math.sin(t * .8 + n) > .25 ? 1 : 0; yaw = clamp(yaw - away * .35 * Math.sign(yaw || 1), -1.1, 1.1); pit -= away * .16;
    const nod = me && talking ? Math.sin(t * 4.3 + n) * .035 + Math.sin(t * 2.2) * .03 : Math.sin(t * .7 + n) * .012 + (!me && C.lt > 1 && Math.sin(t * 1.1 + n) > .8 ? Math.sin(t * 7) * .03 : 0);
    if (a.nuevo) {      // cuerpo grabado: la cabeza va hacia quien habla y los ojos ponen el resto
      a.hx += (yaw * .7 - a.hx) * Math.min(1, dt * 5); a.hy += ((m.down || 0) - pit * .7 + nod - a.hy) * Math.min(1, dt * 7); const i = suena ? Voz.avance * C.text.length | 0 : C.typed | 0;
      a.cuerpo.actua(dt, { habla: !!(me && talking), animo: mood, texto: C.text, letra: i, fuerza: suena ? Math.min(1, .15 + 1.1 * Voz.fuerza) : .75 + .2 * Math.sin(t * 5 + n), gi: a.hx, ca: a.hy, ladea: (m.tilt || 0) * .9, ojoX: clamp((yaw - a.hx) * 1.3 + Math.sin(t * 1.7 + n) * .05, -1, 1), ojoY: away * .3, t }); continue;
    }
    a.hx += (yaw * .72 - a.hx) * Math.min(1, dt * 5); a.hy += ((m.down || 0) - pit * .7 + nod - a.hy) * Math.min(1, dt * 7); a.neck.rotation.set(a.hy, a.hx, (m.tilt || 0) * .9 + Math.sin(t * .9 + n) * .015, 'YXZ');
    a.head.pose(dt, want, yaw - a.hx, pit * .3);
    // hombros, respiración y manos
    const br = Math.sin(t * 1.6 + n), ge = me && talking ? 1 : 0, hot = mood === 'enfado' || mood === 'sorpresa' ? 1.4 : 1; a.ge = (a.ge || 0) + (ge - (a.ge || 0)) * Math.min(1, dt * 3);
    u.torso.scale.set(1 + br * .006, 1 + br * .003, 1 + br * .012); u.torso.rotation.set(.02 + (mood === 'enfado' ? .05 : 0) * g, Math.sin(t * .6 + n) * .04, Math.sin(t * .5 + n) * .012);
    u.armR.rotation.x = -.12 - a.ge * (.45 + .2 * Math.sin(t * 3.1 + n)) * hot; u.elbR.rotation.x = -.25 - a.ge * (1.15 + .35 * Math.sin(t * 4.2 + n)); u.armL.rotation.x = -.1 - a.ge * .25 * (1 + Math.sin(t * 2.3 + n)); u.elbL.rotation.x = -.3 - a.ge * .7 * (1 + Math.sin(t * 2.7 + n * 2)); u.armR.rotation.z = .09; u.armL.rotation.z = -.09;
  }
  // encuadre: la cara queda en el tercio superior, por encima del subtítulo
  const asp = camera.aspect, h = headOf(sub, cv1), dx = Math.sin(C.d), dz = Math.cos(C.d), c = C.cam; let H, ang, dist_ = 1.7, low = .13, up = .02;
  const toOther = sub.slot === 0 ? 1 : sub.slot === 1 ? -1 : sh.side * .3;
  if (sh.kind === 'dos') { H = Math.max(1.46, 2 / asp); ang = sh.side * .25; dist_ = 3.4; h.set(0, 1.7, 0); low = .1; up = .05; }
  else if (sh.kind === 'hombro') { H = Math.max(.78, .6 / asp); ang = toOther * 1.12; dist_ = 2.05; up = .05; }
  else { H = Math.max(sh.kind === 'medio' ? 1 : .69, (sh.kind === 'medio' ? .62 : .46) / asp); ang = toOther * (.72 + sh.side * .2); }
  if (choice) { H = Math.max(1.05, .62 / asp); low = asp < 1 ? .2 : .17; }
  if (asp < 1) low *= .75; H *= 1 - sh.in * Math.min(sh.t, 9) * .009; ang += Math.sin(C.t * .23) * .035;
  if (P.inside) ang = clamp(ang, -.9, .9);
  c.position.set(h.x + Math.sin(C.d + ang) * dist_, h.y + up + Math.sin(C.t * .5) * .006, h.z + Math.cos(C.d + ang) * dist_); c.fov = 2 * Math.atan(H / 2 / dist_) * 57.2958; c.aspect = asp; c.updateProjectionMatrix(); cv2.set(h.x, h.y - low * H, h.z); c.lookAt(cv2);
  // luz principal a tres cuartos, contraluz y relleno; de noche entra el color de los neones
  const n = gfx.night, ins = !!P.inside, side = -toOther || 1; C.key.target.position.set(h.x, 1.6, h.z); C.key.position.set(h.x + dx * 2.6 + dz * side * -1.9, 3.5, h.z + dz * 2.6 - dx * side * -1.9); C.key.color.set(ins ? 0xffdcb4 : n > .5 ? 0xffd0a0 : 0xfff0dc); C.key.intensity = ins ? 1.6 : 1.9 - n * .55; C.key.castShadow = r.shadowMap.enabled;
  C.rim.target.position.copy(C.key.target.position); C.rim.position.set(h.x - dx * 2.4 + dz * side * 2, 2.9, h.z - dz * 2.4 - dx * side * 2); C.rim.color.set(ins ? 0xffb070 : n > .5 ? 0xff5ab4 : 0xdfeaff); C.rim.intensity = 1.2 + n * .8;
  C.scene.environment = scene.environment; C.fill.intensity = scene.environment ? .28 : .8; if (n > .5 && !ins) C.fill.color.set(0x9db4ff); else C.fill.color.set(0xffffff); for (const m of filmMats) m.envMapIntensity = .5 - n * .1;
  // fondo desenfocado y a menor resolución; en gama baja se refresca de vez en cuando
  const bl = sh.kind === 'dos' ? .006 : .014; C.u.r.value.set(bl / Math.max(asp, .6), bl); C.u.dim.value = ins ? .8 : .88;
  if (C.bg-- <= 0) {
    C.bg = gfx.flat ? 12 : 1; const b = C.back, W2 = r.domElement.width, H2 = r.domElement.height, k = gfx.flat ? .4 : .5; if (C.rt.width !== (W2 * k | 0) || C.rt.height !== (H2 * k | 0)) C.rt.setSize(Math.max(2, W2 * k | 0), Math.max(2, H2 * k | 0));
    b.position.set(c.position.x + C.x, c.position.y + C.y + alturaDe(C.x, C.z), c.position.z + C.z); b.quaternion.copy(c.quaternion); b.fov = c.fov * 1.25; b.aspect = asp; b.far = camera.far; b.updateProjectionMatrix();
    updateGfx(scene, b, S.time, T, C.x, C.z, ins); r.setRenderTarget(C.rt); r.clear(); r.render(scene, b); if (gfx.flat) { C.rt2.setSize(C.rt.width, C.rt.height); r.setRenderTarget(C.rt2); r.render(C.quad, C.flatCam); } r.setRenderTarget(null);
  }
  r.autoClear = false; r.clear(); r.render(gfx.flat ? C.copy : C.quad, C.flatCam); r.clearDepth(); r.render(C.scene, c); r.autoClear = true;
}

aporta('escena abierta', () => CINE.on);

export { CINE, cineEnd, cineFinish, cineFrame, cineLine, cineStart, cineTyping };
