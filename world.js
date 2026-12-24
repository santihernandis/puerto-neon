/* Fachadas, interiores y modelos 3D */
'use strict';
const solids = [];      // {x0,x1,z0,z1,h,r}: r es la caja girada, si lo está
const places = [];      // locales: {id,name,icon,color,x,z,nx,nz}
const city = new THREE.Group();
const rng = seeded;
let windowMat;
function addSolid(x0, x1, z0, z1, h) { solids.push({ x0, x1, z0, z1, h, r: null, big: Math.min(x1 - x0, z1 - z0) > 2 }); }
// altura del suelo: las aceras y parques están un poco más altas que la calzada
function groundH(x, z) {
  const r = rampH(x, z); if (r) return r;
  return z > 360 && Math.hypot(x - ISLAND.x, z - ISLAND.z) < ISLAND.r + 8 ? islandH(x, z) : 0;
}

function signTex(text, color) {
  return canvasTex(1024, 160, (g, w, h) => {
    g.fillStyle = '#15131a'; g.fillRect(0, 0, w, h); g.strokeStyle = color; g.lineWidth = 6; g.shadowColor = color; g.shadowBlur = 22; g.strokeRect(14, 14, w - 28, h - 28);
    g.textAlign = 'center'; g.textBaseline = 'middle'; let s = 96; do { g.font = `800 ${s}px system-ui,sans-serif`; s -= 4; } while (g.measureText(text).width > w - 90);
    g.fillStyle = color; g.fillText(text, w / 2, h / 2 + 5); g.shadowBlur = 8; g.fillStyle = '#fffdf6'; g.fillText(text, w / 2, h / 2 + 5);
  });
}
function addSign(text, color, x, y, z, w, ry) {
  const t = signTex(text, color), m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 160 / 1024), new THREE.MeshBasicMaterial({ map: t, toneMapped: false }));
  m.position.set(x, y, z); m.rotation.y = ry || 0; city.add(m);
}
const floorCache = {};
function floorTex(kind, color) {
  return floorCache[kind + color] || (floorCache[kind + color] = (() => {
    const t = canvasTex(512, 512, (g, w) => {
      const r = rng(9); g.fillStyle = color; g.fillRect(0, 0, w, w);
      if (kind === 'wood') for (let y = 0; y < 8; y++) for (let x = -1; x < 3; x++) { const ox = x * 256 + (y % 3) * 85; g.fillStyle = `rgba(${r() < .5 ? '0,0,0' : '255,220,170'},${r() * .16})`; g.fillRect(ox, y * 64, 255, 63); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(ox, y * 64 + 62, 256, 2); g.fillRect(ox, y * 64, 2, 64); for (let k = 0; k < 6; k++) { g.fillStyle = 'rgba(50,25,10,.08)'; g.fillRect(ox, y * 64 + r() * 60, 255, 1 + r() * 2); } }
      else if (kind === 'tile') for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? 'rgba(0,0,0,.09)' : 'rgba(255,255,255,.12)'; g.fillRect(i * 128, j * 128, 126, 126); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(i * 128 + 126, j * 128, 2, 128); g.fillRect(i * 128, j * 128 + 126, 128, 2); }
      else for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.strokeStyle = '#d9a94a55'; g.lineWidth = 5; g.beginPath(); g.arc(i * 128 + 64, j * 128 + 64, 40, 0, 7); g.stroke(); g.fillStyle = '#d9a94a44'; g.fillRect(i * 128 - 8, j * 128 - 8, 16, 16); }
    });
    t.repeat.set(4, 3); return t;
  })());
}

/* ---------- interiores ---------- */
// cuadros inventados: manchas, horizontes y figuras geométricas
function abstractArt(n) {
  const r = seeded(70 + n * 13), pal = [['#22313f', '#c79a3a', '#8c2f2f', '#e8dcc0'], ['#3b2416', '#d98a4a', '#f0d9a0', '#4d7a6a'], ['#101820', '#4d7a9a', '#d8d2c4', '#c94f5d']][n % 3];
  return canvasTex(256, 192, (g, w, h) => { const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, pal[1]); d.addColorStop(.55, pal[3]); d.addColorStop(1, pal[0]); g.fillStyle = d; g.fillRect(0, 0, w, h); for (let k = 0; k < 26; k++) { g.globalAlpha = .25 + r() * .5; g.fillStyle = pal[(r() * 4) | 0]; g.beginPath(); n % 2 ? g.ellipse(r() * w, h * (.35 + r() * .6), 8 + r() * 44, 5 + r() * 26, r() * 3, 0, 7) : g.rect(r() * w, r() * h, 10 + r() * 60, 6 + r() * 40); g.fill(); } g.globalAlpha = 1; });
}

const interiors = {};
function buildInterior(id, idx, scene) {
  const ox = 2000 + idx * 100, oz = 0, [W, D] = { banco: [26, 20], prado: [32, 16], palacio: [30, 18], catedral: [18, 26], atocha: [34, 18], mercado: [26, 16], tablao: [20, 16] }[id] || [18, 14];
  const g = new THREE.Group(); g.position.set(ox, 0, oz); scene.add(g);
  const theme = {
    casa: ['#a9794f', '#d9cbb8'], armas: ['#6a5a4a', '#6b3a34'], burger: ['#d8d0c2', '#c98a1c'], ropa: ['#b99c7c', '#8d7a9c'],
    banco: ['#cfd8d2', '#2f6b4f'], casino: ['#7a1f3d', '#2b1035'], disco: ['#1a1230', '#3b1a55'], hospital: ['#e8f4f8', '#9fd0d8'],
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
  bx(g, 0, .03, D / 2 - .6, 3, .05, 1.2, '#2b3a40'); bx(g, 0, .04, D / 2 - .1, 3, .06, .12, glow('#3ee6e0'));
  const boxes = [];
  const furn = (x, z, w, h, d, c, y) => { bx(g, x, y === undefined ? h / 2 : y, z, w, h, d, c); if (y === undefined) boxes.push({ x0: ox + x - w / 2, x1: ox + x + w / 2, z0: z - d / 2, z1: z + d / 2 }); };
  const person = (x, z, shirt, ry, who) => { const p = makePerson(shirt, '#333', null, who && { id: who }); p.position.set(x, 0, z); p.rotation.y = ry || 0; g.add(p); return p; };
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
  if (id === 'casa') {
    furn(-6, -4, 4, .8, 5, '#d1495b'); furn(-6, -5.8, 3.4, .35, 1.2, '#fff', 1);
    furn(5.5, -5.5, 4, 1, 1.4, '#3a2d40'); bx(g, 5.5, 2.3, -6.6, 3.6, 2, .2, glow('#3ee6e0'));
    furn(6.5, 1, 1.6, 1, 4, '#2a6f97'); furn(-7.6, 2.5, 1.2, 3.2, 3, '#7a5030');
  } else if (id === 'armas') {
    for (let i = -7; i <= 7; i += 2.3) { furn(i, -6.8, 1.6, .25, .2, '#222', 2.4); furn(i + .4, -6.8, .25, .7, .2, '#222', 2); }
    furn(-7, 1, 2, 1, 5, '#444'); furn(7, 1, 2, 1, 5, '#444');
  } else if (id === 'burger') {
    for (const x of [-6, 6]) for (const z of [-1, 3.5]) { furn(x, z, 1.8, .9, 1.8, '#d62828'); furn(x, z, .5, .3, .5, '#ffb000', 1.1); }
    bx(g, 0, 3.4, -6.8, 8, 1.4, .2, glow('#ffb000'));
  } else if (id === 'ropa') {
    for (const x of [-6, 6]) for (let z = -3; z <= 3; z += 1) furn(x, z, 1.6, 1.4, .4, ['#ff4fa3', '#3ee6e0', '#ffd166', '#fff'][(z + 3) % 4], 1.4);
    furn(-6, 0, .3, 2.3, 7, '#555'); furn(6, 0, .3, 2.3, 7, '#555');
  } else if (id === 'banco') {
    for (const x of [-6, 6]) for (const z of [-2, 2.5]) furn(x, z, 1, 4.5, 1, '#eef');
    bx(g, 9, 2, -9.7, 4.4, 4, .4, '#7d8790'); const vd = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, .3, 24), mat('#aab4bb')); vd.rotation.x = Math.PI / 2; vd.position.set(9, 1.9, -9.4); g.add(vd); bx(g, 9, 1.9, -9.2, 1.4, .14, .14, '#ffd166'); bx(g, 9, 1.9, -9.2, .14, 1.4, .14, '#ffd166'); for (let k = 0; k < 6; k++) bx(g, 5.6 - k * 1.1, 1.2, -9.7, .95, 2.2, .3, '#8f9aa2'); extra.vault = { x: ox + 9, z: -7.6 };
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
    for (const [x, c] of [[-5.5, '#e63946'], [5.5, '#ffd166']]) { const car = makeCar('deportivo', c); car.position.set(x, 0, 1); car.rotation.y = x < 0 ? .6 : -.6; g.add(car); boxes.push({ x0: ox + x - 2, x1: ox + x + 2, z0: -1.5, z1: 3.5 }); }
  }
  extra.clerkShirt = id === 'hospital' ? '#ffffff' : id === 'poli' ? '#1c2f66' : id === 'disco' ? '#3ee6e0' : theme[1];
  return interiors[id] = Object.assign({ id, g, ox, oz, W, D, boxes }, extra);
}

/* ---------- personas ---------- */
const personGeos = {};
// look: {v, woman, style} fija el aspecto de los personajes con nombre
const bustAt = (x, y) => .062 * Math.exp(-(((y - 1.415) / .085) ** 2)) * Math.exp(-((x / .16) ** 4)) * (1 - .18 * Math.exp(-((x / .03) ** 2)));
const HOMBRO = 'cazadora bomber rebeca camisa traje americana sudadera policia militar'.split(' ');
function makePerson(shirt, pants, hair, look) {
  const g = new THREE.Group(), cop = shirt === '#1c2f66', soldier = shirt === '#56633f', player = hair === '#2b1b12', film = look && look.film;
  // cada persona usa una ficha de rasgos (rostro.js): la misma cara y ropa dentro y fuera de las escenas
  let id = look && look.id || (player ? 'nico' : 'v' + ((look && !film ? look.v : Math.random() * NPC_N) | 0)); const base = LOOKS[id], named = look && look.id || film;
  if (named && base.cloth) { shirt = base.cloth; pants = base.pants; }
  const top = cop ? 'policia' : soldier ? 'militar' : base.top, f = named && base.cloth ? base : { ...base, cloth: shirt, under: base.under || '#e9e5dc', top }, v = base.v;
  const skin = base.skin, SG = film ? 30 : lowSeg(16), woman = !!base.woman, slim = woman ? .88 : 1, long = HOMBRO.includes(top), hq = film || !gfx.low;
  // las prendas iguales comparten geometría: menos memoria y sin tirones al aparecer
  const key = [shirt, pants, skin, woman, top, f.under, v % 3, !!film].join(), geos = personGeos[key] || (personGeos[key] = []); let gi = 0;
  const shoe = cop || soldier ? '#17181b' : ['#26231f', '#e5e2da', '#5a3f2c'][v % 3];
  const mk = (b, parent) => { if (!geos[gi]) geos[gi] = b().geo(); const m = new THREE.Mesh(geos[gi++], skinMat); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };
  const lathe = (b, pts, sx, sz, color, x, y) => { if (pts[0][1] > pts[pts.length - 1][1]) pts = pts.slice().reverse(); const q = new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), SG); q.scale(sx, 1, sz); q.translate(x || 0, y || 0, 0); return b.add(q, color); };
  const hip = woman ? .222 : .2, wa = woman ? .165 : .195, ch = woman ? .2 : .235;
  const body = () => {
    const B = new Batch();
    lathe(B, [[0, .9], [hip * .7, .91], [hip, .98], [hip * .99, 1.03], [wa + .01, 1.14]], 1, .74, pants);
    lathe(B, [[wa + .015, 1.12], [wa + .01, 1.2], [wa + (ch - wa) * .45, 1.3], [ch * .985, 1.38], [ch, 1.42], [ch, 1.48], [ch * .97, 1.55], [ch * .84, 1.6], [ch * .57, 1.64], [.07, 1.67]], 1.04, .68, shirt);
    if (woman) for (let i = 0; i < B.p.length; i += 3) if (B.p[i + 2] > 0) B.p[i + 2] += bustAt(B.p[i], B.p[i + 1]);
    for (const s of [-1, 1]) B.ball(s * (ch - .012), 1.535, 0, .088, .083, .08, shirt, film ? 26 : 12);
    lathe(B, [[wa + .019, 1.1], [wa + .019, 1.145]], 1.04, .72, '#2a2420'); B.box(0, 1.122, wa * .72 + .016, .045, .036, .01, '#a89a78');
    clothes(B, f, hq, film); return B;
  };
  const torso = mk(body, g);
  const joint = (x, y, parent) => { const p = new THREE.Group(); p.position.set(x, y, 0); parent.add(p); return p; };
  const leg = s => {
    const a = joint(s * .105, .96, g); mk(() => lathe(new Batch(), [[0, .04], [.07, .03], [.1, 0], [.1, -.12], [.082, -.32], [.072, -.45], [0, -.47]], slim, 1.05, pants), a);
    const k = joint(0, -.45, a); mk(() => { const b = lathe(new Batch(), [[0, .03], [.072, 0], [.078, -.11], [.066, -.27], [.066, -.41], [0, -.42]], slim, 1.05, pants);
      b.ball(0, -.452, .02, .05, .052, .085, shoe, 12); b.ball(0, -.466, .105, .05, .034, .072, shoe, 12); b.box(0, -.495, .055, .096, .024, .25, v % 3 === 1 ? '#c9c5bb' : '#1b1917'); if (hq) b.box(0, -.425, .08, .04, .008, .06, v % 3 === 1 ? '#8f8b82' : '#d8d4cb'); return b; }, k); return [a, k];
  };
  const arm = s => {
    const a = joint(s * (ch + .024), 1.55, g); mk(() => { const up = lathe(new Batch(), [[.045, -.1], [.058, -.14], [.05, -.3], [0, -.31]], slim, 1, skin);
      return lathe(up, [[0, .068], [.03, .062], [.052, .043], [.066, .008], [.07, -.05], [.066, -.14], [.06, long ? -.31 : -.17]], slim, 1.02, shirt); }, a);
    const e = joint(0, -.29, a); mk(() => { const b = lathe(new Batch(), [[0, .02], [.05, 0], [.048, -.08], [.034, -.25], [0, -.26]], slim, 1, skin); if (long) lathe(b, [[.055, .01], [.053, -.1], [.042, -.23]], slim, 1.02, shirt);
      if (!hq) { b.ball(0, -.32, .005, .032, .07, .045, skin, 7); b.ball(s * -.02, -.3, .04, .013, .035, .015, skin, 5); return b; }
      // palma, cuatro dedos algo doblados y pulgar
      b.ball(0, -.292, .004, .021, .045, .04, skin, 10); const fin = (x, y, z, r, l, rx, rz) => { const q = new THREE.CylinderGeometry(r * .8, r, l, 6); q.translate(0, -l / 2, 0); const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, 0, rz)); m.setPosition(x, y, z); b.add(q, skin, m); };
      for (let i = 0; i < 4; i++) { const z = .031 - i * .0205, l = [.036, .04, .038, .03][i]; fin(0, -.325, z, .0098, l, 0, s * -.18); fin(s * -.007, -.325 - l * .96, z, .0085, l * .85, 0, s * -.75); }
      fin(s * -.006, -.283, .034, .0115, .042, -.75, s * -.25); fin(s * -.015, -.312, .062, .0095, .03, -.2, s * -.3); return b; }, e); return [a, e];
  };
  const [legL, kneeL] = leg(-1), [legR, kneeR] = leg(1), [armL, elbL] = arm(-1), [armR, elbR] = arm(1);
  armL.rotation.z = -.07; armR.rotation.z = .07;
  const hand = joint(0, -.32, elbR), u = g.userData = { legL, legR, armL, armR, kneeL, kneeR, elbL, elbR, torso, hand, woman };
  if (!film) { u.neck = joint(0, 1.7, torso); u.neck.position.z = -.012; u.face = id; u.hat = cop ? 'policia' : soldier ? 'casco' : ''; u.head = new THREE.Mesh(headGeo(id, true, 'neutro', u.hat), skinMat); u.head.castShadow = true; u.neck.add(u.head); }
  g.scale.setScalar(woman ? 1.02 : 1.07); return g;
}
function animatePerson(g, t, speed, aiming) {
  const u = g.userData, run = speed > 6, f = t * (run ? 11 : 4.2 + speed), A = speed > .3 ? (run ? .85 : .5) : 0, s = Math.sin(f) * A, c = Math.cos(f);
  u.legL.rotation.x = s; u.legR.rotation.x = -s;
  u.kneeL.rotation.x = A ? Math.max(0, c) * A * 1.5 + .08 : 0; u.kneeR.rotation.x = A ? Math.max(0, -c) * A * 1.5 + .08 : 0;
  u.elbL.rotation.z = u.elbR.rotation.z = 0; const idle = A ? 0 : Math.sin(t * 1.7) * .03;
  u.armL.rotation.x = -s * .9 + idle; u.elbL.rotation.x = run ? -1.4 : A ? -.35 : -.15;
  u.armR.rotation.x = aiming ? -1.55 - (g.kick || 0) : s * .9 - idle; u.elbR.rotation.x = aiming ? 0 : run ? -1.4 : A ? -.35 : -.15;
  if (aiming && u.hand.children.length) { u.armL.rotation.x = -1.35; u.elbL.rotation.x = -.25; u.armL.rotation.z = .5; } else u.armL.rotation.z = -.07;
  const gun = u.hand.children[0]; u.armR.rotation.z = .07;
  if (gun && gun.userData.long && gun.visible) {      // armas largas a dos manos: en guardia baja o encaradas
    if (aiming) { u.armR.rotation.x = -1.2 - (g.kick || 0); u.elbR.rotation.x = -.35; u.armR.rotation.z = -.12; u.armL.rotation.x = -1.3; u.elbL.rotation.x = -.25; u.armL.rotation.z = .42; }
    else { const w = Math.sin(f) * A * .12; u.armR.rotation.x = -.25 + w; u.elbR.rotation.x = -.95; u.armL.rotation.x = -.7 + w; u.elbL.rotation.x = -.75; u.armL.rotation.z = .4; }
  }
  u.torso.rotation.x = run ? .1 : 0; u.torso.position.y = A ? Math.abs(c) * .025 : Math.sin(t * 1.7) * .004; u.torso.rotation.y = A ? -s * .16 : Math.sin(t * .45) * .05; u.torso.rotation.z = A ? c * .02 : 0;
  u.legL.rotation.z = u.legR.rotation.z = 0; if (u.neck) { u.neck.rotation.x = u.neck.rotation.z = 0; }
  if (!A && !aiming && !gun) { const q = Math.sin(t * .37) > 0 ? 1 : -1; u.kneeL.rotation.x = q > 0 ? .14 : 0; u.kneeR.rotation.x = q > 0 ? 0 : .14; u.legL.rotation.x = q > 0 ? -.07 : 0; u.legR.rotation.x = q > 0 ? 0 : -.07; }
}

/* ---------- vehículos ---------- */
const CAR_TYPES = {
  sedan: { max: 27, acc: 13, turn: 2.3, hp: 100, name: 'Sedán', price: 1500 },
  deportivo: { max: 42, acc: 22, turn: 2.6, hp: 90, name: 'Rayo GT', price: 6000 },
  furgo: { max: 22, acc: 9, turn: 1.9, hp: 170, name: 'Furgoneta', price: 2200 },
  taxi: { max: 29, acc: 14, turn: 2.4, hp: 110, name: 'Taxi' },
  poli: { max: 34, acc: 18, turn: 2.6, hp: 140, name: 'Patrulla' },
  moto: { max: 37, acc: 24, turn: 3, hp: 60, name: 'Moto', price: 2500 },
  lancha: { max: 28, acc: 11, turn: 1.8, hp: 120, name: 'Lancha' },
  heli: { max: 34, acc: 15, turn: 2, hp: 150, name: 'Helicóptero', air: true, heli: true },
  helimil: { max: 42, acc: 20, turn: 2.1, hp: 320, name: 'Helicóptero Avispón', air: true, heli: true, gun: 'missile' },
  caza: { max: 88, acc: 26, turn: 1.15, hp: 220, name: 'Caza Marrajo', air: true, plane: true, vmin: 30, gun: 'missile' },
  avioneta: { max: 46, acc: 13, turn: 1.2, hp: 110, name: 'Avioneta', air: true, plane: true, vmin: 17 },
  tanque: { max: 15, acc: 9, turn: 2.2, hp: 1000, name: 'Tanque Galápago', gun: 'cannon', big: true },
  jeep: { max: 31, acc: 16, turn: 2.5, hp: 200, name: 'Todoterreno militar' },
  blindado: { max: 24, acc: 9, turn: 1.9, hp: 420, name: 'Furgón blindado' },
};

// rueda con neumático, llanta de radios y disco; el eje va en X
function wheelGeometry(rad, w) {
  const b = new Batch(), tyre = new THREE.LatheGeometry([[rad * .66, -w / 2], [rad * .93, -w / 2], [rad, -w * .32], [rad, w * .32], [rad * .93, w / 2], [rad * .66, w / 2]].map(p => new THREE.Vector2(p[0], p[1])), 22); tyre.rotateZ(Math.PI / 2); b.add(tyre, '#17171a');
  b.cyl(0, 0, 0, rad * .67, rad * .67, w * .5, '#2b2d30', 18, 'x');
  for (const s of [-1, 1]) { for (let k = 0; k < 5; k++) { const g = new THREE.BoxGeometry(.04, rad * .62, rad * .17); g.translate(s * w * .36, rad * .33, 0); g.rotateX(k * 1.2566); b.add(g, '#c3c7cb'); } b.cyl(s * w * .37, 0, 0, rad * .15, rad * .15, .06, '#d5d8db', 10, 'x'); const ring = new THREE.TorusGeometry(rad * .64, .025, 5, 20); ring.rotateY(Math.PI / 2); ring.translate(s * w * .4, 0, 0); b.add(ring, '#c3c7cb'); }
  return b.geo();
}
const carWheel = wheelGeometry(.42, .27), bikeWheel = wheelGeometry(.4, .15);

// perfil lateral (z hacia delante, y) extruido a lo ancho con cantos redondeados
function sidePart(draw, width, bevel, shape) {
  const s = new THREE.Shape(); draw(s);
  const g = new THREE.ExtrudeGeometry(s, { depth: width - bevel * 2, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel * .7, bevelOffset: -bevel * .7, bevelSegments: 3, curveSegments: 8 });
  g.translate(0, 0, -(width - bevel * 2) / 2); g.rotateY(-Math.PI / 2);
  const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) * shape(p.getY(i), p.getZ(i)));
  return smooth(g, 38);
}
const poly = (s, pts) => { pts.forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])); s.closePath(); };
const BODIES = {
  // morro, belt = línea de cintura, [parabrisas abajo, arriba, luneta arriba, abajo], techo
  sedan: { w: 1.96, nose: .86, hood: 1.02, belt: 1.06, tail: 1.05, glass: [1.02, .22, -.98, -1.72], roof: 1.6, gy: .32 },
  deportivo: { w: 2.04, nose: .66, hood: .84, belt: .92, tail: 1.0, glass: [.95, -.05, -.8, -1.75], roof: 1.3, gy: .24 },
  furgo: { w: 2.08, nose: 1.0, hood: 1.18, belt: 1.25, tail: 2.3, glass: [1.75, 1.05, 0, 0], roof: 2.3, gy: .34 },
};
const partCache = {};
function carParts(type) {
  if (partCache[type]) return partCache[type];
  const kind = BODIES[type] ? type : type === 'blindado' ? 'furgo' : 'sedan', b = BODIES[kind], van = kind === 'furgo', L = 2.32, wz = 1.42, [g0, g1, g2, g3] = b.glass, W = b.w;
  const taper = (y, z) => (y > b.belt ? 1 - (y - b.belt) * (van ? .07 : .3) : y < .55 ? .965 : 1) * (1 - .13 * Math.pow(Math.abs(z) / L, 5));
  const arch = (s, z) => { s.lineTo(z - .5, b.gy); s.absarc(z, .42, .5, Math.PI, 0, true); s.lineTo(z + .5, b.gy); };
  const body = sidePart(s => {
    s.moveTo(-L + .06, b.gy + .06); arch(s, -wz); arch(s, wz); s.lineTo(L - .1, b.gy); s.quadraticCurveTo(L + .03, b.gy + .05, L + .02, .58); s.lineTo(L - .02, b.nose - .1); s.quadraticCurveTo(L - .06, b.nose + .02, L - .3, b.nose + .05);
    if (van) { s.lineTo(g0, b.hood); s.lineTo(g1, b.roof - .1); s.quadraticCurveTo(g1 - .1, b.roof, g1 - .3, b.roof); s.lineTo(-L + .2, b.roof); s.quadraticCurveTo(-L, b.roof, -L, b.roof - .2); }
    else { s.quadraticCurveTo(1.6, b.hood, g0, b.belt); s.lineTo(g3, b.belt + .02); s.lineTo(-L + .22, b.tail); s.quadraticCurveTo(-L - .02, b.tail - .02, -L, b.tail - .22); }
    s.lineTo(-L - .02, .6); s.closePath();
  }, W, .11, taper);
  const paintB = new Batch().add(body, '#fff'), glass = new Batch(), d = new Batch(), lights = new Batch();
  const roofLine = [[g1, b.roof], [g2, b.roof - .02]];
  if (!van) {
    glass.add(sidePart(s => poly(s, [[g0 + .02, b.belt - .06], [g1, b.roof - .05], [g2, b.roof - .07], [g3, b.belt - .04]]), W - .14, .06, taper), '#fff');
    // techo y marcos laterales
    paintB.add(sidePart(s => { s.moveTo(g1 + .08, b.roof - .07); s.quadraticCurveTo((g1 + g2) / 2, b.roof + .09, g2 - .1, b.roof - .09); s.lineTo(g2, b.roof - .1); s.lineTo(g1, b.roof - .1); s.closePath(); }, W - .1, .05, taper), '#fff');
    for (const sd of [-1, 1]) {
      const frame = sidePart(s => {
        poly(s, [[g0 + .06, b.belt - .02], [g1 + .06, b.roof - .03], [g2 - .06, b.roof - .05], [g3 - .04, b.belt]]);
        const y0 = b.belt + .06, y1 = b.roof - .13, k = y => (y - b.belt) / (b.roof - b.belt), F = y => g0 + (g1 - g0) * k(y) - .13, R = y => g3 + (g2 - g3) * k(y) + .22, m = (g1 + g2) / 2 + .05;
        const h1 = new THREE.Path(), h2 = new THREE.Path(); poly(h1, [[m + .05, y0], [F(y0), y0], [F(y1), y1], [m + .05, y1]]); poly(h2, [[m - .05, y0], [m - .05, y1], [R(y1), y1], [R(y0), y0]]); s.holes.push(h1, h2);
      }, .05, 0, () => 1);
      const p = frame.attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, (sd * (W / 2 - .045) + p.getX(i)) * taper(p.getY(i), p.getZ(i))); paintB.add(frame, '#fff');
    }
  } else {
    const n = .02; glass.quad([-W / 2 + .2, b.hood + .1, g0 - .02 + n], [W / 2 - .2, b.hood + .1, g0 - .02 + n], [W / 2 - .28, b.roof - .22, g1 + .1 + n], [-W / 2 + .28, b.roof - .22, g1 + .1 + n], [[0, 0], [1, 0], [1, 1], [0, 1]], '#fff');
    for (const s of [-1, 1]) { const X = y => s * (W / 2 * taper(y, .8) + .012), a = [X(1.35), 1.35, 1.45], c = [X(1.35), 1.35, .35], e = [X(2), 2, .35], f = [X(2), 2, 1.02], uv = [[0, 0], [1, 0], [1, 1], [0, 1]]; s > 0 ? glass.quad(a, c, e, f, uv, '#fff') : glass.quad(c, a, f, e, uv, '#fff'); }
    glass.box(0, 1.75, -L - .01, 1.5, .55, .03, '#fff');
  }
  const X = W / 2 + .004, xs = [-1, 1];
  // bajos, pasos de rueda, parachoques, parrilla, matrículas, juntas de puertas, tiradores y retrovisores
  d.box(0, b.gy + .06, 0, W * .86, .16, L * 2 - .5, '#0e0e10');
  for (const s of xs) for (const z of [-wz, wz]) d.cyl(s * (W / 2 - .2), .43, z, .49, .49, .3, '#08080a', 18, 'x');
  d.box(0, .45, L - .01, W * .78, .17, .1, '#141416'); d.box(0, .47, -L + .01, W * .78, .2, .1, '#141416');
  d.box(0, (b.nose + .5) / 2 + .05, L - .005, W * .42, .13, .06, '#1a1b1d'); for (let k = -3; k <= 3; k++) d.box(k * .11, (b.nose + .5) / 2 + .05, L + .03, .02, .12, .02, '#9da1a5');
  d.box(0, .47, L + .045, .46, .11, .02, '#e9e6dc'); d.box(0, .68, -L - .03, .46, .11, .02, '#e9e6dc');
  for (const s of xs) {
    for (const z of van ? [1.5, .3, -.9] : [.95, g1 / 2 + g2 / 2 + .05, -1.0]) d.box(s * (X - .012), (b.belt + .4) / 2, z, .025, b.belt - .46, .018, '#0c0c0e');
    for (const z of van ? [.5] : [.2, -.75]) d.box(s * X, b.belt - .14, z - .02, .035, .035, .17, '#aeb2b6');
    d.box(s * X * .985, b.gy + .1, 0, .06, .1, 1.7, '#141416');
    d.ball(s * (W / 2 + .09), b.belt + .08, g0 - .2, .1, .07, .07, '#17181a', 8);
    const hy = b.nose - .1; d.box(s * (W / 2 - .33), hy, L - .06, .46, .17, .16, '#c9cdd0');
    lights.box(s * (W / 2 - .32), hy, L + .025, .36, .1, .02, '#fff4d8'); lights.box(s * (W / 2 - .33), b.tail > 2 ? 1.05 : b.tail - .16, -L - .035, .42, .12, .03, '#e01020');
    d.cyl(s * .55, b.gy + .05, -L, .05, .05, .16, '#8b8f93', 8, 'z');
  }
  if (type === 'deportivo') { paintB.box(0, 1.25, -2.12, 1.9, .05, .36, '#fff'); for (const s of xs) d.box(s * .7, 1.12, -2.1, .05, .24, .2, '#141416'); d.box(0, .3, L, 1.7, .04, .3, '#141416'); }
  if (type === 'taxi') { d.box(0, b.roof + .09, -.35, .7, .05, .3, '#1a1a1a'); lights.box(0, b.roof + .2, -.35, .62, .18, .22, '#fff0b0'); for (const s of xs) for (let k = 0; k < 14; k++) d.box(s * (X + .004), b.belt - .3 + (k % 2) * .08, -.95 + k * .14, .012, .08, .14, '#16161a'); }
  if (type === 'poli') { for (const s of xs) { const g = new THREE.BoxGeometry(.02, .5, 1.8); g.translate(s * (X + .003), .76, -.05); d.add(g, '#e8e8e6'); d.box(s * (X + .016), .82, -.05, .012, .12, 1.5, '#2d4f9a'); } d.box(0, b.roof + .09, -.35, 1.3, .06, .3, '#1a1a1a'); }
  return partCache[type] = { paint: paintB.geo(), glass: glass.geo(), parts: d.geo(), lights: lights.geo(), wheels: [[-.86, wz], [.86, wz], [-.86, -wz], [.86, -wz]] };
}
const lightMat = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
const blobGeo = new THREE.PlaneGeometry(1, 1); blobGeo.rotateX(-Math.PI / 2);
function bikeParts() {
  if (partCache.moto) return partCache.moto;
  const p = new Batch(), d = new Batch(), l = new Batch(), gl = new Batch();
  p.ball(0, .98, .22, .2, .17, .38, '#fff', 14); p.ball(0, .92, .78, .19, .22, .24, '#fff', 12); p.ball(0, .92, -.72, .13, .09, .36, '#fff', 10); p.box(0, .62, .1, .3, .22, .8, '#fff');
  const rod = (y0, z0, y1, z1, x, r, c) => { const len = Math.hypot(y1 - y0, z1 - z0), g = new THREE.CylinderGeometry(r, r, len, 8); g.rotateX(Math.atan2(z1 - z0, y1 - y0)); g.translate(x, (y0 + y1) / 2, (z0 + z1) / 2); d.add(g, c); };
  for (const s of [-.12, .12]) { rod(.4, 1.02, 1.2, .62, s, .035, '#b9bdc1'); rod(.4, -.92, .6, -.1, s, .035, '#2a2b2e'); }
  d.ball(0, .5, .02, .2, .24, .3, '#3a3c40', 10); for (let k = 0; k < 4; k++) d.box(0, .5 + k * .07, .22, .36, .025, .24, '#8b8f93'); d.ball(0, 1.02, -.32, .16, .07, .36, '#17171a', 10);
  d.cyl(0, 1.22, .58, .022, .022, .74, '#1a1a1c', 8, 'x'); for (const s of [-1, 1]) { d.cyl(s * .33, 1.22, .58, .035, .035, .14, '#0e0e10', 8, 'x'); d.ball(s * .36, 1.38, .58, .07, .05, .02, '#222', 7); }
  d.cyl(.2, .42, -.6, .06, .05, .9, '#aeb2b6', 10, 'z'); l.ball(0, .95, 1.0, .1, .08, .03, '#fff4d8', 10); l.box(0, .95, -1.07, .16, .05, .03, '#e01020'); gl.ball(0, 1.18, .76, .14, .16, .07, '#fff', 10);
  return partCache.moto = { paint: p.geo(), glass: gl.geo(), parts: d.geo(), lights: l.geo(), wheels: [[0, 1.02], [0, -.92]], bike: true };
}
function boatParts() {
  if (partCache.lancha) return partCache.lancha;
  const s = new THREE.Shape(); s.moveTo(-1.25, -3); s.lineTo(1.25, -3); s.quadraticCurveTo(1.45, .8, 0, 3.6); s.quadraticCurveTo(-1.45, .8, -1.25, -3);
  const g = new THREE.ExtrudeGeometry(s, { depth: .95, bevelEnabled: false, curveSegments: 14, steps: 3 }); g.rotateX(Math.PI / 2); g.translate(0, .75, 0);   // y de -.2 a .75
  const a = g.attributes.position; for (let i = 0; i < a.count; i++) { const k = (a.getY(i) + .2) / .95; a.setX(i, a.getX(i) * (.55 + .45 * Math.sqrt(k))); a.setZ(i, a.getZ(i) * (.88 + .12 * k)); }
  const p = new Batch().add(smooth(g, 40), '#fff'), d = new Batch(), gl = new Batch(), l = new Batch();
  // el plano (x,-z) invierte la proa: se gira para que mire hacia +z
  d.floor(-1.05, 1.05, -2.7, .8, .77, 1, '#c9a77c'); for (let k = 0; k < 7; k++) d.box(0, .775, -2.6 + k * .5, 2.1, .012, .03, '#8a6a48');
  for (const x of [-.5, .5]) { d.box(x, .98, -.5, .6, .3, .6, '#f0ebe0'); d.box(x, 1.3, -.82, .6, .5, .12, '#f0ebe0'); } d.box(0, .98, -2.2, 1.9, .3, .6, '#f0ebe0'); d.box(0, 1.05, .55, 1.7, .4, .35, '#e6e1d6');
  const w = new THREE.CylinderGeometry(1.05, 1.15, .55, 14, 1, true, -1.2, 2.4); w.scale(1, 1, .5); w.translate(0, 1.45, .4); gl.add(w, '#fff');
  d.box(0, .95, -3.15, .5, .7, .4, '#26282b'); d.box(0, .2, -3.2, .16, 1, .2, '#26282b'); const rail = new THREE.TorusGeometry(1, .025, 6, 20, Math.PI); rail.rotateX(Math.PI / 2); rail.scale(.75, 1, 1.5); rail.translate(0, 1.05, 1.5); d.add(rail, '#d5d8db');
  l.box(-.2, .85, 3.2, .1, .06, .06, '#e01020'); l.box(.2, .85, 3.2, .1, .06, .06, '#18c060');
  return partCache.lancha = { paint: p.geo(), glass: gl.geo(), parts: d.geo(), lights: l.geo(), wheels: [] };
}
function heliParts() {
  if (partCache.heli) return partCache.heli;
  const p = new Batch(), d = new Batch(), gl = new Batch(), l = new Batch();
  p.ball(0, 1.65, 0, 1.15, 1.05, 2, '#fff', 20); p.ball(0, 2.55, -.5, .55, .35, 1.1, '#fff', 14); const t = new THREE.CylinderGeometry(.14, .5, 4.2, 14); t.rotateX(-Math.PI / 2); t.translate(0, 2, -3.4); p.add(t, '#fff');
  p.add(sidePart(s => poly(s, [[-5.1, 1.9], [-5.9, 3.2], [-5.4, 3.2], [-4.6, 2]]), .12, .03, () => 1), '#fff'); p.box(0, 2.05, -4.7, 1.9, .07, .45, '#fff');
  gl.ball(0, 1.75, .55, 1.06, .93, 1.62, '#fff', 20); d.box(0, 2.1, 1.35, .05, 1.1, 1.5, '#1a1b1d'); d.box(0, 1.35, .3, 2.34, .06, 2.4, '#e8e4dc');
  for (const s of [-1, 1]) { d.cyl(s * 1.15, .08, .1, .06, .06, 3.8, '#3a3c40', 8, 'z'); for (const z of [-.8, 1]) { const g = new THREE.CylinderGeometry(.045, .045, 1, 6); g.rotateZ(s * .5); g.translate(s * .93, .5, z); d.add(g, '#3a3c40'); } }
  d.cyl(0, 3, -.3, .09, .09, .5, '#55585c', 10); d.cyl(.16, 2.6, -5.35, .06, .06, .2, '#333', 8, 'x'); d.box(.24, 2.6, -5.35, .03, 1.5, .12, '#26282b'); d.box(.24, 2.6, -5.35, .03, .12, 1.5, '#26282b');
  l.ball(0, .7, 1.2, .13, .1, .13, '#fff4d8', 8); l.ball(0, 3.25, -5.65, .07, .07, .07, '#e01020', 6);
  return partCache.heli = { paint: p.geo(), glass: gl.geo(), parts: d.geo(), lights: l.geo(), wheels: [] };
}
function makeCar(type, color) {
  const g = new THREE.Group(), u = g.userData, P = type === 'moto' ? bikeParts() : type === 'lancha' ? boatParts() : CAR_TYPES[type].heli ? heliParts() : type === 'tanque' ? tankParts() : type === 'caza' ? jetParts() : type === 'avioneta' ? propParts() : type === 'jeep' ? jeepParts() : carParts(type);
  const add = (geo, m, cast) => { const o = new THREE.Mesh(geo, m); o.castShadow = !!cast; o.receiveShadow = !!cast; g.add(o); return o; };
  u.paint = add(P.paint, paint(color), true); add(P.glass, M(glassMat), true); u.detail = [add(P.parts, M(partsMat), true)]; u.fx = [add(P.lights, lightMat)];
  u.wheels = P.wheels.map(([x, z]) => { const w = add(P.bike ? bikeWheel : carWheel, M(partsMat), P.bike); w.position.set(x, P.bike ? .4 : .42, z); w.rotation.order = 'YXZ'; u.detail.push(w); return w; });
  if (P.turret) { const t = u.turret = new THREE.Group(); t.position.set(0, 1.7, -.1); const m = new THREE.Mesh(P.turret, paint(color)); m.castShadow = m.receiveShadow = true; t.add(m); g.add(t); }
  if (P.burner) { u.burner = add(P.burner, lightMat); u.burner.visible = false; }
  if (P.prop) { const r = u.rotor = new THREE.Group(); r.position.set(0, 1.4, 3.05); bx(r, 0, 0, 0, 2.6, .2, .05, '#26282b'); bx(r, 0, 0, 0, .2, 2.6, .05, '#26282b'); g.add(r); }
  if (type !== 'lancha' && !CAR_TYPES[type].air) {
    const b = add(blobGeo, blobMat); b.scale.set(P.bike ? 1.5 : P.turret ? 6 : 3.3, 1, P.bike ? 3.4 : P.turret ? 9.5 : 6.4); b.position.y = .035; b.renderOrder = 1;
    const h = add(blobGeo, beamMat); h.scale.set(P.bike ? 4 : 7, 1, 15); h.position.set(0, .2, 8.5); h.renderOrder = 2; u.fx.push(h);
  }
  if (type === 'poli') { const y = 1.75; u.red = bx(g, -.36, y, -.35, .55, .14, .26, new THREE.MeshBasicMaterial({ color: 0xff1020, toneMapped: false })); u.blue = bx(g, .36, y, -.35, .55, .14, .26, new THREE.MeshBasicMaterial({ color: 0x1040ff, toneMapped: false })); u.fx.push(u.red, u.blue); u.red.castShadow = u.blue.castShadow = false; }
  if (CAR_TYPES[type].heli) { const r = new THREE.Group(); r.position.set(0, 3.25, -.3); for (let k = 0; k < 2; k++) { const b = bx(r, 0, 0, 0, 9.4, .04, .3, '#26282b'); b.rotation.y = k * Math.PI / 2; } bx(r, 0, 0, 0, .5, .14, .5, '#55585c'); g.add(r); u.rotor = r; }
  return g;
}
