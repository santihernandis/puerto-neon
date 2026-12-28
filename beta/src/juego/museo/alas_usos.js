/* Lo que se puede usar en las salas de la zona B y lo que se mueve: cada sala apunta aquí sus cosas,
   y todo vuelve a su sitio al salir del museo. */
import { escucha } from '../../nucleo/eventos.js';
import { P, T } from '../../nucleo/estado.js';

const MB_USO = { lista: [], anima: [], repone: [], puesto: false, fuera: true };
// cosa usable en (x, z) de la planta, a menos de r metros; rotulo(): texto del botón en cada momento
function mbUso(x, z, r, rotulo, run) { MB_USO.lista.push({ x, z, r, rotulo, run }); }
// f(dt, t) cada fotograma dentro del museo; repone() al salir
function mbAnima(f, repone) { MB_USO.anima.push(f); if (repone) MB_USO.repone.push(repone); }
function contextoAlas(x, z) {
  let mejor = null, d = 1e9;
  for (const u of MB_USO.lista) { const q = Math.hypot(x - u.x, z - u.z); if (q < u.r && q < d) { d = q; mejor = u; } }
  return mejor && { label: mejor.rotulo(), run: mejor.run };
}
function mbPaso(dt) {
  if (!P.inside || P.inside.id !== 'prado') { if (!MB_USO.fuera) { MB_USO.fuera = true; for (const f of MB_USO.repone) f(); } return; }
  MB_USO.fuera = false; for (const f of MB_USO.anima) f(dt, T);
}
// se apunta al construir el museo, para correr después de que el museo ponga su luz
function mbEnMarcha() { MB_USO.lista.length = MB_USO.anima.length = MB_USO.repone.length = 0; if (!MB_USO.puesto) { MB_USO.puesto = true; escucha('vida', mbPaso); } }

export { contextoAlas, mbAnima, mbEnMarcha, mbUso };
