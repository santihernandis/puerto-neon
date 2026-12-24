/* Centro de Madrid en miniatura: plano de calles, monumentos, manzanas y agua alrededor */
'use strict';
const WORLD = { x0: -690, x1: 840, z0: -430, z1: 520 };
// tierra firme: rectángulos de esquinas redondeadas {centro, medias, radio}
const CITY = { x: 57.5, z: -27, hw: 402, hd: 318, r: 110 };
const LANDS = [CITY, { x: -524, z: 72, hw: 134, hd: 134, r: 40, green: true }, { x: 659, z: 49, hw: 153, hd: 162, r: 26, green: true }];
const BRIDGES = [{ x0: -400, x1: -334, z0: 122, z1: 138 }, { x0: 450, x1: 518, z0: 52, z1: 68 }];
const PIER = { x0: 56, x1: 64, z0: 286, z1: 322 }, LAKE = { x: 344, z: -22, hw: 26, hd: 17 };
const landDist = (l, x, z) => { const a = Math.abs(x - l.x) - l.hw + l.r, b = Math.abs(z - l.z) - l.hd + l.r; return Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - l.r; };
const inRect = (r, x, z) => x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1;
const onPier = (x, z) => inRect(PIER, x, z) || (Math.abs(x - 16) < 2.4 && z > 381 && z < 404);
const inLake = (x, z) => Math.abs(x - LAKE.x) < LAKE.hw && Math.abs(z - LAKE.z) < LAKE.hd;
function isWater(x, z) {
  if (x > 1500) return false;
  if (landDist(CITY, x, z) < 0) return inLake(x, z);
  return landDist(LANDS[1], x, z) > 0 && landDist(LANDS[2], x, z) > 0 && !BRIDGES.some(b => inRect(b, x, z)) && !onPier(x, z) && !(z > 360 && onIsland(x, z));
}
const inCity = (x, z) => landDist(CITY, x, z) < -4;

/* ---------- plano ---------- */
// rb: radio de la glorieta
const NODES = {
  ESP: [-210, -170], SBG: [-130, -137], CAL: [-50, -105], LUI: [35, -110], GAL: [110, -72], CIB: [205, -70, 18], ALC: [290, -95, 18], RNE: [400, -100],
  SOL: [0, 0], CAN: [75, -25], CED: [92, 16], NEP: [195, 45, 16], JER: [285, 110], RTE: [400, 60], RSE: [400, 215], ATO: [215, 215, 15],
  MAY: [-70, 8], VIL: [-130, 22], ALM: [-205, 45], ORI: [-205, -30], OPE: [-130, -32], SFR: [-205, 130], PTO: [-150, 220, 15], LAT: [-112, 132], TOL: [-75, 94],
  JAC: [22, 58], TIR: [-14, 96], CAS: [-58, 142], RTO: [-62, 238], EMB: [-8, 240], LAV: [48, 152], ANT: [98, 92], ARG: [118, 214],
  PRI: [-260, -265], BIL: [-92, -288], SBE: [-92, -198], TRI: [18, -200], QUE: [20, -290], LON: [112, -294], ALO: [112, -214], CHU: [110, -146], COL: [212, -200, 18], CAST: [212, -292], VEL: [318, -200], GOY: [400, -200], NOR: [400, -290],
  WBR: [-420, 130], EBR: [524, 60],
};
for (const k in NODES) { const n = NODES[k]; NODES[k] = { id: k, x: n[0], z: n[1], rb: n[2] || 0, adj: [] }; }
const EDGES = [];
const street = (name, hw, ids, o) => { ids.split(' ').reduce((a, b) => { const A = NODES[a], B = NODES[b], len = Math.hypot(B.x - A.x, B.z - A.z), e = Object.assign({ name, hw, a: A, b: B, len, dx: (B.x - A.x) / len, dz: (B.z - A.z) / len }, o); EDGES.push(e); A.adj.push(e); B.adj.push(e); return b; }); };
street('Gran Vía', 7, 'ESP SBG CAL LUI GAL'); street('Calle de Alcalá', 7, 'SOL CAN GAL CIB ALC RNE'); street('Paseo del Prado', 7.5, 'CIB NEP ATO', { trees: 1 }); street('Paseo de Recoletos', 7.5, 'CIB COL', { trees: 1 }); street('Paseo de la Castellana', 7.5, 'COL CAST', { trees: 1 });
street('Calle Mayor', 5, 'SOL MAY VIL ALM'); street('Calle del Arenal', 4.5, 'SOL OPE', { ped: 1 }); street('Calle de Preciados', 4.5, 'SOL CAL', { ped: 1 }); street('Calle de la Montera', 4.5, 'SOL LUI', { ped: 1 });
street('Carrera de San Jerónimo', 5, 'SOL CED NEP'); street('Calle de las Carretas', 4.5, 'SOL JAC'); street('Calle de Atocha', 5.5, 'JAC ANT ATO'); street('Calle de la Magdalena', 4.5, 'JAC TIR'); street('Calle de la Colegiata', 4.5, 'TIR TOL'); street('Calle de Toledo', 5, 'TOL LAT PTO');
street('Calle de los Estudios', 4.5, 'TOL CAS', { ped: 1 }); street('Ribera de Curtidores', 5, 'CAS RTO', { ped: 1 }); street('Calle de Mesón de Paredes', 4.5, 'TIR EMB'); street('Calle de Lavapiés', 4.5, 'TIR LAV'); street('Calle de Argumosa', 4.5, 'LAV ARG'); street('Calle del Ave María', 4.5, 'ANT LAV'); street('Calle de las Huertas', 4.5, 'ANT NEP', { ped: 1 });
street('Ronda de Toledo', 6, 'PTO RTO EMB'); street('Ronda de Atocha', 6, 'EMB ARG ATO'); street('Paseo de la Reina Cristina', 6, 'ATO RSE'); street('Calle de Alfonso XII', 6, 'ALC JER ATO'); street('Avenida de Menéndez Pelayo', 6, 'RNE RTE RSE');
street('Calle de Bailén', 6, 'ESP ORI ALM SFR'); street('Gran Vía de San Francisco', 6, 'SFR PTO'); street('Carrera de San Francisco', 4.5, 'SFR LAT'); street('Plaza de Oriente', 4.5, 'ORI OPE', { ped: 1 }); street('Calle de Vergara', 4.5, 'OPE VIL');
street('Calle de la Princesa', 6, 'ESP PRI'); street('Los Bulevares', 6, 'PRI BIL QUE LON CAST NOR'); street('Calle de San Bernardo', 5, 'SBG SBE BIL'); street('Calle del Pez', 4.5, 'SBE TRI'); street('Calle de Fuencarral', 5, 'LUI TRI QUE'); street('Calle de Fernando VI', 4.5, 'TRI ALO'); street('Calle de Hortaleza', 4.5, 'LUI CHU ALO LON'); street('Calle del Barquillo', 4.5, 'CHU GAL'); street('Calle de Génova', 6, 'ALO COL');
street('Calle de Goya', 6, 'COL VEL GOY'); street('Calle de Serrano', 6, 'VEL ALC'); street('Calle de Narváez', 6, 'NOR GOY RNE');
street('Puente de Segovia', 6, 'SFR WBR', { quiet: 1 }); street('Puente de la Base', 6, 'RTE EBR', { quiet: 1 });
const edgePt = (e, t, off) => ({ x: e.a.x + e.dx * t - e.dz * off, z: e.a.z + e.dz * t + e.dx * off });
const edgeBy = (a, b) => EDGES.find(e => (e.a.id === a && e.b.id === b) || (e.a.id === b && e.b.id === a));
// punto en la acera de una calle: side 1 derecha y -1 izquierda; a mira hacia la calzada
function curbAt(key, f, side, extra) { const [a, b] = key.split(' '), e = edgeBy(a, b), p = edgePt(e, e.len * (e.a.id === a ? f : 1 - f), side * (e.hw + (extra === undefined ? 1.8 : extra))); p.a = Math.atan2(e.dz * side, -e.dx * side); p.along = Math.atan2(e.dx, e.dz); return p; }
function nearestEdge(x, z) { let best = null, d = 1e9, bt = 0; for (const e of EDGES) { const t = clamp((x - e.a.x) * e.dx + (z - e.a.z) * e.dz, 0, e.len), k = Math.hypot(e.a.x + e.dx * t - x, e.a.z + e.dz * t - z); if (k < d) { d = k; best = e; bt = t; } } return { e: best, d, t: bt }; }
const BARRIOS = [['Sol', 0, 0], ['Gran Vía', -10, -105], ['Plaza de España', -190, -190], ['Malasaña', -40, -230], ['Chueca', 90, -170], ['Palacio', -235, -10], ['La Latina', -140, 130], ['El Rastro', -60, 190], ['Lavapiés', 40, 170], ['Barrio de las Letras', 110, 50], ['Cibeles', 205, -70], ['Paseo del Arte', 220, 100], ['Atocha', 215, 225], ['El Retiro', 344, 60], ['Salamanca', 310, -180], ['Las Ventas', 345, -245], ['Cuatro Torres', 165, -315], ['Colón', 212, -200], ['Aeródromo de la Casa de Campo', -524, 72], ['Base Fuerte Manzanares', 659, 49], ['Isla del Tesorillo', 60, 430]];
const barrioAt = (x, z) => BARRIOS.reduce((b, c) => Math.hypot(c[1] - x, c[2] - z) < Math.hypot(b[1] - x, b[2] - z) ? c : b)[0];
// camino más corto por las calles
function findRoute(from, to) {
  const s = nearestEdge(from.x, from.z), g = nearestEdge(to.x, to.z), D = {}, prev = {}, open = [];
  const pt = o => [o.e.a.x + o.e.dx * o.t, o.e.a.z + o.e.dz * o.t];
  if (s.e === g.e) return [[from.x, from.z], pt(s), pt(g), [to.x, to.z]];
  D[s.e.a.id] = s.t; D[s.e.b.id] = s.e.len - s.t; open.push(s.e.a, s.e.b); const done = new Set();
  while (open.length) {
    let i = 0; for (let k = 1; k < open.length; k++) if (D[open[k].id] < D[open[i].id]) i = k;
    const n = open.splice(i, 1)[0]; if (done.has(n.id)) continue; done.add(n.id);
    for (const e of n.adj) { const m = e.a === n ? e.b : e.a, d = D[n.id] + e.len; if (D[m.id] === undefined || d < D[m.id]) { D[m.id] = d; prev[m.id] = n; open.push(m); } }
  }
  let n = (D[g.e.a.id] + g.t < D[g.e.b.id] + g.e.len - g.t) ? g.e.a : g.e.b; const r = [];
  for (let k = 0; n && k < 90; k++) { r.unshift([n.x, n.z]); n = prev[n.id]; }
  return [[from.x, from.z], pt(s), ...r, pt(g), [to.x, to.z]];
}

/* ---------- geometría orientada ---------- */
const obb = (cx, cz, hw, hd, ang) => ({ cx, cz, hw, hd, c: Math.cos(ang || 0), s: Math.sin(ang || 0) });
function obbHit(a, b, pad) {
  const dx = b.cx - a.cx, dz = b.cz - a.cz; pad = pad || 0;
  for (const [ux, uz] of [[a.c, a.s], [-a.s, a.c], [b.c, b.s], [-b.s, b.c]]) {
    const ra = a.hw * Math.abs(a.c * ux + a.s * uz) + a.hd * Math.abs(-a.s * ux + a.c * uz), rb = b.hw * Math.abs(b.c * ux + b.s * uz) + b.hd * Math.abs(-b.s * ux + b.c * uz);
    if (Math.abs(dx * ux + dz * uz) > ra + rb + pad) return false;
  }
  return true;
}
function addOBB(o, h) { const ex = Math.abs(o.hw * o.c) + Math.abs(o.hd * o.s), ez = Math.abs(o.hw * o.s) + Math.abs(o.hd * o.c); solids.push({ x0: o.cx - ex, x1: o.cx + ex, z0: o.cz - ez, z1: o.cz + ez, h, r: Math.abs(o.s) < .001 && o.c > 0 ? null : o, big: Math.min(o.hw, o.hd) > 1 }); }
function inSolid(s, x, z, pad) {
  pad = pad || 0; if (x < s.x0 - pad || x > s.x1 + pad || z < s.z0 - pad || z > s.z1 + pad) return false;
  if (!s.r) return true; const r = s.r, dx = x - r.cx, dz = z - r.cz; return Math.abs(dx * r.c + dz * r.s) < r.hw + pad && Math.abs(-dx * r.s + dz * r.c) < r.hd + pad;
}

/* ---------- monumentos y reservas de suelo ---------- */
// id, x, z, media anchura, media profundidad, ángulo del lado que mira a la calle (0 = sur, π = norte)
const FACE = { s: 0, n: Math.PI, e: -Math.PI / 2, w: Math.PI / 2 };
const MARKS_ = {
  correos: [-20, 21, 17, 7.5, 'n'], plazaMayor: [-74, 50, 34, 27, 'n'], mercado: [-131, 48, 11, 10, 'n'], cibeles: [243, -42, 18, 15, 'n'], bancoV: [158, -40, 22, 16, 'n'], prado: [240, 105, 32, 19, 'w'],
  palacio: [-258, -22, 36, 24, 'e'], almudena: [-256, 58, 14, 24, 'e'], debod: [-272, -178, 26, 24, 's'], espana: [-160, -190, 26, 13, 's'], edEspana: [-160, -231, 23, 12, 's'], teatro: [-168, -4, 15, 11, 'n'],
  telefonica: [4, -129, 12, 10, 's'], capitol: [-74, -80, 11, 9, 'n'], metropolis: [83, -65.5, 8, 8, 'n'], atocha: [222, 255, 36, 17, 'n'], ventas: [306, -246, 34, 32, 's'], retiro: [344, 59, 44, 143, 's'], sabatini: [-256, -86, 26, 14, 's'],
  torres: [165, -323, 50, 12, 's'], sanfran: [-243, 178, 15, 17, 'e'], solPlaza: [-4, -14, 32, 9, 's'], playa: [60, 279, 74, 14, 's'],
};
const reserved = [], placed = [];
for (const k in MARKS_) { const m = MARKS_[k]; reserved.push(Object.assign(obb(m[0], m[1], m[2], m[3], FACE[m[4]]), { id: k })); }
const roadBoxes = EDGES.filter(e => !e.quiet).map(e => ({ cx: (e.a.x + e.b.x) / 2, cz: (e.a.z + e.b.z) / 2, hw: e.len / 2 + e.hw, hd: e.hw + 3.1, c: e.dx, s: e.dz, e }));
const rbs = Object.values(NODES).filter(n => n.rb);
// locales en edificios corrientes: calle, fracción, lado
const SHOPS = [
  { id: 'casa', name: 'Tu piso', icon: 'C', color: '#3ee6e0', at: 'SBE TRI', f: .5, side: 1 }, { id: 'taberna', name: 'Taberna La Chata', icon: 'V', color: '#ff5964', at: 'TIR LAV', f: .5, side: 1 },
  { id: 'armas', name: 'Armería El Trueno', icon: 'A', color: '#ff5964', at: 'LAV ARG', f: .45, side: 1 }, { id: 'burger', name: 'Bar El Calamar', icon: 'H', color: '#ffb000', at: 'JAC TIR', f: .5, side: -1 },
  { id: 'ropa', name: 'Modas Serrano', icon: 'R', color: '#c77dff', at: 'VEL ALC', f: .45, side: 1 }, { id: 'casino', name: 'Casino La Perla', icon: 'J', color: '#ffd166', at: 'CAN CED', shop: 1, f: 0, side: 1 },
  { id: 'disco', name: 'Sala Castiza', icon: 'D', color: '#ff4fa3', at: 'CHU ALO', f: .5, side: 1 }, { id: 'hospital', name: 'Hospital', icon: '+', color: '#ffffff', at: 'EMB ARG', f: .5, side: 1 },
  { id: 'poli', name: 'Comisaría de Centro', icon: 'P', color: '#4d8dff', at: 'TRI QUE', f: .5, side: 1 }, { id: 'coches', name: 'Autos Goya', icon: '$', color: '#00c2a8', at: 'COL VEL', f: .5, side: 1 },
  { id: 'churros', name: 'Chocolatería La Porra', icon: 'O', color: '#c98a4b', at: 'SOL OPE', f: .5, side: 1 }, { id: 'tablao', name: 'Tablao La Candela', icon: 'F', color: '#ff3d5a', at: 'ANT NEP', f: .45, side: -1 },
  { id: 'taller', name: 'Taller Chapa Rápida', icon: 'T', color: '#ff8c42', at: 'PTO RTO', f: .5, side: -1, drive: true },
];
const SPECIAL = SHOPS;
const METRO = [['Sol', 22, -13], ['Gran Vía', 'LUI GAL', .3, -1], ['Plaza de España', 'ESP SBG', .22, -1], ['Ópera', 'OPE ORI', .3, -1], ['La Latina', 'LAT PTO', .15, 1], ['Lavapiés', 'LAV ANT', .15, 1], ['Atocha', 'ATO ARG', .25, 1], ['Retiro', 'ALC RNE', .3, 1], ['Colón', 'COL VEL', .25, -1], ['Tribunal', 'TRI QUE', .15, -1], ['Ventas', 'VEL GOY', .5, -1], ['Banco', 'GAL CIB', .25, 1]]
  .map(m => typeof m[1] === 'string' ? Object.assign(curbAt(m[1], m[2], m[3], 1.9), { name: m[0] }) : { name: m[0], x: m[1], z: m[2], a: 0 });

/* ---------- construcción ---------- */
function buildCity() {
  const r = rng(12345), q = rng(555);
  const B = {}; for (const k of ['asphalt', 'walk', 'grass', 'sand', 'marks', 'props', 'leaves', 'shade', 'pools', 'shops', 'wood']) B[k] = new Batch();
  const { asphalt, walk, grass, sand, marks, props, leaves, shade, pools, shops, wood } = B, facades = TONES.map(() => new Batch()), lampPos = [];
  const signDefs = [];
  const flatQuad = (b, p, y, s, col) => { const a = (p[1][1] - p[0][1]) * (p[2][0] - p[0][0]) - (p[1][0] - p[0][0]) * (p[2][1] - p[0][1]); if (a < 0) p = [p[0], p[3], p[2], p[1]]; const v = p.map(t => [t[0], y, t[1]]); b.quad(v[0], v[1], v[2], v[3], p.map(t => [t[0] / s, t[1] / s]), col || '#ffffff'); };
  const strip = (b, e, t0, t1, o0, o1, y, s, col) => { const P = (t, o) => { const p = edgePt(e, t, o); return [p.x, p.z]; }; flatQuad(b, [P(t0, o0), P(t1, o0), P(t1, o1), P(t0, o1)], y, s, col); };
  const disc = (b, x, z, R0, R1, y, s, col, n) => { n = n || 28; for (let i = 0; i < n; i++) { const a = i / n * 6.2832, e = (i + 1) / n * 6.2832; flatQuad(b, [[x + Math.cos(a) * R0, z + Math.sin(a) * R0], [x + Math.cos(e) * R0, z + Math.sin(e) * R0], [x + Math.cos(e) * R1, z + Math.sin(e) * R1], [x + Math.cos(a) * R1, z + Math.sin(a) * R1]], y, s, col); } };
  // marco local: u a lo largo de la fachada, v hacia la calle
  const frame = (cx, cz, ang) => {
    const c = Math.cos(ang), s = Math.sin(ang), M = new THREE.Matrix4().makeRotationY(-ang).setPosition(cx, 0, cz), F = { cx, cz, c, s, ang, M };
    F.pt = (u, v) => [cx + u * c - v * s, cz + u * s + v * c];
    F.add = (b, g, col) => b.add(g, col, M);
    F.box = (u, y, v, w, h, d, col, b) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(u, y, v); (b || props).add(g, col, M); return F; };
    F.cyl = (u, y, v, r0, r1, h, col, seg, ax, b) => { const g = new THREE.CylinderGeometry(r1, r0, h, lowSeg(seg || 10)); if (ax === 'x') g.rotateZ(Math.PI / 2); if (ax === 'z') g.rotateX(Math.PI / 2); g.translate(u, y, v); (b || props).add(g, col, M); return F; };
    F.ball = (u, y, v, a, b2, d, col, seg, b) => { seg = lowSeg(seg || 10); const g = new THREE.SphereGeometry(1, seg, Math.max(4, Math.round(seg * .75))); g.scale(a, b2, d); g.translate(u, y, v); (b || props).add(g, col, M); return F; };
    F.dome = (u, y, v, R, h, col, seg) => { const g = new THREE.SphereGeometry(1, lowSeg(seg || 20), lowSeg(8), 0, 6.2832, 0, Math.PI / 2); g.scale(R, h, R); g.translate(u, y, v); leaves.add(g, col, M); return F; };
    F.gable = (u, y, v, w, h, d, col) => { const P = (a, b2, e) => { const p = F.pt(u + a, v + e); return [p[0], y + b2, p[1]]; }, uv = [[0, 0], [1, 0], [1, 1], [0, 1]], W = w / 2, D = d / 2; leaves.quad(P(-W, 0, D), P(W, 0, D), P(W, h, 0), P(-W, h, 0), uv, col, [.85, .85, 1.05, 1.05]); leaves.quad(P(W, 0, -D), P(-W, 0, -D), P(-W, h, 0), P(W, h, 0), uv, col, [.8, .8, 1, 1]); for (const s of [-W, W]) leaves.quad(P(s, 0, -D), P(s, 0, D), P(s, h, 0), P(s, h, 0), uv, '#d8cbb4'); return F; };
    F.solid = (u, v, w, d, h) => { const p = F.pt(u, v); addOBB(obb(p[0], p[1], w / 2, d / 2, ang), h); return F; };
    F.sign = (text, col, u, y, v, w) => { const p = F.pt(u, v); addSign(text, col, p[0], y, p[1], w, -ang); return F; };
    F.columns = (n, u0, u1, y, v, R, h, col) => { for (let i = 0; i < n; i++) F.cyl(u0 + (u1 - u0) * i / (n - 1), y + h / 2, v, R, R * .86, h, col, 10); return F; };
    return F;
  };

  /* suelo */
  const outline = (l, n) => { const o = []; for (let k = 0; k < 4; k++) for (let i = 0; i <= n; i++) { const a = k * Math.PI / 2 + i / n * Math.PI / 2; o.push([l.x + (k === 0 || k === 3 ? 1 : -1) * (l.hw - l.r) + Math.cos(a) * l.r, l.z + (k < 2 ? 1 : -1) * (l.hd - l.r) + Math.sin(a) * l.r]); } return o; };
  const foamB = new Batch();
  for (const l of LANDS) {
    const o = outline(l, 14), sh = new THREE.Shape(); o.forEach((p, i) => i ? sh.lineTo(p[0], -p[1]) : sh.moveTo(p[0], -p[1])); const g = new THREE.ShapeGeometry(sh), uv = g.attributes.uv, k = l.green ? 12 : 4; g.rotateX(-Math.PI / 2); g.translate(0, l.green ? -.05 : 0, 0); for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / k, uv.getY(i) / k);
    (l.green ? grass : walk).add(g, '#ffffff'); let acc = 0;
    o.forEach((p, i) => { const e = o[(i + 1) % o.length], len = Math.hypot(e[0] - p[0], e[1] - p[1]); if (len < .1) return; const nx = (e[1] - p[1]) / len, nz = -(e[0] - p[0]) / len, U = [[0, 0], [1, 0], [1, 1], [0, 1]];
      leaves.quad([e[0], -3, e[1]], [p[0], -3, p[1]], [p[0], 0, p[1]], [e[0], 0, e[1]], U, l.green ? '#8a7a5c' : '#a9a295', [.6, .6, 1, 1]);
      if (!l.green) { const g2 = new THREE.BoxGeometry(len + .3, .8, .5); props.add(g2, '#c2bbad', new THREE.Matrix4().makeRotationY(-Math.atan2(e[1] - p[1], e[0] - p[0])).setPosition((p[0] + e[0]) / 2 - nx * .4, .4, (p[1] + e[1]) / 2 - nz * .4)); }
      const W = 5, v = [[p[0], -.36, p[1]], [e[0], -.36, e[1]], [e[0] + nx * W, -.36, e[1] + nz * W], [p[0] + nx * W, -.36, p[1] + nz * W]]; foamB.quad(v[1], v[0], v[3], v[2], [[(acc + len) / 30, 1], [acc / 30, 1], [acc / 30, 0], [(acc + len) / 30, 0]], '#ffffff'); acc += len; });
  }
  for (const b of BRIDGES) { asphalt.floor(b.x0, b.x1, b.z0 + 2, b.z1 - 2, .02, 14); walk.floor(b.x0, b.x1, b.z0, b.z0 + 2, .03, 4); walk.floor(b.x0, b.x1, b.z1 - 2, b.z1, .03, 4); for (const z of [b.z0, b.z1]) { props.box((b.x0 + b.x1) / 2, .5, z, b.x1 - b.x0, 1, .4, '#c9c1b0'); addSolid(b.x0 + 6, b.x1 - 6, z - .3, z + .3, 1); } for (let x = b.x0 + 14; x < b.x1; x += 17) props.box(x, -2.6, (b.z0 + b.z1) / 2, 3.4, 5, 16.4, '#b5ad9c'); props.box((b.x0 + b.x1) / 2, -.35, (b.z0 + b.z1) / 2, b.x1 - b.x0, .6, 16.2, '#b5ad9c'); }
  asphalt.floor(-420, -398, 123, 137, .01, 14); asphalt.floor(516, 524, 53, 67, .01, 14);

  /* calles */
  EDGES.forEach((e, i) => {
    const y = .02 + (i % 7) * .0016, A = e.a.rb ? e.a.rb - 1 : -e.hw * .5, Z = e.len - (e.b.rb ? e.b.rb - 1 : -e.hw * .5);
    if (e.quiet) { const s = e.a === NODES.SFR ? [8, 129] : [8, 50]; strip(asphalt, e, s[0], s[1], -6, 6, y, 14); return; }
    if (e.ped) { strip(walk, e, 0, e.len, -e.hw, e.hw, y, 3, '#d9c3ad'); for (const s of [-1, 1]) strip(marks, e, 6, e.len - 6, s * e.hw - .12, s * e.hw + .12, .045, 1, '#8f877a'); return; }
    strip(asphalt, e, A, Z, -e.hw, e.hw, y, 14);
    const a = (e.a.rb || 8) + 3, z = e.len - (e.b.rb || 8) - 3;
    for (let t = a + 2; t < z - 2; t += 6) strip(marks, e, t, t + 3, -.1, .1, .045, 1, '#e8e6df');
    for (const s of [-1, 1]) { strip(marks, e, a, z, s * (e.hw + .02), s * (e.hw + .34), .05, 1, '#cfcabf'); if (e.hw > 5) strip(marks, e, a, z, s * (e.hw - .7), s * (e.hw - .56), .045, 1, '#d9d7d0'); }
    for (const t of [a - 3.4, z + .4]) if (t > 4 && t < e.len - 6) for (let k = -e.hw + .8; k < e.hw - .5; k += 1.4) strip(marks, e, t, t + 3, k, k + .7, .048, 1, '#e4e2db');
    if (!gfx.low) for (const s of [-1, 1]) for (let t = a; t < Math.min(z, a + 9); t += 1.8) { const p = edgePt(e, t, s * (e.hw + .7)); props.cyl(p.x, .4, p.z, .09, .09, .8, '#3a3d40', 6); }
    for (let t = a + 4, k = 0; t < z; t += e.trees ? 24 : 30, k++) {      // farolas fernandinas
      const s = k % 2 ? 1 : -1, p = edgePt(e, t, s * (e.hw + .8)), h = edgePt(e, t, s * (e.hw - .4)); props.cyl(p.x, 2.5, p.z, .11, .06, 5, '#2f3a36', 7); props.cyl(p.x, .4, p.z, .2, .14, .8, '#2f3a36', 8); props.box((p.x + h.x) / 2, 5, (p.z + h.z) / 2, Math.abs(h.x - p.x) + .1, .08, Math.abs(h.z - p.z) + .1, '#2f3a36'); props.cyl(h.x, 4.75, h.z, .12, .2, .4, '#e9e2cc', 8);
      lampPos.push(h.x, 4.75, h.z); pools.floor(h.x - 7, h.x + 7, h.z - 7, h.z + 7, .06, 1, '#ffb468'); fixUV(pools);
    }
    if (e.trees) for (let t = a + 9; t < z; t += gfx.low ? 26 : 13) for (const s of [-1, 1]) { const p = edgePt(e, t, s * (e.hw + 2.3)); tree(p.x, p.z, false); }
  });
  for (const n of Object.values(NODES)) {
    const w = Math.max(...n.adj.filter(e => !e.ped).map(e => e.hw), 0); if (!n.rb) { if (w && n.id !== 'WBR' && n.id !== 'EBR') disc(asphalt, n.x, n.z, .05, w * 1.12, .034, 14, '#ffffff', 16); continue; }
    disc(asphalt, n.x, n.z, n.rb * .4, n.rb, .036, 14, '#ffffff', 30); disc(marks, n.x, n.z, n.rb * .4 - .1, n.rb * .4 + .25, .06, 1, '#cfcabf', 30); disc(marks, n.x, n.z, n.rb, n.rb + .3, .05, 1, '#cfcabf', 30); disc(grass, n.x, n.z, .05, n.rb * .4, .04, 12, '#ffffff', 20);
  }
  function fixUV(b) { const u = b.u, n = u.length - 12; [[0, 0], [0, 1], [1, 1], [0, 0], [1, 1], [1, 0]].forEach((v, i) => { u[n + i * 2] = v[0]; u[n + i * 2 + 1] = v[1]; }); }

  /* árboles */
  function tree(x, z, palm) {
    const y = groundH(x, z);
    if (palm) {
      const lean = (q() - .5) * 1.4, H = 7.4 + q() * 2.4; let px = x;
      for (let k = 0; k < 5; k++) { const t = (k + 1) / 5, nx = x + lean * t * t; props.cyl((px + nx) / 2, y + H * (k + .5) / 5, z, .24 - t * .06, .17 - t * .04, H / 5 + .08, k % 2 ? '#8b735a' : '#7a644e', 7); px = nx; }
      for (let a = 0; a < 13; a++) { const an = a * 2.4 + q() * .3, up = a < 5 ? 1.3 : a < 10 ? .55 : -.2, L = 2.7 + q() * .7, c = Math.cos(an), s = Math.sin(an), col = ['#4f7a35', '#5f8a3c', '#3f682f'][a % 3], uv = [[0, 0], [0, 0], [0, 0], [0, 0]]; let P0 = null;
        for (let k = 0; k <= 4; k++) { const t = k / 4, d = L * t, h = y + H + up * d * .5 - d * d * .2, w = .5 * Math.sin(Math.PI * (.12 + t * .86)), pt = { c: [px + c * d, h, z + s * d], l: [px + c * d - s * w, h - w * .45, z + s * d + c * w], r: [px + c * d + s * w, h - w * .45, z + s * d - c * w] }; if (P0) { leaves.quad(P0.c, P0.l, pt.l, pt.c, uv, col, [.75, .9, 1.05, .9]); leaves.quad(P0.r, P0.c, pt.c, pt.r, uv, col, [.9, .75, .9, 1.05]); } P0 = pt; } }
    } else {
      props.cyl(x, y + 1.4, z, .26, .16, 2.8, '#6b5946', 7); const base = ['#4d7436', '#587f3a', '#446a34', '#6a8a3c'][(q() * 4) | 0];
      for (let k = 0; k < (gfx.low ? 2 : 4); k++) {
        const g = new THREE.IcosahedronGeometry(1, 1), p = g.attributes.position, s = k ? 1 + q() * .5 : 1.7, a = k * 1.9;
        for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i), n = 1 + .16 * Math.sin(X * 7 + k) * Math.sin(Y * 8 + x) * Math.cos(Z * 7); p.setXYZ(i, X * n, Y * n * .82, Z * n); }
        g.computeVertexNormals(); g.scale(s, s, s); g.translate(x + (k ? Math.cos(a) * 1.05 : 0), y + 3.8 + (k ? (k % 3) * .55 - .35 : .3), z + (k ? Math.sin(a) * 1.05 : 0));
        const at = leaves.c.length; leaves.add(g, base); for (let i = 0; i < g.attributes.position.count; i++) { const f = clamp01((g.attributes.position.getY(i) - y - 2) / 3.8) * .75 + .5; for (let o = 0; o < 3; o++) leaves.c[at + i * 3 + o] *= f; }
      }
    }
    addSolid(x - .35, x + .35, z - .35, z + .35, 5);
  }
  const bench = (x, z, ry) => { const m = new THREE.Matrix4().makeRotationY(ry).setPosition(x, 0, z), b = (a, y, c, w, h, d, k) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(a, y, c); props.add(g, k, m); }; b(0, .5, 0, 1.9, .08, .55, '#8a6242'); b(0, .85, -.3, 1.9, .4, .06, '#8a6242'); for (const s of [-.8, .8]) b(s, .25, 0, .07, .5, .5, '#333'); };

  /* edificios de vivienda */
  const fq = rng(808); let lastTone = '';
  const building = (o, h, opt) => {
    opt = opt || {}; const F = frame(o.cx, o.cz, Math.atan2(o.s, o.c)), W = o.hw, D = o.hd, mix = MEZCLA[zonaDe(o.cx, o.cz, opt.calle || '', h)], style = opt.style === undefined ? mix[(fq() * mix.length) | 0] : opt.style;
    let col = opt.tint; if (!col) for (let k = 0; k < 4 && (!col || col === lastTone); k++) col = TONES[style][(fq() * TONES[style].length) | 0]; lastTone = col;      // nunca dos vecinos del mismo color
    const b = facades[style], y0 = opt.noShop ? 0 : 4.3, c0 = (fq() * 4) | 0, u0 = c0 / 4, off = (fq() * 5) | 0, nf = Math.max(1, Math.round((h - y0) / 3.6)), fh = (h - y0) / nf, s0 = (fq() * LOCALES.length) | 0;
    const rowOf = j => j === 0 ? 0 : j === nf - 1 && nf > 2 ? 6 : 1 + (j - 1 + off) % 5, cells = len => Math.max(1, Math.round(len / 3.6));
    const side = (a, e, shop) => { const len = Math.hypot(e[0] - a[0], e[1] - a[1]), nu = cells(len) / 4, wall = (y1, y2, v1, v2, k) => b.quad([a[0], y1, a[1]], [e[0], y1, e[1]], [e[0], y2, e[1]], [a[0], y2, a[1]], [[u0, v1], [u0 + nu, v1], [u0 + nu, v2], [u0, v2]], col, k);
      for (let j = 0; j < nf;) { const w0 = shop || !y0 || style === 2 ? rowOf(j) : 7; let n = 1; if (w0 !== 7) while (j + n < nf && rowOf(j + n) === w0 + n) n++; wall(y0 + j * fh, y0 + (j + n) * fh, w0 / 8, (w0 + n) / 8, j ? [1, 1, 1, 1] : [.86, .86, 1, 1]); j += n; }
      if (y0 && shop) { const su = Math.max(1, Math.round(len / 5)) / LOCALES.length, w = s0 / LOCALES.length; shops.quad([a[0], 0, a[1]], [e[0], 0, e[1]], [e[0], y0, e[1]], [a[0], y0, a[1]], [[w, 0], [w + su, 0], [w + su, 1], [w, 1]], '#ffffff', [.7, .7, 1, 1]); } else if (y0) wall(0, y0, .885, .886, [.6, .6, .85, .85]); };
    const c = [F.pt(-W, D), F.pt(W, D), F.pt(W, -D), F.pt(-W, -D)]; side(c[0], c[1], true); side(c[1], c[2], true); side(c[2], c[3]); side(c[3], c[0], true);
    if (y0) F.box(0, y0, 0, W * 2 + .5, .26, D * 2 + .5, '#d8cfbf'); F.box(0, h, 0, W * 2 + .8, .4, D * 2 + .8, '#d8cfbf');
    const own = !opt.flat && !opt.place, near3 = !gfx.low && y0, cw = W * 2 / cells(W * 2), uAt = k => -W + cw * (k + .5);
    if (own && style === 6) {                       // mansarda de pizarra con buhardillas
      const P = (u, y, v) => { const p = F.pt(u, v); return [p[0], y, p[1]]; }, uv = [[0, 0], [1, 0], [1, 1], [0, 1]], Y = h + .2, i = 1.3, T = ['#5b636d', '#4f5862', '#69717a'][(fq() * 3) | 0], ring = [[-W, D], [W, D], [W, -D], [-W, -D]], inn = ring.map(([u, v]) => [u - Math.sign(u) * i, v - Math.sign(v) * i]);
      for (let k = 0; k < 4; k++) { const [a, e, f, g] = [ring[k], ring[(k + 1) % 4], inn[(k + 1) % 4], inn[k]]; leaves.quad(P(a[0], Y, a[1]), P(e[0], Y, e[1]), P(f[0], Y + 3, f[1]), P(g[0], Y + 3, g[1]), uv, T, k % 2 ? [.85, .85, .95, .95] : null); } leaves.quad(P(-W + i, Y + 3, D - i), P(W - i, Y + 3, D - i), P(W - i, Y + 3, -D + i), P(-W + i, Y + 3, -D + i), uv, '#7a7f84');
      for (let k = 0; k < cells(W * 2); k++) { F.box(uAt(k), h + 1.5, D - .5, 1.3, 1.9, 1.3, '#efe9dd'); F.box(uAt(k), h + 1.5, D + .17, .8, 1.3, .06, '#26313a'); F.box(uAt(k), h + 2.5, D - .45, 1.6, .16, 1.6, '#4f5862'); }
    } else if (h < 30 && style !== 2 && style !== 7 && !opt.flat && !(own && (style === 5 || style === 3))) {      // tejado de teja a cuatro aguas
      const rh = Math.min(W, D) * .42, R = Math.max(0, W - D), P = (u, y, v) => { const p = F.pt(u, v); return [p[0], y, p[1]]; }, T = ['#b0603f', '#a65a3c', '#bb6e4b', '#9c5338'][(q() * 4) | 0], uv = [[0, 0], [1, 0], [1, 1], [0, 1]], Y = h + .2;
      leaves.quad(P(-W, Y, D), P(W, Y, D), P(R, Y + rh, 0), P(-R, Y + rh, 0), uv, T); leaves.quad(P(W, Y, -D), P(-W, Y, -D), P(-R, Y + rh, 0), P(R, Y + rh, 0), uv, T, [.85, .85, .9, .9]); leaves.quad(P(W, Y, D), P(W, Y, -D), P(R, Y + rh, 0), P(R, Y + rh, 0), uv, T, [.92, .92, 1, 1]); leaves.quad(P(-W, Y, -D), P(-W, Y, D), P(-R, Y + rh, 0), P(-R, Y + rh, 0), uv, T, [.92, .92, 1, 1]);
      if (q() < .6) F.box(W * .4, h + rh * .7, -D * .4, .9, 1.8, .9, '#c9a184');
    } else { F.box(0, h + .6, D, W * 2 + .4, .9, .3, '#d6d0c4'); F.box(0, h + .6, -D, W * 2 + .4, .9, .3, '#d6d0c4'); F.box(W, h + .6, 0, .3, .9, D * 2, '#d6d0c4'); F.box(-W, h + .6, 0, .3, .9, D * 2, '#d6d0c4'); F.box(W * .3, h + 1.5, -D * .2, 3.2, 2.8, 3, '#b9b3a8');
      if (own && !gfx.low) { if (style === 7) { F.cyl(-W * .4, h + 1.3, -D * .3, .8, .8, 1.7, '#9aa0a4', 10); F.box(W * .1, h + 2.6, D * .2, .05, 4, .05, '#6d7276'); for (let k = 0; k < 3; k++) F.box(W * .1, h + 3.4 + k * .45, D * .2, 1.4 - k * .3, .04, .04, '#6d7276'); } else if (style === 2 || style === 3) for (let k = 0; k < 3; k++) F.box(-W * .5 + k * 2.4, h + 1, -D * .35, 1.7, 1.4, 1.7, '#a7abad'); } }
    if (own && style === 5) {                       // templete con cúpula en la esquina
      F.box(0, h + .35, 0, W * 2 + 1.3, .5, D * 2 + 1.3, '#eadfc9'); if (near3) for (let k = 0; k < W; k++) F.ball(-W + 1 + k * 2, h + 1.4, D + .1, .28, .42, .28, '#eadfc9', 6);
      if (fq() < .55) { const s = fq() < .5 ? -1 : 1, R = Math.min(2.7, W * .5), u = s * (W - R), v = D - R, c = ['#8c4a3c', '#5d6b70', '#7f8a62', '#a88a4a'][(fq() * 4) | 0]; F.cyl(u, h + 2.6, v, R, R, 4.4, '#efe5d1', 12); for (let k = 0; k < 6; k++) F.box(u + Math.sin(k * 1.047) * R, h + 2.7, v + Math.cos(k * 1.047) * R, .8, 2.6, .8, '#33404a'); F.cyl(u, h + 4.9, v, R + .35, R + .35, .4, '#e0d4bc', 12); F.dome(u, h + 5, v, R, R * 1.25, c); F.cyl(u, h + 5.6 + R * 1.25, v, .12, .2, 1.6, '#cdb980', 6); }
    }
    // miradores blancos en columna
    if (near3 && !opt.place && (style === 6 || (style === 5 && fq() < .4)) && nf > 3) for (let k = 0; k < cells(W * 2); k++) if ((k + c0) % 2) { const H2 = (nf - 2) * fh, Y = y0 + fh, w = Math.min(cw * .82, 3), t = style === 6 ? '#f4f1ea' : '#e6dac2'; F.box(uAt(k), Y + H2 / 2, D + .42, w, H2, .84, t); for (let j = 0; j < nf - 2; j++) { F.box(uAt(k), Y + j * fh + fh * .6, D + .86, w * .84, fh * .55, .04, '#2c3842'); for (const s of [-1, 1]) F.box(uAt(k) + s * w * .16, Y + j * fh + fh * .6, D + .88, .07, fh * .55, .05, t); F.box(uAt(k), Y + j * fh + .1, D + .5, w + .22, .16, 1, t); } F.box(uAt(k), Y + H2 + .1, D + .46, w + .3, .25, 1.05, t); }
    // toldos de las terrazas
    if (near3 && !opt.place && style === 7) for (let j = 0; j < nf; j++) for (let k = 0; k < cells(W * 2); k++) if ((k + c0) % 2) { const Y = y0 + j * fh; F.box(uAt(k), Y + .1, D + .45, cw * .94, .16, .95, '#cfc9bd'); F.box(uAt(k), Y + .62, D + .9, cw * .94, .9, .06, (j + k) % 3 ? '#b8b2a5' : '#9c5a40'); if (fq() < .6) { const g = new THREE.BoxGeometry(cw * .9, .05, 1.25); g.rotateX(.55); g.translate(uAt(k), Y + fh * .82, D + .55); F.add(props, g, fq() < .8 ? '#2f6b45' : '#a5713a'); } }
    if (near3 && [0, 1, 4, 8].includes(style)) for (let j = 0; j < nf - 1; j++) for (let k = 0; k < cells(W * 2); k++) { if (style !== 0 || j) { if ((k + j * (style === 8 ? 1 : 0)) % 2) continue; } const y = y0 + j * fh + fh * .11, w = style === 0 && !j ? cw : Math.min(cw * .62, 2.3); F.box(uAt(k), y, D + .36, w, .12, .72, '#cfc6b4'); F.box(uAt(k), y + .9, D + .7, w, .06, .05, '#1f2022'); for (let n = 0; n <= 6; n++) F.box(uAt(k) - w / 2 + w * n / 6, y + .47, D + .7, .035, .85, .035, '#1f2022'); if (style === 8 && fq() < .35) F.ball(uAt(k) + (fq() - .5) * w * .6, y + .35, D + .5, .24, .28, .2, fq() < .7 ? '#4f7a3a' : '#b8434f', 5, leaves); }
    if (y0 && !opt.place && q() < .5) { const g = new THREE.BoxGeometry(4, .08, 1.3); g.rotateX(.36); g.translate((q() - .5) * W, 3.4, D + .7); F.add(props, g, ['#8c2f2f', '#2f5d50', '#b98a3a', '#33507a'][(q() * 4) | 0]); }
    const S2 = (u0_, v0_, u1, v1, du, dv) => { const P = (u, v) => { const p = F.pt(u, v); return [p[0], .055, p[1]]; }; shade.quad(P(u1, v1), P(u0_, v0_), P(u0_ + du - dv * .0, v0_ + dv), P(u1 + du, v1 + dv), [[.5, .5], [.5, .5], [1, .5], [1, .5]], '#ffffff'); };
    S2(-W, D, W, D, 0, 2.2); S2(W, D, W, -D, 2.2, 0); S2(-W, -D, -W, D, -2.2, 0);
    F.solid(0, 0, W * 2, D * 2, h); return F;
  };
  const door = (F, v, sp, noCanopy) => {   // portal de un local
    F.box(0, 1.75, v + .1, 4.2, 3.5, .3, '#3a3734'); if (!noCanopy) { F.box(0, 4.05, v + 1, 9, .3, 2.2, '#2f2d2c'); F.box(0, 4.05, v + 2.12, 9, .32, .06, sp.color); }
    for (const s of [-1, 1]) { F.box(s * .92, 1.65, v + .3, 1.75, 2.9, .08, '#33434c'); F.box(s * .15, 1.5, v + .38, .06, .9, .06, '#c9c4b8'); F.cyl(s * 3, .5, v + 1, .45, .55, .8, '#a65f3e', 10); F.ball(s * 3, 1.3, v + 1, .6, .6, .6, '#4d7436', 8, leaves); }
    const p = F.pt(0, v + 1.8), n = [-F.s, F.c]; places.push(Object.assign({}, sp, { x: p[0], z: p[1], nx: n[0], nz: n[1] })); if (!noCanopy) F.sign(sp.name, sp.color, 0, 5.4, v + .45, 11);
    const L = F.pt(0, v + 4); pools.floor(L[0] - 7, L[0] + 7, L[1] - 7, L[1] + 7, .07, 1, sp.color); fixUV(pools);
  };

  buildLandmarks({ frame, building, door, tree, bench, disc, flatQuad, B, q, r, facades });

  // locales
  for (const sp of SHOPS) {
    const [a, b] = sp.at.split(' '), e = edgeBy(a, b) || edgeBy('SOL', 'CED'), hw = sp.drive ? 13 : 9.5, hd = 7, f = edgeBy(a, b) ? sp.f : .55;
    const t = e.len * (e.a.id === a ? f : 1 - f), sd = sp.side, p = edgePt(e, t, sd * (e.hw + 3.3 + hd)), o = { cx: p.x, cz: p.z, hw, hd, c: -e.dx * sd, s: -e.dz * sd, id: sp.id };
    placed.push(o);
    if (sp.drive) {
      const F = frame(o.cx, o.cz, Math.atan2(o.s, o.c)), back = F.pt(0, -4); building({ cx: back[0], cz: back[1], hw, hd: 3.2, c: o.c, s: o.s }, 8, { style: 3, tint: '#dcd6ca', noShop: true, flat: true, place: true });
      F.box(0, 5.2, 4, 18, .5, 9, '#c0632a'); for (const s of [-8.4, 8.4]) { F.cyl(s, 2.6, 8, .22, .22, 5.2, '#8b8f93', 10); F.solid(s, 8, .6, .6, 5); } for (let k = 0; k < 4; k++) F.cyl(-10.5, .3 + k * .3, 1, .45, .45, .28, '#1d1d1f', 12); F.sign(sp.name, sp.color, 0, 6.3, 8.7, 12);
      const c = F.pt(0, 5), m = F.pt(6, .8); places.push(Object.assign({}, sp, { x: c[0], z: c[1], nx: -F.s, nz: F.c, mx: m[0], mz: m[1], ma: Math.atan2(-F.s, F.c) }));
    } else door(building(o, sp.id === 'hospital' ? 18 : 13, { style: { casa: 1, armas: 1, coches: 3, hospital: 3, poli: 1 }[sp.id] || 4, place: true, tint: '#efe3cb' }), hd, sp);
  }
  // viviendas alineadas a cada calle, sin pisar calzadas, plazas ni monumentos
  const free = o => !roadBoxes.some(k => obbHit(o, k)) && !reserved.some(k => obbHit(o, k, .5)) && !placed.some(k => obbHit(o, k, -.05)) && !rbs.some(n => obbHit(o, obb(n.x, n.z, n.rb + 2.5, n.rb + 2.5, .785)) && Math.hypot(o.cx - n.x, o.cz - n.z) < n.rb + 3 + Math.hypot(o.hw, o.hd)) && [[1, 1], [1, -1], [-1, 1], [-1, -1]].every(([a, b]) => landDist(CITY, o.cx + a * o.hw * o.c - b * o.hd * o.s, o.cz + a * o.hw * o.s + b * o.hd * o.c) < -7);
  const tall = (x, z) => { const e = nearestEdge(x, z).e.name; return e === 'Gran Vía' || e.includes('Castellana') ? 26 + r() * 12 : /Alcalá|Prado|Recoletos|Princesa|Goya|Serrano|Génova/.test(e) ? 19 + r() * 9 : 12.5 + r() * 8; };
  for (const e of EDGES) if (!e.quiet) for (const sd of [1, -1]) {
    let t = 2; while (t < e.len - 4) {
      let ok = false; for (const w of [17, 13, 10, 7]) {
        const W = w * (.9 + r() * .2) / 2, hd = 6 + r() * 1.5, p = edgePt(e, t + W, sd * (e.hw + 3.3 + hd)), o = { cx: p.x, cz: p.z, hw: W, hd, c: -e.dx * sd, s: -e.dz * sd };
        if (t + W * 2 > e.len - 2 || !free(o)) continue; placed.push(o); building(o, tall(p.x, p.z), { calle: e.name }); t += W * 2 + .02; ok = true; break;
      } if (!ok) t += 2.5;
    }
  }
  // interior de las manzanas
  for (const w of [9, 6]) for (let x = CITY.x - CITY.hw + 20; x < CITY.x + CITY.hw; x += w * 1.5) for (let z = CITY.z - CITY.hd + 18; z < CITY.z + CITY.hd; z += w * 1.5) { const o = obb(x, z, w, w, 0); if (nearestEdge(x, z).d < 45 && free(o)) { placed.push(o); building(o, 9 + r() * 9, { noShop: true }); } }
  // bocas de metro
  for (const m of METRO) { const F = frame(m.x, m.z, -(m.a || 0)); F.box(0, .03, 0, 2.6, .06, 3.6, '#0b0c0e'); for (const s of [-1, 1]) { F.box(s * 1.35, .22, 0, .2, .44, 3.8, '#b9b4a8'); F.box(s * 1.35, 1.08, 0, .07, .07, 3.8, '#c9ccce'); F.box(s * 1.35, .78, 0, .04, .04, 3.8, '#8d9196'); for (let k = -3; k < 4; k++) F.box(s * 1.35, .76, k * .6, .05, .66, .05, '#7d8287'); } F.box(0, .5, -1.8, 2.9, 1, .2, '#b9b4a8'); F.box(0, 1.03, -1.8, 3, .08, .3, '#8a867c');
    // peldaños que se oscurecen hacia abajo, con la banda amarilla en el primero
    ['#b5b1a6', '#9b978d', '#827f77', '#6a6761', '#53514d', '#3d3c39', '#292826', '#191918'].forEach((c, k) => { const z = 1.7 - k * .43; F.box(0, .075, z, 2.46 - k * .07, .03, .3, c); F.box(0, .08, z + .17, 2.46 - k * .07, .03, .05, k ? '#0b0c0e' : '#e0b83a'); });
    F.cyl(1.35, 1.9, 1.95, .06, .08, 3.8, '#2c2f33', 8); F.cyl(-1.35, 1.9, -1.85, .06, .06, 3.8, '#2c2f33', 8); F.cyl(1.35, 1.9, -1.85, .06, .06, 3.8, '#2c2f33', 8); const p = F.pt(0, -1.7), p2 = F.pt(0, -2), a = m.a || 0; addSign('METRO · ' + m.name, '#ff4fa3', p[0], 3.5, p[1], 3.6, a); addSign('METRO · ' + m.name, '#ff4fa3', p2[0], 3.5, p2[1], 3.6, a + Math.PI); }
  // sierra al fondo
  for (let i = 0; i < 26; i++) { const g = new THREE.IcosahedronGeometry(1, 1), h = 26 + q() * 44; g.scale(80 + q() * 50, h, 50); g.translate(-760 + i * 66, -6, -700 - q() * 60); leaves.add(smooth(g, 60), ['#6b7f86', '#7b8c90', '#5f7078'][i % 3]); }
  buildOutskirts({ asphalt, grass, sand, marks, props, leaves, wood, walk }, { tree, addSign, addSolid });

  const flat = (map, o) => new THREE.MeshLambertMaterial(Object.assign({ map, vertexColors: true }, o));
  city.add(asphalt.chunks(std({ map: groundTex('#434345', .22, .4), vertexColors: true, roughness: .88 }, .6)));
  city.add(walk.chunks(flat(groundTex('#b8b0a2', .1, .22, (g, w) => { g.fillStyle = 'rgba(40,36,30,.42)'; for (let i = 0; i < 4; i++) { g.fillRect(i * 128, 0, 2.5, w); g.fillRect(0, i * 128, w, 2.5); } for (let i = 0; i < 16; i++) { g.fillStyle = `rgba(${i % 2 ? '0,0,0' : '255,255,255'},.05)`; g.fillRect((i % 4) * 128, ((i * 7) % 16 >> 2) * 128, 128, 128); } }))));
  city.add(grass.mesh(flat(groundTex('#5f7f3c', .35, .7)))); city.add(sand.mesh(flat(groundTex('#dcc59a', .13, .22))));
  city.add(marks.chunks(flat(null, { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })));
  city.add(props.chunks(flat(null), true), wood.mesh(flat(null), true), leaves.chunks(flat(null, { side: THREE.DoubleSide }), true), shops.chunks(shopMat(), true));
  facades.forEach((b, i) => { const m = b.chunks(facadeMat(i, 11 + i * 7), true, 0); if (i === 0) windowMat = m.material; city.add(m); });
  city.add(shade.chunks(new THREE.MeshBasicMaterial({ color: 0, map: radialTex, transparent: true, opacity: .5, depthWrite: false }), false, 1));
  const poolMat = new THREE.MeshBasicMaterial({ map: radialTex, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }); city.add(pools.chunks(poolMat, false, 2)); lampMats.push([poolMat, .8]);
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(lampPos, 3));
  const haloMat = new THREE.PointsMaterial({ map: radialTex, color: lin('#ffd9a0'), size: 3, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }); city.add(new THREE.Points(pg, haloMat)); lampMats.push([haloMat, 1], [beamMat, .75]);
  // agua
  const waterMat = std({ color: lin('#1d6f86'), roughness: .2, metalness: .25, normalMap: waterNormal, normalScale: new THREE.Vector2(.55, .55), transparent: true, opacity: .93 }, 1.1);
  const sheet = (w, d, x, y, z) => { const g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / 12.7, uv.getY(i) * d / 12.7); const m = new THREE.Mesh(g, waterMat); m.position.set(x, y, z); m.receiveShadow = true; city.add(m); };
  sheet(3000, 2600, 75, -.45, 45); sheet(LAKE.hw * 2, LAKE.hd * 2, LAKE.x, .07, LAKE.z);
  const foamMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .4, depthWrite: false, map: canvasTex(512, 64, (g, w, h) => { for (let x = 0; x < w; x++) { const e = h * (.35 + .3 * cloudField[(x >> 1) + 256 * 40] + .12 * Math.sin(x / w * 18.85)); for (let y = 0; y < h; y++) { const a = Math.max(0, 1 - Math.abs(y - e) / 9) * (.4 + cloudField[((y * 4) & 255) * 256 + ((x * 3) & 255)]); g.fillStyle = `rgba(255,255,255,${a})`; g.fillRect(x, y, 1, 1); } } }) });
  const foam = foamB.mesh(foamMat, false, false); city.add(foam); city.userData.foam = foam;
}

/* ---------- monumentos (versiones propias y simplificadas) ---------- */
function buildLandmarks({ frame, building, door, tree, bench, disc, flatQuad, B, q, r, facades }) {
  const { props, leaves, marks, grass, sand, walk, asphalt, wood } = B, STONE = '#e2d8c3', GRAN = '#b9b2a6', fr = k => { const m = MARKS_[k]; return frame(m[0], m[1], FACE[m[4]]); }, box = k => { const m = MARKS_[k]; return obb(m[0], m[1], m[2], m[3], FACE[m[4]]); };
  const pave = (k, col) => { const m = MARKS_[k], F = fr(k); flatQuad(walk, [F.pt(-m[2], -m[3]), F.pt(m[2], -m[3]), F.pt(m[2], m[3]), F.pt(-m[2], m[3])], .014, 5, col || '#e5dccb'); };
  const statue = (F, u, v, h, col) => { F.box(u, h / 2, v, 2, h, 2, STONE); F.cyl(u, h + 1, v, .45, .3, 2, col, 8).ball(u, h + 2.3, v, .3, .36, .3, col, 8); };
  const horse = (F, u, v, h, col) => { F.box(u, h / 2, v, 4.4, h, 2.2, STONE).solid(u, v, 4.6, 2.4, h + 2).ball(u, h + 1.6, v, 1.5, .65, .6, col, 10); for (const [a, b] of [[-1, .3], [-1, -.3], [1, .3], [1.1, -.3]]) F.cyl(u + a, h + .6, v + b, .13, .16, 1.4, col, 6); const g = new THREE.CylinderGeometry(.25, .42, 1.3, 8); g.rotateZ(-.6); g.translate(u + 1.6, h + 2.4, v); F.add(props, g, col); F.ball(u + 2.1, h + 2.95, v, .55, .26, .24, col, 8).cyl(u - .1, h + 2.7, v, .34, .26, 1.2, col, 8).ball(u - .1, h + 3.6, v, .24, .3, .24, col, 8); };
  const fountain = (n, R, body) => { const F = frame(n.x, n.z, 0); F.cyl(0, .5, 0, R, R, 1, STONE, 26).cyl(0, 1.01, 0, R - .5, R - .5, .06, '#4a93a8', 26); addSolid(n.x - R * .8, n.x + R * .8, n.z - R * .8, n.z + R * .8, 2.4); body(F); };
  let F;
  /* Sol */
  F = fr('correos'); building(box('correos'), 12, { style: 1, tint: '#e9b9a0', place: true }); F.box(0, 14, 5, 5, 5, 4.4, '#e9d6bf').cyl(0, 14.6, 7.25, 1.5, 1.5, .1, '#fbfaf3', 20, 'z').box(0, 15.1, 7.33, .12, 1.1, .05, '#222').box(.4, 14.6, 7.33, .8, .12, .05, '#222').cyl(0, 18.2, 5, 1.6, 1.4, 3.4, '#6d6f76', 10).ball(0, 20.2, 5, 1.1, 1.1, 1.1, '#c79a3a', 12).cyl(0, 22, 5, .06, .03, 2.6, '#333', 5);
  disc(marks, 0, -1, .05, .9, .06, 1, '#c79a3a', 16); F = fr('solPlaza'); pave('solPlaza', '#d9cdb9'); horse(F, -14, 0, 3.4, '#6b5a3a'); F.box(24, .8, -2, 3.4, 1.6, 2.2, GRAN).solid(24, -2, 3.6, 2.4, 4); { const G = '#5d5037'; F.cyl(24.6, 3, -2, .2, .16, 3, '#5a4630', 7).ball(24.6, 5, -2, 1.1, .9, 1.1, '#54683a', 9).ball(23.4, 2.6, -2, .55, .8, .5, G, 9).ball(23.6, 3.7, -2, .38, .4, .36, G, 8).box(24, 3.3, -1.8, .9, .22, .22, G); }
  addSign('VERMUT LA GATA', '#ffd166', 12, 26, -26, 16, 0); { const f = frame(5, -23, 0); f.cyl(0, .5, 0, 2.6, 2.6, 1, STONE, 18).cyl(0, 1.02, 0, 2.2, 2.2, .05, '#4a93a8', 18).cyl(0, 1.4, 0, .3, .2, 1.4, STONE, 8).solid(0, 0, 4.6, 4.6, 1.4); }
  /* Plaza Mayor */
  F = fr('plazaMayor'); pave('plazaMayor', '#c9bba6'); horse(F, 0, 0, 3, '#5a5f55');
  for (const [u, v, w, d, front] of [[-20.5, 22.5, 27, 9, 's'], [20.5, 22.5, 27, 9, 's'], [-20.5, -22.5, 27, 9, 'n'], [20.5, -22.5, 27, 9, 'n'], [-29.5, 0, 9, 35.9, 0], [29.5, 0, 9, 35.9, 0]]) {
    const p = F.pt(u, v), o = obb(p[0], p[1], w / 2, d / 2, F.ang + (front === 's' ? Math.PI : 0)); building(o, 15, { style: 4, tint: '#d2694c', place: true, noShop: false }); const n = Math.round((front ? w : d) / 3.4);
    for (let i = 0; i <= n; i++) front ? F.box(u - w / 2 + w * i / n, 2.1, v - Math.sign(v) * 5.2, .55, 4.2, .55, STONE) : F.box(u - Math.sign(u) * 5.2, 2.1, -d / 2 + d * i / n, .55, 4.2, .55, STONE); if (front) for (const s of [-1, 1]) { const g = new THREE.ConeGeometry(2.6, 6, 4); g.rotateY(.785); g.translate(u + s * 9, 20.5, v); F.add(leaves, g, '#4b4f58'); }
  }
  for (const v of [22.5, -22.5]) { F.box(0, 11, v, 14.2, 8, 8.6, '#d2694c').box(0, 6.8, v, 14.2, .5, 9, STONE); }
  for (let k = 0; k < 6; k++) { const u = -16 + (k % 3) * 16, v = k < 3 ? 12 : -12; F.cyl(u, 1.3, v, .05, .05, 2.6, '#eee', 6); const g = new THREE.ConeGeometry(1.9, .7, 8, 1, true); g.translate(u, 2.7, v); F.add(leaves, g, ['#f4efe2', '#b3392f'][k % 2]); F.cyl(u, .7, v, .7, .7, .08, '#ddd', 12); }
  /* Mercado */
  F = fr('mercado'); F.box(0, .3, 0, 21, .6, 19, GRAN).solid(0, 0, 21, 19, 9); for (let i = 0; i <= 8; i++) for (const v of [9.3, -9.3]) F.cyl(-10 + i * 2.5, 3.2, v, .16, .16, 5.4, '#23382f', 8); for (const u of [-10, 10]) for (let i = 0; i <= 6; i++) F.cyl(u, 3.2, -9.3 + i * 3.1, .16, .16, 5.4, '#23382f', 8); F.box(0, 3, 0, 19.6, 5, 18, '#6c8d8f').box(0, 6, 0, 21.4, .5, 19.4, '#23382f').gable(0, 6.2, 0, 21.6, 3.4, 19.6, '#9c5338'); door(F, 9.5, { id: 'mercado', name: 'Mercado de San Miguel', icon: 'm', color: '#7dd87d' });
  /* Cibeles: palacio, fuente y banco */
  F = fr('cibeles'); { const W = '#f4efe4'; building(box('cibeles'), 14, { style: 3, tint: W, place: true, noShop: true, flat: true }); F.box(0, 20, 0, 12, 13, 12, W); for (const s of [-1, 1]) for (const v of [-1, 1]) { F.box(s * 5.4, 24, v * 5.4, 2.6, 21, 2.6, W); const g = new THREE.ConeGeometry(1.7, 6, 8); g.translate(s * 5.4, 37.5, v * 5.4); F.add(props, g, '#cfd3cf'); F.box(s * 15.6, 17, v * 12.6, 4, 7, 4, W); const g2 = new THREE.ConeGeometry(2.4, 5, 8); g2.translate(s * 15.6, 23, v * 12.6); F.add(props, g2, '#cfd3cf'); } F.columns(7, -9, 9, 1, 15.6, .5, 9, W); F.cyl(0, 22, 6.1, 1.6, 1.6, .2, '#fbfaf3', 18, 'z'); }
  fountain(NODES.CIB, 6.4, f => { f.box(0, 1.6, 0, 3, 1.4, 5, GRAN).box(0, 2.8, 1, 1.9, 1.2, 1.8, STONE).cyl(0, 3.9, 1.2, .6, .4, 1.6, '#f0e8d8', 9).ball(0, 5, 1.2, .35, .42, .35, '#f0e8d8', 9); for (const s of [-1, 1]) { f.cyl(s * 1.25, 2.4, 1.2, .8, .8, .2, STONE, 14, 'x').ball(s * .8, 2.3, -1.9, .45, .55, 1.1, '#e6dcc6', 9).ball(s * .8, 2.9, -2.9, .5, .52, .5, '#d9cdb2', 9); } });
  F = fr('bancoV'); building(box('bancoV'), 15, { style: 3, tint: '#e6dcc8', place: true, noShop: true, flat: true }); F.columns(8, -12, 12, 1, 17, .55, 10, STONE).box(0, 11.6, 16.8, 27, 1.2, 2.4, STONE).gable(0, 12.2, 16, 27, 3, 5, STONE).dome(0, 15.4, 0, 6, 5, '#5b6b66'); door(F, 16, { id: 'banco', name: 'Banco de la Villa', icon: 'B', color: '#8dff9a' }, true); F.sign('BANCO DE LA VILLA', '#8dff9a', 0, 11.6, 18.1, 12);
  /* Puerta de Alcalá, Neptuno, Colón, Puerta de Toledo */
  const arch = (n, W, H, holes, ang) => { const f = frame(n.x, n.z, ang), k = holes * 2 + 1, w = W / k; for (let i = 0; i < k; i += 2) { f.box(-W / 2 + w * (i + .5), H * .36, 0, w, H * .72, 3.4, STONE).solid(-W / 2 + w * (i + .5), 0, w, 3.4, H).cyl(-W / 2 + w * (i + .5), H * .36, 1.9, .3, .26, H * .7, '#f0e8d8', 8).cyl(-W / 2 + w * (i + .5), H * .36, -1.9, .3, .26, H * .7, '#f0e8d8', 8); } f.box(0, H * .8, 0, W, H * .18, 3.6, STONE).box(0, H * .9, 0, W + .8, .4, 4.2, '#efe6d2').box(0, H, 0, W * .32, H * .2, 3, STONE).gable(0, H * 1.1, 0, W * .32, 1, 3, STONE); for (const s of [-1, 1]) f.ball(s * W * .32, H * .98, 0, .6, .8, .5, STONE, 7); };
  arch(NODES.ALC, 13, 9.5, 3, .3); arch(NODES.PTO, 10, 8.5, 2, .5);
  fountain(NODES.NEP, 5.6, f => { f.box(0, 1.6, 0, 2.4, 1.4, 3, GRAN).cyl(0, 3.6, 0, .5, .38, 2.6, '#f0e8d8', 9).ball(0, 5.2, 0, .34, .42, .34, '#f0e8d8', 9).cyl(.9, 4.2, 0, .05, .05, 3.6, '#8a7a4a', 6); for (const u of [.65, .9, 1.15]) f.cyl(u, 6.2, 0, .04, .04, .7, '#8a7a4a', 5); f.box(.9, 5.85, 0, .55, .07, .07, '#8a7a4a'); for (const s of [-1, 1]) f.ball(s * 1.2, 2, 2, .4, .6, 1, '#e6dcc6', 8); });
  fountain(NODES.COL, 5, f => { f.box(0, 2.4, 0, 3, 3, 3, STONE).cyl(0, 9, 0, .8, .6, 10.5, '#efe6d2', 12).box(0, 14.4, 0, 1.6, .5, 1.6, STONE).cyl(0, 15.6, 0, .45, .3, 2, '#f0e8d8', 8).ball(0, 16.9, 0, .3, .36, .3, '#f0e8d8', 8); }); { const f = frame(236, -222, 0); f.cyl(0, 13, 0, .28, .16, 26, '#d8dcde', 10).solid(0, 0, 1, 1, 9); for (const [y, h, c] of [[24, 2, '#b8202c'], [21, 4, '#e9b52c'], [18, 2, '#b8202c']]) f.box(6, y, 0, 11.6, h, .1, c); MARKS_.flag = 1; }
  /* Prado */
  F = fr('prado'); building(obb(...F.pt(0, -1), 31, 15, F.ang), 11, { style: 1, tint: '#e6b69c', place: true, noShop: true, flat: true }); F.columns(6, -6, 6, .6, 16.6, .75, 9, STONE).box(0, .3, 16.6, 16, .6, 4.4, STONE).box(0, 10.4, 16.4, 16, 1.6, 4, STONE).gable(0, 11.2, 16, 16, 3, 5, STONE); for (const s of [-1, 1]) F.columns(6, s * 11, s * 29, .4, 15, .4, 6, STONE).box(s * 20, 6.6, 14.9, 20, .8, 1.2, STONE).dome(s * 25, 11.6, -1, 5, 4, '#7a848a'); door(F, 15.2, { id: 'prado', name: 'Museo del Prado', icon: 'p', color: '#e6b69c' }, true); { const p = F.pt(9, 18); const f = frame(p[0], p[1], F.ang); statue(f, 0, 0, 2.2, '#4d5a50'); f.solid(0, 0, 2, 2, 4); }
  /* Palacio Real, Almudena y Sabatini */
  F = fr('palacio'); pave('palacio'); { const S2 = '#eee6d6', o = (u, v, a, b) => { const p = F.pt(u, v); return obb(p[0], p[1], a, b, F.ang); }; building(o(0, 0, 34, 15), 19, { style: 3, tint: S2, place: true, noShop: true, flat: true }); F.columns(17, -32, 32, 5, 15.4, .5, 13, S2).box(0, 18.6, 15.4, 68, 1, 1.4, S2).box(0, 21.5, 14, 12, 5, 3, S2).cyl(0, 21.8, 15.6, 1.4, 1.4, .1, '#fbfaf3', 16, 'z'); for (let k = -8; k <= 8; k++) F.cyl(k * 4, 20.7, 15.2, .35, .2, 1.8, S2, 6); door(F, 15.4, { id: 'palacio', name: 'Palacio Real', icon: 'r', color: '#ffd9a0' }, true); for (const u of [-18, 18]) tree(...F.pt(u, 21), false); }
  F = fr('almudena'); { const S2 = '#d9d3c6'; building(obb(...F.pt(0, -2), 12, 20, F.ang), 14, { style: 3, tint: S2, place: true, noShop: true, flat: true }); for (const s of [-1, 1]) { F.box(s * 9, 13, 17, 5.4, 26, 5.4, S2).box(s * 9, 26.4, 17, 6, .6, 6, '#c9c1b0'); const g = new THREE.ConeGeometry(3, 7, 8); g.translate(s * 9, 30, 17); F.add(props, g, '#4c5866'); F.solid(s * 9, 17, 5.4, 5.4, 26); } F.cyl(0, 18, -4, 7, 7, 8, S2, 18).dome(0, 22, -4, 7.2, 7, '#4c5866').cyl(0, 30.5, -4, 1.2, .9, 3, S2, 10).columns(4, -5, 5, .5, 18.4, .5, 10, S2).box(0, 11, 18.2, 13, 1, 2.4, S2); door(F, 18, { id: 'catedral', name: 'Catedral de la Almudena', icon: '†', color: '#cfe0ff' }, true); }
  const garden = (k, col) => { const m = MARKS_[k], f = fr(k); flatQuad(grass, [f.pt(-m[2], -m[3]), f.pt(m[2], -m[3]), f.pt(m[2], m[3]), f.pt(-m[2], m[3])], .018, 12); flatQuad(sand, [f.pt(-2, -m[3]), f.pt(2, -m[3]), f.pt(2, m[3]), f.pt(-2, m[3])], .03, 9, '#e8dccb'); flatQuad(sand, [f.pt(-m[2], -1.6), f.pt(m[2], -1.6), f.pt(m[2], 1.6), f.pt(-m[2], 1.6)], .034, 9, '#e8dccb'); return f; };
  F = garden('sabatini'); for (const u of [-14, 14]) for (const v of [-7, 7]) { for (const [a, b, w, d] of [[0, 4, 16, .8], [0, -4, 16, .8], [8, 0, .8, 8], [-8, 0, .8, 8]]) F.box(u + a, .5, v + b, w, 1, d, '#3f6236', leaves); F.cyl(u, 2, v, .9, .2, 4, '#36552f', 8, null, leaves); }
  F = fr('sanfran'); building(obb(...F.pt(0, -2), 13, 13, F.ang), 11, { style: 4, tint: '#e9dfca', place: true, noShop: true, flat: true }); F.cyl(0, 13, -2, 10, 10, 5, '#e9dfca', 20).dome(0, 15.5, -2, 10.2, 8, '#8a8f86').cyl(0, 24.6, -2, 1.3, 1, 3, STONE, 8); for (const s of [-1, 1]) F.box(s * 10, 9, 10, 4, 18, 4, '#e9dfca');
  /* Plaza de España y templo */
  F = garden('espana'); F.box(0, 1, 2, 10, 2, 5, STONE).box(0, 8, 0, 3.4, 14, 2.6, STONE).box(0, 15.4, 0, 2.4, 1.2, 2, STONE).ball(0, 17, 0, 1, 1, 1, '#c9bfa8', 10).solid(0, 1, 10, 7, 8); horse(F, -1.4, 6.6, .6, '#54503f'); horse(F, 3.6, 7.6, .4, '#6a604a'); for (const u of [-21, -13, 13, 21]) for (const v of [-8, 8]) tree(...F.pt(u, v), u % 2 === 0); bench(...F.pt(-8, 9), 0); bench(...F.pt(9, 9), 0);
  F = fr('edEspana'); { const c = '#c47a5a', o = (u, w, d) => { const p = F.pt(u, 0); return obb(p[0], p[1], w, d, F.ang); }; building(o(0, 22, 11), 26, { style: 1, tint: '#e6c3a8', place: true, flat: true }); building(o(0, 15, 9.6), 38, { style: 1, tint: '#e6c3a8', noShop: true, place: true, flat: true }); building(o(0, 8, 8), 52, { style: 1, tint: '#e6c3a8', noShop: true, place: true, flat: true }); F.box(0, 54, 0, 5, 5, 5, c); }
  F = garden('debod'); { const S3 = '#cda878'; flatQuad(walk, [F.pt(-6, -10), F.pt(6, -10), F.pt(6, 18), F.pt(-6, 18)], .04, 4, '#d8c8a8'); F.box(0, 2.6, -8, 13, 5.2, 9, S3).box(0, 5.4, -8, 14, .5, 10, '#d8b88a').columns(4, -4.4, 4.4, 0, -2.8, .55, 5, S3).box(0, 5.2, -2.8, 12, .7, 1.6, S3).solid(0, -8, 13, 10, 6); for (const v of [5, 13]) { for (const s of [-1, 1]) F.box(s * 2.4, 2.4, v, 1.4, 4.8, 1.8, S3).solid(s * 2.4, v, 1.4, 1.8, 5); F.box(0, 5, v, 6.8, .8, 2.1, S3); } for (const s of [-1, 1]) flatQuad(marks, [F.pt(s * 5, -1), F.pt(s * 9, -1), F.pt(s * 9, 18), F.pt(s * 5, 18)], .05, 4, '#4a93a8'); for (const [u, v] of [[-19, -15], [-19, 0], [-17, 14], [19, -14], [19, 2], [17, 16]]) tree(...F.pt(u, v), false); }
  F = fr('teatro'); building(box('teatro'), 14, { style: 0, tint: '#e8c9a4', place: true, noShop: true }); F.columns(6, -9, 9, .4, 11.8, .5, 7, STONE).box(0, 7.8, 11.8, 21, .9, 1.8, STONE);
  /* Gran Vía */
  F = fr('telefonica'); building(box('telefonica'), 46, { style: 3, tint: '#e9e0cc', place: true, flat: true }); F.box(0, 50, 0, 12, 9, 11, '#e9e0cc').box(0, 56, 0, 7, 4, 7, '#e9e0cc').cyl(0, 50.5, 5.6, 2.2, 2.2, .2, '#ff5a4a', 20, 'z').cyl(0, 62, 0, .15, .05, 9, '#444', 5);
  F = fr('capitol'); { const o = box('capitol'); building(o, 34, { style: 2, tint: '#dcd2bd', place: true, flat: true }); F.cyl(0, 17.4, 9, 8, 8, 35, '#d8cdb6', 22); for (let y = 5; y < 34; y += 3.6) F.cyl(0, y, 9, 8.12, 8.12, 1.5, '#27333c', 22); F.solid(0, 12, 10, 8, 35).box(0, 40, 6, 6, 11, 5, '#d8cdb6').sign('¡CASTIZO!', '#ff4fa3', 0, 31, 17.4, 12).sign('MADRID', '#3ee6e0', 0, 41, 8.6, 7); }
  F = fr('metropolis'); F.cyl(0, 9, 0, 7.4, 7.4, 18, '#eee6d6', 24).solid(0, 0, 12, 12, 26); for (let y = 6; y < 17; y += 3.8) for (let k = 0; k < 14; k++) { const a = k / 14 * 6.283; F.box(Math.cos(a) * 7.2, y, Math.sin(a) * 7.2, 1.1, 2.3, 1.1, '#2c363e'); } for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283; F.cyl(Math.cos(a) * 6, 20.4, Math.sin(a) * 6, .35, .3, 4, '#f4eee0', 7); } F.cyl(0, 18.4, 0, 7.9, 7.9, .7, '#f4eee0', 24).cyl(0, 20.4, 0, 5, 5, 4, '#d8cfbd', 18).cyl(0, 22.6, 0, 6.6, 6.4, .5, '#f4eee0', 22).dome(0, 22.8, 0, 5.6, 6.4, '#3d4650').cyl(0, 29.6, 0, .9, .7, 1.4, '#c79a3a', 10).cyl(0, 31.4, 0, .4, .25, 2.4, '#8a7a4a', 8).ball(0, 32.9, 0, .3, .34, .3, '#8a7a4a', 7); for (const s of [-1, 1]) { const g = new THREE.BoxGeometry(2.2, .8, .12); g.rotateZ(s * .5); g.translate(s * 1.1, 32.4, .2); F.add(props, g, '#8a7a4a'); }
  /* Atocha */
  F = fr('atocha'); { const R = '#b4553c'; F.box(0, .2, 0, 70, .4, 33, GRAN); for (const s of [-1, 1]) { building(obb(...F.pt(s * 27, 0), 7.5, 15, F.ang), 12, { style: 1, tint: '#d9907a', place: true, noShop: true, flat: true }); } F.solid(0, 0, 40, 29, 20); const g = new THREE.CylinderGeometry(20, 20, 29, lowSeg(26), 1, true, 0, Math.PI); g.rotateZ(Math.PI / 2); g.rotateY(Math.PI / 2); g.scale(1, .8, 1); g.translate(0, 5, 0); F.add(leaves, g, '#7c8a92'); const p = new THREE.CircleGeometry(19.6, lowSeg(26), 0, Math.PI); p.scale(1, .8, 1); p.translate(0, 5, 14.4); F.add(leaves, p, '#9cc3cf'); F.box(0, 2.5, 13.5, 40, 5, 2, R); for (let k = -4; k <= 4; k++) F.box(k * 4.2, 10 + (4 - Math.abs(k)) * 1, 14.55, .3, Math.sqrt(1 - (k / 4.8) ** 2) * 16, .2, '#3f464a'); F.box(0, 11, 14.6, 34, .3, .2, '#3f464a').cyl(0, 22.4, 14, 1.9, 1.9, .5, '#fbfaf3', 18, 'z').sign('ATOCHA', '#ffd166', 0, 6, 14.9, 11); door(F, 14.4, { id: 'atocha', name: 'Estación de Atocha', icon: 't', color: '#ffb08a' }, true); }
  /* Las Ventas: el ruedo está abierto */
  F = fr('ventas'); { const n = 28, R = 27; disc(sand, F.cx, F.cz, .05, 20, .03, 12, '#e8c078', 24); for (let i = 0; i < n; i++) { const a = (i + .5) / n * 6.2832, u = Math.cos(a), v = Math.sin(a); if (Math.abs(a - Math.PI / 2) < .2) continue; const f = frame(...F.pt(u * R, v * R), F.ang + a - Math.PI / 2), w = 6.2832 * R / n + .4; f.box(0, 6, 0, w, 12, 5, '#b4553c').box(0, 3, -3.4, w * .84, 6, 2.6, '#c9bba6').box(0, 8.6, 2.56, w * .5, 4.4, .1, '#4a2c22').box(0, 3, 2.56, w * .5, 4, .1, '#4a2c22').box(0, 12.2, 0, w, .5, 5.6, STONE).solid(0, -.8, w, 7, 12); } for (const s of [-1, 1]) { F.box(s * 5, 9, 27.6, 3.6, 18, 5, '#b4553c').box(s * 5, 18.4, 27.6, 4.4, .6, 5.8, STONE).solid(s * 5, 27.6, 3.6, 6, 18); } F.box(0, 13, 27.6, 7, 5, 4, '#b4553c').sign('LAS VENTAS', '#ffd166', 0, 13, 30.4, 6.6); }
  /* Cuatro Torres */
  F = fr('torres'); [[-40, 84, '#a9c2cf'], [-14, 98, '#cfd8dc'], [12, 104, '#9fb4c0'], [38, 90, '#c3d2da']].forEach(([u, h, c], i) => { const p = F.pt(u, 0); building(obb(p[0], p[1], 8, 7, F.ang), h, { style: 2, tint: c, place: true, noShop: true, flat: true }); i === 0 ? F.box(0 + u, h + 4, 0, 1.6, 8, 12, '#d8dcde') : i === 1 ? F.cyl(u, h + 3, 0, 6, 5, 6, '#8d9aa2', 18) : i === 2 ? F.box(u - 3, h + 3, 0, 9, 6, 13, '#8fa6b2') : F.gable(u, h, 0, 15, 8, 13, '#aebfc8'); });
  /* Retiro */
  F = frame(344, 59, 0); flatQuad(grass, [[300, -84], [388, -84], [388, 202], [300, 202]], .016, 12); for (const [x0, x1, z0, z1] of [[312, 376, -48, -42], [312, 376, 0, 6], [312, 318, -48, 180], [370, 376, -48, 180], [312, 376, 60, 65], [312, 376, 120, 126], [341, 347, 0, 200], [341, 347, -84, -42], [300, 388, 176, 181]]) sand.floor(x0, x1, z0, z1, .03, 9, '#e8dccb');
  { const f = frame(LAKE.x, LAKE.z, 0), W = LAKE.hw, D = LAKE.hd; for (const [u, v, w, d] of [[0, D + .5, W * 2 + 2, 1], [0, -D - .5, W * 2 + 2, 1], [W + .5, 0, 1, D * 2], [-W - .5, 0, 1, D * 2]]) f.box(u, .3, v, w, .6, d, STONE); for (let k = -5; k <= 5; k++) { const a = k * .28; f.cyl(W + 5 - Math.cos(a) * 1 + 1, 3, Math.sin(a) * 15, .5, .45, 6, STONE, 8); } f.box(W + 6, 6.3, 0, 2, .8, 31, STONE).box(W + 6, 5, 0, 5, 10, 5, STONE).solid(W + 6, 0, 5, 30, 10); horse(frame(LAKE.x + W + 6, LAKE.z, 1.57), 0, 0, 10.2, '#5d6b58'); for (const [u, v, a] of [[-12, 4, .4], [6, -7, 1.9], [12, 8, 2.8]]) { const b = frame(LAKE.x + u, LAKE.z + v, a); b.box(0, .25, 0, 3, .5, 1.2, '#3f6f8a').box(0, .5, 0, 1.6, .08, 1, '#8a6242'); } }
  { const f = frame(344, 92, 0), I = '#e8eeee'; for (let i = 0; i <= 6; i++) for (const v of [-7, 7]) { if (i === 3 && v > 0) continue; f.cyl(-12 + i * 4, 3, v, .13, .13, 6, I, 6); } for (const u of [-12, 12]) for (let i = 1; i < 4; i++) f.cyl(u, 3, -7 + i * 3.5, .13, .13, 6, I, 6); for (const v of [-7, 7]) f.box(0, 6.1, v, 24.4, .25, .25, I); for (const u of [-12, 12]) f.box(u, 6.1, 0, .25, .25, 14.4, I); const glassB = new Batch(), sg = (u, y, v, w, h, d) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(u, y, v); glassB.add(g, '#ffffff', f.M); }; sg(0, 3, -7, 24, 6, .05); sg(-7, 3, 7, 10, 6, .05); sg(7, 3, 7, 10, 6, .05); sg(12, 3, 0, .05, 6, 14); sg(-12, 3, 0, .05, 6, 14); for (const s of [-1, 1]) { const g = new THREE.BoxGeometry(24, .05, 7.8); g.rotateX(s * .42); g.translate(0, 7.6, s * 3.5); glassB.add(g, '#ffffff', f.M); } const d = new THREE.SphereGeometry(4, 14, 6, 0, 6.2832, 0, 1.57); d.translate(0, 8.2, 0); glassB.add(d, '#ffffff', f.M); city.add(glassB.mesh(M(std({ color: lin('#bfe0e6'), roughness: .08, metalness: .3, transparent: true, opacity: .32, side: THREE.DoubleSide, depthWrite: false }, 1.4)))); f.solid(0, -7, 24, .4, 6).solid(-7, 7, 10, .4, 6).solid(7, 7, 10, .4, 6).solid(12, 0, .4, 14, 6).solid(-12, 0, .4, 14, 6); for (const u of [-8, 8]) f.ball(u, .8, -3, 1.2, .9, 1.2, '#4d7436', 8, leaves); walk.floor(332, 356, 85, 99, .045, 4); }
  { const f = frame(344, 153, 0); f.cyl(0, .6, 0, 5, 5, 1.2, STONE, 20).cyl(0, 3.4, 0, 1, .7, 4.6, STONE, 8).solid(0, 0, 8, 8, 6).ball(0, 6.6, 0, .5, 1, .5, '#4d5a50', 8); }
  for (let k = 0, n = 0; k < 400 && n < (gfx.low ? 44 : 84); k++) { const x = 303 + q() * 82, z = -80 + q() * 278; if (Math.abs(x - LAKE.x) < LAKE.hw + 12 && Math.abs(z - LAKE.z) < LAKE.hd + 5) continue; if ((x > 310 && x < 320) || (x > 368 && x < 378) || Math.abs(x - 344) < 5 || [-45, 3, 62.5, 123, 178].some(t => Math.abs(z - t) < 5) || (Math.abs(x - 344) < 15 && Math.abs(z - 92) < 11) || Math.hypot(x - 344, z - 153) < 8) continue; tree(x, z, false); n++; }
  for (const [x, z, a] of [[320, 20, 1.57], [320, 80, 1.57], [368, 40, -1.57], [335, 4, 0], [352, 124, 0], [330, -44, 0]]) bench(x, z, a);
  /* playa de Madrid y embarcadero */
  sand.floor(-10, 130, 268, 288, .02, 16); for (let z = PIER.z0; z < PIER.z1; z += .8) wood.box(60, .02, z + .4, 8, .14, .74, ['#8d6a4b', '#7d5d41', '#97755a'][(q() * 3) | 0]); for (let z = PIER.z0; z < PIER.z1; z += 5) for (const x of [56.2, 63.8]) wood.cyl(x, -.5, z, .18, .18, 3.2, '#5d4531', 8);
  for (let k = 0; k < 9; k++) { const x = -2 + k * 15; if (Math.abs(x - 60) < 7) continue; props.cyl(x, 1.3, 281, .05, .05, 2.6, '#e8e4dc', 6); const g = new THREE.ConeGeometry(1.9, .75, 10, 1, true); g.translate(x, 2.55, 281); leaves.add(g, ['#c9515f', '#e0b44a', '#3f8f94'][k % 3]); props.box(x + 1.7, .3, 281, .8, .08, 1.9, '#eae4d6'); }
  /* El Rastro: puestos en la Ribera de Curtidores */
  { const e = edgeBy('CAS', 'RTO'), f = frame(NODES.CAS.x, NODES.CAS.z, 0); statue(f, 0, 0, 3, '#5a5f55'); f.solid(0, 0, 2.2, 2.2, 5); for (let t = 14, k = 0; t < e.len - 12; t += 7, k++) { const p = edgePt(e, t, k % 2 ? 2.8 : -2.8), s = frame(p.x, p.z, Math.atan2(e.dx, -e.dz) + (k % 2 ? Math.PI : 0)); s.box(0, .8, 0, 3, .1, 1.5, '#a07a52'); for (const u of [-1.4, 1.4]) s.cyl(u, 1.3, -.7, .05, .05, 2.6, '#777', 5).cyl(u, 1.2, .7, .05, .05, 2.4, '#777', 5); s.box(0, 2.6, 0, 3.4, .08, 2, ['#b3392f', '#e0b44a', '#3f6f8a', '#5f7f3c'][k % 4]); for (let j = 0; j < 5; j++) s.box(-1.1 + j * .55, 1, (j % 2) * .4 - .2, .35, .3 + (j % 3) * .15, .35, ['#c94f5d', '#d8d2c4', '#4d7a9a', '#c79a3a'][(j + k) % 4]); s.solid(0, 0, 3, 1.4, 1.4); } }
}
