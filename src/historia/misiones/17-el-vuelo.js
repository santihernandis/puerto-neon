import { angDiff, dist } from '../../nucleo/utiles.js';
import { avisa, exitCar, hurt, toast } from '../../nucleo/eventos.js';
import { P, S, cambia, cars } from '../../nucleo/estado.js';
import { TERMI } from '../../mundo/terminal.js';
import { EMBARQUES } from '../../mundo/aeropuerto.js';
import { removeCar, spawnCar } from '../../vehiculos/vehiculos.js';
import { mision } from '../../juego/encargos.js';
import { ponRota, revienta, sede } from '../../juego/torre_rota.js';
const avion4 = () => { const x = EMBARQUES[TERMI.pasarelas[3].k]; return cars.find(c => c.type === 'reactor' && !c.dead && !c.used && Math.hypot(c.x - x, c.z + 235) < 5) || spawnCar('reactor', x, -235, 0, '#f4f4f2'); };
mision({ name: '17 · El vuelo', pay: 40000, brief: 'La cúpula del Consorcio Almena está sentada en la puerta cuatro. Su sede, vacía y con las luces puestas. Toma el avión, apunta a la torre y salta antes de llegar.',
  intro: [['nico', 'Un avión, una torre y un paracaídas.', 'serio'], ['vera', 'Dime que el paracaídas lo has probado.', 'miedo'], ['nico', 'He probado los otros dos.', 'ironia'], ['chata', 'Tú vuelve entero, que el toldo no se cuelga solo.', 'calido']],
  start(m) { m.step = 0; if (S.torre) { S.torre = 0; ponRota(0); } m.c = avion4(); m.c.trajes = true; m.c.pasaje = 13; m.c.tripula = 2; const q = TERMI.pasarelas[3]; m.target = { x: q.x, z: q.z }; },
  text: m => m.step === 3 ? 'Abre el paracaídas y mira' : m.step === 2 ? (m.listo ? '¡SALTA AHORA!' : 'Apunta a la primera torre y acércate') : m.step ? 'Despega: a la pista y a fondo' : P.inside && P.inside.id === 'avion' ? 'Toma la cabina de mando' : 'Embarca por la pasarela de la puerta 4',
  update(m, dt) {
    const c = m.c, q = sede(); if (m.step < 3 && (!cars.includes(c) || c.dead || c.burn)) return 'Te has cargado el avión en el sitio equivocado';
    if (!m.step) { if (P.car === c) m.step = 1; return; } if (m.step === 1) { m.target = { x: -1660, z: -430 }; if (P.car === c && c.y > 25) { m.step = 2; m.target = { x: q.x, z: q.z }; avisa('rótulo', 'Regina', '¿Quién pilota este avión? ¡He preguntado que quién pilota!', 'regina'); } return; }
    const d = dist(c, q);
    if (m.step === 2) {
      const f = Math.abs(angDiff(Math.atan2(q.x - c.x, q.z - c.z), c.a)); m.listo = d < 620 && f < .4 && c.y > 45 && c.y < q.h + 40;
      if (P.car !== c && !P.inside) { if (!m.listo && !(m.ultimo > 0)) return 'Has saltado antes de tiempo'; m.step = 3; m.va = Math.max(55, c.v); c.driver = 'auto'; cambia.camYaw(Math.atan2(q.x - P.x, q.z - P.z)); cambia.camIdle(-6); avisa('rótulo', 'Regina', '¡Que se ha tirado el piloto! ¡Y esa es mi torre!', 'regina'); return; }
      m.ultimo = m.listo ? .6 : (m.ultimo || 0) - dt; if (d < 30 && c.y < q.h) { if (P.car === c) exitCar(true); revienta(c.x, c.y, c.z); removeCar(c); hurt(999); return 'Había que saltar antes'; } return;
    }
    if (m.step === 3 && !m.hecho) {      // sin nadie a los mandos, sigue recto hasta la sede
      const k = angDiff(Math.atan2(q.x - c.x, q.z - c.z), c.a); c.a += k * Math.min(1, dt * 2.6); c.v = m.va; c.vy = 0; c.pitch = Math.max(-.6, Math.min(.5, Math.atan2(q.golpe - c.y, Math.max(20, d)))); c.y += Math.sin(c.pitch) * c.v * dt; c.mesh.rotation.x = -c.pitch; c.mesh.rotation.z *= 1 - dt; cambia.camYaw(Math.atan2(c.x - P.x, c.z - P.z)); cambia.camIdle(-1);
      if (d < 24 || !cars.includes(c) || c.dead) { m.hecho = .01; revienta(q.x + (c.x - q.x) * .5, q.golpe, q.z + (c.z - q.z) * .5); if (cars.includes(c)) removeCar(c); toast('El Consorcio Almena\nha cerrado', 4); } return;
    }
    m.hecho += dt; if (m.hecho > 5 && !P.air && !P.chute && P.y < 260) return P.dead ? 'Casi' : true; if (m.hecho > 90) return true;
  }, end(m) { if (m.hecho) { S.torre = 2; cambia.heat(12); cambia.wanted(1); } },
  outro: [['robles', 'Accidente aéreo. Piloto desconocido. Y un consejo de administración que ya no levanta la mano.', 'serio'], ['chata', 'El barrio sigue donde estaba. Y el toldo nuevo es más feo, pero es nuestro.', 'alegre'], ['vera', '¿Qué van a hacer con la torre?', 'duda'], ['nico', 'Obras. En Madrid todo acaba en obras.', 'ironia']] });
