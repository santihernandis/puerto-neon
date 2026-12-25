/* Rostros para las escenas: cabeza esculpida por fórmula, piel pintada, ojos con párpados y gestos musculares */
import { angDiff, clamp, rand, sstep } from '../nucleo/utiles.js';
import { Batch, canvasTex, cloudField, datosTex, gfx, lin, lowSeg, seeded } from '../motor/gfx.js';
import { bustAt, makePerson } from './persona.js';
const bump = (x, y, x0, y0, sx, sy) => Math.exp(-(((x - x0) / sx) ** 2) - ((y - y0) / sy) ** 2);
// perfil de la cabeza: altura, media anchura, fondo delantero y trasero (barbilla en -1, coronilla en 1)
const SKULL = [[-1.1, .34, .3, .42], [-1.05, .37, .52, .43], [-1, .38, .7, .45], [-.93, .42, .77, .48], [-.78, .5, .78, .56], [-.6, .575, .78, .68], [-.35, .635, .785, .82], [-.1, .67, .79, .9], [.15, .69, .8, .96], [.4, .69, .785, .96], [.6, .63, .7, .86], [.78, .5, .56, .68], [.91, .33, .37, .46], [.98, .15, .17, .2], [1, .001, .001, .001]];
function skullAt(y) { let i = 0; while (i < SKULL.length - 2 && SKULL[i + 1][0] < y) i++; const a = SKULL[i], b = SKULL[i + 1], t = clamp((y - a[0]) / (b[0] - a[0]), 0, 1); const p = SKULL[Math.max(0, i - 1)], q = SKULL[Math.min(SKULL.length - 1, i + 2)], h = b[0] - a[0], t2 = t * t, t3 = t2 * t;
  return [1, 2, 3].map(k => { const m = i ? (b[k] - p[k]) / (b[0] - p[0]) * h : b[k] - a[k], n = i < SKULL.length - 3 ? (q[k] - a[k]) / (q[0] - a[0]) * h : b[k] - a[k]; return Math.max(.001, (2 * t3 - 3 * t2 + 1) * a[k] + (t3 - 2 * t2 + t) * m + (3 * t2 - 2 * t3) * b[k] + (t3 - t2) * n); }); }
const MOUTH = -.6, MW = .25, EYE = { x: .285, y: 0, z: .565, r: .15 };
const FACE_LOW = () => gfx.low;
function faceGrid() {
  if (faceGrid.g) return faceGrid.g;
  const k = FACE_LOW() ? .62 : 1, C = Math.round(76 * k / 2) * 2, rows = [], span = (a, b, n) => { n = Math.max(2, Math.round(n * k)); for (let i = 0; i < n; i++) rows.push({ y: a + (b - a) * i / n, in: 0 }); };
  span(-1.1, -1, 4); span(-1, -.7, 9); span(-.7, MOUTH, 8);
  for (const d of [0, .5, 1]) rows.push({ y: MOUTH, in: d, low: true }); for (const d of [1, .5, 0]) rows.push({ y: MOUTH, in: d });
  span(MOUTH + .012, -.5, 8); span(-.5, -.28, 12); span(-.28, .3, 22); span(.3, .75, 9); for (let i = 0; i <= 7; i++) rows.push({ y: .75 + .25 * Math.sin(i / 7 * Math.PI / 2), in: 0 });
  const idx = []; for (let r = 0; r < rows.length - 1; r++) for (let c = 0; c < C; c++) { const a = r * (C + 1) + c, b = a + C + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  return faceGrid.g = { C, rows, idx };
}
const gridAngle = c => { const s = c * 2 - 1; return Math.PI * Math.sign(s) * Math.pow(Math.abs(s), 1.45); };
const angleGrid = a => (Math.sign(a) * Math.pow(Math.abs(a) / Math.PI, 1 / 1.45) + 1) / 2;
function skinPoint(f, a, y) {
  const [w0, fr, bk] = skullAt(y), sn = Math.sin(a), cs = Math.cos(a), w = w0 * (1 + (f.jaw || 0) * sstep(-.2, -.7, y) + (f.wide || 0) * .5);
  let x = w * Math.sign(sn) * Math.pow(Math.abs(sn), .94), z = cs > 0 ? fr * Math.pow(cs, .84) : bk * cs, Y = y;
  if (cs > 0) {
    const m = Math.abs(x), n = f.nose || 1, nw = f.noseW || 1, L = f.lips || 1, age = f.age || 0, t = clamp((.14 - y) / .5, 0, 1);
    z += .045 * (f.brow || 1) * bump(m, y, .25, .17, .2, .075) - .02 * bump(m, y, 0, .2, .06, .08);
    z -= .17 * bump(m, y, EYE.x, -.005, .165, .105) + .03 * bump(m, y, .15, .02, .06, .09);
    z += (.055 + .125 * t * t) * n * Math.exp(-((x / ((.062 + .035 * t) * nw)) ** 2)) * sstep(.2, .06, y) * sstep(-.475, -.415, y);
    z += .055 * n * bump(m, y, 0, -.355, .085 * nw, .07) + .085 * nw * bump(m, y, .1 * nw, -.4, .045, .048);
    z += .045 * (f.cheek || 1) * bump(m, y, .42, -.17, .15, .13) - (.03 + age * .05) * bump(m, y, .47, -.45, .13, .14);
    z -= (.012 + age * .03) * Math.exp(-(((m - (.13 + (-.4 - y) * .55)) / .03) ** 2)) * sstep(-.72, -.6, y) * sstep(-.36, -.44, y);
    z += .025 * bump(m, y, .28, -.13, .12, .035) * (.4 + age * 1.6);
    z += .055 * bump(m, y, 0, MOUTH, .24, .12) + .032 * L * bump(m, y, .055, MOUTH + .052, .1, .028) + .046 * L * bump(m, y, 0, MOUTH - .062, .13, .036);
    z -= .03 * bump(m, y, MW, MOUTH, .045, .05) + .035 * bump(m, y, 0, -.765, .16, .035) + .008 * bump(m, y, 0, -.5, .025, .05);
    z += .06 * (f.chin || 1) * bump(m, y, 0, -.89, .17, .1);
    if (y < -.85) Y -= (f.chin || 1) * .02 * Math.exp(-((x / .2) ** 2));
  }
  return [x, Y, z];
}
// desplazamiento de cada músculo en un punto en reposo
const SIDE = { L: 1, R: -1 }, sideMask = (x, s) => sstep(-.06, .06, x * SIDE[s]);
const MUSCLES = {
  jaw(p, a, y, r) { const x = Math.abs(p[0]); if (p[2] < -.2) return null; const lip = x < MW ? Math.sqrt(1 - (x / MW) ** 2) : 0, lat = sstep(1.7, .55, Math.abs(a)), up = r.y > MOUTH || (r.y === MOUTH && !r.low); if (up) return [0, .025 * lip * sstep(-.4, -.6, y), 0]; const t = sstep(0, .2, MOUTH - y), k = lip * (1 - t) + lat * t; return [0, -.24 * k, -.06 * k]; },
  smileL: p => smileAt(p, 'L'), smileR: p => smileAt(p, 'R'),
  frown(p) { const x = Math.abs(p[0]), k = p[2] > 0 ? bump(x, p[1], MW, MOUTH, .1, .1) : 0, q = p[2] > 0 ? bump(x, p[1], 0, -.76, .2, .08) : 0; return [0, -.085 * k + .02 * q, .02 * q - .01 * k]; },
  browUpL: p => browUp(p, 'L'), browUpR: p => browUp(p, 'R'),
  browIn(p) { const x = Math.abs(p[0]); if (p[2] < 0) return null; return [0, .085 * bump(x, p[1], .1, .22, .12, .12) - .035 * bump(x, p[1], .42, .2, .13, .1), .012 * bump(x, p[1], 0, .3, .1, .1)]; },
  browDown(p) { const x = Math.abs(p[0]); if (p[2] < 0) return null; const k = bump(x, p[1], .13, .2, .14, .1); return [-Math.sign(p[0]) * .035 * k, -.075 * k - .03 * bump(x, p[1], .38, .2, .13, .08), .03 * k - .035 * bump(x, p[1], 0, .19, .022, .08)]; },
  pucker(p, a, y) { const x = Math.abs(p[0]); if (p[2] < 0) return null; const k = bump(x, y, 0, MOUTH, .3, .13); return [-p[0] * .42 * k, 0, .065 * k]; },
  wide(p, a, y) { const x = Math.abs(p[0]); if (p[2] < 0) return null; const k = bump(x, y, MW, MOUTH, .14, .11); return [Math.sign(p[0]) * .05 * k, .008 * k, -.02 * k]; },
  press(p, a, y, r) { const x = Math.abs(p[0]); if (p[2] < 0 || r.in) return null; const k = bump(x, y, 0, MOUTH, .2, .075); return [0, (y > MOUTH ? -.02 : .02) * k, -.03 * k]; },
  sneer(p) { const x = Math.abs(p[0]); if (p[2] < 0) return null; return [0, .03 * bump(x, p[1], .13, -.42, .08, .09) + .022 * bump(x, p[1], .1, -.54, .09, .035), .015 * bump(x, p[1], .09, -.1, .06, .1)]; },
};
function smileAt(p, s) { const x = Math.abs(p[0]); if (p[2] < 0) return null; const m = sideMask(p[0], s), g = Math.sign(p[0]), k = bump(x, p[1], MW, MOUTH, .13, .11) * m, c = bump(x, p[1], .4, -.27, .16, .15) * m; return [g * (.06 * k + .012 * c), .085 * k + .05 * c, -.03 * k + .045 * c]; }
function browUp(p, s) { const x = Math.abs(p[0]); if (p[2] < 0) return null; const m = sideMask(p[0], s); return [0, (.085 * bump(x, p[1], .27, .23, .2, .13) + .03 * bump(x, p[1], .2, .45, .25, .15)) * m, 0]; }

/* gestos completos; lid: apertura del párpado, squint: párpado inferior, look: mirada */
const MOODS = {
  neutro: { lid: 1 }, alegre: { smileL: .85, smileR: .85, browUpL: .2, browUpR: .2, lid: .82, squint: .6 }, calido: { smileL: .5, smileR: .5, browIn: .35, lid: .9, squint: .35 },
  ironia: { smileL: .8, smileR: .12, browUpL: .75, browDown: .1, lid: .74, squint: .25, tilt: .1 }, triste: { browIn: 1, frown: .65, lid: .66, press: .2, down: .12, tilt: -.06 }, enfado: { browDown: 1, frown: .4, sneer: .55, press: .35, lid: .84, squint: .55, down: .05 },
  sorpresa: { browUpL: 1, browUpR: 1, lid: 1.35, jaw: .16 }, miedo: { browUpL: .7, browUpR: .7, browIn: .9, lid: 1.3, wide: .5, frown: .3 }, duda: { browUpR: .8, browDown: .3, frown: .3, lid: .86, tilt: -.1 }, serio: { browDown: .4, press: .3, lid: .92 }, orgullo: { smileL: .35, smileR: .35, browUpL: .3, browUpR: .3, lid: .78, down: -.08 }, cansado: { browIn: .5, lid: .6, frown: .25, down: .06 },
};
const VISEME = { a: { jaw: .8 }, e: { jaw: .42, wide: .45 }, i: { jaw: .2, wide: .65 }, o: { jaw: .5, pucker: .65 }, u: { jaw: .2, pucker: .95 }, m: { press: .7 }, b: { press: .65 }, p: { press: .7 }, f: { jaw: .06, press: .3 }, v: { press: .5 }, ' ': { jaw: .05 } };
const plain = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

/* ---------- reparto ---------- */
// skin, hair, eyes: colores; top: ropa; el resto modela los rasgos
const LOOKS = {
  nico: { skin: '#c18a64', hair: '#241812', eyes: '#5a3a1e', style: 'tupe', stubble: .55, brow: 1.15, browH: 1.2, jaw: .05, nose: 1.05, top: 'camiseta', cloth: '#30343c', under: '#d9d3c6', pants: '#28376b', v: 1 },
  vera: { skin: '#dba98a', hair: '#d9c08a', roots: '#4a3524', eyes: '#4d7a68', style: 'rapado', woman: 1, lips: 1.25, lipC: '#b0605a', cheek: 1.35, nose: .85, noseW: .85, jaw: -.05, brow: .8, freckles: .7, liner: 1, pierce: 1, top: 'bomber', cloth: '#3f5a43', under: '#1f2126', pants: '#2b2b33', v: 0 },
  chata: { skin: '#d3a07e', hair: '#5f5752', eyes: '#3d2a1c', style: 'moño', woman: 1, age: .75, lips: .95, lipC: '#a8302f', cheek: 1.2, nose: .95, noseW: 1.15, wide: .08, liner: .6, rings: 1, top: 'delantal', cloth: '#7a2f2a', under: '#efe6d2', pants: '#333', v: 4 },
  cangrejo: { skin: '#cc8f6e', hair: '#a5512a', eyes: '#6b8a9a', style: 'cero', beard: 1, age: .35, nose: 1.15, noseW: 1.3, jaw: .1, brow: 1.4, scar: 1, top: 'camiseta', cloth: '#c4541a', pants: '#370617', v: 4 },
  marques: { skin: '#dcb096', hair: '#a9a7a3', eyes: '#7c93a6', style: 'atras', age: .55, nose: 1.2, noseW: .85, jaw: -.02, lips: .75, brow: 1.1, moustache: 1, top: 'traje', cloth: '#23232e', under: '#f2efe8', tie: '#6d1626', pants: '#1d1b26', v: 0 },
  robles: { skin: '#b98360', hair: '#1f1714', eyes: '#3a2516', style: 'moño', woman: 1, age: .35, lips: 1, lipC: '#94524a', cheek: 1.15, nose: 1, top: 'americana', cloth: '#2b3a55', under: '#dfe6ee', liner: .5, pants: '#22262e', v: 1 },
  wifi: { skin: '#e2b797', hair: '#4a2f1e', eyes: '#4c6b3a', style: 'rizos', stubble: .25, nose: .95, jaw: -.1, brow: .8, glasses: '#1c1c20', top: 'sudadera', cloth: '#2e6f78', pants: '#333', v: 0 },
  maruja: { skin: '#e0b79e', hair: '#d9d4cc', eyes: '#5b7a93', style: 'permanente', woman: 1, age: 1, lips: .8, lipC: '#b8636a', cheek: 1.1, nose: 1, wide: .05, glasses: '#8c5a86', rings: 1, top: 'rebeca', cloth: '#8a6fa8', under: '#f1ece2', pants: '#444', v: 4 },
  bruno: { skin: '#94613f', hair: '#17110e', eyes: '#2c1a10', style: 'cero', stubble: .6, jaw: .12, nose: 1.05, noseW: 1.25, lips: 1.3, top: 'cazadora', cloth: '#4a3a2c', under: '#24262b', pants: '#222', v: 2 },
  paca: { skin: '#d8a88a', hair: '#8d8a86', eyes: '#4a3322', style: 'moño', woman: 1, age: .9, lips: .8, cheek: 1.4, nose: 1.05, noseW: 1.2, wide: .1, blush: 1, top: 'rebeca', cloth: '#7a3f55', under: '#e8dfcc', pants: '#3b2f2a', v: 4 },
  julian: { skin: '#94613f', hair: '#1d1816', eyes: '#3a2412', style: 'rizos', beard: .8, nose: 1.05, lips: 1.15, top: 'camisa', cloth: '#4d6a4a', under: '#e8e2d2', pants: '#2f3d55', v: 2 },
  samira: { skin: '#a8714c', hair: '#1a1310', eyes: '#3b2210', style: 'largo', woman: 1, lips: 1.2, lipC: '#96483f', cheek: 1.25, nose: .95, brow: .95, browH: 1.3, liner: .8, top: 'bomber', cloth: '#d99a1c', under: '#24303f', pants: '#24303f', v: 6 },
  anselmo: { skin: '#dfb59c', hair: '#e4e1da', eyes: '#6d8794', style: 'calvo', age: 1, moustache: 1.3, nose: 1.25, noseW: 1.15, lips: .65, brow: 1.2, browH: 1.5, glasses: '#6b5a3a', cap: '#5b564a', top: 'rebeca', cloth: '#5a5f55', under: '#e9e2d0', pants: '#3b3a34', v: 1 },
};

/* ---------- piel, iris y pelo pintados ---------- */
const mixC = (a, b, t) => [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * t), rgbOf = c => { const k = new THREE.Color(c); return [k.r * 255, k.g * 255, k.b * 255]; };
function paintSkin(f, seed) {
  const N = FACE_LOW() ? 384 : 768, cv = document.createElement('canvas'), cb = document.createElement('canvas'); cv.width = cv.height = cb.width = cb.height = N;
  const lee = { willReadFrequently: true }, g = cv.getContext('2d', lee), h = cb.getContext('2d', lee), im = g.createImageData(N, N), bm = h.createImageData(N, N), r = seeded(seed), age = f.age || 0;
  const S0 = rgbOf(f.skin), RED = mixC(S0, [190, 60, 48], .4), DARK = mixC(S0, [70, 34, 26], .5), LIP = f.lipC ? rgbOf(f.lipC) : mixC(S0, [150, 62, 56], .52), HAIR = mixC(rgbOf(f.roots || f.hair), S0, .35), WH = mixC(S0, [255, 236, 214], .35);
  const yOf = j => 1 - j / N * 2.1, folds = [];
  for (let k = 0; k < 4; k++) folds.push([.34 + k * .085, .02 + r() * .015]);
  for (let j = 0; j < N; j++) {
    const y = yOf(j), w = skullAt(y)[0];
    for (let i = 0; i < N; i++) {
      const a = gridAngle(i / N), x = w * Math.sin(a), m = Math.abs(x), front = Math.cos(a) > -.1, n = cloudField[((j * 256 / N) & 255) * 256 + ((i * 256 / N) & 255)] - .5, gr = r() - .5, o = (j * N + i) * 4; let c = S0.slice(), b = 128 + gr * 34 + n * 24;
      if (front) {
        c = mixC(c, RED, .34 * bump(m, y, .4, -.24, .19, .16) * (.7 + (f.blush || 0) + (f.woman ? .25 : 0)) + .3 * bump(m, y, 0, -.37, .13, .1) + .2 * bump(m, y, 0, -.9, .2, .1) + .5 * bump(m, y, .7, -.05, .1, .25));
        c = mixC(c, DARK, .3 * bump(m, y, EYE.x, .03, .19, .1) + (.16 + age * .22) * bump(m, y, EYE.x + .01, -.14, .13, .045) + .22 * bump(m, y, .06, -.1, .035, .22) + .85 * bump(m, y, .055, -.452, .03, .018) + .12 * bump(m, y, 0, -.77, .2, .04));
        c = mixC(c, WH, .22 * bump(m, y, 0, .4, .25, .18) + .28 * bump(x, y, 0, -.12, .025, .2) + .2 * bump(m, y, .37, -.1, .1, .05));
        if (f.stubble || f.beard || f.moustache) { const jaw = sstep(-.42, -.56, y) * sstep(1.65, 1.3, Math.abs(a)) * (1 - .85 * bump(m, y, .33, -.42, .12, .1)), k = Math.max(jaw, sstep(-.46, -.49, y) * sstep(.33, .26, m)) * sstep(-1.09, -1, y); c = mixC(c, HAIR, k * (.32 + (r() < .45 ? .3 : 0)) * Math.max(f.stubble || 0, f.beard || 0, .15)); }
        if (f.freckles && r() < .5) { const q = cloudField[((j * 1.7) & 255) * 256 + ((i * 1.7) & 255)]; if (q > .575) c = mixC(c, [150, 86, 52], f.freckles * .4 * bump(m, y, .22, -.2, .26, .13)); }
        // labios con arco de cupido
        const up = MOUTH + (.062 + .012 * bump(m, y, .06, y, .045, 1) - .014 * bump(m, y, 0, y, .025, 1)) * (f.lips || 1) * Math.sqrt(Math.max(0, 1 - (m / (MW + .01)) ** 2)), dn = MOUTH - .1 * (f.lips || 1) * Math.pow(Math.max(0, 1 - (m / (MW - .01)) ** 2), .7);
        const lp = sstep(up + .012, up - .008, y) * sstep(dn - .014, dn + .01, y) * (m < MW + .01 ? 1 : 0); c = mixC(c, LIP, lp * (f.woman ? .88 : .68)); if (lp > .5) b += Math.sin(a * 190) * 15; if (Math.abs(y - MOUTH) < .008 && m < MW) c = mixC(c, [70, 24, 22], .7);
        if (f.scar) { const d = Math.abs(x - (-.42 - (y + .05) * .25)); if (y > -.3 && y < .42 && d < .013) { c = mixC(c, [236, 176, 158], .75); b += 40; } }
        // arrugas: frente, patas de gallo, surco y contorno del labio
        if (age > .2) { let k = 0; for (const [q, s] of folds) k = Math.max(k, Math.exp(-(((y - q - Math.sin(x * 9) * s) / .009) ** 2)) * sstep(.5, .3, m)); for (const s of [-.35, 0, .4]) k = Math.max(k, Math.exp(-(((y - .0 - (m - .45) * s) / .008) ** 2)) * sstep(.44, .48, m) * sstep(.64, .52, m)); k = Math.max(k, 1.1 * Math.exp(-(((m - (.13 + (-.4 - y) * .55)) / .012) ** 2)) * sstep(-.76, -.64, y) * sstep(-.36, -.44, y)); if (y > MOUTH + .06 && y < -.5 && m < .2) k = Math.max(k, .5 * Math.max(0, Math.sin(m * 150)) ** 4); k = Math.max(k, .8 * bump(m, y, .045, .22, .008, .07)); c = mixC(c, DARK, k * age * .5); b -= k * age * 90; }
      }
      for (let q = 0; q < 3; q++) im.data[o + q] = c[q] * (1 + n * .09 + gr * .035); im.data[o + 3] = 255; bm.data[o] = bm.data[o + 1] = bm.data[o + 2] = clamp(b, 0, 255); bm.data[o + 3] = 255;
    }
  }
  g.putImageData(im, 0, 0); h.putImageData(bm, 0, 0);
  // cejas pelo a pelo
  const X = (x, y) => angleGrid(Math.asin(clamp(x / skullAt(y)[0], -1, 1))) * N, Y = y => (1 - y) / 2.1 * N, bh = f.browH || 1, bc = f.roots || f.hair;
  g.strokeStyle = new THREE.Color(bc).lerp(new THREE.Color('#1a1310'), age > .6 ? .15 : .45).getStyle(); g.lineCap = 'round'; g.lineWidth = N / 440;
  for (const s of [-1, 1]) for (let k = 0; k < 190; k++) { const t = r(), x = .1 + t * .37, y = .175 + Math.sin(t * 2.3) * .055 - t * .03 + (r() - .5) * .062 * bh * (1.1 - t * .8), l = .035 + r() * .03; g.globalAlpha = .35 + r() * .5; g.beginPath(); g.moveTo(X(s * x, y), Y(y)); g.lineTo(X(s * (x + l * (.45 + t * .7)), y), Y(y + l * (.75 - t * 1.1))); g.stroke(); }
  const T1 = datosTex(g.getImageData(0, 0, N, N).data, N, N, true), T2 = datosTex(bm.data, N, N); T1.wrapS = T1.wrapT = T2.wrapS = T2.wrapT = THREE.ClampToEdgeWrapping; T1.anisotropy = T2.anisotropy = 4; return [T1, T2];
}
function irisTex(color) {
  return canvasTex(128, 128, (g) => { const r = seeded(9), c = new THREE.Color(color); g.fillStyle = '#120c0a'; g.fillRect(0, 0, 128, 128); g.fillStyle = c.getStyle(); g.beginPath(); g.arc(64, 64, 57, 0, 7); g.fill(); for (let i = 0; i < 170; i++) { const a = r() * 6.3, l = c.clone().offsetHSL((r() - .5) * .05, 0, (r() - .35) * .26); g.strokeStyle = l.getStyle(); g.globalAlpha = .55; g.lineWidth = 1.4; g.beginPath(); g.moveTo(64 + Math.cos(a) * 24, 64 + Math.sin(a) * 24); g.lineTo(64 + Math.cos(a) * (40 + r() * 16), 64 + Math.sin(a) * (40 + r() * 16)); g.stroke(); } g.globalAlpha = 1; const d = g.createRadialGradient(64, 64, 40, 64, 64, 64); d.addColorStop(0, 'rgba(0,0,0,0)'); d.addColorStop(1, 'rgba(10,6,4,.9)'); g.fillStyle = d; g.fillRect(0, 0, 128, 128); g.fillStyle = '#050304'; g.beginPath(); g.arc(64, 64, 25, 0, 7); g.fill(); });
}
function hairTex(color) {
  return canvasTex(256, 256, g => { const r = seeded(21), c = new THREE.Color(color); g.fillStyle = c.clone().offsetHSL(0, 0, -.05).getStyle(); g.fillRect(0, 0, 256, 256); for (let i = 0; i < 900; i++) { const x = r() * 256, k = c.clone().offsetHSL((r() - .5) * .02, 0, (r() - .55) * .22); g.strokeStyle = k.getStyle(); g.globalAlpha = .55; g.lineWidth = .8 + r(); g.beginPath(); const y = r() * 256, l = 60 + r() * 120; g.moveTo(x, y); g.bezierCurveTo(x + 4, y + l * .3, x - 4, y + l * .6, x + (r() - .5) * 8, y + l); g.stroke(); } });
}

/* ---------- peinados ---------- */
const lineAt = (pts, x) => { let i = 0; while (i < pts.length - 2 && pts[i + 1][0] < x) i++; const a = pts[i], b = pts[i + 1]; return a[1] + (b[1] - a[1]) * clamp((x - a[0]) / (b[0] - a[0]), 0, 1); };
const curl = (p, k) => Math.sin(p[0] * k + p[1] * k * .7) * Math.sin(p[1] * k * 1.1 - p[2] * k * .6) * Math.sin(p[2] * k + 1.3);
const STYLES = {
  tupe: { hf: .6, t: (p, a, y) => .055 + sstep(.45, .95, y) * .09 + bump(p[0], p[2], .05, .5, .5, .35) * sstep(.55, .8, y) * .14 + curl(p, 13) * .025 },
  rapado: { hf: .58, side: 1, t: (p, a, y) => .02 + sstep(.4, .85, y) * (.05 + .09 * sstep(-.5, .6, p[0]) + bump(p[0], p[2], .2, .5, .5, .4) * .13) + curl(p, 14) * .025 },
  moño: { hf: .57, bun: 1, t: (p, a, y) => .05 + sstep(.6, 1, y) * .03 + Math.sin(a * 46) * .006 },
  cero: { hf: .55, t: () => .014 }, atras: { hf: .64, t: (p, a, y) => .05 + sstep(.55, .95, y) * .05 + Math.sin(a * 60 + y * 3) * .008 },
  rizos: { hf: .54, t: (p, a, y) => .15 + sstep(.3, .9, y) * .1 + curl(p, 15) * .1 + curl(p, 27) * .035 }, permanente: { hf: .55, t: (p, a, y) => .15 + sstep(.4, .95, y) * .05 + curl(p, 19) * .075 },
  largo: { hf: .56, long: 1, t: (p, a, y) => .075 + sstep(.55, .95, y) * .05 + Math.sin(a * 38) * .008 }, calvo: { hf: .56, top: .42, t: (p, a) => .05 + Math.sin(a * 50) * .008 },
};
function hairShell(f, base, side, grid) {
  const st = STYLES[f.style], G = grid || faceGrid(), out = new Float32Array(base.length), keep = out.keep = new Uint8Array(base.length / 3), hl = [[0, st.hf], [.3, st.hf + .015], [.58, st.hf + (f.woman ? .01 : .06)], [.86, st.hf - .1], [1.05, .22], [1.2, -.06], [1.34, -.1], [1.5, .12], [1.9, .05], [2.3, -.45], [3.15, -.72]];
  G.rows.forEach((r, j) => { for (let c = 0; c <= G.C; c++) { const o = (j * (G.C + 1) + c) * 3, p = [base[o], base[o + 1], base[o + 2]], a = gridAngle(c / G.C), y = r.y, h = lineAt(hl, Math.abs(a)) + (Math.sin(a * 31) + Math.sin(a * 53 + 1)) * .006;
    let k = sstep(-.03, .2, y - h); if (st.top && y > st.top) k *= sstep(st.top + .14, st.top, y); if (side) k *= 1; else if (st.side) k *= sstep(.36, .5, y + (p[2] < 0 ? .06 : 0));
    k = Math.sqrt(k); keep[o / 3] = k > .01 ? 1 : 0; const t = k > .01 ? k * (side ? .018 : st.t(p, a, y)) - (1 - k) * .012 : -.02, l = Math.hypot(p[0], p[1] - .1, p[2]) || 1; out[o] = p[0] + p[0] / l * t; out[o + 1] = p[1] + (p[1] - .1) / l * t; out[o + 2] = p[2] + p[2] / l * t; } });
  return out;
}

/* ---------- montaje ---------- */
const filmMats = [];
// en gama baja, material sin cálculo por píxel
const filmStd = o => { if (gfx.flat) { o = { ...o }; for (const k of ['roughness', 'metalness', 'bumpMap', 'bumpScale']) delete o[k]; } const m = gfx.flat ? new THREE.MeshLambertMaterial(o) : new THREE.MeshStandardMaterial(o); filmMats.push(m); return m; };
function makeHead(id) {
  const f = LOOKS[id], G = faceGrid(), n = G.rows.length * (G.C + 1), base = new Float32Array(n * 3), uv = new Float32Array(n * 2), dark = new Float32Array(n * 3).fill(1), root = new THREE.Group(), seed = 100 + Object.keys(LOOKS).indexOf(id) * 37;
  G.rows.forEach((r, j) => { for (let c = 0; c <= G.C; c++) { const i = j * (G.C + 1) + c, a = gridAngle(c / G.C), p = skinPoint(f, a, r.y); if (r.in) { const x = Math.abs(p[0]), k = p[2] > 0 && x < MW ? 1 - (x / MW) ** 4 : 0; p[2] -= k * r.in * .34; if (k > .02) dark.set([.16, .03, .035], i * 3); } base.set(p, i * 3); uv[i * 2] = c / G.C; uv[i * 2 + 1] = 1 - (1 - r.y) / 2.1; } });
  // tabla de desplazamientos dispersa: solo los puntos que mueve cada músculo
  const mus = {}; for (const k in MUSCLES) { const ix = [], d = []; G.rows.forEach((r, j) => { for (let c = 0; c <= G.C; c++) { const i = j * (G.C + 1) + c, v = MUSCLES[k]([base[i * 3], base[i * 3 + 1], base[i * 3 + 2]], gridAngle(c / G.C), r.y, r); if (v && Math.abs(v[0]) + Math.abs(v[1]) + Math.abs(v[2]) > .0008) { ix.push(i * 3); d.push(...v); } } }); mus[k] = [ix, d]; }
  const shell = (pos, mat, move) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos.slice(), 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); const kp = pos.keep, ix = G.idx; let use = ix; if (kp) { use = []; for (let i = 0; i < ix.length; i += 3) if (kp[ix[i]] || kp[ix[i + 1]] || kp[ix[i + 2]]) use.push(ix[i], ix[i + 1], ix[i + 2]); } g.setIndex(use); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; root.add(m); return { m, base: pos, move }; };
  const [map, bmp] = paintSkin(f, seed), skin = filmStd({ map, bumpMap: bmp, bumpScale: gfx.flat ? 0 : .0011, roughness: .56, metalness: 0, vertexColors: true }); if (gfx.flat) skin.bumpMap = null;
  const face = shell(base, skin, true); face.m.geometry.setAttribute('color', new THREE.BufferAttribute(dark, 3)); const shells = [face];
  const hm = c => { const t = hairTex(c); t.repeat.set(7, 1.6); return filmStd({ map: t, roughness: .78, side: THREE.DoubleSide }); }, hairM = hm(f.hair);
  if (STYLES[f.style].side) shells.push(shell(hairShell(f, base, true), hm(f.roots || f.hair)));
  shells.push(shell(hairShell(f, base), f.style === 'cero' ? hm(new THREE.Color(f.hair).lerp(new THREE.Color(f.skin), .45).getStyle()) : hairM));
  if (f.beard || f.moustache) { const q = new Float32Array(base.length), kp = q.keep = new Uint8Array(base.length / 3); G.rows.forEach((r, j) => { for (let c = 0; c <= G.C; c++) { const o = (j * (G.C + 1) + c) * 3, a = Math.abs(gridAngle(c / G.C)), x = Math.abs(base[o]), y = r.y; let k = 0; if (f.beard) k = sstep(-.34 - .28 * sstep(1.25, .35, a), -.44 - .28 * sstep(1.25, .35, a), y) * sstep(1.62, 1.4, a) * f.beard; const my = y + x * x * .9 + .01 * Math.sin(x * 60), mo = sstep(-.462, -.51, my) * sstep(-.592, -.556, my) * sstep(.36, .24, x) * (f.moustache || f.beard) * (y > MOUTH || (y === MOUTH && !r.low) || x > MW ? 1 : 0); k = Math.max(k, mo * .9); if (y < -.68 && y > -.72 && x < .1) k *= .9; if (Math.abs(y - MOUTH) < .1 && x < MW * .95 && !mo && y > -.7) k = 0; if (r.in && x < MW) k = 0; kp[o / 3] = k > .02 ? 1 : 0; const t = k > .02 ? k * (.055 + .02 * curl([base[o], base[o + 1], base[o + 2]], 34)) : -.03, l = Math.hypot(base[o], base[o + 1] * .5, base[o + 2]) || 1; q[o] = base[o] * (1 + t / l); q[o + 1] = base[o + 1] - Math.max(0, t) * (y < -.8 ? .9 : .1); q[o + 2] = base[o + 2] * (1 + t / l); } }); shells.push(shell(q, hairM, true)); }
  const mesh = (g, m, x, y, z, p) => { const q = new THREE.Mesh(g, m); q.position.set(x, y, z); q.castShadow = true; (p || root).add(q); return q; };
  const lidC = new THREE.Color(f.skin).lerp(new THREE.Color('#7a3f34'), .2).convertSRGBToLinear(), lidM = filmStd({ color: lidC, roughness: .6, side: THREE.DoubleSide }), white = filmStd({ color: lin('#e9e2da'), roughness: .22 }), irisM = filmStd({ map: irisTex(f.eyes), roughness: .1 }), lash = filmStd({ color: lin('#17100e'), roughness: .8 }), eyes = [], R = EYE.r;
  for (const s of [-1, 1]) {
    const e = new THREE.Group(); e.position.set(s * EYE.x, EYE.y, EYE.z); root.add(e);
    const ball = new THREE.Group(); e.add(ball); mesh(new THREE.SphereGeometry(R, 24, 18), white, 0, 0, 0, ball).castShadow = false;
    const ig = new THREE.SphereGeometry(R * 1.012, 26, 8, 0, 6.2832, 0, .46), q = ig.attributes.position, w = ig.attributes.uv, mr = R * 1.012 * Math.sin(.46); for (let i = 0; i < q.count; i++) w.setXY(i, .5 + q.getX(i) / mr * .5, .5 + q.getZ(i) / mr * .5); ig.rotateX(Math.PI / 2); mesh(ig, irisM, 0, 0, 0, ball).castShadow = false;
    const gl = mesh(new THREE.SphereGeometry(R * .1, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), R * .26, R * .3, R * .93, e); gl.castShadow = false;
    const cap = up => { const l = new THREE.Group(); e.add(l); mesh(new THREE.SphereGeometry(R * 1.1, 26, 12, 0, 6.2832, up ? 0 : Math.PI / 2, Math.PI / 2), lidM, 0, 0, 0, l); const t = new THREE.TorusGeometry(R * 1.105, R * (up ? .042 + (f.liner || 0) * .035 : .018), 5, 26, Math.PI); t.rotateX(Math.PI / 2); mesh(t, up ? lash : lidM, 0, 0, 0, l).castShadow = false; l.scale.x = 1.05; return l; };
    eyes.push({ s, ball, up: cap(true), lo: cap(false) });
  }
  const teeth = filmStd({ color: lin('#e6ddcc'), roughness: .3, side: THREE.DoubleSide }), tg = new THREE.CylinderGeometry(.25, .235, .085, 20, 1, true, -1.15, 2.3); mesh(tg, teeth, 0, MOUTH + .022, .5); const low = mesh(new THREE.CylinderGeometry(.225, .235, .06, 18, 1, true, -1, 2), teeth, 0, MOUTH - .085, .49); mesh(new THREE.SphereGeometry(1, 12, 8), filmStd({ color: lin('#8f3f3c'), roughness: .5 }), 0, -.03, -.03, low).scale.set(.15, .035, .2);
  const earM = filmStd({ color: new THREE.Color(f.skin).lerp(new THREE.Color('#b0503c'), .18).convertSRGBToLinear(), roughness: .6 }); for (const s of [-1, 1]) if (!STYLES[f.style].long) { const e = mesh(new THREE.TorusGeometry(.105, .034, 8, 18), earM, s * .7, -.03, -.03); e.scale.set(.75, 1.35, 1); e.rotation.set(-.12, s * 1.15, 0); const i = mesh(new THREE.SphereGeometry(.1, 10, 8), earM, s * .685, -.05, -.03); i.scale.set(.35, 1.2, .8); if (f.rings) mesh(new THREE.TorusGeometry(.055, .013, 6, 16), filmStd({ color: lin('#e0b050'), metalness: .9, roughness: .25 }), s * .72, -.26, 0).rotation.y = s * 1.2; }
  if (f.pierce) mesh(new THREE.TorusGeometry(.03, .008, 6, 14), filmStd({ color: lin('#d8dce0'), metalness: 1, roughness: .2 }), .105, -.43, .93).rotation.y = 1;
  if (STYLES[f.style].bun) { const b = new THREE.SphereGeometry(.33, 20, 14), q = b.attributes.position; for (let i = 0; i < q.count; i++) { const p = [q.getX(i), q.getY(i), q.getZ(i)], k = 1 + .06 * Math.sin(Math.atan2(p[1], p[0]) * 7 + p[2] * 12); q.setXYZ(i, p[0] * k, p[1] * k, p[2] * k * .85); } b.computeVertexNormals(); mesh(b, hairM, 0, .5, -1.02); }
  if (STYLES[f.style].long) { const W = 30, H = 14, P2 = [], U = [], I = []; for (let j = 0; j <= H; j++) for (let i = 0; i <= W; i++) { const a = 1.2 + (6.2832 - 2.4) * i / W, y = .45 - j / H * 2.1, k = 1 + .05 * Math.sin(i * 1.9 + j * .35) + .1 * sstep(-.3, -1.2, y); P2.push(Math.sin(a) * .8 * k, y, Math.cos(a) * (Math.cos(a) > 0 ? .55 : 1.04) * k - .04); U.push(i / W, 1 - j / H); if (i < W && j < H) { const o = j * (W + 1) + i; I.push(o, o + W + 1, o + 1, o + 1, o + W + 1, o + W + 2); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P2, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); mesh(g, hairM, 0, 0, 0); }
  if (f.glasses) { const gm = filmStd({ color: lin(f.glasses), roughness: .35 }); for (const s of [-1, 1]) { const t = mesh(new THREE.TorusGeometry(.17, .018, 8, 28), gm, s * .285, -.02, .83); t.scale.set(1.1, .9, 1); t.rotation.y = s * .18; const l = mesh(new THREE.CircleGeometry(.165, 24), filmStd({ color: 0xffffff, transparent: true, opacity: .1, roughness: .05, depthWrite: false }), s * .285, -.02, .832); l.scale.set(1.1, .9, 1); l.rotation.y = s * .18; l.castShadow = false; const k = mesh(new THREE.BoxGeometry(.02, .035, .85), gm, s * .6, .02, .37); k.rotation.y = s * -.27; } mesh(new THREE.BoxGeometry(.16, .025, .025), gm, 0, .02, .87); }
  if (f.cap) { const cm = filmStd({ color: lin(f.cap), roughness: .95 }), d = new THREE.SphereGeometry(1, 28, 10, 0, 6.2832, 0, Math.PI / 2); d.scale(.8, .48, 1.02); mesh(d, cm, 0, .52, -.02); const v = new THREE.CylinderGeometry(.56, .6, .05, 24, 1, false, -1.1, 2.2); v.scale(1.05, 1, .75); mesh(v, cm, 0, .53, .52).rotation.x = .16; }
  root.scale.setScalar(.146);
  const w = {}, cur = {}; for (const k of [...Object.keys(MUSCLES), 'lid', 'squint']) cur[k] = k === 'lid' ? 1 : 0;
  let blinkT = rand(1, 4), sacT = 0, sx = 0, sy = 0, normT = 0;
  const pose = (dt, want, lookX, lookY) => {      // want: pesos deseados; look: giro de los ojos
    for (const k in cur) { const t = want[k] === undefined ? (k === 'lid' ? 1 : 0) : want[k]; cur[k] += (t - cur[k]) * Math.min(1, dt * (k === 'jaw' || k === 'pucker' || k === 'wide' || k === 'press' ? 21 : 8)); }
    for (const q of shells) if (q.move) { const a = q.m.geometry.attributes.position, A = a.array; A.set(q.base); for (const k in mus) { const v = cur[k]; if (Math.abs(v) < .004) continue; const [ix, d] = mus[k]; for (let i = 0, o = 0; i < ix.length; i++, o += 3) { const e = ix[i]; A[e] += d[o] * v; A[e + 1] += d[o + 1] * v; A[e + 2] += d[o + 2] * v; } } a.needsUpdate = true; if (!gfx.low || (normT = (normT + 1) % 3) === 0) { q.m.geometry.computeVertexNormals(); seam(q.m.geometry, G); } }
    low.position.y = MOUTH - .085 - cur.jaw * .2;
    blinkT -= dt; if (blinkT < -.17) blinkT = rand(1.6, 5); const bl = blinkT < 0 ? Math.sin(clamp(-blinkT / .17, 0, 1) * Math.PI) : 0;
    sacT -= dt; if (sacT < 0) { sacT = rand(.4, 1.6); sx = rand(-.05, .05); sy = rand(-.035, .035); }
    const ex = clamp(lookX + sx, -.36, .36), ey = clamp(lookY + sy, -.35, .35), open = cur.lid * (1 - bl) - bl * .4;
    for (const e of eyes) { e.ball.rotation.set(-ey, ex, 0, 'YXZ'); e.up.rotation.set(.02 - open * .36 - ey * .5 + (1 - open) * .16, 0, e.s * (cur.browIn - cur.browDown * .8) * .1); e.lo.rotation.set(.34 - cur.squint * .22 - (cur.smileL + cur.smileR) * .05 - bl * .1 - ey * .15, 0, 0); }
  };
  pose(1, {}, 0, 0); return { root, pose, f };
}
// une las normales del primer y último meridiano para que no se note la costura
function seam(g, G) { const n = g.attributes.normal, a = n.array; for (let j = 0; j < G.rows.length; j++) { const p = j * (G.C + 1) * 3, q = p + G.C * 3; for (let k = 0; k < 3; k++) a[p + k] = a[q + k] = (a[p + k] + a[q + k]) / 2; }
  // y las filas repetidas de la boca fuera de los labios
  if (!G.mr) G.mr = G.rows.map((r, j) => r.y === MOUTH ? j : -1).filter(j => j >= 0); const P3 = g.attributes.position.array, W = G.C + 1, f = G.mr[0], l = G.mr[G.mr.length - 1];
  for (let c = 0; c < W; c++) { const u = (f * W + c) * 3, v = (l * W + c) * 3; if (Math.abs(P3[u]) < MW * .97 && P3[u + 2] > 0) continue; let X = 0, Y = 0, Z = 0; for (const j of [u, v]) { X += a[j]; Y += a[j + 1]; Z += a[j + 2]; } const q = Math.hypot(X, Y, Z) || 1; for (const j of G.mr) { const o = (j * W + c) * 3; a[o] = X / q; a[o + 1] = Y / q; a[o + 2] = Z / q; } }
}

/* ---------- prendas, compartidas por las escenas y la calle ---------- */
function clothes(B, f, hq, film) {
  const ch = f.woman ? .2 : .235, wa = f.woman ? .165 : .195, prof = [[1.12, wa + .015], [1.2, wa + .01], [1.3, wa + (ch - wa) * .45], [1.38, ch * .985], [1.42, ch], [1.48, ch], [1.55, ch * .97], [1.6, ch * .84], [1.64, ch * .57], [1.67, .07], [1.7, .066]];
  const z = (x, y, o) => { const r = lineAt(prof, y) * 1.04; return Math.sqrt(Math.max(0, 1 - (x / (r + .002)) ** 2)) * r * .66 + (o || .006) + (film ? 0 : .005) + (f.woman ? bustAt(x, y) : 0); }, uv0 = [[0, 0], [1, 0], [1, 1], [0, 1]];
  // tira sobre el pecho: bordes izquierdo y derecho en función de la altura
  const strip = (y0, y1, l, r, o, col) => { const ys = hq && film ? 0 : [y0, ...prof.map(p => p[0]).filter(y => y > y0 + .02 && y < y1 - .02), y1], n = ys ? ys.length - 1 : 22; for (let i = 0; i < n; i++) { const a = ys ? ys[i] : y0 + (y1 - y0) * i / n, b = ys ? ys[i + 1] : y0 + (y1 - y0) * (i + 1) / n, P2 = (x, y) => [x, y + o * .9 * sstep(1.5, 1.58, y), z(x, y, o)], m = film ? 5 : 3; for (let k = 0; k < m; k++) { const q = (y, t) => l(y) + (r(y) - l(y)) * t; B.quad(P2(q(a, k / m), a), P2(q(a, (k + 1) / m), a), P2(q(b, (k + 1) / m), b), P2(q(b, k / m), b), uv0, col); } } };
  const ring = (y, rx, rz, t, col, z0, tilt) => { const g = new THREE.TorusGeometry(1, t / rx, film ? 8 : 5, film ? 30 : lowSeg(16)); g.rotateX(Math.PI / 2 + (tilt || 0)); g.scale(rx, 1.4 * rx, rz); g.translate(0, y, z0 || 0); B.add(g, col); };
  const open = (w0, w1) => y => w0 + (w1 - w0) * sstep(1.12, 1.62, y), under = f.under || f.cloth, dk = new THREE.Color(f.cloth).multiplyScalar(.72).getStyle(), V = (w0, w1) => { const q = open(w0, w1), o = y => Math.min(q(y), lineAt(prof, y) * .8); strip(1.12, 1.678, y => -o(y), o, .007, under); return o; };
  if (['cazadora', 'bomber', 'rebeca', 'camisa'].includes(f.top)) {
    const o = V(f.top === 'camisa' ? .012 : .035, f.top === 'rebeca' ? .085 : .1); for (const s of [-1, 1]) strip(1.12, 1.665, y => s > 0 ? o(y) - .004 : -o(y) - .014, y => s > 0 ? o(y) + .014 : -o(y) + .004, .016, f.top === 'bomber' ? '#c9ccd0' : dk);
    ring(1.668, .098, .088, .015, f.top === 'cazadora' ? dk : f.cloth, -.014, .3); ring(1.672, .076, .074, .008, under, -.008, .22); if (f.top === 'rebeca') for (let k = 0; k < 4; k++) B.ball(.05, 1.18 + k * .08, z(.05, 1.18 + k * .08, .022), .009, .009, .006, '#e8dcc0', 8);
  } else if (f.top === 'traje' || f.top === 'americana') {
    const o = V(.004, .085); for (const s of [-1, 1]) strip(1.24, 1.66, y => s > 0 ? o(y) - .004 : -o(y) - .05 * sstep(1.24, 1.45, y), y => s > 0 ? o(y) + .05 * sstep(1.24, 1.45, y) : -o(y) + .004, .017, dk);
    if (f.tie) { strip(1.14, 1.655, y => -.026 + .012 * sstep(1.3, 1.6, y), y => .026 - .012 * sstep(1.3, 1.6, y), .014, f.tie); B.ball(0, 1.655, .07, .02, .018, .016, f.tie, 10); } ring(1.682, .076, .076, .012, under, -.012, .25); B.ball(0, 1.22, z(0, 1.22, .014), .011, .011, .006, '#0f1014', 8);
  } else if (f.top === 'delantal') { strip(1.12, 1.5, () => -.12, () => .12, .012, under); for (const s of [-1, 1]) strip(1.48, 1.63, y => s * (.1 - (y - 1.48) * .25) - .012, y => s * (.1 - (y - 1.48) * .25) + .012, .012, under); ring(1.668, .082, .078, .009, dk, -.01, .22); }
  else if (f.top === 'sudadera') { ring(1.62, .125, .115, .032, f.cloth, -.03, .3); for (const s of [-1, 1]) { B.cyl(s * .045, 1.5, z(.045, 1.5, .012), .005, .005, .17, '#e8e8e8', 6); } }
  else ring(1.662, .08, .07, .009, dk, -.004, .1);
  if (f.top === 'policia') { strip(1.12, 1.66, () => -.008, () => .008, .012, '#131c38'); ring(1.668, .09, .082, .011, '#131c38', -.01, .25); B.box(-.1, 1.46, z(.1, 1.46, .02), .05, .06, .012, '#d9b25f'); B.box(.1, 1.47, z(.1, 1.47, .018), .075, .02, .01, '#c9ccd0'); for (const s of [-1, 1]) B.box(s * .19, 1.615, 0, .07, .012, .06, '#0c1226'); B.box(-.2, 1.12, .03, .04, .09, .09, '#0c0f18'); B.box(.14, 1.12, .12, .06, .07, .04, '#0c0f18'); }
  else if (f.top === 'militar') { strip(1.18, 1.52, () => -.17, () => .17, .022, '#3c452d'); for (const x of [-.1, 0, .1]) B.box(x, 1.24, z(x, 1.24, .04), .07, .1, .035, '#454f35'); for (const s of [-1, 1]) strip(1.5, 1.64, y => s * .12 - .028, y => s * .12 + .028, .02, '#3c452d'); }
}

/* ---------- la misma cabeza, aligerada para la calle ---------- */
// gente anónima: rasgos variados sobre las mismas piezas que los protagonistas
[
  { skin: '#d8a582', hair: '#2a1d16', eyes: '#4a3220', style: 'tupe', stubble: .3, top: 'camisa' }, { skin: '#e0b295', hair: '#6b4427', eyes: '#5a7a5a', style: 'largo', woman: 1, lips: 1.1, cheek: 1.2, top: 'camiseta' },
  { skin: '#8a5a3c', hair: '#15100d', eyes: '#2c1a10', style: 'cero', lips: 1.25, noseW: 1.2, top: 'sudadera' }, { skin: '#c8926d', hair: '#1d1512', eyes: '#38220f', style: 'moño', woman: 1, liner: .6, cheek: 1.2, top: 'americana' },
  { skin: '#dcae90', hair: '#b9b4ab', eyes: '#6f8794', style: 'calvo', age: .9, moustache: 1, glasses: '#3a3430', top: 'rebeca' }, { skin: '#e4bb9f', hair: '#c79a5a', eyes: '#5f86a0', style: 'rizos', woman: 1, lips: 1.1, freckles: .5, top: 'bomber' },
  { skin: '#b98058', hair: '#1a1310', eyes: '#3a2412', style: 'rizos', beard: .7, top: 'cazadora' }, { skin: '#6a4430', hair: '#100c0a', eyes: '#22140c', style: 'permanente', woman: 1, lips: 1.35, noseW: 1.2, cheek: 1.3, top: 'camiseta' },
  { skin: '#dba98a', hair: '#7a3a20', eyes: '#5a7f6a', style: 'atras', beard: 1, jaw: .06, top: 'camisa' }, { skin: '#d9a98e', hair: '#d3cfc7', eyes: '#5b7a93', style: 'permanente', woman: 1, age: 1, glasses: '#7a4a5a', top: 'rebeca' },
  { skin: '#c18a64', hair: '#0f0d0c', eyes: '#2a1a10', style: 'tupe', jaw: -.08, glasses: '#1c1c20', top: 'sudadera' }, { skin: '#a8714c', hair: '#33201a', eyes: '#3b2210', style: 'largo', woman: 1, lips: 1.2, liner: .8, top: 'cazadora' },
].forEach((l, i) => { const w = l.woman; LOOKS['v' + i] = { v: i, brow: 1, ...(w ? { lipC: ['#a8504a', '#b8636a', '#94403c'][i % 3], brow: .85 } : { browH: 1.25 }), ...l }; });
const NPC_N = 12, headGeos = {}, headGrids = {};
function headGrid(lod) {
  if (headGrids[lod]) return headGrids[lod];
  const [C, ys] = lod === 'cerca' ? [gfx.low ? 20 : 34, [-1.1, -1.02, -.94, -.84, -.75, -.68, '<', '>', -.55, -.49, -.42, -.35, -.25, -.12, -.04, .04, .12, .2, .3, .44, .6, .75, .88, .96, 1]] : [14, [-1.1, -.98, -.8, '<', '>', -.45, -.36, -.12, .05, .2, .45, .72, .92, 1]], rows = [];
  for (const y of ys) y === '<' ? rows.push({ y: MOUTH, in: 0, low: true }, { y: MOUTH, in: 1, low: true }) : y === '>' ? rows.push({ y: MOUTH, in: 1 }, { y: MOUTH, in: 0 }) : rows.push({ y, in: 0 });
  const idx = []; for (let r = 0; r < rows.length - 1; r++) for (let c = 0; c < C; c++) { const a = r * (C + 1) + c, b = a + C + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  return headGrids[lod] = { C, rows, idx };
}
// color de la piel en un punto: versión por vértice de paintSkin
function skinTone(f, S0, a, x, y) {
  const m = Math.abs(x); let c = S0; if (Math.cos(a) < -.1) return c; const D = mixC(S0, [70, 34, 26], .5), R = mixC(S0, [190, 60, 48], .4);
  c = mixC(c, R, .4 * bump(m, y, .4, -.24, .19, .16) + .25 * bump(m, y, 0, -.37, .13, .1)); c = mixC(c, D, .38 * bump(m, y, EYE.x, .03, .19, .1) + .22 * bump(m, y, .06, -.1, .035, .22) + (f.age || 0) * .25 * bump(m, y, .2, -.5, .06, .12));
  if (f.stubble || f.beard) c = mixC(c, rgbOf(f.hair), .4 * (f.stubble || .5) * sstep(-.42, -.56, y) * sstep(1.65, 1.3, Math.abs(a)) * sstep(-1.09, -1, y));
  if (m < MW + .02 && y < MOUTH + .062 * (f.lips || 1) && y > MOUTH - .095 * (f.lips || 1)) c = mixC(c, f.lipC ? rgbOf(f.lipC) : mixC(S0, [150, 62, 56], .55), .85); return c;
}
function headGeo(id, near, mood, hat) {
  const key = [id, near, mood, hat].join('|'); if (headGeos[key]) return headGeos[key];
  const f = LOOKS[id], G = headGrid(near ? 'cerca' : 'lejos'), n = G.rows.length * (G.C + 1), base = new Float32Array(n * 3), col = new Float32Array(n * 3), S0 = rgbOf(f.skin), B = new Batch(), W = { ...MOODS[mood] }; if (mood === 'miedo') W.jaw = .5;
  const move = (p, a, y, r) => { let X = p[0], Y = p[1], Z = p[2]; for (const k in MUSCLES) if (W[k]) { const v = MUSCLES[k](p, a, y, r); if (v) { X += v[0] * W[k]; Y += v[1] * W[k]; Z += v[2] * W[k]; } } return [X, Y, Z]; };
  G.rows.forEach((r, j) => { for (let c = 0; c <= G.C; c++) { const i = j * (G.C + 1) + c, a = gridAngle(c / G.C), p = skinPoint(f, a, r.y); let t = skinTone(f, S0, a, p[0], r.y); if (r.in) { const x = Math.abs(p[0]), k = p[2] > 0 && x < MW ? 1 - (x / MW) ** 4 : 0; p[2] -= k * .22; if (k > .02) t = [58, 18, 18]; } base.set(p, i * 3); const q = lin(`rgb(${t.map(v => v | 0).join()})`); col.set([q.r, q.g, q.b], i * 3); } });
  const moved = src => { const o = new Float32Array(src.length); G.rows.forEach((r, j) => { for (let c = 0; c <= G.C; c++) { const i = (j * (G.C + 1) + c) * 3; o.set(move([src[i], src[i + 1], src[i + 2]], gridAngle(c / G.C), r.y, r), i); } }); return o; };
  const shell = (pos, color, keep) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2)); let use = G.idx; if (keep) { use = []; for (let i = 0; i < G.idx.length; i += 3) { const [a, b, c] = [G.idx[i], G.idx[i + 1], G.idx[i + 2]]; if (keep[a] || keep[b] || keep[c]) use.push(a, b, c); } } g.setIndex(use); g.computeVertexNormals(); seam2(g, G); if (!color) g.setAttribute('color', new THREE.BufferAttribute(col, 3)); B.add(g, color); };
  shell(moved(base), null); const st = STYLES[f.style], bald = hat ? { ...f, style: st.long ? 'largo' : 'cero' } : f, hc = f.style === 'cero' ? new THREE.Color(f.hair).lerp(new THREE.Color(f.skin), .3).getStyle() : f.hair;
  if (st.side && !hat) { const h = hairShell(f, base, true, G); shell(h, f.roots || f.hair, h.keep); } { const h = hairShell(bald, base, false, G); shell(h, hc, h.keep); }
  if (f.beard || f.moustache) { const q = new Float32Array(base), kp = new Uint8Array(n); G.rows.forEach((r, j) => { for (let c = 0; c <= G.C; c++) { const i = j * (G.C + 1) + c, a = Math.abs(gridAngle(c / G.C)), x = Math.abs(base[i * 3]), y = r.y; let k = f.beard ? sstep(-.34 - .28 * sstep(1.25, .35, a), -.44 - .28 * sstep(1.25, .35, a), y) * sstep(1.62, 1.4, a) * f.beard : 0; if (Math.abs(y - MOUTH) < .09 && x < MW) k = 0; if (y > -.57 && y < -.46 && x < .3) k = Math.max(k, .9); if (r.in && x < MW) k = 0; if (k > .05) { kp[i] = 1; const s = 1 + k * .06; q[i * 3] *= s; q[i * 3 + 2] *= s; q[i * 3 + 1] -= k * (y < -.8 ? .05 : 0); } } }); shell(moved(q), f.hair, kp); }
  // ojos, párpados, cejas y orejas
  const R = EYE.r, seg = near ? 12 : 6, T = (g, c, rx, ry, x, y, z) => { const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, 0)); m.setPosition(x, y, z); B.add(g, c, m); }, open = W.lid || 1, lid = new THREE.Color(f.skin).lerp(new THREE.Color('#7a3f34'), .22).getStyle();
  for (const s of [-1, 1]) {
    const x = s * EYE.x, z = EYE.z; B.ball(x, 0, z, R, R, R, '#ece6de', seg); B.ball(x, 0, z + R * .62, R * .56, R * .56, R * .46, f.eyes, near ? 10 : 5); B.ball(x, 0, z + R * .85, R * .27, R * .27, R * .26, '#080506', near ? 8 : 4);
    if (near) { T(new THREE.SphereGeometry(R * 1.12, lowSeg(14), lowSeg(8), 0, 6.2832, 0, Math.PI / 2), lid, .02 - open * .36, 0, x, 0, z); T(new THREE.SphereGeometry(R * 1.1, lowSeg(12), lowSeg(8), 0, 6.2832, Math.PI / 2, Math.PI / 2), lid, .34 - (W.squint || 0) * .2, 0, x, 0, z); const l = new THREE.TorusGeometry(R * 1.12, R * .07, 4, lowSeg(14), Math.PI); l.rotateX(Math.PI / 2); T(l, '#17100e', .02 - open * .36, 0, x, 0, z); }
    const N = near ? 5 : 2, th = .042 * (f.browH || 1), P2 = (t, up) => { const X = .1 + t * .37, y = .172 + Math.sin(t * 2.3) * .055 - t * .03 + (up ? th * (1.1 - t * .7) : -th * .25), w = skullAt(y)[0], a = Math.asin(clamp(X / w, 0, 1)), p = move(skinPoint(f, a, y), a, y, { y }); return [s * p[0], p[1], p[2] + .02]; };
    for (let i = 0; i < N; i++) { const q = [P2(i / N, 0), P2((i + 1) / N, 0), P2((i + 1) / N, 1), P2(i / N, 1)]; if (s < 0) q.reverse(); B.quad(...q, [[0, 0], [1, 0], [1, 1], [0, 1]], new THREE.Color(f.roots || f.hair).lerp(new THREE.Color('#1a1310'), f.age > .6 ? .1 : .4).getStyle()); }
    if (!st.long) { const e = new THREE.SphereGeometry(.1, near ? 8 : 5, near ? 6 : 4); e.scale(.4, 1.45, .85); T(e, new THREE.Color(f.skin).lerp(new THREE.Color('#b0503c'), .15).getStyle(), 0, s * .5, s * .7, -.04, -.04); }
    if (f.glasses) { const g = new THREE.TorusGeometry(.17, .021, 4, near ? 18 : 9); g.scale(1.1, .9, 1); T(g, f.glasses, 0, s * .18, s * .285, -.02, .84); const k = new THREE.BoxGeometry(.022, .035, .85); T(k, f.glasses, 0, s * -.27, s * .6, .02, .38); }
  }
  if (f.glasses) B.box(0, .02, .87, .16, .025, .025, f.glasses); if (st.bun) B.ball(0, hat ? -.05 : .5, hat ? -1 : -1.02, .32, .32, .28, f.hair, near ? 12 : 7);
  if (st.long) { const w = near ? 14 : 8, H = near ? 5 : 3, pt = (i, j) => { const a = 1.2 + 3.8832 * i / w, y = .45 - j / H * 2.1, k = 1 + .1 * sstep(-.3, -1.2, y) + (i % 2) * .03; return [Math.sin(a) * .82 * k, y, Math.cos(a) * (Math.cos(a) > 0 ? .55 : 1.06) * k - .04]; }; for (let i = 0; i < w; i++) for (let j = 0; j < H; j++) { const q = [pt(i, j + 1), pt(i + 1, j + 1), pt(i + 1, j), pt(i, j)], uv = [[0, 0], [1, 0], [1, 1], [0, 1]]; B.quad(...q, uv, f.hair); B.quad(q[1], q[0], q[3], q[2], uv, f.hair); } }
  const dome = (sx, sy, sz, y, c) => { const d = new THREE.SphereGeometry(1, near ? 20 : 10, near ? 8 : 4, 0, 6.2832, 0, Math.PI / 2); d.scale(sx, sy, sz); T(d, c, 0, 0, 0, y, -.02); }, visor = (y, c, tilt) => { const v = new THREE.CylinderGeometry(.56, .6, .05, near ? 16 : 8, 1, false, -1.1, 2.2); v.scale(1.1, 1, .8); T(v, c, tilt, 0, 0, y, .5); };
  if (hat === 'policia') { B.cyl(0, .52, -.02, .8, .82, .22, '#141c33', near ? 20 : 10); B.cyl(0, .7, -.02, .84, 1, .2, '#1a2442', near ? 20 : 10); visor(.44, '#0a0c13', .22); B.ball(0, .6, .82, .1, .12, .04, '#d9b25f', 8); }
  else if (hat === 'casco') { dome(.94, .78, 1.12, .28, '#4a5437'); B.cyl(0, .27, -.02, .98, .95, .07, '#3c452d', near ? 20 : 10); }
  else if (f.cap) { dome(.8, .48, 1.02, .52, f.cap); visor(.53, f.cap, .16); }
  { const g = new THREE.CylinderGeometry(.44, .54, 1.5, near ? 12 : 7, 1, true); T(g, new THREE.Color(f.skin).multiplyScalar(.93).getStyle(), 0, 0, 0, -1.35, -.19); }
  for (let i = 0; i < B.p.length; i++) B.p[i] = B.p[i] * .146 + [0, .165, .028][i % 3]; return headGeos[key] = B.geo();
}
function seam2(g, G) { const a = g.attributes.normal.array; for (let j = 0; j < G.rows.length; j++) { const p = j * (G.C + 1) * 3, q = p + G.C * 3; for (let k = 0; k < 3; k++) a[p + k] = a[q + k] = (a[p + k] + a[q + k]) / 2; } }
// detalle según la distancia, gesto y giro de cabeza hacia el jugador
function updateHead(mesh, d, mood, at, dt) {
  const u = mesh.userData; if (!u.head) return; const g = headGeo(u.face, d < (gfx.low ? 7 : 15), d < 15 ? mood || 'neutro' : 'neutro', u.hat); if (u.head.geometry !== g) u.head.geometry = g;
  let y = 0; if (at && d < 9 && d > .4) { y = angDiff(Math.atan2(at.x - mesh.position.x, at.z - mesh.position.z), mesh.rotation.y); y = Math.abs(y) > 1.7 ? 0 : clamp(y, -1.05, 1.05); } u.neck.rotation.y += (y - u.neck.rotation.y) * Math.min(1, (dt || .016) * 5);
}

/* ---------- cuerpo con ropa ---------- */
let clothTex = null;
function makeActor(id) {
  const f = LOOKS[id], body = makePerson(f.cloth, f.pants, f.hair, { id, film: true }), u = body.userData;
  if (!clothTex) { clothTex = canvasTex(128, 128, g => { g.fillStyle = '#808080'; g.fillRect(0, 0, 128, 128); for (let y = 0; y < 128; y += 4) for (let x = 0; x < 128; x += 4) { g.fillStyle = (x + y) % 8 ? '#a0a0a0' : '#606060'; g.fillRect(x, y, 3, 3); } }, false); clothTex.repeat.set(26, 14); }
  const cloth = filmStd({ vertexColors: true, roughness: .86 }); if (!gfx.flat) { cloth.bumpMap = clothTex; cloth.bumpScale = .0012; } body.traverse(m => { if (m.isMesh) m.material = cloth; });
  const neck = new THREE.Group(); neck.position.set(0, 1.7, -.012); u.torso.add(neck); const nk = new THREE.Mesh(new THREE.LatheGeometry([[.088, -.12], [.07, -.06], [.064, 0], [.064, .09]].map(p => new THREE.Vector2(...p)), 22), filmStd({ color: new THREE.Color(f.skin).multiplyScalar(.93).convertSRGBToLinear(), roughness: .62 })); nk.receiveShadow = true; u.torso.add(nk); nk.position.set(0, 1.7, -.012);
  const head = makeHead(id); head.root.position.set(0, .165, .028); neck.add(head.root);
  return { id, body, neck, head, u };
}

export { LOOKS, MOODS, NPC_N, VISEME, clothTex, clothes, filmMats, headGeo, makeActor, plain, updateHead };
