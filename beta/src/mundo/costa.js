/* Orilla de la isla: acantilado de roca donde la ciudad queda alta, playa al pie, pretil arriba y escaleras para bajar. Las alturas ya son las definitivas. */
import { alturaDe } from '../motor/relieve.js';
import { Batch, canvasTex, cloudField, gfx, groundTex, lowSeg } from '../motor/gfx.js';
import { city } from './world.js';
import { BRIDGES, LANDS, PIER, inRect } from './madrid.js';
import { BAJADAS, CAIDA, CARRIL, PLAYA, anchoPlaya, anchoRoca, rejilla } from './relieve.js';
import { solids } from '../motor/colisiones.js';

// recorre el borde de una tierra a pasos cortos: sitio, dirección hacia el mar y metros andados
function contorno(l, paso) {
  const o = [], X = l.hw - l.r, Z = l.hd - l.r; let s = 0; const pon = (x, z, nx, nz) => { const a = o[o.length - 1]; if (a) s += Math.hypot(x - a.x, z - a.z); o.push({ x, z, nx, nz, s }); };
  const lado = (x0, z0, x1, z1, nx, nz) => { const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / paso); for (let i = 0; i < n; i++) pon(l.x + x0 + (x1 - x0) * i / n, l.z + z0 + (z1 - z0) * i / n, nx, nz); }, curva = (cx, cz, a0) => { const n = Math.max(3, Math.ceil(l.r * 1.571 / paso)); for (let i = 0; i < n; i++) { const a = a0 + i / n * Math.PI / 2, c = Math.cos(a), q = Math.sin(a); pon(l.x + cx + c * l.r, l.z + cz + q * l.r, c, q); } };
  lado(l.hw, -Z, l.hw, Z, 1, 0); curva(X, Z, 0); lado(X, l.hd, -X, l.hd, 0, 1); curva(-X, Z, Math.PI / 2); lado(-l.hw, Z, -l.hw, -Z, -1, 0); curva(-X, -Z, Math.PI); lado(-X, -l.hd, X, -l.hd, 0, -1); curva(X, -Z, -Math.PI / 2); o.push(Object.assign({}, o[0], { s: s + Math.hypot(o[0].x - o[o.length - 1].x, o[0].z - o[o.length - 1].z) })); return o;
}
const ruido = (x, y, z) => Math.sin(x * .53 + y * .9) * Math.cos(z * .47 - y * .6) * .55 + Math.sin(x * 1.37 + z * 1.13 + y * 1.7) * .3 + Math.sin(x * .21 - z * .17) * .4;
// salientes y grietas a lo largo de la pared; las repisas siguen los estratos
const espolon = (s, y) => Math.pow(Math.abs(Math.sin(s * .085 + Math.sin(s * .031) * 2)), .6) * 1.5 - .7 + (Math.sin(y * 1.9 + s * .03) > .35 ? .5 : 0);
const ROCA = ['#b39a78', '#a58b6b', '#c0a886', '#94806a', '#b08f6c', '#9d9384'], enBajada = (x, z, m) => BAJADAS.some(b => { const t = (b.eje === 'x' ? x - b.x : z - b.z) * b.s, d = (x - b.x) * b.nx + (z - b.z) * b.nz; return b.L > 0 && t > -4 - m && t < b.L + 5 + m && d > -2 && d < 12; }), enPuente = (x, z, m) => BRIDGES.some(b => x > b.x0 - m && x < b.x1 + m && z > b.z0 - m && z < b.z1 + m);
function construyeCosta() {
  const roca = new Batch(), arena = new Batch(), espuma = new Batch(), piedra = new Batch(), paso = gfx.low ? 8 : 4;
  for (const l of LANDS) {
    const C = contorno(l, paso), fila = C.map(p => {
      const h = rejilla(p.x, p.z), w = anchoRoca(h), f = w + anchoPlaya(p.x, p.z), libre = !enBajada(p.x, p.z, paso), R = [], punto = (d, y) => [p.x + p.nx * d, y, p.z + p.nz * d];
      R.push(punto(-.4, h - .02)); for (const k of gfx.low ? [.02, .3, .62, .9] : [.02, .1, .24, .4, .58, .76, .92]) { const d = k * w, q = punto(d, 0), y = libre ? alturaDe(q[0], q[2]) : alturaDe(p.x + p.nx * Math.max(d, .05), p.z + p.nz * Math.max(d, .05)), a = libre && !enPuente(q[0], q[2], 4) && k > .05 ? (ruido(q[0], y, q[2]) * 1.1 + espolon(p.s, y)) * Math.min(1, h * .08) : 0; R.push(punto(Math.max(.05, d + a), k < .05 ? h - .02 : y)); }
      const y = d => alturaDe(p.x + p.nx * d, p.z + p.nz * d), A = [h > .9 ? punto(w * .82, y(w * .82) - .5) : punto(-.5, h - .07), punto(w + .2, y(w + .2)), punto(w + (f - w) * .5, y(w + (f - w) * .5)), punto(f - .4, y(f - .4)), punto(f + 3, -1.1), punto(f + 11, -3.4)];
      return { p, h, w, f, R, A };
    });
    for (let i = 0; i < fila.length - 1; i++) {
      const a = fila[i], b = fila[i + 1], pinta = (B, P, Q, s, col, k) => B.quad(P[0], Q[0], Q[1], P[1], [P[0], Q[0], Q[1], P[1]].map((v, j) => [(j === 0 || j === 3 ? a.p.s : b.p.s) / s, (v[1] + (B === arena ? (j < 2 ? 0 : 6) : 0)) / s]), col, k);
      if (Math.max(a.h, b.h) > .9) for (let j = 0; j < a.R.length - 1; j++) { const c = '#' + new THREE.Color(ROCA[j % 6]).lerp(new THREE.Color(ROCA[(j + 2) % 6]), .5 + .5 * Math.sin(a.p.s * .021 + j * 1.7)).getHexString(); pinta(roca, [a.R[j], a.R[j + 1]], [b.R[j], b.R[j + 1]], 7, c, [1.05, 1, .86, .9]); }
      for (let j = 0; j < a.A.length - 1; j++) pinta(arena, [a.A[j], a.A[j + 1]], [b.A[j], b.A[j + 1]], 12, '#ffffff', j < 2 ? null : [1, 1, .8, .8].map(v => j > 2 ? v * .72 : v));
      // espuma en la línea del agua
      const e = (q, d) => [q.p.x + q.p.nx * d, -.4, q.p.z + q.p.nz * d], u = [a.p.s / 30, b.p.s / 30]; espuma.quad(e(a, a.f - 1.6), e(b, b.f - 1.6), e(b, b.f + 4.4), e(a, a.f + 4.4), [[u[0], 1], [u[1], 1], [u[1], 0], [u[0], 0]], '#ffffff');
    }
    // rocas caídas al pie
    if (!gfx.low) for (let i = 3; i < fila.length - 3; i += 4) { const q = fila[i]; if (q.h < 4 || enBajada(q.p.x, q.p.z, 6)) continue; for (let k = 0; k < 2; k++) { const g = new THREE.IcosahedronGeometry(.5 + Math.abs(ruido(q.p.x, k, q.p.z)) * 1.1, 0), d = q.w + .5 + k * 1.9, t = ruido(q.p.z, k * 3, q.p.x) * 3, x = q.p.x + q.p.nx * d - q.p.nz * t, z = q.p.z + q.p.nz * d + q.p.nx * t; if (enPuente(x, z, 4)) continue; g.scale(1.2, .8, 1); g.rotateY(i); g.translate(x, alturaDe(x, z) + .1, z); roca.add(g, ROCA[(i + k) % 6]); } }
    if (l === LANDS[0]) pretil(piedra, fila);
  }
  for (const b of BAJADAS) if (b.L > 0) escalones(piedra, b);
  const mr = new THREE.MeshLambertMaterial({ map: groundTex('#d8d0c4', .3, .5), vertexColors: true, side: THREE.DoubleSide }), ma = new THREE.MeshLambertMaterial({ map: groundTex('#dcc59a', .13, .22), vertexColors: true }), mp = new THREE.MeshLambertMaterial({ vertexColors: true });
  const G = new THREE.Group(); G.userData.fijo = 'abs'; const lado = gfx.low ? 0 : 280; G.add(roca.chunks(mr, true, 0, lado), arena.chunks(ma, false, 0, lado), piedra.chunks(mp, true, 0, lado)); for (const g of G.children) g.name = 'terreno';
  const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .4, depthWrite: false, map: canvasTex(512, 64, (g, w, h) => { for (let x = 0; x < w; x++) { const e = h * (.35 + .3 * cloudField[(x >> 1) + 256 * 40] + .12 * Math.sin(x / w * 18.85)); for (let y = 0; y < h; y++) { const a = Math.max(0, 1 - Math.abs(y - e) / 9) * (.4 + cloudField[((y * 4) & 255) * 256 + ((x * 3) & 255)]); g.fillStyle = `rgba(255,255,255,${a})`; g.fillRect(x, y, 1, 1); } } }) });
  const m = espuma.mesh(mat, false, false); G.add(m); city.userData.foam = m; city.add(G);
}
// murete de piedra: solo donde hay altura, con hueco en puentes, embarcadero y escaleras
function pretil(B, fila) {
  for (let i = 0; i < fila.length - 1; i++) {
    const a = fila[i], b = fila[i + 1], x = (a.p.x + b.p.x) / 2, z = (a.p.z + b.p.z) / 2; if (Math.min(a.h, b.h) < 2) continue; if (BRIDGES.some(q => x > q.x0 - 6 && x < q.x1 + 6 && z > q.z0 - 3 && z < q.z1 + 3) || inRect(PIER, x, z)) continue;
    const corte = BAJADAS.find(q => q.L > 0 && Math.abs((x - q.x) * q.nx + (z - q.z) * q.nz) < 3 && ((q.eje === 'x' ? x - q.x : z - q.z) * q.s) > -4 && ((q.eje === 'x' ? x - q.x : z - q.z) * q.s) < 0); if (corte) continue;
    const L = Math.hypot(b.p.x - a.p.x, b.p.z - a.p.z), an = Math.atan2(-(b.p.z - a.p.z), b.p.x - a.p.x), inc = Math.atan2(b.h - a.h, L), cx = x - a.p.nx * .35, cz = z - a.p.nz * .35, M = new THREE.Matrix4().makeRotationY(an).multiply(new THREE.Matrix4().makeRotationZ(inc)).setPosition(cx, (a.h + b.h) / 2, cz);
    const c = (y, h, w, col) => { const g = new THREE.BoxGeometry(L + .12, h, w); g.translate(0, y, 0); B.add(g, col, M); }; c(.32, 1, .42, '#bdb3a0'); c(.9, .16, .58, '#d3cab8');
    const c0 = Math.cos(-an), s0 = Math.sin(-an), hw = L / 2 + .1, hd = .3, ex = Math.abs(hw * c0) + Math.abs(hd * s0), ez = Math.abs(hw * s0) + Math.abs(hd * c0); solids.push({ x0: cx - ex, x1: cx + ex, z0: cz - ez, z1: cz + ez, h: .95, r: { cx, cz, hw, hd, c: c0, s: s0 }, big: false });
  }
}
function escalones(B, b) {
  const caja = (t, d, y0, y1, lt, ld, col) => { const x = b.x + b.nx * d + (b.eje === 'x' ? t * b.s : 0), z = b.z + b.nz * d + (b.eje === 'z' ? t * b.s : 0); B.box(x, (y0 + y1) / 2, z, b.eje === 'x' ? lt : ld, y1 - y0, b.eje === 'x' ? ld : lt, col); };
  caja(-2, CARRIL / 2, 0, b.h + .02, 4, CARRIL, '#c8bda8'); caja(-2, CARRIL - .15, b.h, b.h + .95, 4, .3, '#d3cab8'); caja(-4, CARRIL / 2, b.h, b.h + .95, .3, CARRIL, '#d3cab8');
  const p = gfx.low ? 1.2 : .6; for (let t = 0, k = 0; t < b.L; t += p, k++) { const y = Math.max(PLAYA, b.h - (t + p / 2) * CAIDA); caja(t + p / 2, CARRIL / 2, 0, y + p * CAIDA * .3, p, CARRIL, k % 2 ? '#cbbfa9' : '#c0b49e'); if (k % (gfx.low ? 3 : 4) === 0) { caja(t + p / 2, CARRIL - .15, y, y + 1, .1, .1, '#4b4e50'); } }
  // pasamanos inclinado
  const g = new THREE.CylinderGeometry(.05, .05, Math.hypot(b.L, b.h - PLAYA), lowSeg(6)), dir = new THREE.Vector3(b.eje === 'x' ? b.s * b.L : 0, PLAYA - b.h, b.eje === 'z' ? b.s * b.L : 0).normalize(), M = new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir));
  M.setPosition(b.x + b.nx * (CARRIL - .15) + (b.eje === 'x' ? b.s * b.L / 2 : 0), (b.h + PLAYA) / 2 + 1, b.z + b.nz * (CARRIL - .15) + (b.eje === 'z' ? b.s * b.L / 2 : 0)); B.add(g, '#4b4e50', M);
  caja(b.L + 2.5, CARRIL / 2, 0, PLAYA + .03, 5, CARRIL, '#c8bda8');
}

export { construyeCosta };
