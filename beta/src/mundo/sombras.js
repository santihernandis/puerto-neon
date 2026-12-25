/* Paseando por el Retiro, las sombras se recalculan un fotograma sí y otro no: a pie no se nota y es de lo que más cuesta. */
import { escucha } from '../nucleo/eventos.js';
import { P } from '../nucleo/estado.js';
import { scene } from '../motor/escena.js';
import { gfx, sun } from '../motor/gfx.js';
import { LAGO } from './retiro.js';
const SOMBRAS = { toca: true, foco: new THREE.Vector3(1e9, 0, 0), sol: new THREE.Vector3() };
const enParque = () => !P.car && !P.inside && !P.dead && P.y < 6 && P.x > 298 && P.x < 390 && P.z > -86 && P.z < 204;
const aPie = () => gfx.quality === 'media' && !P.car && !P.dead && !P.inside;      // en media, por toda la ciudad
escucha('montar', () => {
  // solo alrededor del dibujo principal: las escenas de cine y los retratos usan el mismo motor y no deben notarlo
  scene.onBeforeRender = r => { if (LAGO.dentro || gfx.flat) return; const f = SOMBRAS.foco, s = SOMBRAS.sol, salto = f.distanceToSquared(sun.target.position) > 1 || s.distanceToSquared(sun.position) > 2; SOMBRAS.toca = !SOMBRAS.toca || salto || !(enParque() || aPie()); if (SOMBRAS.toca) { f.copy(sun.target.position); s.copy(sun.position); } r.shadowMap.autoUpdate = SOMBRAS.toca; };
  scene.onAfterRender = r => { if (!LAGO.dentro) r.shadowMap.autoUpdate = true; };
});
