/* La Latina: levanta los edificios de contenido/barrio_latina.js con planta y alturas reales.
   La planta viene de datos abiertos; huecos, balcones, portales, tiendas y rótulos son diseño propio con las reglas del barrio. */
import { ESC, enX, enZ } from '../nucleo/plano.js';
import { escucha } from '../nucleo/eventos.js';
import { CALLES_L, EDIFICIOS_L, ZONAS_L } from '../contenido/barrio_latina.js';
import { Batch, M, canvasTex, gfx, groundTex, lampMats, matMate, seeded, std } from '../motor/gfx.js';
import { lampSpots } from '../motor/luces.js';
import { PIEZAS, matSuelo } from '../motor/pavimentos.js';
import { city } from './world.js';
import { EDGES } from './madrid.js';
import { solids } from '../motor/colisiones.js';
// el barrio se guarda en coordenadas del plano: aquí crece con la ciudad, pero sus pisos no
const pt = p => [enX(p[0]), enZ(p[1]), ...p.slice(2)], LATINA_CALLES = CALLES_L.map(([n, c, ...r]) => [n, c.map(pt), ...r]), LATINA_ZONAS = ZONAS_L.map(Z => Z.map(pt));
const LATINA_EDIFICIOS = EDIFICIOS_L.map(q => { const o = q.slice(); o[3] = q[3].map(A => A.map(pt)); o[8] = q[8].map((v, i) => i % 3 === 0 ? enX(v) : i % 3 === 1 ? enZ(v) : v * ESC); o[9] = q[9].map(([x, z, w, d, ...r]) => [enX(x), enZ(z), w * ESC, d * ESC, ...r]); return o; });
const PLANTA_BAJA = 3.9, PLANTA = 3.05;
const altoDe = n => PLANTA_BAJA + (n - 1) * PLANTA;
const dentroDe = (P, x, z) => { let d = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > z) !== (P[j][1] > z) && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) d = !d; return d; };
const enLatina = (x, z) => LATINA_ZONAS.some(P => dentroDe(P, x, z));
// las casas inventadas que caían aquí dejan su sitio a las reales
const pisaLatina = o => [[0, 0], [.8, .8], [-.8, .8], [.8, -.8], [-.8, -.8], [0, .8], [0, -.8]].some(([a, b]) => enLatina(o.cx + a * o.hw * o.c - b * o.hd * o.s, o.cz + a * o.hw * o.s + b * o.hd * o.c));

/* ---------- lámina de carpintería: 8 × 4 celdas ---------- */
const COL = 8, FIL = 4, HUECO = { balcon: [0, 1, 2, 3], ventana: [4, 5, 6], patio: [7], portal: [8, 9], tienda: [10, 11, 12, 13], cierre: [14, 15], reja: 16, rejaRica: 17, mirador: 18, garaje: 19 };
function lamina(luz) {
  return canvasTex(1024, 768, (g, W, H) => {
    const r = seeded(91), w = W / COL, h = H / FIL, R = (c, x, y, a, b) => { g.fillStyle = c; g.fillRect(x, y, a, b); }; g.clearRect(0, 0, W, H); if (luz) R('#000', 0, 0, W, H);
    const cristal = (x, y, a, b, on = 1) => { const d = g.createLinearGradient(x, y, x + a * .4, y + b); if (luz) { d.addColorStop(0, on ? '#ffd79a' : '#000'); d.addColorStop(1, on ? '#b8702c' : '#000'); } else { d.addColorStop(0, '#6f8793'); d.addColorStop(.4, '#33414b'); d.addColorStop(1, '#171e24'); } g.fillStyle = d; g.fillRect(x, y, a, b); if (!luz) { g.fillStyle = 'rgba(255,255,255,.13)'; g.beginPath(); g.moveTo(x, y + b * .5); g.lineTo(x + a * .7, y); g.lineTo(x + a, y); g.lineTo(x, y + b * .8); g.fill(); } };
    const lamas = (x, y, a, b, c) => { R(luz ? '#000' : c, x, y, a, b); if (!luz) { for (let q = y + 5; q < y + b - 4; q += 6) { R('rgba(0,0,0,.32)', x + 4, q, a - 8, 2); R('rgba(255,255,255,.16)', x + 4, q + 2, a - 8, 1); } g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 2; g.strokeRect(x + 1, y + 1, a - 2, b - 2); } };
    const hoja = (x, y, a, b, c, cortes) => { cristal(x, y, a, b); const m = luz ? '#1a0f06' : c, t = 7; R(m, x, y, a, t); R(m, x, y + b - t, a, t); R(m, x, y, t, b); R(m, x + a - t, y, t, b); R(m, x + a / 2 - 5, y, 10, b); for (const k of cortes) R(m, x, y + b * k, a, 5); };
    const cel = (n, f) => { g.save(); g.translate(n % COL * w, (n / COL | 0) * h); g.beginPath(); g.rect(1, 1, w - 2, h - 2); g.clip(); f(); g.restore(); };
    const visillo = (x, y, a, b) => { if (luz) return; for (let i = 0; i < a; i += 5) R(`rgba(240,234,220,${.5 + (i / 5 % 2) * .22})`, x + i, y, 5, b); };
    /* balcones: cristalera con cuarterón, contraventanas abiertas, persiana de cuerda y todo cerrado */
    cel(0, () => { hoja(0, 0, w, h, '#efe8d8', [.24, .74]); R(luz ? '#1a0f06' : '#ded5c2', 8, h * .76, w - 16, h * .22); visillo(10, 10, 34, h * .64); visillo(84, 10, 34, h * .64); });
    cel(1, () => { hoja(0, 0, w, h, '#6a4a33', [.26, .7]); lamas(0, 0, 25, h, '#4c6350'); lamas(w - 25, 0, 25, h, '#4c6350'); });
    cel(2, () => { hoja(0, 0, w, h, '#d9cfba', [.3, .76]); if (!luz) { for (let q = 0; q < h * .58; q += 5) { R('#6f8a55', 6, q, w - 12, 3.6); R('#4c6239', 6, q + 3.6, w - 12, 1.4); } R('#c9b98f', w * .3, 0, 2, h * .6); R('#c9b98f', w * .7, 0, 2, h * .6); } else R('#2a1a0a', 6, 0, w - 12, h * .58); });
    cel(3, () => { lamas(0, 0, w / 2 - 1, h, '#6b4b36'); lamas(w / 2 + 1, 0, w / 2 - 1, h, '#6b4b36'); });
    cel(4, () => { hoja(0, 0, w, h, '#efe8d8', [.34]); visillo(10, 10, w - 20, h * .5); });
    cel(5, () => { hoja(0, 0, w, h, '#5d4431', [.3]); lamas(0, 0, 22, h, '#7a5a40'); lamas(w - 22, 0, 22, h, '#7a5a40'); });
    cel(6, () => { hoja(0, 0, w, h, '#e6ddca', [.4]); if (!luz) for (let q = 0; q < h * .45; q += 7) { R('#d9d2c2', 5, q, w - 10, 5.4); R('#a59c88', 5, q + 5.4, w - 10, 1.6); } });
    cel(7, () => { hoja(0, 0, w, h, '#cfc7b6', [.5]); });
    /* portales: dos hojas de madera con cuarterones y montante de forja */
    const portal = c => { R(luz ? '#000' : c, 0, 0, w, h); cristal(10, 8, w - 20, 30); if (luz) return; for (let i = 0; i < 9; i++) R('#1c1c1d', 16 + i * 12, 8, 2.5, 30); for (const x of [10, 68]) for (const [y, b] of [[50, 48], [106, 34], [148, 36]]) { R('rgba(0,0,0,.35)', x, y, 50, b); R('rgba(255,255,255,.14)', x + 3, y + 3, 44, b - 6); R(c, x + 6, y + 6, 38, b - 12); } R('rgba(0,0,0,.6)', w / 2 - 1.5, 44, 3, h); g.fillStyle = '#c9a24a'; for (const x of [56, 72]) { g.beginPath(); g.arc(x, 112, 4, 0, 7); g.fill(); } };
    cel(8, () => portal('#5a3524')); cel(9, () => portal('#2f4a3e'));
    /* escaparates con madera pintada */
    const escaparate = (c, f) => { R(luz ? '#000' : c, 0, 0, w, h); cristal(9, 12, 66, 118); cristal(84, 12, 36, h - 24); if (!luz) { for (const [x, y, a, b] of [[9, 140, 66, 44]]) { R('rgba(0,0,0,.3)', x, y, a, b); R('rgba(255,255,255,.12)', x + 5, y + 5, a - 10, b - 10); } R('#d6b25a', 86, 104, 3, 20); } f && f(); };
    cel(10, () => escaparate('#7b2f2a', () => { for (let i = 0; i < 6; i++) { R(luz ? '#7a4418' : ['#3f6b3a', '#7b2f3a', '#b98a3a'][i % 3], 14 + i * 10, 92, 5, 26); R(luz ? '#7a4418' : '#2b2b22', 15.5 + i * 10, 84, 2, 9); } R(luz ? '#3a200c' : '#6b4a30', 9, 118, 66, 5); }));
    cel(11, () => escaparate('#2c4c43', () => { for (let i = 0; i < 9; i++) { g.fillStyle = luz ? '#7a4418' : ['#c96a2e', '#d9a93a', '#7f9a3e'][i % 3]; g.beginPath(); g.arc(18 + i % 5 * 12, 118 - (i / 5 | 0) * 10, 6, 0, 7); g.fill(); } }));
    cel(12, () => escaparate('#34476b', () => { for (let j = 0; j < 3; j++) for (let i = 0; i < 9; i++) R(luz ? '#7a4418' : `hsl(${r() * 360},38%,48%)`, 12 + i * 7, 32 + j * 34 + r() * 6, 5, 26 - r() * 5); }));
    cel(13, () => escaparate('#b98f3e', () => { for (let i = 0; i < 4; i++) { R(luz ? '#7a4418' : '#e9dcc0', 13 + i * 15, 100 - i % 2 * 16, 12, 22); } }));
    /* cierre metálico echado: así se distingue lo que no abre */
    const cierre = (c, p) => { R(luz ? '#000' : c, 0, 0, w, h); if (luz) return; for (let q = 0; q < h; q += 8) { R('rgba(255,255,255,.16)', 0, q, w, 3); R('rgba(0,0,0,.26)', 0, q + 6, w, 2); } if (p) { g.lineWidth = 7; g.lineCap = 'round'; for (let k = 0; k < 3; k++) { g.strokeStyle = ['#c9457f', '#3f8fa8', '#e0b04a'][k]; g.beginPath(); g.moveTo(14, 90 + k * 24); g.bezierCurveTo(44, 50 + k * 26, 70, 150 - k * 10, 114, 84 + k * 26); g.stroke(); } } };
    cel(14, () => cierre('#8e9498')); cel(15, () => cierre('#7d8a86', 1)); cel(19, () => { cierre('#5d6a72'); if (!luz) R('#e6e0d0', 40, 26, 48, 22); });
    /* barandillas de forja, con fondo transparente */
    const reja = rica => { if (luz) return; const c = '#17181a'; const nb = gfx.low ? 5 : 9; for (let i = 0; i < nb; i++) R(c, i * w / (nb - 1) - 2, 0, 4 + !gfx.low, h); for (const y of [0, h - 16, h * .12]) R(c, 0, y, w, 9); if (rica && !gfx.low) { g.strokeStyle = c; g.lineWidth = 5; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(16 + i * 32, h * .5, 12, 0, 7); g.stroke(); g.beginPath(); g.arc(16 + i * 32, h * .5 - 30, 7, 0, 7); g.arc(16 + i * 32, h * .5 + 30, 7, 0, 7); g.stroke(); } } };
    cel(16, () => reja(false)); cel(17, () => reja(true));
    cel(20, () => R(luz ? '#000' : '#fff', 0, 0, w, h));      // blanco liso, para piezas sin dibujo
    cel(18, () => { hoja(0, 0, w, h * .72, '#f2eee4', [.24]); R(luz ? '#000' : '#f2eee4', 0, h * .72, w, h * .28); if (!luz) { R('rgba(0,0,0,.16)', 12, h * .77, w - 24, h * .18); R('#f7f4ec', 16, h * .79, w - 32, h * .14); } });
  }, true, true);
}
// rótulos inventados
const ROTULOS = ['TABERNA DEL GATO', 'CASA ANSELMA', 'LA VERBENA', 'ULTRAMARINOS PEZ', 'VINOS EL TUERTO', 'ENCURTIDOS PARDO', 'BAR LA CHICHARRA', 'EL BOTIJO ROTO', 'LIBROS DE CANTO', 'ZAPATERÍA RUIDO', 'LA CAZUELA FINA', 'PAN Y POCO MÁS', 'GUITARRAS MOTA', 'FLORES TOMASA', 'CAFÉ BOSTEZO', 'QUESOS MARAÑA'], FONDOS = ['#5e221e', '#23372f', '#2b3750', '#1d1b19', '#6d4a1e', '#e4d7ba'];
const laminaMuestras = () => canvasTex(1024, 512, (g, W, H) => { ROTULOS.forEach((t, i) => { const x = i % 2 * 512, y = (i >> 1) * 64, c = FONDOS[i * 5 % 6]; g.fillStyle = c; g.fillRect(x, y, 512, 64); g.strokeStyle = 'rgba(214,178,90,.8)'; g.lineWidth = 3; g.strokeRect(x + 6, y + 6, 500, 52); g.fillStyle = c === '#e4d7ba' ? '#5e221e' : '#f0dfae'; g.textAlign = 'center'; g.textBaseline = 'middle'; let s = 40; do { g.font = `700 ${s}px ${i % 3 ? 'Georgia,serif' : 'system-ui,sans-serif'}`; s -= 2; } while (g.measureText(t).width > 460); g.fillText(t, x + 256, y + 34); }); }, true, true);
const tejaTex = () => canvasTex(256, 256, (g, W) => { const r = seeded(12); g.fillStyle = '#b06a4a'; g.fillRect(0, 0, W, W); for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const x = i * 32, y = j * 32, d = g.createLinearGradient(x, 0, x + 32, 0), k = r() * 34 - 17 | 0, c = (a, b, e) => `rgb(${a + k},${b + k},${e + k})`; d.addColorStop(0, c(92, 48, 34)); d.addColorStop(.3, c(196, 120, 84)); d.addColorStop(.62, c(168, 96, 66)); d.addColorStop(1, c(84, 42, 30)); g.fillStyle = d; g.fillRect(x, y, 32, 32); g.fillStyle = 'rgba(40,18,10,.4)'; g.fillRect(x, y + 28, 32, 4); if (r() < .14) { g.fillStyle = 'rgba(120,130,80,.35)'; g.fillRect(x + r() * 20, y + r() * 20, 10, 7); } } });

/* ---------- colores: el del dato si lo hay, matizado; si no, los del barrio ---------- */
const DATO = { '#FFFFFF': '#ece5d6', '#FFFF00': '#dcb673', '#FF0000': '#b5614a', '#8B4513': '#a8714f', '#778899': '#a9aeb0', '#FFA500': '#d49a5c' }, REVOCOS = ['#dcb67c', '#cf9468', '#e3cfa4', '#c67f61', '#e9dcc2', '#d8a986', '#b98a62', '#dfc6a0', '#c9b08c', '#e6d3b4', '#bf7158', '#d3c4ae'];
const ZOCALOS = ['#a39a8c', '#b3a996', '#968e82', '#c2b59e'];

function construyeLatina() {
  const B = { pared: new Batch(), carp: new Batch(), carpN: new Batch(), teja: new Batch(), menudo: new Batch(), fino: new Batch(), moldura: new Batch(), hierro: new Batch(), rot: new Batch(), suelo: new Batch() }, plano = gfx.flat, bajo = gfx.low, u8 = 6;
  const celda = (n, e = .012) => { const i = n % COL, j = n / COL | 0, a = (i + e) / COL, b = (i + 1 - e) / COL, c = 1 - (j + 1 - e) / FIL, d = 1 - (j + e) / FIL; return [[a, c], [b, c], [b, d], [a, d]]; };
  LATINA_EDIFICIOS.forEach(([, n, color, anillos, uso, , id, , techo, choques], num) => {
    const r = seeded(num * 131 + 17), H = altoDe(n), el = L => L[r() * L.length | 0], pared = color ? DATO[color] || color : REVOCOS[(num * 7 + (r() * 3 | 0)) % REVOCOS.length], base = el(ZOCALOS), claro = el(['#efe7d6', '#e2d6c0', '#f4efe3', pared]), iglesia = /church|religious/.test(uso);
    const estilo = { corrido: r() < .4, reja: r() < .45 ? HUECO.rejaRica : HUECO.reja, hueco: el(HUECO.balcon.slice(0, 3)), ventanaArriba: r() < .5, recercado: r() < .7, mirador: n > 4 && r() < .12, sillares: r() < .45, persianas: r() < .5 };
    const J = n - 1, suelo_ = j => j ? PLANTA_BAJA + (j - 1) * PLANTA : 0;
    let hayPortal = false;
    anillos.forEach((A, hoyo) => {
      // tramos: lados seguidos y casi alineados forman una sola fachada
      const m = A.length, T = []; for (let i = 0; i < m; i++) { const a = A[i], b = A[(i + 1) % m], d = Math.hypot(b[0] - a[0], b[1] - a[1]), k = { a: [a[0], a[1]], b: [b[0], b[1]], t: a[2], d, g: Math.atan2(b[1] - a[1], b[0] - a[0]) }, o = T[T.length - 1]; if (d < .05) continue; if (o && o.t === k.t && k.t > 0 && Math.abs(Math.sin(o.g - k.g)) < .09 && Math.cos(o.g - k.g) > 0) { o.b = k.b; o.d = Math.hypot(o.b[0] - o.a[0], o.b[1] - o.a[1]); o.g = Math.atan2(o.b[1] - o.a[1], o.b[0] - o.a[0]); } else T.push(k); }
      const largo = Math.max(...T.filter(k => k.t === 1).map(k => k.d), 0);
      T.forEach((k, it) => {
        const L = k.d, dx = (k.b[0] - k.a[0]) / L, dz = (k.b[1] - k.a[1]) / L, nx = -dz, nz = dx, P = (u, y, f) => [k.a[0] + dx * u + nx * f, y, k.a[1] + dz * u + nz * f];
        const muro = (u0, u1, y0, y1, f, c, s) => { if (u1 - u0 > .005 && y1 - y0 > .005) B.pared.quad(P(u0, y0, f), P(u1, y0, f), P(u1, y1, f), P(u0, y1, f), [[u0 / u8, y0 / u8], [u1 / u8, y0 / u8], [u1 / u8, y1 / u8], [u0 / u8, y1 / u8]], c, s); };
        const pieza = (b, u, y, f, w, h, p, c) => {
          const a = u - w / 2, e = u + w / 2, g = y - h / 2, t = y + h / 2, d = f + p / 2, o = f - p / 2, U = [[0, 0], [w / u8, 0], [w / u8, h / u8], [0, h / u8]]; b.quad(P(a, g, d), P(e, g, d), P(e, t, d), P(a, t, d), U, c);
          if (h > .06 || p > .2) b.quad(P(a, t, d), P(e, t, d), P(e, t, o), P(a, t, o), U, c).quad(P(a, g, o), P(e, g, o), P(e, g, d), P(a, g, d), U, c);
          if (w < 3 && p > .05) b.quad(P(a, g, o), P(a, g, d), P(a, t, d), P(a, t, o), U, c).quad(P(e, g, d), P(e, g, o), P(e, t, o), P(e, t, d), U, c);
        };
        if (k.t < 0) { const h0 = altoDe(-k.t); if (h0 < H - .1) muro(0, L, h0, H, 0, '#b9ab96', [.86, .86, 1, 1]); return; }
        if (k.t === 2) {      // patio de luces
          const nv = L > 1.8 ? Math.max(1, Math.round(L / 3)) : 0; muro(0, L, 0, H, 0, '#e2dacb', [.5, .5, 1, 1]); if (!plano || !hoyo) for (let j = 1; j < n; j++) for (let i = 0; i < nv; i++) { const u = L * (i + .5) / nv, y = suelo_(j) + 1; const f = .03; (r() < .4 ? B.carp : B.carpN).quad(P(u - .4, y, f), P(u + .4, y, f), P(u + .4, y + 1.25, f), P(u - .4, y + 1.25, f), celda(HUECO.patio[0]), '#ffffff', [.8, .8, 1, 1]); } return;
        }
        /* fachada a la calle */
        const N = L < 1.7 ? 0 : Math.max(1, Math.round(L / 2.45)), pasoU = N ? L / N : L, portalEn = !hayPortal && N && L === largo ? N > 2 ? r() * N | 0 : 0 : -1; if (portalEn >= 0) hayPortal = true;
        const f0 = plano ? .025 : -.2, som = j => j ? [1, 1, 1, 1] : [.8, .8, 1, 1];
        for (let j = 0; j < n; j++) {
          const y0 = suelo_(j), y1 = j === J ? H : suelo_(j + 1), alto = y1 - y0, c = j ? pared : base, ult = j === J && n > 2; let u = 0;
          const hu = []; for (let i = 0; i < N; i++) {
            const m_ = pasoU * (i + .5); let w, a, b, cel, tipo;
            if (!j) { if (i === portalEn) { w = Math.min(1.5, pasoU * .7); a = 0; b = 2.95; cel = el(HUECO.portal); tipo = 'portal'; } else if (iglesia) continue; else { w = Math.min(2.05, pasoU * .84); a = .02; b = 2.75; const q = r(); cel = q < .68 ? el(HUECO.tienda) : q < .94 ? el(HUECO.cierre) : HUECO.garaje; tipo = cel >= 14 ? 'cierre' : 'tienda'; } }
            else if (ult && estilo.ventanaArriba) { w = Math.min(.92, pasoU * .5); a = .95; b = 2.15; cel = el(HUECO.ventana); tipo = 'ventana'; } else { w = Math.min(1.04, pasoU * .5); a = .1; b = 2.5 - j * .06; cel = r() < .5 ? estilo.hueco : el(HUECO.balcon); tipo = 'balcon'; }
            hu.push([m_ - w / 2, m_ + w / 2, y0 + a, y0 + b, cel, tipo]);
          }
          if (plano) muro(0, L, y0, y1, 0, c, som(j)); else {
            for (const [a, b, p, q] of hu) { muro(u, a, y0, y1, 0, c, som(j)); muro(a, b, y0, p, 0, c, som(j)); muro(a, b, q, y1, 0, c); u = b; } muro(u, L, y0, y1, 0, c, som(j));
            for (const [a, b, p, q] of hu) for (const [e, f, g, h, s] of [[P(a, p, 0), P(a, p, f0), P(a, q, f0), P(a, q, 0), .72], [P(b, p, f0), P(b, p, 0), P(b, q, 0), P(b, q, f0), .8], [P(a, q, f0), P(b, q, f0), P(b, q, 0), P(a, q, 0), .5], [P(a, p, 0), P(b, p, 0), P(b, p, f0), P(a, p, f0), .95]]) B.pared.quad(e, f, g, h, [[0, 0], [.05, 0], [.05, .3], [0, .3]], j ? claro : c, [s, s, s, s]);
          }
          hu.forEach(([a, b, p, q, cel, tipo], i) => {
            const enc = tipo === 'tienda' ? r() < .85 : tipo === 'cierre' ? false : r() < .42; (enc ? B.carp : B.carpN).quad(P(a, p, f0), P(b, p, f0), P(b, q, f0), P(a, q, f0), celda(cel), '#ffffff', plano ? null : [.92, .92, .78, .78]); const m_ = (a + b) / 2, w = b - a;
            if (j && estilo.recercado && !bajo) { pieza(B.moldura, m_, q + .09, .03, w + .36, .17, .1, claro); for (const s of [-1, 1]) pieza(B.moldura, m_ + s * (w / 2 + .08), (p + q) / 2, .025, .15, q - p, .07, claro); }
            if (tipo === 'ventana') pieza(B.moldura, m_, p - .05, .08, w + .24, .1, .26, claro);
            if (tipo === 'balcon' && !(estilo.corrido && j === 1)) { const v = j === 1 ? .62 : ult ? .3 : .46; balcon(m_, w + .52, p, v, i); }
            if (tipo === 'tienda' || tipo === 'cierre') {
              const t = (num * 3 + i * 5 + it) % ROTULOS.length, u0 = t % 2 / 2, v1 = 1 - (t >> 1) / 8, uv = [[u0 + .004, v1 - .121], [u0 + .496, v1 - .121], [u0 + .496, v1 - .004], [u0 + .004, v1 - .004]], ww = Math.min(pasoU * .94, 2.5); if (tipo === 'tienda') { B.rot.quad(P(m_ - ww / 2, y0 + 2.86, .1), P(m_ + ww / 2, y0 + 2.86, .1), P(m_ + ww / 2, y0 + 3.3, .1), P(m_ - ww / 2, y0 + 3.3, .1), uv, '#ffffff'); if (!plano) pieza(B.menudo, m_, y0 + 3.08, .04, ww + .06, .5, .1, '#3a2a20'); }
              if (tipo === 'tienda' && !plano && r() < .34) { const c1 = el(['#8c2f2f', '#2f5d50', '#b98a3a', '#33507a', '#e0d6c0']), A1 = P(m_ - ww / 2, 2.84, .12), B1 = P(m_ + ww / 2, 2.84, .12), C1 = P(m_ + ww / 2, 2.4, 1.05), D1 = P(m_ - ww / 2, 2.4, 1.05), U = [[0, 0], [1, 0], [1, 1], [0, 1]]; B.menudo.quad(D1, C1, B1, A1, U, c1, [.9, .9, 1, 1]).quad(P(m_ - ww / 2, 2.2, 1.05), P(m_ + ww / 2, 2.2, 1.05), C1, D1, U, c1, [.75, .75, .85, .85]); }
              else if (tipo === 'tienda' && !bajo && r() < .4) { pieza(B.fino, a - .16, 2.6, .18, .03, .03, .34, '#1d1e20'); pieza(B.fino, a - .16, 2.43, .3, .13, .22, .13, '#e8c987'); pieza(B.fino, a - .16, 2.56, .3, .18, .04, .18, '#1d1e20'); pieza(B.fino, a - .16, 2.31, .3, .15, .03, .15, '#1d1e20'); }
            }
            if (tipo === 'portal' && !plano) { pieza(B.pared, m_, q + .14, .06, w + .56, .28, .2, claro); for (const s of [-1, 1]) pieza(B.pared, m_ + s * (w / 2 + .14), q / 2, .05, .26, q, .16, claro); }
          });
          if (j === 1 && estilo.corrido && N && !(ult && estilo.ventanaArriba)) balcon(L / 2, Math.max(1.5, L - .5), y0 + .1, .62, 0);
          if (j && !plano) pieza(B.pared, L / 2, y0 + (j === 1 ? 0 : -.02), .04, L, j === 1 ? .24 : .1, j === 1 ? .2 : .1, j === 1 ? claro : pared);
          if (!j && !bajo && estilo.sillares) for (let q = .7; q < 3.6; q += .7) { let u0 = 0; for (const [a, b, , t] of [...hu, [L, L, 0, 9]]) { if (t < q) continue; if (a - u0 > .1) pieza(B.moldura, (u0 + a) / 2, q, .001, a - u0, .03, .012, '#8f877a'); u0 = b; } }
        }
        if (!plano) pieza(B.pared, L / 2, .3, .035, L, .6, .08, '#8d867a');
        if (!bajo) for (const s of [0, L]) if (r() < .35) pieza(B.menudo, s ? L - .12 : .12, H / 2, .1, .1, H - .2, .1, '#6b6a66');      // bajantes
        // alero de madera con canecillos
        const vu = .52, G = P(0, H + .02, 0), I = P(L, H + .02, 0), Q = [[0, 0], [L / 2.2, 0], [L / 2.2, .25], [0, .25]]; B.teja.quad(P(-.02, H - .16, vu), P(L + .02, H - .16, vu), I, G, Q, '#ffffff'); B.menudo.quad(P(-.02, H - .3, vu), P(L + .02, H - .3, vu), P(L + .02, H - .16, vu), P(-.02, H - .16, vu), Q, '#5a4030'); B.menudo.quad(P(0, H - .24, 0), P(L, H - .24, 0), P(L, H - .3, vu), P(0, H - .3, vu), Q, '#4a3527', [.7, .7, .9, .9]);
        if (!bajo) for (let q = .25; q < L; q += .5) pieza(B.fino, q, H - .34, .22, .1, .12, .42, '#4d3728');
        // ropa tendida y aire acondicionado
        if (!bajo && N > 1 && r() < .3) { const j = 2 + (r() * Math.max(1, n - 3) | 0); if (j < J) for (let q = 0; q < 5; q++) { const U = pasoU * .8 + q * .42; if (U > L - .5) break; const c1 = el(['#ece7da', '#c9505a', '#4f7fa8', '#e0b445', '#ece7da', '#5b7a5a']), h1 = .5 + r() * .35, y = suelo_(j) + .15; B.menudo.quad(P(U, y - h1, .78), P(U + .36, y - h1, .78), P(U + .36, y, .78), P(U, y, .78), [[0, 0], [1, 0], [1, 1], [0, 1]], c1); } }
        function balcon(m_, w, y, v, i) {
          const cel = celda(j1(y) ? HUECO.rejaRica : estilo.reja, 0), rep = Math.max(1, Math.round(w / 1.05)), a = m_ - w / 2, b = m_ + w / 2, h = .98; pieza(B.pared, m_, y - .06, v / 2, w, .12, v, '#b7ad9b'); if (!plano) for (const s of [-1, 1]) { pieza(B.fino, m_ + s * (w / 2 - .22), y - .17, v * .42, .035, .09, v * .8, '#26282b'); pieza(B.fino, m_ + s * (w / 2 - .22), y - .27, .06, .035, .2, .05, '#26282b'); };
          for (let q = 0; q < rep; q++) B.hierro.quad(P(a + w * q / rep, y, v - .03), P(a + w * (q + 1) / rep, y, v - .03), P(a + w * (q + 1) / rep, y + h, v - .03), P(a + w * q / rep, y + h, v - .03), cel, '#ffffff'); if (v > .35) { const lado = [[cel[0][0], cel[0][1]], [cel[0][0] + (cel[1][0] - cel[0][0]) * v, cel[0][1]], [cel[0][0] + (cel[1][0] - cel[0][0]) * v, cel[2][1]], [cel[0][0], cel[2][1]]]; B.hierro.quad(P(a, y, 0), P(a, y, v - .03), P(a, y + h, v - .03), P(a, y + h, 0), lado, '#ffffff'); B.hierro.quad(P(b, y, v - .03), P(b, y, 0), P(b, y + h, 0), P(b, y + h, v - .03), lado, '#ffffff'); }
          pieza(B.menudo, m_, y + h, v - .03, w, .045, .05, '#17181a'); if (r() < (bajo ? .15 : .32)) for (let q = 0; q < (bajo ? 1 : 3); q++) { const U = a + .25 + r() * (w - .5), t = P(U, y + .34, v + .02); B.fino.ball(...t, .2, .2, .15, el(['#4f7a3a', '#3f6632', '#6b8f45']), 5); if (!bajo) { B.fino.ball(t[0], t[1] + .13, t[2], .1, .07, .1, el(['#c23f4a', '#d9607a', '#e08a3a']), 4); pieza(B.fino, U, y + .13, v - .1, .26, .24, .2, '#a65f3e'); } }
        }
        function j1(y) { return y < PLANTA_BAJA + 1; }
      });
    });
    /* tejado, chimeneas y buhardillas */
    const P3 = []; for (let i = 0; i < techo.length; i += 9) { const q = [0, 3, 6].map(o => [techo[i + o], H + .02 + techo[i + o + 2], techo[i + o + 1]]); let [a, b, c] = q; const ny = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]); if (ny < 0) [b, c] = [c, b]; const A2 = Math.abs(ny), U = p => { const gx = pend(a, b, c); return [(p[0] * -gx[1] + p[2] * gx[0]) / 2.2, (p[0] * gx[0] + p[2] * gx[1]) / 2.2]; }; B.teja.quad(a, b, c, c, [U(a), U(b), U(c), U(c)], ['#ffffff', '#f3e6dc', '#e8d8cc'][num % 3]); if (A2 > 3) P3.push([a, b, c, A2]); }
    const techo_ = { t: 'lista', l: P3.map(q => q.slice(0, 3)) }; P3.sort((a, b) => b[3] - a[3]); for (let k = 0; k < Math.min(bajo ? 1 : 3, P3.length); k++) { const [a, b, c] = P3[k], x = (a[0] + b[0] + c[0]) / 3, y = (a[1] + b[1] + c[1]) / 3, z = (a[2] + b[2] + c[2]) / 3, g = seeded(num + k * 7)() * 3; const m4 = new THREE.Matrix4().makeRotationY(g).setPosition(x, y, z); if (k < 2) { B.menudo.add(new THREE.BoxGeometry(.7, 2, .5), '#c39a7c', m4); if (!bajo) for (const s of [-.18, .18]) B.menudo.cyl(x + s, y + 1.16, z, .1, .12, .36, '#a65f3e', 6); } else { B.menudo.cyl(x, y + 1.5, z, .02, .03, 3, '#8a8d90', 4); for (let q = 0; q < 3; q++) B.menudo.box(x, y + 2 + q * .35, z, 1 - q * .22, .03, .03, '#8a8d90'); } }
    for (const [cx, cz, hw, hd, c, s] of choques) { const X = Math.abs(hw * c) + Math.abs(hd * s), Z = Math.abs(hw * s) + Math.abs(hd * c); solids.push({ x0: cx - X, x1: cx + X, z0: cz - Z, z1: cz + Z, h: H, r: { cx, cz, hw, hd, c, s }, big: true, opaco: H, techo: techo_, planta: anillos, lote: { x: choques[0][0], z: choques[0][1] } }); }
  });
  /* suelo de adoquín y arquitectura menuda de la calle */
  LATINA_ZONAS.forEach(Z => { const s = new THREE.Shape(Z.map(p => new THREE.Vector2(p[0], -p[1]))), g = new THREE.ShapeGeometry(s), uv = g.attributes.uv, p = g.attributes.position; g.rotateX(-Math.PI / 2); for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / 5, p.getZ(i) / 5); g.translate(0, .045, 0); B.suelo.add(g, '#ffffff'); });
  for (const [, c] of LATINA_CALLES) for (let i = 1; i < c.length; i++) { const [a, b] = [c[i - 1], c[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / L * .14, nz = (b[0] - a[0]) / L * .14; if (L > .5) B.suelo.quad([a[0] + nx, .055, a[1] + nz], [b[0] + nx, .055, b[1] + nz], [b[0] - nx, .055, b[1] - nz], [a[0] - nx, .055, a[1] - nz], [[0, .012], [L / 5, .012], [L / 5, .04], [0, .04]], '#e6e0d6'); }
  farolillos(B); plazuela(B);
  pinta(B);
}
/* huecos anchos: arbolado, terrazas y una fuente de caño */
const libreDe = (x, z, m) => enLatina(x, z) && !solids.some(s => x > s.x0 - m && x < s.x1 + m && z > s.z0 - m && z < s.z1 + m && (!s.r || (Math.abs((x - s.r.cx) * s.r.c + (z - s.r.cz) * s.r.s) < s.r.hw + m && Math.abs((z - s.r.cz) * s.r.c - (x - s.r.cx) * s.r.s) < s.r.hd + m)));
const aCalle = (x, z) => Math.min(...LATINA_CALLES.flatMap(([, c]) => c.slice(1).map((b, i) => { const a = c[i], X = b[0] - a[0], Z = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * X + (z - a[1]) * Z) / (X * X + Z * Z))); return Math.hypot(a[0] + X * t - x, a[1] + Z * t - z); })));
// farolillos de pared a lo largo de las calles estrechas
function farolillos(B) {
  let lado = 1; for (const [, c] of LATINA_CALLES) for (let i = 1; i < c.length; i++) { const [a, b] = [c[i - 1], c[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L;
    for (let t = 5; t < L - 2; t += 12) { const x = a[0] + dx * t, z = a[1] + dz * t; if (!enLatina(x, z)) continue; lado = -lado; for (const s of [lado, -lado]) { let d = 0; while (d < 6 && libreDe(x - dz * s * d, z + dx * s * d, 0)) d += .1; if (d >= 6 || d < .8 || !enLatina(x - dz * s * d, z + dx * s * d)) continue; const X = x - dz * s * (d - .75), Z = z + dx * s * (d - .75), g = new THREE.BoxGeometry(.05, .05, .8); g.rotateY(Math.atan2(-dz * s, dx * s)); g.translate(X - dz * s * .38, 4.98, Z + dx * s * .38); B.menudo.add(g, '#1d2321'); B.menudo.cyl(X, 4.84, Z, .04, .22, .14, '#1d2321', 6); B.menudo.cyl(X, 4.39, Z, .11, .07, .07, '#1d2321', 6); lampSpots.push([X, Z]); break; } } }
}
const ARBOLES_LATINA = [], FUENTE_L = { x: enX(-128), z: enZ(106) };
const pilar = (x, z, r, h) => solids.push({ x0: x - r, x1: x + r, z0: z - r, z1: z + r, h });
function plazuela(B) {
  const m = B.menudo, G = '#b9b0a0', { x, z } = FUENTE_L; ARBOLES_LATINA.length = 0;
  B.suelo.cyl(x, .1, z, 2.3, 2.3, .2, '#d8d0c2', 8); B.pared.cyl(x, .42, z, 1.5, 1.6, .5, G, 8); m.cyl(x, .69, z, 1.3, 1.3, .05, '#4f7f8c', 8); B.pared.cyl(x, 1.4, z, .34, .42, 1.7, G, 8); B.pared.cyl(x, 2.3, z, .5, .4, .16, '#a59c8c', 8); B.pared.ball(x, 2.62, z, .3, .3, .3, G, 8); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { m.box(x + a * .48, 1.5, z + b * .48, .06 + Math.abs(a) * .28, .06, .06 + Math.abs(b) * .28, '#6f5a33'); m.box(x + a * .68, 1.08, z + b * .68, .035, .82, .035, '#cfe6ee'); } pilar(x, z, 1.6, 2.6);
  const r = seeded(88), puestos = [[x, z, 5]], cabe = (X, Z, d) => libreDe(X, Z, 1.9) && puestos.every(p => Math.hypot(p[0] - X, p[1] - Z) > d + p[2]);
  for (let Z = enZ(84); Z < enZ(220); Z += 7.2) for (let X = enX(-196); X < enX(-58); X += 7.2) { if (!cabe(X, Z, 2.4)) continue; if (aCalle(X, Z) < 2.6 || !libreDe(X, Z, 3)) continue; const arbol = ((X * 5 + Z * 3) / 7.2 | 0) % 3; if (arbol) { ARBOLES_LATINA.push([r() < .3 ? 'amor' : 'platano', X, Z, .62 + r() * .14]); puestos.push([X, Z, 2]); m.box(X, .06, Z, 1.5, .07, 1.5, '#5b4a38'); pilar(X, Z, .3, 4); } else { terraza(X, Z, r); puestos.push([X, Z, 2.4]); } }
  /* farolas de pie donde no llegan los farolillos */
  for (let Z = enZ(80); Z < enZ(224); Z += 4) for (let X = enX(-198); X < enX(-56); X += 4) if (libreDe(X, Z, 1.3) && puestos.every(p => Math.hypot(p[0] - X, p[1] - Z) > 2.6) && lampSpots.every(l => Math.hypot(l[0] - X, l[1] - Z) > 12) && aCalle(X, Z) > 1.8) { const C = '#27312d'; m.cyl(X, .12, Z, .26, .3, .24, C, 8); m.cyl(X, .5, Z, .13, .2, .6, C, 8); m.cyl(X, 2.5, Z, .055, .085, 3.9, C, 7); m.cyl(X, 4.39, Z, .13, .07, .1, C, 6); m.cyl(X, 4.84, Z, .04, .24, .14, C, 6); lampSpots.push([X, Z]); pilar(X, Z, .2, 4); }
  function terraza(X, Z, r) {
    const c = ['#efe6d2', '#8c2f2f', '#2f5d50'][r() * 3 | 0]; m.cyl(X, 1.35, Z, .035, .035, 2.7, '#5a4030', 5); { const g = new THREE.ConeGeometry(1.75, .6, 8, 1, true); g.translate(X, 2.8, Z); m.add(g, c); } pilar(X, Z, .45, 1);
    for (const a of [.4, 2.5, 4.6]) { const u = X + Math.cos(a) * 1.15, v = Z + Math.sin(a) * 1.15; B.fino.cyl(u, .72, v, .34, .34, .04, '#c9ccc9', 8); B.fino.cyl(u, .36, v, .03, .16, .7, '#6d7072', 5); if (!gfx.low) for (const s of [-.6, .6]) { const U = u - Math.sin(a) * s, W = v + Math.cos(a) * s; B.fino.box(U, .45, W, .38, .04, .38, '#7a5638'); B.fino.box(U - Math.sin(a) * s * .3, .72, W + Math.cos(a) * s * .3, .36, .4, .05, '#7a5638'); for (const q of [-.15, .15]) B.fino.box(U + q, .22, W, .03, .44, .3, '#5a4030'); } }
  }
}
const pend = (a, b, c) => { const n = [(b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])], l = Math.hypot(...n); return l < 1e-3 ? [0, 1] : [n[0] / l, n[1] / l]; };
const celdaLisa = () => { const i = 20 % COL, j = 20 / COL | 0; return [[i / COL, 1 - (j + 1) / FIL], , [(i + 1) / COL, 1 - j / FIL]]; };
function pinta(B) {
  const plano_ = gfx.flat; if (plano_) for (const k of ['p', 'n', 'c', 'u']) for (const v of B.carpN[k]) B.hierro[k].push(v);
  if (plano_) { const m = B.menudo, h = B.hierro, [[u0, v0], , [u1, v1]] = celdaLisa(); for (const k of ['p', 'n', 'c']) for (const v of m[k]) h[k].push(v); for (let q = 0; q < m.u.length; q += 2) h.u.push((u0 + u1) / 2, (v0 + v1) / 2); m.p.length = 0; }      // en mínima, ventanas apagadas y rejas van juntas
  const map = lamina(false), luz = lamina(true), S = THREE, carp = std({ map, emissiveMap: luz, emissive: 0xffffff, emissiveIntensity: 0, vertexColors: true, roughness: .42, metalness: .1 }, 1.2), carpN = std({ map, vertexColors: true, roughness: .42, metalness: .1 }, 1.2); lampMats.push([carp, 1, true]);
  const rot = std({ map: laminaMuestras(), vertexColors: true, roughness: .7, emissive: 0xffffff, emissiveIntensity: 0 }, .6); rot.emissiveMap = rot.map; lampMats.push([rot, .35, true]);
  const media = gfx.flat ? 42 : gfx.low ? 60 : 95, fina = gfx.low ? 12 : gfx.quality === 'alta' ? 30 : 20, pon = (b, m, som, cerca) => { if (!b.p.length || gfx.flat && cerca === fina) return; const g = b.chunks(M(m), som, 0, cerca === fina ? 22 : b === B.suelo ? 200 : b === B.teja || b === B.rot || b === B.carpN ? 72 : 36); g.name = 'latina_' + Object.keys(B).find(k => B[k] === b); city.add(g); for (const x of g.children) { x.geometry.computeBoundingSphere(); x.userData.cerca = cerca; CERCA.push(x); } }; CERCA.length = 0;
  const revoco = matMate({ map: groundTex('#f4f1ea', .06, .2), vertexColors: true, roughness: .93 }, .7), menudo = matMate({ vertexColors: true, roughness: .75, side: S.DoubleSide }, .7); pon(B.pared, revoco, true); pon(B.moldura, revoco, false, fina); pon(B.fino, menudo, false, fina); pon(B.carp, carp, false); if (!plano_) pon(B.carpN, carpN, false); pon(B.teja, matMate({ map: tejaTex(), vertexColors: true, roughness: .9, side: S.DoubleSide }, .6), true); pon(B.menudo, menudo, !gfx.low, media);
  pon(B.hierro, matMate({ map, vertexColors: true, roughness: .6, alphaTest: gfx.low ? .5 : .35, side: S.DoubleSide }, .5), false, plano_ ? 0 : media); pon(B.rot, rot, false);
  { const u = B.suelo.u, k = 5 / PIEZAS.adoquin.m; for (let q = 0; q < u.length; q++) u[q] *= k; pon(B.suelo, matSuelo('adoquin', { polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }), false); }
}
// lo menudo solo se dibuja de cerca; y se pinta de delante hacia atrás, para no calcular la luz de lo que queda tapado
const CERCA = [];
escucha('luces', cam => { const p = cam.position; for (const m of CERCA) { const c = m.geometry.boundingSphere, d = Math.hypot(c.center.x - p.x, c.center.y - p.y, c.center.z - p.z); if (m.userData.cerca) m.visible = d < m.userData.cerca + c.radius; m.renderOrder = Math.min(d / 1000, .4) - .5; } });
/* callejeo: las calles reales también son camino para la gente y salen en el plano */
escucha('montar', () => {
  for (const [name, c] of LATINA_CALLES) { const a = c[0], b = c[c.length - 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]); if (len < 26 || !name) continue; const A = { id: '', x: a[0], z: a[1], rb: 3, cl: 3, adj: [] }, Z = { id: '', x: b[0], z: b[1], rb: 3, cl: 3, adj: [] }, e = { name, hw: 2, ac: 2, car: 0, med: 0, ap: 0, a: A, b: Z, len, dx: (b[0] - a[0]) / len, dz: (b[1] - a[1]) / len, ped: 1, estrecha: true }; A.adj.push(e); Z.adj.push(e); EDGES.push(e); }
});

export { ARBOLES_LATINA, construyeLatina, pisaLatina, tejaTex };
