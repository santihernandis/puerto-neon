/* Botón de acción según el sitio, y entrar y salir de locales. */
'use strict';
/* ---------- acción contextual ---------- */
function context() {
  if (P.dead) return null;
  if (P.car) {
    if (!taxi && P.car.type === 'taxi' && !mission && Math.abs(P.car.v) < 14) return { label: 'Trabajar de taxista', run: startTaxi, also: { label: 'Salir', run: () => exitCar() } };
    const t = places.find(p => p.drive && dist(p, P) < 7), man = clerks.find(c => !c.room);
    if (t && !man.down && T > man.robbed && Math.abs(P.car.v) < 8) return { label: 'Taller', run: () => openShop(t) };
    return { label: isAir(P.car) && P.car.y > 6 ? 'Saltar en paracaídas' : 'Salir', run: () => exitCar() };
  }
  if (P.stun > 0) return null;
  if (P.inside) {
    const r = P.inside; if (r.contexto) return r.contexto();
    if (P.z > r.oz + r.D / 2 - 2.2 && Math.abs(P.x - r.ox) < 2.5) return { label: 'Salir a la calle', run: leave };
    if (rob) return null;
    const near = r.id === 'casa' ? true : r.id === 'disco' ? P.z < 0 : P.z < 0 && Math.abs(P.x - r.ox) < 5 || (r.id === 'casino' && P.x > r.ox);
    const act = roomAction(r); if (act) return act; if (r.id === 'palacio' || r.id === 'catedral') return null;
    if (near) return { label: { taberna: 'La Chata', churros: 'Pedir', mercado: 'Comprar', prado: 'Taquilla', atocha: 'Billetes', tablao: 'Barra',  casa: 'Mi piso', armas: 'Comprar', burger: 'Pedir', ropa: 'Probarme ropa', banco: 'Ventanilla', casino: 'Apostar', disco: 'Pinchadiscos', hospital: 'Recepción', poli: 'Mostrador', coches: 'Comprar vehículo' }[r.id], run: () => talk(r.place) };
    return null;
  }
  const door = places.find(p => !p.drive && dist(p, P) < 3.2);
  if (door) return { label: 'Entrar: ' + door.name, run: () => enter(door) };
  const deal = nearDeal(); if (deal) return { label: 'En venta: ' + deal.name, run: () => offerDeal(deal) };
  const v = nearVecino(); if (v) return { label: 'Hablar: ' + CAST[v.id][0].split(',')[0], run: () => talkVecino(v) };
  const st = nearMetro(); if (st) return { label: 'Bajar al metro: ' + st.name, run: () => entraMetro(st) };
  if (nearArena()) return { label: 'Combate en el ruedo', run: openArena };
  const c = nearestCar(), p = nearPed();
  if (p && !(c && dist(c, P) < dist(p, P) + 1)) return { label: 'Hablar', ped: p, run: () => hablar(p) };
  if (c) return { label: c.driver ? 'Robar ' + c.t.name : 'Subir: ' + c.t.name, run: () => enterCar(c) };
  return null;
}
function enter(pl) {
  if (wanted > 2 && pl.id !== 'casa') { toast('¡La puerta está cerrada con tanta policía!'); return; }
  const r = interiors[pl.id]; r.place = pl; P.back = { x: pl.x + pl.nx, z: pl.z + pl.nz, a: Math.atan2(pl.nx, pl.nz) };
  save(); P.inside = r; P.x = r.ox; P.z = r.oz + r.D / 2 - 1.6; P.a = Math.PI; P.y = 0;
  cambia.camYaw(Math.PI); Snd.music(pl.id === 'disco' || pl.id === 'burger' || pl.id === 'ropa' || pl.id === 'tablao');
  toast(pl.name);
}
function leave() {
  for (const k of cops) if (k.room) { k.room = null; k.wait = rand(.8, 2); k.x = P.back.x + rand(-1, 1); k.z = P.back.z; }
  P.inside = null; P.x = P.back.x; P.z = P.back.z; P.a = cambia.camYaw(P.back.a); Snd.music(false);
}
