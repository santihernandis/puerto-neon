/* Lo que lleva 10 segundos sin verse se descarga del todo. Los vehículos con sitio fijo vuelven a él, nuevos, cuando te acercas. */
import { dist } from '../nucleo/utiles.js';
import { P, cars, mission, peds } from '../nucleo/estado.js';
import { scene } from '../motor/escena.js';
import { soporte } from '../motor/colisiones.js';
import { removeCar, spawnCar } from './vehiculos.js';
import { alcance } from './trafico.js';
import { enPantalla } from '../personajes/peatones.js';
const OLVIDO = 10, HUIDA = 120, FIJOS_V = [], ESPECIAL = new Set(['caza', 'tanque', 'jeep', 'heli', 'helimil', 'helicarga']); let relojO = 0;
function traePuesto(p) { p.c = spawnCar(p.type, p.x, p.z, p.a, p.col); p.c.puesto = p; if (p.alto) p.c.y = soporte(p.x, p.z, 400); return p.c; }
// vehículo con sitio propio: el garaje, la base, el aeropuerto, el embarcadero…
function ponPuesto(type, x, z, a, col, alto) { const p = { type, x, z, a, col, alto, c: null }; FIJOS_V.push(p); return traePuesto(p); }
// el vehículo de ese tipo que haya por el mapa; si su sitio está descargado, lo trae
function delMapa(type, vale = () => true) { const p = cars.find(c => c.type === type && !c.dead && vale(c)); if (p) return p; const f = FIJOS_V.find(q => q.type === type && vale(q)); return f && traePuesto(f); }
const deLaMision = o => !!mission && Object.values(mission).some(v => v === o || Array.isArray(v) && v.includes(o));
// el último que has llevado te espera un par de minutos, o mientras estés dentro de un sitio
const teEspera = c => c === P.ultimo && !c.dead && dist(c, P) < 260 && (P.inside || c.solo < HUIDA);
function descarga(dt) {
  if (P.car) P.ultimo = P.car; else if (P.dead) P.ultimo = null; if ((relojO += dt) < .5) return; const t = relojO; relojO = 0;
  for (const c of [...cars]) {
    if (c === P.car || c.driver === 'player') { c.solo = c.sinVer = 0; continue; } c.solo = (c.solo || 0) + t; const d = dist(c, P);
    c.sinVer = !P.inside && (d < 30 || d < alcance() + 40 && enPantalla(c.x, c.z)) ? 0 : (c.sinVer || 0) + t;
    if (c.sinVer < OLVIDO || c.driver || c.ai || c.aparcado || c.chase || c.vida && c.keep || teEspera(c) || deLaMision(c) || mission && ESPECIAL.has(c.type) && c.puesto && !c.used) continue; removeCar(c);
  }
  for (const p of FIJOS_V) {
    if (p.c && cars.includes(p.c)) continue; p.c = null; const d = dist(p, P), hace = mission && ESPECIAL.has(p.type);
    if (!hace && (P.inside || d > alcance() + 20 || d < 30 || d < alcance() * .7 && enPantalla(p.x, p.z)) || cars.some(c => dist(c, p) < 4)) continue; traePuesto(p);
  }
  if (!P.inside) for (let i = peds.length - 1; i >= 0; i--) { const p = peds[i]; p.sinVer = p.room || dist(p, P) < 35 || enPantalla(p.x, p.z) ? 0 : (p.sinVer || 0) + t; if (p.sinVer > OLVIDO && !p.keep && !p.thug && !deLaMision(p)) { scene.remove(p.mesh); peds.splice(i, 1); } }
}

export { delMapa, descarga, ponPuesto };
