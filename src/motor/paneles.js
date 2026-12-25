/* Ventanas con título, texto y botones; las usan tiendas, misiones y menús. */
import { $ } from '../nucleo/utiles.js';
import { releaseAll, save } from '../nucleo/eventos.js';
import { cambia } from '../nucleo/estado.js';
import { Snd } from './audio.js';
function openPanel(title, text, buttons) {
  cambia.paused(true); releaseAll(); Snd.engine(-1); Snd.siren(0);
  const p = $('panel'); p.textContent = '';
  const add = (tag, t, cls) => { const e = document.createElement(tag); e.textContent = t; if (cls) e.className = cls; p.appendChild(e); return e; };
  add('h2', title); if (text) add('p', text).style.whiteSpace = 'pre-line';
  for (const b of buttons) {
    if (b.input) { const n = add('input', '', 'txt'); n.id = b.input; n.placeholder = b.ph; n.setAttribute('aria-label', b.ph); n.value = b.v; n.maxLength = b.max; n.autocomplete = 'off'; continue; }
    const e = add('button', b.t, 'btn' + (b.main ? ' main' : ''));
    e.disabled = !!b.off; e.onclick = b.f; if (b.icon) { const i = document.createElement('img'); i.className = 'gunIcon'; i.alt = ''; i.src = b.icon; e.prepend(i); }
  }
  p.classList.add('on');
}
function closePanel() { $('panel').classList.remove('on'); cambia.paused(false); save(); }
const back = (t) => ({ t: t || 'Volver al juego', f: closePanel, main: true });

export { back, closePanel, openPanel };
