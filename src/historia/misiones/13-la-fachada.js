import { dist } from '../../nucleo/utiles.js';
import { talkScene, toast } from '../../nucleo/eventos.js';
import { P } from '../../nucleo/estado.js';
import { mision } from '../../juego/encargos.js';
import { sede } from '../../juego/torre_rota.js';
import { endGang, gang, place } from '../ayudas.js';
mision({ act: 'ACTO IV · Cristal', name: '13 · La fachada', duo: true, pay: 6000, brief: 'Un consorcio muy fino compra medio barrio. A La Chata le han hecho una oferta por la taberna, y la oferta la han traído cuatro tipos.',
  intro: [['chata', 'Ha venido un señor con corbata. Que si vendo. Le he dicho que no. Ahora han venido cuatro sin corbata.', 'enfado'], ['vera', '¿Siguen en la puerta?', 'serio'], ['chata', 'Rompiéndome las macetas.'], ['nico', 'Las macetas no, hombre.', 'ironia']],
  start(m) { const t = place('taberna'), e = (a, b) => [t.x + t.nx * a - t.nz * b, t.z + t.nz * a + t.nx * b]; m.thugs = gang([e(3, 2), e(4, -2), e(6, 4), e(6.5, -4)]); m.step = 0; m.target = m.thugs[0]; }, text: m => m.step ? 'Devuélvele la carpeta a su dueña: torre del Consorcio Almena' : `Echa a los matones de la taberna (quedan ${m.thugs.filter(k => !k.down).length})`,
  update(m) {
    if (!m.step) { const k = m.thugs.find(k => !k.down); if (k) { m.target = k; return; } m.step = 1; const q = sede(); m.target = { x: q.x, z: q.z + q.hd + 9 }; toast('Se les ha caído una carpeta:\n«Consorcio Almena»'); return; }
    if (!m.done && !P.inside && dist(P, m.target) < 12 && P.y < 4) { m.done = true; talkScene([['regina', 'Esa carpeta es mía. Qué detalle traérmela en persona.', 'orgullo'], ['vera', 'Y sus matones, en ambulancia.', 'enfado'], ['regina', 'Yo no tengo matones, querida. Tengo proveedores.', 'ironia'], ['nico', 'La taberna no se vende.', 'serio'], ['regina', 'Todo se vende. Lo único que cambia es cuánto duele.', 'serio']], () => { m.over = true; }); } if (m.over) return true;
  }, end: endGang, outro: [['chata', 'Regina Almena. El Marqués le llevaba el café, para que os hagáis una idea.', 'miedo']] });
