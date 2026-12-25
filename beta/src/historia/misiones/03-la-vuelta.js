import { dist } from '../../nucleo/utiles.js';
import { P, S } from '../../nucleo/estado.js';
import { isAir } from '../../vehiculos/modelos.js';
import { NODES } from '../../mundo/madrid.js';
import { Snd } from '../../motor/audio.js';
import { mision } from '../../juego/encargos.js';
mision({ name: '3 · La vuelta al centro', duo: true, pay: 1200, brief: 'Vera quiere saber si puede fiarse de tus manos. Diez puntos de control por todo el centro.',
  intro: [['vera', 'Callao, Cibeles, Neptuno, Atocha, las rondas y vuelta por Bailén. Dos minutos.'], ['nico', '¿Y si gano?'], ['vera', 'Te dejo elegir la emisora.', 'alegre']],
  start(m) { m.pts = ['CAL', 'GAL', 'CIB', 'NEP', 'ATO', 'EMB', 'PTO', 'SFR', 'ALM', 'ESP'].map(k => NODES[k]); m.i = 0; m.time = 185; m.target = m.pts[0]; }, text: m => m.i === 0 ? 'Sube a un vehículo y ve a Callao' : `Control ${m.i}/${m.pts.length} · ${Math.ceil(m.time)} s`,
  update(m, dt) { if (m.i > 0) { m.time -= dt; if (m.time <= 0) return 'Se acabó el tiempo'; } if (P.car && !isAir(P.car) && dist(P, m.target) < 16) { m.i++; Snd.coin(); if (m.i >= m.pts.length) { const t = 185 - m.time; if (!S.raceBest || t < S.raceBest) S.raceBest = t; return true; } m.target = m.pts[m.i]; } },
  outro: [['vera', 'Has cogido la curva de Neptuno como quien aparca un carrito.', 'ironia'], ['nico', '¿Eso es un cumplido?'], ['vera', 'Es un «mañana sigues aquí». No te acostumbres.']] });
