/* Radio: cuatro emisoras originales con canciones generadas, locutores, cuñas y noticias de lo que vas liando */
import { Snd } from './audio.js';
const Radio = (() => {
  const hz = m => 440 * Math.pow(2, (m - 69) / 12), rnd = a => a[(Math.random() * a.length) | 0];
  /* ---------- parrilla ---------- */
  // canciones: título, artista, tono (nota MIDI), tempo, acordes en semitonos, semilla de la melodía
  const ST = [{ name: 'Radio apagada', off: true },
    { name: 'Chulapa FM', lema: 'La que te saca a bailar aunque vayas a por el pan', color: '#ff4fa0', style: 'dembow',
      hosts: { reme: ['Reme Verbena', 1.25, 1.12], tono: ['Toño Cascorro', .72, 1.02] },
      songs: [['Bonobús caducado', 'La Chispa de Embajadores', 57, 96, [0, -4, 3, -2], 11], ['Tu portero me conoce', 'Yeray del Tercero', 55, 92, [0, 5, -2, 3], 27], ['Ascensor pa’ dos', 'Las Mantonas', 59, 100, [0, -2, -4, -5], 42], ['Terraza hasta las tres', 'Kike Vermú y Noa Sol', 52, 94, [0, 3, -2, 5], 63], ['Limonada con hielo', 'La Chispa de Embajadores', 54, 98, [0, -4, -2, 0], 85]],
      charla: [
        [['reme', '¡Chulapa FM, corazones! Quien no mueva el hombro, que mueva el coche, que está en doble fila.'], ['tono', 'El mío está en triple, Reme. Es una instalación artística.']],
        [['tono', 'Me escribe una oyente: «Toño, mi vecino baila a las cuatro de la mañana». Señora, suba y enséñele, que lo hará mal.'], ['reme', 'Y llévese hielo, que nunca sobra.']],
        [['reme', 'Hoy regalamos dos entradas para la verbena a quien nos diga cuántos escalones tiene su casa.'], ['tono', 'Noventa y seis. Y los odio a todos, uno a uno, con su nombre.']],
        [['tono', 'He ido al gimnasio, Reme.'], ['reme', '¿A apuntarte?'], ['tono', 'A preguntar si tenían baño.']],
        [['reme', 'Consejo sentimental de las en punto: si te deja en visto, tú déjale en la glorieta.'], ['tono', 'Dando vueltas. Para siempre. Como mi primo en Cibeles.']]],
      jingle: ['Chulapa FM. ¡Arrima el hombro!', 'Chulapa FM. Noventa y siete punto olé.'] },
    { name: 'Neón FM', lema: 'Sintetizadores para conducir sin destino', color: '#3ee6e0', style: 'neon',
      hosts: { vega: ['Vega Nocturna', 1.0, .84] },
      songs: [['Glorieta infinita', 'Cabina 85', 57, 104, [0, -4, 3, -2], 5], ['Luces de la Castellana', 'Marina Láser', 52, 98, [0, 3, -4, -2], 19], ['Semáforo en ámbar', 'Los Módems', 54, 110, [0, 5, -4, -2], 33], ['Último metro', 'Cabina 85', 50, 92, [0, -2, 3, -4], 58]],
      charla: [
        [['vega', 'Son las tantas en la isla. Baja la ventanilla. Eso que huele es el mar. Y un poco el motor.']],
        [['vega', 'Alguien, en algún balcón, está mirando tu coche y se está inventando tu vida. No le decepciones.']],
        [['vega', 'Esta canción es para quien conduce por no volver a casa. Tu planta sigue viva. Llámala.']],
        [['vega', 'Los semáforos sueñan en ámbar. Yo también. Consultadlo con un profesional.']]],
      jingle: ['Neón FM. La noche tiene cable.'] },
    { name: 'Bajo Fondo', lema: 'Techno de sótano, humedad real', color: '#b7ff3c', style: 'techno',
      hosts: { kiko: ['Kiko Sótano', .55, .92] },
      songs: [['Fuga en el tercero B', 'Tubería', 38, 130, [0, 0, 3, -2], 7], ['Contador de la luz', 'DJ Rellano', 41, 134, [0, 0, -2, 1], 21], ['Obra sin licencia', 'Martillo Neumático', 36, 138, [0, 1, 0, -2], 49]],
      charla: [
        [['kiko', 'Bombo. … Más bombo. … Gracias.']], [['kiko', 'Me preguntan si pongo algo con letra. Sí. La ce. De ce-rrado.']],
        [['kiko', 'Ha venido la vecina a quejarse del ruido. Lleva tres horas bailando. Se llama Encarna. Es la mejor.']], [['kiko', 'Aviso: la salida de emergencia es también el guardarropa. Y la cocina.']]],
      jingle: ['Bajo Fondo. Agáchate.'] },
    { name: 'Radio Patio', lema: 'Todo lo que se oye por la ventana', color: '#ffd166', style: 'patio', habla: 1,
      hosts: { angus: ['Doña Angustias', 1.4, .98], fermin: ['Fermín, del quinto', .62, .9] },
      songs: [['Pasodoble del ascensor roto', 'Banda de la Escalera B', 57, 116, [0, 5, 7, 0], 3], ['Vermú de las doce', 'Trío Persiana', 60, 108, [0, -3, 5, 7], 15], ['Geranios en el tercero', 'Banda de la Escalera B', 55, 112, [0, 7, 5, 0], 37]],
      charla: [
        [['angus', 'Yo no soy de hablar, pero la del segundo ha tendido hoy dos albornoces. Dos. Y vive sola.'], ['fermin', 'Será que tiene frío, Angustias.'], ['angus', 'Frío, dice. Con lo que calienta el del taller.']],
        [['fermin', 'Llevo cuarenta años pidiendo que arreglen el ascensor.'], ['angus', 'Fermín, que vivimos en un bajo.'], ['fermin', 'Es por principios.']],
        [['angus', 'Receta de hoy: croquetas. Se hace la bechamel, se deja enfriar y se le dice a la nuera que no hay.'], ['fermin', 'A mí me han dicho que no hay.'], ['angus', 'Y no hay, Fermín.']],
        [['fermin', 'Un tal Marqués quería comprarme el piso. Le he dicho que incluye a mi cuñado.'], ['angus', '¿Y qué ha dicho?'], ['fermin', 'Que sube la oferta si se lo queda otro.']],
        [['angus', 'Han visto a uno conducir por la acera. No diré quién. Llevaba prisa, mala cara y un coche que no era suyo.'], ['fermin', 'Eso es medio barrio, Angustias.']]],
      jingle: ['Radio Patio. Suba el volumen, que el del cuarto está sordo.'] }];
  const CUÑAS = [
    'Inmobiliaria Zulo y Asociados. Estudio exterior: la cama está en la calle. Zulo. Porque respirar es opcional.', 'Seguros El Porsiacaso. Cubrimos todo, menos lo que le ha pasado a usted.', 'Taller Chapa Rápida. ¿Su coche parece un acordeón? Nosotros se lo afinamos. En efectivo.',
    'Gimnasio Escalera. Seis pisos, ningún ascensor, una sola cuota. Bueno, dos.', 'Agua Grifo Premium. La misma de siempre, pero en botella triste. Grifo Premium.', 'Academia Bocina. Aprenda a conducir en tres días. El cuarto, no salga de casa.', 'Croquetas La Suegra. Congeladas, como su mirada.'];
  // avisos según lo que hace el jugador
  const NOTICIA = {
    estrellas: ['Aviso de tráfico: mucha sirena por el centro. Alguien ha hecho algo y va deprisa.', 'Nos dicen que la policía busca a alguien. Si eres tú, sube el volumen y agacha la cabeza.'], muchas: ['Última hora: media comisaría detrás de un solo coche. Eso es popularidad y lo demás son cuentos.', 'Se ruega a la persona perseguida que gire a la derecha. Tenemos un oyente intentando dormir.'],
    explosion: ['¿Habéis oído eso? O es una explosión o la del cuarto ha vuelto a hacer alioli.', 'Eso ha sonado fuerte. Los cristales del estudio dicen hola.'], atraco: ['Han atracado un local del centro. El dependiente está bien. La caja, no tanto.', 'Atraco en la zona. Se busca a una persona con prisa y muchos billetes pequeños.'],
    tanque: ['Hay un tanque en la calle. Repito: un tanque. No, no tiene tique de la zona azul.'], mision: ['Un oyente nos cuenta que hoy le ha salido todo bien. Disfrútalo, que mañana es otro día.'], choque: ['Accidente leve en la zona. Los dos conductores dicen que venían por la derecha.'],
  };

  /* ---------- síntesis: sirve en directo y para grabar fuera de tiempo real ---------- */
  const VOCAL = { a: [800, 1200, 2700], e: [480, 1900, 2600], i: [300, 2300, 3000], o: [480, 850, 2600], u: [330, 750, 2400] };
  function mesa(ac, out) {
    const bus = ac.createGain(), cmp = ac.createDynamicsCompressor(), dl = ac.createDelay(1), fb = ac.createGain(), wet = ac.createGain(), lp = ac.createBiquadFilter(); cmp.threshold.value = -16; cmp.ratio.value = 4; bus.connect(cmp); cmp.connect(out);
    dl.delayTime.value = .31; fb.gain.value = .32; wet.gain.value = .3; lp.type = 'lowpass'; lp.frequency.value = 2400; wet.connect(dl); dl.connect(lp); lp.connect(fb); fb.connect(dl); lp.connect(bus);
    const nb = ac.createBuffer(1, ac.sampleRate / 2 | 0, ac.sampleRate), d = nb.getChannelData(0); let s = 9; for (let i = 0; i < d.length; i++) { s = (s * 16807) % 2147483647; d[i] = s / 1073741823 - 1; }
    const env = (t, a, v, len) => { const g = ac.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + len); return g; };
    const osc = (type, f, t, len, dest, det) => { const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); if (det) o.detune.value = det; o.connect(dest); o.start(t); o.stop(t + len + .03); return o; };
    const M = { bus, wet, ac,
      kick(t, v = .9, f = 150) { const g = env(t, .002, v, .28); osc('sine', f, t, .28, g).frequency.exponentialRampToValueAtTime(42, t + .1); g.connect(bus); },
      noise(t, v, len, type, f, q, w) { const s2 = ac.createBufferSource(), b = ac.createBiquadFilter(), g = env(t, .001, v, len); s2.buffer = nb; b.type = type; b.frequency.value = f; b.Q.value = q || .7; s2.connect(b); b.connect(g); g.connect(bus); if (w) g.connect(wet); s2.start(t, (t * 7.3) % .2); s2.stop(t + len + .02); },
      snare(t, v = .4) { M.noise(t, v, .16, 'highpass', 1500, .7, 1); const g = env(t, .001, v * .6, .09); osc('triangle', 210, t, .09, g).frequency.exponentialRampToValueAtTime(140, t + .07); g.connect(bus); },
      clap(t, v = .35) { for (const k of [0, .011, .024]) M.noise(t + k, v * .7, .035, 'bandpass', 1400, 1.4); M.noise(t + .03, v, .16, 'bandpass', 1300, 1, 1); },
      hat(t, v = .1, open) { M.noise(t, v, open ? .2 : .045, 'highpass', 8200); },
      bass(t, n, len, v = .32, type = 'sawtooth', cut = 420) { const g = env(t, .006, v, len), f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(cut * 3, t); f.frequency.exponentialRampToValueAtTime(cut * .6, t + len); f.Q.value = 5; osc(type, hz(n), t, len, f); osc('sine', hz(n), t, len, g); f.connect(g); g.connect(bus); },
      pad(t, notes, len, v = .05, cut = 1100) { const g = env(t, len * .3, v, len), f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = cut; for (const n of notes) for (const d of [-7, 7]) osc('sawtooth', hz(n), t, len, f, d); f.connect(g); g.connect(bus); g.connect(wet); },
      pluck(t, n, len, v = .12, type = 'square', cut = 2200) { const g = env(t, .003, v, len), f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(cut, t); f.frequency.exponentialRampToValueAtTime(cut * .3, t + len); osc(type, hz(n), t, len, f); f.connect(g); g.connect(bus); g.connect(wet); },
      // voz sintética que canta vocales: diente de sierra por tres formantes con vibrato
      voice(t, n, len, v, vow, from) { const g = env(t, .025, v, len), o = osc('sawtooth', hz(from || n), t, len, g); o.disconnect(); o.frequency.exponentialRampToValueAtTime(hz(n), t + Math.min(.07, len * .3)); const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = 5.6; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(hz(n) * .016, t + len); l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + len); VOCAL[vow].forEach((f, i) => { const b = ac.createBiquadFilter(), k = ac.createGain(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = 9; k.gain.value = [1, .7, .35][i] * 2.4; o.connect(b); b.connect(k); k.connect(g); }); g.connect(bus); g.connect(wet); },
    }; return M;
  }
  const SCALE = { dembow: [0, 3, 5, 7, 10], neon: [0, 2, 3, 7, 10], techno: [0, 1, 3, 7], patio: [0, 1, 4, 5, 7, 8, 11] };
  function motif(seed, style) {      // frases de 16 pasos: ritmo y grado de la escala
    let s = seed * 7919 + 13; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, sc = SCALE[style], out = [];
    for (let p = 0; p < 4; p++) { const f = []; let g = 2 + (r() * 3 | 0); for (let i = 0; i < 16; i++) { if (r() < (i % 4 === 0 ? .8 : i % 2 ? .22 : .5)) { g = Math.max(0, Math.min(sc.length * 2 - 1, g + ((r() * 5 | 0) - 2))); f.push([i, sc[g % sc.length] + 12 * (g / sc.length | 0), 'aeiou'[r() * 5 | 0]]); } } out.push(f); } return out;
  }
  const BARS = 44, part = b => b < 4 ? 'intro' : b < 12 ? 'verso' : b < 20 ? 'coro' : b < 24 ? 'puente' : b < 32 ? 'verso' : b < 40 ? 'coro' : 'fin';
  // un paso (semicorchea) de una canción
  function paso(M, style, song, mot, i, t, sp) {
    const [, , key, , ch] = song, bar = i >> 4, k = i % 16, P_ = part(bar), full = P_ === 'coro', c = ch[bar % 4], root = key + c, fill = bar % 4 === 3 && k > 11, sing = f => { for (const [q, n, v] of f) if (q === k) return [n, v]; };
    if (style === 'dembow') {
      if (P_ !== 'puente') { if (k % 4 === 0) M.kick(t, .85); if ([3, 6, 11, 14].includes(k)) M.snare(t, k % 8 === 6 ? .42 : .3); } if (P_ !== 'intro') M.hat(t, k % 2 ? .035 : .07); if (full && k % 4 === 2) M.hat(t, .09, true); if (fill) M.snare(t, .14 + (k - 11) * .06);
      if (P_ !== 'intro' && [0, 3, 6, 10, 12].includes(k)) M.bass(t, root - 24 + (k === 10 ? 7 : 0), sp * 2.6, .36, 'triangle', 300); if ([0, 3, 6, 8, 11, 14].includes(k)) for (const n of [0, 3, 7]) M.pluck(t, root + n, sp * 1.4, full ? .05 : .035, 'triangle', 2600);
      if (full && k % 2 === 0) { const n = [12, 15, 19, 15, 22, 19, 15, 12][k / 2]; M.pluck(t, root + n, sp * 1.8, .05, 'square', 3000); }
      const v = sing(mot[full ? bar % 2 : 2 + bar % 2]); if (v && P_ !== 'intro' && P_ !== 'fin') { M.voice(t, key + v[0] + (full ? 12 : 0), sp * 1.9, .2, v[1], key + v[0] - 2 + (full ? 12 : 0)); if (full) M.voice(t, key + v[0] + 7, sp * 1.8, .08, v[1]); } if ((bar === 3 || bar === 11) && k === 12) M.voice(t, key + 19, sp * 4, .24, 'e', key + 7);
    } else if (style === 'neon') {
      if (P_ !== 'puente') { if (k === 0 || k === 8 || (k === 10 && full)) M.kick(t, .75, 130); if (k === 4 || k === 12) { M.snare(t, .4); M.noise(t, .12, .4, 'lowpass', 2600, .7, 1); } if (k % 2 === 0) M.hat(t, .05); } if (fill && k % 2 === 0) M.pluck(t, 50 - k, .22, .3, 'sine', 900);
      if (k % 2 === 0) M.bass(t, root - 24 + (k % 4 === 2 ? 12 : 0), sp * 1.7, .24, 'sawtooth', full ? 700 : 380); if (k === 0) M.pad(t, [root, root + (c === 0 || c === 5 ? 3 : 4), root + 7, root + 12], sp * 16, .035, full ? 1700 : 900);
      if (P_ !== 'intro') M.pluck(t, root + [0, 7, 12, 15, 12, 7, 3, 7][k % 8] + 12, sp * 1.5, .035, 'sawtooth', 2600); const v = full && sing(mot[bar % 4]); if (v) M.pluck(t, key + v[0] + 24, sp * 3.4, .11, 'square', 3400);
    } else if (style === 'techno') {
      if (P_ !== 'puente' && k % 4 === 0) M.kick(t, 1, 170); if (k % 4 === 2 && bar > 3) M.hat(t, .13, true); if (bar > 7 && k % 8 === 4) M.clap(t, .28); if (full && k % 2) M.hat(t, .05); const a = mot[bar % 2].find(q => q[0] === k); if (k % 4) M.bass(t, root - 12, sp * .9, .16, 'sawtooth', 260 + 500 * Math.abs(Math.sin(bar * .4)));
      if (a) { const cut = 500 + 2600 * (.5 + .5 * Math.sin(i * .021)); M.pluck(t, key + a[1] + 12, sp * 1.3, .13, 'sawtooth', cut); } if (P_ === 'puente' && k % 2 === 0) M.noise(t, .04 + (bar - 20) * .05, .12, 'bandpass', 500 + i % 64 * 90, 2, 1); if (full && k === 0 && bar % 4 === 0) M.pad(t, [key + 24, key + 27, key + 31], sp * 10, .04, 900);
    } else {      // pasodoble de patio: bajo, acordes a contratiempo y trompeta con sordina
      const q = k % 8; if (q === 0 || q === 4) M.bass(t, root - 24 + (q ? 7 : 0), sp * 3, .28, 'triangle', 420); if (q === 2 || q === 6) for (const n of [0, 4, 7]) M.pluck(t, root + n, sp * 1.2, .05, 'triangle', 2400); if (q === 2 || q === 5 || q === 6) M.noise(t, .08, .05, 'highpass', 3200); if (q === 0) M.kick(t, .35, 90);
      if (P_ !== 'intro') { const v = sing(mot[bar % 4]); if (v) M.voice(t, key + v[0] + 12, sp * 2.8, .16, 'e', key + v[0] + 11); if (full && q % 2 === 0) M.pluck(t, root + [12, 16, 19, 16][q / 2], sp * 1.6, .04, 'sawtooth', 3200); }
    }
  }
  function sintonia(M, t, style) { const base = { dembow: 67, neon: 64, techno: 48, patio: 65 }[style]; [0, 4, 7, 12].forEach((n, i) => { M.pluck(t + i * .11, base + n, .3, .16, style === 'techno' ? 'sawtooth' : 'triangle', 4000); }); M.clap(t + .5, .3); M.voice(t + .55, base + 12, .6, .24, 'a', base + 5); return 1.3; }

  /* ---------- programación en directo ---------- */
  let escena = false, M = null, st = 1, on = false, cur = null, next = 0, i = 0, count = 0, talk = null, line = '', lineT = 0, cola = null, cool = 0, volver = null, tocadas = {};
  let voices = localStorage.getItem('neonVoces') !== '0'; const duckTo = v => { if (M && M.bus) M.bus.gain.setTargetAtTime(v, M.ac.currentTime, .12); };
  const can = () => voices && window.speechSynthesis && window.SpeechSynthesisUtterance;
  function calla() { talk = null; line = ''; if (window.speechSynthesis) speechSynthesis.cancel(); duckTo(.6); }
  function dilo(lines) { talk = { lines, k: -1, t: 0 }; duckTo(.2); }
  function frase() {      // siguiente frase del locutor; el rótulo sale siempre, la voz solo si el móvil la tiene
    talk.k++; if (talk.k >= talk.lines.length) { calla(); return; } const [who, text] = talk.lines[talk.k], h = (ST[st].hosts || {})[who]; line = (h ? h[0] + ': ' : '') + text; talk.t = 1.2 + text.length * .068; talk.busy = false;
    if (can() && Snd.enabled) { const u = new SpeechSynthesisUtterance(text), vs = speechSynthesis.getVoices().filter(v => /^es/i.test(v.lang)), list = vs.filter(v => /es[-_]ES/i.test(v.lang)).concat(vs); if (!list.length) return; const ks = Object.keys(ST[st].hosts || {}); u.voice = list[Math.max(0, ks.indexOf(who)) % list.length]; u.lang = u.voice.lang; u.pitch = h ? h[1] : 1; u.rate = h ? h[2] : 1.08; u.volume = .9; const me = talk; me.busy = true; me.t = talk.t * 1.9; u.onend = u.onerror = () => { if (talk === me) { me.busy = false; me.t = Math.min(me.t, .35); } }; speechSynthesis.speak(u); }
  }
  function pincha() { const s = ST[st]; if (s.off) { cur = null; return; } const n = tocadas[st] = ((tocadas[st] === undefined ? Math.random() * s.songs.length | 0 : tocadas[st] + 1)) % s.songs.length; cur = { song: s.songs[n], mot: motif(s.songs[n][5], s.style) }; i = 0; next = 0; }
  function siguiente() {      // entre canciones: locutores, sintonía o cuña
    count++; const s = ST[st]; if (count % 3 === 2) dilo([[null, rnd(CUÑAS)], [null, rnd(s.jingle)]]); else dilo(rnd(s.charla)); pincha();
  }
  return {
    ST, get name() { return ST[st].name; }, get on() { return on; }, get voices() { return voices; }, get station() { return st; }, get playing() { return cur && cur.song; }, get line() { return line; },
    toggleVoices() { voices = !voices; localStorage.setItem('neonVoces', voices ? '1' : '0'); if (!voices && window.speechSynthesis) speechSynthesis.cancel(); },
    start(v) { on = v; if (!v) calla(); else if (!cur) { pincha(); if (!ST[st].off) dilo([[null, rnd(ST[st].jingle)]]); } },
    next() { calla(); st = (st + 1) % ST.length; pincha(); if (!ST[st].off && on) { if (M) sintonia(M, M.ac.currentTime + .05, ST[st].style); next = M ? M.ac.currentTime + 1.3 : 0; dilo([[null, ST[st].name + '. ' + ST[st].lema + '.']]); } return ST[st].name; },
    event(k) { if (on && !ST[st].off && cool <= 0 && NOTICIA[k]) { cola = k; cool = 45; volver = 1.5; } },
    // se llama varias veces por segundo desde el audio
    tick(ac, out) {
      if (!on || ST[st].off || escena) return; if (!M || M.ac !== ac) { M = mesa(ac, out); M.bus.gain.value = .6; } if (!cur) pincha();
      const now = ac.currentTime, sp = 60 / cur.song[3] / 4; if (next < now) next = now + .05;
      while (next < now + .25) { paso(M, ST[st].style, cur.song, cur.mot, i, next, sp); i++; next += sp; if (i >= BARS * 16 || (ST[st].habla && i >= 16 * 16)) { siguiente(); break; } }
    },
    frame(dt, quiet, enEscena) {
      escena = !!enEscena;
      cool -= dt; if (!on) return; if (quiet) { if (talk) calla(); return; }
      if (cola && (volver -= dt) <= 0) { const hs = Object.keys(ST[st].hosts || {}); calla(); dilo([[hs[0], rnd(NOTICIA[cola])]]); cola = null; } if (talk && (talk.k < 0 || (talk.t -= dt) <= 0)) frase();
      if (M && Math.random() < dt * 2) M.bus.gain.setTargetAtTime(talk ? .2 : .6, M.ac.currentTime, .15);
    },
    // graba unos segundos en un búfer (para la web de revisión): empieza en el compás indicado
    async render(stN, n, bar, secs) { const ac = new OfflineAudioContext(1, 22050 * secs, 22050), m = mesa(ac, ac.destination), s = ST[stN], song = s.songs[n], mot = motif(song[5], s.style), sp = 60 / song[3] / 4; m.bus.gain.value = .75; let t = .05; if (bar === 0) t += sintonia(m, .05, s.style); for (let k = bar * 16; t < secs; k++, t += sp) paso(m, s.style, song, mot, k, t, sp); return ac.startRendering(); },
  };
})();

export { Radio };
