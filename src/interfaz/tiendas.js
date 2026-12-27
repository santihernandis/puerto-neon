/* Tiendas: junta la carta (src/contenido/cartas.js) con lo que necesita programa propio, como el casino o el taller. */
import { eur, pick } from '../nucleo/utiles.js';
import { earn, escucha, save } from '../nucleo/eventos.js';
import { WEAPONS } from '../contenido/armas.js';
import { OUTFITS } from '../contenido/ropa.js';
import { CAR_TYPES, PAINT } from '../contenido/vehiculos.js';
import { LOOT, TRAINS } from '../contenido/locales.js';
import { CASAS } from '../contenido/casas.js';
import { CARTAS } from '../contenido/cartas.js';
import { PKG_SPOTS } from '../contenido/coleccion.js';
import { P, S, T, armed, wanted } from '../nucleo/estado.js';
import { paint } from '../motor/gfx.js';
import { Snd } from '../motor/audio.js';
import { back, closePanel, openPanel } from '../motor/paneles.js';
import { repair } from '../vehiculos/choques.js';
import { ponPuesto } from '../vehiculos/olvido.js';
import { clearWanted } from '../juego/policia.js';
import { giveWeapon } from '../juego/combate.js';
import { dressPlayer } from '../juego/jugador.js';
import { MISSIONS } from '../juego/encargos.js';
import { GARAGE } from '../juego/bucle.js';
import { nearClerk, startRob } from '../juego/robos.js';
import { DEALS, tuneItems } from '../juego/negocios.js';
import { weaponIcon } from '../juego/armas.js';
import { CHATA } from '../historia/historia.js';
import { travel } from '../historia/vecinos.js';
const EFECTOS = { salud: n => { S.hp = Math.min(100, S.hp + n); }, chaleco: n => { S.armor = Math.min(100, S.armor + n); }, fama: n => { S.rep = Math.min(100, S.rep + n); } };
const lleno = { salud: () => S.hp >= 100, chaleco: () => S.armor >= 100 };
// cada una devuelve { text, items }, que se suman a los de la carta
const TIENDAS = {
  armas(pl, openShop, item) {
    return { items: Object.keys(WEAPONS).filter(k => WEAPONS[k].mostrador).sort((a, b) => WEAPONS[a].mostrador - WEAPONS[b].mostrador).map(k => {
      const w = WEAPONS[k], unico = k === 'bate';
      return { icon: weaponIcon(k), ...item(unico ? w.name : `${w.name} (+${w.ammo} ${w.unidad || 'balas'})`, S.ammo[k] === undefined || unico ? w.price : Math.round(w.price * .3), () => giveWeapon(k), `${w.name} lista. Cambia de arma con el botón ARMA.`, unico && S.ammo.bate > 0) };
    }) };
  },
  banco: () => ({ text: `Llevas encima ${eur(S.money)}. «¿En qué puedo ayudarle?»` }),
  disco: (pl, openShop) => ({ items: [{ t: '🎵 Cambiar de música', f: () => openShop(pl, 'Suena: ' + Snd.nextStation()) }] }),
  taberna: () => ({ text: `La Chata: «${CHATA[Math.min(S.mission, CHATA.length - 1)]}»` }),
  atocha: () => ({ items: TRAINS.map(([n, pr, x, z, a]) => ({ t: `🚆 ${n} · ${pr} €`, off: S.money < pr || wanted > 2, f: () => { S.money -= pr; closePanel(); travel(x, z, a, 'Próxima parada: ' + n); } })) }),
  ropa(pl, openShop, item) {
    const items = OUTFITS.map((o, i) => S.outfits.includes(i)
      ? { t: (S.outfit === i ? '✓ ' : '') + o.name, f: () => { S.outfit = i; dressPlayer(); save(); openShop(pl, 'Te queda genial.'); } }
      : item(o.name, o.price, () => { S.outfits.push(i); S.outfit = i; dressPlayer(); }, 'Estreno.'));
    return { items };
  },
  casino(pl, openShop, item) {
    const text = 'Tragaperras: tres iguales paga ×10, dos iguales ×2.\nRuleta: rojo o negro paga ×2.';
    const slot = bet => ({ t: `🎰 Tragaperras ${bet} €`, off: S.money < bet, f: () => {
      const sym = ['🍒', '🍋', '🔔', '💎', '🦩'], r = [pick(sym), pick(sym), pick(sym)];
      const n = new Set(r).size, win = n === 1 ? bet * 10 : n === 2 ? bet * 2 : 0;
      S.money -= bet; if (win) earn(win); save(); openShop(pl, `${r.join(' ')}\n${win ? `Ganas ${win} €` : 'Nada esta vez'}`);
    } });
    const roul = (name, bet) => ({ t: `Ruleta: ${bet} € al ${name}`, off: S.money < bet, f: () => {
      const n = (Math.random() * 37) | 0, col = n === 0 ? 'verde' : n % 2 ? 'rojo' : 'negro';
      S.money -= bet; if (col === name) earn(bet * 2); save(); openShop(pl, `Sale el ${n} ${col}. ${col === name ? `Ganas ${bet * 2} €` : 'Pierdes'}`);
    } });
    const items = [slot(20), slot(100), roul('rojo', 50), roul('negro', 50)];
    return { text, items };
  },
  poli(pl, openShop, item) {
    const text = wanted ? 'Puedes pagar la multa y quedar limpio.' : 'No tienes nada pendiente. Circule.';
    const items = !wanted ? [] : [item('Pagar la multa', wanted * 250, () => clearWanted(), 'Expediente limpio.')];
    return { text, items };
  },
  coches(pl, openShop, item) {
    const text = 'Lo que compres te lo aparcan debajo de casa (máximo 4).';
    const items = Object.keys(CAR_TYPES).filter(k => CAR_TYPES[k].price).sort((a, b) => CAR_TYPES[a].price - CAR_TYPES[b].price).map(k => item(CAR_TYPES[k].name + (CAR_TYPES[k].clase ? ' (' + CAR_TYPES[k].clase.toLowerCase() + ')' : ''), CAR_TYPES[k].price, () => {
      S.garage.push(k); ponPuesto(k, ...GARAGE(S.garage.length - 1), CAR_TYPES[k].colores ? CAR_TYPES[k].colores[0] : '#c77dff');
    }, 'Ya está aparcado junto a tu piso.', S.garage.length >= 4));
    return { text, items };
  },
  casa(pl, openShop, item) {
    const text = `Hogar, dulce hogar.\nGatos: ${S.packages.length}/${PKG_SPOTS.length} · Misiones: ${Math.min(S.mission, MISSIONS.length)}/${MISSIONS.length} · Negocios: ${S.deals.length}/${DEALS.length} · Carreras de taxi: ${S.jobs}` + (S.raceBest ? `\nRécord de carrera: ${S.raceBest.toFixed(1)} s` : '');
    const items = [{ t: '🛌 Dormir (guarda y cura)', f: () => { S.time = (S.time + 8) % 24; S.hp = 100; clearWanted(); save(); openShop(pl, 'Partida guardada. Han pasado 8 horas.'); } },
      ...(S.casas.length > 1 ? S.casas.filter(k => k !== S.hogar).map(k => ({ t: '🔑 Vivir en: ' + CASAS[k].n, f: () => { S.hogar = k; save(); openShop(pl, 'Mudanza hecha.'); } })) : []),
      { t: '👕 Cambiar de ropa', f: () => { S.outfit = S.outfits[(S.outfits.indexOf(S.outfit) + 1) % S.outfits.length]; dressPlayer(); openShop(pl, OUTFITS[S.outfit].name); } }];
    return { text, items };
  },
  taller(pl, openShop, item) {
    const c = P.car;
    const items = [item('Reparar, repintar y despistar a la policía', 150, () => {
      repair(c); clearWanted();
      if (c.type !== 'poli' && c.type !== 'taxi') c.mesh.userData.paint.material = paint(pick(PAINT));
    }, 'Listo. Ni tu madre reconocería el coche.'), ...tuneItems(c, item)];
    return { items };
  },
};

escucha('tienda', function openShop(pl, note) {
  const buy = (price, fn, msg) => () => { if (S.money < price) return openShop(pl, 'No te llega el dinero.'); S.money -= price; fn(); Snd.coin(); save(); openShop(pl, msg); };
  const item = (label, price, fn, msg, off) => ({ t: price ? `${label} · ${price} €` : label, off: off || S.money < price, f: buy(price, fn, msg || 'Hecho.') });
  const c = CARTAS[pl.id] || CARTAS[pl.tipo] || {}, propia = TIENDAS[pl.id] ? TIENDAS[pl.id](pl, openShop, item) : {}, texto = typeof c.texto === 'function' ? c.texto() : c.texto;
  const text = propia.text || texto || '', items = [...propia.items || [], ...(c.carta || []).map(([n, precio, efecto, frase, tope]) => item(n, precio, () => { for (const k in efecto) EFECTOS[k](efecto[k]); }, frase, tope && lleno[tope]()))];
  const cl = LOOT[pl.id] && !P.car && nearClerk();
  if (cl) items.push({ t: armed() ? '🔫 ¡Esto es un atraco!' : '🔫 Atracar (necesitas un arma en la mano)', off: !armed() || T < cl.robbed, f: () => { closePanel(); startRob(cl); } });
  openPanel(pl.name, (note ? note + '\n\n' : '') + text + `\nDinero: ${eur(S.money)}`, [...items, back('Cerrar')]);
});
