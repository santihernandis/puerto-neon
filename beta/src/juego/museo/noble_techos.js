/* Techos nobles: bóveda de cañón rebajada con casetones y lucernario en la Galería, artesonado en Velázquez,
   cúpula con óculo en la Rotonda y techo de casetones con dos lucernarios en Escultura. */
import { gfx } from '../../motor/gfx.js';
import { patMoldura } from '../banco/patio_piezas.js';
import { MARMOL_A, MARMOL_B, ORO_A } from './noble_piezas.js';
import { EJES_G } from './noble_galeria.js';

const ESTUCO_N = '#e6ddca', FONDO_CAS = '#b9a98c', CENTRO_R = [0, -20], RAD_CUP = 5.3;
const uv4 = [[0, 0], [1, 0], [1, 1], [0, 1]];

// un casetón: escalones hacia dentro y fondo, con su florón
function caseton(L, O, f, w, h, rosa) {
  patMoldura(L, f, w, h, gfx.low ? [[0, 0], [.08, 0], [.14, -.09]] : [[0, 0], [.08, 0], [.11, -.07], [.19, -.11]], ESTUCO_N);
  const i = gfx.low ? .14 : .19, d = gfx.low ? -.09 : -.11, p = (a, b) => f(a * (w / 2 - i), b * (h / 2 - i), d);
  L.quad(p(-1, -1), p(1, -1), p(1, 1), p(-1, 1), uv4, FONDO_CAS);
  if (rosa && !gfx.low) { const q = f(0, 0, d + .02), r = Math.min(w, h) * .13; const g = new THREE.OctahedronGeometry(r, 0); g.scale(1, .35, 1); g.translate(q[0], q[1], q[2]); g.setIndex([...Array(g.attributes.position.count).keys()]); O.add(g, ORO_A); }
}

// lucernario: cristal de la calle y cuadrícula de perfiles
function lucernario(OB, id, x0, x1, z0, z1, y, nx, nz) {
  OB.lote(id, 'mu_claraboya').quad([x0, y, z1], [x0, y, z0], [x1, y, z0], [x1, y, z1], [[0, 0], [0, nz / 4], [nx / 4, nz / 4], [nx / 4, 0]], '#ffffff');
  const M = OB.lote(id, 'mu_oro'), col = '#6d6552';
  for (let i = 0; i <= nx; i++) M.box(x0 + (x1 - x0) * i / nx, y - .03, (z0 + z1) / 2, i % nx ? .04 : .12, .07, z1 - z0, col);
  for (let j = 0; j <= nz; j++) M.box((x0 + x1) / 2, y - .03, z0 + (z1 - z0) * j / nz, x1 - x0, .07, j % nz ? .04 : .12, col);
  const O = OB.lote(id, 'mu_oro');
  for (const s of [x0, x1]) O.box(s + (s === x0 ? -.08 : .08), y - .06, (z0 + z1) / 2, .07, .1, z1 - z0 + .3, ORO_A);
  for (const s of [z0, z1]) O.box((x0 + x1) / 2, y - .06, s + (s === z0 ? -.08 : .08), x1 - x0 + .3, .1, .07, ORO_A);
}

/* ---------- Galería Central ---------- */
function bovedaGaleria(s, OB) {
  const n = s.id, L = OB.lote(n, 'mu_marmol'), O = OB.lote(n, 'mu_oro');
  const y0 = 6.36, y1 = 7.7, x1 = 4.62, x0 = 2.5, Z = 13.85;
  // perfil: cuarto de elipse desde el entablamento hasta el borde del lucernario
  const arco = t => [x0 + (x1 - x0) * Math.cos(t * Math.PI / 2), y0 + (y1 - y0) * Math.sin(t * Math.PI / 2)];
  const hay = [], cortes = [-Z, ...EJES_G.slice(1, -1), Z];
  for (let i = 0; i < cortes.length - 1; i++) { const a = cortes[i], b = cortes[i + 1], k = Math.max(1, Math.round((b - a) / 1.3)); for (let j = 0; j < k; j++) hay.push([a + (b - a) * j / k, a + (b - a) * (j + 1) / k]); }
  const filas = [[0, .5], [.5, 1]];
  for (const sx of [-1, 1]) {
    for (const [za, zb] of hay) for (const [ta, tb] of filas) {
      const [xa, ya] = arco(ta), [xb, yb] = arco(tb), largo = Math.hypot(xb - xa, yb - ya), nx = -(yb - ya) / largo, ny = -(xa - xb) / largo;
      // u a lo largo de z, v subiendo por el arco, d hacia dentro de la sala
      const f = (u, v, d) => { const k = v / largo + .5; return [sx * (xa + (xb - xa) * k + nx * d), ya + (yb - ya) * k + ny * d, (za + zb) / 2 + sx * u]; };
      caseton(L, OB.lote(n, 'mu_oro_fino'), f, zb - za, largo, true);
    }
    // nervios fajones sobre cada pilastra
    for (const z of EJES_G) {
      const c = Math.max(-Z + .18, Math.min(Z - .18, z));
      for (let i = 0; i < 6; i++) {
        const [xa, ya] = arco(i / 6), [xb, yb] = arco((i + 1) / 6), l = Math.hypot(xb - xa, yb - ya), dx = -(yb - ya) / l * .12, dy = -(xa - xb) / l * .12;
        const p = (x, y, dz, d) => [sx * (x + dx * d), y + dy * d, c + dz];
        const A = p(xa, ya, -.17, 1), B = p(xb, yb, -.17, 1), C = p(xb, yb, .17, 1), D = p(xa, ya, .17, 1);
        const E = p(xa, ya, -.21, 0), F = p(xb, yb, -.21, 0), G = p(xb, yb, .21, 0), H = p(xa, ya, .21, 0);
        if (sx > 0) { L.quad(A, D, C, B, uv4, MARMOL_A); L.quad(E, A, B, F, uv4, MARMOL_B); L.quad(D, H, G, C, uv4, MARMOL_B); }
        else { L.quad(A, B, C, D, uv4, MARMOL_A); L.quad(E, F, B, A, uv4, MARMOL_B); L.quad(D, C, G, H, uv4, MARMOL_B); }
        const q = (x, y, dz) => [sx * (x + dx * 1.04), y + dy * 1.04, c + dz];
        if (sx > 0) O.quad(q(xa, ya, -.04), q(xa, ya, .04), q(xb, yb, .04), q(xb, yb, -.04), uv4, ORO_A); else O.quad(q(xa, ya, -.04), q(xb, yb, -.04), q(xb, yb, .04), q(xa, ya, .04), uv4, ORO_A);
      }
    }
    // imposta corrida al pie del lucernario
    OB.lote(n, 'mu_marmol').box(sx * 2.56, y1 - .08, 0, .2, .2, Z * 2, MARMOL_A);
  }
  lucernario(OB, n, -2.46, 2.46, -12.6, 12.6, y1 + .04, 4, 18);
  for (const sz of [-1, 1]) {
    L.quad([-x0, y1, sz * 12.6], [x0, y1, sz * 12.6], [x0, y1, sz * Z], [-x0, y1, sz * Z], uv4, ESTUCO_N);
    if (sz < 0) L.quad([-x0, y1, -Z], [x0, y1, -Z], [x0, y1, -12.6], [-x0, y1, -12.6], uv4, ESTUCO_N);
    // luneto del testero: archivolta siguiendo la bóveda
    for (let i = 0; i < 8; i++) for (const sx of [-1, 1]) {
      const [xa, ya] = arco(i / 8), [xb, yb] = arco((i + 1) / 8), z = sz * (Z - .06), m = OB.lote(n, 'mu_marmol');
      const a = [sx * xa, ya, z], b = [sx * xb, yb, z], c = [sx * (xb - .22), yb - .2, z], d = [sx * (xa - .22), ya - .03, z];
      if (sz * sx > 0) m.quad(a, d, c, b, uv4, MARMOL_A); else m.quad(a, b, c, d, uv4, MARMOL_A);
    }
  }
  for (const z of [-10, -4, 2, 8, 12]) { OB.focos.push({ x: 0, y: 6.8, z, c: '#fff3dc', i: 14, al: 11 }); if (z < 11) OB.focos.push({ x: 0, y: 7.1, z, i: 7, dia: true, al: 12 }); }
}

// techo plano de casetones sobre un rectángulo, dejando libres los huecos dados [x0, x1, z0, z1]
function artesonado(OB, id, x0, x1, z0, z1, y, nx, nz, huecos) {
  const L = OB.lote(id, 'mu_marmol'), O = OB.lote(id, 'mu_oro_fino'), w = (x1 - x0) / nx, d = (z1 - z0) / nz;
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const cx = x0 + (i + .5) * w, cz = z0 + (j + .5) * d;
    if (huecos.some(h => cx > h[0] && cx < h[1] && cz > h[2] && cz < h[3])) continue;
    caseton(L, O, (u, v, p) => [cx + u, y - p - .11, cz + v], w - .1, d - .1, true);
    const e = (a, b) => [cx + a, y - .11, cz + b], a = w / 2, b = d / 2, p = w / 2 - .05, q = d / 2 - .05;
    for (const [A, B, C, D] of [[e(-a, -b), e(a, -b), e(p, -q), e(-p, -q)], [e(a, -b), e(a, b), e(p, q), e(p, -q)], [e(a, b), e(-a, b), e(-p, q), e(p, q)], [e(-a, b), e(-a, -b), e(-p, -q), e(-p, q)]]) L.quad(A, B, C, D, uv4, MARMOL_A);
  }
}

function techoMeninasNoble(s, OB) {
  const y = s.alto;
  artesonado(OB, s.id, 5.15, 16.85, -7.85, 7.85, y, 6, 8, [[8.2, 13.8, -3.9, 3.9]]);
  lucernario(OB, s.id, 9.05, 12.95, -3.9, 3.9, y - .02, 4, 8);
  OB.focos.push({ x: 11, y: 6.4, z: 0, c: '#fff2d8', i: 13, al: 12 }, { x: 11, y: 6.8, z: 0, i: 7, dia: true, al: 12 }, { x: 14.5, y: 5.8, z: 0, c: '#ffefd0', i: 12, al: 10 }, { x: 7.2, y: 5.6, z: -3.5, c: '#fff0d4', i: 6, al: 8 }, { x: 7.2, y: 5.6, z: 3.5, c: '#fff0d4', i: 6, al: 8 });
}

function techoEscultura(s, OB) {
  const y = s.alto;
  artesonado(OB, s.id, 5.15, 16.85, 8.15, 15.85, y, 9, 6, [[6.4, 9.0, 9.4, 14.6], [13.0, 15.6, 9.4, 14.6]]);
  lucernario(OB, s.id, 6.45, 9.05, 9.43, 14.57, y - .02, 3, 6);
  lucernario(OB, s.id, 12.95, 15.55, 9.43, 14.57, y - .02, 3, 6);
  for (const x of [7.75, 14.25]) OB.focos.push({ x, y: 4.9, z: 12, c: '#fff6e6', i: 6, al: 7 }, { x, y: 5.2, z: 12, i: 7, dia: true, al: 8 });
  OB.focos.push({ x: 11, y: 4.8, z: 10.4, c: '#fff0d8', i: 5, al: 7 });
}

/* ---------- Rotonda: cielo raso con el hueco redondo y cúpula de casetones con óculo ---------- */
function cupulaRotonda(s, OB, K) {
  const n = s.id, L = OB.lote(n, 'mu_marmol'), O = OB.lote(n, 'mu_oro'), Mm = OB.lote(n, 'mu_marmol'), y = s.alto, [cx, cz] = CENTRO_R, R = RAD_CUP;
  const m = gfx.low ? 16 : 32, ang = i => i / m * Math.PI * 2;
  // del borde redondo hasta los muros: cada gajo llega al rectángulo de la sala
  const borde = a => { const c = Math.sin(a), k = Math.cos(a), t = Math.min(Math.abs(c) > 1e-4 ? 6.85 / Math.abs(c) : 99, Math.abs(k) > 1e-4 ? 5.85 / Math.abs(k) : 99); return [cx + c * t, y, cz + k * t]; };
  const aro = (a, r, h) => [cx + Math.sin(a) * r, h, cz + Math.cos(a) * r];
  for (let i = 0; i < m; i++) {
    const a = ang(i), b = ang(i + 1), A = borde(a), B = borde(b);
    L.quad(aro(a, R, y), aro(b, R, y), B, A, uv4, ESTUCO_N);
    // cornisa del anillo
    const perfil = [[R + .34, y - .01, MARMOL_A], [R + .3, y - .12, MARMOL_A], [R + .1, y - .16, ORO_A], [R + .04, y - .3, MARMOL_B], [R - .06, y - .02, MARMOL_A], [R, y + .28, MARMOL_A]];
    for (let j = 0; j < perfil.length - 1; j++) { const [r0, h0, c] = perfil[j], [r1, h1] = perfil[j + 1]; Mm.quad(aro(a, r0, h0), aro(a, r1, h1), aro(b, r1, h1), aro(b, r0, h0), uv4, c); }
  }
  // para cerrar las esquinas del rectángulo que el abanico no cubre
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const e = [cx + sx * 6.85, y - .001, cz + sz * 5.85], a = [cx + sx * 4.6, y - .001, cz + sz * 5.85], b = [cx + sx * 6.85, y - .001, cz + sz * 4.0]; if (sx * sz > 0) L.quad(a, e, b, b, uv4, ESTUCO_N); else L.quad(e, a, b, b, uv4, ESTUCO_N); }
  for (let i = 0; i < (gfx.low ? 36 : 80); i++) { const a = i / (gfx.low ? 36 : 80) * Math.PI * 2, q = new THREE.BoxGeometry(.13, .12, .13); q.rotateY(a); q.translate(cx + Math.sin(a) * (R + .14), y - .22, cz + Math.cos(a) * (R + .14)); OB.lote(n, 'mu_marmol_fino').add(q, MARMOL_A); }
  // cúpula: tres anillos de casetones que se achican hacia el óculo
  const y0 = y + .28, alto = 2.9, f0 = 0, f1 = Math.acos(1.25 / R), punto = (a, f, d) => { const r = (R - d) * Math.cos(f); return [cx + Math.sin(a) * r, y0 + (alto - d * .5) * Math.sin(f) / Math.sin(f1), cz + Math.cos(a) * r]; };
  const gajos = gfx.low ? 12 : 16, anillos = 3;
  for (let j = 0; j < anillos; j++) for (let i = 0; i < gajos; i++) {
    const a0 = i / gajos * Math.PI * 2, a1 = (i + 1) / gajos * Math.PI * 2, b0 = f0 + (f1 - f0) * j / anillos, b1 = f0 + (f1 - f0) * (j + 1) / anillos;
    const w = (a1 - a0) * R * Math.cos((b0 + b1) / 2), h = (b1 - b0) * R * .85;
    // interpolación bilineal entre las cuatro esquinas, para que los casetones vecinos casen
    const A = punto(a0, b0, 0), B = punto(a1, b0, 0), C = punto(a1, b1, 0), D = punto(a0, b1, 0), am = (a0 + a1) / 2, bm = (b0 + b1) / 2;
    const nor = [-Math.sin(am) * Math.cos(bm), -Math.sin(bm), -Math.cos(am) * Math.cos(bm)];
    const f = (u, v, d) => { const s1 = .5 - u / w, t = v / h + .5; return [0, 1, 2].map(k => (A[k] * (1 - s1) + B[k] * s1) * (1 - t) + (D[k] * (1 - s1) + C[k] * s1) * t + nor[k] * d); };
    caseton(L, OB.lote(n, 'mu_oro_fino'), f, w, h, j < 2);
  }
  for (let i = 0; i < m; i++) {
    const a = ang(i), b = ang(i + 1), P = (t, r, h) => [cx + Math.sin(t) * r, h, cz + Math.cos(t) * r], yo = y0 + alto;
    for (const [r0, h0, r1, h1, c, l] of [[1.25, yo, 1.05, yo - .06, MARMOL_A, Mm], [1.05, yo - .06, .98, yo + .02, ORO_A, O], [.98, yo + .02, .98, yo + .45, MARMOL_B, Mm]]) l.quad(P(a, r0, h0), P(a, r1, h1), P(b, r1, h1), P(b, r0, h0), uv4, c);
    OB.lote(n, 'mu_claraboya').quad(P(a, .98, yo + .45), [cx, yo + .45, cz], [cx, yo + .45, cz], P(b, .98, yo + .45), uv4, '#ffffff');
    // tapa la rendija entre el anillo redondo y el arranque poligonal de la cúpula
    Mm.quad(aro(a, R + .1, y0 - .004), aro(a, R - .24, y0 - .004), aro(b, R - .24, y0 - .004), aro(b, R + .1, y0 - .004), uv4, MARMOL_B);
  }
  // estrellas tras el cristal del óculo: de día se pierden en el blanco
  for (let i = 0; i < 22; i++) { const g = i * 2.4, r = .88 * Math.sqrt((i + .5) / 22), d = i % 5 ? .012 : .022; OB.lote(n, 'luz').box(cx + Math.sin(g) * r, y0 + alto + .43, cz + Math.cos(g) * r, d, .004, d, '#eef2ff'); }
  OB.focos.push({ x: cx, y: y - .7, z: cz, c: '#fff3dc', i: 16, al: 12 }, { x: cx, y: y - .4, z: cz, i: 10, dia: true, al: 13 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) OB.focos.push({ x: cx + sx * 4.6, y: 5.6, z: cz + sz * 3.6, c: '#ffe8c6', i: 5, al: 6 });
}

function techoNoble(s, OB, K) {
  if (s.id === 'galeria') bovedaGaleria(s, OB);
  else if (s.id === 'meninas') techoMeninasNoble(s, OB);
  else if (s.id === 'rotonda') cupulaRotonda(s, OB, K);
  else if (s.id === 'escultura') techoEscultura(s, OB);
  else return false;
  return true;
}

export { techoNoble };
