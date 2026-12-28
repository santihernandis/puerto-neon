/* La oficinita del carbonero: tabique de madera y cristal, buró con los libros de cuentas, caja de caudales,
   perchero, calendario, fotos y un flexo. Y el tubo de hierro que sale del muro, por donde se oye el otro lado. */
import { Batch, gfx, seeded } from '../../motor/gfx.js';
import { HONDO_CA } from './plano.js';
import { MEDIO, aroCA, barraCA, bolaCA, cajaCA, cilCA, minimaCA, pon, tuboCA } from './piezas.js';

// paño de tabique de a a b (eje x o z): zócalo de tablas, montantes, cabecero y vidrios sucios
function tabiqueCA(G, eje, c, a, b, vidrio) {
  const W = G.K.OB.lote(0, 'madera'), pt = u => eje === 'x' ? [c, u] : [u, c], pieza = (u, y, lu, h, g, col) => { const [x, z] = pt(u); W.add(cajaCA(eje === 'x' ? g : lu, h, eje === 'x' ? lu : g, x, HONDO_CA + y, z), col); };
  const n = Math.max(1, Math.round((b - a) / .62)), paso = (b - a) / n;
  for (let i = 0; i < n; i++) {
    const u = a + paso * (i + .5); pieza(u, .53, paso - .05, 1.04, .05, i % 2 ? '#56704f' : '#4f6849'); pieza(u, .53, paso - .2, .8, .07, '#5f7a57');
    const [x, z] = pt(u); vidrio.add(pon(new THREE.PlaneGeometry(paso - .06, .95), x, HONDO_CA + 1.6, z, 0, eje === 'x' ? MEDIO : 0), '#ffffff');
    pieza(u, 1.6, paso, .025, .045, '#41563c');
  }
  for (let i = 0; i <= n; i++) pieza(a + paso * i, 1.1, .07, 2.2, .09, '#3c4f37');
  pieza((a + b) / 2, 1.09, b - a, .09, .11, '#6b4a30'); pieza((a + b) / 2, 2.17, b - a, .1, .1, '#3c4f37');
  const [x, z] = pt((a + b) / 2); G.K.solido(x, z, eje === 'x' ? .12 : b - a, eje === 'x' ? b - a : .12, 1.45);
}
function oficinaCA(G) {
  const K = G.K, W = K.OB.lote(0, 'madera'), M = K.OB.lote(0, 'metal'), L = K.OB.lote(0, 'liso'), r = seeded(19);
  const vid = new THREE.MeshLambertMaterial({ color: 0xa9b7a6, transparent: true, opacity: .2, depthWrite: false, side: THREE.DoubleSide });
  const V = new Batch();
  tabiqueCA(G, 'x', 3.2, -5.98, -3.5, V); tabiqueCA(G, 'x', 3.2, -2.3, -1.6, V); tabiqueCA(G, 'z', -1.6, 3.2, 6.98, V); if (!gfx.low) G.g.add(V.mesh(vid, false, false));
  W.add(cajaCA(.1, .12, 1.3, 3.2, HONDO_CA + 2.17, -2.9), '#3c4f37');
  K.lamina(2.93, 2.36, -2.9, .8, .2, -MEDIO, K.tex('ca_ofi', 320, 80, (g, w, h) => { g.fillStyle = '#e8dcc0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#4a2f1c'; g.lineWidth = 6; g.strokeRect(5, 5, w - 10, h - 10); g.fillStyle = '#4a2f1c'; g.font = '700 38px Georgia,serif'; g.textAlign = 'center'; g.fillText('DESPACHO', w / 2, 53); }));
  // tarima y estera
  for (let i = 0; i < 16; i++) W.add(cajaCA(.225, .012, 4.3, 3.33 + i * .232, HONDO_CA + .006, -3.8), ['#77583a', '#6c4e33', '#80603f'][i % 3]);
  // buró contra el muro norte: tablero, cajoneras con tiradores y casillero
  W.add(cajaCA(1.55, .05, .72, 5, HONDO_CA + .76, -5.55), '#6e4426'); for (const s of [-1, 1]) { W.add(cajaCA(.44, .72, .64, 5 + s * .53, HONDO_CA + .37, -5.57), '#5b3820'); for (let j = 0; j < 3; j++) { W.add(cajaCA(.38, .2, .02, 5 + s * .53, HONDO_CA + .16 + j * .23, -5.24), '#6e4426'); M.add(cajaCA(.1, .022, .025, 5 + s * .53, HONDO_CA + .18 + j * .23, -5.22), '#c2a15a'); } }
  W.add(cajaCA(1.5, .46, .04, 5, HONDO_CA + 1.01, -5.9), '#5b3820'); W.add(cajaCA(1.55, .035, .24, 5, HONDO_CA + 1.25, -5.8), '#6e4426');
  for (let i = 0; i <= 6; i++) W.add(cajaCA(.025, .2, .22, 4.28 + i * .24, HONDO_CA + 1.13, -5.8), '#5b3820');
  for (let i = 0; i < (minimaCA() ? 7 : 22); i++) L.add(cajaCA(.012 + r() * .03, .1 + r() * .07, .17, 4.33 + r() * 1.34, HONDO_CA + 1.11, -5.78, 0, 0, (r() - .5) * .3), ['#d9cfb4', '#c8bb98', '#8d3a30', '#35503f'][i % 4]);
  K.solido(5, -5.55, 1.6, .75, 1.3);
  // libros de cuentas, abierto y en pila; tintero, secante, gafas y campanilla
  K.hoja('ca_pap', 1, 4.9, .792, -5.45, .46, .34, .05); W.add(cajaCA(.5, .012, .37, 4.9, HONDO_CA + .79, -5.45, 0, .05), '#4a1f18');
  for (let i = 0; i < 4; i++) { L.add(cajaCA(.24, .05, .32, 5.55, HONDO_CA + .81 + i * .052, -5.6, 0, (r() - .5) * .3), ['#5a241d', '#243a2e', '#3a2a1c', '#1f2a3c'][i]); L.add(cajaCA(.225, .036, .31, 5.556, HONDO_CA + .81 + i * .052, -5.595, 0, (r() - .5) * .1), '#d6cbac'); }
  M.add(tuboCA(.035, .06, 4.45, HONDO_CA + .81, -5.5, 0, 0, 0, 10), '#1c2430'); M.add(tuboCA(.022, .035, 4.33, HONDO_CA + .8, -5.33, 0, 0, 0, 10), '#b8933f'); for (const s of [-.035, .035]) M.add(pon(aroCA(.027, .004, 4, 10), 5.25 + s, HONDO_CA + .795, -5.32, MEDIO), '#8a7a55');
  // flexo verde
  M.add(tuboCA(.08, .02, 4.4, HONDO_CA + .795, -5.7, 0, 0, 0, 12), '#2f4a3a'); M.add(barraCA([4.4, HONDO_CA + .8, -5.7], [4.42, HONDO_CA + 1.12, -5.72], .012), '#b8933f'); M.add(barraCA([4.42, HONDO_CA + 1.12, -5.72], [4.56, HONDO_CA + 1.17, -5.58], .012), '#b8933f');
  M.add(tuboCA(.1, .11, 4.6, HONDO_CA + 1.13, -5.55, .35, 0, .3, 12, .045), '#2f5a42'); K.OB.lote(0, 'luz').add(tuboCA(.07, .012, 4.615, HONDO_CA + 1.08, -5.53, .35, 0, .3, 10), '#ffe7a6');
  K.foco(4.7, 1.25, -5.3, '#ffcf80', 3.2, { al: 3.5 });
  // silla de brazos
  W.add(cajaCA(.48, .06, .46, 4.95, HONDO_CA + .46, -4.75), '#6e4426'); for (const sx of [-1, 1]) for (const sz of [-1, 1]) W.add(barraCA([4.95 + sx * .2, HONDO_CA + .44, -4.75 + sz * .19], [4.95 + sx * .25, HONDO_CA, -4.75 + sz * .24], .022), '#4f321d');
  for (let i = -2; i <= 2; i++) W.add(barraCA([4.95 + i * .09, HONDO_CA + .49, -4.54], [4.95 + i * .095, HONDO_CA + .92, -4.48], .014), '#5b3820'); W.add(cajaCA(.52, .08, .045, 4.95, HONDO_CA + .95, -4.475), '#6e4426'); L.add(cajaCA(.4, .05, .38, 4.95, HONDO_CA + .515, -4.76), '#7a3a2c');
  K.solido(4.95, -4.7, .55, .6, .95);
  // caja de caudales con volante
  M.add(cajaCA(.7, .9, .55, 6.55, HONDO_CA + .47, -5.6), '#2c3a34'); M.add(cajaCA(.58, .76, .03, 6.55, HONDO_CA + .47, -5.31), '#38483f'); M.add(pon(aroCA(.09, .012, 6, 16), 6.45, HONDO_CA + .52, -5.27), '#c9b27a'); for (let i = 0; i < 3; i++) M.add(cajaCA(.17, .016, .016, 6.45, HONDO_CA + .52, -5.275, 0, 0, i * 1.047), '#c9b27a'); M.add(tuboCA(.035, .04, 6.68, HONDO_CA + .52, -5.29, MEDIO), '#c9b27a'); K.solido(6.55, -5.6, .7, .56, .92);
  // estantería de archivadores en el muro este
  for (const y of [.9, 1.3, 1.7]) { W.add(cajaCA(.3, .03, 1.5, 6.82, HONDO_CA + y, -4.2), '#5b3820'); for (let z = -4.9; z < -3.55;) { const a = (.05 + r() * .06) * (minimaCA() ? 3 : 1), h = .24 + r() * .08; L.add(cajaCA(.22, h, a - .008, 6.82, HONDO_CA + y + .015 + h / 2, z + a / 2), ['#6a2f25', '#2f4a3a', '#8a7244', '#31384a', '#cdbf98'][r() * 5 | 0]); if (!minimaCA()) L.add(cajaCA(.004, .06, a * .6, 6.705, HONDO_CA + y + .1, z + a / 2), '#e6dcc0'); z += a; } }
  for (const z of [-4.96, -3.44]) W.add(cajaCA(.32, 1.95, .04, 6.82, HONDO_CA + .98, z), '#4f321d'); K.solido(6.82, -4.2, .34, 1.55, 1.9);
  // calendario, fotos enmarcadas, precios, recibos en un pincho y reloj parado
  K.hojaPared('ca_pap', 0, 6.985, 1.25, -2.5, .42, .5, -MEDIO); W.add(cajaCA(.02, .02, .46, 6.98, HONDO_CA + 1.76, -2.5), '#3c2a1a');
  for (const [i, x, y, s] of [[2, 3.75, 1.45, .42], [3, 4.28, 1.58, .34], [4, 6.05, 1.4, .46]]) { W.add(cajaCA(s + .06, s + .06, .02, x, HONDO_CA + y + s / 2, -5.975), '#3a2415'); K.hojaPared('ca_pap', i, x, y, -5.958, s, s, 0); }
  K.hojaPared('ca_pap', 7, 4.75, 1.45, -5.955, .24, .3, 0); K.hoja('ca_pap', 5, 4.5, .795, -5.3, .2, .24, .4);
  M.add(tuboCA(.19, .05, 5.45, HONDO_CA + 1.9, -5.97, MEDIO, 0, 0, 20), '#3a2a1a'); L.add(tuboCA(.16, .02, 5.45, HONDO_CA + 1.9, -5.94, MEDIO, 0, 0, 20), '#e8e0c8'); M.add(barraCA([5.45, HONDO_CA + 1.9, -5.925], [5.38, HONDO_CA + 1.97, -5.925], .006, 4), '#111'); M.add(barraCA([5.45, HONDO_CA + 1.9, -5.925], [5.46, HONDO_CA + 2.02, -5.925], .004, 4), '#111');
  // perchero con la gorra y el mandil de cuero
  W.add(cajaCA(.04, .1, .8, 6.97, HONDO_CA + 1.72, -3.0), '#4f321d'); for (const z of [-3.3, -3, -2.75]) M.add(barraCA([6.97, HONDO_CA + 1.72, z], [6.87, HONDO_CA + 1.76, z], .01, 5), '#8a7a55');
  L.add(pon(bolaCA(.11, 10, 6, 0, 6.283, 0, 1.6).scale(1, .6, 1), 6.87, HONDO_CA + 1.75, -3.3), '#3b3a36'); L.add(cajaCA(.1, .012, .13, 6.79, HONDO_CA + 1.755, -3.3), '#3b3a36');
  L.add(cajaCA(.04, .7, .34, 6.9, HONDO_CA + 1.37, -3.0, 0, 0, -.04), '#4a3220'); L.add(barraCA([6.87, HONDO_CA + 1.75, -3], [6.9, HONDO_CA + 1.7, -2.86], .008, 4), '#2a1c12');
  // papelera y papeles caídos
  M.add(pon(cilCA(.14, .11, .3, 10, 1, true), 5.75, HONDO_CA + .16, -5.2), '#6a6660'); for (let i = 0; i < (gfx.low ? 3 : 8); i++) L.add(pon(new THREE.IcosahedronGeometry(.035, 0), 5.55 + r() * .5, HONDO_CA + .03 + (i % 3 === 0 ? .2 : 0), -5.25 + r() * .3), '#cfc5a8');
  K.foco(4.6, 2.05, -3.4, '#ffc27a', 3.5, { al: 4.5 }); K.OB.lote(0, 'liso').add(barraCA([4.6, HONDO_CA + 3.2, -3.4], [4.6, HONDO_CA + 2.2, -3.4], .006, 4), '#191512'); K.OB.lote(0, 'metal').add(tuboCA(.2, .12, 4.6, HONDO_CA + 2.15, -3.4, 0, 0, 0, 14, .05), '#2f4a3a'); K.OB.lote(0, 'luz').add(tuboCA(.06, .05, 4.6, HONDO_CA + 2.08, -3.4, 0, 0, 0, 8), '#ffe0a0');
}
// el tubo de hierro del muro del museo, con su tapa de latón colgando de una cadena
function tuboMuroCA(G) {
  const M = G.K.OB.lote(0, 'metal');
  M.add(tuboCA(.1, .36, -6.82, HONDO_CA + 1.35, 1.5, 0, 0, MEDIO, 14), '#4a3a2e'); M.add(tuboCA(.15, .045, -6.97, HONDO_CA + 1.35, 1.5, 0, 0, MEDIO, 14), '#2f2a26'); M.add(tuboCA(.125, .05, -6.62, HONDO_CA + 1.35, 1.5, 0, 0, MEDIO, 14), '#a58a4a');
  M.add(pon(new THREE.CircleGeometry(.085, 14), -6.592, HONDO_CA + 1.35, 1.5, 0, MEDIO), '#0c0a09');
  for (let i = 0; i < 6; i++) M.add(pon(bolaCA(.016, 6, 4), -6.95, HONDO_CA + 1.35 + Math.sin(i * 1.047) * .13, 1.5 + Math.cos(i * 1.047) * .13), '#8a7a68');
  for (let i = 0; i < 7; i++) M.add(pon(aroCA(.018, .004, 4, 8), -6.62, HONDO_CA + 1.22 - i * .03, 1.62 + Math.sin(i * .5) * .01, 0, i % 2 ? MEDIO : 0), '#8a7a55');
  M.add(tuboCA(.11, .022, -6.62, HONDO_CA + .99, 1.62, 0, 0, MEDIO, 12), '#b8933f');
  G.K.lamina(-6.985, 1.72, 1.5, .5, .16, MEDIO, G.K.tex('ca_tubo', 256, 80, (g, w, h) => { g.fillStyle = '#d9cfb4'; g.fillRect(0, 0, w, h); g.fillStyle = '#5a2018'; g.font = '700 27px Georgia,serif'; g.textAlign = 'center'; g.fillText('NO DESTAPAR', w / 2, 34); g.font = 'italic 19px Georgia,serif'; g.fillText('(se oye todo)', w / 2, 63); }));
}

export { oficinaCA, tuboMuroCA };
