/* Sonido sintetizado: efectos y tres emisoras originales generadas al vuelo */
'use strict';
const Snd = (() => {
  let ac, master, engine, engineGain, siren, sirenGain, noiseBuf, timer, step = 0, next = 0;
  let station = 1, on = true, musicOn = false;
  const STATIONS = [
    { name: 'Radio apagada' },
    { name: 'Neón FM', bpm: 104, wave: 'sawtooth', bass: [45, 45, 41, 43], lead: [69, 72, 76, 72, 74, 71, 67, 71] },
    { name: 'La Caribeña', bpm: 96, wave: 'triangle', bass: [48, 53, 55, 53], lead: [72, 76, 79, 76, 77, 81, 79, 74] },
    { name: 'Bajo Fondo', bpm: 128, wave: 'square', bass: [38, 38, 36, 41], lead: [62, 65, 62, 69, 60, 65, 67, 65] },
  ];
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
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
  function tick() {
    const s = STATIONS[station];
    if (!ac || !on || !musicOn || !s.bpm) { next = 0; return; }
    if (next < ac.currentTime) next = ac.currentTime + .05;
    const sp = 60 / s.bpm / 2;
    while (next < ac.currentTime + .2) {
      const bar = (step >> 3) % 4, k = step % 8;
      if (k % 2 === 0) tone(110, .16, 'sine', .35, next, 40);
      if (k === 2 || k === 6) noise(.12, .14, 4000, next);
      noise(.03, .05, 9000, next);
      if (k !== 1 && k !== 5) tone(hz(s.bass[bar]) * (k % 4 === 3 ? 2 : 1), sp * .8, s.wave, .09, next);
      if ((step * 5 + bar) % 3 !== 0) tone(hz(s.lead[(k + bar * 2) % 8]), sp * .7, 'triangle', .07, next);
      step++; next += sp;
    }
  }
  return {
    init,
    // cada arma mezcla chasquido, golpe grave y cola distintos; se atenúan con la distancia
    shot(kind, d) {
      const v = 1 / (1 + (d || 0) / 22), [crack, body, tail, f, len] = { pistola: [.5, .3, .16, 170, .22], metra: [.36, .2, .08, 210, .12], fusil: [.55, .34, .16, 130, .2], escopeta: [.7, .6, .34, 90, .42], franco: [.8, .6, .4, 75, .8], cohete: [.3, .5, .5, 60, 1] }[kind] || [.45, .28, .14, 170, .2];
      noise(.035, crack * v, 9000); noise(len * .45, body * v, 2200); noise(len * 1.6, tail * v, 700); tone(f * 1.8, len * .5, 'sine', body * v, 0, f * .4);
      if (ac && !d && (kind === 'escopeta' || kind === 'franco')) { noise(.05, .16, 3500, ac.currentTime + .38); noise(.06, .2, 2600, ac.currentTime + .52); }
    },
    punch() { noise(.09, .35, 600); },
    crash(v) { noise(.3, Math.min(.6, v), 1200); },
    boom() { noise(1.1, .9, 500); tone(80, .8, 'sine', .6, 0, 25); },
    alarm() { tone(1250, .18, 'square', .07); if (ac) tone(950, .18, 'square', .07, ac.currentTime + .2); },
    coin() { tone(988, .08, 'square', .15); if (ac) tone(1319, .2, 'square', .15, ac.currentTime + .08); },
    win() { if (ac) [523, 659, 784, 1047].forEach((f, i) => tone(f, .25, 'triangle', .3, ac.currentTime + i * .13)); },
    fail() { if (ac) [392, 330, 262].forEach((f, i) => tone(f, .35, 'sawtooth', .18, ac.currentTime + i * .2)); },
    horn() { tone(392, .4, 'square', .2); tone(494, .4, 'square', .2); },
    engine(speed, kind) {
      if (!ac) return;
      const t = ac.currentTime, active = on && speed >= 0;
      engine.frequency.setTargetAtTime(kind === 'heli' ? 48 + speed : 40 + speed * 4.2, t, .08);
      engineGain.gain.setTargetAtTime(active ? .07 : 0, t, .1);
    },
    siren(level) {
      if (!ac) return;
      const t = ac.currentTime;
      siren.frequency.setValueAtTime(Math.floor(t * 2) % 2 ? 660 : 880, t);
      sirenGain.gain.setTargetAtTime(on ? level * .05 : 0, t, .1);
    },
    music(v) { musicOn = v; },
    nextStation() { station = (station + 1) % STATIONS.length; return STATIONS[station].name; },
    toggle() { on = !on; if (ac) on ? ac.resume() : ac.suspend(); return on; },
    get enabled() { return on; },
    pause(p) { if (ac) p ? ac.suspend() : on && ac.resume(); },
  };
})();
