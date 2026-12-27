/* Sonido sintetizado: efectos y salida de la radio (radio.js) */
import { Radio } from './radio.js';
const Snd = (() => {
  let ac, master, engine, engineGain, siren, sirenGain, noiseBuf, timer;
  let on = true, musicOn = false;
  function init() {
    if (ac) { ac.resume(); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    ac = new A(); master = ac.createGain(); master.gain.value = .5; master.connect(ac.destination);
    noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const loop = (type) => { const o = ac.createOscillator(), g = ac.createGain(), f = ac.createBiquadFilter(); o.type = type; f.type = 'lowpass'; f.frequency.value = 900; g.gain.value = 0; o.connect(f); f.connect(g); g.connect(master); o.start(); return [o, g]; };
    [engine, engineGain] = loop('sawtooth');
    [siren, sirenGain] = loop('square');
    timer = setInterval(tick, 60);
  }
  function tone(f, dur, type, vol, when, slide) {
    if (!ac || !on) return;
    const t = when || ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + .02);
  }
  function noise(dur, vol, freq, when) {
    if (!ac || !on) return;
    const t = when || ac.currentTime, s = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter();
    s.buffer = noiseBuf; f.type = 'lowpass'; f.frequency.value = freq;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + dur);
  }
  function tick() { if (ac && on && musicOn && ac.state === 'running') Radio.tick(ac, master); }
  return {
    init,
    // cada arma mezcla chasquido, golpe grave y cola distintos; se atenúan con la distancia
    shot(kind, d) {
      const v = 1 / (1 + (d || 0) / 22), [crack, body, tail, f, len] = { pistola: [.5, .3, .16, 170, .22], metra: [.36, .2, .08, 210, .12], fusil: [.55, .34, .16, 130, .2], escopeta: [.7, .6, .34, 90, .42], franco: [.8, .6, .4, 75, .8], cohete: [.3, .5, .5, 60, 1] }[kind] || [.45, .28, .14, 170, .2];
      noise(.035, crack * v, 9000); noise(len * .45, body * v, 2200); noise(len * 1.6, tail * v, 700); tone(f * 1.8, len * .5, 'sine', body * v, 0, f * .4);
      if (ac && !d && (kind === 'escopeta' || kind === 'franco')) { noise(.05, .16, 3500, ac.currentTime + .38); noise(.06, .2, 2600, ac.currentTime + .52); }
    },
    // piezas sueltas para sonidos propios: nota (frecuencia, segundos, onda, volumen, retraso, frecuencia final) y soplo (segundos, volumen, corte en Hz, retraso)
    nota(f, d, onda, v, tarda, hasta) { if (ac) tone(f, d, onda || 'sine', Math.min(.3, v || .1), ac.currentTime + (tarda || 0), hasta); },
    soplo(d, v, corte, tarda) { if (ac) noise(d, Math.min(.4, v || .1), corte || 1200, ac.currentTime + (tarda || 0)); },
    punch() { noise(.09, .35, 600); },
    crash(v) { noise(.3, Math.min(.6, v), 1200); },
    boom() { noise(1.1, .9, 500); tone(80, .8, 'sine', .6, 0, 25); },
    metro(k, v) {
      if (!ac) return; const t = ac.currentTime;
      if (k === 'aviso') { tone(659, .35, 'sine', .16); tone(523, .5, 'sine', .16, t + .28); }
      else if (k === 'cierra') for (let i = 0; i < 5; i++) tone(880, .07, 'square', .05, t + i * .17);
      else if (k === 'puertas') { noise(.7, .16, 1500); tone(784, .18, 'sine', .1, t + .1); tone(988, .25, 'sine', .1, t + .28); }
      else if (k === 'llega') { noise(1, .22, 260); noise(1, .14, 600, t + 2); tone(2100, 1.6, 'sine', .018, t + 5.4, 1500); }
      else if (k === 'rueda') { noise(.11, .24 * v, 420); noise(.09, .17 * v, 340, t + .09); tone(62, .16, 'sine', .12 * v); }
      else if (k === 'pago') { tone(1175, .07, 'sine', .14); tone(1568, .12, 'sine', .14, t + .08); }
      else if (k === 'guitarra') { const a = [[220, 262, 330], [196, 247, 294], [175, 220, 262], [165, 208, 247]][Math.floor(t / 2) % 4]; for (let i = 0; i < 6; i++) tone(a[(i * 2 + (i > 2)) % 3] * (i > 3 ? 2 : 1), .5, 'triangle', .05, t + i * .16); }
    },
    // deja la salida de sonido a otra pieza, solo si está encendida
    con(f) { if (ac && on && ac.state === 'running') f(ac, master); },
    animal(k) {
      if (!ac) return; const t = ac.currentTime;
      if (k === 'remo') noise(.28, .07, 700);
      else if (k === 'alas') for (let i = 0; i < 9; i++) noise(.05, .16 * (1 - i / 11), 1500, t + i * .07);
      else if (k === 'pato') for (let i = 0; i < 3; i++) tone(430 - i * 25, .13, 'sawtooth', .06, t + i * .2, 250);
      else if (k === 'pavo') { tone(620, .35, 'sawtooth', .06, t, 1150); tone(1150, .4, 'sawtooth', .06, t + .33, 560); }
      else if (k === 'perro') for (let i = 0; i < 2; i++) { tone(390, .12, 'sawtooth', .13, t + i * .27, 170); noise(.09, .16, 1300, t + i * .27); }
      else tone(420, 1.1, 'triangle', .12, t, 690);
    },
    alarm() { tone(1250, .18, 'square', .07); if (ac) tone(950, .18, 'square', .07, ac.currentTime + .2); },
    coin() { tone(988, .08, 'square', .15); if (ac) tone(1319, .2, 'square', .15, ac.currentTime + .08); },
    win() { if (ac) [523, 659, 784, 1047].forEach((f, i) => tone(f, .25, 'triangle', .3, ac.currentTime + i * .13)); },
    fail() { if (ac) [392, 330, 262].forEach((f, i) => tone(f, .35, 'sawtooth', .18, ac.currentTime + i * .2)); },
    horn() { tone(392, .4, 'square', .2); tone(494, .4, 'square', .2); },
    engine(speed, kind, rpm) {
      if (!ac) return;
      const t = ac.currentTime, active = on && speed >= 0;
      engine.frequency.setTargetAtTime(kind === 'heli' || kind === 'helimil' ? 48 + speed : kind === 'helicarga' ? 36 + speed : rpm ? (kind === 'moto' ? 62 : 38) + rpm * (kind === 'moto' ? 190 : 118) + speed * .6 : 40 + speed * 4.2, t, .08);
      engineGain.gain.setTargetAtTime(active ? .07 : 0, t, .1);
    },
    siren(level) {
      if (!ac) return;
      const t = ac.currentTime;
      siren.frequency.setValueAtTime(Math.floor(t * 2) % 2 ? 660 : 880, t);
      sirenGain.gain.setTargetAtTime(on ? level * .05 : 0, t, .1);
    },
    music(v) { musicOn = v; Radio.start(v); },
    nextStation() { return Radio.next(); },
    toggle() { on = !on; if (ac) on ? ac.resume() : ac.suspend(); return on; },
    get enabled() { return on; },
    pause(p) { if (ac) p ? ac.suspend() : on && ac.resume(); },
  };
})();

export { Snd };
