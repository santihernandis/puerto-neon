/* Recorte por puertas: al ir a dibujar, solo quedan las salas que de verdad se ven desde la cámara a través de los huecos.
   Cada puerta estrecha el rectángulo de pantalla por el que se puede seguir viendo. */
import { P } from '../../nucleo/estado.js';
import { camera, scene } from '../../motor/escena.js';
import { OX_M, SAL_M, altoPuertaM, salaDeM } from './plano.js';

const VISTA_M = { puesta: false, v: new THREE.Vector3(), m: new THREE.Matrix4() };

// rectángulo de pantalla que ocupa el hueco, recortado con el que ya se traía; null si no se ve
function huecoEnPantalla(p, r) {
  const alto = altoPuertaM(p), w = p.w / 2 + .15, v = VISTA_M.v;
  let x0 = 9, y0 = 9, x1 = -9, y1 = -9, detras = 0;
  for (const u of [-w, w]) for (const y of [0, alto]) for (const d of [-.35, .35]) {
    v.set(OX_M + p.x + (p.eje === 'z' ? u : d), y, p.z + (p.eje === 'z' ? d : u)).applyMatrix4(VISTA_M.m);
    if (v.z > -.1) { detras++; continue; }
    v.applyMatrix4(camera.projectionMatrix);
    x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y);
  }
  if (detras === 8) return null;
  if (detras) return r;      // la cámara está en el propio hueco: no se puede afinar
  const q = [Math.max(r[0], x0), Math.max(r[1], y0), Math.min(r[2], x1), Math.min(r[3], y1)];
  return q[0] < q[2] && q[1] < q[3] ? q : null;
}

function recortaSalas(grupos) {
  VISTA_M.m.copy(camera.matrixWorld).invert();
  const ve = new Set(), cola = [], todo = [-1.08, -1.08, 1.08, 1.08];
  const sale = salaDeM(camera.position.x - OX_M, camera.position.z), esta = salaDeM(P.x - OX_M, P.z);
  for (const s of [sale, esta]) if (s) { ve.add(s); cola.push([s, todo, 0, null]); }
  if (!sale) return;      // cámara fuera del plano (vistas de prueba): se deja como estaba
  for (let i = 0; i < cola.length && i < 80; i++) {
    const [s, r, n, por] = cola[i]; if (n > 2) continue;
    for (const p of s.px) {
      if (p === por || p.k <= .01) continue;
      const q = huecoEnPantalla(p, r); if (!q) continue;
      const area = (q[2] - q[0]) * (q[3] - q[1]); if (area < .006 || n === 2 && area < .12) continue;      // rendijas y terceras puertas diminutas
      const o = p.a === s ? p.b : p.a; ve.add(o); cola.push([o, q, n + 1, p]);
    }
  }
  const x = camera.position.x - OX_M, z = camera.position.z;
  for (const s of SAL_M) {
    const g = grupos[s.id]; if (!g) continue;
    g.visible = ve.has(s);
    if (!g.visible) continue;
    // dentículos, estrías, herrajes y cacharros: solo en la sala en la que estás o a un paso de su puerta
    const cerca = s === esta || Math.hypot(x - Math.max(s.x0, Math.min(s.x1, x)), z - Math.max(s.z0, Math.min(s.z1, z))) < 3;
    for (const m of g.children) if (m.userData.fino) m.visible = cerca;
  }
}

// se engancha una sola vez a la escena: así vale para la cámara del juego y para la de cualquier foto
function ponRecorteM(OB) {
  if (VISTA_M.puesta) return;
  VISTA_M.puesta = true;
  const antes = scene.onBeforeRender;
  scene.onBeforeRender = function (r, sc, cam, rt) { antes.call(this, r, sc, cam, rt); if (cam === camera && OB.raiz && OB.raiz.visible) recortaSalas(OB.grupos); };
}

export { ponRecorteM };
