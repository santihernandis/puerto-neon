/* Primer golpe al Prado, de noche y por dentro. Todo sale bien hasta la puerta redonda: el apagado estaba en hora de invierno. */
import { clamp, dist } from '../../nucleo/utiles.js';
import { talkScene, toast } from '../../nucleo/eventos.js';
import { SITIOS_S } from '../../contenido/museo_sotano.js';
import { P, S, wanted } from '../../nucleo/estado.js';
import { interiors } from '../../juego/interiores.js';
import { mision } from '../../juego/encargos.js';
import { sub } from '../historia.js';
import { bar, place, ring } from '../ayudas.js';
import { OX_S, puertaS, salaDeS } from '../../juego/museo/sotano_plano.js';
import { mueveBoveda, rearmaBoveda } from '../../juego/museo/boveda_puerta.js';
import { PRADO_S, reiniciaSotano, suenaAlarmaS } from '../../juego/museo/sotano.js';

const APERTURA = 13;      // segundos hasta que el reloj del museo da la hora
const DICE_PUERTA = [[.5, 'wifi', 'Estoy dentro. Pernos fuera… uno, dos… siete. Qué gusto.'], [4.6, 'vera', 'Se mueve. Nico, se mueve.'], [8.2, 'wifi', 'Luz fuera a las tres en punto. Quedan sesenta minutos larguísimos.'], [11.2, 'nico', 'Tito. En la pared pone que son las cuatro.']];
// qué toca ahora, según lo que ya se lleve encima
function tocaAhora() {
  if (!PRADO_S.tarjeta) return ['Coge la tarjeta de seguridad en las oficinas', SITIOS_S.tarjeta_ofi];
  if (!PRADO_S.clave) return ['Abre la caja fuerte de Dirección: dentro está el código', SITIOS_S.caja_dir];
  if (!PRADO_S.gasPurgado) return ['Cierra la rueda del gas en climatización', SITIOS_S.valvula_gas];
  const p = puertaS('s_paso_esc');
  return [p.abierta ? 'Ponte delante de la puerta redonda' : 'Cruza los láseres despacio y abre la esclusa', p.abierta ? [2.6, -18.5] : [p.x, p.z + 1]];
}
const enSotano = () => P.inside === PRADO_S, enPrado = () => enSotano() || P.inside === interiors.prado;

mision({ name: '21 · Horario de invierno', duo: true, pay: 0, brief: 'De noche y por dentro. Tito Wifi abre la cámara a distancia: el museo se queda sin luz a las tres, y la puerta redonda con él. Llevad calma. Y un chaleco.',
  intro: [['wifi', 'A las tres en punto el museo reinicia la luz. Durante un minuto, la puerta redonda no sabe quién es.', 'orgullo'], ['vera', '¿Y nosotros?', 'duda'], ['wifi', 'Vosotros delante. Yo la abro desde aquí, vosotros prendéis la mecha y a desayunar churros.', 'alegre'], ['nico', '¿Has comprobado la hora?', 'duda'], ['wifi', 'Nico, por favor. Soy un profesional.', 'orgullo']],
  start(m) { m.step = 0; m.t = 0; m.dicho = 0; m.target = place('prado'); reiniciaSotano(); PRADO_S.remota = true; S.time = 22.5; toast('Esa misma noche'); },
  text: m => ['Entra en el museo', 'Baja al sótano por la rotonda, el taller o el montacargas', enSotano() ? tocaAhora()[0] : 'Vuelve al sótano', 'No te separes de la puerta', 'Sal del museo como puedas', wanted ? 'Despista a la policía' : 'Vuelve a la taberna (V)'][m.step],
  update(m, dt) {
    if (m.step > 0 && m.step < 4 && !enPrado()) return 'Has salido del museo antes de tiempo';
    if (m.step > 1 && m.step < 4 && PRADO_S.alarma && !m.fallo) return 'Ha saltado la alarma';
    if (m.step === 0) { if (P.inside === interiors.prado) { m.step = 1; m.target = null; sub('vera', 'Un vigilante, una linterna. No le des la noche.'); } return; }
    if (m.step === 1) { if (enSotano()) { m.step = 2; sub('wifi', 'Os veo. Tarjeta, código, gas y puerta. En ese orden, que me conozco.'); } return; }
    if (m.step === 2) {
      ring.visible = enSotano(); if (!ring.visible) return;
      const [, q] = tocaAhora(); ring.position.set(OX_S + q[0], .1, q[1]);
      const x = P.x - OX_S, s = salaDeS(x, P.z);
      if (s && s.id === 's_esclusa' && Math.hypot(x - 2.6, P.z + 18.5) < 2) { m.step = 3; m.t = 0; ring.visible = false; }
      return;
    }
    if (m.step === 3) {
      m.t += dt; bar(m.t / APERTURA);
      while (m.dicho < DICE_PUERTA.length && m.t > DICE_PUERTA[m.dicho][0]) { sub(DICE_PUERTA[m.dicho][1], DICE_PUERTA[m.dicho][2]); m.dicho++; }
      mueveBoveda(clamp(m.t / APERTURA, 0, 1) * .8);
      if (m.t < APERTURA) return;
      bar(null); m.fallo = true; m.step = 4; rearmaBoveda(); PRADO_S.oscuro = true; suenaAlarmaS('La puerta se ha rearmado');
      talkScene([['wifi', 'A ver. No os enfadéis.', 'miedo'], ['vera', 'Tito.', 'enfado'], ['wifi', 'He puesto la hora de invierno.', 'triste'], ['nico', '¡Corre!', 'miedo']]);
      return;
    }
    if (m.step === 4) { if (enPrado()) return; m.step = 5; sub('vera', 'Fuera. Estamos fuera. Lo mato.'); }
    m.target = wanted ? null : place('taberna');
    if (!wanted && (P.inside ? P.inside.id === 'taberna' : dist(P, m.target) < 6)) { S.prado = Math.max(S.prado || 0, 2); return true; }
  },
  end() { ring.visible = false; bar(null); mueveBoveda(0); reiniciaSotano(); },
  outro: [['wifi', 'Cambian la hora dos veces al año. Es una convención social.', 'triste'], ['vera', 'Una hora, Tito. Teníamos que llegar una hora más tarde.', 'enfado'], ['wifi', 'Antes. Más tarde. Es que nadie se aclara.', 'duda'], ['nico', 'Esa puerta ya no se abre. Le han doblado la guardia.', 'serio'], ['chata', '¿Y por abajo?', 'duda'], ['nico', 'Por abajo es piedra, Chata.', 'triste'], ['chata', 'Pared con pared con el museo estaba la carbonería de mi primo. Y el sótano era más hondo que sus deudas.', 'ironia']] });
