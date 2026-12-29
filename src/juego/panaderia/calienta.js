/* La primera vez que se pinta un material el navegador lo compila y sube sus imágenes: si es la tienda entera, se nota el tirón.
   Aquí se pinta pieza a pieza, unas pocas por fotograma, en una imagen de 4 × 4 que nadie ve, con las mismas luces que tendrá al verse. */
import { P, S, T, camYaw } from '../../nucleo/estado.js';
import { camera, scene } from '../../motor/escena.js';
import { updateGfx } from '../../motor/gfx.js';
import { OCL } from '../../motor/oclusion.js';
import { OX_PA } from './plano.js';

const CAPA_CAL = 5, TOPE_CAL = 5, CALOR = { rt: null, cam: null, esc: null };
/** Prepara lo pendiente de `grupo` durante unos milisegundos; devuelve true cuando ya está todo. */
function calientaPA(r, sala, grupo) {
  const u = grupo.userData; if (u.caliente) return true;
  if (!u.porCalentar) { const vistos = new Set(); u.porCalentar = []; grupo.traverse(o => { if (!o.isMesh || vistos.has(o.material)) return; vistos.add(o.material); u.porCalentar.push(o); }); }
  if (!CALOR.rt) { CALOR.rt = new THREE.WebGLRenderTarget(4, 4); CALOR.rt.texture.encoding = r.outputEncoding; CALOR.cam = new THREE.PerspectiveCamera(60, 1, .1, 60); CALOR.cam.layers.set(CAPA_CAL); CALOR.esc = new THREE.Scene(); }
  const E = CALOR.esc, luces = scene.children.filter(o => o.isLight), g = sala.g, veia = g.visible, dentro = P.inside, som = r.shadowMap.autoUpdate, quieta = OCL.quieta, sube = [];
  for (let o = grupo; o && o !== scene; o = o.parent) { sube.push([o, o.visible]); o.visible = true; }
  for (const l of luces) l.layers.enable(CAPA_CAL);
  E.fog = scene.fog; E.children = [g, ...luces]; r.shadowMap.autoUpdate = false; OCL.quieta = true; P.inside = sala;
  const t0 = performance.now();
  try {
    updateGfx(E, CALOR.cam, S.time, T, OX_PA, 0, true); r.setRenderTarget(CALOR.rt);
    while (u.porCalentar.length && performance.now() - t0 < TOPE_CAL) {
      const o = u.porCalentar.pop(), fc = o.frustumCulled, ve = o.visible, capas = o.layers.mask; o.frustumCulled = false; o.visible = true; o.layers.set(CAPA_CAL);
      r.render(E, CALOR.cam); o.frustumCulled = fc; o.visible = ve; o.layers.mask = capas;
    }
  } finally {
    r.setRenderTarget(null); P.inside = dentro; OCL.quieta = quieta; r.shadowMap.autoUpdate = som; E.children = []; for (const [o, v] of sube) o.visible = v; g.visible = veia;
    updateGfx(scene, camera, S.time, T, P.x + (dentro ? 0 : Math.sin(camYaw) * 26), P.z + (dentro ? 0 : Math.cos(camYaw) * 26), !!dentro);
  }
  return u.caliente = !u.porCalentar.length;
}

export { calientaPA };
