/* S11 · Conducto técnico: chapa remachada, cuadernas, tubos con codos, rejillas por las que entra luz y polvo. */
import { canvasTex, gfx, lin, seeded } from '../../motor/gfx.js';
import { animaD, loteD } from './mat_d.js';

function haceLuzD() {
  return canvasTex(64, 128, (g, w, h) => {
    const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, 'rgba(255,240,205,.8)'); d.addColorStop(1, 'rgba(255,230,180,0)'); g.fillStyle = d; g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'destination-in'; const l = g.createLinearGradient(0, 0, w, 0); l.addColorStop(0, 'transparent'); l.addColorStop(.3, '#000'); l.addColorStop(.7, '#000'); l.addColorStop(1, 'transparent'); g.fillStyle = l; g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 4; i++) g.fillRect(8 + i * 14, 0, 4, h);
  });
}
function amueblaDuctoD(K, focos) {
  const x0 = -19.05, x1 = -17.15, m = -18.1, L = loteD(K, m, -7);
  // suelo y techo de chapa
  L.caja('md_chapa', m, .006, -7.2, 1.9, .012, 26.3, '#6c757c'); L.caja('md_chapa', m, 1.52, -7.2, 1.9, .03, 26.3, '#59616a');
  // cuadernas cada 1,6 m, con sus tornillos, y solera antideslizante entre ellas
  for (let z = -20.0; z < 5.8; z += 1.6) {
    for (const x of [x0 + .03, x1 - .03]) { L.caja('metal', x, .75, z, .07, 1.5, .1, '#8a9298'); for (const y of [.2, .75, 1.3]) L.cil('metal', x + (x < m ? .04 : -.04), y, z, .02, .02, .014, '#d5dadb', 6, 'x'); }
    L.caja('metal', m, 1.475, z, 1.9, .06, .1, '#8a9298').caja('metal', m, .022, z, 1.9, .022, .08, '#8a9298');
    L.caja('md_placa', m, .02, z + .8, .9, .014, 1.3, '#6d767e');
  }
  // tubo grueso con codos que entra y sale por la pared, y mazo de cables con abrazaderas
  const r = seeded(404);
  for (const [a, b] of [[-19.9, -12.5], [-11.2, -3], [-1.8, 5.5]]) {
    L.tubo('metal', [[x0 - .06, 1.28, a], [x0 + .14, 1.29, a + .16], [x0 + .17, 1.29, a + .45], [x0 + .17, 1.29, (a + b) / 2], [x0 + .17, 1.29, b - .45], [x0 + .14, 1.29, b - .16], [x0 - .06, 1.28, b]], .09, '#b07a3a', 40);
    for (const z of [a + .6, (a + b) / 2, b - .6]) L.toro('metal', x0 + .17, 1.29, z, .1, .016, '#3a4248', null, Math.PI * 2, 14);
  }
  for (const [y, c] of [[.16, '#15171a'], [.22, '#8d1f22'], [.27, '#1d4e89']]) {
    const pts = []; for (let z = -20.3; z <= 6; z += 2.1) pts.push([x1 - .08 - r() * .03, y + (r() - .5) * .07, z]);
    L.tubo('liso', pts, .022, c, 70);
  }
  for (let z = -19; z < 5; z += 3.2) L.caja('metal', x1 - .07, .21, z, .1, .2, .05, '#8a9298');
  // codos de los extremos: la chapa dobla en gajos
  for (const [z, s] of [[-20.3, 1], [6.85, -1]]) for (let i = 0; i < 4; i++) {
    const a = i / 3 * 1.2, zz = z + s * (.05 + .36 * (1 - Math.cos(1.2 - a))), y = 1.5 - .42 * (1 - Math.sin(.3 + a));
    L.caja('md_chapa', m, y - .03, zz, 1.9, .02, .2, '#7a848c', 0, 0, s * (1.2 - a));
  }
  // rejillas en el techo: marco, lamas, resplandor y haz de luz con polvo
  const haz = haceLuzD(), hazM = new THREE.MeshBasicMaterial({ map: haz, color: lin('#ffe8b8'), transparent: true, opacity: .34, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const zs = [-17.6, -11.2, -4.8, 1.6], hz = [], polvo = [];
  for (const z of zs) {
    L.caja('luz', m, 1.498, z, .62, .004, .62, '#ffedc4');
    for (const d of [-.34, .34]) L.caja('metal', m + d, 1.482, z, .06, .025, .74, '#3a4248').caja('metal', m, 1.482, z + d, .74, .025, .06, '#3a4248');
    for (let i = -3; i <= 3; i++) L.caja('metal', m, 1.478, z + i * .085, .64, .012, .03, '#2c3238', 0, 0, .5);
    for (const [dz, ry] of [[-.14, 0], [.14, 0], [0, Math.PI / 2]]) { const g = new THREE.PlaneGeometry(.62, 1.46); const p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) < 0) p.setX(i, p.getX(i) * 1.5); g.rotateY(ry); g.translate(m, .74, z + dz); hz.push(g); }
    for (let i = 0; i < (gfx.low ? 20 : 60); i++) polvo.push(m + (r() - .5) * .8, .05 + r() * 1.4, z + (r() - .5) * .8);
    focos.push({ x: m, y: 1.3, z, c: '#ffe2a8', i: 2.6, al: 3.6 });
  }
  for (const z of [-14.4, -8, -1.6, 4.8]) focos.push({ x: m, y: 1.1, z, c: '#8ab4d8', i: .7, al: 3.4 });
  for (const g of hz) { const s = new THREE.Mesh(g, hazM); s.matrixAutoUpdate = false; K.suelto(m, g.attributes.position.getZ(0), s); }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(polvo, 3));
  const pts = new THREE.Points(pg, new THREE.PointsMaterial({ color: lin('#ffe8bc'), size: .012, transparent: true, opacity: .8, depthWrite: false }));
  animaD(pts, t => { pts.position.set(Math.sin(t * .31) * .04, Math.sin(t * .47) * .05, Math.sin(t * .23) * .06); });
  K.suelto(m, -7, pts);
  // rótulos pintados a plantilla
  const t = K.tex('md_ducto_rot', 512, 128, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#f0c030'; g.font = '900 50px monospace'; g.textAlign = 'center'; g.fillText('← S2 · S5 →', w / 2, 56); g.font = '700 32px monospace'; g.fillText('TRAMO 11-B · GATEAR', w / 2, 104); });
  K.lamina(x0 + .03, .75, -6.0, 1.0, .25, Math.PI / 2, t, { trans: true }); K.lamina(x1 - .03, .75, -13.6, 1.0, .25, -Math.PI / 2, t, { trans: true });
}

export { amueblaDuctoD };
