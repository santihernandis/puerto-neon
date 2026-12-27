/* Billetes de Madrid Neón (inventados, sin valor), la bolsa y lo que se cae de ella.
   La bolsa tiene un tope: al pasarse, los fajos se deshacen y los billetes salen volando y se quedan en el suelo. */
import { clamp, pick, rand } from '../../nucleo/utiles.js';
import { toast } from '../../nucleo/eventos.js';
import { P } from '../../nucleo/estado.js';
import { Batch, canvasTex, gfx, seeded } from '../../motor/gfx.js';
import { Snd } from '../../motor/audio.js';
import { OX_B, salaDe } from '../banco_plano.js';
const VALORES_BI = [['20', 'VEINTE NEONES', '#1f6b62', '#bfe0cf', '#0d3a36'], ['100', 'CIEN NEONES', '#7a3f7c', '#e6cde2', '#3f1b45'], ['500', 'QUINIENTOS NEONES', '#a8641c', '#f1dcb0', '#5a2f08']];
const BI = { tex: null, L: [], n: 0, mallas: null, max: 0, sucia: false };
/* atlas de 4 filas: anverso y reverso de cada valor, y abajo el canto de un fajo con su faja */
function dibujaBillete(g, w, h, i, dorso) {
  const [v, letra, a, b, c] = VALORES_BI[i], r = seeded(11 + i * 5 + (dorso ? 3 : 0)), d = g.createLinearGradient(0, 0, w, h); d.addColorStop(0, b); d.addColorStop(.5, '#f3ecd8'); d.addColorStop(1, b); g.fillStyle = d; g.fillRect(0, 0, w, h);
  g.lineWidth = 1; for (let k = 0; k < 26; k++) { g.strokeStyle = k % 2 ? a + '55' : c + '33'; g.beginPath(); for (let x = 0; x <= w; x += 8) { const y = h / 2 + Math.sin(x * .021 + k * .24 + i) * (h * .42 - k * 3) * Math.cos(x * .006 + k * .1); x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
  const roseta = (x, y, R) => { g.lineWidth = 1.1; for (let k = 0; k < 7; k++) { g.strokeStyle = k % 2 ? a : c; g.beginPath(); for (let t = 0; t <= 6.3; t += .06) { const q = R * (1 - k * .11) * (1 + .13 * Math.sin(t * (9 + k))); g.lineTo(x + Math.cos(t) * q, y + Math.sin(t) * q); } g.stroke(); } };
  g.strokeStyle = c; g.lineWidth = 5; g.strokeRect(7, 7, w - 14, h - 14); g.lineWidth = 1.5; g.strokeRect(14, 14, w - 28, h - 28); g.textBaseline = 'middle'; g.textAlign = 'center';
  if (!dorso) {      // una gata con gafas de sol: la gobernadora
    roseta(w * .2, h * .52, h * .34); g.save(); g.translate(w * .2, h * .54); g.fillStyle = c; g.beginPath(); g.ellipse(0, 6, 44, 40, 0, 0, 7); g.moveTo(-43, 0); g.lineTo(-40, -56); g.lineTo(-10, -30); g.moveTo(43, 0); g.lineTo(40, -56); g.lineTo(10, -30); g.fill(); g.beginPath(); g.moveTo(-62, 86); g.quadraticCurveTo(0, 20, 62, 86); g.fill(); g.fillStyle = '#f7f1df'; g.fillRect(-36, -8, 31, 17); g.fillRect(5, -8, 31, 17); g.fillRect(-6, -6, 12, 4); g.strokeStyle = '#f7f1df'; g.lineWidth = 1.6; for (const s of [-1, 1]) for (const y of [18, 24]) { g.beginPath(); g.moveTo(s * 10, y - 1); g.lineTo(s * 52, y + (y - 20) * 1.6); g.stroke(); } g.restore();
    g.fillStyle = c; g.font = '800 34px Georgia, serif'; g.fillText('BANCO DE MADRID NEÓN', w * .64, 44); g.fillStyle = a; g.font = '800 96px Georgia, serif'; g.fillText(v, w * .6, h * .5); g.font = '700 19px Georgia, serif'; g.fillStyle = c; g.fillText(letra, w * .6, h * .735); g.fillStyle = '#a02020'; g.font = '800 20px system-ui, sans-serif'; g.fillText('SIN VALOR · MADRID NEÓN', w * .6, h * .86);
    g.fillStyle = '#c9a24a'; g.fillRect(w * .86, 15, 20, h - 30); g.fillStyle = '#fff7'; for (let y = 24; y < h - 20; y += 16) g.fillRect(w * .86 + 3, y, 14, 6);
  } else {      // tejados con antenas y luna
    roseta(w * .5, h * .5, h * .44); g.fillStyle = a; g.beginPath(); g.arc(w * .72, h * .3, 22, 0, 7); g.fill(); g.fillStyle = c; let x = 40; while (x < w - 40) { const q = 26 + r() * 44, k = 30 + r() * 78; g.fillRect(x, h - 22 - k, q, k); if (r() < .5) g.fillRect(x + q / 2, h - 40 - k, 2, 20); g.fillStyle = b; for (let e = x + 6; e < x + q - 6; e += 11) for (let y = h - 14 - k; y < h - 34; y += 14) if (r() < .6) g.fillRect(e, y, 5, 7); g.fillStyle = c; x += q + 2; }
    g.fillStyle = c; g.font = '800 62px Georgia, serif'; g.fillText(v, w * .16, 62); g.font = '800 25px Georgia, serif'; g.fillText('MADRID NEÓN', w * .5, 46); g.fillStyle = '#a02020'; g.font = '800 19px system-ui, sans-serif'; g.fillText('SIN VALOR', w * .5, 76);
  }
  g.fillStyle = c; g.font = '700 15px ui-monospace, monospace'; g.fillText('MN' + (40713 + i * 991 + (dorso ? 7 : 0)) + 'K', w * .8, h - 24);
}
function texBilletes() {
  return BI.tex || (BI.tex = canvasTex(1024, 1024, (g, w, h) => {
    for (let i = 0; i < 3; i++) for (const d of [0, 1]) { g.save(); g.translate(d * 512, i * 256); g.beginPath(); g.rect(0, 0, 512, 256); g.clip(); dibujaBillete(g, 512, 256, i, d); g.restore(); }
    const r = seeded(9); for (let i = 0; i < 3; i++) { const x = i * 256, [, , a, b] = VALORES_BI[i]; g.fillStyle = b; g.fillRect(x, 768, 256, 256); for (let y = 768; y < 1024; y += 4) { g.fillStyle = `rgba(60,45,30,${.12 + r() * .4})`; g.fillRect(x, y, 256, 1 + r() * 1.6); } g.fillStyle = '#f4efe2'; g.fillRect(x + 96, 768, 64, 256); g.fillStyle = a; g.fillRect(x + 100, 768, 7, 256); g.fillRect(x + 149, 768, 7, 256); } g.fillStyle = '#f4efe2'; g.fillRect(768, 768, 256, 256); g.fillStyle = '#7a3f7c'; g.fillRect(768, 790, 256, 14); g.fillRect(768, 988, 256, 14); g.fillStyle = '#2b2b30'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 44px Georgia, serif'; g.fillText('100', 896, 866); g.font = '700 21px system-ui, sans-serif'; g.fillText('BILLETES', 896, 908); g.fillText('contados dos veces', 896, 940);
  }));
}
const uvBi = (i, d) => [d * .5 + .003, 1 - (i + 1) * .25 + .003, d * .5 + .497, 1 - i * .25 - .003];
// billete suelto: dos caras y curvatura; cada valor se dobla a su manera
function billeteGeo(i) {
  const L = .19, W = .095, N = gfx.low ? 2 : 5, p = [], n = [], u = [], q = (x, z) => { const s = x / L, t = z / W; return i === 0 ? .03 * s * s * 4 - .004 * t : i === 1 ? .022 * Math.sin(s * 6.2) + .01 * t * s * 4 : .038 * (s + .5) * (s + .5) + .012 * Math.sin(t * 5 + s * 3); };
  for (const cara of [0, 1]) { const [u0, v0, u1, v1] = uvBi(i, cara), e = cara ? -.0008 : .0008; for (let a = 0; a < N; a++) { const x0 = (a / N - .5) * L, x1 = ((a + 1) / N - .5) * L, P4 = [[x0, W / 2], [x1, W / 2], [x1, -W / 2], [x0, -W / 2]], or = cara ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]; for (const k of or) { const [x, z] = P4[k], h = .012, dx = (q(x + h, z) - q(x - h, z)) / (2 * h), dz = (q(x, z + h) - q(x, z - h)) / (2 * h), l = Math.hypot(dx, 1, dz) * (cara ? -1 : 1), s = x / L + .5, t = .5 - z / W; p.push(x, q(x, z) + e, z); n.push(-dx / l, 1 / l, -dz / l); u.push(u0 + (cara ? 1 - s : s) * (u1 - u0), v0 + t * (v1 - v0)); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); return g;
}
// fajo de cien: B es un lote con el material camara_billetes
const mFajo = new THREE.Matrix4(), eFajo = new THREE.Euler(), qFajo = new THREE.Quaternion(), uFajo = new THREE.Vector3(1, 1, 1), sFajo = new THREE.Vector3(); const cajasFajo = {};
function fajoGeo(i, alto = .026) {
  const k = i + '|' + alto; if (cajasFajo[k]) return cajasFajo[k]; const g = new THREE.BoxGeometry(.19, alto, .095), U = g.attributes.uv, pon = (c, x0, y0, x1, y1) => { [[x0, y1], [x1, y1], [x0, y0], [x1, y0]].forEach((q, j) => U.setXY(c * 4 + j, q[0], q[1])); }, a = uvBi(i, 0), x = i * .25; for (const c of [0, 1]) pon(c, x + .01, .05, x + .08, .2); pon(2, ...a); pon(3, ...uvBi(i, 1)); for (const c of [4, 5]) pon(c, x + .003, .05, x + .247, .05 + alto * 4); return cajasFajo[k] = g;
}
function fajo(B, i, x, y, z, a = 0, alto = .026, tono = '#ffffff') { mFajo.compose(uFajo.set(x, y + alto / 2, z), qFajo.setFromEuler(eFajo.set(0, a, 0)), sFajo.set(1, 1, 1)); B.add(fajoGeo(i, alto), tono, mFajo); const c = Math.cos(a), s = Math.sin(a), h = y + alto + .0015, w = .024, d = .048, q = (u, v) => [x + u * c + v * s, h, z - u * s + v * c]; B.quad(q(-w, d), q(w, d), q(w, -d), q(-w, -d), [[.755, .02], [.995, .02], [.995, .23], [.755, .23]], tono); }

/* ---------- billetes sueltos: vuelan, caen planeando y se quedan ---------- */
function montaBilletes(OB) {
  BI.max = gfx.low ? 40 : 110; const m = OB.mats.camara_suelto; BI.mallas = [0, 1, 2].map(i => { const im = new THREE.InstancedMesh(billeteGeo(i), m, BI.max); im.frustumCulled = false; im.count = 0; OB.raiz.add(im); return im; }); BI.y0 = -6;
}
const oB = new THREE.Object3D(); oB.rotation.order = 'YXZ';
// x, z en metros de la planta; y desde el suelo
function sueltaBillete(i, x, y, z, vx, vy, vz) {
  const l = BI.L.filter(b => b.i === i); let b = l.length >= BI.max ? l[0] : null; if (b) BI.L.splice(BI.L.indexOf(b), 1); b = { i, x, y, z, vx, vy, vz, a: rand(0, 6.28), rx: rand(-1, 1), rz: rand(-1, 1), wa: rand(-5, 5), wx: rand(-7, 7), wz: rand(-7, 7), f: rand(0, 9), alto: .006 + (BI.n++ % 9) * .0022, quieto: false }; BI.L.push(b); BI.sucia = true; return b;
}
const tiraBillete = (i, x, z) => { const b = sueltaBillete(i, x, 0, z, 0, 0, 0); b.quieto = true; b.y = b.alto; b.rx = rand(-.06, .06); b.rz = rand(-.06, .06); };
function rafaga(n, x, y, z, fuerza = 1) { n = gfx.low ? n * .4 | 0 : n; for (let k = 0; k < n; k++) { const a = rand(0, 6.28), v = rand(.5, 2.6) * fuerza; sueltaBillete(k % 7 ? k % 2 : 2, x + rand(-.1, .1), y + rand(-.1, .2), z + rand(-.1, .1), Math.cos(a) * v, rand(1.6, 4.2) * fuerza, Math.sin(a) * v); } }
function mueveBilletes(dt, x, z) {
  if (!BI.mallas) return; const v = Math.hypot(P.vx || 0, P.vz || 0), anda = v > .8;
  for (const b of BI.L) {
    if (b.quieto) { if (anda && Math.abs(b.x - x) < .5 && Math.abs(b.z - z) < .5 && Math.hypot(b.x - x, b.z - z) < .42 && P.y < .3) { const k = Math.min(1.6, v * .28); b.quieto = false; b.vx = P.vx * .22 + rand(-.5, .5); b.vz = P.vz * .22 + rand(-.5, .5); b.vy = k * rand(.5, 1.2); b.wx = rand(-4, 4); b.wz = rand(-4, 4); b.wa = rand(-3, 3); } continue; }
    BI.sucia = true; b.f += dt; const cae = b.vy < 0; b.vy = cae ? Math.max(-.85, b.vy - 3.4 * dt) : b.vy - 7.5 * dt; const r = Math.exp(-dt * (cae ? 1.7 : 1.1)); b.vx *= r; b.vz *= r; const s = cae ? Math.sin(b.f * 4.3 + b.i) * .9 : 0; b.x += (b.vx + s * Math.cos(b.a)) * dt; b.z += (b.vz + s * Math.sin(b.a)) * dt; b.y += b.vy * dt; b.a += b.wa * dt * .5; if (cae) { b.rx += (Math.sin(b.f * 4.3) * .8 - b.rx) * Math.min(1, dt * 4); b.rz += (Math.cos(b.f * 3.7) * .7 - b.rz) * Math.min(1, dt * 4); } else { b.rx += b.wx * dt; b.rz += b.wz * dt; }
    if (!salaDe(b.x, b.z)) { b.x -= b.vx * dt * 2; b.z -= b.vz * dt * 2; b.vx *= -.3; b.vz *= -.3; } if (b.y <= b.alto + .02 && b.vy <= 0) { b.y = b.alto; b.quieto = true; b.rx = rand(-.07, .07); b.rz = rand(-.07, .07); }
  }
  if (!BI.sucia) return; BI.sucia = false; const n = [0, 0, 0]; for (const b of BI.L) { const k = n[b.i]++; oB.position.set(b.x, BI.y0 + b.y, b.z); oB.rotation.set(b.rx, b.a, b.rz); oB.updateMatrix(); BI.mallas[b.i].setMatrixAt(k, oB.matrix); } for (let i = 0; i < 3; i++) { BI.mallas[i].count = n[i]; BI.mallas[i].instanceMatrix.needsUpdate = true; }
}

/* ---------- la bolsa ----------
   BK.oro es lo que lee la misión: { cap, lleva, valor, llena, caido, cobrada, abierta, cosas: [{n, peso, valor, t}] } */
const BO = { g: null, de: null, gotea: 0, vista: 0 };
const bolsaNueva = () => ({ cap: 100, lleva: 0, valor: 0, llena: false, caido: 0, cobrada: false, abierta: false, cosas: [] });
const sumaBolsa = o => { o.lleva = o.cosas.reduce((s, c) => s + c.peso, 0); o.valor = o.cosas.reduce((s, c) => s + c.valor, 0); o.llena = o.lleva > o.cap - 4; vistaBolsa(o); };
const vuelan = (n, f) => rafaga(n, P.x - OX_B - Math.sin(P.a) * .3, P.y + 1.15, P.z - Math.cos(P.a) * .3, f || 1);
// mete algo. Si no cabe, se sacan fajos hasta que quepa; si es un fajo y no cabe, revienta. Devuelve si ha entrado
function meteBolsa(o, c) {
  let fuera = 0; const cabe = () => o.lleva + c.peso <= o.cap;
  if (!cabe() && c.t !== 'fajo') while (!cabe()) { const i = o.cosas.findIndex(q => q.t === 'fajo'); if (i < 0) break; fuera++; o.caido += o.cosas[i].valor; o.cosas.splice(i, 1); sumaBolsa(o); }
  if (!cabe()) { sumaBolsa(o); o.llena = true; if (c.t === 'fajo') { o.caido += c.valor; vuelan(46, 1.15); Snd.metro('rueda', .4); toast(pick(['No cabe ni uno más.\nLos fajos se deshacen y salen volando', 'La cremallera dice basta.\nBilletes por todas partes', 'La bolsa, llena.\nEl suelo, también']), 2.6); } else toast('La bolsa está llena de peso.\nEso se queda aquí', 2.4); return false; }
  o.cosas.push(c); sumaBolsa(o); if (fuera) { vuelan(16 + fuera * 14); toast(`Sacas ${fuera === 1 ? 'un fajo' : fuera + ' fajos'} para hacer sitio.\nVuelan por la sala`, 2.6); } return true;
}
// bolsa de lona al hombro: engorda con el peso y por la boca asoman billetes
function vistaBolsa(o) {
  const t = P.mesh && P.mesh.userData.torso; if (!t) return; if (!o || !o.lleva) { if (BO.g && BO.g.parent) BO.g.parent.remove(BO.g); return; }
  if (!BO.g) { const B = new Batch(), lona = '#3d4636', c = new THREE.CylinderGeometry(.17, .17, .5, 14, 3); { const a = c.attributes.position; for (let i = 0; i < a.count; i++) if (Math.abs(a.getY(i)) < .2) { a.setX(i, a.getX(i) * 1.12); a.setZ(i, a.getZ(i) * 1.12); } } c.rotateZ(Math.PI / 2); B.add(c, lona); for (const s of [-1, 1]) { const q = new THREE.CylinderGeometry(.176, .176, .03, 14); q.rotateZ(Math.PI / 2); q.translate(s * .235, 0, 0); B.add(q, '#262c22'); const r = new THREE.TorusGeometry(.19, .014, 5, 16); r.rotateY(Math.PI / 2); r.translate(s * .11, 0, 0); B.add(r, '#7a5a34'); } B.box(0, .168, 0, .36, .02, .025, '#c9a24a'); const co = new THREE.TorusGeometry(.3, .016, 5, 20, Math.PI * 1.1); co.rotateZ(.6); co.translate(.02, .12, .13); B.add(co, '#7a5a34'); BO.g = new THREE.Group(); BO.g.add(new THREE.Mesh(B.geo(), new THREE.MeshLambertMaterial({ vertexColors: true }))); const F = new Batch(); for (let i = 0; i < 9; i++) { mFajo.compose(uFajo.set(-.14 + i * .035, .19 + (i % 3) * .012, (i % 2 - .5) * .05), qFajo.setFromEuler(eFajo.set(1.1 + i * .3, i * 1.3, .4 * (i % 3 - 1))), sFajo.set(.8, 1, .8)); F.add(billeteGeo(i % 3), '#ffffff', mFajo); } BO.b = new THREE.Mesh(F.geo(), new THREE.MeshLambertMaterial({ map: texBilletes(), vertexColors: true })); BO.g.add(BO.b); }
  if (BO.g.parent !== t) t.add(BO.g); const k = .55 + .5 * clamp(o.lleva / o.cap, 0, 1); BO.g.position.set(-.02, 1.2, -.12 - .15 * k); BO.g.rotation.set(.1, 0, -.42); BO.g.scale.set(.8 + k * .25, k, k); BO.b.visible = o.cosas.some(c => c.t === 'fajo') && k > .85;
}
// con la bolsa a reventar y corriendo, se va dejando un reguero
function gotea(dt, o) { if (!o || !o.llena || P.speed < 3 || !o.cosas.some(c => c.t === 'fajo')) return; if ((BO.gotea -= dt) < 0) { BO.gotea = rand(.35, .8); sueltaBillete(Math.random() < .7 ? 0 : 1, P.x - OX_B - Math.sin(P.a) * .35, 1.25, P.z - Math.cos(P.a) * .35, rand(-.4, .4), rand(.3, 1), rand(-.4, .4)); } }
const limpiaBilletes = () => { BI.L.length = 0; BI.sucia = true; };

export { bolsaNueva, fajo, gotea, limpiaBilletes, meteBolsa, montaBilletes, mueveBilletes, texBilletes, tiraBillete, vistaBolsa };
