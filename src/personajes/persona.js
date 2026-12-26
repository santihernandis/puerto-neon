/* Cuerpo de las personas y su animación. */
import { Batch, gfx, lowSeg, skinMat } from '../motor/gfx.js';
import { LOOKS, NPC_N, clothes, headGeo } from './rostro.js';
/* ---------- personas ---------- */
const personGeos = {};
// look: {v, woman, style} fija el aspecto de los personajes con nombre
const bustAt = (x, y) => .062 * Math.exp(-(((y - 1.415) / .085) ** 2)) * Math.exp(-((x / .16) ** 4)) * (1 - .18 * Math.exp(-((x / .03) ** 2)));
const HOMBRO = 'cazadora bomber rebeca camisa traje americana sudadera policia militar'.split(' ');
function makePerson(shirt, pants, hair, look) {
  const g = new THREE.Group(), cop = shirt === '#1c2f66', soldier = shirt === '#56633f', player = hair === '#2b1b12', film = look && look.film;
  // cada persona usa una ficha de rasgos (rostro.js): la misma cara y ropa dentro y fuera de las escenas
  let id = look && look.id || (player ? 'nico' : 'v' + ((look && !film ? look.v : Math.random() * NPC_N) | 0)); const base = LOOKS[id], named = look && look.id || film;
  if (named && base.cloth) { shirt = base.cloth; pants = base.pants; }
  const top = cop ? 'policia' : soldier ? 'militar' : base.top, f = named && base.cloth ? base : { ...base, cloth: shirt, under: base.under || '#e9e5dc', top }, v = base.v;
  const skin = base.skin, SG = film ? 30 : lowSeg(16), woman = !!base.woman, slim = woman ? .88 : 1, long = HOMBRO.includes(top), hq = film || !gfx.low;
  // las prendas iguales comparten geometría: menos memoria y sin tirones al aparecer
  const key = [shirt, pants, skin, woman, top, f.under, v % 3, !!film].join(), geos = personGeos[key] || (personGeos[key] = []); let gi = 0;
  const shoe = cop || soldier ? '#17181b' : ['#26231f', '#e5e2da', '#5a3f2c'][v % 3];
  const mk = (b, parent) => { if (!geos[gi]) geos[gi] = b().geo(); const m = new THREE.Mesh(geos[gi++], skinMat); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };
  const lathe = (b, pts, sx, sz, color, x, y) => { if (pts[0][1] > pts[pts.length - 1][1]) pts = pts.slice().reverse(); const q = new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), SG); q.scale(sx, 1, sz); q.translate(x || 0, y || 0, 0); return b.add(q, color); };
  const hip = woman ? .222 : .2, wa = woman ? .165 : .195, ch = woman ? .2 : .235;
  const body = () => {
    const B = new Batch();
    lathe(B, [[0, .9], [hip * .7, .91], [hip, .98], [hip * .99, 1.03], [wa + .01, 1.14]], 1, .74, pants);
    lathe(B, [[wa + .015, 1.12], [wa + .01, 1.2], [wa + (ch - wa) * .45, 1.3], [ch * .985, 1.38], [ch, 1.42], [ch, 1.48], [ch * .97, 1.55], [ch * .84, 1.6], [ch * .57, 1.64], [.07, 1.67]], 1.04, .68, shirt);
    if (woman) for (let i = 0; i < B.p.length; i += 3) if (B.p[i + 2] > 0) B.p[i + 2] += bustAt(B.p[i], B.p[i + 1]);
    for (const s of [-1, 1]) B.ball(s * (ch - .022), 1.535, 0, .08, .078, .075, shirt, film ? 26 : 12);
    lathe(B, [[wa + .019, 1.1], [wa + .019, 1.145]], 1.04, .72, '#2a2420'); B.box(0, 1.122, wa * .72 + .016, .045, .036, .01, '#a89a78');
    clothes(B, f, hq, film); return B;
  };
  const torso = mk(body, g);
  const joint = (x, y, parent) => { const p = new THREE.Group(); p.position.set(x, y, 0); parent.add(p); return p; };
  const leg = s => {
    const a = joint(s * .105, .96, g); mk(() => lathe(new Batch(), [[0, .04], [.07, .03], [.1, 0], [.1, -.12], [.082, -.32], [.072, -.45], [0, -.47]], slim, 1.05, pants), a);
    const k = joint(0, -.45, a); mk(() => { const b = lathe(new Batch(), [[0, .03], [.072, 0], [.078, -.11], [.066, -.27], [.066, -.41], [0, -.42]], slim, 1.05, pants);
      b.ball(0, -.452, .02, .05, .052, .085, shoe, 12); b.ball(0, -.466, .105, .05, .034, .072, shoe, 12); b.box(0, -.495, .055, .096, .024, .25, v % 3 === 1 ? '#c9c5bb' : '#1b1917'); if (hq) b.box(0, -.425, .08, .04, .008, .06, v % 3 === 1 ? '#8f8b82' : '#d8d4cb'); return b; }, k); return [a, k];
  };
  const arm = s => {
    const a = joint(s * (ch + .024), 1.55, g); mk(() => { const up = lathe(new Batch(), [[.045, -.1], [.058, -.14], [.05, -.3], [0, -.31]], slim, 1, skin);
      up.ball(0, -.004, 0, .075 * slim, .075, .076, shirt, film ? 24 : 12);      // el hombro va con el brazo: al moverlo no queda una bola suelta en el tronco
      return lathe(up, [[0, .068], [.03, .062], [.052, .043], [.066, .008], [.07, -.05], [.066, -.14], [.06, long ? -.31 : -.17]], slim, 1.02, shirt); }, a);
    const e = joint(0, -.29, a); mk(() => { const b = lathe(new Batch(), [[0, .02], [.05, 0], [.048, -.08], [.034, -.25], [0, -.26]], slim, 1, skin); if (long) lathe(b, [[.055, .01], [.053, -.1], [.042, -.23]], slim, 1.02, shirt);
      if (!hq) { b.ball(0, -.32, .005, .032, .07, .045, skin, 7); b.ball(s * -.02, -.3, .04, .013, .035, .015, skin, 5); return b; }
      // palma, cuatro dedos algo doblados y pulgar
      b.ball(0, -.292, .004, .021, .045, .04, skin, 10); const fin = (x, y, z, r, l, rx, rz) => { const q = new THREE.CylinderGeometry(r * .8, r, l, 6); q.translate(0, -l / 2, 0); const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, 0, rz)); m.setPosition(x, y, z); b.add(q, skin, m); };
      for (let i = 0; i < 4; i++) { const z = .031 - i * .0205, l = [.036, .04, .038, .03][i]; fin(0, -.325, z, .0098, l, 0, s * -.18); fin(s * -.007, -.325 - l * .96, z, .0085, l * .85, 0, s * -.75); }
      fin(s * -.006, -.283, .034, .0115, .042, -.75, s * -.25); fin(s * -.015, -.312, .062, .0095, .03, -.2, s * -.3); return b; }, e); return [a, e];
  };
  const [legL, kneeL] = leg(-1), [legR, kneeR] = leg(1), [armL, elbL] = arm(-1), [armR, elbR] = arm(1);
  armL.rotation.z = -.07; armR.rotation.z = .07;
  const hand = joint(0, -.32, elbR), u = g.userData = { legL, legR, armL, armR, kneeL, kneeR, elbL, elbR, torso, hand, woman, hombro: ch + .024 };
  if (!film) { u.neck = joint(0, 1.7, torso); u.neck.position.z = -.012; u.face = id; u.hat = cop ? 'policia' : soldier ? 'casco' : ''; u.head = new THREE.Mesh(headGeo(id, true, 'neutro', u.hat), skinMat); u.head.castShadow = true; u.neck.add(u.head); }
  g.scale.setScalar(woman ? .89 : .945); return g;
}
// el tronco gira desde la cadera, no desde los pies: se llama después de inclinarlo a mano
const giro = new THREE.Vector3();
function desdeCadera(u) { const t = u.torso; t.updateMatrix(); giro.set(0, .98, 0).applyQuaternion(t.quaternion); t.position.set(-giro.x, t.position.y + .98 - giro.y, -giro.z); }
/* anda, corre o espera. La fase avanza con el tiempo que pasa, así que cambiar de velocidad no da saltos en las piernas */
function animatePerson(g, t, speed, aiming) {
  aiming = aiming && !g.userData.hand.children.some(h => h.userData.muz);      // con un arma en la mano, los brazos los coloca cuerpo.js
  const u = g.userData, an = u.an || (u.an = { t, f: t * 6, A: -1, r: 0 }), dt = Math.max(0, Math.min(.1, t - an.t)); an.t = t; if (!t) an.A = -1;
  const Ao = speed > .3 ? (speed > 6 ? .85 : Math.min(.62, .36 + speed * .055)) : 0, ro = Math.max(0, Math.min(1, (speed - 4.6) / 2.2)); if (an.A < 0) { an.A = Ao; an.r = ro; } an.A += (Ao - an.A) * Math.min(1, dt * 10); an.r += (ro - an.r) * Math.min(1, dt * 9);
  an.f += dt * (speed > .3 ? 4.2 + speed + (11 - 4.2 - speed) * ro : 4); const A = an.A < .015 ? 0 : an.A, r = an.r, f = an.f, s = Math.sin(f) * A, c = Math.cos(f), q0 = 1 - Math.min(1, A / .3), mez = (a, b) => a + (b - a) * r;
  // lo que otras piezas hayan movido vuelve a su sitio
  for (const [k, l] of [['armL', -1], ['armR', 1]]) { u[k].position.set(l * u.hombro, 1.55, 0); u[k].rotation.set(0, 0, 0); } u.hand.quaternion.set(0, 0, 0, 1); u.torso.position.x = u.torso.position.z = 0;
  u.legL.rotation.x = s; u.legR.rotation.x = -s; u.kneeL.rotation.x = A ? Math.max(0, c) * A * 1.5 + .08 : 0; u.kneeR.rotation.x = A ? Math.max(0, -c) * A * 1.5 + .08 : 0;
  u.elbL.rotation.z = u.elbR.rotation.z = 0; const idle = q0 * Math.sin(t * 1.7) * .03, codo = -.15 - .2 * (1 - q0);
  u.armL.rotation.x = -s * .9 + idle; u.elbL.rotation.x = mez(codo - Math.max(0, s) * .3, -1.4); u.armL.rotation.z = -.07 - .05 * r;
  u.armR.rotation.x = aiming ? -1.55 - (g.kick || 0) : s * .9 - idle; u.elbR.rotation.x = aiming ? 0 : mez(codo - Math.max(0, -s) * .3, -1.4); u.armR.rotation.z = .07 + .05 * r;
  u.torso.rotation.x = .1 * r; u.torso.position.y = A ? Math.abs(c) * .025 : Math.sin(t * 1.7) * .004; u.torso.rotation.y = -s * .16 + q0 * Math.sin(t * .45) * .05; u.torso.rotation.z = A ? c * .02 : 0;
  u.legL.rotation.z = u.legR.rotation.z = 0; if (u.neck) { u.neck.rotation.x = u.neck.rotation.z = 0; if (u.din && u.din.ny) { u.neck.rotation.y += u.din.ny; u.din.ny = 0; } }
  if (q0 && !aiming && !u.hand.children.length) { const q = Math.max(-1, Math.min(1, Math.sin(t * .37) * 3)), i = q0 * Math.max(0, q), k = q0 * Math.max(0, -q); u.kneeL.rotation.x += .14 * i; u.legL.rotation.x -= .07 * i; u.kneeR.rotation.x += .14 * k; u.legR.rotation.x -= .07 * k; }
}

export { animatePerson, bustAt, desdeCadera, makePerson, personGeos };
