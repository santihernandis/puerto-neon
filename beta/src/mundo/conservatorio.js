/* Real Conservatorio, en la Calle del Doctor Mata 2: fachada de diseño propio, al estilo sobrio del barrio, con un balcón que es un pentagrama. */
import { escucha } from '../nucleo/eventos.js';
import { CONSERVA } from '../contenido/conservatorio.js';
import { canvasTex, gfx } from '../motor/gfx.js';
import { city } from './world.js';
import { lotes, obra, pina, ponObra } from './sol.js';
// casas corrientes que ocupaban el solar y la bocacalle: se reservan para no cambiar el resto de la ciudad, pero no se levantan
const enConserva = o => Math.hypot(o.cx - 136, o.cz - 154) < 2.5 || Math.hypot(o.cx - 148.5, o.cz - 167) < 2.5 || Math.hypot(o.cx - 125, o.cz - 168) < 2.5;
const GRAN = '#b7ad9b', GRAN2 = '#9d9382', GRAN3 = '#857c6d', EN = '#e3b98f', EN2 = '#d6a97e', REVOCO_C = '#ece3cf', FORJA_C = '#24292b', DO_ = '#cfa040', TEJ = '#8c523b', MEN_C = [];
function placaC(f, lineas, x, y, z, w, h, fondo, tinta) {
  const t = canvasTex(1024, 1024 * h / w | 0, (g, W, H) => { g.fillStyle = fondo; g.fillRect(0, 0, W, H); g.strokeStyle = tinta; g.lineWidth = 8; g.strokeRect(14, 14, W - 28, H - 28); g.fillStyle = tinta; g.textAlign = 'center'; g.textBaseline = 'middle'; lineas.forEach((l, i) => { let s = H / lineas.length * .62; do g.font = `700 ${s--}px Georgia,serif`; while (g.measureText(l).width > W - 90); g.fillText(l, W / 2, H * (i + .5) / lineas.length + 4); }); }), m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: t }));
  m.applyMatrix4(f.m.clone().multiply(new THREE.Matrix4().makeTranslation(x, y, z))); city.add(m);
}
function construyeConservatorio({ frame, door, tree, bench, flatQuad, walk, farola, props }) {
  const { x, z, W, D, giro } = CONSERVA, B = lotes(), { f, caja, faja, pano } = obra(B, x, z, giro), baja = gfx.low, F = frame(x, z, -giro);
  /* calle peatonal delante del portal */
  flatQuad(walk, [F.pt(-W, D), F.pt(W + 1.5, D), F.pt(W + 1.5, D + 8), F.pt(-W, D + 8)], .016, 3, '#d9cdb9'); for (const [u, v] of [[8.4, D + 5.6], [-8.4, D + 5.6]]) tree(...F.pt(u, v), false); bench(...F.pt(5, D + 5.8), giro + Math.PI); bench(...F.pt(-5, D + 5.8), giro + Math.PI); farola(props, ...F.pt(-11.6, D + 1.2), ...F.pt(-11.6, D + 3)); farola(props, ...F.pt(11.6, D + 1.2), ...F.pt(11.6, D + 3));
  /* zócalo y planta baja de granito, tres plantas de estuco y tejado */
  faja(0, 0, W, D, .3, .6, .4, GRAN3); caja(0, 0, W, D, .6, 4.7, 0, 3.6, GRAN, GRAN2, (i, n) => i === n >> 1 ? 4 : 0); faja(0, 0, W, D, 4.8, .34, .6, GRAN2);
  caja(0, 0, W, D, 4.95, 9, 1, 3.6, EN, EN2); faja(0, 0, W, D, 9.05, .2, .35, REVOCO_C); caja(0, 0, W, D, 9.15, 12.9, 1, 3.6, EN, EN2); faja(0, 0, W, D, 12.95, .2, .35, REVOCO_C); caja(0, 0, W, D, 13.05, 16.8, 2, 3.6, EN, EN2); faja(0, 0, W, D, 16.95, .4, .5, GRAN2); faja(0, 0, W, D, 17.3, .32, 1.3, REVOCO_C);
  { const t = B.te, m = f.m, a = W + .6, b = D + .6, Y = 17.46, H = 3.2, P = p => { const v = new THREE.Vector3(...p).applyMatrix4(m); return [v.x, v.y, v.z]; }, q = (p, c) => t.quad(...p.map(P), [[0, 0], [1, 0], [1, 1], [0, 1]], c), i = a * .42; for (const [p, c] of [[[[-a, Y, b], [a, Y, b], [i, Y + H, i], [-i, Y + H, i]], TEJ], [[[a, Y, -b], [-a, Y, -b], [-i, Y + H, -i], [i, Y + H, -i]], TEJ], [[[a, Y, b], [a, Y, -b], [i, Y + H, -i], [i, Y + H, i]], '#7f4a35'], [[[-a, Y, -b], [-a, Y, b], [-i, Y + H, i], [-i, Y + H, -i]], '#7f4a35'], [[[-i, Y + H, i], [i, Y + H, i], [i, Y + H, -i], [-i, Y + H, -i]], '#6f7a80']]) q(p, c); }
  for (const s of [-1, 1]) for (const v of [-1, 1]) { for (let k = 0; k < 17; k++) f.box(s * W, 1 + k * .96, v * D, k % 2 ? .5 : .8, .8, k % 2 ? .8 : .5, k < 4 ? GRAN2 : REVOCO_C); pina(f, s * W, 17.5, v * D, 1.3); }
  /* portal con pilastras, frontón partido y una lira dorada */
  const o = (px, py, pz, w, h, d, c) => f.box(px, py, pz, w, h, d, c); for (const s of [-1, 1]) { o(s * 2.9, 2.5, D + .3, .9, 5, .7, GRAN2); o(s * 2.9, 5.15, D + .3, 1.2, .3, 1, REVOCO_C); } o(0, 5.4, D + .4, 7.4, .34, 1.2, REVOCO_C);
  { const l = new THREE.Matrix4().makeTranslation(0, 12.1, D + .2).premultiply(f.m), au = (g, c) => B.or.add(g, c || DO_, l), arc = s => { const c = new THREE.CatmullRomCurve3([[.18, -.75], [.62, -.45], [.5, .15], [.72, .62], [.5, .85]].map(p => new THREE.Vector3(s * p[0], p[1], 0))); au(new THREE.TubeGeometry(c, baja ? 10 : 18, .065, 6)); }; arc(1); arc(-1); au(new THREE.BoxGeometry(1.3, .1, .1).translate(0, .56, 0)); au(new THREE.BoxGeometry(.7, .2, .2).translate(0, -.8, 0)); for (let i = -2; i < 3; i++) au(new THREE.CylinderGeometry(.013, .013, 1.3, 4).translate(i * .12, -.1, 0)); }
  /* balcón corrido de la primera planta: cinco líneas y sus notas */
  o(0, 5.12, D + .8, W * 2 - 1.6, .22, 1.5, GRAN); const h = B.br, it = f.m, barra = (px, py, w, hh) => h.add(new THREE.BoxGeometry(w, hh, .05).translate(px, py, D + 1.48), FORJA_C, it); for (let k = 0; k < 5; k++) barra(0, 5.42 + k * .19, W * 2 - 1.8, .035); for (let k = 0; k <= 8; k++) barra(-W + .95 + k * (W * 2 - 1.9) / 8, 5.75, .06, 1.1);
  [0, 2, 1, 4, 3, 5, 2, 6, 4, 3, 1, 0, 2, 3].forEach((n, k) => { const u = -W + 2 + k * (W * 2 - 4) / 13, y = 5.42 + n * .095; B.or.add(new THREE.SphereGeometry(.1, baja ? 6 : 10, 6).scale(1.35, 1, .5).rotateZ(.35).translate(u, y, D + 1.52), DO_, it); B.or.add(new THREE.BoxGeometry(.03, .62, .03).translate(u + .12, y + .32, D + 1.52), DO_, it); });
  placaC(f, ['REAL CONSERVATORIO', 'SUPERIOR DE MÚSICA DE MADRID'], 0, 9.9, D + .12, 7.2, 1.35, '#ece3cf', '#3a2f28'); placaC(f, ['CALLE DEL', 'DOCTOR MATA'], -W + 2.6, 3.6, D + .13, 1.5, .95, '#24486b', '#f4efe2'); placaC(f, ['2'], 2.05, 3.05, D + .5, .42, .42, '#24486b', '#f4efe2');
  const r = ponObra(B); if (r.br) for (const m of r.br.children) { m.geometry.computeBoundingSphere(); MEN_C.push(m); }
  F.solid(0, 0, W * 2, D * 2, 17.4); const s = F.ultimo(); s.opaco = 17.4; door(F, D, { id: 'conservatorio', name: 'Real Conservatorio Superior de Música', icon: '♪', color: '#e8c478' }, true);
}
escucha('luces', cam => { const p = cam.position; for (const m of MEN_C) { const s = m.geometry.boundingSphere; m.visible = Math.hypot(p.x - s.center.x, p.z - s.center.z) < (gfx.low ? 45 : 90) + s.radius; } });

export { construyeConservatorio, enConserva };
