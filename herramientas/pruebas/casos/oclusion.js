/* Saltarse lo que tapan los edificios no puede cambiar la imagen: se compara con y sin ello, a pie y desde el aire, y se exige que ahorre. */
'use strict';
const { abrir } = require('../navegador');
(async () => {
  let mal = 0; const todos = [], fallos = [];
  await Promise.all([['minima', 60], ['media', 14]].map(async ([cal, N]) => {
    const { b, p, errs } = await abrir(cal, { width: 480, height: 270 });
    const r = await p.evaluate(`(() => { paused = true; skipTalk(); for (const c of [...cars]) removeCar(c); for (const k of peds) scene.remove(k.mesh); peds.length = 0; FIG.l = []; const gl = renderer.getContext(), W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, A = new Uint8Array(W * H * 4), B = new Uint8Array(W * H * 4), az = seeded(31), o = []; let la = 0, lb = 0; const malas = [];
      const pinta = X => { renderer.render(scene, camera); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, X); return renderer.info.render.calls; };
      let vistas = 0; for (let k = 0; vistas < ${N}; k++) { const F = EDGES.filter(e => e.estrecha), e = k % 3 === 1 ? F[(az() * F.length) | 0] : EDGES[(az() * EDGES.length) | 0], q = edgePt(e, (.1 + az() * .8) * e.len, (az() - .5) * 2 * (e.hw + 1.5)), aire = k % 6 === 5, y = aire ? 25 + az() * 40 : 1.4 + az() * 4, a = az() * 6.283, h = alturaDe(q.x, q.z);
        if (!aire && near(q.x, q.z).some(s => s.opaco && inSolid(s, q.x, q.z, .9))) continue; vistas++;      // a más de medio metro de la pared, como la cámara del juego
        camera.position.set(q.x, h + y, q.z); camera.lookAt(q.x + Math.cos(a) * 20, h + y - (aire ? 8 : 0), q.z + Math.sin(a) * 20); updateGfx(scene, camera, 12, 20, q.x, q.z, false); OCL.on = false; pinta(A); la += pinta(A); OCL.on = true; pinta(B); lb += pinta(B);
        let d = 0; for (let i = 0; i < A.length; i += 4) if (Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2]) > 24) d++; if (d > W * H * .0002) malas.push(e.name + ' ' + d); }
      o.push(['${cal}: ${N} vistas iguales', !malas.length, malas.slice(0, 4).join(', ')], ['${cal}: se dibuja bastante menos', lb < la * ('${cal}' === 'minima' ? .85 : .8), (la / ${N} | 0) + ' → ' + (lb / ${N} | 0) + ' llamadas']);
      camera.position.set(3000, 5, 0); renderer.render(scene, camera); o.push(['${cal}: en interiores no actúa', !OCL.activa && OCL.piezas.every(q => q.o.layers.mask === 1)]); return o; })()`);
    todos.push(...r); fallos.push(...errs); await b.close();
  }));
  for (const [t, ok, d] of todos) { if (!ok) mal++; console.log((ok ? 'OK ' : 'FALLA ') + t + (d ? ' · ' + d : '')); }
  console.log('ERR', JSON.stringify(fallos)); process.exit(mal || fallos.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
