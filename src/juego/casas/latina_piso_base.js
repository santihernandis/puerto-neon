/* La Latina: materiales, dibujos y piezas que comparten las habitaciones del segundo de Valentina. */
import { save, toast } from '../../nucleo/eventos.js';
import { M, canvasTex, gfx, lin, seeded, std } from '../../motor/gfx.js';
import { Snd } from '../../motor/audio.js';
import { pieza } from './plano.js';
const LTP = { PI: Math.PI, madera: '#8a5a34', roble: '#b9834f', nogal: '#5a3520', laton: '#c9a24a', crema: '#efe7d6', verde: '#1f5c46', petroleo: '#1f4a57', teja: '#b4573a', negro: '#23211f' };
const ltpR = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const ltpC = (g, x, y, r, c, ry) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, r, ry || r, 0, 0, 7); g.fill(); };
// texto centrado que se encoge hasta caber en «max»
function ltpT(g, t, x, y, px, c, max, fuente) { g.fillStyle = c; g.textAlign = 'center'; g.textBaseline = 'middle'; let s = px; g.font = `${fuente || 'bold'} ${s}px Georgia,serif`; while (max && s > 6 && g.measureText(t).width > max) g.font = `${fuente || 'bold'} ${--s}px Georgia,serif`; g.fillText(t, x, y); }
function ltMateriales(X) {
  const tex = (w, h, f) => canvasTex(w, h, g => f(g, w, h, seeded(w * 3 + h + 11))), lam = (t, o) => new THREE.MeshLambertMaterial({ map: t, vertexColors: true, ...o }), pul = (t, r) => M(std({ map: t, vertexColors: true, roughness: r }, .55));
  X.lt_espiga = pul(tex(512, 512, (g, w, h, r) => { ltpR(g, 0, 0, w, h, '#7a5232'); for (let y = -2; y < 10; y++) for (let x = 0; x < 4; x++) for (const s of [0, 1]) { const c = r() * 36; g.save(); g.translate(x * 128 + s * 64, y * 64); g.transform(1, s ? -1 : 1, 0, 1, 0, s ? 64 : 0); ltpR(g, 0, 0, 63, 62, `rgb(${146 + c},${98 + c * .8},${58 + c * .5})`); g.globalAlpha = .22; for (let k = 0; k < 7; k++) ltpR(g, 0, r() * 60, 63, 1 + r(), k % 2 ? '#4a2a12' : '#efc891'); g.globalAlpha = 1; ltpR(g, 0, 0, 63, 2, 'rgba(50,28,12,.55)'); g.restore(); } }), .42);
  X.lt_ladrillo = lam(tex(512, 512, (g, w, h, r) => { ltpR(g, 0, 0, w, h, '#c6bba6'); for (let y = 0; y < 16; y++) for (let x = -1; x < 6; x++) { const a = x * 102.4 + (y % 2) * 51, c = r(); ltpR(g, a + 3, y * 32 + 3, 96, 26, c < .1 ? '#c8a18a' : c < .2 ? '#d9c3ad' : `rgb(${208 + c * 24},${198 + c * 24},${182 + c * 22})`); ltpR(g, a + 3, y * 32 + 25, 96, 4, 'rgba(90,70,50,.22)'); ltpR(g, a + 3, y * 32 + 3, 96, 3, 'rgba(255,255,255,.5)'); } for (let i = 0; i < 1400; i++) ltpR(g, r() * w, r() * h, 1 + r() * 4, 1 + r() * 3, r() < .5 ? 'rgba(120,90,60,.16)' : 'rgba(255,255,255,.3)'); }));
  X.lt_azulejo = pul(tex(256, 256, (g, w, h, r) => { ltpR(g, 0, 0, w, h, '#d9d5c6'); for (let y = 0; y < 8; y++) for (let x = -1; x < 4; x++) { const a = x * 64 + (y % 2) * 32, v = r() * 34; ltpR(g, a + 2, y * 32 + 2, 60, 28, `rgb(${95 + v},${158 + v},${140 + v * .8})`); const d = g.createLinearGradient(a, y * 32, a + 40, y * 32 + 32); d.addColorStop(0, 'rgba(255,255,255,.45)'); d.addColorStop(.5, 'rgba(255,255,255,0)'); d.addColorStop(1, 'rgba(10,50,40,.28)'); g.fillStyle = d; g.fillRect(a + 2, y * 32 + 2, 60, 28); } }), .18);
  X.lt_terrazo = pul(tex(512, 512, (g, w, h, r) => { ltpR(g, 0, 0, w, h, '#e6ddcf'); const C = ['#b4573a', '#2f6a58', '#d9a441', '#31414f', '#c98f86', '#8d8a80', '#f6f1e6']; for (let i = 0; i < 900; i++) { const x = r() * w, y = r() * h, s = 2 + r() * r() * 13; g.fillStyle = C[i % C.length]; for (const dx of [0, -w]) for (const dy of [0, -h]) { g.beginPath(); g.moveTo(x + dx + s, y + dy); for (let k = 1; k < 5; k++) { const a = k * 1.26 + i, q = s * (.5 + (k * 7 + i) % 5 / 8); g.lineTo(x + dx + Math.cos(a) * q, y + dy + Math.sin(a) * q); } g.fill(); } } }), .25);
  X.lt_hidra = pul(tex(256, 256, (g, w, h) => { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const x = i * 128 + 64, y = j * 128 + 64; ltpR(g, x - 64, y - 64, 128, 128, '#d8cbb0'); for (let k = 0; k < 4; k++) { g.save(); g.translate(x, y); g.rotate(k * 1.5708); ltpC(g, 0, -30, 12, '#2f5f66', 28); ltpC(g, 64, -64, 30, '#a9502f'); ltpC(g, 64, -64, 16, '#d8cbb0'); g.restore(); } ltpC(g, x, y, 11, '#a9502f'); g.strokeStyle = 'rgba(60,40,25,.45)'; g.lineWidth = 3; g.strokeRect(x - 64, y - 64, 128, 128); } }), .5);
  X.lt_veta = pul(tex(256, 256, (g, w, h, r) => { ltpR(g, 0, 0, w, h, '#f1e9df'); for (let i = 0; i < 170; i++) { const y = r() * h, a = r() * 6; g.strokeStyle = `rgba(90,45,15,${.05 + r() * .13})`; g.lineWidth = .6 + r() * 2; g.beginPath(); for (let x = 0; x <= w; x += 32) g.lineTo(x, y + Math.sin(x / w * 6.283 + a) * 3); g.stroke(); } }), .45);
  X.lt_hoja = new THREE.MeshLambertMaterial({ vertexColors: true, side: 2 }); X.lt_verde = new THREE.MeshLambertMaterial({ vertexColors: true });
}
/* ---------- marco local: u a la derecha, v hacia donde mira «a» ---------- */
function ltpMarco(K, x, z, a) {
  const s = Math.sin(a), c = Math.cos(a), W = (u, v) => [x + u * c + v * s, z - u * s + v * c];
  const F = {
    W, a,
    c(u, y, v, w, h, d, col, k, gi = 0) { const [X, Z] = W(u, v); K.g(X, y, Z, w, h, d, a + gi, col, k); },
    cil(u, y, v, r0, r1, h, col, n, k) { const [X, Z] = W(u, v); K.cil(X, y, Z, r0, r1, h, col, n, k); },
    bola(u, y, v, p, q, r, col, n, k) { const [X, Z] = W(u, v); K.bola(X, y, Z, p, q, r, col, n, k); },
    red(u, y, v, w, h, d, r, col, k) { const [X, Z] = W(u, v), q = ltpRedondo(w, h, d, r); q.rotateY(a); q.translate(0, y + h / 2, 0); K.geo(X, Z, q, col, k); },
    // patas torneadas en las cuatro esquinas
    patas(w, d, h, col, r = .025, k) { for (const i of [-1, 1]) for (const j of [-1, 1]) F.cil(i * (w / 2 - .05), 0, j * (d / 2 - .05), r, r * .6, h, col, 8, k); },
  };
  return F;
}
// caja de cantos blandos: cojines, colchones, tapizados
function ltpRedondo(w, h, d, r) {
  r = Math.min(r, w / 2, h / 2, d / 2); const n = gfx.low ? 3 : 5, q = new THREE.BoxGeometry(w, h, d, n, n, n), p = q.attributes.position, N = q.attributes.normal, m = [w / 2 - r, h / 2 - r, d / 2 - r];
  for (let i = 0; i < p.count; i++) { const v = [p.getX(i), p.getY(i), p.getZ(i)], c = v.map((t, k) => Math.max(-m[k], Math.min(m[k], t))), e = v.map((t, k) => t - c[k]), l = Math.hypot(...e) || 1; p.setXYZ(i, c[0] + e[0] / l * r, c[1] + e[1] / l * r, c[2] + e[2] / l * r); N.setXYZ(i, e[0] / l, e[1] / l, e[2] / l); }
  return q;
}
// tubo por unos puntos [x, y, z] (y desde el suelo): forja, asas, brazos de lámpara
function ltpTubo(K, pts, r, col, k, seg) {
  const a = pts[0], b = pts[pts.length - 1], x = (a[0] + b[0]) / 2, z = (a[2] + b[2]) / 2, q = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), seg || pts.length * 6, r, gfx.low ? 4 : 6, false); q.translate(-x, 0, -z); K.geo(x, z, q, col, k);
}
// una hoja redondeada y con nervio, desde el tallo en (x, y, z) hacia «a», caída «i». Dos caras con la misma luz (hacia arriba): nunca sale negra
function ltpHoja(K, x, y, z, a, i, l, an, col) {
  const P_ = [[0, 0], [.34, .14], [.5, .38], [.43, .64], [.22, .86], [0, 1]], v = [], n = [], ix = [];
  for (const [w, t] of P_) for (const s of [-1, 0, 1]) v.push(s * w * an, (s ? .1 * w * an : 0) - .16 * t * t * l, t * l);
  const N = v.length / 3; for (let k = 0; k < P_.length - 1; k++) for (let c = 0; c < 2; c++) { const p = k * 3 + c, q = p + 3; ix.push(p, q, p + 1, p + 1, q, q + 1); }
  const g = new THREE.BufferGeometry(), M_ = ix.length; for (let k = 0; k < M_; k += 3) ix.push(ix[k], ix[k + 2], ix[k + 1]);
  g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(N * 2).fill(0), 2)); g.setIndex(ix); g.rotateX(i); g.rotateY(a); for (let k = 0; k < N; k++) n.push(Math.sin(a) * .35, .9, Math.cos(a) * .35); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.translate(0, y, 0); K.geo(x, z, g, col, 'lt_verde');
}
/* plantas: 'mata' (hojas anchas), 'palmera', 'cuelga', 'flor' (geranio), 'hierba'. y: base de la maceta; e: escala */
function ltpPlanta(K, x, z, tipo, y = 0, e = 1, maceta = LTP.teja) {
  const r = seeded(Math.abs(x * 137 + z * 71 + y * 13 | 0) + 5), V = ['#3b7d46', '#4f9a52', '#2f6b42', '#6aaa52', '#5a8a46'], v = () => V[r() * V.length | 0], n = k => Math.ceil(k * (gfx.low ? .55 : 1));
  if (maceta) { K.cil(x, y, z, .17 * e, .12 * e, .3 * e, maceta, 14); K.cil(x, y + .27 * e, z, .185 * e, .185 * e, .045 * e, maceta, 14); K.cil(x, y + .3 * e, z, .15 * e, .15 * e, .02, '#3a2a1c', 12); }
  const b = y + .3 * e;
  if (tipo === 'mata') for (let i = 0; i < n(44); i++) { const a = r() * 6.28, h = (.12 + r() * .88) * e, d = (.05 + r() * .12) * e, X = x + Math.sin(a) * d, Z = z + Math.cos(a) * d; if (i % 4 === 0) K.cil(x + Math.sin(a) * d * .5, b, z + Math.cos(a) * d * .5, .005, .007, h, '#4a6a34', 4); ltpHoja(K, X, b + h, Z, a, .1 + r() * .7, (.12 + r() * .07) * e, (.09 + r() * .045) * e, v()); }
  if (tipo === 'palmera') { K.cil(x, b, z, .018 * e, .03 * e, .7 * e, '#6d5233', 7); for (let i = 0; i < n(11); i++) { const a = i * 2.4; for (let j = 0; j < 5; j++) { const d = j * .09 * e, hh = b + (.7 + (j < 3 ? j * .09 : .27 - (j - 2) * .07)) * e + (i % 3) * .08; for (const s of [-1, 1]) ltpHoja(K, x + Math.sin(a) * d, hh, z + Math.cos(a) * d, a + s * 1.05, .35, .2 * e, .045 * e, v()); } ltpHoja(K, x + Math.sin(a) * .44 * e, b + .83 * e, z + Math.cos(a) * .44 * e, a, .7, .18 * e, .05, v()); } }
  if (tipo === 'cuelga') for (let i = 0; i < n(9); i++) { const a = i * .7 + r(), L = .25 + r() * .55; for (let j = 0; j < L / .07; j++) { const d = (.14 + Math.min(j, 3) * .02) * e; ltpHoja(K, x + Math.sin(a) * d, b + .06 - j * .07 * e, z + Math.cos(a) * d, a + (j % 2 ? 1 : -1), .9, .075 * e, .06 * e, v()); } }
  if (tipo === 'flor') { for (let i = 0; i < n(30); i++) { const a = r() * 6.28, d = r() * .13 * e; ltpHoja(K, x + Math.sin(a) * d, b + r() * .2 * e, z + Math.cos(a) * d, a, -.1 + r() * .5, .1 * e, .09 * e, v()); } for (let i = 0; i < n(8); i++) { const a = r() * 6.28, d = r() * .14 * e, hh = b + (.22 + r() * .12) * e; K.cil(x + Math.sin(a) * d, b, z + Math.cos(a) * d, .004, .004, hh - b, '#3d5a2c', 4); K.bola(x + Math.sin(a) * d, hh, z + Math.cos(a) * d, .045 * e, .032 * e, .045 * e, r() < .7 ? '#d0342c' : '#e8607a', 6); } }
  if (tipo === 'hierba') for (let i = 0; i < n(36); i++) { const a = r() * 6.28, d = r() * .11 * e; ltpHoja(K, x + Math.sin(a) * d, b - .02, z + Math.cos(a) * d, a, -1.1 + r() * .7, (.14 + r() * .16) * e, .025 * e, v()); }
}
// junta las mallas fijas de un grupo en una por material (un dibujo en vez de cien); los subgrupos se respetan
function ltpFunde(g) {
  const por = new Map(); for (const m of [...g.children]) { if (!m.isMesh) continue; m.updateMatrix(); const q = (m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()).applyMatrix4(m.matrix); if (!por.has(m.material)) por.set(m.material, [[], []]); const l = por.get(m.material); for (const x of q.attributes.position.array) l[0].push(x); for (const x of q.attributes.normal.array) l[1].push(x); g.remove(m); }
  for (const [mat, [p, n]] of por) { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.add(new THREE.Mesh(q, mat)); }
  return g;
}
/* pantalla de lámpara que brilla y se apaga con su grupo */
function ltpBrillo(K, C, g, x, y, z, geo, col) {
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: lin(col), toneMapped: false })); m.position.set(x, y, z); K.suelto(x, z, m); (C.k.brillos || (C.k.brillos = [])).push({ g, m, col }); return m;
}
// cuadro del atlas colgado en la pared, mirando hacia «a», con su marco
function ltpCuadro(K, i, x, y, z, w, h, a, marco) {
  const F = ltpMarco(K, x, z, a), [X, Z] = F.W(0, .028); if (marco) F.c(0, y - h / 2 - .035, .012, w + .07, h + .07, .024, marco); K.hojaPared('ltp_cuadros', i, X, y, Z, w, h, a);
}
/* ---------- dibujos: cuadros inventados, lomos de libros, notas adhesivas y fundas de discos ---------- */
const LTP_LIBROS = [['EL VIENTO DE TOLEDO', 'CUERDA Y COLA', 'LA SAL AZUL', 'MANUAL DEL LUTIER PACIENTE', 'NUEVE TEJADOS', 'POEMAS DE ENTRETIEMPO', 'EL FARO MUDO', 'BARNICES'], ['ATLAS DE ISLAS DUDOSAS', 'LA VIOLA CIEGA', 'CUADERNO DE LISBOA', 'PAN DE CENTENO', 'HISTORIA DEL FUELLE', 'MAÑANA LLUEVE', 'DOCE PALOMAS'], ['EL GATO DEL NOTARIO', 'MADERAS NOBLES', 'CARTAS SIN SELLO', 'TRATADO DE LA SIESTA', 'UN VERANO DE HIELO', 'SOLFEO PARA TERCOS', 'LA ÚLTIMA CLAVIJA'], ['AZULEJOS DEL SUR', 'NOCHE EN LA CAVA', 'EL ARTE DE QUEDARSE', 'RELOJES PARADOS', 'CINCUENTA SOPAS', 'MAR DE FONDO', 'ARCO Y CERDA'], ['BOTÁNICA DE BALCÓN', 'LA CASA QUE CRUJE', 'CRÓNICAS DEL RASTRO', 'ORFEBRES', 'UN PIANO EN EL RELLANO', 'SIN PRISA', 'ROBLE', 'MEMORIAS DE UN AFINADOR'], ['FÁBULAS DE ESCALERA', 'CÓMO HABLAR CON PLANTAS', 'LUZ DE PONIENTE', 'EL ORGANILLO', 'TINTA VERDE', 'GUÍA DE FUGAS LENTAS', 'DOÑA NADIE']];
const LTP_NOTAS = ['La nevera zumba en si bemol.\nNo la arregles: es la única\nque afina en esta casa.', 'El mando de la tele lo perdí\nen 2019. Se cambia de canal\ncon paciencia o con el botón.', 'A Fermín se le habla bajito.\nY se le da harina.\nSobre todo harina.', 'La barandilla aguanta.\nTú, asómate, pero no\nte hagas el valiente.', 'El cuadro del salón está\ntorcido a propósito.\n...¿O no? Insiste.', 'En este armario guardé tres\naños un abrigo de otro.\nNunca vino a buscarlo.', 'Si el agua sale fría,\ncanta. No calienta,\npero se pasa antes.', 'Si llama doña Amparo, abre.\nHace como que se queja,\npero trae croquetas.\n— V.'];
function ltDibujos(K) {
  K.hojas('ltp_lomos', 1, 6, 1024, 160, (g, i, w, h) => {
    const r = seeded(i * 977 + 3), C = ['#7b2d26', '#1f4a57', '#2f6a48', '#c9963a', '#4a3560', '#d8cbb0', '#31414f', '#a9502f', '#6d7d3e', '#22201e']; ltpR(g, 0, 0, w, h, '#2a1a10'); let x = 4, n = 0; const t = LTP_LIBROS[i];
    while (x < w - 20) { const an = 30 + r() * 30, al = h * (.72 + r() * .26), c = C[r() * C.length | 0], claro = c === '#d8cbb0' || c === '#c9963a'; ltpR(g, x, h - al, an - 2, al, c); ltpR(g, x, h - al, 4, al, 'rgba(255,255,255,.18)'); ltpR(g, x, h - al + 12, an - 2, 4, '#d9b45c'); ltpR(g, x, h - 20, an - 2, 4, '#d9b45c'); g.save(); g.translate(x + an / 2 - 1, h - al / 2); g.rotate(-Math.PI / 2); ltpT(g, t[n % t.length], 0, 0, Math.min(19, an * .55), claro ? '#24180e' : '#f4ead2', al - 46); g.restore(); x += an; n++; }
  });
  K.hojas('ltp_cuadros', 4, 2, 256, 320, (g, i, w, h) => {
    const r = seeded(i * 61 + 9); ltpR(g, 0, 0, w, h, ['#e9dfc6', '#efe6d2', '#e6dcc4', '#f1e9da', '#22343c', '#eee3cb', '#e8ddc2', '#f0e8d8'][i]);
    if (i === 0) { ltpR(g, 20, 30, 130, 150, '#b4573a'); ltpC(g, 170, 110, 62, '#1f4a57'); ltpR(g, 90, 150, 140, 90, '#d9a441'); ltpC(g, 90, 250, 40, '#23211f'); g.strokeStyle = '#23211f'; g.lineWidth = 4; g.beginPath(); g.moveTo(10, 290); g.bezierCurveTo(90, 60, 170, 330, 250, 40); g.stroke(); }
    else if (i === 1) { for (let k = 0; k < 7; k++) { g.save(); g.translate(128, 250); g.rotate(-1.2 + k * .4); g.strokeStyle = '#2f5a3c'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -150 - r() * 50); g.stroke(); for (let j = 1; j < 7; j++) { ltpC(g, -13, -j * 27, 14, k % 2 ? '#4a7a50' : '#2f6a48', 7); ltpC(g, 13, -j * 27 - 12, 14, '#3f7a4a', 7); } g.restore(); } ltpT(g, 'Helecho de rellano', 128, 296, 22, '#3a2c1c', 230, 'italic'); }
    else if (i === 2) { g.strokeStyle = '#5a3520'; g.lineWidth = 3; ltpC(g, 128, 190, 62, '#c27a3a', 74); ltpC(g, 128, 110, 45, '#c27a3a', 50); ltpC(g, 68, 148, 20, '#e6dcc4'); ltpC(g, 188, 148, 20, '#e6dcc4'); ltpR(g, 122, 26, 12, 130, '#3a2316'); ltpC(g, 128, 26, 13, '#3a2316'); for (let k = -1.5; k <= 1.5; k++) ltpR(g, 128 + k * 6 - .7, 40, 1.4, 190, '#2a2018'); ltpR(g, 108, 214, 40, 7, '#2a2018'); ltpT(g, 'VIOLA · LÁM. VII', 128, 292, 19, '#3a2c1c', 220); }
    else if (i === 3) { for (let y = 0; y < 9; y++) { g.strokeStyle = '#2f5f66'; g.lineWidth = 6; g.beginPath(); for (let x = 0; x <= w; x += 8) g.lineTo(x, 110 + y * 20 + Math.sin(x / 22 + y) * 7); g.stroke(); } ltpC(g, 128, 62, 36, '#d0572f'); ltpT(g, 'LISBOA, IDA', 128, 298, 24, '#22343c', 230); }
    else if (i === 4) { for (let k = 0; k < 60; k++) ltpC(g, r() * w, r() * 190, 1 + r() * 1.6, '#f4ead2'); ltpC(g, 190, 60, 26, '#f1d98c'); ltpC(g, 201, 52, 23, '#22343c'); for (let k = 0; k < 9; k++) { const x = k * 30 - 6, y = 190 + r() * 60; ltpR(g, x, y, 32, h - y, k % 2 ? '#8e3f2a' : '#b4573a'); ltpR(g, x + 8, y + 20, 8, 12, '#f1d98c'); } ltpT(g, 'TEJADOS', 128, 300, 26, '#f4ead2', 230); }
    else if (i === 5) { ltpC(g, 128, 130, 90, '#d9a441'); ltpC(g, 128, 130, 60, '#b4573a'); ltpC(g, 128, 130, 30, '#1f4a57'); ltpR(g, 38, 215, 180, 5, '#23211f'); ltpT(g, 'FERIA DE LUTIERES', 128, 250, 22, '#23211f', 225); ltpT(g, 'imaginaria · sala 3', 128, 280, 18, '#6a5b46', 225, 'italic'); }
    else if (i === 6) { g.strokeStyle = '#23211f'; g.lineWidth = 3; g.beginPath(); g.moveTo(70, 80); g.bezierCurveTo(200, 30, 230, 210, 120, 200); g.bezierCurveTo(30, 190, 60, 90, 130, 110); g.bezierCurveTo(190, 130, 150, 260, 90, 270); g.stroke(); ltpC(g, 108, 112, 6, '#23211f'); ltpC(g, 160, 118, 6, '#23211f'); ltpC(g, 180, 210, 28, 'rgba(180,87,58,.7)'); ltpT(g, 'Retrato de un vecino', 128, 300, 19, '#3a2c1c', 230, 'italic'); }
    else { for (let k = 0; k < 5; k++) ltpR(g, 24 + k * 44, 260 - (k * 37 + 50) % 200, 34, (k * 37 + 50) % 200, ['#1f4a57', '#b4573a', '#d9a441', '#2f6a48', '#c98f86'][k]); ltpT(g, 'COMPÁS 5/8', 128, 292, 24, '#23211f', 220); }
  });
  K.hojas('ltp_notas', 4, 2, 256, 256, (g, i, w, h) => { ltpR(g, 0, 0, w, h, ['#ffe66d', '#ffb3c1', '#b8f2b0', '#aee3ff'][i % 4]); ltpR(g, 0, 0, w, 34, 'rgba(0,0,0,.07)'); const l = LTP_NOTAS[i].split('\n'); l.forEach((t, k) => ltpT(g, t, 128, 128 + (k - (l.length - 1) / 2) * 34, 27, '#26211a', 236, 'italic')); });
}
/* ---------- las tres piezas del violín, escondidas por la casa ---------- */
const LTP_PIEZAS = { puente: 'el puente', cuerdas: 'las cuerdas', clavija: 'la clavija' };
const ltpViolin = C => { const d = C.datos(); return d.violin || (d.violin = { hay: [] }); };
function ltpHalla(C, id, donde) {
  const v = ltpViolin(C); if (v.hay.includes(id)) return; v.hay.push(id); Snd.coin(); save(); toast(`${donde}: ${LTP_PIEZAS[id]} de un violín diminuto (${v.hay.length}/3)` + (v.visto ? '' : '\n¿De qué violín será?'), 4); if (C.k.violin) C.k.violin();
}
const ltpFalta = (C, id) => () => !ltpViolin(C).hay.includes(id);
// melodías originales: [semitonos desde do4 (null = silencio), pulsos]
function ltpNota(n, seg, onda, vol, tarda) { Snd.nota(261.63 * Math.pow(2, n / 12), seg, onda, vol, tarda || 0); }
// las pantallas de las lámparas se apagan con su grupo
pieza('casa2', { amuebla(K) { ltDibujos(K); }, alEntrar(C) { C.alLuz = () => { for (const b of C.k.brillos || []) b.m.material.color.copy(lin(C.apagadas[b.g] ? '#6d6354' : b.col)); }; C.alLuz(); } });

export { LTP, LTP_NOTAS, ltMateriales, ltpBrillo, ltpC, ltpCuadro, ltpFalta, ltpFunde, ltpHalla, ltpMarco, ltpNota, ltpPlanta, ltpR, ltpRedondo, ltpT, ltpTubo, ltpViolin };
