/* Esculturas de la planta noble: escaneos de vaciados de obras antiguas (ver docs/CREDITOS.md), aligerados y guardados
   en museo/estatuas/*.bin. Las peanas se levantan con la sala; las figuras se bajan al entrar y se sueltan al salir. */
import { gfx, lin } from '../../motor/gfx.js';
import { patMueble } from '../banco/patio_piezas.js';
import { MARMOL_A, MARMOL_B, ORO_A } from './noble_piezas.js';

// alto de la figura y de la peana en metros; giro: hacia dónde mira
const ESTATUAS_M = [
  { id: 'laocoonte', x: 0, z: -21.9, alto: 2.35, peana: .95, giro: 0, r: .95, t: 'Laocoonte y sus hijos', d: 'Copia de un grupo griego hallado en Roma en 1506' },
  { id: 'doriforo', x: 7.3, z: 15.0, alto: 2.05, peana: .9, giro: Math.PI, r: .5, t: 'Doríforo', d: 'Según Policleto · hacia 450 a. C.' },
  { id: 'venus', x: 11, z: 15.0, alto: 2.2, peana: .95, giro: Math.PI, r: .55, t: 'Venus de Milo', d: 'Vaciado del original de Milo · hacia 120 a. C.' },
  { id: 'apolo', x: 14.7, z: 15.0, alto: 2.2, peana: .9, giro: Math.PI, r: .55, t: 'Apolo del Belvedere', d: 'Según Leocares · hacia 330 a. C.' },
  { id: 'discobolo', x: 7.6, z: 11.3, alto: 1.65, peana: .8, giro: Math.PI * .65, r: .62, gira: true, t: 'Discóbolo', d: 'Según Mirón · hacia 450 a. C.' },
  { id: 'zeus', x: 14.3, z: 11.3, alto: 2.0, peana: .8, giro: Math.PI * 1.25, r: .62, bronce: true, t: 'Zeus del cabo Artemisio', d: 'Vaciado en tono bronce · hacia 460 a. C.' },
];
const EST_M = { mallas: {}, pedido: 0, giro: 0, meta: 0 };

// peana moldurada con su filete dorado y la cartela delante
function peanaNoble(K, e, i) {
  const M = patMueble(K, e.x, e.z, e.giro), r = e.r, h = e.peana, n = gfx.low ? 12 : 24;
  if (e.gira || e.id === 'laocoonte') {
    M.torno(0, 0, 0, [[r * 1.12, 0], [r * 1.12, .1], [r * 1.02, .13], [r * .98, .19], [r * .86, .22], [r * .84, h - .17], [r * .92, h - .13], [r, h - .09], [r, h - .02], [r * .96, h], [0, h]], MARMOL_A, 'mu_marmol', n);
    M.aro(0, h - .15, 0, r * .885, .014, ORO_A, 'mu_oro', { rx: Math.PI / 2 }, n).aro(0, .24, 0, r * .855, .014, ORO_A, 'mu_oro', { rx: Math.PI / 2 }, n);
    M.b(0, h * .46, r * .86, .62, .2, .03, '#6b5324', 'mu_oro', .006);
    K.hojaPared('ma_rotulos', i, ...[e.x + Math.sin(e.giro) * (r * .86 + .02), h * .46 + .1, e.z + Math.cos(e.giro) * (r * .86 + .02)], .58, .17, e.giro);
    if (e.gira) M.eje(r * .98, h * .62, 0, .09, .035, '#8a7238', 'mu_oro', 14, { rz: Math.PI / 2 }).eje(r * 1.04, h * .62 + .07, 0, .018, .1, '#3a2a18', 'liso', 8, { rz: Math.PI / 2 });
  } else {
    const a = r * 1.7;
    M.b(0, 0, 0, a + .2, .14, a + .2, MARMOL_B, 'mu_marmol', .02).b(0, .14, 0, a + .08, .08, a + .08, MARMOL_A, 'mu_marmol', .03);
    M.b(0, .22, 0, a - .08, h - .36, a - .08, '#8d5a50', 'mu_marmol', .012);
    M.b(0, h - .14, 0, a + .04, .06, a + .04, MARMOL_A, 'mu_marmol', .025).b(0, h - .08, 0, a + .14, .08, a + .14, MARMOL_B, 'mu_marmol', .02);
    M.c(0, h - .155, 0, a - .05, .018, a - .05, ORO_A, 'mu_oro').c(0, .22, 0, a - .05, .018, a - .05, ORO_A, 'mu_oro');
    M.b(0, h * .4, a / 2 - .035, .66, .22, .025, '#6b5324', 'mu_oro', .006);
    K.hojaPared('ma_rotulos', i, e.x + Math.sin(e.giro) * (a / 2 - .02), h * .4 + .11, e.z + Math.cos(e.giro) * (a / 2 - .02), .62, .19, e.giro);
  }
  const l = e.gira || e.id === 'laocoonte' ? r * 2.1 : r * 1.9;
  K.solido(e.x, e.z, l, l, 1.6);
}

// binario: cabecera, posiciones int16, sombra uint8 e índices uint16
function geoEstatua(buf, alto, base) {
  const d = new DataView(buf), nv = d.getUint32(0, true), nt = d.getUint32(4, true);
  const p = new Int16Array(buf, 20, nv * 3), ao = new Uint8Array(buf, 20 + nv * 6, nv), ix = new Uint16Array(buf.slice(20 + nv * 7 + nv % 2), 0, nt * 3);
  const P = new Float32Array(nv * 3), C = new Float32Array(nv * 3), U = new Float32Array(nv * 2), tono = lin(base);
  for (let i = 0; i < nv; i++) {
    for (let j = 0; j < 3; j++) P[i * 3 + j] = p[i * 3 + j] / 32767 * alto;
    const s = .22 + .78 * Math.pow(ao[i] / 255, 1.8);
    C[i * 3] = tono.r * s; C[i * 3 + 1] = tono.g * s; C[i * 3 + 2] = tono.b * s;
    U[i * 2] = P[i * 3]; U[i * 2 + 1] = P[i * 3 + 1];
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2));
  g.setIndex(new THREE.BufferAttribute(ix, 1)); g.computeVertexNormals();
  return g;
}

function cargaEstatuas(OB) {
  const turno = ++EST_M.pedido;
  for (const e of ESTATUAS_M) {
    if (EST_M.mallas[e.id]) continue;
    fetch('museo/estatuas/' + e.id + '.bin').then(r => { if (!r.ok) throw new Error(e.id); return r.arrayBuffer(); }).then(b => {
      if (turno !== EST_M.pedido || EST_M.mallas[e.id]) return;
      const m = new THREE.Mesh(geoEstatua(b, e.alto, e.bronce ? '#5f7560' : '#d9d0bd'), OB.mats[e.bronce ? 'ma_bronce' : 'ma_estatua']);
      m.position.set(e.x, e.peana, e.z); m.rotation.y = e.giro;
      EST_M.mallas[e.id] = m; OB.grupo(e.id === 'laocoonte' ? 'rotonda' : 'escultura').add(m);
    }).catch(err => console.warn('estatua sin cargar', err.message));
  }
}

function liberaEstatuas() {
  EST_M.pedido++; EST_M.giro = EST_M.meta = 0;
  for (const id in EST_M.mallas) { const m = EST_M.mallas[id]; if (m.parent) m.parent.remove(m); m.geometry.dispose(); }
  EST_M.mallas = {};
}

export { ESTATUAS_M, EST_M, cargaEstatuas, liberaEstatuas, peanaNoble };
