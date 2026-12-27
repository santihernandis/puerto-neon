/* Ático, mitad privada: paleta, materiales propios, luces, cuadros y lienzos que comparten sus habitaciones. */
import { toast } from '../../nucleo/eventos.js';
import { Batch, M, canvasTex, lin, seeded, std } from '../../motor/gfx.js';
import { Snd } from '../../motor/audio.js';
import { back, closePanel, openPanel } from '../../motor/paneles.js';
const APR = { nogal: '#4a3022', nogal2: '#6b4630', marmol: '#1c1d20', veta: '#8f8a80', laton: '#b9924c', cuero: '#5a3324', crema: '#e4dccd', piedra: '#77767a' };

function apMateriales(X) {
  const rep = (w, h, f) => canvasTex(w, h, g => f(g, w, h, seeded(w * 3 + h))), lam = t => new THREE.MeshLambertMaterial({ map: t, vertexColors: true }), pul = (t, r, m) => M(std({ map: t, vertexColors: true, roughness: r, metalness: m || 0 }, .7));
  const linea = (g, p, c, a) => { g.strokeStyle = c; g.lineWidth = a; g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
  const veteado = (g, w, h, r, base, tinta, n) => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { let x = r() * w, y = r() * h; const p = [x, y]; for (let k = 0; k < 7; k++) { x += 14 + r() * 40; y += (r() - .45) * 46; p.push(x, y); } g.globalAlpha = .12 + r() * .5; linea(g, p, tinta, r() < .15 ? 2.6 : .5 + r()); } g.globalAlpha = 1; };
  const madera = (g, x, y, w, h, r, base, vert) => { g.fillStyle = base; g.fillRect(x, y, w, h); for (let i = 0; i < (vert ? w : h) * .8; i++) { g.fillStyle = `rgba(${r() < .6 ? '20,8,2' : '190,130,80'},${.07 + r() * .16})`; if (vert) g.fillRect(x + r() * w, y, .6 + r() * 2, h); else g.fillRect(x, y + r() * h, w, .6 + r() * 2); } };
  X.ap_marmol = pul(rep(512, 512, (g, w, h, r) => { veteado(g, w, h, r, '#2e3035', '#b3ada2', 40); g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(0, 0, w, 2); g.fillRect(0, 0, 2, h); }), .16);
  X.ap_crema = pul(rep(512, 512, (g, w, h, r) => { veteado(g, w, h, r, '#ddd3c0', '#a8957a', 30); g.fillStyle = 'rgba(80,60,40,.35)'; for (const v of [0, 256]) { g.fillRect(0, v, w, 2); g.fillRect(v, 0, 2, h); } }), .3);
  // lamas de nogal con junta en sombra: 1,2 m de pared por repetición
  X.ap_nogal = pul(rep(512, 512, (g, w, h, r) => { for (let i = 0; i < 4; i++) { madera(g, i * 128, 0, 128, h, r, i % 2 ? '#553727' : APR.nogal2, true); g.fillStyle = '#160c06'; g.fillRect(i * 128, 0, 4, h); g.fillStyle = 'rgba(255,220,170,.16)'; g.fillRect(i * 128 + 4, 0, 2, h); } }), .82);
  X.ap_piedra = lam(rep(512, 512, (g, w, h, r) => { g.fillStyle = APR.piedra; g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${r() < .5 ? '30,30,34' : '215,212,205'},${.05 + r() * .12})`; g.fillRect(r() * w, r() * h, 1 + r() * 5, 1 + r() * 3); } g.fillStyle = 'rgba(20,20,22,.5)'; for (const v of [0, 256]) { g.fillRect(0, v, w, 3); g.fillRect(v, 0, 3, h); } }));
  X.ap_espiga = pul(rep(512, 512, (g, w, h, r) => { g.fillStyle = '#2b1a10'; g.fillRect(0, 0, w, h); for (let c = 0; c < 4; c++) for (let i = -3; i < 11; i++) { g.save(); g.beginPath(); g.rect(c * 128, 0, 128, h); g.clip(); g.translate(c * 128 + 64, i * 64); g.rotate(c % 2 ? -.7 : .7); madera(g, -92, -22, 184, 43, r, ['#6b4630', '#5d3b27', '#77503a'][(r() * 3) | 0]); g.restore(); } }), .34);
  X.ap_moqueta = lam(rep(256, 256, (g, w, h, r) => { g.fillStyle = '#9a9a9a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(${r() < .5 ? '0,0,0' : '255,255,255'},${.08 + r() * .14})`; g.fillRect(r() * w, r() * h, 2, 2); } g.strokeStyle = 'rgba(185,146,76,.55)'; g.lineWidth = 2; g.strokeRect(64, 64, 128, 128); }));
  X.ap_acero = pul(rep(512, 512, (g, w, h, r) => { g.fillStyle = '#8b9096'; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${r() < .5 ? '40,44,50' : '230,235,240'},.12)`; g.fillRect(r() * w, r() * h, 30 + r() * 90, 1); } g.fillStyle = '#4c5056'; for (let i = 0; i < 4; i++) { g.fillRect(i * 128, 0, 4, h); for (let y = 30; y < h; y += 90) { g.beginPath(); g.arc(i * 128 + 16, y, 5, 0, 7); g.fill(); } } }), .35, .5);
  X.ap_cuero = pul(rep(256, 256, (g, w, h, r) => { g.fillStyle = '#f0e8e4'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2200; i++) { g.fillStyle = `rgba(40,15,5,${.04 + r() * .1})`; g.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2); } for (let y = 0; y <= 256; y += 64) for (let x = 0; x <= 256; x += 64) { g.fillStyle = 'rgba(30,10,0,.45)'; g.beginPath(); g.arc(x + (y % 128 ? 32 : 0), y, 4, 0, 7); g.fill(); } }), .5);
  X.ap_cristal = new THREE.MeshLambertMaterial({ color: lin('#cfe6ea'), transparent: true, opacity: .17, depthWrite: false, side: 2, vertexColors: true });
}
/* ---------- panel de pared con su textura a escala (nx/nz: hacia dónde mira) ---------- */
function apPanel(K, eje, c, u0, u1, y0, y1, d, mat, e, col) {
  const p = (u, y) => eje === 'z' ? [u, y, c] : [c, y, u], a = eje === 'z' ? (d > 0 ? u0 : u1) : (d > 0 ? u1 : u0), b = a === u0 ? u1 : u0, um = (u0 + u1) / 2;
  K.lote(eje === 'z' ? um : c + d * .3, eje === 'z' ? c + d * .3 : um, mat).quad(p(a, y0), p(b, y0), p(b, y1), p(a, y1), [[0, y0 / e], [Math.abs(u1 - u0) / e, y0 / e], [Math.abs(u1 - u0) / e, y1 / e], [0, y1 / e]], col || '#ffffff');
}
/* ---------- luces: aro de latón empotrado y, si se apaga por grupo, su disco en malla propia ---------- */
function apBrillo(C, g, x, y, z, w, h, d, col) {
  if (!g) { C.K.luz(x, y, z, w, h, d, col); return null; }
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: lin(col), toneMapped: false })); m.position.set(x, y + h / 2, z); m.userData.col = m.material.color.clone();
  C.K.suelto(x, z, m); ((C.apBrillos || (C.apBrillos = {}))[g] || (C.apBrillos[g] = [])).push(m); return m;
}
// junta los brillos de cada grupo y habitación en una sola malla
function apFundeBrillos(C) {
  for (const g in C.apBrillos) { const lotes = new Map(); for (const m of C.apBrillos[g]) { const s = m.parent; if (!lotes.has(s)) lotes.set(s, []); lotes.get(s).push(m); }
    C.apBrillos[g] = [...lotes].map(([s, l]) => { const b = new Batch(); for (const m of l) { const q = m.geometry; q.translate(m.position.x, m.position.y, m.position.z); b.add(q, '#' + m.userData.col.clone().convertLinearToSRGB().getHexString()); s.remove(m); } const m = new THREE.Mesh(b.geo(), C.apMatLuz || (C.apMatLuz = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }))), f = new THREE.Mesh(m.geometry, C.apMatOff || (C.apMatOff = new THREE.MeshBasicMaterial({ color: 0x17140f }))); f.visible = false; s.add(m, f); return { m, f }; }); }
}
function apFoco(C, x, y, z, i, col, g, al) { C.K.foco(x, y, z, col || '#ffe6c2', i, { al: al || 6.5, ...(g ? { g } : {}) }); }
function apDown(C, x, z, i, col, g, al) {
  const y = C.alto; C.K.cil(x, y - .03, z, .11, .11, .03, APR.laton, 12, 'metal'); apBrillo(C, g, x, y - .042, z, .1, .012, .1, col || '#ffe9c4'); apFoco(C, x, y - .25, z, i, col, g, al);
}
// foseado: listón de latón con la tira de luz escondida
function apFoseado(C, x0, x1, z, lado, g, col) { const w = Math.abs(x1 - x0), x = (x0 + x1) / 2; C.K.c(x, C.alto - .3, z + lado * .12, w, .03, .14, APR.nogal, false); C.K.c(x, C.alto - .3, z + lado * .2, w, .06, .02, APR.laton, false, 'metal'); apBrillo(C, g, x, C.alto - .26, z + lado * .11, w - .1, .025, .08, col || '#ffd9a0'); }
// lo mismo a lo largo de una pared este u oeste (x), mirando hacia «lado»
function apFoseadoZ(C, z0, z1, x, lado, g, col) { const d = Math.abs(z1 - z0), z = (z0 + z1) / 2; C.K.c(x + lado * .12, C.alto - .3, z, .14, .03, d, APR.nogal, false); C.K.c(x + lado * .2, C.alto - .3, z, .02, .06, d, APR.laton, false, 'metal'); apBrillo(C, g, x + lado * .11, C.alto - .26, z, .08, .025, d - .1, col || '#ffd9a0'); }
/* ---------- cuadros y rótulos ---------- */
const apRect = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const apDisco = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
function apTexto(g, t, x, y, px, col, fam, ancho) { g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `${px}px ${fam || 'Georgia, serif'}`; g.fillText(t, x, y, ancho); }
// lienzos abstractos de invención propia
function apArte(g, w, h, n) {
  const r = seeded(31 + n * 17), P_ = [['#e4dccd', '#1c1d20', '#b9924c', '#8a3b2a'], ['#1d2b36', '#e4dccd', '#c4703f', '#4d7a78'], ['#d9cbb0', '#2c2a28', '#5b6e8c', '#b9924c'], ['#20201f', '#b9924c', '#e4dccd', '#6b4630']][n % 4];
  apRect(g, 0, 0, w, h, P_[0]); for (let i = 0; i < 1500; i++) apRect(g, r() * w, r() * h, 2 + r() * 7, 1, `rgba(128,120,100,${r() * .18})`);
  if (n % 3 === 0) { apDisco(g, w * .62, h * .4, h * .26, P_[3]); apRect(g, w * .08, h * .62, w * .84, h * .07, P_[1]); apDisco(g, w * .3, h * .62, h * .12, P_[2]); g.strokeStyle = P_[1]; g.lineWidth = 3; g.beginPath(); g.moveTo(w * .15, h * .15); g.quadraticCurveTo(w * .5, h * .95, w * .9, h * .2); g.stroke(); }
  else if (n % 3 === 1) for (let i = 0; i < 7; i++) { g.save(); g.translate(w * (.12 + i * .125), h * .5); g.rotate((r() - .5) * .2); apRect(g, -w * .045, -h * (.2 + r() * .22), w * .09, h * (.3 + r() * .35), P_[1 + i % 3]); g.restore(); }
  else for (let i = 0; i < 9; i++) { g.strokeStyle = P_[1 + i % 3]; g.lineWidth = 4 + r() * 16; g.beginPath(); g.arc(w * (.3 + r() * .4), h * 1.02, h * (.12 + i * .085), Math.PI * (1 + r() * .2), Math.PI * (2 - r() * .2)); g.stroke(); }
  apTexto(g, ['R. Ubago', 'M. Carrión', 'Lía Senda', 'T. Orduña'][n % 4] + ' · ' + (2009 + n), w * .82, h * .93, h * .05, P_[1]);
}
// cuadro con marco de latón y bañador encima; a: hacia dónde mira
function apCuadro(C, x, y, z, w, h, a, n, luz) {
  const K = C.K, s = Math.sin(a), k = Math.cos(a), t = K.tex('ap_arte' + n, 512, Math.round(512 * h / w), (g, W, H) => apArte(g, W, H, n));
  K.g(x + s * .02, y - h / 2 - .045, z + k * .02, w + .09, h + .09, .035, a, APR.laton, 'metal'); K.lamina(x + s * .045, y, z + k * .045, w, h, a, t);
  if (luz !== false) { K.g(x + s * .14, y + h / 2 + .14, z + k * .14, w * .5, .035, .06, a, APR.laton, 'metal'); K.g(x + s * .06, y + h / 2 + .15, z + k * .06, .03, .02, .16, a, APR.laton, 'metal'); K.g(x + s * .14, y + h / 2 + .128, z + k * .14, w * .46, .012, .035, a, '#ffe2ae', 'luz'); K.foco(x + s * .55, y + h / 2 + .2, z + k * .55, '#ffdca8', 1.1, { al: 2.6 }); }
}
// lámpara de mesa: peana de latón y pantalla encendida
function apLampara(C, x, y, z, g, i) { const K = C.K; K.cil(x, y, z, .09, .1, .03, APR.laton, 10, 'metal'); K.cil(x, y + .03, z, .012, .012, .26, APR.laton, 6, 'metal'); apBrillo(C, g, x, y + .27, z, .2, .15, .2, '#ffdfae'); K.cil(x, y + .42, z, .11, .12, .012, APR.nogal, 8); apFoco(C, x, y + .4, z, i || 2, '#ffcf94', g, 4.5); }
function apBarbara(C, t, s) { toast('Bárbara: «' + t + '»', s || 4); Snd.nota(880, .09, 'sine', .08); Snd.nota(1318, .14, 'sine', .08, .09); }
// panel con texto; al pulsar un botón se cierra antes de actuar
const apPanelTexto = (titulo, texto, botones) => openPanel(titulo, texto, [...(botones || []).map(([t, f]) => ({ t, f: () => { closePanel(); f(); } })), back('Cerrar')]);

export { APR, apArte, apBarbara, apBrillo, apCuadro, apDisco, apDown, apFoco, apFoseado, apFoseadoZ, apFundeBrillos, apLampara, apMateriales, apPanel, apPanelTexto, apRect, apTexto };
