/* El suelo de la Bóveda Cero (losas de 1,3 m) y su zona central de 2,6 x 2,6 m preparada para reventar.
   abreBoquete(k), de 0 a 1: grietas → las losas se levantan → se hunden → hierros doblados, cascotes, polvo y la fresa asomando.
   Con k = 0 la zona es un trozo de suelo más: no se nota nada. */
import { clamp } from '../../nucleo/utiles.js';
import { canvasTex, gfx, seeded } from '../../motor/gfx.js';
import { OX_S } from './sotano_plano.js';
import { animaD, loteD } from './mat_d.js';

const BQ = { k: 0, x: 12.9, z: -18.2, M: 1.3, m: null, OBS: null };
const TINTE_BQ = '#8b8a88';
const sBQ = (k, a, b) => { const t = clamp((k - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const uvBQ = (x, z) => [(x - BQ.x + BQ.M) / 1.3, (z - BQ.z + BQ.M) / 1.3];

// suelo de la sala menos el cuadrado central
function sueloBovedaD(K, s) {
  const x0 = BQ.x - BQ.M, x1 = BQ.x + BQ.M, z0 = BQ.z - BQ.M, z1 = BQ.z + BQ.M, B = K.lote(13, -21, 'md_losa');
  for (const [a, b, c, d] of [[s.x0, x0, s.z0, s.z1], [x1, s.x1, s.z0, s.z1], [x0, x1, s.z0, z0], [x0, x1, z1, s.z1]])
    B.quad([a, 0, c], [a, 0, d], [b, 0, d], [b, 0, c], [uvBQ(a, c), uvBQ(a, d), uvBQ(b, d), uvBQ(b, c)], TINTE_BQ);
}

function mallaBQ(mat, pos, uv, col) {
  const g = new THREE.BufferGeometry(), n = pos.length / 3;
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv || new Array(n * 2).fill(0), 2));
  const c = new THREE.Color(col).convertSRGBToLinear(), cs = [];
  for (let i = 0; i < n; i++) cs.push(c.r, c.g, c.b);
  g.setAttribute('color', new THREE.Float32BufferAttribute(cs, 3));
  g.computeVertexNormals();
  return new THREE.Mesh(g, mat);
}

/* ---------- losas partidas: una sola malla por material que se deforma a mano ---------- */
function trozosBQ(OBS) {
  const r = seeded(77), N = gfx.low ? 4 : 6, P = [], M = BQ.M;
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
    const bx = i === 0 || i === N, bz = j === 0 || j === N;
    P.push([BQ.x - M + 2 * M * i / N + (bx ? 0 : (r() - .5) * .3), BQ.z - M + 2 * M * j / N + (bz ? 0 : (r() - .5) * .3)]);
  }
  const trozos = [], tp = [], tu = [], lp = [];
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const a = P[j * (N + 1) + i], b = P[j * (N + 1) + i + 1], c = P[(j + 1) * (N + 1) + i + 1], d = P[(j + 1) * (N + 1) + i];
    for (const tri of r() < .5 ? [[a, d, c], [a, c, b]] : [[a, d, b], [b, d, c]]) {
      const cx = (tri[0][0] + tri[1][0] + tri[2][0]) / 3, cz = (tri[0][1] + tri[1][1] + tri[2][1]) / 3;
      const t = { cx, cz, d: Math.hypot(cx - BQ.x, cz - BQ.z) / M, t0: tp.length, l0: lp.length, s: [r(), r(), r()] };
      for (const q of tri) { tp.push(q[0], 0, q[1]); tu.push(...uvBQ(q[0], q[1])); }
      for (let e = 0; e < 3; e++) { const p = tri[e], q = tri[(e + 1) % 3]; lp.push(p[0], 0, p[1], p[0], -.16, p[1], q[0], -.16, q[1], p[0], 0, p[1], q[0], -.16, q[1], q[0], 0, q[1]); }
      t.t1 = tp.length; t.l1 = lp.length; trozos.push(t);
    }
  }
  const top = mallaBQ(OBS.mats.md_losa, tp, tu, TINTE_BQ), lado = mallaBQ(OBS.mats.liso, lp, null, '#8d8478');
  for (const m of [top, lado]) { m.userData.base = m.geometry.attributes.position.array.slice(); m.frustumCulled = false; }
  return { trozos, top, lado };
}
const vBQ = new THREE.Vector3(), eBQ = new THREE.Euler();
function deformaBQ(T_, k) {
  const sube = sBQ(k, .2, .55), cae = sBQ(k, .52, .82);
  // al levantarse se llenan de polvo y pierden el pulido
  const C = T_.top.geometry.attributes.color, base = new THREE.Color(TINTE_BQ).convertSRGBToLinear().multiplyScalar(1 - sube * .45);
  for (let i = 0; i < C.count; i++) C.setXYZ(i, base.r, base.g, base.b);
  C.needsUpdate = true;
  for (const t of T_.trozos) {
    const dx = t.cx - BQ.x, dz = t.cz - BQ.z, L = Math.hypot(dx, dz) || 1, cerca = clamp(1.15 - t.d, 0, 1);
    const dentro = t.d < .74, c = dentro ? clamp(cae * 1.5 - t.d * .6 - t.s[0] * .15, 0, 1) : 0;
    const y = sube * (cerca * .34 + t.s[1] * .05) * (1 - c) - c * (1.25 - t.s[2] * .25);
    // las del borde se levantan hacia fuera; las de dentro se vuelcan sin orden
    const inc = sube * (dentro ? .25 : .34 * clamp(1.3 - t.d, 0, 1)) + c * .7;
    eBQ.set(dentro ? (t.s[0] - .5) * inc * 2 : -dz / L * inc, c * (t.s[1] - .5) * 2, dentro ? (t.s[2] - .5) * inc * 2 : dx / L * inc);
    const jx = dentro ? -dx * c * .25 : dx / L * sube * .06, jz = dentro ? -dz * c * .25 : dz / L * sube * .06;
    for (const [m, a, b] of [[T_.top, t.t0, t.t1], [T_.lado, t.l0, t.l1]]) {
      const P = m.geometry.attributes.position.array, B = m.userData.base;
      for (let i = a; i < b; i += 3) {
        vBQ.set(B[i] - t.cx, B[i + 1], B[i + 2] - t.cz).applyEuler(eBQ);
        P[i] = vBQ.x + t.cx + jx; P[i + 1] = vBQ.y + y + .002; P[i + 2] = vBQ.z + t.cz + jz;
      }
    }
  }
  for (const m of [T_.top, T_.lado]) { m.geometry.attributes.position.needsUpdate = true; m.geometry.computeVertexNormals(); }
}

/* ---------- grietas que se van abriendo desde el centro ---------- */
function grietasBQ() {
  const r = seeded(91), seg = [];
  const rama = (x, z, a, d, w, paso) => {
    for (let i = 0; i < paso; i++) {
      a += (r() - .5) * .9; const l = .12 + r() * .14, nx = x + Math.cos(a) * l, nz = z + Math.sin(a) * l, ww = w * (1 - i / paso * .75);
      seg.push({ x, z, nx, nz, w: ww, d }); d += l; x = nx; z = nz;
      if (r() < .16 && paso - i > 3) rama(x, z, a + (r() < .5 ? 1 : -1) * (.7 + r()), d, ww * .7, (paso - i) >> 1);
    }
  };
  for (let i = 0; i < 11; i++) rama(BQ.x + (r() - .5) * .2, BQ.z + (r() - .5) * .2, i / 11 * 6.283 + r() * .3, 0, .055 + r() * .025, 7 + (r() * 6 | 0));
  seg.sort((a, b) => a.d - b.d);
  const haz = lista => {
    const p = [];
    for (const s of lista) { const l = Math.hypot(s.nx - s.x, s.nz - s.z), u = -(s.nz - s.z) / l * s.w / 2, v = (s.nx - s.x) / l * s.w / 2; p.push(s.x + u, .006, s.z + v, s.nx + u, .006, s.nz + v, s.nx - u, .006, s.nz - v, s.x + u, .006, s.z + v, s.nx - u, .006, s.nz - v, s.x - u, .006, s.z - v); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0x050403, side: THREE.DoubleSide })); m.userData.n = lista.length; return m;
  };
  const dentro = s => Math.hypot(s.nx - BQ.x, s.nz - BQ.z) < 1.2;
  return [haz(seg.filter(dentro)), haz(seg.filter(s => !dentro(s)))];
}

/* ---------- el agujero: canto de la solera, tierra, hierros, cascotes y la fresa ---------- */
// capas del corte, de arriba abajo: [hasta qué hondo, radio relativo, material, color]
const CAPAS_BQ = [
  [-.24, 1.0, 'md_hormigon', '#b6b3aa'], [-.3, .97, 'md_hormigon', '#3f3c38'], [-.55, .99, 'md_hormigon', '#8a8478'],
  [-.95, .9, 'md_tierra', '#85705a'], [-1.3, .8, 'md_tierra', '#5e4e40'], [-1.75, .66, 'md_tierra', '#3d3630'],
];
function pozoBQ(G, OBS) {
  const r = seeded(33), n = gfx.low ? 16 : 30, aro = [], pos = { md_hormigon: [], md_tierra: [] }, uv = { md_hormigon: [], md_tierra: [] }, col = { md_hormigon: [], md_tierra: [] }, c = new THREE.Color();
  for (let i = 0; i < n; i++) { const a = i / n * 6.283, q = 1.0 + r() * .22; aro.push([BQ.x + Math.cos(a) * q, BQ.z + Math.sin(a) * q]); }
  // cada anillo ondula por su cuenta: los estratos no salen a regla
  const anillos = [[0, 1], ...CAPAS_BQ].map(([y, f], j) => aro.map(([x, z]) => { const g = j ? f + (r() - .5) * .1 : f; return [BQ.x + (x - BQ.x) * g, y + (j > 0 && j < CAPAS_BQ.length ? (r() - .5) * .11 : 0), BQ.z + (z - BQ.z) * g]; }));
  const punto = (m, p, u, v, tono, luz) => { pos[m].push(...p); uv[m].push(u, v); c.set(tono).convertSRGBToLinear().multiplyScalar(luz); col[m].push(c.r, c.g, c.b); };
  CAPAS_BQ.forEach(([, , m, tono], j) => {
    for (let i = 0; i < n; i++) {
      const q = [anillos[j][i], anillos[j][(i + 1) % n], anillos[j + 1][(i + 1) % n], anillos[j + 1][i]];
      // sombreado cocido: cada cara del corte recibe su luz y el fondo se oscurece
      const cara = .8 + .22 * Math.sin(i / n * 6.283 + .9) + (i % 2 ? .06 : -.06);
      for (const t of [0, 1, 2, 0, 2, 3]) { const p = q[t]; punto(m, p, (i + (t === 1 || t === 2 ? 1 : 0)) * .3, p[1], tono, cara * (1.05 + p[1] * .3)); }
    }
  });
  const fondo = anillos[CAPAS_BQ.length];
  for (let i = 0; i < n; i++) for (const p of [fondo[i], [BQ.x, -1.8, BQ.z], fondo[(i + 1) % n]]) punto('md_tierra', p, p[0] * .7, p[2] * .7, '#2a2521', .6);
  // corona plana entre el borde roto y el cuadrado, para que no se vea el vacío
  for (let i = 0; i < n; i++) {
    const fuera = p => { const dx = p[0] - BQ.x, dz = p[2] - BQ.z, f = BQ.M / Math.max(Math.abs(dx), Math.abs(dz)); return [BQ.x + dx * f, -.165, BQ.z + dz * f]; };
    const a = anillos[0][i].slice(), b = anillos[0][(i + 1) % n].slice(); a[1] = b[1] = -.165;
    for (const p of [a, fuera(a), fuera(b), a, fuera(b), b]) punto('md_hormigon', p, p[0] * .7, p[2] * .7, '#77736a', 1);
  }
  for (const m in pos) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos[m], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv[m], 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col[m], 3));
    // sin luces de la sala (teñían el pozo de rojo): la sombra va en los vértices
    G.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: OBS.mats[m].map, vertexColors: true, side: THREE.DoubleSide })));
  }
  // piedras y ladrillo viejo asomando en las capas, y varillas cortadas del mallazo
  const L = loteD(null);
  for (let i = 0; i < (gfx.low ? 30 : 80); i++) {
    const a = r() * 6.283, y = -.32 - r() * 1.25, q = (1.04 - Math.max(0, -y - .5) * .3) * (.98 + r() * .1), s = .03 + r() * r() * .1;
    L.bola(y > -.55 ? 'md_hormigon' : 'md_tierra', BQ.x + Math.cos(a) * q, y, BQ.z + Math.sin(a) * q, s * 1.3, s * .8, s, y > -.55 ? '#a49e90' : y > -1 ? '#9a826a' : '#7a4434');
  }
  for (let i = 0; i < (gfx.low ? 12 : 26); i++) { const a = r() * 6.283, x = BQ.x + Math.cos(a) * 1.05, z = BQ.z + Math.sin(a) * 1.05; L.tubo('metal', [[x + Math.cos(a) * .1, -.13, z + Math.sin(a) * .1], [x - Math.cos(a) * (.08 + r() * .16), -.13 - r() * .08, z - Math.sin(a) * (.08 + r() * .16)]], .012, '#8a5a3a', 2); }
  L.mete(G, OBS.mats);
  // resplandor de los focos de abajo
  const gl = canvasTex(128, 128, g => { const d = g.createRadialGradient(64, 64, 4, 64, 64, 64); d.addColorStop(0, 'rgba(255,238,205,.55)'); d.addColorStop(1, 'rgba(255,225,180,0)'); g.fillStyle = d; g.fillRect(0, 0, 128, 128); });
  const luz = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.7), new THREE.MeshBasicMaterial({ map: gl, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  luz.rotation.x = -Math.PI / 2; luz.position.set(BQ.x, -1.55, BQ.z); G.add(luz);
  return { aro, gl };
}
function hierrosBQ(G, OBS, aro) {
  const r = seeded(51), L = loteD(null);
  for (let i = 0; i < aro.length; i += gfx.low ? 1 : 2) {
    const [x, z] = aro[i], dx = BQ.x - x, dz = BQ.z - z, l = Math.hypot(dx, dz), u = dx / l, w = dz / l, largo = .3 + r() * .55, dobla = (r() - .25) * .9;
    L.tubo('metal', [[x - u * .1, -.12, z - w * .1], [x + u * largo * .4, -.11, z + w * largo * .4], [x + u * largo * .75 + (r() - .5) * .1, -.1 + dobla * .5, z + w * largo * .75], [x + u * largo + (r() - .5) * .25, dobla, z + w * largo + (r() - .5) * .25]], .019, r() < .5 ? '#8a4a26' : '#6a3a22', 10);
  }
  const g = new THREE.Group(); L.mete(g, OBS.mats); G.add(g); return g;
}
function cascotesBQ(G, OBS) {
  const r = seeded(63), L = loteD(null), n = gfx.low ? 45 : 110;
  for (let i = 0; i < n; i++) {
    const a = r() * 6.283, q = 1.08 + r() * r() * 1.1, s = .02 + r() * r() * .13, x = BQ.x + Math.cos(a) * q, z = BQ.z + Math.sin(a) * q;
    L.bola(i % 3 ? 'md_hormigon' : 'md_tierra', x, s * .45 + Math.max(0, 1.5 - q) * .12, z, s * (1 + r()), s * .65, s * (.8 + r() * .6), i % 3 ? '#8f8b84' : '#6e5440');
  }
  // en el fondo del pozo
  for (let i = 0; i < n / 3; i++) { const a = r() * 6.283, q = r() * .65, s = .06 + r() * .14; L.bola('md_hormigon', BQ.x + Math.cos(a) * q, -1.45 + (.6 - q) * .2, BQ.z + Math.sin(a) * q, s * 1.4, s * .5, s, '#6c675f'); }
  const g = new THREE.Group(); L.mete(g, OBS.mats); G.add(g); return g;
}
// cabeza de corte: corona de picas, tres brazos con cortadores, piloto cónico, tambor y barrena helicoidal
function fresaBQ(G, OBS) {
  const g = new THREE.Group(), L = loteD(null), cuerpo = '#343b42', acero = '#6f7981', widia = '#e8ecee', naranja = '#c8781c';
  const pica = (x, y, z, r, h, inc, a) => L.add('metal', new THREE.ConeGeometry(r, h, gfx.low ? 4 : 7).rotateX(inc).rotateY(a).translate(x, y, z), widia);
  L.cil('metal', 0, -.3, 0, .68, .68, .34, cuerpo, 32).cil('metal', 0, -.09, 0, .68, .56, .09, acero, 32).cil('metal', 0, -.045, 0, .54, .54, .02, '#2a2f34', 32);
  L.toro('metal', 0, -.17, 0, .685, .03, naranja, 'y', Math.PI * 2, 40).toro('metal', 0, -.45, 0, .66, .035, acero, 'y', Math.PI * 2, 40);
  // picas de la corona, inclinadas hacia fuera
  for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283, x = Math.sin(a) * .64, z = Math.cos(a) * .64; L.cil('metal', x, -.08, z, .055, .045, .09, '#2a2f34', 8); pica(x * 1.04, .045, z * 1.04, .045, .17, .42, a); }
  // bocas de desescombro por el canto
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; L.caja('metal', Math.sin(a) * .68, -.31, Math.cos(a) * .68, .14, .18, .03, '#171a1d', a).caja('metal', Math.sin(a + .2) * .695, -.31, Math.cos(a + .2) * .695, .03, .3, .03, acero, a); }
  for (let i = 0; i < 3; i++) {
    const a = i * 2.094;
    L.caja('metal', Math.sin(a) * .3, -.01, Math.cos(a) * .3, .13, .08, .52, acero, a);
    for (let j = 0; j < 4; j++) { const q = .18 + j * .11; pica(Math.sin(a) * q, .09, Math.cos(a) * q, .042, .13, .15, a); }
    // cortadores de disco entre brazo y brazo
    for (const [q, d] of [[.24, .85], [.44, 1.25]]) { const x = Math.sin(a + d) * q, z = Math.cos(a + d) * q; L.cil('metal', x, -.02, z, .05, .05, .06, '#2a2f34', 8); for (const e of [-.025, .025]) L.add('metal', new THREE.CylinderGeometry(.095, .095, .022, gfx.low ? 8 : 16).rotateZ(Math.PI / 2).translate(e, 0, 0).rotateY(a + d).translate(x, .02, z), e < 0 ? acero : widia); }
  }
  L.cil('metal', 0, .04, 0, .13, .11, .1, cuerpo, 16).add('metal', new THREE.ConeGeometry(.11, .24, gfx.low ? 8 : 14).translate(0, .21, 0), widia);
  // eje con su hélice de barrena
  L.cil('metal', 0, -.95, 0, .2, .2, .96, naranja, 18);
  const n = gfx.low ? 30 : 64, p = [];
  const pt = (i, q) => { const a = i / n * Math.PI * 6; return [Math.sin(a) * q, -1.4 + i / n * .9, Math.cos(a) * q]; };
  for (let i = 0; i < n; i++) { const A = pt(i, .19), B = pt(i, .46), C = pt(i + 1, .46), D = pt(i + 1, .19); p.push(...A, ...B, ...C, ...A, ...C, ...D, ...A, ...C, ...B, ...A, ...D, ...C); }
  const h = new THREE.BufferGeometry(); h.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); h.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(p.length / 3 * 2).fill(0), 2)); h.computeVertexNormals();
  L.add('metal', h, acero);
  L.mete(g, OBS.mats); g.position.set(BQ.x - .06, -1.8, BQ.z + .05); g.rotation.set(.09, 0, -.07); G.add(g); return g;
}
function polvoBQ(G) {
  const t = canvasTex(128, 128, g => { const r = seeded(8); for (let i = 0; i < 26; i++) { const x = 34 + r() * 60, y = 34 + r() * 60, q = 14 + r() * 24, d = g.createRadialGradient(x, y, 0, x, y, q); d.addColorStop(0, 'rgba(255,255,255,.3)'); d.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = d; g.fillRect(0, 0, 128, 128); } });
  const r = seeded(12);
  return Array.from({ length: gfx.low ? 7 : 16 }, () => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, color: 0x8d8070, transparent: true, depthWrite: false, opacity: 0 }));
    s.userData = { a: r() * 6.283, q: .95 + r() * 1.0, y: .15 + r() * .9, v: r(), s: .7 + r() * 1.2 }; G.add(s); return s;
  });
}

function construyeBQ() {
  const OBS = BQ.OBS, G = new THREE.Group(); OBS.grupo('s_boveda').add(G);
  const tz = trozosBQ(OBS), grietas = grietasBQ(), pozo = new THREE.Group(); G.add(tz.top, tz.lado, ...grietas, pozo);
  const { aro, gl } = pozoBQ(pozo, OBS);
  const hierros = hierrosBQ(G, OBS, aro), cascotes = cascotesBQ(G, OBS), fresa = fresaBQ(G, OBS), polvo = polvoBQ(G);
  BQ.m = { G, tz, grietas, pozo, hierros, cascotes, fresa, polvo, gl };
}
function ponBQ() {
  const k = BQ.k, V = BQ.OBS.boqueteLiso;
  V.visible = k <= 0;
  if (!BQ.m) { if (k <= 0) return; construyeBQ(); }
  const m = BQ.m; m.G.visible = k > 0; if (k <= 0) return;
  deformaBQ(m.tz, k);
  m.grietas.forEach((g, i) => { g.geometry.setDrawRange(0, Math.round(g.userData.n * clamp(k / (i ? .5 : .25), 0, 1)) * 6); g.visible = i ? true : k < .3; });
  m.pozo.visible = k > .2;
  m.hierros.visible = k > .45; m.hierros.position.y = -(1 - sBQ(k, .45, .7)) * .12;
  m.cascotes.visible = k > .3; m.cascotes.scale.y = .2 + .8 * sBQ(k, .3, .7);
  m.fresa.visible = k > .7; m.fresa.position.y = -1.75 + 1.63 * sBQ(k, .72, 1);
  ponPolvoBQ(0);
}
function ponPolvoBQ(t) {
  const k = BQ.k, m = BQ.m, fuerza = sBQ(k, .12, .5) * (1 - sBQ(k, .8, 1) * .55);
  for (const s of m.polvo) {
    const u = s.userData, f = (t * .08 + u.v) % 1;
    s.position.set(BQ.x + Math.cos(u.a) * u.q * (.6 + k * .5), u.y * (.3 + k * .7) + f * .35, BQ.z + Math.sin(u.a) * u.q * (.6 + k * .5));
    s.scale.setScalar(u.s * (.5 + k * .8) + f * .3); s.material.opacity = fuerza * (.22 - .14 * sBQ(k, .7, 1)) * Math.sin(f * Math.PI * .9 + .15);
  }
}

// la misión: k de 0 (suelo intacto) a 1 (boquete abierto)
function abreBoquete(k) { BQ.k = clamp(k, 0, 1); if (BQ.OBS) { ponBQ(); cercaBQ(); } }
// con k > .6 no se puede pisar: tres cajas que redondean el borde (bajas, la cámara no las nota)
function cercaBQ() {
  const hay = BQ.k > .6;
  BQ.cajas.forEach(([q, w, d]) => { q.x0 = hay ? OX_S + BQ.x - w / 2 : -1e9; q.x1 = hay ? OX_S + BQ.x + w / 2 : -1e9; q.z0 = BQ.z - d / 2; q.z1 = BQ.z + d / 2; });
}
// dónde hacer aparecer al jugador al salir del boquete (x en coordenadas del mundo, «a» mirando al agujero)
const salidaBoquete = { x: OX_S + BQ.x - 2.2, z: BQ.z, a: Math.PI / 2 };

function montaBoquete(K) {
  const OBS = BQ.OBS = K.OB; BQ.m = null;
  BQ.cajas = [[2.5, 1.3], [1.3, 2.5], [1.96, 1.96]].map(([w, d]) => [K.solido(BQ.x, BQ.z, w, d, 1.1), w, d]);
  cercaBQ();
  const M = BQ.M;
  const g = new THREE.PlaneGeometry(2 * M, 2 * M); g.rotateX(-Math.PI / 2); g.translate(BQ.x, 0, BQ.z);
  const u = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, ...uvBQ(p.getX(i), p.getZ(i)));
  const c = new THREE.Color(TINTE_BQ).convertSRGBToLinear(), col = []; for (let i = 0; i < p.count; i++) col.push(c.r, c.g, c.b);
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const plano = OBS.boqueteLiso = new THREE.Mesh(g, OBS.mats.md_losa); OBS.grupo('s_boveda').add(plano);
  // un tornillo perdido bajo el suelo hace girar la fresa y mueve el polvo
  const giro = new THREE.Mesh(new THREE.BoxGeometry(.01, .01, .01), OBS.mats.liso); giro.position.set(BQ.x - M, -.02, BQ.z - M); giro.frustumCulled = false; OBS.grupo('s_boveda').add(giro);
  animaD(giro, (t, dt) => { if (BQ.m && BQ.k > 0) { BQ.m.fresa.rotation.y += dt * 3.2; ponPolvoBQ(t); } });
  if (BQ.k > 0) ponBQ();
}

export { abreBoquete, montaBoquete, salidaBoquete, sueloBovedaD };
