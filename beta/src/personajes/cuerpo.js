/* Dinámica del cuerpo: los hombros siguen al torso, brazos y cabeza llevan su propia inercia, los golpes sacuden todo el cuerpo y las manos agarran el arma.
   Se llama al final, cuando la animación y la pose ya han dicho qué quiere hacer cada articulación; aquí se decide cómo lo hace con su peso. */
import { clamp, rand } from '../nucleo/utiles.js';
import { P } from '../nucleo/estado.js';
import { collide } from '../motor/colisiones.js';
import { altoPiso } from './pisos.js';
const CADERA = .98, ALTO_H = 1.55, L1 = .29, L2 = .32;
// muelle de cada articulación: [rigidez, freno]
const TENSION = { tx: [130, 13], tz: [130, 13], ty: [110, 12], nx: [120, 9], nz: [120, 9], aLx: [70, 6.5], aLz: [70, 6.5], aRx: [70, 6.5], aRz: [70, 6.5], eLx: [80, 7], eRx: [80, 7], mx: [46, 5], mz: [46, 5] }, ART = Object.keys(TENSION);
const v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), v3 = new THREE.Vector3(), vS = new THREE.Vector3(), vH = new THREE.Vector3(), vD = new THREE.Vector3(), vU = new THREE.Vector3(), vC = new THREE.Vector3(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), qT = new THREE.Quaternion(), qG = new THREE.Quaternion(), m1 = new THREE.Matrix4(), m2 = new THREE.Matrix4();
const nuevo = () => { const d = { o: {}, v: {}, px: null, vx: 0, vz: 0, af: 0, al: 0, ap: 0, dolor: 0, zona: '', kx: 0, kz: 0 }; for (const k of ART) d.o[k] = d.v[k] = 0; return d; };
const din = m => m.userData.din || (m.userData.din = nuevo());

/* golpe que no tumba: empuja, sacude cada articulación en su sentido y deja una mano donde duele. imp en coordenadas del mundo */
function sacude(mesh, imp, zona) {
  const d = din(mesh), a = mesh.rotation.y, pf = imp.x * Math.sin(a) + imp.z * Math.cos(a), pl = imp.x * Math.cos(a) - imp.z * Math.sin(a), m = Math.min(7, Math.hypot(pf, pl)), n = m ? m / Math.hypot(pf, pl) : 0, f = pf * n, l = pl * n, v = d.v; d.zona = zona || (m > 5 ? 'pecho' : ['cabeza', 'pecho', 'tripa', 'cabeza'][Math.random() * 4 | 0]); d.dolor = .5 + m * .11;
  const cab = d.zona === 'cabeza', tri = d.zona === 'tripa';
  v.tx += tri ? m * 1.7 : f * (cab ? .8 : 1.5); v.tz -= l * (cab ? .7 : 1.3); v.ty += rand(-1, 1) * m * .9 + l * .5; v.nx += cab ? f * 3.2 : -f * 1.8; v.nz += (cab ? -l * 3.2 : l * 1.6) + (cab ? rand(-1, 1) * m * 1.6 : 0);
  // los brazos se quedan atrás respecto al tronco y se abren para no perder el equilibrio
  v.aLx += f * 2.6 + rand(-1, 1) * m * .6; v.aRx += f * 2.6 + rand(-1, 1) * m * .6; v.aLz -= m * 1.5 + l * 1.2; v.aRz += m * 1.5 - l * 1.2; v.eLx -= m * 1.8; v.eRx -= m * 1.8;
  const k = tri ? .3 : .5; d.kx += imp.x * n * k; d.kz += imp.z * n * k;
}
// pasos hacia atrás para no caer; devuelve la velocidad del traspié, para que se muevan las piernas
function tambaleo(p, dt) {
  const d = p.mesh && p.mesh.userData.din; if (!d || !(d.kx || d.kz)) return 0; const s = Math.hypot(d.kx, d.kz); if (s < .15) { d.kx = d.kz = 0; return 0; }
  p.x += d.kx * dt; p.z += d.kz * dt; const q = Math.exp(-3.6 * dt); d.kx *= q; d.kz *= q; if (!p.room && p !== P) collide(p, .5, altoPiso(p)); return s;
}

/* cinemática inversa de dos huesos: lleva la muñeca a H (coordenadas de la persona) con el codo hacia «polo» */
function alcanza(brazo, codo, H, polo, w) {
  vS.copy(brazo.position); vD.subVectors(H, vS); let d = vD.length(); const max = L1 + L2 - .006; if (d > max) d = max; if (d < .1) d = .1; vD.normalize();
  const e = Math.PI - Math.acos(clamp((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2), -1, 1));
  v1.set(0, -L1 - L2 * Math.cos(e), L2 * Math.sin(e)).normalize(); v2.set(0, -1, 0).addScaledVector(v1, v1.y).normalize(); v3.crossVectors(v1, v2); m1.makeBasis(v1, v2, v3);
  v2.copy(polo).addScaledVector(vD, -polo.dot(vD)).normalize(); v3.crossVectors(vD, v2); v1.copy(vD); m2.makeBasis(v1, v2, v3); q1.setFromRotationMatrix(m2.multiply(m1.transpose()));
  if (w < 1) { brazo.quaternion.slerp(q1, w); codo.rotation.x += (-e - codo.rotation.x) * w; } else { brazo.quaternion.copy(q1); codo.rotation.x = -e; } if (w > .5) codo.rotation.z = 0;
}
const muneca = (brazo, codo, out) => out.set(0, -L2, 0).applyQuaternion(codo.quaternion).add(v3.set(0, -L1, 0)).applyQuaternion(brazo.quaternion).add(brazo.position);
/* cómo se lleva cada arma. e y d: empuñadura encarada y dirección del cañón; r y rd: en reposo; f: dónde va la otra mano a lo largo del cañón; g: cuánto se perfila el cuerpo */
const AGARRE = {
  pistola: { e: [.03, 1.47, .5], d: [0, 0, 1], f: -.01, g: .1, c: .05 },
  escopeta: { e: [.12, 1.48, .2], d: [-.03, 0, 1], r: [.17, 1.08, .2], rd: [-.62, .3, .72], f: .36, g: .6 }, metra: { e: [.11, 1.47, .27], d: [-.03, 0, 1], r: [.17, 1.1, .22], rd: [-.6, .12, .78], f: .2, g: .48 },
  fusil: { e: [.12, 1.48, .2], d: [-.03, 0, 1], r: [.17, 1.09, .2], rd: [-.62, .3, .72], f: .31, g: .6 }, franco: { e: [.12, 1.48, .18], d: [-.03, 0, 1], r: [.17, 1.08, .2], rd: [-.62, .34, .7], f: .33, g: .62 },
  cohete: { e: [.2, 1.55, .24], d: [-.02, 0, 1], r: [.22, 1.32, .2], rd: [-.25, .34, .9], f: .24, g: .4 },
};
const POLO_D = new THREE.Vector3(.75, -1, -.15), POLO_I = new THREE.Vector3(-.55, -1, .05), FUNDA = { larga: [.2, 1.6, -.13], corta: [.27, 1.0, -.04] }, suave = k => k * k * (3 - 2 * k);
const situa = (v, a) => v.set(a[0], a[1], a[2]);
// orienta el arma aunque la muñeca vaya por su lado
function orienta(u, dir, bate) { vU.set(0, 1, 0).addScaledVector(dir, -dir.y).normalize(); v1.copy(dir).negate(); v2.crossVectors(v1, vU).normalize(); if (bate) m1.makeBasis(v2.negate(), vU, v3.copy(dir)); else m1.makeBasis(v2, v1, vU); qG.setFromRotationMatrix(m1); q1.copy(u.armR.quaternion).multiply(u.elbR.quaternion).invert(); u.hand.quaternion.copy(q1.multiply(qG)); }

/* o: quien se mueve (P, peatón, agente…); encara: apunta con el arma */
function remata(mesh, dt, o, encara) {
  const u = mesh.userData, d = din(mesh), x = mesh.position.x, z = mesh.position.z, a = mesh.rotation.y, O = d.o, V = d.v, h = u.hombro;
  /* 1. aceleración que siente el cuerpo */
  if (dt > 0) {
    if (d.px === null || Math.hypot(x - d.px, z - d.pz) > 2.5) { d.px = x; d.pz = z; d.vx = d.vz = d.af = d.al = 0; }
    const vx = (x - d.px) / dt, vz = (z - d.pz) / dt, r = Math.min(1, dt * 14), wx = d.vx + (vx - d.vx) * r, wz = d.vz + (vz - d.vz) * r, ax = clamp((wx - d.vx) / dt, -40, 40), az = clamp((wz - d.vz) / dt, -40, 40), q = Math.min(1, dt * 12); d.px = x; d.pz = z; d.vx = wx; d.vz = wz;
    d.af += (ax * Math.sin(a) + az * Math.cos(a) - d.af) * q; d.al += (ax * Math.cos(a) - az * Math.sin(a) - d.al) * q;
    const paso = Math.min(.05, dt), n = paso > .02 ? 2 : 1, s = paso / n, F = { aLx: d.af * .9, aRx: d.af * .9, aLz: -d.al * .8, aRz: -d.al * .8, eLx: -Math.abs(d.af) * .5, eRx: -Math.abs(d.af) * .5, nx: -d.af * .5, nz: d.al * .5, mx: d.af * 1.1 + Math.sin(u.an ? u.an.f * 2 : 0) * (u.an ? u.an.A : 0) * 3, mz: -d.al * .9 - V.ty * 2 - (u.an ? Math.cos(u.an.f) * u.an.A * 3 : 0) };
    for (const k of ART) { const [K, C] = TENSION[k]; for (let i = 0; i < n; i++) { V[k] += ((F[k] || 0) - K * O[k] - C * V[k]) * s; O[k] += V[k] * s; } O[k] = clamp(O[k], -1.7, 1.7); }
  }
  if (!o.quieto) { mesh.rotation.x += clamp(d.af * .011, -.16, .2); mesh.rotation.z -= clamp(d.al * .011, -.17, .17); }      // se inclina hacia donde acelera
  /* 2. qué arma lleva y cómo */
  const gun = u.hand.children.find(g => g.userData.muz && g.visible), G = gun && AGARRE[gun.userData.kind], larga = G && G.r, libre = o.manosLibres; if (dt > 0) d.ap += ((encara && G ? 1 : 0) - d.ap) * Math.min(1, dt * 13); else if (encara && G) d.ap = 1; const ap = suave(clamp(d.ap, 0, 1)), pw = o.pw || 0, w = libre || !G ? 0 : larga ? 1 - pw * (1 - ap) : ap;
  const kick = mesh.kick || 0, gp = o.golpeo > 0 ? 1 - o.golpeo / o.golpeoT : -1, izq = o.puño ? -1 : 1;
  d.en = (d.en || 0) + (((o.pose === 'apunta' || o.pose === 'rodilla') && ap > .3 ? 1 : 0) - (d.en || 0)) * Math.min(1, dt * 8);      // apuntando, los hombros se encogen
  /* 3. torso: gira sobre la cadera, no sobre los pies */
  const T = u.torso; T.rotation.x += O.tx - kick * .2 * ap; T.rotation.z += O.tz; T.rotation.y += O.ty; if (w && larga) T.rotation.y += (G.g * ap + .18 * (1 - ap) - T.rotation.y) * w; else if (w) T.rotation.y *= 1 - w;
  if (gp >= 0) T.rotation.y += (o.bate ? -.9 + 1.9 * suave(clamp(gp * 2, 0, 1)) : izq * -.62 * Math.sin(Math.min(1, gp * 1.7) * Math.PI)) * (1 - suave(clamp(gp * 3 - 2, 0, 1)));
  T.updateMatrix(); qT.copy(T.quaternion); v1.set(0, CADERA, 0).applyQuaternion(qT); T.position.set(-v1.x, T.position.y + CADERA - v1.y, -v1.z);
  const cu = suave(clamp(o.agK || 0, 0, 1)); vC.set(0, ALTO_H, 0).applyQuaternion(qT).add(T.position); vC.y -= ALTO_H;      // agachado, las manos bajan y avanzan con los hombros
  if (u.neck) { u.neck.rotation.x += O.nx; u.neck.rotation.z += O.nz; if (larga) { u.neck.rotation.y -= d.ny = T.rotation.y * w; u.neck.rotation.z += -.13 * ap * w; u.neck.rotation.x += .07 * ap * w; } }
  // la melena cuelga a plomo, se queda atrás al arrancar y vuela al correr; nunca se mete en la espalda
  if (u.melena) { const v = d.vx * Math.sin(a) + d.vz * Math.cos(a); u.melena.rotation.set(clamp(-(T.rotation.x + u.neck.rotation.x) * .7 + O.mx + clamp(v, 0, 9) * .045, -.04 - T.rotation.x * .2, 1.1), -u.neck.rotation.y * .35, clamp(O.mz - (T.rotation.z + u.neck.rotation.z) * .8, -.5, .5)); }
  /* 4. brazos: nacen en el hombro del torso y heredan su giro */
  for (const [s, b, c, kx, kz, ke] of [[-1, u.armL, u.elbL, 'aLx', 'aLz', 'eLx'], [1, u.armR, u.elbR, 'aRx', 'aRz', 'eRx']]) {
    b.rotation.x += O[kx]; b.rotation.z += O[kz]; c.rotation.x = Math.min(.05, c.rotation.x + O[ke]); b.position.set(s * h * (1 - d.en * .05), ALTO_H + d.en * .032, d.en * .03).applyQuaternion(qT).add(T.position); q1.copy(b.quaternion); b.quaternion.copy(qT).slerp(q2.identity(), .35).multiply(q1);
  }
  /* 5. manos: al dolor, al puñetazo, al arma */
  if (d.dolor > 0 && !libre) {
    d.dolor -= dt; const k = suave(clamp(Math.min(d.dolor * 3, 1), 0, 1)) * .9, Z = d.zona, y = Z === 'cabeza' ? 1.7 : Z === 'tripa' ? 1.12 : 1.42, f = Z === 'cabeza' ? .16 : .19; v1.set(0, y, f); situa(vH, [v1.x, v1.y, v1.z]).sub(v2.set(0, CADERA, 0)).applyQuaternion(qT).add(v2); vH.x -= .05; vH.y += T.position.y * cu; alcanza(u.armL, u.elbL, vH, POLO_I, k); if (!G && Z !== 'pecho') { vH.x += .11; vH.y -= .05; alcanza(u.armR, u.elbR, vH, POLO_D, k * .9); }
  }
  if (gp >= 0) {
    const ida = Math.sin(clamp(gp * 1.5, 0, 1) * Math.PI), k = 1 - suave(clamp(gp * 4 - 3, 0, 1));
    if (o.bate) { const t = -1.2 + 3.3 * suave(clamp(gp * 2, 0, 1)); vH.set(.34 * Math.cos(t), 1.34 + .1 * Math.cos(t * 1.5), .12 + .36 * Math.max(0, Math.sin(t))); vD.set(Math.cos(t), .15 - .1 * t, Math.sin(t)).normalize(); const dir = vD.clone(), m = vH.addScaledVector(vC, cu).clone(); alcanza(u.armR, u.elbR, m, POLO_D, k); m.addScaledVector(dir, -.1); alcanza(u.armL, u.elbL, m, POLO_I, k); if (k > .3) orienta(u, dir, true); }
    else { const [b, c, pl, b2, c2, p2] = izq > 0 ? [u.armR, u.elbR, POLO_D, u.armL, u.elbL, POLO_I] : [u.armL, u.elbL, POLO_I, u.armR, u.elbR, POLO_D]; alcanza(b, c, vH.set(izq * (.16 - .13 * ida), 1.4 + .12 * ida, .24 + .42 * ida).addScaledVector(vC, cu), pl, k); alcanza(b2, c2, vH.set(-izq * .13, 1.44, .25).addScaledVector(vC, cu), p2, k * .9); }
  } else if (w > .01) {
    // la empuñadura va de la posición de reposo a la de tiro; la pistola parte de donde cuelgue la mano
    if (larga) { situa(vH, G.r).lerp(situa(v1, G.e), ap); situa(vU, G.rd).normalize(); vH.y += T.position.y * (1 - cu) + vC.y * cu + Math.sin(d.ap * 3) * .01; vH.z += vC.z * cu; } else { muneca(u.armR, u.elbR, vH); vH.lerp(situa(v1, G.e).addScaledVector(vC, cu), ap); vU.set(0, -.75, .65); }
    const dir = situa(v2, G.d).normalize().clone(); dir.lerp(vU, 1 - ap).normalize(); dir.y += kick * .32 * ap; dir.normalize(); vH.x += O.aRz * .05; vH.y += O.aRx * -.05; vH.z -= kick * .13 * ap; vH.y += kick * .05 * ap; const m = vH.clone();
    alcanza(u.armR, u.elbR, m, POLO_D, w); muneca(u.armR, u.elbR, m); orienta(u, dir);
    const k = d.dolor > 0 ? 0 : larga ? w : ap; if (k > .01) { m.addScaledVector(dir, G.f); m.y += larga ? .012 : -.03; if (!larga) m.x -= .035; alcanza(u.armL, u.elbL, m, POLO_I, k); }
  }
  // manos a la nuca, a la espalda para las esposas, o las del agente que las pone: [separación, alto, fondo, codos]
  if (o.manosEn) for (const [k, x, y, z, px, py, pz] of o.manosEn) if (k > .01) for (const s of [1, -1]) { v2.set(0, CADERA, 0); vH.set(s * x, y, z).sub(v2).applyQuaternion(qT).add(v2); vH.y += T.position.y; alcanza(s > 0 ? u.armR : u.armL, s > 0 ? u.elbR : u.elbL, vH.clone(), new THREE.Vector3(s * px, py, pz), suave(clamp(k, 0, 1))); }
  /* 6. desenfundar: la mano va a la espalda o a la cadera, cambia de arma y vuelve */
  if (o.saca > 0) { const k = Math.sin(clamp(o.saca / .44, 0, 1) * Math.PI), f = FUNDA[o.sacaL ? 'larga' : 'corta']; situa(vH, f); v2.set(0, CADERA, 0); vH.sub(v2).applyQuaternion(qT).add(v2); vH.y += T.position.y * cu; alcanza(u.armR, u.elbR, vH, o.sacaL ? v1.set(1, .7, .4).clone() : v1.set(.5, .1, -1).clone(), suave(k)); }
  if (o.recoge > 0) { const k = Math.sin(clamp(o.recoge / .55, 0, 1) * Math.PI); alcanza(u.armR, u.elbR, vH.set(.12, .5, .42), POLO_D, k); }
}
// agacharse a por algo del suelo: rodillas, cadera y espalda; se llama antes de remata
function agacha(mesh, k) { const u = mesh.userData; u.legL.rotation.x -= 1.15 * k; u.legR.rotation.x -= .75 * k; u.kneeL.rotation.x += 1.75 * k; u.kneeR.rotation.x += 1.7 * k; u.torso.rotation.x += .75 * k; mesh.position.y -= .34 * k * mesh.scale.y; }

/* ---------- ir agachado ----------
   Se decide dónde pisa cada pie y a qué altura va la cadera, y las rodillas salen solas: así nunca se hunde ni flota, tenga la talla que tenga.
   q: 0 de pie, 1 agachado; hondo: 1 para pasar por un conducto; v: metros por segundo; se llama tras la animación de andar y antes de remata */
const MUS = .45, ESP = .42, medio = (a, b, k) => a + (b - a) * k, suela = m => .09 * Math.cos(m) + (m > 0 ? .15 : -.07) * Math.sin(m);
// dónde deja cada pierna el tobillo ahora mismo: [bajo la cadera, delante, inclinación del pie]
const tobilloDe = (c, r, p) => { const h = c.rotation.x, k = h + r.rotation.x; return [MUS * Math.cos(h) + ESP * Math.cos(k), -MUS * Math.sin(h) - ESP * Math.sin(k), k + p.rotation.x]; };
function piernaA(c, r, p, baja, z, m) { const d = clamp(Math.hypot(baja, z), .2, MUS + ESP - .004), a = Math.acos(clamp((MUS * MUS + d * d - ESP * ESP) / (2 * MUS * d), -1, 1)); c.rotation.x = Math.atan2(-z, baja) - a; r.rotation.x = Math.PI - Math.acos(clamp((MUS * MUS + ESP * ESP - d * d) / (2 * MUS * ESP), -1, 1)); p.rotation.x = m - c.rotation.x - r.rotation.x; }
function agazapa(mesh, dt, q, hondo, v, apunta) {
  const u = mesh.userData, A = u.ag || (u.ag = { f: 0, a: 0, on: false }); if (!(q > .001)) { if (A.on) { A.on = false; A.a = 0; u.pelvis.rotation.x = 0; u.pelvis.position.y = u.pelvis.position.z = 0; } return; } A.on = true;
  const e = suave(clamp(q, 0, 1)), paso = medio(.35, .25, hondo); A.a += (clamp(Math.abs(v) / 1.1, 0, 1) - A.a) * Math.min(1, dt * 9); A.f += dt * v / mesh.scale.y * Math.PI / (2 * paso); const an = A.a, resp = Math.sin(A.t = (A.t || 0) + dt * 1.8) * .006 * (1 - an);
  const cad = medio(.6, .45, hondo) + .018 * an * Math.cos(A.f * 2 - .6) + resp, y0 = u.legL.position.y, y1 = medio(y0, cad, e), incl = medio(apunta ? .3 : .56, 1.0, hondo) + .03 * Math.sin(A.f * 2) * an;
  for (const [c, r, p, s, fase] of [[u.legL, u.kneeL, u.pieL, -1, 0], [u.legR, u.kneeR, u.pieR, 1, Math.PI]]) {
    const [b0, z0, m0] = tobilloDe(c, r, p), f = ((A.f + fase) % 6.283185 + 6.283185) % 6.283185, t = f / Math.PI, aire = t > 1;
    // andando: el pie apoyado retrocede lo que avanza el cuerpo; el otro va por el aire. Quieto: uno delante plantado y el otro detrás, de puntillas
    const zA = aire ? -paso * Math.cos(Math.PI * (t - 1)) : paso * (1 - 2 * t), mA = aire ? .5 * (1 - (t - 1)) ** 2 - .12 * Math.sin(Math.PI * (t - 1)) : .5 * Math.max(0, t - .72) / .28, zQ = s < 0 ? .2 : -.17, mQ = s < 0 ? 0 : .62;
    const m = medio(m0, medio(mQ, mA, an), e), z = medio(z0, medio(zQ, zA, an) + .05, e), alto = medio(y0 - b0, suela(medio(mQ, mA, an)) + (aire ? .085 * Math.sin(Math.PI * (t - 1)) * an : 0), e); c.position.y = y1; piernaA(c, r, p, y1 - alto, z, m); c.rotation.z = medio(c.rotation.z, s * medio(.13, .2, hondo), e); p.rotation.z = -c.rotation.z * e * .8;
  }
  const d = y0 - y1; u.torso.position.y -= d; u.torso.rotation.x = medio(u.torso.rotation.x, incl, e); u.torso.rotation.y = medio(u.torso.rotation.y, -.13 * Math.sin(A.f) * an, e); u.pelvis.rotation.x = .32 * e; u.pelvis.position.set(u.pelvis.position.x, u.pelvis.position.y - d + CADERA * (1 - Math.cos(.32 * e)), -CADERA * Math.sin(.32 * e)); if (u.neck) u.neck.rotation.x = medio(u.neck.rotation.x, -incl * .82, e);
  const br = Math.sin(A.f) * .3 * an; for (const [b, c, s, w] of [[u.armL, u.elbL, -1, br], [u.armR, u.elbR, 1, -br]]) { b.position.y -= d; b.rotation.x = medio(b.rotation.x, -.42 + w - .5 * hondo, e); b.rotation.z = medio(b.rotation.z, s * .2, e); c.rotation.x = medio(c.rotation.x, -1.0 + w * .5 + .45 * hondo, e); }
}
// baja el cuerpo ya colocado sin mover los pies: para pasar de ir agachado a otra postura sin dar un salto
function hundeC(mesh, m) { const u = mesh.userData; for (const [c, r, p] of [[u.legL, u.kneeL, u.pieL], [u.legR, u.kneeR, u.pieR]]) { const [b, z, i] = tobilloDe(c, r, p); c.position.y -= m; piernaA(c, r, p, Math.max(.24, b - m), z, i); } for (const k of ['torso', 'pelvis', 'armL', 'armR']) u[k].position.y -= m; }

export { agacha, agazapa, alcanza, hundeC, remata, sacude, tambaleo };
