/* Las dos sorpresas de la zona noble: la voz que vuelve bajo la cúpula y la manivela que hace girar al Discóbolo. */
import { toast } from '../../nucleo/eventos.js';
import { P, S } from '../../nucleo/estado.js';
import { Snd } from '../../motor/audio.js';
import { ESTATUAS_M, EST_M } from './noble_estatuas.js';
import { ROSA_R } from './noble_rotonda.js';

const ECO_M = { n: 0, t: 0, cola: [] };
const VOCES_ECO = [
  ['Susurras «hola».', '…hola… hola… La cúpula te contesta desde el otro lado, como si hubiera alguien de pie junto a tu oreja.'],
  ['Dices bajito el nombre de Inés.', '…nés… nés… Y después, muy abajo, algo metálico responde desde la escalera.'],
  ['Silbas dos notas.', 'Vuelven tres. Te quedas un momento mirando al óculo.'],
];

function susurraRotonda() {
  if (ECO_M.t > 0) return;
  const noche = S.time >= 21 || S.time < 8, [di, vuelve] = VOCES_ECO[ECO_M.n++ % VOCES_ECO.length];
  toast(di, 1.6);
  ECO_M.t = 6; ECO_M.cola = [[1.7, noche ? vuelve + ' Por el óculo se ven las estrellas.' : vuelve]];
  Snd.metro('pago');
}

function giraDiscobolo() {
  if (EST_M.giro < EST_M.meta - .05) return;
  EST_M.meta += Math.PI * 2; Snd.metro('puertas');
  toast('La manivela cruje y el Discóbolo empieza a girar sobre su peana…', 3);
  ECO_M.cola = [[6.2, 'Vuelta completa. Detrás de la peana, donde no mira nadie, alguien rayó una flecha hacia abajo y «6 m».']];
}

// acción que se ofrece al jugador según dónde está
function nobleContexto(x, z, o) {
  if (Math.hypot(x - ROSA_R[0], z - ROSA_R[1]) < 1.0) return o('Susurrar bajo la cúpula', susurraRotonda);
  const d = ESTATUAS_M.find(e => e.gira);
  if (Math.hypot(x - d.x, z - d.z) < 1.7) return o('Girar la manivela de la peana', giraDiscobolo);
  if (z > 8 && x > 5 || Math.hypot(x, z - ESTATUAS_M[0].z) < 2.2) {
    const e = ESTATUAS_M.find(q => Math.hypot(x - q.x, z - q.z) < 2.0);
    if (e) return o('Contemplar: ' + e.t, () => toast(e.t + '. ' + e.d + '.', 4.5));
  }
  return null;
}

function nobleActualiza(dt) {
  ECO_M.t = Math.max(0, ECO_M.t - dt);
  for (let i = ECO_M.cola.length - 1; i >= 0; i--) if ((ECO_M.cola[i][0] -= dt) <= 0) { if (P.inside) toast(ECO_M.cola[i][1], 5); ECO_M.cola.splice(i, 1); }
  const m = EST_M.mallas.discobolo;
  if (m && EST_M.giro < EST_M.meta) { EST_M.giro = Math.min(EST_M.meta, EST_M.giro + dt * 1.05); m.rotation.y = ESTATUAS_M.find(e => e.gira).giro + EST_M.giro; }
}

export { nobleActualiza, nobleContexto };
