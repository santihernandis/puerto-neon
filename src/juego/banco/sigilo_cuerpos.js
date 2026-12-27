/* Sigilo, segunda parte: derribar por la espalda, arrastrar y esconder cuerpos, lo que sueltan los guardias y los carros de papel donde cabe un guardia… o tú. */
import { angDiff, clamp, dist } from '../../nucleo/utiles.js';
import { escucha, toast } from '../../nucleo/eventos.js';
import { P, S, T, peds } from '../../nucleo/estado.js';
import { scene } from '../../motor/escena.js';
import { Batch } from '../../motor/gfx.js';
import { animatePerson } from '../../personajes/persona.js';
import { Snd } from '../../motor/audio.js';
import { pisoDe } from '../../motor/colisiones.js';
import { remata } from '../../personajes/cuerpo.js';
import { knock } from '../../personajes/peatones.js';
import { dropRag, rags } from '../../personajes/ragdoll.js';
import { updateHead } from '../../personajes/rostro.js';
import { updatePlayerPose } from '../../personajes/gestos.js';
import { tapado_ } from '../banco_plano.js';
import { espaldaDe, sinDelito, teHaVisto } from './sigilo_equipo.js';
/* carros de papel para triturar: [x, z, giro (hacia dónde se abre)]; tapan como un parapeto y en cada uno caben dos cuerpos */
const CARROS_S = [[-6.4, 11.45, Math.PI], [4.6, -3.62, Math.PI], [3.42, -15.3, -Math.PI / 2]], CS = { cuerpos: [], sueltos: [], tapas: [], dentro: null };
function muebleCarros(K) {
  K.hojas('sig_carro', 1, 2, 256, 128, (g, i) => {
    g.fillStyle = i ? '#d9cfae' : '#e8e4d8'; g.fillRect(0, 0, 256, 128); g.strokeStyle = '#2c4a3a'; g.lineWidth = 6; g.strokeRect(6, 6, 244, 116); g.fillStyle = '#2c4a3a'; g.textAlign = 'center';
    if (i) { g.font = '700 21px system-ui, sans-serif'; ['NO METER GRAPAS,', 'CLIPS NI BECARIOS', '(ya pasó una vez)'].forEach((t, k) => g.fillText(t, 128, 44 + k * 28)); } else { g.font = '800 30px system-ui, sans-serif'; g.fillText('PAPEL PARA', 128, 50); g.fillText('TRITURAR', 128, 84); g.font = '600 14px system-ui, sans-serif'; g.fillText('Vaciado: martes, si hay ganas', 128, 108); }
  });
  CS.tapas = CARROS_S.map(([x, z, a], i) => {
    const s = Math.sin(a), c = Math.cos(a), en = (u, v) => [x + u * c + v * s, z - u * s + v * c], pon = (u, y, v, w, h, d, col, k) => { const [X, Z] = en(u, v); K.g(X, y, Z, w, h, d, a, col, k); };
    const W = 1.24, D = .74, H = .98; for (const [u, v, w, d] of [[0, D / 2 - .02, W, .04], [0, -D / 2 + .02, W, .04], [W / 2 - .02, 0, .04, D - .08], [-W / 2 + .02, 0, .04, D - .08]]) pon(u, .16, v, w, H - .16, d, '#2f5a45'); pon(0, .14, 0, W - .04, .05, D - .04, '#274b3a');
    for (const [u, v] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) { const [X, Z] = en(u * (W / 2 - .12), v * (D / 2 - .1)); K.cil(X, .1, Z, .02, .02, .07, '#8e959c', 6, 'metal'); const q = new THREE.CylinderGeometry(.055, .055, .035, 10); q.rotateZ(Math.PI / 2); q.rotateY(a); q.translate(0, .056, 0); K.geo(X, Z, q, '#17181a'); }
    for (const u of [-.42, 0, .42]) pon(u, .2, D / 2 + .006, .05, H - .28, .02, '#264a39'); pon(0, .86, D / 2 + .05, .7, .03, .03, '#aab0b6', 'metal'); for (const u of [-.33, .33]) pon(u, .86, D / 2 + .025, .03, .03, .05, '#aab0b6', 'metal');
    const papel = K.r; for (let k = 0; k < 16; k++) { const [X, Z] = en((papel() - .5) * (W - .36), (papel() - .5) * (D - .3)); K.g(X, .74 + papel() * .1, Z, .21, .006, .29, a + papel() * 3, ['#f1eee4', '#e3dccb', '#dfe6ea'][k % 3]); }
    { const [X, Z] = en(-.21, D / 2 + .022); K.hojaPared('sig_carro', 0, X, .56, Z, .36, .18, a); const [X2, Z2] = en(.21, D / 2 + .022); K.hojaPared('sig_carro', 1, X2, .56, Z2, .34, .17, a); }
    K.solido(x, z, Math.abs(c) > .5 ? W : D, Math.abs(c) > .5 ? D : W, 1.04);
    const t = new THREE.Group(), B = new Batch(); B.box(0, .02, D / 2, W + .04, .04, D + .03, '#35664f'); B.box(0, .05, D / 2, W - .3, .025, D - .24, '#2f5a45'); B.box(0, .045, D - .03, .3, .035, .04, '#1c2f26'); const m = new THREE.Mesh(B.geo(), new THREE.MeshLambertMaterial({ vertexColors: true })); m.castShadow = true; t.add(m); const [X, Z] = en(0, -D / 2); t.position.set(X, K.suelo(x, z) + H, Z); t.rotation.set(0, a, 0, 'YXZ'); K.suelto(x, z, t); return { t, k: 0, abre: 0, n: 0, x, z, i };
  });
}
const carroCerca = (x, z, r) => { let b = null, d = r; for (const c of CS.tapas) { const e = Math.hypot(c.x - x, c.z - z); if (e < d) { d = e; b = c; } } return b; };
const ruidoTapa = () => Snd.con((ac, sal) => { const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(190, t); o.frequency.exponentialRampToValueAtTime(70, t + .16); g.gain.setValueAtTime(.16, t); g.gain.exponentialRampToValueAtTime(.001, t + .2); o.connect(g); g.connect(sal); o.start(t); o.stop(t + .21); });

/* ---------- caídos ---------- */
escucha('cae armado', (p, r) => {
  if (!p.room || !p.room.sigilo) return; r.life = 1e9; const b = { r, p, visto: !!p.room.alarma, oculto: false, falta: T + 45, llama: 0 }; CS.cuerpos.push(b); if (p.sig) p.sig.muerto = true;
  // lo que lleva encima: el primero, la tarjeta; el segundo, la radio; los demás, cargadores
  const BK_ = p.room, hay = k => CS.sueltos.some(q => q.k === k), k = !BK_.tarjeta && !hay('tarjeta') ? 'tarjeta' : !BK_.radio && !hay('radio') ? 'radio' : 'balas', B = new Batch();
  if (k === 'tarjeta') { B.box(0, .012, 0, .16, .008, .1, '#f2efe6'); B.box(0, .018, -.03, .16, .004, .025, '#2f6b4f'); B.box(-.045, .018, .012, .04, .004, .045, '#c98f6c'); B.box(.03, .018, .012, .07, .004, .008, '#3a3f46'); } else if (k === 'radio') { B.box(0, .025, 0, .09, .05, .18, '#17191c'); B.box(0, .053, .03, .06, .006, .06, '#2b2f35'); B.box(0, .053, -.045, .05, .006, .03, '#5fe08a'); B.cyl(.03, .03, -.15, .008, .005, .13, '#0c0d0e', 6, 'z'); } else for (const s of [-1, 1]) { B.box(s * .045, .02, 0, .035, .035, .13, '#2a2d32'); B.box(s * .045, .022, .07, .022, .022, .012, '#c79a4a'); }
  const m = new THREE.Mesh(B.geo(), new THREE.MeshLambertMaterial({ vertexColors: true })), h = new THREE.Mesh(new THREE.RingGeometry(.2, .24, 20), new THREE.MeshBasicMaterial({ color: '#3ee6e0', transparent: true, opacity: .7, depthWrite: false })); h.rotation.x = -Math.PI / 2; h.position.y = .015; const g = new THREE.Group(); g.add(m, h); g.position.set(p.x - Math.cos(p.a) * .55, pisoDe(p.room, p.x, p.z) + .01, p.z + Math.sin(p.a) * .55); if (!BK_.pisable(g.position.x, g.position.z)) g.position.set(p.x, g.position.y, p.z); g.rotation.y = p.a + 1; scene.add(g); CS.sueltos.push({ k, g, t: T });
});
escucha('cae', p => { if (!p.room || !p.room.sigilo || p.agente) return; const r = rags.find(q => q.mesh === p.mesh); if (r) { r.life = 1e9; CS.cuerpos.push({ r, p, visto: !!p.room.alarma, oculto: false, falta: 1e12 }); } });
function recogeSueltos(BK_) {
  for (let i = CS.sueltos.length - 1; i >= 0; i--) { const q = CS.sueltos[i]; q.g.children[1].material.opacity = .45 + .3 * Math.sin(T * 5); if (T - q.t < .9 || P.dead || Math.hypot(q.g.position.x - P.x, q.g.position.z - P.z) > .95 || Math.abs(q.g.position.y - pisoDe(BK_, P.x, P.z)) > 1) continue;
    scene.remove(q.g); CS.sueltos.splice(i, 1); P.recoge = .55; if (q.k === 'tarjeta') { BK_.tarjeta = true; Snd.metro('pago'); toast('Tarjeta de vigilante.\nAbre casi todo, menos lo que importa', 3); } else if (q.k === 'radio') { BK_.radio = true; Snd.metro('pago'); toast('Radio de vigilante.\nOyes lo que dicen… y puedes contestar', 3.2); } else { S.ammo.pistola = (S.ammo.pistola || 0) + 12; Snd.coin(); toast('Dos cargadores\n+12 balas de pistola'); } }
}
const sitioCs = b => b.r.p.hL, cuerpoCerca = r => { let q = null, d = r; for (const b of CS.cuerpos) if (!b.oculto && rags.includes(b.r) && b.r.t > .9) { const e = dist(sitioCs(b), P); if (e < d) { d = e; q = b; } } return q; };
function cogeCs(b) { P.arrastra = b; P.agachado = true; P.run = false; P.manosLibres = true; if (P.gun) P.gun.visible = false; toast('Andando lo arrastras.\nEn un carro de papel no lo ve nadie', 2.6); }
function sueltaCs() { if (!P.arrastra) return; P.arrastra = null; P.manosLibres = false; P.manosEn = null; if (P.gun) P.gun.visible = true; }
// el cuerpo cuelga de tus manos por las muñecas y lo demás va a rastras
function tiraDelCuerpo() {
  const b = P.arrastra; if (!b) return; const r = b.r; if (P.dead || P.car || P.ocio || P.stun > 0 || !rags.includes(r) || !P.inside || !P.inside.sigilo) return sueltaCs();
  P.agachado = true; P.manosLibres = true; P.manosEn = [[1, .13, .72, .3, .9, -.2, -.3]]; if (P.gun) P.gun.visible = false; const a = P.a + Math.PI, y = pisoDe(P.inside, P.x, P.z) + .4, fx_ = Math.sin(a), fz = Math.cos(a); r.rest = false; r.t = Math.min(r.t, 8);
  for (const [n, s] of [['wL', 1], ['wR', -1]]) { const X = P.x + fx_ * .46 + fz * s * .13, Z = P.z + fz * .46 - fx_ * s * .13; r.p[n].set(X, y, Z); r.q[n].copy(r.p[n]); }
  if (r.pool) { scene.remove(r.pool); r.pool = null; r.kind = 'blast'; }
}
function esconde(b, c) { sueltaCs(); const i = rags.indexOf(b.r); if (i >= 0) dropRag(i); b.oculto = true; c.n++; c.abre = T + .9; ruidoTapa(); toast(c.n > 1 ? 'Carro lleno.\nAquí ya no cabe nadie más' : 'Al carro.\nHasta el martes no lo vacían'); }
/* ---------- esconderse dentro ---------- */
function metete(c, BK_) {
  if (peds.some(p => p.sig && p.sig.ve > 0)) return toast('Ahora no: te están viendo'); c.abre = T + .7; ruidoTapa(); P.oculto = c; P.vx = P.vz = P.speed = 0; let t = 0;
  P.ocio = dt => { t += dt; P.agachado = true; P.speed = 0; P.mesh.visible = false; if (P.dead || BK_.alarma || !P.oculto) { P.oculto = null; P.mesh.visible = true; c.abre = T + .7; ruidoTapa(); return false; } if (t > 1.2 && !(t % 14 > dt)) toast('Huele a factura de 1997'); return true; };
}
/* ---------- derribo por la espalda ---------- */
const presa = () => { if (!P.agachado || P.arrastra || P.ocio) return null; let q = null, d = 1.55; for (const p of peds) if (p.room === P.inside && (p.agente || p.f && p.f.q === 'empleado') && !p.down && !(p.act && p.act.k !== 'mira') && p.pose !== 'banco') { const e = dist(p, P); if (e < d && espaldaDe(p, P) && !teHaVisto(p) && !tapado_(p, P)) { d = e; q = p; } } return q; };
function derriba_s(p) {
  let t = 0, hecho = false; const x0 = P.x, z0 = P.z, a0 = P.a; if (p.sig) p.sig.preso = true; p.act = null; p.flee = 0;
  P.ocio = dt => {
    t += dt; const m = P.mesh, k = clamp(t / .28, 0, 1); if (!hecho) { p.hold = .5; p.speed = 0; p.a += Math.sin(t * 22) * .02; p.pose = t > .3 ? 'miedo' : null; }
    const fin = t > 1.45 || P.dead; if (fin) { P.manosEn = null; P.manosLibres = false; if (P.gun) P.gun.visible = true; P.agachado = !P.dead; P.agK = .2; return false; }
    if (!hecho) { P.x = x0 + (p.x - Math.sin(p.a) * .44 - x0) * k; P.z = z0 + (p.z - Math.cos(p.a) * .44 - z0) * k; P.a = a0 + angDiff(p.a, a0) * k; P.mx = P.x; P.mz = P.z; }
    if (t > 1 && !hecho) { hecho = true; const s = Math.sin(p.a), c = Math.cos(p.a); sinDelito(() => knock(p, 9999, true, { x: s * .5, y: .1, z: c * .5, kind: 'blast' })); if (P.inside && P.inside.ruido) P.inside.ruido(P.x, P.z, 2.6, 'mudo'); }
    P.vx = P.vz = P.speed = 0; m.visible = true; m.position.set(P.x, pisoDe(P.inside, P.x, P.z), P.z); m.rotation.set(0, P.a, 0, 'YXZ'); P.manosLibres = true; if (P.gun) P.gun.visible = false; P.aimT = 0; P.pose = null;
    const q = hecho ? clamp(1 - (t - 1) * 3, 0, 1) : k; P.manosEn = [[q, .08, 1.5, .36, .9, -.35, .1]]; animatePerson(m, T, 0, false); updatePlayerPose(dt); updateHead(m, 1, 'enfado', null, dt); remata(m, dt, P, false); return true;
  }; Snd.con((ac, sal) => { const t_ = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(150, t_ + .12); o.frequency.linearRampToValueAtTime(95, t_ + .8); g.gain.setValueAtTime(.0001, t_); g.gain.linearRampToValueAtTime(.035, t_ + .2); g.gain.exponentialRampToValueAtTime(.0005, t_ + .95); o.connect(g); g.connect(sal); o.start(t_); o.stop(t_ + 1); });
}
// lo que va antes que cualquier otra acción
function contextoCuerpos(x, z, BK_) {
  const o = (label, run) => ({ label, run }); if (P.oculto) return o('Salir del carro', () => { P.oculto = null; }); if (P.ocio) return null; const c = carroCerca(x, z, 1.75);
  if (P.arrastra) { const b = P.arrastra; return c && c.n < 2 ? { ...o('Meterlo en el carro', () => esconde(b, c)), also: o('Soltar el cuerpo', sueltaCs) } : o('Soltar el cuerpo', sueltaCs); }
  if (BK_.alarma) return null; const p = presa(); if (p) return o('Derribar por la espalda', () => derriba_s(p)); const b = cuerpoCerca(1.7); if (b) return o('Arrastrar el cuerpo', () => cogeCs(b));
  return c && P.agachado && !c.n ? o('Esconderte en el carro', () => metete(c, BK_)) : null;
}
function cadaCuerpos(dt, BK_) { tiraDelCuerpo(); recogeSueltos(BK_); for (const c of CS.tapas) { c.k = clamp(c.k + (T < c.abre ? dt * 4 : -dt * 3), 0, 1); c.t.rotation.x = -c.k * 1.25; } }
function limpiaCuerpos() { sueltaCs(); P.oculto = null; for (const q of CS.sueltos) scene.remove(q.g); CS.cuerpos.length = CS.sueltos.length = 0; for (const c of CS.tapas) { c.n = c.k = c.abre = 0; } }

export { CS, cadaCuerpos, contextoCuerpos, limpiaCuerpos, muebleCarros, sitioCs };
