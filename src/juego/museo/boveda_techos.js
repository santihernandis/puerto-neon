/* Techos de todo el sótano: artesonado en las salas antiguas, falso techo en las oficinas, conductos y bandejas
   en la zona de seguridad y vigas en la Bóveda Cero. La luz sale de cada plafón (a .6 del techo) con su rebote abajo. */
import { gfx } from '../../motor/gfx.js';
import { loteD } from './mat_d.js';

const TONO_TH = { s_egipto: '#ffe2b0', s_delfin: '#ffdca8', s_boveda: '#ffd596', s_laseres: '#ffc4c8', s_esclusa: '#dcefff', s_oficinas: '#e6f2ff', s_direccion: '#ffe8c4' };
// plafones de cada sala: [dx, dz] desde el centro
const PLAFONES_TH = { s_boveda: [[-4.2, -3], [.0, -3], [4.2, -3], [-4.2, 3], [0, 3], [4.2, 3]], s_laseres: [[-3.6, -2], [3.6, -2], [-3.6, 2], [3.6, 2]], s_egipto: [[-2.8, -3], [2.8, -3], [-2.8, 3], [2.8, 3]], s_delfin: [[-3, -2.5], [3, -2.5], [-3, 2.5], [3, 2.5]], s_esclusa: [[-2.2, 0], [2.2, 0]] };
const FUERZA_TH = { s_boveda: 7, s_laseres: 6, s_egipto: 8, s_delfin: 8, s_esclusa: 7 };

function artesonadoTH(L, s, lamparas) {
  const y = s.alto;
  L.caja('md_hormigon', (s.x0 + s.x1) / 2, y + .02, (s.z0 + s.z1) / 2, s.x1 - s.x0, .04, s.z1 - s.z0, '#8f7c62');
  const nx = Math.round((s.x1 - s.x0) / 2.4), nz = Math.round((s.z1 - s.z0) / 2.4);
  for (let i = 0; i <= nx; i++) { const x = s.x0 + .15 + i * (s.x1 - s.x0 - .3) / nx; L.caja('liso', x, y - .11, (s.z0 + s.z1) / 2, .22, .22, s.z1 - s.z0 - .3, '#6e5a40').caja('metal', x, y - .225, (s.z0 + s.z1) / 2, .07, .012, s.z1 - s.z0 - .3, '#b8934a'); }
  for (let i = 0; i <= nz; i++) { const z = s.z0 + .15 + i * (s.z1 - s.z0 - .3) / nz; L.caja('liso', (s.x0 + s.x1) / 2, y - .09, z, s.x1 - s.x0 - .3, .18, .2, '#665238'); }
  for (const [x, z, c] of lamparas) { L.cil('metal', x, y - .04, z, .34, .34, .08, '#b8934a', 24).cil('luz', x, y - .085, z, .25, .25, .012, c, 24); L.toro('metal', x, y - .09, z, .28, .022, '#8a6a30', 'y', Math.PI * 2, 24); }
}
function falsoTH(L, s, lamparas) {
  const y = s.alto, w = s.x1 - s.x0, d = s.z1 - s.z0, cx = (s.x0 + s.x1) / 2, cz = (s.z0 + s.z1) / 2;
  L.caja('md_falso', cx, y + .02, cz, w, .04, d, '#a7a59d');
  for (const [x, z, c] of lamparas) { L.caja('metal', x, y - .012, z, 1.28, .025, .68, '#c4cacf').caja('luz', x, y - .028, z, 1.16, .008, .56, c); for (const dz of [-.18, 0, .18]) L.caja('metal', x, y - .036, z + dz, 1.16, .008, .02, '#e8eaec'); }
  // rejillas de clima, detector de humos y rociadores
  for (const [x, z] of [[s.x0 + 1.5, s.z0 + 1.5], [s.x1 - 1.5, s.z1 - 1.5]]) { L.caja('metal', x, y - .012, z, .56, .02, .56, '#d5dadb'); for (let i = -2; i <= 2; i++) L.caja('liso', x, y - .025, z + i * .095, .48, .006, .035, '#2b2f33'); }
  L.cil('liso', cx + 1.4, y - .03, cz - 1.2, .09, .11, .05, '#e8e6e0', 16).bola('luz', cx + 1.47, y - .06, cz - 1.2, .012, .012, .012, '#ff3a30');
  for (let x = s.x0 + 2; x < s.x1 - 1; x += 3.2) L.cil('metal', x, y - .05, cz + .9, .018, .03, .1, '#b8773a', 8);
}
function conductoTH(L, eje, c, u0, u1, y, ancho) {
  const m = (u0 + u1) / 2, l = u1 - u0, caja = (k, u, v, yy, lu, h, lv, col) => eje === 'x' ? L.caja(k, u, yy, v, lu, h, lv, col) : L.caja(k, v, yy, u, lv, h, lu, col);
  caja('md_chapa', m, c, y - .2, l, .26, ancho, '#8d969d');
  for (let u = u0 + .4; u < u1; u += 1.2) { caja('metal', u, c, y - .2, .05, .3, ancho + .05, '#a4adb4'); for (const d of [-1, 1]) caja('metal', u, c + d * (ancho / 2 + .01), y - .06, .025, .12, .015, '#59616a'); }
  for (let u = u0 + 1; u < u1 - .5; u += 2.4) { caja('metal', u, c, y - .335, .5, .012, ancho - .12, '#59616a'); for (let i = -2; i <= 2; i++) caja('liso', u + i * .09, c, y - .344, .03, .006, ancho - .16, '#101214'); }
}
function bandejaTH(L, eje, c, u0, u1, y) {
  const m = (u0 + u1) / 2, l = u1 - u0, caja = (k, u, v, yy, lu, h, lv, col) => eje === 'x' ? L.caja(k, u, yy, v, lu, h, lv, col) : L.caja(k, v, yy, u, lv, h, lu, col);
  for (const d of [-.16, .16]) caja('metal', m, c + d, y - .2, l, .07, .015, '#9aa2a8');
  for (let u = u0 + .2; u < u1; u += .4) caja('metal', u, c, y - .23, .04, .012, .32, '#7a848c');
  for (let u = u0 + .6; u < u1; u += 1.8) for (const d of [-.17, .17]) caja('metal', u, c + d, y - .1, .012, .2, .012, '#59616a');
  [['#15171a', -.1, .028], ['#1d4e89', -.04, .022], ['#c8781c', .02, .018], ['#15171a', .08, .034], ['#8d1f22', .12, .014]].forEach(([col, d, r]) => caja('liso', m, c + d, y - .21, l, r * 1.6, r * 1.6, col));
}
function industrialTH(L, s, lamparas) {
  const y = s.alto, w = s.x1 - s.x0, d = s.z1 - s.z0, cx = (s.x0 + s.x1) / 2, cz = (s.z0 + s.z1) / 2;
  L.caja('md_hormigon', cx, y + .02, cz, w, .04, d, s.id === 's_boveda' ? '#4e4a44' : '#565c62');
  for (const [x, z, c] of lamparas) {
    for (const dx of [-.5, .5]) L.cil('metal', x + dx, y - .07, z, .008, .008, .14, '#2b2f33', 6);
    L.caja('metal', x, y - .17, z, 1.34, .09, .3, '#3f474e').caja('luz', x, y - .222, z, 1.22, .014, .2, c);
    for (let i = -3; i <= 3; i++) L.caja('metal', x + i * .19, y - .235, z, .015, .016, .28, '#2b2f33');
    for (const dx of [-.68, .68]) L.caja('metal', x + dx, y - .18, z, .06, .12, .32, '#22262a');
  }
  const larga = w >= d ? 'x' : 'z', u0 = larga === 'x' ? s.x0 + .2 : s.z0 + .2, u1 = larga === 'x' ? s.x1 - .2 : s.z1 - .2, v0 = larga === 'x' ? s.z0 : s.x0, v1 = larga === 'x' ? s.z1 : s.x1;
  if (s.id === 's_boveda') {
    for (const x of [8.1, 10.9, 15.1, 17.9]) L.caja('md_hormigon', x, y - .17, cz, .46, .34, d - .3, '#66625a');
    conductoTH(L, 'x', s.z0 + 2.2, u0, u1, y - .3, .7); bandejaTH(L, 'x', s.z1 - 2.1, u0, u1, y - .28);
  } else if (s.id !== 's_esclusa') { conductoTH(L, larga, v0 + 1.25, u0, u1, y, .62); bandejaTH(L, larga, v1 - 1.3, u0, u1, y); }
  else { conductoTH(L, 'x', s.z0 + .75, s.x0 + .2, s.x1 - .2, y, .5); bandejaTH(L, 'x', s.z1 - .7, s.x0 + .2, s.x1 - .2, y); }
  // tubos rígidos con sus abrazaderas pegados al forjado
  for (let i = 0; i < 3; i++) { const v = v0 + 2.2 + i * .11; if (larga === 'x') L.cil('metal', (u0 + u1) / 2, y - .05, v, .028, .028, u1 - u0, i === 1 ? '#a8332a' : '#8a9298', 8, 'x'); else L.cil('metal', v, y - .05, (u0 + u1) / 2, .028, .028, u1 - u0, i === 1 ? '#a8332a' : '#8a9298', 8, 'z'); }
}
// tubería de gas halón: redonda, fina, gris con bandas verdes, bridas y varillas colgadas del forjado
function tuboGasD(K, x0, z0, x1, z1, y, techo) {
  const L = loteD(K, (x0 + x1) / 2, (z0 + z1) / 2), eje = Math.abs(x1 - x0) > Math.abs(z1 - z0) ? 'x' : 'z', l = Math.hypot(x1 - x0, z1 - z0);
  const en = u => [x0 + (x1 - x0) * u / l, z0 + (z1 - z0) * u / l], anillo = (u, r, ancho, col) => { const [x, z] = en(u); L.cil('metal', x, y, z, r, r, ancho, col, 10, eje); };
  anillo(l / 2, .038, l, '#9aa1a7');
  for (let u = .5; u < l - .2; u += gfx.low ? 3 : 1.5) anillo(u, .041, .16, '#2f8a4a');
  for (let u = .9; u < l; u += gfx.low ? 4.8 : 2.4) anillo(u, .058, .035, '#6a737b');
  for (let u = .25; u < l; u += 1.9) { const [x, z] = en(u); anillo(u, .047, .03, '#3a4248'); L.cil('metal', x, (y + techo) / 2 + .02, z, .006, .006, techo - y - .04, '#59616a', 5).caja('metal', x, techo - .012, z, .09, .02, .09, '#3a4248'); }
}
function techoD(OBS, s) {
  if (s.id === 's_ducto') return;
  const cx = (s.x0 + s.x1) / 2, cz = (s.z0 + s.z1) / 2, tono = TONO_TH[s.id] || '#d2ecfa', luzBaja = s.id === 's_laseres';
  const sitios = PLAFONES_TH[s.id] || (s.x1 - s.x0 > 11 ? [[-3.2, 0], [3.2, 0]] : s.z1 - s.z0 > 9.5 ? [[0, -2.6], [0, 2.6]] : [[-2.2, 0], [2.2, 0]]);
  const lamparas = sitios.map(([dx, dz]) => [cx + dx, cz + dz, tono]);
  if (s.id !== 's_metro') {
    const L = loteD({ lote: (x, z, k) => OBS.lote(s.id, k) });
    (s.zona === 0 ? artesonadoTH : s.zona === 1 && s.id !== 's_gas' ? falsoTH : industrialTH)(L, s, lamparas);
    const i = FUERZA_TH[s.id] || (s.zona === 1 ? 9 : 8.5), al = Math.max(s.x1 - s.x0, s.z1 - s.z0) * .75;
    for (const [x, z, c] of lamparas) OBS.focos.push({ x, y: s.alto - .65, z, c, i, al: Math.max(5.5, al) });
    // rebote: lo que devuelven suelo y paredes
    for (const [x, z] of s.x1 - s.x0 > 11 ? [[cx - 3.5, cz], [cx + 3.5, cz]] : [[cx, cz]]) OBS.focos.push({ x, y: .55, z, c: luzBaja ? '#b06878' : s.zona === 0 ? '#c8a070' : '#8c9cb0', i: gfx.low ? 1.6 : 1.3, al: Math.max(s.x1 - s.x0, s.z1 - s.z0) * .7 });
  }
}

export { techoD, tuboGasD };
