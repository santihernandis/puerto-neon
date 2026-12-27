/* Lo que vive en el cuarto de la Ronda sin que nadie lo llame: la vecina de arriba, la gotera, la cucaracha y el gato gris. */
import { toast } from '../../nucleo/eventos.js';
import { S } from '../../nucleo/estado.js';
import { bx, lin } from '../../motor/gfx.js';
import { Snd } from '../../motor/audio.js';
import { afGrupo } from './afueras_obra.js';

const afNoche = () => S.time >= 20 || S.time < 7;
/* ---------- bichos ---------- */
function afBichos(K, C) {
  const A = C.af, m = c => new THREE.MeshLambertMaterial({ color: lin(c) }), pelo = m('#8b8f93'), oscuro = m('#5d6165'), claro = m('#d8dadc'), ojo = new THREE.MeshBasicMaterial({ color: lin('#d8e23a') });
  const bola = (g, x, y, z, a, b, c, mt) => { const q = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 9), mt); q.scale.set(a, b, c); q.position.set(x, y, z); g.add(q); return q; };
  const G = A.gato = afGrupo(K, -2.75, -4.4, .985); G.rotation.y = .35;
  bola(G, 0, .12, 0, .17, .12, .11, pelo); bola(G, -.07, .1, 0, .12, .11, .12, oscuro); bola(G, .12, .1, .02, .07, .1, .08, claro);
  const cab = A.gatoCabeza = new THREE.Group(); cab.position.set(.15, .26, .03); G.add(cab); bola(cab, 0, 0, 0, .085, .075, .08, pelo); bola(cab, .01, -.025, .065, .04, .028, .03, claro); bola(cab, .01, -.012, .094, .01, .007, .008, m('#d97a8a'));
  for (const s of [-1, 1]) { const o = new THREE.Mesh(new THREE.ConeGeometry(.03, .07, 4), oscuro); o.position.set(s * .052, .075, 0); o.rotation.z = -s * .25; cab.add(o); bola(cab, s * .032 + .008, .012, .073, .014, .017, .008, ojo); bx(cab, s * .032 + .008, .012, .082, .005, .022, .003, '#111111'); bx(cab, s * .08, -.022, .065, .07, .003, .003, claro); bola(G, .13 + .0, .02, s * .06, .045, .025, .035, claro); }
  const cola = A.cola = new THREE.Group(); cola.position.set(-.15, .06, 0); G.add(cola); for (let i = 0; i < 6; i++) bola(cola, -.02 - i * .025, i * i * .007, i * .004, .032, .032, .032, i > 4 ? claro : i % 2 ? oscuro : pelo);
  G.visible = false;
  // la raspa que queda en el alféizar y la sardina fresca
  A.sardina = afGrupo(K, -2.35, -4.4, 1.0); bx(A.sardina, 0, 0, 0, .13, .022, .045, '#9fb4c0'); bx(A.sardina, -.08, 0, 0, .035, .012, .06, '#7a8f9c'); bx(A.sardina, .05, .012, .012, .012, .006, .012, '#111111'); A.sardina.visible = false;
  const cu = A.cuca = afGrupo(K, -4.3, 1.8, .012); cu.scale.setScalar(1.6); bola(cu, 0, .004, 0, .014, .007, .03, m('#4a2410')); bola(cu, 0, .004, .033, .009, .006, .009, m('#2a1408')); for (const s of [-1, 1]) { for (const z of [-.015, 0, .015]) bx(cu, s * .02, 0, z, .022, .002, .003, '#2a1408'); bx(cu, s * .012, .006, .052, .002, .002, .035, '#2a1408').rotation.y = s * .45; } cu.visible = false;
}
// cruza el suelo cuando se enciende la luz de noche
function afCucaracha(C, sala) {
  const A = C.af; if (!afNoche() || A.corre) return false;
  A.corre = { t: 0, ruta: sala === 'af_cuarto' ? [[3.9, 1.9], [2.6, .8], [2.9, -.6], [4.5, -1.3]] : [[-4.2, 1.9], [-3.4, .9], [-3.3, -1.1], [-2.0, -2.0]] }; C.datos().cucas = (C.datos().cucas || 0) + 1; return true;
}
function afPasoCuca(C, dt) {
  const A = C.af, c = A.corre, g = A.cuca; if (!c) return; c.t += dt; const u = c.t * .9 - .3, n = c.ruta.length - 1; if (u > n) { A.corre = null; g.visible = false; return; }
  const i = Math.max(0, Math.min(n - 1, Math.floor(u))), f = Math.max(0, Math.min(1, u - i)), [a, b] = [c.ruta[i], c.ruta[i + 1]]; g.visible = c.t > .1; g.position.x = a[0] + (b[0] - a[0]) * f + Math.sin(c.t * 34) * .012; g.position.z = a[1] + (b[1] - a[1]) * f; g.rotation.y = Math.atan2(b[0] - a[0], b[1] - a[1]) + Math.sin(c.t * 23) * .25;
}
/* ---------- la vecina de arriba ---------- */
const AF_VECINA = [
  ['Arriba: tacones. A estas horas.', k => { for (let i = 0; i < 9; i++) Snd.soplo(.05, .2 - (i % 2) * .05, 300 + (i % 2) * 90, i * .34); }],
  ['Arriba arrastran un armario. Otra vez.', () => { for (let i = 0; i < 14; i++) { Snd.soplo(.22, .09, 220 + i % 4 * 40, i * .13); Snd.nota(62 + i % 3 * 7, .14, 'sawtooth', .03, i * .13); } }],
  ['—¡Que te dije el jueves!\n—¡Y yo que este jueves no!', () => { [[190, 0], [170, .16], [215, .34], [180, .52], [300, .95], [330, 1.1], [270, 1.28], [350, 1.46], [200, 1.9], [160, 2.05]].forEach(([f, t]) => Snd.nota(f, .13, 'sawtooth', .028, t, f * .86)); }],
  ['Una canica. Bota, rueda, bota. No tienen niños.', () => { let t = 0; for (let i = 0; i < 9; i++) { Snd.nota(1900 - i * 40, .03, 'triangle', .06, t); t += .42 - i * .038; } }],
  ['—Paquita, ¿has visto mis gafas?\n—¡En la nevera!', () => { [[260, 0], [240, .14], [290, .28], [230, .44], [360, 1.2], [300, 1.36], [250, 1.52]].forEach(([f, t]) => Snd.nota(f, .12, 'square', .02, t, f * .9)); }],
];
const afGolpe = (n, desde, vol) => { for (let i = 0; i < n; i++) { Snd.nota(105, .12, 'sine', vol || .28, desde + i * .32, 55); Snd.soplo(.07, .16, 500, desde + i * .32); } };
function afVida(C, dt) {
  const A = C.af, d = C.datos();
  // vecina
  if ((A.tVec -= dt) <= 0) { const v = AF_VECINA[(A.nVec = (A.nVec + 1) % AF_VECINA.length)]; v[1](); if (!C.modo || C.modo.y === undefined || Math.random() < .5) toast(v[0], 3); A.tVec = 30 + Math.random() * 25; }
  // gotera: cambia de ritmo cada cierto tiempo
  if ((A.tRitmo -= dt) <= 0) { A.ritmo = [.8, 1.7, .45, 2.6][(A.iRitmo = ((A.iRitmo || 0) + 1) % 4)]; A.tRitmo = 14; }
  A.tGota = (A.tGota || 0) + dt; const g = A.gotera, p = Math.max(0, (A.tGota - A.ritmo + .45) / .45); g.position.y = 2.46 - p * p * 2.18;
  if (A.tGota >= A.ritmo) { A.tGota = 0; Snd.nota(880, .06, 'sine', .035, 0, 1500); }
  // fregadero
  A.tFreg = (A.tFreg || 0) + dt; A.gota.position.y = 1.065 - Math.max(0, A.tFreg - 2.2) ** 2 * .9; if (A.gota.position.y < .9) { A.tFreg = 0; Snd.nota(1300, .05, 'sine', .025, 0, 900); }
  // radiador
  if ((A.tRad -= dt) <= 0) { afRadiador(); A.tRad = 40 + Math.random() * 40; }
  // gato: viene si hay sardina; a la segunda se queda
  if (A.sardina.visible && (A.tGato -= dt) <= 0) { if (!A.gato.visible) { A.gato.visible = true; Snd.nota(620, .35, 'triangle', .09, 0, 430); toast('Un gato gris. Te mira como si\nllegaras tarde.', 3.5); A.tGato = 5; } else { A.sardina.visible = false; d.gato = (d.gato || 0) + 1; toast(d.gato > 1 ? 'Se ha quedado. Ya tienes compañero de piso.\nNo paga alquiler.' : 'Se la zampa y se va. Volverá si hay más.', 4); if (d.gato < 2) A.tFuera = 6; } }
  if (A.tFuera > 0 && (A.tFuera -= dt) <= 0) A.gato.visible = false;
  if (A.gato.visible) { const t = (A.tMiau = (A.tMiau || 0) + dt); A.cola.rotation.y = Math.sin(t * 1.7) * .5; A.gatoCabeza.rotation.z = Math.sin(t * .6) * .12; A.gatoCabeza.rotation.x = A.sardina.visible ? .35 + Math.sin(t * 9) * .12 : 0; }
  afPasoCuca(C, dt);
}
const afRadiador = () => { [0, .5, .72].forEach((t, i) => { Snd.nota(230 - i * 20, .1, 'square', .06, t, 150); Snd.soplo(.04, .07, 2000, t); }); };

export { afBichos, afCucaracha, afGolpe, afNoche, afRadiador, afVida };
