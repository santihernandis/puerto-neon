/* Obra del Sótano del Museo del Prado (12 salas): paredes, suelos, 13 cámaras en esquinas y qué salas se ven.
   Los techos están en boveda_techos.js, las puertas en boveda_puertas.js y la redonda en boveda_puerta.js. */
import { CAMARAS_S } from '../../contenido/museo_sotano.js';
import { Batch, bx, lin } from '../../motor/gfx.js';
import { creaMaterialesMuseo } from './mat.js';
import { OX_S, PUE_S, SAL_S, altoPuertaS, salaDeS } from './sotano_plano.js';
import { creaMaterialesD } from './mat_d.js';
import { puertasD } from './boveda_puertas.js';
import { techoD } from './boveda_techos.js';
import { sueloBovedaD } from './boveda_boquete.js';
import { amueblaSotano } from './sotano_muebles.js';

const OBS = { mats: {}, focos: [], lotes: {}, grupos: {}, camaras: [], haces: [], raiz: null };
OBS.grupo = id => { if (!OBS.grupos[id]) { OBS.grupos[id] = new THREE.Group(); OBS.raiz.add(OBS.grupos[id]); } return OBS.grupos[id]; };
OBS.lote = (id, k) => { const l = OBS.lotes[id] || (OBS.lotes[id] = {}); return l[k] || (l[k] = new Batch()); };

// paredes propias de la zona D: [material, tinte, ancho y alto de la textura en metros]
const PARED_D = { s_laseres: ['md_acero', '#4e565e', 1.2, 1.2], s_esclusa: ['md_acero', '#8a949c', 1.2, 1.2], s_boveda: ['md_hormigon', '#77736c', 2.4, 2.4], s_ducto: ['md_chapa', '#7c868e', 1, 1], s_metro: ['md_azulejo', '#aca798', 1.2, .6] };

function paredesS(s) {
  const P_ = PARED_D[s.id], B = OBS.lote(s.id, P_ ? P_[0] : s.pared), G = .15, y1 = s.alto, largo = P_ ? P_[2] : 2.0, altoT = P_ ? P_[3] : y1;
  for (const [eje, c, u0, u1, d] of [
    ['z', s.z0 + G, s.x0 + G, s.x1 - G, 1],
    ['z', s.z1 - G, s.x1 - G, s.x0 + G, -1],
    ['x', s.x0 + G, s.z1 - G, s.z0 + G, -1],
    ['x', s.x1 - G, s.z0 + G, s.z1 - G, 1],
  ]) {
    const pto = (u, y) => eje === 'z' ? [u, y, c] : [c, y, u];
    const tramo = (a, b, ya, yb) => {
      if (Math.abs(b - a) < .02 || yb - ya < .02) return;
      const v = y => y / altoT, k = y => y < .1 ? .74 : y1 - y < .1 ? .85 : 1;
      B.quad(pto(a, ya), pto(b, ya), pto(b, yb), pto(a, yb),
        [[a * d / largo, v(ya)], [b * d / largo, v(ya)], [b * d / largo, v(yb)], [a * d / largo, v(yb)]],
        P_ ? P_[1] : '#ffffff', [k(ya), k(ya), k(yb), k(yb)]);
    };
    const h = s.px
      .filter(p => p.eje === eje && Math.abs((eje === 'z' ? p.z : p.x) - c) < (p.tipo === 'boveda' ? 1.3 : .35))      // la redonda atraviesa 2 m de muro
      .map(p => { const m = eje === 'z' ? p.x : p.z, w = p.tipo === 'boveda' ? 3.4 : p.w; return { a: m - d * w / 2, b: m + d * w / 2, y0: 0, y1: p.tipo === 'boveda' ? 3.34 : altoPuertaS(p) }; })
      .sort((p, q) => d * (p.a - q.a));
    let u = u0;
    for (const q of h) { tramo(u, q.a, 0, y1); tramo(q.a, q.b, q.y1, y1); u = q.b; }
    tramo(u, u1, 0, y1);
  }
}

// suelos propios de la zona D: [material, tinte]
const SUELO_D = { s_laseres: ['md_hormigon', '#3a3e44'], s_esclusa: ['md_losa', '#6c767e'], s_metro: ['md_losa', '#5e5a52'] };
function sueloS(s) {
  if (s.id === 's_ducto') return;
  const S_ = SUELO_D[s.id];
  if (s.id === 's_boveda') sueloBovedaD({ lote: (x, z, m) => OBS.lote(s.id, m) }, s);
  else OBS.lote(s.id, S_ ? S_[0] : s.suelo).floor(s.x0, s.x1, s.z0, s.z1, 0, S_ ? 1.3 : 2.2, S_ && S_[1]);
}

function camarasSotanoD() {
  OBS.camaras = CAMARAS_S.map(([x, z, y, a, ba, al]) => {
    const s = salaDeS(x, z), n = s ? s.id : 's_laseres', g = new THREE.Group();
    g.position.set(x, y, z); OBS.grupo(n).add(g);
    const c = new THREE.Group(); c.rotation.order = 'YXZ'; g.add(c);
    bx(c, 0, 0, .12, .16, .16, .4, '#e0e4e8');
    const luz = new THREE.MeshBasicMaterial({ color: lin('#ff2a3a'), toneMapped: false });
    bx(c, .06, .09, .22, .05, .05, .05, luz);
    const geo = new THREE.CircleGeometry(al, 12, Math.PI / 2 - .45, .9);
    geo.rotateX(-Math.PI / 2); geo.rotateY(Math.PI);
    const m = new THREE.MeshBasicMaterial({ color: lin('#ff3a44'), transparent: true, opacity: .065, depthWrite: false, side: THREE.DoubleSide });
    const v = new THREE.Mesh(geo, m); v.position.set(x, .05, z); v.rotation.y = a;
    OBS.grupo(n).add(v);
    return { x: OX_S + x, z, a, a0: a, ba, al, c, v, m, luz, sala: n };
  });

}

function veSalasS(x, z) {
  const s = salaDeS(x, z); if (!s) return;
  const ve = new Set([s]), cola = [[s, 0]];
  for (let i = 0; i < cola.length; i++) {
    const [q, n] = cola[i]; if (n > 2) continue;
    for (const p of q.px) if (p.k > .01) { const o = p.a === q ? p.b : p.a; if (!ve.has(o)) { ve.add(o); cola.push([o, n + 1]); } }
  }
  for (const q of SAL_S) if (OBS.grupos[q.id]) OBS.grupos[q.id].visible = ve.has(q);
  for (const p of PUE_S) if (OBS.grupos['ps_' + p.id]) OBS.grupos['ps_' + p.id].visible = ve.has(p.a) || ve.has(p.b);
}

function levantaSotano(g, creaKitFn) {
  OBS.raiz = g; OBS.focos.length = 0; OBS.lotes = {}; OBS.grupos = {};
  creaMaterialesMuseo(OBS.mats);
  creaMaterialesD(OBS.mats);
  for (const s of SAL_S) { paredesS(s); sueloS(s); techoD(OBS, s); }
  puertasD(OBS, PUE_S);
  camarasSotanoD();
  const K = creaKitFn(OBS);
  amueblaSotano(K, OBS.focos);
  for (const id in OBS.lotes) for (const k in OBS.lotes[id]) {
    if (!OBS.lotes[id][k].p.length) continue;
    const m = new THREE.Mesh(OBS.lotes[id][k].geo(), OBS.mats[k]); m.matrixAutoUpdate = false; OBS.grupo(id).add(m);
  }
  OBS.lotes = {};
  g.traverse(o => { o.castShadow = o.receiveShadow = false; });
  return OBS;
}

export { OBS, levantaSotano, veSalasS };
