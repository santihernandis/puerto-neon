/* Obra arquitectónica de Planta Noble del Museo del Prado (11 salas):
   paredes con huecos, techos con claraboya/cúpula, lotes por sala y visibilidad (veSalasM). */
import { Batch } from '../../motor/gfx.js';
import { SAL_M, altoPuertaM, salaDeM } from './plano.js';
import { creaMaterialesMuseo } from './mat.js';
import { montaCuadros } from './cuadros.js';
import { amueblaGaleria, amueblaMeninas } from './muebles.js';
import { amueblaAlas } from './muebles_alas.js';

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

function techoGaleria(s) {
  const n = s.id, T = OBM.lote(n, 'mu_techo'), C = OBM.lote(n, 'mu_claraboya'), M = OBM.lote(n, 'mu_marmol'), O = OBM.lote(n, 'mu_oro');
  const y1 = s.alto, yImp = 6.2, uv = [[0, 0], [1, 0], [1, 1], [0, 1]];
  T.quad([-5, yImp, 14], [-5, yImp, -14], [-2.6, y1 - .2, -14], [-2.6, y1 - .2, 14], [[0, 0], [8, 0], [8, 1], [0, 1]], '#e4dccb');
  T.quad([2.6, y1 - .2, 14], [2.6, y1 - .2, -14], [5, yImp, -14], [5, yImp, 14], [[0, 0], [8, 0], [8, 1], [0, 1]], '#e4dccb');
  T.quad([-2.6, y1 - .2, -10.5], [-2.6, y1 - .2, -14], [2.6, y1 - .2, -14], [2.6, y1 - .2, -10.5], uv, '#dfd6c3');
  T.quad([-2.6, y1 - .2, 14], [-2.6, y1 - .2, 10.5], [2.6, y1 - .2, 10.5], [2.6, y1 - .2, 14], uv, '#dfd6c3');
  C.quad([-2.6, y1 - .16, 10.5], [-2.6, y1 - .16, -10.5], [2.6, y1 - .16, -10.5], [2.6, y1 - .16, 10.5], [[0, 0], [0, 4], [1, 4], [1, 0]], '#ffffff');
  for (const sx of [-1, 1]) { M.box(sx * 4.78, yImp, 0, .36, .34, 27.7, '#e6dfd0'); O.box(sx * 4.62, yImp - .14, 0, .06, .07, 27.7, '#c7a048'); M.box(sx * 2.6, y1 - .24, 0, .24, .22, 21.4, '#d8d0bf'); }
  for (const z of [-10.5, -5.25, 0, 5.25, 10.5]) {
    M.box(0, y1 - .26, z, 5.4, .26, .32, '#ddd5c4');
    for (const sx of [-1, 1]) { const q = new THREE.BoxGeometry(2.75, .24, .3); q.rotateZ(sx * -.52); q.translate(sx * 3.8, (yImp + y1 - .2) / 2 - .06, z); M.add(q, '#dfd7c6'); }
  }
  for (const z of [-10, -4, 2, 8, 12]) { OBM.focos.push({ x: 0, y: 6.8, z, c: '#fff3dc', i: 14, al: 11 }); if (z < 11) OBM.focos.push({ x: 0, y: 7.1, z, i: 7, dia: true, al: 12 }); }
}

function techoMeninas(s) {
  const n = s.id, T = OBM.lote(n, 'mu_techo'), C = OBM.lote(n, 'mu_claraboya'), M = OBM.lote(n, 'mu_marmol'), O = OBM.lote(n, 'mu_oro');
  const y1 = s.alto, cx = 11;
  T.quad([5, y1, 8], [5, y1, -8], [8.5, y1, -8], [8.5, y1, 8], [[0, 0], [0, 4], [1, 4], [1, 0]], '#ded6c4');
  T.quad([13.5, y1, 8], [13.5, y1, -8], [17, y1, -8], [17, y1, 8], [[0, 0], [0, 4], [1, 4], [1, 0]], '#ded6c4');
  T.quad([8.5, y1, -3.5], [8.5, y1, -8], [13.5, y1, -8], [13.5, y1, -3.5], [[0, 0], [0, 1], [2, 1], [2, 0]], '#ded6c4');
  T.quad([8.5, y1, 8], [8.5, y1, 3.5], [13.5, y1, 3.5], [13.5, y1, 8], [[0, 0], [0, 1], [2, 1], [2, 0]], '#ded6c4');
  C.quad([8.5, y1 + .15, 3.5], [8.5, y1 + .15, -3.5], [13.5, y1 + .15, -3.5], [13.5, y1 + .15, 3.5], [[0, 0], [0, 1.5], [1, 1.5], [1, 0]], '#ffffff');
  for (const x of [8.5, 13.5]) M.box(x, y1 - .1, 0, .28, .3, 7.3, '#ddd4c2');
  for (const z of [-3.5, 3.5]) M.box(cx, y1 - .1, z, 5.3, .3, .28, '#ddd4c2');
  for (const z of [-7.78, 7.78]) { M.box(cx, y1 - .25, z, 11.7, .34, .34, '#e5ddcc'); O.box(cx, y1 - .4, z, 11.7, .06, .38, '#c7a048'); }
  for (const x of [5.22, 16.78]) { M.box(x, y1 - .25, 0, .34, .34, 15.7, '#e5ddcc'); O.box(x, y1 - .4, 0, .38, .06, 15.7, '#c7a048'); }
  OBM.focos.push({ x: 11, y: 6.4, z: 0, c: '#fff2d8', i: 16, al: 12 }, { x: 11, y: 6.8, z: 0, i: 7, dia: true, al: 12 }, { x: 14.5, y: 5.8, z: 0, c: '#ffefd0', i: 14, al: 10 });
}

function techoSalaGenerica(s) {
  const n = s.id, T = OBM.lote(n, 'mu_techo'), L = OBM.lote(n, 'luz'), P = OBM.lote(n, 'liso'), y1 = s.alto;
  const cx = (s.x0 + s.x1) / 2, cz = (s.z0 + s.z1) / 2, w = s.x1 - s.x0, d = s.z1 - s.z0;
  const colT = n === 'negras' ? '#2c2c2e' : n === 'almacen' ? '#686e72' : '#ddd5c4';
  T.quad([s.x0, y1, s.z1], [s.x0, y1, s.z0], [s.x1, y1, s.z0], [s.x1, y1, s.z1], [[0, 0], [0, 3], [3, 3], [3, 0]], colT);
  if (n === 'rotonda') {
    OBM.lote(n, 'mu_claraboya').quad([cx - 3, y1 - .06, cz + 3], [cx - 3, y1 - .06, cz - 3], [cx + 3, y1 - .06, cz - 3], [cx + 3, y1 - .06, cz + 3], [[0, 0], [0, 1], [1, 1], [1, 0]], '#ffffff');
    OBM.focos.push({ x: cx, y: y1 - .7, z: cz, c: '#fff3dc', i: 18, al: 12 }, { x: cx, y: y1 - .4, z: cz, i: 9, dia: true, al: 13 });
    return;
  }
  const esTec = n === 'restauracion' || n === 'almacen', tono = esTec ? '#e2f2ff' : n === 'negras' ? '#ffd9a8' : '#fff1d4';
  const inten = n === 'negras' ? 7 : esTec ? 13 : 14;
  for (const [fx, fz] of w > 11 ? [[cx - 3.2, cz], [cx + 3.2, cz]] : [[cx, cz]]) {
    P.box(fx, y1 - .05, fz, 1.4, .1, .5, '#6a6e72');
    L.box(fx, y1 - .11, fz, 1.25, .04, .38, tono);
    OBM.focos.push({ x: fx, y: y1 - .35, z: fz, c: tono, i: inten, al: Math.max(w, d) * .85 });
  }
}

function cierraObraM(g) {
  for (const id in OBM.lotes) {
    for (const k in OBM.lotes[id]) {
      if (!OBM.mats[k]) throw new Error('falta el material ' + k + ' (' + id + ')');
      if (!OBM.lotes[id][k].p.length) continue;
      const m = new THREE.Mesh(OBM.lotes[id][k].geo(), OBM.mats[k]);
      m.matrixAutoUpdate = false;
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

function levantaMuseo(g, creaKitFn) {
  OBM.raiz = g; OBM.focos.length = 0; OBM.lotes = {}; OBM.grupos = {};
  creaMaterialesMuseo(OBM.mats);
  for (const s of SAL_M) {
    paredesSala(s);
    OBM.lote(s.id, s.suelo).floor(s.x0, s.x1, s.z0, s.z1, s.y, 2.2);
    if (s.id === 'galeria') techoGaleria(s);
    else if (s.id === 'meninas') techoMeninas(s);
    else techoSalaGenerica(s);
  }
  const K = creaKitFn(OBM);
  amueblaGaleria(K, OBM.focos);
  amueblaMeninas(K);
  amueblaAlas(K, OBM.focos);
  montaCuadros(K);
  cierraObraM(g);
  return OBM;
}

export { OBM, levantaMuseo, veSalasM };
