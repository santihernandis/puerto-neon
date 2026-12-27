/* Interiores de los locales. */
import { bx, canvasTex, glow, lin, mat, seeded, std } from '../motor/gfx.js';
import { cristalCalle } from '../motor/luz_sala.js';
import { floorTex } from '../mundo/world.js';
import { construyeComercio, sueltaComercio } from '../mundo/comercios.js';
import { makePerson } from '../personajes/persona.js';
import { makeCar } from '../vehiculos/modelos.js';
import { preparaBanco } from './banco.js';
import { preparaConservatorio } from './conservatorio.js';
/* ---------- interiores ---------- */
// cuadros inventados: manchas, horizontes y figuras geométricas
function abstractArt(n) {
  const r = seeded(70 + n * 13), pal = [['#22313f', '#c79a3a', '#8c2f2f', '#e8dcc0'], ['#3b2416', '#d98a4a', '#f0d9a0', '#4d7a6a'], ['#101820', '#4d7a9a', '#d8d2c4', '#c94f5d']][n % 3];
  return canvasTex(256, 192, (g, w, h) => { const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, pal[1]); d.addColorStop(.55, pal[3]); d.addColorStop(1, pal[0]); g.fillStyle = d; g.fillRect(0, 0, w, h); for (let k = 0; k < 26; k++) { g.globalAlpha = .25 + r() * .5; g.fillStyle = pal[(r() * 4) | 0]; g.beginPath(); n % 2 ? g.ellipse(r() * w, h * (.35 + r() * .6), 8 + r() * 44, 5 + r() * 26, r() * 3, 0, 7) : g.rect(r() * w, r() * h, 10 + r() * 60, 6 + r() * 40); g.fill(); } g.globalAlpha = 1; });
}

const interiors = {};
// color y fuerza de las lámparas de cada local
const LUZ_LOCAL = { casa: ['#ffdca8', .85], taberna: ['#ffd29c', 1.4], tablao: ['#ff9d6a', 1.1], casino: ['#ffcf8a', .8], disco: ['#b06cff', .55], catedral: ['#ffdfae', .7], prado: ['#fff0d6', 1], hospital: ['#e6f6ff', 1.25], poli: ['#e2efff', 1.05], armas: ['#ffe2b8', .85], palacio: ['#ffd99a', 1] };
// luces propias de algunos locales: vidrieras, pista, pantallas, rótulos
const LUZ_EXTRA = { disco: [-4, 0, 4].map((x, i) => ({ x, y: 1, z: 0, c: ['#ff4fa3', '#3ee6e0', '#ffd166'][i], i: 5 })), casa: [{ x: 4.4, y: 1.9, z: -5.8, c: '#3ee6e0', i: 1.8 }], catedral: [0, 1, 2, 3].flatMap(i => [-1, 1].map(s => ({ x: s * 8.3, y: 2.8, z: -7 + i * 4.6, c: ['#4d8dff', '#ff5964', '#ffd166', '#7dd87d'][i], i: 2.2 }))), churros: [{ x: 0, y: 3.2, z: -6.2, c: '#ffcf8a', i: 5 }], casino: [-3, 0, 3].map(z => ({ x: -6.4, y: 1.6, z, c: '#3ee6e0', i: 1.6 })), hospital: [{ x: 0, y: 3, z: -6.2, c: '#ff6b6b', i: 1.6 }] };
const oscuro = c => '#' + new THREE.Color(c).lerp(new THREE.Color('#d8d2c6'), .45).multiplyScalar(.8).getHexString();
function buildInterior(id, idx, scene) {
  if (id === 'banco') return interiors[id] = preparaBanco(scene, makePerson('#2f6b4f', '#333'));
  if (id === 'conservatorio') return interiors[id] = preparaConservatorio(scene);
  const ox = 2000 + idx * 100, oz = 0, [W, D] = { prado: [32, 16], palacio: [30, 18], catedral: [18, 26], atocha: [34, 18], mercado: [26, 16], tablao: [20, 16] }[id] || [18, 14];
  const g = new THREE.Group(); g.position.set(ox, 0, oz); scene.add(g); g.userData.local = true;
  const theme = {
    casa: ['#a9794f', '#d9cbb8'], armas: ['#6a5a4a', '#6b3a34'], burger: ['#d8d0c2', '#c98a1c'], ropa: ['#b99c7c', '#8d7a9c'],
    casino: ['#7a1f3d', '#2b1035'], disco: ['#1a1230', '#3b1a55'], hospital: ['#e8f4f8', '#9fd0d8'],
    poli: ['#8b93a5', '#2f4a80'], coches: ['#cfd6d8', '#3c7a74'], taberna: ['#8a5a3a', '#7a2f2a'], churros: ['#e9e2d2', '#2f5d50'], mercado: ['#b9b2a4', '#23382f'], prado: ['#8a6a48', '#6b2f33'],
    palacio: ['#d8cbb0', '#8c6d2f'], catedral: ['#cfcabd', '#b8b0a0'], atocha: ['#c9c2b4', '#a5523c'], tablao: ['#6b3f2a', '#5a1f28'],
  }[id];
  bx(g, 0, -.52, 0, W, 1, D, '#3a342f');
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(W, D), std({ map: floorTex(['casa', 'armas', 'ropa', 'taberna', 'tablao', 'prado'].includes(id) ? 'wood' : id === 'casino' ? 'carpet' : 'tile', theme[0]), roughness: id === 'casino' ? .95 : .35 }, .6));
  fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; g.add(fl);
  for (const [x, z, w, d] of [[0, -D / 2 + .06, W, .12], [-W / 2 + .06, 0, .12, D], [W / 2 - .06, 0, .12, D]]) { bx(g, x, .14, z, w, .28, d, '#e9e4da'); bx(g, x, 4.42, z, w, .16, d, '#e9e4da'); }
  const wall = (x, z, ry, len) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(len, 4.5), mat(theme[1]));
    m.position.set(x, 2.25, z); m.rotation.y = ry; m.receiveShadow = true; g.add(m);
  };
  wall(0, -D / 2, 0, W); wall(0, D / 2, Math.PI, W); wall(-W / 2, 0, Math.PI / 2, D); wall(W / 2, 0, -Math.PI / 2, D);
  const techo = new THREE.Mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshLambertMaterial({ color: lin(oscuro(theme[1])) })); techo.position.y = 4.5; techo.rotation.x = Math.PI / 2; g.add(techo);
  // plafones del techo y claridad que entra por la puerta: de ahí sale toda la luz de la sala
  const focos = [{ x: 0, y: 1.6, z: D / 2 - .3, i: 5, dia: true, al: 11 }], [tono, fuerza] = LUZ_LOCAL[id] || ['#ffe9c4', 1]; const nl = Math.max(2, Math.round(W / 7));
  for (let i = 0; i < nl; i++) for (const z of D > 15 ? [-D / 4, D / 4] : [-.6]) { const x = -W / 2 + W * (i + .5) / nl; bx(g, x, 4.44, z, 1.5, .1, .56, '#8a8d8c'); bx(g, x, 4.38, z, 1.36, .05, .44, glow(tono)); focos.push({ x, y: 4.1, z, c: tono, i: 16 * fuerza }); }
  { const p = cristalCalle(); bx(g, 0, 1.25, D / 2 - .04, 2.6, 2.5, .06, '#3a2a20'); for (const s of [-1, 1]) bx(g, s * .6, 1.3, D / 2 - .09, 1.05, 2.1, .04, p); }
  bx(g, 0, .03, D / 2 - .6, 3, .05, 1.2, '#2b3a40'); bx(g, 0, .04, D / 2 - .1, 3, .06, .12, glow('#3ee6e0'));
  const boxes = [];
  const furn = (x, z, w, h, d, c, y) => { bx(g, x, y === undefined ? h / 2 : y, z, w, h, d, c); if (y === undefined) boxes.push({ x0: ox + x - w / 2, x1: ox + x + w / 2, z0: z - d / 2, z1: z + d / 2, h }); };
  const gente = [], person = (x, z, shirt, ry, who) => { const p = makePerson(shirt, '#333', null, who && { id: who }); p.position.set(x, 0, z); p.rotation.y = ry || 0; g.add(p); gente.push({ x: ox + x, z, room: true, fija: true }); return p; };
  const extra = { dancers: [] };
  if (!['casa', 'disco', 'palacio', 'catedral'].includes(id)) { furn(0, -3.6, 7, 1.15, 1.2, '#5a3d2b'); bx(g, 0, 1.19, -3.6, 7.3, .09, 1.4, '#d8d2c6'); for (let k = -3; k <= 3; k++) bx(g, k * 1.05, .6, -2.98, .9, .8, .04, '#6d4b36'); extra.clerk = person(0, -5.2, id === 'hospital' ? '#ffffff' : id === 'poli' ? '#1c2f66' : theme[1], 0, { taberna: 'chata', poli: 'robles' }[id]); }

  if (id === 'taberna') {
    for (const x of [-6, 6]) for (const z of [-.5, 3.5]) { bx(g, x, .8, z, 1.6, .1, 1.6, '#6b4227'); furn(x, z, .3, .8, .3, '#4a2d1a'); for (const s of [-1.1, 1.1]) furn(x + s, z, .45, .5, .45, '#5a3a24'); }
    for (let k = -3; k <= 3; k++) { bx(g, k * 1.1, 2.6, -6.7, .9, .08, .4, '#4a2d1a'); for (let j = 0; j < 4; j++) bx(g, k * 1.1 - .3 + j * .2, 2.85, -6.7, .1, .4, .1, ['#3f6f3a', '#7a2f2a', '#c79a3a'][(j + k + 9) % 3]); }
    furn(7.6, -5.4, 1.6, 1.6, 1.6, '#7a5030'); bx(g, -8.7, 2.2, -3, .1, 2.2, 3.6, '#5a3a24'); bx(g, -8.62, 2.2, -3, .06, 1.9, 3.3, '#efe6cf'); for (const [y, z, c] of [[2.7, -4, '#4d7a9a'], [2.5, -2.6, '#c94f5d'], [1.8, -3.4, '#5f7f3c'], [1.7, -2.2, '#c79a3a']]) bx(g, -8.56, y, z, .04, .5, .7, c);
    person(6, 1.2, '#4d7a9a', 0); person(-6, 5, '#8a6a3a', Math.PI);
  } else if (id === 'churros') {
    for (const x of [-6, 6]) for (const z of [-1, 3]) { bx(g, x, .85, z, 1.7, .08, 1.7, '#f2efe6'); furn(x, z, .25, .8, .25, '#2b2b2b'); bx(g, x, .95, z, .3, .16, .3, '#fff'); bx(g, x + .4, .95, z, .5, .08, .1, '#c98a4b'); furn(x - 1.2, z, .5, .5, .5, '#2f5d50'); }
    bx(g, 0, 3.3, -6.8, 7, 1, .15, glow('#ffcf8a')); person(-6, 4.3, '#c94f5d', Math.PI);
  } else if (id === 'mercado') {
    ['#c94f5d', '#e0b44a', '#5f7f3c', '#4d7a9a', '#c98a4b', '#9a6fb0'].forEach((c, i) => { const x = (i % 3 - 1) * 8 + (i < 3 ? 0 : 0), z = i < 3 ? -6.4 : 3; if (i === 1 && z < 0) return; furn(x, z, 5, 1.1, 1.6, '#e6dfd0'); bx(g, x, 3, z, 5.4, .1, 2.4, c); for (const s of [-2.5, 2.5]) bx(g, x + s, 1.6, z - .6, .08, 2.9, .08, '#333'); for (let k = 0; k < 8; k++) bx(g, x - 2 + k * .56, 1.25, z, .4, .25 + (k % 3) * .1, .8, ['#c94f5d', '#e0b44a', '#5f7f3c', '#e8e2d2'][(k + i) % 4]); person(x, z - 1.4, c, 0); });
    person(-4, 1, '#dddddd', 2); person(5, 6, '#4361ee', 3);
  } else if (id === 'prado') {
    for (let k = 0; k < 7; k++) { const x = -13 + k * 4.3, w = 2.2 + (k % 3) * .5; if (k === 3) continue; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 2), new THREE.MeshLambertMaterial({ map: abstractArt(k) })); m.position.set(x, 2.4, -D / 2 + .2); bx(g, x, 2.4, -D / 2 + .1, w + .4, 2.4, .12, '#c79a3a'); g.add(m); }
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 1.9), new THREE.MeshLambertMaterial({ map: abstractArt(9 + k + (s > 0 ? 3 : 0)) })); m.position.set(s * (W / 2 - .2), 2.3, -4 + k * 4); m.rotation.y = -s * Math.PI / 2; bx(g, s * (W / 2 - .1), 2.3, -4 + k * 4, .12, 2.3, 3.2, '#c79a3a'); g.add(m); }
    furn(-8, 1.5, 3, .5, 1, '#5a3a24'); furn(8, 1.5, 3, .5, 1, '#5a3a24'); person(12, -5, '#24303f', 0); person(-9, -4, '#e0b44a', Math.PI); person(6, -3, '#c94f5d', Math.PI);
  } else if (id === 'palacio') {
    bx(g, 0, .03, 0, 4, .04, D - 1, '#8c1f2f'); for (const x of [-10, 10]) for (const z of [-6, 0, 6]) { furn(x, z, 1, 4.4, 1, '#efe6d2'); bx(g, x, .3, z, 1.4, .6, 1.4, '#c79a3a'); }
    furn(0, -7, 6, .5, 3, '#8c1f2f'); furn(0, -7.4, 1.6, 2.4, 1, '#c79a3a', 1.6); bx(g, 0, 1.3, -6.9, 1.1, .3, 1, '#8c1f2f'); bx(g, 0, 3.4, -8.6, 7, 2, .2, '#5a1420'); for (const x of [-5, 5]) { bx(g, x, 3.6, 0, 1.6, .2, 1.6, '#c79a3a'); bx(g, x, 3.9, 0, 1, .3, 1, glow('#ffe9b8')); } for (const x of [-13, 13]) for (const z of [-3, 3]) furn(x, z, 1.4, 1.1, 2.6, '#6b4a2b'); person(-3, -4, '#24303f', 0); person(3, -4, '#24303f', 0); person(8, 3, '#e0b44a', 2);
  } else if (id === 'catedral') {
    for (let z = -4; z <= 9; z += 2.2) for (const x of [-4.4, 4.4]) furn(x, z, 5, .8, .6, '#6b4a2b'); furn(0, -10, 5, 1.1, 1.6, '#efe6d2'); bx(g, 0, 3, -12.6, 5, 3.6, .3, '#c79a3a'); bx(g, 0, 3, -12.4, .3, 2.6, .1, '#fff4d0'); bx(g, 0, 3.5, -12.4, 1.5, .3, .1, '#fff4d0'); ['#4d8dff', '#ff5964', '#ffd166', '#7dd87d'].forEach((c, i) => { for (const s of [-1, 1]) bx(g, s * 8.85, 2.8, -7 + i * 4.6, .1, 2.6, 1.4, glow(c)); }); person(0, -11.2, '#f4efe2', 0); person(-3.4, 1.4, '#6b705c', Math.PI);
  } else if (id === 'atocha') {
    for (const x of [-11, 11]) { furn(x, 1, 8, .5, 7, '#b5ab96'); bx(g, x, .52, 1, 7.6, .1, 6.6, '#5a4630'); for (let k = 0; k < 9; k++) { const px = x - 3 + (k % 3) * 3, pz = -1.4 + ((k / 3) | 0) * 2.4, h = 1.4 + (k * 7 % 5) * .45; bx(g, px, .5 + h / 2, pz, .16, h, .16, '#7a644e'); for (let a = 0; a < 5; a++) { const f = bx(g, px + Math.cos(a * 1.26) * .55, .6 + h, pz + Math.sin(a * 1.26) * .55, 1.2, .06, .34, '#4f7a35'); f.rotation.y = -a * 1.26; f.rotation.z = -.35; } } }
    bx(g, 0, 3.3, -8.7, 12, 1.4, .15, '#111'); for (let k = 0; k < 4; k++) bx(g, -2, 3.75 - k * .3, -8.6, 7, .12, .05, glow('#ffb84a')); furn(-4.6, 5, 3, .5, .8, '#8a6242'); furn(4.6, 5, 3, .5, .8, '#8a6242'); person(-5, 4, '#4361ee', 0); person(5, 6.5, '#e0b44a', 3); person(3, 1, '#c94f5d', 1);
  } else if (id === 'tablao') {
    furn(6.4, -1.4, 6, .5, 6, '#4a2d1a'); bx(g, 9.7, 2.6, -1.4, .1, 3, 5.6, '#8c1f2f'); extra.dancers = [person(5.6, -.4, '#d11f3a', -Math.PI / 2), person(6.6, -2.8, '#1d1b26', -Math.PI / 2)]; extra.dancers.forEach(d => { d.userData.y0 = .5; d.position.y = .5; }); const gt = person(8.4, -1.5, '#e8e2d2', -Math.PI / 2); gt.position.y = .5; bx(gt, .1, 1.2, .3, .9, .3, .15, '#a5622f');
    for (const x of [-7, -2.5]) for (const z of [1, 5]) { bx(g, x, .8, z, 1.4, .1, 1.4, '#3a2416'); furn(x, z, .3, .8, .3, '#2b1a10'); bx(g, x, 1, z, .14, .25, .14, glow('#ffb84a')); } person(-7, 2.3, '#4361ee', 1.5); person(-2.5, 6.3, '#e0b44a', 1.5);
  }
  if (id === 'armas') {
    for (let i = -7; i <= 7; i += 2.3) { furn(i, -6.8, 1.6, .25, .2, '#222', 2.4); furn(i + .4, -6.8, .25, .7, .2, '#222', 2); }
    furn(-7, 1, 2, 1, 5, '#444'); furn(7, 1, 2, 1, 5, '#444');
  } else if (id === 'burger') {
    for (const x of [-6, 6]) for (const z of [-1, 3.5]) { furn(x, z, 1.8, .9, 1.8, '#d62828'); furn(x, z, .5, .3, .5, '#ffb000', 1.1); }
    bx(g, 0, 3.4, -6.8, 8, 1.4, .2, glow('#ffb000'));
  } else if (id === 'ropa') {
    for (const x of [-6, 6]) for (let z = -3; z <= 3; z += 1) furn(x, z, 1.6, 1.4, .4, ['#ff4fa3', '#3ee6e0', '#ffd166', '#fff'][(z + 3) % 4], 1.4);
    furn(-6, 0, .3, 2.3, 7, '#555'); furn(6, 0, .3, 2.3, 7, '#555');
  } else if (id === 'casino') {
    for (let z = -3; z <= 3; z += 2) { furn(-7.5, z, 1.2, 2.2, 1.4, '#ffd166'); bx(g, -6.85, 1.6, z, .1, .7, .9, glow('#3ee6e0')); }
    furn(5, 1, 5, 1, 3, '#14804a'); person(5, -1.4, '#111');
  } else if (id === 'disco') {
    extra.tiles = [];
    for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) extra.tiles.push(bx(g, -5 + i * 2, .04, -3 + j * 2, 1.9, .08, 1.9, new THREE.MeshBasicMaterial({ color: 0xff4fa3 })));
    furn(0, -5.8, 5, 1.2, 1.2, '#222'); extra.clerk = person(0, -6.6, '#3ee6e0');
    ['#ff4fa3', '#ffd166', '#3ee6e0', '#8dff9a', '#c77dff'].forEach((c, i) => extra.dancers.push(person(-5 + i * 2.5, -2 + (i % 2) * 3, c, i)));
  } else if (id === 'hospital') {
    for (const x of [-6, 6]) for (const z of [-2, 2.5]) { furn(x, z, 2, .8, 3.4, '#fff'); furn(x, z + .4, 1.9, .2, 2, '#9fd0d8', .95); }
    bx(g, 0, 3, -6.8, .6, 1.8, .2, glow('#e63946')); bx(g, 0, 3, -6.8, 1.8, .6, .2, glow('#e63946'));
  } else if (id === 'poli') {
    for (let x = 4; x <= 8.5; x += .7) furn(x, -2, .15, 3.6, .15, '#222');
    furn(-7, 1, 1.8, 1, 4, '#6b4a35');
  } else if (id === 'coches') {
    for (const [x, c, tipo] of [[-5.5, '#b5161f', 'alar'], [5.5, '#f0b51c', 'centella']]) { const car = makeCar(tipo, c); car.position.set(x, 0, 1); car.rotation.y = x < 0 ? .6 : -.6; g.add(car); boxes.push({ x0: ox + x - 2, x1: ox + x + 2, z0: -1.5, z1: 3.5 }); }
  }
  extra.clerkShirt = id === 'hospital' ? '#ffffff' : id === 'poli' ? '#1c2f66' : id === 'disco' ? '#3ee6e0' : theme[1];
  return interiors[id] = Object.assign({ id, g, ox, oz, W, D, boxes, focos: focos.concat(LUZ_EXTRA[id] || []), quietos: gente }, extra);
}

function ensureInterior(pl, scene) {
  if (interiors[pl.id]) return interiors[pl.id];
  if (!pl.tipo) return null;
  const r = construyeComercio(pl, scene);
  const p = makePerson(r.clerkShirt, '#333');
  p.position.set(0, 0, -4.4);
  r.g.add(p);
  r.clerk = p;
  r.quietos.push({ x: r.ox, z: -4.4, room: true, fija: true });
  return r;
}

function sueltaInterior(r, scene) {
  if (r && r.dinamico) sueltaComercio(r, scene);
}

export { buildInterior, ensureInterior, interiors, sueltaInterior };
