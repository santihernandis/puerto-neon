/* Música en vivo del conservatorio: un reloj propio que manda a la vez en el sonido y en los gestos de quien toca. */
import { gfx } from '../motor/gfx.js';
import { Snd } from '../motor/audio.js';
// notas [pulso, duración, nota, sección]; al acabar hay una pausa y vuelta a empezar
function creaPieza(notas, ppm, pausa) {
  const n = notas.slice().sort((a, b) => a[0] - b[0]), s = 60 / ppm, largo = Math.max(...n.map(e => e[0] + e[1])) * s, sec = {};
  n.forEach(e => (sec[e[3]] = sec[e[3]] || []).push(e)); return { n, s, largo, pausa, sec, t: -1.5, i: 0, vuelta: 0, bus: null, ant: {} };
}
// timbres: [ondas, filtro según la nota, ataque, caída, volumen]
const ARCO = [['sawtooth', 'sawtooth'], m => 500 + m * 22, .11, .16, .03], MADERA = [['triangle', 'square'], m => 700 + m * 14, .05, .1, .035], METAL = [['sawtooth'], m => 260 + m * 15, .06, .12, .06], VARA = [['sawtooth', 'triangle'], m => 420 + m * 11, .07, .1, .075];
const TIMBRE = { v1: ARCO, v2: ARCO, va: ARCO, vc: ARCO, cb: ARCO, ma: MADERA, tp: METAL, tr: METAL, tb: VARA, tu: METAL };
const hzNota = m => 440 * Math.pow(2, (m - 69) / 12);
let ecoB = null;
function eco(ac) { if (ecoB) return ecoB; const n = ac.sampleRate * 1.6 | 0; ecoB = ac.createBuffer(2, n, ac.sampleRate); for (let c = 0; c < 2; c++) { const d = ecoB.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.2); } return ecoB; }
function abreBus(p, ac, salida, sala) {
  const g = p.bus = ac.createGain(), f = p.filtro = ac.createBiquadFilter(); g.gain.value = 0; f.type = 'lowpass'; f.frequency.value = 9000; g.connect(f); f.connect(salida);
  if (sala && !gfx.low) { const c = ac.createConvolver(), h = ac.createGain(); c.buffer = eco(ac); h.gain.value = sala; f.connect(c); c.connect(h); h.connect(salida); p.cola = h; }
}
function notaViva(p, ac, [, d, m, q], cuando) {
  const t = Math.max(ac.currentTime, cuando), L = d * p.s, g = ac.createGain();
  if (q === 'ti') { const o = ac.createOscillator(); o.frequency.setValueAtTime(hzNota(m) * 1.25, t); o.frequency.exponentialRampToValueAtTime(hzNota(m), t + .07); g.gain.setValueAtTime(.24, t); g.gain.exponentialRampToValueAtTime(.001, t + .7); o.connect(g); g.connect(p.bus); o.start(t); o.stop(t + .72); return; }
  const [ondas, corte, ataque, caida, vol] = TIMBRE[q] || VARA, f = ac.createBiquadFilter(), fin = t + Math.max(ataque + .03, L); f.type = 'lowpass'; f.frequency.setValueAtTime(corte(m) * .55, t); f.frequency.linearRampToValueAtTime(corte(m) * 1.25, t + ataque * 1.6); f.frequency.linearRampToValueAtTime(corte(m), fin);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + ataque); g.gain.setValueAtTime(vol * .82, Math.max(t + ataque, fin - .02)); g.gain.linearRampToValueAtTime(0, fin + caida); f.connect(g); g.connect(p.bus);
  const de = p.ant[q]; p.ant[q] = m; ondas.forEach((w, i) => { const o = ac.createOscillator(), k = i && w !== 'triangle' ? 1.004 : 1; o.type = w; const desliza = TIMBRE[q] === VARA || !TIMBRE[q]; if (desliza && de && Math.abs(de - m) < 6) { o.frequency.setValueAtTime(hzNota(de) * k, t); o.frequency.exponentialRampToValueAtTime(hzNota(m) * k, t + .06); } else o.frequency.setValueAtTime(hzNota(m) * k, t); o.connect(f); o.start(t); o.stop(fin + caida + .02); });
}
// avanza el reloj y suena con el volumen y el filtro que tocan; devuelve true al empezar una pausa
function avanzaPieza(p, dt, vol, corte, sala) {
  const t0 = p.t; p.t += dt; if (p.t > p.largo + p.pausa) { p.t = -.6; p.i = 0; p.vuelta++; p.ant = {}; }
  Snd.con((ac, salida) => {
    if (!p.bus) { if (vol < .01) return; abreBus(p, ac, salida, sala); while (p.i < p.n.length && p.n[p.i][0] * p.s < p.t) p.i++; }
    p.bus.gain.setTargetAtTime(vol, ac.currentTime, .12); p.filtro.frequency.setTargetAtTime(corte, ac.currentTime, .15);
    while (p.i < p.n.length && p.n[p.i][0] * p.s < p.t + .22) { const e = p.n[p.i++]; notaViva(p, ac, e, ac.currentTime + e[0] * p.s - p.t); }
  });
  return t0 <= p.largo && p.t > p.largo;
}
function callaPieza(p) { const b = p.bus; if (!b) return; const f = p.filtro, c = p.cola; p.bus = p.cola = null; b.gain.cancelScheduledValues(0); b.gain.setTargetAtTime(0, b.context.currentTime, .06); setTimeout(() => { b.disconnect(); f.disconnect(); if (c) c.disconnect(); }, 900); }
// qué está tocando una sección: { m: nota, k: cuánto lleva (0 a 1), n: número de nota } o null si calla
function suenaEn(p, seccion) {
  const l = p.sec[seccion]; if (!l || p.t < 0) return null; const b = p.t / p.s; let a = 0, z = l.length; while (a < z) { const c = a + z >> 1; l[c][0] <= b ? a = c + 1 : z = c; }
  const e = l[a - 1]; return e && b < e[0] + e[1] ? { m: e[2], k: (b - e[0]) / e[1], n: a, d: e[1] * p.s } : null;
}
// posición de la vara (0 a 6) con la que sale cada nota
const varaDe = m => { let v = 6; for (const h of [46, 53, 58, 62, 65, 68, 70]) if (h >= m && h - m < v) v = h - m; return v; };

export { avanzaPieza, callaPieza, creaPieza, suenaEn, varaDe };
