/* Partículas, trazadoras y fogonazos. */
'use strict';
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
