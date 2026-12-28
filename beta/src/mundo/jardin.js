/* El Retiro: verja, puertas, fuentes, bancos, farolas, quioscos y templete. Diseños propios: no reproducen piezas reales. */
import { escucha } from '../nucleo/eventos.js';
import { Batch, M, canvasTex, cuboDe, gfx, lowSeg, seeded, skyU, std, waterNormal } from '../motor/gfx.js';
import { lampSpots } from '../motor/luces.js';
const HIERRO_V = '#1f3b33', HIERRO_O = '#1c2422', ORO = '#c9a045', CALIZA = '#c4b79c', CALIZA2 = '#a99b80', BRONCE_F = '#55705c', MADERA_B = ['#8a5a36', '#7b4f30'];
const CONTORNO = { x0: 278.8, x1: 409.2, z0: -154.4, z1: 272.6 };
// huecos de la verja: lado, centro y media anchura; g: puerta grande
const PUERTASJ = [{ l: 'n', c: 295, m: 4.6, g: 1 }, { l: 'n', c: 395, m: 4.6, g: 1 }, { l: 's', c: 300, m: 4.6, g: 1 }, { l: 's', c: 390, m: 4.6, g: 1 }, ...[-45, 3, 62.5, 178.5].map(c => ({ l: 'o', c, m: 3.2 })), ...[-45, 3, 62.5, 123, 178.5].map(c => ({ l: 'e', c, m: 3.2 }))];
const FUENTE = { x: 344, z: -63 }, DANZA = { x: 344, z: 153 }, TEMPLETE = { x: 328.5, z: 190.5, r: 3.7 }, PICNIC = { x: 328.5, z: 15.2 };
const QUIOSCOS = [{ x: 337, z: -53.4, a: 0, n: 1, nombre: 'Horchata y limón', cosa: 'una horchata bien fría' }, { x: 354, z: 9.4, a: Math.PI, n: 2, nombre: 'Helados', cosa: 'un helado de turrón' }, { x: 382.6, z: 172.4, a: 0, n: 3, nombre: 'Barquillos', cosa: 'un cucurucho de barquillos' }];
const FUENTECILLAS = [[339.4, -50.5, 1.57], [311, 70, 1.57], [377, 112, -1.57], [339.6, 184, 1.57]];
const H = Math.PI / 2;
// x, z, giro (mira hacia +z girado)
const BANCOS = [
  ...[17, 36, 74, 93, 112].flatMap(z => [[318.9, z, -H], [369.1, z, H]]), ...[-6.5, 50, 101, 149].flatMap(z => [[311.1, z, H], [376.9, z, -H]]), [311.1, -26, H], [376.9, -29.5, -H],
  ...[17, 27, 37, 47].flatMap(z => [[339.9, z, H], [348.1, z, -H]]), ...[325, 334, 363].map(x => [x, 6.9, Math.PI]),
  ...[[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([s, t]) => [FUENTE.x + s * 4.9, FUENTE.z + t * 4.9, Math.atan2(-s, -t)]),
];
const FAROLAS = [];
for (let z = -34, i = 0; z < 172; z += 27, i++) FAROLAS.push([i % 2 ? 311.2 : 318.8, z], [i % 2 ? 376.8 : 369.2, z + (z < 0 && z > -8 ? 9 : 0)]);
FAROLAS.push([339.5, 12.3], [348.5, 31.3], [339.5, 50.3], [336, 67], [352, 67], [334, 118.6], [354, 118.6], [340.4, 128.6], [347.6, 145], [340.4, 160], [347.6, 172], [340.4, 186], [347.7, 194], [338, -70], [350, -56], [333.4, 187], [334.1, -50.2], [357.3, 7.4], [379.2, 171.4]);

// lo que ocupa cada pieza, para que no se plante un árbol encima: [x, z, _, radio]
const ocupado = () => [...BANCOS.map(b => [b[0], b[1], 0, 1.7]), ...FAROLAS.map(f => [f[0], f[1], 0, 1.3]), [FUENTE.x, FUENTE.z, 0, 8.4], [TEMPLETE.x, TEMPLETE.z, 0, 6.6], [PICNIC.x, PICNIC.z, 0, 2.6], ...QUIOSCOS.map(q => [q.x, q.z, 0, 4.4]), ...FUENTECILLAS.map(f => [f[0], f[1], 0, 1.5])];
// paseos cortos que unen cada puerta con los de dentro
const accesos = () => PUERTASJ.filter(p => !p.g && p.c < 170).map(p => p.l === 'o' ? [CONTORNO.x0 - .8, 312, p.c - 2.5, p.c + 2.5] : [376, CONTORNO.x1 + .8, p.c - 2.5, p.c + 2.5]);

const antePuerta = (x, z) => PUERTASJ.some(p => { const h = p.l === 'o' || p.l === 'e', b = h ? CONTORNO[p.l === 'o' ? 'x0' : 'x1'] : CONTORNO[p.l === 'n' ? 'z0' : 'z1']; return Math.abs((h ? x : z) - b) < 5 && Math.abs((h ? z : x) - p.c) < p.m + 1.6; });

/* ---------- herramientas ---------- */
const UV = [[0, 0], [1, 0], [1, 1], [0, 1]];
function en(b, x, z, giro, y, k) {      // piezas en coordenadas propias: x a lo ancho, z hacia delante
  const m = new THREE.Matrix4().makeRotationY(giro || 0).scale(new THREE.Vector3(k || 1, k || 1, k || 1)).setPosition(x, y || 0, z), up = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3();
  const F = {
    m, box(x, y, z, w, h, d, c, rx) { const g = rx ? new THREE.BoxGeometry(w, h, d) : cuboDe(w, h, d); if (rx) g.rotateX(rx); g.translate(x, y, z); b.add(g, c, m); return F; },
    bola(x, y, z, a, h, e, c, s) { s = lowSeg(s || 10); const g = new THREE.SphereGeometry(1, s, Math.max(4, s * .7 | 0)); g.scale(a, h, e); g.translate(x, y, z); b.add(g, c, m); return F; },
    torno(x, y, z, perfil, c, s, pliega) { const g = new THREE.LatheGeometry(perfil.map(p => new THREE.Vector2(p[0], p[1])), pliega ? s : lowSeg(s || 12)); if (pliega) { const a = g.attributes.position; for (let i = 0; i < a.count; i++) { const X = a.getX(i), Z = a.getZ(i), q = pliega(Math.atan2(Z, X), a.getY(i)); a.setX(i, X * q); a.setZ(i, Z * q); } g.computeVertexNormals(); } g.translate(x, y, z); b.add(g, c, m); return F; },
    hueso(p, q, r0, r1, c, s) { v.set(q[0] - p[0], q[1] - p[1], q[2] - p[2]); const L = v.length(), g = new THREE.CylinderGeometry(r1, r0, L, lowSeg(s || 7)); g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(up, v.normalize()))); g.translate((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2); b.add(g, c, m); return F; },
    cinta(puntos, r, c) { for (let i = 1; i < puntos.length; i++) F.hueso(puntos[i - 1], puntos[i], r, r, c, 5); return F; },
    pt(p) { const q = new THREE.Vector3(...p).applyMatrix4(m); return [q.x, q.y, q.z]; },
    quad(a, e, c, d, col, uv, dst) { (dst || b).quad(F.pt(a), F.pt(e), F.pt(c), F.pt(d), uv || UV, col); return F; },
  }; return F;
}
const espiral = (x, y, r, giro, s, z) => { const o = [], n = gfx.low ? 5 : 11; for (let i = 0; i <= n; i++) { const t = i / n, a = giro + s * t * 5.2, q = r * (1 - t * .75); o.push([x + Math.cos(a) * q, y + Math.sin(a) * q, z || 0]); } return o; };

/* ---------- láminas ---------- */
const laminaVerja = () => canvasTex(128, 256, (g, w, h) => {      // un metro de reja: seis barrotes, lanzas y aros
  g.clearRect(0, 0, w, h); g.strokeStyle = g.fillStyle = '#ffffff'; for (let i = 0; i < 6; i++) { const x = (i + .5) * w / 6; g.fillRect(x - 2.4, 26, 4.8, h - 26); g.beginPath(); g.moveTo(x, 1); g.lineTo(x + 6, 20); g.lineTo(x, 32); g.lineTo(x - 6, 20); g.fill(); } g.lineWidth = 3.4; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc((i + .5) * w / 6, 61, 8.2, 0, 7); g.stroke(); } g.fillRect(0, 44, w, 6); g.fillRect(0, 72, w, 6); g.fillRect(0, h - 22, w, 8);
}, true);
const laminaRotulos = () => canvasTex(1024, 512, (g, w, h) => {
  g.fillStyle = '#17332b'; g.fillRect(0, 0, w, h); ['JARDINES DEL RETIRO', 'HORCHATA Y LIMÓN', 'HELADOS', 'BARQUILLOS'].forEach((t, i) => { const y = i * 128; g.fillStyle = ['#17332b', '#2f5f43', '#8c3140', '#7a4b1f'][i]; g.fillRect(0, y, w, 128); g.strokeStyle = '#d9b660'; g.lineWidth = 5; g.strokeRect(10, y + 10, w - 20, 108); g.fillStyle = '#f0d58c'; g.font = 'bold 74px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, w / 2, y + 68, w - 90); });
}, true);
const filaRotulo = i => [[0, 1 - (i + 1) / 4], [1, 1 - (i + 1) / 4], [1, 1 - i / 4], [0, 1 - i / 4]];

/* ---------- verja y puertas ---------- */
function verja(B, addSolid) {
  const { x0, x1, z0, z1 } = CONTORNO, lados = { n: [x0, z0, 1, 0, x1 - x0, x0], s: [x0, z1, 1, 0, x1 - x0, x0], o: [x0, z0, 0, 1, z1 - z0, z0], e: [x1, z0, 0, 1, z1 - z0, z0] };
  const pilar = (x, z, g) => { const f = en(B.pi, x, z), w = g ? .86 : .5, h = g ? 3.1 : 2.05; if (gfx.low) f.box(0, h / 2, 0, w, h, w, CALIZA).box(0, h + .1, 0, w + .22, .2, w + .22, CALIZA2).box(0, h + .4, 0, w * .6, .4, w * .6, g ? '#4b7a3c' : CALIZA); else f.box(0, .22, 0, w + .16, .44, w + .16, CALIZA2).box(0, h / 2, 0, w, h, w, CALIZA).box(0, h + .06, 0, w + .22, .14, w + .22, CALIZA2); if (gfx.low); else if (g) f.box(0, h * .56, 0, w + .05, h * .5, w * .62, CALIZA2).box(0, h * .56, 0, w * .62, h * .5, w + .05, CALIZA2).torno(0, h + .12, 0, [[.16, 0], [.12, .12], [.36, .3], [.42, .52], [.3, .6], [.34, .66], [.05, .68]], CALIZA, 12).bola(0, h + .92, 0, .34, .26, .34, '#4b7a3c', 8); else f.bola(0, h + .3, 0, .2, .2, .2, CALIZA, 7); addSolid(x - w / 2, x + w / 2, z - w / 2, z + w / 2, 3.5); };
  for (const l in lados) {
    const [ox, oz, ux, uz, L, base] = lados[l], P = s => [ox + ux * s, oz + uz * s], huecos = PUERTASJ.filter(p => p.l === l).map(p => [p.c - base - p.m - (p.g ? 1.6 : .43), p.c - base + p.m + (p.g ? 1.6 : .43)]).sort((a, b) => a[0] - b[0]);
    let a = 0; for (const [h0, h1] of [...huecos, [L, L]]) { const n = Math.max(1, Math.round((h0 - a) / (gfx.low ? 20 : 11.5))); if (h0 - a > .6) for (let i = 0; i < n; i++) {
      const s0 = a + (h0 - a) * i / n, s1 = a + (h0 - a) * (i + 1) / n, p = P(s0), q = P(s1), c = P((s0 + s1) / 2), d = s1 - s0, W = ux ? d : .36, D = ux ? .36 : d; B.pi.box(c[0], .24, c[1], W, .48, D, CALIZA).box(c[0], .52, c[1], ux ? d : .46, .1, ux ? .46 : d, CALIZA2);
      B.re.quad([p[0], .57, p[1]], [q[0], .57, q[1]], [q[0], 2.25, q[1]], [p[0], 2.25, p[1]], [[0, 0], [Math.round(d), 0], [Math.round(d), 1], [0, 1]], HIERRO_V); addSolid(c[0] - W / 2, c[0] + W / 2, c[1] - D / 2, c[1] + D / 2, 2.2); if (i) pilar(...p); } a = h1; }
    for (const p of PUERTASJ.filter(p => p.l === l)) puerta(B, addSolid, p, P, base, pilar, l);
  } for (const x of [x0, x1]) for (const z of [z0, z1]) pilar(x, z);
}
function puerta(B, addSolid, p, P, base, pilar, l) {
  const s = p.c - base, dentro = { n: 0, s: Math.PI, o: H, e: -H }[l], [cx, cz] = P(s);
  if (!p.g) { for (const t of [-1, 1]) { const q = P(s + t * (p.m + .43)); pilar(q[0], q[1], true); } hojas(B, addSolid, cx, cz, dentro, p.m, 2.5); return; }
  /* puerta grande: dos machones con pilastras, arco de hierro forjado con rótulo y farol */
  const f = en(B.pi, cx, cz, dentro), h = en(B.hi, cx, cz, dentro), X = p.m + .8; hojas(B, addSolid, cx, cz, dentro, p.m, 3.1);
  for (const t of [-1, 1]) {
    const x = t * X; f.box(x, .35, 0, 1.75, .7, 1.75, CALIZA2).box(x, 2.6, 0, 1.4, 5.2, 1.4, CALIZA); for (const a of [-.52, .52]) for (const b of [-.72, .72]) f.box(x + a, 2.75, b, .26, 4, .12, CALIZA2).box(x + a, 4.82, b, .36, .18, .18, CALIZA); if (!gfx.low) for (let y = 1.1; y < 4.6; y += .62) for (const b of [-.705, .705]) f.box(x, y, b, .62, .5, .06, '#b8aa8e');
    f.box(x, 5.28, 0, 1.6, .2, 1.6, CALIZA2).box(x, 5.46, 0, 1.86, .18, 1.86, CALIZA).box(x, 5.74, 0, 1.2, .4, 1.2, CALIZA2).torno(x, 5.94, 0, [[.3, 0], [.2, .16], [.24, .26], [.62, .6], [.72, 1], [.6, 1.08], [.66, 1.16], [.08, 1.2]], CALIZA, 14);
    const r = seeded(9 + t); for (let i = 0; i < (gfx.low ? 5 : 16); i++) { const a = r() * 6.28, d = r() * .5; f.bola(x + Math.cos(a) * d, 7.2 + (.5 - d) * .5, Math.sin(a) * d, .19, .16, .19, i % 3 ? '#4b7a3c' : '#c65a78', 6); }
    const q = f.pt([x, 0, 0]); addSolid(q[0] - .85, q[0] + .85, q[2] - .85, q[2] + .85, 7);
  }
  const n = gfx.low ? 8 : 20, arco = (y, r, e) => { const o = []; for (let i = 0; i <= n; i++) { const a = Math.PI * i / n; o.push([-Math.cos(a) * (p.m + .1), y + Math.sin(a) * r, 0]); } return h.cinta(o, e, HIERRO_V); }; arco(4.35, 1.55, .055); arco(4.35, 2.15, .055); if (!gfx.low) for (let i = 1; i < 20; i++) { const a = Math.PI * i / 20, c = -Math.cos(a) * (p.m + .1); h.hueso([c, 4.35 + Math.sin(a) * 1.55, 0], [c, 4.35 + Math.sin(a) * 2.15, 0], .022, .022, HIERRO_V, 4); }
  for (const t of [-1, 1]) { h.cinta(espiral(t * .75, 6.75, .42, t > 0 ? Math.PI : 0, -t), .032, ORO); h.cinta(espiral(t * 3.2, 5.2, .55, t > 0 ? 2.2 : .9, t), .03, HIERRO_V); } h.hueso([0, 6.4, 0], [0, 7.6, 0], .05, .012, ORO); h.bola(0, 7.05, 0, .13, .13, .13, ORO, 8);
  for (const z of [.05, -.05]) { const a = z > 0 ? 1 : -1; h.quad([-2.9 * a, 4.5, z], [2.9 * a, 4.5, z], [2.9 * a, 5.22, z], [-2.9 * a, 5.22, z], '#ffffff', filaRotulo(0), B.ro); } h.box(0, 4.86, 0, 5.94, .8, .07, HIERRO_O);
}
// hojas de reja abiertas hacia dentro, pegadas a los lados del paso
function hojas(B, addSolid, cx, cz, giro, m, alto) {
  const f = en(B.hi, cx, cz, giro), w = m * .82; for (const t of [-1, 1]) { const x = t * (m - .05); f.quad([x, .12, .35], [x, .12, .35 + w], [x, alto, .35 + w], [x, alto, .35], HIERRO_V, [[0, 0], [Math.round(w), 0], [Math.round(w), 1], [0, 1]], B.re).box(x, alto * .5, .35, .07, alto, .07, HIERRO_V).box(x, alto * .47, .35 + w, .07, alto * .94, .07, HIERRO_V).box(x, .14, .35 + w / 2, .05, .07, w, HIERRO_V); const a = f.pt([x, 0, .35]), b = f.pt([x, 0, .35 + w]); addSolid(Math.min(a[0], b[0]) - .06, Math.max(a[0], b[0]) + .06, Math.min(a[2], b[2]) - .06, Math.max(a[2], b[2]) + .06, 2.4); }
}

/* ---------- mobiliario ---------- */
function banco(B, x, z, a, addSolid) {      // listones curvados sobre patas de fundición
  const f = en(B.hi, x, z, a), baja = gfx.low, L = 1.9; (baja ? [[.44, .06, .44, 0], [.8, -.26, .34, 1.32]] : [[.47, .27, .1, .12], [.45, .15, .1, 0], [.44, .03, .1, -.03], [.45, -.09, .1, -.1], [.52, -.2, .1, -.75], [.64, -.25, .1, -1.35], [.76, -.28, .1, -1.35], [.88, -.32, .1, -1.3]]).forEach(([y, d, w, r], i) => f.box(0, y, d, L, .045, w, MADERA_B[i % 2], r));
  for (const s of [-.78, .78]) { if (baja) { f.box(s, .22, .02, .06, .44, .5, HIERRO_O); continue; } f.cinta([[s, .02, .32], [s, .2, .24], [s, .4, .26]], .028, HIERRO_O).cinta([[s, .02, -.34], [s, .22, -.2], [s, .42, -.14], [s, .92, -.35]], .028, HIERRO_O).cinta([[s, .41, .28], [s, .41, -.12]], .024, HIERRO_O).cinta([[s, .42, .27], [s, .62, .3], [s, .68, .16], [s, .66, -.24]], .022, HIERRO_O); }
  addSolid(x - .3, x + .3, z - .3, z + .3, .5);
}
function farolaParque(B, x, z, addSolid) {      // el cristal lo pone el alumbrado: aquí va a 4,6 m
  const f = en(B.hi, x, z), C = HIERRO_V; f.torno(0, 0, 0, gfx.low ? [[.3, 0], [.24, .5], [.09, .9], [.055, 4.3]] : [[.32, 0], [.32, .12], [.24, .18], [.22, .55], [.27, .62], [.13, .8], [.1, 1.1], [.12, 1.16], [.075, 1.24], [.055, 3.6], [.1, 3.68], [.05, 3.78], [.05, 4.2], [.16, 4.38]], C, 10);
  if (!gfx.low) { f.box(0, 3.72, 0, .74, .035, .035, C); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283, c = Math.cos(a), s = Math.sin(a); f.hueso([c * .13, 4.4, s * .13], [c * .235, 4.8, s * .235], .013, .013, C, 4); } } f.torno(0, 4.79, 0, [[.29, 0], [.27, .04], [.12, .2], [.1, .26], [.02, .42]], C, 8).bola(0, 5.25, 0, .035, .05, .035, ORO, 5); lampSpots.push([x, z]); addSolid(x - .16, x + .16, z - .16, z + .16, 5);
}
function fuentecilla(B, x, z, a, addSolid) {
  const f = en(B.hi, x, z, a), C = '#2c5a46'; f.torno(0, 0, 0, [[.24, 0], [.24, .1], [.17, .16], [.15, .95], [.2, 1.02], [.18, 1.1], [.06, 1.24], [.02, 1.36]], C, 10).torno(0, .5, .3, [[.02, 0], [.17, .06], [.2, .14], [.16, .13], [.02, .07]], C, 10).hueso([0, .9, .12], [0, .87, .3], .026, .018, ORO, 6).box(0, .95, .17, .1, .02, .02, ORO); en(B.pi, x, z, a).box(0, .025, .2, .9, .05, 1.1, CALIZA2); addSolid(x - .22, x + .22, z - .22, z + .22, 1.3);
}
function quiosco(B, q, addSolid) {      // pabellón de hierro de ocho lados con toldo de rayas
  const f = en(B.hi, q.x, q.z, q.a), pi = en(B.pi, q.x, q.z, q.a), baja = gfx.low, R = 1.65, V = ['#2f5f43', '#8c3140', '#7a4b1f'][q.n - 1], CR = '#efe6d2', e = i => [Math.cos((i + .5) * H / 2) * R, Math.sin((i + .5) * H / 2) * R];
  pi.torno(0, 0, 0, [[R + .35, 0], [R + .35, .1], [0, .101]], CALIZA2, 16);
  for (let i = 0; i < 8; i++) { const a = e(i), b = e(i + 1), frente = i === 0 || i === 1 || i === 2, P = (t, y) => [a[0] + (b[0] - a[0]) * t, y, a[1] + (b[1] - a[1]) * t]; f.hueso([a[0], .1, a[1]], [a[0], 2.7, a[1]], .055, .05, V, 6).quad(P(1, .1), P(0, .1), P(0, 1.08), P(1, 1.08), V).quad(P(.86, .26), P(.14, .26), P(.14, .92), P(.86, .92), CR);
    const o = 1.01, D = p => [p[0] * o, p[1], p[2] * o]; f.quad(D(P(.86, .26)), D(P(.14, .26)), D(P(.14, .92)), D(P(.86, .92)), CR); if (!frente) f.quad(P(1, 1.08), P(0, 1.08), P(0, 2.55), P(1, 2.55), i % 2 ? '#d9cfb8' : '#cfc4aa');
    f.quad(P(1, 2.45), P(0, 2.45), P(0, 2.75), P(1, 2.75), V); f.hueso(P(0, 1.1), P(1, 1.1), .05, .05, '#e9e0cc', 5); }
  f.torno(0, 2.72, 0, [[R + .32, 0], [R + .3, .1], [R * .8, .42], [R * .52, .72], [R * .4, 1.12], [R * .43, 1.18], [.1, 1.5], [.03, 1.95]], V, 8).torno(0, 2.7, 0, [[R + .36, 0], [R + .36, .08], [R, .1]], ORO, 8).bola(0, 4.72, 0, .08, .1, .08, ORO, 7);
  if (!baja) for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283; if (Math.sin(a) < .75) f.bola(Math.cos(a) * (R + .3), 2.64, Math.sin(a) * (R + .3), .07, .1, .07, i % 2 ? CR : V, 5); }
  /* toldo, mostrador, dependiente y género */
  const n = baja ? 6 : 12, W = 3.1; for (let i = 0; i < n; i++) { const a = -W / 2 + W * i / n, b = a + W / n, c = i % 2 ? CR : V; f.quad([a, 2.42, 1.5], [a, 2.02, 2.6], [b, 2.02, 2.6], [b, 2.42, 1.5], c).quad([a, 2.02, 2.6], [a, 1.86, 2.62], [b, 1.86, 2.62], [b, 2.02, 2.6], c); } for (const s of [-1, 1]) f.hueso([s * 1.5, 1.2, 1], [s * 1.5, 2.02, 2.58], .018, .018, HIERRO_O, 4);
  f.box(0, 1.12, 1.62, 2.4, .07, .5, '#e9e0cc'); f.quad([-1.35, 2.46, 2.1], [1.35, 2.46, 2.1], [1.35, 2.88, 2.06], [-1.35, 2.88, 2.06], '#ffffff', filaRotulo(q.n), B.ro);
  f.box(0, 1.35, .35, .46, .62, .27, '#f4f1e8').box(0, 1.28, .5, .34, .46, .02, V).bola(0, 1.83, .36, .125, .16, .14, '#d9a27c', 9).bola(0, 1.92, .32, .137, .11, .145, '#3b2a20', 8); for (const s of [-1, 1]) f.hueso([s * .27, 1.55, .36], [s * .3, 1.24, .62], .06, .05, '#f4f1e8', 6).bola(s * .3, 1.22, .68, .05, .05, .06, '#d9a27c', 6);
  const G = [['#f3ecd6', '#e8c75a'], ['#e89ab0', '#8a5a3c'], ['#d8a45a', '#c98a3c']][q.n - 1]; for (let i = 0; i < (baja ? 3 : 6); i++) f.torno(-.95 + i * (baja ? .8 : .32), 1.155, 1.62, [[.05, 0], [.08, .2], [.065, .2]], '#f7f4ea', 7).bola(-.95 + i * (baja ? .8 : .32), 1.37, 1.62, .08, .07, .08, G[i % 2], 7);
  const p = f.pt([0, 0, 0]); addSolid(p[0] - 1.6, p[0] + 1.6, p[2] - 1.6, p[2] + 1.6, 3.4);
  /* mesa con sillas a un lado */
  for (const s of baja ? [] : [1]) { const x = s * 3.2, z = .6; f.torno(x, 0, z, [[.22, 0], [.03, .06], [.03, .7], [.4, .72], [.4, .75], [0, .755]], '#e4e0d4', 12); for (const k of [0, 1, 2]) { const a = k * 2.1 + .5, c = x + Math.cos(a) * .72, d = z + Math.sin(a) * .72; f.box(c, .44, d, .38, .04, .38, V).box(c + Math.cos(a) * .18, .72, d + Math.sin(a) * .18, .36, .3, .04, V); for (const [u, v] of [[-.15, -.15], [.15, -.15], [-.15, .15], [.15, .15]]) f.hueso([c + u, 0, d + v], [c + u, .44, d + v], .014, .014, HIERRO_O, 4); } const t = f.pt([x, 0, z]); addSolid(t[0] - .35, t[0] + .35, t[2] - .35, t[2] + .35, .8); }
}
function templete(B, addSolid) {      // quiosco de música: ocho columnas, barandilla y cubierta de cinc
  const { x, z, r: R } = TEMPLETE, f = en(B.hi, x, z), p = en(B.pi, x, z), N = 8, baja = gfx.low, at = (i, k) => { const a = (i + .5) / N * 6.2832; return [Math.cos(a) * R * (k || 1), Math.sin(a) * R * (k || 1)]; };
  p.torno(0, 0, 0, [[R + .55, 0], [R + .55, .06], [R + .3, .07], [R + .3, .12], [0, .121]], CALIZA2, 8);
  for (let i = 0; i < N; i++) {
    const a = at(i), b = at(i + 1), Q = (t, y, k) => { const c = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; return [c[0] * (k || 1), y, c[1] * (k || 1)]; }, paso = i === 5 || i === 1;      // abierto al norte y al sur
    f.torno(a[0], .1, a[1], baja ? [[.13, 0], [.075, .9], [.06, 3.2], [.14, 3.5]] : [[.17, 0], [.17, .12], [.1, .2], [.12, .8], [.14, .9], [.075, 1], [.06, 3.05], [.1, 3.1], [.07, 3.16], [.16, 3.5]], HIERRO_V, 8); addSolid(x + a[0] - .14, x + a[0] + .14, z + a[1] - .14, z + a[1] + .14, 3.5);
    if (!paso) { f.quad(Q(0, .14), Q(1, .14), Q(1, 1), Q(0, 1), HIERRO_V, [[0, 0], [3, 0], [3, .72], [0, .72]], B.re).hueso(Q(0, 1.02), Q(1, 1.02), .035, .035, HIERRO_V, 6); for (let k = 0; k < 5; k++) { const c = Q((k + .5) / 5, 0); addSolid(x + c[0] - .28, x + c[0] + .28, z + c[2] - .28, z + c[2] + .28, 1.1); } }
    f.hueso(Q(0, 3.6), Q(1, 3.6), .07, .07, HIERRO_V, 6); if (!baja) { f.cinta(Array.from({ length: 9 }, (_, k) => Q(k / 8, 2.95 + Math.sin(k / 8 * Math.PI) * .55)), .025, HIERRO_V); for (let k = 0; k < 7; k++) f.bola(...Q((k + .5) / 7, 3.52, 1.13), .09, .14, .09, k % 2 ? '#d9d3c4' : ORO, 5); }
  }
  f.torno(0, 3.62, 0, [[0, .06], [R * 1.14, .02], [R * 1.14, .1], [R * .82, .5], [R * .45, 1.02], [R * .24, 1.55], [R * .27, 1.62], [R * .1, 1.95], [.05, 2.15], [.02, 2.75]], '#7f9791', 8).bola(0, 6, 0, .15, .15, .15, ORO, 8);
  if (!baja) for (let i = 0; i < 8; i++) { const a = at(i), P = (k, y) => [a[0] * k, y, a[1] * k]; f.cinta([P(1.14, 3.73), P(.82, 4.14), P(.45, 4.66), P(.24, 5.2)], .035, '#5f7872'); }
  /* atriles y sillas que esperan a la banda */
  for (const [u, v, a] of [[-1.3, .5, .6], [0, 1.1, 0], [1.3, .5, -.6]]) { const g = en(B.hi, x + u, z + v, a + Math.PI, .12); g.box(0, .44, 0, .4, .04, .4, '#7b4f30').box(0, .72, -.19, .4, .34, .03, '#7b4f30'); if (!baja) for (const [c, d] of [[-.17, -.17], [.17, -.17], [-.17, .17], [.17, .17]]) g.hueso([c, 0, d], [c, .44, d], .015, .015, HIERRO_O, 4); g.hueso([.3, 0, .78], [.3, .72, .78], .015, .015, HIERRO_O, 4).box(.3, .84, .78, .42, .28, .02, '#f2efe4'); }
}

/* ---------- fuentes ---------- */
const aguaMat = () => { const m = M(std({ color: gfx.flat ? 0x2c6468 : 0x3f7f82, vertexColors: false, roughness: .12, metalness: .1, normalMap: gfx.flat ? null : waterNormal, transparent: true, opacity: .84 }, 1.2)); return m; };
// gotas que siguen su parábola en el propio dibujo: [origen, velocidad, vida]
function chorros(city, x, z, lista, R) {
  const o = [], v = [], f = [], r = seeded(31); for (const [p, d, T, n, dis] of lista) for (let i = 0; i < (gfx.low ? n / 3 | 0 : n); i++) { o.push(...p); v.push(d[0] + (r() - .5) * dis, d[1] + (r() - .5) * dis, d[2] + (r() - .5) * dis); f.push(r(), .5 + r() * .7, T); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(o, 3)); g.setAttribute('vel', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('fase', new THREE.Float32BufferAttribute(f, 3)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 2, 0), R);
  const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: skyU.t, night: skyU.night, sunCol: skyU.sunCol, alto: { value: gfx.low ? 230 : 420 } },
    vertexShader: 'attribute vec3 vel, fase; uniform float t, alto; varying float k; void main(){ float s = fract(t / fase.z + fase.x) * fase.z; k = s / fase.z; vec4 q = modelViewMatrix * vec4(position + vel * s - vec3(0., 4.9 * s * s, 0.), 1.); gl_Position = projectionMatrix * q; gl_PointSize = clamp(alto * .2 * fase.y * (.5 + k) / -q.z, 1.2, 26.); }',
    fragmentShader: 'uniform float night; uniform vec3 sunCol; varying float k; void main(){ float d = length(gl_PointCoord - .5); if (d > .5) discard; gl_FragColor = vec4(mix(vec3(.93, .98, 1.) * (.55 + .45 * sunCol), vec3(.55, .42, .3), night * .7), (1. - d * 1.9) * (.8 - k * .35)); }' }));
  m.position.set(x, 0, z); m.renderOrder = 3; m.userData.reflejo = 1; city.add(m); LEJANOS.push([m, m.position, gfx.low ? 55 : 100]); return m;
}
// pilón de piedra con cornisa; el choque es casi redondo
function pilon(B, x, z, R, lados, addSolid) {
  const f = en(B.pi, x, z); f.torno(0, 0, 0, [[R + .5, 0], [R + .5, .1], [R + .08, .11], [R - .02, .2], [R - .1, .46], [R + .06, .54], [R + .06, .66], [R - .3, .66], [R - .34, .2], [0, .19]], CALIZA, gfx.low ? lados * 1.8 : lados); const g = new THREE.CircleGeometry(R - .3, 24); g.rotateX(-H); const p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) * .3, p.getZ(i) * .3); g.translate(x, .5, z); B.ag.add(g, '#ffffff');
  for (const [a, b] of [[R, R * .42], [R * .42, R], [R * .75, R * .75]]) addSolid(x - a, x + a, z - b, z + b, .7); addSolid(x - .7, x + .7, z - .7, z + .7, 5); return f;
}
function fuenteNorte(B, city, addSolid) {      // tres tazas y cuatro ranas
  const { x, z } = FUENTE, f = pilon(B, x, z, 3, 8, addSolid); f.torno(0, .19, 0, [[.75, 0], [.75, .3], [.5, .42], [.34, .6], [.3, 1.1], [.42, 1.3], [.36, 1.36], [1.05, 1.62], [1.42, 1.86], [1.46, 1.96], [1.3, 1.93], [.3, 1.74], [.26, 2.2], [.2, 2.7], [.3, 2.8], [.62, 2.98], [.76, 3.12], [.68, 3.12], [.12, 2.96], [.1, 3.3], [.2, 3.46], [.14, 3.64], [.03, 3.8]], CALIZA, 20);
  const w = (y, r) => { const g = new THREE.CircleGeometry(r, lowSeg(20)); g.rotateX(-H); g.translate(x, y, z); B.ag.add(g, '#ffffff'); }; w(2.1, 1.36); w(3.28, .68);
  const L = [[[0, 3.95, 0], [0, 3.6, 0], .85, 60, .7]]; for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, c = Math.cos(a), s = Math.sin(a); L.push([[c * .76, 3.28, s * .76], [c * .5, 0, s * .5], .47, 16, .2], [[c * 1.46, 2.12, s * 1.46], [c * .45, 0, s * .45], .55, 22, .22]); }
  for (let i = 0; i < 4; i++) { const a = i * H + H / 2, c = Math.cos(a), s = Math.sin(a), r = en(B.hi, x + c * 2.86, z + s * 2.86, Math.atan2(-c, -s), .66); r.bola(0, .13, -.02, .17, .14, .2, BRONCE_F, 9).bola(0, .22, .13, .13, .09, .11, BRONCE_F, 8); for (const t of [-1, 1]) r.bola(t * .075, .3, .1, .045, .05, .045, BRONCE_F, 6).bola(t * .17, .08, -.08, .07, .09, .13, BRONCE_F, 6).bola(t * .13, .03, .16, .05, .025, .08, BRONCE_F, 5); L.push([[c * 2.65, .9, s * 2.65], [-c * 2, 2.5, -s * 2], .62, 34, .16]); } chorros(city, x, z, L, 5);
}
function fuenteDanza(B, city, addSolid) {      // una bailaora de bronce que hace girar la falda sobre el agua
  const { x, z } = DANZA, f = pilon(B, x, z, 3.2, 16, addSolid); f.torno(0, .19, 0, [[1.25, 0], [1.25, .5], [1.05, .62], [.9, .8], [.82, 1.7], [.94, 1.82], [1.1, 1.9], [1.1, 2.05], [0, 2.06]], CALIZA, 8);
  const b = en(B.hi, x, z, Math.PI, 2.24, 1.5), C = BRONCE_F, baja = gfx.low, n = baja ? 14 : 48, ola = (a, y) => 1 + (y < .9 ? .1 * Math.sin(a * (baja ? 3 : 7) + y * 6) * (1 - y / .9) + .07 * Math.sin(a - .6) * (1 - y / .9) : 0);
  b.torno(0, 0, 0, baja ? [[.72, .06], [.5, .3], [.24, .75], [.13, 1.08]] : [[.7, .04], [.8, .07], [.66, .2], [.58, .24], [.68, .28], [.54, .4], [.46, .44], [.55, .48], [.4, .6], [.27, .76], [.21, .92], [.13, 1.08]], C, n, ola).hueso([0, 0, 0], [0, .3, 0], .1, .1, C);
  b.bola(0, 1.14, 0, .135, .14, .1, C, 10).bola(0, 1.33, .015, .16, .17, .115, C, 11).bola(0, 1.44, -.01, .185, .075, .09, C, 9).hueso([0, 1.45, 0], [.015, 1.6, .01], .06, .05, C).bola(.025, 1.68, .025, .085, .115, .1, C, 10).bola(.02, 1.71, -.03, .095, .1, .1, '#465e4d', 9).bola(.025, 1.67, .125, .014, .022, .016, C, 5).bola(.015, 1.7, -.14, .06, .065, .055, '#465e4d', 7).bola(.09, 1.77, -.06, .035, .035, .035, '#6f8a74', 6);
  // brazos en alto, uno con abanico
  b.hueso([.18, 1.45, 0], [.4, 1.62, .05], .045, .037, C).hueso([.4, 1.62, .05], [.27, 1.93, .08], .036, .026, C).bola(.25, 1.97, .08, .03, .045, .03, C, 6).hueso([-.18, 1.45, 0], [-.43, 1.37, .1], .045, .037, C).hueso([-.43, 1.37, .1], [-.6, 1.58, .18], .036, .026, C).bola(-.62, 1.61, .19, .03, .04, .03, C, 6);
  const k = baja ? 5 : 11; for (let i = 0; i < k; i++) { const a = .3 + i / k * 2.3, e = .3 + (i + 1) / k * 2.3, A = [.25, 1.98, .08]; b.quad([A[0] + Math.cos(a) * .32, A[1] + Math.sin(a) * .32, .08 + (i % 2) * .025], [A[0] + Math.cos(e) * .32, A[1] + Math.sin(e) * .32, .08 + ((i + 1) % 2) * .025], A, A, i % 2 ? '#6f8a74' : C); }
  // mantón: cae de los hombros y vuela hacia atrás, con flecos
  const nu = baja ? 5 : 14, nv = baja ? 2 : 6, T = (u, v) => { const a = (u - .5) * 3.4, w = Math.sin(u * Math.PI); return [Math.sin(a) * (.2 + v * .34), 1.47 - v * (.35 + w * .42) - .03 * w, -.06 - Math.cos(a) * (.09 + v * .36) + Math.sin(u * 13 + v * 4) * .03 * v]; }; for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) b.quad(T(i / nu, j / nv), T((i + 1) / nu, j / nv), T((i + 1) / nu, (j + 1) / nv), T(i / nu, (j + 1) / nv), '#64806b'); if (!baja) for (let i = 0; i <= 28; i++) { const p = T(i / 28, 1); b.hueso(p, [p[0] * 1.06, p[1] - .13, p[2] * 1.06], .008, .004, '#6f8a74', 3); }
  const L = []; for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + .39, c = Math.cos(a), s = Math.sin(a), g = en(B.hi, x + c * .86, z + s * .86, Math.atan2(c, s), 1.35); g.bola(0, 0, .04, .13, .13, .07, C, 8).torno(0, 0, .1, [[.03, -.03], [.05, 0], [.03, .03]], ORO, 6); L.push([[c * 1.02, 1.36, s * 1.02], [c * 2.3, 1.7, s * 2.3], .66, 34, .16], [[c * 2.75, .62, s * 2.75], [-c * .9, 4.2, -s * .9], .87, 34, .2]); } chorros(city, x, z, L, 5);
}

// de lejos no se distinguen bancos, rótulos ni gotas: se dejan de dibujar
const LEJANOS = [];
escucha('luces', cam => { const c = cam.position; for (const [m, p, d] of LEJANOS) m.visible = Math.hypot(c.x - p.x, c.z - p.z) < d; });

function amueblaRetiro(city, addSolid, suelo, piedra) {
  const B = { pi: new Batch(), hi: new Batch(), re: new Batch(), ro: new Batch(), ag: new Batch() };
  verja(B, addSolid); for (const p of accesos()) suelo.franja(...p); suelo.disc(FUENTE.x, FUENTE.z, 0, 8.2); suelo.disc(DANZA.x, DANZA.z, 0, 6.4); suelo.disc(TEMPLETE.x, TEMPLETE.z, 0, 6.4); suelo.franja(TEMPLETE.x - 1.3, TEMPLETE.x + 1.3, 180, TEMPLETE.z); suelo.franja(TEMPLETE.x, 342, TEMPLETE.z - 1.2, TEMPLETE.z + 1.2); suelo.franja(CONTORNO.x0 - .8, 300, 176, 181); suelo.franja(388, CONTORNO.x1 + .8, 176, 181); for (const q of QUIOSCOS) suelo.disc(q.x, q.z, 0, 4.2);
  LEJANOS.length = 0; for (const b of BANCOS) banco(B, ...b, addSolid); for (const f of FAROLAS) farolaParque(B, ...f, addSolid); for (const f of FUENTECILLAS) fuentecilla(B, ...f, addSolid); for (const q of QUIOSCOS) quiosco(B, q, addSolid); templete(B, addSolid); fuenteNorte(B, city, addSolid); fuenteDanza(B, city, addSolid);
  const pon = (b, m, sombra, orden, lejos, lado, ve) => { const g = b.chunks(m, sombra, orden, lado); for (const c of g.children) { c.userData.reflejo = lejos; if (ve) { c.geometry.computeBoundingSphere(); LEJANOS.push([c, c.geometry.boundingSphere.center, ve + c.geometry.boundingSphere.radius]); } } city.add(g); }, v = gfx.low ? 48 : 90;
  pon(B.pi, M(std({ map: piedra, vertexColors: true, roughness: .9 }, .5)), true, 0, 40); pon(B.hi, M(std({ vertexColors: true, roughness: .5, metalness: .25, side: THREE.DoubleSide }, .9)), true, 0, 40, 44, v);
  pon(B.re, new THREE.MeshLambertMaterial({ map: laminaVerja(), vertexColors: true, transparent: true, alphaTest: .06, depthWrite: false, side: THREE.DoubleSide }), false, 2, 30); pon(B.ro, new THREE.MeshLambertMaterial({ map: laminaRotulos(), vertexColors: true }), false, 0, 1, 44, v); pon(B.ag, aguaMat(), false, 2, 1, 44, v);
}

export { BANCOS, CONTORNO, DANZA, FUENTE, PICNIC, QUIOSCOS, TEMPLETE, accesos, amueblaRetiro, antePuerta, chorros, en, ocupado, pilon };
