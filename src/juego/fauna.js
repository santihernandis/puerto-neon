/* Animales del Retiro: patos con crías, bandadas de palomas y gorriones, ardillas, pavos reales y perros con su dueño.
   Todos reaccionan a quien se acerca y al ruido. No se les puede hacer daño: siempre escapan a tiempo. */
import { escucha } from '../nucleo/eventos.js';
import { P, peds } from '../nucleo/estado.js';
import { scene } from '../motor/escena.js';
import { alturaDe } from '../motor/relieve.js';
import { Batch, M, Q, canvasTex, gfx, std } from '../motor/gfx.js';
import { rng } from '../mundo/world.js';
import { isWater } from '../mundo/madrid.js';
import { AGUA } from '../mundo/retiro.js';
import { PLANTADOS } from '../mundo/arboleda.js';
import { Snd } from '../motor/audio.js';
import { collide } from '../motor/colisiones.js';
import { makeNPC } from '../personajes/peatones.js';
import { bubble } from '../personajes/gestos.js';
const FAUNA = { bandadas: [], ardillas: [], pavos: [], patos: [], perros: [], susto: null, r: null, t: 0, mat: null };
const azarF = (a, b) => a + (b - a) * FAUNA.r(), TAU = Math.PI * 2, cerca = (o, d) => !P.inside && P.y < 5 && Math.hypot(P.x - o.x, P.z - o.z) < d;
const gira = (a, b, k) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return a + d * Math.min(1, k); };
// ¿hay que huir? por cercanía (más lejos si se viene corriendo o en coche), por un ruido fuerte o por un perro
function alarma(o, d) { const s = FAUNA.susto; if (cerca(o, P.car || P.speed > 5 ? d * 1.8 : d)) return P; if (s && FAUNA.t - s.t < .5 && Math.hypot(s.x - o.x, s.z - o.z) < s.r) return s; return FAUNA.perros.find(p => p.vivo && Math.hypot(p.x - o.x, p.z - o.z) < d * .6) || null; }
const malla = (b, sombra) => { const m = new THREE.Mesh(b.isBufferGeometry ? b : b.geo(), FAUNA.mat); m.castShadow = sombra !== false; m.receiveShadow = true; return m; };
const ala = (b, s, l, w, col, punta) => { const U = [[0, 0], [1, 0], [1, 1], [0, 1]]; b.quad([0, 0, w * .5], [s * l * .55, 0, w * .55], [s * l * .55, 0, -w * .5], [0, 0, -w * .5], U, col).quad([s * l * .55, 0, w * .55], [s * l, 0, -w * .05], [s * l * .9, 0, -w * .55], [s * l * .55, 0, -w * .5], U, punta); };

/* ---------- bandadas ---------- */
// cada especie son tres mallas repetidas (cuerpo y dos alas): da igual que haya diez pájaros o treinta
const AVES = {
  paloma: { n: 14, baja: 7, r: 2.9, k: 1.15, vel: 15, cuerpo(b) { const c = '#7f8896'; b.ball(0, .15, 0, .085, .085, .16, c, 8).ball(0, .2, .1, .058, .08, .07, '#4f6f6a', 7).ball(0, .28, .135, .044, .044, .05, '#5b6474', 7).box(0, .272, .19, .018, .016, .04, '#d9cfc0').box(0, .14, -.2, .09, .02, .14, '#4a515e'); for (const s of [-1, 1]) b.box(s * .03, .035, .02, .012, .08, .012, '#c4574e'); }, ala: [.3, .17, '#98a1ae', '#565e6b'] },
  gorrion: { n: 12, baja: 6, r: 2.1, k: .95, vel: 24, cuerpo(b) { b.ball(0, .09, 0, .055, .056, .08, '#a08a6c', 7).ball(0, .085, .03, .046, .046, .05, '#cdbfa6', 6).ball(0, .155, .065, .037, .036, .04, '#7a5236', 7).box(0, .15, .108, .014, .013, .024, '#3a322a').box(0, .1, -.11, .04, .012, .08, '#5d4833'); for (const s of [-1, 1]) b.box(s * .018, .022, .01, .007, .05, .007, '#8a6a50'); }, ala: [.14, .09, '#8a6b4b', '#5d4833'] },
};
const POSADEROS = { paloma: [[344, 63], [344, 122.5], [315, 122.5], [373, 62.5], [344, 97.2], [315, 30]], gorrion: [[329.5, 46], [326, 3], [357, 123], [373, 100], [344, 28], [315, 90], [331, 63]] };
function montaBandada(especie, sitio) {
  const e = AVES[especie], n = gfx.low ? e.baja : e.n, c = new Batch(), I = b => { const m = new THREE.InstancedMesh(b.geo(), FAUNA.mat, n); m.frustumCulled = false; m.castShadow = true; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(m); return m; }; e.cuerpo(c); const al = [-1, 1].map(s => { const b = new Batch(); ala(b, s, ...e.ala); return I(b); });
  const f = { especie, e, sitio, hacia: sitio, vuelo: -1, dura: 1, x: 0, z: 0, mallas: [I(c), ...al], aves: [], espera: 0 }; [f.x, f.z] = POSADEROS[especie][sitio];
  for (let i = 0; i < n; i++) { const a = i * 2.4, d = e.r * Math.sqrt((i + .5) / n); f.aves.push({ ox: Math.cos(a) * d, oz: Math.sin(a) * d, a: azarF(0, TAU), f: azarF(0, TAU), x: f.x, y: 0, z: f.z, dx: azarF(-2, 2), h: azarF(7, 11) }); } FAUNA.bandadas.push(f);
}
const o3 = new THREE.Object3D(), o4 = new THREE.Object3D(), mm = new THREE.Matrix4();
function mueveBandada(f, t, dt, ver) {
  for (const m of f.mallas) m.visible = ver; if (!ver) return; const sitios = POSADEROS[f.especie], S0 = sitios[f.sitio], S1 = sitios[f.hacia];
  if (f.vuelo < 0 && (f.espera -= dt) < 0 && alarma(f, f.especie === 'paloma' ? 3.6 : 4.6)) {
    const libres = sitios.map((s, i) => i).filter(i => i !== f.sitio && !cerca({ x: sitios[i][0], z: sitios[i][1] }, 12)); f.hacia = libres[(FAUNA.r() * libres.length) | 0]; f.vuelo = 0; f.dura = 3.2 + Math.hypot(sitios[f.hacia][0] - S0[0], sitios[f.hacia][1] - S0[1]) / 13; if (cerca(f, 25)) Snd.animal('alas'); return;
  }
  if (f.vuelo >= 0 && (f.vuelo += dt / f.dura) >= 1) { f.vuelo = -1; f.sitio = f.hacia; [f.x, f.z] = S1; f.espera = 1.5; }
  f.aves.forEach((p, i) => {
    let alt = 0, bate = 0, cab = 0;
    if (f.vuelo >= 0) {
      const u = Math.min(1, Math.max(0, f.vuelo * 1.12 - (i % 5) * .03)), s = u * u * (3 - 2 * u), g = Math.sin(u * Math.PI), w = u * 5 + p.f * .15, x = S0[0] + (S1[0] - S0[0]) * s + p.ox + Math.sin(w) * g * 6 + p.dx * g, z = S0[1] + (S1[1] - S0[1]) * s + p.oz + (Math.cos(w) - 1) * g * 4, y = Math.pow(g, .75) * p.h;
      if (dt > 0 && Math.hypot(x - p.x, z - p.z) > .002) p.a = gira(p.a, Math.atan2(x - p.x, z - p.z), dt * 9); cab = Math.max(-.7, Math.min(.7, (p.y - y) * 3)); p.x = x; p.y = y; p.z = z; bate = u > .02 && u < .985 ? Math.sin(t * f.e.vel + p.f * 3) * .95 + .15 : 0; alt = bate ? 1 : 0;
    } else {      // en el suelo: pasitos y picoteo
      const w = Math.sin(t * .23 + p.f * 5), anda = Math.max(0, w), pica = Math.max(0, Math.sin(t * 5.5 + p.f * 7)) * (w < -.1 ? 1 : 0); p.a += Math.sin(t * .31 + p.f * 3) * dt * .8; const v = anda * dt * .35; p.ox += Math.sin(p.a) * v; p.oz += Math.cos(p.a) * v; if (Math.hypot(p.ox, p.oz) > f.e.r) { p.ox *= .97; p.oz *= .97; p.a += 2 * dt; }
      p.x = S0[0] + p.ox; p.z = S0[1] + p.oz; p.y = f.especie === 'gorrion' ? Math.abs(Math.sin(t * 7 + p.f)) * .06 * (anda > .2 ? 1 : 0) : 0; cab = pica * .75;
    }
    o3.position.set(p.x, p.y + .03 + alturaDe(p.x, p.z), p.z); o3.rotation.set(cab, p.a, 0, 'YXZ'); o3.scale.setScalar(f.e.k); o3.updateMatrix(); f.mallas[0].setMatrixAt(i, o3.matrix);
    for (const s of [0, 1]) { const l = s ? 1 : -1, y = f.especie === 'paloma' ? .18 : .11; o4.position.set(l * (alt ? .04 : .07), y, 0); if (alt) { o4.rotation.set(0, 0, l * bate); o4.scale.set(1, 1, 1); } else { o4.rotation.set(-.12, l * 1.25, l * -.9, 'YXZ'); o4.scale.set(.62, 1, .7); } o4.updateMatrix(); mm.multiplyMatrices(o3.matrix, o4.matrix); f.mallas[s + 1].setMatrixAt(i, mm); }
  }); for (const m of f.mallas) m.instanceMatrix.needsUpdate = true;
}

/* ---------- patos ---------- */
const CHARCAS = [[322.8, -9.4], [364.6, -8.2]];      // rincones por los que no pasan las barcas
function pato(tipo) {
  const b = new Batch(), m = tipo === 'macho', c = m ? '#b9b4aa' : tipo === 'cria' ? '#d8b64c' : '#8b6a48'; b.ball(0, .1, 0, .15, .13, .27, c, 9).ball(0, .17, -.24, .07, .06, .11, m ? '#2f2c2a' : c, 6).ball(0, .15, .16, .11, .12, .12, m ? '#6b3f2c' : c, 7).cyl(0, .26, .22, .055, .05, .16, m ? '#e8e4da' : c, 7).ball(0, .37, .24, .08, .08, .095, m ? '#1f6b45' : tipo === 'cria' ? '#caa53e' : '#7a5b3d', 8).box(0, .355, .355, .06, .025, .11, m ? '#d9b32e' : '#b8782e'); for (const s of [-1, 1]) b.ball(s * .12, .16, -.04, .05, .085, .2, m ? '#9a948a' : tipo === 'cria' ? '#b8923a' : '#74563a', 7).ball(s * .062, .39, .285, .014, .014, .014, '#14110f', 4); return malla(b);
}
const rutaPato = (k, w) => { const [x, z] = CHARCAS[k.g]; return [x + Math.cos(w + k.g * 2) * 2.5 + Math.sin(w * 2.3) * .4, z + Math.sin(w + k.g * 2) * 2]; };
function montaPatos() { for (const g of [0, 1]) (g ? ['macho', 'hembra', 'macho'] : gfx.low ? ['hembra', 'cria', 'cria', 'cria'] : ['hembra', 'cria', 'cria', 'cria', 'cria', 'cria']).forEach((tipo, i) => { const m = pato(tipo), k = { alto: .9, m, mesh: m, g, i, w: -i * (g ? 1.9 : .27) - (i && !g ? .1 : 0), f: i * 1.3, x: 0, z: 0, v: 1, voz: 0 }; m.scale.setScalar(tipo === 'cria' ? .5 : 1.15); scene.add(m); FAUNA.patos.push(k); }); }
function muevePato(k, t, dt, ver) {
  k.m.visible = ver; if (!ver) return; const s = cerca({ x: CHARCAS[k.g][0], z: CHARCAS[k.g][1] }, 5.5) || (FAUNA.susto && t - FAUNA.susto.t < 2 && Math.hypot(FAUNA.susto.x - k.x, FAUNA.susto.z - k.z) < 30); k.v += ((s ? 4 : 1) - k.v) * Math.min(1, dt * 2.5); k.w += dt * .16 * k.v;
  const p = rutaPato(k, k.w), q = rutaPato(k, k.w + .05); k.x = p[0]; k.z = p[1]; const hoza = k.m.scale.x > .9 ? Math.max(0, Math.sin(t * .37 + k.f * 2) - .8) * 5 * (s ? 0 : 1) : 0;      // de vez en cuando, cabeza abajo y cola arriba
  k.m.position.set(p[0], AGUA - .02 + Math.sin(t * 2.1 + k.f) * .012, p[1]); k.m.rotation.set(hoza * 1.25, Math.atan2(q[0] - p[0], q[1] - p[1]), Math.sin(t * 7 * k.v) * .03 * k.v, 'YXZ'); if (s && !k.i && t > k.voz) { k.voz = t + 9; bubble(k, '¡Cuac, cuac!', 'miedo'); Snd.animal('pato'); }
}

/* ---------- ardillas ---------- */
function montaArdilla(arbol) {
  const g = new THREE.Group(), b = new Batch(), q = new Batch(), c = '#a2542a'; b.ball(0, .1, 0, .06, .068, .12, c, 8).ball(0, .075, .03, .045, .04, .09, '#ead9bf', 6).ball(0, .165, .12, .048, .046, .058, c, 8).ball(0, .15, .172, .018, .016, .018, '#2a1a14', 4); for (const s of [-1, 1]) { b.cyl(s * .028, .22, .105, .014, .002, .06, '#6e3518', 4).ball(s * .034, .178, .148, .009, .009, .009, '#0f0b09', 4).ball(s * .045, .05, -.055, .03, .045, .05, c, 6).box(s * .032, .035, .08, .018, .07, .02, '#8a4422'); }
  for (let i = 0; i < 11; i++) { const u = i / 10; q.ball(0, -.02 + u * .27 + Math.sin(u * 3.1) * .02, -.02 - Math.sin(u * 2.5) * .13 - (u > .8 ? (u - .8) * .3 : 0), .034 + Math.sin(u * 2.9) * .026, .046, .04 + Math.sin(u * 2.9) * .022, u > .75 ? '#c27a45' : '#9a4c22', 7); } const cola = malla(q); cola.position.set(0, .08, -.1); g.add(malla(b), cola); g.scale.setScalar(1.35); scene.add(g);
  FAUNA.ardillas.push({ g, cola, arbol, x: arbol.x + 1.4, z: arbol.z, y: 0, a: 0, modo: 'come', t: azarF(1, 4), dx: arbol.x + 1.4, dz: arbol.z, w: 0, f: azarF(0, 9) });
}
const vx = new THREE.Vector3(), vy = new THREE.Vector3(), vz = new THREE.Vector3();
function mueveArdilla(k, t, dt, ver) {
  k.g.visible = ver; if (!ver) return; const A = k.arbol, R = .42; k.t -= dt; let salto = 0;
  if (k.modo !== 'arriba' && k.modo !== 'corre' && alarma(k, 4.2)) k.modo = 'corre';
  if (k.modo === 'come') { if (k.t < 0) { const a = azarF(0, TAU), d = azarF(1, 3.2); k.dx = A.x + Math.cos(a) * d; k.dz = A.z + Math.sin(a) * d; k.modo = 'salta'; } }
  else if (k.modo === 'salta' || k.modo === 'corre') {
    if (k.modo === 'corre') { const d = Math.hypot(k.x - A.x, k.z - A.z) || 1; k.dx = A.x + (k.x - A.x) / d * R; k.dz = A.z + (k.z - A.z) / d * R; } const d = Math.hypot(k.dx - k.x, k.dz - k.z), v = (k.modo === 'corre' ? 5.2 : 1.7) * dt;
    if (d < v + .03) { k.x = k.dx; k.z = k.dz; if (k.modo === 'corre') { k.modo = 'arriba'; k.w = Math.atan2(k.z - A.z, k.x - A.x); k.t = azarF(6, 10); } else { k.modo = 'come'; k.t = azarF(2, 5); } } else { k.a = gira(k.a, Math.atan2(k.dx - k.x, k.dz - k.z), dt * 12); k.x += (k.dx - k.x) / d * v; k.z += (k.dz - k.z) / d * v; salto = Math.abs(Math.sin(t * (k.modo === 'corre' ? 17 : 10) + k.f)); }
  } else { const baja = k.t < 0 && !cerca(A, 7), v = baja ? -1.5 : k.y < 2.7 ? 2.8 : 0; k.y += v * dt; if (v) k.w += dt * 1.1; else if (cerca(A, 9)) k.w = gira(k.w, Math.atan2(A.z - P.z, A.x - P.x), dt * 3);      // se esconde detrás del tronco
    k.x = A.x + Math.cos(k.w) * R; k.z = A.z + Math.sin(k.w) * R; if (baja && k.y <= 0) { k.y = 0; k.modo = 'come'; k.t = 1; k.a = Math.atan2(k.x - A.x, k.z - A.z); }
    vy.set(Math.cos(k.w), 0, Math.sin(k.w)); vz.set(0, baja ? -1 : 1, 0); vx.crossVectors(vy, vz); k.g.position.set(k.x, k.y + .15, k.z); k.g.quaternion.setFromRotationMatrix(mm.makeBasis(vx, vy, vz)); k.cola.rotation.x = .5 + Math.sin(t * 6 + k.f) * .15; return; }
  const come = k.modo === 'come'; k.g.position.set(k.x, .03 + salto * .13, k.z); k.g.rotation.set(come ? -.55 + Math.sin(t * 9 + k.f) * .03 : (.5 - salto) * .5, k.a, 0, 'YXZ'); k.cola.rotation.x = come ? .35 + Math.sin(t * 2 + k.f) * .1 : -.5;
}

/* ---------- pavos reales ---------- */
const abanicoTex = () => canvasTex(256, 256, (g, w) => { g.clearRect(0, 0, w, w); const c = w / 2; g.fillStyle = '#23402f'; g.beginPath(); g.ellipse(c, w - 4, 62, 122, 0, Math.PI, 0); g.fill(); for (const [n, R, k] of [[27, 122, 1], [23, 98, .9], [17, 74, .8]]) for (let i = 0; i < n; i++) { const a = -Math.PI * (.02 + .96 * i / (n - 1)), x = c + Math.cos(a) * R * .93, y = w - 4 + Math.sin(a) * R * 1.93 * .98; g.strokeStyle = i % 2 ? '#4f7f3a' : '#2f6048'; g.lineWidth = 3.6 * k; g.beginPath(); g.moveTo(c, w - 4); g.lineTo(x, y); g.stroke(); for (const [r, col] of [[12, '#5f9a3f'], [9, '#b98a3a'], [6.4, '#1f9aa8'], [3.6, '#1a2a6b']]) { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, r * k, r * k * 1.5, a + 1.57, 0, 7); g.fill(); } } }, true);
const HOGARES = [[363, 91, 6], [324.5, 97, 6], [358, 24, 7]];
function montaPavo([hx, hz, hr], tex) {
  const g = new THREE.Group(), b = new Batch(), A = '#1f4fa0', c = new Batch(), k = { alto: 1.8, g, mesh: g, x: hx, z: hz, a: azarF(0, 6), sitios: [], modo: 'para', t: azarF(1, 5), abre: 0, voz: 0, v: 0, f: azarF(0, 9), patas: [] };
  b.ball(0, .62, 0, .17, .19, .3, A, 10).ball(0, .68, .2, .11, .15, .12, '#2563b8', 8); for (const s of [-1, 1]) b.ball(s * .15, .64, -.08, .045, .13, .26, '#a08a62', 8); for (let i = 0; i < 6; i++) b.ball(0, .8 + i * .075, .27 + Math.sin(i * .6) * .035, .062 - i * .005, .06, .058 - i * .004, i > 3 ? '#1b4a9c' : '#2668c0', 7); b.ball(0, 1.24, .31, .052, .05, .068, '#1b4a9c', 7).box(0, 1.23, .4, .022, .022, .07, '#c9c0a8'); for (const s of [-1, 1]) b.ball(s * .042, 1.25, .33, .02, .012, .03, '#f4f1ea', 5); for (let i = -2; i <= 2; i++) b.box(i * .018, 1.34, .29 - Math.abs(i) * .004, .005, .1, .005, '#27549c').ball(i * .024, 1.395, .29, .012, .014, .01, '#2b8fa8', 4);
  const cola = new Batch(); for (let i = 0; i < 7; i++) cola.ball((i - 3) * .035, .5 - i % 2 * .03, -.75, .05, .035, .62, i % 2 ? '#3f7a3a' : '#2c6b52', 6).ball((i - 3) * .06, .45, -1.25 - (i % 3) * .06, .035, .012, .05, '#1f9aa8', 5); k.cola = malla(cola); k.cola.position.y = .1;
  const pg = new THREE.PlaneGeometry(2.7, 1.55); pg.translate(0, .77, 0); k.fan = new THREE.Mesh(pg, new THREE.MeshLambertMaterial({ map: tex, alphaTest: .5, side: THREE.DoubleSide })); k.fan.position.set(0, .55, -.2); k.fan.rotation.x = -.22; k.fan.visible = false;
  for (const s of [-1, 1]) { const q = new Batch(); q.box(0, -.22, 0, .025, .46, .025, '#8d7a5e').box(0, -.44, .045, .07, .02, .13, '#8d7a5e'); const m = malla(q); m.position.set(s * .08, .47, 0); g.add(m); k.patas.push(m); } g.add(malla(b), k.cola, k.fan); scene.add(g);
  for (let i = 0; i < 90 && k.sitios.length < 9; i++) { const a = azarF(0, TAU), d = hr * Math.sqrt(FAUNA.r()), x = hx + Math.cos(a) * d, z = hz + Math.sin(a) * d; if (!isWater(x, z) && !collide({ x, z }, 1, 0) && k.sitios.every(s => libre(s[0], s[1], x, z))) k.sitios.push([x, z]); } if (k.sitios.length) [k.x, k.z] = k.sitios[0]; FAUNA.pavos.push(k);
}
// el camino recto entre dos puntos no toca nada
function libre(x0, z0, x1, z1) { const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / .5); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n; if (isWater(x, z) || collide({ x, z }, .6, 0)) return false; } return true; }
function muevePavo(k, t, dt, ver) {
  k.g.visible = ver; if (!ver) return; k.t -= dt; const s = alarma(k, 2.6); let anda = 0;
  if (s && k.modo !== 'huye') { k.modo = 'huye'; k.t = 6; let m = -1; for (const p of k.sitios) { const d = Math.hypot(p[0] - s.x, p[1] - s.z); if (d > m) { m = d; k.va = p; } } if (t > k.voz) { k.voz = t + 8; bubble(k, '¡Iiiaaao!', 'miedo'); Snd.animal('pavo'); } }
  else if (k.t < 0) { if (k.modo === 'para' && k.sitios.length > 1) { if (FAUNA.r() < .5) { k.modo = 'abre'; k.t = azarF(7, 12); } else { k.modo = 'anda'; k.t = 20; k.va = k.sitios[(FAUNA.r() * k.sitios.length) | 0]; } } else { k.modo = 'para'; k.t = azarF(2, 5); } }
  if ((k.modo === 'anda' || k.modo === 'huye') && k.va) { const d = Math.hypot(k.va[0] - k.x, k.va[1] - k.z), v = k.modo === 'huye' ? 5 : .8; if (d < .2) { k.modo = 'para'; k.t = azarF(2, 5); } else { anda = v; k.a = gira(k.a, Math.atan2(k.va[0] - k.x, k.va[1] - k.z), dt * 7); k.x += (k.va[0] - k.x) / d * Math.min(d, v * dt); k.z += (k.va[1] - k.z) / d * Math.min(d, v * dt); } }
  k.abre += ((k.modo === 'abre' ? 1 : 0) - k.abre) * Math.min(1, dt * 2.6); const o = k.abre; k.fan.visible = o > .04; k.cola.visible = o < .5; k.fan.scale.set(o, .35 + o * .65, 1); k.fan.rotation.z = Math.sin(t * 21) * .012 * o; if (k.modo === 'abre') k.a += Math.sin(t * .5 + k.f) * dt * .25;
  const w = Math.sin(t * (anda > 2 ? 15 : 5)) * (anda ? .55 : 0); k.patas[0].rotation.x = w; k.patas[1].rotation.x = -w; k.g.position.set(k.x, .03, k.z); k.g.rotation.set(anda ? .06 : 0, k.a, 0, 'YXZ');
}

/* ---------- perros con su dueño ---------- */
const RAZAS = [{ c: '#b9814a', p: '#f0e6d2', k: 1, oreja: 1, n: 'Churro' }, { c: '#efe9dd', p: '#8a6a4c', k: .66, oreja: 0, n: 'Croqueta' }, { c: '#2f2a28', p: '#b9793f', k: 1.12, oreja: 0, n: 'Farolillo' }];
const PASEO = [[[317.2, 8], [317.2, 118]], [[371, 116], [371, 10]], [[345.8, 184], [345.8, 197]]], DUENOS = [['#4d7a68', '#2b3f5c'], ['#c06a4a', '#4a3b33'], ['#7a6aa8', '#2c2d31']];
function montaPerro(i) {
  const R = RAZAS[i], g = new THREE.Group(), b = new Batch(), h = new Batch(), k = { alto: 1.2, g, mesh: g, i, R, patas: [], dueno: null, vivo: false, x: 0, z: 0, a: 0, v: 0, voz: 0, mimo: 0, espera: 0, f: i * 2 };
  b.ball(0, .46, -.02, .14, .15, .32, R.c, 9).ball(0, .48, .2, .13, .16, .16, R.c, 8).ball(0, .43, .24, .09, .11, .11, R.p, 7).ball(0, .56, .3, .08, .12, .1, R.c, 7).cyl(0, .58, .29, .1, .1, .04, '#c9333f', 9); h.ball(0, 0, 0, .1, .1, .11, R.c, 9).ball(0, -.03, .12, .055, .05, .1, R.p, 7).ball(0, -.01, .215, .024, .02, .02, '#16110e', 5); for (const s of [-1, 1]) { h.ball(s * .045, .035, .085, .014, .016, .012, '#120d0a', 5); if (R.oreja) h.cyl(s * .06, .12, -.02, .035, .006, .12, R.c, 5); else h.ball(s * .1, -.01, -.01, .022, .085, .045, R.c === '#efe9dd' ? R.p : R.c, 6); }
  k.cab = malla(h); k.cab.position.set(0, .72, .37); const q = new Batch(); q.cyl(0, .13, 0, .03, .012, .27, R.c, 6); k.cola = malla(q); k.cola.position.set(0, .54, -.3); g.add(malla(b), k.cab, k.cola); for (const [x, z] of [[-.08, .2], [.08, .2], [-.08, -.2], [.08, -.2]]) { const l = new Batch(); l.cyl(0, -.17, 0, .026, .036, .36, R.c, 6).ball(0, -.34, .02, .035, .025, .05, R.p, 5); const m = malla(l); m.position.set(x, .38, z); g.add(m); k.patas.push(m); }
  g.scale.setScalar(R.k); scene.add(g); const cg = new THREE.BoxGeometry(.014, .014, 1); cg.translate(0, 0, .5); k.correa = new THREE.Mesh(cg, new THREE.MeshLambertMaterial({ color: 0x8c2f39 })); scene.add(k.correa); FAUNA.perros.push(k);
}
function saca(k) {      // aparece quien lo pasea: es un peatón normal, con quien se puede hablar
  const ale = Math.random; Math.random = FAUNA.r; try { const L = PASEO[k.i].map(p => ({ x: p[0], z: p[1] })), u = FAUNA.r(), x = L[0].x, z = L[0].z + (L[1].z - L[0].z) * u, p = makeNPC(x, z, ...DUENOS[k.i]); p.loop = L; p.k = 1; p.walk = 1.35; p.keep = true; p.perro = k; peds.push(p); k.dueno = p; k.x = x + .9; k.z = z; k.a = p.a; k.vivo = true; } finally { Math.random = ale; }
}
function guarda(k) { const i = peds.indexOf(k.dueno); if (i >= 0) { scene.remove(k.dueno.mesh); peds.splice(i, 1); } k.dueno = null; k.vivo = false; }
function muevePerro(k, t, dt, ver, zona) {
  if (!zona) { if (k.vivo) guarda(k); } else if (!k.vivo && (k.espera -= dt) <= 0 && dt > 0) saca(k);
  k.g.visible = k.vivo && ver; const p = k.dueno, junto = k.vivo && peds.includes(p); k.correa.visible = k.g.visible && junto && !(p.flee > 0); if (!k.vivo) return;
  if (!junto && !p.down) { k.vivo = false; k.dueno = null; k.espera = 20; k.g.visible = false; return; }      // se fue por otro motivo
  let dx, dz, v; const amigo = cerca(k, 3.2) && !P.car && P.speed < 3, solo = p.down, ruido = FAUNA.susto && t - FAUNA.susto.t < 5 && Math.hypot(FAUNA.susto.x - k.x, FAUNA.susto.z - k.z) < 28;
  if (solo) { dx = p.x + 1; dz = p.z; v = 4; if (t > k.voz) { k.voz = t + 7; bubble(k, '¡Auuuu!', 'miedo'); Snd.animal('aullido'); } if (!cerca(k, 60)) { k.vivo = false; k.espera = 60; k.dueno = null; return; } }
  else if (amigo && !ruido) { dx = P.x + (k.x - P.x) / (Math.hypot(k.x - P.x, k.z - P.z) || 1) * 1.15; dz = P.z + (k.z - P.z) / (Math.hypot(k.x - P.x, k.z - P.z) || 1) * 1.15; v = 2.6; k.mimo = Math.min(1, k.mimo + dt * 2); p.hold = Math.max(p.hold || 0, .3); if (t > k.voz) { k.voz = t + 12; bubble(k, '¡Guau!', 'alegre'); Snd.animal('perro'); if (!p.act && !(p.flee > 0)) bubble(p, `Se llama ${k.R.n}. No muerde.`, 'alegre'); } }
  else { const s = Math.sin(p.a), c = Math.cos(p.a); dx = p.x + s * 1.3 + c * .7; dz = p.z + c * 1.3 - s * .7; v = Math.max(2.4, p.speed * 1.5); if (ruido && t > k.voz) { k.voz = t + 4; bubble(k, '¡Guau, guau, guau!', 'enfado'); Snd.animal('perro'); } }
  if (!amigo) k.mimo = Math.max(0, k.mimo - dt); const d = Math.hypot(dx - k.x, dz - k.z); if (d > 9 && !solo) { k.x = dx; k.z = dz; } const paso = d > .15 ? Math.min(d * 2.4, v) : 0; k.v += (paso - k.v) * Math.min(1, dt * 8); if (d > .05) { k.x += (dx - k.x) / d * Math.min(d, k.v * dt); k.z += (dz - k.z) / d * Math.min(d, k.v * dt); }
  k.a = gira(k.a, amigo ? Math.atan2(P.x - k.x, P.z - k.z) : paso > .4 ? Math.atan2(dx - k.x, dz - k.z) : p.a, dt * 7); const w = t * (6 + k.v * 2.6) + k.f, A = Math.min(.65, k.v * .28), sienta = Math.min(1, k.mimo) * (k.v < .3 ? 1 : 0);
  k.patas.forEach((m, i) => { m.rotation.x = Math.sin(w + (i === 0 || i === 3 ? 0 : Math.PI)) * A + (i > 1 ? -sienta * .9 : 0); }); k.g.position.set(k.x, .03 + Math.abs(Math.sin(w)) * A * .04, k.z); k.g.rotation.set(-sienta * .3, k.a, 0, 'YXZ'); k.cola.rotation.set(-.7, 0, Math.sin(t * (amigo ? 17 : 5)) * (amigo ? .75 : .25)); k.cab.rotation.set(amigo ? -.35 : Math.sin(t * .8 + k.f) * .12 + .1, Math.sin(t * .5 + k.f) * .35 * (amigo ? 0 : 1), amigo ? Math.sin(t * 1.3) * .25 : 0);
  if (k.correa.visible) { const hx = p.x + Math.cos(p.a) * -.28, hz = p.z + Math.sin(p.a) * .28, y0 = .95, y1 = .6 * k.R.k, L = Math.hypot(k.x - hx, k.z - hz, y1 - y0); k.correa.position.set(hx, y0, hz); k.correa.lookAt(k.x + Math.sin(k.a) * .25, y1, k.z + Math.cos(k.a) * .25); k.correa.scale.z = L; }
}

/* ---------- arranque y fotograma ---------- */
escucha('montar', () => {
  FAUNA.r = rng(9031); FAUNA.mat = M(std({ vertexColors: true, roughness: .75, side: THREE.DoubleSide }, .7)); const baja = gfx.low;
  montaBandada('paloma', 0); montaBandada('gorrion', 0); if (!baja) { montaBandada('paloma', 3); montaBandada('gorrion', 4); } montaPatos();
  const T = PLANTADOS.filter(a => /castano|platano|pino/.test(a.esp) && a.z > 6 && a.z < 122 && a.x > 316 && a.x < 372), n = baja ? 3 : 6; for (let i = 0; i < n && T.length; i++) montaArdilla(T[Math.floor((i + .5) / n * T.length)]);
  const tex = abanicoTex(); for (const h of HOGARES.slice(0, baja ? 1 : 3)) montaPavo(h, tex); for (let i = 0; i < (baja ? 1 : 3); i++) montaPerro(i);
});
escucha('susto', (x, z, r) => { FAUNA.susto = { x, z, r: Math.max(r, 12), t: FAUNA.t }; });
escucha('luces', (cam, t, dentro) => {
  const dt = Math.min(.1, Math.max(0, t - FAUNA.t)), c = cam.position, lim = Math.min(Q().far, gfx.low ? 55 : 90), fuera = !dentro && c.x > 200, noche = gfx.night > .75; FAUNA.t = t;
  const ver = (o, l) => fuera && Math.hypot(c.x - o.x, c.z - o.z) < (l || lim);
  for (const f of FAUNA.bandadas) mueveBandada(f, t, dt, !noche && ver(f, gfx.low ? lim : 70)); for (const k of FAUNA.patos) { const q = { x: CHARCAS[k.g][0], z: CHARCAS[k.g][1] }; muevePato(k, t, dt, ver(q, gfx.low ? lim : 60)); k.m.castShadow = ver(q, 28); } for (const k of FAUNA.ardillas) mueveArdilla(k, t, dt, !noche && ver(k, lim * .7)); for (const k of FAUNA.pavos) muevePavo(k, t, dt, ver(k));
  const zona = !P.inside && P.x > 270 && P.x < 418 && P.z > -115 && P.z < 235; for (const k of FAUNA.perros) muevePerro(k, t, dt, ver(k), zona);
});
