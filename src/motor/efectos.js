/* Partículas, trazadoras y fogonazos. */
import { pick, rand } from '../nucleo/utiles.js';
import { fx } from '../nucleo/estado.js';
import { scene } from './escena.js';
import { gfx, glow, softMat, unitBox } from './gfx.js';
/* ---------- efectos ---------- */
function particle(x, y, z, color, size, vx, vy, vz, life, grav) {
  if (fx.length > (gfx.flat ? 45 : 140)) return;
  const fire = /^#(ff|ea)/.test(color), k = fire ? 2 : 2.8;
  const m = new THREE.Sprite(softMat(color, fire)); m.position.set(x, y, z); m.scale.setScalar(size * k); scene.add(m);
  fx.push({ m, vx, vy, vz, life, grav: grav || 0, soft: fire ? -.9 : .5 });
}
function burst(x, y, z, colors, n, pow, size) {
  for (let i = 0; i < n; i++) particle(x, y, z, pick(colors), rand(size * .5, size), rand(-pow, pow), rand(0, pow), rand(-pow, pow), rand(.3, .9), 14);
}
function tracer(a, b) {
  const len = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z);
  const m = new THREE.Mesh(unitBox, glow('#fff3a0'));
  m.position.set((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
  m.scale.set(.028, .028, len); m.lookAt(b.x, b.y, b.z); scene.add(m);
  fx.push({ m, vx: 0, vy: 0, vz: 0, life: .06, grav: 0 });
}
function updateFx(dt) {
  for (let i = fx.length - 1; i >= 0; i--) {
    const f = fx[i]; f.life -= dt; f.vy -= f.grav * dt;
    f.m.position.x += f.vx * dt; f.m.position.y += f.vy * dt; f.m.position.z += f.vz * dt;
    if (f.soft) f.m.scale.multiplyScalar(Math.max(.01, 1 + f.soft * dt));
    if (f.life <= 0) { scene.remove(f.m); fx.splice(i, 1); }
  }
}

// rótulo flotante sobre una persona
function nameTag(name, tint) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 48; const g = c.getContext('2d'); g.font = '700 30px system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 6; g.strokeStyle = '#000c'; g.strokeText(name, 128, 24); g.fillStyle = tint; g.fillText(name, 128, 24);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false, transparent: true, fog: false })); s.scale.set(3, .56, 1); s.renderOrder = 9; scene.add(s); return s;
}

export { burst, nameTag, particle, tracer, updateFx };
