/* Coreografías: animaciones escritas a mano para uno o dos cuerpos. En vez de girar articulaciones se dice dónde está la cadera, cuánto se inclina el tronco,
   qué toca cada mano y dónde pisa cada pie; brazos y piernas se resuelven solos. Así lo que se agarra se agarra de verdad y los pies no patinan. */
import { angDiff, clamp } from '../nucleo/utiles.js';
import { T } from '../nucleo/estado.js';
import { desdeCadera } from './persona.js';
import { alcanza } from './cuerpo.js';
const relojC = () => T;
const CAD = .96, MUSLO = .45, ESPINILLA = .46, HOM = 1.55;
const suaveC = k => { k = clamp(k, 0, 1); return k * k * k * (k * (k * 6 - 15) + 10); };

/* curva suave que pasa por todas las claves sin pasarse de ninguna. claves: [[t, a, b, c…], …] */
function curva(K, t) {
  const n = K.length, f = K[0].length; if (t <= K[0][0]) return K[0].slice(1); if (t >= K[n - 1][0]) return K[n - 1].slice(1);
  let i = 0; while (t > K[i + 1][0]) i++; const A = K[i], B = K[i + 1], h = B[0] - A[0], x = (t - A[0]) / h, o = [];
  for (let j = 1; j < f; j++) {
    const pend = q => { if (q <= 0 || q >= n - 1) return 0; const u = (K[q][j] - K[q - 1][j]) / (K[q][0] - K[q - 1][0]), v = (K[q + 1][j] - K[q][j]) / (K[q + 1][0] - K[q][0]); return u * v <= 0 ? 0 : 2 * u * v / (u + v); };
    const x2 = x * x, x3 = x2 * x; o.push((2 * x3 - 3 * x2 + 1) * A[j] + (x3 - 2 * x2 + x) * h * pend(i) + (3 * x2 - 2 * x3) * B[j] + (x3 - x2) * h * pend(i + 1));
  } return o;
}
/* pista de una mano o un pie: [[empieza, llega, destino, alza], …]. Entre destinos viaja; al llegar se queda pegada aunque el destino se mueva.
   donde(destino) devuelve el punto del mundo en este instante */
function pista(L, t, donde) {
  let i = 0; while (i + 1 < L.length && t >= L[i + 1][0]) i++; const B = donde(L[i][2]), b = B.clone(), peso = v => v.libre ? 0 : 1, cie = v => v.agarra === undefined ? .35 : v.agarra; b.palma = B.palma; b.w = peso(B); b.agarra = cie(B); if (!i || t >= L[i][1]) return b;
  const k = suaveC((t - L[i][0]) / (L[i][1] - L[i][0])), A = donde(L[i - 1][2]), a = (B.libre ? A.clone() : A.libre ? b.clone() : A.clone().lerp(b, k)); a.w = peso(A) + (peso(B) - peso(A)) * k; a.agarra = k < .3 ? cie(A) * (1 - k / .3) : k > .7 ? cie(B) * (k - .7) / .3 : 0; a.y += Math.sin(k * Math.PI) * (L[i][3] || 0); a.palma = k > .5 ? B.palma : A.palma; return a;
}

/* ---------- pierna de dos huesos ---------- */
const w1 = new THREE.Vector3(), w2 = new THREE.Vector3(), w3 = new THREE.Vector3(), wD = new THREE.Vector3(), wL = new THREE.Vector3(), b1 = new THREE.Matrix4(), b2 = new THREE.Matrix4(), qTor = new THREE.Quaternion(), qAux = new THREE.Quaternion();
function pisa(pierna, rodilla, F, polo) {
  wD.subVectors(F, pierna.position); const d = clamp(wD.length(), .2, MUSLO + ESPINILLA - .004); wD.normalize();
  const e = Math.PI - Math.acos(clamp((MUSLO * MUSLO + ESPINILLA * ESPINILLA - d * d) / (2 * MUSLO * ESPINILLA), -1, 1));
  w1.set(0, -MUSLO - ESPINILLA * Math.cos(e), -ESPINILLA * Math.sin(e)).normalize(); w2.set(0, -1, 0).addScaledVector(w1, w1.y); if (w2.lengthSq() < 1e-8) w2.set(0, 0, 1); w2.normalize(); w3.crossVectors(w1, w2); b1.makeBasis(w1, w2, w3);
  w2.copy(polo).addScaledVector(wD, -polo.dot(wD)).normalize(); w3.crossVectors(wD, w2); b2.makeBasis(wD, w2, w3); pierna.quaternion.setFromRotationMatrix(b2.multiply(b1.transpose())); rodilla.rotation.set(e, 0, 0);
}

/* hasta dónde llega un brazo de verdad: ni cruza por detrás de la espalda ni se dobla hacia atrás; y el hombro acompaña un poco a la mano. En coordenadas del tronco */
function hombroA(b, H, l) {
  qAux.copy(qTor).invert(); w1.subVectors(H, b.position).applyQuaternion(qAux); const n = w1.length() || 1, cruza = clamp(.4 - l * w1.x / n, 0, 1.4), z = n * (-.35 + .7 * cruza); if (w1.z < z) { w1.z = z; w1.multiplyScalar(n / w1.length()); }
  H.copy(w1).applyQuaternion(qTor).add(b.position); w1.multiplyScalar(1 / n); const k = clamp((n - .42) / .2, 0, 1) * .04; w3.set(w1.x * k, Math.max(0, w1.y) * .035 + w1.y * k * .5, w1.z * k).applyQuaternion(qTor); b.position.add(w3); return H;
}

/* coloca el cuerpo entero. p: { cadera: punto del mundo, a: rumbo, inc: inclinación adelante, lad: de lado, gir: torsión del tronco, cuello: [x, y, z], mira: punto, cuanto: 0..1,
   manos: { L, R }, pies: { L, R } }; manos y pies en el mundo. Un punto de mano con «palma» indica lo que toca la palma, no la muñeca */
function posa(m, p) {
  const u = m.userData, s = m.scale.y; m.visible = true; m.rotation.set(0, p.a, 0, 'YXZ'); m.position.set(p.cadera.x, p.cadera.y - CAD * s, p.cadera.z);
  const T = u.torso; T.rotation.set(p.inc || 0, p.gir || 0, p.lad || 0); T.position.set(0, 0, 0); desdeCadera(u); qTor.copy(T.quaternion); m.updateMatrixWorld(true);
  if (u.neck) {
    let [x, y, z] = p.cuello || [0, 0, 0]; if (p.mira && p.cuanto) { wL.copy(p.mira); T.worldToLocal(wL).sub(w1.set(0, 1.76, 0)); const k = p.cuanto; y += clamp(Math.atan2(wL.x, Math.max(.05, wL.z)), -.95, .95) * k; x += clamp(Math.atan2(-wL.y, Math.hypot(wL.x, wL.z)), -.6, .34) * k; }
    u.neck.rotation.set(x, y, z);
  }
  for (const [k, l] of [['L', -1], ['R', 1]]) {
    const b = u['arm' + k], c = u['elb' + k]; b.position.set(l * u.hombro, HOM, 0).applyQuaternion(qTor).add(T.position); b.rotation.set(0, 0, l * .07); c.rotation.set(-.2, 0, 0);
    const h = p.manos && p.manos[k]; if (h) { wL.copy(h); m.worldToLocal(wL); if (h.palma) { w1.subVectors(b.position, wL).normalize(); wL.addScaledVector(w1, .085); } hombroA(b, wL, l); const cae = clamp((b.position.y - wL.y - .3) / .2, 0, 1); alcanza(b, c, wL.clone(), w2.set(l * (.75 - .6 * cae), -1 + .8 * cae, -.25 - .75 * cae).applyQuaternion(qTor).clone(), 1); }      // con la mano baja, el codo mira atrás y no a los lados
    const f = p.pies && p.pies[k]; if (f) { wL.copy(f); m.worldToLocal(wL); pisa(u['leg' + k], u['knee' + k], wL, w2.set(l * .16, .4, 1).clone()); }
  }
  m.updateMatrixWorld(true); for (const o of [p.manos, p.pies]) for (const k in o || {}) if (o[k]) o[k].loc = m.worldToLocal(o[k].clone());
  u.contacto = { T: relojC(), clips: p.clips || [], tronco: p.tronco === undefined ? 1 : p.tronco, manos: p.manos || {}, pies: p.pies || {}, mira: p.mira && p.cuanto ? p.mira.clone() : null, cuanto: p.cuanto || 0, funde: p.funde, fijo: 1 };
}
// deja las articulaciones como las espera la animación normal
function sueltaPose(m) { const u = m.userData; for (const k of ['legL', 'legR', 'kneeL', 'kneeR', 'armL', 'armR', 'elbL', 'elbR', 'torso']) u[k].rotation.set(0, 0, 0); u.torso.position.set(0, 0, 0); if (u.neck) u.neck.rotation.set(0, 0, 0); if (u.din) u.din.px = null; }
/* pasa la inclinación del tronco a todo el cuerpo sin que se mueva nada a la vista: la física de caídas parte de un tronco recto */
function paraCaer(m) {
  const u = m.userData, s = m.scale.y, c = m.localToWorld(new THREE.Vector3(0, CAD, 0)); qTor.copy(u.torso.quaternion); qAux.copy(qTor).invert(); m.quaternion.multiply(qTor); for (const k of ['legL', 'legR', 'armL', 'armR']) u[k].quaternion.premultiply(qAux);
  u.torso.quaternion.set(0, 0, 0, 1); u.torso.position.set(0, 0, 0); for (const [k, l] of [['armL', -1], ['armR', 1]]) u[k].position.set(l * u.hombro, HOM, 0); m.position.copy(c).sub(new THREE.Vector3(0, CAD * s, 0).applyQuaternion(m.quaternion)); m.updateMatrixWorld(true);
}
// dónde están ahora mismo la cadera, las muñecas y los tobillos: primera clave de cualquier coreografía
function posturaActual(m) { m.updateMatrixWorld(true); const u = m.userData, q = (g, y) => g.localToWorld(new THREE.Vector3(0, y, 0)); return { cadera: q(m, CAD), manos: { L: q(u.elbL, -.32), R: q(u.elbR, -.32) }, pies: { L: q(u.kneeL, -ESPINILLA), R: q(u.kneeR, -ESPINILLA) } }; }
const hacia = (a, b, k) => a + angDiff(b, a) * k;

export { curva, paraCaer, pista, posa, posturaActual, sueltaPose };
