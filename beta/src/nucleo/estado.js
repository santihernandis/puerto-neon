/* Estado de la partida (S), del jugador (P) y de lo que hay en la calle; armas y ropa. */
'use strict';
const input = { x: 0, y: 0, a: false, b: false, c: false, d: false, e: false, camDrag: 0, pitchDrag: 0 };
const WEAPONS = {
  punos: { name: 'Puños', dmg: 25, rate: .45, range: 2.4, melee: true },
  pistola: { name: 'Pistola', dmg: 40, rate: .38, range: 38, ammo: 36, price: 200 },
  escopeta: { name: 'Escopeta', dmg: 110, rate: .9, range: 18, ammo: 16, price: 700 },
  metra: { name: 'Subfusil', dmg: 24, rate: .11, range: 40, ammo: 120, price: 1100 },
  bate: { name: 'Bate', dmg: 60, rate: .55, range: 3.2, ammo: 1, price: 80, melee: true },
  fusil: { name: 'Fusil de asalto', dmg: 36, rate: .13, range: 58, ammo: 150, price: 2600, auto: true },
  franco: { name: 'Rifle de precisión', dmg: 240, rate: 1.3, range: 160, ammo: 12, price: 2400 },
  granada: { name: 'Granadas', dmg: 250, rate: .9, range: 30, ammo: 6, price: 500 },
  cohete: { name: 'Lanzacohetes', dmg: 250, rate: 1.4, range: 70, ammo: 5, price: 3000 },
};
const OUTFITS = [
  { name: 'Camiseta rosa', shirt: '#ff4fa3', pants: '#28376b', price: 0 },
  { name: 'Hawaiana', shirt: '#3ee6e0', pants: '#f2d492', price: 120 },
  { name: 'Traje negro', shirt: '#1d1b26', pants: '#1d1b26', price: 500 },
  { name: 'Chándal dorado', shirt: '#ffd166', pants: '#ffd166', price: 900 },
];

const fresh = () => ({ money: 150, hp: 100, armor: 0, weapon: 'pistola', ammo: { pistola: 48, bate: 1 }, outfit: 0, outfits: [0], mission: 0, packages: [], garage: [], deals: [], x: 0, z: 0, time: 10, raceBest: 0, jobs: 0, v: 2, vera: false, veraGone: false, hero: 0, heist: null, rep: 0, favors: 0, trust: 0, arcs: { paca: 0, julian: 0, samira: 0, anselmo: 0 } });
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
