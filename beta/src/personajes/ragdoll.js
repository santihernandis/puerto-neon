/* Física de cuerpos: al caer, cada persona pasa a ser un muñeco articulado (integración de Verlet) */
import { clamp, dist, rand } from '../nucleo/utiles.js';
import { P } from '../nucleo/estado.js';
import { scene } from '../motor/escena.js';
import { canvasTex, lin, seeded } from '../motor/gfx.js';
import { groundH } from '../mundo/world.js';
import { blobGeo } from '../vehiculos/modelos.js';
import { isWater } from '../mundo/madrid.js';
import { enMar } from '../mundo/relieve.js';
import { collide, pisoDe, soporte } from '../motor/colisiones.js';
const rags = [], DOWN = new THREE.Vector3(0, -1, 0);
const bloodMat = new THREE.MeshBasicMaterial({
  color: lin('#3d0505'), transparent: true, opacity: .82, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3,
  map: canvasTex(128, 128, g => { const r = seeded(21); g.fillStyle = '#fff'; g.shadowColor = '#fff'; g.shadowBlur = 5; g.beginPath(); for (let i = 0; i <= 26; i++) { const a = i / 26 * 6.283, d = i % 26 ? 36 + r() * 18 : 45; g.lineTo(64 + Math.cos(a) * d, 64 + Math.sin(a) * d); } g.fill(); }),
});
// unión: [a, b, tipo] con tipo 0 = rígida; si es un número, distancia mínima como fracción de la inicial
const LINKS = [['sL', 'sR'], ['hL', 'hR'], ['sL', 'hL'], ['sR', 'hR'], ['sL', 'hR'], ['sR', 'hL'], ['hd', 'sL'], ['hd', 'sR'], ['hd', 'hL'], ['hd', 'hR'], ['sL', 'eL'], ['eL', 'wL'], ['sR', 'eR'], ['eR', 'wR'], ['hL', 'kL'], ['kL', 'fL'], ['hR', 'kR'], ['kR', 'fR']];
const SPACERS = [['hL', 'fL', .42], ['hR', 'fR', .42], ['sL', 'wL', .2], ['sR', 'wR', .2], ['hd', 'fL', .7], ['hd', 'fR', .7], ['hd', 'wL', .22], ['hd', 'wR', .22], ['kL', 'kR', .16], ['fL', 'fR', .14], ['hR', 'eR', .2], ['hL', 'eL', .2]];
const PART = { sL: 1, sR: 1, hd: 1.15, eL: .9, eR: .9, wL: .8, wR: .8, hL: .5, hR: .5, kL: .15, kR: .15, fL: 0, fR: 0 };

/* imp: {x, y, z, kind}; kind: 'shot' empuja el torso, 'car' barre las piernas, 'blast' lanza todo el cuerpo */
function startRag(mesh, imp, opt) {
  const u = mesh.userData, p = {}, k = imp.kind || 'shot', o = opt || {};
  u.rag = true; u.torso.rotation.set(0, 0, 0); u.pelvis.position.set(0, 0, 0); u.pieL.rotation.x = u.pieR.rotation.x = .3; for (const [b, l] of [[u.legL, -1], [u.legR, 1]]) b.position.set(l * .098, .96, 0); u.torso.position.set(0, 0, 0); for (const [b, l] of [[u.armL, -1], [u.armR, 1]]) b.position.set(l * u.hombro, 1.55, 0); mesh.updateMatrixWorld(true);
  const w = (g, x, y, z) => g.localToWorld(new THREE.Vector3(x, y, z));
  p.sL = w(u.armL, 0, 0, 0); p.sR = w(u.armR, 0, 0, 0); p.hL = w(u.legL, 0, 0, 0); p.hR = w(u.legR, 0, 0, 0); p.hd = w(mesh, 0, 1.9, 0);
  p.eL = w(u.elbL, 0, 0, 0); p.eR = w(u.elbR, 0, 0, 0); p.wL = w(u.elbL, 0, -.32, 0); p.wR = w(u.elbR, 0, -.32, 0);
  p.kL = w(u.kneeL, 0, 0, 0); p.kR = w(u.kneeR, 0, 0, 0); p.fL = w(u.kneeL, 0, -.46, 0); p.fR = w(u.kneeR, 0, -.46, 0);
  const r = { mesh, p, q: {}, t: 0, acc: 0, rest: false, kind: k, scale: mesh.scale.x, player: o.player, room: o.room, y: o.y > .5 ? o.y : 0, life: 45, vivo: o.vivo };
  const spin = rand(-1, 1), H = 1 / 60, vx = o.vx || 0, vz = o.vz || 0;
  for (const n in p) {
    const f = k === 'car' ? 1.15 - PART[n] * .55 : k === 'blast' ? .8 + Math.random() * .4 : PART[n], up = k === 'car' ? .7 + PART[n] * .3 : k === 'blast' ? 1 : PART[n];
    // giro extra para que ninguna caída sea igual
    const side = (n[1] === 'L' ? -1 : 1) * spin * (k === 'shot' ? .9 : 1.8);
    r.q[n] = p[n].clone().sub(new THREE.Vector3(vx + imp.x * f - imp.z * side * .12, imp.y * up, vz + imp.z * f + imp.x * side * .12).multiplyScalar(H));
  }
  if (k === 'shot') for (const n of ['kL', 'kR']) { const a = mesh.rotation.y; r.q[n].x -= Math.sin(a) * rand(.8, 2.2) * H; r.q[n].z -= Math.cos(a) * rand(.8, 2.2) * H; }   // le fallan las rodillas
  r.links = LINKS.map(([a, b]) => [p[a], p[b], p[a].distanceTo(p[b])]);
  const L = r.scale, full = { hf: .91, sw: .61, hd: 1.8, kk: 1 };
  r.spacers = SPACERS.map(([a, b, f]) => [p[a], p[b], f * L * (b[0] === 'f' && a[0] === 'h' && a !== 'hd' ? full.hf : a === 'hd' && b[0] === 'f' ? full.hd * .55 : a[0] === 's' ? full.sw : 1)]);
  rags.push(r);
  if (rags.length > 14) { const i = rags.findIndex(x => !x.player); if (i >= 0) dropRag(i); }
  return r;
}
function dropRag(i) { const r = rags[i]; if (!r.player) scene.remove(r.mesh); if (r.pool) scene.remove(r.pool); rags.splice(i, 1); }

const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _u = new THREE.Vector3(), _r = new THREE.Vector3(), _z = new THREE.Vector3(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion();
function ragAxes(r) {
  const p = r.p;
  _a.addVectors(p.hL, p.hR).multiplyScalar(.5); _b.addVectors(p.sL, p.sR).multiplyScalar(.5);
  _u.subVectors(_b, _a).normalize(); _r.subVectors(p.sR, p.sL).add(p.hR).sub(p.hL); _r.addScaledVector(_u, -_r.dot(_u)).normalize(); _z.crossVectors(_r, _u);
}
const floorAt = (x, z, room, y) => room ? pisoDe(room, x, z) : y ? groundH(x, z) + soporte(x, z, y + .3) : enMar(x, z) ? -.62 : groundH(x, z);
function ragStep(r) {
  const p = r.p; let move = 0;
  for (const n in p) {
    const a = p[n], q = r.q[n], vx = (a.x - q.x) * .992, vy = (a.y - q.y) * .996, vz = (a.z - q.z) * .992;
    q.copy(a); a.x += vx; a.y += vy - 11 / 3600; a.z += vz; move = Math.max(move, Math.abs(vx) + Math.abs(vy) + Math.abs(vz));
  }
  ragAxes(r);
  for (const [h, k, f, s] of [['hL', 'kL', 'fL', 1], ['hR', 'kR', 'fR', 1], ['sL', 'eL', 'wL', -1], ['sR', 'eR', 'wR', -1]]) {   // rodillas y codos solo doblan hacia su lado
    const d = ((p[k].x - (p[h].x + p[f].x) / 2) * _z.x + (p[k].y - (p[h].y + p[f].y) / 2) * _z.y + (p[k].z - (p[h].z + p[f].z) / 2) * _z.z) * s;
    if (d < .02) p[k].addScaledVector(_z, (.02 - d) * s * .4);
  }
  for (let it = 0; it < 9; it++) {
    for (const [a, b, len] of r.links) { _b.subVectors(b, a); const d = _b.length() || 1e-4; _b.multiplyScalar((d - len) / d * .5); a.add(_b); b.sub(_b); }
    for (const [a, b, min] of r.spacers) { _b.subVectors(b, a); const d = _b.length() || 1e-4; if (d < min) { _b.multiplyScalar((d - min) / d * .3); a.add(_b); b.sub(_b); } }
    for (const n in p) { const rad = n === 'hd' ? .14 : n[0] === 'h' || n[0] === 's' ? .13 : .06, y = floorAt(p[n].x, p[n].z, r.room, r.y) + rad; if (p[n].y < y) p[n].y = y; }
  }
  for (const n in p) {
    const a = p[n], q = r.q[n], rad = n === 'hd' ? .14 : n[0] === 'h' || n[0] === 's' ? .13 : .06;
    if (a.y <= floorAt(a.x, a.z, r.room, r.y) + rad + .004) { q.x += (a.x - q.x) * .28; q.z += (a.z - q.z) * .28; q.y = a.y; }   // rozamiento con el suelo
    if (r.room && r.room.pisable) { if (!r.room.pisable(a.x, a.z)) { a.x = q.x; a.z = q.z; } }
    else if (r.room, r.y) { a.x = clamp(a.x, r.room.ox - r.room.W / 2 + .15, r.room.ox + r.room.W / 2 - .15); a.z = clamp(a.z, r.room.oz - r.room.D / 2 + .15, r.room.oz + r.room.D / 2 - .15); }
    else if (collide(a, .1, a.y)) { q.x += (a.x - q.x) * .7; q.z += (a.z - q.z) * .7; }
  }
  return move;
}
function poseRag(r) {
  const p = r.p, g = r.mesh, u = g.userData;
  ragAxes(r); _m.makeBasis(_r, _u, _z); g.quaternion.setFromRotationMatrix(_m); g.position.copy(_a).addScaledVector(_u, -.96 * r.scale);
  for (const [h, k, f, up, lo] of [['hL', 'kL', 'fL', u.legL, u.kneeL], ['hR', 'kR', 'fR', u.legR, u.kneeR], ['sL', 'eL', 'wL', u.armL, u.elbL], ['sR', 'eR', 'wR', u.armR, u.elbR]]) {
    _q.copy(g.quaternion).invert(); _b.subVectors(p[k], p[h]).normalize().applyQuaternion(_q); up.quaternion.setFromUnitVectors(DOWN, _b);
    _q2.copy(g.quaternion).multiply(up.quaternion).invert(); _b.subVectors(p[f], p[k]).normalize().applyQuaternion(_q2); lo.quaternion.setFromUnitVectors(DOWN, _b);
  }
}
function updateRags(dt) {
  for (let i = rags.length - 1; i >= 0; i--) {
    const r = rags[i]; r.t += dt;
    if (r.vivo && r.t > 4) { dropRag(i); continue; }      // ya debería haberse levantado: su dueño ha desaparecido
    if (!r.player && (r.t > r.life || (r.t > 6 && dist(r.p.hL, P) > 130 && !P.inside))) { dropRag(i); continue; }
    if (!r.rest) {
      r.acc += dt; let m = 0, n = 0;
      while (r.acc >= 1 / 60 && n++ < 5) { m = ragStep(r); r.acc -= 1 / 60; }
      if (n && ((r.t > 2.2 && m < .004) || r.t > 9)) r.rest = true;
      poseRag(r);
    }
    if (!r.vivo && r.kind !== 'blast' && r.t > 1.1 && !r.pool && !isWater(r.p.hL.x, r.p.hL.z)) {
      const c = r.kind === 'car' ? r.p.hd : r.p.sL; r.pool = new THREE.Mesh(blobGeo, bloodMat); r.pool.position.set(c.x, floorAt(c.x, c.z, r.room, r.y) + .03, c.z); r.pool.rotation.y = rand(0, 6); r.pool.renderOrder = 1; r.pool.scale.setScalar(.01); scene.add(r.pool);
    }
    if (r.pool && r.t < 11) { const s = 1.5 * (1 - Math.exp(-(r.t - 1.1) * .4)) + .01; r.pool.scale.set(s, 1, s * .85); }
  }
}

export { dropRag, rags, startRag, updateRags };
