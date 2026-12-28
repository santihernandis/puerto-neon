/* S9 · Esclusa biométrica: cabina de cristal blindado sobre la báscula, escáner de mano y de iris,
   columnas de lámparas que pasan de rojo a verde y el armario de los trajes. */
import { gfx, lin, seeded } from '../../motor/gfx.js';
import { puertaS } from './sotano_plano.js';
import { animaD, loteD, luzMD } from './mat_d.js';
import { tuboGasD } from './boveda_techos.js';

function cabinaD(K) {
  const L = loteD(K, 0, -18.5), cz = -18.5;
  // báscula: foso, plato y aro de luz
  L.cil('metal', 0, .025, cz, 1.42, 1.42, .05, '#59616a', 40).cil('md_placa', 0, .05, cz, 1.24, 1.24, .03, '#7a848c', 40);
  L.toro('luz', 0, .058, cz, 1.33, .014, '#4db8ff', 'y', Math.PI * 2, 56);
  for (const s of [-1, 1]) { L.caja('liso', s * .2, .07, cz + .15, .14, .006, .34, '#e8d44a'); L.caja('liso', s * .2, .07, cz - .08, .1, .006, .08, '#e8d44a'); }
  // paños de cristal al norte y al oeste; el sur y el este quedan de paso
  const panos = [[-.75, -19.95, 1.45, 0], [.75, -19.95, 1.45, 0], [-1.6, -19.2, 1.45, Math.PI / 2], [-1.6, -17.75, 1.45, Math.PI / 2]];
  for (const [x, z, w, a] of panos) {
    const c = Math.cos(a), s = Math.sin(a);
    L.caja('md_cristal', x, 1.35, z, w - .06, 2.4, .045, '#bfe6ee', a);
    L.caja('metal', x, .11, z, w, .12, .12, '#3a4248', a).caja('metal', x, 2.6, z, w, .1, .12, '#3a4248', a);
    for (const u of [-w / 2 + .03, w / 2 - .03]) { L.caja('metal', x + u * c, 1.35, z - u * s, .07, 2.5, .09, '#aab2b8', a); for (const y of [.4, 1.35, 2.3]) L.caja('metal', x + u * c, y, z - u * s, .1, .13, .13, '#6a737b', a); }
    // tres reflejos en diagonal para que el cristal se vea
    for (const [u, y, l] of [[-.3, 1.8, .55], [-.21, 1.68, .3]]) L.caja('md_brillo', x + u * c, y, z - u * s, .012, l, .048, '#8ab8c8', a, -.75);
  }
  K.solido(0, -19.95, 2.95, .14, 2.6); K.solido(-1.6, -18.5, .14, 2.9, 2.6);
  // montantes de las bocas y corona del techo con luz y toberas
  for (const [x, z] of [[1.5, -19.95], [1.5, -17.05], [-1.6, -17.0]]) { L.cil('metal', x, 1.35, z, .055, .055, 2.7, '#8a9298', 12); L.bola('metal', x, 2.72, z, .075, .05, .075, '#c4cacf', 1); }
  for (const [x, z, w, d] of [[-.05, -19.95, 3.2, .16], [-.05, -17.02, 3.2, .16], [-1.6, -18.5, .16, 3.0], [1.5, -18.5, .16, 3.0]]) L.caja('metal', x, 2.72, z, w, .14, d, '#2f353b');
  K.luz(-.05, 2.645, -19.85, 2.8, .008, .05, '#d8f2ff'); K.luz(-.05, 2.645, -17.12, 2.8, .008, .05, '#d8f2ff');
  for (const x of [-1.2, 1.1]) for (const z of [-19.55, -17.4]) { L.cil('metal', x, 2.68, z, .06, .09, .1, '#c4cacf', 12).cil('metal', x, 2.95, z, .016, .016, .46, '#9aa1a7', 8); }
  for (const z of [-19.55, -17.4]) tuboGasD(K, -1.75, z, 1.65, z, 3.2, 3.8);
}
function escanerD(K) {
  const x = -1.18, z = -18.5, L = loteD(K, x, z);
  L.caja('metal', x, .52, z, .34, 1.0, .5, '#2f363d').caja('metal', x, .06, z, .46, .06, .62, '#8a9298');
  L.caja('metal', x + .03, 1.07, z, .5, .08, .56, '#59616a', 0, -.28);
  const mano = K.tex('md_mano', 256, 320, (g, w, h) => {
    g.fillStyle = '#031418'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(80,220,230,.25)'; g.lineWidth = 1;
    for (let i = 0; i < w; i += 20) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke(); } for (let i = 0; i < h; i += 20) { g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); }
    g.strokeStyle = '#5ff0f0'; g.lineCap = 'round';
    const dedo = (x0, y0, x1, y1, a) => { g.lineWidth = a; g.strokeStyle = '#1f9aa6'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.lineWidth = 2; g.strokeStyle = '#9ffcff'; for (let k = .25; k < 1; k += .25) { g.beginPath(); g.arc(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k, a * .28, 0, 3.14); g.stroke(); } };
    g.fillStyle = '#1f9aa6'; g.beginPath(); g.ellipse(134, 224, 58, 62, 0, 0, 7); g.fill();
    dedo(96, 200, 68, 84, 30); dedo(124, 190, 116, 48, 31); dedo(154, 192, 164, 56, 31); dedo(180, 204, 208, 100, 27); dedo(94, 244, 36, 178, 33);
    g.fillStyle = '#9ffcff'; g.font = '700 16px monospace'; g.textAlign = 'center'; g.fillText('APOYE LA MANO', 128, 306);
  });
  const pad = new THREE.Mesh(new THREE.PlaneGeometry(.34, .42), new THREE.MeshBasicMaterial({ map: mano, toneMapped: false }));
  pad.rotation.set(-Math.PI / 2 + .28, Math.PI / 2, 0, 'YXZ'); pad.position.set(x + .035, 1.116, z); K.suelto(x, z, pad);
  const raya = new THREE.Mesh(new THREE.BoxGeometry(.015, .004, .32), luzMD('#bfffff')); raya.position.copy(pad.position); K.suelto(x, z, raya);
  animaD(raya, t => { const u = Math.sin(t * 1.8) * .18; raya.position.x = x + .035 + u; raya.position.y = 1.122 - u * .29; });
  // iris: brazo con visor de dos oculares
  L.cil('metal', x - .14, 1.32, z - .18, .028, .028, .55, '#8a9298', 10).caja('metal', x - .06, 1.6, z, .14, .19, .42, '#22282e');
  for (const d of [-.09, .09]) { L.cil('metal', x + .03, 1.6, z + d, .055, .062, .06, '#c4cacf', 16, 'x').cil('liso', x + .062, 1.6, z + d, .04, .04, .008, '#061a1e', 16, 'x').toro('luz', x + .064, 1.6, z + d, .026, .005, '#3ee6e0', 'x', Math.PI * 2, 18); }
  L.caja('liso', x + .03, 1.7, z, .03, .03, .3, '#15171a'); K.solido(x - .02, z, .46, .62, 1.15);
}
function lamparasD(K) {
  // dos columnas de tres pilotos junto a la puerta redonda: rojo con todo cerrado, verde al abrirla
  const p = puertaS('s_paso_bov');
  for (const z of [-16.35, -20.85]) {
    K.c(3.79, 1.1, z, .1, 1.12, .3, '#22272c', false, 'metal');
    const mats = [0, 1, 2].map(i => {
      const m = luzMD('#300608'), b = new THREE.Mesh(new THREE.SphereGeometry(.09, gfx.low ? 8 : 14, 8), m); b.scale.x = .6; b.position.set(3.72, 1.98 - i * .34, z); K.suelto(3.7, z, b);
      K.geo(3.79, z, new THREE.TorusGeometry(.105, .018, 6, 18).rotateY(Math.PI / 2).translate(-.06, 1.98 - i * .34, 0), '#c4cacf', 'metal');
      return { m, b };
    });
    animaD(mats[0].b, () => {
      const paso = p.abierta ? (p.k > .8 ? 2 : 1) : 0;
      mats.forEach((q, i) => q.m.color.copy(lin(i === paso ? ['#ff2a32', '#ffb020', '#3ee675'][i] : ['#3a0a0c', '#3a2a08', '#0a2a14'][i])));
    });
    mats[0].m.color.copy(lin('#ff2a32'));
  }
}
function paredesEsclusaD(K) {
  const L = loteD(K, 0, -18.5);
  // armario de trajes de protección en el muro oeste
  L.caja('metal', -3.62, 1.15, -18.5, .44, 2.3, 2.6, '#3f474e').caja('liso', -3.39, 1.2, -18.5, .02, 2.05, 2.42, '#0e1114');
  for (let i = 0; i < 4; i++) {
    const z = -19.4 + i * .6, c = i % 2 ? '#c8b02a' : '#d9641f';
    L.cil('metal', -3.32, 2.12, z, .012, .012, .18, '#c4cacf', 6, 'x').bola('liso', -3.3, 1.9, z, .1, .13, .13, c, 1).caja('liso', -3.21, 1.91, z, .01, .1, .17, '#1c3238').caja('liso', -3.33, 1.38, z, .1, .72, .36, c).caja('liso', -3.33, .66, z - .09, .09, .72, .13, c).caja('liso', -3.33, .66, z + .09, .09, .72, .13, c);
    for (const d of [-.23, .23]) L.caja('liso', -3.33, 1.42, z + d, .08, .66, .08, c, 0, 0, d);
    L.caja('liso', -3.3, .24, z - .09, .15, .14, .12, '#15171a').caja('liso', -3.3, .24, z + .09, .15, .14, .12, '#15171a');
  }
  L.caja('md_cristal', -3.2, 1.2, -18.5, .02, 2.05, 2.42, '#cfeaf0'); for (const z of [-19.72, -18.5, -17.28]) L.caja('metal', -3.2, 1.2, z, .05, 2.1, .06, '#aab2b8');
  K.solido(-3.55, -18.5, .6, 2.65, 2.3);
  // bancada y tuberías en el muro norte, con su pantalla de estado
  K.c(0, 0, -21.6, 2.6, .9, .45, '#3b444b', true, 'metal'); K.c(0, .9, -21.6, 2.7, .05, .5, '#8a9298', false, 'metal');
  for (let i = 0; i < 16; i++) K.luz(-1.05 + i * .14, .72, -21.36, .05, .05, .012, i % 5 === 3 ? '#ff3a30' : i % 3 ? '#3ee675' : '#ffc24a');
  const t = K.tex('md_bio', 512, 256, (g, w, h) => {
    const r = seeded(9); g.fillStyle = '#061418'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2f8f9a'; g.lineWidth = 3; g.strokeRect(5, 5, w - 10, h - 10);
    g.fillStyle = '#8ff4f8'; g.font = '700 24px monospace'; g.fillText('CONTROL DE ACCESO · NIVEL CERO', 18, 36);
    g.strokeStyle = '#3ee6e0'; g.lineWidth = 2; for (let i = 8; i < 62; i += 6) { g.beginPath(); g.arc(96, 140, i, r() * 3, r() * 3 + 3.6); g.stroke(); }
    g.font = '600 18px monospace'; ['MANO ........ ESPERA', 'IRIS ........ ESPERA', 'PESO ........ 0,0 kg', 'DOS PERSONAS . NO', 'HALÓN 1301 .. ARMADO'].forEach((s, i) => { g.fillStyle = i === 4 ? '#ffb24a' : '#9fe0e6'; g.fillText(s, 196, 82 + i * 30); });
    g.fillStyle = '#2f8f9a'; for (let i = 0; i < 60; i++) g.fillRect(18 + i * 8, 236 - r() * 22, 5, 3 + r() * 16);
  });
  K.c(0, 1.45, -21.82, 2.2, 1.18, .05, '#15181b', false, 'metal'); K.lamina(0, 2.04, -21.785, 2.08, 1.04, 0, t, { brilla: true });
  for (const [y, c] of [[2.95, '#a83a2a'], [3.15, '#8a9298'], [3.34, '#2a5a8a']]) { K.geo(0, -21.75, new THREE.CylinderGeometry(.06, .06, 7.6, 10).rotateZ(Math.PI / 2).translate(0, y, 0), c, 'metal'); for (let x = -3; x <= 3; x += 1.5) K.c(x, y - .08, -21.79, .06, .16, .1, '#3a4248', false, 'metal'); }
  // boquillas de halón
  for (const x of [-3.2, 3.2]) for (const z of [-21.2, -15.8]) { K.cil(x, 3.36, z, .02, .02, .44, '#9aa1a7', 8, 'metal'); K.cil(x, 3.42, z, .024, .024, .08, '#2f8a4a', 8, 'metal'); K.cil(x, 3.26, z, .14, .06, .12, '#c4cacf', 12, 'metal'); }
}
function amueblaEsclusaD(K, focos) {
  cabinaD(K); escanerD(K); lamparasD(K); paredesEsclusaD(K);
  const t = K.tex('md_bio_rot', 512, 96, (g, w, h) => {
    g.fillStyle = '#10181c'; g.fillRect(0, 0, w, h); g.strokeStyle = '#3ee6e0'; g.lineWidth = 4; g.strokeRect(4, 4, w - 8, h - 8);
    g.fillStyle = '#dff'; g.textAlign = 'center'; g.font = '700 30px system-ui'; g.fillText('ESCLUSA ESTANCA · S9', w / 2, 42); g.fillStyle = '#9fd'; g.font = '500 20px system-ui'; g.fillText('Una sola persona en la cabina', w / 2, 74);
  });
  K.lamina(-2.6, 2.45, -15.165, 1.9, .36, Math.PI, t);
  focos.push({ x: -1.1, y: 2.0, z: -18.5, c: '#bfeaff', i: 3, al: 3 });
}

export { amueblaEsclusaD };
