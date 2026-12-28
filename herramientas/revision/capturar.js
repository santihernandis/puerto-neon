/* Genera revision.html: una web de un solo archivo para comprobar un cambio (antes y después).
   Uso: node herramientas/revision/capturar.js [antes=HEAD~1] [después=actual] [--cambio=nombre] [--salida=archivo]
   «actual» es la carpeta de trabajo tal como está. El nombre elige herramientas/revision/cambios/<nombre>.js */
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '../..'), args = process.argv.slice(2), opt = {}; const pos = args.filter(a => { const m = /^--(\w+)=(.*)$/.exec(a); if (m) opt[m[1]] = m[2]; return !m; });
const git = (...a) => execFileSync('git', ['-C', ROOT, ...a], { encoding: 'utf8', maxBuffer: 1 << 28 }).trim();
const before = pos[0] || 'HEAD~1', after = pos[1] || 'actual', dir = path.join(__dirname, 'cambios');
const name = opt.cambio || fs.readdirSync(dir).filter(f => f.endsWith('.js')).sort().pop().replace(/\.js$/, ''), plan = require(path.join(dir, name + '.js'));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'revision-'));
// copia de una versión en una carpeta aparte, sin tocar la de trabajo
function checkout(ref, d) { if (ref === 'actual') return ROOT; const out = path.join(tmp, d); fs.mkdirSync(out); fs.writeFileSync(path.join(tmp, d + '.tar'), execFileSync('git', ['-C', ROOT, 'archive', ref], { maxBuffer: 1 << 28 })); execFileSync('tar', ['-xf', path.join(tmp, d + '.tar'), '-C', out]); return out; }

// lista de todas las revisiones guardadas
function indice(d) { const l = fs.readdirSync(d).filter(f => /^\d{4}-.*\.html$/.test(f)).sort().reverse().map(f => { const c = path.join(dir, f.replace(/html$/, 'js')); return `<li><a href="${f}">${fs.existsSync(c) ? require(c).titulo : f}</a> <small>${f.slice(0, 10)}</small></li>`; }); fs.writeFileSync(path.join(d, 'todas.html'), '<!DOCTYPE html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Revisiones</title><style>body{font:18px/1.9 system-ui;max-width:640px;margin:32px auto;padding:0 20px;background:#14121f;color:#eee}a{color:#ffd166}small{opacity:.6}</style><h1>Revisiones</h1><ul>' + l.join('') + '</ul></html>'); }

async function open(browser, folder, sc) {
  const p = await browser.newPage({ viewport: { width: sc.w || 1120, height: sc.h || 630 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
  // mismo azar en las dos versiones para que solo cambie lo que se ha modificado
  await p.addInitScript(q => { localStorage.setItem('puertoNeonGfx', q); let s = 12345; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; window.semilla = n => { s = n; }; }, sc.calidad || 'alta');
  p.setDefaultTimeout(100000); await p.goto(await require('../pruebas/navegador').servir(folder)); await p.waitForFunction('document.readyState === "complete" && window.THREE && typeof started !== "undefined"'); await p.waitForFunction('typeof GENTE === "undefined" || GENTE.sin || GENTE.cargadas.filter(c => c.lista).length >= cupo()[0] - 2', null, { timeout: 60000 }).catch(() => {});
  await p.evaluate(`autoQ = false; begin(false); paused = true; $('toast').textContent = ''; window.CAP = {
    limpia() { for (const c of [...cars]) removeCar(c); for (const l of [peds, cops]) { for (const p of l) scene.remove(p.mesh); l.length = 0; } },
    pinta(px, py, pz, tx, ty, tz, fov) { camera.fov = fov || 45; camera.updateProjectionMatrix(); camera.position.set(px, py, pz); camera.lookAt(tx, ty, tz); if (window.alzaVista) alzaVista(camera); updateGfx(scene, camera, S.time, 0, tx, tz, !!P.inside); if (typeof pintaVista === 'undefined' || !pintaVista(renderer)) renderer.render(scene, camera); },
    foto() { return ($('cv') || renderer.domElement).toDataURL('image/webp', ${sc.compresion || .62}); } };`); return { p, errs };
}
async function side(browser, folder, which) {
  const out = { fotos: [], audio: [], datos: [], errores: [] }, jobs = [], grupos = {};
  for (const sc of plan.escenas || []) { const k = [sc.calidad || 'alta', sc.w, sc.h].join(); (grupos[k] = grupos[k] || []).push(sc); }
  // las escenas de la misma calidad comparten página; al acabar cada una se retira lo que añadió
  for (const k in grupos) jobs.push(async () => { const { p, errs } = await open(browser, folder, grupos[k][0]); for (const sc of grupos[k]) try { out.fotos[plan.escenas.indexOf(sc)] = await p.evaluate(`(async () => { semilla(777); const antes = new Set(scene.children), t0 = S.time; { ${sc.codigo}\n; } const f = CAP.foto(); for (const o of [...scene.children]) if (!antes.has(o)) scene.remove(o); if (P.inside) leave(); S.time = t0; return f; })()`); } catch (e) { errs.push(sc.titulo + ': ' + e.message.split('\n')[0]); } out.errores.push(...errs); await p.close(); });
  for (const a of plan.sonidos || []) jobs.push(async () => { const { p } = await open(browser, folder, { calidad: 'minima', w: 320, h: 200 }); try { out.audio[plan.sonidos.indexOf(a)] = await p.evaluate(`(async () => { ${a[which] || a.codigo} })()`); } catch (e) { out.errores.push(a.titulo + ': ' + e.message.split('\n')[0]); } await p.close(); });
  for (const d of plan.datos || []) jobs.push(async () => { const { p } = await open(browser, folder, { calidad: d.calidad || 'minima', w: 640, h: 340 }); try { out.datos[plan.datos.indexOf(d)] = await p.evaluate(`(async () => { ${d.codigo} })()`); } catch (e) { out.datos[plan.datos.indexOf(d)] = 'No existía'; if (which === 'despues') out.errores.push(d.titulo + ': ' + e.message.split('\n')[0]); } await p.close(); });
  let i = 0; await Promise.all([0, 1].map(async () => { while (i < jobs.length) await jobs[i++](); })); return out;
}
(async () => {
  const A = checkout(before, 'antes'), B = checkout(after, 'despues'), browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const [a, b] = await Promise.all([side(browser, A, 'antes'), side(browser, B, 'despues')]); await browser.close();
  const files = git('diff', '--stat=200', before, ...(after === 'actual' ? [] : [after]), '--').split('\n').slice(0, -1).map(l => l.trim()).filter(l => !/revision\//.test(l));
  let tests = []; if (opt.pruebas && fs.existsSync(opt.pruebas)) tests = JSON.parse(fs.readFileSync(opt.pruebas, 'utf8')).map(([t, ok, d]) => ({ t, ok, d }));
  const data = { id: name + '-' + git('rev-parse', '--short', before), titulo: plan.titulo, fecha: new Date().toISOString().slice(0, 10), antes: git('rev-parse', '--short', before), despues: after === 'actual' ? 'versión nueva' : git('rev-parse', '--short', after), resumen: plan.resumen, manual: plan.manual || [], pruebas: tests, archivos: files, errores: b.errores,
    fotos: (plan.escenas || []).map((s, i) => ({ t: s.titulo, d: s.mira, foco: s.foco || [50, 50], a: a.fotos[i] || '', b: b.fotos[i] || '' })), sonidos: (plan.sonidos || []).map((s, i) => ({ t: s.titulo, d: s.mira, a: a.audio[i] || '', b: b.audio[i] || '' })), datos: (plan.datos || []).map((s, i) => ({ t: s.titulo, d: s.mira, a: a.datos[i], b: b.datos[i] })) };
  // las imágenes repetidas (un mismo «antes» en varias escenas) se guardan una sola vez
  data.img = [...new Set(data.fotos.flatMap(f => [f.a, f.b]))]; for (const f of data.fotos) { f.a = data.img.indexOf(f.a); f.b = data.img.indexOf(f.b); }
  const out = path.resolve(opt.salida || path.join(ROOT, 'revision.html')); fs.writeFileSync(out, fs.readFileSync(path.join(__dirname, 'plantilla.html'), 'utf8').replace('/*DATOS*/null', () => JSON.stringify(data).replace(/</g, '\\u003c')));
  fs.mkdirSync(path.join(ROOT, 'revision'), { recursive: true }); fs.copyFileSync(out, path.join(ROOT, 'revision', 'index.html')); fs.copyFileSync(out, path.join(ROOT, 'revision', name + '.html')); indice(path.join(ROOT, 'revision')); fs.rmSync(tmp, { recursive: true, force: true }); console.log(out, Math.round(fs.statSync(out).size / 1024) + ' KB', '| fotos', data.fotos.filter(f => data.img[f.a] && data.img[f.b]).length + '/' + data.fotos.length, '| errores', b.errores.length ? b.errores : 'ninguno'); if (a.errores.length) console.log('avisos en la versión anterior', a.errores);
})().catch(e => { console.error(e); process.exit(1); });
