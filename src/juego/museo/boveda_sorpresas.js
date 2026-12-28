/* Dos cosas que no anuncia ningún cartel: en la mesa de escuchas las cintas todavía suenan,
   y en el andén la palanca de señales aún llama al último tren de 1924. */
import { toast } from '../../nucleo/eventos.js';
import { P, T } from '../../nucleo/estado.js';
import { gfx, lin } from '../../motor/gfx.js';
import { Snd } from '../../motor/audio.js';
import { OX_S } from './sotano_plano.js';
import { animaD, loteD, luzMD } from './mat_d.js';
import { PRADO_S } from './sotano.js';

const SOR = { cinta: 0, tren: null, t0: -99, palanca: null };
const CINTAS_SOR = [
  'Cinta 14 · 1987\n«…que el informe de las obras salga después de las elecciones, no antes».',
  'Cinta 31 · Redacción de «La Tarde»\n«Si publicas eso el lunes, el miércoles no tienes periódico».',
  'Cinta 9 · Café de la Glorieta, mesa del fondo\n«Pon tú el café. Yo pongo al concejal».',
  'Cinta 77 · sin fecha · I. QUIROGA\n«…firmo yo la orden. Pero mi nombre no aparece en ninguna parte».\nLa voz es la de Inés.',
  'Cinta 3 · confesionario, 1979\nSolo se oye a alguien llorar y el clic de la grabadora.',
];
function siseoSOR() {
  Snd.con((ac, sal) => {
    const n = ac.sampleRate * 2.4 | 0, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) { const t = i / ac.sampleRate; d[i] = (Math.random() - .5) * .08 + Math.sin(t * 2 * Math.PI * (170 + 60 * Math.sin(t * 13))) * .05 * Math.max(0, Math.sin(t * 7.3)) * Math.max(0, Math.sin(t * 1.9)); }
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = .8; g.gain.value = .9; s.connect(f); f.connect(g); g.connect(sal); s.start();
  });
}
function traqueteoSOR() {
  Snd.con((ac, sal) => {
    const dur = 5.5, n = ac.sampleRate * dur | 0, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); let y = 0;
    for (let i = 0; i < n; i++) { const t = i / ac.sampleRate, v = Math.sin(Math.PI * t / dur) ** 2; y = y * .985 + (Math.random() - .5) * .08; d[i] = (y * 1.6 + (t % .42 < .035 || t % .42 > .11 && t % .42 < .14 ? (Math.random() - .5) * .35 : 0)) * v; }
    const s = ac.createBufferSource(); s.buffer = b; s.connect(sal); s.start();
  });
}
// el coche de viajeros: casi transparente, con las ventanas encendidas y gente sentada
function trenSOR(mats) {
  const g = new THREE.Group(), L = loteD(null);
  const mv = (c, o) => new THREE.MeshBasicMaterial({ color: lin(c), transparent: true, opacity: o, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  for (let coche = 0; coche < 2; coche++) {
    const x0 = coche * 4.6;
    L.caja('casco', x0, .72, 0, 4.4, .85, 1.3, '#ffffff').caja('casco', x0, 2.14, 0, 4.4, .22, 1.3, '#ffffff').caja('casco', x0, 2.33, 0, 4.0, .14, 1.0, '#ffffff');
    for (let i = 0; i <= 6; i++) L.caja('casco', x0 - 2.16 + i * .72, 1.6, 0, .1, .9, 1.3, '#ffffff');
    for (let i = 0; i < 6; i++) { const x = x0 - 1.8 + i * .72; L.caja('luz', x, 1.6, 0, .58, .78, 1.24, '#ffffff'); if (i % 3 !== 1) L.caja('sombra', x, 1.38, .66, .24, .34, .01, '#ffffff').bola('sombra', x, 1.68, .66, .1, .12, .01, '#ffffff', 1).caja('sombra', x, 1.38, -.66, .24, .34, .01, '#ffffff'); }
    for (const x of [-1.5, 1.5]) for (const z of [-.45, .45]) L.cil('casco', x0 + x, .24, z, .22, .22, .08, '#ffffff', 16, 'z');
  }
  L.cil('faro', -2.22, .95, 0, .15, .15, .05, '#ffffff', 16, 'x');
  L.mete(g, { casco: mv('#5a86b8', .22), luz: mv('#ffdf9a', .3), sombra: new THREE.MeshBasicMaterial({ color: 0x0a0c10, transparent: true, opacity: .75 }), faro: luzMD('#fffbe0') });
  g.visible = false; return g;
}
function llamaTrenSOR() {
  if (T - SOR.t0 < 9) return toast('La palanca está agarrotada. Espera un momento.', 2.5);
  SOR.t0 = T; SOR.ini = performance.now() / 1000; SOR.tren.visible = true; traqueteoSOR();
  toast('La señal cae con un golpe seco…\ny por el túnel llega el tren de la 1:30, clausurado en 1924.', 5);
}
function pinchaCintaSOR() {
  siseoSOR(); toast(CINTAS_SOR[SOR.cinta++ % CINTAS_SOR.length], 5.5);
}
function contextoSOR() {
  const x = P.x - OX_S, z = P.z;
  if (Math.hypot(x - 12.9, z + 16.5) < 1.3) return { label: 'Ponerte los cascos y escuchar una cinta', run: pinchaCintaSOR };
  if (Math.hypot(x - 25.4, z + 19.7) < 1.3) return { label: 'Tirar de la palanca de señales', run: llamaTrenSOR };
  return null;
}
function amueblaSorpresasD(K) {
  const L = loteD(K, 25.4, -19.7), x = 25.4, z = -19.55;
  // palanca de enclavamiento con su semáforo de brazo
  L.caja('metal', x, .06, z, .5, .12, .32, '#2b2f33').caja('metal', x, .16, z, .08, .12, .2, '#4a5258').toro('metal', x, .14, z, .24, .02, '#6a737b', null, Math.PI, 16);
  const pal = new THREE.Group(), M = loteD(null); pal.position.set(x, .18, z);
  M.cil('metal', 0, .48, 0, .025, .032, .96, '#a8332a', 10).cil('metal', 0, 1.0, 0, .036, .036, .2, '#d5dadb', 10).cil('metal', .06, .82, 0, .01, .01, .3, '#59616a', 6);
  M.mete(pal, K.OB.mats); pal.rotation.z = .35; K.suelto(x, z, pal);
  L.cil('metal', x + .55, 1.05, z, .03, .04, 2.1, '#2b2f33', 10).cil('metal', x + .55, 2.2, z, .1, .1, .34, '#2f4a3a', 14).bola('metal', x + .55, 2.38, z, .11, .07, .11, '#c4cacf', 1).cil('luz', x + .45, 2.26, z, .055, .055, .02, '#ff2a20', 14, 'x').cil('liso', x + .45, 2.13, z, .055, .055, .02, '#123a1c', 14, 'x');
  L.caja('metal', x + .2, 1.9, z, .55, .12, .03, '#a8332a', 0, -.1).caja('liso', x + .05, 1.89, z + .018, .08, .11, .008, '#efe8d2', 0, -.1);
  K.solido(x + .28, z, .9, .36, 1.2);
  const tren = SOR.tren = trenSOR(K.OB.mats); K.suelto(25, -18.3, tren); SOR.palanca = pal;
  // un resorte en la palanca mueve el tren mientras se ve
  const eje = new THREE.Mesh(new THREE.CylinderGeometry(.045, .045, .12, gfx.low ? 8 : 12).rotateX(Math.PI / 2), K.OB.mats.metal); eje.position.set(x, .18, z); K.suelto(x, z, eje);
  animaD(eje, () => {
    const t = performance.now() / 1000 - (SOR.ini || -99), va = t < 5.5;
    tren.visible = va; if (va) tren.position.set(37 - t * 4.6, .05 + Math.sin(t * 22) * .008, -18.2);
    pal.rotation.z += ((va ? -.35 : .35) - pal.rotation.z) * .12;
  });
  // se suma a lo que ya ofrece el sótano
  if (!PRADO_S.sorpresas) { const antes = PRADO_S.contexto; PRADO_S.sorpresas = true; PRADO_S.contexto = () => antes() || contextoSOR(); }
}

export { amueblaSorpresasD };
