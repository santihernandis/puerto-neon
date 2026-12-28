/* Guiones de puerta: robar un coche o una moto, subir a uno vacío y bajar. Cada guion son pistas en el tiempo para uno o dos cuerpos (coreografia.js).
   Las posiciones van en metros del coche: [hacia fuera por el lado de la puerta, altura, hacia delante]; con dos números, pisan el suelo. Al otro lado del coche salen reflejadas. */
import { P, S, T, input } from '../nucleo/estado.js';
import { groundH } from '../mundo/world.js';
import { medidas } from '../vehiculos/cajas.js';
import { abre, conPuertas, delCoche, vano } from '../vehiculos/puertas.js';
import { curva, pista, posa, posturaActual, sueltaPose } from '../personajes/coreografia.js';
import { updateHead } from '../personajes/rostro.js';
/* qué grabación lleva el cuerpo en cada momento. L: [[desde, clip, segundo del clip, ritmo], …]; entre una y otra se funden */
function grabado(L, t) { let i = 0; while (i + 1 < L.length && t >= L[i + 1][0]) i++; const q = j => { const [t0, n, s, r] = L[j]; return [n, Math.max(0, s + (t - t0) * r), 1]; }, a = q(i); if (!i) return [a]; const k = Math.min(1, (t - L[i][0]) / .24), w = k * k * (3 - 2 * k); if (w >= 1) return [a]; const b = q(i - 1); b[2] = 1 - w; a[2] = w; return [b, a]; }
const PI2 = Math.PI / 2, V3 = (x, y, z) => new THREE.Vector3(x, y, z);

/* ---------- medidas del coche ---------- */
function planoCoche(c) {
  if (!conPuertas(c)) { const w = medidas(c)[0]; if (c.type !== 'moto') return { w, zb: -.1, z0: .6, S: [.3, 1.02, 0], V: [.3, 1.14, .44], suelo: .42, pilar: 1.4 }; return { w, zb: -.3, z0: .5, S: [0, .92, -.38], V: [.3, 1.02, .35], suelo: .3, pilar: 1 }; }
  const { e, z0, z1, W } = vano(c); if (e.sitio) return { w: W, zb: z1, z0, pilar: e.roof - .2, techo: e.roof, cint: e.belt, ...e.sitio }; const zm = (z1 + z0 - .53) / 2; return { w: W, zb: z1, z0, S: [W * .42, Math.min(e.roof - 1.09, Math.max(e.gy + .54, e.belt - .5)), zm - .2], V: [W * .42, e.belt - .02, z0 - .46], suelo: e.gy + .16, pilar: e.roof - .2, techo: e.roof, cint: e.belt };
}
function escena(c, lado, yo, otro) {
  const d = planoCoche(c), F = lado > 0 ? 'R' : 'L', A = lado > 0 ? 'L' : 'R', punto = (l, y, f) => delCoche(c, l * lado, y, f), marca = (v, ag) => { v.palma = true; v.agarra = ag === undefined ? 1 : ag; return v; }, libre = v => { v.libre = true; return v; };
  const suelo = (l, f) => { const p = punto(l, 0, f); p.y = groundH(p.x, p.z) + .045; return p; }, hoja = () => c.puertas && c.puertas.hojas[lado];
  const enTorso = (m, x, y, z) => marca(m.userData.torso.localToWorld(V3(x, y, z)));
  // un punto pegado a un hueso del cuerpo que se ve
  const hueso = (m, i, j, x, y, z) => { const C = m.userData.cuerpo; if (!C || !(Math.abs(T - C.t0) < .1)) return null; const o = j * 4; return marca(m.localToWorld(V3(x, y, z).applyQuaternion(new THREE.Quaternion(C.D[o], C.D[o + 1], C.D[o + 2], C.D[o + 3])).add(V3(C.PO[i * 3], C.PO[i * 3 + 1], C.PO[i * 3 + 2])))); };
  const aro = x => marca(punto(d.V[0] + x, Math.min(d.V[1] - .08, d.S[1] + .31), d.V[2] - .06));
  const SITIOS = {
    asa: () => { const h = hoja(), a = h ? h.ang : 0, L = d.z0 - d.zb - .2; return marca(punto(d.w + .03 + Math.sin(a) * L, d.cint - .17, d.z0 - Math.cos(a) * L)); },
    canto: () => { const h = hoja(), a = h ? h.ang : 0, L = d.z0 - d.zb; return marca(punto(d.w - .05 + Math.sin(a) * L, (d.cint || 1) - .1, d.z0 - Math.cos(a) * L)); },
    tirador: () => { const h = hoja(), a = h ? h.ang : 0, L = (d.z0 - d.zb) * .62; const fo = d.forro || .2; return marca(punto(d.w - Math.cos(a) * fo + Math.sin(a) * L, Math.min(d.cint - .16, d.S[1] + .34), d.z0 - Math.cos(a) * L - Math.sin(a) * fo)); },
    // al volante por la mitad de abajo, y nunca cerca de los hombros: en los coches bajos el brazo quedaba en alto
    volanteF: () => aro(.15), volanteA: () => aro(-.15),
    pilar: () => marca(punto(d.w - .1, d.pilar, d.zb + .02)), marco: () => marca(punto(d.w - .2, d.techo || 1, d.zb + .42)),
    pedalF: () => punto(d.S[0] + .1, d.suelo, d.pie || d.z0 - .24), pedalA: () => punto(d.S[0] - .1, d.suelo, d.pie ? d.pie + .04 : d.z0 - .2),
    solapa: () => enTorso(otro, (F === 'R' ? .08 : -.08), 1.46, .16), nuca: () => hueso(otro, 5, 5, 0, .07, -.1) || marca(otro.userData.neck.localToWorld(V3(0, .1, -.13))), axila: () => enTorso(otro, (F === 'R' ? .2 : -.2), 1.42, -.06),
    libreF: () => libre(enTorso(yo, F === 'R' ? .3 : -.3, 1.02, .13)), libreA: () => libre(enTorso(yo, F === 'R' ? -.3 : .3, 1.02, .13)),      // brazo suelto, con el cuerpo
    // tras el tirón el brazo sigue a la puerta casi estirado, y luego cuelga
    estelaF: () => { const v = enTorso(yo, F === 'R' ? .33 : -.33, 1.02, -.03); v.agarra = .3; return v; }, cuelgaF: () => { const v = enTorso(yo, F === 'R' ? .28 : -.28, .92, .05); v.agarra = .25; return v; },
    // contrapeso: al tirar con una mano, el otro hombro y su brazo van hacia delante
    contraA: () => { const v = enTorso(yo, F === 'R' ? -.27 : .27, 1.08, .26); v.agarra = .4; return v; },
    costado: () => { const v = enTorso(yo, F === 'R' ? .26 : -.26, 1.14, .24); v.agarra = .5; return v; },
    costadoA: () => { const v = enTorso(yo, F === 'R' ? -.2 : .2, 1.18, .32); v.agarra = .5; return v; },
    hombroF: () => hueso(otro, F === 'R' ? 13 : 7, 3, F === 'R' ? -.03 : .03, .02, .06) || enTorso(otro, F === 'R' ? -.17 : .17, 1.5, .1), espaldaF: () => hueso(otro, 3, 3, F === 'R' ? -.17 : .17, .02, -.25) || enTorso(otro, F === 'R' ? -.17 : .17, 1.4, -.25), costillaF: () => hueso(otro, 1, 1, F === 'R' ? .1 : -.1, .16, -.17) || enTorso(otro, F === 'R' ? .12 : -.12, 1.24, -.17), paletillaA: () => hueso(otro, F === 'R' ? 13 : 7, 3, F === 'R' ? -.02 : .02, -.06, -.13) || enTorso(otro, F === 'R' ? -.15 : .15, 1.42, -.14),
    hombroA: () => hueso(otro, F === 'R' ? 7 : 13, 3, F === 'R' ? .03 : -.03, .02, .06) || enTorso(otro, F === 'R' ? .17 : -.17, 1.5, .1),
    muneca: () => marca(yo.userData['elb' + F].localToWorld(V3(0, -.16, 0))), hombroYo: () => enTorso(yo, F === 'R' ? .14 : -.14, 1.5, .1),
  };
  const DEL_OTRO = ['solapa', 'nuca', 'axila', 'hombroF', 'hombroA', 'espaldaF', 'costillaF', 'paletillaA'], ultimo = {}, suelto = { on: false }, agarre = k => { if (!DEL_OTRO.includes(k)) return SITIOS[k](); if (!suelto.on) { const p = SITIOS[k](); ultimo[k] = yo.worldToLocal(p.clone()); return p; } return marca(yo.localToWorld((ultimo[k] || V3(0, 1.1, .3)).clone()), 0); };
  const donde = k => typeof k === 'string' ? agarre(k) : k.isVector3 ? k : k.length === 2 ? suelo(k[0], k[1]) : punto(k[0], k[1], k[2]);
  // de coordenadas del mundo a las del coche, para arrancar desde la postura en la que esté cada uno
  const aCoche = v => { const q = v.clone().sub(c.mesh.position).applyQuaternion(c.mesh.quaternion.clone().invert()); return [q.x * lado, q.y, q.z]; };
  const frente = m => marca(m.userData.neck.localToWorld(V3(0, .15, .13)));
  return { otro: yo === otro ? null : otro, yo, d, F, A, punto, donde, aCoche, frente, suelto };
}
const alFrente = m => m.localToWorld(V3(0, 1.45, 2));      // sin nadie a quien mirar, la vista va al frente y algo baja: la cabeza no vuelve de golpe a la de la grabación
const cabeza = m => m.userData.neck.localToWorld(V3(0, .12, 0));
/* aplica un guion a un cuerpo en el instante t. G: { cad, rum, inc, lad, gir, cue, mira, F, A (manos), pF, pA (pies) } */
/* Lo aprendido midiendo a los actores: nada arranca y frena en seco en cada postura, la cabeza va por delante del cuerpo, el tronco llega un poco después
   que la cadera y la cadera nunca es un bloque quieto: gira hacia el pie adelantado y cae hacia el lado que no carga. */
const TOMAS = [-.075, -.0375, 0, .0375, .075], PESOS = [.1, .24, .32, .24, .1];
let SECO = -9;      // instante de un golpe: ahí el movimiento no se suaviza
function blanda(K, t) { const fin = K[K.length - 1][0], ini = K[0][0], o = curva(K, t).fill(0), r = Math.min(1, (t - ini) / .08, (fin - t) / .08, Math.max(.12, (Math.abs(t - SECO) - .1) / .12)), a = Math.max(0, r); TOMAS.forEach((d, i) => curva(K, t + d * a).forEach((x, j) => { o[j] += x * PESOS[i]; })); return o; }
const ANTES = { mira: .16, cue: .12, rum: .03, inc: -.03, gir: -.05, lad: -.03 };
const grabaGesto = (L, t) => { let q = null; for (const x of L) if (t >= x[0]) q = x; return q && q[2] ? q : null; };      // cara: [[desde, gesto, cuánto], …]
function actua(E, c, lado, m, G, t, aQuien, tira) {
  // al dibujar, las matrices llevan sumada la altura del terreno; el guion va en llano. Sin esto las manos buscan su sitio metros más arriba
  m.updateMatrixWorld(true); for (const q of [E.yo, E.otro]) if (q && q !== m) q.updateMatrixWorld(true);
  SECO = G.seco || -9;
  if (G.cara) { const n = grabaGesto(G.cara, t); if (n) m.userData.gesto = { n: n[1], k: n[2], T }; }
  const v = (k, z) => G[k] ? blanda(G[k], t + (ANTES[k] || 0) * Math.min(1, t * 5))[0] : z || 0, [l, y, f] = blanda(G.cad, t), cadera = tira ? E.punto(l, y, f).add(tira) : E.punto(l, y, f), dn = k => k === 'frente' ? E.frente(m) : E.donde(k);
  const manos = {}, pies = {}; manos[E.F] = pista(G.F, t, dn); manos[E.A] = pista(G.A, t, dn); pies[E.F] = pista(G.pF, t, dn); pies[E.A] = pista(G.pA, t, dn);
  if (G.codo) manos[E.F].codo = curva(G.codo, t)[0];
  const cu = G.cue ? blanda(G.cue, t + ANTES.cue) : [0, 0]; posa(m, { cadera, a: c.a + lado * v('rum'), inc: v('inc'), lad: lado * v('lad'), gir: lado * v('gir'), cuello: [cu[0], 0, lado * cu[1]], mira: aQuien ? cabeza(aQuien) : G.mira && G.mira.length > 1 ? alFrente(m) : null, cuanto: v('mira'), latigo: Math.abs(t - SECO) < .4, manos, pies, clips: G.clip && grabado(G.clip, t), tronco: G.tron ? curva(G.tron, t)[0] : 1 }); return [l, y, f];
}
// primera clave: la postura en la que ya estaba el cuerpo
function arranque(E, c, lado, m) { const q = posturaActual(m), r = (m.rotation.y - c.a) * lado; return { cad: E.aCoche(q.cadera), rum: Math.atan2(Math.sin(r), Math.cos(r)), mF: q.manos[E.F], mA: q.manos[E.A], pF: q.pies[E.F], pA: q.pies[E.A], inc: m.userData.torso.rotation.x }; }

/* ---------- robar un coche ---------- */
/* En segundos de verdad. La izquierda abre y se queda recogida junto a las costillas; la derecha le estampa la cabeza y se aparta. Mientras el otro está aturdido, entra y lo coge por los dos hombros,
   cada mano al que le queda delante: al volverlo quedan cara a cara y los brazos nunca se cruzan. Tira echándose atrás, y ya de pie lo voltea hasta dejarlo de espaldas a él: la derecha suelta en cuanto está casi en pie, para no atravesarlo; la izquierda se le va a la espalda, a la última costilla, y la derecha vuelve al otro hombro y lo empuja para que caiga boca abajo */
const MARCAS_F = { grito: 1.2, golpe: 1.83, arrastre: 2.95, tope: 3.5, suelta: 5.1 };
function guionYo(E) {
  const { w, zb, S } = E.d, q = Math.max(0, S[2] - zb - .06), hy = Math.min(0, S[1] - .56); return {
    cad: [[1.3, w + .42, .84, zb + .02], [1.52, w + .36, .8 + hy, zb + .04 + q], [1.72, w + .36, .81 + hy, zb - .02 + q], [1.83, w + .24, .75 + hy, zb + .28 + q], [2.08, w + .27, .76 + hy, zb + .25 + q], [2.42, w + .46, .84 + hy, zb + .14 + q], [2.64, w + .4, .77 + hy, zb + .15 + q], [2.85, w + .22, .76 + hy, zb + .16 + q], [3.08, w + .36, .73 + hy, zb + .16 + q], [3.3, w + .6, .74 + hy * .5, zb + .13 + q], [3.5, w + .82, .77, zb + .1 + q], [3.85, w + 1.12, .82, zb + .06 + q], [4.2, w + 1.16, .84, zb + .26], [4.5, w + .98, .83, zb + .44], [4.8, w + .92, .79, zb + .46], [5.1, w + .88, .82, zb + .14]],
    rum: [[1.3, -1.4], [1.55, -1.65], [1.85, -1.3], [2.1, -1.35], [2.85, -1.45], [3.5, -1.6], [3.85, -1.8], [4.2, -2.2], [4.5, -2.75], [4.8, -3], [5.1, -3]],
    seco: 1.83, cara: [[.9, 'enfado', .7], [1.45, 'enfado', 1], [2.1, 'enfado', .85], [4.3, 'enfado', 1]], inc: [[1.3, .3], [1.52, .68], [1.72, .52], [1.83, 1.04], [1.9, .98], [2.08, .88], [2.42, .5], [2.64, .84], [2.85, .94], [3.08, .86], [3.3, .52], [3.5, .16], [3.85, .02], [4.2, .04], [4.55, .04], [4.82, -.02], [5.1, .5]],
    gir: [[1.3, 0], [1.52, -.12], [1.72, -.34], [1.83, .32], [2.2, 0], [5, 0]], lad: [[1.3, 0], [5, 0]],
    clip: [[1.45, 'idle_angry_01', 1, 1]], tron: [[1.3, .5], [1.6, 1], [5, 1]], mira: [[1.2, .9], [5, .9]], cue: [[1.32, 0, 0], [5, 0, 0]],
    F: [[2.42, 2.84, 'hombroF'], [3.92, 4.18, 'espaldaF'], [4.18, 4.52, 'costillaF']], A: [[1.18, 1.54, 'nuca'], [2.08, 2.36, 'costadoA'], [2.44, 2.82, 'hombroA'], [3.62, 3.84, 'costadoA'], [4.3, 4.6, 'paletillaA']],
    pF: [[1.24, 1.46, [w + .22, zb + .3 + q], .1], [3.2, 3.44, [w + .62, zb + .46], .08], [3.6, 3.82, [w + 1.08, zb + .36], .08], [4.2, 4.42, [w + .8, zb + .4], .07], [4.84, 5.06, [w + .74, zb - .16], .08]],
    pA: [[1.5, 1.72, [w + .54, zb - .06 + q], .08], [3.42, 3.64, [w + 1.14, zb - .02], .08], [3.98, 4.2, [w + 1.4, zb + .14], .07], [4.46, 4.7, [w + 1.06, zb + .62], .06]],
  };
}
// a quien sacan: se asusta, da con la frente en el volante, se queda aturdido, sale agarrado por los hombros le dan la vuelta y con el empujón se va de bruces
function guionOtro(E) {
  const { w, S, V, zb } = E.d; return {
    cad: [[0, ...S], [1.72, ...S], [1.83, S[0], S[1], S[2] - .11], [2.05, S[0], S[1], S[2] - .09], [2.3, ...S], [2.95, S[0] + .04, S[1], S[2]], [3.2, w * .62, S[1] + .06, S[2]], [3.5, w * .9, S[1] + .14, S[2] + .02], [3.75, w + .2, .64, S[2]], [3.95, w + .42, .76, S[2] - .02], [4.2, w + .58, .82, S[2] - .1], [4.5, w + .7, .83, S[2] - .28], [4.8, w + .74, .82, S[2] - .34], [4.94, w + .75, .81, S[2] - .5], [5.1, w + .76, .78, S[2] - .84]],
    rum: [[0, 0], [2.1, 0], [2.7, .2], [2.95, .4], [3.2, .8], [3.5, 1.35], [3.9, 1.5], [4.2, 2.1], [4.5, 2.85], [4.72, 3.1], [5.1, 3.14]],
    seco: 1.83, cara: [[.85, 'miedo', 1], [1.95, 'miedo', .45], [2.7, 'miedo', .95]], inc: [[0, -.5], [1.15, -.5], [1.5, -.34], [1.72, -.42], [1.83, .92], [1.93, .74], [2.02, .8], [2.16, .66], [2.42, .08], [2.7, -.12], [2.95, .05], [3.2, .4], [3.5, .62], [3.75, .5], [4.1, .24], [4.6, .14], [4.84, .1], [4.96, .12], [5.1, .46]],
    lad: [[0, 0], [2.1, 0], [2.5, -.14], [2.95, -.1], [3.5, 0]], gir: [[0, 0], [5, 0]],
    clip: [[0, 'sit_chair_idle_neutral_01', 1, 1], [3.1, 'sit_stand_up_chair_left', .4, 1.2], [3.85, 'walk_drunk', .3, 1]], tron: [[0, .8], [2.6, 1], [3.4, .85], [5, .9]],
    mira: [[0, 0], [1.02, 0], [1.25, 1], [1.5, .8], [1.65, 0], [3.8, 0], [4.2, .3], [4.5, 0], [5.1, 0]], cue: [[0, 0, 0], [1.5, 0, 0], [1.71, -.42, 0], [1.83, .58, .04], [1.93, .22, .06], [2.1, .4, .1], [2.36, -.12, .2], [2.62, .25, -.12], [2.92, .1, .16], [3.3, .2, 0], [3.8, .25, .05], [4.5, .1, 0], [4.84, .05, 0], [5.1, -.3, 0]],
    F: [[0, 0, 'volanteF'], [1.12, 1.4, [w * .74, V[1] + .2, S[2] + .32], .05], [1.62, 1.8, 'volanteF'], [2.12, 2.5, 'libreF'], [4.82, 5.08, [w + .52, 1.02, S[2] - 1.3]]],
    A: [[0, 0, 'volanteA'], [2.16, 2.52, 'frente'], [2.92, 3.2, 'libreA'], [4.84, 5.09, [w + .98, 1.02, S[2] - 1.3]]],
    pF: [[0, 0, 'pedalF'], [3.1, 3.42, [w + .26, zb + .08], .14], [3.8, 4, [w + .56, S[2] - .12], .07], [4.22, 4.44, [w + .6, S[2] - .34], .07], [4.9, 5.08, [w + .64, S[2] - .92], .08]],
    pA: [[0, 0, 'pedalA'], [3.34, 3.7, [w + .32, zb + .34], .16], [4.02, 4.22, [w + .72, S[2] + .02], .07], [4.44, 4.64, [w + .86, S[2] - .28], .07]],
  };
}
/* ---------- coche vacío ---------- */
/* en segundos de verdad. Primero llega el cuerpo; solo entonces va la mano al tirador. Abre, se gira, mete la pierna de dentro, se sienta, recoge la otra y cierra */
const VACIO = { puerta: .78, abierta: 1.1, dentro: 2.6, cierra: 3.0, fin: 3.6 };
const HOJA_YO = [[.72, 0], [.8, .1], [1.04, 1.28], [1.24, 1.2], [1.46, 1.23], [2.14, 1.22], [2.6, .78], [3.0, .74], [3.34, 0]];      // la puerta: portazo hasta su tope y un rebote corto; se la trae con la mano al sentarse y la cierra de un tirón
function guionVacio(E, i) {
  const { w, zb, S } = E.d; return {
    cad: [[0, ...i.cad], [.42, w + .44, .87, zb - .24], [.58, w + .36, .8, zb - .24], [.76, w + .36, .79, zb - .26], [.94, w + .54, .81, zb - .3], [1.14, w + .54, .87, zb - .28], [1.38, w + .4, .89, zb + .08], [1.6, w + .22, .86, zb + .34], [1.84, w + .02, .7, zb + .28], [2.06, S[0] + .2, S[1] + .08, S[2] + .06], [2.3, S[0] + .03, S[1] + .01, S[2] + .02], [2.6, ...S], [3.6, ...S]],
    rum: [[0, i.rum], [.46, -1.3], [1.1, -1.1], [1.36, -.6], [1.6, -.2], [1.84, .14], [2.08, .42], [2.26, .4], [2.6, .06], [2.8, 0]],
    inc: [[0, 0], [.4, .2], [.56, .4], [.78, .56], [.96, .56], [1.12, .4], [1.4, .1], [1.66, .12], [1.86, .16], [2.06, .06], [2.3, -.16], [2.6, -.56], [2.8, -.5], [2.98, -.36], [3.3, -.56], [3.6, -.58]],
    lad: [[0, 0], [1.6, 0], [1.84, -.24], [2.06, -.52], [2.28, -.5], [2.6, -.06], [2.8, -.16], [2.98, -.3], [3.3, 0], [3.6, 0]], gir: [[0, 0], [.7, -.36], [.92, .95], [1.08, .72], [1.4, 0], [2.7, 0], [2.98, .4], [3.34, .05], [3.6, 0]],
    clip: [[0, 'walk_neutral', .2, 1], [.44, 'idle_neutral_02', 1, 1], [1.3, 'sit_down_chair_left', 1.35, 1.35], [2.6, 'sit_chair_idle_neutral_01', 2, 1]], tron: [[0, .3], [.5, .5], [1.3, .5], [1.7, .85], [2.6, .9]],
    // el tirón sale del hombro: el codo se queda quieto desde que agarra hasta que el brazo cuelga
    codo: [[0, 0], [.48, 0], [.64, 1], [1.2, 1], [1.5, 0], [3.6, 0]],
    mira: [[0, 0]], cue: [[0, 0, 0], [.4, .3, 0], [.9, .25, 0], [1.3, .1, 0], [1.75, .25, 0], [2.1, .3, 0], [2.6, .42, 0], [3.6, .44, 0]],
    F: [[0, 0, 'libreF'], [.48, .72, 'asa'], [.86, 1.1, 'estelaF'], [1.12, 1.44, 'cuelgaF'], [1.62, 1.92, 'tirador'], [3.34, 3.58, 'volanteF']], A: [[0, 0, 'libreA'], [.76, .94, 'contraA'], [1.08, 1.4, 'libreA'], [2.56, 3, 'volanteA']],
    // para tirar: el pie izquierdo atrasado y lejos de la hoja, el derecho delante. Los dos quietos mientras el peso pasa de uno a otro
    pF: [[0, 0, i.pF], [.04, .26, [w + .62, zb - .2], .08], [1.3, 1.54, [w + .2, zb + .42], .07], [2.06, 2.36, [w - .1, E.d.suelo + .12, S[2] + .47], .1], [2.36, 2.7, 'pedalF', .04]], pA: [[0, 0, i.pA], [.24, .46, [w + .36, zb - .46], .08], [1.16, 1.36, [w + .3, zb + .06], .06], [1.54, 1.92, 'pedalA', .2]],
  };
}
/* robar = abrir como arriba, el forcejeo, y entrar como arriba cuando ha terminado de lanzarlo */
const DOBLES = ['F', 'A', 'pF', 'pA'], SALTO_F = MARCAS_F.suelta;
function unidoRobo(E, i) {
  const V = guionVacio(E, i), L = guionYo(E), b = MARCAS_F.suelta, G = {}; for (const k in V) G[k] = [...V[k].filter(q => q[0] < 1.15), ...(L[k] || []), ...V[k].filter(q => q[0] > 1.3).map(q => DOBLES.includes(k) ? [q[0] + b, q[1] + b, ...q.slice(2)] : [q[0] + b, ...q.slice(1)])];
  G.mira.push([b + .6, .9], [b + 1.2, 0]); G.seco = L.seco; G.cara = [...L.cara, [b + 1.5, 'enfado', 0]];
  /* lo ha lanzado: los brazos salen detrás del cuerpo, el tronco se va con ellos, un paso frena la inercia y solo entonces se endereza y vuelve */
  const { w, zb } = E.d, mas = (k, ...q) => { G[k].push(...q.map(x => DOBLES.includes(k) ? [b + x[0], b + x[1], ...x.slice(2)] : [b + x[0], ...x.slice(1)])); G[k].sort((p, q) => p[0] - q[0]); };
  mas('F', [-.02, .2, [w + .64, 1.24, zb - .84]], [.3, .56, [w + .68, .96, zb - .76]], [.6, .98, 'libreF']); mas('A', [-.02, .23, [w + 1.06, 1.2, zb - .86]], [.36, .62, [w + 1.1, .92, zb - .7]], [.68, 1.04, 'libreA']);
  mas('cad', [.16, w + .94, .8, zb - .12], [.4, w + .92, .8, zb - .24], [.66, w + .88, .87, zb - .18], [.94, w + .72, .89, zb - .08], [1.16, w + .52, .88, zb + .04]);
  mas('inc', [.18, .68], [.4, .5], [.7, .14], [1, .06]); mas('rum', [.2, -2.92], [.5, -2.8], [.8, -2.1], [1.1, -1.2]); mas('gir', [.8, 0]);
  mas('pA', [.06, .3, [w + 1.1, zb - .5], .06], [.72, .95, [w + .6, zb - .06], .08]); mas('pF', [.46, .7, [w + .74, zb - .02], .07], [1.06, 1.3, [w + .28, zb + .34], .08]);
  mas('clip', [.62, 'walk_neutral', .2, 1.1], [1.3, 'sit_down_chair_left', 1.35, 1.35]); return G;
}
const MARCAS_R = { ...MARCAS_F, puerta: VACIO.puerta, abierta: VACIO.abierta, dentro: VACIO.dentro + SALTO_F, cierra: VACIO.cierra + SALTO_F, fin: VACIO.fin + SALTO_F };
/* ---------- bajar ---------- */
const BAJA = { puerta: .1, fin: .98 };
function guionBaja(E, fin) {
  const { w, zb, S } = E.d; return {
    cad: [[0, ...S], [.2, S[0] + .06, S[1] + .02, S[2]], [.42, w + .02, S[1] + .14, S[2] + .06], [.62, w + .36, .78, zb + .26], [.82, w + .52, .89, zb + .06], [.98, ...fin]], rum: [[0, 0], [.2, .1], [.42, .75], [.62, 1.1], [.98, 1.35]], inc: [[0, -.22], [.2, .1], [.42, .46], [.62, .4], [.82, .14], [.98, 0]], lad: [[0, 0], [.4, -.18], [.68, 0]], clip: [[0, 'sit_stand_up_chair_left', .45, 1.7], [.82, 'idle_neutral_01', 1, 1]], tron: [[0, .7], [.4, .7], [.9, .3]],
    F: [[0, 0, 'volanteF'], [.02, .14, 'tirador'], [.36, .54, 'canto'], [.72, .98, 'libreF']], A: [[0, 0, 'volanteA'], [.5, .8, 'libreA']],
    pF: [[0, 0, 'pedalF'], [.18, .42, [w + .42, zb + .2], .2], [.8, .98, [fin[0] + .02, fin[2] - .11], .05]], pA: [[0, 0, 'pedalA'], [.4, .66, [w + .5, zb + .44], .3], [.76, .94, [fin[0], fin[2] + .11], .06]],
  };
}
/* ---------- vehículos sin puerta: helicópteros, avionetas, tanque, todoterreno militar, lancha ---------- */
const MONTA = { puerta: 9, dentro: 1.2, fin: 1.2 };
function guionMonta(E, i) {
  const { w, S } = E.d; return {
    cad: [[0, ...i.cad], [.24, w + .42, .9, -.24], [.48, w + .3, .96, -.12], [.74, w - .02, S[1] + .16, S[2] + .02], [.98, S[0] + .1, S[1] + .06, S[2] + .04], [1.2, ...S]], rum: [[0, i.rum], [.24, -1.3], [.5, -.8], [.8, -.25], [1.05, 0]],
    inc: [[0, 0], [.24, .12], [.5, .26], [.78, .32], [1, .12], [1.2, -.12]], lad: [[0, 0], [.5, -.08], [.78, -.16], [1.05, 0]], clip: [[0, 'idle_neutral_01', 1, 1], [.5, 'sit_down_chair_left', 1.6, 1.8]], tron: [[0, .5], [1, .8]], F: [[0, 0, i.mF], [.05, .28, [w + .02, 1.36, .3]], [.86, 1.1, 'volanteF']], A: [[0, 0, i.mA], [.12, .4, [w - .05, 1.3, -.3]], [.74, 1, 'volanteA']],
    pF: [[0, 0, i.pF], [.02, .22, [w + .34, -.02], .06], [.64, .96, 'pedalF', .2]], pA: [[0, 0, i.pA], [.26, .5, [w + .02, E.d.suelo, .08], .14], [.86, 1.12, 'pedalA', .06]],
  };
}
// bajar de una moto o de algo sin puerta: la pierna de fuera al suelo, la otra pasa por encima y se sueltan las manos
const DESMONTA = { puerta: 9, fin: .82 };
function guionDesmonta(E, fin, moto) {
  const { w, S } = E.d, a = w + .3; return {
    cad: [[0, ...S], [.22, S[0] + .1, S[1] + .1, S[2]], [.46, w + .06, S[1] + .05, S[2] - .02], [.66, w + .34, .9, S[2]], [.82, ...fin]], rum: [[0, 0], [.3, -.1], [.6, .6], [.82, 1.35]], inc: [[0, moto ? .3 : -.12], [.24, .34], [.5, .3], [.82, 0]], lad: [[0, 0], [.34, -.16], [.64, 0]], clip: [[0, 'sit_stand_up_chair_left', .5, 1.7], [.7, 'idle_neutral_01', 1, 1]], tron: [[0, .8], [.8, .4]],
    F: [[0, 0, 'volanteF'], [.46, .74, 'libreF']], A: [[0, 0, 'volanteA'], [.52, .8, 'libreA']],
    pF: [[0, 0, moto ? [w + .02, .42, -.12] : 'pedalF'], [.04, .28, [a, S[2] + .06], .08], [.7, .82, [fin[0] + .02, fin[2] - .11], .04]], pA: [[0, 0, moto ? [-w - .02, .42, -.12] : 'pedalA'], [.22, .6, [a + .12, S[2] - .2], moto ? .72 : .25], [.66, .8, [fin[0], fin[2] + .11], .05]],
  };
}
/* ---------- moto ---------- */
const MOTO = { grito: .1, arrastre: .5, tope: .72, suelta: 1.12, dentro: 1.86, fin: 1.86 };
function motoYo(E, i, r) {
  const { w } = E.d; return {
    cad: [[0, ...i.cad], [.24, w + .46, .86, -.42], [.5, w + .4, .8, -.36], [.78, w + .8, .74, -.44], [1, w + 1.12, .8, -.62], [1.14, w + 1.02, .86, -.72], [1.32, w + .5, .92, -.5], [1.58, w + .12, 1.02, -.42], [1.86, ...r]],
    rum: [[0, i.rum], [.24, -PI2], [.6, -1.6], [.9, -2], [1.14, -2.7], [1.32, -1.5], [1.58, -.35], [1.86, 0]], inc: [[0, 0], [.24, .3], [.5, .42], [.78, -.16], [1, .1], [1.14, .55], [1.32, .3], [1.58, .4], [1.86, .3]], lad: [[0, 0], [1.3, 0], [1.56, -.3], [1.86, 0]],
    clip: [[0, 'idle_angry_01', 1, 1], [1.2, 'walk_neutral', .2, 1.2], [1.42, 'sit_chair_idle_neutral_01', 2, 1]], tron: [[0, 1], [1.86, .9]], mira: [[0, .6], [.2, 1], [1.12, 1], [1.3, 0]], F: [[0, 0, i.mF], [.04, .26, 'solapa'], [1.1, 1.24, [w + .9, 1.1, -1.5]], [1.28, 1.48, 'volanteF']], A: [[0, 0, i.mA], [.08, .3, 'axila'], [1.12, 1.26, [w + .6, 1.05, -1.6]], [1.5, 1.74, 'volanteA', .1]],
    pF: [[0, 0, i.pF], [.02, .22, [w + .34, -.2], .07], [.62, .82, [w + .84, -.12], .08], [.96, 1.12, [w + 1, -.9], .08], [1.18, 1.34, [w + .22, -.36], .08], [1.7, 1.86, [w + .02, .42, -.12], .05]], pA: [[0, 0, i.pA], [.1, .28, [w + .5, -.56], .07], [.5, .7, [w + 1.1, -.56], .08], [.84, 1, [w + 1.36, -.5], .08], [1.36, 1.72, [-w - .02, .42, -.12], .78]],
  };
}
function motoOtro(E, r, i) {
  const { w } = E.d; return {
    cad: [[0, ...r], [.5, ...r], [.72, .22, r[1] + .03, r[2] - .03], [.92, w + .4, .74, r[2] - .22], [1.12, w + .72, .62, r[2] - .75]], rum: [[0, 0], [.5, 0], [.8, .8], [1.12, 2.4]],
    inc: [[0, i.inc], [.3, .1], [.5, .05], [.8, .55], [1.12, .95]], lad: [[0, 0], [.3, .2], [.5, .1], [.78, -.8], [1.12, -.1]], gir: [[0, 0], [.25, .4], [.5, .3], [1, 0]], clip: [[0, 'sit_chair_idle_neutral_01', 1, 1], [.55, 'sit_stand_up_chair_left', .7, 1.5], [.9, 'run_injured', .1, .9]], tron: [[0, .9], [1.12, .9]], mira: [[0, 0], [.18, 1], [.6, .6], [.9, 0]],
    F: [[0, 0, i.mF], [.24, .42, 'muneca'], [.9, 1.08, [w + .9, .55, r[2] - 1.5]]], A: [[0, 0, i.mA], [.74, 1, [w + .6, .6, r[2] - 1.5], .1]], pF: [[0, 0, i.pF], [.62, .84, [w + .34, r[2] + .1], .06], [.96, 1.1, [w + .8, r[2] - .6], .08]], pA: [[0, 0, i.pA], [.66, 1.02, [w + .5, r[2] - .3], .45]],
  };
}

/* ---------- función ---------- */
const PASO_ACTO = { robo: 1, vacio: 1, baja: .74, moto: .8, motoVacia: .75, monta: .78, desmonta: .75 };      // un cuerpo de verdad se toma su tiempo
const ACTO = { on: false };      // el que se está representando
/* tipo: 'robo', 'vacio', 'moto', 'motoVacia' o 'baja'. aguante: cuánto se resiste. avisos: { grito, golpe, suelta } se llaman una vez en su momento */
function empiezaActo(tipo, c, lado, otro, o) {
  const E = escena(c, lado, P.mesh, otro), M = { robo: MARCAS_R, vacio: VACIO, baja: BAJA, moto: MOTO, motoVacia: MOTO, monta: MONTA, desmonta: DESMONTA }[tipo], sale = tipo === 'baja' || tipo === 'desmonta', i = sale ? null : arranque(E, c, lado, P.mesh); let yo, el = null;
  if (tipo === 'robo') { yo = unidoRobo(E, i); el = guionOtro(E); } else if (tipo === 'vacio') yo = guionVacio(E, i); else if (tipo === 'monta') yo = guionMonta(E, i); else if (sale) yo = (tipo === 'baja' ? guionBaja : guionDesmonta)(E, E.aCoche(V3(o.fin.x, groundH(o.fin.x, o.fin.z) + .907, o.fin.z)), c.type === 'moto');
  else { const j = otro && arranque(E, c, lado, otro), r = j ? j.cad : E.d.S; yo = motoYo(E, i, r); if (j) el = motoOtro(E, r, j); if (c.type !== 'moto') { yo.pF[yo.pF.length - 1] = [1.62, 1.84, 'pedalF', .12]; yo.pA[yo.pA.length - 1] = [1.36, 1.68, 'pedalA', .3]; } }
  Object.assign(ACTO, { on: true, tipo, c, lado, otro, E, M, yo, el, t: tipo === 'motoVacia' ? 1.12 : 0, hechos: {}, aguante: 1, avisos: {}, tope: 9, cerrar: true }, o); if (tipo === 'motoVacia') { for (const k of ['cad', 'rum']) yo[k] = [[1.12, ...[].concat(i[k])], ...yo[k].filter(q => q[0] > 1.2)]; yo.inc = [[1.12, 0], [1.4, .25], [1.86, .3]]; for (const [k, z] of [['F', i.mF], ['A', i.mA], ['pF', i.pF], ['pA', i.pA]]) yo[k] = [[0, 0, z], ...yo[k].filter(q => q[0] > 1.15)]; }
}
// una vez al pasar por la marca
const alPasar = (m, f) => { const a = ACTO; if (a.M[m] !== undefined && a.t >= a.M[m] && !a.hechos[m]) { a.hechos[m] = 1; f(); } };
function puertaA(ang) { if (ang < .004 && !ACTO.c.puertas) return; const v = ACTO.c.puertas && ACTO.c.puertas.hojas[ACTO.lado]; if (v && v.quiere < v.pide - .02) ACTO.tope = Math.min(ACTO.tope, v.quiere); const h = abre(ACTO.c, ACTO.lado, 1.3); if (!h || h.rota) return; ang = Math.min(ang, ACTO.tope); h.ang = ang; h.vel = 0; h.quiere = h.pide = ang; }      // la mueve la mano; si da con algo, no pasa de ahí
// devuelve true mientras dure
function aRastras(a, dt) {
  const e = a.tira || (a.tira = new THREE.Vector3()), C = P.mesh.userData.cuerpo, con = P.mesh.userData.contacto, viva = C && con && a.t > a.M.arrastre && Math.abs(T - C.t0) < .1; let falta = 0;
  if (viva) for (const [l, h] of [['R', 7], ['L', 13]]) {
    const p = con.manos[l]; if (!p || p.libre || !p.palma || !(p.w > .5)) continue; const v = i => new THREE.Vector3(C.PO[i * 3], C.PO[i * 3 + 1], C.PO[i * 3 + 2]), A = P.mesh.localToWorld(v(h)), n = p.clone().sub(A), f = n.length() - (v(h).distanceTo(v(h + 1)) + v(h + 1).distanceTo(v(h + 2))) * .97 - .075;
    if (f > falta) { falta = f; e.addScaledVector(n, -Math.min(f, .3) / n.length() * (1 - Math.exp(-dt * 14))); }
  }
  if (!falta) e.multiplyScalar(Math.exp(-dt * 1.5)); e.y = 0; if (e.length() > .3) e.setLength(.3); return e;      // tira de él, no lo levanta
}
function representa(dt) {
  const a = ACTO, { M, c, lado, E } = a; if (!a.on) return false; P.mesh.updateMatrixWorld(true); let v = PASO_ACTO[a.tipo] || 1; const gas = input.a || input.y < -.55 || S.wanted > 0 && a.tipo !== 'baja';
  if (a.el && M.arrastre && a.t >= M.arrastre && a.t < M.tope) v /= a.aguante; else if (M.dentro && a.t > (M.suelta || 0) && gas || /baja|desmonta/.test(a.tipo) && Math.hypot(input.x, input.y) > .5) v = a.tipo === 'vacio' ? 1.7 : 1.45;      // con prisa se da prisa
  a.t += dt * v; const t = a.t;
  if (c.t.m && conPuertas(c)) {
    if (a.tipo === 'baja') { if (t > M.puerta) puertaA(curva([[M.puerta, 0], [.34, 1.12]], t)[0]); }
    else if (t > M.puerta - .06) { const cie = a.cerrar !== false && t > M.cierra; if (t > M.dentro && gas && !cie) a.cerrar = false; if (a.cerrar === false && t > M.dentro) a.t = M.fin; else { const x = t - (M.fin - VACIO.fin); puertaA(curva(HOJA_YO, a.tipo === 'robo' && x < 1.3 ? Math.min(1.3, t) : x)[0]); } }
  }
  if (a.el && a.otro) {      // quien se resiste tira hacia dentro a sacudidas
    const m = a.otro; let q = t; if (a.aguante > 1 && t > M.arrastre && t < M.tope) { const k = (t - M.arrastre) / (M.tope - M.arrastre); q = t - Math.max(0, Math.sin(k * Math.PI * 3)) * .07 * a.aguante; c.bv = (c.bv || 0) + Math.cos(k * 19) * dt * 1.8 * lado; }
    actua(E, c, lado, m, a.el, q, P.mesh, aRastras(a, dt)); updateHead(m, 2, 'miedo', null, dt);
  }
  const [l, , f] = actua(E, c, lado, P.mesh, a.yo, Math.min(t, M.fin), a.otro), p = E.punto(l, 0, f); P.x = p.x; P.z = p.z; P.a = P.mesh.rotation.y; P.speed = 0; if (a.tipo === 'monta' && t > .9 && (c.t.air || c.t.big)) P.mesh.visible = false;      // ya dentro del casco
  if (P.gun) P.gun.visible = false; P.manosLibres = true; updateHead(P.mesh, 1, a.otro ? 'enfado' : 'neutro', null, dt);
  for (const m of ['grito', 'golpe', 'suelta']) alPasar(m, () => { if (a.avisos[m]) a.avisos[m](); if (m === 'suelta') { a.otro = null; E.suelto.on = true; } });
  if (t >= M.fin) { acabaActo(); return false; } return true;
}
function acabaActo() { if (!ACTO.on) return; ACTO.on = false; ACTO.otro = ACTO.el = null; sueltaPose(P.mesh); P.manosLibres = false; if (P.gun) P.gun.visible = true; }
/* desde dónde se ve bien: por detrás y por fuera de la puerta */
const vistaActo = () => ACTO.on && !/baja|desmonta/.test(ACTO.tipo) ? { a: Math.atan2(-Math.cos(ACTO.c.a) * ACTO.lado * .55 + Math.sin(ACTO.c.a) * .83, Math.sin(ACTO.c.a) * ACTO.lado * .55 + Math.cos(ACTO.c.a) * .83), cerca: ACTO.el ? 4.6 : 6 } : null;
const sitioActo = c => { const d = planoCoche(c); return conPuertas(c) ? [d.w + .72, d.zb - .24] : [d.w + .5, -.42]; };

export { ACTO, acabaActo, empiezaActo, representa, sitioActo, vistaActo };
