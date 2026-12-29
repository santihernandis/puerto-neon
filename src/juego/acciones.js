/* Botón de acción según el sitio, y entrar y salir de locales. */
import { dist, eur, rand } from '../nucleo/utiles.js';
import { aporta, exitCar, openShop, primera, save, toast } from '../nucleo/eventos.js';
import { P, S, T, cambia, cops, mission, taxi, wanted } from '../nucleo/estado.js';
import { places } from '../mundo/world.js';
import { interiors } from './interiores.js';
import { isAir } from '../vehiculos/modelos.js';
import { Snd } from '../motor/audio.js';
import { nearestCar } from './jugador.js';
import { ASALTO, subeA } from './subir.js';
import { startTaxi } from './encargos.js';
import { clerks, rob, talk } from './robos.js';
import { abreParacaidas } from './paracaidas.js';
import { nearDeal, offerDeal } from './negocios.js';
import { hablar, nearPed } from '../personajes/gestos.js';
import { ofreceCasa } from './casas/casas.js';
/* ---------- acción contextual ---------- */
function context() {
  if (P.dead) return null;
  if (P.car) {
    if (!taxi && P.car.type === 'taxi' && !mission && Math.abs(P.car.v) < 14) return { label: 'Trabajar de taxista', run: startTaxi, also: { label: 'Salir', run: () => exitCar() } };
    const t = places.find(p => p.drive && dist(p, P) < 7), man = clerks.find(c => !c.room);
    if (t && !man.down && T > man.robbed && Math.abs(P.car.v) < 8) return { label: 'Taller', run: () => openShop(t) };
    return { label: isAir(P.car) && P.car.y > 6 ? 'Saltar en paracaídas' : 'Salir', run: () => exitCar(), also: primera('acción a bordo') };
  }
  if (P.stun > 0 || ASALTO.on) return null;
  if (P.air && P.y >= 3 && !P.borde && !P.inside) return P.chute ? null : { label: 'Abrir paracaídas', run: abreParacaidas };
  const caido = primera('registrar'); if (caido) return caido;
  if (P.inside) {
    const r = P.inside; if (r.contexto) return r.contexto();
    if (P.z > r.oz + r.D / 2 - 2.2 && Math.abs(P.x - r.ox) < 2.5) return { label: 'Salir a la calle', run: leave };
    if (rob) return null;
    const near = r.id === 'casa' ? true : r.id === 'disco' ? P.z < 0 : P.z < 0 && Math.abs(P.x - r.ox) < 5 || (r.id === 'casino' && P.x > r.ox);
    const act = primera('acción en sala', r); if (act) return act; if (r.id === 'palacio' || r.id === 'catedral') return null;
    if (near) return { label: { taberna: 'La Chata', churros: 'Pedir', mercado: 'Comprar', prado: 'Taquilla', atocha: 'Billetes', tablao: 'Barra',  casa: 'Mi piso', armas: 'Comprar', burger: 'Pedir', ropa: 'Probarme ropa', banco: 'Ventanilla', casino: 'Apostar', disco: 'Pinchadiscos', hospital: 'Recepción', poli: 'Mostrador', coches: 'Comprar vehículo' }[r.id], run: () => talk(r.place) };
    return null;
  }
  const door = places.find(p => !p.drive && !p.andando && dist(p, P) < 3.2);
  if (door && door.precio && !(S.casas || []).includes(door.id)) return { label: 'En venta: ' + door.name + ' · ' + eur(door.precio), run: () => ofreceCasa(door) };
  if (door && door.cerrada && door.cerrada()) return { label: door.aviso, run: () => toast(door.frase) };
  if (door) return { label: 'Entrar: ' + door.name, run: () => enter(door) };
  const deal = nearDeal(); if (deal) return { label: 'En venta: ' + deal.name, run: () => offerDeal(deal) };
  const algo = primera('acción en la calle'); if (algo) return algo;
  const c = nearestCar(), p = nearPed();
  if (p && !(c && dist(c, P) < dist(p, P) + 1)) return { label: 'Hablar', ped: p, run: () => hablar(p) };
  if (c) return { label: c.driver ? 'Robar ' + c.t.name : 'Subir: ' + c.t.name, run: () => subeA(c) };
  return null;
}
function enter(pl) {
  if (pl.andando) { if (P.inside) leave(); P.x = pl.x; P.z = pl.z; P.y = 0; P.a = Math.atan2(-pl.nx, -pl.nz); cambia.camYaw(P.a); return; }      // se entra a pie
  if (pl.cerrada && pl.cerrada()) { toast(pl.frase); return; }
  if (wanted > 2 && !interiors[pl.id].casa) { toast('¡La puerta está cerrada con tanta policía!'); return; }
  const r = interiors[pl.id]; r.place = pl; P.back = { x: pl.x + pl.nx, z: pl.z + pl.nz, a: Math.atan2(pl.nx, pl.nz) };
  save(); P.inside = r; if (r.alEntrar) r.alEntrar(); P.x = r.ox; P.z = r.oz + r.D / 2 - 1.6; P.a = Math.PI; P.y = 0; if (r.def) [P.x, P.z, P.a] = [r.ox + r.def.entrada[0], r.def.entrada[1], r.def.entrada[2]];
  cambia.camYaw(P.a); Snd.music(pl.id === 'disco' || pl.id === 'burger' || pl.id === 'ropa' || pl.id === 'tablao');
  toast(pl.name);
}
function leave() {
  for (const k of cops) if (k.room) { k.room = null; k.wait = rand(.8, 2); k.x = P.back.x + rand(-1, 1); k.z = P.back.z; }
  P.inside = null; P.x = P.back.x; P.z = P.back.z; P.a = cambia.camYaw(P.back.a); Snd.music(false);
}
aporta('salir de sala', () => { leave(); return true; });
aporta('entrar en sala', pl => { enter(pl); return true; });

export { context, enter, leave };
