/* Los cuatro Secretos de Estado, cada uno en su expositor: caja militar, urna climática, maletín enjaulado y caballete. */
import { SECRETOS_S } from '../../contenido/museo_sotano.js';
import { gfx, seeded } from '../../motor/gfx.js';
import { loteD } from './mat_d.js';
import { rotuloD } from './boveda_rotulos.js';

// postes y cordón rojo alrededor
function cordonD(K, x, z, w) {
  const L = loteD(K, x, z);
  for (const dx of [-w, w]) for (const dz of [-w, w]) { L.cil('metal', x + dx, .02, z + dz, .12, .12, .04, '#b8934a', 14); L.cil('metal', x + dx, .48, z + dz, .022, .022, .92, '#b8934a', 8); L.bola('metal', x + dx, .97, z + dz, .045, .045, .045, '#d6b566', 1); }
  for (const [a, b] of [[[-w, -w], [w, -w]], [[-w, -w], [-w, w]], [[w, -w], [w, w]]]) L.tubo('liso', [[x + a[0], .92, z + a[1]], [x + (a[0] + b[0]) / 2, .74, z + (a[1] + b[1]) / 2], [x + b[0], .92, z + b[1]]], .022, '#7a1420', 12);
}
const EXPOSITOR_D = {
  // caja militar reforzada con la tapa abierta y el tubo de latón en su cuna
  escorial(K, x, z, I) {
    for (const d of [-.5, .5]) { K.c(x + d, 0, z, .14, .42, .9, '#8a6a44', false, 'md_madera'); }
    K.c(x, .42, z, 1.32, .08, .82, '#4f5c3a', false, 'liso'); K.c(x, .5, z, 1.26, .34, .76, '#56643f', false, 'liso');
    for (const d of [-.45, .45]) K.c(x + d, .42, z, .06, .44, .84, '#2b2f26', false, 'metal');
    K.geo(x, z, new THREE.BoxGeometry(1.26, .72, .06).translate(0, 0, 0).rotateX(-.22).translate(0, 1.2, -.46), '#56643f', 'liso');
    K.geo(x, z, new THREE.BoxGeometry(1.12, .6, .02).rotateX(-.22).translate(0, 1.2, -.42), '#7a2a22', 'mu_terciopelo');
    K.c(x, .84, z, 1.14, .03, .64, '#8a2f28', false, 'mu_terciopelo');
    for (const d of [-.26, .26]) K.c(x + d, .86, z, .09, .11, .3, '#8a6a44', false, 'md_madera');
    rotuloD(K, 24, x, .66, z + .392, .7, .18);
    I.cil('metal', 0, 1.04, 0, .095, .095, .72, '#c9a44a', 20, 'x');
    for (const d of [-.36, -.24, .24, .36]) I.cil('metal', d, 1.04, 0, .112, .112, .045, '#a8842e', 20, 'x');
    I.cil('metal', .4, 1.04, 0, .07, .05, .05, '#8a6a2a', 14, 'x').cil('liso', .06, 1.04, 0, .099, .099, .16, '#d8ccae', 20, 'x').cil('liso', .06, 1.14, .0, .04, .04, .012, '#8d1f22', 12);
  },
  // urna de cristal sobre columna de mármol, con el códice abierto en un atril
  codice(K, x, z, I) {
    K.c(x, 0, z, .92, .12, .92, '#3a3f44', false, 'mu_piedra'); K.c(x, .12, z, .66, .72, .66, '#d8d0bf', false, 'mu_marmol'); K.c(x, .84, z, .96, .1, .96, '#e2dac8', false, 'mu_marmol');
    K.c(x, .94, z, .84, .025, .84, '#5a1420', false, 'mu_terciopelo');
    for (const dx of [-.42, .42]) for (const dz of [-.42, .42]) K.c(x + dx, .94, z + dz, .03, .74, .03, '#c8a24a', false, 'metal');
    for (const d of [-.42, .42]) { K.c(x + d, 1.66, z, .035, .035, .87, '#c8a24a', false, 'metal'); K.c(x, 1.66, z + d, .87, .035, .035, '#c8a24a', false, 'metal'); }
    const L = loteD(K, x, z); L.caja('md_cristal', x, 1.31, z, .84, .7, .84, '#cfe8ee'); L.cil('metal', x, 1.72, z, .09, .13, .08, '#b8934a', 14);
    K.luz(x, 1.66, z, .3, .014, .3, '#fff0c4');
    K.cil(x + .33, .95, z - .33, .05, .05, .07, '#c4cacf', 14, 'metal');
    rotuloD(K, 25, x, .5, z + .334, .6, .15); rotuloD(K, 25, x - .334, .5, z, .6, .15, -Math.PI / 2);
    const pag = K.tex('md_codice', 512, 256, (g, w, h) => {
      const r = seeded(73); g.fillStyle = '#e6d5a8'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(120,80,30,.25)'; g.fillRect(w / 2 - 6, 0, 12, h);
      g.strokeStyle = '#4a2c14'; g.lineWidth = 2.4;
      for (let i = 0; i < 9; i++) { g.beginPath(); let px = 280 + r() * 190, py = 30 + r() * 190; g.moveTo(px, py); for (let k = 0; k < 4; k++) { if (k % 2) px = 280 + r() * 200; else py = 25 + r() * 200; g.lineTo(px, py); } g.stroke(); }
      g.strokeStyle = '#8d1f22'; g.lineWidth = 4; for (const [px, py] of [[320, 60], [430, 120], [350, 190]]) { g.beginPath(); g.arc(px, py, 12, 0, 7); g.stroke(); }
      g.fillStyle = '#3a2410'; g.font = 'italic 700 20px Georgia'; g.fillText('De los caminos so tierra', 26, 36); g.fillStyle = '#8d1f22'; g.font = '700 54px Georgia'; g.fillText('D', 26, 92);
      g.fillStyle = '#4a3218'; for (let i = 0; i < 13; i++) for (let px = i < 3 ? 70 : 28; px < 228;) { const a = 8 + r() * 26; g.fillRect(px, 52 + i * 14, Math.min(a, 228 - px), 3.5); px += a + 6; }
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(.66, .4, 8, 1), new THREE.MeshLambertMaterial({ map: pag, side: THREE.DoubleSide }));
    const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.abs(Math.sin(p.getX(i) / .33 * Math.PI * .8)) * .045); m.geometry.computeVertexNormals();
    m.rotation.x = -1.05; m.position.set(0, 1.135, .02); I.grupo.add(m);
    I.caja('liso', 0, 1.085, .0, .72, .045, .42, '#5a2a14', 0, 0, .5).caja('liso', 0, 1.02, -.12, .5, .08, .12, '#3a1a0c').caja('liso', .02, 1.09, .16, .012, .012, .2, '#8d1f22', 0, 0, .5);
  },
  // peana blindada con el maletín abierto, los discos y la jaula de barrotes
  consorcio(K, x, z, I) {
    K.cil(x, 0, z, .66, .7, .14, '#22282e', 8, 'metal'); K.cil(x, .14, z, .5, .56, .7, '#3b444b', 8, 'md_acero'); K.cil(x, .84, z, .68, .62, .08, '#22282e', 8, 'metal');
    K.cil(x, .93, z, .6, .6, .012, '#c4a02a', 8, 'metal'); K.cil(x, .935, z, .55, .55, .012, '#22282e', 8, 'metal');
    for (let i = 0; i < 8; i++) { const a = (i + .5) * Math.PI / 4, px = x + Math.sin(a) * .64, pz = z + Math.cos(a) * .64; K.cil(px, .92, pz, .016, .016, 1.1, '#8a9298', 8, 'metal'); K.luz(px, 1.98, pz, .04, .025, .04, '#4cc9f0'); }
    K.geo(x, z, new THREE.TorusGeometry(.64, .03, 8, 32).rotateX(Math.PI / 2).translate(0, 2.02, 0), '#3b444b', 'metal');
    const L = loteD(K, x, z); L.tubo('liso', [[x + .45, .5, z + .1], [x + .75, .1, z + .25], [x + .9, .04, z - .2], [x + .6, .03, z - .75]], .025, '#15171a', 14);
    rotuloD(K, 26, x, .56, z + .545, .56, .14);
    I.caja('metal', 0, .99, .02, .66, .1, .44, '#8d959b').caja('liso', 0, 1.045, .02, .6, .02, .39, '#16191d').caja('metal', 0, 1.22, -.24, .66, .44, .05, '#8d959b', 0, 0, -.2).caja('liso', 0, 1.22, -.212, .58, .37, .012, '#1c2126', 0, 0, -.2);
    for (let i = 0; i < 6; i++) { const dx = -.19 + (i % 3) * .19, dz = -.08 + (i / 3 | 0) * .18; I.cil('metal', dx, 1.062, dz, .072, .072, .014, '#c9d2d8', 22).cil('liso', dx, 1.072, dz, .022, .022, .006, '#15171a', 10); }
    for (let i = 0; i < 3; i++) I.caja('liso', -.14 + i * .14, 1.2, -.197, .1, .2, .01, ['#e9e2cc', '#8d1f22', '#d9b44a'][i], 0, .1 * (i - 1), -.2);
    I.caja('luz', .26, 1.062, .17, .035, .012, .035, '#4cc9f0').caja('luz', .2, 1.062, .17, .035, .012, .035, '#ff3a30');
  },
  // caballete de estudio con marco dorado, el retrato y cordón rojo
  dama(K, x, z, I) {
    const L = loteD(K, x, z);
    for (const [a, b] of [[[-.45, 0, .2], [-.08, 2.1, -.1]], [[.45, 0, .2], [.08, 2.1, -.1]], [[0, 0, -.6], [0, 2.0, -.14]]]) L.tubo('md_madera', [[x + a[0], a[1], z + a[2]], [x + (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z + (a[2] + b[2]) / 2], [x + b[0], b[1], z + b[2]]], .03, '#7a4d2e', 4);
    K.c(x, .66, z + .08, .9, .06, .14, '#7a4d2e', false, 'md_madera'); K.c(x, .02, z + .16, .8, .04, .04, '#7a4d2e', false, 'md_madera');
    cordonD(K, x, z, .72);
    rotuloD(K, 27, x, .5, z + .2, .5, .125);
    const lienzo = K.tex('md_dama', 256, 320, (g, w, h) => {
      const d = g.createRadialGradient(120, 90, 10, 128, 160, 220); d.addColorStop(0, '#5a4028'); d.addColorStop(1, '#140c07'); g.fillStyle = d; g.fillRect(0, 0, w, h);
      const el = (x_, y_, a, b, c, rot = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x_, y_, a, b, rot, 0, 7); g.fill(); };
      el(128, 310, 108, 100, '#2a0f16'); el(128, 280, 66, 92, '#4a1420'); el(128, 118, 56, 66, '#1c0e08'); el(128, 178, 58, 18, '#e8e0cc'); el(128, 150, 17, 28, '#c9a080');
      el(128, 122, 34, 44, '#dcb596'); el(118, 118, 16, 30, 'rgba(255,230,205,.45)'); el(128, 84, 44, 22, '#2a160c'); el(92, 122, 13, 36, '#2a160c', .2); el(164, 122, 13, 36, '#2a160c', -.2);
      for (const s of [-1, 1]) { el(128 + s * 13, 115, 6, 3.4, '#f0e2d0'); el(128 + s * 13, 115, 3, 3, '#24140c'); g.strokeStyle = '#4a2a18'; g.lineWidth = 2; g.beginPath(); g.arc(128 + s * 13, 116, 9, 3.8, 5.6); g.stroke(); el(128 + s * 34, 142, 3, 7, '#e8e2d0'); }
      g.strokeStyle = 'rgba(120,70,50,.7)'; g.lineWidth = 2; g.beginPath(); g.moveTo(129, 118); g.lineTo(125, 136); g.lineTo(131, 138); g.stroke(); el(129, 148, 9, 3.6, '#9c3a32');
      for (let i = 0; i < 15; i++) { const a = .25 + i / 14 * 2.65; el(128 + Math.cos(a) * 44, 176 + Math.sin(a) * 30, 3.4, 3.4, '#f4ecd8'); }
      el(128, 210, 7, 9, '#c8a23a'); el(150, 262, 20, 11, '#dcb596', -.3); el(106, 268, 20, 11, '#d2a888', .3);
      const r = seeded(19); for (let i = 0; i < 1600; i++) { g.fillStyle = `rgba(${r() < .5 ? '0,0,0' : '255,220,170'},.07)`; g.fillRect(r() * w, r() * h, 1 + r() * 3, 1); }
      g.strokeStyle = 'rgba(10,6,2,.5)'; g.lineWidth = .7; for (let i = 0; i < 60; i++) { let px = r() * w, py = r() * h; g.beginPath(); g.moveTo(px, py); for (let k = 0; k < 4; k++) g.lineTo(px += (r() - .5) * 14, py += r() * 9); g.stroke(); }
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(.68, .85), new THREE.MeshLambertMaterial({ map: lienzo })); m.position.set(0, 1.18, .041); m.rotation.x = -.14; I.grupo.add(m);
    const g2 = new THREE.Group(); g2.position.set(0, 1.18, .02); g2.rotation.x = -.14; const M = loteD(null);
    for (const [px, py, pw, ph] of [[0, .465, .85, .085], [0, -.465, .85, .085], [-.383, 0, .085, .85], [.383, 0, .085, .85]]) { M.caja('mu_oro', px, py, .012, pw, ph, .06, '#c9a24a').caja('mu_oro', px * .9, py * .92, .045, Math.min(pw, .66) || .03, Math.min(ph, .84) * .99, .012, '#e2bf66'); }
    for (const px of [-.39, .39]) for (const py of [-.47, .47]) M.bola('mu_oro', px, py, .05, .055, .055, .03, '#e8c870', 1);
    M.caja('md_madera', 0, 0, -.02, .72, .9, .03, '#6a4a2a'); M.mete(g2, K.OB.mats); I.grupo.add(g2);
  },
};
function amueblaSecretosD(K, focos, TM) {
  for (const sec of SECRETOS_S) {
    const g = new THREE.Group(); g.position.set(sec.x, 0, sec.z);
    const I = loteD(null); I.grupo = g;
    EXPOSITOR_D[sec.id](K, sec.x, sec.z, I);
    I.mete(g, K.OB.mats); K.suelto(sec.x, sec.z, g); TM.secretos[sec.id] = g;
    K.solido(sec.x, sec.z, 1.4, 1.4, 1.2);
    // foco de museo colgado sobre cada uno
    K.cil(sec.x, 3.4, sec.z + .5, .012, .012, 1.1, '#2b2f33', 6, 'metal'); K.cil(sec.x, 3.22, sec.z + .5, .13, .07, .2, '#2b2f33', gfx.low ? 8 : 14, 'metal'); K.cil(sec.x, 3.2, sec.z + .5, .1, .1, .02, '#fff0c4', 12, 'luz');
    focos.push({ x: sec.x, y: 2.6, z: sec.z + .5, c: '#ffe2a8', i: 6, al: 3.6 });
  }
}

export { amueblaSecretosD };
