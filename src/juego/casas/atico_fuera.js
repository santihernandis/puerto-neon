/* El ático de Sol visto desde fuera: un volumen ligero en la azotea de su edificio, siempre a la vista. El interior solo existe cuando estás dentro.
   Su terraza se pisa: si el ático es tuyo y aterrizas o andas por ella, pasas a la terraza de verdad, en el punto que corresponde. */
import { escucha, toast } from '../../nucleo/eventos.js';
import { CASAS } from '../../contenido/casas.js';
import { P, S, cambia } from '../../nucleo/estado.js';
import { scene } from '../../motor/escena.js';
import { Batch, gfx, lampMats, lin } from '../../motor/gfx.js';
import { places } from '../../mundo/world.js';
import { solids } from '../../motor/colisiones.js';
import { enter } from '../acciones.js';
import { fundido } from './usos.js';
import { AS_C, asLamina } from './atico_social_muebles.js';
// en metros de la azotea: u hacia la plaza, v a lo ancho. FR: frente acristalado, a 4,5 m del borde; el resto hasta el borde es terraza
const FUERA = { s: null, mallas: [], FR: 4.7, aviso: 0 };
function aAzotea(x, z) { const r = FUERA.s.r, dx = x - r.cx, dz = z - r.cz; return [dx * r.c + dz * r.s, dx * r.s - dz * r.c]; }
function deAzotea(u, v) { const r = FUERA.s.r; return [r.cx + u * r.c + v * r.s, r.cz + u * r.s - v * r.c]; }
escucha('relieve', () => {
  const [bx_, bz] = CASAS.casa3.azotea, s = FUERA.s = solids.find(q => q.r && q.big && q.h > 12 && Math.hypot(q.r.cx - bx_, q.r.cz - bz) < 3); if (!s) return;
  const U = s.r.hw, V = s.r.hd, y = s.casa + s.h + .22, F = FUERA.FR = U - 4.5, W = V - .55, H = 3.7, m = new THREE.Matrix4().set(s.r.s, 0, s.r.c, s.r.cx, 0, 1, 0, y, -s.r.c, 0, s.r.s, s.r.cz, 0, 0, 0, 1);      // x = v, z = u
  const b = new Batch(), l = new Batch(), h = new Batch(), prof = U + F - .6, zc = F - prof / 2;
  // muros de piedra, losa del techo con vuelo y suelo de madera
  b.box(0, H / 2, zc - .15, W * 2, H, prof - .3, '#77767a').box(0, H + .16, zc + .5, W * 2 + .7, .34, prof + 1.3, '#d9d3c6').box(0, H + .36, zc, W * 2 - .6, .1, prof - .4, '#8f8a80').box(0, .02, (F + U) / 2, W * 2 + .9, .05, U - F - .1, '#8a6548');
  for (const [x, w] of [[-W + 1.9, 3.2], [-W + 5.5, 3.3], [W - 5.5, 3.3], [W - 1.9, 3.2]]) { l.box(x, 1.6, F - .02, w, 2.9, .1, '#ffffff'); for (const k of [-1, 0, 1]) b.box(x + k * w / 2, 1.6, F + .04, .1, 3, .12, '#2b241e'); b.box(x, 3.1, F + .04, w + .1, .1, .14, '#2b241e'); }
  l.box(0, H - .08, F + .7, W * 2 - .4, .05, .08, '#ffd9a0');
  // barandilla: pasamanos, postes y vidrio
  const R = U - .28, L = W + .32; for (const [x, z, w, d] of [[0, R, L * 2, .07], [-L, (F + R) / 2, .07, R - F], [L, (F + R) / 2, .07, R - F]]) { b.box(x, 1.36, z, w, .06, d, AS_C.laton); b.box(x, .42, z, w, .12, d + .04, '#2b2a2c'); } const n = gfx.low ? 5 : 9; for (let i = 0; i <= n; i++) b.box(-L + L * 2 * i / n, .85, R, .06, 1, .06, AS_C.laton); for (const x of [-L, L]) b.box(x, .85, F + 1.8, .06, 1, .06, AS_C.laton);
  // olivos, tumbonas y mesa, lo justo para reconocer la terraza
  const UV = [[0, 0], [1, 0], [1, 1], [0, 1]]; for (const [x, z] of [[-W + .5, F + .7], [W - .5, F + .7], [-W + .5, R - .6], [W - .5, R - .6]]) { b.cyl(x, .3, z, .24, .32, .6, '#8d877c', 8).cyl(x, 1.1, z, .05, .035, 1.2, '#6d5a44', 5); for (let i = 0; i < 6; i++) { const a = i * 1.05, c = Math.cos(a) * .62, q = Math.sin(a) * .62, Y = 1.4 + (i % 3) * .16; h.quad([x - c, Y, z - q], [x + c, Y, z + q], [x + c * .9 + q * .3, Y + 1.05, z + q * .9 - c * .3], [x - c * .9 + q * .3, Y + 1.05, z - q * .9 - c * .3], UV, '#8fa67b'); } }
  // postes con guirnaldas en el borde: de día se recortan contra el cielo y de noche brillan
  for (const x of [-L, 0, L]) { b.box(x, 1.95, R, .07, 3.5, .07, '#2a2a2e'); if (x < L) for (let i = 1; i < 9; i++) { const q = i / 9; l.box(x + L * q, 3.6 - Math.sin(q * Math.PI) * .5, R, .11, .13, .11, '#ffffff'); } }
  for (const x of [-4.6, -3.4]) b.box(x, .25, R - 1.5, .7, .2, 1.8, '#e4dccd'); b.box(3.6, .7, R - 1.7, 2, .08, 1, '#6b4630').box(3.6, .35, R - 1.7, .2, .7, .5, '#2a2a2e');
  const luz = new THREE.MeshLambertMaterial({ vertexColors: true, color: lin('#4a5a66'), emissive: lin('#ffd9a0'), emissiveIntensity: 0 }); lampMats.push([luz, .85, 1]);
  for (const [B, mat] of [[b, new THREE.MeshLambertMaterial({ vertexColors: true })], [l, luz], [h, new THREE.MeshLambertMaterial({ map: asLamina(), vertexColors: true, alphaTest: .45, side: THREE.DoubleSide })]]) { const g = B.geo(); g.applyMatrix4(m); const o = new THREE.Mesh(g, mat); o.castShadow = B === b; o.receiveShadow = true; o.userData.fijo = true; o.matrixAutoUpdate = false; scene.add(o); FUERA.mallas.push(o); }
});
// de la azotea a la terraza de verdad, conservando el sitio
function entraPorArriba(u, v) {
  const s = FUERA.s, pl = places.find(p => p.id === 'casa3'), x = Math.max(-13.6, Math.min(13.6, -v / s.r.hd * 14)), z = -7.7 - 6.3 * Math.max(0, Math.min(1, (u - FUERA.FR) / (s.r.hw - FUERA.FR))), giro = P.a - Math.atan2(s.r.c, s.r.s) + Math.PI;
  P.chute = P.air = false; P.vx = P.vz = P.vy = P.stun = 0; P.salto = P.trepa = null; fundido('', () => { if (P.inside || P.dead) return; enter(pl); const C = P.inside; P.x = C.ox + x; P.z = z; P.y = P.suelo = 0; P.mx = undefined; P.a = giro; cambia.camYaw(giro); C.visto = null; }, .25);
}
escucha('vida', dt => {
  const dentro = !!P.inside && P.inside.id === 'casa3'; for (const o of FUERA.mallas) o.visible = !dentro;
  if (FUERA.aviso > 0) FUERA.aviso -= dt; const s = FUERA.s; if (!s || P.inside || P.car || P.dead || P.velo || P.air || P.y < 10) return;
  const [u, v] = aAzotea(P.x, P.z); if (Math.abs(u) > s.r.hw + .2 || Math.abs(v) > s.r.hd + .2) return;
  if ((S.casas || []).includes('casa3')) return entraPorArriba(u, v);
  // sin las llaves te quedas fuera: en la terraza, delante de los cristales
  if (u < FUERA.FR + .5) { [P.x, P.z] = deAzotea(FUERA.FR + .5, v); }
  if (FUERA.aviso <= 0) { FUERA.aviso = 25; toast('Ático de la Puerta del Sol\nBonitas vistas. Las puertas no son tuyas… todavía.', 3.5); }
});
