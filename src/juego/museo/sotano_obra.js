/* Obra arquitectónica del Sótano del Museo del Prado (12 salas):
   paredes, techos, puertas estancas, puerta circular acorazada de titanio, 13 cámaras en esquinas y láseres 3D. */
import { CAMARAS_S, LASERES_S } from '../../contenido/museo_sotano.js';
import { Batch, bx, lin } from '../../motor/gfx.js';
import { creaMaterialesMuseo } from './mat.js';
import { OX_S, PUE_S, SAL_S, altoPuertaS, salaDeS } from './sotano_plano.js';
import { amueblaSotano } from './sotano_muebles.js';

const OBS = { mats: {}, focos: [], lotes: {}, grupos: {}, camaras: [], haces: [], raiz: null };
OBS.grupo = id => { if (!OBS.grupos[id]) { OBS.grupos[id] = new THREE.Group(); OBS.raiz.add(OBS.grupos[id]); } return OBS.grupos[id]; };
OBS.lote = (id, k) => { const l = OBS.lotes[id] || (OBS.lotes[id] = {}); return l[k] || (l[k] = new Batch()); };

function paredesS(s) {
  const B = OBS.lote(s.id, s.pared), G = .15, y1 = s.alto, largo = 2.0;
  for (const [eje, c, u0, u1, d] of [
    ['z', s.z0 + G, s.x0 + G, s.x1 - G, 1],
    ['z', s.z1 - G, s.x1 - G, s.x0 + G, -1],
    ['x', s.x0 + G, s.z1 - G, s.z0 + G, -1],
    ['x', s.x1 - G, s.z0 + G, s.z1 - G, 1],
  ]) {
    const pto = (u, y) => eje === 'z' ? [u, y, c] : [c, y, u];
    const tramo = (a, b, ya, yb) => {
      if (Math.abs(b - a) < .02 || yb - ya < .02) return;
      const v = y => y / y1, k = y => y < .1 ? .74 : y1 - y < .1 ? .85 : 1;
      B.quad(pto(a, ya), pto(b, ya), pto(b, yb), pto(a, yb),
        [[a * d / largo, v(ya)], [b * d / largo, v(ya)], [b * d / largo, v(yb)], [a * d / largo, v(yb)]],
        '#ffffff', [k(ya), k(ya), k(yb), k(yb)]);
    };
    const h = s.px
      .filter(p => p.eje === eje && Math.abs((eje === 'z' ? p.z : p.x) - c) < .35)
      .map(p => { const m = eje === 'z' ? p.x : p.z; return { a: m - d * p.w / 2, b: m + d * p.w / 2, y0: 0, y1: altoPuertaS(p) }; })
      .sort((p, q) => d * (p.a - q.a));
    let u = u0;
    for (const q of h) { tramo(u, q.a, 0, y1); tramo(q.a, q.b, q.y1, y1); u = q.b; }
    tramo(u, u1, 0, y1);
  }
}

function techoS(s) {
  const n = s.id, T = OBS.lote(n, 'liso'), L = OBS.lote(n, 'luz'), y1 = s.alto;
  const cx = (s.x0 + s.x1) / 2, cz = (s.z0 + s.z1) / 2, w = s.x1 - s.x0, d = s.z1 - s.z0;
  T.quad([s.x0, y1, s.z1], [s.x0, y1, s.z0], [s.x1, y1, s.z0], [s.x1, y1, s.z1], [[0, 0], [0, 1], [1, 1], [1, 0]], s.zona === 0 ? '#5c5346' : '#3a4046');
  const tono = s.zona === 0 ? '#ffe5b8' : s.id === 's_boveda' ? '#ffd98a' : s.id === 's_laseres' || s.id === 's_esclusa' ? '#ffd0d4' : '#d2ecfa';
  const inten = s.id === 's_ducto' ? 4 : s.zona === 0 ? 11 : 12;
  for (const [fx, fz] of w > 11 ? [[cx - 3.2, cz], [cx + 3.2, cz]] : [[cx, cz]]) {
    T.box(fx, y1 - .05, fz, 1.3, .08, .42, '#5a6066');
    L.box(fx, y1 - .1, fz, 1.15, .04, .32, tono);
    OBS.focos.push({ x: fx, y: y1 - .32, z: fz, c: tono, i: inten, al: Math.max(w, d) * .9 });
  }
}

function puertasS() {
  for (const p of PUE_S) {
    if (p.tipo === 'hueco' || p.tipo === 'tunel') continue;
    const n = 'ps_' + p.id, q = new THREE.Group();
    q.position.set(p.x, 0, p.z); if (p.eje === 'x') q.rotation.y = Math.PI / 2;
    OBS.grupo(n).add(q); p.g = q;
    const h = altoPuertaS(p), w = p.w;
    if (p.tipo === 'boveda') {
      // Puerta circular acorazada de titanio de 8 toneladas con doble volante
      p.eje3 = new THREE.Group(); p.eje3.position.set(-w / 2, 0, 0); q.add(p.eje3);
      const disco = new THREE.Mesh(new THREE.CylinderGeometry(1.38, 1.38, .36, 18), new THREE.MeshLambertMaterial({ color: lin('#5b646d') }));
      disco.rotation.x = Math.PI / 2; disco.position.set(w / 2, 1.5, 0); p.eje3.add(disco);
      const aro = new THREE.Mesh(new THREE.CylinderGeometry(1.48, 1.48, .22, 18), new THREE.MeshLambertMaterial({ color: lin('#d4a62a') }));
      aro.rotation.x = Math.PI / 2; aro.position.set(w / 2, 1.5, 0); p.eje3.add(aro);
      p.volante = new THREE.Group(); p.volante.position.set(w / 2, 1.5, .24); p.eje3.add(p.volante);
      for (let i = 0; i < 4; i++) { const b = bx(p.volante, 0, 0, 0, .95, .07, .07, '#ffd166'); b.rotation.z = i * Math.PI / 4; }
      continue;
    }
    p.hoja = new THREE.Group(); q.add(p.hoja);
    const col = p.tipo === 'rejilla' ? '#6c757b' : p.tipo === 'libre' ? '#6c4930' : '#4f5b64';
    bx(p.hoja, 0, h / 2, 0, w - .12, h - .06, .1, col);
    if (p.tipo === 'tarjeta' || p.tipo === 'clave') {
      p.led = new THREE.MeshBasicMaterial({ color: lin('#ff3a44'), toneMapped: false });
      for (const s of [-1, 1]) bx(q, w / 2 + .28, 1.35, s * .22, .18, .1, .04, p.led);
    }
  }
}

function camarasYLaseresS() {
  OBS.camaras = CAMARAS_S.map(([x, z, y, a, ba, al]) => {
    const s = salaDeS(x, z), n = s ? s.id : 's_laseres', g = new THREE.Group();
    g.position.set(x, y, z); OBS.grupo(n).add(g);
    const c = new THREE.Group(); c.rotation.order = 'YXZ'; g.add(c);
    bx(c, 0, 0, .12, .16, .16, .4, '#e0e4e8');
    const luz = new THREE.MeshBasicMaterial({ color: lin('#ff2a3a'), toneMapped: false });
    bx(c, .06, .09, .22, .05, .05, .05, luz);
    const geo = new THREE.CircleGeometry(al, 12, Math.PI / 2 - .45, .9);
    geo.rotateX(-Math.PI / 2); geo.rotateY(Math.PI);
    const m = new THREE.MeshBasicMaterial({ color: lin('#ff3a44'), transparent: true, opacity: .12, depthWrite: false, side: THREE.DoubleSide });
    const v = new THREE.Mesh(geo, m); v.position.set(x, .05, z); v.rotation.y = a;
    OBS.grupo(n).add(v);
    return { x: OX_S + x, z, a, a0: a, ba, al, c, v, m, luz, sala: n };
  });

  // Cortina láser móvil 3D en S8 (horizontales + diagonales)
  OBS.haces = LASERES_S.map((z, i) => {
    const g = new THREE.Group(), matL = new THREE.MeshBasicMaterial({ color: lin('#ff2030'), toneMapped: false });
    g.position.set(0, 0, z); OBS.grupo('s_laseres').add(g);
    const haz = new THREE.Group(); g.add(haz);
    for (let k = 0; k < 4; k++) {
      const b = bx(haz, 0, .4 + k * .65, 0, 11.2, .028, .028, matL);
      b.rotation.z = (i % 2 ? .08 : -.08) * (k % 2 ? 1 : -1);
    }
    haz.z0 = z;
    return haz;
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
  for (const s of SAL_S) { paredesS(s); OBS.lote(s.id, s.suelo).floor(s.x0, s.x1, s.z0, s.z1, 0, 2.2); techoS(s); }
  puertasS();
  camarasYLaseresS();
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
