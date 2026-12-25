/* Altura del terreno para dibujar. La lógica del juego sigue siendo llana (la «y» de cada cosa se mide desde el suelo que pisa);
   aquí se suma la altura del terreno: a lo que se mueve, al calcular las matrices de cada fotograma; a la ciudad, una sola vez al construirla. */
import { scene } from './escena.js';
const REL = { h: () => 0, baja: () => 0, listo: false, foco: 0, mapa: { value: null }, caja: { value: new THREE.Vector4(0, 0, 1, 1) }, MAX: 40 };
const terrenoDe = (x, z) => x > 1400 ? 0 : REL.h(x, z);
// con la calzada ya hundida: lo que pisa la gente y los coches
const alturaDe = (x, z) => x > 1400 ? 0 : REL.listo ? REL.h(x, z) - REL.baja(x, z) : REL.h(x, z);
function escalonDe(f) { REL.baja = f; }
function ponAltura(f) { REL.h = f; }
// pendiente hacia (dx, dz): metros que sube por cada metro de avance
const pendiente = (x, z, dx, dz, m) => { m = m || 1; return (terrenoDe(x + dx * m, z + dz * m) - terrenoDe(x - dx * m, z - dz * m)) / (2 * m); };
const inclinaRueda = (x, z, dx, dz, m) => Math.atan((alturaDe(x + dx * m, z + dz * m) - alturaDe(x - dx * m, z - dz * m)) / (2 * m));
// quien cambia de sitio en el aire conserva su altura: cuánto queda ahora por encima (o por debajo) del suelo nuevo
const desnivel = (x0, z0, x, z) => alturaDe(x0, z0) - alturaDe(x, z);

/* cámara: sube con lo que enfoca, para no dar saltos al asomarse a un acantilado, y nunca queda bajo tierra */
const alV = new THREE.Vector3();
function alzaCamara(cam, x, z) {
  const h = REL.foco = terrenoDe(x, z), p = cam.position; if (!h && !alturaDe(p.x, p.z)) return; p.y += h;
  const falta = alturaDe(p.x, p.z) + .55 - p.y; if (falta <= 0) return;
  const d = Math.max(1, Math.hypot(x - p.x, z - p.z)); cam.getWorldDirection(alV); const y = p.y + alV.y / (Math.hypot(alV.x, alV.z) || 1) * d; p.y += falta; cam.lookAt(p.x + alV.x / (Math.hypot(alV.x, alV.z) || 1) * d, y, p.z + alV.z / (Math.hypot(alV.x, alV.z) || 1) * d);
}
// para fotos sueltas: enfoca donde la mirada toca el suelo
function alzaVista(cam) { cam.getWorldDirection(alV); const p = cam.position, t = alV.y < -.02 ? Math.min(70, p.y / -alV.y) : 12; const x = p.x + alV.x * t, z = p.z + alV.z * t; alturaDe(x, z) > alturaDe(p.x, p.z) ? alzaCamara(cam, x, z) : alzaCamara(cam, p.x, p.z); }

const guardado = [], deBase = THREE.Scene.prototype.updateMatrixWorld;
scene.updateMatrixWorld = function (f) {
  let n = 0; for (const o of this.children) {
    const p = o.position, u = o.userData; if (u.fijo || !o.visible || p.x > 1400) continue; const h = alturaDe(p.x, p.z), r = o.rotation, rueda = u.wheels && p.y < 1; if (!h && !rueda) continue;
    const g = guardado[n] || (guardado[n] = {}); n++; g.o = o; g.y = p.y; g.r = rueda; p.y += h;
    if (rueda) { g.rx = r.x; g.rz = r.z; const s = Math.sin(r.y), c = Math.cos(r.y); r.x -= inclinaRueda(p.x, p.z, s, c, 1.5); r.z += inclinaRueda(p.x, p.z, c, -s, 1); }
  }
  deBase.call(this, f); for (let i = 0; i < n; i++) { const g = guardado[i]; g.o.position.y = g.y; if (g.r) { g.o.rotation.x = g.rx; g.o.rotation.z = g.rz; } g.o = null; }
};

export { REL, alturaDe, alzaCamara, desnivel, escalonDe, pendiente, ponAltura };
