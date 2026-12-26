/* Construcción del banco: paredes con sus huecos, techos, escalera, puertas, láseres y la puerta de la cámara. Los muebles van en src/juego/banco/.
   Cada habitación y cada puerta tiene su propio grupo, y solo se dibujan las que se pueden ver desde donde estás (veSalas). */
import { CAMARAS_B, FALSAS_B, HACES, RAMPAS_B, SOTANO } from '../contenido/banco.js';
import { Batch, M, bx, canvasTex, glow, lin, mat, seeded, std } from '../motor/gfx.js';
import { floorTex } from '../mundo/world.js';
import { OX_B, PUE, SAL, altoPuerta, alturaB, salaB, salaDe } from './banco_plano.js';
import { deZona, todasB } from './banco/registro.js';
const OB = { mats: {}, focos: [], lotes: {}, grupos: {}, luces: [], raiz: null };
OB.grupo = id => { if (!OB.grupos[id]) { OB.grupos[id] = new THREE.Group(); OB.raiz.add(OB.grupos[id]); } return OB.grupos[id]; };
OB.lote = (id, k) => { const l = OB.lotes[id] || (OB.lotes[id] = {}); return l[k] || (l[k] = new Batch()); };
const lote = OB.lote, abajo = s => s.y < -1 || !!RAMPAS_B[s.id];

function materiales() {
  const pared = (alta, z1, z2, linea, dibujo) => canvasTex(256, 512, (g, w, h) => {      // zócalo abajo, moldura y paño arriba
    const r = seeded(17), c = .3; g.fillStyle = alta; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${r() < .5 ? '0,0,0' : '255,255,255'},.035)`; g.fillRect(r() * w, r() * h, 2 + r() * 9, 2 + r() * 5); }
    const y0 = h * (1 - c); g.fillStyle = z1; g.fillRect(0, y0, w, h * c); dibujo(g, w, h, y0, z2); g.fillStyle = linea; g.fillRect(0, y0 - 7, w, 9); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, y0 + 2, w, 3); g.fillStyle = z2; g.fillRect(0, h - 22, w, 22); g.fillStyle = linea; g.fillRect(0, 0, w, 6);
  });
  const paneles = (g, w, h, y0, c) => { for (const x of [0, w / 2]) { g.strokeStyle = c; g.lineWidth = 5; g.strokeRect(x + 14, y0 + 20, w / 2 - 28, h - y0 - 58); g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 2; g.strokeRect(x + 18, y0 + 24, w / 2 - 36, h - y0 - 66); } };
  const T = {
    noble: pared('#e6ddc8', '#6b432a', '#43281a', '#c9a24a', paneles), oficina: pared('#d9dcd6', '#5f7a74', '#3b524d', '#b9beb8', () => {}),
    hormigon: canvasTex(256, 512, (g, w, h) => { const r = seeded(5); g.fillStyle = '#8d9091'; g.fillRect(0, 0, w, h); for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(${r() < .5 ? '20,24,28' : '230,235,235'},.05)`; g.fillRect(r() * w, r() * h, 3 + r() * 14, 2 + r() * 8); } g.fillStyle = 'rgba(20,24,28,.4)'; for (const y of [0, h / 2]) g.fillRect(0, y, w, 4); g.fillRect(0, 0, 4, h); for (const x of [40, 216]) for (const y of [60, 196, 316, 452]) { g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); } g.fillStyle = '#d9a92f'; g.fillRect(0, h * .78, w, 12); }),
    acero: canvasTex(256, 512, (g, w, h) => { const d = g.createLinearGradient(0, 0, w, h); d.addColorStop(0, '#aab2b7'); d.addColorStop(.5, '#7e878d'); d.addColorStop(1, '#a1a9ae'); g.fillStyle = d; g.fillRect(0, 0, w, h); g.strokeStyle = '#4d565c'; g.lineWidth = 4; for (let y = 0; y < 4; y++) { g.strokeRect(2, y * 128 + 2, w - 4, 124); g.fillStyle = '#5b646a'; for (const [a, b] of [[16, 16], [240, 16], [16, 112], [240, 112]]) { g.beginPath(); g.arc(a, y * 128 + b, 5, 0, 7); g.fill(); } } }),
  };
  const l = p => new THREE.MeshLambertMaterial(Object.assign({ vertexColors: true }, p)), pul = (t, r) => M(std({ map: t, vertexColors: true, roughness: r }, .6));
  Object.assign(OB.mats, {
    noble: l({ map: T.noble }), oficina: l({ map: T.oficina }), hormigon: l({ map: T.hormigon }), acero: M(std({ map: T.acero, vertexColors: true, roughness: .38, metalness: .35 }, .8)),
    marmol: pul(marmol(), .22), loseta: pul(floorTex('tile', '#9aa5a3'), .5), madera: pul(floorTex('wood', '#8a5f3e'), .45), moqueta: l({ map: floorTex('carpet', '#5a2030') }), cemento: pul(floorTex('tile', '#74797b'), .6),
    liso: M(std({ vertexColors: true, roughness: .55 }, .7)), metal: M(std({ vertexColors: true, roughness: .3, metalness: .6 }, 1)), techo: l(), luz: new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }),
  });
}
const marmol = () => canvasTex(512, 512, (g, w) => {
  const r = seeded(23); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { g.save(); g.beginPath(); g.rect(i * 256, j * 256, 256, 256); g.clip(); g.fillStyle = (i + j) % 2 ? '#3a4a44' : '#c9c2b2'; g.fillRect(i * 256, j * 256, 256, 256); for (let k = 0; k < 9; k++) { g.strokeStyle = (i + j) % 2 ? 'rgba(210,225,215,.16)' : 'rgba(110,95,75,.2)'; g.lineWidth = 1 + r() * 3; g.beginPath(); let x = i * 256 + r() * 256, y = j * 256; g.moveTo(x, y); for (let q = 0; q < 6; q++) { x += r() * 90 - 45; y += 50; g.lineTo(x, y); } g.stroke(); } g.restore(); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 2; g.strokeRect(i * 256, j * 256, 256, 256); }
});
// pared, suelo y metros por loseta de cada sala: manda lo que diga su zona
const acabado = s => deZona('acabados', s.id) || (s.id === 'conducto' ? ['acero', 'acero', 2] : abajo(s) || s.id === 'rellano' ? ['hormigon', 'cemento', 3] : s.zona ? ['oficina', 'loseta', 3.4] : ['noble', 'marmol', 2.4]);
function paredes(s) {
  const [mp] = acabado(s), B = lote(s.id, mp), G = .15, y0 = s.y, y1 = s.y + s.alto, largo = mp === 'noble' || mp === 'oficina' ? 1.5 : 2;
  // cada lado: puntos de izquierda a derecha según se mira la pared desde dentro
  for (const [eje, c, u0, u1, d] of [['z', s.z0 + G, s.x0 + G, s.x1 - G, 1], ['z', s.z1 - G, s.x1 - G, s.x0 + G, -1], ['x', s.x0 + G, s.z1 - G, s.z0 + G, -1], ['x', s.x1 - G, s.z0 + G, s.z1 - G, 1]]) {
    const pto = (u, y) => eje === 'z' ? [u, y, c] : [c, y, u], tramo = (a, b, ya, yb) => { if (Math.abs(b - a) < .02 || yb - ya < .02) return; const v = y => (y - y0) / s.alto, k = y => y - y0 < .1 ? .74 : y1 - y < .1 ? .86 : 1; B.quad(pto(a, ya), pto(b, ya), pto(b, yb), pto(a, yb), [[a * d / largo, v(ya)], [b * d / largo, v(ya)], [b * d / largo, v(yb)], [a * d / largo, v(yb)]], '#ffffff', [k(ya), k(ya), k(yb), k(yb)]); };
    const h = s.px.filter(p => p.eje === eje && Math.abs((eje === 'z' ? p.z : p.x) - c) < .3).map(p => { const m = eje === 'z' ? p.x : p.z, v = p.tipo === 'vidrio' || p.tipo === 'ventanilla'; return { a: m - d * p.w / 2, b: m + d * p.w / 2, y0: s.y + (v ? p.tipo === 'vidrio' ? .5 : 1.12 : 0), y1: s.y + (v ? 2.75 : altoPuerta(p)) }; }).sort((p, q) => d * (p.a - q.a));
    let u = u0; for (const q of h) { tramo(u, q.a, y0, y1); tramo(q.a, q.b, q.y1, y1); tramo(q.a, q.b, y0, q.y0); u = q.b; } tramo(u, u1, y0, y1);
  }
}
function sueloYTecho(s) {
  const n = s.id, [, ms, e] = acabado(s), y1 = s.y + s.alto, luz = lote(n, 'luz'), pl = lote(n, 'liso'), t = deZona('techo', n);
  lote(n, ms).floor(s.x0, s.x1, s.z0, s.z1, s.y, e);
  if (t !== false) lote(n, 'techo').quad([s.x0, y1, s.z1], [s.x0, y1, s.z0], [s.x1, y1, s.z0], [s.x1, y1, s.z1], [[0, 0], [0, 1], [1, 1], [1, 0]], t || (abajo(s) ? '#565b5e' : '#c9c5ba'));
  // plafones de serie: los apagados se ven, pero no alumbran. Una zona los cambia o los quita con «luces»
  const l = deZona('luces', n); if (l === false || n === 'conducto') return;
  const [i_, sep, tono, off] = l || [10, 6, abajo(s) ? '#cfe9f5' : '#fff0d2', 0], w = s.x1 - s.x0, d = s.z1 - s.z0, nx = Math.max(1, Math.round(w / sep)), nz = Math.max(1, Math.round(d / sep));
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const x = s.x0 + w * (i + .5) / nx, z = s.z0 + d * (j + .5) / nz, si = !off || (i * 3 + j * 2) % off; pl.box(x, y1 - .04, z, 1.5, .1, .62, '#8a8d8c'); (si ? luz : pl).box(x, y1 - .1, z, 1.36, .04, .48, si ? tono : '#6c7478'); if (si) OB.focos.push({ x, y: y1 - .35, z, c: tono, i: i_ }); }
}
function rampa(id) {      // escalera de obra: peldaños, paredes, techo en cuesta y pasamanos
  const s = salaB(id), [za, zb] = RAMPAS_B[id], G = .15, H = s.alto, L = za - zb, N = Math.round(-SOTANO / .24), w = s.x1 - s.x0, xm = (s.x0 + s.x1) / 2, [mp, ms] = acabado(s), B = lote(id, mp), P = lote(id, 'liso');
  for (let i = 0; i < N; i++) { const z = za - (i + .5) * L / N, y = SOTANO * (i + .5) / N; lote(id, ms).box(xm, y - .28, z, w - .3, .56, L / N + .02, i % 2 ? '#e8e8e4' : '#d8d8d4'); P.box(xm, y + .005, z + L / N / 2 - .03, w - .3, .012, .06, '#d9a92f'); }
  const y = z => alturaB(xm, Math.min(za - .001, Math.max(zb + .001, z))), uv = (z, v) => [z / 2, (v + 7) / 6];
  for (const [x, a, b] of [[s.x0 + G, za, zb], [s.x1 - G, zb, za]]) B.quad([x, y(a) - .3, a], [x, y(b) - .3, b], [x, y(b) + H, b], [x, y(a) + H, a], [uv(a, y(a)), uv(b, y(b)), uv(b, y(b) + H), uv(a, y(a) + H)], '#ffffff', [.75, .75, .95, .95]);
  lote(id, 'techo').quad([s.x0, H, za], [s.x0, SOTANO + H, zb], [s.x1, SOTANO + H, zb], [s.x1, H, za], [[0, 0], [0, 1], [1, 1], [1, 0]], '#62676a');
  for (const x of [s.x0 + .3, s.x1 - .3]) { const g = new THREE.CylinderGeometry(.035, .035, Math.hypot(L, SOTANO), 6); g.rotateX(Math.PI / 2 - Math.atan2(-SOTANO, L)); g.translate(x, SOTANO / 2 + 1, (za + zb) / 2); lote(id, 'metal').add(g, '#d9a92f'); }
  for (let k = 0; k < 3; k++) { const z = za - L * (k + .5) / 3; lote(id, 'luz').box(s.x0 + .2, y(z) + 2, z, .08, .3, .8, '#ffe2b0'); OB.focos.push({ x: s.x0 + .6, y: y(z) + 2, z, c: '#ffe6bd', i: 4 }); }
}
/* ---------- puertas, arco, láseres y cámaras: lo que se mueve ---------- */
function puertas(g) {
  for (const p of PUE) {
    const n = 'p_' + p.id, hondo = abajo(p.a) && abajo(p.b), q = new THREE.Group(); q.position.set(p.x, RAMPAS_B[p.b.id] ? p.a.y : p.b.y, p.z); if (p.eje === 'x') q.rotation.y = Math.PI / 2; OB.grupo(n).add(q); p.g = q; const fijo = (x, y, z, w, h, d, col, k) => { const g = q.position, e = p.eje === 'x'; lote(n, k || 'liso').box(g.x + (e ? z : x), g.y + y, g.z + (e ? -x : z), e ? d : w, h, e ? w : d, col); };
    const h = altoPuerta(p), c = hondo ? '#59636a' : '#4a2d1c', w = p.w;
    if (p.tipo === 'vidrio' || p.tipo === 'ventanilla') {
      const y0 = p.tipo === 'vidrio' ? .5 : 1.12, m = bx(q, 0, (y0 + 2.75) / 2, 0, w, 2.75 - y0, .03, OB.vidrio); m.castShadow = false; for (const s of [-1, 1]) fijo(s * w / 2, (y0 + 2.75) / 2, 0, .1, 2.75 - y0, .36, '#8a6a34'); fijo(0, 2.75, 0, w + .1, .1, .36, '#8a6a34'); fijo(0, y0, 0, w + .1, .08, p.tipo === 'ventanilla' ? .5 : .36, p.tipo === 'ventanilla' ? '#d8d2c6' : '#8a6a34');
      if (p.tipo === 'ventanilla') p.persiana = bx(q, 0, 2.7, -.1, w - .1, .06, .06, '#7d858a');      // el resto del mostrador lo pone la zona del patio
      continue;
    }
    if (p.tipo === 'hueco') { for (const s of [-1, 1]) fijo(s * (w / 2), h / 2, 0, .14, h, .4, c); fijo(0, h, 0, w + .2, .16, .4, c); continue; }
    if (p.tipo === 'boveda') { puertaBoveda(q, p); continue; }
    if (p.tipo === 'rejilla') { for (const s of [-1, 1]) fijo(s * w / 2, h / 2, 0, .1, h, .4, '#59636a'); fijo(0, h, 0, w + .1, .1, .4, '#59636a'); p.hoja = new THREE.Group(); q.add(p.hoja); for (let i = 0; i < 8; i++) bx(p.hoja, 0, .1 + i * .12, 0, w - .12, .05, .05, '#8d979d'); for (const x of [-1, 0, 1]) bx(p.hoja, x * (w / 2 - .1), h / 2, 0, .05, h - .06, .06, '#6c757b'); continue; }
    if (p.tipo === 'oculta') { p.hoja = new THREE.Group(); q.add(p.hoja); p.gira = true; const L = p.hoja; bx(L, w / 2, 1.2, 0, w, 2.4, .3, '#4a2d1c'); for (let y = 0; y < 5; y++) { bx(L, w / 2, .1 + y * .47, .12, w - .06, .04, .26, '#6b432a'); for (let i = 0; i < 9; i++) bx(L, .13 + i * (w - .2) / 9, .3 + y * .47, .13, .12, .28 + (i * 5 + y) % 4 * .025, .2, ['#7a2f2a', '#c79a3a', '#2f5d50', '#3d566b', '#d8cfb8', '#5a3a24'][(i * 3 + y * 2) % 6]); } p.hoja.position.x = -w / 2; continue; }
    for (const s of [-1, 1]) fijo(s * w / 2, h / 2, 0, .16, h, .42, c); fijo(0, h, 0, w + .16, .16, .42, c);
    if (p.tipo === 'arco') { for (const s of [-1, 1]) { fijo(s * .98, 1.15, 0, .22, 2.3, .75, '#d7dbdc'); fijo(s * .85, 1.15, .1, .03, 1.9, .4, '#59636a'); } fijo(0, 2.3, 0, 2.2, .26, .75, '#d7dbdc'); p.luz = bx(q, 0, 2.31, .39, .9, .12, .03, new THREE.MeshBasicMaterial({ color: lin('#5fe08a'), toneMapped: false })); continue; }
    p.hoja = new THREE.Group(); q.add(p.hoja); const seg = p.tipo !== 'libre'; bx(p.hoja, 0, h / 2, 0, w - .14, h - .06, .09, seg ? '#77828a' : '#7a4c2e');
    if (seg) { for (const y of [.5, 1.15, 1.8]) bx(p.hoja, 0, y, 0, w - .3, .06, .12, '#59636a'); bx(p.hoja, 0, .16, 0, w - .2, .2, .11, '#d9a92f'); } else { bx(p.hoja, 0, 1.75, 0, .6, .7, .1, OB.vidrio); for (const s of [-1, 1]) bx(p.hoja, w / 2 - .25, 1.05, s * .08, .16, .05, .06, '#c9a24a'); }
    if (seg) { p.led = new THREE.MeshBasicMaterial({ color: lin('#ff4b4b'), toneMapped: false }); for (const s of [-1, 1]) { fijo(w / 2 + .38, 1.3, s * .2, .26, .4, .08, '#22282c'); bx(q, w / 2 + .38, 1.42, s * .25, .18, .07, .02, p.led); if (p.tipo === 'clave') for (let i = 0; i < 9; i++) fijo(w / 2 + .32 + (i % 3) * .06, 1.32 - (i / 3 | 0) * .06, s * .25, .04, .04, .02, '#dfe4e6'); else bx(q, w / 2 + .38, 1.24, s * .25, .14, .16, .02, p.tipo === 'mano' ? glow('#4db8ff') : '#59636a'); } }
  }
}
function puertaBoveda(q, p) {
  const R = 1.55, ac = mat('#9aa4aa'), osc = mat('#4e585f'), oro = mat('#c9a24a'), aro = new THREE.Mesh(new THREE.TorusGeometry(R + .1, .24, 8, 28), osc); aro.position.y = R; q.add(aro);
  for (const s of [-1, 1]) bx(q, s * 1.62, 1.6, 0, .5, 3.4, .5, osc); bx(q, 0, 3.3, 0, 3.6, .5, .5, osc);
  const eje = new THREE.Group(); eje.position.set(-R, R, .25); q.add(eje); const ho = new THREE.Group(); ho.position.set(R, 0, 0); eje.add(ho); p.eje3 = eje;
  const cil = (r, h, z, m, sg) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, sg || 32), m); c.rotation.x = Math.PI / 2; c.position.z = z; ho.add(c); return c; };
  cil(R, .4, 0, ac); cil(R * .82, .1, .23, osc); cil(R * .74, .1, .26, ac); cil(.32, .3, .36, oro, 16);
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, c = cil(.085, .14, .26, oro, 8); c.position.x = Math.cos(a) * R * .9; c.position.y = Math.sin(a) * R * .9; const b = cil(.09, .5, 0, ac, 8); b.rotation.set(0, 0, a - Math.PI / 2); b.position.set(Math.cos(a) * (R - .1), Math.sin(a) * (R - .1), -.05); }
  const v = p.volante = new THREE.Group(); v.position.z = .56; ho.add(v); const t = new THREE.Mesh(new THREE.TorusGeometry(.55, .05, 8, 24), oro); v.add(t); for (let i = 0; i < 3; i++) { const b = bx(v, 0, 0, 0, 1.1, .06, .06, oro); b.rotation.z = i * Math.PI / 3; }
}
function laseres() {
  OB.haces = HACES.map((z, i) => { const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: lin('#ff2a3a'), toneMapped: false }); g.position.set(5, SOTANO, z); OB.grupo('laser').add(g); const haz = new THREE.Group(); g.add(haz); for (let k = 0; k < 5; k++) { const b = bx(haz, 0, .35 + k * .48, 0, 7.6, .025, .025, m); b.rotation.z = (i % 2 ? .06 : -.06) * (k % 2 ? 1 : -1); b.castShadow = false; } for (const s of [-1, 1]) { bx(g, s * 3.78, 1.4, 0, .12, 2.6, .3, '#22282c'); bx(g, s * 3.78, 2.75, 0, .16, .12, .34, '#d9a92f'); } haz.z = z; return haz; });
}
function vigilancia() {
  OB.camaras = CAMARAS_B.map(([x, z, y, a, ba, al]) => { const h = alturaB(x, z), n = salaDe(x, z).id, g = new THREE.Group(); g.position.set(x, h + y, z); OB.grupo(n).add(g); bx(g, 0, .12, 0, .1, .3, .1, '#d7dbdc'); const c = new THREE.Group(); c.rotation.order = 'YXZ'; g.add(c); bx(c, 0, 0, .12, .16, .16, .42, '#e8ebeb'); bx(c, 0, 0, .34, .11, .11, .04, '#101418'); const luz = new THREE.MeshBasicMaterial({ color: lin('#ff4b4b'), toneMapped: false }); bx(c, .06, .1, .2, .04, .04, .04, luz);
    const geo = new THREE.CircleGeometry(al, 14, Math.PI / 2 - .42, .84); geo.rotateX(-Math.PI / 2); geo.rotateY(Math.PI); const m = new THREE.MeshBasicMaterial({ color: lin('#ff5a4a'), transparent: true, opacity: .1, depthWrite: false, side: THREE.DoubleSide }), v = new THREE.Mesh(geo, m); v.position.set(x, h + .05, z); v.rotation.y = a; OB.grupo(n).add(v); return { x: x + OX_B, z, a, a0: a, ba, al, c, v, m, luz, sala: n }; });
}
// una por sala de paso, en lo alto de la pared del fondo
function sirenas() { OB.sirenas = ['hall', 'pasillo', 'becarios', 'secretaria', 'director', 'descanso', 'seguridad', 'control', 'antecamara', 'ronda', 'archivo', 'cajitas', 'antesala', 'camara'].map(id => { const s = salaB(id), x = (s.x0 + s.x1) / 2 + 1.6, z = s.z0 + .3, y = s.y + Math.min(6.4, s.alto - .35); OB.focos.push({ x, y: y - .1, z: z + .3, i: 24, al: 15, sirena: true }); const m = new THREE.MeshBasicMaterial({ color: lin('#5a1518'), toneMapped: false }), q = bx(OB.grupo(id), x, y, z, .34, .26, .34, m); q.castShadow = false; return m; }); }
function falsas() {      // puertas cerradas a cal y canto, con su placa
  FALSAS_B.forEach(([x, z, a, t], i) => { const q = new THREE.Group(); q.position.set(x, alturaB(x, z), z); q.rotation.y = a; OB.grupo(salaDe(x, z).id).add(q); for (const s of [-1, 1]) bx(q, s * .55, 1.1, 0, .14, 2.2, .16, '#43281a'); bx(q, 0, 2.24, 0, 1.24, .14, .16, '#43281a'); bx(q, 0, 1.08, -.02, .98, 2.14, .08, '#6b432a'); for (const y of [.55, 1.5]) { bx(q, 0, y, .025, .72, .74, .02, '#5a3622'); bx(q, 0, y, .035, .6, .62, .02, '#74492c'); } bx(q, .38, 1.04, .08, .05, .16, .05, '#c9a24a'); bx(q, .33, 1.06, .11, .15, .03, .03, '#c9a24a');
    const p = new THREE.Mesh(new THREE.PlaneGeometry(.66, .16), new THREE.MeshLambertMaterial({ map: canvasTex(256, 64, g => { g.fillStyle = '#c9a24a'; g.fillRect(0, 0, 256, 64); g.strokeStyle = '#6b4d1a'; g.lineWidth = 4; g.strokeRect(4, 4, 248, 56); g.fillStyle = '#2b1d0c'; g.font = '700 25px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 128, 34, 232); }) })); p.position.set(0, 1.9, .045); q.add(p); });
}
function cierraObra(g) {
  for (const id in OB.lotes) for (const k in OB.lotes[id]) { if (!OB.mats[k]) throw new Error('falta el material ' + k + ' (' + id + ')'); if (!OB.lotes[id][k].p.length) continue; const m = new THREE.Mesh(OB.lotes[id][k].geo(), OB.mats[k]); m.matrixAutoUpdate = false; OB.grupo(id).add(m); } OB.lotes = {};
  g.traverse(o => { o.castShadow = o.receiveShadow = false; });
}
// qué habitaciones se ven: se va de puerta en puerta por las que dejan pasar la vista
function veSalas(x, z) {
  const s = salaDe(x, z); if (!s) return; const ve = new Set([s]), cola = [[s, 0]]; for (let i = 0; i < cola.length; i++) { const [q, n] = cola[i]; if (n > 3) continue; for (const p of q.px) if (!('eje3' in p || p.hoja) || p.k > .01) { const o = p.a === q ? p.b : p.a; if (!ve.has(o)) { ve.add(o); cola.push([o, n + 1]); } } }
  for (const q of SAL) if (OB.grupos[q.id]) OB.grupos[q.id].visible = ve.has(q); for (const p of PUE) if (OB.grupos['p_' + p.id]) OB.grupos['p_' + p.id].visible = ve.has(p.a) || ve.has(p.b); OB.ve = ve;
}
function levantaBanco(g, muebla) {
  OB.raiz = g; OB.vidrio = new THREE.MeshLambertMaterial({ color: lin('#bfe0e6'), transparent: true, opacity: .18, depthWrite: false }); materiales(); todasB('materiales', OB.mats, OB);
  for (const s of SAL) if (!RAMPAS_B[s.id]) { paredes(s); sueloYTecho(s); } for (const id in RAMPAS_B) rampa(id); puertas(g); laseres(); vigilancia(); sirenas(); falsas(); muebla(); cierraObra(g); return OB;
}

export { OB, levantaBanco, veSalas };
