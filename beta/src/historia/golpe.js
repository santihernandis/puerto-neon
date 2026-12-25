/* El golpe al banco: planes, equipo, pizarra y minijuegos. */
import { pick } from '../nucleo/utiles.js';
import { crime, save, toast } from '../nucleo/eventos.js';
import { CAST } from '../contenido/personajes.js';
import { S } from '../nucleo/estado.js';
import { scene } from '../motor/escena.js';
import { interiors } from '../juego/interiores.js';
import { Snd } from '../motor/audio.js';
import { back, closePanel, openPanel } from '../motor/paneles.js';
import { makeCop } from '../juego/policia.js';
import { S_, bags } from './ayudas.js';
/* ---------- el atraco: elección y minijuegos ---------- */
const PLANS = {
  sigilo: { n: 'Sigilo', d: 'Anular las alarmas y entrar como fantasmas. Hace falta un inhibidor que está en la Isla del Tesorillo.', loot: 24000, gear: 'Recoge el inhibidor en la Isla del Tesorillo (lancha o helicóptero)' },
  disfraz: { n: 'Disfraz', d: 'Entrar por la puerta como la contrata de limpieza. Hace falta su furgoneta y memorizar datos del banco.', loot: 28000, gear: 'Roba la furgoneta de limpieza y tráela a la taberna' },
  bruto: { n: 'A lo bruto', d: 'Explosivos, ruido y mucha policía. Hace falta un todoterreno militar. Es el mayor botín.', loot: 38000, gear: 'Roba un todoterreno militar y tráelo a la taberna' },
};
const CREW = { hacker: [['wifi', 'Tito Wifi · 15 %', 15, 'Rápido y presumido. Secuencias cortas.'], ['maruja', 'Maruja · 7 %', 7, 'Cajera jubilada del banco. Va despacio, pero avisa antes de la alarma.']], driver: [['bruno', 'Bruno Motores · 12 %', 12, 'Coche de huida blindado y rápido.'], ['nadie', 'Conduce Vera · 0 %', 0, 'Nos apañamos con lo que robemos.']] };
const newHeist = () => ({ plan: null, hacker: null, driver: null, recon: [], gear: false, car: false });
function heistCut() { const h = S.heist, f = (k, id) => (CREW[k].find(c => c[0] === id) || [0, 0, 0])[2]; return f('hacker', h.hacker) + f('driver', h.driver) + (h.plan === 'bruto' && !S.cangrejoLibre ? 10 : 0); }
function openBoard() {
  const h = S.heist, crew = (k, title) => openPanel(title, k === 'hacker' ? '¿Quién se ocupa de las alarmas?' : '¿Quién espera con el motor en marcha?', CREW[k].map(c => ({ t: `${c[1]}: ${c[3]}`, main: h[k] === c[0], f: () => { h[k] = c[0]; save(); openBoard(); } })));
  const ok = v => v ? '✅' : '⬜', ready = h.plan && h.hacker && h.driver;
  openPanel('La pizarra del golpe', `Objetivo: Banco de la Villa, junto a Cibeles.\n${h.plan ? `Botín estimado: ${PLANS[h.plan].loot} €. Reparto del equipo: ${heistCut()} %.` : 'Primero, el plan.'}\n\n${ready ? `${ok(h.recon.length > 2)} Reconocer el banco (${h.recon.length}/3)\n${ok(h.gear)} ${PLANS[h.plan].gear}\n${ok(h.car)} Dejar un vehículo rápido en la salida de emergencia` : ''}${h.plan === 'bruto' && S.cangrejoLibre ? '\nEl Cangrejo os debe una: pone los hombres gratis.' : ''}`, [
    { t: `1 · Plan: ${h.plan ? PLANS[h.plan].n : 'elegir'}`, main: !h.plan, off: h.gear, f: () => openPanel('Elige el plan', '', Object.keys(PLANS).map(k => ({ t: `${PLANS[k].n}: ${PLANS[k].d}`, f: () => { h.plan = k; save(); openBoard(); } }))) },
    { t: `2 · Alarmas: ${h.hacker ? CAST[h.hacker][0] : 'elegir'}`, main: h.plan && !h.hacker, off: !h.plan, f: () => crew('hacker', 'El equipo') }, { t: `3 · Conductor: ${h.driver ? (CAST[h.driver] || ['Vera'])[0] : 'elegir'}`, main: h.hacker && !h.driver, off: !h.plan, f: () => crew('driver', 'El equipo') }, back(ready ? 'A preparar el golpe' : 'Cerrar')]);
}
// memoriza y repite una secuencia
function memoryGame(len, rounds, done) {
  const sy = ['🔴', '🟢', '🔵', '🟡']; let seq = Array.from({ length: len }, () => pick(sy)), got = 0;
  const ask = () => openPanel(`Repite el código (${got}/${seq.length})`, `Quedan ${rounds} código${rounds > 1 ? 's' : ''}.`, sy.map(s => ({ t: s, f: () => { if (seq[got] !== s) { closePanel(); return done(false); } if (++got < seq.length) return ask(); Snd.coin(); if (--rounds < 1) { closePanel(); return done(true); } got = 0; seq = Array.from({ length: seq.length + 1 }, () => pick(sy)); show(); } })));
  const show = () => openPanel('Memoriza el código', seq.join('  '), [{ t: 'Lo tengo', main: true, f: ask }]); show();
}
const INTEL = [['la supervisora de limpieza', 'Remedios', ['Encarna', 'Dolores', 'Remedios']], ['la clave de hoy', 'Azotea 12', ['Azotea 12', 'Verbena 7', 'Retiro 20']], ['la planta que toca', 'Sótano 2', ['Planta 3', 'Sótano 2', 'Entresuelo']]];
function quiz(i, done) { if (i >= INTEL.length) { closePanel(); return done(true); } openPanel('El vigilante os para', `«A ver, ¿cuál es ${INTEL[i][0]}?»`, INTEL[i][2].map(t => ({ t, f: () => { if (t !== INTEL[i][1]) { closePanel(); done(false); } else quiz(i + 1, done); } }))); }
function heistAlarm(m, why) { if (m.alarm) return; m.alarm = true; Snd.alarm(); toast('¡ALARMA!\n' + why, 3); crime(75); const r = interiors.banco; for (let k = 0; k < 2 + (S.heist.plan === 'bruto' ? 1 : 0); k++) { const g = makeCop(r.ox - 6 + k * 6, r.oz + 7.5, null); g.room = r; g.cool = 1.5 + k * .5; } }

const HEIST_EXIT = S_('CIB NEP', .55, 1, -2);
function clearBags() { for (const b of bags) scene.remove(b); bags.length = 0; }

export { HEIST_EXIT, PLANS, clearBags, heistAlarm, heistCut, memoryGame, newHeist, openBoard, quiz };
