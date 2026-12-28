/* Cuerpo de las personas y su animación. */
import { datosTex, gfx, seeded, skinMat, std } from '../motor/gfx.js';
import { viste } from './vestuario.js';
import { ELENCO, ponCuerpo } from './gente.js';
import { LOOKS, NPC_N, STYLES, headGeo } from './rostro.js';
/* ---------- personas ---------- */
const personGeos = {};
// caída de la tela: pliegues largos y casi verticales, que nacen finos arriba y se abren abajo, y por debajo la trama; se guardan como relieve (normales)
function arrugas() {
  const n = 256, H = new Float32Array(n * n), q = seeded(9), D = new Uint8Array(n * n * 4), at = (x, y) => H[(y & 255) * n + (x & 255)];
  for (let i = 0; i < 30; i++) { const x0 = q() * n | 0, y0 = q() * n | 0, a = Math.PI / 2 + (q() - .5) * .16, L = 45 + q() * 60, w = 7 + q() * 9, h = (.35 + q() * .75) * w * (q() < .35 ? -.7 : 1), cur = (q() - .5) * .003, m = L + 3 * w | 0;
    for (let y = -m; y <= m; y++) for (let x = -m; x <= m; x++) { const u = x * Math.cos(a) + y * Math.sin(a), v = -x * Math.sin(a) + y * Math.cos(a) - cur * u * u * .5, e = (u / L) ** 2; if (e > 1 || Math.abs(v) > 3 * w) continue; const abre = 1 - .45 * u / L, ex = Math.exp(-((v / (w * abre)) ** 2)); H[((y0 + y) & 255) * n + ((x0 + x) & 255)] += h * (1 - e) * (1 - e) * ex; } }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const g = .1 * ((x + y & 1) - .5), dx = (at(x + 1, y) - at(x - 1, y)) * .5 + g, dy = (at(x, y + 1) - at(x, y - 1)) * .5 + g, l = Math.hypot(dx, dy, 1), o = (y * n + x) * 4; D[o] = 127.5 - dx / l * 127; D[o + 1] = 127.5 - dy / l * 127; D[o + 2] = 127.5 + 127 / l; D[o + 3] = 255; }
  return datosTex(D, n, n);
}
// tela: mate, con la trama apenas insinuada; en calidad baja, sin cálculo por píxel
let telaAlta = null; const telaBaja = new THREE.MeshLambertMaterial({ vertexColors: true, skinning: true }), telaMat = () => gfx.flat ? telaBaja : telaAlta || (telaAlta = Object.assign(std({ vertexColors: true, roughness: .86, side: THREE.DoubleSide, normalMap: arrugas(), normalScale: new THREE.Vector2(.33, .33) }, .55), { skinning: true }));
let telaMedia = null; const telaLejos = () => gfx.flat ? telaBaja : telaMedia || (telaMedia = Object.assign(std({ vertexColors: true, roughness: .86 }, .55), { skinning: true }));      // a distancia, sin relieve
// look: {v, woman, style} fija el aspecto de los personajes con nombre
const INVERSAS = [], IDENT = new THREE.Matrix4();
// la cara, con luz por píxel cuando la calidad lo permite
let pielAlta = null; const pielMat = () => gfx.flat ? skinMat : pielAlta || (pielAlta = std({ vertexColors: true, roughness: .62 }, .6));
// de qué va vestida la gente anónima: lo que no dice su ficha sale de su número, para que nadie cambie de ropa
const PARTES = ['recto', 'ajustado', 'recto', 'falda', 'ancho', 'vestido', 'ajustado', 'larga', 'recto', 'falda', 'corto', 'ancho'];
function prendas(f, v, woman, cop, soldier, named) {
  const o = { top: f.top, under: f.under, tie: f.tie, abajo: f.abajo || (cop || soldier || named && !f.abajo ? 'recto' : PARTES[v % 12]), shoe: cop || soldier ? '#17181b' : ['#26231f', '#e5e2da', '#5a3f2c'][v % 3], bota: soldier ? 1 : 0 }; if (/falda|vestido|larga/.test(o.abajo) && !woman) o.abajo = 'recto';
  o.suela = o.shoe === '#e5e2da' ? '#c9c5bb' : '#1b1917'; if (!cop && !soldier) { if (f.medias || o.abajo === 'falda' && v % 2) o.medias = f.medias || '#23222a'; for (const k of ['bufanda', 'bolso', 'mochila', 'reloj']) if (f[k]) o[k] = f[k]; } return o;
}
const peloDe = (f, v, woman, gorra) => { const s = STYLES[f.style]; return s.cola ? { melena: 0, cola: s.cola, rizo: 0 } : { melena: s.long && !gorra ? f.largoPelo || (woman ? .42 + v % 3 * .06 : .33) : 0, cola: 0, rizo: f.rizo || 0 }; };
// cada cual anda a su manera: cadencia, zancada, cadera, brazos y espalda
function estiloDe(v, woman, age) { const r = k => { const x = Math.sin((v + 1) * k) * 43758.5; return (x - Math.floor(x)) * 2 - 1; }; return { cad: 1 + r(12.9) * .07 - age * .06, zan: 1 + r(78.2) * .08 - age * .14, cadera: (woman ? 1.35 : .8) + r(3.7) * .25, bra: 1 + r(41.3) * .3, codo: r(9.1) * .1, chepa: age * .14 + Math.max(0, r(5.3)) * .05, punta: .13 + r(27.1) * .07, peso: r(66.7) * 3 }; }
// los uniformes de policía grabados son de hombre
const VARON = Array.from({ length: NPC_N }, (_, i) => i).filter(i => !LOOKS['v' + i].woman);
function makePerson(shirt, pants, hair, look) {
  const g = new THREE.Group(), cop = shirt === '#1c2f66', soldier = shirt === '#56633f', player = hair === '#2b1b12', film = look && look.film;
  // cada persona usa una ficha de rasgos (rostro.js): la misma cara y ropa dentro y fuera de las escenas
  let id = look && look.id || (player ? 'nico' : cop ? 'v' + VARON[Math.random() * VARON.length | 0] : 'v' + ((look && !film && look.v !== undefined ? look.v % NPC_N : Math.random() * NPC_N) | 0)); const base = LOOKS[id], named = look && look.id || film;
  if (named && base.cloth) { shirt = base.cloth; pants = base.pants; }
  const top = cop ? 'policia' : soldier ? 'militar' : base.top, f = named && base.cloth ? base : { ...base, cloth: shirt, under: base.under || '#e9e5dc', top }, v = base.v;
  const skin = base.skin, woman = !!base.woman;
  const joint = (x, y, parent) => { const p = new THREE.Group(); p.position.set(x, y, 0); parent.add(p); return p; }, hombro = woman ? .224 : .259;
  // esqueleto: grupos que mueve la animación; la malla es una sola y va cosida a ellos
  const torso = joint(0, 0, g), pierna = s => { const a = joint(s * .098, .96, g), k = joint(0, -.45, a); return [a, k, joint(0, -.42, k)]; }, brazo = s => { const a = joint(s * hombro, 1.55, g); return [a, joint(0, -.29, a)]; };
  const [legL, kneeL, pieL] = pierna(-1), [legR, kneeR, pieR] = pierna(1), [armL, elbL] = brazo(-1), [armR, elbR] = brazo(1), neck = joint(0, 1.7, torso), melena = joint(0, .1, neck), pelvis = joint(0, 0, g); neck.position.z = -.012;
  const hand = joint(0, -.32, elbR), u = g.userData = { legL, legR, armL, armR, kneeL, kneeR, pieL, pieR, elbL, elbR, torso, pelvis, hand, woman, hombro, estilo: estiloDe(v, woman, base.age || 0) };
  const huesos = [pelvis, torso, armL, elbL, armR, elbR, legL, kneeL, pieL, legR, kneeR, pieR, neck, melena], ropa = { ...prendas(f, v, woman, cop, soldier, named), cloth: shirt, pants: pants, skin, woman, v, ...peloDe(base, v, woman, soldier || cop), hair: base.hair, roots: base.roots };
  // las prendas iguales comparten geometría: menos memoria y sin tirones al aparecer
  const key = JSON.stringify(ropa) + (film ? 'F' : ''), geo = personGeos[key] || (personGeos[key] = [viste(ropa, film ? 1 : 0)]), doble = !film && !gfx.low;
  // gente sin nombre: cuerpo y animaciones grabadas (gente.js); el de siempre queda para los personajes con nombre y mientras se descarga
  const prota = !film && (player || id === 'vera'), conNombre = !film && id in ELENCO, anon = prota || conNombre || !film && !named && !soldier && !(look && look.viejo) && hair !== '#d9c08a'; u.neck = neck; if (anon) { u.anon = prota || conNombre ? id : cop ? 'agente' : shirt === '#2b3340' ? 'vigilante' : look && look.oficio || 'calle'; if (ponCuerpo(g)) { u.face = id; u.hat = ''; g.scale.setScalar(woman ? .89 : .945); return g; } }
  const m = u.piel = new THREE.SkinnedMesh(geo[0], doble ? telaLejos() : telaMat()); m.castShadow = m.receiveShadow = true; g.add(m);
  // todo el detalle solo de cerca (contando el zoom); más lejos, la misma ropa con muchos menos vértices
  if (doble) m.onBeforeRender = (r, s, cam) => { if (!cam.isPerspectiveCamera) return; const e = m.matrixWorld.elements, c = cam.matrixWorld.elements, d = Math.hypot(e[12] - c[12], e[13] + 1 - c[13], e[14] - c[14]) * Math.tan(cam.fov * .00873) / .5, q = d < (m.geometry === geo[1] ? 9.5 : 8.5) ? geo[1] || (geo[1] = viste(ropa, 2)) : geo[0]; if (m.geometry !== q) { m.geometry = q; m.material = q === geo[1] ? telaMat() : telaLejos(); } };
  g.updateMatrixWorld(true); m.bind(new THREE.Skeleton(huesos, INVERSAS[woman ? 1 : 0] || (INVERSAS[woman ? 1 : 0] = huesos.map(h => h.matrixWorld.clone().invert()))), IDENT); if (ropa.melena || ropa.cola) u.melena = melena;
  armL.rotation.z = -.07; armR.rotation.z = .07;
  if (film) u.neck = undefined; else { u.face = id; u.hat = cop ? 'policia' : soldier ? 'casco' : ''; u.head = new THREE.Mesh(headGeo(id, true, 'neutro', u.hat), pielMat()); u.head.castShadow = true; u.neck.add(u.head); }
  g.scale.setScalar(woman ? .89 : .945); return g;
}
// el tronco gira desde la cadera, no desde los pies: se llama después de inclinarlo a mano
const giro = new THREE.Vector3();
function desdeCadera(u) { const t = u.torso; t.updateMatrix(); giro.set(0, .98, 0).applyQuaternion(t.quaternion); t.position.set(-giro.x, t.position.y + .98 - giro.y, -giro.z); }
/* una pierna en el punto p del paso: de -π/2 (talón al suelo, delante) a π/2 (despega la puntera, detrás) está apoyada; el resto va por el aire */
const L_MUSLO = .45, L_GEMELO = .42;
function mueveP(cad, rod, pie, p, A, r) {
  const h = A * (Math.sin(p) - .05 * (1 - r) * Math.sin(3 * p) - .12 - .2 * r), aire = Math.max(0, -Math.cos(p + .38)), carga = Math.max(0, Math.cos(p + .95)), k = .05 + A * ((1.5 + .5 * r) * Math.pow(aire, 1.25) + .28 * carga * carga * carga), tal = Math.max(0, -Math.sin(p + .08)), pun = Math.max(0, Math.sin(p - .42));
  const w = A * (1.45 * pun * pun * (1 + .3 * r) - .75 * (1 - r) * Math.pow(tal, 6)); cad.rotation.x = h; rod.rotation.x = k; pie.rotation.x = Math.max(-.62, Math.min(.85, w - h - k)); const m = pie.rotation.x + h + k;
  return .96 - L_MUSLO * Math.cos(h) - L_GEMELO * Math.cos(h + k) - .09 * Math.cos(m) - (m > 0 ? .15 : -.07) * Math.sin(m);      // a qué altura queda la suela
}
/* anda, corre o espera. La fase avanza con el tiempo que pasa, así que cambiar de velocidad no da saltos en las piernas */
function animatePerson(g, t, speed, aiming) {
  aiming = aiming && !g.userData.hand.children.some(h => h.userData.muz);      // con un arma en la mano, los brazos los coloca cuerpo.js
  g.userData.vel = speed; g.userData.apunta = aiming; g.userData.rag = false; const u = g.userData, E = u.estilo, an = u.an || (u.an = { t, f: t * 6, A: -1, r: 0 }), dt = Math.max(0, Math.min(.1, t - an.t)); an.t = t; if (!t) an.A = -1;
  const Ao = speed > .3 ? (speed > 6 ? .85 : Math.min(.6, .3 + speed * .062)) * E.zan : 0, ro = Math.max(0, Math.min(1, (speed - 4.6) / 2.2)); if (an.A < 0) { an.A = Ao; an.r = ro; } an.A += (Ao - an.A) * Math.min(1, dt * 8); an.r += (ro - an.r) * Math.min(1, dt * 9);
  an.f += dt * (speed > .3 ? 4.2 + speed + (11 - 4.2 - speed) * ro : 4) * E.cad; const A = an.A < .015 ? 0 : an.A, r = an.r, f = an.f, s = Math.sin(f), c = Math.cos(f), q0 = 1 - Math.min(1, A / .3), mez = (a, b) => a + (b - a) * r, H = E.cadera * (1 - q0);
  const yL = mueveP(u.legL, u.kneeL, u.pieL, f, A, r), yR = mueveP(u.legR, u.kneeR, u.pieR, f + Math.PI, A, r);
  // parado: el peso en una pierna, la otra floja; cada cierto tiempo lo cambia
  const pe = q0 * Math.max(-1, Math.min(1, Math.sin(t * .31 + E.peso) * 3.2)), fl = Math.max(0, pe), fr = Math.max(0, -pe), arma = aiming || u.hand.children.length ? .4 : 1, res = Math.sin(t * 1.7 + E.peso);
  for (const [cad, rod, pie, k] of [[u.legL, u.kneeL, u.pieL, fl], [u.legR, u.kneeR, u.pieR, fr]]) { cad.rotation.x -= .17 * k * arma; rod.rotation.x += .3 * k * arma; pie.rotation.x -= .13 * k * arma; }
  // la cadera baja lo justo para que siempre haya un pie en el suelo, y se mueve hacia la pierna que aguanta
  const baja = -Math.min(yL, yR) * (1 - .75 * r) + r * (Math.abs(Math.cos(f + .5)) * .05 - .035), lat = H * c * -.016 + pe * .022 * arma, gira = H * s * .02;
  u.pelvis.position.set(lat, baja, 0); u.pelvis.rotation.z = 0; u.legL.position.set(-.098 + lat, .96 + baja - Math.max(0, -c) * H * .016 - fl * .016 * arma, -gira); u.legR.position.set(.098 + lat, .96 + baja - Math.max(0, c) * H * .016 - fr * .016 * arma, gira);
  u.legL.rotation.z = -lat * .9 - .012; u.legR.rotation.z = -lat * .9 + .012; u.pieL.rotation.y = -E.punta; u.pieR.rotation.y = E.punta;
  // brazos: péndulos que van un poco por detrás de las piernas; el codo se dobla al ir hacia delante
  const sb = Math.sin(f - .28) * A * E.bra, idle = q0 * res * .02, codo = -.17 + E.codo - .16 * (1 - q0); u.hand.quaternion.set(0, 0, 0, 1);
  for (const [k, l] of [['armL', -1], ['armR', 1]]) { u[k].position.set(l * u.hombro + lat * .5, 1.55 + baja, 0); u[k].rotation.set(0, 0, 0); } u.elbL.rotation.z = u.elbR.rotation.z = 0;
  u.armL.rotation.x = mez(-sb * .78, -sb * .95) + idle + .03 + .05 * fl; u.elbL.rotation.x = mez(codo - Math.max(0, sb) * .75, -1.45 - sb * .3); u.armL.rotation.z = -.07 - .05 * r - .02 * fl; u.armL.rotation.y = -.12 * r;
  u.armR.rotation.x = aiming ? -1.55 - (g.kick || 0) : mez(sb * .78, sb * .95) - idle + .03 + .05 * fr; u.elbR.rotation.x = aiming ? 0 : mez(codo - Math.max(0, -sb) * .75, -1.45 + sb * .3); u.armR.rotation.z = .07 + .05 * r + .02 * fr; u.armR.rotation.y = .12 * r;
  // tronco: los hombros giran al revés que la cadera y compensan su balanceo
  u.torso.position.set(lat * .6, baja + res * .003 * q0, 0); u.torso.rotation.x = .11 * r + E.chepa + .025 * (1 - q0) + res * .006 * q0; u.torso.rotation.y = -s * A * .24 + q0 * Math.sin(t * .45 + E.peso) * .05; u.torso.rotation.z = H * c * .022 + pe * .03 * arma;
  if (u.neck) { u.neck.rotation.x = -u.torso.rotation.x * .75 + q0 * Math.sin(t * .53 + E.peso * 2) * .03; u.neck.rotation.z = -u.torso.rotation.z * .8; if (u.din && u.din.ny) { u.neck.rotation.y += u.din.ny; u.din.ny = 0; } }
  if (u.cuerpo) u.cuerpo.foto();
}

export { animatePerson, desdeCadera, makePerson, personGeos, telaMat };
