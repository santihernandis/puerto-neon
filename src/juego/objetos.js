/* Dinero, paquetes escondidos y otros objetos que se recogen. */
import { dist } from '../nucleo/utiles.js';
import { earn, escucha, save, toast } from '../nucleo/eventos.js';
import { PKG_SPOTS } from '../contenido/coleccion.js';
import { P, S, pickups } from '../nucleo/estado.js';
import { scene } from '../motor/escena.js';
import { glow, unitBox } from '../motor/gfx.js';
import { Snd } from '../motor/audio.js';
/* ---------- objetos ---------- */
escucha('botín', function dropMoney(x, z, amount) {
  const m = new THREE.Mesh(unitBox, glow('#4ade80')); m.scale.set(.8, .35, .5); m.position.set(x, .8, z); scene.add(m);
  pickups.push({ x, z, m, amount, life: 25 });
});
let pkgs = [];
function buildPackages() {
  pkgs = PKG_SPOTS.map(([x, z], i) => {
    const m = new THREE.Mesh(new THREE.OctahedronGeometry(.8), glow('#ff4fa3')); m.position.set(x, 1.4, z); scene.add(m);
    const o = { x, z, x0: x, m, i }; return o;
  });
}
function updatePickups(dt) {
  for (let i = pickups.length - 1; i >= 0; i--) {
    const p = pickups[i]; p.life -= dt; p.m.rotation.y += dt * 4;
    const got = !P.inside && dist(p, P) < 2.2 && P.y < 3;
    if (got) { earn(p.amount); toast('+' + p.amount + ' €'); }
    if (got || p.life <= 0) { scene.remove(p.m); pickups.splice(i, 1); }
  }
  for (const k of pkgs) {
    k.m.visible = !S.packages.includes(k.i); k.m.rotation.y += dt * 2;
    if (k.m.visible && !P.inside && dist(k, P) < 2.8 && P.y < 4) {
      S.packages.push(k.i); earn(100);
      toast(`Gato de cristal ${S.packages.length}/${PKG_SPOTS.length}\n+100 €`);
      if (S.packages.length === PKG_SPOTS.length) { earn(3000); toast('¡Colección completa! +3000 €'); }
      save();
    }
  }
}
escucha('cobro', function earn(n) { S.money += n; if (n > 0) Snd.coin(); });

export { buildPackages, pkgs, updatePickups };
