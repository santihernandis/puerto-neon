/* Puertas del sótano: marco con moldura, hoja con relieve, bisagras o raíl, tirador, lector y rótulo en cada cara.
   sotano.js escribe p.hoja.position.x = -k·(ancho - .2): aquí esa orden abre dos hojas abatibles o corre la compuerta. */
import { canvasTex } from '../../motor/gfx.js';
import { SAL_S, altoPuertaS } from './sotano_plano.js';
import { loteD, luzMD } from './mat_d.js';
import { montaPuertaBoveda } from './boveda_puerta.js';

const COLOR_PD = { tarjeta: ['#728490', '#4a5860'], clave: ['#8a949c', '#525b62'], libre: ['#7a4a2a', '#4a2c18'], rejilla: ['#7a848c', '#3a4248'] };

// los doce nombres de sala en una sola lámina
let atlasPD = null;
function rotuloPD(sala, ancho) {
  if (!atlasPD) {
    const t = canvasTex(512, 64 * SAL_S.length, g => SAL_S.forEach((q, i) => {
      const [cod, nombre] = q.n.split(' · '), w = 512, h = 64; g.save(); g.translate(0, i * h);
      g.fillStyle = q.zona === 0 ? '#3a2c18' : '#14222c'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c8a24a'; g.lineWidth = 4; g.strokeRect(3, 3, w - 6, h - 6);
      g.fillStyle = ['#c8a24a', '#3a7a62', '#a8303a', '#2a5a8a'][q.zona]; g.fillRect(8, 8, 78, h - 16);
      g.fillStyle = '#f4eedc'; g.textBaseline = 'middle'; g.textAlign = 'center'; g.font = '800 32px system-ui, sans-serif'; g.fillText(cod, 47, h / 2 + 2, 70);
      g.font = '600 27px system-ui, sans-serif'; g.fillText(nombre.toUpperCase(), 298, h / 2 + 2, 400); g.restore();
    }));
    atlasPD = new THREE.MeshLambertMaterial({ map: t });
  }
  const g = new THREE.PlaneGeometry(ancho, ancho / 8), u = g.attributes.uv, n = SAL_S.length, i = SAL_S.indexOf(sala);
  for (let k = 0; k < u.count; k++) u.setY(k, 1 - (i + 1 - u.getY(k)) / n);
  return new THREE.Mesh(g, atlasPD);
}
// marco por las dos caras del muro
function marcoPD(L, w, h, col, col2) {
  for (const s of [-1, 1]) {
    for (const x of [-1, 1]) L.caja('metal', x * (w / 2 + .08), h / 2, s * .2, .16, h, .1, col).caja('metal', x * (w / 2 + .025), h / 2, s * .235, .05, h, .04, col2).caja('metal', x * (w / 2 + .08), .09, s * .215, .19, .18, .11, col2);
    L.caja('metal', 0, h + .08, s * .2, w + .34, .16, .1, col).caja('metal', 0, h + .025, s * .235, w + .06, .05, .04, col2).caja('metal', 0, h + .175, s * .23, w + .42, .04, .13, col2);
  }
  for (const x of [-1, 1]) L.caja('metal', x * (w / 2 + .012), h / 2, 0, .03, h, .34, col2);
  L.caja('metal', 0, h + .012, 0, w, .03, .34, col2).caja('metal', 0, .008, 0, w, .016, .42, '#8a9298');
}
// una hoja abatible: se dibuja desde la bisagra (x = 0) hacia «s»
function hojaBatPD(p, s, ancho, h, mats) {
  const g = new THREE.Group(), L = loteD(null), madera = p.tipo === 'libre', [col, col2] = COLOR_PD[p.tipo], k = madera ? 'mu_nogal' : 'metal', x = s * ancho / 2;
  L.caja(k, x, h / 2 + .012, 0, ancho - .012, h - .03, .07, col);
  for (const c of [-1, 1]) {
    const z = c * .042;
    if (madera) {
      // tres cuarterones con moldura
      for (const [y, a] of [[.42, .5], [1.16, .72], [1.93, .54]]) { L.caja(k, x, y, z, ancho - .3, a, .014, col2); L.caja(k, x, y, z + c * .012, ancho - .42, a - .12, .018, col); for (const d of [-1, 1]) L.caja('metal', x, y + d * (a / 2 + .006), z + c * .006, ancho - .28, .016, .012, '#b8934a'); }
      L.bola('metal', s * (ancho - .11), 1.08, c * .1, .042, .042, .042, '#d6b25a', 1).cil('metal', s * (ancho - .11), 1.08, c * .06, .016, .016, .07, '#b8934a', 8, 'z').caja('metal', s * (ancho - .11), .96, z + c * .008, .05, .11, .008, '#b8934a');
    } else {
      for (const [y, a] of [[.72, .78], [1.74, .66]]) { L.caja(k, x, y, z, ancho - .24, a, .012, col2); L.caja(k, x, y, z + c * .009, ancho - .34, a - .1, .016, col); }
      L.caja(k, x, .16, z, ancho - .05, .24, .012, '#9aa2a8');
      for (let i = 0; i < 5; i++) L.cil('metal', s * (.1 + i * (ancho - .2) / 4), .16, z + c * .01, .012, .012, .008, '#4a5258', 6, 'z');
      // barra antipánico y mirilla alargada junto al centro
      L.cil('metal', x + s * .1, 1.14, c * .105, .022, .022, ancho - .42, '#d5dadb', 10, 'x'); for (const d of [-1, 1]) L.caja('metal', x + s * .1 + d * (ancho / 2 - .24), 1.14, c * .07, .05, .06, .07, '#4a5258');
      L.caja('metal', s * (ancho - .2), 1.66, z + c * .014, .13, .52, .012, '#1c2226').caja('luz', s * (ancho - .2), 1.66, z + c * .022, .07, .44, .004, '#3a5a68');
    }
  }
  for (const y of [.3, 1.2, h - .3]) { L.cil('metal', s * .012, y, .055, .022, .022, .17, '#c4cacf', 10).cil('metal', s * .012, y, -.055, .022, .022, .17, '#c4cacf', 10); for (const c of [-1, 1]) L.caja('metal', s * .07, y, c * .04, .1, .13, .008, '#aab2b8'); }
  L.mete(g, mats); return g;
}
function correderaPD(p, w, h, mats) {
  const g = new THREE.Group(), L = loteD(null), [col, col2] = COLOR_PD.clave;
  L.caja('metal', 0, h / 2, 0, w, h - .02, .12, col);
  for (const c of [-1, 1]) {
    const z = c * .066;
    for (const y of [.52, 1.9]) L.caja('metal', 0, y, z, w - .26, .5, .014, col2).caja('metal', 0, y, z + c * .008, w - .38, .38, .014, col);
    // ojo de buey, volante de cierre y franjas
    L.toro('metal', 0, 1.62, c * .08, .2, .034, '#c4cacf', null, Math.PI * 2, 28).cil('luz', 0, 1.62, z, .17, .17, .006, '#5a98a8', 28, 'z');
    for (let i = 0; i < 8; i++) { const a = i * .785; L.cil('metal', Math.cos(a) * .2, 1.62 + Math.sin(a) * .2, c * .108, .014, .014, .012, '#3a4248', 6, 'z'); }
    for (let i = 0; i < Math.round(w / .16); i++) L.caja('liso', -w / 2 + .08 + i * .16, 1.04, z + c * .002, .08, .16, .006, i % 2 ? '#15171a' : '#d9ab1e', 0, -.6);
    L.toro('metal', w * .27, .78, c * .12, .13, .016, '#d5dadb', null, Math.PI * 2, 20);
    for (let i = 0; i < 3; i++) L.caja('metal', w * .27, .78, c * .12, .26, .016, .014, '#d5dadb', 0, i * 1.047);
    L.cil('metal', w * .27, .78, c * .09, .03, .03, .07, '#3a4248', 10, 'z');
    for (const x of [-w / 2 + .05, w / 2 - .05]) for (let y = .2; y < h; y += .34) L.cil('metal', x, y, z, .018, .018, .012, '#d5dadb', 6, 'z');
  }
  L.mete(g, mats); return g;
}
function rejaPD(w, h, mats) {
  const g = new THREE.Group(), L = loteD(null);
  for (const y of [.06, h - .06]) L.caja('metal', w / 2, y, 0, w - .06, .07, .06, '#6a737b');
  for (const x of [.06, w - .06]) L.caja('metal', x, h / 2, 0, .07, h - .06, .06, '#6a737b');
  for (let y = .18; y < h - .12; y += .1) L.caja('metal', w / 2, y, 0, w - .14, .022, .045, '#9aa2a8', 0, 0, .5);
  for (const x of [.12, w - .12]) for (const y of [.12, h - .12]) L.cil('metal', x, y, 0, .024, .024, .075, '#c4cacf', 6, 'z');
  L.mete(g, mats); return g;
}
function lectorPD(q, L, p, w) {
  p.led = luzMD('#ff3a44');
  const pilotos = loteD(null);
  for (const s of [-1, 1]) {
    const x = w / 2 + .34;
    L.caja('metal', x, 1.34, s * .19, .2, .3, .07, '#22282d').caja('metal', x, 1.34, s * .23, .16, .26, .014, '#59616a');
    if (p.tipo === 'clave') for (let i = 0; i < 12; i++) L.caja('liso', x - .044 + (i % 3) * .044, 1.37 - (i / 3 | 0) * .042, s * .241, .03, .028, .008, '#e4e6e8');
    else L.caja('liso', x, 1.31, s * .24, .1, .016, .008, '#07080a').caja('liso', x, 1.25, s * .239, .1, .05, .006, '#c8a24a');
    L.cil('metal', x, .6, s * .18, .014, .014, 1.2, '#59616a', 6);
    pilotos.caja('led', x, 1.44, s * .243, .1, .03, .012);
  }
  pilotos.mete(q, { led: p.led });
}
function puertasD(OBS, PUE) {
  for (const p of PUE) {
    if (p.tipo === 'hueco' || p.tipo === 'tunel') continue;
    const q = new THREE.Group(); q.position.set(p.x, 0, p.z); if (p.eje === 'x') q.rotation.y = Math.PI / 2;
    OBS.grupo('ps_' + p.id).add(q); p.g = q;
    if (p.tipo === 'boveda') { montaPuertaBoveda(OBS, p, q); continue; }
    const h = altoPuertaS(p), w = p.w, [col, col2] = COLOR_PD[p.tipo], M = loteD(null), aMano = w - .2;
    let mover;
    if (p.tipo === 'rejilla') {
      for (const s of [-1, 1]) { for (const x of [-1, 1]) M.caja('metal', x * (w / 2 + .05), h / 2, s * .19, .1, h, .05, col2); M.caja('metal', 0, h + .05, s * .19, w + .2, .1, .05, col2); }
      const reja = rejaPD(w, h, OBS.mats); reja.position.x = -w / 2; q.add(reja);
      mover = k => { reja.rotation.y = -k * 1.9; };
    } else {
      marcoPD(M, w, h, p.tipo === 'libre' ? '#8a6a44' : '#8a9298', p.tipo === 'libre' ? '#5a3f26' : '#4a5258');
      // caja del mecanismo sobre el dintel
      if (p.tipo === 'clave') { for (const s of [-1, 1]) M.caja('metal', 0, h + .14, s * .25, w + .5, .1, .06, '#3a4248').caja('luz', 0, h + .14, s * .283, .5, .025, .004, '#ffb84a'); const hoja = correderaPD(p, w - .04, h, OBS.mats); q.add(hoja); mover = k => { hoja.position.x = -k * (w - .12); }; }
      else {
        const hojas = [-1, 1].map(s => { const g = hojaBatPD(p, -s, w / 2 - .006, h, OBS.mats); g.position.x = s * (w / 2 - .006); q.add(g); return g; });
        mover = k => { hojas[0].rotation.y = -k * 1.62; hojas[1].rotation.y = k * 1.62; };
      }
      if (p.tipo !== 'libre') lectorPD(q, M, p, w);
      // rótulo: en cada cara, el nombre de la sala a la que se entra
      for (const s of [-1, 1]) {
        const dentro = (p.eje === 'z' ? (p.a.z0 + p.a.z1) / 2 - p.z : (p.a.x0 + p.a.x1) / 2 - p.x), cara = Math.sign(dentro);
        const r = rotuloPD(s === cara ? p.b : p.a, Math.min(1.7, w * .75)); r.position.set(0, h + .36, s * .19); if (s < 0) r.rotation.y = Math.PI; q.add(r);
      }
    }
    M.mete(q, OBS.mats);
    p.hoja = { position: { set x(v) { mover(Math.max(0, Math.min(1, -v / aMano))); } } };
    mover(p.k);
  }
}

export { puertasD };
