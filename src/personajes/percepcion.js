/* Qué nota la gente y cómo reacciona. Todo pasa por suceso(tipo, x, z): la gravedad está en contenido/habitantes.js;
   aquí se cruza con la distancia, si lo ven o solo lo oyen, los rasgos de cada cual y lo que recuerdan de ti. */
import { angDiff, clamp, dist, pick, rand } from '../nucleo/utiles.js';
import { avisa, escucha } from '../nucleo/eventos.js';
import { DICHOS, SUCESOS } from '../contenido/habitantes.js';
import { P, S, T, armed, melee_, peds } from '../nucleo/estado.js';
import { blockedLine } from '../motor/colisiones.js';
import { act, bubble, dice, genio, huir } from './gestos.js';
import { apunta, fama } from './memoria.js';
import { rasgos } from './vida_calle.js';
const CUERPOS = [], voz = (p, k, cls) => bubble(p, pick(DICHOS[k]), cls);
let ultimaVoz = -9;
const quizaDice = (p, k, cls, u) => { if (Math.random() < u && T - ultimaVoz > 1.1) { ultimaVoz = T; voz(p, k, cls); } };

// de 0 (ni caso) a 5 (pánico)
function nivel(p, tipo, d, ve, tuyo) {
  const s = SUCESOS[tipo], r = rasgos(p), g = genio(p); let n = s.g * (.6 + .4 * (1 - d / s.r)) * (ve ? 1 : s.oido || .62);
  if (s.g >= 1) n += (.5 - r.valor) * 1.3 + g.f * .8 + (p.miedo || 0) * .7; if (tuyo && s.g >= 1) n += (p.sabe ? .7 : 0) - (p.who && p.who.mood > 0 && s.g < 3 ? .5 : 0); return clamp(n, 0, 5);
}
/* o: { autor: false } si no has sido tú, { victima } para que no reaccione a sí misma */
function suceso(tipo, x, z, o) {
  o = o || {}; const s = SUCESOS[tipo], tuyo = o.autor !== false, foco = { x, z }; let vistos = 0; if (s.g >= 3 || tipo === 'claxon') avisa('susto', x, z, s.r);
  for (const p of peds) {
    if (p.thug || p.down || p === o.victima || p.boss || p.fijo || (p.room || null) !== (P.inside || null)) continue; const d = dist(p, foco); if (d > s.r) continue; const ve = d < 4 || !blockedLine(p, foco); if (!ve && !s.ruido) continue;
    if (ve && s.g >= 2.6) { vistos++; if (tuyo) p.sabe = { t: T, g: s.g }; }
    const n = nivel(p, tipo, d, ve, tuyo); if (p.nota && T - p.nota.t < 1.3 && n <= p.nota.n + .3) continue; p.nota = { t: T, n };
    if (tipo === 'claxon') { if (tuyo && P.car && Math.abs(angDiff(Math.atan2(p.x - P.x, p.z - P.z), P.a)) < .5) paso(p); else p.mirada = { x, z, t: 1.4 }; continue; }
    p.miedo = clamp((p.miedo || 0) + Math.max(0, n - 1.8) * .16, 0, 1); if (p.agente) { p.act = null; p.mirada = { x, z, t: 3 }; if (s.g < 2.6 && s.g >= 1) quizaDice(p, 'circulen', '', .7); continue; }
    reacciona(p, tipo, n, foco, s, ve);
  }
  if (tuyo && s.g >= 2.6 && vistos && !P.inside) apunta(tipo, s.g, x, z);      // sin testigos no hay recuerdo
}
function paso(p) { const k = Math.random() < .5 ? 1 : -1; p.sx = Math.cos(P.a) * k * 4; p.sz = -Math.sin(P.a) * k * 4; p.salto = .45; p.saltoF = false; }
function reacciona(p, tipo, n, foco, s, ve) {
  const r = rasgos(p), ya = p.act && /huye|cubre|manos|cartera/.test(p.act.k); if (ya && n < 3) return; if (p.act && n < 1.4) return; const tema = tipo.startsWith('choque') ? 'choque' : tipo === 'bronca' || tipo === 'pelea' ? 'bronca' : n > 2.2 ? 'grave' : 'poco';
  if (n < .95) { p.mirada = { ...foco, t: 1.2 + r.curioso }; return; }      // vuelve la cabeza y sigue a lo suyo
  if (n < 1.9) { p.mirada = { ...foco, t: 3 }; if (p.keep || r.prisa > .72) return; quizaDice(p, tema, '', .3); return act(p, 'mira', rand(2, 3.5) + r.curioso * 2, { at: foco }); }
  if (n < 2.9) {
    if (p.keep) { p.mirada = { ...foco, t: 4 }; return; } if (r.curioso > .62 && s.g < 3.5) { quizaDice(p, tema, '', .35); return act(p, r.curioso > .78 ? 'graba' : Math.random() < .5 ? 'senala' : 'mira', rand(4, 8), { at: foco, back: true }); }
    return act(p, 'sobresalto', rand(.15, .4), { at: foco, luego: () => { quizaDice(p, 'grave', 'miedo', .3); act(p, 'aleja', rand(4, 7), { de: foco }); } });
  }
  if (ya && p.act.k === 'huye') { p.act.t = Math.max(p.act.t, rand(5, 8)); return; }
  // el cuerpo tarda un instante en decidir: agacharse si está encima, quedarse helado o correr
  const u = Math.random(), cerca = dist(p, foco) < 9; act(p, 'sobresalto', rand(.1, .32) * (1.6 - r.reflejos), { at: foco, luego: () => { if (cerca && u < .3) act(p, 'cubre', rand(2, 4.5), { de: foco, luego: () => corre(p, foco, n) }); else if (p.gen === 'miedoso' && u > .82) act(p, 'miedo', rand(1, 2), { at: foco, luego: () => corre(p, foco, n) }); else corre(p, foco, n); } }); if (!ve) p.nota.n -= .4;
}
function corre(p, foco, n) { huir(p, false); p.act.t = rand(4, 6) + n; p.act.de = foco; p.testigo = p.testigo || (n > 3 && rasgos(p).civico > .55); if (T - ultimaVoz > .7 && Math.random() < .3) { ultimaVoz = T; dice(p, 'huye', 'miedo'); } }

/* repaso tranquilo, dos veces por segundo: armas a la vista, caras conocidas y gente en el suelo */
let reloj = 0;
function atiende(dt) {
  if ((reloj -= dt) > 0 || P.dead) return; reloj = .5; const arma = armed() && !melee_(S.weapon) && !P.car && P.aimT > 0;
  for (let i = CUERPOS.length - 1; i >= 0; i--) if (T - CUERPOS[i].t > 45 || T < CUERPOS[i].t) CUERPOS.splice(i, 1);
  for (const p of peds) {
    if (p.thug || p.act || p.flee > 0 || p.agente || p.boss || p.fijo || (p.room || null) !== (P.inside || null)) continue; const d = dist(p, P);
    if (d < 7 && arma && !(p.vioArma > T)) { p.vioArma = T + 25; suceso1(p, 'arma', P); continue; }
    if (d < 10 && !P.car && !(p.reconoce > T)) {
      if (!p.sabe && p.examina === undefined) { const f = fama(p.x, p.z); if (f >= 1.4) { p.examina = 1; if (Math.random() < .12 + rasgos(p).curioso * .3) p.sabe = { t: T, g: f }; } }
      if (p.sabe && T - p.sabe.t < 600 && !blockedLine(p, P)) {
        p.reconoce = T + 40; const g = p.sabe.g, r = rasgos(p), de = { x: P.x, z: P.z }; if (r.valor > .8 && g < 4) { quizaDice(p, 'reconoce', 'ira', .8); act(p, 'cruza', 2.4, {}); }
        else if (g >= 4 && r.valor < .6) act(p, 'miedo', rand(.7, 1.3), { luego: () => { quizaDice(p, 'reconoceGrave', 'miedo', .8); if (r.valor < .35) corre(p, de, 3); else act(p, 'aleja', rand(5, 8), { de }); } }); else { quizaDice(p, 'reconoce', 'miedo', .7); act(p, 'aleja', rand(4, 6), { de }); } continue;
      }
    }
    if (p.keep) continue; for (const c of CUERPOS) if (!p.room && !(p.vioCuerpo > T) && dist(p, c) < 9 && T - c.t > 6) {
      p.vioCuerpo = T + 60; const r = rasgos(p); if (r.civico > .6 && !c.ayuda && dist(P, c) > 6) { c.ayuda = true; act(p, 'acude', 9, { at: c, luego: () => { voz(p, 'ayuda', 'miedo'); act(p, 'socorre', rand(7, 11), { at: c, luego: () => act(p, 'llama', 5, { testigo: true }) }); } }); } else suceso1(p, 'cuerpo', c); break;
    }
  }
}
function suceso1(p, tipo, foco) { const n = nivel(p, tipo, dist(p, foco), true, foco === P); p.nota = { t: T, n }; reacciona(p, tipo, n, { x: foco.x, z: foco.z }, SUCESOS[tipo], true); }
escucha('suceso', suceso);
escucha('cae', (p, tuyo, imp) => { if (!p.room) CUERPOS.push({ x: p.x, z: p.z, t: T }); if (CUERPOS.length > 6) CUERPOS.shift(); suceso(imp && imp.kind === 'car' ? 'atropello' : 'muerte', p.x, p.z, { autor: tuyo, victima: p }); });

export { atiende };
