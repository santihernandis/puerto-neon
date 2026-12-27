/* Estado de la partida (S), del jugador (P) y de lo que hay en la calle. */
import { WEAPONS } from '../contenido/armas.js';
const input = { x: 0, y: 0, a: false, b: false, c: false, d: false, e: false, camDrag: 0, pitchDrag: 0, camToca: false };

const ARCOS = {};      // capítulos de cada vecino; los apunta vecino() al cargar su ficha
const fresh = () => ({ money: 150, hp: 100, armor: 0, weapon: 'pistola', ammo: { pistola: 48, bate: 1 }, outfit: 0, outfits: [0], mission: 0, packages: [], garage: [], deals: [], casas: ['casa'], hogar: 'casa', enseres: {}, x: 0, z: 0, time: 10, raceBest: 0, jobs: 0, v: 2, mapa: 2, vera: false, veraGone: false, hero: 0, heist: null, rep: 0, favors: 0, trust: 0, arcs: { ...ARCOS } });
let S = fresh();

const P = { x: 0, z: 0, y: 0, a: 0, vy: 0, car: null, inside: null, cool: 0, mesh: null, speed: 0, dead: 0, invul: 0 };
let cars = [], peds = [], cops = [], fx = [], pickups = [];
let wanted = 0, heat = 0, hidden = 0, T = 0, paused = true, started = false;
let camYaw = Math.PI, camPitch = .4, camIdle = 9;
let mission = null, waypoint = null, taxi = null;
// quien te acompaña en las misiones de dos
const mate = { x: 0, z: 0, a: 0, mesh: null, speed: 0, cool: 0, phase: 3, ride: false, hero: -1, hitT: 0, wait: 0, adios: 0 };

// pruebas y partida en línea
const melee_ = k => WEAPONS[k].melee;
const armed = () => S.weapon !== 'punos';
const TEST = { on: false, back: null, tab: 'historia', que: '', otra: null };
const NET = { on: false, host: false, pub: false, peer: null, conns: new Map(), hostConn: null, players: new Map(), id: '', name: '', code: '', t: 0, kills: 0, deaths: 0, hitBy: null, hitT: 0 };
let moon = false;

// Los demás archivos leen estas variables, pero solo se cambian desde aquí: cambia.paused(true)
const cambia = {
  moon(v) { return moon = v; },
  S(v) { return S = v; },
  hidden(v) { return hidden = v; },
  heat(v) { return heat = v; },
  cops(v) { return cops = v; },
  wanted(v) { return wanted = v; },
  camPitch(v) { return camPitch = v; },
  camYaw(v) { return camYaw = v; },
  taxi(v) { return taxi = v; },
  camIdle(v) { return camIdle = v; },
  mission(v) { return mission = v; },
  started(v) { return started = v; },
  waypoint(v) { return waypoint = v; },
  T(v) { return T = v; },
  paused(v) { return paused = v; },
};

export { ARCOS, NET, P, S, T, TEST, armed, camIdle, camPitch, camYaw, cambia, cars, cops, fresh, fx, heat, hidden, input, mate, melee_, mission, moon, paused, peds, pickups, started, taxi, wanted, waypoint };
