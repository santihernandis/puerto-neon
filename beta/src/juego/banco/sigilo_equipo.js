/* Sigilo, primera parte: chaleco antibalas, silenciador y golpes que nadie oye.
   El chaleco es una pieza rígida que sigue el contorno del tronco (vestuario.js) unos centímetros por fuera y cuelga del torso. */
import { angDiff, clamp, rand } from '../../nucleo/utiles.js';
import { avisa, crime, maybeCrime } from '../../nucleo/eventos.js';
import { P, S, cambia, heat } from '../../nucleo/estado.js';
import { Batch, canvasTex, cuboDe, gfx, std } from '../../motor/gfx.js';
import { cuerpoDe } from '../../personajes/vestuario.js';
import { Snd } from '../../motor/audio.js';
import { pisoDe } from '../../motor/colisiones.js';
import { burst } from '../../motor/efectos.js';
import { knock } from '../../personajes/peatones.js';
/* ---------- chaleco ---------- */
const TONOS_CH = { guardia: ['#29313d', '#3d4858', '#5b687b'], negro: ['#17181b', '#25272c', '#34373d'] }, geoCh = {}; let matCh = null, letreroCh = null;
const telaCh = () => gfx.flat ? new THREE.MeshLambertMaterial({ vertexColors: true, side: 2 }) : Object.assign(std({ vertexColors: true, roughness: .82, side: THREE.DoubleSide }, .5), {});
// contorno del tronco a la altura y: [medio ancho, medio fondo, z del centro]
function contornoCh(C, y) { for (let i = 1; i < C.length; i++) if (y >= C[i][0]) { const a = C[i - 1], b = C[i], k = (y - b[0]) / (a[0] - b[0]); return [b[1] + (a[1] - b[1]) * k, b[2] + (a[2] - b[2]) * k, b[4] + (a[4] - b[4]) * k]; } const u = C[C.length - 1]; return [u[1], u[2], u[4]]; }
function mallaChaleco(woman, tono) {
  const C = cuerpoDe(woman), [osc, med, cla] = TONOS_CH[tono] || TONOS_CH.guardia, B = new Batch(), low = gfx.low, G = .034;
  // busto y caída del borde: lo que sobresale por delante a cada altura
  const busto = (x, y) => woman ? .045 * Math.exp(-(((y - 1.415) / .1) ** 2)) * Math.exp(-((x / .15) ** 2)) : .012 * Math.exp(-(((y - 1.45) / .09) ** 2));
  const punto = (y, an, g) => { const [a, b, z] = contornoCh(C, y), s = Math.sin(an), c = Math.cos(an), e = .82, x = Math.sign(s) * Math.pow(Math.abs(s), e) * (a + g), f = Math.sign(c) * Math.pow(Math.abs(c), e) * (b + g); return [x, y, z + f + (c > 0 ? busto(x, y) * c : 0)]; };
  // lámina entre dos ángulos y dos alturas, con canto: f(k) da el recorte del ángulo según la altura
  const lamina = (y0, y1, a0, a1, g, col, N, M, recorte) => {
    const P_ = (i, j, h) => { const y = y0 + (y1 - y0) * j / M, r = recorte ? recorte((y - y0) / (y1 - y0)) : 1, m = (a0 + a1) / 2, an = m + (a0 + (a1 - a0) * i / N - m) * r; return punto(y, an, h); }, U = [[0, 0], [1, 0], [1, 1], [0, 1]];
    for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) B.quad(P_(i, j, g), P_(i + 1, j, g), P_(i + 1, j + 1, g), P_(i, j + 1, g), U, col);
    for (let i = 0; i < N; i++) { B.quad(P_(i, M, g), P_(i + 1, M, g), P_(i + 1, M, g - .022), P_(i, M, g - .022), U, cla); B.quad(P_(i, 0, g - .022), P_(i + 1, 0, g - .022), P_(i + 1, 0, g), P_(i, 0, g), U, osc); }
    for (let j = 0; j < M; j++) { B.quad(P_(0, j, g - .022), P_(0, j, g), P_(0, j + 1, g), P_(0, j + 1, g - .022), U, osc); B.quad(P_(N, j, g), P_(N, j, g - .022), P_(N, j + 1, g - .022), P_(N, j + 1, g), U, osc); }
  };
  const n = low ? 8 : 14, H = 1.03;
  for (const m of [0, Math.PI]) {      // planchas de pecho y espalda: por arriba se estrechan para dejar libres los brazos
    lamina(1.12, 1.36, m - H - .18, m + H + .18, G, med, n, low ? 2 : 4); lamina(1.36, 1.575, m - H - .18, m + H + .18, G, med, n, low ? 2 : 4, k => 1 - .52 * Math.min(1, k * 1.25));
    lamina(1.15, 1.33, m - .8, m + .8, G + .014, osc, low ? 6 : 10, 2);
    if (!low) for (const y of [1.19, 1.235, 1.28, 1.44, 1.485]) lamina(y, y + .017, m - (y > 1.4 ? .5 : .78), m + (y > 1.4 ? .5 : .78), y > 1.4 ? G + .006 : G + .02, cla, 8, 1);      // cintas cosidas
  }
  for (const s of [-1, 1]) {      // fajas elásticas de los costados y hombreras
    lamina(1.15, 1.2, s * Math.PI / 2 - .52, s * Math.PI / 2 + .52, G - .006, cla, 5, 1); lamina(1.26, 1.31, s * Math.PI / 2 - .52, s * Math.PI / 2 + .52, G - .006, cla, 5, 1);
    const f = punto(1.56, s * .52, G - .004), t = punto(1.56, Math.PI - s * .52, G - .004), N = low ? 4 : 8, w = .036, arco = i => { const k = i / N; return [f[0] + (t[0] - f[0]) * k, 1.55 + Math.sin(k * Math.PI) * (woman ? .092 : .098), f[2] + (t[2] - f[2]) * k]; }, U = [[0, 0], [1, 0], [1, 1], [0, 1]];
    for (let i = 0; i < N; i++) { const a = arco(i), b = arco(i + 1), p = (q, l, h) => [q[0] + l * w, q[1] + h - l * s * .012, q[2]]; B.quad(p(a, -1, 0), p(a, 1, 0), p(b, 1, 0), p(b, -1, 0), U, med); B.quad(p(b, -1, -.016), p(b, 1, -.016), p(a, 1, -.016), p(a, -1, -.016), U, osc); for (const l of [-1, 1]) { const q = [p(a, l, -.016), p(b, l, -.016), p(b, l, 0), p(a, l, 0)]; B.quad(...(l > 0 ? q : q.reverse()), U, osc); } }
  }
  // cargadores, radio con antena y linterna, cada uno girado como el pecho en su sitio
  const caja = (y, an, w, h, d, col, solapa) => { const q = punto(y, an, G + .012), g = cuboDe(w, h, d), m = new THREE.Matrix4().makeRotationY(an * .8); m.setPosition(q[0] + Math.sin(an * .8) * d / 2, y, q[2] + Math.cos(an * .8) * d / 2); B.add(g, col, m); if (solapa && !low) { const t = cuboDe(w + .006, h * .3, d + .006), k = m.clone(); k.setPosition(q[0] + Math.sin(an * .8) * d / 2, y + h * .37, q[2] + Math.cos(an * .8) * d / 2); B.add(t, solapa, k); } return q; };
  caja(1.215, -.1, .062, .11, .03, osc, cla); caja(1.215, .3, .062, .11, .03, osc, cla); caja(1.215, .72, .058, .1, .034, med, osc);
  const r = caja(1.45, .62, .05, .1, .03, '#0f1012'); if (!low) { B.cyl(r[0] + .012, 1.55, r[2] + .02, .005, .003, .12, '#0b0c0d', 6); B.box(r[0] + .012, 1.47, r[2] + .036, .026, .02, .004, '#5fe08a'); B.box(-.1, 1.43, punto(1.43, -.55, G)[2] + .016, .03, .07, .026, '#0f1012'); }
  return B.geo();
}
// rótulo de tela del pecho y la espalda: se dibuja una vez para todos
const rotuloCh = () => letreroCh || (letreroCh = new THREE.MeshLambertMaterial({ map: canvasTex(256, 64, g => { g.fillStyle = '#0e1116'; g.fillRect(0, 0, 256, 64); g.strokeStyle = '#8d98a6'; g.lineWidth = 3; g.setLineDash([7, 5]); g.strokeRect(5, 5, 246, 54); g.fillStyle = '#e6e9ec'; g.font = '800 37px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('VIGILANCIA', 128, 34); }) }));
// cuánto abulta la ropa que lleva debajo: una cazadora pide un chaleco más holgado que una camiseta
function holguraCh(piel, w) {
  if (!piel) return 1; const g = piel.geometry; if (g.userData.chaleco) return g.userData.chaleco; const C = cuerpoDe(w), A = g.attributes, L = [];
  for (let i = 0; i < A.position.count; i++) { const y = A.position.getY(i); if (y < 1.14 || y > 1.53) continue; let b = -1, m = 0; for (let k = 0; k < 4; k++) if (A.skinWeight.array[i * 4 + k] > m) { m = A.skinWeight.array[i * 4 + k]; b = A.skinIndex.array[i * 4 + k]; } if (b !== 1 || m < 190) continue; const [a, f, z] = contornoCh(C, y), Z = A.position.getZ(i) - z; L.push(Math.pow(Math.pow(Math.abs(A.position.getX(i)) / (a + .024), 2.4) + Math.pow(Math.abs(Z) / (f + (Z > 0 && w ? .06 : .026)), 2.4), 1 / 2.4)); }
  L.sort((a, b) => a - b); return g.userData.chaleco = clamp(L.length ? L[L.length * .985 | 0] : 1, 1, 1.4);
}
function ponChaleco(mesh, tono = 'guardia') {
  quitaChaleco(mesh); const u = mesh.userData, w = !!u.woman, k = (w ? 'm' : 'h') + tono + (gfx.low ? 'b' : ''), g = geoCh[k] || (geoCh[k] = mallaChaleco(w, tono)); if (!matCh) matCh = telaCh();
  const m = new THREE.Mesh(g, matCh), q = new THREE.Group(); m.castShadow = m.receiveShadow = true; q.add(m);
  if (tono === 'guardia') { const C = cuerpoDe(w); for (const s of [1, -1]) { const [, b, z] = contornoCh(C, 1.41), t = new THREE.Mesh(geoCh.rotulo || (geoCh.rotulo = new THREE.PlaneGeometry(1, 1)), rotuloCh()); t.scale.set(s > 0 ? .15 : .24, s > 0 ? .038 : .06, 1); t.position.set(s > 0 ? -.045 : 0, s > 0 ? 1.4 : 1.42, z + s * (b + (s > 0 ? w ? .083 : .053 : .041))); if (s < 0) t.rotation.y = Math.PI; else t.rotation.x = w ? .1 : 0; q.add(t); } }
  const e = holguraCh(u.piel, w); q.scale.set(e, 1, e); u.torso.add(q); u.chaleco = q; return q;
}
function quitaChaleco(mesh) { const u = mesh && mesh.userData; if (u && u.chaleco) { if (u.chaleco.parent) u.chaleco.parent.remove(u.chaleco); u.chaleco = null; } }
const llevaChaleco = p => !!(p.f && p.f.chaleco || p.chaleco);

/* ---------- silenciador ---------- */
const mudoYa = () => !!S.silenciador && S.weapon === 'pistola';
// apagado: el aire, el clic de la corredera y el casquillo; nada de estampido
function sonidoMudo() {
  Snd.con((ac, sal) => {
    const t = ac.currentTime, n = ac.sampleRate * .13 | 0, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.2);
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.setValueAtTime(1500, t); f.frequency.exponentialRampToValueAtTime(420, t + .11); f.Q.value = .8; g.gain.value = .5; s.connect(f); f.connect(g); g.connect(sal); s.start(t);
    for (const [w, h, v, l] of [[.035, 2600, .05, .02], [.07, 1900, .035, .025], [.42, 4200, .025, .06], [.5, 3900, .015, .05]]) { const o = ac.createOscillator(), q = ac.createGain(); o.type = 'triangle'; o.frequency.value = h; q.gain.setValueAtTime(v, t + w); q.gain.exponentialRampToValueAtTime(.0001, t + w + l); o.connect(q); q.connect(sal); o.start(t + w); o.stop(t + w + l); }
  });
}

/* ---------- golpes ---------- */
// ¿le das por la espalda? a: quien pega
const espaldaDe = (p, a) => Math.abs(angDiff(Math.atan2(a.x - p.x, a.z - p.z), p.a)) > 1.75;
const teHaVisto = p => !!(p.sig && (p.sig.ve > 0 || p.sig.d > .55)) || !!p.cop;
// hace algo que sería delito sin que cuente: nadie se ha enterado
function sinDelito(f) { const h = heat; cambia.heat(-1e4); f(); cambia.heat(h); }
// daño de tus disparos y golpes: por la espalda y sin verte, cae; de frente, el chaleco se lleva más de la mitad
function hiereA(p, dmg, imp, mudo, puño) {
  const dentro = P.inside && P.inside.sigilo && !P.inside.alarma, atras = espaldaDe(p, P); let n = dmg;
  if (p.agente && dentro && atras && !teHaVisto(p) && !puño) n = 999; else if (llevaChaleco(p) && !atras && !puño) { n = dmg * .45; if (n < p.hp) burst(p.x, 1.35 + pisoDe(p.room, p.x, p.z), p.z, ['#c9ced6', '#8a8f98'], 4, 1.6, .03); }
  if (dentro && mudo) sinDelito(() => knock(p, n, true, imp)); else knock(p, n, true, imp);
}
function trasTiro(mejor, mudo) {      // qué se oye después de disparar
  if (!mudo) { avisa('suceso', 'disparo', P.x, P.z); crime(mejor && !mejor.thug ? 2 : 1); if (P.inside && P.inside.ruido) P.inside.ruido(P.x, P.z, 48, 'tiro'); return; }
  if (P.inside && P.inside.ruido) P.inside.ruido(P.x, P.z, 4.5, 'mudo'); else if (mejor && !mejor.thug) maybeCrime(8, rand(0, .1));
}

export { espaldaDe, hiereA, mudoYa, ponChaleco, quitaChaleco, sinDelito, sonidoMudo, teHaVisto, trasTiro };
