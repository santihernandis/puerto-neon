/* Suelos: calzada hundida, bordillos, vados, piezas por barrio, baches con hueco y que nada quede sin suelo. */
'use strict';
const { abrir } = require('../navegador');
(async () => {
  const { b, p, errs } = await abrir('minima', { width: 480, height: 270 }); let mal = 0;
  const r = await p.evaluate(`(() => { const o = [], di = (t, ok, d) => o.push([t, !!ok, d]), u = (n, f) => { for (let i = 0; i < n; i++) { if (f) f(i); update(1 / 30); } };
    paused = true; skipTalk(); OCL.on = false; descubre(); Q().cars = 0; Q().peds = 0; for (const c of [...cars]) removeCar(c); for (const q of peds) scene.remove(q.mesh); peds.length = 0; S.hp = 100; P.invul = 1e9;
    const calles = EDGES.filter(e => !e.ped && !e.quiet && e.len > 40), suelo = city.children.filter(g => /^suelo_/.test(g.name)), capa = n => suelo.find(g => g.name === 'suelo_' + n);
    di('hay ocho pavimentos y calcomanías', ['granito', 'loseta', 'losa', 'adoquin', 'espiga', 'botones', 'asfalto', 'bordillo', 'calco'].filter(n => capa(n)).length === 9, suelo.map(g => g.name.slice(6)).join(' '));
    { let bien = 0, n = 0; for (const e of calles) for (const s of [-1, 1]) { const m = e.len * .5, a = edgePt(e, m, s * (e.hw - 1.2)), c = edgePt(e, m, s * (e.hw + 1.2)); if (enVia(c.x, c.z)) continue; n++; const h = hundido(a.x, a.z), k = hundido(c.x, c.z); if (h > .11 && h < .15 && k === 0) bien++; } di('la calzada queda unos 12 cm por debajo de la acera', bien === n, bien + ' de ' + n); }
    { let bien = 0; for (const V of VADOS) { const f = o => { const q = edgePt(V.e, V.t + 1.5, V.s * (V.e.hw + o)); return hundido(q.x, q.z); }; if (f(.3) > .07 && f(1.9) < .01) bien++; } di('los pasos de peatones tienen vado', VADOS.length > 60 && bien / VADOS.length > .95, bien + ' de ' + VADOS.length); }
    // rayos hacia abajo: siempre hay suelo, y a la altura que pisa la gente
    { const ray = new THREE.Raycaster(), D = new THREE.Vector3(0, -1, 0), ms = suelo.filter(g => !/calco/.test(g.name)).flatMap(g => g.children); for (const m of ms) m.material.side = THREE.DoubleSide; let n = 0, sin = 0, peor = 0; const donde = [];
      for (const e of calles) for (const f of [.3, .62]) for (const l of [0, .55, 1.25]) { const q = edgePt(e, e.len * f, l === 1.25 ? e.hw + 1.4 : l * e.hw); if (l === 1.25 && enVia(q.x, q.z, .5) || l === 0 && e.med || BACHES.some(b => Math.hypot(b.x - q.x, b.z - q.z) < e.hw + 2)) continue; const h = alturaDe(q.x, q.z); ray.set(new THREE.Vector3(q.x, h + 1.2, q.z), D); ray.far = 3; const c = ray.intersectObjects(ms.filter(m => m.geometry.boundingBox || (m.geometry.computeBoundingBox(), 1)).filter(m => m.geometry.boundingBox.min.x < q.x && m.geometry.boundingBox.max.x > q.x && m.geometry.boundingBox.min.z < q.z && m.geometry.boundingBox.max.z > q.z)); n++; if (!c.length) { sin++; donde.push(e.name); } else peor = Math.max(peor, Math.abs(c[0].point.y - h)); }
      di('no hay agujeros en el suelo', sin === 0, sin + ' de ' + n + ' ' + donde.slice(0, 3)); di('se pisa donde se ve', peor < .05, 'diferencia máxima ' + (peor * 100).toFixed(1) + ' cm'); }
    di('los socavones son huecos de verdad', PISADO.length && HOYOS.length > 40, HOYOS.length + ' socavones');
    // a pie: subir y bajar el bordillo sin tropezar
    { const e = calles.find(q => q.name === 'Calle de Alcalá') || calles[0], q = edgePt(e, e.len * .45, e.hw - 1.5), d = edgePt(e, e.len * .45, e.hw + 1.3); P.car = null; P.x = q.x; P.z = q.z; P.y = 0; P.a = camYaw = Math.atan2(d.x - q.x, d.z - q.z); const h0 = hundido(P.x, P.z); u(30, () => { input.y = -1; }); input.y = 0; di('se sube a la acera andando', h0 > .1 && hundido(P.x, P.z) === 0 && P.y === 0 && S.hp > 90, 'de ' + h0.toFixed(2) + ' a ' + hundido(P.x, P.z)); }
    // en coche: subir el bordillo se nota en la suspensión
    { const e = calles.find(q => q.name === 'Calle de Alcalá') || calles[0], q = edgePt(e, e.len * .45, 0), d = edgePt(e, e.len * .45, 5), c = spawnCar('sedan', q.x, q.z, Math.atan2(d.x - q.x, d.z - q.z)); P.x = q.x + 2; P.z = q.z; enterCar(c); u(5); c.v = 7; let m = 0; for (let i = 0; i < 40 && hundido(c.x, c.z) > 0; i++) { c.v = 7; update(1 / 30); } for (let i = 0; i < 8; i++) { update(1 / 30); m = Math.max(m, Math.abs(c.sy)); } di('el coche bota al subir el bordillo', m > .004 && isFinite(c.x), (m * 100).toFixed(1) + ' cm'); }
    return o; })()`);
  for (const [t, ok, d] of r) { if (!ok) mal++; console.log((ok ? 'OK ' : 'FALLA ') + t + (d ? ' · ' + d : '')); }
  console.log('ERR', JSON.stringify(errs)); await b.close(); process.exit(mal || errs.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
