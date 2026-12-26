/* Personas: la ropa va bien cosida, el pelo largo cuelga y se retrasa al correr, los pies pisan sin hundirse ni patinar y nadie cuesta más de lo previsto. */
'use strict';
const { abrir } = require('../navegador');
const TOPE = { alta: 12500, minima: 3600 };      // vértices de cuerpo y ropa por persona
(async () => {
  let mal = 0; const di = (ok, t) => { if (!ok) mal++; console.log((ok ? 'OK    ' : 'MAL   ') + t); };
  await Promise.all(Object.keys(TOPE).map(async q => {
    const { b, p, errs } = await abrir(q, { width: 480, height: 270 }, true);
    const r = await p.evaluate(`(() => { const r = { mal: 0, max: 0, faldas: 0, faldaH: 0, abierta: 0, mallas: 0, largo: 0, tipos: new Set() }, ids = Object.keys(LOOKS);
      for (const id of ids) { const f = LOOKS[id], an = /^v\\d+$/.test(id), m = makePerson('#7799aa', '#334455', null, an ? { v: +id.slice(1) } : { id }), u = m.userData, G = u.piel.geometry, A = G.attributes, n = A.position.count, W = A.skinWeight.array, I = A.skinIndex.array; r.max = Math.max(r.max, n); let k = 0; m.traverse(o => { if (o.isMesh) k++; }); r.mallas = Math.max(r.mallas, k);
        for (let i = 0; i < n; i++) { let s = 0; for (let j = 0; j < 4; j++) { s += W[i * 4 + j]; if (I[i * 4 + j] > 13) r.mal++; } if (s !== 255) r.mal++; } for (const v of A.position.array) if (!isFinite(v) || Math.abs(v) > 2.2) r.mal++; for (const i of G.index.array) if (i >= n) r.mal++;
        if (u.melena) { let y = 9; for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) if (I[i * 4 + j] === 13 && W[i * 4 + j] > 100) y = Math.min(y, A.position.getY(i)); r.largo++; if (y > 1.66) r.mal++; } }
      r.igual = makePerson('#123456', '#334455', null, { v: 1 }).userData.piel.geometry === makePerson('#123456', '#334455', null, { v: 1 }).userData.piel.geometry;
      // el paso: altura de cada suela, patinazo del pie apoyado y rodilla que se dobla en el aire
      const suela = (m, k) => { m.updateMatrixWorld(true); const g = m.userData['pie' + k], P = [[0, -.09, -.075], [0, -.09, .15]].map(v => g.localToWorld(new THREE.Vector3(...v))); return { y: Math.min(P[0].y, P[1].y), z: P[P[0].y < P[1].y ? 0 : 1].z, c: g.localToWorld(new THREE.Vector3(0, -.09, .04)).z }; };
      for (const [n, v] of [['anda', 1.4], ['corre', 7]]) { const m = makePerson('#7799aa', '#334455', null, { v: 0 }), u = m.userData; let alto = -9, bajo = 9, pat = 0, np = 0, kA = 0, kT = 0, az = null; m.position.set(0, 0, 0); const o = { quieto: true };
        for (let i = 0; i < 240; i++) { m.position.z = i * v / 60; animatePerson(m, 5 + i / 60, v, false); remata(m, 1 / 60, o, false); if (i < 60) continue; const a = suela(m, 'L'), b = suela(m, 'R'), y = Math.min(a.y, b.y); alto = Math.max(alto, y); bajo = Math.min(bajo, y); if (az !== null) { const d = (a.c - az) * 60; if (a.y < .012 && a.y <= b.y) { pat += Math.abs(d); np++; kT = Math.max(kT, u.kneeL.rotation.x); } else if (d > v) kA = Math.max(kA, u.kneeL.rotation.x); } az = a.c; } r[n] = { alto, bajo, pat: pat / Math.max(1, np), kA, kT }; }
      { const m = makePerson('#7799aa', '#334455', null, { v: 1 }), u = m.userData, o = { quieto: true }; for (let i = 0; i < 90; i++) { animatePerson(m, 5 + i / 60, 0, false); remata(m, 1 / 60, o, false); } r.pq = u.melena.rotation.x; for (let i = 0; i < 90; i++) { m.position.z += 7 / 60; animatePerson(m, 6.5 + i / 60, 7, false); remata(m, 1 / 60, o, false); } r.pc = u.melena.rotation.x; let mv = 0, a0 = null; for (let i = 0; i < 400; i++) { animatePerson(m, 9 + i / 20, 0, false); const l = u.pelvis.position.x; if (a0 !== null) mv = Math.max(mv, Math.abs(l - a0)); else a0 = l; } r.peso = mv; }
      return r; })()`);
    di(!r.mal, `${q}: todas las prendas bien cosidas (${r.mal} fallos)`); di(r.max < TOPE[q], `${q}: como mucho ${r.max} vértices por persona (tope ${TOPE[q]})`); di(r.mallas === 2, `${q}: cada persona se dibuja en ${r.mallas} piezas`); di(r.largo >= 4, `${q}: ${r.largo} personas con pelo largo, por debajo del cuello`); di(r.igual, `${q}: la misma ropa comparte malla`);
    di(r.anda.bajo > -.03 && r.anda.alto < .03, `${q}: al andar siempre hay un pie en el suelo (${(r.anda.bajo * 100).toFixed(1)} a ${(r.anda.alto * 100).toFixed(1)} cm)`); di(r.anda.pat < .55, `${q}: el pie apoyado apenas patina (${r.anda.pat.toFixed(2)} m/s a 1,4)`); di(r.anda.kA > .5 && r.anda.kA > r.anda.kT * 1.5, `${q}: la rodilla se dobla en el aire (${r.anda.kA.toFixed(2)}) y no apoyada (${r.anda.kT.toFixed(2)})`);
    di(r.corre.bajo > -.06 && r.corre.kA > 1, `${q}: al correr recoge la pierna (${r.corre.kA.toFixed(2)}) sin hundirse (${(r.corre.bajo * 100).toFixed(1)} cm)`); di(r.pc > r.pq + .15 && r.peso > .02, `${q}: la melena se queda atrás al correr (${r.pq.toFixed(2)} → ${r.pc.toFixed(2)}) y parado cambia el peso de pierna`);
    if (errs.length) di(false, 'errores ' + errs.slice(0, 3)); await b.close();
  }));
  console.log('ERR []'); process.exit(mal ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
