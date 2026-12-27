/* Zona pública del banco: vestíbulo, patio de operaciones, cajas, atención personal, juntas, gabinete de monedas, notaría, filtro y vestuario.
   Los muebles están en patio_hall, patio_cajas y patio_salas; aquí va la gente, lo que se mueve y lo que se puede hacer. */
import { clamp, pick } from '../../nucleo/utiles.js';
import { save, toast } from '../../nucleo/eventos.js';
import { WEAPONS } from '../../contenido/armas.js';
import { P, S, T, peds } from '../../nucleo/estado.js';
import { gfx } from '../../motor/gfx.js';
import { Snd } from '../../motor/audio.js';
import { POSES, bubble } from '../../personajes/gestos.js';
import { OX_B, salaDe } from '../banco_plano.js';
import { OB } from '../banco_obra.js';
import { zonaBanco } from './registro.js';
import { patMateriales } from './patio_mat.js';
import { PAZ, patLevanta, patLibre, patSienta } from './patio_piezas.js';
import { HALL, amueblaHall, amueblaZaguan } from './patio_hall.js';
import { CAJ, VENTANAS_X, amueblaCajas, amueblaFiltro, amueblaVestuario } from './patio_cajas.js';
import { SALITA, amueblaGabinete, amueblaGestion, amueblaJuntas, amueblaNotaria } from './patio_salas.js';
const PAT = { BK: null, turno: 47, mio: 0, tt: 6, saldo: null, fusible: false, cuadro: 0, avisada: {}, clausula: 0, monedas: 0, cae: 0, habla: {}, charla: 8, hora: -1, led: null, polvo: null, impreso: false, tocado: -1e9 };
Object.assign(POSES, {
  pa_caja: (t, n) => ({ aR: [-.72 + .05 * Math.sin(t * 7 + n), -.1], eR: [-.85 + .08 * Math.sin(t * 9 + n)], aL: [-.7 + .05 * Math.sin(t * 6 + n * 2), .1], eL: [-.9 + .08 * Math.sin(t * 8 + n)], lL: -1.32, lR: -1.28, kL: 1.12, kR: 1.05, down: .12, lean: .04, nod: .12 + .1 * Math.sin(t * .6 + n), tw: .1 * Math.sin(t * .35 + n) }),
  pa_escribe: (t, n) => ({ aR: [-.8 + .03 * Math.sin(t * 8), -.12 + .06 * Math.sin(t * 5 + n)], eR: [-.75 + .05 * Math.sin(t * 9)], aL: [-.7, .1], eL: [-.8], lean: .16, nod: .35, kL: .16 }),
  pa_firma: (t, n) => ({ aR: [-.85 + .03 * Math.sin(t * 6), -.1 + .05 * Math.sin(t * 5 + n)], eR: [-.7], aL: [-.75, .05], eL: [-.7], lL: -1.5, lR: -1.5, kL: 1.45, kR: 1.4, down: .4, lean: .1, nod: .3 }),
});
/* ---------- gente ---------- */
const PI_ = Math.PI, SIEMPRE = 1e9, conTalla = k => p => p.mesh.scale.setScalar(k);
const GENTE_P = [
  { q: 'empleado', id: 'gestor', r: [[23, 33.6, PI_, 'banco', SIEMPRE]], ropa: ['#cfe0ea', '#2b2f3a'], look: { v: 4 } },
  { q: 'guardia', id: 'arco', r: [[2.05, 36.9, -1.9, 'cruzados', 26], [2.05, 36.9, -2.6, 'jarras', 14]] },
  { q: 'empleado', id: 'caja1', r: [[-11, 14.42, 0, 'pa_caja', SIEMPRE]], ropa: ['#d8d2c6', '#2c2d31'], look: { v: 1 } },
  { q: 'empleado', id: 'caja2', r: [[-7, 14.42, 0, 'pa_caja', SIEMPRE]], ropa: ['#2f5d50', '#2b2f3a'], look: { v: 6 } },
  { q: 'empleado', id: 'caja4', r: [[1, 14.42, 0, 'pa_caja', SIEMPRE]], ropa: ['#7a2f35', '#2c2d31'], look: { v: 9 } },
  { q: 'empleado', id: 'caja5', r: [[5, 14.42, 0, 'pa_caja', SIEMPRE]], ropa: ['#cfe0ea', '#3a2f28'], look: { v: 2 } },
  { q: 'cliente', id: 'enCaja', r: [[-11.1, 17.45, PI_, 'habla', 9], [-11.1, 17.45, PI_, 'relajado', 8]], look: { v: 7 } },
  { q: 'cliente', id: 'cola1', r: [[-3, 19.6, PI_, 'cruzados', 12], [-3, 19.6, PI_, 'jarras', 8]], look: { v: 3 } },
  { q: 'cliente', id: 'cola2', r: [[-3.05, 20.75, PI_, 'llama', 14], [-3.05, 20.75, PI_, 'relajado', 9]], look: { v: 8 } },
  { q: 'cliente', id: 'cola3', r: [[-2.95, 21.9, PI_, 'relajado', 16], [-2.95, 21.9, PI_ + .5, 'cruzados', 9]], look: { v: 5 }, alta: 1 },
  { q: 'cliente', id: 'espera', r: [[17.12, 25.06, -PI_ / 2, 'banco', SIEMPRE]], look: { v: 10 } },
  { q: 'cliente', id: 'escribe', r: [[6.1, 24.97, PI_, 'pa_escribe', SIEMPRE]], look: { v: 0 } },
  { q: 'cliente', id: 'curiosa', r: [[-22.4, 23.0, -2.5, 'relajado', 13], [-21.5, 18.4, PI_, 'cruzados', 15], [-25, 18.4, PI_, 'graba', 9], [-24.9, 24.6, 0, 'relajado', 12]], look: { v: 11 }, alta: 1 },
  { q: 'cliente', id: 'hipoteca', r: [[22.2, 31.02, 0, 'banco', SIEMPRE]], look: { v: 8 }, alta: 1 },
  { q: 'empleado', id: 'notario', r: [[26.05, 21.5, -PI_ / 2, 'pa_firma', SIEMPRE]], ropa: ['#23262e', '#1b1d22'], look: { v: 4 } },
  { q: 'cliente', id: 'firmaA', r: [[23.42, 20.75, PI_ / 2, 'pa_firma', SIEMPRE]], look: { v: 1 } },
  { q: 'cliente', id: 'firmaB', r: [[23.42, 22.25, PI_ / 2, 'banco', SIEMPRE]], look: { v: 6 } },
  { q: 'cliente', id: 'crio', r: [[22.3, 21.5, PI_ / 2, 'relajado', 7], [21.9, 23.3, 1.9, 'jarras', 6], [22.3, 19.7, .9, 'relajado', 6]], look: { v: 3 }, nace: conTalla(.66), alta: 1 },
];
const quienP = id => peds.find(p => p.room === PAT.BK && p.f && p.f.id === id && !p.down), dicenP = (id, t, c) => { const p = quienP(id); if (p) bubble(p, t, c); return p; };
const CHARLA_P = [['cola1', ['Llevo aquí desde que esto era una peseta.', 'Yo solo venía por el boli.', '¿Usted es el último o el penúltimo?']], ['cola2', ['Sí, cariño, en el banco. No, en el de sentarse no.', 'Te dejo, que ya solo quedan dos.']], ['cola3', ['Si me dan cita, me planto.', 'Cada día alargan más la alfombra.']], ['enCaja', ['¿Cómo que «fondos en paradero desconocido»?', 'Pues sume usted otra vez, joven.']], ['escribe', ['«Motivo de la traición»… ¿Esto es obligatorio?', 'Otro boli que no pinta.']], ['espera', ['«Decora tu piso con recibos». No es mala idea.']], ['curiosa', ['¿Y esta moneda para qué servía? Para pagar, claro.', 'Ese cuadro está torcido. Qué rabia.']], ['hipoteca', ['¿Y si pago solo los días pares?', '¿Treinta años? ¿De los normales?']], ['gestor', ['¿Alguien ha visto mi tarjeta? La dejé por aquí.', 'También tenemos sartenes.']], ['notario', ['Lea despacio la cláusula del perro.', 'Doy fe. Y si hace falta, doy dos.']], ['firmaA', ['Cariño, ¿tú has leído algo?']], ['firmaB', ['Yo he venido por el caramelo.']], ['crio', ['¿Y si la casa no me gusta la devolvemos?', 'Me aburro con intereses.']], ['arco', ['Las llaves, el móvil y el orgullo, en la bandeja.', 'Son las lentejas de los lunes. Pitan.']], ['caja2', ['Vuelvo en cinco minutos. Bueno, ya he vuelto.']]];
const INTERFONO_P = { 1: ['Los ingresos, por la ranura. Los disgustos, también.', '¿Billetes pequeños? Aquí ninguno se siente pequeño.', 'Hable más cerca, que le oigo la cartera vacía.'], 2: ['¿Cobrar? Uy. Eso es en la otra cola.', 'Le doy cita para ayer, que está libre.', 'Su recibo dice que sí; mi pantalla dice que solitario.'], 4: ['Se perdió su recibo. Y el que certifica que se perdió.', 'Ese impreso es el antiguo. El nuevo sale el jueves.', '¿Ha mirado debajo del sofá? El nuestro está lleno.'], 5: ['El doblón ha bajado. Lo siento por los piratas.', 'Excusas en moneda extranjera: tres por una.', '¿Garbanzos? Al cambio del día, sin remojo.'] };
/* ---------- lo que se puede hacer ---------- */
const VITRINAS_P = { monedasA: [-25.2, 17.3], monedasB: [-21.4, 17.3], billetesA: [-21.4, 25.7], monedasC: [-25.2, 25.7], monedaOro: [-23.4, 21.5] }, BOTIN_P = {
  monedaOro: [-23.4, 21.5, 'Llevarse el Ochavo del Alba', 2600, 3200, 'El Ochavo del Alba, por décima vez perdido'], monedasA: [-25.2, 17.3, 'Llevarse las monedas', 300, 480, 'Tres monedas y ninguna vuelta'], monedasB: [-21.4, 17.3, 'Llevarse las monedas', 320, 500, 'Un puñado de historia. Pesa'], billetesA: [-21.4, 25.7, 'Llevarse los billetes antiguos', 260, 420, 'Billetes de antes. Huelen a cajón'], monedasC: [-25.2, 25.7, 'Llevarse la medalla y el caudal', 180, 320, 'Medalla al Moroso. Por fin, merecida'],
  fajosA: [-8.6, 12.9, 'Coger los fajos de la caja fuerte', 500, 900, 'Fajos recién contados'], fajosB: [5.2, 12.9, 'Coger los tubos de monedas', 120, 240, 'Calderilla en formación'], taquillaP: [-21.2, 15.1, 'Registrar la taquilla abierta', 20, 90, 'Un billete en el bolsillo de una chaqueta.\nY media lenteja'],
};
const quedaP = id => T - (PAT.BK.tomado[id] === undefined ? -1e9 : PAT.BK.tomado[id]) >= 600, CLAUSULAS_P = ['Cláusula 1.ª: «Vivienda de cuarenta metros,\ncontando los armarios.»', 'Cláusula 2.ª: «Plazo de treinta años,\nprorrogable a nietos.»', 'Cláusula 3.ª: «El interés del cliente es variable;\nel del banco, constante.»', 'Cláusula 5.ª: «El perro figura como avalista\ny ha firmado con la pata.»'];
function eligeImpreso() { P.pose = 'pa_escribe'; P.poseT = 2.2; PAT.impreso = true; Snd.metro('pago'); toast(pick(['Impreso de queja relleno.\nLa papelera queda a la derecha', 'Retirada de efectivo. Motivo de la traición:\n«me hacía falta»', 'Has puesto una cruz donde iba la firma.\nEl banco la considera vinculante', 'El boli no pinta. La cadena, sí'])); }
function hablaInterfono(n) { PAT.habla[n] = T + 9; Snd.metro('pago'); P.pose = 'habla'; P.poseT = 2; const p = dicenP('caja' + n, PAT.impreso && Math.random() < .5 ? pick(['¡Un impreso relleno! Voy a enseñárselo a los demás.', 'Letra preciosa. Está todo mal.']) : pick(INTERFONO_P[n])); PAT.impreso = false; if (!p) toast('El interfono chisporrotea. No contesta nadie'); }
function echaMoneda() {
  if (S.money < 5) return toast('La hucha te mira con lástima.\nHacen falta 5 €'); S.money -= 5; PAT.monedas++; PAT.cae = 1; Snd.coin(); P.recoge = .4; const n = PAT.monedas;
  setTimeout(() => { if (P.inside !== PAT.BK) return; if (n % 7 === 0) { S.money += 70; Snd.win(); toast('¡La Previsora devuelve con intereses!\n+70 €'); } else toast(['Clinc. La hucha suena a llena', 'Clinc. Te sientes más responsable', 'Clinc. A la hucha le brillan los ojos', 'Clinc. Algo se ha movido dentro', 'Clinc. Juraría que ha sonreído', 'Clinc. Una más y pasa algo'][(n - 1) % 7]); save(); }, 650);
}
function cogeNumero() { PAT.mio = PAT.turno + 3 + (Math.random() * 3 | 0); Snd.metro('pago'); pintaTurno(); toast(`Tu número: A-${String(PAT.mio).padStart(3, '0')}.\nMira el marcador de la pared`); }
function abreVitrina(id) {
  if (!PAT.avisada[id]) { PAT.avisada[id] = true; Snd.metro('cierra'); return toast('En el canto parpadea un piloto rojo: sensor.\nEl fusible tiene que estar en esta sala', 3.5); }
  Snd.crash(.3); PAT.tocado = T; PAT.BK.suena('Han forzado una vitrina del gabinete');
}
const ACCIONES_P = [
  ...[1, 2, 4, 5].map(n => ({ x: VENTANAS_X[n - 1] + .6, z: 17.2, r: 1.15, l: 'Hablar por el interfono', si: () => T > (PAT.habla[n] || 0) && !PAT.BK.alarma, f: () => hablaInterfono(n) })),
  { x: 0, z: 27, r: 2.5, l: 'Echar 5 € en la hucha', f: echaMoneda, si: () => !(PAT.cae > 0) }, { x: 3.6, z: 20.95, r: 1.1, l: 'Coger número', f: cogeNumero, si: () => !PAT.mio },
  ...[-1, 1].flatMap(s => [-1, 1].map(k => ({ x: s * 6.4 + .3, z: 24.2 + k * .95, r: 1, l: 'Rellenar un impreso', f: eligeImpreso, si: () => !(P.poseT > 0 && P.pose === 'pa_escribe') }))),
  { x: -17, z: 26, r: 1.3, l: 'Leer el tablón', f: () => toast('Tablón de vigilancia: de 8 a 16 h el café es a las once\ny no queda nadie en el arco. La tarjeta, en la mesa del gestor', 4.5) }, { x: 3.1, z: 35.9, r: 1.1, l: 'Mirar el cuadrante de turnos', f: () => toast('Turnos: Ramiro, Toñi, Baltasar y Ciriaco.\nEl domingo de noche solo vigila la alarma', 4) }, { x: -3.9, z: 41.6, r: 1, l: 'Leer el directorio', f: () => toast('Cajas, al fondo. Juntas y monedas, a la izquierda.\nGestor y notaría, a la derecha. Cámara del oro: «¿para qué?»', 4) },
  { x: -23.3, z: 17, r: 1.1, l: () => PAT.cuadro ? 'Quitar el fusible' : 'Enderezar el cuadro', si: () => !PAT.fusible, f: () => { if (!PAT.cuadro) { PAT.cuadro = 1; Snd.punch(); return toast('El cuadro se descuelga de un lado.\nDetrás hay una cajita con un fusible'); } PAT.fusible = true; P.recoge = .4; Snd.metro('cierra'); toast('Fusible fuera.\nSe apagan los pilotos de las vitrinas', 3); } },
  { x: 22.6, z: 21.5, r: 1.25, l: () => PAT.clausula < 4 ? 'Leer la hipoteca' : 'Firmar', f: () => { if (PAT.clausula < 4) return toast(CLAUSULAS_P[PAT.clausula++], 3.5); PAT.clausula = 0; Snd.metro('pago'); dicenP('notario', 'Firmado queda. Coja un caramelo: es lo único gratis.'); S.hp = Math.min(100, S.hp + 5); toast('Has firmado como testigo.\nEl caramelo es de menta'); } },
  { x: 20.7, z: 25.0, r: 1.05, l: 'Hojear el protocolo', f: () => toast('«…y deja constancia el director de que un libro\nde su librería se tira, y la pared se va de paseo.»', 4.5) }, { x: 12.45, z: 14.6, r: 1.1, l: 'Mirar el escáner', f: () => { const a = Object.keys(S.ammo).filter(k => S.ammo[k] > 0 && WEAPONS[k]).map(k => WEAPONS[k].name || k); toast(a.length ? `El escáner ve en tus bolsillos:\n${a.slice(0, 3).join(', ').toLowerCase()}` : 'Una maleta, un jamón y una pistola de agua.\nEl jamón, sin declarar', 3.5); } }, { x: -14.9, z: 14.2, r: 1.0, l: 'Llamar al gato', f: () => { Snd.animal('gato'); toast('Aval no acude. Su cuenco está recién lleno:\nalguien lo alimenta desde el conducto del aire'); } },
];
function contextoP(x, z, o, c, BK) {
  if (PAZ.sentado) return o('Levantarse', () => patLevanta()); if (z < 11.6) return null; let m = null, d = 9; for (const a of ACCIONES_P) { const e = Math.hypot(a.x - x, a.z - z); if (e < a.r && e < d && (!a.si || a.si())) { m = a; d = e; } }
  if (!PAT.fusible && !BK.alarma && T - PAT.tocado > 60) for (const id in VITRINAS_P) { const e = Math.hypot(VITRINAS_P[id][0] - x, VITRINAS_P[id][1] - z); if (e < 1.9 && e < d && quedaP(id)) { m = { l: PAT.avisada[id] ? 'Forzar la vitrina (alarma)' : 'Abrir la vitrina', f: () => abreVitrina(id) }; d = e; } }
  if (!m && !BK.alarma && !P.aimT || !m && !BK.alarma && P.aimT <= 0) { let s = null; for (const a of PAZ.asientos) { const e = Math.hypot(a.x - x, a.z - z); if (e < 1.02 && e < d && patLibre(peds, a)) { s = a; d = e; } } if (s && !(Math.hypot(23.9 - x, 32.2 - z) < 1.9 && !BK.tarjeta) && !(Math.hypot(-26.6 - x, 14 - z) < 1.7 && !BK.uniforme)) m = { l: 'Sentarse', f: () => patSienta(s) }; }
  return m ? o(typeof m.l === 'function' ? m.l() : m.l, m.f) : null;
}
/* ---------- lo que se mueve ---------- */
function pintaTurno() { const t = HALL.marcador; if (!t) return; const g = t.image.getContext('2d'), k = t.image.width / 512; g.setTransform(k, 0, 0, k, 0, 0); g.fillStyle = '#0a0806'; g.fillRect(0, 0, 512, 64); g.font = '700 42px ui-monospace, monospace'; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillStyle = '#ff9a3a'; g.fillText('TURNO A-' + String(PAT.turno).padStart(3, '0'), 14, 34); g.fillStyle = PAT.mio ? '#5fe08a' : '#ffd27a'; g.textAlign = 'right'; g.font = '700 34px ui-monospace, monospace'; g.fillText(PAT.mio ? 'TÚ ' + String(PAT.mio).padStart(3, '0') : 'CAJA ' + (1 + PAT.turno * 3 % 5), 500, 34); t.needsUpdate = true; }
function pintaSaldo() { const t = HALL.saldo; if (!t) return; const g = t.image.getContext('2d'), k = t.image.width / 256; g.setTransform(k, 0, 0, k, 0, 0); g.fillStyle = '#0e3a34'; g.fillRect(0, 0, 256, 160); g.fillStyle = '#17564c'; g.fillRect(0, 0, 256, 34); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#e9cf86'; g.font = '700 18px Georgia, serif'; g.fillText('SALDO AL MINUTO', 128, 18); g.fillStyle = '#f4f8f4'; g.font = '700 34px ui-monospace, monospace'; g.fillText(Math.round(S.money).toLocaleString('es-ES') + ' €', 128, 76, 236); g.fillStyle = '#8fd8c0'; g.font = '500 15px system-ui, sans-serif'; g.fillText(S.money < 100 ? 'Ánimo.' : S.money < 5000 ? 'Podría ser más.' : 'Le invitamos a café. Pagándolo.', 128, 112, 240); g.fillText('Acérquese y pulse', 128, 140); t.needsUpdate = true; }
const campanaP = () => Snd.con((ac, sal) => { const n = (S.time | 0) % 12 || 12; for (let i = 0; i < n; i++) for (const [f, v] of [[196, .11], [392, .05], [494, .03], [831, .015]]) { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * 1.3; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .01); g.gain.exponentialRampToValueAtTime(.0005, t + 1.9); o.connect(g); g.connect(sal); o.start(t); o.stop(t + 2); } });
function cadaP(dt, x, z, BK) {
  if (OB.ve) for (const p of peds) if (p.room === BK && p.mesh.visible) { const s = salaDe(p.x - OX_B, p.z); if (s && !OB.ve.has(s)) p.mesh.visible = false; }      // a quien está en una sala que no se ve, no se le dibuja
  // el que está sentado, sentado se queda: ni lo empuja su propia silla ni se levanta porque lo rocen
  for (const p of peds) if (p.room === BK && p.f && p.f.r.length === 1 && !p.act && !p.down && !(p.flee > 0) && !(p.alto > 0) && /^(banco|pa_caja|pa_firma)$/.test(p.f.r[0][3])) { const e = p.f.r[0], X = OX_B + e[0]; if (Math.hypot(X - p.x, e[1] - p.z) < 1.1) { p.x = p.mx = X; p.z = p.mz = e[1]; p.pose = e[3]; p.mesh.position.x = X; p.mesh.position.z = e[1]; } }
  if (z < 6) return; const enPatio = z > 15.5 && z < 39 && Math.abs(x) < 18.5; if (S.time !== PAT.hora) { const h = S.time | 0; if (PAT.hora >= 0 && h !== (PAT.hora | 0) && z > 11) campanaP(); PAT.hora = S.time; }
  if (enPatio) {
    const [a, b, s] = HALL.reloj; a.rotation.z = -(S.time % 12) / 12 * PI_ * 2; b.rotation.z = -(S.time % 1) * PI_ * 2; s.rotation.z = -Math.floor(T % 60) / 60 * PI_ * 2;
    if ((PAT.tt -= dt) < 0) { PAT.tt = 7 + Math.random() * 5; PAT.turno++; pintaTurno(); if (PAT.mio && PAT.turno >= PAT.mio) { PAT.mio = 0; Snd.metro('aviso'); if (!BK.alarma) { S.money += 12; toast('¡Tu número!\nTe devuelven una comisión cobrada por error: +12 €', 3.5); dicenP('caja' + pick([1, 2, 4, 5]), '¡Siguiente! Ah, es usted. Tenga, y no lo cuente.'); } } }
    const m = HALL.hucha; if (PAT.cae > 0) { PAT.cae -= dt * 1.7; const k = 1 - clamp(PAT.cae, 0, 1); m.visible = PAT.cae > 0; m.position.set(0, 2.53 + Math.sin(k * PI_) * .5 + (1 - k) * -.5, 27 + (1 - k) * .9); m.rotation.set(k * 9, .5, 0); } else m.visible = false;
    if (PAT.polvo) { const p = PAT.polvo.geometry.attributes.position; for (let i = 0; i < p.count; i++) { let y = p.getY(i) - dt * .035; if (y < .3) y = 9; p.setXYZ(i, p.getX(i) + Math.sin(T * .3 + i) * dt * .05, y, p.getZ(i) + Math.cos(T * .23 + i * 2) * dt * .05); } p.needsUpdate = true; PAT.polvo.material.opacity = .55 * clamp(Math.sin((S.time - 6.5) / 13 * PI_) * 2, 0, 1); }
  }
  if (PAT.saldo !== S.money && x < -10 && z > 15) { PAT.saldo = S.money; pintaSaldo(); }
  if (z < 16.5 && x > 9) for (const p of CAJ.palas) { const cerca = Math.abs(P.x - OX_B - 14) < 1.6 && Math.abs(z - 12.95) < 1.7 || peds.some(q => q.room === BK && Math.abs(q.x - OX_B - 14) < 1.4 && Math.abs(q.z - 12.95) < 1.7); p.userData.k = clamp((p.userData.k || 0) + (cerca ? dt * 4 : -dt * 2.5), 0, 1); p.position.x = 14 + p.userData.s * (.4 + p.userData.k * .5); }
  if (x < -14) { const g = SALITA.giran; g.rotation.y = T * .7; for (const id in SALITA.piezas) SALITA.piezas[id].visible = quedaP(id); const c = SALITA.cuadro, q = PAT.cuadro ? -1.25 : -.13; c.rotation.z += (q - c.rotation.z) * Math.min(1, dt * 5); c.position.x = -23.3 - (PAT.cuadro ? .42 : 0) * clamp((-.13 - c.rotation.z) / 1.1, 0, 1); c.position.y = 2.35 - .3 * clamp((-.13 - c.rotation.z) / 1.1, 0, 1); if (CAJ.uniforme) CAJ.uniforme.visible = !BK.uniforme; if (PAT.led) PAT.led.color.setRGB(PAT.fusible ? .02 : T % 1.4 < .7 ? 1 : .15, 0, 0); }
  if (x > 17.5) { if (SALITA.tarjeta) SALITA.tarjeta.visible = !BK.tarjeta; if (SALITA.pendulo) SALITA.pendulo.rotation.x = Math.sin(T * PI_) * .13; }
  if (!BK.alarma && (PAT.charla -= dt) < 0) { PAT.charla = 6 + Math.random() * 6; const l = CHARLA_P.map(([id, f]) => [quienP(id), f]).filter(([p]) => p && !(p.act) && Math.hypot(p.x - P.x, p.z - P.z) < 8); if (l.length) { const [p, f] = pick(l); bubble(p, pick(f)); } }
}
zonaBanco({
  id: 'patio', salas: ['zaguan', 'hall', 'cajas', 'gestion', 'juntas', 'gabinete', 'notaria', 'filtro', 'vestuario'],
  acabados: { zaguan: ['pa_zaguan', 'pa_suelo', 4], hall: ['pa_salon', 'pa_suelo', 4], cajas: ['pa_servicio', 'madera', 4], gestion: ['pa_verde', 'madera', 4], juntas: ['pa_crema', 'madera', 4], gabinete: ['pa_burdeos', 'madera', 4], notaria: ['pa_libro', 'madera', 4], filtro: ['pa_servicio', 'loseta', 3.4], vestuario: ['pa_servicio', 'loseta', 3.4] },
  luces: Object.fromEntries(['zaguan', 'hall', 'cajas', 'gestion', 'juntas', 'gabinete', 'notaria', 'filtro', 'vestuario'].map(s => [s, false])), techo: { hall: false, zaguan: '#efe8d8', gestion: '#ece6d6', juntas: '#ece6d6', gabinete: '#4a3026', notaria: '#e6dcc4', cajas: '#e4e0d4' },
  materiales: patMateriales,
  amuebla(K) {
    amueblaHall(K); amueblaZaguan(K); amueblaCajas(K); amueblaGestion(K); amueblaJuntas(K); amueblaGabinete(K); amueblaNotaria(K); amueblaFiltro(K); amueblaVestuario(K);
    // pilotos de las vitrinas, un solo material que parpadea
    PAT.led = new THREE.MeshBasicMaterial({ color: 0xff0000, toneMapped: false }); const g = new THREE.BufferGeometry(), v = []; for (const [a, h, b] of SALITA.led) for (const q of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { const s = b > 21.5 ? -1 : 1; v.push(a + q[0] * .009 * s, h + q[1] * .009, b); } g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); K.suelto(-23, 21, new THREE.Mesh(g, PAT.led));
    if (!gfx.low) { const p = new Float32Array(170 * 3); for (let i = 0; i < 170; i++) p.set([(K.r() - .5) * 17, .3 + K.r() * 8.6, 22 + K.r() * 10], i * 3); const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.BufferAttribute(p, 3)); PAT.polvo = K.suelto(0, 27, new THREE.Points(q, new THREE.PointsMaterial({ color: 0xffe9bd, size: .028, transparent: true, opacity: .5, depthWrite: false, blending: THREE.AdditiveBlending }))); PAT.polvo.frustumCulled = false; }
    pintaTurno(); pintaSaldo();
  },
  get gente() { return gfx.low ? GENTE_P.filter(f => !f.alta) : GENTE_P; }, botin: BOTIN_P,
  alEntrar(BK) { Object.assign(PAT, { BK, fusible: false, cuadro: 0, avisada: {}, clausula: 0, mio: 0, habla: {}, charla: 5, cae: 0, impreso: false, tocado: -1e9, hora: S.time }); if (SALITA.cuadro) SALITA.cuadro.rotation.z = -.13; },
  cada: cadaP, contexto: contextoP, alarma() { if (PAZ.sentado) patLevanta(); }, apaga() { if (PAZ.sentado) { PAZ.sentado = null; P.ocio = null; if (P.gun) P.gun.visible = true; } },
});
