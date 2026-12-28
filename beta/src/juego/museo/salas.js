/* Obra arquitectónica de Planta Noble del Museo del Prado (11 salas):
   paredes con huecos, techos con claraboya/cúpula, lotes por sala y visibilidad (veSalasM). */
import { Batch } from '../../motor/gfx.js';
import { SAL_M, altoPuertaM, salaDeM } from './plano.js';
import { creaMaterialesMuseo } from './mat.js';
import { montaCuadros } from './cuadros.js';
import { materialesNobles } from './mat_a.js';
import { ponRecorteM } from './noble_vista.js';
import { rotulosNobles } from './noble_muebles.js';
import { amueblaGaleria } from './noble_galeria.js';
import { techoNoble } from './noble_techos.js';
import { amueblaRotonda, sueloRotonda } from './noble_rotonda.js';
import { amueblaEscultura } from './noble_escultura.js';
import { amueblaMeninas } from './muebles.js';
import { amueblaZonaB } from './alas.js';

const OBM = { mats: {}, focos: [], lotes: {}, grupos: {}, raiz: null };
OBM.grupo = id => { if (!OBM.grupos[id]) { OBM.grupos[id] = new THREE.Group(); OBM.raiz.add(OBM.grupos[id]); } return OBM.grupos[id]; };
OBM.lote = (id, k) => { const l = OBM.lotes[id] || (OBM.lotes[id] = {}); return l[k] || (l[k] = new Batch()); };

function paredesSala(s) {
  const B = OBM.lote(s.id, s.pared), G = .15, y0 = s.y, y1 = s.y + s.alto, largo = 2.0;
  for (const [eje, c, u0, u1, d] of [
    ['z', s.z0 + G, s.x0 + G, s.x1 - G, 1],
    ['z', s.z1 - G, s.x1 - G, s.x0 + G, -1],
    ['x', s.x0 + G, s.z1 - G, s.z0 + G, -1],
    ['x', s.x1 - G, s.z0 + G, s.z1 - G, 1],
  ]) {
    const pto = (u, y) => eje === 'z' ? [u, y, c] : [c, y, u];
    const tramo = (a, b, ya, yb) => {
      if (Math.abs(b - a) < .02 || yb - ya < .02) return;
      const v = y => (y - y0) / s.alto, k = y => y - y0 < .1 ? .76 : y1 - y < .1 ? .85 : 1;
      B.quad(pto(a, ya), pto(b, ya), pto(b, yb), pto(a, yb),
        [[a * d / largo, v(ya)], [b * d / largo, v(ya)], [b * d / largo, v(yb)], [a * d / largo, v(yb)]],
        '#ffffff', [k(ya), k(ya), k(yb), k(yb)]);
    };
    const h = s.px
      .filter(p => p.eje === eje && Math.abs((eje === 'z' ? p.z : p.x) - c) < .35)
      .map(p => { const m = eje === 'z' ? p.x : p.z; return { a: m - d * p.w / 2, b: m + d * p.w / 2, y0: s.y, y1: s.y + altoPuertaM(p) }; })
      .sort((p, q) => d * (p.a - q.a));
    let u = u0;
    for (const q of h) { tramo(u, q.a, y0, y1); tramo(q.a, q.b, q.y1, y1); u = q.b; }
    tramo(u, u1, y0, y1);
  }
}

function techoSalaGenerica(s) {
  const n = s.id, T = OBM.lote(n, 'mu_techo'), L = OBM.lote(n, 'luz'), P = OBM.lote(n, 'liso'), y1 = s.alto;
  const cx = (s.x0 + s.x1) / 2, cz = (s.z0 + s.z1) / 2, w = s.x1 - s.x0, d = s.z1 - s.z0;
  const colT = n === 'negras' ? '#2c2c2e' : n === 'almacen' ? '#686e72' : '#ddd5c4';
  T.quad([s.x0, y1, s.z1], [s.x0, y1, s.z0], [s.x1, y1, s.z0], [s.x1, y1, s.z1], [[0, 0], [0, 3], [3, 3], [3, 0]], colT);
  const esTec = n === 'restauracion' || n === 'almacen', tono = esTec ? '#e2f2ff' : n === 'negras' ? '#ffd9a8' : '#fff1d4';
  const inten = n === 'negras' ? 7 : esTec ? 13 : 14;
  for (const [fx, fz] of w > 11 ? [[cx - 3.2, cz], [cx + 3.2, cz]] : [[cx, cz]]) {
    P.box(fx, y1 - .05, fz, 1.4, .1, .5, '#6a6e72');
    L.box(fx, y1 - .11, fz, 1.25, .04, .38, tono);
    OBM.focos.push({ x: fx, y: y1 - .35, z: fz, c: tono, i: inten, al: Math.max(w, d) * .85 });
  }
}

/* Detalle menudo: los triángulos con todos los lados cortos (hojas, tachuelas, rosetas, perlas) van a una malla aparte
   que solo se pinta en la sala en la que estás o junto a su puerta. De lejos no miden ni un píxel. */
const MENUDO_M = .17;
function separaMenudo(l) {
  for (const k of Object.keys(l)) {
    if (k === 'luz' || k.endsWith('_fino') || k.startsWith('h_') || !l[k].p.length) continue;
    const a = l[k], P3 = a.p, n = P3.length / 9, corto = new Uint8Array(n), M2 = MENUDO_M * MENUDO_M;
    let c = 0;
    for (let t = 0, i = 0; t < n; t++, i += 9) {
      const ax = P3[i], ay = P3[i + 1], az = P3[i + 2], bx = P3[i + 3] - ax, by = P3[i + 4] - ay, bz = P3[i + 5] - az, cx = P3[i + 6] - ax, cy = P3[i + 7] - ay, cz = P3[i + 8] - az;
      if (bx * bx + by * by + bz * bz < M2 && cx * cx + cy * cy + cz * cz < M2 && (bx - cx) ** 2 + (by - cy) ** 2 + (bz - cz) ** 2 < M2) { corto[t] = 1; c++; }
    }
    if (c < 400) continue;      // no compensa un dibujo más
    const f = l[k + '_fino'] || (l[k + '_fino'] = new Batch()), q = new Batch();
    for (const [de, paso] of [['p', 9], ['n', 9], ['c', 9], ['u', 6]]) {
      const A = a[de], F = f[de], Q = q[de];
      for (let t = 0, i = 0; t < n; t++) { const D = corto[t] ? F : Q; for (const e = i + paso; i < e; i++) D.push(A[i]); }
    }
    l[k] = q;
  }
}

function* cierraObraM(g) {
  for (const id in OBM.lotes) { yield; separaMenudo(OBM.lotes[id]); }
  for (const id in OBM.lotes) {
    yield;
    for (const k in OBM.lotes[id]) {
      const mat = OBM.mats[k] || OBM.mats[k.replace(/_fino$/, '')];
      if (!mat) throw new Error('falta el material ' + k + ' (' + id + ')');
      if (!OBM.lotes[id][k].p.length) continue;
      const m = new THREE.Mesh(OBM.lotes[id][k].geo(), mat);
      m.matrixAutoUpdate = false;
      m.userData.fino = k.endsWith('_fino');
      OBM.grupo(id).add(m);
    }
  }
  OBM.lotes = {};
  g.traverse(o => { o.castShadow = o.receiveShadow = false; });
}

function veSalasM(x, z) {
  const s = salaDeM(x, z); if (!s) return;
  const ve = new Set([s]), cola = [[s, 0]];
  for (let i = 0; i < cola.length; i++) {
    const [q, n] = cola[i]; if (n > 2) continue;
    for (const p of q.px) if (p.k > .01) {
      const o = p.a === q ? p.b : p.a;
      if (!ve.has(o)) { ve.add(o); cola.push([o, n + 1]); }
    }
  }
  for (const q of SAL_M) if (OBM.grupos[q.id]) OBM.grupos[q.id].visible = ve.has(q);
}

/* Se levanta a pasos (generador): mientras te acercas a pie va un paso cada pocos fotogramas, y al entrar se acaba lo que falte. */
function* levantaMuseo(g, creaKitFn) {
  OBM.raiz = g; OBM.focos.length = 0; OBM.lotes = {}; OBM.grupos = {};
  ponRecorteM(OBM);
  yield; creaMaterialesMuseo(OBM.mats);
  yield; materialesNobles(OBM.mats);
  for (const s of SAL_M) {
    yield;
    paredesSala(s);
    if (s.id === 'rotonda') sueloRotonda(s, OBM);
    else OBM.lote(s.id, s.suelo).floor(s.x0, s.x1, s.z0, s.z1, s.y, 2.2);
    if (!techoNoble(s, OBM)) techoSalaGenerica(s);
  }
  const K = creaKitFn(OBM);
  rotulosNobles(K);
  yield; amueblaGaleria(K, OBM.focos);
  yield; amueblaMeninas(K);
  yield; amueblaRotonda(K, OBM.focos);
  yield; amueblaEscultura(K);
  yield* amueblaZonaB(K, OBM.focos);
  yield; montaCuadros(K);
  yield* cierraObraM(g);
  return OBM;
}

export { OBM, levantaMuseo, veSalasM };
