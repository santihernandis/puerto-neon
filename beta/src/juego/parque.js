/* Gente del Retiro: una banda en el templete, corredores y una merienda en la pradera. Son peatones normales: se les puede hablar y se asustan. */
import { aporta, escucha, toast } from '../nucleo/eventos.js';
import { P, S, peds } from '../nucleo/estado.js';
import { scene } from '../motor/escena.js';
import { Batch, M, gfx, std } from '../motor/gfx.js';
import { rng } from '../mundo/world.js';
import { animatePerson } from '../personajes/persona.js';
import { PICNIC, TEMPLETE } from '../mundo/jardin.js';
import { Snd } from '../motor/audio.js';
import { makeNPC } from '../personajes/peatones.js';
import { calla_, otra, suena } from './banda.js';
import { bubble } from '../personajes/gestos.js';
const PARQUE = { t: 0, r: null, mat: null, manta: null, tortilla: 0, cosas: {} };
const instrumento = {
  acordeon(b) { b.box(-.17, 1.16, .27, .1, .38, .2, '#a3222e').box(.17, 1.16, .27, .1, .38, .2, '#a3222e').box(-.23, 1.16, .34, .03, .3, .06, '#f4f1e8'); for (let i = 0; i < 5; i++) b.box(-.096 + i * .048, 1.16, .27, .022, .34 + (i % 2) * .03, .17, i % 2 ? '#2a2323' : '#d9cfb8'); },
  guitarra(b) { b.ball(.12, 1.02, .24, .17, .19, .055, '#b8732f', 12).ball(-.06, 1.06, .24, .13, .14, .05, '#b8732f', 12).cyl(.04, 1.04, .292, .045, .045, .008, '#2a1a12', 10, 'z').box(-.4, 1.13, .25, .5, .05, .03, '#4a2d1a').box(-.68, 1.17, .25, .12, .075, .03, '#3a2218'); },
  flauta(b) { b.cyl(.19, 1.57, .2, .013, .013, .58, '#cfd6da', 7, 'x'); },
};
const mano = (u, l, hombro, codo, abre) => { const s = l < 0 ? 'L' : 'R'; u['arm' + s].rotation.x = hombro; u['elb' + s].rotation.x = codo; u['arm' + s].rotation.z = abre || 0; };
const sentado = (u, alto) => { u.legL.rotation.x = u.legR.rotation.x = -1.45; u.kneeL.rotation.x = u.kneeR.rotation.x = alto ? 1.4 : .25; };
const silla = (u, v, a) => ({ x: TEMPLETE.x + u, z: TEMPLETE.z + v, a: a + Math.PI, y: -.26 });
// cada puesto: quién aparece, a qué horas y qué postura tiene mientras nadie lo molesta
const PUESTOS = [
  { id: 'banda', x: TEMPLETE.x, z: TEMPLETE.z, h: [10, 23], gente: [
    { ...silla(0, 1.1, 0), ropa: ['#3a4a6b', '#2c2d31'], lleva: 'acordeon', pose(u, t) { const w = Math.sin(t * 2.4); sentado(u, 1); mano(u, -1, -.55, -1.25, .1 + w * .07); mano(u, 1, -.55, -1.25, -.1 - w * .07); PARQUE.cosas.acordeon.scale.x = 1 + w * .13; if (u.neck) u.neck.rotation.z = w * .1; } },
    { ...silla(-1.3, .5, .6), ropa: ['#8c3140', '#3b2f2a'], lleva: 'guitarra', pose(u, t) { sentado(u, 1); mano(u, -1, -.75, -1.1, .25); mano(u, 1, -.45, -1.2 + Math.sin(t * 11) * .14, -.28); u.torso.rotation.x = .08; if (u.neck) u.neck.rotation.x = .16 + Math.sin(t * 2.4) * .05; } },
    { ...silla(1.3, .5, -.6), alta: true, ropa: ['#3f6f5a', '#4a3b33'], lleva: 'flauta', pose(u, t) { sentado(u, 1); mano(u, -1, -1.35, -1.75, .35); mano(u, 1, -1.25, -1.35, -.6); if (u.neck) u.neck.rotation.z = Math.sin(t * 2.4) * .07; } }] },
  { id: 'merienda', x: PICNIC.x, z: PICNIC.z, h: [10.5, 20.5], gente: [
    { x: PICNIC.x - 1.15, z: PICNIC.z + .2, a: 1.5, y: -.74, ropa: ['#e0a21c', '#4d6a8f'], pose(u, t) { const c = Math.max(0, Math.sin(t * .6)); sentado(u); mano(u, -1, .5, -.1, -.25); mano(u, 1, -.5 - c * .7, -.4 - c * 1.3, 0); } },
    { x: PICNIC.x + 1.15, z: PICNIC.z - .1, a: -1.6, y: -.74, ropa: ['#d9546b', '#e9e3d2'], pose(u, t) { sentado(u); mano(u, -1, .55, -.1, -.3); mano(u, 1, -.8 + Math.sin(t * 1.9) * .25, -.7 + Math.sin(t * 2.3) * .2, -.2); } },
    { x: PICNIC.x + .1, z: PICNIC.z - 1.2, a: 0, y: -.74, alta: true, ropa: ['#7a9b5a', '#3b4a66'], pose(u, t) { sentado(u); mano(u, -1, .5, -.1, -.25); mano(u, 1, .5, -.1, .25); u.torso.rotation.x = -.18; if (u.neck) u.neck.rotation.y = Math.sin(t * .5) * .6; } }] },
  { id: 'corre1', corre: true, h: [7, 23], ruta: [[313.6, 2.2], [313.6, 123.8], [374.4, 123.8], [374.4, 2.2]], ropa: ['#ff5a4a', '#23262e'] },
  { id: 'corre2', corre: true, alta: true, h: [7, 23], ruta: [[374.4, 60], [374.4, 178.8], [313.6, 178.8], [313.6, 60]], ropa: ['#38b6c9', '#2b3f5c'] },
];
const dentroHora = h => S.time >= h[0] && S.time < h[1], alFin = p => p.down || !peds.includes(p);
function aparece(x, z, a, ropa) { const ale = Math.random; Math.random = PARQUE.r; try { const p = makeNPC(x, z, ...ropa); p.a = a; p.keep = true; p.loop = [{ x, z }]; p.k = 0; p.walk = 1.6; peds.push(p); return p; } finally { Math.random = ale; } }
function quita(g) { const i = peds.indexOf(g.p); if (i >= 0) { scene.remove(g.p.mesh); peds.splice(i, 1); } g.p = null; }

function montaParque() {
  PARQUE.r = rng(6173); PARQUE.mat = M(std({ vertexColors: true, roughness: .6, side: THREE.DoubleSide }, .8)); for (const k in instrumento) { const b = new Batch(); instrumento[k](b); const m = PARQUE.cosas[k] = new THREE.Mesh(b.geo(), PARQUE.mat); m.castShadow = true; }
  for (const q of PUESTOS) { if (q.corre) q.gente = [{ corre: true, x: q.ruta[0][0], z: q.ruta[0][1], a: 0, ropa: q.ropa, alta: q.alta }]; q.gente = q.gente.filter(g => !(gfx.low && g.alta)); for (const g of q.gente) { g.p = null; g.espera = 0; } }
  /* mantel de cuadros con la merienda */
  const b = new Batch(), n = 8, L = 2.5, U = [[0, 0], [1, 0], [1, 1], [0, 1]]; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = -L / 2 + i * L / n, z = -L / 2 + j * L / n, d = L / n; b.quad([x, .045, z + d], [x + d, .045, z + d], [x + d, .045, z], [x, .045, z], U, i % 2 && j % 2 ? '#c9333f' : i % 2 || j % 2 ? '#e2858b' : '#f6efe4'); }
  b.box(.62, .2, .66, .56, .3, .38, '#a87b45').box(.62, .36, .66, .6, .03, .42, '#8a6236'); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI, e = (i + 1) / 8 * Math.PI, c = (Math.cos(a) + Math.cos(e)) / 2, s = (Math.sin(a) + Math.sin(e)) / 2; b.box(.62 + c * .28, .36 + s * .22, .66, .11, .05, .04, '#8a6236'); }
  b.cyl(-.1, .06, .1, .25, .27, .03, '#f4f1e8', 16).cyl(-.1, .11, .1, .22, .22, .07, '#e3b545', 16).cyl(-.1, .148, .1, .19, .19, .006, '#c98f2e', 14).cyl(-.62, .19, .62, .045, .045, .28, '#2f5f43', 8).cyl(-.62, .39, .62, .035, .016, .13, '#2f5f43', 8); for (const [x, z] of [[.45, -.35], [-.5, -.35], [.1, .62]]) b.cyl(x, .058, z, .13, .14, .02, '#fbf8ee', 12).cyl(x + .2, .1, z + .05, .03, .036, .11, '#b9dce0', 8);
  for (let i = 0; i < 3; i++) { const x = .42 + i * .02, z = -.4 + i * .06; b.box(x, .085, z, .13, .035, .05, i % 2 ? '#4b7a3c' : '#d83f4a'); } b.ball(-.32, .09, -.62, .05, .05, .05, '#c9333f', 7).ball(-.22, .09, -.68, .05, .05, .05, '#d98a2e', 7);
  const m = PARQUE.manta = new THREE.Mesh(b.geo(), PARQUE.mat); m.position.set(PICNIC.x, 0, PICNIC.z); m.rotation.y = .12; m.receiveShadow = m.castShadow = true; scene.add(m);
}
escucha('montar', montaParque);

function llevaPuesto(q, t, dt) {
  const lim = gfx.low ? 48 : 85, hora = dentroHora(q.h), c = P;
  for (const g of q.gente) {
    const p = g.p; g.espera -= dt; if (p && alFin(p)) { g.p = null; g.espera = 90; continue; }
    const d = p ? Math.hypot(p.x - c.x, p.z - c.z) : q.corre ? Math.min(...q.ruta.map(r => Math.hypot(r[0] - c.x, r[1] - c.z))) : Math.hypot(q.x - c.x, q.z - c.z), junto = !P.inside && d < lim + (q.corre ? 30 : 0) + (p ? 25 : 0);
    if (!p) { if (junto && hora && g.espera <= 0 && dt > 0) { let x = g.x, z = g.z, k = 0; if (q.corre) { let b = 0; q.ruta.forEach((r, i) => { const e = Math.hypot(r[0] - c.x, r[1] - c.z); if (e > b && e < 160) { b = e; k = i; } }); [x, z] = q.ruta[k]; } g.p = aparece(x, z, g.a, g.ropa); if (q.corre) { g.p.loop = q.ruta.map(r => ({ x: r[0], z: r[1] })); g.p.k = (k + 1) % 4; g.p.walk = 4.4; } if (g.lleva) { const u = g.p.mesh.userData; u.torso.add(PARQUE.cosas[g.lleva]); PARQUE.cosas[g.lleva].position.y = 0; } } continue; }
    if (!junto || (!hora && d > 20)) { quita(g); continue; }
    if (p.act || p.flee > 0 || p.thug) { if (g.lleva) PARQUE.cosas[g.lleva].visible = false; continue; }
    if (q.corre) { if (p.speed > 2) animatePerson(p.mesh, t * .92, 7, false); continue; }
    const e = Math.hypot(p.x - g.x, p.z - g.z); if (e > .85) { p.hold = 0; continue; }      // vuelve a su sitio andando
    p.x = g.x; p.z = g.z; p.a = g.a; p.hold = .5; p.speed = 0; const u = p.mesh.userData; if (g.lleva) PARQUE.cosas[g.lleva].visible = true; animatePerson(p.mesh, t, 0, false); g.pose(u, t); p.mesh.position.set(g.x, g.y, g.z); p.mesh.rotation.y = g.a;
  }
}
const tocando = () => PUESTOS[0].gente.filter(g => g.p && !alFin(g.p) && !g.p.act && !(g.p.flee > 0) && Math.hypot(g.p.x - g.x, g.p.z - g.z) < .9).length;
escucha('luces', (cam, t, dentro) => {
  const dt = Math.min(.1, Math.max(0, t - PARQUE.t)); PARQUE.t = t; for (const q of PUESTOS) llevaPuesto(q, t, dt);
  PARQUE.manta.visible = !dentro && dentroHora(PUESTOS[1].h) && Math.hypot(cam.position.x - PICNIC.x, cam.position.z - PICNIC.z) < 80;
  const d = Math.hypot(P.x - TEMPLETE.x, P.z - TEMPLETE.z); if (!P.inside && !P.dead && d < 60 && tocando()) suena(Math.pow(1 - d / 60, 1.8) * (P.car ? .35 : .8)); else calla_();
});

aporta('acción en la calle', () => {
  if (P.car || P.inside || P.ocio) return null;
  if (Math.hypot(P.x - TEMPLETE.x, P.z - TEMPLETE.z) < 4.2 && tocando()) return { label: 'Pedir otra · 1 €', run: () => { if (S.money < 1) return toast('Ni un euro.\nAplaudir también vale'); S.money--; Snd.coin(); const n = otra(), g = PUESTOS[0].gente.find(g => g.p); if (g) bubble(g.p, `«${n}», y es nuestra.`, 'alegre'); } };
  const m = PUESTOS[1].gente.find(g => g.p && !g.p.act && !(g.p.flee > 0)); if (m && PARQUE.t > PARQUE.tortilla && Math.hypot(P.x - PICNIC.x, P.z - PICNIC.z) < 2.6) return { label: 'Probar la tortilla', run: () => { PARQUE.tortilla = PARQUE.t + 120; S.hp = Math.min(100, S.hp + 15); bubble(m.p, 'Con cebolla, claro. Coge, coge.', 'alegre'); toast('Salud +15'); } };
  return null;
});
