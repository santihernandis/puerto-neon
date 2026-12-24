/* Puerto Neón: ciudad, interiores y modelos 3D */
'use strict';
const CELL = 64, N = 6, SIZE = CELL * N, ROAD = 7;   // ROAD = media calzada
const BEACH_END = SIZE + 48, SEA_END = SIZE + 190;
const solids = [];      // {x0,x1,z0,z1,h}
const places = [];      // locales: {id,name,icon,color,x,z,...}

function rng(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

/* ---------- geometría fusionada con color por vértice ---------- */
class Batch {
  constructor() { this.p = []; this.n = []; this.c = []; this.u = []; }
  add(geo, color, m) {
    const g = geo.index ? geo.toNonIndexed() : geo;
    if (m) g.applyMatrix4(m);
    const p = g.attributes.position.array, n = g.attributes.normal.array, u = g.attributes.uv.array;
    const c = new THREE.Color(color);
    for (let i = 0; i < p.length; i++) { this.p.push(p[i]); this.n.push(n[i]); }
    for (let i = 0; i < p.length / 3; i++) this.c.push(c.r, c.g, c.b);
    for (let i = 0; i < u.length; i++) this.u.push(u[i]);
    g.dispose();
  }
  box(x, y, z, w, h, d, color) {
    const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); this.add(g, color);
  }
  mesh(mat) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2));
    return new THREE.Mesh(g, mat);
  }
}

const vMat = () => new THREE.MeshLambertMaterial({ vertexColors: true });
const matCache = {};
function mat(color) { return matCache[color] || (matCache[color] = new THREE.MeshLambertMaterial({ color })); }
function glow(color) { return matCache['g' + color] || (matCache['g' + color] = new THREE.MeshBasicMaterial({ color })); }
const unitBox = new THREE.BoxGeometry(1, 1, 1);
function bx(parent, x, y, z, w, h, d, material) {
  const m = new THREE.Mesh(unitBox, typeof material === 'object' ? material : mat(material));
  m.position.set(x, y, z); m.scale.set(w, h, d); parent.add(m); return m;
}

function textSprite(text, color, w) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 96;
  const x = c.getContext('2d');
  x.fillStyle = '#140f2ae8'; x.fillRect(0, 0, 512, 96);
  x.strokeStyle = color; x.lineWidth = 8; x.strokeRect(4, 4, 504, 88);
  x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
  let s = 52; do { x.font = `900 ${s}px system-ui,sans-serif`; s -= 3; } while (x.measureText(text).width > 480);
  x.fillText(text, 256, 52);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c) }));
  sp.scale.set(w, w * 96 / 512, 1);
  return sp;
}

function windowTextures() {
  const make = (lit) => {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const x = c.getContext('2d'), r = rng(7);
    x.fillStyle = lit ? '#000' : '#fff'; x.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      const on = r() < .45;
      x.fillStyle = lit ? (on ? '#ffd98a' : '#000') : '#5d7290';
      x.fillRect(i * 32 + 7, j * 32 + 8, 18, 18);
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
  };
  return [make(false), make(true)];
}

/* ---------- ciudad ---------- */
// bloque (i,j) ocupa [i*CELL+ROAD, (i+1)*CELL-ROAD]
const SPECIAL = [
  { id: 'casa', name: 'Tu piso', icon: 'C', color: '#3ee6e0', b: [1, 4], side: 's' },
  { id: 'armas', name: 'Armería El Trueno', icon: 'A', color: '#ff5964', b: [3, 2], side: 's' },
  { id: 'burger', name: 'La Marea Burger', icon: 'H', color: '#ffb000', b: [2, 4], side: 's' },
  { id: 'ropa', name: 'Modas Faro', icon: 'R', color: '#c77dff', b: [3, 4], side: 's' },
  { id: 'banco', name: 'Banco del Puerto', icon: 'B', color: '#8dff9a', b: [2, 2], side: 's' },
  { id: 'casino', name: 'Casino La Perla', icon: 'J', color: '#ffd166', b: [4, 2], side: 's' },
  { id: 'disco', name: 'Club Flamenco Rosa', icon: 'D', color: '#ff4fa3', b: [4, 4], side: 's' },
  { id: 'hospital', name: 'Hospital', icon: '+', color: '#ffffff', b: [1, 1], side: 's' },
  { id: 'poli', name: 'Comisaría', icon: 'P', color: '#4d8dff', b: [4, 1], side: 's' },
  { id: 'coches', name: 'Autos Delfín', icon: '$', color: '#00c2a8', b: [2, 1], side: 's' },
  { id: 'taller', name: 'Taller Chapa Rápida', icon: 'T', color: '#ff8c42', b: [3, 3], side: 'w', drive: true },
];
const PARKS = [[2, 3], [0, 0], [5, 3]];
const HELIPAD = { x: 5 * CELL + 32, z: 0 * CELL + 32 };

const city = new THREE.Group();
let windowMat;

function addSolid(x0, x1, z0, z1, h) { solids.push({ x0, x1, z0, z1, h }); }

function buildCity() {
  const r = rng(12345), flat = new Batch(), walls = new Batch();
  const [dayTex, litTex] = windowTextures();
  windowMat = new THREE.MeshLambertMaterial({ vertexColors: true, map: dayTex, emissive: 0xffffff, emissiveMap: litTex, emissiveIntensity: 0 });

  // suelo, playa y mar
  flat.box(SIZE / 2, -1, SIZE / 2, SIZE + 40, 2, SIZE + 16, '#4a4a55');
  flat.box(SIZE / 2, -1.02, (SIZE + 8 + BEACH_END) / 2, SIZE + 120, 2, BEACH_END - SIZE - 8, '#f2d492');
  flat.box(SIZE / 2, -2, (BEACH_END + SEA_END) / 2, SIZE + 600, 2, SEA_END - BEACH_END, '#1fa6c4');
  flat.box(-90, -1.5, SIZE / 2 - 100, 140, 2, SIZE + 300, '#5da35a');
  flat.box(SIZE + 90, -1.5, SIZE / 2 - 100, 140, 2, SIZE + 300, '#5da35a');
  flat.box(SIZE / 2, -1.5, -90, SIZE + 40, 2, 164, '#5da35a');
  // muelle
  flat.box(96, .05, BEACH_END + 14, 8, .3, 40, '#9c6b43');
  // líneas de carretera y pasos de peatones
  for (let i = 0; i <= N; i++) {
    for (let s = 0; s < SIZE; s += 8) {
      if ((s % CELL) < ROAD + 3 || (s % CELL) > CELL - ROAD - 5) continue;
      flat.box(i * CELL, .02, s + 2, .35, .02, 4, '#f6d55c');
      flat.box(s + 2, .02, i * CELL, 4, .02, .35, '#f6d55c');
    }
    for (let j = 0; j <= N; j++) for (let k = -5; k <= 5; k += 2.5) {
      if (j < N) flat.box(i * CELL + k, .025, j * CELL + 9, 1.2, .02, 3, '#e8e8e8');
      if (i < N) flat.box(i * CELL + 9, .025, j * CELL + k, 3, .02, 1.2, '#e8e8e8');
    }
  }

  const tree = (x, z, palm) => {
    if (palm) {
      flat.box(x, 2.6, z, .4, 5.2, .4, '#8a5a36');
      for (let a = 0; a < 6; a++) {
        const g = new THREE.BoxGeometry(.8, .12, 3);
        g.translate(0, 0, 1.4); g.rotateX(.35); g.rotateY(a * Math.PI / 3); g.translate(x, 5.4, z);
        flat.add(g, a % 2 ? '#2f9e58' : '#3fb86a');
      }
    } else {
      flat.box(x, 1, z, .5, 2, .5, '#7a5030');
      const g = new THREE.IcosahedronGeometry(1.8, 0); g.translate(x, 3.1, z); flat.add(g, '#3d9a4c');
    }
    addSolid(x - .35, x + .35, z - .35, z + .35, 5);
  };

  const building = (x0, x1, z0, z1, h, color) => {
    const w = x1 - x0, d = z1 - z0, g = new THREE.BoxGeometry(w, h, d);
    const uv = g.attributes.uv;
    for (let f = 0; f < 6; f++) for (let v = 0; v < 4; v++) {
      const k = f * 4 + v, su = (f < 2 ? d : w) / 14, sv = h / 14;
      if (f === 2 || f === 3) uv.setXY(k, 0, 0);
      else uv.setXY(k, uv.getX(k) * Math.round(su * 2 || 1) / 2, uv.getY(k) * Math.round(sv * 4 || 1) / 4);
    }
    g.translate((x0 + x1) / 2, h / 2, (z0 + z1) / 2);
    walls.add(g, color);
    flat.box((x0 + x1) / 2, h + .15, (z0 + z1) / 2, w + .5, .3, d + .5, '#c9c3d6');
    flat.box((x0 + x1) / 2 + w * .2, h + .9, (z0 + z1) / 2 - d * .15, 3, 1.3, 3, '#8d879c');
    addSolid(x0, x1, z0, z1, h);
  };

  const COLORS = ['#ff9aa2', '#ffd6a5', '#a0e7e5', '#b5c7ff', '#f7b2e6', '#fdf0a6', '#b8f2b0', '#e9e4ff', '#ff8c6b', '#7fd1ff'];

  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const x0 = i * CELL + ROAD, x1 = x0 + CELL - ROAD * 2, z0 = j * CELL + ROAD, z1 = z0 + CELL - ROAD * 2;
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    flat.box(cx, .06, cz, x1 - x0, .12, z1 - z0, '#bdb7c4');       // acera
    const park = PARKS.some(p => p[0] === i && p[1] === j);
    const heli = i === 5 && j === 0;
    const sp = SPECIAL.find(s => s.b[0] === i && s.b[1] === j);
    if (park) {
      flat.box(cx, .14, cz, 42, .06, 42, '#63b85c');
      flat.box(cx, .18, cz, 6, .06, 42, '#e6cfa0'); flat.box(cx, .2, cz, 42, .06, 6, '#e6cfa0');
      flat.box(cx, .7, cz, 7, 1, 7, '#cfd3dc'); flat.box(cx, 1.25, cz, 6, .15, 6, '#4cc9f0');
      addSolid(cx - 3.5, cx + 3.5, cz - 3.5, cz + 3.5, 1.3);
      for (let k = 0; k < 12; k++) {
        const tx = cx + (r() < .5 ? -1 : 1) * (7 + r() * 12), tz = cz + (r() < .5 ? -1 : 1) * (7 + r() * 12);
        tree(tx, tz, k % 3 === 0);
      }
    } else if (heli) {
      flat.box(cx, .14, cz, 30, .06, 30, '#55586a');
      const ring = new THREE.RingGeometry(9, 10.2, 24); ring.rotateX(-Math.PI / 2); ring.translate(cx, .2, cz); flat.add(ring, '#ffd166');
      flat.box(cx - 3, .2, cz, 1.4, .02, 9, '#fff'); flat.box(cx + 3, .2, cz, 1.4, .02, 9, '#fff'); flat.box(cx, .2, cz, 6, .02, 1.4, '#fff');
    } else if (sp) {
      const col = sp.color === '#ffffff' ? '#f3f6ff' : sp.color;
      if (sp.drive) {
        // taller: marquesina abierta en el lado oeste
        building(x0 + 24, x1 - 3, z0 + 3, z1 - 3, 12, '#b5c7ff');
        flat.box(x0 + 10, 5.2, cz, 20, .5, 16, col);
        for (const pz of [cz - 7.5, cz + 7.5]) for (const px of [x0 + 1.5, x0 + 19]) { flat.box(px, 2.5, pz, .6, 5, .6, '#666'); addSolid(px - .3, px + .3, pz - .3, pz + .3, 5); }
        flat.box(x0 + 10, .16, cz, 18, .04, 13, '#ff8c42');
        places.push(Object.assign({}, sp, { x: x0 + 10, z: cz }));
        const s = textSprite(sp.name, sp.color, 13); s.position.set(x0 + 2, 7, cz); city.add(s);
      } else {
        const h = sp.id === 'banco' || sp.id === 'casino' || sp.id === 'hospital' ? 14 : 9;
        building(cx - 13, cx + 13, z1 - 22, z1 - 4, h, col);
        building(x0 + 3, x1 - 3, z0 + 3, z0 + 20, 10 + r() * 26, COLORS[(r() * COLORS.length) | 0]);
        const dz = z1 - 4;
        flat.box(cx, 1.7, dz + .1, 3.4, 3.4, .25, '#1b1530');
        flat.box(cx, 3.9, dz + .9, 9, .35, 2, col);
        flat.box(cx - 7.5, 2, dz + .08, 6, 2.6, .15, '#8fd8ff'); flat.box(cx + 7.5, 2, dz + .08, 6, 2.6, .15, '#8fd8ff');
        places.push(Object.assign({}, sp, { x: cx, z: dz + 1.8 }));
        const s = textSprite(sp.name, sp.color, 14); s.position.set(cx, 6.2, dz + 1.2); city.add(s);
        tree(cx - 18, z1 - 2.5, true); tree(cx + 18, z1 - 2.5, true);
      }
    } else {
      const downtown = 1 - Math.min(1, Math.hypot(i - 2.5, j - 2.5) / 3.6);
      const split = r() < .5;
      const lots = [[x0 + 3, cx - 1, z0 + 3, cz - 1], [cx + 1, x1 - 3, z0 + 3, cz - 1], [x0 + 3, cx - 1, cz + 1, z1 - 3], [cx + 1, x1 - 3, cz + 1, z1 - 3]];
      if (split) for (const l of lots) building(l[0], l[1], l[2], l[3], 6 + r() * 10 + downtown * r() * 38, COLORS[(r() * COLORS.length) | 0]);
      else {
        building(x0 + 4, x1 - 4, z0 + 4, cz - 2, 8 + downtown * 34 + r() * 8, COLORS[(r() * COLORS.length) | 0]);
        building(x0 + 4, x1 - 4, cz + 3, z1 - 4, 6 + r() * 12, COLORS[(r() * COLORS.length) | 0]);
      }
    }
    // farolas
    for (const [lx, lz] of [[x0 + 1, z0 + 1], [x1 - 1, z1 - 1]]) {
      flat.box(lx, 2.6, lz, .22, 5.2, .22, '#44405a'); flat.box(lx, 5.3, lz, .8, .3, .8, '#ffe9a8');
    }
  }
  // palmeras de playa, sombrillas y límites
  for (let x = 8; x < SIZE; x += 22) tree(x + r() * 6, SIZE + 13 + r() * 4, true);
  for (let k = 0; k < 16; k++) {
    const x = 20 + r() * (SIZE - 40), z = SIZE + 24 + r() * 18;
    if (Math.abs(x - 96) < 10) continue;
    flat.box(x, 1.2, z, .15, 2.4, .15, '#eee');
    const g = new THREE.ConeGeometry(2, .9, 8); g.translate(x, 2.6, z); flat.add(g, ['#ff4fa3', '#ffd166', '#3ee6e0'][k % 3]);
    flat.box(x + 1.6, .06, z, 1.1, .08, 2.2, '#fff');
  }
  for (let k = 0; k < 90; k++) {   // vegetación de fuera
    const side = k % 3, a = r() * SIZE, d = 14 + r() * 60;
    const x = side === 0 ? -d : side === 1 ? SIZE + d : a, z = side === 2 ? -d : a;
    flat.box(x, .4, z, .5, 1.4, .5, '#7a5030');
    const g = new THREE.ConeGeometry(2.4, 6, 6); g.translate(x, 3.8, z); flat.add(g, '#2f7d4a');
  }
  city.add(flat.mesh(vMat()), walls.mesh(windowMat));
}

/* ---------- interiores ---------- */
const interiors = {};
function buildInterior(id, idx, scene) {
  const ox = 2000 + idx * 100, oz = 0, W = 18, D = 14;
  const g = new THREE.Group(); g.position.set(ox, 0, oz); scene.add(g);
  const theme = {
    casa: ['#b98a5e', '#f3d9c0'], armas: ['#55535c', '#8a3b3b'], burger: ['#e8e0d0', '#ffb000'], ropa: ['#d9c6e8', '#7b4fa3'],
    banco: ['#cfd8d2', '#2f6b4f'], casino: ['#7a1f3d', '#2b1035'], disco: ['#1a1230', '#3b1a55'], hospital: ['#e8f4f8', '#9fd0d8'],
    poli: ['#8b93a5', '#2f4a80'], coches: ['#dfe7ea', '#00897b'],
  }[id];
  bx(g, 0, -.5, 0, W, 1, D, theme[0]);
  const wall = (x, z, ry, len) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(len, 4.5), mat(theme[1]));
    m.position.set(x, 2.25, z); m.rotation.y = ry; g.add(m);
  };
  wall(0, -D / 2, 0, W); wall(0, D / 2, Math.PI, W); wall(-W / 2, 0, Math.PI / 2, D); wall(W / 2, 0, -Math.PI / 2, D);
  bx(g, 0, .05, D / 2 - .6, 3, .1, 1.2, glow('#3ee6e0'));
  const boxes = [];
  const furn = (x, z, w, h, d, c, y) => { bx(g, x, y === undefined ? h / 2 : y, z, w, h, d, c); if (y === undefined) boxes.push({ x0: ox + x - w / 2, x1: ox + x + w / 2, z0: z - d / 2, z1: z + d / 2 }); };
  const person = (x, z, shirt, ry) => { const p = makePerson(shirt, '#333'); p.position.set(x, 0, z); p.rotation.y = ry || 0; g.add(p); return p; };
  const extra = { dancers: [] };
  if (id !== 'casa' && id !== 'disco') { furn(0, -3.6, 7, 1.15, 1.2, '#6b4a35'); person(0, -5.2, id === 'hospital' ? '#ffffff' : id === 'poli' ? '#1c2f66' : theme[1]); }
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
    furn(6.6, -6.5, 3, 3, .6, '#aab', 1.6); bx(g, 6.6, 1.6, -6.1, 1, 1, .2, '#ffd166');
  } else if (id === 'casino') {
    for (let z = -3; z <= 3; z += 2) { furn(-7.5, z, 1.2, 2.2, 1.4, '#ffd166'); bx(g, -6.85, 1.6, z, .1, .7, .9, glow('#3ee6e0')); }
    furn(5, 1, 5, 1, 3, '#14804a'); person(5, -1.4, '#111');
  } else if (id === 'disco') {
    extra.tiles = [];
    for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) extra.tiles.push(bx(g, -5 + i * 2, .04, -3 + j * 2, 1.9, .08, 1.9, new THREE.MeshBasicMaterial({ color: 0xff4fa3 })));
    furn(0, -5.8, 5, 1.2, 1.2, '#222'); person(0, -6.6, '#3ee6e0');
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
  return interiors[id] = Object.assign({ id, g, ox, oz, W, D, boxes }, extra);
}

/* ---------- personas y vehículos ---------- */
function makePerson(shirt, pants, hair) {
  const g = new THREE.Group();
  const skin = ['#f1c7a1', '#d9a066', '#a8714a', '#7b4f32'][(Math.random() * 4) | 0];
  const limb = (x, y, w, h, c) => { const p = new THREE.Group(); p.position.set(x, y, 0); bx(p, 0, -h / 2, 0, w, h, w, c); g.add(p); return p; };
  const legL = limb(-.19, .85, .28, .85, pants), legR = limb(.19, .85, .28, .85, pants);
  const torso = bx(g, 0, 1.22, 0, .72, .78, .4, shirt);
  const armL = limb(-.48, 1.55, .2, .72, skin), armR = limb(.48, 1.55, .2, .72, skin);
  bx(g, 0, 1.86, 0, .42, .44, .42, skin);
  bx(g, 0, 2.11, -.02, .48, .14, .48, hair || ['#222', '#5a3a1e', '#d9b25f', '#b5342b'][(Math.random() * 4) | 0]);
  g.userData = { legL, legR, armL, armR, torso };
  return g;
}
function animatePerson(g, t, speed, aiming) {
  const u = g.userData, s = speed > .3 ? Math.sin(t * (speed > 7 ? 13 : 9)) * (speed > 7 ? 1 : .6) : 0;
  u.legL.rotation.x = s; u.legR.rotation.x = -s; u.armL.rotation.x = -s; u.armR.rotation.x = aiming ? -1.55 : s;
}

const CAR_TYPES = {
  sedan: { max: 27, acc: 13, turn: 2.3, hp: 100, name: 'Sedán', price: 1500 },
  deportivo: { max: 42, acc: 22, turn: 2.6, hp: 90, name: 'Rayo GT', price: 6000 },
  furgo: { max: 22, acc: 9, turn: 1.9, hp: 170, name: 'Furgoneta', price: 2200 },
  taxi: { max: 29, acc: 14, turn: 2.4, hp: 110, name: 'Taxi' },
  poli: { max: 34, acc: 18, turn: 2.6, hp: 140, name: 'Patrulla' },
  moto: { max: 37, acc: 24, turn: 3, hp: 60, name: 'Moto', price: 2500 },
  lancha: { max: 28, acc: 11, turn: 1.8, hp: 120, name: 'Lancha' },
  heli: { max: 30, acc: 14, turn: 2, hp: 150, name: 'Helicóptero' },
};
const wheelGeo = new THREE.CylinderGeometry(.48, .48, .36, 10); wheelGeo.rotateZ(Math.PI / 2);

function makeCar(type, color) {
  const g = new THREE.Group();
  const wheel = (x, z) => { const w = new THREE.Mesh(wheelGeo, mat('#17151d')); w.position.set(x, .48, z); g.add(w); };
  if (type === 'moto') {
    wheel(0, 1); wheel(0, -1);
    bx(g, 0, .9, 0, .45, .45, 1.8, color); bx(g, 0, 1.18, -.4, .4, .2, .9, '#222');
    bx(g, 0, 1.45, .75, 1.1, .12, .12, '#999'); bx(g, 0, 1.15, .9, .3, .5, .2, color); bx(g, 0, 1.2, 1.02, .25, .2, .06, glow('#fff6c0'));
  } else if (type === 'lancha') {
    bx(g, 0, .3, -.4, 2.8, .9, 5, color); const nose = new THREE.Mesh(new THREE.ConeGeometry(1.4, 2.4, 4), mat(color));
    nose.rotation.set(Math.PI / 2, Math.PI / 4, 0); nose.scale.z = .45; nose.position.set(0, .3, 3.2); g.add(nose);
    bx(g, 0, .9, .8, 2.3, .6, .15, '#9fdcff'); bx(g, 0, .8, -1.2, 2, .4, 1, '#fff'); bx(g, 0, .7, -3.1, .7, 1, .5, '#333');
  } else if (type === 'heli') {
    bx(g, 0, 1.7, .3, 2.4, 1.9, 3.4, color); bx(g, 0, 1.9, 2.05, 2.1, 1.2, .25, '#9fdcff'); bx(g, 0, 2, -2.8, .5, .5, 3.6, color);
    bx(g, 0, 2.6, -4.5, .18, 1.6, .8, '#fff');
    for (const x of [-1.2, 1.2]) { bx(g, x, .15, .2, .18, .18, 3.8, '#333'); bx(g, x, .6, .9, .12, .9, .12, '#333'); bx(g, x, .6, -.6, .12, .9, .12, '#333'); }
    bx(g, 0, 2.85, .2, .25, .45, .25, '#333');
    const rot = new THREE.Group(); rot.position.set(0, 3.15, .2); bx(rot, 0, 0, 0, 9, .07, .4, '#222'); bx(rot, 0, 0, 0, .4, .07, 9, '#222'); g.add(rot);
    g.userData.rotor = rot;
  } else {
    const sport = type === 'deportivo', van = type === 'furgo';
    for (const x of [-1.08, 1.08]) for (const z of [-1.45, 1.45]) wheel(x, z);
    bx(g, 0, .82, 0, 2.25, sport ? .55 : .75, 4.6, color);
    if (van) { bx(g, 0, 1.8, -.5, 2.25, 1.3, 3.5, color); bx(g, 0, 1.7, 1.45, 2.1, .9, .7, '#35506e'); }
    else { bx(g, 0, sport ? 1.35 : 1.5, -.3, 1.95, sport ? .55 : .75, sport ? 1.9 : 2.3, '#35506e'); bx(g, 0, sport ? 1.66 : 1.92, -.4, 1.98, .12, sport ? 1.4 : 1.9, color); }
    for (const x of [-.75, .75]) { bx(g, x, .9, 2.32, .45, .22, .06, glow('#fff6c0')); bx(g, x, .9, -2.32, .45, .22, .06, glow('#ff2e3e')); }
    if (sport) { bx(g, 0, 1.45, -2.1, 2.2, .1, .45, color); bx(g, -.8, 1.2, -2.1, .12, .4, .12, '#222'); bx(g, .8, 1.2, -2.1, .12, .4, .12, '#222'); }
    if (type === 'taxi') bx(g, 0, 2.12, -.4, .9, .3, .45, glow('#fff'));
    if (type === 'poli') {
      bx(g, 0, .85, -.2, 2.3, .5, 1.9, '#f5f5f5');
      g.userData.red = bx(g, -.4, 2.08, -.4, .7, .22, .45, new THREE.MeshBasicMaterial({ color: 0xff2030 }));
      g.userData.blue = bx(g, .4, 2.08, -.4, .7, .22, .45, new THREE.MeshBasicMaterial({ color: 0x2060ff }));
    }
  }
  return g;
}
