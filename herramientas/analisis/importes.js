/* Mantiene los import/export de src/ y la lista de versiones de index.html.   npm run importes [-- --comprobar]
   Se escribe el código usando los nombres de otros archivos sin más; esto busca quién los define y pone las líneas.
   Archivos y orden de arranque: src/main.js. --comprobar no escribe: falla si algo está sin actualizar. */
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto'), acorn = require('acorn'), es = require('eslint-scope');
const RAIZ = path.resolve(__dirname, '../..'), lee = f => fs.readFileSync(path.join(RAIZ, f), 'utf8'), solo = process.argv.includes('--comprobar');
const F = [...lee('src/main.js').matchAll(/^import '\.\/([\w./-]+)';/gm)].map(m => 'src/' + m[1]), cuerpo = {}, amb = {}, def = {}, fallos = [], cambios = [];
const en = d => fs.readdirSync(path.join(RAIZ, d), { withFileTypes: true }).flatMap(e => e.isDirectory() ? en(d + '/' + e.name) : [d + '/' + e.name]);
for (const f of en('src')) if (f !== 'src/main.js' && !F.includes(f)) fallos.push(f + ' no está en src/main.js');
for (const f of F) {
  cuerpo[f] = lee(f).replace(/^import \{[^}]*\} from '[^']*';\n/gm, '').replace(/\n*^export \{[^}]*\};\n*/gm, '\n');
  const a = acorn.parse(cuerpo[f], { ecmaVersion: 2022, ranges: true, sourceType: 'module' }); amb[f] = es.analyze(a, { ecmaVersion: 2022, sourceType: 'module' }).globalScope;
  for (const v of amb[f].childScopes[0].variables) { if (def[v.name]) fallos.push(`«${v.name}» está en ${def[v.name]} y en ${f}`); def[v.name] = f; }
}
const usa = {}, sale = {};
for (const f of F) { usa[f] = {}; for (const r of amb[f].through) { const n = r.identifier.name, d = def[n]; if (!d) continue; if (r.isWrite()) fallos.push(`${f} cambia «${n}», que es de ${d}: hazlo con una función suya`); (usa[f][d] = usa[f][d] || new Set()).add(n); (sale[d] = sale[d] || new Set()).add(n); } }
const pon = (f, s) => { if (lee(f) === s) return; cambios.push(f); if (!solo) fs.writeFileSync(path.join(RAIZ, f), s); };
const final = {};
for (const f of F) {
  const imp = F.filter(d => usa[f][d]).map(d => { let r = path.posix.relative(path.posix.dirname(f), d); if (r[0] !== '.') r = './' + r; return `import { ${[...usa[f][d]].sort().join(', ')} } from '${r}';\n`; }).join('');
  const m = cuerpo[f].match(/^\/\*[\s\S]*?\*\/\n/), cab = m ? m[0] : '';
  pon(f, final[f] = cab + imp + cuerpo[f].slice(cab.length).trimEnd() + '\n' + (sale[f] ? `\nexport { ${[...sale[f]].sort().join(', ')} };\n` : ''));
}
// versión de cada archivo según su contenido: el móvil solo vuelve a bajar lo que cambia, y nunca mezcla versiones
const v = s => crypto.createHash('sha1').update(s).digest('hex').slice(0, 8), T = [...F, 'src/main.js'].map(f => [f, `${f}?v=${v(final[f] || lee(f))}`]);
const bloque = `<!-- módulos: lo escribe «npm run importes» -->\n<script type="importmap">{"imports":{\n${T.map(([f, u]) => `"./${f}":"./${u}"`).join(',\n')}\n}}</script>\n<script>
// adelanta la descarga; los móviles sin mapa de módulos cargan los archivos sin versión y no deben bajarlos dos veces
if (window.HTMLScriptElement && HTMLScriptElement.supports && HTMLScriptElement.supports('importmap')) for (const [k, u] of Object.entries(JSON.parse(document.querySelector('script[type=importmap]').textContent).imports)) { const l = document.createElement('link'); l.rel = 'modulepreload'; l.href = u; document.head.append(l); }
</script>\n<script type="module">import './src/main.js';</script>\n<!-- fin de módulos -->`;
pon('index.html', lee('index.html').replace(/<!-- módulos[\s\S]*<!-- fin de módulos -->/, () => bloque));
if (fallos.length) { console.log('FALLA:\n' + fallos.join('\n')); process.exit(1); }
if (solo && cambios.length) { console.log('FALLA: falta pasar «npm run importes»:', cambios.join(' ')); process.exit(1); }
console.log(solo ? 'OK importes al día' : cambios.length + ' archivos actualizados');
