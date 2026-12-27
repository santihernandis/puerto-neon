/* La Latina, cocina y recibidor: cafetera de palanca, nevera retro, bodeguero, Fermín la masa madre, llaves, espejo de sol y correo. */
import { save, toast } from '../../nucleo/eventos.js';
import { S } from '../../nucleo/estado.js';
import { bx, lin, seeded } from '../../motor/gfx.js';
import { Snd } from '../../motor/audio.js';
import { POSES } from '../../personajes/gestos.js';
import { enciendeGrupo, pieza } from './plano.js';
import { cosaMano, interruptor, movil, posar, sentar, toma } from './usos.js';
import { LTP, ltpBrillo, ltpCuadro, ltpFunde, ltpMarco, ltpPlanta, ltpR, ltpRedondo, ltpT, ltpTubo } from './latina_piso_base.js';
Object.assign(POSES, { ltpPalanca: t => ({ aR: [-1.55 + .06 * Math.sin(t * 9), -.1], eR: [-.55], aL: [-.6, -.15], eL: [-.9], lean: .08, nod: .22 }) });
const LTP_CARTAS = ['Banco del Barrio: «Le recordamos que tiene usted un balcón precioso. Sin más.»', 'Postal de Lisboa: «Aquí las cuestas son peores. Riega los geranios. — Valentina»', 'Comunidad del 2.º: «Se ruega no afinar violas después de las once.»', 'Panadería La Espiga Torcida: «Vale por una barra. Caducó el jueves.»', 'Carta sin remite: «El do central del violín chico suena a lluvia. Ya lo verás.»', 'Revista «Lutier de Domingo»: en portada, un barniz que tarda nueve años en secar.', 'Nota a mano: «Soy Amparo. He cogido su felpudo para sacudirlo. De nada.»'];
const LTP_NEVERA = [['un trozo de queso de oveja', 16, '#e8c25a'], ['un puñado de uvas', 12, '#6b3a6e'], ['croquetas frías (las mejores)', 20, '#c9862e'], ['un yogur con miel', 10, '#f2ead8'], ['media tortilla de anteayer', 18, '#e5b93c']];
// hambre de Fermín: horas de juego desde la última comida
function ltpFermin(C) { const d = C.datos(), f = d.fermin || (d.fermin = { h: 7, t: S.time, cuida: 0, pan: false }), pasa = (S.time - f.t + 24) % 24; if (pasa > .02) { f.h = Math.min(99, f.h + pasa); f.t = S.time; } return f; }
function ltpPintaFermin(C) { const f = ltpFermin(C), k = C.k.fer, sube = f.h >= 20 ? 1.62 : .55 + Math.min(1, f.h < 8 ? (8 - f.h) / 8 : 0) * .65; k.masa.scale.y = sube; k.fuera.visible = f.h >= 20; k.pan.visible = f.pan; }
function ltpDaFermin(C) {
  const f = ltpFermin(C), antes = f.h; if (antes < 4) { toast('Fermín está lleno. Burbujea con educación.'); return; }
  posar(C, { x: -4.5, z: 3.55, a: -Math.PI / 2, pose: 'csManos', quieto: true, dura: 2.2, mano: cosaMano([0, -.05, 0, .1, .14, .08, '#e9dfc8']), fin: () => {
    f.h = 0; if (antes >= 20) { f.cuida = Math.max(0, f.cuida - 1); toast('Recoges a Fermín de la encimera y le das harina.\nTe perdona, pero se acordará.', 4); } else { f.cuida++; toast(f.cuida >= 3 && !f.pan ? '¡Fermín ha dado un pan! Está sobre la tabla.' : `Harina y agua. Fermín hace «blop». (${Math.min(3, f.cuida)}/3)`, 3.5); if (f.cuida >= 3) f.pan = true; }
    save(); ltpPintaFermin(C); Snd.nota(170, .12, 'sine', .09, 0, 320); } });
}
/* ---------- cafetera de palanca: se suelta cuando la aguja está en lo verde ---------- */
function ltpCafe(C) {
  const caja = document.createElement('div'); caja.id = 'ltpPresion'; caja.style.cssText = 'position:fixed;left:50%;top:18%;transform:translateX(-50%);width:min(320px,76vw);z-index:30;pointer-events:none;background:rgba(20,14,8,.86);border:2px solid #c9a24a;border-radius:14px;padding:10px 14px;color:#f4ead2;font:600 13px system-ui,sans-serif;text-align:center';
  caja.innerHTML = 'PRESIÓN · suelta en lo verde<div style="position:relative;height:16px;margin-top:8px;border-radius:8px;overflow:hidden;background:linear-gradient(90deg,#6c7f8c 0 62%,#4fae5a 62% 80%,#b4432f 80%)"><i style="position:absolute;top:0;bottom:0;width:5px;margin-left:-2px;background:#fff;left:0"></i></div>'; document.body.append(caja);
  const aguja = caja.querySelector('i'); let p = 0, hecho = false, m;
  const suelta = () => {
    if (hecho) return; hecho = true; const bien = p >= .62 && p <= .8;
    toma(C, { pose: 'csBebe', objeto: cosaMano([0, -.03, 0, .09, .08, .09, '#f4ead2'], [0, .012, 0, .075, .006, .075, '#4a2a14']), hp: bien ? 35 : 8, seg: 3, dice: bien ? '¡Café perfecto! Crema de avellana. Resucitas.' : p < .62 ? 'Aguado. La cafetera te mira con pena.' : 'Quemado. Amargo como una multa.' });
    if (bien) { Snd.nota(660, .12, 'triangle', .08); Snd.nota(880, .2, 'triangle', .08, .12); const d = C.datos(); d.cafes = (d.cafes || 0) + 1; save(); }
  };
  posar(C, { x: -4.5, z: 3.0, a: -Math.PI / 2, pose: 'ltpPalanca', quieto: true, accion: () => ({ label: 'Soltar la palanca', run: suelta }),
    cada: (dt, t) => { const c = (t * .62) % 2; p = c < 1 ? c : 2 - c; aguja.style.left = p * 100 + '%'; C.k.palanca.quiere = true; C.k.aguja.rotation.x = 2.2 - p * 4.4; if ((t * 5 | 0) !== ((t - dt) * 5 | 0)) Snd.nota(90 + p * 320, .12, 'sawtooth', .018); if (t > 9) suelta(); },
    fin: () => { caja.remove(); C.k.palanca.quiere = false; C.k.aguja.rotation.x = 2.2; if (!hecho) toast('Dejas el café a medias.'); Snd.soplo(.5, .06, 3000); } });
}
function ltpCocina(K, C) {
  const PI = LTP.PI, verde = '#245a4a', q = (a, b, c, d, uv, m) => K.lote(a[0], a[2], m).quad(a, b, c, d, uv, '#ffffff');
  // azulejo verde agua tras las encimeras
  q([-5.41, .9, 4.42], [-5.41, .9, 1.4], [-5.41, 1.86, 1.4], [-5.41, 1.86, 4.42], [[0, 0], [3.8, 0], [3.8, 1.2], [0, 1.2]], 'lt_azulejo');
  q([-3.2, .9, 4.41], [-5.41, .9, 4.41], [-5.41, 1.86, 4.41], [-3.2, 1.86, 4.41], [[0, 0], [2.76, 0], [2.76, 1.2], [0, 1.2]], 'lt_azulejo');
  K.c(-5.39, 1.86, 2.9, .03, .03, 3.04, LTP.laton, false, 'metal'); K.c(-4.3, 1.86, 4.39, 2.2, .03, .03, LTP.laton, false, 'metal');
  /* muebles bajos con puertas y tiradores, encimera de madera */
  const bajo = (x, z, a, w) => { const F = ltpMarco(K, x, z, a), n = Math.round(w / .56); F.c(0, 0, -.04, w, .08, .5, '#23211f'); F.c(0, .08, 0, w, .78, .56, verde);
    for (let i = 0; i < n; i++) { const u = -w / 2 + (i + .5) * w / n; F.c(u, .12, .284, w / n - .04, .5, .012, '#2c6a57'); F.c(u, .65, .284, w / n - .04, .17, .012, '#2c6a57'); F.c(u, .72, .297, .14, .018, .018, LTP.laton, 'metal'); F.c(u + w / n / 2 - .07, .4, .297, .018, .12, .018, LTP.laton, 'metal'); }
    F.c(0, .86, .02, w, .045, .63, '#b9834f', 'lt_veta'); K.solido(x, z, Math.abs(Math.sin(a)) > .5 ? .62 : w, Math.abs(Math.sin(a)) > .5 ? w : .62, .9); };
  bajo(-5.11, 2.62, PI / 2, 2.34); bajo(-4.32, 4.11, PI, 2.19);
  /* fregadero y grifo de latón */
  K.c(-5.1, .9, 2.0, .42, .012, .52, '#cfd4d4', false, 'metal'); K.c(-5.1, .906, 2.0, .34, .008, .44, '#59636a', false, 'metal'); ltpTubo(K, [[-5.32, .9, 2.0], [-5.32, 1.2, 2.0], [-5.22, 1.28, 2.0], [-5.11, 1.2, 2.0]], .016, LTP.laton, 'metal', 12); for (const z of [1.86, 2.14]) K.cil(-5.33, .9, z, .022, .022, .07, LTP.laton, 8, 'metal');
  K.cil(-5.17, .91, 1.92, .1, .09, .016, '#e9e2d2', 18, 'brillo'); K.cil(-4.98, .905, 1.6, .045, .04, .13, '#d9a441', 12, 'brillo'); K.c(-5.05, .905, 2.42, .28, .02, .22, '#e9dfc8'); K.c(-5.05, .925, 2.42, .28, .012, .05, '#2f5f66');
  C.usa({ x: -4.55, z: 2.0, r: .5, rotulo: 'Fregar un plato', run: () => posar(C, { x: -4.55, z: 2.0, a: -PI / 2, pose: 'csManos', quieto: true, dura: 2.6, cada: (dt, t) => { if ((t * 6 | 0) !== ((t - dt) * 6 | 0)) Snd.soplo(.14, .035, 2200); }, fin: () => toast('Limpio. Ya es más de lo que hiciste en la Ronda.') }) });
  /* cafetera de palanca */
  { K.c(-5.13, .905, 3.0, .36, .05, .34, '#c9ced0', false, 'metal'); K.c(-5.01, .957, 3.0, .12, .006, .28, '#41464a', false, 'metal'); K.cil(-5.22, .955, 3.0, .095, .11, .34, '#c9ced0', 20, 'metal'); K.cil(-5.22, 1.295, 3.0, .11, .11, .035, LTP.laton, 20, 'metal'); K.bola(-5.22, 1.36, 3.0, .07, .045, .07, LTP.laton, 14, 'metal'); K.bola(-5.22, 1.42, 3.0, .022, .022, .022, '#2a1a10', 8);
    K.c(-5.1, 1.19, 3.0, .14, .07, .08, '#c9ced0', false, 'metal'); K.cil(-5.03, 1.11, 3.0, .045, .045, .09, LTP.laton, 14, 'metal'); K.c(-4.96, 1.11, 3.0, .11, .022, .026, '#23211f'); K.cil(-5.02, .963, 3.0, .032, .027, .055, '#f4ead2', 12, 'brillo');
    const piv = new THREE.Group(); bx(piv, .1, 0, 0, .2, .022, .022, '#c9ced0'); const bola = new THREE.Mesh(new THREE.SphereGeometry(.035, 10, 8), new THREE.MeshLambertMaterial({ color: lin('#1c1a18') })); bola.position.x = .21; piv.add(bola); piv.position.set(-5.13, 1.26, 3.07); K.suelto(-5.13, 3.07, piv); C.k.palanca = movil(C, k => { piv.rotation.z = .95 - k * .85; }, 2);
    K.geo(-5.115, 2.86, new THREE.CylinderGeometry(.052, .052, .024, 18).rotateZ(PI / 2).translate(0, 1.22, 0), LTP.laton, 'metal'); K.geo(-5.1, 2.86, new THREE.CylinderGeometry(.043, .043, .004, 18).rotateZ(PI / 2).translate(0, 1.22, 0), '#f6f1e6');
    const ag = new THREE.Group(); bx(ag, 0, .016, 0, .003, .036, .005, '#b3142c'); ag.position.set(-5.095, 1.22, 2.86); ag.rotation.x = 2.2; K.suelto(-5.1, 2.86, ag); C.k.aguja = ag;
    for (let i = 0; i < 3; i++) K.cil(-5.22, 2.39, 2.75 + i * .13, .04, .032, .065, ['#d9a441', '#f4ead2', '#b4573a'][i], 12, 'brillo');
    K.cil(-5.2, .905, 2.7, .05, .05, .15, '#5a3520', 14, 'lt_veta'); K.cil(-5.2, 1.055, 2.7, .02, .045, .07, LTP.laton, 10, 'metal'); }
  C.usa({ x: -4.55, z: 3.0, r: .5, rotulo: 'Café con la palanca', run: () => ltpCafe(C) });
  /* Fermín, en su tarro */
  { const x = -5.1, z = 3.55; K.c(x + .02, .905, z, .3, .016, .3, '#9a6a3e', false, 'lt_veta'); K.cil(x, .921, z, .105, .105, .27, '#dcecef', 20, 'vidrio'); K.cil(x, 1.191, z, .112, .112, .018, '#b4573a', 20); K.cil(x, 1.175, z, .11, .11, .016, '#c9b48a', 20);
    const masa = new THREE.Group(), mm = new THREE.MeshLambertMaterial({ color: lin('#e8d6ac') }); const cu = new THREE.Mesh(new THREE.CylinderGeometry(.095, .095, .15, 18).translate(0, .075, 0), mm); masa.add(cu); for (let i = 0; i < 9; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(.018 + (i % 3) * .006, 8, 6), mm); b.position.set(Math.sin(i * 2.4) * (.02 + i * .007), .15, Math.cos(i * 2.4) * (.02 + i * .007)); masa.add(b); } masa.position.set(x, .925, z); K.suelto(x, z, ltpFunde(masa));
    const fuera = new THREE.Group(); for (let i = 0; i < 22; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(.028 + (i % 4) * .01, 8, 6), mm), a = i * 2.4, d = .06 + (i % 5) * .032; b.position.set(x + Math.abs(Math.sin(a)) * d, i < 7 ? 1.24 - i * .045 : .915, z + Math.cos(a) * d); if (i >= 7) b.scale.y = .35; fuera.add(b); } K.suelto(x, z, ltpFunde(fuera));
    K.lamina(x + .112, 1.04, z, .16, .08, PI / 2, K.tex('ltp_fermin', 256, 128, g => { ltpR(g, 0, 0, 256, 128, '#f6eeda'); g.strokeStyle = '#8e3f2a'; g.lineWidth = 6; g.strokeRect(6, 6, 244, 116); ltpT(g, 'FERMÍN', 128, 52, 46, '#3a2316', 220); ltpT(g, 'masa madre · n. 2019', 128, 96, 20, '#6a5b46', 225, 'italic'); }), {});
    const pan = new THREE.Group(), pm = new THREE.MeshLambertMaterial({ color: lin('#c2823a') }), h = new THREE.Mesh(new THREE.SphereGeometry(.15, 16, 10), pm); h.scale.set(.85, .55, 1.15); pan.add(h); for (let i = -1; i < 2; i++) bx(pan, 0, .077 - Math.abs(i) * .008, i * .06, .13, .012, .018, '#ecd29a'); pan.position.set(-5.06, 1.0, 1.45); K.suelto(-5.06, 1.45, pan); K.c(-5.06, .905, 1.45, .34, .022, .42, '#8a5a34', false, 'lt_veta');
    C.k.fer = { masa, fuera, pan }; }
  C.usa({ x: -4.55, z: 3.55, r: .5, rotulo: () => ltpFermin(C).h >= 20 ? '¡Fermín se sale! Cuidarlo' : ltpFermin(C).h >= 8 ? 'Dar de comer a Fermín' : 'Saludar a Fermín', run: () => ltpDaFermin(C) });
  C.usa({ x: -4.55, z: 1.45, r: .6, rotulo: 'Comer el pan de Fermín', si: () => ltpFermin(C).pan, run: () => toma(C, { a: -PI / 2, objeto: cosaMano([0, 0, 0, .14, .08, .1, '#c2823a'], [0, .045, 0, .1, .012, .07, '#ecd29a']), hp: 45, dice: 'Pan de Fermín, con miga y corteza. Gloria bendita.', luego: () => { const f = ltpFermin(C); f.pan = false; f.cuida = 0; save(); ltpPintaFermin(C); } }) });
  /* fogón, horno, campana y cobres */
  K.c(-4.05, .905, 4.11, .62, .012, .52, '#17171a', false, 'brillo'); for (const [dx, dz, r] of [[-.15, -.1, .09], [.15, -.1, .07], [-.15, .13, .07], [.15, .13, .09]]) K.geo(-4.05 + dx, 4.11 + dz, new THREE.TorusGeometry(r, .006, 4, 22).rotateX(PI / 2).translate(0, .92, 0), '#8d8f90', 'metal');
  for (let i = 0; i < 4; i++) K.geo(-4.29 + i * .16, 3.805, new THREE.CylinderGeometry(.024, .024, .03, 10).rotateX(PI / 2).translate(0, .77, 0), LTP.laton, 'metal'); K.c(-4.05, .16, 3.805, .5, .48, .012, '#14161a', false, 'brillo'); K.c(-4.05, .63, 3.785, .44, .025, .025, LTP.laton, false, 'metal');
  K.cil(-4.02, .918, 4.0, .11, .09, .1, '#d9741f', 18, 'brillo'); K.cil(-4.02, 1.018, 4.0, .112, .112, .018, '#d9741f', 18, 'brillo'); K.bola(-4.02, 1.05, 4.0, .022, .018, .022, '#23211f', 8);
  K.c(-4.05, 1.9, 4.18, .86, .12, .48, '#b8763c', false, 'metal'); K.geo(-4.05, 4.2, new THREE.CylinderGeometry(.16, .42, .34, 4, 1).rotateY(PI / 4).scale(1.35, 1, .72).translate(0, 2.19, 0), '#b8763c', 'metal'); K.c(-4.05, 2.34, 4.24, .26, 1.06, .24, '#b8763c', false, 'metal'); K.c(-4.05, 1.9, 3.935, .88, .03, .02, LTP.laton, false, 'metal');
  ltpTubo(K, [[-5.4, 1.74, 4.33], [-4.55, 1.74, 4.33]], .01, LTP.laton, 'metal', 2);
  for (const [x, r] of [[-5.17, .12], [-4.93, .095], [-4.72, .075]]) { K.geo(x, 4.36, new THREE.CylinderGeometry(r, r * .9, .06, 18).rotateX(PI / 2).translate(0, 1.55 - r, 0), '#c8703a', 'metal'); K.c(x, 1.55, 4.35, .022, .19, .012, '#8a4a26', false, 'metal'); }
  /* baldas con tarros y platos */
  { const r = seeded(19); for (const y of [1.98, 2.36]) { K.c(-5.29, y, 2.45, .26, .035, 1.9, '#b9834f', false, 'lt_veta'); for (const z of [1.65, 2.45, 3.25]) K.c(-5.34, y - .11, z, .14, .11, .025, '#23211f', false, 'metal'); }
    for (let z = 1.6; z < 3.35; z += .19) { const h = .12 + r() * .1, c = ['#d9a441', '#7b2d26', '#6d7d3e', '#e9dfc8', '#b4573a'][r() * 5 | 0]; K.cil(-5.29, 2.015, z, .055, .055, h, c, 12, 'brillo'); K.cil(-5.29, 2.015 + h, z, .058, .058, .025, '#9a6a3e', 12, 'lt_veta'); }
    for (let i = 0; i < 5; i++) K.geo(-5.34, 1.65 + i * .2, new THREE.CylinderGeometry(.115, .115, .012, 20).rotateZ(PI / 2 - .2).translate(0, 2.51, 0), i % 2 ? '#e9e2d2' : '#6fa393', 'brillo'); ltpPlanta(K, -5.27, 3.22, 'cuelga', 2.395, .7, '#e9e2d2'); }
  K.luz(-5.3, 1.95, 2.45, .05, .02, 1.7, '#fff0cc'); K.foco(-4.9, 1.8, 2.5, '#ffd9a0', 2.4, { al: 2.4, g: 'cocina' });
  /* nevera retro */
  { const x = -2.76, z = 4.08, c = '#9fd0bd', H = 1.72;
    for (const s of [-1, 1]) K.c(x + s * .33, .1, z, .05, H - .1, .62, c, false, 'brillo'); K.c(x, .1, z + .29, .64, H - .1, .05, c, false, 'brillo');
    { const F = ltpMarco(K, x, z, PI); F.red(0, H - .14, 0, .72, .16, .64, .07, c, 'brillo'); F.red(0, .08, 0, .72, .16, .63, .05, c, 'brillo'); }
    for (const s of [-.27, .27]) K.cil(x + s, 0, z - .2, .025, .018, .1, LTP.laton, 8, 'metal'); K.c(x, .22, z + .26, .6, H - .36, .008, '#eef4f4');
    for (const y of [.5, .86, 1.2]) K.c(x, y, z, .6, .012, .52, '#b9d0d6', false, 'brillo');
    const r = seeded(8); for (const y of [.24, .512, .872, 1.212]) for (let i = 0; i < 3; i++) { const X = x - .19 + i * .19 + r() * .04, k = r() * 4 | 0; if (k === 0) K.cil(X, y, z, .045, .045, .2 + r() * .06, '#f4efe2', 12, 'brillo'); else if (k === 1) K.g(X, y, z - .05, .14, .08, .14, r(), '#e8c25a'); else if (k === 2) for (let j = 0; j < 7; j++) K.bola(X + (r() - .5) * .09, y + .025 + (j % 2) * .03, z - .06 + (r() - .5) * .08, .024, .024, .024, y > .8 ? '#6b3a6e' : '#c8382c', 6); else { K.cil(X, y, z, .065, .055, .09, '#e9e2d2', 14, 'brillo'); K.bola(X, y + .09, z, .05, .022, .05, '#c9862e', 8); } }
    K.luz(x, H - .2, z, .3, .02, .2, '#fffbe6'); K.solido(x, z, .74, .66, H);
    const piv = new THREE.Group(), pm = new THREE.MeshLambertMaterial({ color: lin(c) }), cara = new THREE.Mesh(ltpRedondo(.7, H - .08, .09, .042), pm); cara.position.set(-.35, (H - .08) / 2 + .09, 0); piv.add(cara);
    bx(piv, -.62, 1.15, .065, .03, .3, .035, '#d9dde0'); bx(piv, -.35, 1.52, .048, .16, .035, .008, '#d9dde0'); for (const [X, Y, col] of [[-.2, 1.3, '#d0342c'], [-.45, 1.36, '#d9a441'], [-.16, .7, '#1f4a57']]) bx(piv, X, Y, .05, .05, .05, .012, col); bx(piv, -.34, .96, .047, .24, .3, .004, '#f4ead2'); for (let i = 0; i < 6; i++) bx(piv, -.34, 1.06 - i * .04, .051, .17, .008, .002, '#6a5b46');
    for (let i = 0; i < 2; i++) { bx(piv, -.35, .45 + i * .4, -.07, .54, .012, .1, '#d9e6ea'); bx(piv, -.42 + i * .2, .52 + i * .4, -.07, .06, .13, .06, i ? '#d9a441' : '#2f6a48'); }
    // girada hacia la cocina (PI), la hoja se extiende hacia +x desde su bisagra; al abrir sale hacia delante
    piv.position.set(x - .35, 0, z - .34); piv.rotation.y = PI; K.suelto(x, z, piv); C.k.nevera = movil(C, k => { piv.rotation.y = PI + k * 1.75; }, 2);
    ltpPlanta(K, x + .1, z, 'cuelga', H + .02, .8); }
  C.usa({ x: -2.68, z: 3.42, r: .55, rotulo: () => C.k.nevera.quiere ? 'Comer algo' : 'Abrir la nevera', run: () => { const n = C.k.nevera; if (!n.quiere) { n.quiere = true; Snd.metro('pago'); C.k.abierta = 9; return; }
    const [t, hp, col] = LTP_NEVERA[C.k.comida = ((C.k.comida || 0) + 1) % LTP_NEVERA.length]; toma(C, { a: 0, objeto: cosaMano([0, 0, 0, .1, .07, .09, col]), hp, dice: `Coges ${t}.`, luego: () => { n.quiere = false; Snd.metro('cierra'); } }); } });
  /* bodeguero */
  { const x = -1.86, z = 1.35; for (const dz of [-.36, .36]) K.c(x, 0, z + dz, .32, 1.5, .035, LTP.nogal, false, 'lt_veta'); for (const y of [.08, .44, .8, 1.16, 1.46]) K.c(x, y, z, .32, .03, .75, LTP.nogal, false, 'lt_veta');
    const r = seeded(5); for (const y of [.11, .47, .83]) for (let i = 0; i < 5; i++) { const Z = z - .27 + i * .135, c = ['#2b4a2a', '#3d1a22', '#22331f'][r() * 3 | 0]; if (r() < .15) continue; K.geo(x, Z, new THREE.CylinderGeometry(.043, .043, .23, 12).rotateZ(PI / 2).translate(.02, y + .05, 0), c, 'brillo'); K.geo(x, Z, new THREE.CylinderGeometry(.015, .03, .09, 10).rotateZ(PI / 2).translate(-.14, y + .05, 0), c, 'brillo'); K.geo(x, Z, new THREE.CylinderGeometry(.016, .016, .025, 10).rotateZ(PI / 2).translate(-.19, y + .05, 0), '#b4432f', 'metal'); K.geo(x, Z, new THREE.CylinderGeometry(.045, .045, .09, 12).rotateZ(PI / 2).translate(.03, y + .05, 0), '#e9dfc8'); }
    for (let i = 0; i < 3; i++) { K.cil(x, 1.19, z - .2 + i * .1, .004, .004, .08, '#dcecef', 6, 'brillo'); K.cil(x, 1.27, z - .2 + i * .1, .012, .035, .075, '#dcecef', 12, 'vidrio'); K.cil(x, 1.19, z - .2 + i * .1, .03, .03, .006, '#dcecef', 10, 'brillo'); }
    K.cil(x, 1.19, z + .2, .045, .045, .18, '#3d1a22', 12, 'brillo'); K.cil(x, 1.37, z + .2, .015, .035, .08, '#3d1a22', 10, 'brillo'); K.solido(x, z, .34, .76, 1.5); }
  C.usa({ x: -2.35, z: 1.2, r: .5, rotulo: 'Servirse un vino', run: () => toma(C, { a: PI / 2, pose: 'csBebe', objeto: cosaMano([0, -.02, 0, .012, .09, .012, '#dcecef'], [0, .045, 0, .06, .07, .06, '#7b1e2c']), hp: 7, dice: ['Un tinto con cuerpo. El tuyo, no tanto.', 'Cosecha inventada. Notas de armario y cereza.', 'Brindas por Valentina.'][C.k.vino = ((C.k.vino || 0) + 1) % 3] }) });
  /* mesa de mármol y dos sillas curvadas */
  { const x = -2.6, z = 2.4; K.cil(x, .72, z, .4, .4, .03, '#e8e4dc', 32, 'brillo'); K.cil(x, .705, z, .405, .405, .016, LTP.laton, 32, 'metal'); K.cil(x, .03, z, .03, .045, .68, LTP.laton, 14, 'metal'); K.cil(x, 0, z, .25, .27, .035, '#23211f', 24, 'metal'); K.solido(x, z, .62, .62, .75);
    for (const [dz, a] of [[-.62, 0], [.62, PI]]) { const F = ltpMarco(K, x, z + dz, a), m = '#6b3a1e'; F.cil(0, .42, 0, .21, .21, .035, m, 22, 'lt_veta'); F.cil(0, .455, 0, .17, .17, .012, '#d9a441', 22); for (const u of [-.14, .14]) for (const v of [-.14, .14]) F.cil(u, 0, v, .019, .016, .43, m, 8, 'lt_veta');
      const W = (u, y, v) => { const [X, Z] = F.W(u, v); return [X, y, Z]; }; ltpTubo(K, [W(-.16, .45, -.15), W(-.18, .74, -.19), W(-.1, .9, -.21), W(.1, .9, -.21), W(.18, .74, -.19), W(.16, .45, -.15)], .017, m, 'lt_veta', 22); ltpTubo(K, [W(-.07, .45, -.17), W(-.09, .68, -.2), W(0, .76, -.21), W(.09, .68, -.2), W(.07, .45, -.17)], .012, m, 'lt_veta', 16); }
    K.cil(x + .1, .75, z + .05, .05, .065, .17, '#2f5f66', 14, 'brillo'); ltpPlanta(K, x + .1, z + .05, 'hierba', .83, .7, null); K.cil(x - .17, .75, z - .08, .09, .06, .045, '#e9e2d2', 16, 'brillo'); for (let i = 0; i < 4; i++) K.bola(x - .17 + Math.sin(i * 1.7) * .04, .81, z - .08 + Math.cos(i * 1.7) * .04, .034, .034, .034, i < 2 ? '#e8892a' : '#d9c23a', 8);
    C.usa({ x: -3.25, z: 1.8, r: .6, rotulo: 'Sentarse a la mesa', run: () => sentar(C, x, z - .6, 0, .46, { dice: 'La mesa de dos. De momento, para uno.' }) }); }
  K.cil(-2.6, 2.3, 2.4, .005, .005, 1.1, '#23211f', 5); K.geo(-2.6, 2.4, new THREE.SphereGeometry(.24, 22, 8, 0, 6.29, 0, PI / 2).translate(0, 2.08, 0), LTP.laton, 'lt_hoja'); K.cil(-2.6, 2.3, 2.4, .03, .05, .05, '#23211f', 10); ltpBrillo(K, C, 'cocina', -2.6, 2.1, 2.4, new THREE.SphereGeometry(.065, 10, 8), '#ffeac0'); K.foco(-2.6, 2.0, 2.4, '#ffd9a0', 6, { al: 5, g: 'cocina' }); K.foco(-4.1, 2.9, 2.6, '#fff0d8', 3.4, { al: 5, g: 'cocina' });
  interruptor(C, -2.45, 1.02, 'cocina', enciendeGrupo, 'la luz de la cocina'); K.c(-2.45, 1.15, .79, .09, .11, .012, LTP.laton, false, 'metal');
  // pizarra del mercado y lámina
  K.lamina(-1.69, 1.75, 2.7, .72, .9, -PI / 2, K.tex('ltp_pizarra', 256, 320, g => { ltpR(g, 0, 0, 256, 320, '#8a5a34'); ltpR(g, 10, 10, 236, 300, '#252b29'); ltpT(g, 'MERCADO', 128, 46, 30, '#f4ead2'); ['harina (Fermín)', 'tomates feos', 'pimentón', 'cuerda de mi', 'geranios x2', 'NO más vino', '...bueno, una'].forEach((t, i) => ltpT(g, t, 128, 92 + i * 31, 23, i === 3 ? '#ffd166' : '#e9e6da', 220, 'italic')); }), {});
  ltpCuadro(K, 1, -1.69, 1.7, 3.65, .42, .52, -PI / 2, '#2c1a10');
}
function ltpRecibidor(K, C) {
  const PI = LTP.PI, x0 = -1.52;
  // pasillera tejida
  K.c(-.2, .004, 2.75, 1.0, .006, 2.7, '#8e3f2a'); for (let i = 0; i < 13; i++) K.c(-.2, .011, 1.55 + i * .2, .86, .002, .05, ['#d9a441', '#e9dfc8', '#1f4a57'][i % 3]); for (let i = 0; i < 24; i++) for (const z of [1.37, 4.13]) K.c(-.68 + i * .042, .003, z, .012, .005, .07, '#e9dfc8');
  /* consola con cuenco de llaves y bandeja del correo */
  { const x = -1.34, z = 2.45; K.c(x, .76, z, .34, .045, 1.05, '#8a5a34', false, 'lt_veta'); K.c(x, .62, z, .3, .14, .98, '#6b4128', false, 'lt_veta'); for (const dz of [-.22, .22]) K.cil(x + .16, .68, z + dz, .014, .014, .02, LTP.laton, 8, 'metal'); for (const dx of [-.11, .11]) for (const dz of [-.46, .46]) K.cil(x + dx, 0, z + dz, .022, .014, .63, '#6b4128', 8, 'lt_veta'); K.solido(x, z, .36, 1.06, .82);
    K.torno(x, .805, z - .26, [[0, 0], [.06, 0], [.11, .045], [.12, .07], [.105, .065], [.055, .02], [0, .016]], '#2f5f66', 20, 'brillo'); for (let i = 0; i < 4; i++) { K.g(x + Math.sin(i * 2) * .03, .835 + i * .004, z - .26 + Math.cos(i * 2) * .03, .075, .008, .016, i * 1.3, i % 2 ? LTP.laton : '#c9ced0', 'metal'); K.geo(x + Math.sin(i * 2) * .06, z - .26 + Math.cos(i * 2) * .045, new THREE.TorusGeometry(.016, .004, 4, 12).rotateX(PI / 2).translate(0, .842 + i * .004, 0), LTP.laton, 'metal'); }
    for (let i = 0; i < 4; i++) K.g(x, .807 + i * .006, z + .24, .2, .005, .27, .12 * (i - 1.5), i % 2 ? '#f4ead2' : '#e2d3b0'); K.g(x + .02, .833, z + .2, .05, .002, .05, .2, '#b4432f'); K.torno(x - .03, .805, z + .02, [[0, 0], [.05, 0], [.075, .1], [.03, .22], [.04, .26]], '#d9a441', 14, 'brillo'); ltpPlanta(K, x - .03, z + .02, 'hierba', .93, .75, null); }
  // espejo de sol
  { const x = -1.49, y = 1.65, z = 2.45; for (let i = 0; i < 32; i++) { const a = i * PI / 16, L = i % 2 ? .17 : .28, r = .27 + L / 2; K.geo(x, z, new THREE.ConeGeometry(.022, L, 4).translate(0, r, 0).rotateX(a).translate(0, y, 0), LTP.laton, 'metal'); }
    K.geo(x + .015, z, new THREE.CylinderGeometry(.28, .28, .03, 32).rotateZ(PI / 2).translate(0, y, 0), LTP.laton, 'metal'); K.geo(x + .032, z, new THREE.CylinderGeometry(.235, .235, .008, 32).rotateZ(PI / 2).translate(0, y, 0), '#aebfc6', 'brillo'); for (let i = 0; i < 2; i++) K.geo(x + .037, z - .05 + i * .1, new THREE.BoxGeometry(.001, .22 - i * .1, .025).rotateX(.6).translate(0, y + .03 - i * .05, 0), '#eef7fa', 'luz'); }
  C.usa({ x: -.9, z: 2.05, r: .55, rotulo: 'Mirarse en el sol', run: () => { posar(C, { x: -.95, z: 2.45, a: -PI / 2, pose: 'csManos', quieto: true, dura: 1.6 }); toast(['Tienes cara de tener balcón.', 'El pelo, regular. El espejo, precioso.', 'Sonríes. Ensayas para doña Amparo.'][C.k.esp = ((C.k.esp || 0) + 1) % 3]); } });
  C.usa({ x: -.9, z: 2.8, r: .55, rotulo: 'Leer el correo', run: () => { const d = C.datos(); Snd.soplo(.18, .05, 3200); toast(LTP_CARTAS[((d.visitas || 0) + (C.k.carta = (C.k.carta === undefined ? -1 : C.k.carta) + 1)) % LTP_CARTAS.length], 5); } });
  /* perchero de árbol */
  { const x = -1.2, z = 4.05, m = '#4a2a18'; K.cil(x, 0, z, .022, .03, 1.82, m, 10, 'lt_veta'); K.bola(x, 1.85, z, .045, .045, .045, LTP.laton, 10, 'metal'); for (let i = 0; i < 4; i++) { const a = i * PI / 2; ltpTubo(K, [[x, .24, z], [x + Math.sin(a) * .2, .02, z + Math.cos(a) * .2]], .018, m, 'lt_veta', 2); ltpTubo(K, [[x, 1.62, z], [x + Math.sin(a) * .11, 1.66, z + Math.cos(a) * .11], [x + Math.sin(a) * .15, 1.76, z + Math.cos(a) * .15]], .012, m, 'lt_veta', 8); }
    { const F = ltpMarco(K, x + .14, z, PI / 2); F.red(0, .75, 0, .34, .86, .13, .06, '#31414f'); F.red(-.19, .9, 0, .08, .66, .1, .035, '#2a3844'); F.red(.19, .9, 0, .08, .66, .1, .035, '#2a3844'); for (let i = 0; i < 4; i++) F.bola(0, 1.1 + i * .12, .07, .014, .014, .008, LTP.laton, 6, 'metal'); }
    K.cil(x, 1.74, z - .15, .12, .12, .012, '#b9834f', 18); K.cil(x, 1.75, z - .15, .065, .075, .08, '#b9834f', 16); K.cil(x, 1.752, z - .15, .077, .077, .022, '#23211f', 16); K.c(x - .03, .95, z - .13, .09, .72, .025, '#b4573a'); K.solido(x + .06, z, .4, .4, 1.8); }
  C.usa({ x: -.95, z: 3.4, r: .5, rotulo: 'Registrar el abrigo', run: () => toast(['Un billete de tranvía de otra ciudad.', 'Una clavija de repuesto... rota. No es esa.', 'Un caramelo de anís, ya pegado al forro.'][C.k.abr = ((C.k.abr || 0) + 1) % 3]) });
  // banco zapatero, paragüero, timbre
  { const x = 1.04, z = 3.75; K.c(x, .06, z, .34, .04, .9, '#8a5a34', false, 'lt_veta'); K.c(x, .4, z, .34, .04, .9, '#8a5a34', false, 'lt_veta'); for (const dz of [-.43, .43]) K.c(x, 0, z + dz, .34, .42, .035, '#6b4128', false, 'lt_veta'); { const F = ltpMarco(K, x, z, -PI / 2); F.red(0, .44, 0, .84, .07, .32, .03, '#1f6a4c'); }
    for (const [dz, c] of [[-.26, '#5a3520'], [.02, '#23211f'], [.29, '#e9e2d2']]) for (const s of [-.065, .065]) { K.g(x - .02, .1, z + dz + s, .25, .065, .095, 0, c); K.g(x + .05, .16, z + dz + s, .11, .04, .085, 0, c); } K.solido(x, z, .36, .92, .5);
    C.usa({ x: .6, z: 3.25, r: .45, rotulo: 'Descalzarse un momento', run: () => sentar(C, 1.0, 3.55, -PI / 2, .47, { dice: 'Los pies respiran. La casa también.' }) }); }
  K.cil(.72, 0, 4.22, .11, .09, .48, '#2f5f66', 16, 'brillo'); for (let i = 0; i < 3; i++) { const a = i * 2.1; ltpTubo(K, [[.72 + Math.sin(a) * .03, .1, 4.22 + Math.cos(a) * .03], [.72 + Math.sin(a) * .11, .86, 4.22 + Math.cos(a) * .11]], .022, ['#b4573a', '#23211f', '#d9a441'][i], 'liso', 2); ltpTubo(K, [[.72 + Math.sin(a) * .11, .86, 4.22 + Math.cos(a) * .11], [.72 + Math.sin(a) * .12, .95, 4.22 + Math.cos(a) * .12], [.72 + Math.sin(a) * .16, .91, 4.22 + Math.cos(a) * .16]], .014, '#5a3520', 'liso', 6); } K.solido(.72, 4.22, .24, .24, .6);
  K.c(.55, 2.35, 4.41, .22, .14, .04, '#6b4128', false, 'lt_veta'); K.geo(.55, 4.375, new THREE.CylinderGeometry(.045, .045, .03, 16).rotateX(PI / 2).translate(0, 2.42, 0), LTP.laton, 'metal');
  ltpPlanta(K, -1.27, 1.13, 'mata', 0, .85, '#23211f'); K.solido(-1.27, 1.13, .34, .34, 1);
  ltpCuadro(K, 6, 1.21, 1.65, 1.45, .48, .6, -PI / 2, '#2c1a10'); ltpCuadro(K, 7, 1.21, 1.75, 3.75, .42, .52, -PI / 2, '#c9a24a');
  // farol de latón
  K.cil(-.15, 2.85, 2.55, .005, .005, .55, '#23211f', 5); K.cil(-.15, 2.82, 2.55, .04, .16, .09, LTP.laton, 6, 'metal'); K.cil(-.15, 2.46, 2.55, .12, .07, .06, LTP.laton, 6, 'metal'); for (let i = 0; i < 6; i++) { const a = i * PI / 3; ltpTubo(K, [[-.15 + Math.sin(a) * .155, 2.84, 2.55 + Math.cos(a) * .155], [-.15 + Math.sin(a) * .115, 2.5, 2.55 + Math.cos(a) * .115]], .006, LTP.laton, 'metal', 2); }
  ltpBrillo(K, C, 'recib', -.15, 2.66, 2.55, new THREE.SphereGeometry(.085, 12, 8), '#ffe3a8'); K.foco(-.15, 2.6, 2.55, '#ffd090', 5, { al: 5, g: 'recib' });
  interruptor(C, .85, 1.85, 'recib', enciendeGrupo, 'el farol'); K.c(1.213, 1.15, 1.9, .012, .11, .09, LTP.laton, false, 'metal');
}
pieza('casa2', {
  amuebla(K, C) { ltpCocina(K, C); ltpRecibidor(K, C); },
  alEntrar(C) { const d = C.datos(); d.visitas = (d.visitas || 0) + 1; C.k.nevera.quiere = false; ltpPintaFermin(C); if (ltpFermin(C).h >= 20) toast('Algo ha pasado en la cocina...', 3); },
  cada(dt, C) { if (C.k.nevera.quiere && !C.modo && (C.k.abierta -= dt) < 0) { C.k.nevera.quiere = false; Snd.metro('cierra'); } if ((C.k.ferT = (C.k.ferT || 0) - dt) < 0) { C.k.ferT = 2; ltpPintaFermin(C); } },
  alSalir(C) { const e = document.getElementById('ltpPresion'); if (e) e.remove(); },
});
