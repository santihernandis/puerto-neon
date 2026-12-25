/* Graba planos del juego fotograma a fotograma, con el reloj controlado: sale fluido aunque el ordenador vaya lento.
   node grabar.js <carpeta> <calidad> <cada cuántos fotogramas guardar> plano plano…   ANCHO=1280 ALTO=720 */
'use strict';
const fs = require('fs'), path = require('path'), { abrir } = require('../pruebas/navegador'), { PLANOS, AYUDAS, ESTILO } = require('./guion');
const [,, dir, cal, cada, ...ids] = process.argv, FPS = 30, W = +(process.env.ANCHO || 1280), H = +(process.env.ALTO || 720);
(async () => {
  fs.mkdirSync(dir, { recursive: true });
  const { b, p, errs } = await abrir(cal, { width: W, height: H });
  await p.addStyleTag({ content: ESTILO });
  await p.evaluate(AYUDAS);
  for (const id of ids) {
    const pl = PLANOS[id], n = Math.round(pl.dura * FPS), t0 = Date.now(); if (!pl) throw new Error('no existe ' + id);
    await p.evaluate(`VID.empieza(${JSON.stringify({ hud: !!pl.hud })}); (() => { ${pl.antes || ''} })(); VID.cam = (t, u) => { ${pl.camara || 'return null'} }; VID.cada = (t, u, f) => { ${pl.cada || ''} };`);
    for (let f = 0; f < n; f++) {
      const ver = f % cada === 0; await p.evaluate(`VID.paso(${f}, ${n}, ${ver})`);
      if (ver) await p.screenshot({ path: path.join(dir, `${id}_${String(f / cada).padStart(4, '0')}.jpg`), type: 'jpeg', quality: 93 });
    }
    fs.writeFileSync(path.join(dir, id + '.json'), JSON.stringify(await p.evaluate('VID.son')));
    console.log(id, n, 'fotogramas', ((Date.now() - t0) / 1000).toFixed(0) + ' s', [...new Set(errs)].slice(0, 2).join(' | ')); errs.length = 0;
  }
  await b.close();
})().catch(e => { console.log('ERROR', e.message.slice(0, 600)); process.exit(1); });
