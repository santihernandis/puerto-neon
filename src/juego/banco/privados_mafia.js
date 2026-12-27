/* Sala privada 1: dos bandos se reparten el banco antes de robarlo. Se callan al verte; cada segundo dentro los pone peor.
   Fases: charla (a lo suyo) · quietos (te miran y sube la tensión) · tiros · huida (se han ido o han quedado mudos) */
import { angDiff, clamp, pick, rand } from '../../nucleo/utiles.js';
import { crime, save, toast } from '../../nucleo/eventos.js';
import { P, S, T, armed, camYaw, melee_, peds } from '../../nucleo/estado.js';
import { gfx, seeded } from '../../motor/gfx.js';
import { Snd } from '../../motor/audio.js';
import { closePanel, openPanel } from '../../motor/paneles.js';
import { walkTo } from '../../personajes/peatones.js';
import { tirotea } from '../../personajes/cobertura.js';
import { weaponModel } from '../armas.js';
import { LOOKS } from '../../personajes/rostro.js';
import { POSES, YO, bubble } from '../../personajes/gestos.js';
import { puertaB, salaDe } from '../banco_plano.js';
import { OB } from '../banco_obra.js';
import { zonaBanco } from './registro.js';
import { pvApliques, pvCambia, pvCuadro, pvEn, pvEnSala, pvLatido, pvLuego, pvObjeto, pvSilla, pvSofa } from './privados_piezas.js';
const MF = { fase: 'charla', ten: 0, t: 0, i: 0, g: {}, piezas: {}, clave: 0 };
const MF_CLAVES = ['Vengo por lo de la humedad', 'Vengo a mirar el contador', 'Vengo por la gotera del señor bajito', 'Vengo a afinar el piano'];
const mfClave = () => MF_CLAVES[MF.clave];
// lo que se oye desde la puerta mientras no te ven
const MF_CHARLA = [['jefeN', 'Cuarenta y cinco para el Norte. Y no se hable más.'], ['jefeS', 'Cuarenta y cinco y cuarenta y cinco. ¿Y la señora?'], ['notaria', 'La señora, veinte. La señora ha traído el plano.'], ['jefeS', 'Eso suma ciento diez.'], ['jefeN', 'Pues robamos un poco más. Es un banco.'], ['notaria', 'El martes. Por el montacargas del archivo. Y con guantes.'], ['jefeN', 'Mi primo conduce.'], ['jefeS', 'Tu primo no tiene carné.'], ['jefeN', 'Tampoco tiene multas.']];
const MF_AVISOS = [[.02, 'jefeN', '…'], [.16, 'jefeS', '¿Y este quién es?'], [.34, 'notaria', 'Los servicios están al fondo de la galería. Muy al fondo.'], [.52, 'jefeN', 'Te doy tres segundos. Y sé contar hasta dos.'], [.74, 'gorilaS', 'Jefe. ¿Lo saco entero?'], [.88, 'jefeS', 'Cierra la puerta. Por dentro.']];
Object.assign(LOOKS, {
  mfNorte: { skin: '#d3a07e', hair: '#c9c5bd', eyes: '#5f7f8c', style: 'atras', age: .85, moustache: 1.2, brow: 1.3, browH: 1.5, nose: 1.25, jaw: .06, top: 'traje', cloth: '#26282e', under: '#efe9dc', tie: '#7a1f24', pants: '#222429', v: 21 },
  mfSur: { skin: '#b98058', hair: '#14100e', eyes: '#2a1a10', style: 'cero', beard: .9, scar: 1, noseW: 1.2, wide: .08, top: 'americana', cloth: '#6a5236', under: '#1c1c20', pants: '#2b2622', v: 27 },
  mfSenora: { skin: '#dfb59c', hair: '#5a1a22', eyes: '#4d7a68', style: 'moño', woman: 1, age: .6, lips: .95, lipC: '#8c1f2f', cheek: 1.3, glasses: '#1c1c20', liner: 1, top: 'americana', cloth: '#1e3a34', under: '#efe6d2', pants: '#1a1c1e', v: 30 },
  mfGorilaN: { skin: '#dcae90', hair: '#6b4427', eyes: '#5a7a5a', style: 'rapado', jaw: .12, wide: .1, brow: 1.3, top: 'traje', cloth: '#1b1d22', under: '#e9e5dc', tie: '#16181c', pants: '#1b1d22', v: 24 },
  mfGorilaS: { skin: '#8a5a3c', hair: '#15100d', eyes: '#2c1a10', style: 'cero', jaw: .1, wide: .1, noseW: 1.2, top: 'cazadora', cloth: '#2a2018', under: '#3a3f45', pants: '#24262b', v: 33 },
  mfPuerta: { skin: '#c18a64', hair: '#0f0d0c', eyes: '#2a1a10', style: 'tupe', stubble: .6, scar: 1, jaw: .08, top: 'traje', cloth: '#30343c', under: '#23262b', pants: '#23262b', v: 36 },
});
const mfDi = (id, t, cls) => { const p = MF.g[id]; if (p && !p.down && peds.includes(p)) bubble(p, t, cls); }, mfVivos = () => Object.values(MF.g).filter(p => !p.down && peds.includes(p));
const mfArma = (p, si) => { const h = p.mesh.userData.hand; if (si && !p.pipa) { p.pipa = weaponModel('pistola'); p.pipa.scale.setScalar(.72); h.add(p.pipa); } else if (!si && p.pipa) { h.remove(p.pipa); p.pipa = null; } };
function mfNace(p) { MF.g[p.quien = p.f.id] = p; p.ido = p.fijo = true; p.guion = mfGuion; p.sx = p.x; p.sz = p.z; p.sa = p.a = p.f.r[0][2]; p.senta = p.f.r[0][3] === 'pvMesa'; p.tira = /gorila|puerta|jefeS/.test(p.quien); }
function mfGuion(p, dt) {
  p.speed = 0; p.aim = false; const mira = o => { const a = Math.atan2(o.x - p.x, o.z - p.z), q = p.senta ? p.sa + clamp(angDiff(a, p.sa), -.7, .7) : a; p.a += angDiff(q, p.a) * Math.min(1, dt * 6); };
  if (MF.fase === 'tiros') {
    if (!p.tira) { p.pose = 'cubre'; return; }
    p.f.q = 'empleado'; const lejos = Math.hypot(P.x - p.sx, P.z - p.sz); if (P.dead || lejos > 17) { mfArma(p, true); if (Math.hypot(p.x - p.sx, p.z - p.sz) > 1) walkTo(p, p.sx, p.sz, 3, dt); else { mira(P); p.pose = 'alerta'; } return; }
    mfArma(p, true); return tirotea(p, dt, { arma: 'pistola', dano: p.senta ? 5 : 6, acierto: .34, rafaga: 2, cada: .7 });
  }
  if (Math.hypot(p.x - p.sx, p.z - p.sz) > .3) { if (!p.senta) return void walkTo(p, p.sx, p.sz, 1.4, dt); }
  if (p.senta) p.clava = [p.sx, p.sz]; if (MF.fase === 'charla') { p.pose = p.senta ? MF.habla === p.quien && MF.t > .8 ? 'pvHabla' : 'pvMesa' : p.f.r[0][3]; const o = MF.g[MF.habla]; if (p.senta && o && o !== p) mira(o); else p.a += angDiff(p.sa, p.a) * Math.min(1, dt * 4); mfArma(p, false); return; }
  mira(P); mfArma(p, p.tira && !p.senta && MF.ten > .72); if (p.pipa) { p.aim = MF.ten > .86; p.pose = p.aim ? 'apunta' : 'alerta'; } else p.pose = p.senta ? 'pvMesa' : p.tira && MF.ten > .42 ? 'pvChaqueta' : 'cruzados';
}
POSES.pvHabla = (t, n) => ({ aR: [-1.05 - .28 * Math.sin(t * 3.1 + n), .2], eR: [-1.05 - .35 * Math.sin(t * 4.3)], aL: [-.95, -.12], eL: [-1], lL: -1.5, lR: -1.5, kL: 1.5, kR: 1.45, down: .4, lean: .14, nod: .08 * Math.sin(t * 5) });
function mfTiros(di) { if (MF.fase === 'tiros' || !mfVivos().some(p => p.tira)) return; MF.fase = 'tiros'; MF.t = 0; mfDi('jefeN', di || '¡Que no salga de aquí!', 'ira'); MF.piezas.humo.forEach(h => { h.visible = false; }); for (const p of mfVivos()) { p.senta = false; p.act = null; p.cool = rand(.5, 1.1); p.cob = null; } }
function mfComision(BK) {
  const h = f => () => { closePanel(); f(); }, sube = (n, t, q = 'jefeS') => h(() => { MF.ten += n; mfDi(q, t, 'ira'); }), otras = MF_CLAVES.map((t, i) => ({ t: '«' + t + '»', f: i === MF.clave ? h(() => { MF.fase = 'socio'; MF.ten = 0; MF.t = 0; S.money += 900; Snd.coin(); mfDi('notaria', 'Haber empezado por ahí. Tu parte. Y no nos conocemos.'); toast('Contraseña correcta: eres «el de mantenimiento».\n+900 € y te dejan estar', 4); save(); }) : sube(.4, '¿Qué contador? ¿Qué piano? ¡Aquí no hay nada de eso!') }));
  openPanel('Meter baza', 'Seis pares de ojos esperan a que digas algo inteligente.\nEsta gente funciona con contraseña.', [{ t: 'Pedir el 5 % por no haber visto nada', f: h(() => { MF.pidio = true; if (MF.ten < .62) { S.money += 240; Snd.coin(); MF.ten = Math.max(.2, MF.ten - .2); mfDi('jefeN', 'Me gusta. Barato y con miedo. Toma, y a la calle.'); toast('+240 € de comisión.\nAhora vete antes de que hagan cuentas', 3.5); save(); } else { MF.ten += .2; mfDi('jefeN', 'Haberlo pedido antes de ponerme nervioso.', 'ira'); } }) }, { t: 'Pedir el 20 %', f: h(() => { MF.pidio = true; MF.ten += .38; mfDi('notaria', 'El veinte es MÍO.', 'ira'); }) }, ...otras, { t: 'Callarse', main: true, f: closePanel }]);
}
function mfMaletin(BK) {
  MF.maletin = true; MF.piezas.maletin.visible = false; const n = Math.round(rand(260, 340)) * 10; S.money += n; P.recoge = .55; Snd.coin(); crime(6); save(); toast(`Un maletín con ${n} €.\nAhora, corre`, 3);
  if (P.mesh && P.mesh.userData.hand && !MF.enMano) { MF.enMano = pvObjeto(BK.kit, -1, 0, 1.2, 0, mfCerrado); MF.enMano.position.set(0, -.2, .02); P.mesh.userData.hand.add(MF.enMano); }
  if (MF.fase !== 'huida') mfTiros(MF.fase === 'socio' ? '¡El de mantenimiento! ¡Se lleva el mantenimiento!' : '¡EL MALETÍN!');
}
const mfCerrado = B => { B.box(0, 0, 0, .11, .32, .46, '#5a3420'); B.box(0, .17, 0, .03, .025, .14, '#20150f'); for (const s of [-1, 1]) B.box(.058, .06, s * .13, .012, .04, .04, '#d0a848'); };
function mfFin() { if (MF.enMano && MF.enMano.parent) MF.enMano.parent.remove(MF.enMano); MF.enMano = null; }

zonaBanco({
  id: 'pvMafia', acabados: { mafia: ['pv_club', 'pv_alfombra', 1.5] }, luces: { mafia: false }, techo: { mafia: '#5a4a3c' },
  amuebla(K) {
    const X = -1, Z = 1.2, S = pvEn(K, X, Z), nog = '#7a4a2c';
    // mesa ovalada con tapete, canto acolchado y dos pies torneados
    const oval = (rx, rz, h, y, col, k) => { const q = new THREE.CylinderGeometry(1, 1, h, gfx.low ? 20 : 40); q.scale(rx, 1, rz); q.translate(0, y, 0); K.geo(X, Z, q, col, k); };
    oval(1.5, .82, .07, .715, nog, 'pv_nogal'); oval(1.34, .67, .012, .756, '#1f6146'); { const q = new THREE.TorusGeometry(1, .045, 6, gfx.low ? 20 : 40); q.rotateX(Math.PI / 2); q.scale(1.42, 1.3, .75); q.translate(0, .745, 0); K.geo(X, Z, q, '#3a1f16'); }
    for (const s of [-1, 1]) { S.torno(s * .72, 0, 0, [[.3, 0], [.3, .05], [.12, .1], [.08, .2], [.13, .36], [.07, .5], [.2, .68]], nog, 14, 'pv_nogal'); } K.solido(X, Z, 2.7, 1.3, .8);
    // el plano, sujeto con lo que había a mano
    S.h('plano', 0, .766, -.1, .86, Math.PI); S.h('reparto', .02, .768, .46, .24, .2); S.cil(-.46, .765, -.4, .06, .05, .035, '#7d9a96', 14); S.b(.42, .766, -.4, .05, .13, .05, '#c9a24a', 'metal'); S.b(.42, .766, .16, .16, .05, .1, '#2a2d31', 'metal', .4);
    for (const [u, f] of [[-.98, -.3], [.98, .34], [.2, -.55], [-.52, .5]]) { S.torno(u, .765, f, [[.03, 0], [.036, .004], [.04, .09]], '#cfe0dc', 10); S.cil(u, .77, f, .03, .033, .035, '#b4702a', 10); } S.torno(.62, .765, -.5, [[.05, 0], [.055, .02], [.055, .15], [.02, .2], [.018, .25]], '#7a4a1c', 12, 'metal'); S.b(.62, .8, -.446, .07, .07, .004, '#e8dcb4');
    // ceniceros con puros
    MF.brasas = []; for (const [u, f, a] of [[-.78, .12, .5], [.72, -.16, -.8]]) { S.torno(u, .765, f, [[.02, .012], [.07, .012], [.085, .04], [.07, 0]], '#8d9aa0', 14, 'metal'); S.barra([u, .81, f], [u + Math.cos(a) * .15, .8, f + Math.sin(a) * .15], .011, '#5a3218', 'liso'); S.bola(u, .81, f, .013, .013, .013, '#ff7a2a', 6, 'luz'); MF.brasas.push(S.pt(u, f)); }
    // maletín del Norte: abierto y a rebosar (se puede coger); el del Sur, con llaves maestras
    MF.piezas.maletin = pvObjeto(K, -1.62, .76, 1.46, -.5, B => { B.box(0, .015, 0, .5, .03, .36, '#4a2a1a'); for (const s of [-1, 1]) { B.box(s * .24, .06, 0, .02, .1, .36, '#5a3420'); B.box(0, .06, s * .17, .5, .1, .02, '#5a3420'); } B.box(0, .22, -.2, .5, .34, .03, '#5a3420'); B.box(0, .22, -.182, .46, .3, .01, '#7a1f24'); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { B.box(-.17 + i * .113, .075, -.075 + j * .155, .1, .07 + (i * 3 + j) % 3 * .008, .145, '#cfdcc4'); B.box(-.17 + i * .113, .077, -.075 + j * .155, .102, .075 + (i * 3 + j) % 3 * .008, .03, '#c8402f'); } });
    { const m = MF.piezas.maletin; for (let i = 0; i < 1; i++) { const g = new THREE.PlaneGeometry(.44, .29), o = new THREE.Mesh(g, K.OB.mats.h_pvp); g.rotateX(-Math.PI / 2); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(12).fill(1), 3)); o.userData.K = K; pvCambia(o, 'billete'); o.position.set(0, .125, .002); m.add(o); } }
    const D = pvEn(K, -.38, 1.36, .35); D.b(0, .765, 0, .46, .03, .32, '#23272b'); D.b(0, .78, -.17, .46, .3, .03, '#23272b'); D.b(0, .8, -.152, .42, .25, .008, '#4a5a66'); for (let i = 0; i < 6; i++) { D.b(-.17 + i * .068, .8, 0, .016, .012, .16, i % 2 ? '#c9a24a' : '#aeb7bc', 'metal'); D.cil(-.17 + i * .068, .8, .09, .024, .024, .012, i % 2 ? '#c9a24a' : '#aeb7bc', 10, 'metal'); }
    for (let i = 0; i < 3; i++) S.b(-1.12 + i * .02, .765 + i * .024, -.2 + i * .012, .16, .022, .075, '#bcd0b0', null, .2 + i * .3);
    // sillas: dos tronos en las cabeceras, la de la señora, una vacía para ti y otra por el suelo
    pvSilla(K, -3.05, 1.2, Math.PI / 2, '#5a1f1c', 1); pvSilla(K, 1.05, 1.2, -Math.PI / 2, '#1f3a34', 1); pvSilla(K, -1, -.18, 0, '#3a2a4a', 1); pvSilla(K, -.1, 2.72, Math.PI + .35, '#4a3426');
    // lámpara de billar: tres tulipas verdes y cadenas hasta el techo
    S.barra([-1.05, 2.12, 0], [1.05, 2.12, 0], .022, '#c9a24a'); for (const s of [-1, 1]) { S.barra([s * .9, 2.12, 0], [s * .9, 3.38, 0], .009, '#8a6a34'); S.bola(s * 1.05, 2.12, 0, .04, .04, .04, '#c9a24a', 8, 'metal'); S.cil(s * .9, 3.33, 0, .07, .07, .06, '#8a6a34', 10, 'metal'); }
    for (const s of [-.72, 0, .72]) { S.torno(s, 1.86, 0, [[.25, 0], [.24, .02], [.13, .15], [.05, .2], [.04, .26]], '#1f6a48', 18, 'metal'); S.torno(s, 1.855, 0, [[0, .1], [.12, .1], [.236, .004]], '#fff0c8', 16, 'luz'); } K.foco(X - .5, 1.95, Z, '#ffd596', 7.5, { al: 8.5 }); K.foco(X + .5, 1.95, Z, '#ffd596', 7.5, { al: 8.5 });
    // humo bajo la lámpara: planos que giran despacio y hebras que suben de los puros
    const hm = K.tex('pv_humo', 128, 128, g => { const r = seeded(12); for (let i = 0; i < 26; i++) { const x = 24 + r() * 80, y = 24 + r() * 80, R = 12 + r() * 26, d = g.createRadialGradient(x, y, 0, x, y, R); d.addColorStop(0, 'rgba(255,240,215,.12)'); d.addColorStop(1, 'rgba(255,240,215,0)'); g.fillStyle = d; g.fillRect(0, 0, 128, 128); } }), mh = new THREE.MeshBasicMaterial({ map: hm, transparent: true, opacity: .5, depthWrite: false, side: 2 });
    MF.piezas.humo = []; for (let i = 0; i < (gfx.low ? 2 : 4); i++) { const o = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.5), mh); o.rotation.set(-Math.PI / 2 + (i % 2 ? .12 : -.1), 0, i * 1.3); o.position.set(X, 1.45 + i * .14, Z); MF.piezas.humo.push(K.suelto(X, Z, o)); } for (const [x, z] of MF.brasas) { const o = new THREE.Mesh(new THREE.PlaneGeometry(.12, .9), mh); o.position.set(x, 1.25, z); o.userData.hebra = 1; MF.piezas.humo.push(K.suelto(X, Z, o)); }
    // mueble bar con espejo al oeste
    const B = pvEn(K, -5.52, 2.2, Math.PI / 2); B.b(0, 0, 0, 1.9, .95, .55, nog, 'pv_nogal'); B.b(0, .95, 0, 2, .04, .62, '#3a2016'); for (const u of [-.47, .47]) { B.b(u, .12, .28, .84, .7, .02, '#8a5836', 'pv_nogal'); B.b(u * .2, .45, .3, .03, .14, .02, '#c9a24a', 'metal'); } B.b(0, 1, -.27, 1.9, 1.35, .04, '#3a2016'); B.b(0, 1.06, -.245, 1.76, 1.22, .01, '#8fa3a2', 'metal'); for (const y of [1.42, 1.82]) B.b(0, y, -.16, 1.76, .025, .2, '#c9a24a', 'metal'); K.g(...(([a, b]) => [a, 2.3, b])(B.pt(0, -.14)), 1.6, .03, .08, Math.PI / 2, '#ffcf8a', 'luz'); K.foco(-4.9, 2.2, 2.2, '#ffb868', 4, { al: 5.5 });
    { const q = K.r, C = ['#5a2a14', '#2f5a34', '#b8862f', '#8a2a24', '#d8d6c8', '#25406a', '#3a2a4a']; for (const y of [.99, 1.445, 1.845]) for (let i = 0; i < 9; i++) { const u = -.8 + i * .195 + q() * .03, h = .2 + q() * .1, R = .032 + q() * .012; if (y < 1 && i > 3 && i < 7) continue; B.torno(u, y, y < 1 ? -.08 : -.16, [[R, 0], [R, h * .62], [R * .35, h * .78], [R * .35, h]], C[(i * 3 + y * 10 | 0) % 7], 8, 'metal'); B.b(u, y + h * .2, (y < 1 ? -.08 : -.16) + R, R * 1.3, h * .28, .004, '#e9ddba'); } } B.cil(.2, .99, .05, .09, .1, .16, '#aeb7bc', 14, 'metal'); for (let i = 0; i < 4; i++) B.b(.17 + i % 2 * .06, 1.13 + (i > 1) * .02, .02 + (i > 1) * .06, .045, .045, .045, '#dff2f6', null, i); B.sol(0, 0, 2, .62, 1.05);
    // sofá de botones con el estuche del violín (no hay ningún violinista) y mesita con lámpara
    const C = pvSofa(K, -2.6, -2.35, 0, 2.1, '#4a2418'); for (let i = 0; i < 9; i++) C.bola(-.8 + i * .2, .68, -.225, .014, .014, .01, '#c9a24a', 6, 'metal'); C.r(.35, .44, .06, .82, .1, .26, '#16181b', .045, null, .12); C.r(-.02, .44, .02, .3, .1, .34, '#16181b', .05, null, .12); for (const u of [.1, .55]) C.b(u, .5, .19, .05, .03, .02, '#c9a24a', 'metal', .12);
    const M_ = pvEn(K, -.95, -2.4); M_.cil(0, 0, 0, .16, .12, .04, '#2a1a12', 14); M_.cil(0, .04, 0, .03, .03, .48, '#2a1a12', 8); M_.cil(0, .52, 0, .27, .27, .035, nog, 20, 'pv_nogal'); M_.torno(0, .555, 0, [[.07, 0], [.05, .03], [.08, .14], [.02, .24]], '#2f5a4a', 12, 'metal'); M_.torno(0, .8, 0, [[.17, 0], [.1, .22]], '#ffd79a', 14, 'luz'); M_.h('prensa', .13, .558, .14, .2, .4); K.solido(-.95, -2.4, .54, .54, .55); K.foco(-.95, 1, -2.1, '#ffc27a', 3.4, { al: 5 });
    // cuadros; detrás del del jamón, una caja mal cerrada
    pvCuadro(K, 'galgo', -2.6, 1.85, -2.85, 1.1, 0); pvCuadro(K, 'bodegon', 3.84, 1.7, 3.4, 1.05, -Math.PI / 2 + 0); pvApliques(K, 3.85, 1.95, 1.3, -Math.PI / 2, '#ffd9a0', '#ffc27a', 3.2); for (const [x, z, a] of [[-5.85, -.6, 1], [-5.85, 6, 1], [3.85, 5.5, -1], [-4.6, -2.85, 0], [1.2, -2.85, 0]]) pvApliques(K, x, 1.95, z, a * Math.PI / 2, '#ffd9a0', '#ffc27a', 3);
    const G = pvEn(K, 3.84, 4.25, -Math.PI / 2); G.b(0, 1.44, .02, .42, .42, .05, '#59636a', 'metal'); G.b(-.2, 1.45, .2, .03, .4, .36, '#7d878d', 'metal'); G.b(0, 1.48, .05, .34, .34, .01, '#0c0d0f'); G.b(-.05, 1.5, .08, .16, .08, .08, '#cfdcc4'); G.b(.09, 1.5, .08, .08, .05, .08, '#e0b44a', 'metal'); G.torno(-.23, 1.6, .22, [[.05, 0], [.05, .02]], '#c9a24a', 10, 'metal');
    // archivador con radio, perchero con sombreros y paragüero junto a la puerta
    const A = pvEn(K, 3.5, -1.9, -Math.PI / 2); A.b(0, 0, 0, 1.1, 1.15, .5, '#3f4a44', 'metal'); for (let i = 0; i < 6; i++) { A.b(-.27 + i % 2 * .54, .06 + (i / 2 | 0) * .36, .255, .5, .33, .015, '#4d5a53', 'metal'); A.b(-.27 + i % 2 * .54, .24 + (i / 2 | 0) * .36, .27, .16, .025, .025, '#c9a24a', 'metal'); } A.r(-.2, 1.15, 0, .46, .27, .2, nog, .03, 'pv_nogal'); A.b(-.29, 1.2, .1, .2, .17, .012, '#c9b98a'); A.b(-.07, 1.22, .102, .12, .05, .01, '#ffcf7a', 'luz'); A.cil(.3, 1.15, .02, .1, .1, .05, '#2a2d31', 16); A.h('billete', .3, 1.203, .02, .16, .3); A.sol(0, 0, 1.1, .5, 1.2);
    const Q = pvEn(K, 3.1, 6.35); Q.cil(0, 0, 0, .24, .2, .05, '#2a1a12', 14); Q.cil(0, .05, 0, .025, .022, 1.75, '#2a1a12', 8); for (let i = 0; i < 4; i++) { const t = i * 1.57 + .4, u = Math.sin(t) * .2, f = Math.cos(t) * .2; Q.barra([0, 1.68, 0], [u, 1.78, f], .014, '#c9a24a'); if (i < 3) { Q.r(u * 1.25, .95 - i * .06, f * 1.25, .34, .8, .16, ['#23262b', '#4a3a2a', '#2f3a35'][i], .07, null, t); } Q.torno(u * 1.05, 1.77, f * 1.05, [[.19, 0], [.19, .012], [.105, .02], [.1, .1], [.06, .12], [0, .1]], ['#2b2724', '#6a5236', '#1c1e22', '#4a4e54'][i], 14); } K.solido(3.1, 6.35, .5, .5, 1.8);
    S.p('bridge', -1.9, 1.75, 5.64, .8, Math.PI);
    // reloj parado y señales de reuniones anteriores
    const R = pvEn(K, -5.84, 4.6, Math.PI / 2); R.b(0, 0, .16, .5, 2.05, .3, nog, 'pv_nogal'); R.b(0, 1.55, .315, .36, .36, .01, '#efe6cc'); R.b(0, 1.72, .325, .02, .13, .006, '#1c1a18'); R.b(.04, 1.72, .325, .1, .018, .006, '#1c1a18'); R.b(0, .45, .315, .3, .95, .01, '#241610'); R.barra([0, 1.35, .325], [0, .75, .325], .008, '#c9a24a'); R.bola(0, .72, .325, .06, .06, .012, '#c9a24a', 12, 'metal'); R.sol(0, .16, .5, .3, 2.05); for (const [u, y] of [[.62, 1.5], [.74, 1.24], [.98, 1.62]]) { R.bola(u, y, .004, .035, .035, .008, '#1a1512', 7); }
  },
  gente: [['jefeN', -2.98, 1.2, 1.57, 'pvMesa'], ['jefeS', .98, 1.2, -1.57, 'pvMesa'], ['notaria', -1, -.12, 0, 'pvMesa'], ['gorilaN', -4.55, .2, 1.3, 'cruzados'], ['gorilaS', 2.5, .15, -1.3, 'cruzados'], ['puerta', -3.6, 4.6, 2.2, 'jarras']].map(([id, x, z, a, pose], i) => ({ q: 'cliente', id, r: [[x, z, a, pose, 1e9]], look: { id: ['mfNorte', 'mfSur', 'mfSenora', 'mfGorilaN', 'mfGorilaS', 'mfPuerta'][i] }, nace: mfNace })),
  alEntrar() { mfFin(); Object.assign(MF, { fase: 'charla', ten: 0, t: 0, i: 0, habla: '', dicho: 0, perdon: 0, pidio: false, maletin: false, caja: false, plano: false, dentro: false, clave: Math.random() * MF_CLAVES.length | 0 }); for (const p of Object.values(MF.g)) { p.ido = true; p.pipa = p.pipa || null; } if (MF.piezas.maletin) { MF.piezas.maletin.visible = true; MF.piezas.humo.forEach(h => { h.visible = true; }); } },
  cada(dt, x, z, BK) {
    if (OB.ve && OB.ve.has(salaDe(-1, 1))) for (const [i, h] of MF.piezas.humo.entries()) if (h.userData.hebra) { h.rotation.y = camYaw + Math.PI; h.scale.x = 1 + .35 * Math.sin(T * 1.7 + i); h.position.y = 1.24 + .03 * Math.sin(T + i); } else { h.rotation.z += dt * (i % 2 ? .05 : -.04); h.material.opacity = .42 + .1 * Math.sin(T * .5); }
    const v = mfVivos(); if (!v.length) { if (MF.fase !== 'huida') MF.fase = 'huida'; return; } const dentro = pvEnSala('mafia') && z < 6.75, cerca = Math.hypot(x + 1, z - 5) < 9;
    MF.t -= dt; for (const p of v) { p.act = null; p.flee = 0; p.thug = false; }
    if (v.some(p => p.hp < p.hp0) && MF.fase !== 'tiros') return mfTiros('¡A la gresca!');
    if (MF.fase === 'tiros') { MF.t0 = (MF.t0 || 0) + dt; if (!BK.alarma && !MF.oido && MF.t < -4) { MF.oido = true; BK.suena('Se han oído disparos en la sala privada 1', 30); } if (!v.some(p => p.tira)) { MF.fase = 'huida'; for (const p of v) p.guion = q => { q.speed = 0; q.pose = 'manos'; }; mfDi('jefeN', '¡Vale, vale! ¡El cincuenta y cinco! ¡El sesenta!', 'miedo'); } return; }
    MF.oido = false;
    if (dentro && P.aimT > 0 && armed()) return mfTiros('¡Trae pipa!');
    if (MF.fase === 'socio') { if (MF.t < 0 && dentro) { MF.t = 9; mfDi(pick(['jefeN', 'jefeS']), pick(['¿Y esa humedad, qué tal?', 'Mira también el radiador, ya que estás.', 'El plano lo puedes mirar. Tocar, no.'])); } return; }
    if (!dentro) {
      if (MF.dentro) { MF.dentro = false; MF.t = 2.4; MF.vuelve = true; if (MF.ten > .5) mfDi('gorilaN', 'Eso. Y cierra al salir.'); }
      MF.ten = Math.max(0, MF.ten - dt * .035); if (MF.vuelve) { if (MF.t < 0) { MF.vuelve = false; MF.fase = 'charla'; mfDi('jefeN', '¿Por dónde íbamos? Ah, sí. Robar.'); MF.t = 3; } return; }
      if (MF.t < 0 && cerca && !BK.alarma) { const [q, t] = MF_CHARLA[MF.i++ % MF_CHARLA.length]; MF.habla = q; if (puertaB('mafia').k > .3 || Math.hypot(x + 1, z - 7) < 4) mfDi(q, t); MF.t = 3.4; } return;
    }
    // dentro: silencio, y el reloj corre
    if (!MF.dentro) { MF.dentro = true; MF.fase = 'quietos'; MF.dicho = 0; MF.latido = 0; Snd.punch(); if (!MF.visto) { MF.visto = true; toast('Se ha hecho el silencio.\nCada segundo aquí dentro cuenta', 3); } }
    const d = Math.hypot(x + 1, z - 1.2); MF.ten += dt * (.06 + clamp(2.9 - d, 0, 1.5) * .035 + (P.speed > 6 ? .1 : 0) + (armed() && !melee_(S.weapon) ? .06 : 0)) * (BK.uniforme ? 1.35 : 1);
    { const n = MF.dicho; while (MF.dicho < MF_AVISOS.length && MF.ten > MF_AVISOS[MF.dicho][0]) MF.dicho++; if (MF.dicho > n) mfDi(MF_AVISOS[MF.dicho - 1][1], MF_AVISOS[MF.dicho - 1][2], MF.ten > .5 ? 'ira' : ''); }
    if ((MF.latido -= dt) < 0) { MF.latido = 1.15 - .7 * Math.min(1, MF.ten); pvLatido(.12 + .4 * MF.ten); } if (MF.ten >= 1) mfTiros('Se acabó la paciencia.');
  },
  contexto(x, z, o, c, BK) {
    if (!pvEnSala('mafia')) return null; const mudo = MF.fase === 'huida', cerca = c(-1.62, 1.46, 1.6), habla = MF.fase === 'quietos';
    if (!MF.caja && c(3.4, 4.25, 1.2)) return o('Mirar detrás del cuadro', () => { MF.caja = true; S.money += 380; P.recoge = .55; Snd.coin(); crime(3); toast('Una caja mal cerrada.\n+380 € y un recibo del dentista'); if (habla) { MF.ten += .3; mfDi('jefeS', '¡Las manos quietas!', 'ira'); } save(); });
    if (!MF.maletin && cerca && MF.fase !== 'tiros') return Object.assign(o('Llevarte el maletín', () => mfMaletin(BK)), habla && !MF.pidio ? { also: o('Meter baza', () => mfComision(BK)) } : MF.plano ? {} : { also: o('Mirar el plano', mfPlano) });
    if (!MF.plano && MF.fase !== 'tiros' && c(-1, 1.2, 1.9)) return o('Mirar el plano', mfPlano);
    if (habla && z < 6.7) { const a = MF.perdon < 2 && o(MF.perdon ? 'Disculparte otra vez' : 'Disculparte', () => { MF.perdon++; gesto_mf(); bubble(YO, MF.perdon > 1 ? 'Perdón, perdón, que ya me iba…' : 'Uy, perdón. Buscaba el baño.', 'yo'); if (MF.perdon === 1) { MF.ten = Math.max(0, MF.ten - .4); pvLuego(.9, () => MF.fase === 'quietos' && mfDi('notaria', 'Aquí no es. Adiós.')); } else { MF.ten += .12; pvLuego(.7, () => MF.fase === 'quietos' && mfDi('jefeN', 'Eso ya lo has dicho.', 'ira')); } }), b = !MF.pidio && o('Meter baza', () => mfComision(BK)); if (a && b) a.also = b; return a || b || null; }
    return mudo && !MF.maletin && c(-1.62, 1.46, 2) ? o('Llevarte el maletín', () => mfMaletin(BK)) : null;
  },
  alarma() { if (MF.fase === 'charla' || MF.fase === 'quietos') { mfDi('jefeN', '¡La alarma! ¿Quién ha sido el listo?', 'ira'); MF.ten = Math.max(MF.ten, .55); } },
  apaga() { mfFin(); MF.g = {}; },
});
const gesto_mf = () => { P.pose = 'manos'; P.poseT = 1.1; };
function mfPlano() { MF.plano = true; toast('El plano: salida por el montacargas del archivo, abajo.\nJunto a la rejilla de máquinas pone: «¡aquí no hay lector!»', 4.5); if (MF.fase === 'quietos') { MF.ten += .15; mfDi('notaria', 'Eso no es un mantel.', 'ira'); } }

export { MF, mfClave };
