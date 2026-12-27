/* Músicos: pocas figuras repetidas muchas veces, cada una con su postura. Los brazos van a donde está el instrumento, y arcos, varas y baquetas siguen la música. */
import { Batch, M, gfx, skinMat, std } from '../motor/gfx.js';
import { piezasDe } from '../personajes/figura.js';
import { makePerson } from '../personajes/persona.js';
import { NPC_N } from '../personajes/rostro.js';
import { suenaEn, varaDe } from './conserva_musica.js';
const ABAJO = new THREE.Vector3(0, -1, 0), muV = new THREE.Vector3(), muW = new THREE.Vector3(), muP = new THREE.Vector3(), muQ = new THREE.Quaternion(), muM = new THREE.Matrix4(), muN = new THREE.Matrix4(), UNO = new THREE.Vector3(1, 1, 1);
// brazo hasta un punto (en metros del cuerpo); lado -1 es la mano derecha de quien toca, 1 la izquierda
function brazoA(u, lado, x, y, z, codo) {
  const a = lado < 0 ? u.armL : u.armR, e = lado < 0 ? u.elbL : u.elbR, A = .29, B = .31, S = muV.set(lado * u.hombro, 1.55, 0); a.position.copy(S);
  muW.set(x, y, z).sub(S); const L = Math.min(muW.length(), A + B - .004); muW.normalize(); const mano = [S.x + muW.x * L, S.y + muW.y * L, S.z + muW.z * L]; const c = (A * A + L * L - B * B) / (2 * A * L), s = Math.sqrt(Math.max(0, 1 - c * c));
  muP.set(lado * (codo || .55), -.8, -.12); muP.addScaledVector(muW, -muP.dot(muW)).normalize(); const d = muP.multiplyScalar(s).addScaledVector(muW, c); a.quaternion.setFromUnitVectors(ABAJO, d);
  const f = muW.multiplyScalar(L).addScaledVector(d, -A).normalize(); e.quaternion.copy(muQ.copy(a.quaternion).invert().multiply(muN_.setFromUnitVectors(ABAJO, f))); return mano;      // hasta dónde llega de verdad
}
const muN_ = new THREE.Quaternion();
// junta vértices a menos de una rejilla y quita los triángulos que se quedan en nada; en la cara (z alta de la cabeza) la rejilla es mucho más fina
function aligera(g, paso, cara) {
  const p = g.attributes.position, n = g.attributes.normal, c = g.attributes.color, N = g.index ? g.index.count : p.count, celdas = new Map(), P = [], O = [], C = [], r = (v, e) => Math.round(v / e);
  const rep = i => { const e = cara && p.getZ(i) > .035 ? .002 : paso, k = e + ':' + r(p.getX(i), e) + ',' + r(p.getY(i), e) + ',' + r(p.getZ(i), e) + ',' + (c.getX(i) * 40 | 0) + (c.getY(i) * 40 | 0); let q = celdas.get(k); if (q === undefined) celdas.set(k, q = i); return q; };
  for (let t = 0; t < N; t += 3) { const s = [0, 1, 2].map(k => g.index ? g.index.getX(t + k) : t + k), a = s.map(rep), q = a.map(i => [p.getX(i), p.getY(i), p.getZ(i)].join()); if (q[0] === q[1] || q[1] === q[2] || q[0] === q[2]) continue; a.forEach((i, k) => { P.push(p.getX(i), p.getY(i), p.getZ(i)); O.push(n.getX(s[k]), n.getY(s[k]), n.getZ(s[k])); C.push(c.getX(i), c.getY(i), c.getZ(i)); }); }
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(O, 3)); o.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); return o;
}
// junta los vértices repetidos: muchas copias salen más baratas
function suelda(g) {
  if (g.index) return g; const k = ['position', 'normal', 'color'].map(n => g.attributes[n]), n = k[0].count, mapa = new Map(), idx = new Uint32Array(n), out = [[], [], []]; let m = 0;
  for (let i = 0; i < n; i++) { let h = ''; for (const a of k) h += (a.getX(i) * 2000 | 0) + ',' + (a.getY(i) * 2000 | 0) + ',' + (a.getZ(i) * 2000 | 0) + ','; let j = mapa.get(h); if (j === undefined) { mapa.set(h, j = m++); k.forEach((a, q) => out[q].push(a.getX(i), a.getY(i), a.getZ(i))); } idx[i] = j; }
  const r = new THREE.BufferGeometry(); ['position', 'normal', 'color'].forEach((q, i) => r.setAttribute(q, new THREE.Float32BufferAttribute(out[i], 3))); r.setIndex(new THREE.BufferAttribute(idx, 1)); return r;
}

/* ---------- instrumentos, en el sitio que ocupan junto al cuerpo ---------- */
const MAD = '#8a4318', MAD2 = '#5f2c10', NEGRO_I = '#1c1815', LATON_I = '#dcae4e', PLA = '#ccd2d6';
const tuboI = (b, p, q, r0, r1, c, s) => { const d = new THREE.Vector3(q[0] - p[0], q[1] - p[1], q[2] - p[2]), L = d.length(), g = new THREE.CylinderGeometry(r1, r0, L, s || 7); g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()))); g.translate((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2); b.add(g, c); };
const campana = (b, p, q, r, c) => { const n = 5; for (let i = 0; i < n; i++) { const P = t => p.map((v, j) => v + (q[j] - v) * t), a = i / n, e = (i + 1) / n; tuboI(b, P(a), P(e), .012 + r * Math.pow(a, 3), .012 + r * Math.pow(e, 3), c, gfx.low ? 9 : 14); } };
const rosca = (b, x, y, z, r, t, c, ry) => { const g = new THREE.TorusGeometry(r, t, 5, gfx.low ? 12 : 20); if (ry) g.rotateY(ry); g.translate(x, y, z); b.add(g, c); };
// cuerda frotada: caja con cintura, mástil y voluta entre dos puntos; k es el tamaño
function cuerda(b, cola, voluta, k) {
  const g = new Batch(); for (const [y, w, h] of [[.09, .1, .1], [.27, .085, .09], [.18, .062, .1]]) g.ball(0, y, 0, w, h, .024, MAD, 12); g.box(0, .33, .026, .026, .34, .012, NEGRO_I); g.box(0, .44, .008, .022, .2, .02, MAD2); g.ball(0, .56, .006, .018, .028, .024, MAD2, 7); g.box(0, .17, .036, .05, .008, .026, '#d9b98a'); g.box(0, .07, .03, .026, .1, .01, NEGRO_I);
  const y = new THREE.Vector3(voluta[0] - cola[0], voluta[1] - cola[1], voluta[2] - cola[2]).normalize(), z = new THREE.Vector3(...(k > 1.5 ? [0, 0, 1] : [0, 1, 0])); z.addScaledVector(y, -z.dot(y)).normalize(); const m = new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(y, z), y, z).scale(new THREE.Vector3(k, k, k)).setPosition(...cola), q = g.geo(); q.applyMatrix4(m); b.add(q);
}
const INST = {
  violin: { f: b => cuerda(b, [.13, 1.52, .09], [.4, 1.5, .52], .95), i: [.36, 1.45, .44], arco: [[.2, 1.55, .27], [.84, -.06, -.54], .13, .43] },
  viola: { f: b => cuerda(b, [.13, 1.52, .09], [.42, 1.49, .56], 1.08), i: [.37, 1.44, .47], arco: [[.21, 1.55, .29], [.84, -.06, -.54], .13, .42] },
  chelo: { f: b => { cuerda(b, [0, .62, .36], [.12, 1.62, .13], 1.95); tuboI(b, [0, .66, .37], [-.03, .47, .44], .008, .006, PLA); }, i: [.12, 1.32, .24], arco: [[.02, 1.0, .37], [.95, -.12, -.2], .08, .32] },
  bajo: { pie: 1, f: b => { cuerda(b, [.05, .2, .42], [.16, 1.9, .24], 2.95); tuboI(b, [.05, .24, .42], [.05, 0, .44], .012, .01, PLA); }, i: [.17, 1.5, .33], arco: [[.06, 1.08, .44], [.95, -.1, -.25], .08, .3] },
  flauta: { f: b => tuboI(b, [.05, 1.655, .15], [-.58, 1.62, .2], .011, .011, PLA), i: [-.12, 1.61, .2], d: [-.4, 1.6, .2] },
  clarinete: { f: b => { tuboI(b, [0, 1.63, .15], [0, 1.13, .46], .012, .016, NEGRO_I); campana(b, [0, 1.16, .44], [0, 1.09, .485], .025, NEGRO_I); for (let i = 0; i < 4; i++) rosca(b, 0, 1.5 - i * .1, .23 + i * .062, .017, .004, PLA); }, i: [.03, 1.42, .29], d: [-.03, 1.26, .39] },
  fagot: { f: b => { tuboI(b, [-.24, .72, .2], [.17, 1.95, .24], .03, .022, '#5b2418', 9); tuboI(b, [0, 1.63, .15], [.05, 1.6, .26], .004, .004, PLA); }, i: [.12, 1.45, .28], d: [-.1, 1.12, .27] },
  trompa: { f: b => { rosca(b, -.03, 1.24, .28, .13, .016, LATON_I); rosca(b, -.03, 1.24, .3, .09, .011, LATON_I); tuboI(b, [0, 1.63, .16], [.06, 1.35, .28], .006, .01, LATON_I); campana(b, [-.1, 1.14, .27], [-.3, .98, .14], .14, LATON_I); }, i: [.08, 1.26, .3], d: [-.24, 1.05, .2] },
  trompeta: { f: b => { tuboI(b, [0, 1.63, .16], [0, 1.6, .5], .008, .01, LATON_I); campana(b, [0, 1.6, .45], [0, 1.585, .68], .06, LATON_I); tuboI(b, [0, 1.53, .3], [0, 1.53, .5], .009, .009, LATON_I); for (const z of [.36, .4, .44]) tuboI(b, [0, 1.5, z], [0, 1.66, z], .011, .011, PLA); }, i: [.03, 1.55, .38], d: [-.03, 1.63, .41] },
  trombon: { f: b => { for (const x of [0, -.075]) tuboI(b, [x, 1.62, x ? .24 : .15], [x, 1.6, .74], .007, .007, PLA); tuboI(b, [0, 1.62, .27], [.13, 1.62, .27], .006, .006, LATON_I); tuboI(b, [.13, 1.62, .32], [.13, 1.68, -.3], .012, .011, LATON_I); tuboI(b, [.13, 1.68, -.3], [.13, 1.75, -.3], .013, .013, LATON_I); campana(b, [.13, 1.75, -.3], [.13, 1.72, .56], .1, LATON_I); }, i: [.04, 1.58, .27], vara: b => { for (const x of [0, -.075]) tuboI(b, [x, 1.612, .32], [x, 1.592, .84], .0105, .0105, LATON_I); tuboI(b, [0, 1.592, .84], [-.075, 1.592, .84], .012, .012, LATON_I); tuboI(b, [0, 1.61, .36], [-.075, 1.61, .36], .006, .006, PLA); } },
  tuba: { f: b => { rosca(b, .02, 1.05, .32, .19, .035, LATON_I); rosca(b, .02, 1.05, .37, .12, .024, LATON_I); campana(b, [.17, 1.1, .3], [.2, 1.95, .26], .2, LATON_I); tuboI(b, [0, 1.62, .16], [-.05, 1.28, .34], .008, .014, LATON_I); tuboI(b, [-.12, .95, .32], [-.12, .72, .32], .04, .03, LATON_I); }, i: [.12, 1.1, .38], d: [-.1, 1.15, .4] },
  timbal: { pie: 1, f: b => { for (const [x, z] of [[-.75, .35], [-.27, .66], [.36, .66], [.84, .35]]) { b.ball(x, .62, z, .31, .3, .31, '#b0693c', 12); b.cyl(x, .74, z, .32, .32, .1, '#c9803f', 16); b.cyl(x, .8, z, .325, .325, .02, '#efe8d6', 16); b.cyl(x, .2, z, .16, .06, .42, '#4c5054', 8); } }, maza: 1 },
  batuta: { pie: 1, f: () => 0, dir: 1 }, maestro: { pie: 1, f: () => 0, dir: 1, manos: 1 },
};
const mueve = {
  arco: b => { tuboI(b, [0, 0, 0], [.7, .012, 0], .005, .004, MAD2, 5); b.box(.34, -.012, 0, .62, .003, .008, '#ece4d2'); b.box(.03, -.008, 0, .05, .018, .012, NEGRO_I); },
  maza: b => { tuboI(b, [0, 0, 0], [0, -.02, .34], .006, .005, '#c9a26a', 5); b.ball(0, -.02, .35, .022, .022, .022, '#efe8d6', 7); }, batuta: b => tuboI(b, [0, 0, 0], [0, .02, .34], .005, .003, '#f3eee0', 5), vara: INST.trombon.vara,
};

/* ---------- conjunto ----------
   lista: [{ inst, sec, x, y, z, a }] en metros de la sala */
const ROPA_M = [['#22262e', '#1b1d22'], ['#7a2f3a', '#22262e'], ['#e4ded0', '#2b3140'], ['#2f5d50', '#1f2126'], ['#33507a', '#2b2b33'], ['#c79a3a', '#2a2622'], ['#5a4a6a', '#1f2126'], ['#8a8f94', '#22262e']];
const PIERNA = .96, SILLA = .5;
class Conjunto {
  constructor(g, lista, pieza) {
    this.pieza = pieza; this.gente = lista; const nm = Math.min(gfx.low ? 6 : 8, lista.length), cuenta = Array(nm).fill(0); this.mod = []; this.inst = {}; this.mov = {};
    lista.forEach((p, i) => { p.k = i * 5 % nm; p.j = cuenta[p.k]++; p.f = i * 1.7; p.b = 0; });
    const pone = (geo, mat, n) => { const m = new THREE.InstancedMesh(geo, mat, n); m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); g.add(m); return m; };
    for (let k = 0; k < nm; k++) { const q = makePerson(...ROPA_M[k], null, { v: (k * 7 + 3) % NPC_N, viejo: true }), p = piezasDe(q.userData.piel).map(([geometry, parent]) => ({ geometry, parent, get matrixWorld() { return parent.matrixWorld; } })); q.userData.neck.traverse(o => { if (o.isMesh) p.push(o); }); this.mod.push({ q, u: q.userData, p, im: p.map(o => pone(suelda(lista.length > 9 && gfx.quality !== 'alta' ? aligera(o.geometry, .024, o.parent === q.userData.head || o.parent === q.userData.neck) : o.geometry), skinMat, cuenta[k])) }); }
    const brillo = M(std({ vertexColors: true, roughness: .34, metalness: .12 }, .9)), geo = f => { const b = new Batch(); f(b); return b.p.length ? b.geo() : null; };
    const grupo = (donde, clave, f) => { const l = lista.filter(p => clave(p)), por = {}; for (const p of l) { const c = clave(p); (por[c] = por[c] || []).push(p); } for (const c in por) { const q = geo(f(c)); if (!q) continue; const doble = c === 'maza' ? 2 : 1; donde[c] = pone(q, brillo, por[c].length * doble); por[c].forEach((p, i) => p['n' + (donde === this.inst ? 'i' : 'm')] = i); } };
    grupo(this.inst, p => p.inst, c => INST[c].f); grupo(this.mov, p => { const I = INST[p.inst]; return I.arco ? 'arco' : I.vara ? 'vara' : I.maza ? 'maza' : I.dir && !I.manos ? 'batuta' : ''; }, c => mueve[c]);
    this.pon(0, 0);
  }
  pon(t, dt) {
    const pz = this.pieza, pulso = pz.t / pz.s, activo = pz.t > -.5 && pz.t < pz.largo;
    for (const p of this.gente) {
      const I = INST[p.inst], M_ = this.mod[p.k], u = M_.u, q = M_.q, s = I.dir ? null : suenaEn(pz, p.sec), al = 1.07, y = p.y + (I.pie ? 0 : (SILLA - PIERNA) * al + .04);
      p.on = (p.on || 0) + ((s ? 1 : 0) - (p.on || 0)) * Math.min(1, dt * 7); const vaiven = Math.sin(pulso * Math.PI / 2 + p.f * .15) * .03 * p.on + Math.sin(t * 1.1 + p.f) * .008;
      q.position.set(p.x, y, p.z); q.rotation.set(0, p.a + vaiven, 0); u.legL.rotation.set(I.pie ? 0 : -1.5, 0, I.pie ? 0 : -.16); u.legR.rotation.set(I.pie ? 0 : -1.5, 0, I.pie ? 0 : .16); u.kneeL.rotation.x = u.kneeR.rotation.x = I.pie ? 0 : 1.45; if (p.inst === 'chelo') { u.legL.rotation.z = -.5; u.legR.rotation.z = .5; }
      u.neck.rotation.set(I.dir ? .06 : .1 + .03 * Math.sin(pulso * 1.57 + p.f), I.arco && !I.pie && p.inst !== 'chelo' ? .32 : 0, I.arco && !I.pie && p.inst !== 'chelo' ? -.12 : 0);
      let mm = null, m2 = null;
      if (I.arco) {      // cada nota cambia el sentido del arco
        const [c, d, r0, r1] = I.arco, e = s ? (1 - Math.cos(Math.PI * Math.min(1, s.k))) / 2 : .5, w = s ? r0 + (r1 - r0) * (s.n % 2 ? e * Math.min(1, .35 + s.d * .5) : 1 - e * Math.min(1, .35 + s.d * .5)) : .3; p.b += (w - p.b) * Math.min(1, dt * 14 || 1);
        let h = [c[0] - d[0] * p.b, c[1] - d[1] * p.b + (1 - p.on) * .03, c[2] - d[2] * p.b]; h = brazoA(u, -1, ...h, .8); brazoA(u, 1, I.i[0], I.i[1] + (s ? Math.sin(t * 34 + p.f) * .004 : 0), I.i[2], .25); muQ.setFromUnitVectors(muV.set(1, 0, 0), muW.set(...d).normalize()); mm = muN.compose(muP.set(...h), muQ, UNO);
      } else if (I.vara) { const v = s ? varaDe(s.m) * .068 : .02; p.b += (v - p.b) * Math.min(1, dt * 15 || 1); p.vara = p.b; brazoA(u, 1, ...I.i, .5); brazoA(u, -1, -.05, 1.59, .37 + p.b, .5); mm = muN.makeTranslation(0, -.018 * p.b, p.b); }
      else if (I.maza) { const g = s ? Math.max(0, 1 - s.k * 2.2) : 0, l = s ? s.n % 2 : 0, alto = k => 1.02 + (s && l === k ? .16 * (1 - g) : .1), X = s && s.m > 40 ? .22 : -.22; const A = brazoA(u, -1, X - .16, alto(0), .4, .7), B = brazoA(u, 1, X + .16, alto(1), .4, .7); mm = muN.makeTranslation(...A); m2 = new THREE.Matrix4().makeTranslation(...B); }
      else if (I.dir) {      // compás de cuatro: abajo, dentro, fuera y arriba
        const P = [[-.18, 1.2, .42], [.02, 1.32, .42], [-.48, 1.34, .38], [-.26, 1.72, .36]], b = ((pulso % 4) + 4) % 4, i = b | 0, k = b - i, e = k * k * (3 - 2 * k), A = P[(i + 3) % 4], B = P[i], h = activo ? A.map((v, j) => v + (B[j] - v) * e) : [-.16, 1.1, .34]; if (activo) h[1] -= Math.sin(k * Math.PI) * .07; p.h = p.h ? p.h.map((v, j) => v + (h[j] - v) * Math.min(1, dt * 12)) : h;
        const H = brazoA(u, -1, ...p.h, .7), o = activo ? .5 + .5 * Math.sin(pulso * .39) : 0; brazoA(u, 1, .2 + p.h[0] * -.35 + .06, 1.16 + o * .34, .42, .7); mm = muN.makeTranslation(...H);
      } else { const d = s ? Math.sin(t * 9 + p.f) * .006 : 0; brazoA(u, -1, I.d[0], I.d[1] + d, I.d[2]); brazoA(u, 1, I.i[0], I.i[1] - d, I.i[2]); }
      u.torso.rotation.set(I.dir && activo ? .06 : 0, 0, vaiven * .3); q.updateMatrixWorld(true);
      M_.p.forEach((o, i) => M_.im[i].setMatrixAt(p.j, o.matrixWorld)); if (this.inst[p.inst]) this.inst[p.inst].setMatrixAt(p.ni, q.matrixWorld);
      const mv = I.arco ? 'arco' : I.vara ? 'vara' : I.maza ? 'maza' : I.dir && !I.manos ? 'batuta' : null; if (mv) { if (m2) { this.mov.maza.setMatrixAt(p.nm * 2 + 1, muM.multiplyMatrices(q.matrixWorld, m2)); } this.mov[mv].setMatrixAt(m2 ? p.nm * 2 : p.nm, muM.multiplyMatrices(q.matrixWorld, mm)); }
    }
    for (const m of this.mod) for (const i of m.im) i.instanceMatrix.needsUpdate = true; for (const l of [this.inst, this.mov]) for (const k in l) l[k].instanceMatrix.needsUpdate = true;
  }
}

export { Conjunto };
