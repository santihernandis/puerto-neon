/* Memoria: lo que queda vivo después de cargar no puede volver a crecer sin que nadie se entere, y las mallas fijas van compactadas. */
'use strict';
const { abrir } = require('../navegador');
const TOPE = { alta: 470, minima: 200 };      // MB vivos en la portada; hoy, unos 370 y 150
(async () => {
  let mal = 0; const di = (ok, t) => { if (!ok) mal++; console.log((ok ? 'OK    ' : 'MAL   ') + t); };
  await Promise.all(Object.keys(TOPE).map(async q => {
    const { b, p, errs } = await abrir(q, { width: 480, height: 270 }, true), s = await p.context().newCDPSession(p);
    await s.send('HeapProfiler.collectGarbage'); await s.send('HeapProfiler.collectGarbage'); const h = await s.send('Runtime.getHeapUsage'), mb = Math.round((h.usedSize + h.backingStorageSize) / 1e6);
    di(mb < TOPE[q], `${q}: ${mb} MB vivos tras cargar (tope ${TOPE[q]})`);
    const r = await p.evaluate(`(() => { const g = new Set(), r = { v: 0, c: 0, mal: 0, normal: 0, gente: 0 }; city.traverse(o => { const G = o.geometry; if (!G || g.has(G)) return; g.add(G); const A = G.attributes, n = A.position.count; if (!A.normal || !A.color) return; r.v += n; if (!A.normal.isInterleavedBufferAttribute) return; r.c += n;
      if (A.color.count !== n || A.normal.count !== n || A.uv.count !== n || A.color.data.stride * A.color.data.array.BYTES_PER_ELEMENT % 4) r.mal++; const I = G.index.array; for (let i = 0; i < I.length; i += 97) if (I[i] >= n) r.mal++; const N = A.normal.data.array, k = N instanceof Int8Array ? 127 : 32767; for (let i = 0; i < n; i += 53) { const l = Math.hypot(N[i * 4], N[i * 4 + 1], N[i * 4 + 2]) / k; if (l > .01 && l < .5 || l > 1.01) r.normal++; } });
      const m = makePerson('#335577', '#222222'); m.traverse(o => { if (o.geometry && o.geometry.attributes.normal && o.geometry.attributes.normal.isInterleavedBufferAttribute) r.gente++; }); return r; })()`);
    di(r.c / r.v > .85, `${q}: ${Math.round(r.c / r.v * 100)} % de los vértices de la ciudad, compactados`); di(!r.mal, `${q}: índices y alineación correctos`); di(!r.normal, `${q}: las normales conservan su longitud (${r.normal} raras)`); di(!r.gente, `${q}: la gente no se toca`);
    if (errs.length) di(false, 'errores ' + errs.slice(0, 3)); await b.close();
  }));
  console.log('ERR []'); process.exit(mal ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
