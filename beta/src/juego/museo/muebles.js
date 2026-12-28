/* Sala de Las Meninas: el cuadro en su templete, pilastras y entablamento, el banco largo delante y el
   puesto de la copista con su caballete, paleta, tubos, trapos y el lienzo a medias. */
import { canvasTex, gfx } from '../../motor/gfx.js';
import { patMoldura, patMueble, patMuro } from '../banco/patio_piezas.js';
import { MARMOL_A, MARMOL_B, ORO_A, nobleArco, nobleColumna, nobleEntablamento, noblePilastra } from './noble_piezas.js';
import { bancoNoble, camaraNoble, cartelaSalaNoble, extintorNoble, rejillaClima, salidaNoble, sillaVigilante, sondaHumedad } from './noble_muebles.js';

const CAB_M = { mesh: null, fase: -1 };

// lo que Amparo lleva pintado según la hora: encaje, primeras manchas, veladuras o tapado
const OLEO_M = { img: null };      // la reproducción de la que copia

function pintaLienzoCopista(fase) {
  const pinta = (g, w, h) => {
    g.save(); g.scale(1.5, 1.5); w /= 1.5; h /= 1.5;
    if (fase === 3) {
      g.fillStyle = '#ece8df'; g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(130,120,105,.35)'; g.lineWidth = 3;
      for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(20 + i * 42, 0); g.quadraticCurveTo(30 + i * 42, h / 2, 16 + i * 42, h); g.stroke(); }
      g.fillStyle = '#7a7266'; g.font = 'italic 16px Georgia, serif'; g.textAlign = 'center'; g.fillText('Tapado hasta mañana', w / 2, h / 2);
      g.restore(); return;
    }
    g.fillStyle = '#e8dfc9'; g.fillRect(0, 0, w, h);
    const im = OLEO_M.img;
    if (im) {
      // el encaje es la obra apenas insinuada; luego el óleo va ganando terreno a la imprimación a brochazos
      g.globalAlpha = .2; g.drawImage(im, 12, 12, w - 24, h - 30); g.globalAlpha = 1;
      if (fase > 0) {
        g.save(); g.beginPath();
        for (let i = 0; i < 9; i++) { const y = 12 + i * (h - 30) / 9, largo = (w - 24) * (fase === 1 ? .34 + .24 * Math.abs(Math.sin(i * 2.3)) : .74 + .24 * Math.abs(Math.sin(i * 1.7))); g.rect(12, y, largo, (h - 30) / 9 + 1); }
        g.clip(); g.globalAlpha = fase === 1 ? .75 : 1; g.drawImage(im, 12, 12, w - 24, h - 30); g.restore();
      }
    }
    g.strokeStyle = 'rgba(60,45,35,.6)'; g.lineWidth = 1; g.strokeRect(12, 12, w - 24, h - 30);
    for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(12 + i * (w - 24) / 4, 12); g.lineTo(12 + i * (w - 24) / 4, h - 18); g.stroke(); }
    g.fillStyle = '#5a5048'; g.font = 'italic 11px Georgia, serif'; g.fillText('Estudio de «Las hilanderas»', 16, h - 6);
    g.restore();
  };
  const t = canvasTex(384, 288, (g, w, h) => { g.save(); pinta(g, w, h); g.restore(); });
  if (!OLEO_M.img && fase !== 3) {
    const im = document.createElement('img');
    im.onload = () => { OLEO_M.img = im; const c = t.image, g = c.getContext('2d'); g.setTransform(c.width / 384, 0, 0, c.height / 288, 0, 0); pinta(g, 384, 288); t.needsUpdate = true; };
    im.src = 'museo/low/hilanderas.webp';
  }
  return t;
}

function actualizaCaballete(hora) {
  if (!CAB_M.mesh) return;
  const fase = (hora >= 21 || hora < 8) ? 3 : hora < 12 ? 0 : hora < 16 ? 1 : 2;
  if (fase === CAB_M.fase) return;
  CAB_M.fase = fase;
  const old = CAB_M.mesh.material.map;
  CAB_M.mesh.material.map = pintaLienzoCopista(fase);
  CAB_M.mesh.material.needsUpdate = true;
  if (old) old.dispose();
}

// templete de mármol oscuro que recoge el cuadro: paño, dos columnas jónicas, entablamento y frontón
function templeteMeninas(K) {
  const M = patMueble(K, 16.55, 0, -Math.PI / 2), O = 'mu_oro';      // u a lo largo (hacia +z), v hacia la sala
  M.c(0, 1.1, -.29, 3.86, 3.95, .012, '#2c1d1c', 'liso');
  const f = patMuro(16.83, 0, 0, -Math.PI / 2);
  patMoldura(M.lote('mu_oro'), (a, b, d) => f(a, 3.0 + b, d), 3.7, 3.7, [[0, 0], [0, .025], [.035, .03], [.06, .008]], ORO_A);
  for (const s of [-1, 1]) nobleColumna(K, 16.5, s * 2.2, -Math.PI / 2, { h: 5.05, r: .2, orden: 'jonico', col: '#a2604f', oro: ORO_A });
  M.b(0, 5.05, -.04, 4.95, .14, .44, MARMOL_A, 'mu_marmol', .02).b(0, 5.19, -.09, 4.85, .24, .34, '#8d5a50', 'mu_marmol', .012).b(0, 5.43, -.01, 5.16, .1, .5, MARMOL_A, 'mu_marmol', .03).c(0, 5.415, -.01, 5.05, .018, .51, ORO_A, O);
  for (let i = -11; i <= 11; i++) M.c(i * .21, 5.36, .1, .1, .07, .1, MARMOL_A, 'mu_marmol');
  for (const s of [-1, 1]) M.b(s * 1.23, 5.82, -.02, 2.72, .11, .42, MARMOL_A, 'mu_marmol', .03, { rz: -s * .24 });
  const L = M.lote('mu_marmol'), p = (u, y) => { const [X, Z] = M.mundo(u, -.12); return [X, y, Z]; };
  L.quad(p(-2.4, 5.53), p(2.4, 5.53), p(0, 6.16), p(0, 6.16), [[0, 0], [2, 0], [1, .5], [1, .5]], MARMOL_B);
  M.torno(0, 5.6, -.06, [[0, 0], [.13, 0], [.06, .05], [.16, .17], [.15, .27], [.05, .31], [.08, .35], [0, .4]], ORO_A, O, 14);
  M.solido(4.9, .5, 1.2);
  K.foco(14.7, 3.9, 0, '#fff0d2', 12, { al: 5.5 });
  K.foco(15.7, 3.3, 0, '#fff4e0', 5, { al: 3.5 });
}

function murosMeninas(K) {
  for (const [x, z, a, l] of [[11, -7.85, 0, 11.7], [11, 7.85, Math.PI, 11.7], [5.15, 0, Math.PI / 2, 15.7], [16.85, 0, -Math.PI / 2, 15.7]]) nobleEntablamento(K, x, z, a, l, 5.9);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    noblePilastra(K, 11 + sx * 5.45, sz * 7.85, sz > 0 ? Math.PI : 0, { h: 5.9 });
    noblePilastra(K, sx > 0 ? 16.85 : 5.15, sz * 7.4, -sx * Math.PI / 2, { h: 5.9 });
    noblePilastra(K, sx > 0 ? 16.85 : 5.15, sz * 3.35, -sx * Math.PI / 2, { h: 5.9 });
  }
  for (const sz of [-1, 1]) noblePilastra(K, 8.7, sz * 7.85, sz > 0 ? Math.PI : 0, { h: 5.9 });
  nobleArco(K, 5.15, 0, Math.PI / 2, 4.0, 4.4, { flecha: 1.0, hondo: .3 });
  nobleArco(K, 11, -7.85, 0, 3.2, 4.4);
  nobleArco(K, 11, 7.85, Math.PI, 3.0, 4.4);
  cartelaSalaNoble(K, 11, 11, 4.95, 7.85, Math.PI, 1.2);
  salidaNoble(K, 5.15, 4.95, 0, Math.PI / 2, .6);
}

// caballete de estudio: pies, travesaños, bandeja con manivela y el lienzo sobre su bastidor
function caballete(K, x, z) {
  const M = patMueble(K, x, z, Math.PI), N = 'mu_nogal', col = '#8a5a34';      // v hacia la copista (-z)
  for (const s of [-1, 1]) M.c(s * .36, 0, -.02, .055, 2.0, .045, col, N, { rz: s * .09, rx: -.07 }).b(s * .38, 0, .12, .07, .05, .62, col, N, .01);
  M.c(0, 0, -.42, .05, 1.85, .045, '#6e4628', N, { rx: .2 }).b(0, .28, .0, .82, .06, .05, col, N, .008);
  M.c(0, .3, .02, .075, 1.95, .03, col, N, { rx: -.07 }).b(0, .93, .09, 1.0, .05, .14, col, N, .008).b(0, .96, .16, 1.0, .045, .015, '#6e4628', N, .003);
  M.b(0, 1.74, .045, .22, .06, .1, col, N, .01).eje(.09, .7, .08, .045, .03, '#b9933f', 'mu_oro', 12, { rx: Math.PI / 2 });
  M.b(0, .985, .085, .88, .67, .035, '#d8ccb0', 'liso', .004);
  for (const [u, y] of [[-.36, .985], [.2, .985], [.38, .96]]) M.c(u, y, .15, .018, .02, .16, '#c9a46a', N, { ry: u * 2 });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(.84, .63), new THREE.MeshLambertMaterial({ map: pintaLienzoCopista(1) }));
  mesh.position.set(x, 1.32, z - .107); mesh.rotation.y = Math.PI;
  K.suelto(x, z, mesh);
  CAB_M.mesh = mesh; CAB_M.fase = 1;
  // lona en el suelo, con sus gotas
  M.c(.1, .002, .45, 2.2, .006, 1.5, '#b9ad92', 'liso', { ry: .05 });
  const oleos = ['#c22a20', '#e0a11c', '#1f5fa8', '#2f7a44', '#f4f0e6', '#5a3018', '#181512', '#b8601c'];
  for (let i = 0; i < 16; i++) M.cil(Math.sin(i * 4.3) * .9, .008, .45 + Math.cos(i * 2.9) * .55, .012 + (i % 3) * .008, .002, oleos[i % 8], 'liso', 7);
  // mesa auxiliar: tubos, bote de pinceles, aguarrás, trapos
  const T = patMueble(K, x + .86, z - .12, Math.PI - .25);
  T.b(0, .68, 0, .56, .035, .42, col, N, .008).b(0, .26, 0, .5, .025, .36, col, N, .006);
  for (const s of [-1, 1]) for (const v of [-1, 1]) T.cil(s * .24, 0, v * .17, .02, .68, '#5a3820', N, 8, .8);
  for (let i = 0; i < 9; i++) { const u = -.2 + (i % 5) * .062, v = .08 + (i > 4 ? .07 : -.02), g = i * .7 - 1; T.eje(u, .73, v, .014, .09, '#c9ccce', 'mu_oro', 8, { rx: Math.PI / 2, ry: g * .3 }, .7).eje(u, .73, v, .0145, .03, oleos[i % 8], 'liso', 8, { rx: Math.PI / 2, ry: g * .3 }).eje(u + Math.sin(g * .3) * .052, .73, v + Math.cos(g * .3) * .052, .008, .018, '#22201e', 'liso', 6, { rx: Math.PI / 2, ry: g * .3 }); }
  T.torno(.16, .715, -.1, [[0, 0], [.05, 0], [.055, .02], [.052, .13], [.056, .14], [.046, .14], [.044, .02], [0, .02]], '#9a5a3a', 'mu_marmol', 12);
  for (let i = 0; i < 7; i++) { const a = i * .9, s = Math.sin(a), c = Math.cos(a); T.cil(.16 + s * .02, .74, -.1 + c * .02, .0055, .26, ['#8a2a20', '#22201e', '#b98a48'][i % 3], 'liso', 5, 1, { rx: c * .22, rz: -s * .22 }).bola(.16 + s * .078, 1.0, -.1 + c * .078, .011, .03, .007, i % 2 ? '#d9c49a' : '#3a2a1c', 'liso', 6); }
  T.cil(-.19, .715, -.11, .045, .11, '#b7c4b0', 'mu_oro', 12).cil(-.19, .825, -.11, .018, .035, '#8a6a30', 'mu_oro', 8);
  T.cojin(.02, .71, -.13, .18, .06, .12, '#d7cbb0', 'liso', 8, { ry: .5 }).cojin(.06, .725, -.12, .08, .05, .09, '#8a3a2c', 'liso', 8, { ry: -.4 }).cojin(-.1, .285, .02, .22, .07, .18, '#cfc3a6', 'liso', 8);
  // paleta de madera apoyada en la bandeja, con sus montones de color
  const P = patMueble(K, x - .66, z - .28, Math.PI + .35);
  P.b(0, .5, 0, .06, .04, .06, col, N, .004).cil(0, 0, 0, .025, .5, '#5a3820', N, 8).cil(0, 0, 0, .18, .025, '#5a3820', N, 14);
  P.geo(new THREE.CylinderGeometry(.24, .24, .014, gfx.low ? 10 : 22).scale(1, 1, .72), '#b9824a', N, 0, .55, 0, { rx: -.12 });
  for (let i = 0; i < 8; i++) { const a = -2.5 + i * .72; P.bola(Math.sin(a) * .18, .562 - Math.cos(a) * .012, Math.cos(a) * .125, .028, .014, .024, oleos[i], 'liso', 7); }
  P.bola(.0, .562, .02, .07, .004, .045, '#8a5a40', 'liso', 8).eje(.05, .575, -.02, .006, .34, '#22201e', 'liso', 5, { rz: Math.PI / 2, ry: .5 });
  // taburete
  const B = patMueble(K, x - .82, z + .25, .3);
  B.cojin(0, .44, 0, .36, .07, .36, '#4a3020', 'mu_terciopelo', 12).cil(0, .42, 0, .17, .035, col, N, 14);
  for (const s of [-1, 1]) for (const v of [-1, 1]) B.cil(s * .11, 0, v * .11, .018, .43, '#5a3820', N, 8, .8, { rx: -v * .08, rz: s * .08 });
  K.solido(x, z, 2.0, 1.0, 1.5);
  K.foco(x - .4, 2.7, z - 1.0, '#ffe6b8', 2.4, { al: 3.5 });
}

function amueblaMeninas(K) {
  murosMeninas(K);
  templeteMeninas(K);
  // banco largo frente al cuadro: es donde uno se sienta (SITIOS_M.banco_meninas)
  bancoNoble(K, 12.45, 0, Math.PI / 2, 2.3, .66);
  caballete(K, 12.6, 4.6);
  sillaVigilante(K, 6.0, -6.9, .6, true);
  extintorNoble(K, 5.15, 6.4, Math.PI / 2);
  sondaHumedad(K, 16.85, 1.75, -5.4, -Math.PI / 2);
  sondaHumedad(K, 16.85, 1.75, 5.4, -Math.PI / 2);
  for (const z of [-5.4, 5.4]) { rejillaClima(K, 16.55, z, Math.PI / 2); rejillaClima(K, 5.45, z, Math.PI / 2); }
  camaraNoble(K, 5.6, 5.82, -7.4, .8);
}

export { CAB_M, actualizaCaballete, amueblaMeninas };
