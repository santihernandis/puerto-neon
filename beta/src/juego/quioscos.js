/* Quioscos del Retiro: por tres euros, algo fresco que devuelve salud. */
import { aporta, toast } from '../nucleo/eventos.js';
import { P, S } from '../nucleo/estado.js';
import { QUIOSCOS } from '../mundo/jardin.js';
import { Snd } from '../motor/audio.js';
const quioscoCerca = () => P.car || P.inside ? null : QUIOSCOS.find(q => Math.hypot(q.x + Math.sin(q.a) * 2.6 - P.x, q.z + Math.cos(q.a) * 2.6 - P.z) < 1.7);
aporta('acción en la calle', () => {
  const q = quioscoCerca(); if (!q) return null;
  return { label: q.nombre + ' · 3 €', run: () => { if (S.money < 3) return toast('No te llega.\nLa sombra es gratis'); S.money -= 3; S.hp = Math.min(100, S.hp + 25); Snd.coin(); toast(`Te tomas ${q.cosa}.\nSalud +25`); } };
});
