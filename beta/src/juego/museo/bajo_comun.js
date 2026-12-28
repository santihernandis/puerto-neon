/* Herramientas de la zona C: piezas en el marco de cada mueble, tubos y lofts, revestimientos que respetan las puertas,
   suelos, techos y la luz de cada sala. BJ guarda lo que se puede usar o se mueve, para bajo_usos.js. */
import { gfx } from '../../motor/gfx.js';
import { SAL_S, altoPuertaS } from './sotano_plano.js';

const BJ = { usos: [], vivos: [] };
const bjSeg = n => gfx.low ? Math.max(5, Math.round(n * .6)) : n;
const bjSala = id => SAL_S.find(s => s.id === id);
const Y_ = new THREE.Vector3(0, 1, 0);

/* moldes: cada primitiva se calcula una sola vez y luego solo se coloca con una matriz */
const bjMoldes = new Map(), bjM = new THREE.Matrix4(), bjMB = new THREE.Matrix4(), bjV = new THREE.Vector3(), bjE = new THREE.Vector3(1, 1, 1), bjQ = new THREE.Quaternion(), bjQ2 = new THREE.Quaternion(), bjX = new THREE.Vector3(1, 0, 0), bjZ = new THREE.Vector3(0, 0, 1);
// los moldes conservan su índice: así el lote transforma al copiar y no toca el molde
function bjMolde(clave, f) { let q = bjMoldes.get(clave); if (!q) { q = f(); bjMoldes.set(clave, q); } return q; }

function bjSinSuelo() {
  const q = new THREE.BoxGeometry(1, 1, 1), I = [...q.index.array]; I.splice(18, 6); q.setIndex(I); q.type = 'BufferGeometry'; return q;      // caras: +x, -x, +y, -y, +z, -z
}
function bjRelieve(solo) {
  const c = [[[-.5, -.5, .5], [.5, -.5, .5], [.5, .5, .5], [-.5, .5, .5]], [[-.5, .5, .5], [.5, .5, .5], [.5, .5, -.5], [-.5, .5, -.5]], [[.5, -.5, .5], [.5, -.5, -.5], [.5, .5, -.5], [.5, .5, .5]]].slice(0, solo ? 1 : 3);
  const P = [], N = [], U = [], I = [], n = [[0, 0, 1], [0, 1, 0], [1, 0, 0]];
  c.forEach((q, i) => { q.forEach((v, k) => { P.push(...v); N.push(...n[i]); U.push(k === 1 || k === 2 ? 1 : 0, k > 1 ? 1 : 0); }); I.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); });
  const g = new THREE.BufferGeometry(); for (const [a, d, s] of [['position', P, 3], ['normal', N, 3], ['uv', U, 2]]) g.setAttribute(a, new THREE.Float32BufferAttribute(d, s)); g.setIndex(I); return g;
}

/* marco de un mueble anclado en (x, z) y girado «a»: u hacia su derecha, f hacia su frente, y desde el suelo */
function bjEn(K, x, z, a = 0) {
  const id = K.sala(x, z).id, s = Math.sin(a), c = Math.cos(a), L = k => K.OB.lote(id, k || 'liso');
  const p = (u, f) => [x + u * c + f * s, z - u * s + f * c];
  const marco = new THREE.Matrix4().makeRotationY(a).setPosition(x, 0, z);
  // los redondos, con las caras justas; en las dos salas de piezas menudas, que son cientos, todavía menos
  const fina = id === 's_egipto' || id === 's_delfin', N = n => Math.max(4, Math.round(bjSeg(n) * (fina ? (gfx.low ? .5 : .6) : .75)));
  // coloca un molde: posición, escala y giro en el marco del mueble
  const pon = (q, col, k, u, y, f, sx, sy, sz, giro) => {
    const g = S.lupa; if (g) { u = g[0] + (u - g[0]) * g[3]; y = g[1] + (y - g[1]) * g[3]; f = g[2] + (f - g[2]) * g[3]; sx *= g[3]; sy *= g[3]; sz *= g[3]; }
    if (q !== bjMoldes.get('p1') && q !== bjMoldes.get('p3') && Math.max(sx, sy, sz) < (gfx.low ? (fina ? .048 : .03) : .011)) return;      // menudencias que no llegan a un píxel
    if (q === bjMoldes.get('b') && !giro && y - sy / 2 < 1.2) q = bjMolde('bs', bjSinSuelo);      // el culo de lo que queda bajo los ojos no se ve nunca
    bjM.compose(bjV.set(u, y, f), giro || bjQ.identity(), bjE.set(sx, sy, sz)); L(k).add(q, col, bjMB.multiplyMatrices(marco, bjM));
  };
  const caja = () => bjMolde('b', () => new THREE.BoxGeometry(1, 1, 1));
  const cono = (r0, r1, n, abierto) => { const R = Math.max(r0, r1) || 1, t = Math.round(r1 / R * 50) / 50, b = Math.round(r0 / R * 50) / 50; return bjMolde('c' + b + ',' + t + ',' + n + ',' + abierto, () => new THREE.CylinderGeometry(t, b, 1, n, 1, abierto)); };
  const S = {
    K, id, x, z, a, p, L,
    lupa: null,      // [u, y, f, n]: agranda n veces alrededor de ese punto lo que se ponga después
    // una geometría propia ya colocada en el marco del mueble
    geo(q, col, k) { const g = S.lupa; if (g) { q.translate(-g[0], -g[1], -g[2]); q.scale(g[3], g[3], g[3]); q.translate(g[0], g[1], g[2]); } L(k).add(q, col, marco); },
    b(u, y, f, w, h, d, col, k) { pon(caja(), col, k, u, y + h / 2, f, w, h, d); },
    // caja girada sobre sí misma (ry) e inclinada (rx)
    g(u, y, f, w, h, d, col, k, ry = 0, rx = 0, rz = 0) { bjQ.setFromAxisAngle(Y_, ry); if (rx) bjQ.multiply(bjQ2.setFromAxisAngle(bjX, rx)); if (rz) bjQ.multiply(bjQ2.setFromAxisAngle(bjZ, rz)); pon(caja(), col, k, u, y, f, w, h, d, bjQ); },
    cil(u, y, f, r0, r1, h, col, seg, k) { const R = Math.max(r0, r1); pon(cono(r0, r1, N(seg || 10), false), col, k, u, y + h / 2, f, R, h, R); },
    bola(u, y, f, rx, ry, rz, col, k, seg) { const n = N(seg || 8); if (gfx.low && Math.max(rx, ry, rz) < .075) return pon(bjMolde('o', () => new THREE.OctahedronGeometry(1, 0)), col, k, u, y, f, rx, ry, rz); pon(bjMolde('s' + n, () => new THREE.SphereGeometry(1, n, Math.max(4, Math.round(n * .7)))), col, k, u, y, f, rx, ry, rz); },
    torno(u, y, f, perfil, col, k, seg) { const q = new THREE.LatheGeometry(perfil.map(v => new THREE.Vector2(v[0], v[1])), N(seg || 14)); q.translate(u, y, f); S.geo(q, col, k); },
    aro(u, y, f, R, r, col, k, rx = 0, ry = 0, seg = 14) {
      const n = N(seg), m = r < .02 ? 3 : N(6), t = Math.round(r / R * 40) / 40;
      bjQ.setFromAxisAngle(Y_, ry); if (rx) bjQ.multiply(bjQ2.setFromAxisAngle(bjX, rx));
      pon(bjMolde('t' + t + ',' + n + ',' + m, () => new THREE.TorusGeometry(1, t, m, n)), col, k, u, y, f, R, R, R, bjQ);
    },
    // barra redonda entre dos puntos [u, y, f]
    tubo(P, Q, r, col, k, seg) {
      bjV.set(Q[0] - P[0], Q[1] - P[1], Q[2] - P[2]); const l = bjV.length(); if (l < 1e-3) return;
      bjQ.setFromUnitVectors(Y_, bjV.divideScalar(l));
      pon(cono(1, 1, N(seg || 8), true), col, k, (P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2, (P[2] + Q[2]) / 2, r, l, r, bjQ);
    },
    // cable o asa: tubo que pasa por varios puntos
    curva(pts, r, col, k, n = 12, seg = 5) { S.geo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(v => new THREE.Vector3(v[0], v[1], v[2]))), N(n), r, N(seg), false), col, k); },
    // relieve plano para lo que solo se ve de frente: la cara, el canto de arriba y el de un lado
    placa(u, y, f, w, h, d, col, k, rz = 0) { bjQ.setFromAxisAngle(bjZ, rz); pon(bjMolde(gfx.low ? 'p1' : 'p3', () => bjRelieve(gfx.low)), col, k, u, y, f, w, h, d, bjQ); },
    disco(u, y, f, rx, ry, col, k) { pon(bjMolde('d', () => new THREE.CircleGeometry(1, gfx.low ? 5 : 6)), col, k, u, y, f, rx, ry, 1); },
    anillo(u, y, f, R, g, col, k) { const t = Math.round(g / R * 20) / 20; pon(bjMolde('r' + t, () => new THREE.RingGeometry(1 - t, 1 + t, gfx.low ? 6 : 8)), col, k, u, y, f, R, R, 1); },
    // figura plana [[u, y]...] con grosor, mirando al frente
    perfil(pts, u, y, f, d, col, k) { const h = new THREE.Shape(pts.map(v => new THREE.Vector2(v[0], v[1]))), q = new THREE.ExtrudeGeometry(h, { depth: d, bevelEnabled: false, curveSegments: bjSeg(8) }); q.translate(u, y, f - d / 2); S.geo(q, col, k); },
    sol(u, f, w, d, h) { const [X, Z] = p(u, f); K.solido(X, Z, Math.abs(c) * w + Math.abs(s) * d, Math.abs(s) * w + Math.abs(c) * d, h); },
    mundo(u, y, f) { const [X, Z] = p(u, f); return [X, y, Z]; },
  };
  return S;
}

// suelo (o techo, si «abajo») con la textura repetida cada «m» metros
function bjPlano(K, id, k, x0, x1, z0, z1, y, m, col, abajo) {
  const L = K.OB.lote(id, k), uv = p => [p[0] / m, p[2] / m];
  const q = abajo ? [[x0, y, z1], [x0, y, z0], [x1, y, z0], [x1, y, z1]] : [[x0, y, z0], [x0, y, z1], [x1, y, z1], [x1, y, z0]];
  L.quad(q[0], q[1], q[2], q[3], q.map(uv), col || '#ffffff');
}

/* banda pegada a las cuatro paredes de una sala, de y0 a y1, saltándose las puertas; «sale» es cuánto sobresale.
   Con «m», la textura se repite cada m metros a lo largo y ocupa la altura una vez */
function bjZocalo(K, id, y0, y1, sale, col, k, m) {
  const s = bjSala(id), L = K.OB.lote(id, k || 'liso');
  for (const [eje, c, u0, u1, d] of [['z', s.z0 + .15, s.x0 + .15, s.x1 - .15, 1], ['z', s.z1 - .15, s.x0 + .15, s.x1 - .15, -1], ['x', s.x0 + .15, s.z0 + .15, s.z1 - .15, 1], ['x', s.x1 - .15, s.z0 + .15, s.z1 - .15, -1]]) {
    const huecos = s.px.filter(p => p.eje === eje && Math.abs((eje === 'z' ? p.z : p.x) - c) < .35 && altoPuertaS(p) > y0).map(p => { const v = eje === 'z' ? p.x : p.z; return [v - p.w / 2 - .02, v + p.w / 2 + .02]; }).sort((a, b) => a[0] - b[0]);
    let u = u0;
    for (const [a, b] of [...huecos, [u1, u1]]) {
      if (a - u > .05) {
        if (m) {
          const P = (v, y) => eje === 'z' ? [v, y, c + d * sale] : [c + d * sale, y, v], al = eje === 'z' ? d > 0 : d < 0, i = al ? u : a, f = al ? a : u;
          L.quad(P(i, y0), P(f, y0), P(f, y1), P(i, y1), [[0, 0], [Math.abs(f - i) / m, 0], [Math.abs(f - i) / m, 1], [0, 1]], col);
        } else { const v = (u + a) / 2, g = c + d * sale / 2; if (eje === 'z') L.box(v, (y0 + y1) / 2, g, a - u, y1 - y0, sale, col); else L.box(g, (y0 + y1) / 2, v, sale, y1 - y0, a - u, col); }
      }
      u = Math.max(u, b);
    }
  }
}

/* la luz de una sala: se quitan los focos pegados al techo y se ponen los de sus lámparas */
function bjLuces(focos, id, lista) {
  const s = bjSala(id);
  for (let i = focos.length - 1; i >= 0; i--) { const f = focos[i]; if (f.x > s.x0 && f.x < s.x1 && f.z > s.z0 && f.z < s.z1) focos.splice(i, 1); }
  for (const [x, y, z, c, i, al] of lista) focos.push({ x, y, z, c, i, al: al || 7 });
}

/* lienzos de dibujos: se reparten en una rejilla y cada lámina toma su casilla. dib: {nombre: (g, w, h) => ...} o [ancho, alto, f] */
function bjAtlas(K, id, nx, nz, celda, dib, brilla) {
  const nombres = Object.keys(dib);
  if (nombres.length > nx * nz) throw new Error('atlas lleno ' + id);
  const t = K.tex(id, nx * celda, nz * celda, g => nombres.forEach((n, i) => {
    const [w, h, f] = dib[n]; g.save(); g.translate(i % nx * celda, (i / nx | 0) * celda); g.beginPath(); g.rect(0, 0, celda, celda); g.clip(); g.scale(celda / w, celda / h); f(g, w, h); g.restore();
  }));
  if (!K.OB.mats[id]) K.OB.mats[id] = brilla ? new THREE.MeshBasicMaterial({ map: t, vertexColors: true, toneMapped: false }) : new THREE.MeshLambertMaterial({ map: t, vertexColors: true });
  const uv = n => { const i = nombres.indexOf(n); if (i < 0) throw new Error('no hay dibujo ' + n); const a = (i % nx) / nx, b = 1 - (i / nx | 0) / nz, e = .002; return [[a + e, b - 1 / nz + e], [a + 1 / nx - e, b - 1 / nz + e], [a + 1 / nx - e, b - e], [a + e, b - e]]; };
  // lámina de pie mirando al frente del marco S (inc: inclinada hacia atrás; giro: vuelta propia)
  const pared = (S, n, u, y, f, w, h, inc = 0, giro = 0, col = '#ffffff') => {
    const s = Math.sin(giro), c = Math.cos(giro), si = Math.sin(inc), ci = Math.cos(inc);
    const P = (i, j) => { const [X, Z] = S.p(u + i * c - j * si * s, f - i * s - j * si * c); return [X, y + j * ci, Z]; };
    S.L(id).quad(P(-w / 2, -h / 2), P(w / 2, -h / 2), P(w / 2, h / 2), P(-w / 2, h / 2), uv(n), col);
  };
  const tumbada = (S, n, u, y, f, w, d, giro = 0, col = '#ffffff') => {
    const s = Math.sin(giro), c = Math.cos(giro), P = (i, j) => { const [X, Z] = S.p(u + i * c + j * s, f - i * s + j * c); return [X, y, Z]; };
    S.L(id).quad(P(-w / 2, d / 2), P(w / 2, d / 2), P(w / 2, -d / 2), P(-w / 2, -d / 2), uv(n), col);
  };
  return { pared, tumbada, uv, id };
}

export { BJ, bjAtlas, bjEn, bjLuces, bjPlano, bjSala, bjSeg, bjZocalo };
