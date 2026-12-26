/* Abre el juego en un navegador sin pantalla. JUEGO=<carpeta> elige qué versión se prueba (por defecto, esta). */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const RAIZ = path.resolve(process.env.JUEGO || path.join(__dirname, '../..')), SALIDA = path.join(__dirname, 'salida');
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg' };
// los módulos no comparten sus nombres; las pruebas sí los necesitan, así que este servidor los asoma a window (el juego publicado, no)
const asomado = new Map();
function asoma(f) {
  const t = fs.readFileSync(f, 'utf8'); if (!/^(import|export) \{/m.test(t) && !/^src/.test(path.relative(RAIZ, f))) return t; if (asomado.has(t)) return asomado.get(t);
  const amb = require('eslint-scope').analyze(require('acorn').parse(t, { ecmaVersion: 2022, ranges: true, sourceType: 'module' }), { ecmaVersion: 2022, sourceType: 'module' }).globalScope.childScopes[0];
  const l = amb.variables.filter(v => v.defs[0] && v.defs[0].type !== 'ImportBinding').map(v => `Object.defineProperty(window, '${v.name}', { configurable: true, get: () => ${v.name}, set: v_ => { ${v.name} = v_; } });`);
  const r = t + '\n' + l.join('\n') + '\n'; asomado.set(t, r); return r;
}
const ARGS = ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'];
// servidor local mínimo: los módulos no se pueden cargar desde file://
function servir(raiz = RAIZ, tal_cual) {
  return new Promise(ok => { const s = http.createServer((q, r) => {
    let f = path.join(raiz, path.normalize(decodeURIComponent(q.url.split('?')[0]))); if (!f.startsWith(raiz)) { r.writeHead(403); return r.end(); }
    if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
    if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': TIPOS[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }); if (!tal_cual && /[\\/]src[\\/].*\.js$/.test(f) && /type="module"/.test(fs.readFileSync(path.join(raiz, 'index.html'), 'utf8'))) return r.end(asoma(f)); fs.createReadStream(f).pipe(r);
  }).listen(0, '127.0.0.1', () => { s.unref(); ok('http://127.0.0.1:' + s.address().port + '/'); }); });
}
const abrir = async (calidad, vp, sinEmpezar) => {
  const b = await chromium.launch({ args: ARGS }), url = await servir(), p = await b.newPage({ viewport: vp || { width: 640, height: 340 }, deviceScaleFactor: 1 }), errs = [];
  p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n').slice(1, 4).join(' ')));
  p.on('console', m => { if (m.type() === 'error' && !/favicon/.test(m.location().url)) errs.push(m.text().slice(0, 400)); });
  await p.addInitScript(([q, cada]) => { localStorage.setItem('puertoNeonGfx', q); window.DIBUJA_CADA = cada; }, [calidad, Number(process.env.DIBUJA_CADA ?? 2)]);
  await p.goto(url); await p.waitForFunction('document.readyState==="complete"&&window.THREE&&typeof started!=="undefined"', null, { timeout: 60000 });
  if (!sinEmpezar) { await p.evaluate(`autoQ=false;$('play').click()`); await p.waitForTimeout(700); await p.evaluate(`$('dlg').classList.contains('on')&&skipTalk()`); }
  return { b, p, errs, url };
};
fs.mkdirSync(SALIDA, { recursive: true });
module.exports = { abrir, servir, ARGS, RAIZ, SALIDA };
