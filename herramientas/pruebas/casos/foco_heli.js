/* Foco del helicóptero: sigue con retraso, alumbra por dónde da, hace sombra, lo para un edificio y de día está apagado. */
'use strict';
(async () => {
  const todos = [];
  for (const cal of ['media', 'minima']) {
    const { b, p, errs } = await require('../navegador').abrir(cal, { width: 320, height: 320 });
    const r = await p.evaluate(`(() => { paused = true; autoQ = false; window.requestAnimationFrame = () => 0; const R = [], ok = (n, v, d) => R.push((v ? 'OK    ' : 'FALLA ') + '${cal} ' + n + ' ' + (d === undefined ? '' : d));
      const pon = (x, z, h) => { for (const c of [...cars]) removeCar(c); for (const l of [peds, cops]) { for (const q of l) scene.remove(q.mesh); l.length = 0; } FIG.l = []; clearWanted(); apagaFoco(); S.time = h; P.car = null; P.x = x; P.z = z; P.y = 0; crime(60); const c = copter = spawnCar('heli', x + 17, z, 0, '#1d2b53'); c.y = 30; c.driver = 'pilot'; c.pilot = true; c.orb = 1.57; return c; };
      const anda = n => { for (let i = 0; i < n; i++) { S.hp = 100; P.invul = 9; copter.cool = 9; for (const k of [...cars]) if (k !== copter) removeCar(k); for (const k of cops) scene.remove(k.mesh); cops.length = 0; for (const q of peds) scene.remove(q.mesh); peds.length = 0; update(1 / 30); } };
      const q = curbAt('RSE RTE', .45, 1, -5); let c = pon(q.x, q.z, 23); anda(6); const tarde = dist(FH, P); anda(80);
      ok('El foco llega con retraso y te alcanza', tarde > 3 && dist(FH, P) < 2, tarde.toFixed(1) + ' → ' + dist(FH, P).toFixed(1) + ' m');
      // vista de pájaro, con y sin foco: brillo en un punto del suelo
      const gl = renderer.getContext(), mide = (l, foco) => { const w = LZ.foco.p.value.w; camera.position.set(P.x, alturaDe(P.x, P.z) + 24, P.z + .01); camera.lookAt(P.x, alturaDe(P.x, P.z), P.z); camera.fov = 60; camera.updateProjectionMatrix(); camera.updateMatrixWorld(); updateGfx(scene, camera, S.time, T, P.x, P.z, false); if (!foco) LZ.foco.p.value.w = 0; FH.haz.visible = false; renderer.render(scene, camera); LZ.foco.p.value.w = w; const v = new THREE.Vector3(), W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, z = new Uint8Array(100); return l.map(([x, k]) => { v.set(x, alturaDe(x, k), k).project(camera); gl.readPixels(((v.x + 1) / 2 * W | 0) - 2, ((v.y + 1) / 2 * H | 0) - 2, 5, 5, gl.RGBA, gl.UNSIGNED_BYTE, z); let s = 0; for (let i = 0; i < 100; i += 4) s += z[i] + z[i + 1] + z[i + 2]; return s / 75; }); };
      const lx = FH.o.x - P.x, lz = FH.o.z - P.z, m = Math.hypot(lx, lz), h = 1 * m / FH.o.y, sx = P.x - lx / m * .62, sz = P.z - lz / m * .62, pts = [[P.x - lz / m * 2, P.z + lx / m * 2], [sx, sz], [P.x + lx / m * 9, P.z + lz / m * 9]], con = mide(pts, true), sin = mide(pts, false);
      ok('Alumbra el suelo dentro del haz', con[0] - sin[0] > 12, sin[0].toFixed(0) + ' → ' + con[0].toFixed(0)); ok('Fuera del haz no cambia nada', Math.abs(con[2] - sin[2]) < 4, sin[2].toFixed(0) + ' → ' + con[2].toFixed(0));
      if (!gfx.flat) ok('Proyectas sombra en el lado contrario', con[1] - sin[1] < (con[0] - sin[0]) * .6, 'luz ' + (con[0] - sin[0]).toFixed(0) + ', en sombra ' + (con[1] - sin[1]).toFixed(0));
      // un edificio alto entre el helicóptero y tú
      let casa = null; for (const s of solids) if (s.opaco && s.h > 14 && s.x1 - s.x0 > 8 && s.x1 - s.x0 < 40) { const x = s.x0 - 3, z = (s.z0 + s.z1) / 2; if (!collide({ x, z }, .6, 0) && inSolid(s, s.x0 + 4, z)) { casa = [x, z]; break; } }
      c = pon(casa[0], casa[1], 23); for (let i = 0; i < 120; i++) { c.x = casa[0] + 26; c.z = casa[1]; c.y = 22; c.a = -Math.PI / 2; cambia.T(T + 1 / 30); apuntaFoco(c, P, 1 / 30); } const todo = Math.hypot(FH.o.x - FH.x, c.y, FH.o.z - FH.z);
      ok('Un edificio corta el haz', !FH.libre && FH.L < todo * .95 && LZ.foco.l.value < todo, FH.L.toFixed(0) + ' de ' + todo.toFixed(0) + ' m');
      c = pon(q.x, q.z, 13); anda(20); ok('De día está apagado', !FH.on && LZ.foco.p.value.w === 0); c = pon(q.x, q.z, 23); anda(20); clearWanted(); anda(2); ok('Se apaga al dejar de buscarte', !FH.on && LZ.foco.p.value.w === 0); return R.join('\\n'); })()`);
    console.log(r); todos.push(...errs); await b.close();
  }
  console.log('ERR', JSON.stringify([...new Set(todos)].slice(0, 3)));
})().catch(e => { console.log('FALLA', e.message.slice(0, 600)); process.exit(1); });
