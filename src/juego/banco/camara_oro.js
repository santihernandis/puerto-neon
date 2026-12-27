/* El oro de la cámara: materiales que reflejan la sala (panorama propio, hecho en un lienzo), lingotes, monedas y destellos.
   En calidad baja, el mismo oro con un «matcap»: una sola lectura de textura y brilla igual al moverse. */
import { P } from '../../nucleo/estado.js';
import { canvasTex, gfx, lin, radialTex, seeded } from '../../motor/gfx.js';
import { LS } from '../../motor/luz_sala.js';
const AU = { mats: {}, ling: [], lingL: [], lejos: false, mon: [], chispa: [], env: null, brillan: [], LARGO: .29, ANCHO: .105, ALTO: .062 };
/* luz suelta de las escenas (chispas del taladro, resplandor al abrir): un punto que solo leen los materiales pasados por conLuz */
const LC = { p: { value: new THREE.Vector3() }, c: { value: new THREE.Color(0, 0, 0) } };
function conLuz(m) {
  m.onBeforeCompile = function (s) {
    THREE.Material.prototype.onBeforeCompile.call(this, s); if (!s.fragmentShader.includes('vLzP')) return; s.uniforms.lcP = LC.p; s.uniforms.lcC = LC.c;
    s.fragmentShader = 'uniform vec3 lcP, lcC;\n' + s.fragmentShader.replace('#include <aomap_fragment>', `#include <aomap_fragment>
      #ifdef STANDARD
        { float lZ = dot(reflectedLight.indirectDiffuse, vec3(1.)) / max(dot(diffuseColor.rgb, vec3(1.)), .02); reflectedLight.indirectSpecular *= .3 + 1.25 * min(lZ, 1.5); reflectedLight.indirectDiffuse *= 1. - metalnessFactor * .62; }
      #endif
    if (lcC.r > .001) { vec3 lN = normalize(vLzN + vec3(0., 1e-4, 0.)), lD = lcP - vLzP; float l2 = dot(lD, lD); lD *= inversesqrt(l2 + 1e-5); float lK = (max(dot(lN, lD), 0.) + .06) / (l2 + .16); reflectedLight.indirectDiffuse += lcC * lK * diffuseColor.rgb;
      #ifdef STANDARD
        reflectedLight.directSpecular += lcC * pow(max(dot(lN, normalize(normalize(cameraPosition - vLzP) + lD)), 0.), 48.) / (l2 + .3) * mix(vec3(.1), diffuseColor.rgb, metalnessFactor);
      #endif
    }`);
  }; m.customProgramCacheKey = () => 'camara_lc'; return m;
}
// panorama de la sala: lámparas arriba, molduras doradas a los lados y el suelo oscuro; de aquí salen todos los reflejos del metal
const panorama = () => canvasTex(512, 256, (g, w, h) => {
  const d = g.createLinearGradient(0, 0, 0, h); [[0, '#4a3820'], [.24, '#8a6c3c'], [.4, '#1c150b'], [.47, '#2a1e0e'], [.5, '#c69a50'], [.54, '#120d07'], [1, '#050403']].forEach(q => d.addColorStop(...q)); g.fillStyle = d; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 12; i++) { const x = (i + .5) * w / 12, a = i % 3 ? 9 : 17, q = g.createRadialGradient(x, h * .22, 1, x, h * .22, a * 2.4); q.addColorStop(0, '#fffdf2'); q.addColorStop(.35, '#ffe9b4'); q.addColorStop(1, 'rgba(255,200,100,0)'); g.fillStyle = q; g.fillRect(x - 45, 0, 90, h * .5); }
  for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? '#fff2cc' : '#0a0806'; g.fillRect(i * w / 9 + 8, h * .3, 5 + i % 3 * 5, h * .24); } g.fillStyle = '#ffdc8c'; g.fillRect(0, h * .475, w, 4); g.fillStyle = 'rgba(255,205,110,.35)'; for (let i = 0; i < 6; i++) g.fillRect(i * w / 6, h * .66, w / 14, 6);
}, true, true);
const matcapOro = () => canvasTex(128, 128, g => { g.fillStyle = '#1c1204'; g.fillRect(0, 0, 128, 128); let d = g.createRadialGradient(50, 44, 2, 64, 64, 66); [[0, '#fffbe0'], [.16, '#ffdf7a'], [.45, '#f0bc48'], [.72, '#b88426'], [.88, '#f0c65c'], [1, '#6e4c14']].forEach(q => d.addColorStop(...q)); g.fillStyle = d; g.beginPath(); g.arc(64, 64, 64, 0, 7); g.fill(); g.fillStyle = 'rgba(255,250,220,.75)'; g.beginPath(); g.ellipse(84, 88, 20, 5, -.7, 0, 7); g.fill(); }, true, true);
function envOro() { if (AU.env || gfx.flat || !gfx.renderer) return AU.env; const t = panorama(); t.mapping = THREE.EquirectangularReflectionMapping; const pm = new THREE.PMREMGenerator(gfx.renderer); AU.env = pm.fromEquirectangular(t).texture; pm.dispose(); t.dispose(); return AU.env; }
// metal con reflejo propio; no entra en la lista general de reflejos porque aquí manda la cámara, no el cielo
function metalOro(p, fuerza, sinBrillo) {
  const m = new THREE.MeshStandardMaterial(Object.assign({ roughness: .24, metalness: 1, envMap: envOro() }, p)); m.userData.fuerza = fuerza || 1.5; AU.brillan.push(m); if (!sinBrillo) { m.userData.low = new THREE.MeshMatcapMaterial({ matcap: AU.cap || (AU.cap = matcapOro()), map: p.map || null, color: p.color || 0xffffff, vertexColors: !!p.vertexColors }); m.userData.low.userData.hi = m; } conLuz(m); return gfx.flat ? m.userData.low || conLuz(new THREE.MeshLambertMaterial({ map: p.map || null, color: p.color || 0xffffff, vertexColors: !!p.vertexColors })) : m;
}
function lingoteTex() {      // arriba, la cara con el sello; abajo, el canto y la testa
  return canvasTex(512, 256, g => {
    const r = seeded(31), cara = (x, y, w, h) => { g.fillStyle = '#f2efe8'; g.fillRect(x, y, w, h); for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(${r() < .5 ? '90,60,20' : '255,255,255'},.08)`; g.fillRect(x + r() * w, y + r() * h, 10 + r() * 50, 1 + r() * 2); } g.strokeStyle = 'rgba(70,40,5,.38)'; g.lineWidth = 7; g.strokeRect(x + 2, y + 2, w - 4, h - 4); g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 2; g.strokeRect(x + 8, y + 8, w - 16, h - 16); };
    cara(0, 0, 512, 160); cara(0, 160, 360, 96); cara(360, 160, 152, 96); g.textAlign = 'center'; g.textBaseline = 'middle';
    const sello = (t, x, y, f) => { g.font = f; g.fillStyle = 'rgba(255,255,255,.95)'; g.fillText(t, x + 1.5, y + 2); g.fillStyle = 'rgba(95,58,8,.8)'; g.fillText(t, x, y); };
    g.strokeStyle = 'rgba(95,58,8,.7)'; g.lineWidth = 4; g.beginPath(); g.ellipse(100, 80, 58, 46, 0, 0, 7); g.stroke(); sello('MN', 100, 82, '800 44px Georgia, serif'); sello('MADRID NEÓN', 322, 50, '800 40px Georgia, serif'); sello('ORO FINO 999,9 · 12,4 kg', 322, 92, '700 24px system-ui, sans-serif'); sello('N.º 071 · SIN VALOR', 322, 124, '700 21px ui-monospace, monospace');
  });
}
// lingote con los cantos biselados: el bisel es lo que coge la luz
function lingoteGeo(simple) {
  const L = AU.LARGO / 2, W = AU.ANCHO / 2, H = AU.ALTO, b = simple ? 0 : .006, l = L * .9, w = W * .74, p = [], n = [], u = [], T = [.004, .38, .996, .996], C = [.004, .004, .7, .37], E = [.706, .004, .996, .37];
  const cara = (a, c, d, e, z) => { const v = [a, c, d, e], q = z || [0, 0, 1, 1], uv = [[q[0], q[1]], [q[2], q[1]], [q[2], q[3]], [q[0], q[3]]], x1 = c.map((t, i) => t - a[i]), x2 = e.map((t, i) => t - a[i]), N = [x1[1] * x2[2] - x1[2] * x2[1], x1[2] * x2[0] - x1[0] * x2[2], x1[0] * x2[1] - x1[1] * x2[0]], k = Math.hypot(...N); for (const i of [0, 1, 2, 0, 2, 3]) { p.push(...v[i]); n.push(N[0] / k, N[1] / k, N[2] / k); u.push(...uv[i]); } };
  const A = [[-L, 0, W], [L, 0, W], [L, 0, -W], [-L, 0, -W]], B = [[-l - b * .3, H - b, w + b * .3], [l + b * .3, H - b, w + b * .3], [l + b * .3, H - b, -w - b * .3], [-l - b * .3, H - b, -w - b * .3]], D = [[-l + b, H, w - b], [l - b, H, w - b], [l - b, H, -w + b], [-l + b, H, -w + b]];
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; cara(A[i], A[j], B[j], B[i], i % 2 ? E : C); if (b) cara(B[i], B[j], D[j], D[i], [.1, .85, .9, .9]); } cara(...(b ? D : B), T);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); return g;
}
const rO = seeded(707), TONOS_AU = ['#ffcf5e', '#ffc445', '#ffd670', '#f9b93a', '#ffcb55'];
// un lingote suelto: centro, altura desde el suelo, giro y vuelcos
function lingote(x, y, z, a = 0, rx = 0, rz = 0) { (AU.lejos ? AU.lingL : AU.ling).push([x, y, z, a, rx, rz]); if (rO() < .06) AU.chispa.push([x + (rO() - .5) * .16, y + AU.ALTO, z + (rO() - .5) * .06]); }
/* pila maciza de fx × fz metros: capas cruzadas, y solo se ponen los lingotes que se ven (el contorno y la capa de arriba) */
function pila(x, y, z, fx, fz, capas, a = 0, falta = 0) {
  const s = Math.sin(a), c = Math.cos(a), L = AU.LARGO, W = AU.ANCHO + .003;
  for (let k = 0; k < capas; k++) { const cruz = k % 2, dx = cruz ? W : L, dz = cruz ? L : W, nx = Math.max(1, Math.floor(fx / dx + .01)), nz = Math.max(1, Math.floor(fz / dz + .01)), top = k >= capas - (falta ? 2 : 1);
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { if (!top && i && j && i < nx - 1 && j < nz - 1) continue; if (top && falta && k === capas - 1 && rO() < falta) continue; const u = (i - (nx - 1) / 2) * dx, v = (j - (nz - 1) / 2) * dz; lingote(x + u * c + v * s, y + k * AU.ALTO, z - u * s + v * c, a + (cruz ? Math.PI / 2 : 0) + (rO() - .5) * .05); } }
}
// pirámide de balda: base de n lingotes, uno menos en cada fila
function piramide(x, y, z, n, a = 0) { for (let k = 0; k < n; k++) for (let i = 0; i < n - k; i++) { const u = (i - (n - k - 1) / 2) * (AU.ANCHO + .004); lingote(x + u * Math.sin(a + Math.PI / 2), y + k * AU.ALTO, z + u * Math.cos(a + Math.PI / 2), a + Math.PI / 2 + (rO() - .5) * .04); } }

/* ---------- monedas ---------- */
const monedasTex = () => canvasTex(512, 512, (g, w) => {
  const r = seeded(77); g.fillStyle = '#5a3c10'; g.fillRect(0, 0, w, w); for (let i = 0; i < 900; i++) { const x = r() * w, y = r() * w, R = 15 + r() * 2, a = r() * 3.14, e = .55 + r() * .45, l = 78 + r() * 22; for (const [ox, oy] of [[0, 0], [w, 0], [-w, 0], [0, w], [0, -w]]) { if (x + ox < -20 || x + ox > w + 20 || y + oy < -20 || y + oy > w + 20) continue; g.save(); g.translate(x + ox, y + oy); g.rotate(a); g.scale(1, e); g.fillStyle = 'rgba(40,22,4,.6)'; g.beginPath(); g.arc(2, 3, R + 1, 0, 7); g.fill(); g.fillStyle = `hsl(42,18%,${l * .72}%)`; g.beginPath(); g.arc(0, 2.4, R, 0, 7); g.fill(); g.fillStyle = `hsl(44,30%,${l}%)`; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill(); g.strokeStyle = 'rgba(110,70,14,.65)'; g.lineWidth = 1.6; g.beginPath(); g.arc(0, 0, R - 3.2, 0, 7); g.stroke(); g.fillStyle = 'rgba(110,70,14,.6)'; g.font = '800 13px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('N', 0, 1); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 1.4; g.beginPath(); g.arc(0, 0, R - .8, 3.5, 5); g.stroke(); g.restore(); } }
});
const MONTES = [];
const altoMonte = (m, x, z) => { const dx = x - m.x, dz = z - m.z, a = Math.atan2(dz, dx), R = m.r * (1 + .1 * Math.sin(a * 3 + m.s) + .06 * Math.sin(a * 5 + m.s * 2)), q = Math.hypot(dx, dz) / R; return q >= 1 ? 0 : m.h * (1 - Math.pow(q, 1.25)) + .05 * m.h * Math.sin(dx * 4 + m.s) * Math.cos(dz * 4) * (1 - q); };
// montaña: superficie con la textura de monedas apretadas y monedas de verdad por encima y alrededor
function monton(K, x, z, r, h, sueltas) {
  const m = { x, z, r, h, s: x * 1.7 + z }; MONTES.push(m); const N = gfx.low ? 14 : 26, M = gfx.low ? 5 : 9, p = [], u = [], ix = [], y0 = K.suelo(x, z);
  for (let i = 0; i <= M; i++) for (let j = 0; j <= N; j++) { const a = j / N * 6.2832, R = r * (1 + .1 * Math.sin(a * 3 + m.s) + .06 * Math.sin(a * 5 + m.s * 2)) * Math.pow(i / M, .9), X = x + Math.cos(a) * R, Z = z + Math.sin(a) * R; p.push(X, y0 + altoMonte(m, X, Z) + (i === M ? 0 : .01), Z); u.push(X * .85, Z * .85); if (i < M && j < N) { const q = i * (N + 1) + j; ix.push(q, q + 1, q + N + 1, q + 1, q + N + 2, q + N + 1); } }
  let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(ix); g.computeVertexNormals(); K.lote(x, z, 'camara_monedas').add(g, '#ffd27a');
  const n = gfx.low ? sueltas * .3 | 0 : sueltas; for (let i = 0; i < n; i++) { const a = rO() * 6.283, q = i % 3 ? Math.sqrt(rO()) * .98 : 1 + rO() * .4, X = x + Math.cos(a) * r * q, Z = z + Math.sin(a) * r * q; moneda(X, altoMonte(m, X, Z) + .012, Z, q < 1 ? .7 : .06); }
}
// sin la cara de abajo, que nunca se ve
function monedaGeo() { const n = gfx.low ? 5 : 8, g = new THREE.CylinderGeometry(.032, .032, .007, n), ix = g.index.array; g.setIndex(Array.from(ix.slice(0, n * 6 + n * 3))); return g; }
function moneda(x, y, z, vuelco) { AU.mon.push([x, y, z, rO() * 6.28, (rO() - .5) * 2 * vuelco, (rO() - .5) * 2 * vuelco]); if (rO() < .22) AU.chispa.push([x, y + .01, z]); }

/* ---------- al montar la sala ---------- */
function matsOro(M_, ob) {
  Object.assign(AU.mats, { lingote: metalOro({ map: lingoteTex(), roughness: .2 }, 1.55), moneda: metalOro({ roughness: .24 }, 1.5) });
  M_.camara_oro = metalOro({ vertexColors: true, roughness: .27 }, 1.25); M_.camara_monedas = metalOro({ map: monedasTex(), vertexColors: true, roughness: .34 }, 1.35); M_.camara_acero = metalOro({ vertexColors: true, roughness: .3, metalness: .85 }, 1.05, true);
}
function plantaOro(K) {
  const gr = K.OB.grupo('camara'), y0 = K.suelo(5, -100), o = new THREE.Object3D(); o.rotation.order = 'YXZ'; AU.mallas = [];
  for (const [l, geo, mat, k] of [[AU.ling, lingoteGeo(gfx.low), AU.mats.lingote, .95], [AU.lingL, lingoteGeo(true), AU.mats.lingote, .95], [AU.mon, monedaGeo(), AU.mats.moneda, 1]]) {
    const im = new THREE.InstancedMesh(geo, mat, l.length); l.forEach((q, i) => { o.position.set(q[0], y0 + q[1], q[2]); o.rotation.set(q[4], q[3], q[5]); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, lin(TONOS_AU[(i * 7 + (i >> 3)) % 5]).multiplyScalar(k * (.9 + rO() * .14))); }); im.frustumCulled = false; gr.add(im); if (l !== AU.mon) AU.mallas.push([l, im]);
  }
  // destellos: estrellas de cuatro puntas que solo aparecen al pasar la mirada por el ángulo justo
  const n = AU.chispa.length, p = new Float32Array(n * 3), d = new Float32Array(n * 3); AU.chispa.forEach((q, i) => { p.set([q[0], y0 + q[1] + .01, q[2]], i * 3); const a = rO() * 6.28, e = .1 + rO() * .75; d.set([Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)], i * 3); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('dir', new THREE.BufferAttribute(d, 3)); AU.u = { t: { value: radialTex }, h: { value: 600 }, k: { value: 1 } };
  const m = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: AU.u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'attribute vec3 dir; uniform float h, k; varying float b; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vec3 v = cameraPosition - w.xyz; float d = length(v); b = pow(abs(dot(v / d, dir)), 110.) * k * smoothstep(26., 9., d); gl_Position = projectionMatrix * viewMatrix * w; gl_Position.z -= .03; gl_PointSize = b < .05 ? 0. : h * (.1 + .16 * b) / max(d, 1.2) * 1.6; }', fragmentShader: 'varying float b; void main(){ if (b < .05) discard; vec2 p = abs(gl_PointCoord - .5) * 2.; float s = max(0., 1. - p.x - p.y * 14.) + max(0., 1. - p.y - p.x * 14.) + pow(max(0., 1. - length(p) * 2.2), 2.); gl_FragColor = vec4(vec3(1., .93, .7) * s * b, 1.); }' })); m.frustumCulled = false; gr.add(m); AU.puntos = m;
}
function brillaOro() { for (const m of AU.brillan) m.envMapIntensity = m.userData.fuerza * (.35 + .65 * LS.corte); if (AU.u && gfx.renderer) { AU.u.h.value = gfx.renderer.domElement.height; AU.puntos.visible = P.z < -72; } }

export { AU, LC, brillaOro, conLuz, lingote, lingoteGeo, matsOro, metalOro, moneda, monton, pila, piramide, plantaOro };
