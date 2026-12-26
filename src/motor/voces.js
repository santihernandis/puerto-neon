/* Voces grabadas: cada frase es un mp3 de voces/, ligado a quién habla y a su texto. Se graban con herramientas/voces. */
import { GRABADAS } from '../contenido/voces.js';
import { Snd } from './audio.js';
// misma cuenta que en herramientas/voces/frases.js; las cifras no cambian la frase
const claveVoz = (q, t) => { let h = 2166136261; for (const c of q + '|' + t.replace(/\d+/g, '#')) h = Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0; return q + '_' + h.toString(36); };
const Voz = (() => {
  let si = localStorage.getItem('neonVoces') !== '0', ahora = null, turno = 0; const bajadas = new Map();
  const ficha = (q, t) => GRABADAS[claveVoz(q, t)];
  function baja(id) {      // guarda solo los últimos archivos, comprimidos
    let p = bajadas.get(id); if (p) bajadas.delete(id); else p = fetch('voces/' + id + '.mp3').then(r => { if (!r.ok) throw r.status; return r.arrayBuffer(); }).catch(() => { bajadas.delete(id); return null; });
    bajadas.set(id, p); if (bajadas.size > 14) bajadas.delete(bajadas.keys().next().value); return p;
  }
  // por dónde suena: escena de cerca, calle, radio del coche o altavoces de una estación
  function cadena(ac, out, modo) {
    const g = ac.createGain(), f = (t, hz, q) => { const n = ac.createBiquadFilter(); n.type = t; n.frequency.value = hz; if (q) n.Q.value = q; return n; }; let fin = g;
    const mas = n => { fin.connect(n); fin = n; }; g.gain.value = { cine: 1.9, calle: 1.5, radio: 1.5, metro: 1.15 }[modo] || 1.5;
    if (modo === 'radio') { mas(f('highpass', 170)); mas(f('lowpass', 6800)); }
    if (modo === 'metro') { mas(f('highpass', 420)); mas(f('lowpass', 3600)); const d = ac.createDelay(1), r = ac.createGain(); d.delayTime.value = .17; r.gain.value = .34; fin.connect(d); d.connect(r); r.connect(d); r.connect(out); }
    fin.connect(out); return g;
  }
  function calla() { turno++; const a = ahora; ahora = null; if (a && a.src) { a.src.onended = null; a.g.gain.setTargetAtTime(0, a.ac.currentTime, .025); a.src.stop(a.ac.currentTime + .12); } }
  return {
    get activas() { return si; }, cambia() { si = !si; localStorage.setItem('neonVoces', si ? '1' : '0'); if (!si) calla(); },
    // segundos que dura la frase, o 0 si no se va a oír
    dura(q, t) { const v = si && Snd.enabled && ficha(q, t); return v ? v[0] : 0; },
    prepara(l) { if (si && Snd.enabled) for (const [q, t] of l) if (ficha(q, t)) baja(claveVoz(q, t)); },
    di(q, t, modo, luego) {
      const v = si && Snd.enabled && ficha(q, t); calla(); if (!v) return false; let hay = false; const mio = turno, yo = { q, v, modo };
      Snd.con((ac, out) => { hay = true; ahora = yo; baja(claveVoz(q, t)).then(b => b && ac.decodeAudioData(b.slice(0))).then(b => {
        if (mio !== turno) return; if (!b) { ahora = null; if (luego) luego(); return; }
        const s = ac.createBufferSource(); s.buffer = b; yo.g = cadena(ac, out, modo); s.connect(yo.g); yo.src = s; yo.ac = ac; yo.t0 = ac.currentTime; s.onended = () => { if (ahora === yo) { ahora = null; if (luego) luego(); } }; s.start();
      }).catch(() => { if (ahora === yo) { ahora = null; if (luego) luego(); } }); }); return hay;
    },
    calla, get quien() { return ahora && ahora.q; }, get modo() { return ahora && ahora.modo; }, get esperando() { return !!ahora && !ahora.src; },
    // avance de la frase, de 0 a 1, y fuerza de la voz en este instante (0 a 1), para mover los labios
    get avance() { return ahora && ahora.src ? Math.min(1, (ahora.ac.currentTime - ahora.t0) / ahora.v[0]) : 0; },
    get fuerza() { if (!ahora || !ahora.src) return 0; const e = ahora.v[1], i = (ahora.ac.currentTime - ahora.t0) * 20, k = i | 0, n = j => parseInt(e[j] || '0', 36) / 35; return n(k) + (n(k + 1) - n(k)) * (i - k); },
  };
})();

export { Voz };
