/* Huella del juego con azar fijo: mundo, simulación e imágenes. Sirve para demostrar que un cambio interno no altera nada.
   node huella.js            compara esta versión con la etiqueta de referencia (por defecto estable-1; REF=<etiqueta> la cambia) */
'use strict';
const { chromium } = require('playwright'), { servir, ARGS, RAIZ, SALIDA } = require('../navegador'), fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process');
const REPO = path.resolve(__dirname, '../../..'), REF = process.env.REF || 'estable-1';
const FUERA = `(() => { let s = 12345; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; window.semilla = n => { s = n; }; let t = 1000; performance.now = () => t; Date.now = () => 1.7e12 + t; window.requestAnimationFrame = () => 0; window.setInterval = () => 0; })()`;
const MUNDO = `(() => { const h = () => { let a = 2166136261; return { n(v) { v = Math.round(v * 1000) | 0; for (let i = 0; i < 4; i++) { a ^= v & 255; a = Math.imul(a, 16777619); v >>= 8; } }, s(t) { for (const c of String(t)) { a ^= c.charCodeAt(0); a = Math.imul(a, 16777619); } }, v: () => (a >>> 0).toString(16) }; };
  const o = {}, g = h(); let nm = 0, nv = 0; scene.updateMatrixWorld(true); scene.traverse(m => { g.s(m.type); for (const e of m.matrixWorld.elements) g.n(e); if (m.geometry && m.geometry.attributes.position) { nm++; const p = m.geometry.attributes.position; nv += p.count; for (let i = 0; i < p.array.length; i += 7) g.n(p.array[i]); } if (m.material && m.material.color) g.s(m.material.color.getHexString()); });
  o.escena = [nm, nv, g.v()].join(' '); const q = h(); for (const s of solids) for (const k of Object.keys(s).sort()) if (typeof s[k] === 'number') q.n(s[k]); o.choques = solids.length + ' ' + q.v(); const l = h(); for (const p of places) { l.s(p.id); l.n(p.x); l.n(p.z); } o.lugares = places.length + ' ' + l.v(); return o; })()`;
const SIMULA = `(() => { const r = []; semilla(99); paused = false; const nota = n => r.push(n + ' P ' + [P.x, P.z, P.y, P.a].map(v => v.toFixed(3)) + ' coches ' + cars.length + ' ' + cars.reduce((a, c) => a + c.x * 3 + c.z, 0).toFixed(2) + ' gente ' + peds.length + ' ' + peds.reduce((a, c) => a + c.x * 3 + c.z, 0).toFixed(2) + ' polis ' + cops.length + ' ' + wanted + ' vida ' + S.hp.toFixed(1) + ' ' + S.money);
  const u = n => { for (let i = 0; i < n; i++) { update(1 / 30); if (i % 10 === 0) updateHud(1); } }; skipTalk(); u(150); nota('calle'); input.y = -1; u(150); input.y = 0; nota('andar');
  const c = spawnCar('sedan', P.x + 3, P.z, 1); enterCar(c); input.a = true; u(200); input.a = false; nota('coche'); crime(50); u(300); nota('policia'); if (P.car) exitCar(true); clearWanted(); S.hp = 100; P.dead = 0; explode(spawnCar('sedan', P.x + 25, P.z, 0)); u(90); nota('explosion'); hurt(17); u(5); nota('herido'); return r; })()`;
const FOTO = (x, y, z, a, b, c, h, dentro) => `(() => { paused = true; semilla(5); P.invul = 1; S.time = ${h}; ${dentro || ''} camera.fov = 60; camera.updateProjectionMatrix(); for (let i = 0; i < 2; i++) { camera.position.set(${x}, ${y}, ${z}); camera.lookAt(${a}, ${b}, ${c}); updateGfx(scene, camera, S.time, 1, ${x}, ${z}, false); renderer.render(scene, camera); } return renderer.domElement.toDataURL('image/png'); })()`;
const VISTAS = { sol: FOTO(8, 6, 14, -14, 3, -22, 12), granvia: FOTO(-60, 40, 10, 0, 0, -90, 18.8), noche: FOTO(120, 5, 30, 160, 3, 0, 23), alto: FOTO(0, 260, 200, 60, 0, 0, 10) };
async function mira(raiz, calidad) {
  const b = await chromium.launch({ args: ARGS }), p = await b.newPage({ viewport: { width: 480, height: 270 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(FUERA); await p.addInitScript(q => localStorage.setItem('puertoNeonGfx', q), calidad); await p.goto(await servir(raiz)); await p.waitForFunction('window.THREE&&typeof started!=="undefined"', null, { timeout: 60000 });
  const r = { mundo: await p.evaluate(MUNDO), fotos: {} }; await p.evaluate(`autoQ=false;begin(false);1`); for (const k in VISTAS) r.fotos[k] = await p.evaluate(VISTAS[k]); if (calidad === 'minima') r.sim = await p.evaluate(SIMULA); await b.close(); r.errs = errs; return r;
}
(async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'huella-')); fs.writeFileSync(tmp + '.tar', execFileSync('git', ['-C', REPO, 'archive', REF], { maxBuffer: 1 << 28 })); execFileSync('tar', ['-xf', tmp + '.tar', '-C', tmp]);
  let mal = 0; const di = (n, a, b) => { const ig = JSON.stringify(a) === JSON.stringify(b); if (!ig) mal++; console.log((ig ? 'OK    ' : 'FALLA ') + n + (ig ? '' : '\n   antes ' + a + '\n   ahora ' + b)); };
  for (const q of ['minima', 'alta']) { const [a, b] = await Promise.all([mira(tmp, q), mira(RAIZ, q)]);
    for (const k in a.mundo) di(q + ' ' + k, a.mundo[k], b.mundo[k]); if (a.sim) a.sim.forEach((l, i) => di('simulación ' + l.split(' ')[0], l, b.sim[i]));
    for (const k in a.fotos) { const ig = a.fotos[k] === b.fotos[k]; if (!ig) { mal++; for (const [n, r] of [['antes', a], ['ahora', b]]) fs.writeFileSync(path.join(SALIDA, `huella_${q}_${k}_${n}.png`), Buffer.from(r.fotos[k].split(',')[1], 'base64')); } console.log((ig ? 'OK    ' : 'FALLA ') + q + ' imagen ' + k); }
    if (b.errs.length) { mal++; console.log('FALLA errores', b.errs.slice(0, 4)); } }
  fs.rmSync(tmp, { recursive: true, force: true }); fs.rmSync(tmp + '.tar', { force: true }); console.log('ERR []'); process.exit(mal ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
