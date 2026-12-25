/* Huella del juego con azar fijo: mundo, simulación e imágenes. Sirve para demostrar que un cambio interno no altera nada.
   node huella.js            compara esta versión con la de referencia (por defecto bd3fc36, la última antes del Retiro; REF=<commit o rama> la cambia) */
'use strict';
const { chromium } = require('playwright'), { servir, ARGS, RAIZ, SALIDA } = require('../navegador'), fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process');
const REPO = path.resolve(__dirname, '../../..'), REF = process.env.REF || 'bd3fc36';
const FUERA = `(() => { let s = 12345; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; window.semilla = n => { s = n; }; let t = 1000; performance.now = () => t; Date.now = () => 1.7e12 + t; window.requestAnimationFrame = () => 0; window.setInterval = () => 0; })()`;
// el Retiro se está rehaciendo a propósito: lo que cae dentro no cuenta; fuera, los vértices deben ser los mismos
const ZONA = process.env.ZONA === '' ? null : [299.5, 388.5, -84.5, 202.5];
// monumentos con modelo nuevo: cambia lo que se ve, pero sus choques sí se comparan
const MONUMENTOS = [[224, 262, -61, -26], [197.5, 212.5, -77.5, -62.5], [282, 298, -103, -87], [-38, -2, 12, 30], [-21, -15, -16, -12], [17, 23, -18.5, -13.5], [-9, 17, -141, -117], [-87, -61, -99, -70], [74.5, 91.5, -74, -57], [-300, -231, -61, 82], [-231, -214.2, -53, 81.8]];
// casas retiradas y estatuas nuevas delante del palacio: aquí los choques cambian a propósito
const PLAZA_R = [[-231, -214, -53, 82], [-253, -234, 12.1, 45.9]];
const MUNDO = `(() => { const Z = ${JSON.stringify(ZONA)}, en = (x, z, q) => x > q[0] && x < q[1] && z > q[2] && z < q[3], parque = (x, z) => Z && en(x, z, Z), dentro = (x, z) => Z && (en(x, z, Z) || ${JSON.stringify(MONUMENTOS)}.some(q => en(x, z, q))), mez = (a, v) => { v = Math.round(v * 1000) | 0; for (let i = 0; i < 4; i++) { a = Math.imul(a ^ (v & 255), 16777619); v >>= 8; } return a; }, txt = (a, t) => { for (const c of String(t)) a = Math.imul(a ^ c.charCodeAt(0), 16777619); return a; };
  const o = {}; let nm = 0, nv = 0, suma = 0; scene.updateMatrixWorld(true); const v3 = new THREE.Vector3(), vistos = new Set();
  scene.traverse(m => { const g = m.geometry && m.geometry.attributes.position; if (!g) return; const e = m.matrixWorld.elements, suelta = e[12] || e[14]; if (suelta && dentro(e[12], e[14])) return; let h = txt(2166136261, m.type); if (m.material && m.material.color) h = txt(h, m.material.color.getHexString()); let n = 0;
    for (let i = 0; i < g.count; i++) { v3.fromBufferAttribute(g, i).applyMatrix4(m.matrixWorld); if (dentro(v3.x, v3.z)) continue; const k = mez(mez(mez(h, v3.x), v3.y), v3.z); n++; if (!vistos.has(k)) { vistos.add(k); suma = (suma + (k >>> 0)) % 4294967291; } } if (n) nm++; });
  o.escena = [nm, vistos.size, suma].join(' '); let q = 2166136261, ns = 0; for (const s of solids) { if (parque((s.x0 + s.x1) / 2, (s.z0 + s.z1) / 2) || ${JSON.stringify(PLAZA_R)}.some(q => en((s.x0 + s.x1) / 2, (s.z0 + s.z1) / 2, q))) continue; ns++; for (const k of Object.keys(s).sort()) if (typeof s[k] === 'number') q = mez(q, s[k]); } o.choques = ns + ' ' + q; let l = 2166136261; for (const p of places) l = mez(mez(txt(l, p.id), p.x), p.z); o.lugares = places.length + ' ' + l; return o; })()`;
const SIMULA = `(() => { const r = []; semilla(99); paused = false; const nota = n => r.push(n + ' P ' + [P.x, P.z, P.y, P.a].map(v => v.toFixed(3)) + ' coches ' + cars.length + ' ' + cars.reduce((a, c) => a + c.x * 3 + c.z, 0).toFixed(2) + ' gente ' + peds.length + ' ' + peds.reduce((a, c) => a + c.x * 3 + c.z, 0).toFixed(2) + ' polis ' + cops.length + ' ' + wanted + ' vida ' + S.hp.toFixed(1) + ' ' + S.money);
  const u = n => { for (let i = 0; i < n; i++) { update(1 / 30); if (i % 10 === 0) updateHud(1); } }; skipTalk(); u(150); nota('calle'); input.y = -1; u(150); input.y = 0; nota('andar');
  const c = spawnCar('sedan', P.x + 3, P.z, 1); enterCar(c); input.a = true; u(200); input.a = false; nota('coche'); crime(50); u(300); nota('policia'); if (P.car) exitCar(true); clearWanted(); S.hp = 100; P.dead = 0; explode(spawnCar('sedan', P.x + 25, P.z, 0)); u(90); nota('explosion'); hurt(17); u(5); nota('herido'); return r; })()`;
const FOTO = (x, y, z, a, b, c, h, dentro) => `(() => { paused = true; semilla(5); P.invul = 1; S.time = ${h}; ${dentro || ''} camera.fov = 60; camera.updateProjectionMatrix(); for (let i = 0; i < 2; i++) { camera.position.set(${x}, ${y}, ${z}); camera.lookAt(${a}, ${b}, ${c}); updateGfx(scene, camera, S.time, 1, ${x}, ${z}, false); renderer.render(scene, camera); } return renderer.domElement.toDataURL('image/png'); })()`;
const VISTAS = { sol: FOTO(26, 6, -4, 75, 4, -25, 12), malasana: FOTO(-40, 40, -165, -40, 0, -260, 18.8), noche: FOTO(120, 5, 30, 160, 3, 0, 23), alto: FOTO(20, 170, 262, 20, 0, 190, 10) };
async function mira(raiz, calidad) {
  const b = await chromium.launch({ args: ARGS }), p = await b.newPage({ viewport: { width: 480, height: 270 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(FUERA); await p.addInitScript(q => localStorage.setItem('puertoNeonGfx', q), calidad); // three.js gasta azar con cada objeto que crea: sin esto, añadir un banco cambiaría el tráfico de toda la ciudad
  await p.route('**/three.min.js*', async r => { const q = await r.fetch(); r.fulfill({ response: q, body: (await q.text()).replace(/4294967295\*Math\.random\(\)/g, '4294967295*.5') }); });
  await p.goto(await servir(raiz)); await p.waitForFunction('window.THREE&&typeof started!=="undefined"', null, { timeout: 60000 });
  const r = { mundo: await p.evaluate(MUNDO), fotos: {} }; await p.evaluate(`autoQ=false;begin(false);1`); for (const k in VISTAS) r.fotos[k] = await p.evaluate(VISTAS[k]); if (calidad === 'minima') r.sim = await p.evaluate(SIMULA); await b.close(); r.errs = errs; return r;
}
// proporción de píxeles que cambian de forma visible: el suelo recortado del estanque deja alguno suelto en los bordes
async function distintos(a, b) {
  const n = await chromium.launch(), p = await n.newPage(), r = await p.evaluate(async ([a, b]) => { const px = async u => { const i = new Image(); i.src = u; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); return g.getImageData(0, 0, c.width, c.height).data; }; const x = await px(a), y = await px(b); let d = 0; for (let i = 0; i < x.length; i += 4) if (Math.abs(x[i] - y[i]) + Math.abs(x[i + 1] - y[i + 1]) + Math.abs(x[i + 2] - y[i + 2]) > 24) d++; return d / (x.length / 4); }, [a, b]); await n.close(); return r;
}
(async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'huella-')); fs.writeFileSync(tmp + '.tar', execFileSync('git', ['-C', REPO, 'archive', REF], { maxBuffer: 1 << 28 })); execFileSync('tar', ['-xf', tmp + '.tar', '-C', tmp]);
  let mal = 0; const di = (n, a, b) => { const ig = JSON.stringify(a) === JSON.stringify(b); if (!ig) mal++; console.log((ig ? 'OK    ' : 'FALLA ') + n + (ig ? '' : '\n   antes ' + a + '\n   ahora ' + b)); };
  for (const q of ['minima', 'alta']) { const [a, b] = await Promise.all([mira(tmp, q), mira(RAIZ, q)]);
    for (const k in a.mundo) if (ZONA && k === 'escena') console.log('nota  ' + q + ' escena fuera del Retiro y de los monumentos nuevos (piezas, vértices, suma): ' + a.mundo[k] + ' → ' + b.mundo[k]); else di(q + ' ' + k, a.mundo[k], b.mundo[k]); if (a.sim) a.sim.forEach((l, i) => di('simulación ' + l.split(' ')[0], l, b.sim[i]));
    for (const k in a.fotos) { const dif = a.fotos[k] === b.fotos[k] ? 0 : await distintos(a.fotos[k], b.fotos[k]), ig = ZONA ? dif < .003 : !dif; if (!ig) { mal++; for (const [n, r] of [['antes', a], ['ahora', b]]) fs.writeFileSync(path.join(SALIDA, `huella_${q}_${k}_${n}.png`), Buffer.from(r.fotos[k].split(',')[1], 'base64')); } console.log((ig ? 'OK    ' : 'FALLA ') + q + ' imagen ' + k + (dif ? ' (' + (dif * 100).toFixed(3) + ' % de píxeles distintos)' : '')); }
    if (b.errs.length) { mal++; console.log('FALLA errores', b.errs.slice(0, 4)); } }
  fs.rmSync(tmp, { recursive: true, force: true }); fs.rmSync(tmp + '.tar', { force: true }); console.log('ERR []'); process.exit(mal ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
