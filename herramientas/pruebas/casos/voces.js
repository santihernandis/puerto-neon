/* Voces: cada frase del código tiene su audio, y en el juego suena, mueve los labios, avanza el texto y se corta al pasar. */
'use strict';
const fs = require('fs'), path = require('path'), { abrir } = require('../navegador'), { frases, clave } = require('../../voces/frases');
const R = process.env.JUEGO || path.join(__dirname, '../../..');
(async () => {
  let mal = 0; const di = (ok, t) => { if (!ok) mal++; console.log((ok ? 'OK    ' : 'MAL   ') + t); };
  const { b, p, errs } = await abrir('minima', { width: 480, height: 270 }), G = await p.evaluate('GRABADAS');
  const sin = frases.filter(f => !G[f.id] || !fs.existsSync(path.join(R, 'voces', f.id + '.mp3'))), kb = fs.readdirSync(path.join(R, 'voces')).reduce((s, f) => s + fs.statSync(path.join(R, 'voces', f)).size, 0) / 1024;
  di(!sin.length, `las ${frases.length} frases tienen su audio${sin.length ? ' · faltan ' + sin.slice(0, 5).map(f => f.quien + ': ' + f.texto).join(' | ') : ''}`); di(kb < 14000, `todas las voces pesan ${(kb / 1024).toFixed(1)} MB y se bajan de una en una`);
  const raras = frases.filter(f => G[f.id] && (f.texto.length / G[f.id][0] > 25 || f.texto.length / G[f.id][0] < 3.5)); di(!raras.length, `ninguna frase va atropellada ni arrastrada${raras.length ? ' · ' + raras.slice(0, 4).map(f => f.id + ' ' + G[f.id][0] + ' s: ' + f.texto).join(' | ') : ''}`);
  const q = frases.find(f => f.quien === 'chata' && /cenado/.test(f.texto)); di(await p.evaluate(([a, t]) => claveVoz(a, t), ['chata', q.texto]) === clave('chata', q.texto), 'el juego y el grabador ligan igual frase y audio');
  const r = await p.evaluate(async t => { const z = ms => new Promise(f => setTimeout(f, ms)), o = {}; Snd.init(); await z(200); avisa('escena', [['chata', t], ['nico', 'La maleta es prestada.', 'ironia']], null); for (let i = 0; i < 80 && !(Voz.avance > 0); i++) await z(50);
    o.suena = Voz.quien + ' ' + Voz.modo; let max = 0, min = 1; const fin = performance.now() + 2500; while (performance.now() < fin) { max = Math.max(max, Voz.fuerza); min = Math.min(min, Voz.fuerza); await z(30); } o.max = max; o.min = min; o.avance = Voz.avance; o.texto = CINE.typed / CINE.text.length;
    tapTalk(); o.completo = CINE.typed >= CINE.text.length; o.sigue = Voz.quien; tapTalk(); await z(900); o.luego = Voz.quien; skipTalk(); o.fin = Voz.quien;
    sub('nico', 'La maleta es prestada.'); o.calle = Voz.modo; Voz.calla(); Voz.cambia(); o.apagada = Voz.di('chata', t, 'cine') || Voz.dura('chata', t) > 0; Voz.cambia(); return o; }, q.texto);
  di(r.suena === 'chata cine', 'en la escena suena quien habla (' + r.suena + ')'); di(r.max > .5 && r.min < .2, `los labios siguen la voz (fuerza de ${r.min.toFixed(2)} a ${r.max.toFixed(2)})`); di(Math.abs(r.texto - r.avance) < .15 && r.avance > .1, `el texto va a la par (${r.texto.toFixed(2)} y ${r.avance.toFixed(2)})`);
  di(r.completo && r.sigue === 'chata' && r.luego === 'nico', 'un toque completa el texto y otro pasa de frase y de voz'); di(!r.fin && r.calle === 'calle' && !r.apagada, 'al acabar calla, en la calle también se oye y se puede apagar'); di(!(await p.evaluate('!!window.speechSynthesis&&speechSynthesis.speaking')), 'nada usa ya el lector del móvil');
  console.log('ERR', JSON.stringify(errs.slice(0, 3))); await b.close(); process.exit(mal || errs.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
