/* Quién depende de quién. node herramientas/analisis/dependencias.js [--detalle] [--fijar]
   Trinquete: las cifras de limites.json solo pueden bajar. --fijar guarda las actuales tras una mejora. */
'use strict';
const fs = require('fs'), path = require('path'), acorn = require('acorn'), es = require('eslint-scope');
const RAIZ = path.resolve(process.env.JUEGO || path.join(__dirname, '../..')), LIM = path.join(__dirname, 'limites.json');
const F = [...fs.readFileSync(path.join(RAIZ, 'src/main.js'), 'utf8').matchAll(/^import '\.\/([\w./-]+)';/gm)].map(m => 'src/' + m[1]);
const def = {}, info = {}, usos = {}, ajenas = {}, propia = v => v.defs[0] && v.defs[0].type !== 'ImportBinding';
for (const f of F) { const ast = acorn.parse(fs.readFileSync(path.join(RAIZ, f), 'utf8'), { ecmaVersion: 2022, ranges: true, locations: true, sourceType: 'module' }), g = es.analyze(ast, { ecmaVersion: 2022, sourceType: 'module' }).globalScope; info[f] = g; for (const v of g.childScopes[0].variables) if (propia(v)) def[v.name] = f; }
for (const f of F) for (const v of info[f].childScopes[0].variables) if (!propia(v)) { const d = def[v.name]; ((usos[f] = usos[f] || {})[d] = usos[f][d] || new Set()).add(v.name); if (v.references.some(r => r.isWrite())) (ajenas[v.name] = ajenas[v.name] || new Set()).add(f); }
// capas de docs/ARQUITECTURA.md: cada una solo debería usar las de su nivel o inferiores
const NIVEL = { nucleo: -1, contenido: -1, motor: 0, mundo: 1, vehiculos: 2, personajes: 2, juego: 3, historia: 4, online: 5, interfaz: 5 }, capa = f => f.split('/')[1], sube = (f, d) => NIVEL[capa(d)] > NIVEL[capa(f)];
let atras = 0; const pares = new Set(); for (const f in usos) for (const d in usos[f]) if (sube(f, d)) { atras += usos[f][d].size; pares.add(capa(f) + ' → ' + capa(d)); }
// nombres que nadie define: fallarían al jugar
const NAVEGADOR = new Set('document THREE window localStorage innerHeight innerWidth speechSynthesis SpeechSynthesisUtterance OfflineAudioContext Peer requestAnimationFrame location addEventListener matchMedia'.split(' ')), sueltos = [];
for (const f of F) for (const r of info[f].through) { const n = r.identifier.name; if (!NAVEGADOR.has(n) && !(n in globalThis)) sueltos.push(n + ' en ' + f); }
if (sueltos.length) { console.log('FALLA: sin definir', [...new Set(sueltos)]); process.exit(1); }
const largo = Math.max(...F.map(f => fs.readFileSync(path.join(RAIZ, f), 'utf8').split('\n').filter(l => !/^(im|ex)port \{/.test(l)).length));
const x = { nombres: Object.keys(def).length, compartidos: new Set(F.flatMap(f => Object.values(usos[f] || {}).flatMap(q => [...q]))).size, llamadasHaciaArriba: atras, capasInvertidas: pares.size, escritasDesdeOtraCapa: Object.keys(ajenas).filter(n => [...ajenas[n]].some(f => capa(f) !== capa(def[n]))).length, lineasDelMayor: largo };
if (process.argv.includes('--detalle')) { for (const f of F) for (const d in usos[f] || {}) console.log(sube(f, d) ? '↑' : ' ', f, '→', d, [...usos[f][d]].join(' ')); for (const n in ajenas) console.log('escrita desde fuera', n, '(' + def[n] + ') ←', [...ajenas[n]].join(' ')); }
console.log(x); if (process.argv.includes('--fijar') || !fs.existsSync(LIM)) fs.writeFileSync(LIM, JSON.stringify(x, null, 2) + '\n');
const L = JSON.parse(fs.readFileSync(LIM, 'utf8')), peor = ['llamadasHaciaArriba', 'capasInvertidas', 'escritasDesdeOtraCapa', 'lineasDelMayor'].filter(k => x[k] > L[k]); if (peor.length) { console.log('FALLA: empeora', peor.map(k => `${k} ${L[k]} → ${x[k]}`).join(', ')); process.exit(1); } console.log('OK dependencias · ERR []');
