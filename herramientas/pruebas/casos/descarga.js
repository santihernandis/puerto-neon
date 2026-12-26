/* Lo que no se ve durante 10 s se descarga: vehículos abandonados y gente; lo que tiene sitio fijo vuelve, y nunca desaparece nada a la vista. */
'use strict';
const { abrir } = require('../navegador');
(async () => {
  let mal = 0; const di = (ok, t) => { if (!ok) mal++; console.log((ok ? 'OK    ' : 'MAL   ') + t); };
  const { b, p, errs } = await abrir('minima', { width: 480, height: 270 });
  const r = await p.evaluate(`(() => { paused = true; const o = {}, vistos = []; const pasa = s => { for (let i = 0; i < s * 30; i++) { P.invul = 9; S.hp = 100; const antes = cars.filter(c => c !== P.car && !c.ai && !c.aparcado && !c.driver && !c.chase && dist(c, P) > 8 && dist(c, P) < alcance() && enPantalla(c.x, c.z)); paused = false; update(1 / 30); paused = true; for (const c of antes) if (!cars.includes(c)) vistos.push(c.type); } };
    const van = () => FIJOS_V.filter(f => f.c && cars.includes(f.c)).length; o.n0 = cars.length; o.f = FIJOS_V.length; pasa(14); o.n1 = cars.length; o.v1 = van();
    const h = spawnCar('heli', P.x + 4, P.z + 4, 0); h.used = true; h.driver = 'player'; P.car = h; pasa(1); exitCar(true); pasa(12); o.cerca = cars.includes(h); P.x += 140; P.z += 20; pasa(16); o.espera = cars.includes(h); P.dead = 1.5; pasa(1); P.dead = 0; P.x += 200; pasa(14); o.muerto = cars.includes(h);
    const d = spawnCar('sedan', P.x + 90, P.z, 0); mission = { d: { text: () => '', update() {}, name: 'x' }, car: d }; d.keep = true; P.x -= 250; pasa(14); o.mision = cars.includes(d); o.caza = cars.some(c => c.type === 'caza') && cars.some(c => c.type === 'tanque'); mission = null; pasa(14); o.acabada = cars.includes(d);
    const f = FIJOS_V.find(q => q.type === 'caza'); P.x = f.x + 60; P.z = f.z; pasa(2); o.base = !!(f.c && cars.includes(f.c)); o.vistos = vistos; return o; })()`);
  di(r.v1 < r.f / 2 && r.n1 < r.n0 * .7, `a los 14 s, de ${r.n0} vehículos quedan ${r.n1} (fijos, ${r.v1} de ${r.f})`); di(r.cerca && r.espera, 'el vehículo que acabas de dejar te espera'); di(!r.muerto, 'si mueres, el helicóptero abandonado se descarga'); di(r.mision && r.caza, 'lo que usa una misión no se descarga'); di(!r.acabada, 'al acabar la misión, sí'); di(r.base, 'al acercarte a la base, sus aviones están en su sitio'); di(!r.vistos.length, 'nada desaparece a la vista ' + r.vistos.join(' '));
  console.log('ERR', JSON.stringify(errs.slice(0, 3))); await b.close(); process.exit(mal || errs.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
