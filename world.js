/* Puerto Neón: ciudad, interiores y modelos 3D */
'use strict';
const CELL = 64, N = 6, SIZE = CELL * N, ROAD = 7;   // ROAD = media calzada
const BEACH_END = SIZE + 48, SEA_END = SIZE + 440;
const solids = [];      // {x0,x1,z0,z1,h}
const places = [];      // locales: {id,name,icon,color,x,z,...}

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
const rng = seeded;
let windowMat;
function addSolid(x0, x1, z0, z1, h) { solids.push({ x0, x1, z0, z1, h }); }
// altura del suelo: las aceras y parques están un poco más altas que la calzada
function groundH(x, z) {
  const r = rampH(x, z); if (r) return r;
  if (z > 600 && Math.hypot(x - ISLAND.x, z - ISLAND.z) < ISLAND.r + 8) return islandH(x, z);
  if (z > SIZE) return z > BEACH_END - 6 ? -.1 * clamp01((z - BEACH_END + 6) / 6) : 0;
  if (x < 0 || x > SIZE || z < 0) return 0;
  const u = x % CELL, v = z % CELL;
  return u > ROAD && u < CELL - ROAD && v > ROAD && v < CELL - ROAD ? .15 : 0;
}

/* ---------- fachadas ---------- */
// textura de 4 ventanas de ancho por 8 plantas; devuelve material con cristales que reflejan y luces nocturnas
function facadeMat(style, seed) {
  const W = 512, H = 1024, cw = W / 4, ch = H / 8, r = rng(seed);
  // geometría de la ventana según el estilo: x, y, ancho, alto dentro de la celda
  const win = [[34, 28, 60, 72], [36, 26, 56, 76], [3, 4, 122, 120], [6, 38, 116, 56], [22, 22, 84, 82]][style];
  const lights = []; for (let i = 0; i < 32; i++) lights.push(r() < .4 ? ['#ffd59a', '#ffc27a', '#ffe9c8', '#cfe2ff'][(r() * 4) | 0] : null);
  const cells = f => { for (let j = 0; j < 8; j++) for (let i = 0; i < 4; i++) f(i * cw + win[0], j * ch + win[1], win[2], win[3], j * 4 + i); };
  const map = canvasTex(W, H, g => {
    g.fillStyle = ['#f0ece4', '#a85f48', '#5c6670', '#c9c5bd', '#f4f1ea'][style]; g.fillRect(0, 0, W, H);
    if (style === 1) for (let y = 0, n = 0; y < H; y += 8, n++) for (let x = -(n % 2) * 9; x < W; x += 18) { const k = r(); g.fillStyle = `rgba(${k < .5 ? '40,10,5' : '255,190,150'},${.05 + r() * .16})`; g.fillRect(x, y, 17, 7); g.fillStyle = 'rgba(225,210,195,.35)'; g.fillRect(x, y + 7, 18, 1); g.fillRect(x + 17, y, 1, 7); }
    else for (let i = 0; i < 1500; i++) { g.fillStyle = r() < .5 ? 'rgba(0,0,0,.025)' : 'rgba(255,255,255,.05)'; const s = 4 + r() * 30; g.fillRect(r() * W, r() * H, s, s * (.4 + r() * 2)); }
    if (style === 3) { g.fillStyle = 'rgba(0,0,0,.13)'; for (let j = 0; j < 8; j++) g.fillRect(0, j * ch, W, 3); for (let i = 0; i < 4; i++) g.fillRect(i * cw, 0, 2, H); }
    if (style === 4) for (let j = 0; j < 8; j++) { g.fillStyle = 'rgba(0,0,0,.10)'; g.fillRect(0, j * ch + ch - 12, W, 12); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(0, j * ch + ch - 16, W, 4); }
    cells((x, y, w, h, n) => {
      if (style !== 2) { g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x - 4, y - 5, w + 8, h + 7); g.fillStyle = style === 1 ? '#d9cfc0' : '#e8e4dc'; g.fillRect(x - 4, y + h, w + 8, 7); g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(x - 2, y + h + 7, w + 4, 5);
        // chorretones bajo el alféizar
        g.fillStyle = 'rgba(40,35,30,.06)'; g.fillRect(x, y + h + 12, 5, 14); g.fillRect(x + w - 6, y + h + 12, 4, 18); }
      const d = g.createLinearGradient(0, y, 0, y + h), k = r() * 18;
      d.addColorStop(0, `rgb(${38 + k},${50 + k},${60 + k})`); d.addColorStop(1, `rgb(${14 + k},${20 + k},${27 + k})`); g.fillStyle = d; g.fillRect(x, y, w, h);
      if (style !== 2 && r() < .55) { g.fillStyle = `rgba(215,205,190,${.35 + r() * .3})`; const c = h * (.15 + r() * .5); r() < .5 ? g.fillRect(x, y, w, c) : (g.fillRect(x, y, w * .22, h), g.fillRect(x + w * .78, y, w * .22, h)); }
      g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(x, y, w, 5); g.fillStyle = style === 2 || style === 3 ? '#4a5058' : '#dcd8d0';
      const bars = style === 2 ? [0, .5] : style === 3 ? [.33, .66] : [.5]; for (const b of bars) g.fillRect(x + w * b - 1.5, y, 3, h); if (style < 2) g.fillRect(x, y + h * .4, w, 2.5);
    });
  });
  const em = canvasTex(W / 2, H / 2, g => { g.scale(.5, .5); g.fillStyle = '#000'; g.fillRect(0, 0, W, H); cells((x, y, w, h, n) => { if (!lights[n]) return; const d = g.createLinearGradient(0, y, 0, y + h); d.addColorStop(0, lights[n]); d.addColorStop(1, '#5a3a1c'); g.fillStyle = d; g.fillRect(x, y, w, h); g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(x + w * .5 - 2, y, 4, h); if (r() < .5) g.fillRect(x + w * r() * .7, y + h * .5, w * .25, h * .5); }); });
  const rm = canvasTex(W / 2, H / 2, g => { g.scale(.5, .5); g.fillStyle = 'rgb(0,225,0)'; g.fillRect(0, 0, W, H); g.fillStyle = 'rgb(0,28,150)'; cells((x, y, w, h) => g.fillRect(x, y, w, h)); }, false);
  const m = std({ map, emissiveMap: em, emissive: 0xffffff, emissiveIntensity: 0, roughnessMap: rm, metalnessMap: rm, roughness: 1, metalness: 1, vertexColors: true }, style === 2 ? 1.5 : 1.1);
  lampMats.push([m, .85, true]); return m;
}
// planta baja: cuatro tramos de escaparates, portal y persiana
function shopMat() {
  const W = 1024, H = 256, r = rng(91);
  const paintIt = lit => g => {
    g.fillStyle = lit === 1 ? '#000' : lit === 2 ? 'rgb(0,200,0)' : '#b9b3a9'; g.fillRect(0, 0, W, H);
    const q = rng(17);
    for (let i = 0; i < 4; i++) {
      const x = i * 256, col = ['#7b2f2c', '#24493f', '#2d3f63', '#8a5a22'][i];
      if (!lit) { g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x, 0, 10, H); g.fillStyle = '#5b5752'; g.fillRect(x, H - 26, 256, 26); }
      const glass = (a, b, w, h) => {
        if (lit === 2) { g.fillStyle = 'rgb(0,25,130)'; g.fillRect(a, b, w, h); return; }
        const d = g.createLinearGradient(0, b, 0, b + h);
        if (lit) { d.addColorStop(0, '#fff0cf'); d.addColorStop(1, '#8a6236'); } else { d.addColorStop(0, '#3b4650'); d.addColorStop(1, '#171d22'); }
        g.fillStyle = d; g.fillRect(a, b, w, h);
        for (let k = 0; k < 7; k++) { g.fillStyle = lit ? 'rgba(40,20,10,.5)' : `hsla(${q() * 360},35%,55%,.35)`; const s = 12 + q() * 26; g.fillRect(a + 6 + q() * (w - 40), b + h - s - 8, 14 + q() * 14, s); }
      };
      if (i === 2) { if (!lit) { for (let y = 64; y < H - 4; y += 9) { g.fillStyle = '#8f949a'; g.fillRect(x + 24, y, 208, 6); g.fillStyle = '#5d6268'; g.fillRect(x + 24, y + 6, 208, 3); } g.fillStyle = 'rgba(190,60,120,.55)'; g.font = 'italic 900 64px sans-serif'; g.fillText('NEÓN', x + 40, 180); } }
      else if (i === 1) { glass(x + 20, 66, 64, 160); glass(x + 172, 66, 64, 160); if (!lit) { g.fillStyle = '#4a3323'; g.fillRect(x + 94, 60, 68, H - 60); g.fillStyle = '#6a4a33'; g.fillRect(x + 100, 70, 24, 80); g.fillRect(x + 132, 70, 24, 80); g.fillStyle = '#d9b25f'; g.fillRect(x + 150, 160, 5, 14); } }
      else { glass(x + 18, 66, 138, 160); glass(x + 168, 66, 66, 186); }
      if (!lit) { g.fillStyle = col; g.fillRect(x + 12, 18, 236, 38); g.fillStyle = 'rgba(255,255,255,.8)'; g.font = '700 25px Georgia,serif'; g.textAlign = 'center'; g.fillText(['CAFÉ MAREA', 'PORTAL 12', 'ULTRAMARINOS', 'BAZAR SOL'][i], x + 130, 46); g.textAlign = 'left'; g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x + 12, 56, 236, 8); }
    }
  };
  const m = std({ map: canvasTex(W, H, paintIt(0)), emissiveMap: canvasTex(W / 2, H / 2, g => { g.scale(.5, .5); paintIt(1)(g); }), emissive: 0xffffff, emissiveIntensity: 0, roughnessMap: canvasTex(W / 2, H / 2, g => { g.scale(.5, .5); paintIt(2)(g); }, false), roughness: 1, metalness: .1, vertexColors: true }, 1);
  lampMats.push([m, .8, true]); return m;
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

function buildCity() {
  const r = rng(12345), q = rng(555);          // r fija el trazado; q solo decora
  const asphalt = new Batch(), walk = new Batch(), grass = new Batch(), sand = new Batch(), marks = new Batch(), props = new Batch(), leaves = new Batch(), shade = new Batch(), pools = new Batch(), shops = new Batch(), wood = new Batch();
  const facades = [0, 1, 2, 3, 4].map(() => new Batch()), lampPos = [];

  // suelos
  asphalt.floor(-9, SIZE + 9, -9, SIZE + 9, 0, 14);
  grass.floor(-800, -9, -420, SIZE + 9, -.05, 12); grass.floor(SIZE + 9, SIZE + 800, -420, SIZE + 9, -.05, 12); grass.floor(-9, SIZE + 9, -420, -9, -.05, 12);
  sand.floor(-800, SIZE + 800, SIZE + 9, BEACH_END - 6, -.02, 16); sand.floor(-800, SIZE + 800, BEACH_END - 6, BEACH_END + 8, -.02, 16, '#ffffff', -1.3);
  walk.floor(-9, SIZE + 9, SIZE + 7.5, SIZE + 11, .02, 4);
  // colinas al fondo
  for (let i = 0; i < 46; i++) { const a = Math.PI + (i / 45) * Math.PI, d = 330 + q() * 90, dx = 330 + d, g = new THREE.IcosahedronGeometry(1, 2); const h = 20 + q() * 32; g.scale(70 + q() * 40, h, 60); g.translate(SIZE / 2 + Math.cos(a) * dx, -8, 150 + Math.sin(a) * d); leaves.add(smooth(g, 60), ['#4a6b3c', '#56743f', '#3f5f3a'][i % 3]); }
  // muelle
  for (let z = BEACH_END - 6; z < BEACH_END + 34; z += .8) wood.box(96, .02, z + .4, 8, .14, .74, ['#8d6a4b', '#7d5d41', '#97755a'][(q() * 3) | 0]);
  for (let z = BEACH_END - 4; z < BEACH_END + 34; z += 5) for (const x of [92.2, 99.8]) { wood.cyl(x, -.5, z, .18, .18, 3.2, '#5d4531', 8); wood.box(x, 1, z + 2.5, .08, .08, 5, '#c9c0b0'); }

  // señalización
  for (let i = 0; i <= N; i++) {
    for (let s = 0; s < SIZE; s += CELL) {
      for (let k = 14; k < CELL - 14; k += 6) { marks.floor(i * CELL - .09, i * CELL + .09, s + k, s + k + 3.2, .02, 1, '#e3b83a'); marks.floor(s + k, s + k + 3.2, i * CELL - .09, i * CELL + .09, .02, 1, '#e3b83a'); }
      for (const e of [-6.3, 6.3]) { marks.floor(i * CELL + e - .07, i * CELL + e + .07, s + 12, s + CELL - 12, .02, 1, '#cfcdc6'); marks.floor(s + 12, s + CELL - 12, i * CELL + e - .07, i * CELL + e + .07, .02, 1, '#cfcdc6'); }
      marks.floor(i * CELL + .3, i * CELL + 6.2, s + 11.6, s + 12, .02, 1, '#d9d7d0'); marks.floor(s + CELL - 12, s + CELL - 11.6, i * CELL + .3, i * CELL + 6.2, .02, 1, '#d9d7d0');
    }
    for (let j = 0; j <= N; j++) {
      for (let k = -5.6; k <= 5.6; k += 1.4) { if (j < N) marks.floor(i * CELL + k - .35, i * CELL + k + .35, j * CELL + 7.6, j * CELL + 10.6, .022, 1, '#dcdad3'); if (i < N) marks.floor(i * CELL + 7.6, i * CELL + 10.6, j * CELL + k - .35, j * CELL + k + .35, .022, 1, '#dcdad3'); }
      const g = new THREE.CircleGeometry(.55, 14); g.rotateX(-Math.PI / 2); g.translate(i * CELL + 2 + q() * 2, .021, j * CELL + 20 + q() * 20); marks.add(g, '#2c2b2b');
    }
  }
  // parches y grietas en el asfalto
  for (let k = 0; k < 70; k++) { const v = q() < .5, c = ((q() * (N + 1)) | 0) * CELL + (q() - .5) * 9, a = q() * SIZE, w = 1 + q() * 2, l = 2 + q() * 6; v ? marks.floor(c - w / 2, c + w / 2, a, a + l, .012, 1, '#3a3a3c') : marks.floor(a, a + l, c - w / 2, c + w / 2, .012, 1, '#3a3a3c'); }

  const tree = (x, z, palm) => {
    const y = groundH(x, z);
    if (palm) {
      const lean = (q() - .5) * 1.4, le2 = (q() - .5) * 1.4, H = 7.4 + q() * 2.4; let px = x, pz = z;
      for (let k = 0; k < 7; k++) { const t = (k + 1) / 7, nx = x + lean * t * t, nz = z + le2 * t * t; const g = new THREE.CylinderGeometry(.17 - t * .04, .24 - t * .06, H / 7 + .08, 7); g.translate((px + nx) / 2, y + H * (k + .5) / 7, (pz + nz) / 2); props.add(g, k % 2 ? '#8b735a' : '#7a644e'); px = nx; pz = nz; }
      const top = y + H;
      for (let a = 0; a < 15; a++) {
        const an = a * 2.4 + q() * .3, up = a < 5 ? 1.3 : a < 10 ? .55 : -.2, L = 2.7 + q() * .7, c = Math.cos(an), s = Math.sin(an), col = ['#4f7a35', '#5f8a3c', '#3f682f'][a % 3];
        let P0 = null;
        for (let k = 0; k <= 5; k++) {
          const t = k / 5, d = L * t, h = top + up * d * .5 - d * d * .2, w = .5 * Math.sin(Math.PI * (.12 + t * .86)), pt = { c: [px + c * d, h, pz + s * d], l: [px + c * d - s * w, h - w * .45, pz + s * d + c * w], r: [px + c * d + s * w, h - w * .45, pz + s * d - c * w] };
          const uv = [[0, 0], [0, 0], [0, 0], [0, 0]];
          if (P0) { leaves.quad(P0.c, P0.l, pt.l, pt.c, uv, col, [.75, .9, 1.05, .9]); leaves.quad(P0.r, P0.c, pt.c, pt.r, uv, col, [.9, .75, .9, 1.05]); } P0 = pt;
        }
      }
      props.ball(px, top - .1, pz, .35, .35, .35, '#6d5a3c', 6);
    } else {
      props.cyl(x, y + 1.3, z, .28, .17, 2.6, '#5f4a38', 7);
      const base = ['#4d7436', '#587f3a', '#446a34'][(q() * 3) | 0];
      for (let k = 0; k < (gfx.low ? 3 : 6); k++) {
        const g = new THREE.IcosahedronGeometry(1, 1), p = g.attributes.position, s = k ? .85 + q() * .5 : 1.6, a = k * 1.25;
        for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i), n = 1 + .16 * Math.sin(X * 7 + k) * Math.sin(Y * 8 + x) * Math.cos(Z * 7) + .07 * Math.sin(X * 19 + Y * 23 + Z * 17); p.setXYZ(i, X * n, Y * n * .82, Z * n); }
        g.computeVertexNormals(); g.scale(s, s, s); g.translate(x + (k ? Math.cos(a) * 1.15 : 0), y + 3.6 + (k ? (k % 3) * .55 - .35 : .3), z + (k ? Math.sin(a) * 1.15 : 0));
        const at = leaves.c.length; leaves.add(g, base);
        for (let i = 0; i < g.attributes.position.count; i++) { const f = clamp01((g.attributes.position.getY(i) - y - 2) / 3.6) * .75 + .5; for (let o = 0; o < 3; o++) leaves.c[at + i * 3 + o] *= f; }
      }
    }
    addSolid(x - .35, x + .35, z - .35, z + .35, 5);
  };

  const TONES = [['#e9dcc4', '#e6c3a4', '#dfe3dc', '#d9b9a6', '#cfd8dc'], ['#ffffff', '#e2c9b8', '#cdb7ac', '#f0ddd0', '#d9c2b0'], ['#cfe0ea', '#b9cbd3', '#d8d2c4', '#a9c2c9', '#e0e6ea'], ['#ffffff', '#e6dccb', '#d3d6d8', '#efe6d6', '#c9ccc8'], ['#fff6e6', '#f6d5cb', '#d3ebe6', '#f3e6b8', '#e3e0ef']];
  const building = (x0, x1, z0, z1, h, ci, tint, style) => {
    if (style === undefined) style = h > 24 ? (q() < .6 ? 2 : 3) : [0, 1, 4, 3, 0, 1, 4][(q() * 7) | 0];
    const col = tint || TONES[style][ci % 5], B = facades[style], y0 = 4.3, u0 = ((q() * 4) | 0) / 4, v0 = ((q() * 8) | 0) / 8;
    const side = (a, b) => {   // a y b: esquinas inferiores en sentido antihorario visto desde fuera
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]), nu = Math.max(1, Math.round(len / 3.6)) / 4, nv = Math.max(1, Math.round((h - y0) / 3.6)) / 8;
      B.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], h, b[1]], [a[0], h, a[1]], [[u0, v0], [u0 + nu, v0], [u0 + nu, v0 + nv], [u0, v0 + nv]], col, [.86, .86, 1, 1]);
      const su = Math.max(1, Math.round(len / 5)) / 4, dx = (b[0] - a[0]) / len, dz = (b[1] - a[1]) / len, o = .12, e = (p, s) => [p[0] + dz * o + dx * o * s, p[1] - dx * o + dz * o * s], A = e(a, -1), C = e(b, 1);
      shops.quad([A[0], 0, A[1]], [C[0], 0, C[1]], [C[0], y0, C[1]], [A[0], y0, A[1]], [[u0, 0], [u0 + su, 0], [u0 + su, 1], [u0, 1]], '#ffffff', [.7, .7, 1, 1]);
    };
    side([x0, z1], [x1, z1]); side([x1, z1], [x1, z0]); side([x1, z0], [x0, z0]); side([x0, z0], [x0, z1]);
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0;
    props.box(cx, y0, cz, w + .6, .28, d + .6, '#cfc9bd');
    // azotea con peto, casetón y máquinas
    props.box(cx, h - .1, cz, w + .1, .3, d + .1, '#77736d');
    for (const [a, b, c, e] of [[cx, z0, w + .5, .3], [cx, z1, w + .5, .3], [x0, cz, .3, d + .5], [x1, cz, .3, d + .5]]) props.box(a, h + .3, b, c, 1, e, '#d6d0c4');
    if (w > 10) { props.box(cx + w * .2, h + 1.3, cz - d * .15, 3.4, 2.6, 3, '#b9b3a8'); for (let k = 0; k < 3; k++) { const ax = cx - w * .3 + k * 2.4, az = cz + d * .2; props.box(ax, h + .6, az, 1.7, 1, 1.3, '#9ba0a3'); props.cyl(ax, h + 1.13, az, .45, .45, .08, '#3a3d40', 10); } if (q() < .5) { props.cyl(cx - w * .25, h + 2, cz - d * .25, 1.2, 1.2, 2.2, '#8a6a4c', 12); props.cyl(cx - w * .25, h + 3.4, cz - d * .25, 1.3, .1, .7, '#5f5a55', 12); } if (h > 26) props.cyl(cx + w * .2, h + 5, cz - d * .15, .09, .04, 7, '#8b8b8b', 5); }
    // balcones
    if ((style === 0 || style === 4) && h < 30) for (let y = y0 + 3.6; y < h - 2; y += 3.6) for (const [z, s] of [[z1, 1], [z0, -1]]) { const n = Math.max(1, Math.floor(w / 8)); for (let k = 0; k < n; k++) { const bxx = x0 + w * (k + .5) / n; props.box(bxx, y, z + s * .6, 3.6, .16, 1.2, '#dcd6ca'); props.box(bxx, y + .95, z + s * 1.17, 3.6, .07, .07, '#4b4b4d'); for (let b = -1.75; b <= 1.8; b += .5) props.box(bxx + b, y + .5, z + s * 1.17, .04, .9, .04, '#4b4b4d'); } }
    // toldos
    if (!tint && q() < .8) { const c = ['#8c3a34', '#2f5d50', '#33507a', '#b98a3a'][(q() * 4) | 0]; for (const [z, s] of [[z1, 1], [z0, -1]]) for (let k = 0; k < 2; k++) { const ax = x0 + w * (.27 + k * .46), g = new THREE.BoxGeometry(3.8, .08, 1.15); g.rotateX(s * .38); g.translate(ax, 3.4, z + s * .66); props.add(g, c); } }
    // oscurecimiento de contacto con el suelo
    const o = 2.2, y = .165, D = '#ffffff', at = (a, b, c, e) => shade.quad(a, b, c, e, [[.5, .5], [.5, .5], [1, .5], [1, .5]], D);
    at([x1, y, z1], [x0, y, z1], [x0 - o, y, z1 + o], [x1 + o, y, z1 + o]); shade.quad([x0, y, z0], [x1, y, z0], [x1 + o, y, z0 - o], [x0 - o, y, z0 - o], [[.5, .5], [.5, .5], [1, .5], [1, .5]], D);
    at([x0, y, z1], [x0, y, z0], [x0 - o, y, z0 - o], [x0 - o, y, z1 + o]); at([x1, y, z0], [x1, y, z1], [x1 + o, y, z1 + o], [x1 + o, y, z0 - o]);
    addSolid(x0, x1, z0, z1, h);
  };
  const bench = (x, z, ry) => { const m = new THREE.Matrix4().makeRotationY(ry).setPosition(x, .15, z), b = (a, y, c, w, h, d, k) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(a, y, c); props.add(g, k, m); }; for (let k = 0; k < 3; k++) { b(0, .5, -.2 + k * .2, 1.9, .06, .16, '#8a6242'); b(0, .72 + k * .17, -.36, 1.9, .13, .05, '#8a6242'); } for (const s of [-.8, .8]) { b(s, .25, 0, .07, .5, .5, '#333'); b(s, .8, -.38, .07, .7, .05, '#333'); } };

  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const x0 = i * CELL + ROAD, x1 = x0 + CELL - ROAD * 2, z0 = j * CELL + ROAD, z1 = z0 + CELL - ROAD * 2, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    walk.floor(x0 + .3, x1 - .3, z0 + .3, z1 - .3, .15, 4);
    for (const [a, b, c, e] of [[cx, z0 + .15, x1 - x0, .3], [cx, z1 - .15, x1 - x0, .3], [x0 + .15, cz, .3, z1 - z0], [x1 - .15, cz, .3, z1 - z0]]) props.box(a, .076, b, c, .152, e, '#a9a59d');
    const park = PARKS.some(p => p[0] === i && p[1] === j), heli = i === 5 && j === 0, sp = SPECIAL.find(s => s.b[0] === i && s.b[1] === j);
    if (park) {
      grass.floor(cx - 21, cx + 21, cz - 21, cz + 21, .17, 12); sand.floor(cx - 3, cx + 3, cz - 21, cz + 21, .19, 9, '#e8dccb'); sand.floor(cx - 21, cx + 21, cz - 3, cz + 3, .195, 9, '#e8dccb');
      props.cyl(cx, .55, cz, 3.6, 3.5, .9, '#c4beb2', 28); props.cyl(cx, .97, cz, 3.2, 3.2, .1, '#3d7f93', 28); props.cyl(cx, 1.4, cz, .35, .25, 1.6, '#c4beb2', 12); props.cyl(cx, 2.2, cz, .3, 1.3, .35, '#c4beb2', 18); props.cyl(cx, 2.36, cz, 1.1, 1.1, .05, '#5aa0b5', 18);
      addSolid(cx - 3.5, cx + 3.5, cz - 3.5, cz + 3.5, 1.3);
      for (let k = 0; k < 12; k++) { const tx = cx + (r() < .5 ? -1 : 1) * (7 + r() * 12), tz = cz + (r() < .5 ? -1 : 1) * (7 + r() * 12); tree(tx, tz, k % 3 === 0); }
      bench(cx + 4, cz + 12, -Math.PI / 2); bench(cx - 4, cz - 12, Math.PI / 2); bench(cx + 12, cz - 4, 0); bench(cx - 12, cz + 4, Math.PI);
      for (let k = 0; k < 40; k++) props.ball(cx + (q() < .5 ? -1 : 1) * (3.6 + q() * 16), .3, cz + (q() < .5 ? -1 : 1) * (3.6 + q() * 16), .16, .14, .16, ['#c94f5d', '#e3b83a', '#e8e4dc', '#9a6fb0'][k % 4], 5);
    } else if (heli) {
      asphalt.floor(cx - 15, cx + 15, cz - 15, cz + 15, .17, 14);
      const ring = new THREE.RingGeometry(9, 9.6, 40); ring.rotateX(-Math.PI / 2); ring.translate(cx, .19, cz); marks.add(ring, '#e3b83a');
      for (const a of [-3, 3]) marks.floor(cx + a - .5, cx + a + .5, cz - 4, cz + 4, .19, 1, '#e6e4dd'); marks.floor(cx - 3, cx + 3, cz - .5, cz + .5, .192, 1, '#e6e4dd');
    } else if (sp) {
      if (sp.drive) {
        building(x0 + 24, x1 - 3, z0 + 3, z1 - 3, 12, 0, '#dcd6ca', 3);
        props.box(x0 + 10, 5.2, cz, 20, .5, 16, '#c0632a'); props.box(x0 + 10, 5.2, cz, 20.2, .18, 16.2, '#efeae0');
        for (const pz of [cz - 7.5, cz + 7.5]) for (const px of [x0 + 1.5, x0 + 19]) { props.cyl(px, 2.6, pz, .22, .22, 5.2, '#8b8f93', 10); addSolid(px - .3, px + .3, pz - .3, pz + .3, 5); }
        asphalt.floor(x0 + 1, x0 + 19, cz - 6.5, cz + 6.5, .17, 14);
        for (let k = 0; k < 4; k++) { props.cyl(x0 + 21, .45 + k * .3, cz - 5, .45, .45, .28, '#1d1d1f', 12); props.cyl(x0 + 21, .6, cz + 4 + k * .9, .35, .35, .9, ['#2f5d8a', '#a33a2f'][k % 2], 10); }
        places.push(Object.assign({}, sp, { x: x0 + 10, z: cz })); addSign(sp.name, sp.color, x0 - .15, 6.4, cz, 12, -Math.PI / 2);
      } else {
        const h = sp.id === 'banco' || sp.id === 'casino' || sp.id === 'hospital' ? 14 : 9, style = { banco: 3, hospital: 3, poli: 1, casa: 1, armas: 1, coches: 2, casino: 2 }[sp.id] || 4;
        building(cx - 13, cx + 13, z1 - 22, z1 - 4, h, 0, '#efe9dd', style);
        building(x0 + 3, x1 - 3, z0 + 3, z0 + 20, 10 + r() * 26, (r() * 10) | 0);
        const dz = z1 - 4;
        props.box(cx, 1.75, dz + .1, 4.2, 3.5, .3, '#3a3734'); props.box(cx, 4.05, dz + 1, 9, .3, 2.2, '#2f2d2c'); props.box(cx, 4.05, dz + 2.12, 9, .32, .06, sp.color);
        for (const s of [-1, 1]) { const g = new THREE.BoxGeometry(1.75, 2.9, .08); g.translate(cx + s * .92, 1.65, dz + .3); const dm = new THREE.Mesh(g, glassMat); city.add(dm); props.box(cx + s * .15, 1.5, dz + .38, .06, .9, .06, '#c9c4b8'); props.cyl(cx + s * 4.2, 2.05, dz + 1.9, .1, .1, 3.9, '#8b8f93', 8); props.cyl(cx + s * 3, .55, dz + 1, .45, .55, .8, '#a65f3e', 10); leaves.ball(cx + s * 3, 1.3, dz + 1, .6, .6, .6, '#4d7436', 8); }
        places.push(Object.assign({}, sp, { x: cx, z: dz + 1.8 })); addSign(sp.name, sp.color, cx, 5.6, dz + .25, 13);
        for (const s of [-1, 1]) { const col = sp.color; addSign(sp.name, col, cx + s * 13.2, 6.4, dz + 1.6, 3, s * Math.PI / 2); }
        pools.floor(cx - 7, cx + 7, dz - 1, dz + 9, .18, 1, sp.color); fixUV(pools);
        tree(cx - 18, z1 - 2.5, true); tree(cx + 18, z1 - 2.5, true);
      }
    } else {
      const downtown = 1 - Math.min(1, Math.hypot(i - 2.5, j - 2.5) / 3.6), split = r() < .5;
      const lots = [[x0 + 3, cx - 1, z0 + 3, cz - 1], [cx + 1, x1 - 3, z0 + 3, cz - 1], [x0 + 3, cx - 1, cz + 1, z1 - 3], [cx + 1, x1 - 3, cz + 1, z1 - 3]];
      if (split) for (const l of lots) building(l[0], l[1], l[2], l[3], 6 + r() * 10 + downtown * r() * 38, (r() * 10) | 0);
      else { building(x0 + 4, x1 - 4, z0 + 4, cz - 2, 8 + downtown * 34 + r() * 8, (r() * 10) | 0); building(x0 + 4, x1 - 4, cz + 3, z1 - 4, 6 + r() * 12, (r() * 10) | 0); }
    }
    // farolas con brazo hacia la calzada, papeleras y bocas de riego
    for (const [lx, lz, dx] of [[x0 + .9, z0 + 1, -1], [x1 - .9, z1 - 1, 1], [x0 + .9, cz + 6, -1], [x1 - .9, cz - 6, 1]]) {
      props.cyl(lx, 3.4, lz, .12, .07, 6.6, '#4a4d50', 8); props.cyl(lx, .35, lz, .2, .16, .5, '#3a3d40', 8); props.box(lx + dx * 1.1, 6.65, lz, 2.4, .1, .1, '#4a4d50'); props.box(lx + dx * 2.1, 6.58, lz, .9, .12, .34, '#5a5d60');
      lampPos.push(lx + dx * 2.1, 6.45, lz); const X = lx + dx * 2.2; pools.floor(X - 7.5, X + 7.5, lz - 7.5, lz + 7.5, .175, 1, '#ffb468'); fixUV(pools);
    }
    props.cyl(x0 + 1.2, .6, z0 + 14, .28, .32, .9, '#3f5548', 10); props.cyl(x1 - 1.1, .45, z0 + 20, .15, .13, .6, '#b3392f', 8); props.ball(x1 - 1.1, .78, z0 + 20, .15, .13, .15, '#b3392f', 8);
  }
  function fixUV(b) { const u = b.u, n = u.length - 12; [[0, 0], [0, 1], [1, 1], [0, 0], [1, 1], [1, 0]].forEach((v, i) => { u[n + i * 2] = v[0]; u[n + i * 2 + 1] = v[1]; }); }

  // playa
  for (let x = 8; x < SIZE; x += 22) tree(x + r() * 6, SIZE + 13 + r() * 4, true);
  for (let k = 0; k < 16; k++) {
    const x = 20 + r() * (SIZE - 40), z = SIZE + 24 + r() * 18; if (Math.abs(x - 96) < 10) continue;
    const a = ['#c9515f', '#e0b44a', '#3f8f94'][k % 3];
    props.cyl(x, 1.3, z, .05, .05, 2.6, '#e8e4dc', 6);
    for (let s = 0; s < 10; s++) { const g = new THREE.ConeGeometry(1.9, .75, 2, 1, true, s * .6283, .6283); g.translate(x, 2.55, z); leaves.add(g, s % 2 ? '#f1ece0' : a); }
    props.box(x + 1.7, .32, z, .8, .08, 1.9, '#eae4d6'); const g = new THREE.BoxGeometry(.8, .08, .8); g.rotateX(-.7); g.translate(x + 1.7, .58, z - 1.2); props.add(g, '#eae4d6'); props.floor(x - 2.6, x - 1.2, z - 1, z + 1, .01, 1, a);
  }
  for (let k = 0; k < 90; k++) {   // arbolado de fuera
    const side = k % 3, a = r() * SIZE, d = 14 + r() * 60, x = side === 0 ? -d : side === 1 ? SIZE + d : a, z = side === 2 ? -d : a, n = 3;
    if ((side < 2 && (Math.abs(z - 192) < 16 || x > BASE.x0 - 6)) || RAMPS.some(p => Math.hypot(p.x - x, p.z - z) < 24)) continue;
    addSolid(x - .4, x + .4, z - .4, z + .4, 6);
    props.cyl(x, .8, z, .3, .2, 1.8, '#5f4a38', 6);
    for (let c = 0; c < n; c++) { const g = new THREE.ConeGeometry(2.3 - c * .55, 3, 9); g.translate(x, 2.9 + c * 1.6, z); leaves.add(g, ['#36552f', '#3f6236', '#4a703d'][c]); }
  }

  buildOutskirts({ asphalt, grass, sand, marks, props, leaves, wood, walk }, { tree, addSign, addSolid });

  const flat = (map, o) => new THREE.MeshLambertMaterial(Object.assign({ map, vertexColors: true }, o));
  city.add(asphalt.mesh(std({ map: groundTex('#434345', .22, .4), vertexColors: true, roughness: .88 }, .6)));
  city.add(walk.chunks(flat(groundTex('#b3aea5', .1, .22, (g, w) => { g.fillStyle = 'rgba(40,36,30,.42)'; for (let i = 0; i < 4; i++) { g.fillRect(i * 128, 0, 2.5, w); g.fillRect(0, i * 128, w, 2.5); } for (let i = 0; i < 16; i++) { g.fillStyle = `rgba(${i % 2 ? '0,0,0' : '255,255,255'},.05)`; g.fillRect((i % 4) * 128, ((i * 7) % 16 >> 2) * 128, 128, 128); } }))));
  city.add(grass.mesh(flat(groundTex('#5f7f3c', .35, .7)))); city.add(sand.mesh(flat(groundTex('#dcc59a', .13, .22))));
  const mk = marks.chunks(flat(null, { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); city.add(mk);
  city.add(props.chunks(flat(null), true), wood.mesh(flat(null), true), leaves.chunks(flat(null, { side: THREE.DoubleSide }), true), shops.chunks(shopMat(), true));
  facades.forEach((b, i) => { const m = b.chunks(facadeMat(i, 11 + i * 7), true); if (i === 0) windowMat = m.material; city.add(m); });
  const sh = shade.chunks(new THREE.MeshBasicMaterial({ color: 0, map: radialTex, transparent: true, opacity: .5, depthWrite: false }), false, 1); city.add(sh);
  // luces de noche
  const poolMat = new THREE.MeshBasicMaterial({ map: radialTex, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }); city.add(pools.chunks(poolMat, false, 2)); lampMats.push([poolMat, .8]);
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(lampPos, 3));
  const haloMat = new THREE.PointsMaterial({ map: radialTex, color: lin('#ffd9a0'), size: 3.4, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }); city.add(new THREE.Points(pg, haloMat)); lampMats.push([haloMat, 1], [beamMat, .75]);
  // mar
  const wg = new THREE.PlaneGeometry(1700, 900); wg.rotateX(-Math.PI / 2); const uv = wg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 134, uv.getY(i) * 70);
  const water = new THREE.Mesh(wg, std({ color: lin('#1d6f86'), roughness: .2, metalness: .25, normalMap: waterNormal, normalScale: new THREE.Vector2(.55, .55), transparent: true, opacity: .93 }, 1.1)); water.position.set(SIZE / 2, -.45, BEACH_END + 450); water.receiveShadow = true; city.add(water);
  const foamMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .4, depthWrite: false, map: canvasTex(512, 64, (g, w, h) => { for (let x = 0; x < w; x++) { const e = h * (.35 + .3 * cloudField[(x >> 1) + 256 * 40] + .12 * Math.sin(x / w * 18.85)); for (let y = 0; y < h; y++) { const a = Math.max(0, 1 - Math.abs(y - e) / 9) * (.4 + cloudField[((y * 4) & 255) * 256 + ((x * 3) & 255)]); g.fillStyle = `rgba(255,255,255,${a})`; g.fillRect(x, y, 1, 1); } } }) });
  foamMat.map.repeat.set(40, 1); const foam = new THREE.Mesh(new THREE.PlaneGeometry(1200, 5), foamMat); foam.rotation.x = -Math.PI / 2 + .09; foam.position.set(SIZE / 2, -.36, BEACH_END - 1); city.add(foam); city.userData.foam = foam;
}

/* ---------- interiores ---------- */
const interiors = {};
function buildInterior(id, idx, scene) {
  const ox = 2000 + idx * 100, oz = 0, W = 18, D = 14;
  const g = new THREE.Group(); g.position.set(ox, 0, oz); scene.add(g);
  const theme = {
    casa: ['#a9794f', '#d9cbb8'], armas: ['#6a5a4a', '#6b3a34'], burger: ['#d8d0c2', '#c98a1c'], ropa: ['#b99c7c', '#8d7a9c'],
    banco: ['#cfd8d2', '#2f6b4f'], casino: ['#7a1f3d', '#2b1035'], disco: ['#1a1230', '#3b1a55'], hospital: ['#e8f4f8', '#9fd0d8'],
    poli: ['#8b93a5', '#2f4a80'], coches: ['#cfd6d8', '#3c7a74'],
  }[id];
  bx(g, 0, -.52, 0, W, 1, D, '#3a342f');
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(W, D), std({ map: floorTex(id === 'casa' || id === 'armas' || id === 'ropa' ? 'wood' : id === 'casino' ? 'carpet' : 'tile', theme[0]), roughness: id === 'casino' ? .95 : .35 }, .6));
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
  const person = (x, z, shirt, ry) => { const p = makePerson(shirt, '#333'); p.position.set(x, 0, z); p.rotation.y = ry || 0; g.add(p); return p; };
  const extra = { dancers: [] };
  if (id !== 'casa' && id !== 'disco') { furn(0, -3.6, 7, 1.15, 1.2, '#5a3d2b'); bx(g, 0, 1.19, -3.6, 7.3, .09, 1.4, '#d8d2c6'); for (let k = -3; k <= 3; k++) bx(g, k * 1.05, .6, -2.98, .9, .8, .04, '#6d4b36'); extra.clerk = person(0, -5.2, id === 'hospital' ? '#ffffff' : id === 'poli' ? '#1c2f66' : theme[1]); }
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
const SKINS = ['#e3b594', '#c98f68', '#94613f', '#5f3d29'];
const personGeos = {};
function makePerson(shirt, pants, hair) {
  const g = new THREE.Group(), cop = shirt === '#1c2f66', player = hair === '#2b1b12', v = player ? 1 : (Math.random() * 8) | 0, skin = SKINS[v % 4];
  // las personas de la misma variante y ropa comparten geometría: menos memoria y sin tirones al aparecer
  const key = [shirt, pants, hair, v].join(), geos = personGeos[key] || (personGeos[key] = []); let gi = 0;
  const woman = !player && !cop && v % 2 === (v > 3 ? 1 : 0), slim = woman ? .88 : 1, long = v % 3 === 0;   // long: manga larga
  const hc = hair || ['#1d1816', '#3b281b', '#a5814c', '#6e3524', '#77706a'][(v * 3) % 5], shoe = ['#26231f', '#e5e2da', '#5a3f2c'][v % 3];
  const mk = (b, parent) => { if (!geos[gi]) geos[gi] = b().geo(); const m = new THREE.Mesh(geos[gi++], skinMat); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };
  const lathe = (b, pts, sx, sz, color, x, y) => { if (pts[0][1] > pts[pts.length - 1][1]) pts = pts.slice().reverse(); const q = new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), lowSeg(12)); q.scale(sx, 1, sz); q.translate(x || 0, y || 0, 0); return b.add(q, color); };
  const hip = woman ? .225 : .2, wa = woman ? .165 : .195, ch = woman ? .2 : .235;
  const body = () => {
  const B = new Batch();
  lathe(B, [[0, .92], [hip * .8, .93], [hip, 1.02], [wa + .01, 1.14]], 1, .72, pants);
  lathe(B, [[wa + .015, 1.12], [wa + .01, 1.2], [ch, 1.42], [ch * .98, 1.55], [ch * .6, 1.64], [.07, 1.67]], 1.04, .68, shirt);
  if (woman) B.ball(0, 1.42, .1, .17, .09, .09, shirt, 8);
  lathe(B, [[wa + .019, 1.1], [wa + .019, 1.145]], 1.04, .72, '#2a2420');
  B.cyl(0, 1.7, 0, .068, .062, .14, skin, 8); B.ball(0, 1.88, .005, .118, .155, .135, skin, 14); B.ball(0, 1.8, .035, .085, .075, .09, skin, 8);
  B.ball(0, 1.87, .14, .02, .035, .028, skin, 6);
  for (const s of [-1, 1]) { B.ball(s * .045, 1.905, .122, .019, .012, .012, '#f3efe8', 6); B.ball(s * .045, 1.905, .131, .009, .01, .008, '#1c1512', 6); B.box(s * .045, 1.935, .125, .045, .009, .015, hc); B.ball(s * .118, 1.875, 0, .018, .035, .025, skin, 6); }
  B.box(0, 1.8, .121, .05, .01, .012, '#8f4f45');
  B.ball(0, 1.93, -.022, .13, .125, .137, hc, 12); if (woman) { B.ball(0, 1.8, -.085, .125, .2, .07, hc, 10); }
  if (cop) { B.cyl(0, 2.03, 0, .13, .165, .08, '#141c33', 14); B.box(0, 1.995, .15, .2, .015, .12, '#0c0f18'); B.box(-.11, 1.45, .155, .06, .07, .02, '#d9b25f'); }
  return B; };
  const torso = mk(body, g);
  const joint = (x, y, parent) => { const p = new THREE.Group(); p.position.set(x, y, 0); parent.add(p); return p; };
  const leg = s => {
    const a = joint(s * .105, .96, g); mk(() => lathe(new Batch(), [[0, .04], [.1, 0], [.098, -.15], [.075, -.45], [0, -.47]], slim, 1.05, pants), a);
    const k = joint(0, -.45, a); mk(() => { const b = lathe(new Batch(), [[0, .03], [.074, 0], [.078, -.12], [.058, -.41], [0, -.42]], slim, 1.05, pants); b.ball(0, -.46, .055, .056, .05, .14, shoe, 8); b.box(0, -.495, .055, .1, .025, .25, '#d8d4cb'); return b; }, k); return [a, k];
  };
  const arm = s => {
    const a = joint(s * (ch + .045), 1.55, g); mk(() => { const up = lathe(new Batch(), [[0, .07], [.06, .03], [.062, -.08], [.05, -.3], [0, -.31]], slim, 1, skin);
    lathe(up, [[0, .07], [.064, .03], [.067, -.1], [.062, long ? -.31 : -.17]], slim, 1.02, shirt); return up; }, a);
    const e = joint(0, -.29, a); mk(() => { const b = lathe(new Batch(), [[0, .02], [.05, 0], [.048, -.08], [.034, -.25], [0, -.26]], slim, 1, skin); if (long) lathe(b, [[.055, .01], [.053, -.1], [.042, -.23]], slim, 1.02, shirt);
    b.ball(0, -.32, .005, .032, .07, .045, skin, 7); b.ball(s * -.02, -.3, .04, .013, .035, .015, skin, 5); return b; }, e); return [a, e];
  };
  const [legL, kneeL] = leg(-1), [legR, kneeR] = leg(1), [armL, elbL] = arm(-1), [armR, elbR] = arm(1);
  armL.rotation.z = -.07; armR.rotation.z = .07;
  const hand = joint(0, -.32, elbR);
  g.userData = { legL, legR, armL, armR, kneeL, kneeR, elbL, elbR, torso, hand };
  g.scale.setScalar(woman ? 1.02 : 1.07);
  return g;
}
function animatePerson(g, t, speed, aiming) {
  const u = g.userData, run = speed > 6, f = t * (run ? 11 : 4.2 + speed), A = speed > .3 ? (run ? .85 : .5) : 0, s = Math.sin(f) * A, c = Math.cos(f);
  u.legL.rotation.x = s; u.legR.rotation.x = -s;
  u.kneeL.rotation.x = A ? Math.max(0, c) * A * 1.5 + .08 : 0; u.kneeR.rotation.x = A ? Math.max(0, -c) * A * 1.5 + .08 : 0;
  const idle = A ? 0 : Math.sin(t * 1.7) * .03;
  u.armL.rotation.x = -s * .9 + idle; u.elbL.rotation.x = run ? -1.4 : A ? -.35 : -.15;
  u.armR.rotation.x = aiming ? -1.55 : s * .9 - idle; u.elbR.rotation.x = aiming ? 0 : run ? -1.4 : A ? -.35 : -.15;
  if (aiming && u.hand.children.length) { u.armL.rotation.x = -1.35; u.elbL.rotation.x = -.25; u.armL.rotation.z = .5; } else u.armL.rotation.z = -.07;
  u.torso.rotation.x = run ? .1 : 0; u.torso.position.y = A ? Math.abs(c) * .025 : 0;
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
