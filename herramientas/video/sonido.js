/* Banda sonora del vídeo: repite los efectos que sonaron en cada plano y les pone música propia, ajustada a los cortes.
   node sonido.js <carpeta de planos> <salida.wav> */
'use strict';
const fs = require('fs'), path = require('path'), { abrir } = require('../pruebas/navegador'), { PLANOS, ORDEN } = require('./guion'), [,, dir, sal] = process.argv;
(async () => {
  let t = 0; const cortes = {}, son = [];
  for (const id of ORDEN) {
    cortes[id] = t; son.push([t, 'engine', -1], [t, 'siren', 0]); const f = path.join(dir, id + '.json');
    if (fs.existsSync(f)) for (const [q, ...r] of JSON.parse(fs.readFileSync(f))) if (r[0] !== 'horn') son.push([t + q, ...r]);
    t += Math.round(PLANOS[id].dura * 30) / 30;
  }
  const { b, p } = await abrir('minima', { width: 320, height: 180 }, true);
  const b64 = await p.evaluate(async ({ dur, son, cortes: C }) => {
    window.requestAnimationFrame = () => 0; const R = 44100, oc = new OfflineAudioContext(2, Math.ceil(dur * R), R); oc.resume_ = oc.resume.bind(oc); oc.resume = () => {}; oc.suspend_ = oc.suspend.bind(oc);
    window.AudioContext = function () { return oc; }; window.setInterval = () => 0; Snd.init();
    const g = new Map(); for (const [t, k, ...a] of son) { const q = Math.floor(Math.max(.01, Math.min(dur - .1, t)) * R / 512) * 512 / R; if (!g.has(q)) g.set(q, []); g.get(q).push([k, a]); }
    for (const [q, l] of g) oc.suspend_(q).then(() => { for (const [k, a] of l) try { Snd[k](...a); } catch (e) { /* efecto suelto */ } oc.resume_(); });
    // música
    const M = oc.createGain(), comp = oc.createDynamicsCompressor(); M.gain.value = .62; M.connect(comp); comp.connect(oc.destination);
    const eco = oc.createDelay(1), er = oc.createGain(); eco.delayTime.value = 60 / 112 * .75; er.gain.value = .34; eco.connect(er); er.connect(eco); er.connect(M);
    const nb = oc.createBuffer(1, R * 2, R), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    const hz = n => 440 * 2 ** ((n - 69) / 12), en = (t, a, v, l, d) => { const e = oc.createGain(); e.gain.setValueAtTime(.0001, t); e.gain.linearRampToValueAtTime(v, t + a); e.gain.exponentialRampToValueAtTime(.0001, t + l); e.connect(d || M); return e; };
    const nota = (tipo, n, t, l, v, corte, o = {}) => { if (t + l > dur) l = dur - t; if (l < .02) return; const f = oc.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = o.q || 1; f.frequency.setValueAtTime(corte, t); if (o.cae) f.frequency.exponentialRampToValueAtTime(o.cae, t + l); const e = en(t, o.a || .006, v, l); f.connect(e); if (o.eco) e.connect(eco); for (const d of o.det || [0]) { const s = oc.createOscillator(); s.type = tipo; s.frequency.value = hz(n); s.detune.value = d; s.connect(f); s.start(t); s.stop(t + l + .02); } };
    const ruido = (t, l, v, tipo, f, d) => { if (t + l > dur) return; const s = oc.createBufferSource(), q = oc.createBiquadFilter(); s.buffer = nb; q.type = tipo; q.frequency.setValueAtTime(f, t); if (d) q.frequency.exponentialRampToValueAtTime(d, t + l); s.connect(q); q.connect(en(t, d ? l * .9 : .002, v, l)); s.start(t, Math.random()); s.stop(t + l); };
    const bombo = (t, v = .9) => { const s = oc.createOscillator(); s.frequency.setValueAtTime(150, t); s.frequency.exponentialRampToValueAtTime(42, t + .11); s.connect(en(t, .002, v, .32)); s.start(t); s.stop(t + .34); };
    const caja = (t, v = .4) => { ruido(t, .2, v, 'highpass', 1400); ruido(t, .34, v * .4, 'bandpass', 900); };
    const colchon = (t, l, ns, v, c) => ns.forEach(n => nota('sawtooth', n, t, l, v, c, { a: l * .3, det: [-8, 0, 8] })), golpe = t => { bombo(t, 1.2); ruido(t, 1.6, .3, 'lowpass', 3000); nota('sawtooth', 26, t, 2.4, .5, 500, { cae: 60, det: [-6, 6] }); };
    const sube = (t, l) => ruido(t, l, .16, 'bandpass', 300, 6000);
    const B = 60 / 112, AC = [[50, 53, 57, 60], [46, 50, 53, 57], [53, 57, 60, 64], [48, 52, 55, 58]], BA = [38, 34, 41, 36];
    // cada tramo empieza de nuevo en su corte, para que el primer golpe caiga con la imagen
    const tramo = (a, z, f) => { for (let i = 0, t = a; t < z - .05; i++, t = a + i * B / 4) f(i, t, (i >> 4) % 4, i % 16); }, T = C, fin = dur;
    tramo(T.isla, T.trato, (i, t, c, k) => { if (!k) colchon(t, B * 4.4, AC[c], .05, 900); if (k % 2 === 0) nota('triangle', AC[c][[0, 2, 3, 1, 2, 3, 1, 2][k / 2]] + 12, t, .5, .11, 2600, { eco: 1 }); if (i > 27 && k % 8 === 0) bombo(t, .5); });
    tramo(T.trato, T.titulo, (i, t, c, k) => { if (!k) { colchon(t, B * 4.4, AC[c].slice(0, 3), .024, 600); nota('sine', BA[c], t, B * 3.6, .22, 300); } if (k === 6 || k === 14) nota('triangle', AC[c][k === 6 ? 2 : 3] + 12, t, .8, .05, 1800, { eco: 1 }); });
    sube(T.titulo - 1.6, 1.6); golpe(T.titulo); colchon(T.titulo, 3.9, [50, 57, 62, 65], .08, 1500); sube(T.volante - 1.5, 1.5);
    const marcha = (a, z, d) => tramo(a, z, (i, t, c, k) => { if (k % 4 === 0) bombo(t, .85); if (k === 4 || k === 12) caja(t, .34); ruido(t, .045, k % 4 === 2 ? .12 : .05, 'highpass', 8000); nota('sawtooth', BA[c] + (k % 4 === 2 ? 12 : 0), t, B / 4 * 1.5, .26, 700 + d * 500, { cae: 160, q: 5 }); if (!k) colchon(t, B * 4.2, AC[c], .032, 1300 + d * 700); const m = [0, , , 7, , , 10, , 12, , , 7, , 5, , 3][k]; if (m !== undefined && (d || (i >> 4) % 2)) nota('square', 62 + m + (d && (i >> 4) % 4 === 3 ? 3 : 0), t, B * .6, .05, 2600, { eco: 1 }); });
    golpe(T.volante); marcha(T.volante, T.plan, 0);
    tramo(T.plan, T.patio, (i, t, c, k) => { if (!k) nota('sine', BA[c], t, B * 3.7, .22, 300); if (k === 4 || k === 12) ruido(t, .05, .05, 'highpass', 6000); if ([0, 3, 6, 11].includes(k)) nota('triangle', BA[c] + 12 + (k === 11 ? 3 : 0), t, .24, .11, 700); });
    tramo(T.patio, T.alarma, (i, t, c, k) => { nota('sawtooth', 38 + [0, 0, 12, 0, 1, 0, 12, 0][i % 8], t, .13, .13 + i * .0009, 420 + i * 9, { q: 8 }); if (k % 8 === 0) bombo(t, .55); if (k === 0) colchon(t, B * 4.2, [50, 51, 57], .02 + i * .0003, 800); });
    sube(T.alarma - 2, 2); golpe(T.alarma); marcha(T.alarma, T.final, 1); for (const k of ['patrullas', 'huida', 'tiroteo', 'tanque', 'caza']) ruido(T[k], 1.2, .16, 'highpass', 4000);
    golpe(T.final - .02); tramo(T.final, T.cierre, (i, t, c, k) => { if (!k) colchon(t, B * 4.4, AC[c].slice(0, 3), .026, 700); if (k % 4 === 0) nota('triangle', AC[c][(k / 4) % 4] + 12, t, .9, .07, 2000, { eco: 1 }); });
    sube(T.cierre - 1.2, 1.2); golpe(T.cierre); tramo(T.cierre, fin - 2.6, (i, t, c, k) => { if (k % 4 === 0) bombo(t, .7); if (!k) colchon(t, B * 4.4, AC[c], .05, 1600); if (k % 2 === 0) nota('triangle', AC[c][(k / 2) % 4] + 12, t, .4, .09, 2800, { eco: 1 }); }); golpe(fin - 2.5); colchon(fin - 2.5, 2.4, [50, 57, 62, 65], .07, 1400);
    const buf = await oc.startRendering(), L = buf.getChannelData(0), D = buf.getChannelData(1), o = new Int16Array(L.length * 2); let pk = 0; for (let i = 0; i < L.length; i++) pk = Math.max(pk, Math.abs(L[i]), Math.abs(D[i]));
    for (let i = 0; i < L.length; i++) { o[i * 2] = Math.tanh(L[i] * 1.1) * 32000; o[i * 2 + 1] = Math.tanh(D[i] * 1.1) * 32000; }
    const u = new Uint8Array(o.buffer); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); window.pico = pk; return btoa(s);
  }, { dur: t, son, cortes });
  const d = Buffer.from(b64, 'base64'), h = Buffer.alloc(44); h.write('RIFF', 0); h.writeUInt32LE(36 + d.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22); h.writeUInt32LE(44100, 24); h.writeUInt32LE(176400, 28); h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(d.length, 40);
  fs.writeFileSync(sal, Buffer.concat([h, d])); console.log('duración', t.toFixed(1), 'pico', (await p.evaluate('pico')).toFixed(2), JSON.stringify(cortes)); await b.close();
})().catch(e => { console.log('ERROR', e.message.slice(0, 700)); process.exit(1); });
