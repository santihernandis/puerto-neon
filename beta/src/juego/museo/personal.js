/* Personal y visitantes del Museo del Prado: vigilantes de día y de noche (con linterna 3D),
   la copista Amparo y visitantes recorriendo las obras. */
import { angDiff, pick, rand } from '../../nucleo/utiles.js';
import { cops, peds } from '../../nucleo/estado.js';
import { scene } from '../../motor/escena.js';
import { lin } from '../../motor/gfx.js';
import { PED_COLORS, makeNPC, walkTo } from '../../personajes/peatones.js';
import { genio } from '../../personajes/gestos.js';
import { OX_M } from './plano.js';

function creaLinterna(mesh) {
  const g = new THREE.Group();
  const tubo = new THREE.Mesh(new THREE.CylinderGeometry(.032, .038, .22, 8), new THREE.MeshLambertMaterial({ color: lin('#262b30') }));
  tubo.rotation.x = Math.PI / 2;
  const lente = new THREE.Mesh(new THREE.CylinderGeometry(.036, .036, .02, 8), new THREE.MeshBasicMaterial({ color: lin('#fff5d0'), toneMapped: false }));
  lente.rotation.x = Math.PI / 2; lente.position.z = .12;
  const conoGeo = new THREE.ConeGeometry(1.15, 4.6, 12, 1, true);
  conoGeo.rotateX(-Math.PI / 2); conoGeo.translate(0, 0, 2.45);
  const cono = new THREE.Mesh(conoGeo, new THREE.MeshBasicMaterial({ color: lin('#fff2c4'), transparent: true, opacity: .13, depthWrite: false, side: THREE.DoubleSide }));
  g.add(tubo, lente, cono);
  g.position.set(.26, 1.02, .22);
  g.rotation.x = .12;
  mesh.add(g);
  return g;
}

function empleaM(PRADO, f) {
  const p = makeNPC(OX_M + f.r[0][0], f.r[0][1], f.ropa[0], f.ropa[1], f.look);
  Object.assign(p, { room: PRADO, keep: true, fijo: !!f.fijo, rolM: f.rol, f, i: 0, t: rand(2, f.r[0][4]), a: f.r[0][2], hp: 65 });
  p.hp0 = p.hp; p.loop = [{ x: p.x, z: p.z }]; p.k = 0; p.walk = 1.25;
  genio(p);
  if (f.linterna) PRADO.linterna = creaLinterna(p.mesh);
  peds.push(p);
  return p;
}

function vaciaGenteM(PRADO) {
  PRADO.linterna = null;
  for (const l of [peds, cops]) {
    for (let i = l.length - 1; i >= 0; i--) {
      if (l[i].room === PRADO) { scene.remove(l[i].mesh); l.splice(i, 1); }
    }
  }
}

function pueblaMuseo(PRADO, noche) {
  vaciaGenteM(PRADO);
  PRADO.noche = noche;
  if (noche) {
    empleaM(PRADO, {
      rol: 'vigilanteNoche', ropa: ['#222c3c', '#181c24'], look: { v: 2, woman: false }, linterna: true,
      r: [
        [2.0, 7.5, Math.PI, 'relajado', 5],
        [2.0, -7.0, Math.PI, 'relajado', 6],
        [7.5, -2.5, Math.PI / 2, 'relajado', 6],
        [13.5, 2.5, -Math.PI / 2, 'relajado', 6],
        [7.5, 2.5, -Math.PI / 2, 'relajado', 5],
      ],
    });
    return;
  }
  empleaM(PRADO, {
    rol: 'vigilanteDia', ropa: ['#28364a', '#1b2028'], look: { v: 4, woman: true },
    r: [
      [2.4, 5.0, -Math.PI / 2, 'relajado', 9],
      [2.4, -5.0, -Math.PI / 2, 'relajado', 8],
      [7.4, 0, Math.PI / 2, 'relajado', 10],
      [13.8, -3.5, 0, 'relajado', 8],
    ],
  });
  empleaM(PRADO, {
    rol: 'copista', fijo: true, ropa: ['#e6dfd0', '#4a3d34'], look: { v: 7, woman: true },
    r: [[12.6, 3.85, 0, 'habla', 1e9]],
  });
  empleaM(PRADO, {
    rol: 'visitante', ropa: [pick(PED_COLORS), '#2b323c'], look: { v: 1 },
    r: [[-2.6, -8.5, -Math.PI / 2, 'relajado', 12], [-2.6, -2.0, -Math.PI / 2, 'relajado', 12], [-2.6, 3.4, -Math.PI / 2, 'relajado', 10]],
  });
  empleaM(PRADO, {
    rol: 'visitante', ropa: [pick(PED_COLORS), '#3a342e'], look: { v: 5, woman: true },
    r: [[13.8, -2.1, Math.PI * .42, 'relajado', 14], [11.0, -5.2, Math.PI, 'relajado', 12], [11.0, 5.2, 0, 'relajado', 12]],
  });
}

function viajeroMuseo(p, dt) {
  p.speed = 0;
  const e = p.f.r[p.i % p.f.r.length], tx = OX_M + e[0], tz = e[1];
  if (Math.hypot(tx - p.x, tz - p.z) > .35) { walkTo(p, tx, tz, 1.25, dt); return; }
  p.pose = e[3];
  p.a += angDiff(e[2] || 0, p.a) * Math.min(1, dt * 4);
  if (e[4] < 1e8 && (p.t -= dt) < 0) { p.i++; p.t = p.f.r[p.i % p.f.r.length][4] * rand(.8, 1.2); }
}

export { pueblaMuseo, vaciaGenteM, viajeroMuseo };
