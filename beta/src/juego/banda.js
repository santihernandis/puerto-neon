/* La banda del templete: compone sus propias piezas sobre la marcha (acordeón, guitarra y flauta). No usa ninguna canción existente. */
import { seeded } from '../motor/gfx.js';
import { Snd } from '../motor/audio.js';
const BANDA = { n: 0, tema: null, i: 0, sig: 0, vol: 0, bus: null, ac: null };
const ACORDES = { i: [0, 3, 7], iv: [5, 8, 12], V: [7, 11, 14], VI: [8, 12, 15], III: [3, 7, 10], VII: [10, 14, 17] }, ESCALA = [0, 2, 3, 5, 7, 8, 10], TITULOS = ['Vals de la verja abierta', 'Tango de las palomas', 'Polca del barquillo', 'Vals de la barca prestada', 'Marcha de la bailaora', 'Nana del ciprés mojado'];
const hz = n => 220 * Math.pow(2, n / 12);
// una pieza: tono, compás, velocidad y dos partes de ocho compases con una melodía sorteada sobre los acordes
function compon(n) {
  const r = seeded(700 + n * 37), pulsos = n % 3 === 0 ? 3 : n % 3 === 1 ? 4 : 2, sube = [0, 2, -3, 5][(r() * 4) | 0], parte = fin => {
    const A = ['i']; while (A.length < 6) A.push(['iv', 'VI', 'III', 'VII', 'V', 'i'][(r() * 6) | 0]); A.push('V', fin); let g = 4 + (r() * 4 | 0); const mel = [];
    A.forEach((a, c) => { for (let p = 0; p < pulsos * 2;) { const d = p === 0 ? (r() < .5 ? 2 : 1) : r() < .28 ? 2 : 1; if (p % 2 === 0 && r() < .72) { const q = ACORDES[a].map(x => x % 12); let b = 99, m = g; for (let k = g - 3; k <= g + 3; k++) { const s = ESCALA[((k % 7) + 7) % 7]; if (q.includes(s) && Math.abs(k - g) + r() * .8 < b) { b = Math.abs(k - g) + r() * .8; m = k; } } g = m; } else g += r() < .5 ? 1 : -1; g = Math.max(1, Math.min(13, g)); if (r() < .9) mel.push([c * pulsos * 2 + p, g, Math.min(d, pulsos * 2 - p)]); p += d; } }); return { A, mel };
  }; const a = parte('i'), b = parte('i'); return { titulo: TITULOS[n % TITULOS.length], pulsos, sube, bpm: [152, 118, 108][n % 3], partes: [a, a, b, a] };
}
function nota(f, t, dur, tipo, vol, corte, ataque) {
  const { ac, bus } = BANDA, o = ac.createOscillator(), g = ac.createGain(), q = ac.createBiquadFilter(); o.type = tipo; o.frequency.value = f; q.type = 'lowpass'; q.frequency.value = corte; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + ataque); if (ataque > .02) g.gain.setValueAtTime(vol, t + Math.max(ataque, dur * .75)); g.gain.exponentialRampToValueAtTime(.0004, t + dur); o.connect(q); q.connect(g); g.connect(bus); o.start(t); o.stop(t + dur + .03);
}
// qué suena en cada corchea de la pieza
function golpeR(T, i, t, sp) {
  const L = T.pulsos * 2, parte = T.partes[Math.floor(i / (8 * L)) % 4], c = Math.floor(i / L) % 8, p = i % L, ch = ACORDES[parte.A[c]], k = i % (8 * L), segunda = Math.floor(i / (8 * L)) % 4;
  if (p === 0) nota(hz(ch[0] + T.sube - 12), t, sp * 1.8, 'triangle', .3, 900, .008); else if (p % 2 === 0) for (const n of ch) nota(hz(n + T.sube), t + n * .0012, sp * 1.1, 'triangle', .085, 2400, .006);
  for (const [s, g, d] of parte.mel) if (s === k) { const n = ESCALA[g % 7] + 12 * (g / 7 | 0) + T.sube, f = hz(n); if (segunda !== 1) for (const e of [-5, 5]) nota(f * Math.pow(2, e / 1200), t, sp * d * .95, 'sawtooth', .055, 1700, .035); if (segunda) nota(f * 2, t, sp * d * .92, 'sine', .085, 5000, .045); }
}
function suena(vol) {      // vol 0–1 según la distancia
  Snd.con((ac, out) => {
    if (BANDA.ac !== ac) { BANDA.ac = ac; BANDA.bus = ac.createGain(); BANDA.bus.gain.value = 0; BANDA.bus.connect(out); } if (Math.abs(vol - BANDA.vol) > .01 || !vol) { BANDA.vol = vol; BANDA.bus.gain.setTargetAtTime(vol, ac.currentTime, .15); } if (!vol) return;
    if (!BANDA.tema) { BANDA.tema = compon(BANDA.n); BANDA.i = 0; } const T = BANDA.tema, sp = 30 / T.bpm; if (BANDA.sig < ac.currentTime) BANDA.sig = ac.currentTime + .06;
    while (BANDA.sig < ac.currentTime + .25) { golpeR(T, BANDA.i, BANDA.sig, sp); BANDA.sig += sp; if (++BANDA.i >= T.pulsos * 2 * 32) { otra(); BANDA.sig += 2.5; break; } }
  });
}
function otra() { BANDA.n++; BANDA.tema = compon(BANDA.n); BANDA.i = 0; return BANDA.tema.titulo; }
const calla_ = () => { if (BANDA.vol) suena(0); };

export { calla_, otra, suena };
