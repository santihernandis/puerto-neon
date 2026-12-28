/* Saca del código todas las frases habladas: [{id, quien, texto, animo, sitio}]. Uso: node herramientas/voces/frases.js > frases.json */
const fs = require('fs'), path = require('path'), ts = require('typescript'), R = path.join(__dirname, '../..');
const clave = (q, t) => { let h = 2166136261; for (const c of q + '|' + t.replace(/\d+/g, '#')) h = Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0; return q + '_' + h.toString(36); };
const lee = f => ts.createSourceFile(f, fs.readFileSync(path.join(R, f), 'utf8'), ts.ScriptTarget.Latest, true);
const lista = d => fs.readdirSync(path.join(R, d), { withFileTypes: true }).flatMap(e => e.isDirectory() ? lista(d + '/' + e.name) : e.name.endsWith('.js') ? [d + '/' + e.name] : []);
const cad = n => n && ts.isStringLiteralLike(n) ? n.text : null, out = new Map(), sueltas = [];
// un texto fijo, las dos ramas de una condición, o una plantilla con cifras (la voz dice la versión sin cifras)
const SIN_CIFRAS = { 'He contado dos veces: # €. El equipo se lleva # €.': 'He contado dos veces. Está todo, y el equipo ya se ha llevado lo suyo.', 'Quedan # €.': 'Y esto es lo que queda.' };
const textos = n => !n ? [] : ts.isConditionalExpression(n) ? textos(n.whenTrue).concat(textos(n.whenFalse)) : ts.isTemplateExpression(n) ? [n.head.text + n.templateSpans.map(q => '#' + q.literal.text).join('')] : ts.isElementAccessExpression(n) && ts.isArrayLiteralExpression(n.expression) ? n.expression.elements.flatMap(textos) : cad(n) ? [cad(n)] : [];
const mete = (q, t, a, s) => { const id = clave(q, t); if (!out.has(id)) out.set(id, { id, quien: q, texto: SIN_CIFRAS[t] || t, animo: a || '', sitio: s }); };
const cast = new Set(); (function ve(n) { if (ts.isVariableDeclaration(n) && n.name.text === 'CAST') n.initializer.properties.forEach(p => cast.add(p.name.text)); ts.forEachChild(n, ve); })(lee('src/contenido/personajes.js'));
for (const f of lista('src/historia').concat(lista('src/contenido'), lista('src/juego'))) (function ve(n) {
  // [quien, texto, ánimo], o con un dato delante (el momento o el sitio): [cuándo, quien, texto, ánimo]
  if (ts.isArrayLiteralExpression(n) && n.elements.length > 1) { const i = cast.has(cad(n.elements[0])) ? 0 : n.elements.length > 2 && cast.has(cad(n.elements[1])) ? 1 : -1; if (i >= 0) { const q = cad(n.elements[i]), t = textos(n.elements[i + 1]); for (const x of t) if (/[ .!?…]/.test(x) && !/· \d+ %$/.test(x)) mete(q, x, cad(n.elements[i + 2]), f); if (!t.length && !i) sueltas.push(f + ': ' + n.getText().slice(0, 110)); } }
  if (ts.isCallExpression(n) && n.expression.text === 'sub' && cad(n.arguments[0])) for (const x of textos(n.arguments[1])) mete(cad(n.arguments[0]), x, '', f);
  if (ts.isObjectLiteralExpression(n) && f.endsWith('vidas.js')) { const g = k => (n.properties.find(p => p.name && p.name.text === k) || {}).initializer, q = g('who'), t = cad(g('di')); if (q && t) mete(cad(q) || ['nico', 'vera'][+q.getText()], t, '', f); }
  if (ts.isVariableDeclaration(n) && ['BANTER', 'ADIOS', 'EN_CASA'].includes(n.name.text)) for (const p of n.initializer.properties) p.initializer.elements.forEach(e => mete(p.name.text, cad(e), '', f));
  if (ts.isVariableDeclaration(n) && n.name.text === 'GRITOS') for (const q of n.initializer.properties) for (const g of q.initializer.properties) g.initializer.elements.forEach(e => mete(q.name.text, cad(e), '', f));
  if (ts.isVariableDeclaration(n) && n.name.text === 'CHATA') n.initializer.elements.forEach(e => mete('chata', cad(e), '', f));
  ts.forEachChild(n, ve);
})(lee(f));
// radio: charlas de cada locutor, y cuñas y sintonías con la voz de anuncios; las noticias las da el primer locutor de cada emisora
const valor = n => ts.isObjectLiteralExpression(n) ? Object.fromEntries(n.properties.map(p => [p.name.text, valor(p.initializer)])) : ts.isArrayLiteralExpression(n) ? n.elements.map(valor) : ts.isStringLiteralLike(n) ? n.text : 0;
const D = {}; (function ve(n) { if (ts.isVariableDeclaration(n) && ['ST', 'CUÑAS', 'NOTICIA'].includes(n.name.text)) D[n.name.text] = valor(n.initializer); ts.forEachChild(n, ve); })(lee('src/motor/radio.js'));
for (const s of D.ST) if (s.hosts) { for (const c of s.charla) for (const [q, t] of c) mete(q, t, '', 'radio'); for (const t of s.jingle.concat(s.name + '. ' + s.lema + '.')) mete('anuncio', t, '', 'radio'); for (const k in D.NOTICIA) for (const t of D.NOTICIA[k]) mete(Object.keys(s.hosts)[0], t, '', 'radio'); }
for (const t of D.CUÑAS) mete('anuncio', t, '', 'radio');
(function ve(n) { if (ts.isVariableDeclaration(n) && n.name.text === 'AVISOS') valor(n.initializer).forEach(t => mete('megafonia', t, '', 'terminal')); ts.forEachChild(n, ve); })(lee('src/juego/viajeros.js'));
(function ve(n) { if (ts.isVariableDeclaration(n) && n.name.text === 'TORRE') Object.values(valor(n.initializer)).forEach(t => mete('megafonia', t, '', 'torre')); ts.forEachChild(n, ve); })(lee('src/contenido/avion.js'));
(function ve(n) { if (ts.isVariableDeclaration(n) && n.name.text === 'PARADAS') valor(n.initializer).forEach(p => mete('megafonia', 'Próxima parada: ' + p[0] + '.', '', 'metro')); if (ts.isCallExpression(n) && n.expression.text === 'megafonia' && cad(n.arguments[0])) mete('megafonia', cad(n.arguments[0]), '', 'metro'); ts.forEachChild(n, ve); })(lee('src/juego/metro.js'));
for (const f of fs.readdirSync(path.join(__dirname, '../../src/historia/misiones'))) (function ve(n) { if (ts.isCallExpression(n) && n.expression.text === 'avisa' && n.arguments.length === 4 && cad(n.arguments[0]) === 'rótulo') mete(cad(n.arguments[3]), cad(n.arguments[2]), '', 'cine'); ts.forEachChild(n, ve); })(lee('src/historia/misiones/' + f));
if (require.main === module) { console.log(JSON.stringify([...out.values()], null, 1)); if (sueltas.length) console.error('Sin texto fijo:\n' + sueltas.join('\n')); }
module.exports = { frases: [...out.values()], clave };
