/* El suelo de la Bóveda Cero (losas de 1,3 m) y su zona central de 2,6 x 2,6 m preparada para reventar.
   abreBoquete(k), de 0 a 1: grietas → las losas se levantan → se hunden → hierros doblados, cascotes, polvo y la fresa asomando.
   Con k = 0 la zona es un trozo de suelo más: no se nota nada. */
import { clamp } from '../../nucleo/utiles.js';
import { canvasTex, gfx, seeded } from '../../motor/gfx.js';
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
function pozoBQ(G, OBS) {
  const r = seeded(33), n = gfx.low ? 14 : 28, aro = [], pos = [[], []], uv = [[], []];
  for (let i = 0; i < n; i++) { const a = i / n * 6.283, q = 1.0 + r() * .22; aro.push([BQ.x + Math.cos(a) * q, BQ.z + Math.sin(a) * q]); }
  const capas = [[0, 1], [-.3, 1], [-.9, .86], [-1.55, .66]];
  const pt = (i, j) => { const [x, z] = aro[i % n], [y, f] = capas[j]; return [BQ.x + (x - BQ.x) * f, y, BQ.z + (z - BQ.z) * f]; };
  for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) {
    const m = j ? 1 : 0, q = [pt(i, j), pt(i + 1, j), pt(i + 1, j + 1), pt(i, j + 1)], u = [[i * .3, -capas[j][0]], [(i + 1) * .3, -capas[j][0]], [(i + 1) * .3, -capas[j + 1][0]], [i * .3, -capas[j + 1][0]]];
    for (const t of [0, 1, 2, 0, 2, 3]) { pos[m].push(...q[t]); uv[m].push(...u[t]); }
  }
  for (let i = 0; i < n; i++) for (const q of [pt(i, 3), [BQ.x, -1.6, BQ.z], pt(i + 1, 3)]) { pos[1].push(...q); uv[1].push(q[0] * .7, q[2] * .7); }
  // corona plana entre el borde roto y el cuadrado, para que no se vea el vacío
  for (let i = 0; i < n; i++) {
    const fuera = p => { const dx = p[0] - BQ.x, dz = p[2] - BQ.z, f = BQ.M / Math.max(Math.abs(dx), Math.abs(dz)); return [BQ.x + dx * f, -.165, BQ.z + dz * f]; };
    const a = pt(i, 0), b = pt(i + 1, 0); a[1] = b[1] = -.165;
    for (const q of [a, fuera(a), fuera(b), a, fuera(b), b]) { pos[1].push(...q); uv[1].push(q[0] * .7, q[2] * .7); }
  }
  const hormi = mallaBQ(OBS.mats.md_hormigon, pos[0], uv[0], '#a8a49c'), tierra = mallaBQ(OBS.mats.md_tierra, pos[1], uv[1], '#6a5240');
  // el pozo se mira por dentro: material propio a dos caras (clonar el compartido no vale en calidad mínima)
  for (const m of [hormi, tierra]) m.material = new THREE.MeshLambertMaterial({ map: m.material.map, vertexColors: true, side: THREE.DoubleSide });
  G.add(hormi, tierra);
  // resplandor de los focos de abajo
  const gl = canvasTex(128, 128, g => { const d = g.createRadialGradient(64, 64, 4, 64, 64, 64); d.addColorStop(0, 'rgba(255,214,140,1)'); d.addColorStop(1, 'rgba(255,150,60,0)'); g.fillStyle = d; g.fillRect(0, 0, 128, 128); });
  const luz = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.7), new THREE.MeshBasicMaterial({ map: gl, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  luz.rotation.x = -Math.PI / 2; luz.position.set(BQ.x, -1.45, BQ.z); G.add(luz);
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
// cabeza de corte: tambor con cortadores de disco, picas de widia y el piloto del centro
function fresaBQ(G, OBS) {
  const g = new THREE.Group(), L = loteD(null), acero = '#6e767c', widia = '#d8dde0';
  L.cil('metal', 0, -.62, 0, .2, .2, .62, '#c8781c', 20).cil('metal', 0, -.27, 0, .3, .24, .1, '#3f464c', 24).cil('metal', 0, -.13, 0, .44, .44, .18, acero, 28);
  L.toro('metal', 0, -.05, 0, .43, .022, '#c8781c', 'y', Math.PI * 2, 32);
  for (let i = 0; i < 3; i++) {
    const a = i * 2.094;
    L.caja('metal', Math.sin(a) * .22, -.015, Math.cos(a) * .22, .1, .06, .42, '#4a5157', a);
    for (let j = 0; j < 4; j++) { const q = .1 + j * .095, b = a + 1.047 + j * .12; L.add('metal', new THREE.ConeGeometry(.032, .085, 6).translate(Math.sin(b) * q, .0, Math.cos(b) * q), widia); }
    for (const q of [.16, .33]) L.cil('metal', Math.sin(a) * q, .03, Math.cos(a) * q, .07, .07, .028, '#aab1b6', 14, 'x');
  }
  for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; L.caja('metal', Math.sin(a) * .445, -.09, Math.cos(a) * .445, .05, .1, .05, widia, a, .5); }
  L.cil('metal', 0, .06, 0, .07, .07, .14, '#8a9298', 12).add('metal', new THREE.ConeGeometry(.07, .14, 10).translate(0, .2, 0), widia);
  L.mete(g, OBS.mats); g.position.set(BQ.x - .1, -1.6, BQ.z + .08); g.rotation.set(.16, 0, -.12); G.add(g); return g;
}
function polvoBQ(G) {
  const t = canvasTex(128, 128, g => { const r = seeded(8); for (let i = 0; i < 26; i++) { const x = 34 + r() * 60, y = 34 + r() * 60, q = 14 + r() * 24, d = g.createRadialGradient(x, y, 0, x, y, q); d.addColorStop(0, 'rgba(255,255,255,.3)'); d.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = d; g.fillRect(0, 0, 128, 128); } });
  const r = seeded(12);
  return Array.from({ length: gfx.low ? 7 : 16 }, () => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, color: 0x8d8070, transparent: true, depthWrite: false, opacity: 0 }));
    s.userData = { a: r() * 6.283, q: .2 + r() * 1.5, y: .15 + r() * .9, v: r(), s: .7 + r() * 1.2 }; G.add(s); return s;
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
  m.fresa.visible = k > .7; m.fresa.position.y = -1.55 + 1.4 * sBQ(k, .75, 1);
  ponPolvoBQ(0);
}
function ponPolvoBQ(t) {
  const k = BQ.k, m = BQ.m, fuerza = sBQ(k, .12, .5) * (1 - sBQ(k, .8, 1) * .55);
  for (const s of m.polvo) {
    const u = s.userData, f = (t * .08 + u.v) % 1;
    s.position.set(BQ.x + Math.cos(u.a) * u.q * (.6 + k * .5), u.y * (.3 + k * .7) + f * .35, BQ.z + Math.sin(u.a) * u.q * (.6 + k * .5));
    s.scale.setScalar(u.s * (.5 + k * .8) + f * .3); s.material.opacity = fuerza * (.34 - .2 * sBQ(k, .7, 1)) * Math.sin(f * Math.PI * .9 + .15);
  }
}

// la misión: k de 0 (suelo intacto) a 1 (boquete abierto)
function abreBoquete(k) { BQ.k = clamp(k, 0, 1); if (BQ.OBS) ponBQ(); }

function montaBoquete(OBS) {
  BQ.OBS = OBS; BQ.m = null;
  const M = BQ.M;
  const g = new THREE.PlaneGeometry(2 * M, 2 * M); g.rotateX(-Math.PI / 2); g.translate(BQ.x, 0, BQ.z);
  const u = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, ...uvBQ(p.getX(i), p.getZ(i)));
  const c = new THREE.Color(TINTE_BQ).convertSRGBToLinear(), col = []; for (let i = 0; i < p.count; i++) col.push(c.r, c.g, c.b);
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const plano = OBS.boqueteLiso = new THREE.Mesh(g, OBS.mats.md_losa); OBS.grupo('s_boveda').add(plano);
  // un tornillo perdido bajo el suelo hace girar la fresa y mueve el polvo
  const giro = new THREE.Mesh(new THREE.BoxGeometry(.01, .01, .01), OBS.mats.liso); giro.position.set(BQ.x - M, -.02, BQ.z - M); giro.frustumCulled = false; OBS.grupo('s_boveda').add(giro);
  animaD(giro, (t, dt) => { if (BQ.m && BQ.k > 0) { BQ.m.fresa.rotation.y += dt * 2.5; ponPolvoBQ(t); } });
  if (BQ.k > 0) ponBQ();
}

export { montaBoquete, sueloBovedaD };
