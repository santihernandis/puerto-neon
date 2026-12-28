/* Materiales propios de la zona D del sótano (láseres, esclusa, Bóveda Cero, conducto y metro).
   Texturas claras y neutras: el tono lo pone el color de cada pieza. Y el lote de piezas sueltas con uv en metros. */
import { Batch, M, canvasTex, cuboDe, gfx, lin, seeded, std } from '../../motor/gfx.js';

// metros que cubre una repetición de cada textura [ancho, alto]
const MEDIDA_MD = { md_azulejo: [1.2, .6], md_hormigon: [2.4, 2.4], md_chapa: [1, 1], md_acero: [1.2, 1.2], md_losa: [1.3, 1.3], md_tierra: [1.5, 1.5], md_madera: [1.2, .6], md_falso: [1.2, 1.2], md_placa: [.6, .6] };

function motasMD(g, w, h, r, n, a, t = 4) {
  for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${r() < .5 ? '20,18,16' : '255,252,244'},${a * r()})`; g.fillRect(r() * w, r() * h, 1 + r() * t, 1 + r() * t); }
}
function manchasMD(g, w, h, r, n, a, c = '40,30,20') {
  for (let i = 0; i < n; i++) {
    const x = r() * w, y = r() * h, q = w * (.04 + r() * .18), d = g.createRadialGradient(x, y, 0, x, y, q);
    d.addColorStop(0, `rgba(${c},${a * r()})`); d.addColorStop(1, `rgba(${c},0)`); g.fillStyle = d; g.fillRect(x - q, y - q, q * 2, q * 2);
  }
}
// se dibuja a media resolución con las mismas medidas: entrar al sótano tiene que ser rápido
const medioMD = (w, h, f) => canvasTex(w / 2, h / 2, g => { g.scale(.5, .5); f(g, w, h); });
const TEX_MD = {
  md_azulejo: () => canvasTex(512, 256, (g, w, h) => { // biselado blanco 20 x 10 cm a matajunta
    const r = seeded(611), a = w / 6, b = h / 6; g.fillStyle = '#77736a'; g.fillRect(0, 0, w, h);
    for (let j = 0; j < 6; j++) for (let i = -1; i < 7; i++) {
      const x = i * a + (j % 2) * a / 2, y = j * b, t = 232 + (r() * 18 | 0), B = 8;
      const p = (pts, c) => { g.fillStyle = c; g.beginPath(); pts.forEach((q, n) => g[n ? 'lineTo' : 'moveTo'](q[0], q[1])); g.closePath(); g.fill(); };
      const x0 = x + 1.5, x1 = x + a - 1.5, y0 = y + 1.5, y1 = y + b - 1.5;
      p([[x0, y0], [x1, y0], [x1 - B, y0 + B], [x0 + B, y0 + B]], '#ffffff'); p([[x0, y1], [x1, y1], [x1 - B, y1 - B], [x0 + B, y1 - B]], '#a8a498');
      p([[x0, y0], [x0 + B, y0 + B], [x0 + B, y1 - B], [x0, y1]], '#f2f0e8'); p([[x1, y0], [x1 - B, y0 + B], [x1 - B, y1 - B], [x1, y1]], '#bcb8ac');
      g.fillStyle = `rgb(${t},${t - 2},${t - 10})`; g.fillRect(x0 + B, y0 + B, x1 - x0 - 2 * B, y1 - y0 - 2 * B);
      if (r() < .06) { g.strokeStyle = 'rgba(80,70,55,.6)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x0 + r() * a, y0); g.lineTo(x0 + r() * a, y1); g.stroke(); }
    }
    manchasMD(g, w, h, r, 22, .22, '105,80,40'); motasMD(g, w, h, r, 260, .2, 2);
  }),
  md_hormigon: () => medioMD(512, 512, (g, w) => { // encofrado de tabla con agujeros de anclaje
    const r = seeded(612); g.fillStyle = '#c9c7c2'; g.fillRect(0, 0, w, w);
    for (let j = 0; j < 8; j++) { const t = 190 + (r() * 24 | 0); g.fillStyle = `rgba(${t},${t - 2},${t - 6},.5)`; g.fillRect(0, j * 64, w, 64); g.fillStyle = 'rgba(30,28,26,.18)'; g.fillRect(0, j * 64, w, 2); }
    manchasMD(g, w, w, r, 60, .16); motasMD(g, w, w, r, 1800, .28, 4);
    g.fillStyle = 'rgba(20,18,16,.35)'; g.fillRect(0, 0, 3, w); g.fillRect(0, 0, w, 3);
    for (const x of [64, 448]) for (const y of [96, 352]) { g.fillStyle = '#6c6a66'; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); g.strokeStyle = '#e4e2dc'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 10, .2, 2.6); g.stroke(); }
    for (let i = 0; i < 6; i++) { const x = r() * w, d = g.createLinearGradient(0, 0, 0, w * .6); d.addColorStop(0, 'rgba(60,45,30,.2)'); d.addColorStop(1, 'rgba(60,45,30,0)'); g.fillStyle = d; g.fillRect(x, 0, 4 + r() * 10, w * .6); }
  }),
  md_chapa: () => medioMD(512, 512, (g, w) => { // chapa galvanizada con costuras y remaches
    const r = seeded(613); g.fillStyle = '#c3c8cb'; g.fillRect(0, 0, w, w);
    for (let i = 0; i < 260; i++) { const t = 170 + (r() * 70 | 0); g.fillStyle = `rgba(${t},${t + 4},${t + 8},.35)`; g.beginPath(); const x = r() * w, y = r() * w; g.moveTo(x, y); for (let k = 0; k < 4; k++) g.lineTo(x + (r() - .5) * 60, y + (r() - .5) * 60); g.fill(); }
    manchasMD(g, w, w, r, 26, .25, '90,55,25'); motasMD(g, w, w, r, 1800, .2, 3);
    g.fillStyle = 'rgba(25,28,32,.55)'; g.fillRect(0, 0, w, 6); g.fillRect(0, 0, 6, w); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(0, 6, w, 3); g.fillRect(6, 0, 3, w);
    for (let i = 0; i < 8; i++) for (const [x, y] of [[32 + i * 64, 24], [24, 32 + i * 64]]) { g.fillStyle = 'rgba(30,32,36,.55)'; g.beginPath(); g.arc(x + 2, y + 2, 8, 0, 7); g.fill(); g.fillStyle = '#dfe3e6'; g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x - 2, y - 2, 2.5, 0, 7); g.fill(); }
  }),
  md_acero: () => medioMD(512, 512, (g, w) => { // plancha cepillada atornillada
    const r = seeded(614); g.fillStyle = '#c4c8cc'; g.fillRect(0, 0, w, w);
    for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(${r() < .5 ? '40,45,50' : '255,255,255'},${.04 + r() * .09})`; g.fillRect(r() * w - 60, r() * w, 40 + r() * 200, 1); }
    manchasMD(g, w, w, r, 16, .14, '30,35,45');
    g.strokeStyle = 'rgba(15,18,22,.85)'; g.lineWidth = 8; g.strokeRect(0, 0, w, w); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 3; g.strokeRect(8, 8, w - 16, w - 16);
    for (const x of [30, w - 30]) for (const y of [30, w - 30]) { g.fillStyle = '#596066'; g.beginPath(); g.arc(x, y, 12, 0, 7); g.fill(); g.strokeStyle = '#23272b'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 8, y - 4); g.lineTo(x + 8, y + 4); g.stroke(); }
  }),
  md_losa: () => canvasTex(512, 512, (g, w) => { // losa grande de piedra pulida: grano fino, algún arañazo y junta limpia
    const r = seeded(615); g.fillStyle = '#c6c3bc'; g.fillRect(0, 0, w, w);
    motasMD(g, w, w, r, 5200, .16, 1.4); manchasMD(g, w, w, r, 7, .045);
    for (let i = 0; i < 46; i++) { g.strokeStyle = `rgba(${r() < .5 ? '255,255,250' : '80,74,66'},${.1 + r() * .16})`; g.lineWidth = .7; const x = r() * w, y = r() * w, a = -.5 + r() * .5, l = 10 + r() * 60; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
    g.strokeStyle = '#3f3c38'; g.lineWidth = 5; g.strokeRect(0, 0, w, w); g.strokeStyle = 'rgba(255,252,244,.6)'; g.lineWidth = 2; g.strokeRect(4, 4, w - 8, w - 8);
  }),
  md_tierra: () => medioMD(512, 512, (g, w) => {
    const r = seeded(616); g.fillStyle = '#bfae98'; g.fillRect(0, 0, w, w);
    manchasMD(g, w, w, r, 90, .5, '50,28,12'); motasMD(g, w, w, r, 2400, .55, 7);
    for (let i = 0; i < 90; i++) { const x = r() * w, y = r() * w, a = 4 + r() * 16; g.fillStyle = 'rgba(30,18,8,.5)'; g.beginPath(); g.ellipse(x + 3, y + 4, a, a * .65, r(), 0, 7); g.fill(); const t = 150 + (r() * 80 | 0); g.fillStyle = `rgb(${t},${t - 14},${t - 34})`; g.beginPath(); g.ellipse(x, y, a, a * .65, r(), 0, 7); g.fill(); }
    for (let j = 0; j < 4; j++) { g.strokeStyle = 'rgba(60,35,18,.4)'; g.lineWidth = 6; g.beginPath(); for (let x = 0; x <= w; x += 32) g.lineTo(x, j * 128 + 50 + Math.sin(x * .0246 + j) * 14); g.stroke(); }
  }),
  md_madera: () => medioMD(512, 256, (g, w, h) => {
    const r = seeded(617); g.fillStyle = '#d6c4a4'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 160; i++) { const y = r() * h; g.strokeStyle = `rgba(80,45,18,${.1 + r() * .3})`; g.lineWidth = .8 + r() * 2.4; g.beginPath(); for (let x = 0; x <= w; x += 64) g.lineTo(x, y + Math.sin(x * .0246 + y * .1) * 3); g.stroke(); }
    for (let i = 0; i < 7; i++) { g.fillStyle = 'rgba(60,30,10,.55)'; g.beginPath(); g.ellipse(r() * w, r() * h, 10 + r() * 8, 4 + r() * 3, 0, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(30,15,5,.6)'; g.fillRect(0, 0, w, 3); g.fillRect(0, h / 2, w, 3);
  }),
  md_falso: () => medioMD(512, 512, (g, w) => {
    const r = seeded(618); g.fillStyle = '#e4e1da'; g.fillRect(0, 0, w, w); motasMD(g, w, w, r, 1800, .55, 3);
    manchasMD(g, w, w, r, 5, .25, '130,90,30');
    g.fillStyle = '#8d9194'; for (const p of [0, 256]) { g.fillRect(p, 0, 8, w); g.fillRect(0, p, w, 8); }
  }),
  md_placa: () => medioMD(256, 256, (g, w) => { // chapa lagrimada de las placas de presión
    const r = seeded(619); g.fillStyle = '#b9bec2'; g.fillRect(0, 0, w, w); motasMD(g, w, w, r, 900, .25, 3);
    for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) { g.save(); g.translate(21 + i * 43, 21 + j * 43); g.rotate((i + j) % 2 ? .785 : -.785); g.fillStyle = 'rgba(30,34,38,.6)'; g.fillRect(-13, -2, 27, 8); g.fillStyle = '#eef1f3'; g.fillRect(-13, -4, 26, 6); g.restore(); }
  }),
};

function creaMaterialesD(mats) {
  const l = (k, p) => new THREE.MeshLambertMaterial(Object.assign({ vertexColors: true, map: TEX_MD[k]() }, p));
  const s = (k, rough, metal = 0, env = .8) => M(std({ vertexColors: true, map: k ? TEX_MD[k]() : null, roughness: rough, metalness: metal }, env));
  Object.assign(mats, {
    md_azulejo: s('md_azulejo', .18, 0, .7), md_hormigon: l('md_hormigon'), md_chapa: s('md_chapa', .38, .35, 1),
    md_acero: s('md_acero', .32, .4, 1), md_losa: s('md_losa', .34, 0, .7), md_tierra: l('md_tierra'), md_madera: l('md_madera'),
    md_falso: l('md_falso'), md_placa: s('md_placa', .36, .4, .9), md_agua: s(null, .05, .1, 2.2),
    md_cristal: M(std({ vertexColors: true, roughness: .05, metalness: .3, transparent: true, opacity: .16, depthWrite: false, side: THREE.DoubleSide }, 2)),
    md_brillo: new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, transparent: true, opacity: .2, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }),
  });
}

// uv en metros según hacia dónde mira cada cara
function uvMundoD(geo, k) {
  const m = MEDIDA_MD[k]; if (!m) return geo;
  const p = geo.attributes.position, n = geo.attributes.normal, u = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
    if (ay >= ax && ay >= az) u.setXY(i, p.getX(i) / m[0], p.getZ(i) / m[1]);
    else if (ax >= az) u.setXY(i, p.getZ(i) / m[0], p.getY(i) / m[1]);
    else u.setXY(i, p.getX(i) / m[0], p.getY(i) / m[1]);
  }
  return geo;
}

const CILINDROS_MD = {}, eulerMD = new THREE.Euler(), matMD = new THREE.Matrix4();
// gira primero en x, luego en z y luego en y
const matrizMD = (x, y, z, rx, ry, rz) => matMD.makeRotationFromEuler(eulerMD.set(rx || 0, ry || 0, rz || 0, 'YZX')).setPosition(x, y, z);

/* Lote de piezas sueltas (puertas, boquete…) o, con K, directamente en el lote de una sala.
   Cada orden: material, medidas y posición en metros, color. */
function loteD(K, x0 = 0, z0 = 0) {
  const L = {};
  const o = {
    add(k, geo, col) { uvMundoD(geo, k); if (K) K.lote(x0, z0, k).add(geo, col || '#ffffff'); else (L[k] || (L[k] = new Batch())).add(geo, col || '#ffffff'); return o; },
    // cajas y cilindros sin textura en metros: una sola geometría que se coloca con una matriz (son miles)
    caja(k, x, y, z, w, h, d, col, ry, rz, rx) {
      if (!MEDIDA_MD[k]) return o.pon(k, cuboDe(w, h, d), col, matrizMD(x, y, z, rx, ry, rz));
      const g = new THREE.BoxGeometry(w, h, d); if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); if (ry) g.rotateY(ry); g.translate(x, y, z); return o.add(k, g, col);
    },
    cil(k, x, y, z, r0, r1, h, col, seg = 12, eje) {
      const n = gfx.low ? Math.max(4, seg * .4 | 0) : Math.max(5, seg * .65 | 0), id = r0 + ',' + r1 + ',' + h + ',' + n;
      const g = CILINDROS_MD[id] || (CILINDROS_MD[id] = new THREE.CylinderGeometry(r1, r0, h, n));
      if (MEDIDA_MD[k]) return o.add(k, g.clone().applyMatrix4(matrizMD(x, y, z, eje === 'z' ? Math.PI / 2 : 0, 0, eje === 'x' ? Math.PI / 2 : 0)), col);
      return o.pon(k, g, col, matrizMD(x, y, z, eje === 'z' ? Math.PI / 2 : 0, 0, eje === 'x' ? Math.PI / 2 : 0));
    },
    pon(k, geo, col, m) { (K ? K.lote(x0, z0, k) : L[k] || (L[k] = new Batch())).add(geo, col || '#ffffff', m); return o; },
    toro(k, x, y, z, R, r, col, eje, arco = Math.PI * 2, seg = 24) { const g = new THREE.TorusGeometry(R, r, gfx.low ? 3 : 4, gfx.low ? seg * .4 | 0 : Math.min(seg, 40), arco); if (eje === 'x') g.rotateY(Math.PI / 2); if (eje === 'y') g.rotateX(Math.PI / 2); g.translate(x, y, z); return o.add(k, g, col); },
    tubo(k, pts, r, col, seg = 12) { const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))); return o.add(k, new THREE.TubeGeometry(c, gfx.low ? seg >> 1 : seg, r, gfx.low ? 3 : 5, false), col); },
    bola(k, x, y, z, a, b, c, col, det = 0) { const g = new THREE.IcosahedronGeometry(1, gfx.low ? 0 : det); g.scale(a, b, c); g.translate(x, y, z); return o.add(k, g, col); },
    cuenta(k) { return L[k] ? L[k].p.length / 3 : 0; },
    // vuelca los lotes propios como mallas dentro de un grupo
    mete(grupo, mats) { const r = {}; for (const k in L) { const m = r[k] = new THREE.Mesh(L[k].geo(), mats[k]); m.userData.md = k; grupo.add(m); } return r; },
  };
  return o;
}
/* Varias piezas móviles en una sola malla (un dibujo): mueve(a, b, matriz) recoloca los vértices [a, b) desde su sitio de partida. */
function partesD(malla) {
  const P = malla.geometry.attributes.position, N = malla.geometry.attributes.normal, p0 = P.array.slice(), n0 = N.array.slice(), v = new THREE.Vector3(), r = new THREE.Matrix3();
  malla.frustumCulled = false;
  return (a, b, m) => {
    r.setFromMatrix4(m);
    for (let i = a; i < b; i++) {
      v.fromArray(p0, i * 3).applyMatrix4(m).toArray(P.array, i * 3);
      v.fromArray(n0, i * 3).applyMatrix3(r).toArray(N.array, i * 3);
    }
    P.needsUpdate = N.needsUpdate = true;
  };
}
const luzMD = hex => new THREE.MeshBasicMaterial({ color: lin(hex), toneMapped: false });
// algo que se mueve solo mientras se ve: f(tiempo en segundos, paso)
function animaD(malla, f) { let t0 = 0; malla.onBeforeRender = () => { const t = performance.now() / 1000; f(t, Math.min(.1, t - t0 || 0)); t0 = t; }; return malla; }

export { animaD, creaMaterialesD, loteD, luzMD, partesD };
