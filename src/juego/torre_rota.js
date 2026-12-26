/* La sede del Consorcio Almena, primera de las cuatro torres: el golpe del avión (S.torre = 1) y las obras que vienen después (S.torre = 2). */
import { dist, pick, rand } from '../nucleo/utiles.js';
import { escucha, hurt } from '../nucleo/eventos.js';
import { P, S, T, fx } from '../nucleo/estado.js';
import { scene } from '../motor/escena.js';
import { Batch, canvasTex, gfx, seeded } from '../motor/gfx.js';
import { luzBreve } from '../motor/luces.js';
import { makePerson } from '../personajes/persona.js';
import { Snd } from '../motor/audio.js';
import { solids } from '../motor/colisiones.js';
import { burst, particle } from '../motor/efectos.js';
const ROTA = { g: null, fase: 0, humo: 0, fuego: null, gente: null, pluma: null }; let sede_ = null;
// centro, altura, medias medidas y giro de la torre
function sede() { if (!sede_) { const s = solids.find(s => s.torre === 0), r = s.r || { cx: (s.x0 + s.x1) / 2, cz: (s.z0 + s.z1) / 2, hw: (s.x1 - s.x0) / 2, hd: (s.z1 - s.z0) / 2, c: 1, s: 0 }; sede_ = { x: r.cx, z: r.cz, h: s.h, hw: r.hw, hd: r.hd, a: Math.atan2(r.s, r.c), golpe: s.h * .7 }; } return sede_; }
const liso = () => new THREE.MeshLambertMaterial({ vertexColors: true }), brilla = () => new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
// recorre las cuatro caras: f(cara, ancho, pon) con pon(u, y, fuera, w, h, d, color, lote)
function caras(q, f) { for (let k = 0; k < 4; k++) { const x = k % 2, s = k < 2 ? 1 : -1, W = x ? q.hd : q.hw, D = x ? q.hw : q.hd; f(k, W, (u, y, o, w, h, d, c, b) => x ? b.box(s * (D + o), y, u, d, h, w, c) : b.box(u, y, s * (D + o), w, h, d, c)); } }
function rotos(q, B, F, obra) {      // paños negros y forjados al aire donde entró el avión
  const r = seeded(41); caras(q, (k, W, pon) => { const n = gfx.low ? 6 : 11, m = gfx.low ? 7 : 12, L = W * 2 / n; for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const u = -W + (i + .5) * L, e = Math.hypot((i + .5) / n * 2 - 1, (j + .5) / m * 2 - 1), y = q.golpe + (j + .5 - m / 2) * 3.2; if (e > (k === 2 || k === 0 ? 1.05 : .8) + r() * .3 - .15) { if (r() < .4) pon(u, y, .16, L * .96, 3.1, .06, '#3b3a3a', B); continue; } pon(u, y, .14, L, 3.2, .1, r() < .5 ? '#0d0c0c' : '#1b1816', B); if (r() < .6) pon(u, y - 1.5, .45, L * (.5 + r() * .5), .22, .7 + r() * .9, '#6a655f', B); if (r() < .35) pon(u + (r() - .5) * L, y + (r() - .5) * 2, .6, .08, 1.4 + r() * 2.2, .08, '#4a4038', B); if (!obra && r() < .22) pon(u, y - .6, .22, L * .7, 1.5, .06, pick(['#ff7a1f', '#ffb03a', '#ff4d12']), F); } });
}
function andamio(q, B, R, F) {
  const y0 = q.h * .52, y1 = q.h * .9, paso = gfx.low ? 8 : 4; caras(q, (k, W, pon) => {
    const n = Math.max(3, Math.round(W * 2 / 3)), r = seeded(9 + k); for (let i = 0; i <= n; i++) for (const o of [.5, 1.7]) pon(-W + i * W * 2 / n, (y0 + y1) / 2, o, .09, y1 - y0, .09, '#b9bec5', B);
    for (let y = y0; y <= y1; y += paso) { pon(0, y, 1.1, W * 2 + 2.4, .07, 1.2, '#c79a5a', B); for (const h of [.55, 1.1]) pon(0, y + h, 1.72, W * 2 + 2.4, .05, .05, '#b9bec5', B); if (!gfx.low) for (let i = 0; i < n; i += 2) pon(-W + (i + .5) * W * 2 / n, y + 2, 1.72, .05, 3.6, .05, '#d8a53a', B); if (r() < .35) pon((r() - .5) * W, y + .4, 1.1, .8, .7, .6, pick(['#c9852b', '#7c838b', '#b4553c']), B); if ((Math.round(y / paso) + k) % 3 === 0) pon(W * .5, y + 2.3, .7, .3, .12, .12, '#ffe2a8', F); }
    for (let j = 0; j < 3; j++) if (r() < .85) { const h = (y1 - y0) / 3; pon((r() - .5) * W * .5, y0 + (j + .5) * h, 1.85, W * (1.2 + r() * .7), h * .96, .02, '#3f8f5a', R); }
  });
  /* grúas: una en la azotea y otra al pie */
  const grua = (x, z, y, alto, largo) => { const c = '#f2b705', t = .7; for (const a of [-t, t]) for (const e of [-t, t]) B.box(x + a, y + alto / 2, z + e, .16, alto, .16, c); for (let i = 0; i < alto / 1.8; i++) for (const e of [-t, t]) { const s = i % 2 ? 1 : -1; B.hueso ? B.hueso([x - t * s, y + i * 1.8, z + e], [x + t * s, y + i * 1.8 + 1.8, z + e], .06, .06, c, 4) : B.box(x, y + i * 1.8, z + e, t * 2, .1, .1, c); } B.box(x + 1.4, y + alto + .9, z, 1.6, 1.9, 1.4, '#dfe6ea').box(x, y + alto + 3, z, .3, 6, .3, c); return { x, z, y: y + alto + 2, largo }; };
  return grua(-q.hw * .45, 0, q.h, 16, 34);
}
function pluma(e) { const g = new THREE.Group(), B = new Batch(), F = new Batch(), c = '#f2b705', L = e.largo; for (const [y, z] of [[0, -.6], [0, .6], [1.1, 0]]) B.box(L / 2 - 4, y, z, L + 8, .14, .14, c); for (let i = 0; i < L / 2; i++) B.box(i * 2, .5, 0, .1, 1.1, 1.2, c); B.box(-7, -.6, 0, 3, 2, 1.6, '#8d949c').box(L * .7, -7, 0, .05, 14, .05, '#23272b').box(L * .7, -14.4, 0, 2.4, .9, 1.2, '#b4553c'); F.box(L + 3.9, .6, 0, .3, .3, .3, '#ff5040'); g.add(B.mesh(liso(), true), F.mesh(brilla(), false)); g.position.set(e.x, e.y, e.z); return g; }
function valla(q, B) {
  const r = seeded(77), w = q.hw + 7, d = q.hd + 6; for (const [x0, z0, x1, z1] of [[-w, -d, w, -d], [-w, -d, -w, d], [w, -d, w, d], [-w, d, -4, d], [4, d, w, d]]) { const l = Math.hypot(x1 - x0, z1 - z0), n = Math.round(l / 2.4); for (let i = 0; i < n; i++) { const k = (i + .5) / n, x = x0 + (x1 - x0) * k, z = z0 + (z1 - z0) * k, en = x0 !== x1; B.box(x, 1.05, z, en ? 2.3 : .08, 2, en ? .08 : 2.3, i % 3 ? '#d8dcde' : '#e58a1f').box(x, .1, z, en ? .5 : .7, .2, en ? .7 : .5, '#7c838b'); } }
  for (const [x, z, c] of [[-w + 3.4, -d + 2, '#2f6fb5'], [w - 3.4, -d + 2, '#c9852b']]) B.box(x, 1.3, z, 5.6, 2.5, 2.2, c).box(x, 1.3, z + 1.12, 1, 2, .04, '#dfe6ea'); for (let i = 0; i < 16; i++) { const k = .3 + r() * .7; B.box(w * (r() - .5) * 1.7, k / 2, d - 1.6 - r() * 2.4, k * 1.4, k, k, pick(['#8a857d', '#6a655f', '#a39b8e'])); }
}
const cartelObra = () => canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#ffd23f'; g.fillRect(0, 0, w, h); g.fillStyle = '#17181b'; g.fillRect(14, 14, w - 28, h - 28); g.fillStyle = '#ffd23f'; g.textAlign = 'center'; g.font = '900 78px system-ui'; g.fillText('EN OBRAS', w / 2, 112); g.fillStyle = '#fff'; g.font = '600 34px system-ui'; g.fillText('Disculpen el agujero', w / 2, 172); g.fillText('Fin previsto: ya veremos', w / 2, 216); });
function quitaRota() { if (ROTA.g) { scene.remove(ROTA.g); ROTA.g.traverse(o => { if (o.isMesh && o.geometry && !o.isSkinnedMesh) o.geometry.dispose(); }); } Object.assign(ROTA, { g: null, fase: 0, fuego: null, pluma: null, gente: null }); }
function ponRota(fase) {
  quitaRota(); ROTA.fase = fase; if (!fase) return; const q = sede(), g = ROTA.g = new THREE.Group(), B = new Batch(), F = new Batch(), R = new Batch(); g.position.set(q.x, 0, q.z); g.rotation.y = q.a; rotos(q, B, F, fase > 1);
  if (fase > 1) {
    const e = andamio(q, B, R, F); valla(q, B); g.add(ROTA.pluma = pluma(e)); g.add(R.mesh(new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: .62, side: THREE.DoubleSide, depthWrite: false }), false));
    const l = new THREE.Mesh(new THREE.PlaneGeometry(5, 2.5), new THREE.MeshBasicMaterial({ map: cartelObra(), side: THREE.DoubleSide })); l.position.set(-8, 3.4, q.hd + 6.1); g.add(l); B.box(-10, 1.6, q.hd + 6, .12, 3.2, .12, '#7c838b').box(-6, 1.6, q.hd + 6, .12, 3.2, .12, '#7c838b');
    const G = ROTA.gente = new THREE.Group(); for (const [x, z, a] of [[2.6, q.hd + 3, .4], [-3.4, q.hd + 3.6, 2.4], [-2.2, q.hd + 2.6, -.8]]) { const p = makePerson('#e58a1f', '#2b3f5c', '#e8c33a', { v: Math.abs(x * 3 | 0) }); p.position.set(x, 0, z); p.rotation.y = a; const c = new THREE.Mesh(new THREE.SphereGeometry(.15, 10, 6, 0, 6.3, 0, 1.6), new THREE.MeshLambertMaterial({ color: '#f2d02c' })); c.position.y = 1.71; c.scale.set(1, .9, 1.15); p.add(c); G.add(p); } g.add(G);
  }
  const f = ROTA.fuego = F.p.length ? F.mesh(brilla(), false) : null; g.add(B.mesh(liso(), true)); if (f) g.add(f); scene.add(g);
}
// el choque: bola de fuego, cascotes, sacudida y humo
function revienta(x, y, z) {
  const q = sede(); Snd.boom(); setTimeout(() => Snd.boom(), 260); setTimeout(() => Snd.crash(1), 520); luzBreve(x, z, 90, 5, 2.4);
  fx.splice(0).forEach(f => scene.remove(f.m)); for (let i = 0; i < (gfx.low ? 30 : 95); i++) { const a = rand(0, 6.28), v = rand(4, 24), k = Math.random(); particle(q.x + Math.sin(a) * (q.hw + rand(1, 6)), y + rand(-10, 10), q.z + Math.cos(a) * (q.hd + rand(1, 6)), k < .3 ? '#fff0b8' : k < .55 ? '#ffb02e' : k < .8 ? '#ff5a14' : '#3a322c', rand(5, 13), Math.sin(a) * v, rand(-3, 15), Math.cos(a) * v, rand(1.2, 3.4), 0); }
  for (let i = 0; i < 3; i++) burst(x + rand(-8, 8), y + rand(-7, 7), z + rand(-8, 8), ['#ff5400', '#ffbd00', '#fff2c8', '#2b2622'], gfx.low ? 6 : 14, 26, 2.6);
  S.torre = 1; ponRota(1); ROTA.humo = 60; if (dist(P, q) < 34 && !P.air) hurt(35);
}
escucha('vida', dt => {
  const f = S.torre || 0; if (f !== ROTA.fase) ponRota(f); if (!f || P.inside) return; const q = sede(), d = dist(P, q);
  if (ROTA.pluma) ROTA.pluma.rotation.y = Math.sin(T * .06) * 1.5; if (ROTA.gente) ROTA.gente.visible = d < 90;
  if (f === 1 && d < 900) { if (ROTA.fuego) ROTA.fuego.material.color.setScalar(.75 + .25 * Math.sin(T * 11) * Math.sin(T * 7.3)); if (Math.random() < dt * (gfx.low ? 5 : 14)) { const a = rand(0, 6.28); particle(q.x + Math.sin(a) * q.hw, q.golpe + rand(-8, 14), q.z + Math.cos(a) * q.hd, pick(['#2b2826', '#45403c', '#5c5650']), rand(3, 6.5), rand(1, 5), rand(5, 10), rand(-2, 2), rand(3, 5), 0); } }
});

export { ponRota, revienta, sede };
