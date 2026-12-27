/* Sigilo: cómo ven y oyen los vigilantes, qué hacen cuando sospechan, las cámaras que avisan por radio y las patrullas de la planta noble.
   Estados de cada guardia (p.sig.e): normal · sospecha (se para, mira y va al último sitio) · busca (por parejas) · halla (ha visto un cuerpo) · herido (va a pedir ayuda). Después, la alarma del banco. */
import { angDiff, clamp, dist, pick, rand } from '../../nucleo/utiles.js';
import { save, toast } from '../../nucleo/eventos.js';
import { SITIOS_B } from '../../contenido/banco.js';
import { P, S, T, armed, peds } from '../../nucleo/estado.js';
import { scene } from '../../motor/escena.js';
import { Batch, canvasTex } from '../../motor/gfx.js';
import { LS } from '../../motor/luz_sala.js';
import { Snd } from '../../motor/audio.js';
import { burst } from '../../motor/efectos.js';
import { walkTo } from '../../personajes/peatones.js';
import { bubble } from '../../personajes/gestos.js';
import { OX_B, alturaB, salaDe, tapado_ } from '../banco_plano.js';
import { OB } from '../banco_obra.js';
import { zonaBanco } from './registro.js';
import { KIT } from './kit.js';
import { ponChaleco } from './sigilo_equipo.js';
import { CS, cadaCuerpos, limpiaCuerpos, muebleCarros, sitioCs } from './sigilo_cuerpos.js';
const SG = { bk: null, ind: new Map(), tex: {}, paso: 0, cam: 0, luzT: 0, aviso: '', avisoT: 0, falsa: 0, llamada: null, cub: null, sombra: false, cosas: {}, novato: true }, ALCANCE_S = 13;
const vivoS = p => p.room === SG.bk && p.agente && !p.down && !(p.sig && (p.sig.muerto || p.sig.preso)), guardiasS = () => peds.filter(p => vivoS(p) && !p.ido);
const FRASES_S = {
  visto: ['¿Eh? ¿Quién anda ahí?', 'He visto algo moverse.', 'Oiga. ¿Usted de qué planta es?', '¿Hay alguien?'], ruido: ['¿Qué ha sido eso?', 'Eso no ha sido la tubería.', 'He oído algo.'], radio: ['Recibido, central. Voy a mirar.', 'Voy yo. Me pilla de camino.'], falta: ['No contesta. Voy a ver.', 'Este se ha dormido otra vez…'],
  camara: ['¿Quién ha roto la cámara?', 'Pues sí: hecha polvo.'], plomos: ['Otra vez los plomos…', 'Ya voy yo a la luz.'], nada: ['Nada. Las ratas otra vez.', 'Serán las cañerías.', 'Me estoy haciendo mayor.', 'Falsa alarma. Sigo la ronda.'], busca: ['Aquí hay alguien. ¡Vente conmigo!', 'Que no se mueva nadie. Buscad.'], pareja: ['Voy contigo.', 'Yo te cubro.'], nohay: ['Aquí ya no está. Cada uno a lo suyo.', 'Limpio. De momento.'], cuerpo: ['¡Compañero! ¿Me oyes?', '¡Eh, hay alguien en el suelo!'], herido: ['¡Me han dado! ¡Central…!', '¡Aquí! ¡Está aquí!'], suelo: ['¿Se le ha caído algo?', '¿Se encuentra bien ahí abajo?'],
};
const diceS = (p, k, cls) => { const t = pick(FRASES_S[k]); bubble(p, t, cls); radioS(t); };
// con la radio robada se oye todo lo que dicen, estén donde estén
const radioS = t => { if (SG.bk.radio) { SG.aviso = '📻 «' + t + '»'; SG.avisoT = T + 4; } };
const chispaS = () => Snd.con((ac, sal) => { const t = ac.currentTime; for (const [w, f, l] of [[0, 1900, .05], [.07, 2350, .05], [.3, 1500, .04]]) { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'square'; o.frequency.value = f; g.gain.setValueAtTime(.022, t + w); g.gain.setValueAtTime(0, t + w + l); o.connect(g); g.connect(sal); o.start(t + w); o.stop(t + w + l + .01); } });

/* ---------- ver ---------- */
// luz que llega a un punto, de 0 a 1 o más; con los plomos bajados o la alarma, menos
function luzEn(x, z) { const l = SG.bk.luz; if (!l || !l.da) return 1; const i = Math.floor((x - l.x0) / .25), j = Math.floor((z - l.z0) / .25); if (i < 0 || j < 0 || i >= l.nx || j >= l.nz) return 0; const k = (j * l.nx + i) * 4, m = (l.da[k] + l.da[k + 1] + l.da[k + 2]) / 765; return m * m * 4 * (LS.corte === undefined ? 1 : LS.corte); }
// ¿hay un mueble en medio? Los altos tapan siempre; los parapetos (0,8 a 1,5 m), a quien está agachado justo detrás
function muebleEnMedio(a, b, agachado) {
  const dx = b.x - a.x, dz = b.z - a.z, D = Math.hypot(dx, dz) || .01, X0 = Math.min(a.x, b.x), X1 = Math.max(a.x, b.x), Z0 = Math.min(a.z, b.z), Z1 = Math.max(a.z, b.z);
  for (const s of SG.bk.boxes) {
    if (s.h < .78 || s.h < 1.5 && !agachado || s.x1 < X0 || s.x0 > X1 || s.z1 < Z0 || s.z0 > Z1) continue; let t0 = 0, t1 = 1;
    for (const [o, d, m, M] of [[a.x, dx, s.x0, s.x1], [a.z, dz, s.z0, s.z1]]) { if (Math.abs(d) < 1e-6) { if (o < m || o > M) t0 = 2; continue; } let p = (m - o) / d, q = (M - o) / d; if (p > q) [p, q] = [q, p]; t0 = Math.max(t0, p); t1 = Math.min(t1, q); }
    if (t0 >= t1) continue; if (s.h >= 1.5) return s; if ((1 - t1) * D < 2.6 && t0 * D > .9) return s;
  }
  return null;
}
const armaEnMano = () => P.aimT > 0 && armed(), disfrazS = () => !!(SG.bk.golpe && SG.bk.golpe.plan === 'disfraz');
// cuánto desentonas donde estás: 0, nada
const malS = () => { if (P.dead || P.oculto) return 0; if (armaEnMano() || P.arrastra) return 1.5; if (disfrazS()) return 0; const s = salaDe(P.x - OX_B, P.z); return s ? [0, .75, 1][s.zona] : 1; };
function veS(p, o = P) {
  const d = dist(p, o), yo = o === P, sig = p.sig, alerta_ = sig && sig.e !== 'normal', al = ALCANCE_S * (yo ? (SG.bk.uniforme && !armaEnMano() ? .35 : 1) * (SG.sombra ? .5 : 1) * (P.agachado ? .8 : 1) : .8) * (alerta_ ? 1.2 : 1); if (d > al) return 0;
  if (Math.abs(angDiff(Math.atan2(o.x - p.x, o.z - p.z), p.a)) > (d < 2 ? yo && P.agachado ? 1.35 : 1.8 : 1.05)) return 0; if (tapado_(p, o) || muebleEnMedio(p, o, yo && P.agachado)) return 0;
  return clamp(1.5 - d / 11, .4, 1.4) * (yo && SG.sombra ? .55 : 1) * (yo && P.agachado ? .7 : 1);
}
/* ---------- oír ---------- */
// lo que cuesta que el ruido llegue a cada sala: metros de más por cada puerta que cruza
function ecosS(x, z) {
  const s0 = salaDe(x - OX_B, z), C = new Map(); if (!s0) return C; const cola = [[0, s0]]; C.set(s0, 0);
  while (cola.length) { cola.sort((a, b) => a[0] - b[0]); const [c, s] = cola.shift(); if (c > C.get(s)) continue; for (const p of s.px) { const o = p.a === s ? p.b : p.a, n = c + (/hueco|arco/.test(p.tipo) || p.k > .5 ? 1.5 : p.tipo === 'rejilla' ? 2 : /ventanilla|vidrio/.test(p.tipo) ? 3.5 : 6); if (n < 45 && !(C.get(o) <= n)) { C.set(o, n); cola.push([n, o]); } } }
  return C;
}
// tipo: pasos, golpe, mudo, cristal, tiro. r: metros a los que se oye en la misma sala
function ruidoSg(x, z, r, tipo) {
  if (!SG.bk || SG.bk.alarma || P.inside !== SG.bk) return; const C = ecosS(x, z);
  for (const p of peds) {
    if (p.room !== SG.bk || p.down || p.f && p.f.q === 'cliente' || p.sig && (p.sig.preso || p.sig.muerto)) continue; const s = salaDe(p.x - OX_B, p.z), c = s && C.get(s); if (c === undefined || c === null) continue; const d = Math.hypot(p.x - x, p.z - z) + c; if (d > r) continue;
    if (tipo === 'tiro') return SG.bk.suena('Han oído un disparo'); if (!p.agente || p.ido || tipo === 'pasos' && !malS()) continue; const g = sigDe(p); if (g.e === 'halla' || g.e === 'herido' || g.ve > 0) continue;
    if (g.e === 'busca') { g.pts[0] = [x, z]; continue; } if (g.e === 'sospecha' && g.por === 'ruido') { g.x = x; g.z = z; g.d = Math.min(.7, g.d + .06); continue; } sospechaS(p, x, z, 'ruido');
  }
}

/* ---------- los estados ---------- */
const sigDe = p => p.sig || (p.sig = { e: 'normal', d: 0, ve: 0, vt: -9, t: 0, x: 0, z: 0, pts: [] });
function sospechaS(p, x, z, por, corre) { const g = sigDe(p); Object.assign(g, { e: 'sospecha', por, x, z, fase: corre ? 'va' : 'mira', t: corre ? 22 : 1.3, v: corre ? 2.9 : 1.9 }); g.d = Math.max(g.d, .3); diceS(p, por, por === 'visto' ? 'ira' : ''); if (por === 'visto') Snd.metro('pago'); else if (corre) chispaS(); p.act = null; }
const calmaS = (p, k) => { const g = sigDe(p); g.e = 'normal'; g.d = 0; if (k) diceS(p, k); };
// los más cercanos por dentro, contando puertas
function cercanosS(x, z, n, sin) { const C = ecosS(x, z), q = guardiasS().filter(p => p !== sin && !/halla|herido/.test(sigDe(p).e)).map(p => [Math.hypot(p.x - x, p.z - z) + (C.get(salaDe(p.x - OX_B, p.z)) ?? 60), p]).sort((a, b) => a[0] - b[0]); return q.slice(0, n).map(a => a[1]); }
const libreS = (x, z) => SG.bk.pisable(x, z) && !SG.bk.boxes.some(b => x > b.x0 - .35 && x < b.x1 + .35 && z > b.z0 - .35 && z < b.z1 + .35);
function rincones(x, z) {      // dónde mirar: el último sitio, su sala y las de al lado
  const s = salaDe(x - OX_B, z), L = [[x, z]]; if (!s) return L; const en = (q, n) => { for (let i = 0, k = 0; i < 30 && k < n; i++) { const a = OX_B + rand(q.x0 + .9, q.x1 - .9), b = rand(q.z0 + .9, q.z1 - .9); if (libreS(a, b) && L.every(e => Math.hypot(e[0] - a, e[1] - b) > 2.5)) { L.push([a, b]); k++; } } };
  if (s.id !== 'conducto') en(s, 2); for (const p of s.px) if (L.length < 6 && /libre|hueco|tarjeta|arco/.test(p.tipo)) en(p.a === s ? p.b : p.a, 1); return L;
}
function buscaS(p, x, z) {
  const m = cercanosS(p.x, p.z, 1, p)[0], pts = rincones(x, z), t = T + 32; for (const [q, lado, k] of [[p, 0, 'busca'], [m, 1, 'pareja']]) if (q) { Object.assign(sigDe(q), { e: 'busca', pts: pts.map(a => [...a]), lado, socio: q === p ? m : p, t: 0, hasta: t, x, z }); q.act = null; diceS(q, k, k === 'busca' ? 'ira' : ''); } chispaS();
}
// qué nota cada uno; una vez por fotograma
function percibe(p, dt) {
  const g = sigDe(p); if (g.muerto || g.preso) { g.ve = 0; return; } const BK_ = SG.bk;
  if (p.hp < p.hp0 && g.e !== 'herido') { Object.assign(g, { e: 'herido', t: 1.7, x: P.x, z: P.z }); p.hp0 = p.hp; diceS(p, 'herido', 'ira'); } else if (p.hp < p.hp0) p.hp0 = p.hp; if (g.e === 'herido') { p.flee = 0; p.act = null; }
  if ((g.cu = (g.cu || rand(0, .25)) - dt) < 0) { g.cu = .25; if (g.e !== 'halla') for (const b of CS.cuerpos) if (!b.visto && !b.oculto && b !== P.arrastra && b.r.t > .5) { const s = sitioCs(b), d = dist(p, s); if (d < (luzEn(s.x, s.z) < .16 ? 4 : 9) && veS(p, s)) { b.visto = true; Object.assign(g, { e: 'halla', t: 2.4, x: s.x, z: s.z }); p.act = null; diceS(p, 'cuerpo', 'miedo'); break; } } }
  if (!p.agente) { if (g.e === 'halla' && (g.t -= dt) < 0) BK_.suena('Han encontrado a alguien en el suelo'); return; } if (p.ido) return;
  const mal = malS(); g.ve = P.dead || P.oculto ? 0 : mal ? veS(p) : 0;
  if (g.ve) { g.vt = T; g.x = P.x; g.z = P.z; if (g.e !== 'halla' && g.e !== 'herido') g.d += dt * mal * .52 * g.ve * (P.speed > 7 ? 1.35 : 1) * (g.e === 'busca' ? 1.6 : 1); if (g.e === 'normal' && g.d >= .3) sospechaS(p, P.x, P.z, 'visto'); if (g.d >= 1) return BK_.suena(armaEnMano() ? 'Han visto el arma' : P.arrastra ? 'Te han visto arrastrar un cuerpo' : 'Te ha descubierto un vigilante'); if (g.e === 'busca') g.pts[0] = [P.x, P.z]; }
  else if (T - g.vt > 1) { g.d = Math.max(g.e === 'normal' ? 0 : .3, g.d - dt * .1); if (g.e === 'sospecha' && g.por === 'visto' && g.d > .62) buscaS(p, g.x, g.z); }
  if (!mal && P.agachado && !P.oculto && !(SG.suelo > T) && dist(p, P) < 6 && veS(p)) { SG.suelo = T + 40; diceS(p, 'suelo'); }      // agacharse en medio del patio también llama la atención
}
const miraS = (p, x, z, dt) => { p.speed = 0; p.a += angDiff(Math.atan2(x - p.x, z - p.z), p.a) * Math.min(1, dt * 6); };
const oteaS = (p, g, dt) => { p.speed = 0; p.pose = 'alerta'; p.a += Math.sin(T * 1.6 + (p.phase || 0)) * 1.5 * dt; };
// mueve al guardia mientras no está en su ronda; devuelve true si se ocupa
function vigilaS(p, dt) {
  if (!SG.bk || p.ido) return false; const g = sigDe(p); if (g.e === 'normal') return false; p.sit = false; p.att = 0;
  if (g.e === 'herido') { miraS(p, g.x, g.z, dt); p.pose = 'llama'; if ((g.t -= dt) < 0) SG.bk.suena('Un vigilante ha dado el aviso'); return true; }
  if (g.e === 'halla') { if (Math.hypot(g.x - p.x, g.z - p.z) > 1.3 && g.t > 1.1) walkTo(p, g.x, g.z, 4.6, dt); else { miraS(p, g.x, g.z, dt); p.pose = 'llama'; } if ((g.t -= dt) < 0) SG.bk.suena('Han encontrado un cuerpo'); return true; }
  if (g.ve > 0 && g.d > .3) { miraS(p, P.x, P.z, dt); p.pose = g.d > .6 ? 'encara' : 'alerta'; if (g.e === 'sospecha') { g.por = 'visto'; g.fase = 'mira'; g.t = .7; } return true; }
  if (g.e === 'sospecha') {
    const e = Math.hypot(g.x - p.x, g.z - p.z); g.t -= dt;
    if (g.fase === 'mira') { miraS(p, g.x, g.z, dt); p.pose = 'alerta'; if (g.t < 0) { g.fase = 'va'; g.t = 16; } return true; }
    if (g.fase === 'va') { if (e > (g.por === 'camara' ? 2 : 1.2) && g.t > 0) walkTo(p, g.x, g.z, g.v || 1.9, dt); else { g.fase = 'otea'; g.t = 3.4; } return true; }
    oteaS(p, g, dt); if (g.t > 0) return true;
    if (g.por === 'camara') buscaS(p, g.x, g.z); else if (g.por === 'plomos') { SG.bk.luzOff = 0; Snd.metro('cierra'); calmaS(p, 'nada'); } else calmaS(p, 'nada'); return true;
  }
  // búsqueda: los dos van a los mismos sitios, uno a cada lado
  if (T > g.hasta || !g.pts.length || g.socio && !vivoS(g.socio) && g.lado) { calmaS(p, g.lado ? null : 'nohay'); return true; } const q = g.pts[0], e = Math.hypot(q[0] - p.x, q[1] - p.z), o = g.lado * 1.1, X = q[0] + o, Z = q[1] + (g.lado ? .5 : 0), va = g.lado && libreS(X, Z) ? [X, Z] : q;
  if (e > 1.5 && !(g.t > 0) && (g.at = (g.at || 0) + dt) < 12) { walkTo(p, va[0], va[1], 2.9, dt); return true; } if (!(g.t > 0)) g.t = 1.7; oteaS(p, g, dt); if ((g.t -= dt) <= 0) { g.pts.shift(); g.at = 0; } return true;
}

/* ---------- cámaras ---------- */
function camarasS(dt, on) {
  const BK_ = SG.bk, mal = malS(); SG.cam = 0; for (const c of OB.camaras) {
    c.ve = false; if (c.rota) { if (c.revisa && T > c.revisa) { const q = cercanosS(c.px, c.pz, 1)[0]; if (q) { c.revisa = 0; sospechaS(q, c.px, c.pz, 'camara', true); } else c.revisa = T + 4; } continue; }
    if (on && mal && !BK_.uniforme) { const d = Math.hypot(c.x - P.x, c.z - P.z); c.ve = d < c.al * (SG.sombra ? .6 : 1) && Math.abs(alturaB(c.x - OX_B, c.z) - BK_.piso(P.x, P.z)) < 2 && Math.abs(angDiff(Math.atan2(P.x - c.x, P.z - c.z), c.a)) < .42 && !tapado_({ x: c.x + (P.x - c.x) * .06, z: c.z + (P.z - c.z) * .06 }, P) && !muebleEnMedio(c, P, false); }
    c.s = clamp((c.s || 0) + (c.ve ? dt * mal : -dt * .25), 0, 9); if (!c.s) { c.av = 0; continue; } SG.cam = Math.max(SG.cam, c.s);
    if (!c.av && c.s > .85) {      // no salta la alarma: la central manda a mirar a los dos que estén más cerca
      c.av = T; c.desde = c.s; const q = cercanosS(P.x, P.z, 2); q.forEach((p, i) => { if (sigDe(p).e !== 'busca') sospechaS(p, P.x + i * .8, P.z, 'radio', true); }); chispaS(); toast(q.length ? `Te ha visto una cámara.\n${q.length > 1 ? 'Mandan a dos vigilantes' : 'Mandan a un vigilante'} a mirar` : 'Te ha visto una cámara', 2.6); radioS('Movimiento en ' + ((salaDe(P.x - OX_B, P.z) || {}).n || 'el banco') + '. Id a mirar.');
    } else if (c.av && c.ve && T - c.av > 4 && c.s > c.desde + 3) return BK_.suena('Te sigue viendo una cámara');
  }
}
// disparar a una cámara: la que quede en la línea de tiro
function apuntaCamara(aim, best, rango) {
  if (!SG.bk || SG.bk.alarma && best || !OB.camaras) return null; let q = null, s = best ? Math.abs(angDiff(Math.atan2(best.x - P.x, best.z - P.z), aim)) * .5 : .34;
  for (const c of OB.camaras) { const d = Math.hypot(c.x - P.x, c.z - P.z); if (c.rota || d > Math.min(rango, 18) || Math.abs(alturaB(c.x - OX_B, c.z) - SG.bk.piso(P.x, P.z)) > 2) continue; const o = Math.abs(angDiff(Math.atan2(c.x - P.x, c.z - P.z), aim)); if (o < s && !tapado_({ x: c.x + (P.x - c.x) * .06, z: c.z + (P.z - c.z) * .06 }, P)) { s = o; q = c; } }
  if (!q) return null; const v = q.c.getWorldPosition(new THREE.Vector3()); return { x: v.x, y: v.y, z: v.z, c: q };
}
function rompeCamara(c, mudo) {
  if (c.rota) return; const v = c.c.getWorldPosition(new THREE.Vector3()); c.rota = true; c.ve = false; c.s = c.av = 0; c.v.visible = false; c.c.rotation.set(1.15, c.a + .3, .5); c.luz.color.set('#1a1c1e'); burst(v.x, v.y, v.z, ['#ffd27a', '#9fd8ff', '#cfd6da'], 12, 2.6, .05);
  const d = [2, 3, 4, 5].map(k => [c.x + Math.sin(c.a0) * k, c.z + Math.cos(c.a0) * k]).find(q => libreS(...q)) || [c.x, c.z]; c.px = d[0]; c.pz = d[1]; c.revisa = T + 6; ruidoSg(c.x, c.z, 5, 'cristal'); if (mudo) toast('Cámara rota.\nEn la central verán la pantalla negra', 2.6);
}

/* ---------- señales: sobre la cabeza y en el panel ---------- */
const NIVEL_S = { sospecha: ['?', '#ffd24a'], busca: ['¿?', '#ff9a3c'], halla: ['!', '#ff4b4b'], herido: ['!', '#ff4b4b'], ojo: ['•', '#f4f1e6'] };
function signoS(e, n) {
  const k = e + n; return SG.tex[k] || (SG.tex[k] = new THREE.SpriteMaterial({ depthTest: false, depthWrite: false, transparent: true, toneMapped: false, map: canvasTex(64, 64, g => {
    const [t, c] = NIVEL_S[e]; g.clearRect(0, 0, 64, 64); g.fillStyle = '#0d1014d8'; g.beginPath(); g.arc(32, 32, 27, 0, 7); g.fill(); g.lineWidth = 6; g.strokeStyle = '#ffffff30'; g.beginPath(); g.arc(32, 32, 27, 0, 7); g.stroke(); g.strokeStyle = c; g.beginPath(); g.arc(32, 32, 27, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * n / 6); g.stroke();
    g.fillStyle = c; if (e === 'ojo') { g.lineWidth = 4; g.beginPath(); g.ellipse(32, 32, 15, 9, 0, 0, 7); g.stroke(); g.beginPath(); g.arc(32, 32, 5, 0, 7); g.fill(); } else { g.font = `900 ${t.length > 1 ? 27 : 38}px system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 32, 34); }
  }) }));
}
function signosS() {
  for (const [p, s] of SG.ind) if (!peds.includes(p) || SG.bk.alarma) { scene.remove(s); SG.ind.delete(p); }
  if (SG.bk.alarma) return; const y = SG.bk.piso(P.x, P.z); for (const p of peds) if (p.room === SG.bk && p.sig) {
    const g = p.sig, e = g.muerto || g.preso ? '' : g.e !== 'normal' ? g.e : g.d > .04 ? 'ojo' : ''; let s = SG.ind.get(p); if (!e || Math.abs(SG.bk.piso(p.x, p.z) - y) > 3 || dist(p, P) > 26) { if (s) s.visible = false; continue; }
    if (!s) { s = new THREE.Sprite(signoS('ojo', 0)); s.renderOrder = 9; scene.add(s); SG.ind.set(p, s); } s.visible = true; s.material = signoS(e, /ojo|sospecha/.test(e) ? clamp(Math.ceil(g.d * 6), 1, 6) : 6); const m = p.mesh.position, k = .36 * (1 + (e === 'halla' || e === 'herido' ? .15 * Math.sin(T * 12) : 0)); s.position.set(m.x, m.y + 2.12, m.z); s.scale.set(k, k, 1);
  }
}
const hayS = e => peds.some(p => p.room === SG.bk && p.sig && p.sig.e === e && !p.sig.muerto);
// lo que dice el panel: [texto, clase]
function rotuloS() {
  if (!SG.bk) return null; if (P.oculto) return ['ESCONDIDO', 'bien']; if (hayS('halla') || hayS('herido')) return ['VAN A DAR LA ALARMA', 'mal']; if (hayS('busca')) return ['TE BUSCAN', 'ojo']; if (SG.cam > .1) return ['TE VE UNA CÁMARA', 'ojo']; if (hayS('sospecha')) return ['SOSPECHAN', 'ojo'];
  if (!P.agachado) return null; return SG.cub ? ['A CUBIERTO', 'bien'] : SG.sombra ? ['EN SOMBRA', 'bien'] : salaDe(P.x - OX_B, P.z)?.zona ? ['AGACHADO', ''] : null;
}
/* ---------- radio robada ---------- */
// si un guardia no contesta, el compañero va a ver; con su radio puedes contestar tú
function novedadesS() {
  const l = SG.llamada; if (l) { if (T < l.t) return; SG.llamada = null; const q = cercanosS(l.b.x0, l.b.z0, 1)[0]; if (q) sospechaS(q, l.b.x0, l.b.z0, 'falta', true); return; }
  for (const b of CS.cuerpos) { if (b.x0 === undefined) { b.x0 = b.p.x; b.z0 = b.p.z; } if (b.visto || T < b.falta) continue; b.falta = 1e12; if (!guardiasS().length) continue; SG.llamada = { b, t: T + 9 }; chispaS(); if (SG.bk.radio) toast('📻 «Patrulla, ¿novedades?… ¿Patrulla?»\nContesta tú o irán a mirar', 4); break; }
}
function contestaS() { const l = SG.llamada; SG.llamada = null; l.b.falta = T + 100; chispaS(); toast(pick(['«Sin novedad. Cambio.»\nHa colado', '«Todo tranquilo. Un café con leche.»\nHa colado', '«Aquí, de ronda… cof, cof.»\nHa colado'])); }
function falsaS() {
  const q = cercanosS(P.x, P.z, 1)[0]; if (!q) return toast('No contesta nadie'); SG.falsa = T + 50; const L = Object.values({ a: [-24, 9.5], b: [25, 9.5], c: [-17, 5], d: [21, -5.5] }).sort((a, b) => Math.hypot(b[0] + OX_B - P.x, b[1] - P.z) - Math.hypot(a[0] + OX_B - P.x, a[1] - P.z))[0]; chispaS(); sospechaS(q, OX_B + L[0], L[1], 'radio', true); sigDe(q).d = .1; toast('«Ruidos raros en la otra punta. ¿Va alguien?»\nUno se lo ha creído');
}

/* ---------- la zona ---------- */
const PLOMOS = [-5.86, -5.5], cercaBox = (x, z) => SG.bk.boxes.find(b => x + OX_B > b.x0 - .7 && x + OX_B < b.x1 + .7 && z > b.z0 - .7 && z < b.z1 + .7 && b.h > .7);
// el silenciador y el chaleco: encima del mueble que haya puesto la armería o, si no hay, con su propio soporte
function ponCosasS(BK_) {
  const C = SG.cosas; if (C.sil) return; const [x, z] = SITIOS_B.silenciador, [X, Z] = SITIOS_B.chaleco, liso = new THREE.MeshLambertMaterial({ vertexColors: true }), pone = (g, a, b, y) => { g.position.set(a, y, b); BK_.kit.suelto(a, b, g); return g; };
  const m1 = cercaBox(x, z), B = new Batch(), h = m1 ? m1.h : .86; if (!m1) { const b = new Batch(); b.box(0, .84, 0, .7, .04, .5, '#8d949b'); b.box(0, .3, 0, .62, .03, .42, '#6c737a'); for (const i of [-1, 1]) for (const j of [-1, 1]) b.box(i * .32, .41, j * .22, .035, .82, .035, '#5b6269'); b.box(-.12, .36, 0, .26, .1, .3, '#4b5a3c'); b.box(.18, .345, .04, .2, .07, .24, '#7a5a34'); pone(new THREE.Mesh(b.geo(), liso), x, z, 0); KIT.cajas.push({ x0: OX_B + x - .35, x1: OX_B + x + .35, z0: z - .25, z1: z + .25, h: .86 }); }
  B.box(0, .02, 0, .34, .04, .2, '#1d1f23'); B.box(0, .042, 0, .3, .006, .16, '#4a4e55'); B.cyl(0, .062, .02, .0175, .0175, .2, '#0f1012', 14, 'x'); B.cyl(-.108, .062, .02, .011, .011, .02, '#a9adb3', 12, 'x'); B.box(0, .049, -.045, .2, .008, .02, '#b98a2e'); const t = new THREE.Mesh(new THREE.BoxGeometry(.34, .03, .2), new THREE.MeshLambertMaterial({ color: '#1d1f23' })); C.sil = new THREE.Group(); C.sil.add(new THREE.Mesh(B.geo(), liso)); t.position.set(0, .12, -.13); t.rotation.x = -1.2; C.sil.add(t); pone(C.sil, x, z, h);
  if (!cercaBox(X, Z)) {      // maniquí de sastre con el chaleco puesto
    const b = new Batch(); b.cyl(0, .02, 0, .2, .17, .04, '#3a3f46', 18); b.cyl(0, .5, 0, .022, .022, .96, '#9aa1a8', 10); const L = new THREE.LatheGeometry([[.001, .98], [.13, .99], [.155, 1.1], [.15, 1.2], [.19, 1.42], [.17, 1.54], [.06, 1.62], [.045, 1.7], [.001, 1.71]].map(q => new THREE.Vector2(...q)), 18); L.scale(1.05, 1, .66); b.add(L, '#b9ab90'); const g = new THREE.Group(); g.add(new THREE.Mesh(b.geo(), liso)); const v = { userData: { torso: new THREE.Group(), woman: false } }; ponChaleco(v, 'negro'); g.add(v.userData.torso); C.cha = v.userData.torso; g.rotation.y = -Math.PI / 2; pone(g, X, Z, 0); KIT.cajas.push({ x0: OX_B + X - .22, x1: OX_B + X + .22, z0: Z - .22, z1: Z + .22, h: 1.7 });
  }
}
zonaBanco({
  id: 'sigilo', salas: [],
  amuebla(K) {
    muebleCarros(K); const [x, z] = PLOMOS;      // cuadro de plomos del pasillo de seguridad
    K.c(x - .02, 1.05, z, .16, .72, .52, '#7f8a86'); K.c(x + .07, 1.1, z, .02, .62, .42, '#a3ada8'); K.c(x + .09, 1.36, z, .03, .16, .07, '#c33a2e'); for (let i = 0; i < 5; i++) K.c(x + .085, 1.18, z - .14 + i * .07, .02, .08, .045, i === 3 ? '#b98a2e' : '#23272b'); K.cil(x - .02, 1.77, z - .12, .02, .02, 1.43, '#6f7a76', 8, 'metal'); K.cil(x - .02, 1.77, z + .1, .014, .014, 1.43, '#6f7a76', 8, 'metal');
    K.hojas('sig_plomos', 1, 1, 256, 96, g => { g.fillStyle = '#f0c63a'; g.fillRect(0, 0, 256, 96); g.fillStyle = '#1b1b1b'; g.font = '800 40px system-ui, sans-serif'; g.textAlign = 'center'; g.fillText('PLOMOS', 128, 46); g.font = '600 18px system-ui, sans-serif'; g.fillText('No tocar. Va por ti, Ramiro.', 128, 76); }); K.hojaPared('sig_plomos', 0, x + .084, 1.61, z, .34, .12, Math.PI / 2);
  },
  // patrulla 1: galería y oficinas; patrulla 2: pasillo de seguridad y rellano
  gente: [
    { q: 'guardia', id: 'patrulla1', chaleco: 1, look: { v: 2 }, r: [[-10, 9.6, 1.57, 'relajado', 3], [12, 9.4, 1.57, 'alerta', 4], [24.5, 9.5, -1.57, 'cruzados', 5], [-17, 9.2, 3.14, 'alerta', 2], [-17, 4.6, 3.14, 'relajado', 4], [-22.5, -11.2, 3.14, 'alerta', 3], [-22.5, -15, 1.57, 'cruzados', 5], [-17, 5, 0, 'relajado', 3]] },
    { q: 'guardia', id: 'patrulla2', chaleco: 1, look: { v: 8 }, r: [[21, -5.6, -1.57, 'cruzados', 5], [9, -5.4, 3.14, 'alerta', 3], [-3.6, -5.5, 1.57, 'relajado', 4], [0, -10.6, 3.14, 'alerta', 3], [-1.2, -14.8, 3.14, 'cruzados', 6], [0, -6, 1.57, 'relajado', 2]] },
  ],
  alEntrar(BK_) {
    SG.bk = BK_; limpiaCuerpos(); Object.assign(SG, { llamada: null, falsa: 0, aviso: '', avisoT: 0, cam: 0, suelo: 0, plomosT: 0 }); Object.assign(BK_, { sigilo: true, radio: false, luzOff: 0, ruido: ruidoSg, apuntaCamara, rompeCamara }); ponCosasS(BK_); SG.cosas.sil.visible = !S.silenciador; if (SG.cosas.cha) SG.cosas.cha.visible = true;
    for (const c of OB.camaras) Object.assign(c, { rota: false, s: 0, av: 0, ve: false, revisa: 0 });
  },
  cada(dt, x, z, BK_) {
    if ((SG.luzT -= dt) < 0) { SG.luzT = .2; SG.sombra = luzEn(P.x, P.z) < .16; SG.cub = P.agachado ? BK_.boxes.find(b => b.h >= .78 && b.h < 1.5 && P.x > b.x0 - .95 && P.x < b.x1 + .95 && P.z > b.z0 - .95 && P.z < b.z1 + .95) || null : null; }
    if (!BK_.alarma) {
      if (!P.agachado && (SG.paso -= dt) < 0) { SG.paso = .4; if (P.speed > 7.5) ruidoSg(P.x, P.z, 9.5, 'pasos'); else if (P.speed > 4) ruidoSg(P.x, P.z, 3, 'pasos'); }
      for (const p of [...peds]) if (p.room === BK_ && !p.down && p.f && p.f.q !== 'cliente') { percibe(p, dt); if (BK_.alarma) break; }
      if (!BK_.alarma) camarasS(dt, T > BK_.camOff && !(BK_.golpe && BK_.golpe.plan === 'sigilo')); if (!BK_.alarma) { novedadesS(); if (SG.plomosT && T > SG.plomosT) { SG.plomosT = 0; const q = cercanosS(OX_B + PLOMOS[0], PLOMOS[1], 1)[0]; if (q && T < BK_.luzOff) sospechaS(q, OX_B + PLOMOS[0] + .9, PLOMOS[1], 'plomos', true); } }
    }
    cadaCuerpos(dt, BK_); signosS();
  },
  contexto(x, z, o, c, BK_) {
    if (!S.silenciador && c(...SITIOS_B.silenciador, 1.7)) return o('Coger el silenciador', () => { S.silenciador = true; S.ammo.pistola = Math.max(12, S.ammo.pistola || 0); S.weapon = 'pistola'; P.held = null; P.recoge = .55; SG.cosas.sil.visible = false; Snd.metro('cierra'); toast('Silenciador.\nPor la espalda y sin que te vean, ni se enteran', 3.4); save(); });
    if (!(S.chaleco && S.armor > 60) && c(...SITIOS_B.chaleco, 1.9)) return o('Ponerte el chaleco', () => { S.chaleco = true; S.armor = 100; ponChaleco(P.mesh, 'negro'); if (SG.cosas.cha) SG.cosas.cha.visible = false; Snd.metro('puertas'); toast('Chaleco antibalas.\nParado ganas; corriendo sudas', 3); save(); });
    if (BK_.alarma) return null; if (SG.llamada && BK_.radio) return o('Contestar por la radio', contestaS);
    if (Math.hypot(x - PLOMOS[0], z - PLOMOS[1]) < 1.5 && !(T < BK_.luzOff)) return o('Bajar los plomos', () => { BK_.luzOff = T + 45; SG.plomosT = T + 9; Snd.metro('cierra'); toast('Se ha ido la luz.\nVen peor, pero alguien vendrá a subirlos', 3); });
    return BK_.radio && P.agachado && T > SG.falsa && guardiasS().some(p => dist(p, P) < 18) ? o('Dar un aviso falso por radio', falsaS) : null;
  },
  alarma() { for (const [, s] of SG.ind) scene.remove(s); SG.ind.clear(); SG.llamada = null; },
  apaga(BK_) { limpiaCuerpos(); for (const [, s] of SG.ind) scene.remove(s); SG.ind.clear(); BK_.sigilo = false; SG.bk = null; LS.corte = 1; },
});

export { SG, muebleEnMedio, rotuloS, vigilaS };
