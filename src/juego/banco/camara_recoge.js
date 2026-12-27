/* Coger el botín a la vista: se trae la bolsa al costado, se abre la cremallera, las manos van al objeto de verdad, lo levantan con su peso y lo meten dentro.
   Vale para el jugador y para su pareja. Lo cogido desaparece de su sitio.
   cogeRC(quien, { de: [x, alto, z] en metros de la planta, giro, objeto, pesa: 0..1, bolsa, cosa, quita(), repon(), alMeter(entra), cine }) */
import { angDiff, clamp, rand } from '../../nucleo/utiles.js';
import { SOTANO } from '../../contenido/banco.js';
import { P, T, input, mate } from '../../nucleo/estado.js';
import { lin } from '../../motor/gfx.js';
import { animatePerson } from '../../personajes/persona.js';
import { Snd } from '../../motor/audio.js';
import { alcanza, hundeC, remata } from '../../personajes/cuerpo.js';
import { updateHead } from '../../personajes/rostro.js';
import { OX_B } from '../banco_plano.js';
import { AU } from './camara_oro.js';
import { bocaBolsa, cabeBolsa, estadoBolsa, meteBolsa, vistaBolsa } from './camara_billetes.js';
import { CC, encuadra, ruedaCC } from './camara_cine.js';
// tiempos: abrir la bolsa (solo si está cerrada), alcanzar, agarrar, levantar, llevar a la boca, soltar y acabar
const T_ABRE = .95, F_AL = .42, F_AG = .6, F_SU = 1.08, F_BO = 1.5, F_SO = 1.68, F_FIN = 1.95;
const sua = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, vO = new THREE.Vector3(), vB = new THREE.Vector3(), vP = new THREE.Vector3(), vI = new THREE.Vector3(), vD2 = new THREE.Vector3(), POLOS_RC = [new THREE.Vector3(-1, -.7, -.25), new THREE.Vector3(1, -.7, -.25)];

/* ---------- los lingotes que se pueden coger ---------- */
const LG = { idos: [], t: -1, x: 0, z: 0, q: null, cero: new THREE.Matrix4().makeScale(0, 0, 0) };
// el más alto que tengas a mano; los de las carretas se mueven con ellas
function lingoteCerca(x, z, carretas, ahora) {
  if (!ahora && T - LG.t < .12 && Math.hypot(x - LG.x, z - LG.z) < .05) return LG.q; let q = null, m = -9;
  const mira = (l, im, dx, dz) => { if (im) for (let i = 0; i < l.length; i++) { const e = l[i]; if (e[1] < .25 || e[1] > 1.62 || e.ido) continue; const d = Math.hypot(e[0] + dx - x, e[2] + dz - z); if (d > 1.3) continue; const n = e[1] * 1.6 - d; if (n > m) { m = n; q = { e, i, im, x: e[0] + dx, y: e[1], z: e[2] + dz }; } } };
  for (const [l, im] of AU.mallas || []) mira(l, im, 0, 0); for (const c of carretas) if (c.lista) mira(c.lista, c.im, c.x, c.z); Object.assign(LG, { t: T, x, z, q }); return q;
}
function quitaLingote(q) { const m = new THREE.Matrix4(); q.im.getMatrixAt(q.i, m); q.e.ido = true; q.im.setMatrixAt(q.i, LG.cero); q.im.instanceMatrix.needsUpdate = true; LG.t = -1; const v = { q, m }; LG.idos.push(v); return v; }
function devuelve(v) { v.q.e.ido = false; v.q.im.setMatrixAt(v.q.i, v.m); v.q.im.instanceMatrix.needsUpdate = true; const i = LG.idos.indexOf(v); if (i >= 0) LG.idos.splice(i, 1); LG.t = -1; }
const reponLingotes = () => { while (LG.idos.length) devuelve(LG.idos[0]); };
// con el mismo tono que los del montón, que van en bloque y llevan el color por copia
const oroSuelto = geo => { const m = new THREE.InstancedMesh(geo, AU.mats.lingote, 1); m.setMatrixAt(0, new THREE.Matrix4()); m.setColorAt(0, lin('#ffcb55')); m.frustumCulled = false; return m; };

/* ---------- sonidos: cremallera, metal contra metal y golpe sordo ---------- */
const cremallera = () => Snd.con((ac, sal) => { const t = ac.currentTime, n = ac.createBufferSource(), b = ac.createBuffer(1, ac.sampleRate * .5, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) { const k = i / d.length; d[i] = (Math.random() * 2 - 1) * ((i / ac.sampleRate * (90 + 130 * k)) % 1 < .4 ? 1 : .15) * Math.sin(k * Math.PI); } const f = ac.createBiquadFilter(), g = ac.createGain(); f.type = 'bandpass'; f.frequency.setValueAtTime(2200, t); f.frequency.linearRampToValueAtTime(4600, t + .5); g.gain.value = .22; n.buffer = b; n.connect(f); f.connect(g); g.connect(sal); n.start(t); });
const tintin = (v, metal) => Snd.con((ac, sal) => { const t = ac.currentTime; for (const [f, a, d] of metal ? [[1460, .1, .5], [2510, .06, .32], [3920, .03, .2], [118, .3, .14]] : [[150, .22, .09], [320, .06, .05]]) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f * rand(.97, 1.03); g.gain.setValueAtTime(a * v, t); g.gain.exponentialRampToValueAtTime(.0005, t + d); o.connect(g); g.connect(sal); o.start(t); o.stop(t + d + .03); } });

/* ---------- la posaCoge en cada instante ---------- */
function posaCoge(p, R, dt) {
  const m = p.mesh, u = m.userData, t = R.t, esc = m.scale.y, B = estadoBolsa(p), abre = t < 0 ? 1 + t / T_ABRE : 1;
  p.a += angDiff(R.a, p.a) * Math.min(1, dt * 9); p.speed = 0; m.visible = true; m.position.set(p.x, SOTANO, p.z); m.rotation.set(0, p.a, 0, 'YXZ'); animatePerson(m, T, 0, false);
  const baja = sua(t / F_AL) * (1 - sua((t - F_AG) / (F_SU - F_AG))), y = R.y / esc, lejos = R.d / esc, gira = sua((t - F_SU + .12) / .42) * (1 - sua((t - F_SO) / .27)), tira = sua((t - F_AG) / .2) * (1 - sua((t - F_SU) / .3)) * R.o.pesa;
  u.torso.rotation.x += baja * clamp(.12 + (1.2 - y) * .75 + (lejos - .5) * 1.0, .08, 1.12) - tira * .2 + (t < 0 ? .16 * Math.sin(abre * Math.PI) : 0) + gira * .1; u.torso.rotation.y -= gira * .38 + (t < 0 ? .3 * Math.sin(abre * Math.PI) : 0); u.torso.rotation.z += gira * .09 * (1 + R.o.pesa); hundeC(m, baja * clamp((1.02 - y) * .5, .02, .34) + tira * .07 + gira * .03);
  // la bolsa va a la cadera y se abre al principio; al caer algo dentro, da un tirón
  B.frente = Math.max(B.frente, sua(abre * 1.9)); B.abre = Math.max(B.abre, sua(abre * 1.7 - .7)); B.quieta = 1.4; if (t > F_SO && !R.metido) { R.metido = true; B.tiron = .5 + R.o.pesa * .5; meteRC(p, R); } vistaBolsa(R.o.bolsa, p, dt);
  const libres = p.manosLibres, aire = p.quieto; p.manosLibres = p.quieto = true; if (p.gun) p.gun.visible = false; remata(m, dt, p, false); p.manosLibres = libres; p.quieto = aire;
  if (u.neck) { u.neck.rotation.x += baja * .12 + gira * .3 + (t < 0 ? .35 * Math.sin(abre * Math.PI) : 0) - tira * .12; u.neck.rotation.y += -gira * .55 - (t < 0 ? .45 * Math.sin(abre * Math.PI) : 0); } updateHead(m, 1, t < F_AG ? 'serio' : t < F_BO && R.o.pesa > .6 ? 'enfado' : t < F_SO ? 'serio' : 'alegre', null, dt);
  m.updateMatrixWorld(true); bocaBolsa(p, vB); m.worldToLocal(vB); vO.set(OX_B + R.o.de[0], SOTANO + R.o.de[1], R.o.de[2]); m.worldToLocal(vO);
  if (t < 0) {      // la izquierda sujeta la bolsa y la derecha corre la cremallera de punta a punta
    const k = sua(abre * 1.7 - .7), w = Math.sin(clamp(abre * 1.15, 0, 1) * Math.PI * .5); vD2.copy(vB); vD2.x -= .05; vD2.z += .2; alcanza(u.armL, u.elbL, vD2, POLOS_RC[0], w); vD2.copy(vB); vD2.y += .04; vD2.z += .2 - .4 * k; alcanza(u.armR, u.elbR, vD2, POLOS_RC[1], w * (1 - sua(abre * 6 - 5) * .7)); if (R.obj) { R.obj.position.copy(vO); R.obj.rotation.set(0, R.giro - p.a, 0); } return;
  }
  // recorrido del objeto: su sitio, el pecho, la boca de la bolsa, adentro
  const H = vP.copy(vO); if (t > F_AG) { vI.set(0, 1.16 - .05 * R.o.pesa, .37); const k = sua((t - F_AG) / (F_SU - F_AG)); H.lerp(vI, k); H.z += Math.sin(k * Math.PI) * .05; H.y += Math.sin(k * Math.PI) * .07; } else if (t > F_AL) H.y += Math.abs(Math.sin(t * 60)) * .004 * R.o.pesa;
  if (t > F_SU) { const k = sua((t - F_SU) / (F_BO - F_SU)); vI.copy(vB); vI.y += .13; H.lerp(vI, k); H.y += Math.sin(k * Math.PI) * .09; } if (t > F_BO) H.y -= .27 * Math.min(1, ((t - F_BO) / (F_SO - F_BO)) ** 2);
  const o = R.obj; if (o) { o.visible = t < F_SO; o.position.copy(H); const k = sua((t - F_AG) / .3); o.rotation.set(0, (R.giro - p.a) * (1 - k) + (t > F_SU ? sua((t - F_SU) / .4) * .5 : 0), 0, 'YXZ'); }
  const w = t < F_AL ? sua(t / F_AL) : t > F_BO ? 1 - sua((t - F_BO - .06) / .3) : 1, L = R.o.medio || .15; if (w > .01) for (const s of [-1, 1]) { vD2.set(s * (L + .05 + (t < F_AL ? .07 * (1 - w) : 0)), .075, -.05).add(t < F_AL ? vO : H); if (t > F_BO) vD2.y = Math.max(vD2.y, vB.y + .16); alcanza(s < 0 ? u.armL : u.armR, s < 0 ? u.elbL : u.elbR, vD2, POLOS_RC[s < 0 ? 0 : 1], w); }
}
function meteRC(p, R) { const o = R.o; R.entra = meteBolsa(o.bolsa, o.cosa, p); tintin(p === P ? 1 : .45, o.metal && o.bolsa.cosas.length > 1); if (p === P) CC.temblor = Math.max(CC.temblor, .5 * o.pesa); if (o.alMeter) o.alMeter(R.entra); }
function guardaObj(R) { if (R.obj && R.obj.parent) R.obj.parent.remove(R.obj); R.obj = null; }
// si no llegó a la bolsa, vuelve a su sitio
function sueltaCoge(p) { const R = p.rec; if (!R) return; p.rec = null; guardaObj(R); if (!R.metido && R.o.repon) R.o.repon(); if (p.ocio === R.fn) p.ocio = null; if (p.gun && p === P) p.gun.visible = true; }
function avanzaCoge(p, R, dt, v) {
  const t0 = R.t; R.t += dt * v; if (t0 < -.6 && R.t >= -.6) cremallera(); if (t0 < F_AG && R.t >= F_AG && !R.quitado) { R.quitado = true; if (R.o.quita) R.o.quita(); if (R.o.metal) tintin(.5, true); if (!R.obj) p.mesh.add(R.obj = R.o.objeto); }
  posaCoge(p, R, Math.min(dt, .05));
}
/* devuelve false si no cabe (y lo dice la propia bolsa) */
function cogeRC(p, o) {
  if (p.rec || p.car || p.dead) return false; if (!cabeBolsa(o.bolsa, o.cosa)) { if (p === P) meteBolsa(o.bolsa, o.cosa, p); return false; }
  const B = estadoBolsa(p), dx = OX_B + o.de[0] - p.x, dz = o.de[2] - p.z, R = p.rec = { o, t: B.abre > .9 && B.frente > .9 ? 0 : -T_ABRE, a: Math.atan2(dx, dz), d: Math.hypot(dx, dz), y: o.de[1], giro: o.giro || 0, obj: null, metido: false, quitado: false, v: 1 + Math.min(.35, o.bolsa.cosas.length * .06) };
  if (!o.quita) p.mesh.add(R.obj = o.objeto);      // lo que no estaba suelto se ve ya en su sitio
  if (p === P) { P.vx = P.vz = P.speed = 0; P.agachado = false; }
  R.fn = dt => { if (p.rec !== R) return false; if (p.dead || p.stun > 0) { sueltaCoge(p); return false; } avanzaCoge(p, R, dt, R.v); if (R.t > F_FIN || R.metido && p === P && Math.hypot(input.x, input.y) > .3) { sueltaCoge(p); return p !== P; } return true; };
  if (p === P && o.cine) cineCoge(R); else p.ocio = R.fn; return true;
}
/* la primera vez, en primer plano: cremallera, manos, peso y adentro */
function cineCoge(R) {
  const m = () => P.mesh, w = (x, y, z) => { vI.set(x, y, z); m().localToWorld(vI); return [vI.x - OX_B, vI.y - SOTANO, vI.z]; }, cam = (a, b, f) => encuadra(...w(...a), ...w(...b), f), fin = () => { if (!R.metido) { if (!R.quitado) { R.quitado = true; if (R.o.quita) R.o.quita(); } R.metido = true; meteRC(P, R); } sueltaCoge(P); };
  ruedaCC([{ hasta: () => R.t >= F_FIN, cam: () => { const t = R.t, s = [R.o.de[0], R.o.de[1], R.o.de[2]]; m().updateMatrixWorld(true);
    if (t < 0) { bocaBolsa(P, vB); m().worldToLocal(vB); const b = [vB.x, vB.y, vB.z]; cam([b[0] - .75, b[1] + .42, b[2] + .5 + t * .1], b, 42); }
    else if (t < F_AG + .12) { const q = w(.5, 0, 0), a = [q[0] - (P.x - OX_B), q[2] - P.z], f = Math.hypot(...a) || 1; encuadra(s[0] + a[0] / f * .62, s[1] + .3 - t * .1, s[2] + a[1] / f * .62, s[0], s[1] + .04, s[2], 36); }
    else if (t < F_SU + .16) cam([.5, 1.5, 1.5 - (t - F_AG) * .3], [0, 1.36, .15], 46);
    else { bocaBolsa(P, vB); m().worldToLocal(vB); cam([vB.x - .55, vB.y + .72, vB.z + .42], [vB.x, vB.y - .02, vB.z], 44); } },
  cada: dt => avanzaCoge(P, R, dt, R.t < 0 ? .8 : R.t < F_AG ? .55 : R.t < F_SU ? .5 : .62) }], fin, { corte: true });
}

/* ---------- la pareja llena la suya ----------
   Va a una carreta que no sea la tuya, coge hasta llenar y vuelve contigo. Si hay tiros, primero dispara. */
const PAR = { bolsa: null, c: null, t: 0, atasco: 0, pausa: 0 };
function llenaPareja(dt, carretas, geo, activa) {
  const m = mate; if (!activa || !m.mesh || m.room !== P.inside || !PAR.bolsa) { if (m.rec) sueltaCoge(m); m.ocio = null; return; }
  m.ocio = dt2 => {
    if (!m.room || m.room !== P.inside) { if (m.rec) sueltaCoge(m); m.ocio = null; return false; }      // habéis salido del banco a medio coger
    if (m.rec) { if (m.aim) { sueltaCoge(m); return false; } return m.rec.fn(dt2); } if (PAR.bolsa.cosas.length >= PAR.bolsa.maxLing || m.aim) return false; if ((PAR.pausa -= dt2) > 0 && PAR.c) return quieta(m, dt2);
    if (!PAR.c || PAR.atasco > 5) { const L = carretas.filter(c => !c.movil && c !== PAR.c).sort((a, b) => Math.hypot(b.x + OX_B - P.x, b.z - P.z) - Math.hypot(a.x + OX_B - P.x, a.z - P.z)); PAR.c = L[0]; PAR.atasco = 0; }
    const c = PAR.c, gx = OX_B + c.x + (c.x < 5 ? 1.12 : -1.12), d = Math.hypot(gx - m.x, c.z - m.z); if (d > .3) { PAR.atasco += dt2; const v = Math.min(3.6, .6 + d * 2.2), a = Math.atan2(gx - m.x, c.z - m.z); m.a += angDiff(a, m.a) * Math.min(1, dt2 * 8); m.x += Math.sin(a) * v * dt2; m.z += Math.cos(a) * v * dt2; m.speed = v; if (m.room.paso) m.room.paso(m); return quieta(m, dt2, v); }
    PAR.atasco = 0; const q = lingoteCerca(m.x - OX_B, m.z, carretas, true); if (!q) { PAR.atasco = 9; return quieta(m, dt2); } let ido = null; PAR.pausa = rand(.25, .7);
    cogeRC(m, { de: [q.x, q.y, q.z], giro: q.e[3], objeto: oroSuelto(geo), pesa: 1, metal: true, bolsa: PAR.bolsa, cosa: { n: 'Lingote', valor: VALOR_LINGOTE, peso: 12, t: 'lingote' }, quita: () => { ido = quitaLingote(q); }, repon: () => { if (ido) devuelve(ido); } }); return true;
  };
}
function quieta(m, dt, v) { const g = m.mesh; m.speed = v || 0; if (m.gun) m.gun.visible = false; g.position.set(m.x, SOTANO, m.z); g.rotation.set(0, m.a, 0, 'YXZ'); animatePerson(g, T + 1, m.speed, false); vistaBolsa(PAR.bolsa, m, dt); updateHead(g, 4, 'serio', null, dt); remata(g, dt, m, false); return true; }
const VALOR_LINGOTE = 950000;

export { PAR, VALOR_LINGOTE, cogeRC, devuelve, lingoteCerca, llenaPareja, oroSuelto, quitaLingote, reponLingotes, sueltaCoge };
