/* Lo que salta al picar: terrones que caen y rebotan, polvo que flota y, en el hormigón, chispas. */
import { canvasTex, gfx } from '../../motor/gfx.js';
import { HONDO_CA } from './plano.js';
import { pedrusco } from './piezas.js';

const mFx = new THREE.Matrix4(), qFx = new THREE.Quaternion(), eFx = new THREE.Euler(), pFx = new THREE.Vector3(), sFx = new THREE.Vector3(), colFx = new THREE.Color();
function efectosCA(raiz) {
  const nT = gfx.low ? 28 : 64, nP = gfx.low ? 40 : 100, nC = gfx.low ? 16 : 40, g = new THREE.Group(); raiz.add(g);
  const geo = pedrusco(1, 7, .7), col = new Float32Array(geo.attributes.position.count * 3).fill(1); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const terrones = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true }), nT); terrones.frustumCulled = false;
  for (let i = 0; i < nT; i++) { terrones.setColorAt(i, colFx.set('#7d5a3c')); terrones.setMatrixAt(i, mFx.makeScale(0, 0, 0)); }
  const humo = canvasTex(64, 64, c => { const d = c.createRadialGradient(32, 32, 2, 32, 32, 31); d.addColorStop(0, 'rgba(255,255,255,.75)'); d.addColorStop(.55, 'rgba(255,255,255,.28)'); d.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = d; c.fillRect(0, 0, 64, 64); });
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(nP * 3).fill(-99), 3));
  const polvo = new THREE.Points(pg, new THREE.PointsMaterial({ map: humo, size: .5, color: 0x9a8468, transparent: true, opacity: .2, depthWrite: false })); polvo.frustumCulled = false;
  const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(nC * 6).fill(-99), 3));
  const chispas = new THREE.LineSegments(cg, new THREE.LineBasicMaterial({ color: 0xffc44a, transparent: true, opacity: .95, blending: THREE.AdditiveBlending, depthWrite: false })); chispas.frustumCulled = false;
  g.add(terrones, polvo, chispas);
  const lista = n => Array.from({ length: n }, () => ({ t: 0, x: 0, y: -99, z: 0, vx: 0, vy: 0, vz: 0, r: 0 }));
  return { g, terrones, polvo, chispas, T: lista(nT), P: lista(nP), C: lista(nC), it: 0, ip: 0, ic: 0 };
}
const azarFx = (a, b) => a + Math.random() * (b - a);
/* nace material en la boca de la fresa (x, y, z de la planta; y sobre el suelo del sótano) */
function saltaCA(F, x, y, z, capa, cuanto, dt) {
  F.resto = (F.resto || 0) + cuanto * dt * 34;
  while (F.resto >= 1) {
    F.resto--;
    const i = F.it = (F.it + 1) % F.T.length, o = F.T[i];
    Object.assign(o, { t: azarFx(2, 4), x: x + azarFx(0, .15), y: HONDO_CA + Math.max(.1, y + azarFx(-.3, .3)), z: z + azarFx(-.45, .45), vx: azarFx(.2, 1.7), vy: azarFx(-.3, 1.6), vz: azarFx(-.7, .7), r: azarFx(.02, capa === 'tierra' ? .085 : .065) });
    F.terrones.setColorAt(i, colFx.set(capa === 'tierra' ? '#7d5a3c' : capa === 'ladrillo' ? '#9a5238' : '#a2a29c').convertSRGBToLinear());
    const p = F.P[F.ip = (F.ip + 1) % F.P.length]; Object.assign(p, { t: azarFx(1.2, 2.6), x: x + azarFx(0, .3), y: HONDO_CA + Math.max(.15, y + azarFx(-.35, .35)), z: z + azarFx(-.6, .6), vx: azarFx(.1, .7), vy: azarFx(-.05, .25), vz: azarFx(-.25, .25) });
    if (capa === 'hormigon') for (let k = 0; k < 2; k++) { const c = F.C[F.ic = (F.ic + 1) % F.C.length]; Object.assign(c, { t: azarFx(.15, .45), x: x + .05, y: HONDO_CA + y + azarFx(-.2, .2), z: z + azarFx(-.4, .4), vx: azarFx(.6, 3.4), vy: azarFx(-.6, 2.4), vz: azarFx(-1.8, 1.8) }); }
  }
  F.terrones.instanceColor.needsUpdate = true;
  F.polvo.material.color.set(capa === 'tierra' ? 0x9a8468 : capa === 'ladrillo' ? 0xa87a66 : 0xb4b4ae);
}
function mueveEfectosCA(F, dt) {
  const paso = o => { o.t -= dt; o.vy -= 7 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt; };
  F.T.forEach((o, i) => {
    if (o.t > 0) { paso(o); if (o.y < HONDO_CA + o.r * .5) { o.y = HONDO_CA + o.r * .5; o.vy *= -.25; o.vx *= .5; o.vz *= .5; } eFx.set(o.x * 5, o.y * 7, o.z * 3); const k = o.r * Math.min(1, o.t * 2); mFx.compose(pFx.set(o.x, o.y, o.z), qFx.setFromEuler(eFx), sFx.set(k, k, k)); }
    else mFx.makeScale(0, 0, 0);
    F.terrones.setMatrixAt(i, mFx);
  });
  F.terrones.instanceMatrix.needsUpdate = true;
  const p = F.polvo.geometry.attributes.position;
  F.P.forEach((o, i) => { if (o.t > 0) { o.t -= dt; o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt; o.vx *= 1 - dt * .8; p.setXYZ(i, o.x, o.y, o.z); } else p.setXYZ(i, 0, -99, 0); }); p.needsUpdate = true;
  const c = F.chispas.geometry.attributes.position;
  F.C.forEach((o, i) => { if (o.t > 0) { paso(o); c.setXYZ(i * 2, o.x, o.y, o.z); c.setXYZ(i * 2 + 1, o.x - o.vx * .035, o.y - o.vy * .035, o.z - o.vz * .035); } else { c.setXYZ(i * 2, 0, -99, 0); c.setXYZ(i * 2 + 1, 0, -99, 0); } }); c.needsUpdate = true;
}
function limpiaEfectosCA(F) { for (const l of [F.T, F.P, F.C]) for (const o of l) o.t = 0; mueveEfectosCA(F, 0); }

export { efectosCA, limpiaEfectosCA, mueveEfectosCA, saltaCA };
