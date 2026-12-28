/* Coches hechos por personas: se cargan de coches/ y se montan tal cual, sin tocar su forma. Quién los hizo y con qué licencia: docs/CREDITOS.md
   Todos de DanielZhabotinsky (Sketchfab), CC BY 4.0. Los prepara herramientas/coches/coche.py.
   El exterior se baja al arrancar; el interior, justo después, y solo se monta al abrir una puerta. */
import { avisa } from '../nucleo/eventos.js';
import { M, gfx, glassMat, lampMats, paint, partsMat, std } from '../motor/gfx.js';
const HECHOS = { sedan: 'sedan', nube: 'nube', trasiego: 'trasiego', castizo: 'castizo' }, TEX = {}, LISTOS = {}, bajandoInt = {};
const bajaDos = n => Promise.all([fetch('coches/' + n + '.json').then(r => r.json()), fetch('coches/' + n + '.bin').then(r => { if (!r.ok) throw new Error(n); return r.arrayBuffer(); })]);
// 11 números por vértice: posición, normal, textura y color medio (para la versión sin texturas y la de lejos)
function mallasH(j, b) {
  const r = {}; for (const [n, q] of Object.entries(j.m)) {
    const nv = q.nv, A = new Float32Array(b, q.o, nv * 11), at = {}; let o = 0; for (const [a, k] of [['position', 3], ['normal', 3], ['uv', 2], ['color', 3]]) { const l = new Float32Array(nv * k); for (let i = 0; i < nv; i++) for (let c = 0; c < k; c++) l[i * k + c] = A[i * 11 + o + c]; at[a] = new THREE.BufferAttribute(l, k); o += k; }
    const I = nv < 65536 ? Uint16Array : Uint32Array; r[n] = { at, n: q.n, i: new I(b, q.o + nv * 44, q.n.reduce((a, c) => a + c, 0)), g: {} };
  } return r;
}
// partes: '012' = cuerpo, puerta izquierda y puerta derecha
function geoH(q, partes) {
  if (q.g[partes]) return q.g[partes]; const g = q.g[partes] = new THREE.BufferGeometry(); for (const a in q.at) g.setAttribute(a, q.at[a]); const l = []; let o = 0; q.n.forEach((n, k) => { if (partes.includes(k)) l.push(q.i.subarray(o, o + n)); o += n; });
  const I = new q.i.constructor(l.reduce((a, x) => a + x.length, 0)); let p = 0; for (const x of l) { I.set(x, p); p += x.length; } g.setIndex(new THREE.BufferAttribute(I, 1)); g.userData.comun = true; return g;
}
// varios coches llevan la misma textura: su ficha dice de cuál es, y se baja y se guarda una sola vez
const texturaH = (d, n) => { const f = d.j.tex && d.j.tex[n] || d.n + '_' + n; if (TEX[f]) return TEX[f]; const t = TEX[f] = new THREE.TextureLoader().load('coches/' + f + '.jpg'); t.encoding = THREE.sRGBEncoding; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; };
const TACTO = { piezas: [.6, .2], luces: [.15, .2], insignias: [.4, .5], placas: [.4, .1], rueda: [.55, .15], goma: [.9, 0], interior: [.75, 0] };
// el interior lleva algo de luz propia, con su misma textura: es la que rebota dentro del coche, y sin ella el forro oscuro de la puerta no se distingue
function interiorH(d) {
  const k = gfx.low ? 'interiorBajo' : 'interior'; if (d.mat[k]) return d.mat[k]; const map = d.texInt || (d.texInt = texturaH(d, 'interior')), o = { map, side: THREE.DoubleSide };
  const m = d.mat[k] = gfx.low ? new THREE.MeshLambertMaterial(o) : std(Object.assign(o, { roughness: TACTO.interior[0], metalness: 0 }), .9); m.emissive.set('#ffffff'); m.emissiveMap = map; m.userData.dia = m.emissiveIntensity = 1.5; lampMats.push([m, .12, 1]); return m;
}
const matH = (d, n) => n === 'interior' ? interiorH(d) : gfx.low ? M(partsMat) : d.mat[n] || (d.mat[n] = std({ map: texturaH(d, n), roughness: TACTO[n][0], metalness: TACTO[n][1], side: THREE.FrontSide }, .9));
let claroH = null; const lunaClara = () => claroH || (claroH = std({ color: glassMat.color.clone(), roughness: .06, metalness: .4, transparent: true, opacity: .3, depthWrite: false }, 1.5));
function pideHecho(tipo) { const n = HECHOS[tipo]; return bajaDos(n).then(([j, b]) => { LISTOS[tipo] = { n, j, m: mallasH(j, b), mat: {}, int: null }; avisa('modelo', tipo); setTimeout(() => bajaInterior(tipo), 1500); }).catch(() => {}); }
// se baja un poco después de arrancar, para que esté a mano al abrir la primera puerta; montarse, solo se monta al abrirla
function bajaInterior(tipo) { const d = LISTOS[tipo]; return bajandoInt[tipo] = bajandoInt[tipo] || bajaDos(d.n + '_int').then(([j, b]) => { d.int = mallasH(j, b); interiorH(d); }).catch(() => { bajandoInt[tipo] = null; }); }
function pideInterior(tipo, f) { const d = LISTOS[tipo]; if (d.int) f(d); else bajaInterior(tipo).then(() => { if (d.int) f(d); }); }
// llena el grupo g con el coche; el resto del juego usa las mismas fichas que con los demás
function montaHecho(g, tipo, color, luzMat, pilotoMat) {
  const d = LISTOS[tipo], u = g.userData, pon = (n, m, sombra) => { const o = new THREE.Mesh(geoH(d.m[n], '012'), m); o.castShadow = o.receiveShadow = !!sombra; g.add(o); return o; };
  u.hecho = tipo; u.paint = pon('pintura', paint(color), true); u.glass = pon('cristal', M(glassMat), true); u.detail = [pon('piezas', matH(d, 'piezas'), true), pon('placas', matH(d, 'placas')), pon('insignias', matH(d, 'insignias'))]; u.fx = [pon('luces', matH(d, 'luces'))]; u.focos = d.j.focos; u.atras = pon('atras', pilotoMat); u.nivel = 0; u.fx.push(u.atras);
  const eje = d.j.ruedas.reduce((q, w) => q + w[1], 0) / 4;      // el juego apoya las cuatro a la misma altura; el modelo difiere en un milímetro
  u.wheels = ['FL', 'FR', 'RL', 'RR'].map((k, i) => { const w = pon('rueda' + k, matH(d, 'rueda')), [x, , z] = d.j.ruedas[i]; w.userData.r = eje; if (d.m['goma' + k]) w.add(new THREE.Mesh(geoH(d.m['goma' + k], '012'), matH(d, 'goma'))); w.position.set(x, eje, z); w.rotation.order = 'YXZ'; u.detail.push(w); return w; }); return g;
}
// de uno en uno, para no competir con lo que hace falta para empezar
(async () => { for (const t in HECHOS) await pideHecho(t); })();

export { LISTOS, geoH, lunaClara, matH, montaHecho, pideInterior };
