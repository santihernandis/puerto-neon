/* S1 · Egipto y Antigüedad: suelo de losas, cielo de tumba estrellado, sarcófago antropomorfo con la tapa pintada,
   vasos canopos, estelas en relieve y amuletos. La sorpresa: la tapa se levanta. */
import { toast } from '../../nucleo/eventos.js';
import { gfx, seeded } from '../../motor/gfx.js';
import { Snd } from '../../motor/audio.js';
import { BJ, bjEn, bjLuces, bjPlano, bjSeg, bjZocalo } from './bajo_comun.js';
import { bjAmuletos, bjAnforas, bjCanopos, bjColumna, bjEstela, bjGata } from './bajo_reliquias.js';

/* la forma del ataúd: [parte del largo (0 pies, 1 cabeza), media anchura, alto de la tapa] */
const SECCIONES = [[0, .17, .22], [.03, .26, .34], [.09, .24, .3], [.14, .22, .2], [.3, .27, .22], [.45, .31, .23], [.6, .39, .25], [.73, .47, .27], [.8, .44, .25], [.845, .27, .22], [.88, .29, .3], [.93, .28, .31], [.975, .2, .23], [1, .09, .1]];
const bjLargo = 2.45;
// el canto de la caja: la franja plana entre el casco de fuera y el forro
function canto() {
  const P = [], U = [], I = [];
  for (const [t, w] of SECCIONES) { const z = bjLargo / 2 - t * bjLargo, wi = Math.max(.03, w - .045); P.push(-w, 1, z, -wi, 1, z * .97, wi, 1, z * .97, w, 1, z); U.push(0, t, .05, t, .05, t, 0, t); }
  for (let f = 0; f < SECCIONES.length - 1; f++) for (const k of [0, 2]) { const a = f * 4 + k, b = a + 1, c = a + 4, d = c + 1; I.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
  return g;
}
// colchoneta recortada a la forma del hueco
function colchon() {
  const s = new THREE.Shape(), C = SECCIONES.slice(2, -1).map(([t, w]) => [Math.max(.05, w - .09), bjLargo / 2 - t * bjLargo]);
  C.forEach(([w, z], i) => i ? s.lineTo(w, -z) : s.moveTo(w, -z)); [...C].reverse().forEach(([w, z]) => s.lineTo(-w, -z));
  const g = new THREE.ExtrudeGeometry(s, { depth: .04, bevelEnabled: true, bevelThickness: .02, bevelSize: .015, bevelSegments: 1 }); g.rotateX(-Math.PI / 2); g.translate(0, .725, 0);
  return g;
}
// malla de la tapa (media caña) o de la caja (costados rectos) a lo largo de z: la cabeza hacia -z
function ataud(caja, y0, dentro) {
  const n = gfx.low ? 6 : 14, P = [], U = [], I = [], filas = SECCIONES.length;
  for (const [t, w0, h] of SECCIONES) for (let i = 0; i <= n; i++) {
    const k = i / n, w = dentro ? Math.max(.03, w0 - .045) : w0, z = (bjLargo / 2 - t * bjLargo) * (dentro ? .97 : 1);
    if (!caja) { const a = (k - .5) * Math.PI; P.push(-w * Math.sin(a), y0 + h * Math.pow(Math.max(0, Math.cos(a)), .55), z); U.push(k, t); }
    else { const v = [[-1, 0], [-1.02, -.3], [-.9, dentro ? -.3 : -.42], [.9, dentro ? -.3 : -.42], [1.02, -.3], [1, 0]], j = Math.min(5, Math.floor(k * 5.999)); P.push(-w * v[j][0], y0 + (dentro ? Math.max(-.3, v[j][1]) : v[j][1]), z); U.push([.03, .25, .36, .36, .25, .03][j], t); }
  }
  const m = n + 1;
  for (let f = 0; f < filas - 1; f++) for (let i = 0; i < n; i++) { const a = f * m + i, b = a + 1, c = a + m, d = c + 1; if (caja) I.push(a, b, c, b, d, c); else I.push(a, c, b, b, c, d); }
  for (const f of [0, filas - 1]) for (let i = 1; i < n; i++) { const a = f * m; if ((f === 0) !== caja) I.push(a, a + i, a + i + 1); else I.push(a, a + i + 1, a + i); }
  if (dentro) for (let i = 0; i < I.length; i += 3) { const a = I[i + 1]; I[i + 1] = I[i + 2]; I[i + 2] = a; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
  return g;
}

function sarcofago(K) {
  const S = bjEn(K, 0, 9.6, 0);
  // estrado de granito en dos gradas, con filete de latón
  S.b(0, 0, 0, 2.3, .26, 3.6, '#55535a', 'mc_veta'); S.b(0, .26, 0, 1.7, .26, 3.0, '#3c3a42', 'mc_veta');
  for (const [w, y, d] of [[2.32, .24, 3.62], [1.72, .5, 3.02]]) { S.b(0, y, -d / 2, w, .022, .022, '#c9a24a', 'mc_oro'); S.b(0, y, d / 2, w, .022, .022, '#c9a24a', 'mc_oro'); S.b(-w / 2, y, 0, .022, .022, d, '#c9a24a', 'mc_oro'); S.b(w / 2, y, 0, .022, .022, d, '#c9a24a', 'mc_oro'); }
  for (const z of [-.8, .8]) S.b(0, .52, z, .86, .06, .2, '#2a2024', 'liso');
  S.geo(ataud(true, 1.0), '#ffffff', 'mc_tapa');
  S.geo(ataud(true, 1.0, true), '#c9a45a', 'mc_cemento'); S.geo(canto(), '#e8bf55', 'mc_oro');
  // lo que hay dentro, que solo se ve con la tapa levantada
  S.geo(colchon(), '#8b9a86', 'mu_terciopelo');
  S.bola(0, .84, -.62, .2, .06, .14, '#ece6d6', 'liso', 14); 
  // la manta, doblada a los pies
  for (let i = 0; i < 3; i++) { const y = .79 + i * .035; S.g(0, y, .5 - i * .012, .42 - i * .02, .03, .46 - i * .03, i % 2 ? '#8a3436' : '#722428', 'liso', .03 * i); S.tubo([-.2 + i * .01, y, .27 + i * .004], [.2 - i * .01, y, .27 + i * .004], .019, i % 2 ? '#8a3436' : '#722428', 'liso', 8); } for (const u of [-.1, .1]) S.b(u, .877, .48, .025, .004, .39, '#c9a45a');
  S.cil(.14, .8, -.2, .048, .048, .17, '#2f6b86', 12, 'metal'); S.cil(.14, .97, -.2, .03, .03, .045, '#d8d8d8', 10, 'metal'); S.aro(.14, .9, -.2, .05, .006, '#d8d8d8', 'metal', Math.PI / 2, 0, 12);
  S.b(-.16, .8, -.18, .2, .12, .07, '#43362a'); S.cil(-.19, .855, -.142, .032, .032, .008, '#c9c4b0', 10, 'metal'); for (let i = 0; i < 4; i++) S.b(-.12, .83 + i * .018, -.143, .07, .006, .004, '#c9c4b0'); S.tubo([-.09, .92, -.18], [0, 1.08, -.22], .004, '#c0c0c0', 'metal', 5);
  S.g(.0, .845, .08, .2, .012, .28, '#e2c84a', 'liso', .25); S.g(.005, .853, .06, .16, .004, .11, '#c23a2a', 'liso', .25); S.g(.0, .853, .17, .15, .004, .03, '#2a4a7a', 'liso', .25);
  S.sol(0, 0, 2.5, 3.8, 1.3);

  /* la tapa, suelta para poder abrirla: se alza y queda recostada, con un canto en el estrado y el otro en el borde de la caja */
  const tapa = new THREE.Group(); tapa.position.set(0, 1.0, 9.6); K.suelto(0, 9.6, tapa);
  const dentro = tapa;
  const L = k => { const b = K.OB.lote('tmp_tapa', k); return b; };
  const pon = (k, q, col) => L(k).add(q, col);
  pon('mc_tapa', ataud(false, 0), '#ffffff');
  const caja = (k, x, y, z, w, h, d, col, ry = 0, rz = 0) => { const q = new THREE.BoxGeometry(w, h, d); if (rz) q.rotateZ(rz); if (ry) q.rotateY(ry); q.translate(x, y, z); pon(k, q, col); };
  const bola = (k, x, y, z, a, b, c, col, n = 12) => { const q = new THREE.SphereGeometry(1, bjSeg(n), bjSeg(n * .7)); q.scale(a, b, c); q.translate(x, y, z); pon(k, q, col); };
  const barra = (k, x0, y0, z0, x1, y1, z1, r0, col, r1 = r0, n = 8) => { const d = new THREE.Vector3(x1 - x0, y1 - y0, z1 - z0), q = new THREE.CylinderGeometry(r1, r0, d.length(), bjSeg(n)); q.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()))); q.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); pon(k, q, col); };
  const zc = bjLargo / 2 - .912 * bjLargo, oro = '#e8bf55';
  // rostro: cara, cejas, ojos pintados, nariz, boca y orejas
  bola('mc_oro', 0, .3, zc, .13, .09, .17, oro, 16);
  for (const s of [-1, 1]) {
    bola('liso', s * .052, .377, zc - .028, .03, .012, .016, '#f4efe2', 8); bola('liso', s * .05, .388, zc - .028, .012, .006, .013, '#14100c', 6);
    caja('liso', s * .06, .378, zc - .062, .075, .012, .012, '#1c3d78', s * -.12); caja('liso', s * .102, .365, zc - .02, .05, .01, .01, '#14100c', s * .25);
    bola('mc_oro', s * .132, .3, zc + .01, .018, .028, .032, oro, 8);
  }
  barra('mc_oro', 0, .384, zc - .03, 0, .405, zc + .035, .01, oro, .022);
  caja('liso', 0, .377, zc + .08, .058, .012, .016, '#a2503a');
  // tocado nemes: casco, alas rayadas hasta el pecho y cobra en la frente
  for (let i = 0; i < 9; i++) {
    const c = i % 2 ? '#1c4486' : '#e8bf55', k = i % 2 ? 'liso' : 'mc_oro';
    for (const s of [-1, 1]) caja(k, s * (.155 + .085 * Math.sin((i + 1) / 10 * Math.PI)), .235 - i * .002, zc - .19 + i * .048, .1, .1, .049, c, 0, s * -.55);
    if (i < 6) for (const s of [-1, 1]) caja(k, s * .14, .265 + i * .002, zc + .25 + i * .045, .085, .06, .046, c, 0, s * -.3);
    if (i < 4) caja(k, 0, .335 - i * .018, zc - .175 - i * .03, .2 - i * .025, .05, .032, c);
  }
  barra('mc_oro', 0, .36, zc - .12, 0, .46, zc - .14, .016, oro, .012); bola('mc_oro', 0, .465, zc - .128, .028, .032, .018, oro, 8);
  // barba trenzada
  for (let i = 0; i < 5; i++) barra(i % 2 ? 'liso' : 'mc_oro', 0, .365 - i * .006, zc + .15 + i * .038, 0, .359 - i * .006, zc + .188 + i * .038, .018 + i * .003, i % 2 ? '#1c4486' : oro);
  // brazos cruzados sobre el pecho, con el cayado y el mayal
  const za = bjLargo / 2 - .7 * bjLargo;
  for (const s of [-1, 1]) {
    barra('mc_oro', s * .35, .17, za + .14, s * .17, .245, za + .17, .042, oro, .038);
    barra('mc_oro', s * .17, .245, za + .17, s * -.09, .275, za - .03, .038, oro, .028);
    bola('mc_oro', s * -.105, .275, za - .045, .04, .028, .04, oro, 8);
    for (const d of [.07, .1]) barra('liso', s * (.35 - d * 1.8), .17 + d * .75, za + .14 + d * .3, s * (.33 - d * 1.8), .179 + d * .75, za + .143 + d * .3, .046, '#1c4486');
    for (let i = 0; i < 7; i++) barra(i % 2 ? 'liso' : 'mc_oro', s * (-.02 - i * .026), .295, za + .04 - i * .048, s * (-.046 - i * .026), .295, za - .008 - i * .048, .015, i % 2 ? '#1c4486' : oro);
  }
  barra('mc_oro', -.2, .295, za - .29, -.25, .29, za - .33, .015, oro); barra('mc_oro', -.25, .29, za - .33, -.29, .275, za - .28, .015, oro);
  for (const k of [0, 1, 2]) barra('liso', .2, .295, za - .29, .25 + k * .035, .27, za - .2 - k * .045, .008, '#9c3524');
  // cresta de los pies y nudos
  bola('mc_oro', 0, .33, bjLargo / 2 - .09, .17, .04, .07, oro, 10);
  const lote = K.OB.lotes.tmp_tapa; delete K.OB.lotes.tmp_tapa;
  for (const k in lote) { const m = new THREE.Mesh(lote[k].geo(), K.OB.mats[k]); dentro.add(m); }

  let abre = 0, meta = 0;
  BJ.vivos.push(dt => { abre += Math.sign(meta - abre) * Math.min(Math.abs(meta - abre), dt * .9); tapa.position.set(abre * .76, 1 - abre * .37 + Math.sin(abre * Math.PI) * .7, 9.6); tapa.rotation.z = -abre * .89; });
  BJ.usos.push({ x: 0, z: 12.05, r: .95, label: () => meta ? 'Cerrar la tapa del sarcófago' : 'Levantar la tapa del sarcófago', run: () => { meta = meta ? 0 : 1; Snd.metro('puertas'); toast(meta ? 'Dentro no hay momia: hay una colchoneta, un termo, un transistor y un tebeo.\nAlguien del turno de noche echa aquí la siesta.' : 'La tapa vuelve a su sitio. Aquí no ha pasado nada.', 4.5); } });
}

function bjEgipto(K, focos, pap) {
  const r = seeded(17), id = 's_egipto';
  bjPlano(K, id, 'mc_losa', -5.85, 5.85, 4.15, 15.85, .008, 4);
  // techo pintado de estrellas y tres vigas de piedra con sus proyectores
  bjPlano(K, id, 'mc_cielo', -5.85, 5.85, 4.15, 15.85, 4.66, 2.4, '#ffffff', true);
  for (const z of [6.6, 9.7, 12.9]) {
    const S = bjEn(K, 0, z, 0); S.b(0, 4.34, 0, 11.7, .34, .5, '#9c8564', 'mc_losa');
    for (const s of [-1, 1]) { S.b(0, 4.34, s * .256, 11.7, .03, .012, '#c9a24a', 'mc_oro'); for (let i = 0; i < 29; i += gfx.low ? 3 : 1) S.b(-5.6 + i * .4, 4.45, s * .256, .14, .15, .008, ['#1f5c78', '#a2402a', '#c9962e'][i % 3]); }
    for (const u of [-3.2, -1, 1, 3.2]) { S.cil(u, 4.22, 0, .012, .012, .12, '#222428', 5, 'metal'); S.g(u, 4.16, 0, .14, .14, .2, '#222428', 'metal', 0, u < 0 ? -.4 : .4); S.b(u, 4.08, u < 0 ? .03 : -.03, .09, .012, .09, '#fff0c8', 'luz'); }
  }
  // zócalo, friso pintado y cornisa en las cuatro paredes
  bjZocalo(K, id, 0, .14, .05, '#4a3b28', 'liso'); bjZocalo(K, id, .14, .9, .025, '#a08660', 'mc_cemento', 1.1); bjZocalo(K, id, .9, .96, .045, '#b59a6c', 'mc_losa');
  bjZocalo(K, id, 3.42, 3.96, .014, '#ffffff', 'mc_friso', 2.2); bjZocalo(K, id, 3.36, 3.42, .045, '#b59a6c', 'mc_losa'); bjZocalo(K, id, 3.96, 4.1, .09, '#b59a6c', 'mc_losa'); bjZocalo(K, id, 4.1, 4.2, .15, '#c4a979', 'mc_losa');

  sarcofago(K);
  // cordón de terciopelo alrededor del estrado
  const C = bjEn(K, 0, 9.6, 0), postes = [[-1.28, -1.93], [1.28, -1.93], [1.28, -.65], [1.28, .65], [1.28, 1.93], [-1.28, 1.93], [-1.28, .65], [-1.28, -.65]];
  postes.forEach(([u, f], i) => {
    C.cil(u, 0, f, .15, .15, .025, '#c9a24a', 14, 'mc_oro'); C.cil(u, .02, f, .022, .022, .9, '#c9a24a', 8, 'mc_oro'); C.bola(u, .95, f, .042, .042, .042, '#c9a24a', 8, 'mc_oro');
    const [a, b] = postes[(i + 1) % postes.length]; if (i !== 4) C.curva([[u, .88, f], [(u + a) / 2, .72, (f + b) / 2], [a, .88, b]], .022, '#7c1c26', 'liso', 8);
  });
  // cartela en su atril
  for (const [x, z, a, n] of [[1.75, 7.7, Math.PI, 'c_sarco']]) { const A = bjEn(K, x, z, a); A.cil(0, 0, 0, .14, .14, .03, '#3a3c40', 12, 'metal'); A.cil(0, 0, 0, .025, .025, .95, '#3a3c40', 8, 'metal'); A.g(0, .99, 0, .46, .025, .26, '#3a3c40', 'metal', 0, -.6); pap.pared(A, n, 0, 1.012, .012, .42, .17, .96); }

  bjCanopos(K, pap, 5.28, 7.0, -Math.PI / 2);
  bjEstela(K, 5.82, 10.4, -Math.PI / 2, 1.8, 2.75, true, r); bjEstela(K, 5.8, 13.3, -Math.PI / 2, 1.15, 2.0, false, r);
  bjEstela(K, -3.7, 4.2, 0, 1.2, 1.9, false, r); bjEstela(K, 3.7, 4.2, 0, 1.2, 1.9, false, r);
  const E = bjEn(K, 5.8, 10.4, -Math.PI / 2); pap.pared(E, 'c_estela', 1.22, 1.35, -.012, .42, .17);
  bjAmuletos(K, pap, -5.25, 6.4, Math.PI / 2, r); bjAmuletos(K, pap, -5.25, 14.2, Math.PI / 2, r);
  bjGata(K, -5.25, 8.6, Math.PI / 2);
  for (const x of [-3.55, 3.55]) for (const z of [6.9, 12.3]) bjColumna(K, x, z);
  bjAnforas(K, 4.7, 15.3, Math.PI); bjAnforas(K, -4.7, 15.3, Math.PI);
  // bancos de mármol
  for (const x of [-2.4, 2.4]) { const B = bjEn(K, x, 5.0, 0); B.b(0, .36, 0, 1.6, .1, .52, '#e4ddcc', 'mc_veta'); for (const u of [-.62, .62]) { B.b(u, 0, 0, .18, .36, .44, '#cfc4ac', 'mc_veta'); B.b(u, .28, 0, .24, .08, .5, '#cfc4ac', 'mc_veta'); } B.sol(0, 0, 1.6, .52, .46); }
  // escalinata a la planta noble, con pasamanos
  const G = bjEn(K, 0, 14.3, 0);
  for (let i = 0; i < 6; i++) { G.b(0, i * .22, i * .26, 2.8, .22, .28, '#d8d0bf', 'mc_veta'); G.b(0, i * .22 + .2, i * .26 - .14, 2.82, .025, .03, '#c9a24a', 'mc_oro'); }
  for (const u of [-1.5, 1.5]) { G.b(u, 0, .65, .14, .5, 1.7, '#bfae8c', 'mc_veta'); G.tubo([u, .95, -.15], [u, 2.1, 1.45], .035, '#c9a24a', 'mc_oro'); for (const [f, h] of [[-.15, .95], [.65, 1.52], [1.45, 2.1]]) G.tubo([u, .4, f], [u, h, f], .02, '#c9a24a', 'mc_oro'); }
  pap.pared(bjEn(K, 0, 15.83, Math.PI), 'r_noble', 0, 2.75, 0, 1.6, .44);
  pap.pared(bjEn(K, 0, 4.18, 0), 'r_egipto', 0, 2.85, 0, 1.5, .41);
  pap.pared(bjEn(K, -5.83, 11, Math.PI / 2), 'r_delfin', 0, 3.29, .03, 1.1, .2);
  // lo de museo: sonda de humedad, rejillas y extintor
  const H = bjEn(K, -5.82, 7.6, Math.PI / 2); H.b(0, 1.6, 0, .14, .2, .04, '#e8e8e4'); H.b(0, 1.7, .025, .09, .05, .004, '#58d0a0', 'luz');
  for (const z of [5.2, 14.4]) { const V = bjEn(K, 5.82, z, -Math.PI / 2); V.b(0, 2.9, 0, .7, .3, .03, '#6a5c44', 'metal'); for (let i = 0; i < 5; i++) V.b(0, 2.93 + i * .055, .02, .62, .02, .012, '#2a241a', 'metal'); }
  const X = bjEn(K, -5.6, 4.6, 0); X.cil(0, .05, 0, .09, .09, .5, '#b3211c', 12, 'metal'); X.bola(0, .55, 0, .09, .06, .09, '#b3211c', 10, 'metal'); X.cil(0, .58, 0, .025, .025, .08, '#1a1a1c', 8, 'metal'); X.curva([[0, .64, 0], [.14, .56, .02], [.11, .25, .05]], .012, '#1a1a1c', 'liso', 10);
  bjLuces(focos, id, [[0, 3.9, 9.0, '#ffe0a8', gfx.low ? 8 : 9, 7], [0, 3.6, 11.6, '#ffd9a0', 4, 6], [4.5, 3.5, 11.2, '#ffcf88', 6.5, 5], [4.2, 3.2, 6.6, '#fff0d4', 4, 5], [-4.4, 3.2, 7.4, '#ffc98a', 4.5, 5.5], [-4.4, 3.2, 13.4, '#ffc98a', 4, 5.5], [0, 3.6, 14.4, '#ffe8c4', 3.5, 6], [0, 3.4, 5.4, '#ffe0b4', 3.5, 6.5]]);
}

export { bjEgipto };
