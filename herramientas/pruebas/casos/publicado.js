/* El juego tal como lo recibe el móvil, sin los nombres que asoma el servidor de pruebas: arranca, enlaces directos, móviles antiguos y descargas. */
(async () => {
  const { chromium, devices } = require('playwright'), { servir, ARGS } = require('../navegador'), b = await chromium.launch({ args: ARGS }), url = await servir(undefined, true), err = [];
  await Promise.all([['portada', '#play', ''], ['móvil sin mapa de módulos', '#play', '?viejo'], ['enlace a una misión', '#playTest', '#mision-3'], ['enlace al metro', '#playTest', '#metro-1'], ['enlace a una situación', '#playTest', '#vida-trono']].map(async ([n, bt, h]) => {
    const c = await b.newContext({ ...devices['Pixel 7 landscape'] }), p = await c.newPage(), pide = [], mal = []; p.setDefaultTimeout(60000); p.on('pageerror', e => mal.push(e.message)); p.on('request', r => pide.push(r.url())); p.on('response', r => { if (r.status() > 399 && !/favicon/.test(r.url())) mal.push(r.status() + ' ' + r.url()); });
    if (h === '?viejo') await p.route('**/?viejo', async r => { const q = await r.fetch(); r.fulfill({ response: q, body: (await q.text()).replace('type="importmap"', 'type="nada"').replace("supports('importmap')", "supports('nada')") }); });
    await p.addInitScript(() => localStorage.setItem('puertoNeonGfx', 'minima')); await p.goto(url + h); const ruta = !h.startsWith('#') || await p.waitForFunction(() => /PROBAR: /.test(document.querySelector('#playTest').textContent), null, { timeout: 60000 }).then(() => true, () => false);
    await p.locator(bt).tap(); const juega = await p.waitForFunction(() => document.querySelector('#hud').style.display === 'block' && !document.querySelector('#title').classList.contains('on'), null, { timeout: 60000 }).then(() => true, () => false);
    const src = pide.filter(u => /\/src\//.test(u)), doble = src.length !== new Set(src.map(u => u.split('?')[0])).size, asomado = await p.evaluate('typeof S !== "undefined"');
    console.log((ruta && juega && !doble && !asomado && !mal.length ? 'OK ' : 'MAL ') + n, JSON.stringify({ ruta, juega, archivos: src.length, doble, asomado, mal })); err.push(...mal); await c.close();
  })); console.log('ERR', err); await b.close();
})();
