/* S8 · Corredor láser: emisores que corren por raíles en el muro, haces finos con un halo leve,
   placas de presión con su junta de goma y humo bajo. Se juega como antes: cuatro cortinas en LASERES_S. */
import { LASERES_S } from '../../contenido/museo_sotano.js';
import { canvasTex, gfx, lin, seeded } from '../../motor/gfx.js';
import { animaD, loteD, partesD } from './mat_d.js';

const ALTOS_LZ = [.4, 1.05, 1.7, 2.35];

function sueloLaserD(K) {
  const L = loteD(K, 0, -10.5);
  for (let x = -4.5; x <= 4.5; x += 2.25) for (let z = -13.5; z <= -7.5; z += 2.0) {
    L.caja('liso', x, .008, z, 2.06, .016, 1.8, '#0b0c0e');
    L.caja('md_placa', x, .025, z, 1.86, .026, 1.6, '#6d767e');
    for (const dx of [-.84, .84]) for (const dz of [-.71, .71]) L.cil('metal', x + dx, .042, z + dz, .033, .033, .012, '#c4cacf', 8);
    for (const dz of [-.775, .775]) L.caja('liso', x, .04, z + dz, 1.5, .004, .022, '#c8a233');
  }
  // franjas de aviso delante de las dos puertas
  for (const z of [-6.55, -14.45]) for (let i = 0; i < 12; i++) L.caja('liso', -1.32 + i * .24, .006, z, .12, .01, .42, i % 2 ? '#16181a' : '#d9ab1e', .6);
}
function paredesLaserD(K) {
  const L = loteD(K, 0, -10.5);
  for (const lado of [-1, 1]) {
    const x = lado * 5.8;
    for (const lz of LASERES_S) {
      // bastidor con dos ranuras verticales y el raíl por el que se desliza el carro
      L.caja('md_acero', x, 1.5, lz, .08, 2.96, 1.3, '#59616a').caja('liso', x - lado * .042, 1.45, lz, .012, 2.6, 1.08, '#07080a');
      for (const y of [.14, 2.78]) L.caja('metal', x - lado * .07, y, lz, .06, .09, 1.22, '#8a9298');
      for (const y of ALTOS_LZ) L.caja('metal', x - lado * .06, y - .13, lz, .03, .025, 1.08, '#c4cacf');
      for (const d of [-.6, .6]) for (const y of [.1, .9, 2.1, 2.9]) L.cil('metal', x - lado * .048, y, lz + d, .022, .022, .014, '#c4cacf', 8, 'x');
      L.tubo('liso', [[x - lado * .06, 2.98, lz - .4], [x - lado * .12, 3.3, lz - .35], [x - lado * .02, 3.5, lz - .2]], .022, '#101214', 8);
      K.solido(lado * 5.72, lz, .28, .36, 3.2);
    }
    L.caja('metal', x - lado * .03, 3.5, -10.5, .12, .1, 8.6, '#3a4046');
    for (let z = -14.4; z < -6.4; z += 1.0) K.luz(x - lado * .02, .09, z, .02, .05, .55, '#7a1418');
  }
}
function humoBajoD(K) {
  const t = canvasTex(256, 256, g => {
    const r = seeded(808);
    for (let i = 0; i < 80; i++) {
      const x = r() * 256, y = r() * 256, q = 18 + r() * 46;
      for (const dx of [-256, 0, 256]) for (const dy of [-256, 0, 256]) { const d = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, q); d.addColorStop(0, 'rgba(255,255,255,.2)'); d.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = d; g.fillRect(x + dx - q, y + dy - q, q * 2, q * 2); }
    }
  });
  (gfx.low ? [.16] : [.09, .2, .34]).forEach((y, i) => {
    const mapa = t.clone(); mapa.needsUpdate = true; mapa.repeat.set(2, 1.5);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(11.5, 8.6), new THREE.MeshBasicMaterial({ map: mapa, color: lin('#c8707a'), transparent: true, opacity: .11 - i * .025, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.position.set(0, y, -10.5);
    animaD(m, s => { mapa.offset.set(s * .012 * (i % 2 ? -1 : 1), s * .007 * (i + 1) % 1); });
    K.suelto(0, -10.5, m);
  });
}
// los haces y sus carros: sotano.js mueve cada grupo en z y lo apaga
function creaHacesD(OBS) {
  const nucleo = new THREE.MeshBasicMaterial({ color: lin('#ff8a86'), toneMapped: false });
  const halo = new THREE.MeshBasicMaterial({ color: lin('#ff0a1e'), toneMapped: false, transparent: true, opacity: .2, blending: THREE.AdditiveBlending, depthWrite: false });
  // sotano.js escribe g.position.z (desplazamiento sobre g.z0, ya puesto en el soporte) y g.visible
  const C = loteD(null), tramos = [];      // los carros de las cuatro cortinas van en dos mallas
  OBS.haces = LASERES_S.map((z, i) => {
    const base = new THREE.Group(), g = new THREE.Group(), N = loteD(null), H = loteD(null), de = [C.cuenta('metal'), C.cuenta('luz')];
    base.position.z = z; OBS.grupo('s_laseres').add(base); base.add(g); g.z0 = z;
    ALTOS_LZ.forEach((y, k) => {
      const inc = (i % 2 ? .08 : -.08) * (k % 2 ? 1 : -1);
      for (const [L, R, m] of [[N, .0042, 'n'], [H, .022, 'h']]) L.add(m, new THREE.CylinderGeometry(R, R, 11.36, gfx.low ? 4 : 7, 1, true).rotateZ(Math.PI / 2 + inc).translate(0, y, 0));
      for (const lado of [-1, 1]) {
        const x = lado * 5.66, ye = y + lado * 5.66 * Math.tan(inc);
        C.caja('metal', x + lado * .06, ye, z, .08, .2, .24, '#2c3238').cil('metal', x - lado * .005, ye, z, .06, .05, .09, '#9aa2a8', 12, 'x').cil('metal', x - lado * .05, ye, z, .034, .034, .012, '#15171a', 12, 'x').cil('luz', x - lado * .058, ye, z, .016, .016, .006, '#ff5a52', 8, 'x');
        C.tubo('metal', [[x + lado * .08, ye - .08, z - .06], [x + lado * .04, ye - .22, z - .2], [x + lado * .1, ye - .3, z - .34]], .01, '#101214', 6);
      }
    });
    N.mete(g, { n: nucleo }); H.mete(g, { h: halo });
    tramos.push({ g, de, a: [C.cuenta('metal'), C.cuenta('luz')] });
    return g;
  });
  const ms = C.mete(OBS.grupo('s_laseres'), OBS.mats), m = new THREE.Matrix4();
  const mueve = [partesD(ms.metal), partesD(ms.luz)];
  animaD(ms.metal, () => { for (const t of tramos) { m.makeTranslation(0, 0, t.g.position.z); mueve.forEach((f, j) => f(t.de[j], t.a[j], m)); } });
}
function amueblaLaserD(K) {
  sueloLaserD(K); paredesLaserD(K); humoBajoD(K); creaHacesD(K.OB);
  const t = K.tex('md_aviso_laser', 512, 128, (g, w, h) => {
    g.fillStyle = '#e8b616'; g.fillRect(0, 0, w, h); g.fillStyle = '#17140c'; g.fillRect(8, 8, w - 16, h - 16); g.fillStyle = '#e8b616';
    g.beginPath(); g.moveTo(68, 22); g.lineTo(112, 104); g.lineTo(24, 104); g.fill(); g.fillStyle = '#17140c'; g.font = '900 48px system-ui'; g.textAlign = 'center'; g.fillText('!', 68, 94);
    g.fillStyle = '#e8b616'; g.font = '800 34px system-ui'; g.fillText('BARRERA LÁSER', 316, 54); g.font = '600 24px system-ui'; g.fillText('SUELO SENSIBLE · NO CORRER', 316, 96);
  });
  K.lamina(-3.6, 2.1, -6.165, 2.2, .55, Math.PI, t); K.lamina(3.6, 2.1, -14.835, 2.2, .55, 0, t);
}

export { amueblaLaserD };
