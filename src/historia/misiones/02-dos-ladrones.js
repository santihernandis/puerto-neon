import { dist } from '../../nucleo/utiles.js';
import { crime, exitCar, save, talkScene, toast } from '../../nucleo/eventos.js';
import { P, S, mate } from '../../nucleo/estado.js';
import { removeCar, spawnCar } from '../../vehiculos/vehiculos.js';
import { clearWanted } from '../../juego/policia.js';
import { mision } from '../../juego/encargos.js';
import { S_, place } from '../ayudas.js';
mision({ name: '2 · Dos ladrones y un coche', duo: true, pay: 800, brief: 'Hay un deportivo rojo aparcado frente a la Comisaría de Centro. Alguien paga por verlo en el taller.',
  intro: [['chata', 'Deportivo rojo, en la mismísima puerta de la comisaría.'], ['nico', '¿Quién aparca ahí un coche robado?'], ['chata', 'Alguien con más morro que tú. Al taller y sin rayones.', 'ironia']],
  start(m) { const p = S_('TRI QUE', .4, -1, -1.5); m.car = spawnCar('deportivo', p.x, p.z, p.along, '#ff1f3d'); m.car.keep = true; m.target = m.car; }, text: m => P.car === m.car ? 'Lleva el deportivo al taller (T)' : 'Roba el deportivo rojo',
  update(m) {
    if (m.car.dead || m.car.burn) return 'Has destrozado el coche'; const t = place('taller');
    if (P.car === m.car) { if (!m.stolen && S.vera) { m.stolen = true; crime(35); } if (!m.stolen) { m.stolen = true; talkScene([['vera', 'Ocupado.', 'enfado'], ['nico', '¿Qué haces debajo del salpicadero?', 'sorpresa'], ['vera', 'Mi trabajo. Llevo diez minutos con este puente y vienes tú a sentarte encima.', 'enfado'], ['nico', 'Nico.'], ['vera', 'Vera. Conducía ambulancias hasta que dije lo que pensaba de mi jefe. Arranca, que ese del bigote nos está mirando.', 'orgullo'], ['nico', '¿A medias?'], ['vera', 'A medias. Y si lo calas, me bajo.', 'ironia']], () => { S.vera = true; mate.ride = true; crime(35); toast('Vera Montoya se une a ti\nCambia de personaje con ⇄', 4); save(); }); } m.target = t; if (dist(P, t) < 7) { m.car.v = 0; exitCar(true); removeCar(m.car); clearWanted(); return true; } } else m.target = m.car;
  }, outro: [['vera', 'No lo has calado. Punto para ti.', 'alegre'], ['nico', 'Este taller te gusta demasiado para ser de otro.', 'calido'], ['vera', 'Era de mi padre. Se lo quedó un tipo al que llaman El Marqués, con una firma que mi padre nunca hizo.', 'triste'], ['nico', '¿Y qué vas a hacer?'], ['vera', 'De momento, cobrar. ¿Hoy cenas solo?', 'calido']] });
