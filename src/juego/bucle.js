/* Bucle principal, arranque de la ciudad y de la partida. */
'use strict';
// toda la gente que hay en la calle
const outdoors = () => peds.concat(cops.filter(k => !k.room), guards.filter(g => g.mesh && !g.down && !cops.includes(g)), reune('remotos'), clerks.filter(c => !c.room && !c.down));
aporta('gente', outdoors);
/* ---------- bucle ---------- */
function update(dt) {
  cambia.T(T + (dt)); updateBubbles(dt);
  updatePlayer(dt); ponOUT(outdoors());
  for (const c of [...cars]) { if (c.ai && !c.dead) trafficAI(c, dt); moveCar(c, dt); }
  for (const c of [...cars]) if ((c.driver === 'npc' && !c.keep && dist(c, P) > 230) || (c.traffic && !c.driver && !c.used && !P.inside && dist(c, P) > 130)) removeCar(c);
  if (cars.filter(c => c.ai).length < Q().cars && Math.random() < dt * 2) spawnTraffic(true);
  if (T % 1 < dt) for (let i = peds.length - 1; i >= 0; i--) if (!peds[i].keep && !P.inside && dist(peds[i], P) > Q().pfar + 60) { scene.remove(peds[i].mesh); peds.splice(i, 1); }
  if (peds.length < Q().peds && Math.random() < dt * 2) spawnPed(true);
  updatePeds(dt); updateRags(dt); updateRob(dt); updatePolice(dt); updatePickups(dt); updateRockets(dt); updateGuns(dt); updateMission(dt); updateTaxi(); updateBase(dt); updateCopter(dt); updateDeals(dt); avisa('compañía', dt); updateMetro(dt); avisa('vida', dt); avisa('vecinos', dt); updateFx(dt);
  updateCamera(dt); updateSky(dt);
  const t = target();
  beacon.visible = !!t && !P.inside;
  if (beacon.visible) { beacon.position.set(t.x, 15, t.z); beacon.rotation.y += dt; beacon.material.opacity = clamp(dist(P, t) / 60, .12, .4); }
  if (waypoint && !P.inside && dist(P, waypoint) < 7) { cambia.waypoint(null); toast('Has llegado'); }
}

const GARAGE = i => { const p = curbAt('SBE TRI', .28 + i * .09, 1, -1.6); return [p.x, p.z, p.along]; };
function parkedCars() {
  const put = (type, key, f, side, col) => { const p = curbAt(key, f, side, -1.5); spawnCar(type, p.x, p.z, p.along + (side > 0 ? 0 : Math.PI), col); };
  put('sedan', 'SBE TRI', .7, -1, '#3a86ff'); put('moto', 'SBE TRI', .6, -1, '#ff4fa3'); put('taxi', 'SOL CAN', .5, 1); put('deportivo', 'COL VEL', .6, -1, '#ffd166'); put('poli', 'TRI QUE', .62, 1); put('furgo', 'TIR LAV', .3, -1); put('moto', 'LAT PTO', .4, 1, '#06d6a0'); put('sedan', 'ATO RSE', .3, 1); put('moto', 'ALC RNE', .6, 1, '#ff8c42');
  spawnCar('lancha', 67, 312, 0, '#ffffff'); { const b = { x: 212, z: -330 }; spawnCar('heli', b.x + 40, b.z + 12, 0); }
  for (const [t, x, z, a, col] of PARKED2) spawnCar(t, x, z, a, col).keep = true;
  S.garage.forEach((type, i) => spawnCar(type, ...GARAGE(i), '#c77dff'));
}
function initGame(canvas) {
  initGfx(canvas); ponRenderer(gfx.renderer);
  buildCity(); scene.add(city); indexSolids();
  ['casa', 'armas', 'burger', 'ropa', 'banco', 'casino', 'disco', 'hospital', 'poli', 'coches', 'taberna', 'churros', 'mercado', 'prado', 'palacio', 'catedral', 'atocha', 'tablao'].forEach((id, i) => buildInterior(id, i, scene));
  buildClerks(); buildPackages(); buildGunSpots(); buildDeals(); avisa('montar vecinos'); scene.add(chute, spot); avisa('montar'); montaLuces();
}
function startGame() {
  const home = places.find(p => p.id === 'casa');
  P.x = S.x || home.x + home.nx; P.z = S.z || home.z + home.nz; P.a = cambia.camYaw(home ? Math.atan2(home.nx, home.nz) : 0);
  if (S.hp <= 0) S.hp = 100;
  dressPlayer(); parkedCars();
  for (let i = 0; i < Q().cars; i++) spawnTraffic(false);
  for (let i = 0; i < Q().peds; i++) spawnPed(false);
  cambia.started(true);
}
