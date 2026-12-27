/* Sótano, lo que pasa: rondas, apagón, megafonía, vapor, escondites, cajas que se fuerzan, armarios que corren y otras sorpresas. */
import { $, clamp, dist } from '../../nucleo/utiles.js';
import { crime, save, toast } from '../../nucleo/eventos.js';
import { P, S, T, peds } from '../../nucleo/estado.js';
import { lin } from '../../motor/gfx.js';
import { Snd } from '../../motor/audio.js';
import { back, closePanel, openPanel } from '../../motor/paneles.js';
import { bubble } from '../../personajes/gestos.js';
import { OX_B, alturaB, salaDe } from '../banco_plano.js';
import { OB } from '../banco_obra.js';
import { BK } from '../banco.js';
import { SOT, SOT_SALAS } from './sotano_piezas.js';
import { CAJAS_B } from './sotano_cajas.js';
const SOT_AZUL = ['#26303c', '#1a1f27'];
const SOT_GENTE = [
  // dos juegan a las cartas de espaldas al paso; el tercero va de los rayos X a las puertas
  { q: 'guardia', id: 'sotCartas1', ropa: SOT_AZUL, look: { v: 3 }, chaleco: 1, r: [[11.35, -38.7, 1.57, 'banco', 38], [6.6, -39.2, 0, 'jarras', 7]] },
  { q: 'guardia', id: 'sotCartas2', ropa: SOT_AZUL, look: { v: 6 }, chaleco: 1, r: [[12.4, -37.65, 3.14, 'banco', 55], [-3.4, -40.6, 3.14, 'relajado', 10]] },
  { q: 'guardia', id: 'sotPuerta', ropa: SOT_AZUL, look: { v: 1 }, chaleco: 1, r: [[5.5, -36.1, 0, 'cruzados', 12], [1.2, -40.7, 3.14, 'relajado', 11], [1.2, -32.9, 1.57, 'relajado', 4], [7, -32.9, 1.57, 'jarras', 9], [7.9, -35.4, -1.57, 'relajado', 2]] },
  { q: 'guardia', id: 'sotRecuento', ropa: SOT_AZUL, look: { v: 8 }, chaleco: 1, r: [[24, -34.4, -2.4, 'cruzados', 12], [19.4, -34.6, 1.8, 'jarras', 8], [19.3, -39.6, 3.14, 'relajado', 11], [24, -39.6, 1.57, 'relajado', 7]] },
  { q: 'empleado', id: 'sotCuenta1', ropa: ['#dfe6e2', '#2c3a44'], look: { v: 2 }, r: [[21.3, -37.45, 0, 'banco', 1e9]] },
  { q: 'empleado', id: 'sotCuenta2', ropa: ['#cfe0ea', '#3a332c'], look: { v: 5 }, r: [[20.5, -31.65, 3.14, 'banco', 34], [19.6, -31.5, 3.14, 'relajado', 8]] },
  { q: 'empleado', id: 'sotCuenta3', ropa: ['#e6ddc8', '#2c2d31'], look: { v: 9 }, r: [[22.3, -31.65, 3.14, 'banco', 1e9]] },
  // la ronda: oeste, este y centro, cada uno a su paso
  { q: 'guardia', id: 'sotRonda1', ropa: SOT_AZUL, look: { v: 4 }, chaleco: 1, r: [[-.7, -44.1, -1.57, 'relajado', 8], [-.8, -48.3, 1.57, 'jarras', 5], [-1.6, -53.8, 3.14, 'relajado', 11], [-4.5, -50.7, -1.57, 'cruzados', 7]] },
  { q: 'guardia', id: 'sotRonda2', ropa: SOT_AZUL, look: { v: 7 }, chaleco: 1, r: [[14.2, -47.2, 1.57, 'cruzados', 10], [10.6, -46.9, 0, 'relajado', 6], [10.8, -51, 3.14, 'jarras', 7], [14.4, -50.7, 0, 'relajado', 9]] },
  { q: 'guardia', id: 'sotRonda3', ropa: SOT_AZUL, look: { v: 10 }, chaleco: 1, r: [[5, -44.7, 0, 'cruzados', 11], [3.6, -48, -1.2, 'relajado', 5], [5.4, -54.1, 3.14, 'jarras', 10], [6.9, -49.8, 1.2, 'relajado', 6]] },
  // antesala: el del puesto se levanta a mirar los relojes de presión; el otro pasea por el fondo
  { q: 'guardia', id: 'antesala', ropa: SOT_AZUL, look: { v: 0 }, chaleco: 1, r: [[12, -80, -1.57, 'cruzados', 24], [14.7, -83.8, 1.57, 'relajado', 15]] },
  { q: 'guardia', id: 'sotAntesala2', ropa: SOT_AZUL, look: { v: 11 }, chaleco: 1, r: [[-1.6, -75.9, -1.57, 'relajado', 9], [-1.6, -84.4, 3.14, 'jarras', 12], [-4.4, -81.6, -1.57, 'relajado', 8]] },
];
const SOT_BOTIN = {
  sotMesa: [22, -36.5, 'Coger fajos de la mesa', 350, 700, 'Muestras sin valor…\ny, debajo, dinero del que sí vale'],
  sotPale: [27, -38.9, 'Abrir el palé', 700, 1300, 'Un ladrillo de billetes bajo el brazo.\nPesa más que la conciencia'],
  sotSaca: [17.7, -30.6, 'Rebuscar en las sacas', 150, 420, 'Entre las muestras había una saca de verdad'],
};
const sotSolos = () => peds.filter(p => p.room === BK && p.agente && p.z < -29 && !p.down);
// manda a un vigilante a otro sitio un rato y luego vuelve a lo suyo
function sotOrden(p, r, seg, dice) { if (!p || p.ido && !p.sotIdo || p.down) return false; if (!p.sotF) p.sotF = p.f; p.f = Object.assign({}, p.sotF, { r }); p.i = 0; p.t = r[0][4]; p.sotT = T + seg; p.att = 0; if (dice) bubble(p, dice); return true; }
const sotDe = id => peds.find(p => p.room === BK && p.agente && p.f.id === id);
/* ---------- apagón: se oscurece el mapa de luz del sótano y quedan las lámparas de emergencia ---------- */
function sotOscuro(k) {
  const L = BK.luz; if (!L) return; let O = SOT.mapa;
  if (!O || O.L !== L) { O = SOT.mapa = { L, a: L.da.slice(), q: [] }; const paso = L.W / L.nx; for (let j = 0; j < L.nz; j++) { const z = L.z0 + (j + .5) * paso; if (z > -28.8) break; for (let i = 0; i < L.nx; i++) { const x = L.x0 + (i + .5) * paso - OX_B, s = salaDe(x, z); if (!s || !SOT_SALAS.includes(s.id)) continue; let e = 0; for (const [a, b] of SOT.emerg) { const d = (a - x) ** 2 + (b - z) ** 2; if (d < 20) e += Math.exp(-d / 5); } O.q.push((j * L.nx + i) * 4, Math.min(1, e)); } } }
  const f = Math.sqrt(k); for (let n = 0; n < O.q.length; n += 2) { const q = O.q[n], e = O.q[n + 1] * (1 - k); L.da[q] = Math.max(O.a[q] * f, e * 26); L.da[q + 1] = Math.max(O.a[q + 1] * f, e * 98); L.da[q + 2] = Math.max(O.a[q + 2] * Math.min(1, f * 1.3), e * 62); } L.a.needsUpdate = true; SOT.mat.color.setScalar(.03 + .97 * k); SOT.haz.color.setScalar(Math.max(0, k * 1.1 - .1)); SOT.fase = k;
}
function sotCamaras(on) { for (const c of OB.camaras || []) if (SOT_SALAS.includes(c.sala)) { if (c.al0 === undefined) c.al0 = c.al; c.al = on ? c.al0 : 0; c.v.scale.setScalar(on ? 1 : .0001); c.luz.visible = on; } }
function sotApaga() {
  if (T < SOT.apagon || T < SOT.fusible) return toast('El cuadro quema.\nHabrá que esperar a que se enfríe'); SOT.apagon = T + 60; SOT.fusible = T + 150; BK.oscuro = SOT.apagon; P.recoge = .5; Snd.crash(.3); toast('A oscuras: ni luces ni cámaras en el sótano.\nAlguien vendrá a mirar. No te quedes aquí', 4);
  const p = sotSolos().filter(q => /sotCartas|sotPuerta/.test(q.f.id)).sort((a, b) => dist(a, P) - dist(b, P)).pop(); SOT.electricista = p && sotOrden(p, [[-14.9, -48.3, 3.14, 'registra', 7]], 75, '¡Los plomos! Voy yo, que he perdido.') ? p : null; const o = sotDe('sotRonda3'); if (o) setTimeout(() => o.room === BK && bubble(o, '¿Hola? ¿Quién ha apagado?'), 1500);
}
function sotEnciende(quien) { SOT.apagon = 0; BK.oscuro = 0; SOT.electricista = null; Snd.metro('pago'); if (quien) bubble(quien, 'Hala. Luz. ¿Quién deja esto así?'); }
/* ---------- megafonía, chocolatinas y ruidos ---------- */
function sotMegafono() {
  const manda = (t, ids, r, d) => () => { closePanel(); SOT.mega = T + 120; Snd.metro('aviso'); toast('«' + t + '»', 3.5); ids.forEach((id, i) => { const p = sotDe(id); if (p && !p.sotF) sotOrden(p, [r[i % r.length]], 42, i ? '' : d); }); };
  openPanel('Megafonía del sótano', 'Un micrófono, un botón rojo\ny un montón de gente con ganas de creérselo.', [{ t: '«Hay bizcocho en el cuerpo de guardia»', main: true, f: manda('Atención: hay bizcocho en el cuerpo de guardia', ['sotRonda1', 'sotRonda2', 'sotRonda3'], [[-1.4, -40.4, 3.14, 'habla', 24], [-3.2, -40.4, 2.6, 'relajado', 24], [-.2, -39.4, 3.6, 'habla', 24]], '¿Bizcocho? ¡Voy!') }, { t: '«Han dejado abierta la sala de recuento»', f: manda('Se ruega cierren la sala de recuento, que hay corriente', ['sotPuerta', 'sotCartas1'], [[18.2, -35, 1.57, 'jarras', 22], [18.4, -37.2, 1.57, 'relajado', 22]], '¿Corriente de qué?') }, { t: '«Probando, probando…»', f: () => { closePanel(); Snd.metro('aviso'); toast('«Probando, probando…»\nAlguien, a lo lejos: «Se te oye fatal, Porras»'); } }, back('Soltar el botón')]);
}
function sotRuido(x, z, alcance, texto) { const p = sotSolos().filter(q => !q.sotF && Math.hypot(q.x - OX_B - x, q.z - z) < alcance).sort((a, b) => Math.hypot(a.x - OX_B - x, a.z - z) - Math.hypot(b.x - OX_B - x, b.z - z))[0]; if (p) sotOrden(p, [[x, z, p.a, 'alerta', 8]], 24, texto); return p; }
/* ---------- cajas de alquiler ---------- */
const SOT_DENTRO = {
  tarta: ['Un trozo de tarta de boda con una nota:\n«Por si vuelve». Es de hace nueve años', () => {}],
  dinero: ['Fajos en un calcetín.\nEl calcetín lo dejas', () => { const n = 700 + Math.round(Math.random() * 60) * 10; S.money += n; Snd.coin(); return `\n+${n} €`; }],
  reloj: ['Un despertador.\nY suena. Vaya si suena', () => { Snd.alarm(); setTimeout(() => P.inside === BK && Snd.alarm(), 500); setTimeout(() => P.inside === BK && Snd.alarm(), 1000); const p = sotRuido(17.4, -49, 22, '¿Eso es un despertador?'); return p ? '\nAlguien viene' : ''; }],
  bocata: ['¡El bocadillo del parte de incidencias!\nToñín era inocente', () => { S.hp = Math.min(100, S.hp + 30); return ' (+30 de salud)'; }],
  llave: ['Una llave, muy bien guardada.\nEn el llavero pone: «Caja', b => ` ${b.n}»`],
  mando: ['Un mando con un botón rojo y una etiqueta: «Láseres.\nDevolver a mantenimiento»', () => { BK.laserOff = Math.max(BK.laserOff, T + 60); return '\nLáseres apagados: 60 s'; }],
};
function sotAbre(b) { b.abierta = true; b.dentro.visible = true; Snd.crash(.2); const [t, f] = SOT_DENTRO[b.que], x = f(b); toast(`Caja ${b.n}\n${t}${x || ''}`, 4.5); crime(4); save(); }
function sotTaladro(dt, x, z) {
  const b = SOT.tala; if (!b) return; const lejos = Math.hypot(x - b.px, z - b.pz) > 1.5 || P.dead; $('rob').style.display = lejos ? 'none' : 'block'; if (lejos) { SOT.tala = null; return; }
  b.t = (b.t || 0) + dt; SOT.vib += dt * .13; $('rob').firstElementChild.style.width = clamp(b.t / 4.5, 0, 1) * 100 + '%'; if (T % .4 < dt) Snd.punch(); if (b.t >= 4.5) { SOT.tala = null; $('rob').style.display = 'none'; sotAbre(b); }
}
/* ---------- archivo ---------- */
function sotFuerte() {
  const no = () => { closePanel(); SOT.fuerteT = T + 12; Snd.metro('cierra'); BK.sus = Math.min(.9, BK.sus + .2); toast('Clac. Ese año no fue.\nEspera un poco antes de insistir'); }, si = () => { closePanel(); SOT.fuerteAb = true; const n = 1200 + Math.round(Math.random() * 60) * 10; S.money += n; Snd.coin(); crime(4); save(); toast(`«OPERACIÓN SIESTA»: un plan de 1974 para robar\neste banco. Lo firma el archivero. +${n} €`, 5); };
  openPanel('Caja olvidada', 'La rueda no tiene números: tiene años.\n¿Cuál le importaba a alguien?', [['1959', no], ['1966', no], ['1974', si], ['1982', no]].map(([t, f]) => ({ t, f })).concat(back('Dejarla como estaba')));
}
/* ---------- qué se puede hacer ---------- */
function sotContexto(x, z, o, c) {
  if (z > -29 || alturaB(x, z) > -1) return null;
  if (SOT.oculto) return null; if (SOT.tala) return null;
  if (z > -42) {
    if (x > -6 && x < 16) {
      if (c(11, -31, 1.3) && z > -32 && x > 8.5 && x < 12.6) return T > SOT.mega ? o('Usar la megafonía', sotMegafono) : null;
      if (c(12.4, -38.7, 1.7)) return o('Mirar las cartas', () => toast('Seis cartas de una mano, cinco de la otra y tres ases iguales.\nAquí hace trampas hasta la baraja', 4));
      if (c(5.5, -35.6, 1)) return o('Ver los rayos X', () => toast('BOLSO 0041: bocadillo y llave inglesa.\nEl vigilante ha apuntado: «Merienda de fontanero»', 4));
      if (c(3, -29.6, 1.2)) return o('Fichar', () => { Snd.metro('pago'); if (SOT.ficha) return toast('Ya has fichado.\nDos veces al día es ansiedad'); SOT.ficha = true; BK.sus = Math.max(0, BK.sus - .5); toast('Fichas a nombre de Toñín.\nOficialmente, trabajas aquí', 3.5); });
      if (c(1.4, -41.2, 1.5)) return o('Leer el tablón', () => toast('El de la puerta se da la vuelta cada poco. El café, a menos diez.\nY debajo: «Si se va la luz, va el que pierda a las cartas»', 5));
    } else if (x < -6) {
      if (c(-13.9, -41.6, 1.4)) return o('Acariciar al gato', () => { BK.sus = Math.max(0, BK.sus - .25); P.recoge = .5; Snd.con((a, m) => { const q = a.createOscillator(), g = a.createGain(), w = a.createOscillator(), h = a.createGain(), t = a.currentTime; q.frequency.value = 52; q.type = 'sawtooth'; w.frequency.value = 23; h.gain.value = .03; g.gain.setValueAtTime(.035, t); g.gain.linearRampToValueAtTime(0, t + 1.8); w.connect(h).connect(g.gain); q.connect(g).connect(m); q.start(); w.start(); q.stop(t + 1.8); w.stop(t + 1.8); }); toast('Ronronea. Es «Ruido en máquinas», según el parte.\nTe calmas un poco'); });
    }
  }
  if (x < -6 && z > -50) {
    if (c(-14.9, -48.7, 1.4)) return T > SOT.fusible ? o('Bajar la palanca general', sotApaga) : null;
    if (c(-12.9, -46.3, 1.3)) return T > SOT.vapor ? o('Abrir la purga de vapor', () => { SOT.vapor = T + 28; Snd.boom(); toast('Vapor por todas partes: aquí dentro nadie ve nada.\nEl silbido, eso sí, se oye', 4); setTimeout(() => P.inside === BK && !BK.alarma && sotRuido(-8.4, -40, 40, '¿Quién ha puesto agua a hervir?'), 2500); }) : null;
  }
  if (z > -56 && z < -42 && x > -6 && x < 16) { if (c(-.9, -43.4, 1.2)) return o('Chocolatina · 5 €', () => { if (S.money < 5) return toast('Ni para una chocolatina.\nY eso que esto es un banco'); S.money -= 5; S.hp = Math.min(100, S.hp + 8); Snd.crash(.25); const p = sotRuido(-.9, -44, 12, '¿Y ese golpe?'); toast(p ? '¡CLONC! Se ha oído en toda la ronda.\nAlguien viene a mirar' : 'Clonc. Chocolate con sabor a cámara acorazada'); save(); }); if (c(12.6, -54.6, 1.6)) return o('Mirar la puerta vieja', () => toast('La primera puerta de la cámara. La jubilaron\ncuando un cerrajero la abrió estornudando', 4)); }
  if (x > 16 && z < -42) {
    for (const b of CAJAS_B) if (!b.abierta && c(b.px, b.pz, .8)) return o(`Forzar la caja ${b.n}`, () => { SOT.tala = b; });
    if (c(25.2, -45.6, 1)) return o('Mirar los zapatos', () => toast('Hay unos zapatos.\nSolo los zapatos', 3));
    if (c(22.6, -50.7, 1.9)) return o('Mirar el registro', () => toast('Alguien ha rodeado seis números: ' + CAJAS_B.map(b => b.n).join(', ') + '.\nY al lado: «Despacio, que el sensor lo nota»', 5));
  }
  if (z < -50 && x < -6) {
    if (c(-15.4, -57.9, 1.7) && !(SOT.carro.userData.va)) return o('Girar la manivela', () => { const u = SOT.carro.userData; u.va = u.k > .5 ? -1 : 1; Snd.metro('puertas'); toast(u.va > 0 ? 'Los armarios corren. Se cierra un pasillo y se abre otro' : 'Los armarios vuelven a su sitio'); });
    if (!SOT.fuerteAb && SOT.carro.userData.k > .9 && c(-14.6, -63.2, 1.2)) return T > SOT.fuerteT ? o('Probar la caja olvidada', sotFuerte) : null;
    if (c(-10.4, -56, 1.5)) return o('Leer la mesa del archivero', () => toast('Expediente 4.118: «Las actas de 1974 están mal colocadas\na propósito. Detrás de los armarios centrales»', 5));
  }
  if (z < -56 && z > -60 && x > 1 && x < 9 && c(8.2, -57.1, 1.2) && T > SOT.limpia && T > BK.laserOff) return o('Pedir modo limpieza', () => { SOT.limpia = T + 90; BK.laserOff = T + 9; BK.sus = Math.min(.85, BK.sus + .15); Snd.metro('aviso'); toast('Haces apagados para pasar la mopa: 9 s', 3); });
  if (z < -74 && z > -86 && c(-3.5, -79.5, 1.6)) return o('Mirar la carretilla', () => toast('Vacía. En el acta pone: «Entregado un lingote.\nRecibido otro distinto»', 4));
  return null;
}
/* ---------- cada fotograma ---------- */
function sotEntra() { Object.assign(SOT, { apagon: 0, fusible: 0, vapor: 0, mega: 0, limpia: 0, fuerteT: 0, tala: null, vib: 0, ficha: false, oculto: null, electricista: null, prisa: 0 }); BK.oculto = false; BK.oscuro = 0; if (SOT.fase < 1) sotOscuro(1); sotCamaras(true); if (!SOT.dia || T - SOT.dia > 900 || T < SOT.dia) { SOT.dia = T; SOT.fuerteAb = false; for (const b of CAJAS_B) { b.abierta = false; b.t = 0; b.k = 0; b.hoja.rotation.y = 0; b.dentro.visible = false; } } }
function sotSale() { if (SOT.fase < 1) sotOscuro(1); sotCamaras(true); SOT.oculto = null; BK.oculto = false; SOT.tala = null; }
function sotCada(dt, x, z) {
  if (z > -28) { if (SOT.oculto) { SOT.oculto = null; BK.oculto = false; } }
  // órdenes que caducan
  for (const p of peds) if (p.room === BK && p.sotF && T > p.sotT) { p.f = p.sotF; p.sotF = null; p.i = 0; p.t = 4; }
  // apagón: baja en dos parpadeos y vuelve igual
  const obj = T < SOT.apagon ? .1 : 1; if (SOT.fase !== obj && (SOT.prisa -= dt) < 0) { SOT.prisa = .09; const n = SOT.paso = (SOT.paso || 0) + 1; sotOscuro(n % 5 === 4 ? obj : [.35, .8, .2, .6][n % 5]); if (SOT.fase === obj) SOT.paso = 0; }
  if (SOT.palanca) { const a = T < SOT.apagon ? 1.9 : 0, q = SOT.palanca.rotation; q.x += (a - q.x) * Math.min(1, dt * 9); }
  { const e = SOT.electricista; if (e && T < SOT.apagon && Math.hypot(e.x - OX_B + 14.9, e.z + 48.3) < .6 && e.t < 1.2) sotEnciende(e); } const sinCam = T < SOT.apagon; if (sinCam !== SOT.sinCam) { SOT.sinCam = sinCam; sotCamaras(!sinCam); if (!sinCam) BK.oscuro = 0; }
  if (z > -28) return;
  // escondites: dentro y sin que nadie mire, la hoja se cierra
  let en = null; if (!BK.alarma && !P.dead) for (const e of SOT.escondites) if (x > e.x0 && x < e.x1 && z > e.z0 && z < e.z1) en = e; if (en && !SOT.oculto && BK.sus > .55) en = null; if (en !== SOT.oculto) { if (en) toast(en.dentro, 2.5); Snd.metro('rueda', .5); SOT.oculto = en; BK.oculto = !!en; }
  for (const e of SOT.escondites) { const k = SOT.oculto === e ? 0 : 1; e.k += clamp(k - e.k, -dt * 4, dt * 4); const u = e.hoja.userData, s = e.k * e.k * (3 - 2 * e.k); if (u.corre) e.hoja.scale.x = 1 - s * (1 - u.corre); else e.hoja.rotation.y = u.a + (u.b - u.a) * s; }
  // quién no puede verte: a oscuras, de lejos; escondido o entre el vapor, nadie
  const vapor = T < SOT.vapor && x < -6 && z > -50, negro = T < SOT.apagon; for (const p of peds) if (p.room === BK && p.agente && (!p.ido || p.sotIdo)) { const no = !!SOT.oculto || vapor && dist(p, P) > 2 || negro && dist(p, P) > 4; p.ido = p.sotIdo = no; }
  sotTaladro(dt, x, z); SOT.vib = clamp(SOT.vib - (SOT.tala ? 0 : dt * .035), 0, 1.01); if (SOT.leds) SOT.leds.forEach((m, i) => m.color.copy(lin(SOT.vib > .12 + i * .3 ? ['#5fe08a', '#ffb84a', '#ff3a48'][i] : '#17221c'))); if (SOT.vib >= 1 && !BK.alarma) { SOT.vib = 0; BK.suena('El sensor ha notado el taladro', 45); }
  for (const b of CAJAS_B) if (b.abierta && b.k < 1) { b.k = Math.min(1, b.k + dt * 2.2); b.hoja.rotation.y = b.hoja.userData.b * b.k; }
  { const f = SOT.fuerte, a = SOT.fuerteAb ? f.userData.b : 0; f.rotation.y += (a - f.rotation.y) * Math.min(1, dt * 4); }
  // armarios sobre raíles: si hay alguien en medio, se paran
  { const g = SOT.carro, u = g.userData; if (u.va) { const pilla = o => o.z < -58.3 && o.z > -63.6 && o.x - OX_B > (u.va > 0 ? -18.6 : -14) && o.x - OX_B < (u.va > 0 ? -16.6 : -12.2); if (!pilla(P)) u.k = clamp(u.k + u.va * dt * .4, 0, 1); if (u.k === 0 || u.k === 1) u.va = 0; const s = u.k * u.k * (3 - 2 * u.k) * 1.5; g.position.x = -s; u.s.x0 = u.x0 - s; u.s.x1 = u.x1 - s; if (u.va && T % .5 < dt) Snd.metro('rueda', .7); } }
  if (z < -35 && x < -5) { for (const g of SOT.giran) g.rotation.z += dt * (negro ? .6 : 5); if (SOT.valvula) SOT.valvula.rotation.x += ((T < SOT.vapor ? 5 : 0) - SOT.valvula.rotation.x) * Math.min(1, dt * 3); const v = T < SOT.vapor; for (const m of SOT.humo) { const u = m.userData; if (u.purga && !v && (!u.va || u.t > .98)) { m.visible = u.va = false; continue; } u.va = true; m.visible = true; u.t += dt * (u.purga ? .22 : .35); if (u.t > 1) { if (u.purga && !v) continue; u.t = 0; u.v = Math.random() * 6; } const k = u.t, R = u.purga ? 2.6 : .5; m.position.set(u.o[0] + Math.sin(u.v) * k * R, u.y + (u.purga ? .8 + k * 1.6 : u.o[1] + k * .5), u.o[2] + Math.cos(u.v) * k * R); m.scale.setScalar(u.purga ? 2 + k * 4.4 : .25 + k * .9); if (u.purga) m.material.depthTest = !(x < -6 && z > -50);      // desde dentro, la nube no se corta contra las paredes
    m.material.opacity = Math.sin(Math.min(1, k * 1.05) * Math.PI) * (u.purga ? .55 : .3); } }
}

export { SOT_BOTIN, SOT_GENTE, sotCada, sotContexto, sotEntra, sotSale };
