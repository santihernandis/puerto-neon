/* Motor de las casas: paredes con sus huecos, puertas, luces por habitación y qué se dibuja desde cada sitio.
   Cada casa la amuebla su archivo con pieza(id, {…}); los campos están en docs/CASAS.md. */
import { clamp } from '../../nucleo/utiles.js';
import { CASAS } from '../../contenido/casas.js';
import { P, peds } from '../../nucleo/estado.js';
import { Batch, M, bx, lin, std } from '../../motor/gfx.js';
import { floorTex } from '../../mundo/world.js';
import { Snd } from '../../motor/audio.js';
import { collide } from '../../motor/colisiones.js';
import { creaKit } from '../banco/kit.js';
const PIEZAS_C = {}, pieza = (id, p) => { (PIEZAS_C[id] || (PIEZAS_C[id] = [])).push(p); return p; };
const GROSOR_C = .08, LADOS_C = s => [['z', s.z0, s.x0, s.x1, 1], ['z', s.z1, s.x1, s.x0, -1], ['x', s.x0, s.z1, s.z0, -1], ['x', s.x1, s.z0, s.z1, 1]];
const pasable = h => h.tipo !== 'ventana' && h.tipo !== 'cristalera', altoHueco = (h, c) => h.y1 || (h.tipo === 'hueco' ? Math.min(2.5, c.alto - .2) : 2.1);

function creaCasa(id) {
  const D = CASAS[id], C = { id, def: D, casa: true, ox: D.ox, oz: 0, W: D.W, D: D.D, alto: D.alto, solPor: D.solPor, boxes: [], muros: [], dancers: [], gente: true, focos: [], usos: [], anima: [], apagadas: {}, k: {}, t: 0 };
  C.salas = Object.entries(D.salas).map(([n, s]) => ({ id: n, x0: s[0], x1: s[1], z0: s[2], z1: s[3], n: s[4], aire: s[5] === 'aire', hs: [] })); C.sala = n => C.salas.find(s => s.id === n);
  C.huecos = D.huecos.map(([eje, c, u, w, tipo, y0, y1]) => ({ eje, c, u, w, tipo, y0: y0 || 0, y1, k: tipo === 'puerta' || tipo === 'secreta' || tipo === 'entrada' ? 0 : 1, lados: [] }));
  for (const h of C.huecos) for (const s of C.salas) { const e = h.eje === 'z'; if ((Math.abs((e ? s.z0 : s.x0) - h.c) < .01 || Math.abs((e ? s.z1 : s.x1) - h.c) < .01) && h.u > (e ? s.x0 : s.z0) && h.u < (e ? s.x1 : s.z1)) { h.lados.push(s); s.hs.push(h); } }
  C.salaDe = (x, z) => C.salas.find(s => x >= s.x0 && x <= s.x1 && z >= s.z0 && z <= s.z1) || null; C.aqui = () => C.salaDe(P.x - C.ox, P.z);
  C.techoEn = (x, z) => { const s = C.salaDe(x - C.ox, z); return s && s.aire ? 9 : C.alto; }; C.donde = () => { const s = C.aqui(); return s ? ' · ' + s.n : ''; };
  C.g = new THREE.Group(); C.g.position.set(D.ox, 0, 0); C.g.visible = false; C.g.userData.local = true; return C;
}
/* ---------- obra ---------- */
function levantaCasa(C) {
  const D = C.def, piezas = PIEZAS_C[C.id] || [], de = (f, n) => { for (const p of piezas) if (p[f] && p[f][n] !== undefined) return p[f][n]; };
  const OB_ = C.OB = { mats: {}, focos: C.focos, lotes: {}, grupos: {}, raiz: C.g }; OB_.grupo = n => { if (!OB_.grupos[n]) { OB_.grupos[n] = new THREE.Group(); C.g.add(OB_.grupos[n]); } return OB_.grupos[n]; }; OB_.lote = (n, k) => { const l = OB_.lotes[n] || (OB_.lotes[n] = {}); return l[k] || (l[k] = new Batch()); };
  const l = p => new THREE.MeshLambertMaterial(Object.assign({ vertexColors: true }, p)), pul = (t, r) => M(std({ map: t, vertexColors: true, roughness: r }, .6));
  Object.assign(OB_.mats, { pintura: l(), techo: l(), liso: M(std({ vertexColors: true, roughness: .6 }, .7)), metal: M(std({ vertexColors: true, roughness: .3, metalness: .6 }, 1)), brillo: M(std({ vertexColors: true, roughness: .12 }, 1)), tela: l(), luz: new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }), madera: pul(floorTex('wood', '#8a5f3e'), .45), loseta: pul(floorTex('tile', '#b9b3a4'), .5), vidrio: new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: .16, depthWrite: false }) });
  for (const p of piezas) if (p.materiales) p.materiales(OB_.mats, C);
  C.solido = (x0, x1, z0, z1, h) => { const q = { x0: C.ox + Math.min(x0, x1), x1: C.ox + Math.max(x0, x1), z0: Math.min(z0, z1), z1: Math.max(z0, z1), h }; C.boxes.push(q); return q; };
  for (const s of C.salas) {
    const [mp, ms, e, cp, ct] = Object.assign(['pintura', 'loseta', 2.4, '#d8d0c0', '#e6e0d4'], de('acabados', s.id)), B = OB_.lote(s.id, mp);
    OB_.lote(s.id, ms).floor(s.x0, s.x1, s.z0, s.z1, 0, e);
    if (!s.aire) OB_.lote(s.id, 'techo').quad([s.x0, C.alto, s.z1], [s.x0, C.alto, s.z0], [s.x1, C.alto, s.z0], [s.x1, C.alto, s.z1], [[0, 0], [0, 1], [1, 1], [1, 0]], ct);
    for (const [eje, c, u0, u1, d] of LADOS_C(s)) {
      const a_ = Math.min(u0, u1), b_ = Math.max(u0, u1), linda = C.salas.some(q => q !== s && (eje === 'z' ? [q.z0, q.z1] : [q.x0, q.x1]).some(v => Math.abs(v - c) < .01) && Math.min(b_, eje === 'z' ? q.x1 : q.z1) - Math.max(a_, eje === 'z' ? q.x0 : q.z0) > .05), h = s.hs.filter(q => q.eje === eje && Math.abs(q.c - c) < .01).sort((p, q) => d * (p.u - q.u));
      // lo que frena el paso: el muro entero menos los huecos por donde se anda; al aire libre, un pretil
      { let u = a_; const tapa = (p, q) => { if (q - p < .02) return; const w = eje === 'z' ? C.solido(p, q, c - GROSOR_C, c + GROSOR_C, s.aire && !linda ? 1.05 : C.alto) : C.solido(c - GROSOR_C, c + GROSOR_C, p, q, s.aire && !linda ? 1.05 : C.alto); if (!s.aire) C.muros.push(w); };
        for (const q of h.filter(pasable).filter(q => q.tipo !== 'entrada').sort((p, q) => p.u - q.u)) { tapa(u, q.u - q.w / 2); u = q.u + q.w / 2; } tapa(u, b_); }
      if (s.aire && !linda) continue; const dz = (eje === 'z' ? c === s.z0 : c === s.x0) ? GROSOR_C : -GROSOR_C, alto = s.aire ? C.alto + .5 : C.alto, pto = (v, y) => eje === 'z' ? [v, y, c + dz] : [c + dz, y, v];
      const tramo = (a, b, ya, yb) => { if (Math.abs(b - a) < .02 || yb - ya < .02) return; const k = y => y < .1 ? .78 : alto - y < .1 ? .88 : 1, v = y => y / e; B.quad(pto(a, ya), pto(b, ya), pto(b, yb), pto(a, yb), [[a * d / e, v(ya)], [b * d / e, v(ya)], [b * d / e, v(yb)], [a * d / e, v(yb)]], cp, [k(ya), k(ya), k(yb), k(yb)]); };
      let u = u0; for (const q of h) { const a = q.u - d * q.w / 2, b = q.u + d * q.w / 2, y1 = altoHueco(q, C); tramo(u, a, 0, alto); tramo(a, b, y1, alto); tramo(a, b, 0, q.y0); u = b; } tramo(u, u1, 0, alto);
    }
  }
  // la fachada por fuera, a los lados del balcón (se ve al salir a él)
  for (const s of C.salas) if (!s.aire && C.salas.some(q => q.aire)) for (const [eje, c, u0, u1] of LADOS_C({ x0: s.x0, x1: s.x1, z0: s.z0 - 1, z1: s.z0 })) {
    if (eje !== 'z' || c !== s.z0 || C.salas.some(q => q.z1 === c && !q.aire && q.x0 < s.x1 && q.x1 > s.x0)) continue; const B = OB_.lote(s.id, 'pintura'), z = c - GROSOR_C, sg = Math.sign(u1 - u0), col = D.fachadaColor || '#cfc3ae';
    const pared = (a, b, ya, yb) => { if (b - a < .02 || yb - ya < .02) return; if (sg < 0) [a, b] = [b, a]; B.quad([a, ya, z], [b, ya, z], [b, yb, z], [a, yb, z], [[0, 0], [1, 0], [1, 1], [0, 1]], col); };
    const cortes = s.hs.filter(q => q.eje === 'z' && q.c === c).map(q => [q.u - q.w / 2, q.u + q.w / 2, q.y0, altoHueco(q, C)]).concat(C.salas.filter(q => q.aire && q.z1 === c).map(q => [q.x0, q.x1, 0, 0, 1])); const X = [...new Set([s.x0 - .2, s.x1 + .2, ...cortes.flatMap(q => [q[0], q[1]])])].sort((a, b) => a - b);
    for (let i = 0; i < X.length - 1; i++) { const m = (X[i] + X[i + 1]) / 2, q = cortes.filter(k => m > k[0] && m < k[1]); if (q.some(k => k[4])) continue; if (!q.length) pared(X[i], X[i + 1], -.3, C.alto + .5); else { pared(X[i], X[i + 1], -.3, q[0][2]); pared(X[i], X[i + 1], q[0][3], C.alto + .5); } }
  }
  for (const h of C.huecos) ponHueco(C, h, de);
  const K = C.K = creaKit(OB_, { OX: C.ox, alto_: () => 0, sala_: C.salaDe, cajas: C.boxes, tope: 9 }); K.C = C; for (const p of piezas) if (p.amuebla) p.amuebla(K, C);
  for (const h of C.huecos) if (h.y0 < h.y1 && !h.lados.some(s => h.lados.length > 1 && !s.aire && !h.lados.some(q => q.aire)) && /ventana|cristalera|balcon/.test(h.tipo)) { const s = h.lados.find(q => !q.aire); if (s) C.focos.push({ x: h.u, y: 1.7, z: h.c + .35, i: Math.min(8, 1.25 * h.w * (h.y1 - h.y0)), dia: true, al: 8, sala: s.id }); }
  for (const s of C.salas) if (s.aire) for (let x = s.x0 + 2; x < s.x1; x += 4) C.focos.push({ x, y: 5, z: (s.z0 + s.z1) / 2, i: 26, dia: true, al: 9, sala: s.id });
  for (const n in OB_.lotes) for (const k in OB_.lotes[n]) { if (!OB_.mats[k]) throw new Error('falta el material ' + k + ' (' + n + ')'); if (!OB_.lotes[n][k].p.length) continue; const m = new THREE.Mesh(OB_.lotes[n][k].geo(), OB_.mats[k]); m.matrixAutoUpdate = false; if (OB_.mats[k].transparent) m.renderOrder = 3; OB_.grupo(n).add(m); } OB_.lotes = {};
  C.g.traverse(o => { o.castShadow = o.receiveShadow = false; }); C.todosFocos = C.focos;
  // la luz no atraviesa muros; por los huecos, sí
  const corta = (w, a, b) => { let t0 = 0, t1 = 1; for (const [o, d, m, n] of [[a.x, b.x - a.x, w.x0, w.x1], [a.z, b.z - a.z, w.z0, w.z1]]) { if (Math.abs(d) < 1e-6) { if (o < m || o > n) return false; continue; } let p = (m - o) / d, q = (n - o) / d; if (p > q) [p, q] = [q, p]; if (p > t0) t0 = p; if (q < t1) t1 = q; if (t0 > t1) return false; } return true; };
  C.tapaLuz = (a, b) => C.muros.some(w => corta(w, a, b) && !(b.x > w.x0 - .13 && b.x < w.x1 + .13 && b.z > w.z0 - .13 && b.z < w.z1 + .13));
  // una puerta sin abrir también frena la cámara
  C.cierraCam = (x, z) => { x -= C.ox; return !C.salaDe(x, z) || C.huecos.some(h => h.hoja && h.k < .6 && (h.eje === 'z' ? Math.abs(z - h.c) < .4 && Math.abs(x - h.u) < h.w / 2 + .1 : Math.abs(x - h.c) < .4 && Math.abs(z - h.u) < h.w / 2 + .1)); };
  const z = C.salas.reduce((m, s) => [Math.min(m[0], s.z0), Math.max(m[1], s.z1)], [9, -9]); C.luzZ = [z[0] - .5, z[1] + .5];
}
function ponHueco(C, h, de) {
  const O = C.OB, e = h.eje === 'x', s = h.lados.find(q => !q.aire) || h.lados[0]; if (!s) throw new Error('hueco sin sala: ' + JSON.stringify([h.eje, h.c, h.u])); const [cm, cp, ch] = Object.assign(['#c9c0ae', '#a88a64', '#8d8f90'], de('carpinteria', s.id));
  h.y1 = altoHueco(h, C); const g = h.g = new THREE.Group(); g.position.set(e ? h.c : h.u, 0, e ? h.u : h.c); if (e) g.rotation.y = Math.PI / 2; const n = 'h' + C.huecos.indexOf(h); O.grupo(n).add(g); h.grupo = O.grupo(n);
  const fijo = (x, y, z, w, a, d, c, k) => O.lote(n, k || 'liso').box(g.position.x + (e ? z : x), y, g.position.z + (e ? -x : z), e ? d : w, a, e ? w : d, c), H = h.y1 - h.y0, ym = (h.y0 + h.y1) / 2;
  for (const q of [-1, 1]) fijo(q * h.w / 2, ym, 0, .09, H, .24, cm); fijo(0, h.y1, 0, h.w + .09, .09, .24, cm); if (h.y0) fijo(0, h.y0 - .02, .04, h.w + .22, .06, .34, cm);
  if (h.tipo === 'hueco') return;
  if (h.tipo === 'ventana' || h.tipo === 'cristalera') { const nv = h.tipo === 'ventana' ? 2 : Math.max(1, Math.round(h.w / 1.7)), w = h.w / nv; for (let i = 0; i < nv; i++) { const x = -h.w / 2 + (i + .5) * w; fijo(x, ym, 0, w - .06, H - .06, .015, '#cfe4ea', 'vidrio'); if (i) fijo(x - w / 2, ym, 0, .05, H, .07, cm); if (h.tipo === 'ventana') { fijo(x, h.y0 + .05, 0, w, .06, .06, cm); fijo(x, h.y1 - .06, 0, w, .06, .06, cm); } } return; }
  if (h.tipo === 'balcon') { h.hojas = [-1, 1].map(q => { const t = new THREE.Group(); t.position.set(q * h.w / 2, 0, 0); g.add(t); const w = h.w / 2, x = -q * w / 2; const v = bx(t, x, ym, 0, w - .1, H - .12, .012, new THREE.MeshLambertMaterial({ color: lin('#cfe4ea'), transparent: true, opacity: .16, depthWrite: false })); v.renderOrder = 3; for (const [a, b, c, d] of [[-q * .04, ym, .07, H - .06], [-q * (w - .05), ym, .07, H - .06], [x, h.y0 + .12, w - .04, .16], [x, h.y1 - .07, w - .04, .08]]) bx(t, a, b, 0, c, d, .05, cm); return { t, q }; }); h.k = 0; h.auto = true; return; }
  const t = h.hoja = new THREE.Group(); t.position.set(-h.w / 2, 0, 0); g.add(t); if (h.tipo === 'secreta') { h.mueve = k => { t.position.z = k * -.16; t.position.x = -h.w / 2 + k * h.w; }; return; }
  bx(t, h.w / 2, h.y1 / 2, 0, h.w - .06, h.y1 - .04, .05, cp); for (const [y, a] of [[.55, .7], [1.45, .85]]) bx(t, h.w / 2, y, 0, h.w - .32, a, .065, cp); for (const q of [-1, 1]) { bx(t, h.w - .12, 1.02, q * .06, .13, .03, .03, ch); bx(t, h.w - .08, 1.02, q * .035, .05, .16, .02, ch); }
  h.auto = h.tipo === 'puerta';
}
/* ---------- cada fotograma ---------- */
function mueveHuecos(C, dt) {
  for (const h of C.huecos) {
    if (h.auto) { const x = C.ox + (h.eje === 'z' ? h.u : h.c), z = h.eje === 'z' ? h.c : h.u, cerca = o => Math.hypot(o.x - x, o.z - z) < (h.w > 1.5 ? 1.7 : 1.35), a = cerca(P) || peds.some(p => p.room === C && cerca(p)); if (a && !h.quiere) Snd.metro('cierra'); h.quiere = a; }
    const q = h.quiere ? 1 : h.auto || h.tipo === 'secreta' || h.tipo === 'entrada' ? 0 : 1, k0 = h.k; if (h.k === q) continue; h.k = clamp(h.k + Math.sign(q - h.k) * dt * (h.tipo === 'secreta' ? .7 : 2.6), 0, 1); const s = h.k * h.k * (3 - 2 * h.k);
    if (h.mueve) h.mueve(s, h); else if (h.hoja) h.hoja.rotation.y = -s * 1.65; if (h.hojas) for (const o of h.hojas) o.t.rotation.y = -o.q * s * 1.5; if (!k0 !== !h.k) C.visto = null;
  }
}
// se dibujan la sala donde estás y las que se ven por huecos y puertas abiertas
function veCasa(C) {
  const s = C.aqui() || C.visto || C.salas[0]; if (C.visto === s && C.vistoK) return; C.visto = s; C.vistoK = true; const ve = new Set([s]), cola = [[s, 0]];
  for (let i = 0; i < cola.length; i++) { const [q, n] = cola[i]; if (n > 2) continue; for (const h of q.hs) if (h.k > .01 || h.tipo === 'balcon') for (const o of h.lados) if (!ve.has(o)) { ve.add(o); cola.push([o, n + 1]); } }
  for (const q of C.salas) if (C.OB.grupos[q.id]) C.OB.grupos[q.id].visible = ve.has(q); for (const h of C.huecos) h.grupo.visible = h.lados.some(q => ve.has(q)); C.ve = ve;
}
function pasoCasa(C, o) {
  collide(o, o === P ? P.agachado ? .28 : .34 : .3, 0, C.boxes); const x = o.x - C.ox;
  if (C.salaDe(x, o.z)) { o.mr = C; o.mx = o.x; o.mz = o.z; return; } if (o.mr === C && o.mx !== undefined && Math.hypot(o.x - o.mx, o.z - o.mz) < 6) { o.x = o.mx; o.z = o.mz; return; }
  const s = C.salas.reduce((m, q) => { const d = Math.hypot(clamp(x, q.x0, q.x1) - x, clamp(o.z, q.z0, q.z1) - o.z); return d < m.d ? { d, q } : m; }, { d: 1e9 }).q; o.x = C.ox + clamp(x, s.x0 + .5, s.x1 - .5); o.z = clamp(o.z, s.z0 + .5, s.z1 - .5);
}
// luces por grupo: los focos con «g» se apagan y encienden juntos
function enciendeGrupo(C, g, si) { C.apagadas[g] = !si; const a = C.todosFocos.filter(f => !f.g || !C.apagadas[f.g]); C.focos = a; if (C.luz) { for (const k of ['a', 'b', 'c']) C.luz[k].dispose(); C.luz = null; } if (C.alLuz) C.alLuz(g, si); }

export { PIEZAS_C, creaCasa, enciendeGrupo, levantaCasa, mueveHuecos, pasoCasa, pieza, veCasa };
