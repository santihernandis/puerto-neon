/* Centro de Madrid en miniatura: plano de calles, monumentos, manzanas y agua alrededor */
import { clamp } from '../nucleo/utiles.js';
import { ESC, MUDA, alMundo, enX, enZ } from '../nucleo/plano.js';
import { SHOPS } from '../contenido/locales.js';
import { CASAS, LISTA_CASAS } from '../contenido/casas.js';
import { CONSERVA } from '../contenido/conservatorio.js';
import { Batch, clamp01, cuboDe, gfx, groundTex, lin, lowSeg, radialTex, smooth, std, waterNormal } from '../motor/gfx.js';
import { lampSpots, portales } from '../motor/luces.js';
import { farola } from './alumbrado.js';
import { construyeSemaforos } from './semaforos.js';
import { construyeCalzada, enVia, trazaVias } from './calzada.js';
import { envejece, pintaBaches } from './firme.js';
import { LOCALES, MEZCLA, TONES, facadeMat, shopMat, zonaDe } from './fachadas.js';
import { addSign, addSolid, city, groundH, places, ponWindowMat, rng } from './world.js';
import { registraComercio } from './comercios.js';
import { buildLandmarks, buildParque } from './monumentos.js';
import { MUELLE, recorta } from './retiro.js';
import { enLaguna } from './palacio.js';
import { antePuerta } from './jardin.js';
import { despejado } from './palacio_real.js';
import { construyeConservatorio } from './conservatorio.js';
import { tejaTex } from './latina.js';
import { buildOutskirts, onIsland } from './mapa2.js';
import { solids } from '../motor/colisiones.js';
const WORLD = { x0: -1790, x1: 900, z0: -640, z1: 640 };
// tierra firme: rectángulos de esquinas redondeadas {centro, medias, radio}
const CITY = { x: -85.75, z: -70, hw: 603, hd: 477, r: 165 };
const LANDS = [CITY, { x: -1232, z: -117, hw: 500, hd: 370, r: 60, green: true }, { x: 659 + MUDA.base[0], z: 49 + MUDA.base[1], hw: 153, hd: 162, r: 26, green: true }];
const BRIDGES = [{ x0: -745, x1: -678, z0: 157.5, z1: 173.5 }, { x0: 507, x1: 576, z0: 52.5, z1: 68.5 }];
const PIER = { x0: -86, x1: -78, z0: 402, z1: 438 }, LAKE = { x: 344, z: -22, hw: 26, hd: 17 };
const landDist = (l, x, z) => { const a = Math.abs(x - l.x) - l.hw + l.r, b = Math.abs(z - l.z) - l.hd + l.r; return Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - l.r; };
const inRect = (r, x, z) => x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1;
const onPier = (x, z) => inRect(PIER, x, z) || (Math.abs(x + 126) < 2.4 && z > 497 && z < 520);
const inLake = (x, z) => Math.abs(x - LAKE.x) < LAKE.hw && Math.abs(z - LAKE.z) < LAKE.hd && !inRect(MUELLE, x, z);
function isWater(x, z) {
  if (x > 1500) return false;
  if (landDist(CITY, x, z) < 0) return inLake(x, z) || enLaguna(x, z);
  return landDist(LANDS[1], x, z) > 0 && landDist(LANDS[2], x, z) > 0 && !BRIDGES.some(b => inRect(b, x, z)) && !onPier(x, z) && !(z > 470 && onIsland(x, z));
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
for (const k in NODES) { const n = NODES[k], [x, z] = k === 'WBR' ? [n[0] + MUDA.campo[0], n[1] + MUDA.campo[1]] : k === 'EBR' ? [n[0] + MUDA.base[0], n[1] + MUDA.base[1]] : alMundo(n[0], n[1]); NODES[k] = { id: k, x, z, px: n[0], pz: n[1], rb: (n[2] || 0) * ESC, cl: 0, adj: [] }; }      // px, pz: su sitio en el plano; cl: hasta dónde llega el cruce
const EDGES = [];
/* sección de cada tipo de calle. car: carriles por sentido (o en total, si es de sentido único); med: media anchura de la mediana; ap: anchura de cada fila de aparcamiento; ac: acera */
const ANCHO_CARRIL = 3.2, PLAZA_AP = 2.2;
const TIPOS = {
  paseo: { car: 2, med: 1.4, ap: PLAZA_AP, ac: 5.6, trees: 1 }, castellana: { car: 3, med: 1.6, ap: 0, ac: 5, trees: 1 }, granvia: { car: 2, med: 0, ap: 0, ac: 8.4 }, alcala: { car: 2, med: 0, ap: 0, ac: 7.6 },
  avenida: { car: 2, med: 0, ap: PLAZA_AP, ac: 4.8 }, calle: { car: 1, med: 0, ap: PLAZA_AP, ac: 5 }, unica: { car: 1, med: 0, ap: PLAZA_AP, ac: 5.4, uni: 1, ancho: 3.7 }, unica2: { car: 2, med: 0, ap: PLAZA_AP, ac: 5, uni: 1 },
  bateria: { car: 1, med: 0, ap: 5, ac: 4.8, ancho: 3.6, bateria: 1 },      // mide lo mismo que una avenida: un carril menos y los coches en diagonal
  peatonal: { car: 0, hw: 7, ac: 2.2, ped: 1 }, puente: { car: 1, hw: 6, ac: 3, quiet: 1 },
};
const street = (name, tipo, ids, o) => { ids.split(' ').reduce((a, b) => {
  const A = NODES[a], B = NODES[b], len = Math.hypot(B.x - A.x, B.z - A.z), t = TIPOS[tipo], e = Object.assign({ name, tipo, a: A, b: B, len, dx: (B.x - A.x) / len, dz: (B.z - A.z) / len }, t, o);
  e.paso = e.ancho || ANCHO_CARRIL; if (!t.hw) e.hw = e.uni ? e.car * e.paso / 2 + e.ap : e.med + e.car * e.paso + e.ap; EDGES.push(e); A.adj.push(e); B.adj.push(e); return b; }); };
street('Gran Vía', 'granvia', 'ESP SBG CAL LUI GAL'); street('Calle de Alcalá', 'peatonal', 'SOL CAN'); street('Calle de Alcalá', 'alcala', 'CAN GAL CIB ALC RNE'); street('Paseo del Prado', 'paseo', 'CIB NEP ATO'); street('Paseo de Recoletos', 'paseo', 'CIB COL'); street('Paseo de la Castellana', 'castellana', 'COL CAST');
street('Calle Mayor', 'peatonal', 'SOL MAY'); street('Calle Mayor', 'calle', 'MAY VIL ALM'); street('Calle del Arenal', 'peatonal', 'SOL OPE'); street('Calle de Preciados', 'peatonal', 'SOL CAL'); street('Calle de la Montera', 'peatonal', 'SOL LUI');
street('Carrera de San Jerónimo', 'peatonal', 'SOL CED'); street('Carrera de San Jerónimo', 'calle', 'CED NEP'); street('Calle de las Carretas', 'peatonal', 'SOL JAC'); street('Calle de Atocha', 'calle', 'JAC ANT ATO'); street('Calle de la Magdalena', 'unica', 'JAC TIR'); street('Calle de la Colegiata', 'unica', 'TIR TOL'); street('Calle de Toledo', 'calle', 'TOL LAT PTO');
street('Calle de los Estudios', 'peatonal', 'TOL CAS'); street('Ribera de Curtidores', 'peatonal', 'CAS RTO'); street('Calle de Mesón de Paredes', 'unica', 'TIR EMB'); street('Calle de Lavapiés', 'unica', 'LAV TIR'); street('Calle de Argumosa', 'unica2', 'ARG LAV'); street('Calle del Ave María', 'unica', 'ANT LAV'); street('Calle de las Huertas', 'peatonal', 'ANT NEP');
street('Ronda de Toledo', 'avenida', 'PTO RTO EMB'); street('Ronda de Atocha', 'avenida', 'EMB ARG ATO'); street('Paseo de la Reina Cristina', 'bateria', 'ATO RSE'); street('Calle de Alfonso XII', 'avenida', 'ALC JER ATO'); street('Avenida de Menéndez Pelayo', 'avenida', 'RNE RTE RSE');
street('Calle de Bailén', 'avenida', 'ESP ORI ALM SFR'); street('Gran Vía de San Francisco', 'bateria', 'SFR PTO'); street('Carrera de San Francisco', 'unica', 'SFR LAT'); street('Plaza de Oriente', 'peatonal', 'ORI OPE'); street('Calle de Vergara', 'calle', 'OPE VIL');
street('Calle de la Princesa', 'bateria', 'ESP PRI'); street('Los Bulevares', 'avenida', 'PRI BIL QUE LON CAST NOR'); street('Calle de San Bernardo', 'calle', 'SBG SBE BIL'); street('Calle del Pez', 'unica', 'SBE TRI'); street('Calle de Fuencarral', 'calle', 'LUI TRI QUE'); street('Calle de Fernando VI', 'unica', 'TRI ALO'); street('Calle de Hortaleza', 'unica2', 'LON ALO CHU LUI'); street('Calle del Barquillo', 'unica', 'GAL CHU'); street('Calle de Génova', 'avenida', 'ALO COL');
street('Calle de Goya', 'bateria', 'COL VEL GOY'); street('Calle de Serrano', 'unica2', 'VEL ALC'); street('Calle de Narváez', 'calle', 'NOR GOY RNE');
// la Puerta del Sol es peatonal: estas dos cierran el circuito de coches por detrás de ella
street('Calle de Sevilla', 'calle', 'CAN CED'); street('Calle de las Hileras', 'unica', 'MAY OPE');
street('Puente de Segovia', 'puente', 'SFR WBR'); street('Puente de la Base', 'puente', 'RTE EBR');
for (const n of Object.values(NODES)) n.cl = n.rb || Math.max(8, ...n.adj.filter(e => !e.ped).map(e => e.hw + 3));
// carriles que lleva una calle en un sentido, y a qué distancia del eje va cada uno (positivo, a la derecha de quien va de a hacia b)
const carriles = (e, dir) => e.ped ? 0 : e.uni ? dir > 0 ? e.car : 0 : e.car;
const ejeCarril = (e, dir, k) => e.uni ? (k + .5 - e.car / 2) * e.paso : e.quiet ? dir * 3 : dir * (e.med + (k + .5) * e.paso);
// franja de la acera por la que se anda: l de -1 a 1
const andaPor = (e, l) => e.ped ? l * (e.estrecha ? 1.2 : e.hw - 2.6) : e.hw + (e.trees ? 2.6 + e.ac - .8 : 1.5 + e.ac - .8) / 2 + l * (e.ac - .8 - (e.trees ? 2.6 : 1.5)) / 2;
const edgePt = (e, t, off) => ({ x: e.a.x + e.dx * t - e.dz * off, z: e.a.z + e.dz * t + e.dx * off });
const edgeBy = (a, b) => EDGES.find(e => (e.a.id === a && e.b.id === b) || (e.a.id === b && e.b.id === a));
// punto en la acera de una calle: side 1 derecha y -1 izquierda; a mira hacia la calzada
function curbAt(key, f, side, extra) { const [a, b] = key.split(' '), e = edgeBy(a, b), p = edgePt(e, e.len * (e.a.id === a ? f : 1 - f), side * (e.hw + (extra === undefined ? 1.8 : extra))); p.a = Math.atan2(e.dz * side, -e.dx * side); p.along = Math.atan2(e.dx, e.dz); return p; }
function nearestEdge(x, z) { let best = null, d = 1e9, bt = 0; for (const e of EDGES) { const t = clamp((x - e.a.x) * e.dx + (z - e.a.z) * e.dz, 0, e.len), k = Math.hypot(e.a.x + e.dx * t - x, e.a.z + e.dz * t - z); if (k < d) { d = k; best = e; bt = t; } } return { e: best, d, t: bt }; }
const BARRIOS = [['Sol', 0, 0], ['Gran Vía', -10, -105], ['Plaza de España', -190, -190], ['Malasaña', -40, -230], ['Chueca', 90, -170], ['Palacio', -235, -10], ['La Latina', -140, 130], ['El Rastro', -60, 190], ['Lavapiés', 40, 170], ['Barrio de las Letras', 110, 50], ['Cibeles', 205, -70], ['Paseo del Arte', 220, 100], ['Atocha', 215, 225], ['El Retiro', 344, 60], ['Salamanca', 310, -180], ['Las Ventas', 345, -245], ['Cuatro Torres', 165, -315], ['Colón', 212, -200], ['Aeródromo de la Casa de Campo', -524, 72], ['Base Fuerte Manzanares', 659, 49], ['Isla del Tesorillo', 60, 430]].map(([n, x, z]) => [n, ...(x < -384 ? [x + MUDA.campo[0], z + MUDA.campo[1]] : x > 500 ? [x + MUDA.base[0], z + MUDA.base[1]] : z > 400 ? [x + MUDA.isla[0], z + MUDA.isla[1]] : alMundo(x, z))]);
const barrioAt = (x, z) => BARRIOS.reduce((b, c) => Math.hypot(c[1] - x, c[2] - z) < Math.hypot(b[1] - x, b[2] - z) ? c : b)[0];
// camino más corto por las calles
function findRoute(from, to, enCoche) {
  const s = nearestEdge(from.x, from.z), g = nearestEdge(to.x, to.z), D = {}, prev = {}, open = [];
  const pt = o => [o.e.a.x + o.e.dx * o.t, o.e.a.z + o.e.dz * o.t];
  if (s.e === g.e) return [[from.x, from.z], pt(s), pt(g), [to.x, to.z]];
  D[s.e.a.id] = s.t; D[s.e.b.id] = s.e.len - s.t; open.push(s.e.a, s.e.b); const done = new Set();
  while (open.length) {
    let i = 0; for (let k = 1; k < open.length; k++) if (D[open[k].id] < D[open[i].id]) i = k;
    const n = open.splice(i, 1)[0]; if (done.has(n.id)) continue; done.add(n.id);
    for (const e of n.adj) { const m = e.a === n ? e.b : e.a, d = D[n.id] + e.len * (enCoche && !carriles(e, e.a === n ? 1 : -1) ? 4 : 1); if (D[m.id] === undefined || d < D[m.id]) { D[m.id] = d; prev[m.id] = n; open.push(m); } }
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

/* ---------- monumentos y reservas de suelo ---------- */
// en coordenadas del plano: id, x, z, media anchura, media profundidad, ángulo del lado que mira a la calle (0 = sur, π = norte)
const FACE = { s: 0, n: Math.PI, e: -Math.PI / 2, w: Math.PI / 2 };
const MARKS_ = {
  correos: [-20, 21, 17, 7.5, 'n'], plazaMayor: [-74, 50, 34, 27, 'n'], mercado: [-131, 48, 11, 10, 'n'], cibeles: [243, -42, 18, 15, 'n'], bancoV: [158, -40, 22, 16, 'n'], prado: [240, 105, 32, 19, 'w'],
  palacio: [-258, -22, 36, 24, 'e'], almudena: [-256, 58, 14, 24, 'e'], debod: [-272, -178, 26, 24, 's'], espana: [-160, -190, 26, 13, 's'], edEspana: [-160, -231, 23, 12, 's'], teatro: [-168, -4, 15, 11, 'n'],
  telefonica: [4, -129, 12, 10, 's'], capitol: [-74, -80, 11, 9, 'n'], metropolis: [83, -65.5, 8, 8, 'n'], atocha: [222, 255, 36, 17, 'n'], ventas: [306, -246, 34, 32, 's'], retiro: [344, 59, 44, 143, 's'], sabatini: [-256, -86, 26, 14, 's'],
  torres: [165, -323, 50, 12, 's'], sanfran: [-243, 178, 15, 17, 'e'], solPlaza: [-4, -14, 32, 9, 's'], playa: [60, 279, 74, 14, 's'],
};
const reserved = [], placed = [];
for (const k in MARKS_) { const m = MARKS_[k]; reserved.push(Object.assign(obb(...alMundo(m[0], m[1]), m[2] * ESC, m[3] * ESC, FACE[m[4]]), { id: k })); }
// suelos que el relieve deja llanos: plazas, monumentos, glorietas y las dos aguas del Retiro
reserved.push(Object.assign(obb(...alMundo(CONSERVA.x - 2.8, CONSERVA.z - 2.9), 13.5 * ESC, 15 * ESC, -CONSERVA.giro), { id: 'conserva' }));
const explanadas = () => [...reserved.filter(o => !/retiro|playa|debod|torres/.test(o.id)), ...['debod', 'torres'].map(k => { const o = reserved.find(r => r.id === k); return Object.assign({}, o, { hw: o.hw * .8, hd: o.hd * .7 }); }), ...Object.values(NODES).filter(n => n.rb).map(n => obb(n.x, n.z, n.rb - 2, n.rb - 2)), obb(344, -22, 40, 27), obb(344, 96, 34, 34), obb(345, -130, 36, 26), obb(345, 241, 45, 27)];
const roadBoxes = EDGES.filter(e => !e.quiet).map(e => ({ cx: (e.a.x + e.b.x) / 2, cz: (e.a.z + e.b.z) / 2, hw: e.len / 2 + e.hw, hd: e.hw + e.ac, c: e.dx, s: e.dz, e }));
const rbs = Object.values(NODES).filter(n => n.rb);
const SPECIAL = SHOPS;
const METRO = [['Sol', ...alMundo(22, -13)], ['Gran Vía', 'LUI GAL', .3, -1], ['Plaza de España', 'ESP SBG', .22, -1], ['Ópera', 'OPE ORI', .3, -1], ['La Latina', 'LAT PTO', .15, 1], ['Lavapiés', 'LAV ANT', .15, 1], ['Atocha', 'ATO ARG', .25, 1], ['Retiro', 'ALC RNE', .3, 1], ['Colón', 'COL VEL', .25, -1], ['Tribunal', 'TRI QUE', .15, -1], ['Ventas', 'VEL GOY', .5, -1], ['Banco', 'GAL CIB', .25, 1], ['Aeropuerto', -1222, -151]]
  .map(m => typeof m[1] === 'string' ? Object.assign(curbAt(m[1], m[2], m[3], 2.4), { name: m[0] }) : { name: m[0], x: m[1], z: m[2], a: 0 });

/* ---------- construcción ---------- */
const TEJAS = ['#ffffff', '#f3e2d6', '#ffeadb', '#e6d2c6'];      // la teja va en la textura; esto solo la varía de una casa a otra
function buildCity() {
  const r = rng(12345), q = rng(555);
  const B = {}; for (const k of ['asphalt', 'walk', 'grass', 'sand', 'marks', 'props', 'leaves', 'shade', 'shops', 'wood', 'calco', 'teja']) B[k] = new Batch(); trazaVias(); Object.assign(B.calco, { asf: new Batch(), agua: new Batch() });
  const { asphalt, walk, grass, sand, marks, props, leaves, shade, shops, wood } = B, facades = TONES.map(() => new Batch());
  const signDefs = [];
  const flatQuad = (b, p, y, s, col) => { const a = (p[1][1] - p[0][1]) * (p[2][0] - p[0][0]) - (p[1][0] - p[0][0]) * (p[2][1] - p[0][1]); if (a < 0) p = [p[0], p[3], p[2], p[1]]; const v = p.map(t => [t[0], y, t[1]]); b.quad(v[0], v[1], v[2], v[3], p.map(t => [t[0] / s, t[1] / s]), col || '#ffffff'); };
  const strip = (b, e, t0, t1, o0, o1, y, s, col) => { const P = (t, o) => { const p = edgePt(e, t, o); return [p.x, p.z]; }; flatQuad(b, [P(t0, o0), P(t1, o0), P(t1, o1), P(t0, o1)], y, s, col); };
  const disc = (b, x, z, R0, R1, y, s, col, n) => { n = n || 28; for (let i = 0; i < n; i++) { const a = i / n * 6.2832, e = (i + 1) / n * 6.2832; flatQuad(b, [[x + Math.cos(a) * R0, z + Math.sin(a) * R0], [x + Math.cos(e) * R0, z + Math.sin(e) * R0], [x + Math.cos(e) * R1, z + Math.sin(e) * R1], [x + Math.cos(a) * R1, z + Math.sin(a) * R1]], y, s, col); } };
  // marco local: u a lo largo de la fachada, v hacia la calle
  const frame = (cx, cz, ang) => {
    const c = Math.cos(ang), s = Math.sin(ang), M = new THREE.Matrix4().makeRotationY(-ang).setPosition(cx, 0, cz), F = { cx, cz, c, s, ang, M };
    F.pt = (u, v) => [cx + u * c - v * s, cz + u * s + v * c];
    F.add = (b, g, col) => b.add(g, col, M);
    F.box = (u, y, v, w, h, d, col, b) => { const g = cuboDe(w, h, d); g.translate(u, y, v); (b || props).add(g, col, M); return F; };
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
  for (const l of LANDS) {
    const o = outline(l, 14), sh = new THREE.Shape(); o.forEach((p, i) => i ? sh.lineTo(p[0], -p[1]) : sh.moveTo(p[0], -p[1])); const enEsta = Math.abs(LAKE.x - l.x) < l.hw && Math.abs(LAKE.z - l.z) < l.hd, base = new THREE.ShapeGeometry(sh), g = enEsta ? recorta(base, LAKE) : base, uv = g.attributes.uv, k = l.green ? 12 : 4; g.rotateX(-Math.PI / 2); g.translate(0, l.green ? -.05 : 0, 0); for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / k, uv.getY(i) / k);
    (l.green ? grass : walk).add(g, '#ffffff');
  }
  construyeSemaforos(props);
  for (const b of BRIDGES) { asphalt.floor(b.x0, b.x1, b.z0 + 2, b.z1 - 2, .02, 14); walk.floor(b.x0, b.x1, b.z0, b.z0 + 2, .03, 4); walk.floor(b.x0, b.x1, b.z1 - 2, b.z1, .03, 4); for (const z of [b.z0, b.z1]) { props.box((b.x0 + b.x1) / 2, .5, z, b.x1 - b.x0, 1, .4, '#c9c1b0'); addSolid(b.x0 + 6, b.x1 - 6, z - .3, z + .3, 1); } for (let x = b.x0 + 14; x < b.x1; x += 17) props.box(x, -2.6, (b.z0 + b.z1) / 2, 3.4, 5, 16.4, '#b5ad9c'); props.box((b.x0 + b.x1) / 2, -.35, (b.z0 + b.z1) / 2, b.x1 - b.x0, .6, 16.2, '#b5ad9c'); }
  asphalt.floor(-420, -398, 123, 137, .01, 14); asphalt.floor(516, 524, 53, 67, .01, 14);

  /* calles */
  EDGES.forEach((e, i) => {
    const y = .02 + (i % 7) * .0016, A = e.a.rb ? e.a.rb - 1 : -e.hw * .5, Z = e.len - (e.b.rb ? e.b.rb - 1 : -e.hw * .5);
    if (e.quiet) { const s = [8, e.len - (e.a === NODES.SFR ? 82 : 66)]; strip(asphalt, e, s[0], s[1], -6, 6, y, 14); return; }
    if (e.ped) return;      // las peatonales y las aceras las pone construyeCalzada
    strip(asphalt, e, A, Z, -e.hw, e.hw, y, 14);
    const a = e.a.cl + 3, z = e.len - e.b.cl - 3;
    envejece(B, e, i);
    if (!gfx.low) for (const s of [-1, 1]) for (let t = a; t < Math.min(z, a + 9); t += 1.8) { const p = edgePt(e, t, s * (e.hw + .7)); if (!enVia(p.x, p.z, .3)) props.cyl(p.x, .4, p.z, .09, .09, .8, '#3a3d40', 6); }
    for (let t = a + 4, k = 0; t < z; t += e.trees ? 24 : 28, k++) {      // farolas fernandinas
      const s = k % 2 ? 1 : -1, p = edgePt(e, t, s * (e.hw + .8)), h = edgePt(e, t, s * (e.hw - .7)); if (!enVia(p.x, p.z, .3)) farola(props, p.x, p.z, h.x, h.z);
    }
    pintaBaches(B, e, a, z);
    if (e.trees) for (let t = a + 9; t < z; t += gfx.low ? 26 : 13) for (const s of [-1, 1]) { const p = edgePt(e, t, s * (e.hw + 1.7)); if (!enVia(p.x, p.z, 1)) tree(p.x, p.z, false); }
    if (e.med) mediana(e, a, z);
  });
  // mediana ajardinada, con su bordillo y árboles
  function mediana(e, a, z) {
    const h = e.med - .25; strip(props, e, a, z, -h, h, .04, 4, '#b9b4aa'); strip(grass, e, a + .3, z - .3, -h + .28, h - .28, .07, 12, '#ffffff'); const m = edgePt(e, (a + z) / 2, 0), M = new THREE.Matrix4().makeRotationY(-Math.atan2(e.dz, e.dx)).setPosition(m.x, 0, m.z), g = new THREE.BoxGeometry(z - a, .3, h * 2); g.translate(0, -.11, 0); props.add(g, '#c3beb4', M);
    for (let t = a + 5; t < z - 3; t += gfx.low ? 26 : 13) { const p = edgePt(e, t, 0); tree(p.x, p.z, false); }
  }
  for (const n of Object.values(NODES)) {
    const w = Math.max(...n.adj.filter(e => !e.ped).map(e => e.hw), 0); if (!n.rb) { if (w && n.id !== 'WBR' && n.id !== 'EBR') disc(asphalt, n.x, n.z, .05, w * 1.12, .034, 14, '#ffffff', 16); continue; }
    disc(asphalt, n.x, n.z, n.rb * .4, n.rb, .036, 14, '#ffffff', 30); disc(grass, n.x, n.z, .05, n.rb * .4, .04, 12, '#ffffff', 20);
  }

  /* árboles */
  function tree(x, z, palm) {
    if (antePuerta(x, z)) return;      // nada delante de las puertas del Retiro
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
  const conAtico = o => LISTA_CASAS.some(c => CASAS[c].azotea && Math.hypot(CASAS[c].azotea[0] - o.cx, CASAS[c].azotea[1] - o.cz) < 3);
  const building = (o, h, opt) => {
    opt = opt || {}; if (conAtico(o)) opt.flat = opt.limpia = true;      // el ático va encima: azotea lisa y sin caseta
    const F = frame(o.cx, o.cz, Math.atan2(o.s, o.c)), W = o.hw, D = o.hd, mix = MEZCLA[zonaDe(o.cx, o.cz, opt.calle || '', h)], style = opt.style === undefined ? mix[(fq() * mix.length) | 0] : opt.style;
    let col = opt.tint; if (!col) for (let k = 0; k < 4 && (!col || col === lastTone); k++) col = TONES[style][(fq() * TONES[style].length) | 0]; lastTone = col;      // nunca dos vecinos del mismo color
    const b = facades[style], y0 = opt.noShop ? 0 : 4.3, c0 = (fq() * 4) | 0, u0 = c0 / 4, off = (fq() * 5) | 0, nf = Math.max(1, Math.round((h - y0) / 3.6)), fh = (h - y0) / nf, s0 = (fq() * LOCALES.length) | 0;
    const rowOf = j => j === 0 ? 0 : j === nf - 1 && nf > 2 ? 6 : 1 + (j - 1 + off) % 5, cells = len => Math.max(1, Math.round(len / 3.6));
    const side = (a, e, shop) => { const len = Math.hypot(e[0] - a[0], e[1] - a[1]), nu = cells(len) / 4, wall = (y1, y2, v1, v2, k) => b.quad([a[0], y1, a[1]], [e[0], y1, e[1]], [e[0], y2, e[1]], [a[0], y2, a[1]], [[u0, v1], [u0 + nu, v1], [u0 + nu, v2], [u0, v2]], col, k);
      for (let j = 0; j < nf;) { const w0 = shop || !y0 || style === 2 ? rowOf(j) : 7; let n = 1; if (w0 !== 7) while (j + n < nf && rowOf(j + n) === w0 + n) n++; wall(y0 + j * fh, y0 + (j + n) * fh, w0 / 8, (w0 + n) / 8, j ? [1, 1, 1, 1] : [.86, .86, 1, 1]); j += n; }
      if (y0 && shop) { const su = Math.max(1, Math.round(len / 5)) / LOCALES.length, w = s0 / LOCALES.length; shops.quad([a[0], 0, a[1]], [e[0], 0, e[1]], [e[0], y0, e[1]], [a[0], y0, a[1]], [[w, 0], [w + su, 0], [w + su, 1], [w, 1]], '#ffffff', [.7, .7, 1, 1]); } else if (y0) wall(0, y0, .885, .886, [.6, .6, .85, .85]); };
    const c = [F.pt(-W, D), F.pt(W, D), F.pt(W, -D), F.pt(-W, -D)]; side(c[0], c[1], true); side(c[1], c[2], true); side(c[2], c[3]); side(c[3], c[0], true);
    if (y0 && opt.comercio) { const q0 = F.pt(0, D + 1.5); registraComercio(s0, q0[0], q0[1], -F.s, F.c); }
    if (y0) F.box(0, y0, 0, W * 2 + .5, .26, D * 2 + .5, '#d8cfbf'); F.box(0, h, 0, W * 2 + .8, .4, D * 2 + .8, '#d8cfbf');
    let cup; const own = !opt.flat && !opt.place, near3 = !gfx.low && y0, cw = W * 2 / cells(W * 2), uAt = k => -W + cw * (k + .5);
    if (own && style === 6) {                       // mansarda de pizarra con buhardillas
      const P = (u, y, v) => { const p = F.pt(u, v); return [p[0], y, p[1]]; }, uv = [[0, 0], [1, 0], [1, 1], [0, 1]], Y = h + .2, i = 1.3, T = ['#5b636d', '#4f5862', '#69717a'][(fq() * 3) | 0], ring = [[-W, D], [W, D], [W, -D], [-W, -D]], inn = ring.map(([u, v]) => [u - Math.sign(u) * i, v - Math.sign(v) * i]);
      for (let k = 0; k < 4; k++) { const [a, e, f, g] = [ring[k], ring[(k + 1) % 4], inn[(k + 1) % 4], inn[k]]; leaves.quad(P(a[0], Y, a[1]), P(e[0], Y, e[1]), P(f[0], Y + 3, f[1]), P(g[0], Y + 3, g[1]), uv, T, k % 2 ? [.85, .85, .95, .95] : null); } leaves.quad(P(-W + i, Y + 3, D - i), P(W - i, Y + 3, D - i), P(W - i, Y + 3, -D + i), P(-W + i, Y + 3, -D + i), uv, '#7a7f84');
      for (let k = 0; k < cells(W * 2); k++) { F.box(uAt(k), h + 1.5, D - .5, 1.3, 1.9, 1.3, '#efe9dd'); F.box(uAt(k), h + 1.5, D + .17, .8, 1.3, .06, '#26313a'); F.box(uAt(k), h + 2.5, D - .45, 1.6, .16, 1.6, '#4f5862'); }
    } else if (h < 30 && style !== 2 && style !== 7 && !opt.flat && !(own && (style === 5 || style === 3))) {      // tejado de teja a cuatro aguas
      const rh = Math.min(W, D) * .42, R = Math.max(0, W - D), P = (u, y, v) => { const p = F.pt(u, v); return [p[0], y, p[1]]; }, T = (q() * 4) | 0, Y = h + .2;
      const cu = Math.hypot(D, rh) / 2.2, cv = Math.hypot(W - R, rh) / 2.2, uF = [[-W / 2.2, 0], [W / 2.2, 0], [R / 2.2, cu], [-R / 2.2, cu]], uL = [[-D / 2.2, 0], [D / 2.2, 0], [0, cv], [0, cv]], K = TEJAS[T];
      B.teja.quad(P(-W, Y, D), P(W, Y, D), P(R, Y + rh, 0), P(-R, Y + rh, 0), uF, K); B.teja.quad(P(W, Y, -D), P(-W, Y, -D), P(-R, Y + rh, 0), P(R, Y + rh, 0), uF, K, [.92, .92, .96, .96]); B.teja.quad(P(W, Y, D), P(W, Y, -D), P(R, Y + rh, 0), P(R, Y + rh, 0), uL, K, [.95, .95, 1, 1]); B.teja.quad(P(-W, Y, -D), P(-W, Y, D), P(-R, Y + rh, 0), P(-R, Y + rh, 0), uL, K, [.95, .95, 1, 1]);
      if (q() < .6) F.box(W * .4, h + rh * .7, -D * .4, .9, 1.8, .9, '#c9a184');
    } else { const lo = own && style === 5 ? .4 : 0, s2 = ['#a5583f', '#8f8a80', '#9c6048', '#7f7c76'][c0]; F.box(0, h + lo + .205, 0, W * 2 - .3, .03, D * 2 - .3, s2); if (near3) { const n = Math.floor(W * 2 / 3); for (let k = 1; k < n; k++) F.box(-W + W * 2 * k / n, h + lo + .222, 0, .05, .02, D * 2 - .3, '#6b5a50'); for (let k = 1; k < 5; k++) F.box(0, h + lo + .222, -D + D * 2 * k / 5, W * 2 - .3, .02, .05, '#6b5a50'); } const pz = -D * .2 + 1.53; if (!opt.limpia) { F.box(W * .3, h + 1.25, pz, 1.1, 2.1, .06, '#4b5a52'); F.box(W * .3 + .38, h + 1.2, pz + .05, .06, .16, .06, '#c9ccce'); F.box(W * .3, h + 2.4, pz + .3, 1.6, .08, .7, '#8d8a82'); }
      F.box(0, h + lo + .6, D, W * 2 + .4, .9, .3, '#d6d0c4'); F.box(0, h + lo + .6, -D, W * 2 + .4, .9, .3, '#d6d0c4'); F.box(W, h + lo + .6, 0, .3, .9, D * 2, '#d6d0c4'); F.box(-W, h + lo + .6, 0, .3, .9, D * 2, '#d6d0c4'); if (!opt.limpia) F.box(W * .3, h + 1.5, -D * .2, 3.2, 2.8, 3, '#b9b3a8');
      if (own && !gfx.low) { if (style === 7) { F.cyl(-W * .4, h + 1.3, -D * .3, .8, .8, 1.7, '#9aa0a4', 10); F.box(W * .1, h + 2.6, D * .2, .05, 4, .05, '#6d7276'); for (let k = 0; k < 3; k++) F.box(W * .1, h + 3.4 + k * .45, D * .2, 1.4 - k * .3, .04, .04, '#6d7276'); } else if (style === 2 || style === 3) for (let k = 0; k < 3; k++) F.box(-W * .5 + k * 2.4, h + 1, -D * .35, 1.7, 1.4, 1.7, '#a7abad'); } }
    if (own && style === 5) {                       // templete con cúpula en la esquina
      F.box(0, h + .35, 0, W * 2 + 1.3, .5, D * 2 + 1.3, '#eadfc9'); if (near3) for (let k = 0; k < W; k++) F.ball(-W + 1 + k * 2, h + 1.4, D + .1, .28, .42, .28, '#eadfc9', 6);
      if (fq() < .55) { const s = fq() < .5 ? -1 : 1, R = Math.min(2.7, W * .5), u = s * (W - R), v = D - R; cup = [u, v, R]; const c = ['#8c4a3c', '#5d6b70', '#7f8a62', '#a88a4a'][(fq() * 4) | 0]; F.cyl(u, h + 2.6, v, R, R, 4.4, '#efe5d1', 12); for (let k = 0; k < 6; k++) F.box(u + Math.sin(k * 1.047) * R, h + 2.7, v + Math.cos(k * 1.047) * R, .8, 2.6, .8, '#33404a'); F.cyl(u, h + 4.9, v, R + .35, R + .35, .4, '#e0d4bc', 12); F.dome(u, h + 5, v, R, R * 1.25, c); F.cyl(u, h + 5.6 + R * 1.25, v, .12, .2, 1.6, '#cdb980', 6); }
    }
    // miradores blancos en columna
    if (near3 && !opt.place && (style === 6 || (style === 5 && fq() < .4)) && nf > 3) for (let k = 0; k < cells(W * 2); k++) if ((k + c0) % 2) { const H2 = (nf - 2) * fh, Y = y0 + fh, w = Math.min(cw * .82, 3), t = style === 6 ? '#f4f1ea' : '#e6dac2'; F.box(uAt(k), Y + H2 / 2, D + .42, w, H2, .84, t); for (let j = 0; j < nf - 2; j++) { F.box(uAt(k), Y + j * fh + fh * .6, D + .86, w * .84, fh * .55, .04, '#2c3842'); for (const s of [-1, 1]) F.box(uAt(k) + s * w * .16, Y + j * fh + fh * .6, D + .88, .07, fh * .55, .05, t); F.box(uAt(k), Y + j * fh + .1, D + .5, w + .22, .16, 1, t); } F.box(uAt(k), Y + H2 + .1, D + .46, w + .3, .25, 1.05, t); }
    // toldos de las terrazas
    if (near3 && !opt.place && style === 7) for (let j = 0; j < nf; j++) for (let k = 0; k < cells(W * 2); k++) if ((k + c0) % 2) { const Y = y0 + j * fh; F.box(uAt(k), Y + .1, D + .45, cw * .94, .16, .95, '#cfc9bd'); F.box(uAt(k), Y + .62, D + .9, cw * .94, .9, .06, (j + k) % 3 ? '#b8b2a5' : '#9c5a40'); if (fq() < .6) { const g = new THREE.BoxGeometry(cw * .9, .05, 1.25); g.rotateX(.55); g.translate(uAt(k), Y + fh * .82, D + .55); F.add(props, g, fq() < .8 ? '#2f6b45' : '#a5713a'); } }
    if (near3 && [0, 1, 4, 8].includes(style)) for (let j = 0; j < nf - 1; j++) for (let k = 0; k < cells(W * 2); k++) { if (style !== 0 || j) { if ((k + j * (style === 8 ? 1 : 0)) % 2) continue; } const y = y0 + j * fh + fh * .11, w = style === 0 && !j ? cw : Math.min(cw * .62, 2.3); F.box(uAt(k), y, D + .36, w, .12, .72, '#cfc6b4'); F.box(uAt(k), y + .9, D + .7, w, .06, .05, '#1f2022'); for (let n = 0; n <= 6; n++) F.box(uAt(k) - w / 2 + w * n / 6, y + .47, D + .7, .035, .85, .035, '#1f2022'); if (style === 8 && fq() < .35) F.ball(uAt(k) + (fq() - .5) * w * .6, y + .35, D + .5, .24, .28, .2, fq() < .7 ? '#4f7a3a' : '#b8434f', 5, leaves); }
    if (y0 && !opt.place && q() < .5) { const g = new THREE.BoxGeometry(4, .08, 1.3); g.rotateX(.36); g.translate((q() - .5) * W, 3.4, D + .7); F.add(props, g, ['#8c2f2f', '#2f5d50', '#b98a3a', '#33507a'][(q() * 4) | 0]); }
    const S2 = (u0_, v0_, u1, v1, du, dv) => { const P = (u, v) => { const p = F.pt(u, v); return [p[0], .055, p[1]]; }; shade.quad(P(u1, v1), P(u0_, v0_), P(u0_ + du - dv * .0, v0_ + dv), P(u1 + du, v1 + dv), [[.5, .5], [.5, .5], [1, .5], [1, .5]], '#ffffff'); };
    S2(-W, D, W, D, 0, 2.2); S2(W, D, W, -D, 2.2, 0); S2(-W, -D, -W, D, -2.2, 0);
    F.solid(0, 0, W * 2, D * 2, h); const hecho = solids[solids.length - 1]; hecho.opaco = h;
    hecho.techo = own && style === 6 ? { t: 'mansarda' } : h < 30 && style !== 2 && style !== 7 && !opt.flat && !(own && (style === 5 || style === 3)) ? { t: 'aguas' } : { t: 'plano', cup, limpia: opt.limpia, lo: own && style === 5 ? .4 : 0 }; return F;
  };
  const door = (F, v, sp, noCanopy) => {   // portal de un local
    F.box(0, 1.75, v + .1, 4.2, 3.5, .3, '#3a3734'); if (!noCanopy) { F.box(0, 4.05, v + 1, 9, .3, 2.2, '#2f2d2c'); F.box(0, 4.05, v + 2.12, 9, .32, .06, sp.color); }
    for (const s of [-1, 1]) { F.box(s * .92, 1.65, v + .3, 1.75, 2.9, .08, '#33434c'); F.box(s * .15, 1.5, v + .38, .06, .9, .06, '#c9c4b8'); F.cyl(s * 3, .5, v + 1, .45, .55, .8, '#a65f3e', 10); F.ball(s * 3, 1.3, v + 1, .6, .6, .6, '#4d7436', 8, leaves); }
    const p = F.pt(0, v + 1.8), n = [-F.s, F.c]; places.push(Object.assign({}, sp, { x: p[0], z: p[1], nx: n[0], nz: n[1] })); if (!noCanopy) F.sign(sp.name, sp.color, 0, 5.4, v + .45, 11);
    const L = F.pt(0, v + 4); portales.push(L);
  };

  // para monumentos con modelo propio en otro archivo: conserva choques, reservas y azar de la pieza, pero no lo que dibujaba
  const sinDibujo = f => { const L = [...new Set([...Object.values(B), ...facades])].filter(b => b && b.p), n = L.map(b => [b.p.length, b.n.length, b.c.length, b.u.length]); const ns = solids.length; f(); for (const s of solids.slice(ns)) if (s.techo) s.techo = { t: 'liso' }; L.forEach((b, i) => { [b.p.length, b.n.length, b.c.length, b.u.length] = n[i]; }); };
  // lo que se levanta dentro de f está en coordenadas del plano: al acabar se lleva a su sitio y crece entero, con choques, puertas y luces
  const enPlano = f => {
    const L = [...new Set([...Object.values(B), ...facades])].filter(b => b && b.p), n = L.map(b => b.p.length), nc = city.children.length, ns = solids.length, np = places.length, nl = lampSpots.length, no = portales.length; f();
    L.forEach((b, i) => { for (let k = n[i]; k < b.p.length; k += 3) { b.p[k] = enX(b.p[k]); b.p[k + 1] *= ESC; b.p[k + 2] = enZ(b.p[k + 2]); } });
    const A = new THREE.Matrix4().makeScale(ESC, ESC, ESC).setPosition(enX(0), 0, enZ(0)), hechas = new Set(), crece = o => { o.updateMatrix(); const quieta = o.matrix.equals(new THREE.Matrix4()); if (!quieta || o.isPoints) { if (o.matrixAutoUpdate) { o.position.applyMatrix4(A); o.scale.multiplyScalar(ESC); } else o.matrix.premultiply(A); return; } if (o.geometry && !hechas.has(o.geometry)) { hechas.add(o.geometry); o.geometry.applyMatrix4(A); o.geometry.computeBoundingSphere(); } for (const c of o.children) crece(c); };
    for (const o of city.children.slice(nc)) o.matrixAutoUpdate || !o.isGroup || o.children.every(c => !c.matrixAutoUpdate) ? crece(o) : o.matrix.premultiply(A);
    for (const o of solids.slice(ns)) { o.x0 = enX(o.x0); o.x1 = enX(o.x1); o.z0 = enZ(o.z0); o.z1 = enZ(o.z1); if (o.h) o.h *= ESC; if (o.opaco) o.opaco *= ESC; if (o.techo) o.techo.k = ESC; if (o.r) o.r = { ...o.r, cx: enX(o.r.cx), cz: enZ(o.r.cz), hw: o.r.hw * ESC, hd: o.r.hd * ESC }; }
    for (const p of places.slice(np)) { p.x = enX(p.x); p.z = enZ(p.z); } for (const l of [lampSpots.slice(nl), portales.slice(no)]) for (const p of l) { p[0] = enX(p[0]); p[1] = enZ(p[1]); }
  };
  enPlano(() => buildLandmarks({ frame, building, door, tree, bench, disc, flatQuad, B, q, r, facades, sinDibujo }));
  buildParque({ frame, tree, disc, flatQuad, B, q });

  // locales
  for (const sp of SHOPS) {
    const [a, b] = sp.at.split(' '), e = edgeBy(a, b), hw = sp.drive ? 13 : 9.5, hd = 7, f = sp.f;
    const t = e.len * (e.a.id === a ? f : 1 - f), sd = sp.side, p = edgePt(e, t, sd * (e.hw + e.ac + .2 + hd)), o = { cx: p.x, cz: p.z, hw, hd, c: -e.dx * sd, s: -e.dz * sd, id: sp.id };
    placed.push(o);
    if (sp.drive) {
      const F = frame(o.cx, o.cz, Math.atan2(o.s, o.c)), back = F.pt(0, -4); building({ cx: back[0], cz: back[1], hw, hd: 3.2, c: o.c, s: o.s }, 8, { style: 3, tint: '#dcd6ca', noShop: true, flat: true, place: true });
      F.box(0, 5.2, 4, 18, .5, 9, '#c0632a'); for (const s of [-8.4, 8.4]) { F.cyl(s, 2.6, 8, .22, .22, 5.2, '#8b8f93', 10); F.solid(s, 8, .6, .6, 5); } for (let k = 0; k < 4; k++) F.cyl(-10.5, .3 + k * .3, 1, .45, .45, .28, '#1d1d1f', 12); F.sign(sp.name, sp.color, 0, 6.3, 8.7, 12);
      const c = F.pt(0, 5), m = F.pt(6, .8); places.push(Object.assign({}, sp, { x: c[0], z: c[1], nx: -F.s, nz: F.c, mx: m[0], mz: m[1], ma: Math.atan2(-F.s, F.c) }));
    } else door(building(o, sp.id === 'hospital' ? 18 : 13, { style: { casa: 1, armas: 1, coches: 3, hospital: 3, poli: 1 }[sp.id] || 4, place: true, tint: '#efe3cb' }), hd, sp); if (sp.portal) places.pop();      // edificio de viviendas corriente: solo el portal
  }
  const levanta = (o, f) => { if (!despejado(o)) return f(); const n = solids.length; sinDibujo(f); solids.length = n; };
  // viviendas alineadas a cada calle, sin pisar calzadas, plazas ni monumentos
  const free = o => !roadBoxes.some(k => obbHit(o, k)) && !reserved.some(k => obbHit(o, k, .5)) && !placed.some(k => obbHit(o, k, -.05)) && !rbs.some(n => obbHit(o, obb(n.x, n.z, n.rb + 2.5, n.rb + 2.5, .785)) && Math.hypot(o.cx - n.x, o.cz - n.z) < n.rb + 3 + Math.hypot(o.hw, o.hd)) && [[1, 1], [1, -1], [-1, 1], [-1, -1]].every(([a, b]) => landDist(CITY, o.cx + a * o.hw * o.c - b * o.hd * o.s, o.cz + a * o.hw * o.s + b * o.hd * o.c) < -7);
  const tall = (x, z) => { const e = nearestEdge(x, z).e.name; return e === 'Gran Vía' ? 32 + r() * 16 : e.includes('Castellana') ? 34 + r() * 26 : /Alcalá|Prado|Recoletos|Princesa|Goya|Serrano|Génova/.test(e) ? 23 + r() * 10 : 16 + r() * 9; };
  for (const e of EDGES) if (!e.quiet) for (const sd of [1, -1]) {
    let t = 2; while (t < e.len - 4) {
      let ok = false; for (const w of [23, 18, 13, 9]) {
        const W = w * (.9 + r() * .2) / 2, hd = 7.5 + r() * 2.5, p = edgePt(e, t + W, sd * (e.hw + e.ac + .2 + hd)), o = { cx: p.x, cz: p.z, hw: W, hd, c: -e.dx * sd, s: -e.dz * sd };
        if (t + W * 2 > e.len - 2 || !free(o)) continue; placed.push(o); levanta(o, () => building(o, tall(p.x, p.z), { calle: e.name, comercio: !despejado(o) })); t += W * 2 + .02; ok = true; break;
      } if (!ok) t += 2.5;
    }
  }
  // interior de las manzanas
  for (const w of [13, 9]) for (let x = CITY.x - CITY.hw + 24; x < CITY.x + CITY.hw; x += w * 1.5) for (let z = CITY.z - CITY.hd + 18; z < CITY.z + CITY.hd; z += w * 1.5) { const o = obb(x, z, w, w, 0); if (nearestEdge(x, z).d < 68 && free(o)) { placed.push(o); levanta(o, () => building(o, 13 + r() * 9, { noShop: true })); } }
  // bocas de metro
  for (const m of METRO) { const F = frame(m.x, m.z, -(m.a || 0)); F.box(0, .03, 0, 2.6, .06, 3.6, '#0b0c0e'); for (const s of [-1, 1]) { F.box(s * 1.35, .22, 0, .2, .44, 3.8, '#b9b4a8'); F.box(s * 1.35, 1.08, 0, .07, .07, 3.8, '#c9ccce'); F.box(s * 1.35, .78, 0, .04, .04, 3.8, '#8d9196'); for (let k = -3; k < 4; k++) F.box(s * 1.35, .76, k * .6, .05, .66, .05, '#7d8287'); } F.box(0, .5, -1.8, 2.9, 1, .2, '#b9b4a8'); F.box(0, 1.03, -1.8, 3, .08, .3, '#8a867c');
    // peldaños que se oscurecen hacia abajo, con la banda amarilla en el primero
    ['#b5b1a6', '#9b978d', '#827f77', '#6a6761', '#53514d', '#3d3c39', '#292826', '#191918'].forEach((c, k) => { const z = 1.7 - k * .43; F.box(0, .075, z, 2.46 - k * .07, .03, .3, c); F.box(0, .08, z + .17, 2.46 - k * .07, .03, .05, k ? '#0b0c0e' : '#e0b83a'); });
    const sol = m.name === 'Sol'; if (!sol) { F.cyl(1.35, 1.9, 1.95, .06, .08, 3.8, '#2c2f33', 8); F.cyl(-1.35, 1.9, -1.85, .06, .06, 3.8, '#2c2f33', 8); F.cyl(1.35, 1.9, -1.85, .06, .06, 3.8, '#2c2f33', 8); } const p = F.pt(0, sol ? 3.02 : -1.7), p2 = F.pt(0, sol ? 2.9 : -2),      // en Sol cuelga del marco de la cubierta
      a = m.a || 0; addSign('METRO · ' + m.name, '#ff4fa3', p[0], sol ? 3.03 : 3.5, p[1], sol ? 2.6 : 3.6, a); if (!sol) addSign('METRO · ' + m.name, '#ff4fa3', p2[0], 3.5, p2[1], 3.6, a + Math.PI); }
  // sierra al fondo
  for (let i = 0; i < 26; i++) { const g = new THREE.IcosahedronGeometry(1, 1), h = 26 + q() * 44; g.scale(80 + q() * 50, h, 50); g.translate(-1200 + i * 88, -6, -960 - q() * 60); leaves.add(smooth(g, 60), ['#6b7f86', '#7b8c90', '#5f7078'][i % 3]); }
  buildOutskirts({ asphalt, grass, sand, marks, props, leaves, wood, walk }, { tree, addSign, addSolid });
  enPlano(() => construyeConservatorio({ frame: (x, z, a) => Object.assign(frame(x, z, a), { ultimo: () => solids[solids.length - 1] }), door, tree, bench, flatQuad, walk, farola, props }));

  const flat = (map, o) => new THREE.MeshLambertMaterial(Object.assign({ map, vertexColors: true }, o));
  construyeCalzada(B);
  for (const [b, m] of [[grass, flat(groundTex('#5f7f3c', .35, .7))], [sand, flat(groundTex('#dcc59a', .13, .22))]]) { const g = b.chunks(m, false, 5, gfx.low ? 0 : 280); g.name = 'terreno'; city.add(g); }      // después de lo que tienen encima: menos píxeles pintados dos veces
  city.add(marks.chunks(flat(null, { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })));
  city.add(props.chunks(flat(null), true, 0, gfx.low ? 0 : 48), wood.mesh(flat(null), true), leaves.chunks(flat(null, { side: THREE.DoubleSide }), true), shops.chunks(shopMat(), true));
  facades.forEach((b, i) => { const m = b.chunks(facadeMat(i, 11 + i * 7), true, 0); if (i === 0) ponWindowMat(m.material); city.add(m); });
  city.add(B.teja.chunks(flat(tejaTex(), { side: THREE.DoubleSide }), true));
  city.add(shade.chunks(new THREE.MeshBasicMaterial({ color: 0, map: radialTex, transparent: true, opacity: .5, depthWrite: false }), false, 1));
  // agua
  const waterMat = std({ color: lin('#1d6f86'), roughness: .2, metalness: .25, normalMap: waterNormal, normalScale: new THREE.Vector2(.55, .55), transparent: true, opacity: .93 }, 1.1);
  const sheet = (w, d, x, y, z) => { const g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / 12.7, uv.getY(i) * d / 12.7); const m = new THREE.Mesh(g, waterMat); m.position.set(x, y, z); m.userData.fijo = 'abs'; city.add(m); };
  sheet(3800, 3200, -70, -.45, 0);
}

export { BARRIOS, BRIDGES, EDGES, FACE, LAKE, LANDS, MARKS_, METRO, NODES, PIER, WORLD, andaPor, barrioAt, buildCity, carriles, curbAt, edgeBy, edgePt, ejeCarril, explanadas, findRoute, inCity, inRect, isWater, landDist, nearestEdge, obb };
