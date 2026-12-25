/* Taller de carrocerías: convierte una ficha de src/contenido/carrocerias.js en un coche con superficies curvas.
   Ejes: x a los lados, y arriba, z hacia el morro. Todo se dibuja sobre la misma superficie, así que faros, juntas y molduras siguen la curva de la chapa. */
import { gfx, smooth } from '../motor/gfx.js';
const cotaC = (v, a, b) => Math.max(a, Math.min(b, v)), mezC = (a, b, k) => a + (b - a) * k;
const NEGRO_C = '#121315', GOMA_C = '#0b0b0d', CROMO_C = '#d3d7da';
const POR_DEFECTO = { L: 2.2, W: 1.82, gy: .2, yn: .74, cowl: .96, belt: .94, yd: .98, z: [.95, .2, -.95, -1.6], roof: 1.46, caida: .04, wz: 1.32, r: .345, rw: .23, bisel: .13, barrido: .3, barridoT: .2, rake: .05, rakeT: .08, tum: .2, aleta: .012, capo: .03, corona: .05, nerv: .012, puertas: [.88, -.02, -.98], faro: 'lagrima', piloto: 'ancho', parrilla: 'lamas', llanta: 'cinco' };

/* ---------- la superficie ---------- */
function superficie(e) {
  const { L, wz, r } = e, hwM = e.W / 2, ra = r + (e.hueco || .055), zd = L - e.bisel, nudos = [[-L, e.yd - .05], [-L + .3, e.yd], [e.z[3], e.portaA || e.yd], [e.z[2], e.belt], [e.z[0] - .1, e.belt], [e.z[0] + .06, e.cowl], [mezC(e.z[0], L, .5), mezC(e.cowl, e.yn, .42) + e.capo], [L - .18, e.yn + .012], [L, e.yn - .02]].sort((a, b) => a[0] - b[0]);
  const recta = z => { for (let i = 1; i < nudos.length; i++) if (z <= nudos[i][0]) { const [a, b] = [nudos[i - 1], nudos[i]]; return b[0] - a[0] < 1e-4 ? b[1] : mezC(a[1], b[1], cotaC((z - a[0]) / (b[0] - a[0]), 0, 1)); } return nudos[nudos.length - 1][1]; };
  const S = { e, ra };
  S.lomo = z => { let s = 0; for (let k = -2; k <= 2; k++) s += recta(cotaC(z + k * .07, -L, L)); return s / 5; };
  const rueda = z => Math.exp(-(((z - wz) / .42) ** 2)) + Math.exp(-(((z + wz) / .46) ** 2));
  S.media = z => hwM * (1 - (e.punta || .035) * Math.pow(Math.max(0, z / L), 3) - (e.cola || .03) * Math.pow(Math.max(0, -z / L), 3)) + e.aleta * rueda(z) - e.aleta;
  S.hombro = z => S.lomo(z) - (e.canto || .075) + (e.lomoRueda || 0) * rueda(z);
  // de los bajos al hombro: panza, nervio lateral y un poco de caída hacia dentro
  S.perfil = v => v < .45 ? 1 - .05 * Math.pow(1 - v / .45, 2) : 1 - .028 * Math.pow((v - .45) / .55, 2) - (v > .72 ? e.nerv : v > .685 ? e.nerv * (v - .685) / .035 : 0);
  S.lado = (z, y) => S.media(z) * S.perfil(cotaC((y - e.gy) / (S.hombro(z) - e.gy), 0, 1));
  S.arco = z => { let y = e.gy; for (const w of [wz, -wz]) { const d = Math.abs(z - w); if (d < ra - 1e-5) y = Math.max(y, r + Math.sqrt(ra * ra - d * d)); } return y; };
  const zf = wz + ra + .03, zt = -(wz + ra + .03);
  // el morro y la zaga se curvan vistos desde arriba y de lado
  S.dobla = p => {
    const [x, y, z] = p, k = cotaC((z - zf) / (L - zf), 0, 1), q = cotaC((zt - z) / (L + zt), 0, 1), u = Math.pow(Math.min(1.1, Math.abs(x) / hwM), 2.5);
    if (k) return [x, y, z - Math.pow(k, 1.6) * (e.barrido * u + e.rake * (y - .45) / .4 - (e.labio || .035) * Math.exp(-(((y - .42) / .13) ** 2)))];
    if (q) return [x, y, z + Math.pow(q, 1.6) * (e.barridoT * u + e.rakeT * (y - .5) / .4 - .03 * Math.exp(-(((y - .46) / .14) ** 2)))]; return p;
  };
  // punto de la piel: s avanza del centro a la esquina y sigue por el costado; fin = 1 morro, −1 zaga
  S.piel = (fin, s, y, o = 0) => { const b = e.bisel, h = S.lado(fin * zd, y), a = h - b, sg = Math.sign(s) || 1, t = Math.abs(s), arc = b * Math.PI / 2; let x, z; if (t <= a) { x = t; z = L + o; } else if (t < a + arc) { const f = (t - a) / b; x = a + (b + o) * Math.sin(f); z = zd + (b + o) * Math.cos(f); } else { z = zd - (t - a - arc); x = S.lado(fin * z, y) + o; } return S.dobla([sg * x, y, fin * z]); };
  S.costado = (sd, z, y, o = 0) => S.dobla([sd * (S.lado(z, y) + o), y, z]);
  S.tapa = (x, z, o = 0) => { const m = S.media(z) - (e.canto || .075) * 1.25; return S.dobla([x, S.lomo(z) + (e.lomoRueda || 0) * rueda(z) * Math.pow(Math.min(1, Math.abs(x) / m), 6) + e.corona * (1 - Math.pow(Math.min(1, Math.abs(x) / m), 2)) + o, z]); };
  /* habitáculo */
  const [z0, z1, z2, z3] = e.z, alto = e.roof;
  const techo = z => { let y; if (z >= z1) y = mezC(e.cowl - .02, alto, (z0 - z) / (z0 - z1)); else if (z >= z2) y = alto + Math.sin((z1 - z) / (z1 - z2) * Math.PI) * (e.bomba || .025) - (z1 - z) / (z1 - z2) * e.caida; else y = mezC(alto - e.caida, (e.portaA || e.yd) + (e.portaA ? 0 : .01), (z2 - z) / (z2 - z3)); return y; };
  S.techo = z => { const p = Math.max(0, Math.min(.035, (z - z3) / 2, (z0 - z) / 2)); let s = 0; for (let k = -2; k <= 2; k++) s += techo(cotaC(z + k * p, z3, z0)); return s / 5; };
  S.casa = (x, h, z) => {      // x de 0 a 1 y h de 0 a 1 dentro del corte
    const base = Math.min(S.lomo(z), e.belt + .05) - .03 - e.bisel * .6 * cotaC((Math.abs(z) - L + .45) / .3, 0, 1), H = Math.max(.012, S.techo(z) - base), y = base + H * h, m = (S.media(z) - (e.canto || .075) * 1.15) * (1 - e.tum * cotaC((y - e.belt) / (alto - e.belt), 0, 1)), X = m * x, kz = cotaC((z - z1) / (z0 - z1), -.3, 1), kt = cotaC((z2 - z) / (z2 - z3), -.3, 1);
    return [X, y + (h > .8 ? .02 * (1 - x * x) : 0), z - (e.curvaP || .2) * x * x * Math.max(0, kz + .3) / 1.3 + (e.curvaL || .13) * x * x * Math.max(0, kt + .3) / 1.3];
  };
  return S;
}

/* ---------- mallas ---------- */
// acumula triángulos por clase, suaviza todo junto y luego reparte: no hay costuras entre chapa y cristal
class Malla {
  constructor() { this.p = []; this.k = []; }
  tri(a, b, c, k) { const d = (p, q) => Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) + Math.abs(p[2] - q[2]) < 1e-4; if (d(a, b) || d(b, c) || d(a, c)) return; this.p.push(...a, ...b, ...c); this.k.push(k); }
  // a, b, c, d con la cara hacia fuera en +x; el otro lado sale reflejado
  par(a, b, c, d, k) { const m = p => [-p[0], p[1], p[2]]; this.tri(a, b, c, k); this.tri(a, c, d, k); this.tri(m(a), m(c), m(b), k); this.tri(m(a), m(d), m(c), k); }
  reparte(lotes, grados) {
    let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g = smooth(g, grados); const n = g.attributes.normal.array, p = this.p, cs = {};
    this.k.forEach((k, i) => { const [l, color] = lotes[k] || []; if (!l) return; const c = cs[k] || (cs[k] = new THREE.Color(color).convertSRGBToLinear()); for (let j = i * 9; j < i * 9 + 9; j++) { l.p.push(p[j]); l.n.push(n[j]); } for (let v = 0; v < 3; v++) { l.c.push(c.r, c.g, c.b); l.u.push(0, 0); } });
  }
}
const ordena = l => l.sort((a, b) => a - b).filter((v, i, a) => !i || v - a[i - 1] > 1e-5);
function chapa(S, M_) {
  const e = S.e, { L, wz, r } = e, ra = S.ra, bajo = gfx.low, paso = bajo ? .3 : .15, zs = [], enArco = z => Math.abs(z - wz) < ra + .04 || Math.abs(z + wz) < ra + .04;
  for (const f of bajo ? [0, .5, 1] : [0, .25, .55, .8, 1]) { const a = f * Math.PI / 2; zs.push(L - e.bisel + e.bisel * Math.cos(a), -(L - e.bisel + e.bisel * Math.cos(a))); }
  for (let z = -L + e.bisel + paso; z < L - e.bisel - paso / 2; z += paso) if (!enArco(z)) zs.push(z);
  const na = bajo ? 7 : 12; for (const w of [wz, -wz]) for (let i = 0; i <= na; i++) zs.push(w + ra * Math.cos(Math.PI * i / na) * .99999); for (const w of [wz, -wz]) for (const s of [-1, 1]) zs.push(w + s * (ra + .0005)); if (e.hoyo) zs.push(e.hoyo[0], e.hoyo[1]);
  const Z = ordena(zs), V = bajo ? [0, .2, .45, .685, .72, 1] : [0, .1, .24, .4, .55, .685, .72, .86, 1], nc = bajo ? 2 : 4, cs = e.canto || .075, nt = bajo ? 2 : 4;
  const corte = z => {
    const zz = cotaC(z, -L + e.bisel, L - e.bisel), t = Math.max(0, Math.abs(z) - (L - e.bisel)) / e.bisel, inset = e.bisel * (1 - Math.sqrt(Math.max(0, 1 - t * t))), ho = S.hombro(zz), yb = S.arco(zz), hoI = ho - inset * .45, l = [];
    for (const v of V) { const y = Math.max(e.gy + inset * .5 + v * (hoI - e.gy - inset * .5), Math.min(yb, hoI)); l.push([S.lado(zz, y) - inset, y]); }
    const [xh] = l[l.length - 1], ly = S.tapa(xh - cs * 1.25, zz)[1] - inset * .45; for (let i = 1; i <= nc; i++) { const a = i / nc * Math.PI / 2; l.push([xh - cs * 1.25 * (1 - Math.cos(a)), hoI + (ly - hoI) * Math.sin(a)]); }
    const xt = l[l.length - 1][0]; for (let i = 1; i <= nt; i++) { const x = xt * (1 - i / nt); l.push([x, S.tapa(x / xt * (S.media(zz) - cs * 1.25), zz)[1] - inset * .45]); } return l.map(([x, y]) => S.dobla([x, y, z]));
  };
  const C = Z.map(corte), it = V.length - 1 + nc; for (let i = 0; i + 1 < Z.length; i++) {
    const m = (Z[i] + Z[i + 1]) / 2, tapado = !e.hoyo && m < e.z[0] - .3 && m > e.z[3] + .25; for (let j = 0; j + 1 < C[i].length; j++) {
      if (j > it && (tapado || e.hoyo && m > e.hoyo[1] && m < e.hoyo[0])) continue; const y = (C[i][j][1] + C[i][j + 1][1]) / 2; M_.par(C[i + 1][j], C[i][j], C[i][j + 1], C[i + 1][j + 1], e.bicolor && y > e.bicolor[0] && j < it ? 'dos' : 'chapa');
    }
  }
  for (const [i, f] of [[0, -1], [Z.length - 1, 1]]) {      // tapa del morro y de la zaga
    const l = C[i], z = f * L, n = bajo ? 3 : 6, q = (x, y) => S.dobla([x, y, z]); for (let j = 0; j + 1 < l.length; j++) for (let k = 0; k < n; k++) { const a = q(l[j][0] * k / n, l[j][1]), b = q(l[j][0] * (k + 1) / n, l[j][1]), c = q(l[j + 1][0] * (k + 1) / n, l[j + 1][1]), d = q(l[j + 1][0] * k / n, l[j + 1][1]); f > 0 ? M_.par(a, b, c, d, 'chapa') : M_.par(b, a, d, c, 'chapa'); }
  }
}
function habitaculo(S, M_) {
  const e = S.e, bajo = gfx.low, [z0, z1, z2, z3] = e.z, v = e.ventanas || [[z0 - .3, .0], [-.09, z2 - (z2 - z3) * .38]], zs = [z0, z1, z2, z3, z0 - .05, z3 + .05]; for (const [a, b] of v) zs.push(a, b); const n = bajo ? 3 : 6;
  for (let i = 1; i < n; i++) zs.push(mezC(z0, z1, i / n), mezC(z1, z2, i / n), mezC(z2, z3, i / n)); for (const [a, b] of v) zs.push(a + .022, b - .022);
  const Z = ordena(zs).filter(z => z <= z0 && z >= z3).reverse(), m = 2 / (e.cuadra || 6), X = bajo ? [0, .45, .84] : [0, .28, .56, .84], H = bajo ? [.84, .81, .4, .1, .06, 0] : [.84, .81, .55, .3, .1, .06, 0], P_ = [];
  for (const x of X) P_.push([x, Math.pow(1 - Math.pow(x, 2 / m), m / 2)]); if (!bajo) P_.push([.93, Math.pow(1 - Math.pow(.93, 2 / m), m / 2)]); for (const h of H) P_.push([Math.pow(1 - Math.pow(h, 2 / m), m / 2), h]);
  const it = X.length - 1, il = P_.length - H.length, G = Z.map(z => P_.map(([x, h]) => S.casa(x, h, z)));
  const tipo = (z, j) => {
    if (e.abierto) return z > z1 ? (j < it ? 'cristal' : j <= il ? 'chapa' : null) : null;
    const claro = e.techo || 'chapa';
    if (j < it) { if (z > z0 - .05) return 'goma'; if (z > z1) return 'cristal'; if (z > z2) return e.solar && z < z1 - .12 && z > z2 + .15 ? 'cristal' : claro; if (e.sinLuneta) return claro; return z < z3 + (e.luneta || .05) || z > z2 - .03 ? (e.luneta && z < z3 + e.luneta ? 'chapa' : 'goma') : 'cristal'; }
    if (j < il) return claro; const k = j - il, w = v.find(([a, b]) => z < a && z > b); if (!w) return z < v[0][0] && z > v[v.length - 1][1] && !e.pilarPintado ? 'goma' : claro === 'chapa' ? 'chapa' : e.pilarNegro ? 'goma' : claro === 'dos' ? 'dos' : 'chapa';
    return !k || k === H.length - 3 || z > w[0] - .022 || z < w[1] + .022 ? (e.cromo ? 'cromo' : 'goma') : k === H.length - 2 ? 'chapa' : 'cristal';
  };
  for (let i = 0; i + 1 < Z.length; i++) for (let j = 0; j + 1 < P_.length; j++) { const t = tipo((Z[i] + Z[i + 1]) / 2, j); if (!t) continue; const q = [G[i][j], G[i][j + 1], G[i + 1][j + 1], G[i + 1][j]]; M_.par(...q, t); if (e.abierto) M_.par(q[1], q[0], q[3], q[2], t); }
}

/* ---------- piezas sobre la chapa ---------- */
// parche que sigue una superficie f(u, v); esquinas [u, v] en orden; sd refleja
function parche(b, f, q, color, nu = 4) {
  const alto = Math.max(Math.abs(q[3][1] - q[0][1]), Math.abs(q[2][1] - q[1][1])), nv = alto > .08 && alto < .6 ? Math.min(gfx.low ? 3 : 6, Math.ceil(alto / .045)) : 1;
  const P = (i, j) => { const u = i / nu, v = j / nv, a = [0, 1].map(k => mezC(mezC(q[0][k], q[1][k], u), mezC(q[3][k], q[2][k], u), v)); return f(a[0], a[1]); }, uv = [[0, 0], [1, 0], [1, 1], [0, 1]];
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = P(i, j), c = P(i + 1, j), d = P(i + 1, j + 1), g = P(i, j + 1), o = q.fuera, m = [0, 1, 2].map(k => (a[k] + d[k]) / 2), U = c.map((x, k) => x - a[k]), W = g.map((x, k) => x - a[k]), N = [U[1] * W[2] - U[2] * W[1], U[2] * W[0] - U[0] * W[2], U[0] * W[1] - U[1] * W[0]], D = N[0] * (m[0] - o[0]) + N[1] * (m[1] - o[1]) + N[2] * (m[2] - o[2]); D >= 0 ? b.quad(a, c, d, g, uv, color) : b.quad(g, d, c, a, uv, color); }
}
function detalles(S, B) {
  const e = S.e, { L, W, wz, r } = e, d = B.piezas, luz = B.luces, bajo = gfx.low, n = bajo ? 3 : 6;
  const piel = (b, fin, q, c, o, nu) => { q.fuera = [0, .45, 0]; for (const s of [-1, 1]) parche(b, (u, y) => S.piel(fin, s * u, y, o), q, c, nu || n); }, centro = (b, fin, w, y0, y1, c, o) => piel(b, fin, [[0, y0], [w, y0], [w * .97, y1], [0, y1]], c, o || .006);
  const lado = (b, q, c, o, nu) => { q.fuera = [0, .45, 0]; for (const s of [-1, 1]) parche(b, (z, y) => S.costado(s, z, y, o), q, c, nu || n); }, arriba = (b, q, c, o, nu) => { q.fuera = [0, 0, 0]; for (const s of [-1, 1]) parche(b, (x, z) => S.tapa(s * x, z, o), q, c, nu || n); };
  const raya = (z, y0, y1, z2) => lado(d, [[z - .005, y0], [z + .005, y0], [(z2 === undefined ? z : z2) + .005, y1], [(z2 === undefined ? z : z2) - .005, y1]], NEGRO_C, .002, 1), veta = (x0, z0, x1, z1, w = .006) => arriba(d, Math.abs(x1 - x0) > Math.abs(z1 - z0) ? [[x0, z0 - w], [x1, z1 - w], [x1, z1 + w], [x0, z0 + w]] : [[x0 - w, z0], [x0 + w, z0], [x1 + w, z1], [x1 - w, z1]], NEGRO_C, .003);
  const xs = [-1, 1], g = e.gy, hF = S.lado(L - e.bisel, e.yn - .12), hT = S.lado(-L + e.bisel, e.yd - .15);
  /* bajos y pasos de rueda */
  d.box(0, g + .05, 0, W * .8, .12, L * 2 - .7, GOMA_C);
  const ra = S.ra, na = bajo ? 8 : 14; for (const w of [wz, -wz]) for (const s of xs) {
    const X = a => S.lado(w + ra * Math.cos(a), r + ra * Math.sin(a)); for (let i = 0; i < na; i++) { const a = Math.PI * i / na, c = Math.PI * (i + 1) / na, p = (t, x, k = ra) => { const q = S.dobla([x, r + k * Math.sin(t), w + k * Math.cos(t)]); return [s * q[0], q[1], q[2]]; }, uv = [[0, 0], [1, 0], [1, 1], [0, 1]], pon = (b, q, col) => s > 0 ? b.quad(...q, uv, col) : b.quad(q[3], q[2], q[1], q[0], uv, col);
      { const q = [p(a, X(a)), p(a, W / 2 - .42), p(c, W / 2 - .42), p(c, X(c))]; pon(d, q, GOMA_C); pon(d, q.slice().reverse(), GOMA_C); } pon(d, [p(a, W / 2 - .42), p(c, W / 2 - .42), [s * (W / 2 - .42), r, w], [s * (W / 2 - .42), r, w]], GOMA_C);
      const an = e.plastico ? .07 : .022, b = e.plastico ? d : B.pintura, col = e.plastico ? '#1d1f21' : '#fff', o = e.plastico ? .02 : .01, Y = (t, k) => S.lado(w + k * Math.cos(t), r + k * Math.sin(t)) + o; pon(b, [p(a, Y(a, ra), ra - .004), p(c, Y(c, ra), ra - .004), p(c, Y(c, ra + an) - o * .5, ra + an), p(a, Y(a, ra + an) - o * .5, ra + an)].reverse(), col); pon(b, [p(a, Y(a, ra) - .04, ra - .004), p(c, Y(c, ra) - .04, ra - .004), p(c, Y(c, ra), ra - .004), p(a, Y(a, ra), ra - .004)].reverse(), col); }
    d.box(s * (W / 2 - .42), g + .1, w, .02, .2, ra * 2, GOMA_C);
  }
  const zb = wz - ra - .02; lado(d, [[-zb, g - .02], [zb, g - .02], [zb, g + (e.plastico ? .15 : .07)], [-zb, g + (e.plastico ? .15 : .07)]], '#191a1c', .012, 2);
  if (e.plastico) for (const f of [1, -1]) piel(d, f, [[0, g - .01], [hF + .28, g - .01], [hF + .28, g + .17], [0, g + .19]], '#1d1f21', .014);
  /* juntas, tiradores y retrovisores */
  if (!bajo || !e.simple) { const y1 = z => S.hombro(z) + .01; e.puertas.forEach((z, i) => { const tras = i === e.puertas.length - 1 && e.puertas.length > 1 && z < -wz + ra + .16; if (tras) raya(-wz + ra + .13, g + .13, r + .2, z), raya(z, r + .2, y1(z)); else raya(z, g + .12, y1(z)); });
    if (e.corredera) lado(d, [[e.corredera[1], e.belt - .2], [e.corredera[0], e.belt - .2], [e.corredera[0], e.belt - .175], [e.corredera[1], e.belt - .175]], NEGRO_C, .004, 2);
    const cx = S.media(e.z[0]) * .8, cz = L - .2, cn = S.media(cz) * .72; if (!e.abierto && !e.sinCapo) { veta(cx, e.z[0] + .1, cn, cz - .06); veta(0, cz, cn, cz - .06); } if (e.nervios) for (const x of e.nervios) arriba(B.pintura, [[x - .03, e.z[0] + .14], [x + .03, e.z[0] + .14], [x * .85 + .02, L - .3], [x * .85 - .02, L - .3]], '#fff', .02);
    if (e.z[3] > -L + .4 && !e.caja) { const x = S.media(-L + .5) * .74; veta(x, e.z[3] - .06, x, -L + .16); piel(d, -1, [[0, e.yd - .33], [x, e.yd - .33], [x, e.yd - .322], [0, e.yd - .322]], NEGRO_C, .003); } }
  for (const s of xs) {
    const ti = e.tiradores || e.puertas.slice(1).map(z => z + .16); for (const z of ti) { const y = e.gy + (S.hombro(z) - e.gy) * .8, p = S.costado(s, z, y, .012); d.box(p[0], p[1], p[2], .03, .026, .17, e.cromo ? CROMO_C : '#24272a'); }
    const z = e.z[0] - (e.espejoZ || .3), m = S.media(z), y = e.belt + .11, b = e.espejo === 'negro' ? d : B.pintura, col = e.espejo === 'negro' ? '#1b1d1f' : '#fff'; d.box(s * (m - .1), y - .06, z, .28, .03, .06, '#1a1c1e');
    if (e.espejo === 'cromo') { d.ball(s * (m + .06), y, z, .035, .065, .07, CROMO_C, 8); } else { b.ball(s * (m + .075), y, z + .01, .1, .068, .06, col, bajo ? 7 : 12); d.box(s * (m + .078), y, z - .042, .15, .095, .02, '#3a4650'); }
    if (e.barras) { const zz = [e.z[1] - .1, e.z[2] + .1], x = S.casa(.8, 1, 0)[0]; d.box(s * x, e.roof + .045, (zz[0] + zz[1]) / 2, .035, .03, zz[0] - zz[1], e.barras); for (const q of zz) d.box(s * x, e.roof + .02, q, .035, .05, .08, e.barras); }
    if (!bajo) d.box(s * W * .14, e.cowl + .018, e.z[0] + .02, W * .33, .012, .022, GOMA_C);
    for (const [x] of e.escapes || []) { if (e.electrico) break; d.cyl(s * x, g + .06, -L + .05, .043, .043, .16, CROMO_C, 10, 'z'); d.cyl(s * x, g + .06, -L - .031, .034, .034, .01, GOMA_C, 10, 'z'); }
  }
  /* morro */
  const yF = e.yn - (e.bajaFaro || .1), caja = '#2a2e32', lente = '#eef3f6', caliza = '#fff6df'; const foco = (x, y, R, cr) => { for (const s of xs) { const p = S.piel(1, s * x, y, .012), q = S.piel(1, s * x, y, -.2), A = Math.atan2(p[0] - q[0], p[2] - q[2]) * .35, dis = (b, R_, h, o, c) => { const G = new THREE.CylinderGeometry(R_, R_, h, bajo ? 10 : 18); G.rotateX(Math.PI / 2); G.rotateY(A); G.translate(p[0] + Math.sin(A) * o, p[1], p[2] + Math.cos(A) * o); b.add(G, c); }; dis(d, R + .02, .13, -.04, cr || CROMO_C); dis(d, R, .02, .025, lente); dis(luz, R * .62, .012, .036, caliza); } };
  if (e.faro === 'lagrima') { piel(d, 1, [[hF - .38, yF - .06], [hF + .22, yF - .005], [hF + .3, yF + .075], [hF - .3, yF + .05]], caja, .005); piel(d, 1, [[hF - .36, yF - .045], [hF + .18, yF + .005], [hF + .25, yF + .062], [hF - .3, yF + .036]], lente, .009); piel(luz, 1, [[hF - .3, yF - .028], [hF - .12, yF - .012], [hF - .1, yF + .03], [hF - .27, yF + .02]], caliza, .013, 2); piel(luz, 1, [[hF - .02, yF + .0], [hF + .12, yF + .012], [hF + .13, yF + .034], [hF - .01, yF + .03]], caliza, .013, 3); }
  else if (e.faro === 'lama') { piel(d, 1, [[hF - .42, yF - .02], [hF + .26, yF + .015], [hF + .3, yF + .05], [hF - .42, yF + .03]], caja, .006); piel(luz, 1, [[hF - .41, yF - .012], [hF + .24, yF + .022], [hF + .26, yF + .036], [hF - .41, yF + .008]], caliza, .012); piel(d, 1, [[hF - .2, yF - .22], [hF + .1, yF - .2], [hF + .1, yF - .1], [hF - .24, yF - .12]], caja, .006); piel(luz, 1, [[hF - .13, yF - .185], [hF - .02, yF - .18], [hF - .02, yF - .135], [hF - .13, yF - .14]], caliza, .012, 2); }
  else if (e.faro === 'caja') { piel(d, 1, [[hF - .3, yF - .09], [hF + .08, yF - .09], [hF + .08, yF + .06], [hF - .3, yF + .06]], caja, .006); piel(d, 1, [[hF - .28, yF - .075], [hF + .05, yF - .075], [hF + .05, yF + .045], [hF - .28, yF + .045]], lente, .012); piel(luz, 1, [[hF - .25, yF - .05], [hF - .1, yF - .05], [hF - .1, yF + .02], [hF - .25, yF + .02]], caliza, .017, 2); piel(d, 1, [[hF + .09, yF - .085], [hF + .24, yF - .085], [hF + .24, yF + .055], [hF + .09, yF + .055]], '#e08a2c', .01, 3); }
  else if (e.faro === 'redondo') foco(hF - .13, yF - .03, e.radioFaro || .11); else if (e.faro === 'doble') { foco(hF - .08, yF - .02, .078, '#25282b'); foco(hF - .29, yF - .02, .078, '#25282b'); }
  else if (e.faro === 'aro') { foco(hF - .12, yF - .04, .12, '#1c1f22'); for (const s of xs) { const p = S.piel(1, s * (hF - .12), yF - .04, .05), G = new THREE.TorusGeometry(.098, .011, 5, bajo ? 12 : 22); G.translate(...p); luz.add(G, caliza); } }
  const yp = e.parrillaY || (e.yn - .13), wp = hF - (e.parrillaW || .45); const barras = (k, y0, y1, w, c, o) => { for (let i = 0; i < k; i++) { const y = mezC(y0, y1, (i + .5) / k), h = (y1 - y0) / k * .22; piel(d, 1, [[0, y - h], [w, y - h], [w, y + h], [0, y + h]], c, o || .016, 3); } };
  if (e.parrilla === 'lamas') { centro(d, 1, wp, yp - .08, yp + .06, NEGRO_C, .005); barras(bajo ? 3 : 4, yp - .075, yp + .055, wp * .97, e.cromo ? CROMO_C : '#3c4045'); }
  else if (e.parrilla === 'grande') { centro(d, 1, wp + .02, yp - .25, yp + .07, e.cromo ? CROMO_C : '#2c2f33', .005); centro(d, 1, wp, yp - .235, yp + .055, NEGRO_C, .012); const k = bajo ? 5 : 9; for (let i = 0; i < k; i++) { const x = (i + .5) / k * wp; piel(d, 1, [[x - .008, yp - .23], [x + .008, yp - .23], [x + .008, yp + .05], [x - .008, yp + .05]], e.cromo ? CROMO_C : '#4a4f54', .02, 1); } }
  else if (e.parrilla === 'ancha') { centro(d, 1, hF - .2, yp - .1, yp + .05, NEGRO_C, .005); centro(d, 1, hF - .2, yp - .035, yp - .015, e.cromo ? CROMO_C : '#53585d', .014); }
  else if (e.parrilla === 'ranuras') { centro(d, 1, wp + .05, yp - .16, yp + .07, '#1b1d1f', .005); const k = 4; for (let i = 0; i < k; i++) { const x = (i + .25) / k * (wp + .02); piel(B.pintura, 1, [[x + .03, yp - .13], [x + .055, yp - .13], [x + .055, yp + .05], [x + .03, yp + .05]], '#fff', .016, 1); } }
  else if (e.parrilla === 'ovalo') { const G = new THREE.SphereGeometry(1, 18, 10); G.scale(.3, .1, .04); G.translate(0, yp, S.piel(1, 0, yp, .01)[2]); d.add(G, CROMO_C); const K = new THREE.SphereGeometry(1, 18, 10); K.scale(.27, .078, .04); K.translate(0, yp, S.piel(1, 0, yp, .022)[2]); d.add(K, NEGRO_C); }
  if (e.toma !== 0) { const t = e.toma || .13, y = g + .07; centro(d, 1, hF - (e.tomaW || .32), y, y + t, NEGRO_C, .006); if (!bajo) barras(2, y, y + t, hF - (e.tomaW || .32), '#2e3236', .012); if (e.branquias) piel(d, 1, [[hF - .25, y], [hF + .02, y + .02], [hF + .04, y + t + .06], [hF - .16, y + t + .02]], NEGRO_C, .014); if (e.antinieblas) for (const s of xs) { const p = S.piel(1, s * (hF - .14), y + t * .5, .012); d.cyl(p[0], p[1], p[2] - .02, .05, .05, .05, lente, 10, 'z'); } }
  { const y = e.matriculaY || g + (e.toma === 0 ? .16 : .24); centro(d, 1, .25, y - .055, y + .055, '#f1efe8', .03); centro(d, 1, .2, y - .02, y + .025, '#33373b', .033); const t = e.placaT || .52; piel(d, -1, [[0, t - .055], [.25, t - .055], [.25, t + .055], [0, t + .055]], '#f1efe8', .02, 2); piel(d, -1, [[0, t - .02], [.2, t - .02], [.2, t + .025], [0, t + .025]], '#33373b', .023, 2); }
  if (!bajo) { const p = S.piel(1, 0, e.yn - .035, .012); d.ball(p[0], p[1], p[2], .045, .032, .014, CROMO_C, 10); }
  if (e.parachoques === 'cromo') for (const f of [1, -1]) { piel(d, f, [[0, .34], [hF + .24, .34], [hF + .24, .43], [0, .43]], CROMO_C, .06, 8); piel(d, f, [[0, .43], [hF + .24, .43], [hF + .24, .43], [0, .43]], CROMO_C, .02); }
  if (e.parachoques === 'negro') for (const f of [1, -1]) { piel(d, f, [[0, .4], [hF + .2, .4], [hF + .2, .56], [0, .56]], '#1d1f21', .05, 8); }
  /* zaga */
  const yT = e.pilotoY || e.yd - .17, rojo = '#e01424', cr = '#6d0f16'; const R = (b, q, c, o, nu) => piel(b, -1, q, c, o, nu);
  if (e.piloto === 'ancho') { R(luz, [[hT - .3, yT - .06], [hT + .24, yT - .04], [hT + .28, yT + .06], [hT - .3, yT + .07]], cr, .005); R(luz, [[hT - .27, yT + .01], [hT + .2, yT + .015], [hT + .22, yT + .04], [hT - .27, yT + .045]], rojo, .01); R(d, [[hT - .27, yT - .045], [hT - .12, yT - .042], [hT - .12, yT - .005], [hT - .27, yT - .005]], '#e9ecee', .01, 2); }
  else if (e.piloto === 'tira') { R(luz, [[0, yT - .035], [hT + .22, yT - .02], [hT + .24, yT + .035], [0, yT + .035]], cr, .005, 8); R(luz, [[0, yT - .01], [hT + .2, yT], [hT + .21, yT + .02], [0, yT + .012]], rojo, .01, 8); }
  else if (e.piloto === 'columna') { const y0 = e.columna[0], y1 = e.columna[1]; R(luz, [[hT - .1, y0], [hT + .1, y0], [hT + .1, y1], [hT - .08, y1]], cr, .006, 3); R(luz, [[hT - .06, y0 + (y1 - y0) * .5], [hT + .06, y0 + (y1 - y0) * .5], [hT + .06, y1 - .03], [hT - .05, y1 - .03]], rojo, .011, 3); R(d, [[hT - .07, y0 + .03], [hT + .06, y0 + .03], [hT + .06, y0 + (y1 - y0) * .22], [hT - .07, y0 + (y1 - y0) * .22]], '#e9ecee', .011, 2); R(d, [[hT - .07, y0 + (y1 - y0) * .26], [hT + .06, y0 + (y1 - y0) * .26], [hT + .06, y0 + (y1 - y0) * .46], [hT - .07, y0 + (y1 - y0) * .46]], '#e08a2c', .011, 2); }
  else for (const s of xs) for (const x of e.piloto === 'redondos' ? [hT - .1, hT - .3] : [hT - .12]) { const p = S.piel(-1, s * x, yT, .01), K = e.piloto === 'redondos' ? .075 : .062; d.cyl(p[0], p[1], p[2] + .02, K + .014, K + .014, .06, e.cromo ? CROMO_C : '#1c1e20', 14, 'z'); luz.cyl(p[0], p[1], p[2] - .016, K * .82, K * .82, .02, rojo, 14, 'z'); }
  if (e.difusor) { R(d, [[0, g], [hT - .1, g], [hT - .16, g + .17], [0, g + .17]], NEGRO_C, .008); for (const x of [.0, .22, .44]) for (const s of x ? xs : [1]) { const p = S.piel(-1, s * x, g + .06, .03); d.box(p[0], p[1], p[2] + .06, .012, .13, .22, '#2b2e32'); } }
  if (e.aleron) { const [z, y, w, c] = e.aleron; (c ? d : B.pintura).box(0, y, z, w, .028, .27, c || '#fff'); const pie = z > e.z[3] ? S.techo(z) : S.lomo(z); for (const s of xs) { (c ? d : B.pintura).box(s * w / 2, y - .02, z, .02, .12, .3, c || '#fff'); d.box(s * w * .33, (y + pie) / 2, z + .02, .03, y - pie, .12, '#1c1e21'); } }
  if (e.labioT) { const q = [[0, -L + .2], [S.media(-L + .3) * .82, -L + .24], [S.media(-L + .3) * .82, -L + .1], [0, -L + .05]]; arriba(B.pintura, q, '#fff', .035); }
  if (e.tomaLado) lado(d, [[e.tomaLado[1], e.gy + .22], [e.tomaLado[0], e.gy + .34], [e.tomaLado[0] - .06, S.hombro(e.tomaLado[0]) - .08], [e.tomaLado[1] + .02, S.hombro(e.tomaLado[1]) - .05]], NEGRO_C, .014, 5);
  if (e.persiana) for (let k = 0; k < 4; k++) { const z = mezC(e.z[2], e.z[3], .3 + k * .17), p = S.casa(.0, 1, z); d.box(0, p[1] + .025, z, W * .52, .014, .12, '#17191b'); }
  if (e.bandas) for (const x of [.17]) { arriba(d, [[x - .085, e.z[0] + .12], [x + .085, e.z[0] + .12], [x + .075, L - .12], [x - .075, L - .12]], e.bandas, .004); }
}

export { CROMO_C, Malla, NEGRO_C, POR_DEFECTO, chapa, detalles, habitaculo, parche, superficie };
