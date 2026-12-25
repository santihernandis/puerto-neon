/* Barcas de remos del estanque: paseos, gente remando, estela y quejas si alguien se acerca demasiado. */
import { escucha } from '../nucleo/eventos.js';
import { P } from '../nucleo/estado.js';
import { scene } from '../motor/escena.js';
import { Batch, M, Q, canvasTex, gfx, std } from '../motor/gfx.js';
import { rng } from '../mundo/world.js';
import { makePerson } from '../personajes/persona.js';
import { LAKE } from '../mundo/madrid.js';
import { AGUA, MUELLE } from '../mundo/retiro.js';
import { bubble } from '../personajes/gestos.js';
const BARCAS = [], TONOS = ['#3f6f8a', '#b8473a', '#e9e3d2', '#3d7a5a', '#d9a441'];
// casco por secciones: [avance, media manga, fondo, borda]
const SECC = [[-1.75, .42, .0, .46], [-1.3, .62, -.1, .42], [-.4, .74, -.16, .4], [.5, .7, -.16, .41], [1.2, .46, -.1, .47], [1.72, .1, .06, .58], [1.86, .015, .3, .62]];
const FRASES = ['¡Eh, que nos vuelcas!', '¡Con cuidado, que no sé nadar!', '¡Oiga, que esto es para pasear!', '¡El móvil! ¡Que se me moja el móvil!'];
function casco(col, extra) {
  const b = new Batch(), U = [[0, 0], [1, 0], [1, 1], [0, 1]], P = (s, k, l) => [l * (k === 0 ? 0 : k === 1 ? s[1] * .72 : s[1]), k === 0 ? s[2] : k === 1 ? s[2] + .1 : s[3], s[0]];
  for (let i = 0; i < SECC.length - 1; i++) for (const l of [-1, 1]) for (const k of [0, 1]) { const a = SECC[i], c = SECC[i + 1]; b.quad(P(a, k, l), P(c, k, l), P(c, k + 1, l), P(a, k + 1, l), U, k ? col : '#7a5a3c'); }
  for (const l of [-1, 1]) { b.quad([0, .0, -1.75], [l * .3, .1, -1.75], [l * .42, .46, -1.75], [0, .46, -1.75], U, col); for (let i = 0; i < SECC.length - 1; i++) { const a = SECC[i], c = SECC[i + 1], m = new THREE.Matrix4().makeRotationY(Math.atan2(l * (c[1] - a[1]), c[0] - a[0])).setPosition(l * (a[1] + c[1]) / 2, (a[3] + c[3]) / 2, (a[0] + c[0]) / 2), g = new THREE.BoxGeometry(.07, .06, Math.hypot(c[0] - a[0], c[1] - a[1]) + .03); b.add(g, '#5d4531', m); } }
  if (extra) extra(b);
  for (const z of [-1.25, -.15, .85]) b.box(0, .27, z, z === .85 ? 1.05 : 1.2, .06, .3, '#a37a4f'); return b.geo();
}
function remo() { const b = new Batch(); b.cyl(.75, 0, 0, .028, .028, 2.4, '#b98f50', 6, 'x'); b.box(2, 0, 0, .55, .02, .17, '#e9e3d2'); b.cyl(-.38, 0, 0, .035, .035, .2, '#3b2f2a', 6, 'x'); return b.geo(); }
const estelaTex = () => canvasTex(64, 128, (g, w, h) => { g.lineWidth = 2; for (let k = 0; k < 9; k++) { const y = 8 + k * 13, a = .55 * (1 - k / 9); g.strokeStyle = `rgba(255,255,255,${a})`; g.beginPath(); g.moveTo(w / 2, y - 7); g.quadraticCurveTo(w / 2 - (4 + k * 3) * .6, y - 2, w / 2 - 4 - k * 3, y + 5); g.moveTo(w / 2, y - 7); g.quadraticCurveTo(w / 2 + (4 + k * 3) * .6, y - 2, w / 2 + 4 + k * 3, y + 5); g.stroke(); } });
function sienta(m, remando) { const u = m.userData; for (const k of ['legL', 'legR']) if (u[k]) u[k].rotation.x = -1.45; for (const k of ['kneeL', 'kneeR']) if (u[k]) u[k].rotation.x = 1.1; if (!remando) { u.armL.rotation.x = u.armR.rotation.x = -.7; u.elbL.rotation.x = u.elbR.rotation.x = -.7; } }
// en baja y mínima, quien rema va en la misma pieza que la barca: una sola llamada de dibujo
const figura = (camisa, pelo) => b => { b.box(0, .66, -.2, .4, .56, .24, camisa).ball(0, 1.1, -.18, .13, .16, .14, '#d9a27c', 6).ball(0, 1.17, -.21, .145, .13, .15, pelo, 6).box(0, .38, .1, .38, .16, .6, '#3b4a66'); for (const l of [-1, 1]) b.box(l * .27, .74, .08, .1, .1, .52, camisa); };
const recogidos = b => { for (const l of [-1, 1]) b.box(l * .5, .5, .2, .06, .04, 2.6, '#b98f50').box(l * .5, .5, 1.6, .16, .03, .5, '#e9e3d2'); };
function montaBarcas() {
  const mt = M(std({ vertexColors: true, roughness: .55, side: THREE.DoubleSide }, .8)), rg = remo(), et = new THREE.MeshBasicMaterial({ map: estelaTex(), transparent: true, depthWrite: false, opacity: .5 }), eg = new THREE.PlaneGeometry(2.6, 5); eg.rotateX(-Math.PI / 2); const r = rng(77), azar = Math.random; Math.random = r;      // siempre las mismas personas, sin gastar el azar del juego
  try {
    const van = gfx.low ? 2 : 4; for (let i = 0; i < van + 4; i++) {
      const g = new THREE.Group(), q = i < van, camisa = ['#d9546b', '#4d8dc9', '#e0a21c', '#7a9b5a', '#efe6d2'], c = new THREE.Mesh(casco(TONOS[i % 5], q ? gfx.low && figura(camisa[i % 5], '#2a1d16') : recogidos), mt); c.castShadow = true; g.add(c); g.rotation.order = 'YXZ'; const k = { g, i, va: q, remos: [], gente: [], f: i * 1.7, x: 0, z: 0, a: 0, v: 0, queja: 0, voz: null };
      if (q) for (const l of [-1, 1]) { const o = new THREE.Mesh(rg, mt); o.position.set(l * .66, .46, .1); o.rotation.order = 'YZX'; o.userData.l = l; g.add(o); k.remos.push(o); }
      if (q) { for (const [z, giro, rema] of gfx.low ? [] : i % 2 ? [[-.12, Math.PI, true]] : [[-.12, Math.PI, true], [-1.22, 0, false]]) { const m = makePerson(camisa[(i + (rema ? 0 : 2)) % 5], '#3b4a66', ['#2a1d16', '#5a3a22', '#8d6b3f'][i % 3]); m.position.set(0, -.56, z); m.rotation.y = giro; sienta(m, rema); g.add(m); k.gente.push([m, rema]); }
        k.e = new THREE.Mesh(eg, et); k.e.position.y = AGUA + .025; k.e.renderOrder = 2; scene.add(k.e); k.voz = { mesh: g, get x() { return k.x; }, get z() { return k.z; } }; }
      else { const n = i - van; k.x = MUELLE.x0 + 1.9 + n * 3.4; k.z = MUELLE.z1 + 2.05; k.a = Math.PI + (n % 2 ? .07 : -.05); }
      BARCAS.push(k); scene.add(g);
    }
  } finally { Math.random = azar; }
}
// recorrido: una elipse ondulada por barca, dentro del estanque
const ruta = (k, t) => { const a = t + k.i * 1.57, A = 19 - k.i * 1.8, B = 10.8 - k.i * 1.2; return [LAKE.x + 1.5 + Math.cos(a) * A + Math.sin(a * 2) * 1.2, LAKE.z + 2 + Math.sin(a) * B]; };
escucha('montar', montaBarcas);
escucha('luces', (cam, t, dentro) => {
  const lejos = dentro || Math.hypot(cam.position.x - LAKE.x, cam.position.z - LAKE.z) > Math.min(Q().far, 230);
  for (const k of BARCAS) {
    k.g.visible = !lejos && !k.fuera; if (k.e) k.e.visible = !lejos; if (lejos) continue; const g = k.g;
    if (k.va) {
      const w = t * .042, golpe = t * 2.1 + k.f, p = ruta(k, w + Math.sin(golpe) * .0022), q = ruta(k, w + .012); k.x = p[0]; k.z = p[1]; const q2 = ruta(k, w); k.a = Math.atan2(q[0] - q2[0], q[1] - q2[1]);
      const s = Math.sin(golpe), c = Math.cos(golpe); for (const o of k.remos) { const l = o.userData.l; o.rotation.y = (l > 0 ? 0 : Math.PI) + l * s * .5; o.rotation.z = -.24 + Math.max(0, c) * .3; }
      for (const [m, rema] of k.gente) if (rema) { const u = m.userData, b = -.95 - s * .3; u.armL.rotation.x = u.armR.rotation.x = b; u.elbL.rotation.x = u.elbR.rotation.x = -.55 + s * .45; m.rotation.x = s * .13; }
      k.e.position.x = k.x - Math.sin(k.a) * 3.6; k.e.position.z = k.z - Math.cos(k.a) * 3.6; k.e.rotation.y = k.a;
      if (!P.inside && t > k.queja && Math.hypot(P.x - k.x, P.z - k.z) < 4.2 && P.y < 2) { k.queja = t + 14; bubble(k.voz, FRASES[(k.i + (t | 0)) % 4], 'miedo'); }
    }
    g.position.set(k.x, AGUA + .02 + Math.sin(t * 1.3 + k.f) * .025, k.z); g.rotation.set(Math.sin(t * 1.1 + k.f) * .02, k.a, Math.sin(t * .9 + k.f * 2) * .035);
  }
});

export { BARCAS, casco, estelaTex, remo, sienta };
