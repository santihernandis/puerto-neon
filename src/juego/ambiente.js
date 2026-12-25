/* Sonido ambiente del Retiro: pájaros, fuentes, orilla del estanque, brisa y grillos. Sintetizado, según la distancia. */
import { escucha } from '../nucleo/eventos.js';
import { P, S, camYaw } from '../nucleo/estado.js';
import { rng } from '../mundo/world.js';
import { LAKE } from '../mundo/madrid.js';
import { LAGUNA } from '../mundo/palacio.js';
import { CONTORNO, DANZA, FUENTE } from '../mundo/jardin.js';
import { PLANTADOS } from '../mundo/arboleda.js';
import { AIRE } from '../mundo/aire.js';
import { Snd } from '../motor/audio.js';
const AMB = { ac: null, n: null, r: null, t: 0, canto: 0, grillo: 0, nivel: 0 };
const fuera = (x, z, c) => Math.hypot(Math.max(c.x0 - x, 0, x - c.x1), Math.max(c.z0 - z, 0, z - c.z1));
// volumen de cada cosa en un punto y a una hora: así se puede comprobar sin oírlo
function mezcla(x, z, hora, racha) {
  const parque = Math.max(0, 1 - fuera(x, z, CONTORNO) / 35), dia = Math.min(1, Math.max(0, hora - 5.8)) * Math.min(1, Math.max(0, 20.8 - hora)), cerca = (d, r) => Math.pow(Math.max(0, 1 - d / r), 2);
  const fuente = Math.max(cerca(Math.hypot(x - FUENTE.x, z - FUENTE.z), 30), cerca(Math.hypot(x - DANZA.x, z - DANZA.z), 30), cerca(Math.hypot(x - LAGUNA.x, z - LAGUNA.z), 34));
  return { fuente: fuente * .5 * parque, orilla: cerca(fuera(x, z, { x0: LAKE.x - LAKE.hw, x1: LAKE.x + LAKE.hw, z0: LAKE.z - LAKE.hd, z1: LAKE.z + LAKE.hd }), 14) * .16 * parque, brisa: (.03 + .055 * Math.max(0, racha - .5)) * parque, pajaros: dia * parque, grillos: (1 - dia) * parque };
}
function monta(ac, out) {
  const bus = ac.createGain(), buf = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate), d = buf.getChannelData(0), r = rng(4401); for (let i = 0; i < d.length; i++) d[i] = r() * 2 - 1; bus.gain.value = 0; bus.connect(out);
  const capa = (tipo, f, q, vel) => { const s = ac.createBufferSource(), k = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = buf; s.loop = true; s.playbackRate.value = vel; k.type = tipo; k.frequency.value = f; k.Q.value = q; g.gain.value = 0; s.connect(k); k.connect(g); g.connect(bus); s.start(); return { g, k }; };
  AMB.ac = ac; AMB.n = { bus, fuente: capa('bandpass', 1500, .5, 1), orilla: capa('lowpass', 420, 1.5, .5), brisa: capa('bandpass', 420, .6, .7) };
}
function silbo(t, f0, f1, dur, vol, lado) {
  const { ac, n } = AMB, o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + dur * .3); g.gain.exponentialRampToValueAtTime(.0002, t + dur); o.connect(g);
  if (ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = lado; g.connect(p); p.connect(n.bus); } else g.connect(n.bus); o.start(t); o.stop(t + dur + .02);
}
const CANTOS = [      // gorrión, mirlo, carbonero y tórtola, a grandes rasgos
  (t, v, l, r) => { const n = 2 + (r() * 4 | 0); for (let i = 0; i < n; i++) silbo(t + i * .16, 3300 + r() * 500, 4300 + r() * 500, .07, v * .7, l); },
  (t, v, l, r) => { let u = t; for (let i = 0; i < 5; i++) { const f = 1700 + r() * 1100, d = .12 + r() * .16; silbo(u, f, f * (.8 + r() * .5), d, v, l); u += d + .04; } },
  (t, v, l) => { for (let i = 0; i < 3; i++) { silbo(t + i * .34, 4700, 4550, .11, v * .6, l); silbo(t + i * .34 + .15, 3500, 3400, .13, v * .6, l); } },
  (t, v, l) => { [[0, .22], [.3, .42], [.82, .2]].forEach(([a, d]) => silbo(t + a, 520, 480, d, v * 1.1, l)); },
];
function canta(x, z, t) {      // el pájaro está en un árbol de verdad: más lejos, más flojo, y a su lado
  const r = AMB.r, c = PLANTADOS.filter(a => Math.hypot(a.x - x, a.z - z) < 38); if (!c.length) return false; const a = c[r() * c.length | 0], d = Math.hypot(a.x - x, a.z - z), g = Math.atan2(a.x - x, a.z - z) - camYaw; CANTOS[r() * 4 | 0](t, .055 / (1 + d / 14), -Math.sin(g) * .8, r); return true;
}
function grilla(t) { const f = 4100 + AMB.r() * 500, l = AMB.r() * 1.6 - .8, v = .008 + AMB.r() * .01; for (let i = 0; i < 3; i++) silbo(t + i * .045, f, f * .99, .035, v, l); }
function ambiente(ac, out, dt, x, z, hora, tapa) {
  const m = mezcla(x, z, hora, AIRE.racha.value), t = ac.currentTime; if (AMB.ac !== ac) { if (!m.brisa) return; monta(ac, out); } const n = AMB.n; AMB.nivel = m.brisa ? tapa : 0;
  n.bus.gain.setTargetAtTime(AMB.nivel, t, .4); if (!AMB.nivel) return; for (const k of ['fuente', 'orilla', 'brisa']) n[k].g.gain.setTargetAtTime(m[k] * (k === 'orilla' ? .75 + .25 * Math.sin(t * 1.1) : 1), t, .25); n.brisa.k.frequency.setTargetAtTime(300 + 260 * AIRE.racha.value, t, .5);
  if ((AMB.canto -= dt) <= 0) { AMB.canto = .5 + AMB.r() * (hora < 9 ? 1.6 : 3.4); if (AMB.r() < m.pajaros) canta(x, z, t + .02); } if ((AMB.grillo -= dt) <= 0) { AMB.grillo = .16 + AMB.r() * .4; if (AMB.r() < m.grillos) grilla(t + .02); }
}
escucha('montar', () => { AMB.r = rng(3307); });
escucha('luces', (cam, t, dentro) => { const dt = Math.min(.1, Math.max(0, t - AMB.t)); AMB.t = t; if (AMB.ac || !dentro) Snd.con((ac, out) => ambiente(ac, out, dt, P.x, P.z, S.time, dentro || P.dead || P.y > 40 ? 0 : P.car ? .35 : 1)); });
