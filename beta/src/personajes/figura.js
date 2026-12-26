/* El cuerpo de cada persona: una sola malla cosida a un esqueleto. La ropa son capas con forma propia (caída, pliegues, dobladillo y grosor), no pintura sobre el cuerpo.
   Los huesos son los grupos que ya mueve la animación (userData de cada persona), así que nada de lo que anima a la gente cambia. */
import { clamp, sstep } from '../nucleo/utiles.js';
import { lin } from '../motor/gfx.js';
const HUESOS = ['raiz', 'torso', 'armL', 'elbL', 'armR', 'elbR', 'legL', 'kneeL', 'pieL', 'legR', 'kneeR', 'pieR', 'cuello', 'melena'], [RAIZ, TOR] = [0, 1], BRA = [2, 4], COD = [3, 5], PIE_R = [6, 9], ROD = [7, 10], PIE = [8, 11], CUE = 12, MEL = 13;
const CINTURA = 1.0, RODILLA = .51, TOBILLO = .09, CODO = 1.26, HOMB = 1.55;
const cmul = (c, k) => [c.r * k, c.g * k, c.b * k], rizada = (a, f, p) => Math.sin(a * f + p);

/* curva suave por los puntos [[y, v…], …], de mayor a menor y */
function perfil(K, y) {
  let i = 0; while (i < K.length - 2 && K[i + 1][0] > y) i++; const A = K[i], B = K[i + 1], P = K[Math.max(0, i - 1)], Q = K[Math.min(K.length - 1, i + 2)], h = B[0] - A[0], t = clamp((y - A[0]) / h, 0, 1), t2 = t * t, t3 = t2 * t;
  return A.slice(1).map((a, k) => { k++; const b = B[k], m = i ? (b - P[k]) / (B[0] - P[0]) * h : b - a, n = i < K.length - 2 ? (Q[k] - a) / (Q[0] - A[0]) * h : b - a; return (2 * t3 - 3 * t2 + 1) * a + (t3 - 2 * t2 + t) * m + (3 * t2 - 2 * t3) * b + (t3 - t2) * n; });
}

class Costura {
  constructor() { this.p = []; this.n = []; this.c = []; this.u = []; this.i = []; this.si = []; this.sw = []; }
  /* superficie de filas × columnas; f(fila, columna) → [x, y, z, color, pesos]. cerrada: la última columna es la primera */
  paño(R, C, cerrada, f, vuelta, liso) {
    const b = this.p.length / 3, W = cerrada ? C : C + 1, P = [], N = new Float32Array(R * W * 3);
    for (let r = 0; r < R; r++) for (let c = 0; c < W; c++) { const [x, y, z, col, w] = f(r, c); P.push(x, y, z); this.c.push(...col); liso ? this.u.push(0, 0) : this.u.push((x + z) * 2.4, y * .8); const o = w.filter(q => q[1] > .004).sort((q, s) => s[1] - q[1]).slice(0, 4), t = o.reduce((s, q) => s + q[1], 0) || 1; for (let k = 0; k < 4; k++) { this.si.push(o[k] ? o[k][0] : 0); this.sw.push(o[k] ? o[k][1] / t : 0); } }
    const cara = (i, j, k) => { if (vuelta) [j, k] = [k, j]; this.i.push(b + i, b + j, b + k); const q = i * 3, s = j * 3, v = k * 3, ax = P[s] - P[q], ay = P[s + 1] - P[q + 1], az = P[s + 2] - P[q + 2], bx = P[v] - P[q], by = P[v + 1] - P[q + 1], bz = P[v + 2] - P[q + 2], nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx; for (const e of [q, s, v]) { N[e] += nx; N[e + 1] += ny; N[e + 2] += nz; } };
    for (let r = 0; r < R - 1; r++) for (let c = 0; c < C; c++) { const d = (c + 1) % W, i = r * W + c, j = r * W + d; cara(i, i + W, j); cara(j, i + W, j + W); }
    for (let i = 0; i < N.length; i += 3) { const l = Math.hypot(N[i], N[i + 1], N[i + 2]) || 1; this.n.push(N[i] / l, N[i + 1] / l, N[i + 2] / l); } for (const v of P) this.p.push(v); return this;
  }
  /* tubo de arriba abajo. ys: alturas; K: perfil [[y, rx, rz, cx, cz]]; o: { n, col(a, y), pliega(a, y), peso(x, y, z), dobla: grosor del dobladillo, tapa } */
  tubo(ys, K, o) {
    const n = o.n, filas = ys.map(y => [y, 0]); if (o.dobla) { const y = ys[ys.length - 1]; filas.push([y - .004, -o.dobla * .5, .8], [y + .03, -o.dobla, .45]); } if (o.tapa) filas.unshift([ys[0] + (o.tapa === true ? 0 : o.tapa), -9]);
    return this.paño(filas.length, n, true, (r, c) => {
      const [y0, d, luz] = filas[r], a = c / n * 6.283185, y = o.alto ? o.alto(a, y0) : y0, [rx, rz, cx, cz] = perfil(K, y), k = d === -9 ? 0 : 1, q = k ? d + (o.pliega ? o.pliega(a, y) : 0) : 0, sn = Math.sin(a), cs = Math.cos(a), e = o.cuad || .88, X = Math.sign(sn) * Math.pow(Math.abs(sn), e), Z = Math.sign(cs) * Math.pow(Math.abs(cs), e), x = (cx || 0) + X * (rx + q) * k, z = (cz || 0) + Z * (rz + q) * k + (k && o.bulto ? o.bulto(x, y, cs) : 0), g = o.forma && k ? o.forma(a, y, x, z) : null;
      const X_ = g ? g[0] : x, Z_ = g ? g[1] : z; return [X_, y, Z_, cmul(o.col(a, y), (luz || 1) * (o.luz ? o.luz(a, y) : 1)), o.peso(X_, y, Z_)];
    }, false, o.piel);
  }
  // pieza suelta de three (botón, hebilla, dedo…) pegada a un hueso
  pieza(g, color, hueso) {
    const b = this.p.length / 3, a = g.attributes, m = a.position.count, c = lin(color); for (let i = 0; i < m; i++) { this.p.push(a.position.getX(i), a.position.getY(i), a.position.getZ(i)); this.n.push(a.normal.getX(i), a.normal.getY(i), a.normal.getZ(i)); this.c.push(c.r, c.g, c.b); this.u.push(0, 0); const w = typeof hueso === 'number' ? [[hueso, 1]] : hueso(a.position.getX(i), a.position.getY(i), a.position.getZ(i)); for (let k = 0; k < 4; k++) { this.si.push(w[k] ? w[k][0] : 0); this.sw.push(w[k] ? w[k][1] : 0); } }
    if (g.index) for (const i of g.index.array) this.i.push(b + i); else for (let i = 0; i < m; i++) this.i.push(b + i); return this;
  }
  // lo que venga ya hecho en un lote (prendas menudas de rostro.js)
  lote(B, peso) { const g = B.geo(), b = this.p.length / 3, a = g.attributes, m = a.position.count; for (let i = 0; i < m; i++) { const x = a.position.getX(i), y = a.position.getY(i), z = a.position.getZ(i), w = peso(x, y, z); this.p.push(x, y, z); this.n.push(a.normal.getX(i), a.normal.getY(i), a.normal.getZ(i)); this.c.push(a.color.getX(i), a.color.getY(i), a.color.getZ(i)); this.u.push(0, 0); for (let k = 0; k < 4; k++) { this.si.push(w[k] ? w[k][0] : 0); this.sw.push(w[k] ? w[k][1] : 0); } this.i.push(b + i); } return this; }
  bola(x, y, z, a, b, c, col, h, s) { const g = new THREE.SphereGeometry(1, s || 8, Math.max(4, (s || 8) * .7 | 0)); g.scale(a, b, c); g.translate(x, y, z); return this.pieza(g, col, h); }
  geo() {
    const g = new THREE.BufferGeometry(), n = this.p.length / 3, c = new Uint16Array(n * 4), q = new Int8Array(n * 4), w = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) { c[i * 4 + k] = clamp(this.c[i * 3 + k], 0, 1) * 65535; q[i * 4 + k] = this.n[i * 3 + k] * 127; } let s = 0; for (let k = 1; k < 4; k++) s += w[i * 4 + k] = Math.round(this.sw[i * 4 + k] * 255); w[i * 4] = 255 - s; }
    const h = (a, s) => new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(a, 4), s, 0, true); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', h(q, 3)); g.setAttribute('color', h(c, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint8Array(this.si), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(w, 4, true));
    g.setIndex(n > 65535 ? this.i : new THREE.BufferAttribute(new Uint16Array(this.i), 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .95, 0), 1.7); return g;
  }
}

/* la malla partida en piezas rígidas, una por hueso y en su sitio, para dibujar muchas copias a la vez (la orquesta). Las piezas se solapan en las articulaciones */
function piezasDe(m) {
  const g = m.geometry, A = g.attributes, ix = g.index.array, hs = m.skeleton.bones, out = [];
  hs.forEach((h, b) => {
    const P = { position: [], normal: [], color: [] }, v = new THREE.Vector3(), I = m.skeleton.boneInverses[b], peso = i => { let s = 0; for (let k = 0; k < 4; k++) if (A.skinIndex.array[i * 4 + k] === b) s += A.skinWeight.array[i * 4 + k]; return s / 255; };
    for (let t = 0; t < ix.length; t += 3) { const w = Math.max(peso(ix[t]), peso(ix[t + 1]), peso(ix[t + 2])); if (w < .38) continue; for (let k = 0; k < 3; k++) { const i = ix[t + k]; v.fromBufferAttribute(A.position, i).applyMatrix4(I); P.position.push(v.x, v.y, v.z); P.normal.push(A.normal.getX(i) / 127, A.normal.getY(i) / 127, A.normal.getZ(i) / 127); P.color.push(A.color.getX(i) / 65535, A.color.getY(i) / 65535, A.color.getZ(i) / 65535); } }
    if (!P.position.length) return; const q = new THREE.BufferGeometry(); for (const k in P) q.setAttribute(k, new THREE.Float32BufferAttribute(P[k], 3)); out.push([q, h]);
  });
  return out;
}

/* ---------- pesos: cuánto sigue cada punto a cada hueso ---------- */
const pTorso = (x, y) => { const c = sstep(.94, 1.12, y), b = sstep(.17, .27, Math.abs(x)) * sstep(1.36, 1.46, y) * .5; return [[TOR, c * (1 - b)], [BRA[x > 0 ? 1 : 0], c * b], [RAIZ, 1 - c]]; };
// lo que cuelga por debajo de la cadera (faldón, falda, abrigo) acompaña a las dos piernas; por debajo de la rodilla, algo a la espinilla
const pFaldon = (fuerza, gemelo) => (x, y, z) => { if (y > 1.02) return pTorso(x, y); const k = sstep(1.02, .72, y) * fuerza, q = (gemelo || 0) * sstep(.62, .3, y), d = sstep(-.17, .17, x), n = k * (1 - q); return [[PIE_R[0], n * (1 - d)], [PIE_R[1], n * d], [ROD[0], k * q * (1 - d)], [ROD[1], k * q * d], [RAIZ, 1 - k]]; };
const pPierna = s => (x, y) => { const c = sstep(.84, 1, y) * .62, r = sstep(RODILLA + .07, RODILLA - .07, y); return [[RAIZ, c], [PIE_R[s], (1 - c) * (1 - r)], [ROD[s], r]]; };
// pernera: como la pierna, pero en la cadera las dos se funden por el centro
const pPernera = s => (x, y) => { const c = sstep(1.03, 1.12, y), a = sstep(.82, 1.01, y), k = (1 - c) * (1 - a), r = sstep(RODILLA + .07, RODILLA - .07, y), m = sstep(.79, .87, y), d = sstep(-.045, .045, x), q = (s ? 1 : 0) + ((s ? d : d) - (s ? 1 : 0)) * m; return [[TOR, c], [RAIZ, (1 - c) * a], [PIE_R[s], k * (1 - r) * (s ? q : 1 - q)], [PIE_R[1 - s], k * (1 - r) * (s ? 1 - q : q)], [ROD[s], k * r]]; };
const pBrazo = s => (x, y) => { const c = sstep(1.5, 1.61, y) * .55 + sstep(.27, .2, Math.abs(x)) * .25, r = sstep(CODO + .055, CODO - .055, y); return [[TOR, c * (1 - r)], [BRA[s], (1 - c) * (1 - r)], [COD[s], r]]; };
const franja = (a, b, n) => Array.from({ length: n }, (_, i) => a + (b - a) * i / (n - 1));

export { COD, CODO, CUE, Costura, MEL, PIE, RAIZ, ROD, TOR, cmul, franja, pBrazo, pFaldon, pPernera, pPierna, pTorso, perfil, piezasDe, rizada };
