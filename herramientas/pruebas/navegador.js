/* Abre el juego en un navegador sin pantalla. JUEGO=<carpeta> elige qué versión se prueba (por defecto, esta). */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const RAIZ = path.resolve(process.env.JUEGO || path.join(__dirname, '../..')), SALIDA = path.join(__dirname, 'salida');
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' };
const ARGS = ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
// servidor local mínimo: los módulos no se pueden cargar desde file://
function servir(raiz = RAIZ) {
  return new Promise(ok => { const s = http.createServer((q, r) => {
    let f = path.join(raiz, path.normalize(decodeURIComponent(q.url.split('?')[0]))); if (!f.startsWith(raiz)) { r.writeHead(403); return r.end(); }
    if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
    if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': TIPOS[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }); fs.createReadStream(f).pipe(r);
  }).listen(0, '127.0.0.1', () => { s.unref(); ok('http://127.0.0.1:' + s.address().port + '/'); }); });
}
const abrir = async (calidad, vp, sinEmpezar) => {
  const b = await chromium.launch({ args: ARGS }), url = await servir(), p = await b.newPage({ viewport: vp || { width: 640, height: 340 }, deviceScaleFactor: 1 }), errs = [];
  p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n').slice(1, 4).join(' ')));
  p.on('console', m => { if (m.type() === 'error' && !/favicon/.test(m.location().url)) errs.push(m.text().slice(0, 400)); });
  await p.addInitScript(q => localStorage.setItem('puertoNeonGfx', q), calidad);
  await p.goto(url); await p.waitForFunction('window.THREE&&typeof started!=="undefined"', null, { timeout: 60000 });
  if (!sinEmpezar) { await p.evaluate(`autoQ=false;$('play').click()`); await p.waitForTimeout(700); await p.evaluate(`$('dlg').classList.contains('on')&&skipTalk()`); }
  return { b, p, errs, url };
};
fs.mkdirSync(SALIDA, { recursive: true });
module.exports = { abrir, servir, ARGS, RAIZ, SALIDA };
