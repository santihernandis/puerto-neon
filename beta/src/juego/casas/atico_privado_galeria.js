/* Ático: galería de entrada con el ascensor de latón, los cuadros, la escultura que gira, la vitrina de trofeos y Bárbara. */
import { eur } from '../../nucleo/utiles.js';
import { P, S } from '../../nucleo/estado.js';
import { Batch, M, canvasTex, lin, std } from '../../motor/gfx.js';
import { Snd } from '../../motor/audio.js';
import { enciendeGrupo, pieza } from './plano.js';
import { movil, sentar } from './usos.js';
import { APR, apBarbara, apBrillo, apCuadro, apDisco, apDown, apFoco, apFoseado, apMateriales, apPanel, apPanelTexto, apRect, apTexto } from './atico_privado_base.js';
const APR_FRASES = ['Este lo compró Leandro por catálogo. Se nota en que le gustaba.', 'El perito dijo «valor incalculable». Luego lo calculó: cuarenta euros.', 'Si ladea la cabeza se ve un señor discutiendo con un paraguas.', 'El artista pidió que no lo colgaran cerca de la cocina. Cumplimos.'];
const APR_ESCENAS = [['dia', 'Luz de día', 'Buenos días. He subido las persianas y bajado las expectativas.'], ['noche', 'Luz de noche', 'Noche. Todo queda precioso, sobre todo lo que no se ve.'], ['cine', 'Modo cine', 'Modo cine. Las palomitas no se limpian solas. Las limpio yo.'], ['fiesta', 'Modo fiesta', 'Ambiente de fiesta. Aviso: los vecinos también tienen ambiente.']];
function apEscena(C, modo) {
  C.datos().escena = modo; if (C.ambiente) C.ambiente(modo); enciendeGrupo(C, 'ap_gal', modo !== 'cine'); enciendeGrupo(C, 'ap_dorm', modo !== 'cine' && modo !== 'fiesta');
}
function apPanelBarbara(C) {
  const h = Math.floor(S.time), m = Math.floor((S.time % 1) * 60), aviso = S.money < 1000 ? 'Saldo en cámara: simbólico.' : C.datos().contestador ? 'Contestador: escuchado. Lo siento por usted y por él.' : 'Tiene cinco mensajes antiguos en el despacho.';
  apPanelTexto('Bárbara · mayordoma de la casa', `Son las ${h}:${String(m).padStart(2, '0')}.\n${aviso}\nDinero: ${eur(S.money)} · Fondo físico: ${Math.round(S.armor)}\n«¿Qué desea el señor o señora de la casa?»`, [
    ...APR_ESCENAS.map(([id, t, f]) => [t, () => { apEscena(C, id); apBarbara(C, f); }]),
    [C.hayFiesta && C.hayFiesta() ? 'Parar la fiesta' : 'Montar una fiesta', () => { if (!C.fiesta) return apBarbara(C, 'El proveedor de fiestas aún no contesta. Raro en él.'); C.apFiesta = !C.hayFiesta(); C.fiesta(C.apFiesta); apBarbara(C, C.apFiesta ? 'Invitando. He puesto a salvo los jarrones.' : 'Se acabó. Recojo cuerpos y vasos.'); }],
    [C.apCortinas && C.apCortinas.quiere ? 'Abrir cortinas del dormitorio' : 'Cerrar cortinas del dormitorio', () => { if (C.apCortinas) apBarbara(C, C.apCortinas.alterna() ? 'Cortinas cerradas. La plaza tendrá que imaginarle.' : 'Cortinas abiertas. Sonría, que hay palomas.'); }],
  ]);
}
function apVitrinaTex(g) {
  apRect(g, 0, 0, 512, 160, '#14110e'); g.strokeStyle = APR.laton; g.lineWidth = 5; g.strokeRect(8, 8, 496, 144);
  const d = [['MISIONES', S.mission || 0], ['CARRERAS', (S.jobs || 0)], ['RÉCORD', S.raceBest ? (+S.raceBest).toFixed(1) + ' s' : 'sin marca'], ['CASAS', (S.casas || []).length + ' de 3']];
  d.forEach(([t, v], i) => { apTexto(g, t, 68 + i * 125, 55, 19, APR.laton, 'sans-serif', 115); apTexto(g, String(v), 68 + i * 125, 104, 34, '#f2e9d6', 'Georgia, serif', 112); });
}
const apGaleria = pieza('casa3', {
  acabados: { galeria: ['ap_piedra', 'ap_marmol', 1.6, '#e8e4de', '#d9d2c4'] },
  carpinteria: { galeria: [APR.laton, APR.nogal, APR.laton], dormitorio: [APR.nogal, APR.nogal2, APR.laton], spa: [APR.nogal, APR.nogal2, APR.laton] },
  materiales: apMateriales,
  amuebla(K, C) {
    const A = C.alto;
    for (const x of [-12.6, -8.6, -4.6, -.6, 3.4, 7.4, 11.2, 13.9]) apDown(C, x, 4.2, 10, '#fff0da', 'ap_gal', 6);
    // bañadores de pared a media distancia, con su luz sobre el suelo
    for (const x of [-13.4, -10.4, -6.6, -2.4, 1.8, 5.4, 9.4, 13.1]) for (const [z, s] of [[3.09, 1], [5.31, -1]]) { if (s > 0 && ((x > -.8 && x < 3.8) || (x > -11.6 && x < -9.4) || (x > 11.2 && x < 12.8))) continue; if (s < 0 && [[-11, 1.2], [-3, .9], [4, .9], [11, .8]].some(([u, a]) => Math.abs(x - u) < a)) continue;
      K.c(x, .28, z + s * .02, .2, .09, .04, APR.laton, false, 'metal'); apBrillo(C, 'ap_gal', x, .272, z + s * .025, .14, .012, .03, '#ffdfae'); apFoco(C, x, .9, z + s * .35, .9, '#ffd8a4', 'ap_gal', 2.4); }
    for (const x of [-12, 0, 12]) K.foco(x, 3.4, 4.2, '#c9b59a', 2.2, { al: 8 });
    apFoseado(C, -14.9, 14.9, 3.08, 1, 'ap_gal'); apFoseado(C, -14.9, 14.9, 5.32, -1, 'ap_gal');
    // paños de nogal detrás de cada obra, con remate de latón
    for (const [z, d, l] of [[3.085, 1, [[-14.2, -12], [-6.3, -3.7], [5.2, 8.1], [-9.3, -7.2]]], [5.315, -1, [[-14.7, -12.2], [-8.4, -5.2], [-1.2, 2.4], [5.9, 9.0], [12.4, 14.9]]]]) for (const [a, b] of l) {
      apPanel(K, 'z', z, a, b, 0, 3.55, d, 'ap_nogal', 1.2); for (const x of [a, b]) K.c(x, 0, z + d * .012, .03, 3.55, .025, APR.laton, false, 'metal'); K.c((a + b) / 2, 3.55, z + d * .012, b - a + .03, .03, .025, APR.laton, false, 'metal'); }
    // suelo: cenefa de latón y camino central
    for (const z of [3.55, 4.85]) K.c(0, 0, z, 29.6, .006, .025, APR.laton, false, 'metal');
    // ascensor: la puerta de serie se esconde y van dos hojas de latón que se apartan
    const he = C.huecos.find(h => h.tipo === 'entrada'); if (he.hoja) he.hoja.visible = false;
    K.c(-14.9, 0, 3.48, .14, 2.5, .14, APR.marmol, false, 'brillo'); K.c(-14.9, 0, 4.92, .14, 2.5, .14, APR.marmol, false, 'brillo'); K.c(-14.9, 2.2, 4.2, .14, .3, 1.58, APR.marmol, false, 'brillo'); K.c(-14.82, 2.2, 4.2, .02, .03, 1.58, APR.laton, false, 'metal'); K.c(-14.85, .002, 4.2, .2, .01, 1.3, APR.laton, false, 'metal');
    const hojas = [-1, 1].map(q => { const b = new Batch(); b.box(0, 1.1, 0, .03, 2.18, .65, APR.laton); for (const z of [-.2, 0, .2]) b.box(.018, 1.1, z, .008, 1.9, .015, '#7d5f2c'); b.box(.02, 1.1, -q * .29, .01, 2.1, .03, '#e0bf7c'); const m = new THREE.Mesh(b.geo(), C.OB.mats.metal); m.position.set(-14.89, 0, 4.2 + q * .325); return K.suelto(-14.7, 4.2, m); });
    const puertas = movil(C, k => hojas.forEach((m, i) => { const q = i ? 1 : -1; m.position.z = 4.2 + q * (.325 + .56 * k); m.scale.z = 1 - .7 * k; }), 1.3); C.apAscensor = puertas;
    // la cabina, detrás
    { const b = new Batch(); b.box(-15.75, -.02, 4.2, 1.4, .04, 1.3, '#24201c').box(-16.45, 1.25, 4.2, .04, 2.5, 1.3, '#6b4630').box(-15.75, 1.25, 3.55, 1.4, 2.5, .04, '#5a3a28').box(-15.75, 1.25, 4.85, 1.4, 2.5, .04, '#5a3a28').box(-15.75, 2.5, 4.2, 1.4, .04, 1.3, '#d9cfb8').box(-16.4, 1.0, 4.2, .05, .05, 1.1, APR.laton).box(-16.42, 1.65, 4.2, .02, 1.1, .9, '#9db4bc').box(-15.5, 1.15, 4.82, .14, .4, .02, APR.laton);
      for (let i = 0; i < 8; i++) b.box(-15.5 + (i % 2 ? .03 : -.03), 1.0 + (i >> 1) * .08, 4.8, .035, .035, .01, i === 7 ? '#ffd166' : '#eee'); const m = new THREE.Mesh(b.geo(), new THREE.MeshBasicMaterial({ vertexColors: true })); m.material.color.setScalar(.75); K.suelto(-14.7, 4.2, m); }
    K.lamina(-14.82, 2.36, 4.2, .72, .2, Math.PI / 2, K.tex('ap_piso', 288, 80, g => { apRect(g, 0, 0, 288, 80, '#0d0b08'); apTexto(g, '▲  Á', 70, 42, 44, '#ffb347', 'monospace'); apTexto(g, 'ÁTICO · SOL', 192, 42, 26, '#ffb347', 'monospace', 160); }), { brilla: true });
    apFoco(C, -14.4, 3, 4.2, 2.5, '#ffd9a0', null, 3.5);
    // Bárbara: pantalla en la pared junto al ascensor
    K.c(-13.2, 1.15, 3.1, .5, .68, .05, APR.laton, false, 'metal'); K.lamina(-13.2, 1.49, 3.133, .44, .62, 0, K.tex('ap_barbara', 220, 310, g => { apRect(g, 0, 0, 220, 310, '#10141a'); for (let i = 5; i > 0; i--) { g.strokeStyle = `rgba(233,190,110,${.15 * (6 - i)})`; g.lineWidth = 3; g.beginPath(); g.arc(110, 112, 14 + i * 11, 0, 7); g.stroke(); } apDisco(g, 110, 112, 16, '#ffdc9a'); apTexto(g, 'BÁRBARA', 110, 210, 34, '#f0e2c4'); apTexto(g, 'mayordoma de la casa', 110, 242, 16, '#a99c82'); apTexto(g, '● a su servicio, a veces', 110, 282, 15, '#7fc49a', 'sans-serif'); }), { brilla: true });
    C.usa({ x: -13.2, z: 3.7, r: 1, rotulo: 'Hablar con Bárbara', run: () => apPanelBarbara(C) });
    // consola con orquídea bajo un gran lienzo
    const consola = (x, z, d, w) => { K.c(x, .78, z, w, .05, .34, APR.marmol, false, 'brillo'); for (const s of [-1, 1]) K.c(x + s * (w / 2 - .08), 0, z, .05, .78, .3, APR.laton, false, 'metal'); K.c(x, .06, z, w - .2, .03, .05, APR.laton, false, 'metal'); K.solido(x, z, w, .34, .9); };
    consola(-6.8, 5.14, -1, 1.5); apCuadro(C, -6.8, 1.95, 5.32, 2.0, 1.25, Math.PI, 0);
    const orquidea = (x, y, z) => { K.torno(x, y, z, [[.06, 0], [.11, .05], [.09, .17], [.1, .18]], APR.crema, 12, 'brillo'); for (const [dx, h] of [[-.04, .5], [.05, .4]]) { K.cil(x + dx, y + .16, z, .006, .006, h, '#4d6b35', 5); for (let i = 0; i < 4; i++) K.bola(x + dx + i * .035 * Math.sign(dx), y + .16 + h - i * .06, z, .035, .028, .02, i % 2 ? '#f4eef0' : '#d7a8c4', 6); } for (const s of [-1, 1]) K.bola(x + s * .09, y + .2, z, .09, .012, .035, '#3f5c2e', 6); };
    orquidea(-7.3, .83, 5.14); K.cil(-6.4, .83, 5.14, .14, .1, .05, APR.laton, 14, 'metal');
    apCuadro(C, -13.3, 1.9, 5.32, 1.1, 1.4, Math.PI, 1); apCuadro(C, .6, 1.9, 5.32, 1.9, 1.2, Math.PI, 2); apCuadro(C, -5, 1.95, 3.08, 1.6, 1.15, 0, 3); apCuadro(C, 13.9, 1.9, 5.32, 1.3, 1.5, Math.PI, 5);
    [[-6.8, 4.6, 0], [.6, 4.6, 2], [-5, 3.8, 3], [13.9, 4.6, 1]].forEach(([x, z, i]) => C.usa({ x, z, r: .9, rotulo: 'Mirar el cuadro', run: () => apBarbara(C, APR_FRASES[i], 5) }));
    // banco de cuero
    { const x = 7.6, z = 5.0; K.c(x, .34, z, 1.6, .12, .46, APR.cuero, false, 'ap_cuero'); for (const s of [-1, 1]) K.c(x + s * .68, 0, z, .06, .34, .4, APR.laton, false, 'metal'); K.solido(x, z, 1.6, .46, .46); C.usa({ x, z: 4.4, r: 1, rotulo: 'Sentarte en el banco', run: () => sentar(C, x - .3, z - .02, Math.PI, .46) }); apCuadro(C, x, 1.85, 5.32, 2.2, 1.1, Math.PI, 6); }
    // escultura que gira sobre pedestal de mármol
    { const x = -3.2 - 4.9, z = 3.42; K.c(x, 0, z, .5, .9, .5, APR.marmol, true, 'ap_marmol'); K.c(x, .9, z, .54, .03, .54, APR.laton, false, 'metal'); const g = new THREE.Group(), mt = M(std({ color: lin(APR.laton), metalness: .75, roughness: .22 }, 1));
      [[.3, .025, 0, 0], [.23, .022, 1.2, .5], [.16, .02, .5, 1.3]].forEach(([r, t, a, b]) => { const m = new THREE.Mesh(new THREE.TorusGeometry(r, t, 8, 36), mt); m.rotation.set(a, b, 0); g.add(m); }); g.add(new THREE.Mesh(new THREE.SphereGeometry(.07, 14, 10), mt)); g.position.set(x, 1.25, z + .02); C.apEscultura = K.suelto(x, z, g); C.apGiro = .4; apDown(C, x, 3.75, 2.5, '#fff0d8', 'ap_gal', 4.5);
      C.usa({ x, z: 4.1, r: .9, rotulo: 'Girar la escultura', run: () => { C.apGiro = 7; Snd.nota(660, .6, 'triangle', .06, 0, 990); apBarbara(C, 'Se llama «Órbita de un divorcio». El título es mío.'); } }); }
    // vitrina de trofeos
    { const x = 6.6, z = 3.3, w = 2.6; K.c(x, 0, z, w, .55, .42, APR.nogal, true, 'ap_nogal'); K.c(x, .55, z, w, .025, .44, APR.laton, false, 'metal'); K.c(x, 2.35, z, w, .08, .42, APR.nogal); K.c(x, 1.45, z, w - .06, .015, .38, '#dfeef2', false, 'ap_cristal'); K.c(x, .57, z + .2, w - .04, 1.78, .012, '#dfeef2', false, 'ap_cristal'); K.c(x, .57, z - .18, w, 1.78, .03, '#2a1b12');
      for (const s of [-1, 0, 1]) K.c(x + s * (w / 2 - .02), .57, z + .19, .025, 1.78, .025, APR.laton, false, 'metal'); apBrillo(C, null, x, 2.32, z, w - .2, .025, .06, '#fff2d0'); apFoco(C, x, 2.3, z + .35, 1.4, '#fff0d0', null, 2.6);
      const copa = (cx, y, s, col) => { K.c(cx, y, z, .16 * s, .05 * s, .16 * s, APR.marmol); K.torno(cx, y + .05 * s, z, [[.06 * s, 0], [.015 * s, .02 * s], [.015 * s, .09 * s], [.075 * s, .15 * s], [.09 * s, .25 * s], [.08 * s, .25 * s]], col, 12, 'metal'); };
      copa(5.75, .575, 1.35, APR.laton); copa(6.35, .575, 1.1, '#c9ced4'); copa(7.45, .575, 1.2, '#b06a3a'); copa(5.9, 1.465, 1, '#c9ced4'); copa(7.3, 1.465, 1.5, APR.laton);
      K.bola(6.85, .66, z, .09, .09, .09, '#d8dde2', 12, 'metal'); K.c(6.5, 1.465, z, .3, .02, .2, APR.cuero); K.cil(6.5, 1.485, z, .09, .09, .05, '#f0c24a', 12, 'metal');
      const t = canvasTex(512, 160, apVitrinaTex); C.apVitrina = t; K.lamina(x, 1.98, z - .15, 1.5, .47, 0, t);
      C.usa({ x, z: 4.0, r: 1.2, rotulo: 'Mirar los trofeos', run: () => apPanelTexto('Vitrina de la casa', `Misiones superadas: ${S.mission || 0}\nCarreras de taxi: ${S.jobs || 0}\nRécord: ${S.raceBest ? (+S.raceBest).toFixed(1) + ' s' : 'todavía sin marca'}\nBultos encontrados: ${(S.packages || []).length}\nCasas en propiedad: ${(S.casas || []).length} de 3\nNoches dormidas aquí: ${C.datos().noches || 0}\nEntrenamientos: ${C.datos().entrenos || 0}`) }); }
    // macetones con ficus junto a las puertas
    for (const x of [-9.0, 9.4]) { const z = 5.05; K.cil(x, 0, z, .2, .16, .5, APR.marmol, 14, 'brillo'); K.cil(x, .5, z, .19, .19, .02, '#2b1d10', 14); K.cil(x, .5, z, .022, .04, 1.45, '#5a4030', 6); for (let i = 0; i < 9; i++) { const a = i * 2.4; K.g(x + Math.cos(a) * .09, 1.1 + i * .11, z + Math.sin(a) * .07, .2, .018, .018, -a, '#5a4030'); } for (let i = 0; i < 110; i++) { const a = i * 2.4, r = .02 + (i % 7) * .033; K.g(x + Math.cos(a) * r, 1.15 + (i % 23) * .038, z + Math.sin(a) * r * .8, .13, .03, .07, -a, i % 3 ? '#35592f' : '#4f7c42'); } K.solido(x, z, .42, .42, 1); }
  },
  alEntrar(C) {
    if (C.apVitrina) { apVitrinaTex(C.apVitrina.image.getContext('2d')); C.apVitrina.needsUpdate = true; }
    const d = C.datos(), h = S.time; C.apFiesta = false; C.apSaluda = 1.6;
    C.apSaludo = d.salto ? 'Bienvenido. La próxima vez, si no le importa, baje también en ascensor.' : S.money < 1000 ? 'Bienvenido. He mirado sus cuentas. No diga nada, ya lo sé todo.' : h < 6 ? 'Qué horas. No preguntaré. Lo anotaré.' : d.visto ? 'Bienvenido a casa. Nada ha ardido en su ausencia.' : 'Soy Bárbara. Venía con la casa, como las humedades de otros.';
    d.visto = true; d.salto = false;
  },
  cada(dt, C) {
    if (C.apSaluda > 0 && (C.apSaluda -= dt) <= 0) apBarbara(C, C.apSaludo, 5);
    const x = P.x - C.ox; C.apAscensor.quiere = x < -13.3 && Math.abs(P.z - 4.2) < 1.1;
    C.apEscultura.rotation.y += dt * C.apGiro; C.apEscultura.rotation.x += dt * C.apGiro * .23; C.apGiro = Math.max(.4, C.apGiro - dt * 2.2);
  },
  alSalir(C) { if (P.y > 4) { C.datos().salto = true; apBarbara(C, '¡Por ahí no! …Bueno. Anotado.'); } if (C.hayFiesta && C.hayFiesta()) C.fiesta(false); C.apFiesta = false; },
});
