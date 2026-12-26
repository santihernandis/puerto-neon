import { dist } from '../../nucleo/utiles.js';
import { crime, toast } from '../../nucleo/eventos.js';
import { P, heat } from '../../nucleo/estado.js';
import { Snd } from '../../motor/audio.js';
import { mision } from '../../juego/encargos.js';
import { sede } from '../../juego/torre_rota.js';
import { bar } from '../ayudas.js';
const enCima = q => !P.inside && P.y > q.h - 2 && Math.hypot(P.x - q.x, P.z - q.z) < q.hw + 6;
mision({ name: '14 · Quiénes son', pay: 8000, brief: 'Los ordenadores del Consorcio están en la torre, pero la antena está en la azotea. Son doscientos metros. Se sube trepando o volando.',
  intro: [['robles', 'El Marqués firmaba, pero no mandaba. Mandaba ella. No puedo entrar ahí sin una orden.', 'serio'], ['nico', '¿Y yo sí?'], ['robles', 'Usted no me ha oído decir nada. Y la antena de la azotea no tiene contraseña.', 'ironia']],
  start(m) { m.t = 0; m.step = 0; const q = sede(); m.target = { x: q.x, z: q.z }; }, text: m => m.step === 2 ? 'Aléjate de la torre' : m.step ? 'No te muevas de la azotea: copiando' : 'Sube a la azotea de la primera torre, trepando o volando',
  update(m, dt) { const q = sede(); if (m.step < 2) { if (!enCima(q)) { if (m.step) { m.step = 0; bar(null); } return; } if (!m.step) { m.step = 1; toast('Conectado a la antena'); Snd.metro('pago'); } m.t += dt; bar(m.t / 12); if (m.t >= 12) { m.step = 2; bar(null); crime(Math.max(0, 32 - heat)); toast('¡Lo tienes!\nSaltó la alarma: sal de ahí'); Snd.alarm(); } } else if (dist(P, q) > 170 && P.y < 30) return true; },
  end() { bar(null); }, outro: [['robles', 'Desahucios, matones, tres incendios. Y un consejo de administración que lo votaba a mano alzada.', 'enfado'], ['nico', '¿Los puede detener?', 'duda'], ['robles', 'A los que no cenan con mi jefe, sí. A los demás, no.', 'triste']] });
