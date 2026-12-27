import { dist } from '../../nucleo/utiles.js';
import { exitCar, save, talkScene, toast } from '../../nucleo/eventos.js';
import { SITIOS_B } from '../../contenido/banco.js';
import { P, S, cars } from '../../nucleo/estado.js';
import { interiors } from '../../juego/interiores.js';
import { ISLAND } from '../../mundo/mapa2.js';
import { Snd } from '../../motor/audio.js';
import { removeCar, spawnCar } from '../../vehiculos/vehiculos.js';
import { clearWanted } from '../../juego/policia.js';
import { mision } from '../../juego/encargos.js';
import { S_, place, ring } from '../ayudas.js';
import { HEIST_EXIT, PLANS, newHeist } from '../golpe.js';
mision({ act: 'ACTO III · El golpe', name: '9 · La pizarra', duo: m => !!(S.heist && S.heist.driver && S.heist.recon.length < 3), pay: 1000, brief: 'El Marqués guarda su fortuna en el Banco de España. Tú eliges el plan, el equipo y los preparativos. Las decisiones cambian el golpe.',
  intro: [['chata', 'El Banco de España, junto a Cibeles. Todo lo que ha robado al barrio está en esa cámara.'], ['vera', 'Hay una pizarra al fondo de la taberna. Se acabó improvisar.'], ['nico', 'Con lo bien que se nos da.', 'ironia']],
  start(m) { if (!S.heist || S.heist.done) S.heist = newHeist(); m.seen = false; },
  text(m) { const h = S.heist; return !h.plan || !h.hacker || !h.driver ? 'Decide el plan en la pizarra de la taberna (V)' : h.recon.length < 3 ? `Reconoce el banco por dentro (${h.recon.length}/3)` : !h.gear ? (m.van && P.car === m.van ? 'Lleva el vehículo a la taberna (V)' : PLANS[h.plan].gear) : !h.car ? 'Deja un coche rápido o una moto en la salida de emergencia, detrás del banco' : 'Vuelve a la pizarra'; },
  update(m) {
    const h = S.heist, tab = place('taberna'); ring.visible = false;
    if (!h.plan || !h.hacker || !h.driver) { m.target = tab; return; }
    if (h.recon.length < 3) { m.target = place('banco'); const r = interiors.banco; if (P.inside !== r) return; const spots = [[SITIOS_B.tablon[0] + 1.2, SITIOS_B.tablon[1]], [SITIOS_B.turno[0] - 1.4, SITIOS_B.turno[1]], [SITIOS_B.maqueta[0] + 2.2, SITIOS_B.maqueta[1]]].map(q => [r.ox + q[0], q[1]]), i = [0, 1, 2].find(k => !h.recon.includes(k)); ring.visible = true; ring.position.set(spots[i][0], .3, spots[i][1]);
      if (Math.hypot(P.x - spots[i][0], P.z - spots[i][1]) < 1.8) { h.recon.push(i); Snd.coin(); talkScene([[['vera', 'Las cámaras barren el vestíbulo. En el tablón pone que la supervisora de limpieza se llama Remedios.'], ['nico', 'El vigilante canta la clave de hoy al relevo: «Azotea 12». Discreto no es.'], ['vera', 'Una maqueta del banco, con sus cinco controles: arco, tarjeta, clave, mano y cámara. Y un montacargas de limpieza que sube del Sótano 2. Qué detalle.']][i]]); save(); } return; }
    if (!h.gear) {
      if (h.plan === 'sigilo') { m.target = { x: ISLAND.x, z: ISLAND.z - 8 }; if (!P.car && P.y < 2 && dist(P, m.target) < 5) { h.gear = true; Snd.coin(); toast('Inhibidor conseguido'); save(); } return; }
      if (h.plan === 'disfraz' && (!m.van || !cars.includes(m.van) || m.van.dead)) { const p = S_('EMB ARG', .75, -1, -1.6); m.van = spawnCar('furgo', p.x, p.z, p.along, '#d8f0ea'); m.van.keep = true; }
      if (h.plan === 'bruto') m.van = P.car && P.car.type === 'jeep' ? P.car : cars.filter(c => c.type === 'jeep' && !c.dead && c.x > 540)[0] || cars.find(c => c.type === 'jeep' && !c.dead) || spawnCar('jeep', 542, 40, 1.57, '#5f6b45');
      m.target = P.car === m.van ? tab : m.van; if (P.car === m.van && dist(P, tab) < 13) { h.gear = true; const v = m.van; exitCar(true); removeCar(v); m.van = null; clearWanted(); Snd.coin(); toast('Material listo'); save(); } return;
    }
    if (!h.car) { m.target = HEIST_EXIT; const c = P.car; if (c && !c.t.air && !c.t.big && c.t.max >= 34 && dist(P, HEIST_EXIT) < 6 && Math.abs(c.v) < 4) { h.car = c.type; exitCar(true); removeCar(c); Snd.coin(); toast('Vehículo de huida preparado'); save(); } return; }
    m.target = tab; if (P.inside && P.inside.id === 'taberna') return true;
  }, end() { ring.visible = false; }, outro: [['wifi', 'Señores, señora: el sistema es del siglo pasado. Como yo, pero sin encanto.', 'orgullo'], ['vera', 'Descansad. Cuando queráis, vamos.']] });
