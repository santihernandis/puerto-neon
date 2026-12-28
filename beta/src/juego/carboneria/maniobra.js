/* Cómo se mueve la excavadora: la punta de la fresa manda (cinemática inversa de pluma y balancín), los cilindros
   siguen a sus anclajes, los latiguillos cuelgan, y Nico va sentado con las manos en las palancas. */
import { clamp } from '../../nucleo/utiles.js';
import { T } from '../../nucleo/estado.js';
import { animatePerson } from '../../personajes/persona.js';
import { ASIENTO_EX, BALANCIN_L, FRESA_D, PIVOTE_EX, PLUMA_L } from './excavadora.js';

const mMa = new THREE.Matrix4(), qMa = new THREE.Quaternion(), qMb = new THREE.Quaternion(), vMa = new THREE.Vector3(), vMb = new THREE.Vector3(), vMd = new THREE.Vector3(), vMs = new THREE.Vector3(), arrMa = new THREE.Vector3(0, 1, 0);
// pone la instancia i como un cilindro unitario que va de a a b
function estiraEX(m, i, a, b, largo) { vMd.subVectors(b, a); const d = vMd.length() || 1; qMa.setFromUnitVectors(arrMa, vMd.divideScalar(d)); mMa.compose(a, qMa, vMs.set(1, largo || d, 1)); m.setMatrixAt(i, mMa); }
// ángulos de pluma y balancín para que la muñeca llegue a (x, y) del plano de la torreta
function ikEX(x, y) {
  const dx = x - PIVOTE_EX[0], dy = y - PIVOTE_EX[1], d = clamp(Math.hypot(dx, dy), .55, PLUMA_L + BALANCIN_L - .08), a = Math.atan2(dy, dx);
  const al = Math.acos(clamp((PLUMA_L ** 2 + d * d - BALANCIN_L ** 2) / (2 * PLUMA_L * d), -1, 1)), codo = Math.acos(clamp((PLUMA_L ** 2 + BALANCIN_L ** 2 - d * d) / (2 * PLUMA_L * BALANCIN_L), -1, 1));
  return [a + al, -(Math.PI - codo)];
}
// punto de la pluma o del balancín (u a lo largo, v hacia arriba) en el sistema de la torreta
function enPluma(out, t1, u, v, z) { return out.set(PIVOTE_EX[0] + Math.cos(t1) * u - Math.sin(t1) * v, PIVOTE_EX[1] + Math.sin(t1) * u + Math.cos(t1) * v, PIVOTE_EX[2] + z); }
function enBalancin(out, t1, t2, u, v, z) { enPluma(out, t1, PLUMA_L, 0, z); const t = t1 + t2; out.x += Math.cos(t) * u - Math.sin(t) * v; out.y += Math.sin(t) * u + Math.cos(t) * v; return out; }
const b0Ma = new THREE.Vector3(), b1Ma = new THREE.Vector3(), b2Ma = new THREE.Vector3(), b3Ma = new THREE.Vector3();
function cilindroEX(X, i, a, b, camisa, vastago) { estiraEX(X.camisas, i, a, b, camisa); estiraEX(X.vastagos, i, b, a, vastago); }
// latiguillo que cuelga de a a b: trozos sobre una curva de Bézier
function mangaEX(X, i0, n, a, b, comba, z) {
  b0Ma.copy(a); b3Ma.copy(b); b1Ma.copy(a).add(vMa.set(.05, comba, z)); b2Ma.copy(b).add(vMa.set(-.12, comba, z));
  const bez = (out, t) => { const u = 1 - t; return out.set(0, 0, 0).addScaledVector(b0Ma, u * u * u).addScaledVector(b1Ma, 3 * u * u * t).addScaledVector(b2Ma, 3 * u * t * t).addScaledVector(b3Ma, t * t * t); };
  for (let i = 0; i < n; i++) estiraEX(X.mangas, i0 + i, bez(vMa.clone(), i / n), bez(vMb.clone(), (i + 1) / n));
}
const vPool = Array.from({ length: 12 }, () => new THREE.Vector3());
/* punta: {x, y} del centro de los tambores en la torreta; giro: de la fresa (rad); palancas: inclinación de cada una */
function poneBrazo(X, x, y, giro, palancas) {
  const [t1, t2] = ikEX(x - FRESA_D, y), Br = X.B;
  Br.pluma.rotation.z = t1; Br.bal.rotation.z = t2; Br.cab.rotation.z = -(t1 + t2); Br.fresa.rotation.z = -giro;
  cilindroEX(X, 0, vPool[0].set(.82, .66, PIVOTE_EX[2] - .1), enPluma(vPool[1], t1, .55, -.1, -.1), .5, .46);
  cilindroEX(X, 1, vPool[2].set(.82, .66, PIVOTE_EX[2] + .1), enPluma(vPool[3], t1, .55, -.1, .1), .5, .46);
  cilindroEX(X, 2, enPluma(vPool[4], t1, .38, .2, 0), enBalancin(vPool[5], t1, t2, -.17, .1, 0), .5, .48);
  cilindroEX(X, 3, enBalancin(vPool[6], t1, t2, .3, .15, 0), enBalancin(vPool[7], t1, t2, BALANCIN_L - .02, .14, 0), .4, .38);
  mangaEX(X, 0, 12, vPool[8].set(.3, .92, -.52), enPluma(vPool[9], t1, .7, .14, -.08), .34, -.06);
  mangaEX(X, 12, 12, vPool[8].set(.26, .82, -.56), enPluma(vPool[9], t1, .5, -.02, -.1), .22, -.12);
  mangaEX(X, 24, 12, enPluma(vPool[10], t1, PLUMA_L - .25, .1, .09), enBalancin(vPool[11], t1, t2, .35, .09, .08), .24, .05);
  X.camisas.instanceMatrix.needsUpdate = X.vastagos.instanceMatrix.needsUpdate = X.mangas.instanceMatrix.needsUpdate = true;
  X.camisas.count = X.vastagos.count = 4; X.mangas.count = 36;
  for (let i = 0; i < 2; i++) { const s = i ? 1 : -1, [ix, iz] = palancas ? palancas[i] : [0, 0]; qMa.setFromAxisAngle(vMa.set(0, 0, 1), -ix); qMb.setFromAxisAngle(vMa.set(1, 0, 0), iz); mMa.compose(vMb.set(ASIENTO_EX[0] + .3, .97, ASIENTO_EX[1] + s * .22), qMa.multiply(qMb), vMs.set(1, 1, 1)); X.C.palancas.setMatrixAt(i, mMa); }
  X.C.palancas.instanceMatrix.needsUpdate = true;
  return [t1, t2];
}
// desmontada no lleva cilindros ni latiguillos puestos
function sueltaHidraulicaEX(X) { X.camisas.count = X.vastagos.count = X.mangas.count = 0; }
// punta del puño de cada palanca, en el sistema de la torreta
function punoEX(i, palancas, out) { const s = i ? 1 : -1, [ix, iz] = palancas[i]; return out.set(ASIENTO_EX[0] + .3 + Math.sin(ix) * .2, .97 + Math.cos(ix) * Math.cos(iz) * .205, ASIENTO_EX[1] + s * .22 + Math.sin(iz) * .2); }

/* brazo de persona hasta un punto de su sistema: hombro y codo, con el codo caído y hacia fuera; el codo nunca se estira del todo */
const BRAZO_CA = .29, ANTEBRAZO_CA = .33, hombroMa = new THREE.Vector3(), metaMa = new THREE.Vector3(), localMa = new THREE.Vector3(), poloMa = new THREE.Vector3(), eMa = new THREE.Vector3(), nMa = new THREE.Vector3();
function alcanzaNico(hombro, codo, meta, lado) {
  hombroMa.copy(hombro.position); metaMa.subVectors(meta, hombroMa);
  const d = clamp(metaMa.length(), .24, Math.sqrt(BRAZO_CA * BRAZO_CA + ANTEBRAZO_CA * ANTEBRAZO_CA + 2 * BRAZO_CA * ANTEBRAZO_CA * Math.cos(.32))), flex = Math.acos(clamp((d * d - BRAZO_CA * BRAZO_CA - ANTEBRAZO_CA * ANTEBRAZO_CA) / (2 * BRAZO_CA * ANTEBRAZO_CA), -1, 1));
  metaMa.normalize(); localMa.set(0, -BRAZO_CA - ANTEBRAZO_CA * Math.cos(flex), ANTEBRAZO_CA * Math.sin(flex)).normalize(); qMa.setFromUnitVectors(localMa, metaMa);
  eMa.set(0, -1, 0).applyQuaternion(qMa); eMa.addScaledVector(metaMa, -eMa.dot(metaMa)).normalize(); poloMa.set(lado * .75, -.6, -.2); poloMa.addScaledVector(metaMa, -poloMa.dot(metaMa)).normalize();
  let g = Math.acos(clamp(eMa.dot(poloMa), -1, 1)); if (nMa.crossVectors(eMa, poloMa).dot(metaMa) < 0) g = -g; qMa.premultiply(qMb.setFromAxisAngle(metaMa, g));
  hombro.quaternion.copy(qMa); codo.rotation.set(-flex, 0, 0);
  return flex;
}
// Nico sentado en el asiento de la máquina, mirando al frente y agarrado a las dos palancas
const manoMa = new THREE.Vector3();
function sientaNico(nico, palancas, sacude) {
  const u = nico.userData; animatePerson(nico, T, 0, false);
  nico.position.set(ASIENTO_EX[0] - .02, 1.0 - .96 * nico.scale.y, ASIENTO_EX[1]); nico.rotation.set(0, Math.PI / 2, 0);
  u.pelvis.position.set(0, 0, 0); u.pelvis.rotation.set(0, 0, 0); u.torso.position.set(0, 0, 0); u.torso.rotation.set(sacude * Math.sin(T * 31) * .012 + .02, 0, 0);
  for (const [cad, rod, pie, s] of [[u.legL, u.kneeL, u.pieL, -1], [u.legR, u.kneeR, u.pieR, 1]]) { cad.position.set(s * .098, .96, 0); cad.rotation.set(-1.45, s * .1, 0); rod.rotation.set(1.3, 0, 0); pie.rotation.set(.12, s * .08, 0); }
  nico.updateMatrix();
  // en su sistema, +x es su izquierda: la palanca 0 (z menor en la torreta) queda a su derecha, -x
  for (const [hom, codo, i, s] of [[u.armL, u.elbL, 1, -1], [u.armR, u.elbR, 0, 1]]) {
    hom.position.set(s * u.hombro, 1.55, 0); punoEX(i, palancas, manoMa); const k = 1 / nico.scale.y;
    manoMa.set(-(manoMa.z - nico.position.z) * k, (manoMa.y + .035 - nico.position.y) * k, (manoMa.x - .05 - nico.position.x) * k);
    alcanzaNico(hom, codo, manoMa, s);
  }
  if (u.neck) u.neck.rotation.set(.06 + sacude * Math.sin(T * 27) * .02, Math.sin(T * .7) * .12, 0);
}

export { poneBrazo, sientaNico, sueltaHidraulicaEX };
