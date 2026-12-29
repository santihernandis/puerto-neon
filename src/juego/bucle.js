/* Bucle principal, arranque de la ciudad y de la partida. */
import { clamp, dist } from '../nucleo/utiles.js';
import { aporta, avisa, reune, toast } from '../nucleo/eventos.js';
import { CAR_TYPES } from '../contenido/vehiculos.js';
import { P, S, T, cambia, cars, cops, peds, waypoint } from '../nucleo/estado.js';
import { ponRenderer, scene } from '../motor/escena.js';
import { Q, gfx, initGfx } from '../motor/gfx.js';
import { city, places } from '../mundo/world.js';
import { buildInterior } from './interiores.js';
import { turnoGente } from '../personajes/gente.js';
import { buildCity, curbAt } from '../mundo/madrid.js';
import { aplicaRelieve, preparaRelieve } from '../mundo/relieve.js';
import { construyeCosta } from '../mundo/costa.js';
import { PARKED2 } from '../mundo/mapa2.js';
import { indexSolids, solids } from '../motor/colisiones.js';
import { updateFx } from '../motor/efectos.js';
import { preparaOclusion } from '../motor/oclusion.js';
import { poseRider } from '../vehiculos/vehiculos.js';
import { renuevaTrafico, spawnTraffic, trafficAI, trafico } from '../vehiculos/trafico.js';
import { descarga, ponPuesto } from '../vehiculos/olvido.js';
import { moveCar } from '../vehiculos/conduccion.js';
import { enPantalla, gentio, ponOUT, spawnPed, updatePeds } from '../personajes/peatones.js';
import { buildPackages, updatePickups } from './objetos.js';
import { updatePolice } from './policia.js';
import { buildGunSpots, updateGuns } from './combate.js';
import { dressPlayer, updatePlayer } from './jugador.js';
import { beacon, target, updateMission, updateTaxi } from './encargos.js';
import { updateCamera, updateSky } from './camara.js';
import { montaLuces } from './luces_calle.js';
import { updateRags } from '../personajes/ragdoll.js';
import { buildClerks, clerks, updateRob } from './robos.js';
import { guards, updateBase, updateCopter, updateRockets } from './militar.js';
import { buildDeals, updateDeals } from './negocios.js';
import { updateBubbles } from '../personajes/gestos.js';
import { updateMetro } from './metro.js';
import { updateBanco } from './banco.js';
import { conVista, enLaCalle } from './casas/vista.js';
import { updateCasas } from './casas/casas.js';
import { updateConserva } from './conservatorio.js';
// toda la gente que hay en la calle
const outdoors = () => peds.concat(cops.filter(k => !k.room), guards.filter(g => g.mesh && !g.down && !cops.includes(g)), reune('remotos'), clerks.filter(c => !c.room && !c.down));
aporta('gente', outdoors);
/* ---------- bucle ---------- */
function update(dt) {
  cambia.T(T + (dt)); updateBubbles(dt);
  updatePlayer(dt); avisa('paso', dt); ponOUT(outdoors());
  enLaCalle(() => { for (const c of [...cars]) { if (c.ai && !c.dead) trafficAI(c, dt); moveCar(c, dt); } });
  // el jugador va donde ha quedado su coche en este fotograma; si no, la cámara lo sigue con uno de retraso y el coche tiembla
  if (P.car) { const c = P.car; P.x = c.x; P.z = c.z; P.y = c.y; P.a = c.a; if (c.type === 'moto') poseRider(P.mesh, c); }
  enLaCalle(() => { renuevaTrafico(dt); descarga(dt); });
  if (T % 1 < dt) for (let i = peds.length - 1; i >= 0; i--) if (!peds[i].keep && !peds[i].room && !P.inside && dist(peds[i], P) > Q().pfar + 30 && (dist(peds[i], P) > Q().pfar + 60 || !enPantalla(peds[i].x, peds[i].z))) { scene.remove(peds[i].mesh); peds.splice(i, 1); }
  if (peds.length < gentio() && Math.random() < dt * (P.car ? 9 : 4)) enLaCalle(() => spawnPed(true));
  if (conVista()) { enLaCalle(() => updatePeds(dt, p => !p.room)); updatePeds(dt, p => p.room); } else updatePeds(dt); updateRags(dt); updateRob(dt); updatePolice(dt); updatePickups(dt); updateRockets(dt); updateGuns(dt); updateMission(dt); updateTaxi(); updateBase(dt); updateCopter(dt); updateDeals(dt); avisa('compañía', dt); updateMetro(dt); updateBanco(dt); updateConserva(dt); updateCasas(dt); avisa('vida', dt); avisa('vecinos', dt); updateFx(dt);
  updateCamera(dt); updateSky(dt); turnoGente();
  const t = target();
  beacon.visible = !!t && !P.inside;
  if (beacon.visible) { beacon.position.set(t.x, 15, t.z); beacon.rotation.y += dt; beacon.material.opacity = clamp(dist(P, t) / 60, .12, .4); }
  if (waypoint && !P.inside && dist(P, waypoint) < 7) { cambia.waypoint(null); toast('Has llegado'); }
}

const GARAGE = i => { const p = curbAt('RTO EMB', .3 + i * .09, 1, -1.6); return [p.x, p.z, p.along]; };
function parkedCars() {
  const put = (type, key, f, side, col) => { const p = curbAt(key, f, side, -1.5); ponPuesto(type, p.x, p.z, p.along + (side > 0 ? 0 : Math.PI), col); };
  put('sedan', 'RTO EMB', .62, -1, '#3a86ff'); put('moto', 'RTO EMB', .53, -1, '#ff4fa3'); put('taxi', 'CAN GAL', .5, 1); put('deportivo', 'COL VEL', .6, -1, '#ffd166'); put('poli', 'TRI QUE', .62, 1); put('furgo', 'TIR LAV', .3, -1); put('moto', 'LAT PTO', .4, 1, '#06d6a0'); put('sedan', 'ATO RSE', .3, 1); put('moto', 'ALC RNE', .6, 1, '#ff8c42');
  ponPuesto('lancha', -75, 428, 0, '#ffffff'); { const b = { x: 146, z: -524 }; ponPuesto('heli', b.x + 40, b.z + 12, 0); } { const s = solids.find(s => s.torre === 1); ponPuesto('heli', (s.x0 + s.x1) / 2, (s.z0 + s.z1) / 2, 2.4, '#2f5d8c', true); }
  for (const [t, x, z, a, col] of PARKED2) ponPuesto(t, x, z, a, col);
  S.garage.forEach((type, i) => ponPuesto(type, ...GARAGE(i), CAR_TYPES[type].colores ? CAR_TYPES[type].colores[0] : '#c77dff'));
}
function initGame(canvas) {
  initGfx(canvas); ponRenderer(gfx.renderer);
  preparaRelieve(); buildCity(); construyeCosta(); scene.add(city); indexSolids();
  ['armas', 'burger', 'ropa', 'banco', 'casino', 'disco', 'hospital', 'poli', 'coches', 'taberna', 'churros', 'mercado', 'prado', 'palacio', 'catedral', 'atocha', 'tablao', 'conservatorio', 'carboneria', 'panaderia'].forEach((id, i) => buildInterior(id, i + 1, scene));
  buildClerks(); buildPackages(); buildGunSpots(); buildDeals(); avisa('montar vecinos'); avisa('montar'); montaLuces(); aplicaRelieve(); preparaOclusion([city, ...scene.children.filter(o => o !== city && o.userData.fijo)]);
}
function startGame() {
  const home = places.find(p => p.id === 'casa');
  P.x = S.x || home.x + home.nx; P.z = S.z || home.z + home.nz; P.a = cambia.camYaw(home ? Math.atan2(home.nx, home.nz) : 0);
  if (S.hp <= 0) S.hp = 100;
  dressPlayer(); parkedCars();
  for (let i = 0; i < trafico(); i++) spawnTraffic(false);
  for (let i = 0; i < gentio(); i++) spawnPed(false);
  cambia.started(true);
}

export { GARAGE, initGame, outdoors, startGame, update };
