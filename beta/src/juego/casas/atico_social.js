/* Ático de Sol, mitad social (salón, cocina y terraza): materiales, acabados y lo que corre en cada fotograma. */
import { S } from '../../nucleo/estado.js';
import { M, canvasTex, seeded, std } from '../../motor/gfx.js';
import { pieza } from './plano.js';
import { AS_C, asAmbiente, asEst, asLamina } from './atico_social_muebles.js';
import { asFiesta } from './atico_social_fiesta.js';
function asMateriales(M_, C) {
  const tx = (w, h, f) => canvasTex(w, h, g => f(g, w, h, seeded(w * 3 + h))), mate = t => new THREE.MeshLambertMaterial({ map: t, vertexColors: true }), pul = (t, r) => M(std({ map: t, vertexColors: true, roughness: r }, .6));
  const vetas = (g, w, h, r, n, col, a, gr) => { for (let i = 0; i < n; i++) { let x = r() * w, y = r() * h, d = r() * 6.3; g.strokeStyle = `rgba(${col},${a * (.4 + r())})`; g.lineWidth = .5 + r() * gr; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 9; k++) { d += (r() - .5) * 1.1; x += Math.cos(d) * w * .06; y += Math.sin(d) * h * .06; g.lineTo(x, y); } g.stroke(); } };
  const tablas = (g, w, h, r, n, base, junta) => { for (let i = 0; i < n; i++) { const x = i * w / n, v = r() * 16 - 8; g.fillStyle = `rgb(${base[0] + v},${base[1] + v * .7},${base[2] + v * .5})`; g.fillRect(x, 0, w / n, h); for (let k = 0; k < 14; k++) { g.strokeStyle = `rgba(20,8,2,${.08 + r() * .18})`; g.lineWidth = .6 + r() * 1.6; const a = x + 3 + r() * (w / n - 6); g.beginPath(); g.moveTo(a, 0); for (let y = 0; y <= h; y += h / 8) g.lineTo(a + Math.sin(y / h * 6.283 + k) * 3, y); g.stroke(); } g.fillStyle = junta; g.fillRect(x, 0, 2, h); g.fillRect(x, (r() * h) | 0, w / n, 2); } };
  M_.as_nogal = pul(tx(512, 512, (g, w, h, r) => tablas(g, w, h, r, 8, [88, 56, 39], 'rgba(10,4,0,.75)')), .45);
  M_.as_tarima = pul(tx(512, 512, (g, w, h, r) => tablas(g, w, h, r, 10, [122, 84, 58], 'rgba(20,10,4,.6)')), .35);
  M_.as_deck = mate(tx(512, 512, (g, w, h, r) => tablas(g, w, h, r, 9, [108, 80, 58], 'rgba(8,4,2,.9)')));
  M_.as_suelo = pul(tx(512, 512, (g, w, h, r) => { g.fillStyle = '#c9c0ae'; g.fillRect(0, 0, w, h); vetas(g, w, h, r, 40, '120,104,82', .16, 3); vetas(g, w, h, r, 30, '255,250,240', .22, 5); g.strokeStyle = '#968c7a'; g.lineWidth = 2; for (const k of [0, 256]) { g.strokeRect(k, 0, 256, 256); g.strokeRect(k, 256, 256, 256); } }), .22);
  M_.as_marmol = pul(tx(512, 512, (g, w, h, r) => { g.fillStyle = AS_C.marmol; g.fillRect(0, 0, w, h); vetas(g, w, h, r, 22, '143,138,128', .28, 2.5); vetas(g, w, h, r, 4, '215,208,192', .5, 2); }), .12);
  M_.as_muro = mate(tx(512, 512, (g, w, h, r) => { for (let j = 0; j < 8; j++) for (let i = -1; i < 4; i++) { const x = i * 160 + (j % 2) * 80, v = 104 + r() * 30; g.fillStyle = `rgb(${v},${v - 1},${v + 2})`; g.fillRect(x, j * 64, 160, 64); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x, j * 64, 2, 64); g.fillRect(x, j * 64 + 62, 160, 2); } vetas(g, w, h, r, 60, '40,38,44', .14, 2); }));
  M_.as_hoja = new THREE.MeshLambertMaterial({ map: asLamina(), vertexColors: true, alphaTest: .45, side: THREE.DoubleSide });
  for (const g of ['G', 'A', 'T', 'F']) M_['as_l' + g] = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
}
pieza('casa3', {
  acabados: { salon: ['pintura', 'as_suelo', 2.4, '#d9d0bf', '#cfc7b8'], cocina: ['pintura', 'as_tarima', 2.2, '#c9bfae', '#cfc7b8'], terraza: ['as_muro', 'as_deck', 2.2, '#d8d6d6', '#cfc7b8'] },
  carpinteria: { salon: ['#2b241e', '#4a3022', '#b9924c'], cocina: ['#2b241e', '#4a3022', '#b9924c'] },
  materiales: asMateriales,
  alEntrar(C) { C.fiesta = si => asFiesta(C, si); C.ambiente = m => asAmbiente(C, m); C.hayFiesta = () => !!(asEst(C).fiesta || {}).on; const n = S.time < 7.5 || S.time > 19.5; asAmbiente(C, n ? 'noche' : 'dia'); asEst(C).auto = n; },
  cada(dt, C) {
    const E = asEst(C), M_ = C.OB.mats; E.t = (E.t || 0) + dt;
    for (const g of ['G', 'A', 'T', 'F']) M_['as_l' + g].visible = !C.apagadas['as' + g];
    // al anochecer y al amanecer cambia sola, salvo que se haya elegido otra escena
    const n = S.time < 7.5 || S.time > 19.5; if (n !== E.auto) { E.auto = n; if (E.modo === 'dia' || E.modo === 'noche') asAmbiente(C, n ? 'noche' : 'dia'); }
    for (const f of E.tick) f(dt, E.t);
  },
});
