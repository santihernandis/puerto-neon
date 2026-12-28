/* La carbonería en marcha. Fases: 0 abandonada, 1 comprada y despejada, 2 la excavadora en piezas, 3 montada y 4 túnel abierto.
   Lo que usan las misiones: CARBO, ponCarbo, CARBO.traidas, subeExcavadora, bajaExcavadora, cavaCarbo y reiniciaCarbo. */
import { clamp } from '../../nucleo/utiles.js';
import { escucha, save, toast } from '../../nucleo/eventos.js';
import { P, S, T, cambia, mate } from '../../nucleo/estado.js';
import { camera, scene } from '../../motor/escena.js';
import { Batch, canvasTex, gfx } from '../../motor/gfx.js';
import { LS } from '../../motor/luz_sala.js';
import { makePerson } from '../../personajes/persona.js';
import { Snd } from '../../motor/audio.js';
import { HONDO_CA, LARGO_T, OX_CA, TZ_CA, capaDe, meteCA, sueloCA } from './plano.js';
import { materialesCarbo } from './mat.js';
import { cierraCA, fundeCA, grupoCA } from './piezas.js';
import { marcoHuecoCA, obraCA, taponCA } from './obra.js';
import { basculaCA, carboneraCA, carretillaCA, ciscoCA, montonCA, palaCA, sacoCA } from './carbon.js';
import { bombillaCA, calderaCA, charcoCA, salitreCA, telaranaCA, trastosCA, tuberiaCA } from './enseres.js';
import { dibujaPapelCA } from './papeles.js';
import { oficinaCA, tuboMuroCA } from './oficina.js';
import { calzosCA, escombroCA, limpioCA, obraCarboCA, vagonetaCA } from './fases.js';
import { PIVOTE_EX, excavadoraEX, rodarEX } from './excavadora.js';
import { poneBrazo, sientaNico, sueltaHidraulicaEX } from './maniobra.js';
import { ponTunel, tunelT } from './tunel.js';
import { efectosCA, limpiaEfectosCA, mueveEfectosCA, saltaCA } from './efectos.js';
import { contextoCA, pasoSorpresasCA, sorpresasCA } from './usos.js';
import { camaraCA, miniCA } from './vista.js';
import { puertaCarboCA } from './puerta.js';

const CARBO = {
  id: 'carboneria', ox: OX_CA, oz: 0, W: 28, D: 22, luzZ: [-6.5, 10.5], alto: 4, boxes: [], dancers: [], quietos: [], focos: [], def: { entrada: [5.4, 9.35, Math.PI] },
  sentado: false, temblor: 0, tolva: 0, hecha: null,
  get traidas() { return S.carboP || 0; },
  set traidas(n) { S.carboP = clamp(n | 0, 0, 3); if (CARBO.hecha) ponFase(); },
};
const faseCA = () => S.carbo || 0;
// lo excavado (metros) y la última vez que se dio gas
const CAVA = { d: 0, t: -9, fuerza: 0, fase: 0, golpe: 0, y: .45, x: 2.13, giro: 0, giroT: 0, rodado: 0, pantalla: 0, fin: false, traza: [] };
CARBO.excavado = () => CAVA.d;
// dónde está el centro de la máquina (x de la planta): pegada al frente mientras cava; en la fase 4, apartada
CARBO.maquina = () => faseCA() >= 4 ? -.6 : -7 - CAVA.d + 2.4;
CARBO.piso = (x, z) => sueloCA(x - OX_CA, z);
CARBO.paso = o => meteCA(o, CAVA.d);
CARBO.pisable = (x, z) => meteCA({ x, z }, CAVA.d);
CARBO.tapa = (a, b) => Math.abs(sueloCA(a.x - OX_CA, a.z) - sueloCA(b.x - OX_CA, b.z)) > 1.5;
CARBO.tapaLuz = (a, b) => (a.x - OX_CA < -7) !== (b.x - OX_CA < -7) && Math.abs((a.x - OX_CA < -7 ? b.z : a.z) - TZ_CA) > 1.3;
CARBO.donde = () => P.x - OX_CA < -7 ? ' · El túnel' : P.z > 5 ? ' · Escalera' : ' · Sótano';
CARBO.contexto = () => contextoCA(CARBO);
CARBO.camara = () => camaraCA(CARBO);
CARBO.mini = (g, proj) => miniCA(CARBO, g, proj);
CARBO.sube = () => subeExcavadora();
CARBO.baja = () => bajaExcavadora();

function preparaCarbo(sc) {
  CARBO.g = new THREE.Group(); CARBO.g.position.set(OX_CA, 0, 0); CARBO.g.visible = false; CARBO.g.userData.local = true; sc.add(CARBO.g);
  return CARBO;
}
/* ---------- la obra ---------- */
function levantaCarbo() {
  if (CARBO.hecha) return;
  const mats = materialesCarbo(), g = CARBO.g, grupo = id => grupoCA(id, g), O = {};
  for (const id of ['base', 'sucio', 'limpio', 'obra', 'piezas', 'tapon', 'hueco']) O[id] = grupo(id);
  const B = O.base, K = B.K;
  K.hojas('ca_pap', 4, 2, 256, 256, dibujaPapelCA);
  obraCA(B); oficinaCA(B); tuboMuroCA(B); calderaCA(B, .4, -5.2);
  tuberiaCA(B, [[-6.9, HONDO_CA + 2.0, -5.85], [-2, HONDO_CA + 2.0, -5.85], [-2, HONDO_CA + 1.75, -5.85], [-.45, HONDO_CA + 1.75, -5.2]], .055, '#7b4a32');
  tuberiaCA(B, [[6.85, HONDO_CA + 1.9, 4.85], [2.2, HONDO_CA + 1.9, 4.85], [2.2, HONDO_CA + .1, 4.85]], .045, '#5a6260');
  tuberiaCA(B, [[-6.9, HONDO_CA + 2.14, 4.8], [-6.9, HONDO_CA + 2.14, .2], [-6.9, HONDO_CA + .3, .2]], .035, '#6a5a50');
  trastosCA(B); basculaCA(B, .6, 4.15);
  carboneraCA(B, -5.55, -2.25, 2.55, 2.3, 'HULLA');
  salitreCA(B, 'z', -6, -6.8, 3, 1, 3); salitreCA(B, 'z', 5, -7, 4.4, -1, 9); salitreCA(B, 'x', -7, -.4, 4.8, 1, 17);
  charcoCA(B, 1.7, -4.6, .55, 4); charcoCA(B, -6.2, 1.9, .4, 11);
  bombillaCA(B, -.6, 2.6, 2.3, 7);
  // abandonada: carbón por todas partes, sacos tirados, telarañas
  const Z = O.sucio;
  montonCA(Z, -3.9, 3.85, 1.55, 1.05, 1.15, 420, 3); montonCA(Z, -6.1, -.35, .75, .8, .75, 170, 7); montonCA(Z, -5.6, -5.2, 1.3, .7, .6, 150, 13); montonCA(Z, 2.4, -5.35, .7, .55, .45, 80, 19);
  ciscoCA(Z, -2.5, 2, 3.5, 2.2, 260, 5); ciscoCA(Z, -3, -3.4, 3.2, 1.6, 150, 6); ciscoCA(Z, 3, 2.5, 2.5, 2, 80, 8);
  sacoCA(Z, -1.55, HONDO_CA, 3.9, .5, true); sacoCA(Z, 2.3, HONDO_CA, 4.3, .2, false); sacoCA(Z, 2.85, HONDO_CA, 4.2, -.4, false); sacoCA(Z, 2.55, HONDO_CA, 3.75, 1.1, true); Z.K.solido(2.5, 4.15, 1.0, .9, .7); Z.K.solido(-1.55, 3.9, .7, .45, .35);
  carretillaCA(Z, -1.7, -1.9, .35, true); palaCA(Z, -2.5, 3.5, 2.6, -.5); palaCA(Z, 1.9, 4.75, 0, .25);
  for (const [o, u, v, s] of [[[-7, HONDO_CA + 2.15, -6], [1.3, 0, 0], [0, -1.0, 0], 1], [[7, HONDO_CA + 2.15, 5], [-1.2, 0, 0], [0, -.9, 0], 2], [[-7, HONDO_CA + 2.15, 5], [0, -.2, -1.1], [1.0, -.5, 0], 3], [[1.5, HONDO_CA + 1.9, -.9], [-.9, .2, 0], [0, -.9, 0], 4], [[3.2, HONDO_CA + 2.15, -6], [-1.0, 0, 0], [0, -.8, .0], 5]]) telaranaCA(Z, o, u, v, s);
  bombillaCA(Z, -3.4, -3.0, 2.5, 4.5); bombillaCA(Z, 2.2, -3.2, 2.45, 3);
  // despejada: el carbón recogido en la carbonera, los sacos apilados, más luz y la mesa de planos
  const R = O.limpio;
  montonCA(R, -3.9, 3.75, 1.35, .85, .75, 130, 23);
  ciscoCA(R, -3.6, 2.3, 1.6, .2, 24, 25);
  for (let j = 0; j < 3; j++) for (let i = 0; i < 3 - j; i++) sacoCA(R, -6.45, HONDO_CA + j * .2, .35 + i * .5 + j * .25, .08 * i, true, ['#6f5d40', '#655438', '#7a6747'][(i + j) % 3]); R.K.solido(-6.45, .85, .75, 1.55, .65);
  carretillaCA(R, -1.75, 3.55, -.25, false); palaCA(R, 1.9, 4.75, 0, .25); palaCA(R, 2.25, 4.75, .1, .25);
  bombillaCA(R, -3.7, .9, 2.25, 6.5); bombillaCA(R, -3.6, -3.4, 2.55, 7); bombillaCA(R, 1.6, -3.1, 2.5, 6.5); bombillaCA(R, 3.2, 1.6, 2.3, 6);
  limpioCA(R);
  obraCarboCA(O.obra); calzosCA(O.piezas); taponCA(O.tapon); marcoHuecoCA(O.hueco);
  for (const q of Object.values(O)) cierraCA(q);
  O.base.focos.push({ x: -3.9, y: HONDO_CA + 2.05, z: 4.55, c: '#e8f2ff', i: 11, dia: true, al: 6 }, { x: 5.4, y: 2.2, z: 9.9, c: '#e8f2ff', i: 4, dia: true, al: 5 }, { x: 5.4, y: 1.3, z: 7.4, c: '#ffc27a', i: 3.2, al: 5 });
  // la tolva: la claridad de la calle y el haz con su polvo
  const cielo = new THREE.Mesh(new THREE.PlaneGeometry(1.16, .7), new THREE.MeshBasicMaterial({ color: 0xcfe0ee, toneMapped: false })); cielo.position.set(-3.9, HONDO_CA + 1.72, 4.945); cielo.rotation.y = Math.PI; g.add(cielo);
  const luzHaz = canvasTex(64, 128, (c, w, h) => {
    c.fillStyle = '#000'; c.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x++) { const d = c.createLinearGradient(0, 0, 0, h), k = Math.round(255 * Math.pow(Math.sin(Math.PI * (x + .5) / w), 2.2)); d.addColorStop(0, `rgb(${k},${k},${k})`); d.addColorStop(1, '#000'); c.fillStyle = d; c.fillRect(x, 0, 1, h); }
  });
  const haz = new THREE.Group(), mHaz = new THREE.MeshBasicMaterial({ map: luzHaz, color: 0xdcecff, transparent: true, opacity: .1, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  for (const gi of [0, Math.PI / 2]) { const q = new THREE.PlaneGeometry(1.15, 2.1); q.rotateY(gi); haz.add(new THREE.Mesh(q, mHaz)); }
  haz.position.set(-3.9, HONDO_CA + .95, 4.15); haz.rotation.x = -.85; haz.material = mHaz; if (!gfx.low) g.add(haz);
  const excav = excavadoraEX(mats), tunel = tunelT(mats), fx = efectosCA(g), sorpresas = sorpresasCA(mats, Batch), escombro = escombroCA(mats, Batch), vagon = vagonetaCA(g, mats, Batch, -4.3, true);
  g.add(excav.g, tunel.g, sorpresas.g, escombro);
  const nico = makePerson('#3b4658', '#23262e', '#2b1b12'); nico.visible = false; excav.torreta.add(nico);
  // sismógrafo portátil sobre un cajón: la traza del temblor
  const lienzo = canvasTex(256, 128, c => { c.fillStyle = '#08140c'; c.fillRect(0, 0, 256, 128); });
  const sismo = new THREE.Group(), M = new Batch(); M.box(0, .3, 0, .5, .6, .4, '#6b5135').box(0, .76, 0, .46, .32, .2, '#3c4a40').box(0, .945, 0, .2, .03, .04, '#222');
  sismo.add(M.mesh(mats.ca_liso, false, false)); const pant = new THREE.Mesh(new THREE.PlaneGeometry(.38, .22), new THREE.MeshBasicMaterial({ map: lienzo, toneMapped: false })); pant.position.set(0, .77, .103); sismo.add(pant); sismo.position.set(-5.9, HONDO_CA, -.95); sismo.rotation.y = .35; g.add(sismo);
  CARBO.hecha = { O, mallas: [], clave: '', cielo, haz, excav, tunel, fx, sorpresas, escombro, vagon, nico, sismo, lienzo };
  ponFase();
}
// enseña lo que toca en cada fase y rehace obstáculos y luces
function ponFase() {
  const h = CARBO.hecha, f = faseCA(), X = h.excav, n = CARBO.traidas; if (!h) return;
  const si = { base: true, sucio: f === 0, limpio: f >= 1, obra: f >= 2, piezas: f === 2, tapon: f < 3, hueco: true };
  CARBO.boxes.length = 0; const focos = [];
  const vistos = [];
  for (const id in h.O) { const G = h.O[id]; G.g.visible = si[id]; if (si[id]) { vistos.push(G); CARBO.boxes.push(...G.cajas); focos.push(...G.focos); } }
  const clave = vistos.map(G => G.id).join(); if (clave !== h.clave) { h.clave = clave; fundeCA(vistos, CARBO.g, h.mallas); }
  const caja = (x0, x1, z0, z1, alto) => CARBO.boxes.push({ x0: OX_CA + x0, x1: OX_CA + x1, z0, z1, h: alto });
  // la máquina: en piezas sobre sus calzos o montada en su carril
  X.g.visible = f >= 3 || f === 2 && n > 0;
  if (f === 2) {
    X.g.position.set(0, 0, 0); X.g.rotation.y = 0; X.g.add(X.B.pluma);
    X.B.pluma.visible = n >= 1; X.torreta.visible = n >= 2; X.O.g.visible = n >= 3; sueltaHidraulicaEX(X);
    X.B.pluma.position.set(-.65, HONDO_CA + .5, -3.3); X.B.pluma.rotation.set(0, 0, 0); X.B.bal.rotation.z = -.14; X.B.cab.rotation.z = .14; X.B.fresa.rotation.z = 0;
    X.torreta.position.set(-4.1, HONDO_CA + .14 - .53, -3.3); X.torreta.rotation.y = 0;
    X.O.g.position.set(2.8, HONDO_CA + .08, 2.4); rodarEX(X.O, 0);
    if (n >= 1) caja(-.8, 2.1, -3.75, -2.9, .9); if (n >= 2) caja(-5.1, -3.3, -4.0, -2.65, 1.8); if (n >= 3) caja(1.8, 3.8, 1.7, 3.1, .5);
  } else if (f >= 3) {
    X.torreta.add(X.B.pluma); X.B.pluma.position.set(...PIVOTE_EX); X.B.pluma.visible = X.torreta.visible = X.O.g.visible = true;
    X.O.g.position.set(0, 0, 0); X.torreta.position.set(0, 0, 0); X.g.rotation.y = Math.PI;
    if (f >= 4) { CAVA.x = 1.75; CAVA.y = .34; CAVA.giroT = 0; }
    muevaMaquina(0);
  }
  if (f >= 3) focos.push({ x: -8.6, y: HONDO_CA + 1.95, z: TZ_CA + .7, c: '#ffd79a', i: 4.5, al: 4.5 }, { x: -11.4, y: HONDO_CA + 1.95, z: TZ_CA - .6, c: '#ffd79a', i: 4.5, al: 4.5 });
  if (f >= 4) focos.push({ x: -12.5, y: HONDO_CA + 2.0, z: TZ_CA, c: '#ffdf9a', i: 7, al: 4 });
  h.tunel.g.visible = f >= 3; h.fx.g.visible = f >= 3; h.escombro.visible = f >= 3; h.vagon.visible = f >= 3; h.sismo.visible = f >= 3;
  if (f >= 3) { ponTunel(h.tunel, CAVA.d, null); h.vagon.position.x = f >= 4 ? -5.2 : -.9 - Math.min(0, 0); if (f === 3) { h.vagon.position.x = Math.max(CARBO.maquina() + 2.2, -1.2); } caja(h.vagon.position.x - .65, h.vagon.position.x + .65, TZ_CA - .45, TZ_CA + .45, .8); }
  if (f >= 3) caja(-6.2, -5.6, -1.2, -.7, .9);
  if (f >= 3) { const k = .45 + CAVA.d / LARGO_T * .75; h.escombro.scale.set(k, k, k); caja(.1 - k, .1 + k, -5.4 - k * .45, -5.4 + k * .45, .5 * k); }
  CARBO.cajasFijas = CARBO.boxes.length; cajaMaquina();
  CARBO.focos = focos; if (CARBO.luz) { for (const k of ['a', 'b', 'c']) CARBO.luz[k].dispose(); CARBO.luz = null; }
  puertaCarboCA();
}
// el obstáculo de la máquina se mueve con ella
function cajaMaquina() {
  CARBO.boxes.length = CARBO.cajasFijas; if (faseCA() < 3) return;
  const c = CARBO.maquina(); CARBO.boxes.push({ x0: OX_CA + c - 1.15, x1: OX_CA + c + 1.15, z0: TZ_CA - .68, z1: TZ_CA + .68, h: 1.6 });
}
function muevaMaquina(dt) {
  const h = CARBO.hecha, X = h.excav, c = CARBO.maquina(), x0 = X.g.position.x - OX_CA;
  X.g.position.set(c, HONDO_CA, TZ_CA); CAVA.rodado += Math.abs(c - x0) < 1 ? x0 - c : 0; rodarEX(X.O, CAVA.rodado);
  const activo = dt > 0 && T - CAVA.t < .25, palancas = activo ? [[Math.sin(T * 2.3) * .22 + .12, Math.sin(T * 1.7) * .12], [Math.sin(T * 1.9 + 2) * .2 + .08, Math.sin(T * 2.9) * .14]] : [[0, 0], [0, 0]];
  X.torreta.rotation.y = faseCA() >= 4 ? 0 : CAVA.giroT;
  poneBrazo(X, CAVA.x, CAVA.y, CAVA.giro, palancas);
  if (h.nico.visible) sientaNico(h.nico, palancas, activo ? CARBO.temblor / 50 : 0);
}
/* ---------- lo que usan las misiones ---------- */
function ponCarbo(f) {
  const antes = faseCA(); S.carbo = clamp(f | 0, 0, 4);
  if (S.carbo < 3) { CAVA.d = 0; CAVA.x = 2.13; CAVA.y = .45; CAVA.giroT = 0; CAVA.fin = false; CARBO.temblor = 0; if (CARBO.sentado) bajaExcavadora(); }
  if (S.carbo >= 4) { CAVA.d = LARGO_T; CAVA.fin = true; CARBO.temblor = 0; }
  if (S.carbo === 3 && antes === 4) reiniciaCarbo();
  if (S.carbo >= 2 && !S.carboP && f > 2) S.carboP = 3;
  save(); puertaCarboCA(); if (CARBO.hecha) ponFase();
}
function subeExcavadora() {
  if (CARBO.sentado) return true; if (faseCA() !== 3 || P.inside !== CARBO) return false;
  levantaCarbo(); CARBO.sentado = true; CARBO.hecha.nico.visible = true;
  CARBO.yo = !S.hero;      // si jugáis con Vera, ella se queda mirando y Nico se sienta igual
  CARBO.antes = { x: P.x, z: P.z }; P.vx = P.vz = 0; P.speed = 0; cambia.camYaw(-Math.PI / 2); cambia.camPitch(.3);
  muevaMaquina(0); Snd.metro('puertas'); return true;
}
function bajaExcavadora() {
  if (!CARBO.sentado) return false;
  CARBO.sentado = false; CARBO.hecha.nico.visible = false;
  if (P.inside === CARBO) {
    const c = CARBO.maquina(); if (c < -2.6) { P.x = OX_CA + c + 1.65; P.z = TZ_CA; } else { P.x = OX_CA + c; P.z = TZ_CA - 1.35; }
    P.mx = undefined; P.sit = false; if (P.mesh) P.mesh.visible = true; CARBO.paso(P);
  }
  return true;
}
// fuerza de 0 a 1: por debajo del freno de cada capa no avanza; cuanto más se aprieta, más tiembla
function cavaCarbo(dt, fuerza) {
  const f = clamp(+fuerza || 0, 0, 1);
  if (faseCA() < 3 || !CARBO.hecha) return { avance: CAVA.d / LARGO_T, capa: capaDe(CAVA.d).id, temblor: Math.round(CARBO.temblor) };
  const c = capaDe(CAVA.d), capa = c.id;
  if (faseCA() === 3) {
    const sigue = CAVA.d < LARGO_T && f > 0;
    if (sigue) { CAVA.t = T; CAVA.fuerza = f; }
    const meta = sigue ? clamp(100 * f * f * c.tiembla * (.96 + .08 * Math.sin(CAVA.fase * 7.3)), 0, 100) : 0;
    CARBO.temblor += (meta - CARBO.temblor) * Math.min(1, dt * 2.6);
    if (sigue) {
      CAVA.fase += dt * (1 + f);
      // los tambores barren el frente de abajo arriba mientras la torreta va de lado a lado
      CAVA.y = 1.05 - .68 * Math.cos(CAVA.fase * 1.15); CAVA.giroT = .12 * Math.sin(CAVA.fase * .62); CAVA.x = 2.13 + Math.sin(T * 9) * .008 * f; CAVA.giro += dt * (4 + f * 12);
      if (f > c.freno) { CAVA.d = Math.min(LARGO_T, CAVA.d + (f - c.freno) * c.ritmo * dt); }
      cajaMaquina(); luzEscombro();
      if (CAVA.d >= LARGO_T && !CAVA.fin) { CAVA.fin = true; CARBO.temblor = Math.max(CARBO.temblor, 30); CARBO.hecha.sorpresas.oye = 0; Snd.crash(.6); toast('¡El muro cede! Arriba se ve la Bóveda Cero.', 4.5); }
    }
  }
  return { avance: CAVA.d / LARGO_T, capa: capaDe(CAVA.d).id, temblor: Math.round(CARBO.temblor) };
}
function luzEscombro() { const k = .45 + CAVA.d / LARGO_T * .75; CARBO.hecha.escombro.scale.set(k, k, k); }
function reiniciaCarbo() {
  CAVA.d = 0; CAVA.t = -9; CAVA.x = 2.13; CAVA.y = .45; CAVA.giro = 0; CAVA.giroT = 0; CAVA.fin = false; CAVA.fase = 0; CARBO.temblor = 0; CAVA.traza.length = 0; LS.corte = 1;
  if (faseCA() === 4) { S.carbo = 3; save(); }
  if (CARBO.hecha) { CARBO.hecha.tunel.d = -1; CARBO.hecha.tunel.frente.userData.mella.fill(0); limpiaEfectosCA(CARBO.hecha.fx); ponFase(); }
}
/* ---------- cada fotograma ---------- */
const CALLE_CA = [];
function calleCA(si) {
  if (si) { for (const o of CALLE_CA) o.visible = true; CALLE_CA.length = 0; }
  else for (const o of scene.children) if (o.isInstancedMesh && o.visible && o.material.type !== 'MeshBasicMaterial') { o.visible = false; CALLE_CA.push(o); }
}
CARBO.alEntrar = () => {
  levantaCarbo(); calleCA(false); CARBO.g.visible = CARBO.vivo = true; CARBO.sentado = false; CARBO.hecha.nico.visible = false;
  P.mx = undefined; cambia.camPitch(.24); ponFase();
};
function apaga() {
  calleCA(true); CARBO.vivo = false; CARBO.g.visible = false; CARBO.sentado = false; if (CARBO.hecha) CARBO.hecha.nico.visible = false;
  CARBO.temblor = 0; LS.corte = 1; P.mx = undefined; P.sit = false;
  if (camera.near !== .5) { camera.near = .5; camera.updateProjectionMatrix(); }
}
function pantalla(h) {
  const c = h.lienzo.image.getContext('2d'), w = 256; CAVA.traza.push((Math.random() - .5) * CARBO.temblor * .9); if (CAVA.traza.length > 62) CAVA.traza.shift();
  c.fillStyle = '#08140c'; c.fillRect(0, 0, w, 128); c.strokeStyle = '#1d4a2a'; c.lineWidth = 1; for (let x = 0; x < w; x += 32) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 128); c.stroke(); }
  c.strokeStyle = CARBO.temblor > 75 ? '#ff5a44' : '#7dff9a'; c.lineWidth = 2; c.beginPath(); CAVA.traza.forEach((v, i) => c.lineTo(i * 4.2, 74 + v * .8)); c.stroke();
  c.fillStyle = c.strokeStyle; c.font = '700 20px monospace'; c.fillText('SISMO ' + Math.round(CARBO.temblor) + ' %', 10, 24); h.lienzo.needsUpdate = true;
}
function pasoCarbo(dt) {
  puertaCarboCA();
  if (P.inside !== CARBO) { if (CARBO.vivo) apaga(); return; }
  const h = CARBO.hecha, f = faseCA(), activo = f === 3 && T - CAVA.t < .25;
  if (!activo) CARBO.temblor *= Math.max(0, 1 - dt * 3);
  const dia = clamp(1 - Math.abs(S.time - 14) / 7.5, 0, 1); h.cielo.material.color.setRGB(.05 + .8 * dia, .07 + .83 * dia, .13 + .8 * dia); h.haz.material.opacity = .13 * dia;
  CARBO.tolva = Math.max(0, CARBO.tolva - dt);
  if (CARBO.tolva > 0) { h.fx.g.visible = true; saltaCA(h.fx, -3.9, 1.3 - CARBO.tolva * .2, 4.3, 'ladrillo', .5, dt); h.fx.terrones.instanceColor.needsUpdate = true; }
  const k = CARBO.temblor / 100;
  // las lámparas parpadean con los golpes
  LS.corte = 1 - k * (.1 + .22 * Math.max(0, Math.sin(T * 23) * Math.sin(T * 7.7)));
  if (f >= 3) {
    muevaMaquina(dt);
    const zf = TZ_CA + .1 - Math.sin(h.excav.torreta.rotation.y) * -2.1;
    ponTunel(h.tunel, CAVA.d, activo && CAVA.d < LARGO_T ? { z: zf - TZ_CA, y: CAVA.y, dt } : null);
    if (activo && CAVA.d < LARGO_T) {
      saltaCA(h.fx, -7 - CAVA.d + .08, CAVA.y, zf, capaDe(CAVA.d).id, .25 + CAVA.fuerza, dt);
      if ((CAVA.golpe -= dt) <= 0) { CAVA.golpe = .13; const id = capaDe(CAVA.d).id; Snd.soplo(.16, .07 + CAVA.fuerza * .12, id === 'tierra' ? 320 : id === 'ladrillo' ? 900 : 2400); if (id === 'hormigon' && Math.random() < .25) Snd.punch(); }
    }
    if ((CAVA.pantalla -= dt) <= 0) { CAVA.pantalla = .1; pantalla(h); }
  }
  mueveEfectosCA(h.fx, dt); pasoSorpresasCA(h.sorpresas, dt);
  if (CARBO.sentado) {
    P.vx = P.vz = 0; P.speed = 0; P.mx = undefined; P.a = -Math.PI / 2;
    if (!CARBO.yo && mate.mesh) mate.mesh.visible = false;      // jugando con Vera, el compañero es Nico y ya está a los mandos
    if (CARBO.yo) { P.x = OX_CA + CARBO.maquina(); P.z = TZ_CA; if (P.mesh) P.mesh.visible = false; } else if (CARBO.antes) { P.x = CARBO.antes.x; P.z = CARBO.antes.z; }
  }
}
escucha('vida', pasoCarbo);

export { CARBO, bajaExcavadora, cavaCarbo, ponCarbo, preparaCarbo, reiniciaCarbo };
