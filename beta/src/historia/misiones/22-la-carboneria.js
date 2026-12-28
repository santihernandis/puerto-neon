/* La carbonería de al lado del museo: se compra, se trae la excavadora en tres viajes (brazo, cuerpo y orugas) y se monta abajo. */
import { dist } from '../../nucleo/utiles.js';
import { crime, talkScene, toast } from '../../nucleo/eventos.js';
import { P, S, cars, wanted } from '../../nucleo/estado.js';
import { scene } from '../../motor/escena.js';
import { Snd } from '../../motor/audio.js';
import { removeCar, spawnCar } from '../../vehiculos/vehiculos.js';
import { mision } from '../../juego/encargos.js';
import { sub } from '../historia.js';
import { S_, bar, place, ring } from '../ayudas.js';
import { OX_CA } from '../../juego/carboneria/plano.js';
import { CARBO, ponCarbo } from '../../juego/carboneria/index.js';

const SITIO_VAN = [149.5, 171];      // la camioneta, en la explanada de la puerta
const VIAJES = [
  { pieza: 'el brazo', calle: ['LAT PTO', .5, 1], donde: 'la chatarrería de La Latina' },
  { pieza: 'el cuerpo', calle: ['BIL QUE', .5, 1], donde: 'el depósito de grúas de los Bulevares', plazo: 100 },
  { pieza: 'las orugas', calle: ['VEL GOY', .5, 1], donde: 'una nave de Salamanca', poli: true },
];
const DICE_CARGA = [
  [['nico', 'Brazo cargado. Sobresale un metro. Si preguntan, es una escultura.', 'ironia'], ['vera', 'Despacito. Hoy nadie tiene prisa.']],
  [['wifi', 'La grúa tiene localizador. Lo he dormido. Cien segundos, poco más.', 'orgullo'], ['vera', '¿Poco más o poco menos?', 'duda'], ['wifi', 'Tú pisa.', 'miedo']],
  [['wifi', 'El dueño de la nave no estaba en la lista de dormidos.', 'miedo'], ['vera', '¿Qué lista, Tito?', 'enfado'], ['wifi', 'La mía. La estaba haciendo.', 'triste'], ['nico', 'Sirenas. Antes de volver hay que perderlas.', 'serio']],
];
const DICE_LLEGA = [['chata', 'Un brazo. Faltan el tronco y los pies. Como en la feria.', 'ironia'], ['vera', 'Medio bicho abajo. Que no se entere el museo.'], ['nico', 'Las orugas. Ya está entera. A trozos, pero entera.', 'alegre']];
const DICE_MONTA = [[.2, 'vera', 'Perno de la orejeta. No, ese no. El gordo.'], [.55, 'nico', 'Sobran dos tornillos.'], [.75, 'vera', 'En una ambulancia eso se llama repuesto.']];

// las piezas envueltas: cajas sencillas, las mismas en la acera y en la caja de la camioneta
const mPieza = c => new THREE.MeshLambertMaterial({ color: c });
function piezaCarga(i) {
  const g = new THREE.Group(), am = mPieza(0xe0a21c), ne = mPieza(0x22242a), gr = mPieza(0x6d7278);
  const caja = (w, h, d, x, y, z, m, rx) => { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); q.position.set(x, y, z); if (rx) q.rotation.x = rx; g.add(q); };
  if (i === 0) { caja(.34, .34, 1.9, 0, .5, -.1, am, -.16); caja(.26, .26, 1.0, .02, .34, .5, am, .3); caja(.5, .3, .32, 0, .2, -.95, ne); caja(.1, .1, 1.1, .24, .55, 0, gr, -.16); }
  else if (i === 1) { caja(1.3, .5, 1.2, 0, .27, 0, am); caja(.6, .55, .62, -.33, .8, .24, am); caja(.5, .3, .03, -.33, .86, .56, ne); caja(1.32, .14, 1.22, 0, .05, 0, ne); caja(.46, .3, .5, .36, .67, -.28, gr); }
  else for (const s of [-.36, .36]) { caja(.34, .36, 1.5, s, .2, 0, ne); for (const z of [-.6, -.2, .2, .6]) caja(.38, .2, .2, s, .2, z, gr); caja(.36, .05, 1.54, s, .4, 0, ne); }
  g.traverse(o => { o.castShadow = false; });
  return g;
}
const enCarbo = () => P.inside === CARBO, puntoDe = v => S_(v.calle[0], v.calle[1], v.calle[2], -1.6);
function quitaBulto(m) { if (m.bulto) scene.remove(m.bulto); m.bulto = null; if (m.carga) m.carga.parent && m.carga.parent.remove(m.carga); m.carga = null; }
function preparaViaje(m) {
  const v = VIAJES[m.viaje], q = S_(v.calle[0], v.calle[1], v.calle[2], .9);
  m.punto = puntoDe(v); m.lleva = false; m.t = 0;
  m.bulto = piezaCarga(m.viaje); m.bulto.position.set(q.x, 0, q.z); m.bulto.rotation.y = q.along; scene.add(m.bulto);
  toast(`Viaje ${m.viaje + 1}/3: ${v.pieza}\nEn ${v.donde}`, 4);
}
// parado con la camioneta junto al sitio (subido o recién bajado): barra breve
function paradaEn(m, dt, sitio, radio, dura) {
  const v = m.van, ok = dist(v, sitio) < radio && Math.abs(v.v) < 1.2 && (P.car === v || !P.car && dist(P, v) < 6) && !P.inside;
  m.t = ok ? m.t + dt : 0;
  if (ok || m.barra) { bar(ok ? m.t / dura : null); m.barra = ok; }
  return m.t >= dura;
}

mision({ name: '22 · La carbonería', duo: true, pay: 0, brief: 'Inés compra la carbonería de pared con pared con el museo. Hay que traer una excavadora en tres viajes y montarla en el sótano.',
  intro: [['ines', 'La escritura es mía desde esta mañana. A nombre de una sociedad que vende paraguas. Es un adelanto.', 'serio'], ['chata', 'La carbonería de mi primo. Candado, deudas y un olor que no se va ni con lejía.', 'ironia'], ['vera', '¿Y la máquina?', 'duda'], ['wifi', 'En tres piezas y en tres sitios. Las he localizado yo. Con el grupo de vecinos.', 'orgullo'], ['nico', 'Tres viajes en camioneta. Mi deporte favorito.', 'ironia']],
  start(m) { Object.assign(m, { step: 0, viaje: 0, van: null, bulto: null, carga: null, t: 0, lleva: false, barra: false, dicho: 0, hecho: false }); ponCarbo(1); CARBO.traidas = 0; m.target = place('carboneria'); },
  text(m) {
    if (m.step === 0) return enCarbo() ? 'Baja al sótano' : 'Ve a la carbonería, junto al Museo del Prado';
    if (m.step === 2) return `Monta la excavadora: ponte en el aro del sótano${enCarbo() ? '' : ' (entra en la carbonería)'}`;
    const v = VIAJES[m.viaje];
    if (!m.lleva) return P.car === m.van ? `Carga ${v.pieza} en ${v.donde}: para al lado` : `Coge la camioneta y ve a ${v.donde} a por ${v.pieza}`;
    const quedan = v.plazo ? ` · quedan ${Math.max(0, Math.ceil(m.plazo))} s` : '';
    return v.poli && wanted ? 'Despista a la policía antes de volver a la carbonería' : `Descarga ${v.pieza} en la puerta de la carbonería${quedan}`;
  },
  update(m, dt) {
    const puerta = place('carboneria');
    if (m.step === 0) { if (enCarbo() && P.z < 3.6) { m.step = 1; m.target = null; preparaViaje(m); talkScene([['vera', 'Huele a invierno de mil novecientos veinticuatro.'], ['nico', 'Y ahí detrás, a seis metros, Velázquez.', 'calido'], ['wifi', 'Velázquez está arriba. Detrás hay tierra. Lo he mirado.', 'orgullo'], ['vera', '¿Dónde lo has mirado?', 'duda'], ['wifi', 'En un dibujo.', 'triste'], ['chata', 'La camioneta la tenéis en la puerta. Devolvedla con las cuatro ruedas.']]); } return; }
    if (m.step === 1) {
      if (!m.van) { m.van = spawnCar('mula', SITIO_VAN[0], SITIO_VAN[1], -Math.PI / 2, '#2d3b4a'); m.van.keep = true; }
      const van = m.van, v = VIAJES[m.viaje];
      if (van.dead || van.burn || !cars.includes(van)) return 'Has reventado la camioneta. La excavadora se queda a medias';
      ring.visible = !P.inside;
      if (!m.lleva) {
        m.target = P.car === van ? m.punto : van; ring.position.set(m.punto.x, .3, m.punto.z); ring.scale.setScalar(2.4);
        if (paradaEn(m, dt, m.punto, 9, 2.6)) {
          m.lleva = true; m.t = 0; bar(null); m.barra = false; if (m.bulto) scene.remove(m.bulto); m.bulto = null;
          m.carga = piezaCarga(m.viaje); m.carga.position.set(0, .66, -1.45); van.mesh.add(m.carga); Snd.metro('puertas'); toast(`Cargado: ${v.pieza}`);
          m.plazo = v.plazo || 0; if (v.poli) crime(75);
          talkScene(DICE_CARGA[m.viaje]);
        }
        return;
      }
      if (v.plazo && (m.plazo -= dt) <= 0) return 'La grúa ha denunciado la falta antes de que llegarais';
      m.target = v.poli && wanted ? null : puerta; ring.position.set(puerta.x, .3, puerta.z); ring.scale.setScalar(2.4);
      if (v.poli && wanted) { m.t = 0; ring.visible = false; if (m.barra) { bar(null); m.barra = false; } return; }
      if (paradaEn(m, dt, puerta, 12, 3)) {
        bar(null); m.barra = false; quitaBulto(m); Snd.coin(); ponCarbo(2); CARBO.traidas++; sub(['chata', 'vera', 'nico'][m.viaje], DICE_LLEGA[m.viaje][1]);
        if (++m.viaje < 3) preparaViaje(m); else { m.step = 2; m.t = 0; ring.visible = false; toast('Las tres piezas están abajo\nEntra a montar la excavadora', 4); }
      }
      return;
    }
    m.target = enCarbo() ? null : puerta; ring.visible = enCarbo();
    if (!ring.visible) { bar(null); return; }
    ring.scale.setScalar(1); ring.position.set(OX_CA + .4, CARBO.piso(OX_CA + .4, -1.7) + .06, -1.7);
    const dentro = Math.hypot(P.x - ring.position.x, P.z - ring.position.z) < 1.4;
    if (dentro) m.t += dt;
    bar(dentro || m.t ? m.t / 9 : null);
    while (m.dicho < DICE_MONTA.length && m.t / 9 > DICE_MONTA[m.dicho][0]) { sub(DICE_MONTA[m.dicho][1], DICE_MONTA[m.dicho][2]); m.dicho++; Snd.punch(); }
    if (m.t >= 9) { ponCarbo(3); S.prado = Math.max(S.prado || 0, 3); m.hecho = true; Snd.metro('puertas'); return true; }
  },
  end(m) {
    ring.visible = false; ring.scale.setScalar(1); bar(null); quitaBulto(m);
    if (m.van) { m.van.keep = false; if (!m.hecho && P.car !== m.van && !m.van.dead && !m.van.burn && cars.includes(m.van)) removeCar(m.van); m.van = null; }
  },
  outro: [['chata', 'Pues entera impone. Mi primo se habría desmayado.', 'sorpresa'], ['wifi', 'Arranca a la primera. He visto el vídeo dos veces.', 'orgullo'], ['vera', 'Mañana de noche. Hoy se cena y se duerme.'], ['nico', 'Yo duermo. Tú, Tito, no toques el reloj.', 'ironia']] });
