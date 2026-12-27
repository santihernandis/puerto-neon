/* Taxi, marcadores y ciclo de las misiones. */
import { dist, eur, pick, rand } from '../nucleo/utiles.js';
import { avisa, earn, offerMission, save, talkScene, toast } from '../nucleo/eventos.js';
import { P, S, TEST, cambia, cars, mission, taxi, waypoint } from '../nucleo/estado.js';
import { scene } from '../motor/escena.js';
import { curbAt } from '../mundo/madrid.js';
import { Snd } from '../motor/audio.js';
import { removeCar } from '../vehiculos/vehiculos.js';
import { ROADS, laneAt } from '../vehiculos/trafico.js';
/* ---------- trabajos y misiones ---------- */
const beacon = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, 30, 18, 1, true), new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: .35, side: THREE.DoubleSide, depthWrite: false }));
beacon.visible = false; scene.add(beacon);
const starter = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 7, 16, 1, true), new THREE.MeshBasicMaterial({ color: 0xc77dff, transparent: true, opacity: .45, side: THREE.DoubleSide, depthWrite: false }));
scene.add(starter);
const START = curbAt('SBE TRI', .72, 1, 2);   // junto a tu piso

function roadSpot(minD) { for (;;) { const e = pick(ROADS), p = laneAt(e, Math.random() < .5 ? 1 : -1, rand(12, Math.max(13, e.len - 12))); if (dist(p, P) > minD) return p; } }
function startTaxi() { cambia.taxi({ stage: 0, n: 0 }); nextFare(); }
function nextFare() { taxi.stage = 0; taxi.target = roadSpot(60); toast('Recoge al pasajero'); }
function updateTaxi() {
  if (!taxi || !P.car) return;
  const t = taxi.target;
  if (dist(P, t) < 5 && Math.abs(P.car.v) < 4) {
    if (taxi.stage === 0) { taxi.stage = 1; taxi.from = t; taxi.target = roadSpot(110); toast('«¡Deprisa, por favor!»'); }
    else { const pay = Math.round(40 + dist(taxi.from, t) * .5); taxi.n++; S.jobs++; earn(pay); toast(`Carrera ${taxi.n} completada\n+${pay} €`); save(); nextFare(); }
  }
}

const MISSIONS = [], mision = d => { MISSIONS.push(d); };      // cada una en src/historia/misiones/, en el orden de index.html
function startMission() {
  const d = MISSIONS[S.mission % MISSIONS.length], go = () => { cambia.mission({ d }); cambia.taxi(null); d.start(mission); toast(d.act ? d.act + '\n' + d.name : d.name, 3); };
  d.intro ? talkScene(d.intro, go) : go();
}
function failMission(why) {
  if (!mission) return;
  if (mission.d.end) mission.d.end(mission);
  if (mission.car && P.car !== mission.car && cars.includes(mission.car)) removeCar(mission.car);
  cambia.mission(null); if (why) { toast('Misión fallida\n' + why); Snd.fail(); }
}
function updateMission(dt) {
  starter.visible = !mission && !P.inside;
  if (starter.visible) {
    starter.position.set(START.x, 3.5, START.z); starter.rotation.y += dt;
    if (!P.car && !taxi && dist(P, START) < 2.5) { if (!P.onStart) { P.onStart = true; offerMission(); } } else if (dist(P, START) > 4) P.onStart = false;
    return;
  }
  if (!mission) return;
  const res = mission.d.update(mission, dt);
  if (res === true) finishMission(); else if (res) failMission(res);
}
function finishMission() {
    const m = mission, d = m.d, pay = d.pay; if (d.end) d.end(m);
    cambia.mission(null); if (d.side) { S.favors++; if (d.win) d.win(); } else S.mission++;
    earn(pay); Snd.win(); S.rep = Math.min(100, S.rep + 1);
    const msg = `${d.side ? 'ENCARGO COMPLETADO' : 'MISIÓN SUPERADA'}${pay ? `\n+${eur(pay)}` : ''}` + (!d.side && S.mission === MISSIONS.length ? '\n¡La isla de Madrid es vuestra!' : ''), out = typeof d.outro === 'function' ? d.outro(m) : d.outro;
    const fin = () => { toast(msg, 4); save(); }; if (TEST.on && !m.forzada) avisa('probada', TEST.id); out ? talkScene(out, fin) : fin();
}
function target() { return mission ? mission.target : taxi ? taxi.target : waypoint; }

export { MISSIONS, START, beacon, failMission, finishMission, mision, startMission, startTaxi, target, updateMission, updateTaxi };
