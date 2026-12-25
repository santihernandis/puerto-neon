/* Coches en marcha vistos de lejos: de cada modelo se dibujan todos en una sola orden, con la silueta sencilla de los aparcados.
   Así el tráfico se ve venir desde el fondo de la calle sin que cueste más. */
import { escucha } from '../nucleo/eventos.js';
import { P, cars } from '../nucleo/estado.js';
import { scene } from '../motor/escena.js';
import { REL, alturaDe, pendiente } from '../motor/relieve.js';
import { gfx, lin, lowOf, partsMat } from '../motor/gfx.js';
import { siluetaDe } from './aparcados.js';
const FILA_LEJOS = { m: {} }, DESDE = { alta: 75, media: 48, baja: 28, minima: 18 }, TOPE = 40;
const esLejano = (c, d) => c !== P.car && !!c.t.m && c.type !== 'poli' && d > DESDE[gfx.quality] && !c.r && !c.flat && !c.dead && !c.burn && !c.puertas;
const lM = new THREE.Matrix4(), lE = new THREE.Euler(0, 0, 0, 'YXZ'), lQ = new THREE.Quaternion(), lV = new THREE.Vector3(), lS = new THREE.Vector3(1, 1, 1);
function mallaLejos(k) { const i = FILA_LEJOS.m[k] = new THREE.InstancedMesh(siluetaDe(k), lowOf(partsMat), TOPE); i.setColorAt(0, lin('#fff')); i.count = 0; i.frustumCulled = false; i.matrixAutoUpdate = false; i.userData.fijo = true; scene.add(i); return i; }
escucha('luces', (cam, t, dentro) => {
  if (!REL.listo) return; const e = cam.matrixWorld.elements; for (const k in FILA_LEJOS.m) FILA_LEJOS.m[k].count = 0;
  if (!dentro) for (const c of cars) {
    if (!c.lejano || c.tapado) continue; const X = c.x - cam.position.x, Z = c.z - cam.position.z; if (-(X * e[8] + Z * e[10]) < Math.hypot(X, Z) * Math.hypot(e[8], e[10]) * .3) continue;
    const i = FILA_LEJOS.m[c.type] || mallaLejos(c.type); if (i.count >= TOPE) continue; const s = Math.sin(c.a), q = Math.cos(c.a); lQ.setFromEuler(lE.set(-Math.atan(pendiente(c.x, c.z, s, q, 1.5)), c.a, Math.atan(pendiente(c.x, c.z, q, -s, 1))));
    i.setMatrixAt(i.count, lM.compose(lV.set(c.x, alturaDe(c.x, c.z) + c.y, c.z), lQ, lS)); i.setColorAt(i.count++, c.tinte || (c.tinte = lin(c.color)));
  }
  for (const k in FILA_LEJOS.m) { const i = FILA_LEJOS.m[k]; i.visible = i.count > 0; if (i.visible) { i.instanceMatrix.needsUpdate = true; i.instanceColor.needsUpdate = true; } }
});

export { esLejano };
