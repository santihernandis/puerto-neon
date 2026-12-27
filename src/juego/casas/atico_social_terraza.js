/* Terraza sobre la plaza: peto de vidrio con un tramo abierto, jacuzzi, tumbonas, comedor con brasero, barra, golf y guirnaldas. */
import { toast } from '../../nucleo/eventos.js';
import { P, S } from '../../nucleo/estado.js';
import { Batch, gfx, seeded } from '../../motor/gfx.js';
import { Snd } from '../../motor/audio.js';
import { back, closePanel, openPanel } from '../../motor/paneles.js';
import { POSES } from '../../personajes/gestos.js';
import { enciendeGrupo, pieza } from './plano.js';
import { asomar, cosaMano, posar, sentar, toma, tumbar } from './usos.js';
import { saltaCasa } from './casas.js';
import { AS_C, asAnima, asBotella, asCopa, asEst, asMarco, asOlivo, asRedondo, asSilla, asTaburete } from './atico_social_muebles.js';
function asPeto(K, x0, z0, x1, z1) {
  const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 1.7)), a = Math.atan2(-(z1 - z0), x1 - x0), ux = (x1 - x0) / L, uz = (z1 - z0) / L;
  for (let i = 0; i < n; i++) { const d = (i + .5) * L / n, x = x0 + ux * d, z = z0 + uz * d; K.g(x, .12, z, L / n - .09, .88, .018, a, '#cfe4ea', 'vidrio'); K.g(x, 0, z, L / n, .12, .09, a, '#2b2a2c'); K.g(x, 1.02, z, L / n, .05, .08, a, AS_C.laton, 'metal'); K.g(x, .135, z, L / n - .3, .012, .11, a, '#ffd59a', 'as_lT'); }
  for (let i = 0; i <= n; i++) { const d = i * L / n; K.g(x0 + ux * d, 0, z0 + uz * d, .06, 1.04, .06, a, AS_C.laton, 'metal'); }
}
/* ---------- borde: asomarse y saltar ---------- */
function asBorde(K, C) {
  asPeto(K, -15, -14.93, .6, -14.93); asPeto(K, 2.4, -14.93, 15, -14.93); asPeto(K, -14.93, -15, -14.93, -7.1); asPeto(K, 14.93, -7.1, 14.93, -15);
  K.c(1.5, .001, -14.5, 1.8, .025, .9, '#1c1d20', false, 'brillo'); for (let i = 0; i < 9; i++) K.g(.7 + i * .2, .027, -14.86, .1, .004, .2, .7, i % 2 ? '#e8c53a' : '#141416');
  for (const x of [.6, 2.4]) { K.cil(x, 0, -14.93, .05, .045, 1.12, AS_C.laton, 12, 'metal'); K.bola(x, 1.17, -14.93, .065, .065, .065, AS_C.laton, 10, 'metal'); }
  const cartel = K.tex('as_salto', 256, 128, g => { g.fillStyle = '#1c1d20'; g.fillRect(0, 0, 256, 128); g.strokeStyle = '#b9924c'; g.lineWidth = 6; g.strokeRect(6, 6, 244, 116); g.fillStyle = '#e4dccd'; g.textAlign = 'center'; g.font = '700 30px system-ui'; g.fillText('CAÍDA LIBRE', 128, 48); g.font = '17px system-ui'; g.fillText('Paracaídas recomendado.', 128, 80); g.fillText('Abogado, no incluido.', 128, 104); });
  K.cil(2.72, 0, -14.6, .02, .02, .95, AS_C.laton, 8, 'metal'); K.lamina(2.72, 1.14, -14.59, .52, .26, 0, cartel);
  C.usa({ x: 1.5, z: -14.3, r: .95, rotulo: 'Saltar al vacío', run: () => openPanel('El borde', 'No hay barandilla en este tramo.\nDebajo, la plaza entera.\n\nEn el aire, pulsa «Abrir paracaídas». O no.', [{ t: '¡Saltar!', f: () => { closePanel(); P.x = C.ox + 1.5; P.z = -14.3; saltaCasa(C, 6); } }, back('Mejor otro día')]) });
  for (const x of [-2.6, 4.4]) C.usa({ x, z: -14.3, r: 1.1, rotulo: 'Asomarse a la plaza', run: () => asomar(C, x, 1.9, -15.35, Math.PI, { atras: .95, dice: 'La plaza entera, y la gente del tamaño de garbanzos.' }) });
}
/* ---------- jacuzzi ---------- */
function asJacuzzi(K, C) {
  const E = asEst(C), x = -11.6, z = -11.4, F = asMarco(K, x, z);
  for (const s of [-1, 1]) { F.c(s * 1.35, 0, 0, .5, .56, 3.2, '#ffffff', 'as_nogal'); F.c(0, 0, s * 1.35, 2.2, .56, .5, '#ffffff', 'as_nogal'); F.p(s * 1.33, .56, 0, .56, .05, 3.22, '#ffffff', .012, 'as_marmol'); F.p(0, .56, s * 1.33, 2.1, .05, .56, '#ffffff', .012, 'as_marmol');
    F.c(s * 1.07, .02, 0, .04, .54, 2.18, '#bfe0e6'); F.c(0, .02, s * 1.07, 2.18, .54, .04, '#bfe0e6'); F.c(s * 1.611, .02, 0, .012, .03, 3.2, '#59d6e6', 'luz'); F.c(0, .02, s * 1.611, 3.2, .03, .012, '#59d6e6', 'luz'); }
  F.c(0, .012, 0, 2.14, .01, 2.14, '#6fc4d2', 'luz'); F.c(1.95, 0, 0, .6, .28, 1.2, '#ffffff', 'as_nogal'); F.solido(0, 0, 3.2, 3.2, .62);
  for (const [u, v] of [[1.3, 1.3], [1.36, -1.25]]) { F.cil(u, .61, v, .12, .12, .02, AS_C.laton, 'metal', 14); asCopa(F, u, .63, v, '#f0d98a'); } F.p(-1.25, .61, 1.25, .34, .14, .34, '#e4dccd', .04);
  const tx = K.tex('as_agua', 256, 256, g => { g.fillStyle = '#4fb7c9'; g.fillRect(0, 0, 256, 256); const r = seeded(5); g.lineWidth = 3; for (let i = 0; i < 150; i++) { g.strokeStyle = `rgba(235,255,255,${.15 + r() * .4})`; g.beginPath(); g.arc(r() * 256, r() * 256, 4 + r() * 18, r() * 6, r() * 6 + 2 + r() * 2); g.stroke(); } });
  const agua = new THREE.Mesh(new THREE.PlaneGeometry(2.16, 2.16), new THREE.MeshBasicMaterial({ map: tx, transparent: true, opacity: .72, depthWrite: false })); agua.rotation.x = -Math.PI / 2; agua.position.set(x, .47, z); agua.renderOrder = 4; K.suelto(x, z, agua);
  const nb = gfx.low ? 20 : 48, pb = new THREE.BufferGeometry(); pb.setAttribute('position', new THREE.BufferAttribute(new Float32Array(nb * 3), 3));
  const pts = new THREE.Points(pb, new THREE.PointsMaterial({ color: 0xf2feff, map: asRedondo(), size: .07, transparent: true, depthWrite: false })); pts.frustumCulled = false; K.suelto(x, z, pts);
  const mv = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .07, depthWrite: false }), bur = [], vap = [];
  for (let i = 0; i < nb; i++) bur.push({ a: i * 2.4, r: .2 + (i % 9) * .095, f: i * .37 });
  for (let i = 0; i < (gfx.low ? 5 : 10); i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.2, 8, 6), mv); K.suelto(x, z, m); vap.push({ m, a: i * 1.9, f: i * .29 }); }
  asAnima(C, (dt, t) => { tx.offset.set(Math.sin(t * .4) * .08, t * .05); agua.position.y = .47 + Math.sin(t * 2.6) * .006; bur.forEach((b, i) => { const q = (t * .9 + b.f) % 1; pb.attributes.position.setXYZ(i, x + Math.sin(b.a) * b.r, .48 + q * .09, z + Math.cos(b.a) * b.r); }); pb.attributes.position.needsUpdate = true; for (const v of vap) { const q = (t * .16 + v.f) % 1; v.m.position.set(x + Math.sin(v.a + q) * .7, .55 + q * 1.5, z + Math.cos(v.a * 1.3) * .7); v.m.scale.setScalar(Math.sin(q * Math.PI) * 1.1 + .05); } });
  F.foco(0, .9, 0, '#59d6e6', 2.4, { al: 4, g: 'asT' });
  C.usa({ x: -9.2, z: -11.4, r: 1, rotulo: 'Meterse en el jacuzzi', run: () => { Snd.soplo(.6, .18, 900); posar(C, { x: -12.15, z: -11.4, a: Math.PI / 2, y: .24, pose: 'asJacuzzi', salir: 'Salir del agua', dice: 'A 38 grados, sobre la plaza.\nAquí se le olvidó a Leandro la vista del juicio.', cada: dt => { S.hp = Math.min(100, S.hp + dt * 8); if ((E.glu = (E.glu || 0) - dt) < 0) { E.glu = .12 + Math.random() * .2; Snd.nota(90 + Math.random() * 120, .09, 'sine', .06, 0, 320); } } }); } });
}
function asTumbona(K, x, z) {
  const F = asMarco(K, x, z, Math.PI);      // v: hacia la plaza
  for (const u of [-.32, .32]) { F.c(u, .14, 0, .06, .08, 1.95, AS_C.nogal2); for (const v of [-.85, .8]) F.c(u, 0, v, .06, .16, .08, AS_C.nogal2); }
  F.p(0, .22, .22, .68, .12, 1.4, '#e4dccd', .05); F.inc(0, .27, -.48, .68, .72, .11, .85, '#e4dccd', .05); F.p(0, .34, .7, .66, .03, .34, '#27384a', .012); F.solido(0, 0, .72, 2, .5);
}
/* ---------- comedor exterior, brasero y barra ---------- */
function asBrasero(K, C) {
  const E = asEst(C), F = asMarco(K, -7.9, -8);
  F.c(0, 0, 0, 1.5, .84, .65, '#2a2a2e'); F.p(0, .84, 0, 1.6, .05, .72, '#ffffff', .012, 'as_marmol'); F.c(-.28, .89, 0, .82, .07, .5, '#141416'); for (let i = 0; i < 11; i++) F.c(-.64 + i * .072, .965, 0, .012, .012, .48, AS_C.acero, 'metal'); F.c(.5, .89, .05, .34, .02, .42, AS_C.nogal2); F.c(.45, .91, .05, .14, .04, .1, '#a8423c'); F.c(.6, .91, 0, .03, .015, .24, AS_C.acero, 'metal'); F.c(0, .15, .33, 1.3, .55, .012, '#17181b'); F.solido(0, 0, 1.6, .72, .9);
  const ascuas = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: 0xff6a1a, toneMapped: false }), lote = new Batch(); for (let i = 0; i < 22; i++) lote.add(new THREE.DodecahedronGeometry(.035).translate(-8.5 + (i % 6) * .13 + (i % 2) * .03, .945, -8.17 + (i / 6 | 0) * .11), '#ffffff'); ascuas.add(new THREE.Mesh(lote.geo(), m));
  const humo = [], mh = new THREE.MeshBasicMaterial({ color: 0xb8b4ae, transparent: true, opacity: .14, depthWrite: false }); for (let i = 0; i < 7; i++) { const h = new THREE.Mesh(new THREE.SphereGeometry(.13, 7, 5), mh); ascuas.add(h); humo.push(h); }
  K.suelto(-7.9, -8, ascuas); ascuas.visible = false;
  const luz = () => enciendeGrupo(C, 'asBrasa', E.brasa); C.apagadas.asBrasa = true; F.foco(-.3, 1.4, -.2, '#ff8c3a', 2.2, { al: 3.5, g: 'asBrasa' });
  let asa = -1;
  asAnima(C, (dt, t) => { ascuas.visible = E.brasa; if (!E.brasa) return; m.color.setHSL(.05 + Math.sin(t * 3) * .015, 1, .48 + Math.sin(t * 7) * .06); humo.forEach((h, i) => { const q = (t * .3 + i / 7) % 1; h.position.set(-8.18 + Math.sin(i * 2 + t) * .2 * q, 1.05 + q * 1.3, -8 - q * .5); h.scale.setScalar(.2 + q); }); if (asa >= 0) { asa += dt; if ((asa % .5) < dt) Snd.soplo(.35, .06, 3800); if (asa > 6) { asa = -2; toast('El chuletón está en su punto.'); Snd.nota(1100, .15, 'sine', .08); } } });
  C.usa({ x: -8.2, z: -8.9, r: .8, rotulo: () => !E.brasa ? 'Encender el brasero' : asa === -2 ? 'Comerse el chuletón' : asa >= 0 ? 'Vigilar las brasas' : 'Asar un chuletón', run: () => {
    if (!E.brasa) { E.brasa = true; luz(); Snd.soplo(.7, .16, 600); return; }
    if (asa === -2) { asa = -1; toma(C, { a: 0, seg: 4, hp: 35, objeto: cosaMano([0, 0, .03, .14, .045, .1, '#6e3222']), dice: 'Vuelta y vuelta, sal gorda y vistas.' }); E.brasa = false; luz(); return; }
    if (asa < 0) asa = 0; posar(C, { x: -8.2, z: -8.75, a: 0, pose: 'csManos', dura: 2.5, dice: 'Chisporrotea. Los vecinos de abajo ya huelen.' }); } });
}
function asComedor(K, C) {
  const F = asMarco(K, -5, -9.9);
  F.p(0, .71, 0, 2.6, .06, 1.1, '#ffffff', .015, 'as_nogal'); for (const u of [-1.05, 1.05]) { F.c(u, 0, 0, .1, .71, .7, '#2a2a2e'); F.c(u, 0, 0, .14, .04, .86, AS_C.laton, 'metal'); } F.c(0, .1, 0, 2.1, .06, .08, '#2a2a2e'); F.solido(0, 0, 2.6, 1.1, .78);
  F.c(0, .77, 0, 2.4, .006, .34, '#cfc3a8'); for (const u of [-.55, .55]) { F.torno(u, .776, 0, [[0, 0], [.07, 0], [.09, .2], [.08, .21]], '#cfe4ea', 'vidrio'); F.cil(u, .776, 0, .02, .02, .1, '#e4dccd'); F.bola(u, .9, 0, .016, .032, .016, '#ffb84a', 'as_lT', 6); F.foco(u, 1.05, 0, '#ffb060', .7, { al: 2.4, g: 'asT' }); }
  F.torno(0, .776, 0, [[0, 0], [.07, 0], [.18, .09], [.16, .1], [0, .05]], AS_C.laton, 'metal'); for (let i = 0; i < 9; i++) F.bola(Math.sin(i * 2) * .09, .87 + (i % 3) * .035, Math.cos(i * 2) * .07, .032, .032, .032, i % 2 ? '#5a2450' : '#7a9a3a', 'brillo', 6);
  for (const u of [-.75, .75]) for (const s of [-1, 1]) { F.cil(u, .776, s * .33, .13, .13, .012, '#e4dccd', 'brillo', 18); asCopa(F, u + .24, .77, s * .3, '#8a2a3a'); F.c(u - .17, .777, s * .33, .015, .006, .19, AS_C.acero, 'metal'); }
  for (const [x, z, a] of [[-5.75, -9, Math.PI], [-4.25, -9, Math.PI], [-5.75, -10.8, 0], [-4.25, -10.8, 0]]) { asSilla(K, x, z, a, '#cfc3a8'); C.usa({ x, z, r: .65, rotulo: 'Sentarse a la mesa', run: () => sentar(C, x, z, a, .45, { dice: 'Cena con la plaza de fondo. Falta quien pague.' }) }); }
}
function asBarraFuera(K, C) {
  const F = asMarco(K, 6.6, -8.7);
  F.c(0, 0, 0, 2.8, 1.02, .5, '#ffffff', 'as_nogal'); F.p(0, 1.02, -.04, 3, .06, .68, '#ffffff', .012, 'as_marmol'); F.c(0, .02, -.27, 2.8, .035, .02, '#7fe0d0', 'as_lT'); F.c(0, .15, -.265, 2.6, .8, .012, '#2a2a2e'); for (let i = 0; i < 13; i++) F.c(-1.2 + i * .2, .15, -.275, .03, .8, .012, AS_C.laton, 'metal'); F.solido(0, -.02, 3, .68, 1.08);
  F.torno(-.9, 1.08, .05, [[0, 0], [.12, 0], [.15, .22], [.13, .23], [.12, .05]], AS_C.acero, 'metal'); asBotella(F, -.9, 1.14, .05, '#2a4a2a'); for (let i = 0; i < 5; i++) asBotella(F, .3 + i * .16, 1.08, .14, ['#cfd9da', '#b98a2a', '#8a1f2c', '#33486a', '#cfd9da'][i]); for (let i = 0; i < 3; i++) asCopa(F, -.3 + i * .18, 1.08, -.12, ['#f0d98a', '#d9405a', '#8fd6d0'][i]);
  for (const u of [-.8, 0, .8]) asTaburete(K, 6.6 + u, -9.45);
  C.usa({ x: 6.6, z: -10.1, r: .7, rotulo: 'Tomar un granizado', run: () => toma(C, { pose: 'csBebe', a: 0, seg: 3.5, hp: 10, objeto: cosaMano([0, .02, .03, .07, .13, .07, '#8fe0d0']), dice: 'Granizado de hierbabuena.\nSe te congela la frente y te da igual.' }) });
  C.usa({ x: 7.8, z: -9.9, r: .7, rotulo: 'Sentarse en la barra', run: () => sentar(C, 7.4, -9.45, 0, .75) });
}
/* ---------- golf ---------- */
function asGolf(K, C) {
  const x = 11.2, z = -13.2, F = asMarco(K, x, z);
  F.c(0, 0, 0, 2.2, .025, 1.6, '#3f7a45'); F.c(0, .025, 0, 2, .004, 1.4, '#4c8a50'); F.cil(.1, .025, -.45, .008, .012, .05, '#e4dccd', 'liso', 6); F.bola(.1, .095, -.45, .026, .026, .026, '#ffffff', 'brillo');
  F.torno(.9, 0, .3, [[0, 0], [.14, 0], [.18, .26], [.165, .27], [.13, .08]], '#77767a'); for (let i = 0; i < 16; i++) F.bola(.9 + Math.sin(i * 2.4) * .09 * (i % 3) / 2, .2 + (i / 6 | 0) * .04, .3 + Math.cos(i * 2.4) * .09 * (i % 3) / 2, .026, .026, .026, '#ffffff', 'brillo', 6);
  F.torno(1.45, 0, .55, [[0, 0], [.13, 0], [.14, .75], [.12, .76], [.11, .1]], AS_C.cuero); for (const [a, b] of [[-.05, 0], [.04, .04], [.02, -.05]]) { F.cil(1.45 + a, .3, .55 + b, .008, .008, .75, AS_C.acero, 'metal', 6); F.p(1.45 + a + .03, 1.04, .55 + b, .1, .045, .06, '#2a2a2e', .02); }
  const bola = new THREE.Mesh(new THREE.SphereGeometry(.05, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff })); bola.visible = false; C.g.add(bola);
  const palo = cosaMano([0, -.42, .05, .022, .86, .022, AS_C.acero], [0, -.86, .12, .06, .045, .15, '#2a2a2e']);
  let v = null, n = 0; const RES = ['¡Fuente! Un turista aplaude sin saber a quién.', 'Ha caído en la terraza de un bar. Alguien tiene una tapa nueva.', 'Se la ha llevado una paloma al vuelo. Hoyo en uno, según ella.', 'Rebota en un toldo, en otro y en un tercero. Sin heridos.', 'Ni la ves caer. Trescientos metros, como mínimo, según tú.'];
  asAnima(C, dt => { if (!v) return; v.t += dt; v.y -= 9 * dt; bola.position.x += v.x * dt; bola.position.y += v.y * dt; bola.position.z += v.z * dt; if (v.t > 3.2) { v = null; bola.visible = false; toast(RES[n++ % RES.length], 3.5); } });
  C.usa({ x: 11.2, z: -12.3, r: .9, rotulo: 'Lanzar una bola', run: () => { if (v) return; let dado = false; posar(C, { x: x - .45, z: z - .45, a: Math.PI / 2, pose: 'asGolf', dura: 2.6, quieto: true, mano: palo,
    cuerpo: (q, t) => { const u = q.userData, k = t < 1 ? -t : t < 1.25 ? -1 + (t - 1) * 10 : Math.min(1.6, 1.5 + (t - 1.25)); for (const [arm, elb, s] of [[u.armL, u.elbL, -1], [u.armR, u.elbR, 1]]) { arm.rotation.set(-.55 - Math.abs(k) * .5, 0, -s * .28 + k * 1.15); elb.rotation.set(-.15, 0, 0); } if (t > 1.12 && !dado) { dado = true; Snd.nota(1900, .05, 'square', .14); Snd.soplo(.08, .2, 3000); bola.position.set(x + .1, .12, z - .45); bola.visible = true; v = { t: 0, x: (Math.random() - .5) * 5, y: 7.5, z: -13 - Math.random() * 5 }; } } }); } });
}
/* ---------- guirnaldas y plantas ---------- */
function asGuirnaldas(K, C) {
  for (const x of [-14.6, -7.2, .0, 7.2, 14.6]) if (x) { K.cil(x, 0, -14.6, .035, .03, 3.3, '#2a2a2e', 8, 'metal'); K.cil(x, 3.3, -14.6, .05, .05, .06, AS_C.laton, 8, 'metal'); }
  const tira = (ax, az, bx_, bz, ya, yb) => { const n = Math.round(Math.hypot(bx_ - ax, bz - az) / .45); let p = null; for (let i = 0; i <= n; i++) { const q = i / n, x = ax + (bx_ - ax) * q, z = az + (bz - az) * q, y = ya + (yb - ya) * q - Math.sin(q * Math.PI) * .45; if (p) { const g = new THREE.BoxGeometry(.008, .008, Math.hypot(x - p[0], y - p[1], z - p[2])); g.lookAt(new THREE.Vector3(x - p[0], y - p[1], z - p[2])); K.geo((x + p[0]) / 2, (z + p[2]) / 2, g.translate(0, (y + p[1]) / 2, 0), '#141416'); } if (i && i < n) K.bola(x, y - .05, z, .032, .045, .032, i % 4 ? '#ffd58a' : '#fff0c8', 6, 'as_lT'); p = [x, y, z]; } };
  const P_ = [[-14.6, -14.6, -11, -7.1], [-11, -7.1, -7.2, -14.6], [-7.2, -14.6, -3.5, -7.1], [7.2, -14.6, 3.5, -7.1], [7.2, -14.6, 11, -7.1], [11, -7.1, 14.6, -14.6]];
  for (const [a, b, c, d] of P_) tira(a, b, c, d, b < -10 ? 3.3 : 3.6, d < -10 ? 3.3 : 3.6);
  for (const x of [-11, -5, 5, 11]) K.foco(x, 3, -10.8, '#ffc677', 5.2, { al: 7, g: 'asT' });
  // apliques de la fachada
  for (const x of [-14.5, -6, -.9, 3.6, 9, 14.6]) { K.c(x, 2.2, -7.12, .12, .42, .1, AS_C.laton, false, 'metal'); K.c(x, 2.62, -7.13, .08, .03, .08, '#ffe0a8', false, 'as_lT'); K.c(x, 2.17, -7.13, .08, .03, .08, '#ffe0a8', false, 'as_lT'); K.foco(x, 2.4, -7.5, '#ffbf73', 1.5, { al: 3.2, g: 'asT' }); }
}
pieza('casa3', {
  amuebla(K, C) {
    asBorde(K, C); asJacuzzi(K, C); asBrasero(K, C); asComedor(K, C); asBarraFuera(K, C); asGolf(K, C); asGuirnaldas(K, C);
    for (const x of [-8.6, -7.4]) asTumbona(K, x, -13.4); for (const x of [-8.6, -7.4]) C.usa({ x, z: -12.05, r: .6, rotulo: 'Tumbarse en la tumbona', run: () => tumbar(C, x, -13.35, Math.PI, .25, { dice: 'Cielo, plaza y ni un correo del juzgado.' }) });
    K.cil(-8, 0, -13.3, .2, .2, .42, AS_C.laton, 14, 'metal'); K.lote(-8, -13.3).cyl(-8, .48, -13.3, .035, .035, .1, '#d9405a', 8);
    for (const [x, z, h] of [[-14.3, -7.8, 2.1], [-14.3, -14.2, 1.8], [-2.4, -7.7, 1.7], [4.3, -7.8, 1.8], [8.9, -7.8, 1.6], [14.3, -7.8, 2.1], [14.3, -14.2, 1.7], [-9.6, -14.25, 1.5]]) asOlivo(K, x, z, h);
    // rincón de charla junto al fuego de mesa
    for (const [x, a] of [[10, Math.PI / 2], [13, -Math.PI / 2]]) { const F = asMarco(K, x, -9.6, a); F.p(0, .1, 0, 1.7, .28, .85, '#cfc3a8', .08); F.p(0, .34, -.33, 1.7, .45, .2, '#cfc3a8', .07); for (const s of [-.82, .82]) F.p(s, .1, 0, .14, .45, .85, AS_C.nogal2, .04); F.inc(-.5, .38, -.15, .4, .36, .12, .2, '#27384a', .05); F.solido(0, 0, 1.75, .85, .8); C.usa({ x: x + Math.sin(a) * .8, z: -9.6, r: .8, rotulo: 'Sentarse al fresco', run: () => sentar(C, x, -9.6, a, .4) }); }
    K.c(11.5, 0, -9.6, .7, .38, 1.1, '#3a3a40'); K.c(11.5, .38, -9.6, .5, .012, .9, '#141416'); for (let i = 0; i < 9; i++) K.bola(11.5 + (i % 3 - 1) * .08, .44, -9.95 + i * .085, .035, .08 + (i % 3) * .03, .035, i % 2 ? '#ff8a22' : '#ffd257', 6, 'as_lT'); K.solido(11.5, -9.6, .7, 1.1, .45); K.foco(11.5, .9, -9.6, '#ff9a42', 2, { al: 3, g: 'asT' });
  },
});
Object.assign(POSES, {
  asJacuzzi: t => ({ aR: [.25, 1.25 + .03 * Math.sin(t)], eR: [-.25], aL: [.25, -1.25], eL: [-.25], lL: -1.4, lR: -1.3, kL: .7, kR: .9, down: .36, lean: -.2, nod: -.08 + .05 * Math.sin(t * .7) }),
  asGolf: () => ({ aR: [-.55, -.28], eR: [-.15], aL: [-.55, .28], eL: [-.15], lean: .2, nod: .3, kL: .15, kR: .15 }),
});
