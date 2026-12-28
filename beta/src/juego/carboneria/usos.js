/* Lo que se hace en la carbonería: mirar cada cosa, subirse a la máquina y las dos sorpresas
   (el ladrillo suelto con la lata del carbonero y el tuboCA por el que se oye el museo). */
import { eur, pick } from '../../nucleo/utiles.js';
import { primera, save, toast } from '../../nucleo/eventos.js';
import { P, S } from '../../nucleo/estado.js';
import { Snd } from '../../motor/audio.js';
import { back, openPanel } from '../../motor/paneles.js';
import { HONDO_CA, OX_CA, TZ_CA } from './plano.js';
import { MEDIO, aroCA, cajaCA, pon, tuboCA } from './piezas.js';

const OIDO = ['«…la puerta redonda la revisan a la una. Y luego ni Dios hasta las tres…»', '«…que el sismógrafo salta con el camión de la basura, mi sargento, se lo juro…»', '«…las cintas del archivo, en la estantería del fondo. La de la Quiroga, aparte…»', '«…y el código en el cajón de abajo, como toda la vida…»', '«…¿has oído eso? Serán las tuberías. Esta casa suena sola…»'];
// el ladrillo que se mueve y la lata de dentro, en el muro norte junto a la caldera
function sorpresasCA(mats, Lote) {
  const g = new THREE.Group(), x = -1.05, y = HONDO_CA + .78;
  const L = new Lote(); L.add(cajaCA(.25, .115, .07, 0, 0, 0), '#a56a50'); const ladrillo = L.mesh(mats.ca_lad, false, false); ladrillo.position.set(x, y, -5.97); g.add(ladrillo);
  const M = new Lote(); M.add(cajaCA(.21, .085, .12, 0, 0, 0), '#3f6a5a'); M.add(cajaCA(.22, .02, .13, 0, .05, 0), '#c9a24a'); M.add(tuboCA(.03, .004, .02, 0, .062, MEDIO), '#a33a2a');
  const hueco = new Lote(); hueco.add(cajaCA(.27, .13, .012, 0, 0, 0), '#120d0a'); const h = hueco.mesh(mats.ca_liso, false, false); h.position.set(x, y, -5.997); g.add(h);
  const lata = M.mesh(mats.ca_metal, false, false); lata.position.set(x, y - .01, -5.95); lata.visible = false; g.add(lata);
  // tapa de latón del tubo, colgada de su cadena; al escuchar se la pone uno a la oreja
  const C = new Lote(); C.add(pon(new THREE.ConeGeometry(.085, .12, 12, 1, true), 0, 0, 0, 0, 0, MEDIO), '#b8933f'); C.add(pon(aroCA(.085, .012, 5, 14), -.06, 0, 0, 0, MEDIO), '#c9a24a');
  const cono = C.mesh(mats.ca_metal, false, false); cono.position.set(-6.52, HONDO_CA + 1.35, 1.5); cono.visible = false; g.add(cono);
  return { g, ladrillo, lata, cono, k: 0, abierto: false, oye: 0 };
}
function pasoSorpresasCA(S_, dt) {
  S_.k += ((S_.abierto ? 1 : 0) - S_.k) * Math.min(1, dt * 3);
  S_.ladrillo.position.set(-1.05 - S_.k * .2, HONDO_CA + .78 - Math.max(0, S_.k - .6) * 1.7, -5.97 + Math.min(.6, S_.k) * .33); S_.ladrillo.rotation.z = Math.max(0, S_.k - .6) * 1.4;
  S_.lata.visible = S_.k > .1; S_.lata.position.z = -5.95 + Math.max(0, S_.k - .5) * .2;
  S_.oye = Math.max(0, S_.oye - dt); S_.cono.visible = S_.oye > 0;
}
const panel = (t, txt) => openPanel(t, txt, [back('Cerrar')]);
function abreLata(C) {
  C.hecha.sorpresas.abierto = true; Snd.soplo(.35, .2, 700);
  const primeraVez = !S.carboLata; if (primeraVez) { S.carboLata = true; S.money += 1240; Snd.coin(); save(); }
  panel('Una lata detrás del ladrillo', (primeraVez ? 'Billetes viejos que aún cambian en el banco: ' + eur(1240) + '.\n\n' : 'La lata, ya sin un duro.\n\n') + '«Al que venga detrás: el muro de poniente es tierra un buen trecho, luego ladrillo del veinticuatro, que lo puse yo de peón, y detrás hierro y hormigón. Apriete poco, que allí dentro se oye todo.\n— E. Arriluce, carbonero»');
}
function oyeTuboCA(C) { C.hecha.sorpresas.oye = 6; Snd.soplo(1.6, .12, 500); toast('Pegas la oreja al tubo del museo:\n' + OIDO[C.hecha.sorpresas.n = ((C.hecha.sorpresas.n || 0) + 1) % OIDO.length], 6); }

function contextoCA(C) {
  const x = P.x - OX_CA, z = P.z, o = (label, run) => ({ label, run }), c = (a, b, r) => Math.hypot(x - a, z - b) < r, f = S.carbo || 0;
  if (C.sentado) return o('Bajar de la máquina', () => C.baja());
  if (z > 9 && x > 4) return o('Salir a la calle', () => primera('salir de sala'));
  if (c(-6.45, 1.5, 1.1)) return o('Escuchar por el tubo del museo', () => oyeTuboCA(C));
  if (c(-1.05, -5.55, .9)) return o(S.carboLata ? 'Mirar el hueco del ladrillo' : 'Tirar del ladrillo suelto', () => abreLata(C));
  if (f === 3 && Math.hypot(x - C.maquina(), z - TZ_CA) < 2.6) return o('Subir a la excavadora', () => C.sube());
  if (f >= 4 && c(C.maquina(), TZ_CA, 2.2)) return o('Mirar la excavadora', () => toast('Caliente todavía. Huele a aceite y a piedra molida.', 4));
  if (f >= 4 && C.escala && c(-12.3, TZ_CA, 1.3)) return o('Subir a la Bóveda Cero', () => C.escala());
  if (f === 2 && (c(-4.1, -3.3, 1.9) || c(.3, -3.3, 2) || c(2.8, 2.4, 1.9))) return o('Mirar las piezas de la máquina', () => toast(['Ni una pieza todavía. Hay sitio y calzos para tres.', 'Ya está el brazo. Faltan el cuerpo y las orugas.', 'Brazo y cuerpo. Solo faltan las orugas.', 'Las tres piezas. Toca montarla.'][C.traidas] || '', 4));
  if (c(.5, 1.4, 1.5) && f >= 1) return o('Estudiar el plano del museo', () => panel('El plano sobre los caballetes', 'La Bóveda Cero queda a seis metros de este muro:\n· 3 m de tierra de relleno\n· 1,5 m del ladrillo de 1924\n· 1,5 m de hormigón armado\n\nAnotado a lápiz: «Si tiembla demasiado, el sismógrafo despierta al cuartel».'));
  if (c(4.9, -4.55, 1.1)) return o('Hojear el libro de cuentas', () => panel('Libro de cuentas, 1987', 'Las últimas líneas:\n«12 feb. Dos sacos de hulla al museo, puerta de atrás. No pagan.»\n«19 feb. El del museo pregunta si mi sótano llega hasta el suyo. Le digo que no. Miento.»\n«28 feb. Cierro.»'));
  if (c(6.1, -2.5, 1.1)) return o('Mirar el calendario', () => toast('Febrero de 1987, tachado hasta el día 17. Coloniales Hnos. Berruezo.', 4.5));
  if (c(3.9, -5.2, 1.1)) return o('Mirar las fotos', () => toast('La mula «Capitana» tirando del carro, 1929. Y la tienda el día que abrió: 1924, el mismo año que el muro del museo.', 5));
  if (c(.55, 3.7, 1)) return o('Pesarse en la báscula', () => toast(pick(['La romana marca 74 kilos. Con herramientas, 83.', '74 kilos… y medio de carbonilla.', 'El fiel tiembla y se para en 74.']), 3.5));
  if (c(.4, -4.2, 1.3)) return o('Abrir el hogar de la caldera', () => { Snd.soplo(.5, .15, 600); toast(f ? 'Ceniza fría y medio ladrillo refractario.' : 'Chirría. Dentro, ceniza de hace treinta años y un nido de ratón.', 4); });
  if (c(-3.9, 2.6, 1.6)) return o('Tirar de la compuerta de la tolva', () => { C.tolva = 1.6; Snd.crash(.25); Snd.soplo(1.4, .3, 900); toast(f ? 'Bajan cuatro trozos olvidados.' : 'Se desploma media tonelada de hulla. Toses un buen rato.', 4); });
  if (f >= 2 && c(6, .9, 1.3)) return o('Revisar el generador', () => { Snd.soplo(.8, .2, 300); toast('Medio depósito. Para toda la noche, justo.', 3.5); });
  return null;
}

export { contextoCA, pasoSorpresasCA, sorpresasCA };
