/* Coches hechos por personas: se cargan de coches/ y se montan tal cual, sin tocar su forma. Quién los hizo y con qué licencia: docs/CREDITOS.md
   Todos de DanielZhabotinsky (Sketchfab), CC BY 4.0. Los prepara herramientas/coches/coche.py.
   El exterior se baja al arrancar; el interior, justo después, y solo se monta al abrir una puerta. */
import { avisa } from '../nucleo/eventos.js';
import { M, canvasTex, gfx, glassMat, lampMats, paint, partsMat, std } from '../motor/gfx.js';
const HECHOS = { sedan: 'sedan', nube: 'nube', trasiego: 'trasiego', castizo: 'castizo', poli: 'poli', taxi: 'taxi', furgo: 'furgo', berrueco: 'berrueco', linde: 'linde', morlaco: 'morlaco', mula: 'mula', recadera: 'recadera' }, TEX = {}, LISTOS = {}, bajandoInt = {};
const bajaDos = n => Promise.all([fetch('coches/' + n + '.json').then(r => r.json()), fetch('coches/' + n + '.bin').then(r => { if (!r.ok) throw new Error(n); return r.arrayBuffer(); })]);
// vértices comprimidos por herramientas/coches/comprime.py: posición y textura en 16 bits entre los límites de la malla, normal en 16 y color medio en 8 (para la versión sin texturas y la de lejos)
function mallasH(j, b) {
  const r = {}; for (const [n, q] of Object.entries(j.m)) {
    const nv = q.nv, P = new Uint16Array(b, q.o, nv * 3), N = new Int16Array(b, q.o + nv * 6, nv * 3), T = new Uint16Array(b, q.o + nv * 12, nv * 2), C = new Uint8Array(b, q.o + nv * 16, nv * 3), F = l => new Float32Array(l), at = { position: F(nv * 3), normal: F(nv * 3), uv: F(nv * 2), color: F(nv * 3) };
    for (let i = 0; i < nv * 3; i++) { const e = i % 3, c = C[i] / 255; at.position[i] = P[i] / 65535 * q.pd[e] + q.p0[e]; at.normal[i] = N[i] / 32767; at.color[i] = c * c; } for (let i = 0; i < nv * 2; i++) at.uv[i] = T[i] / 65535 * q.td[i % 2] + q.t0[i % 2];
    for (const a in at) at[a] = new THREE.BufferAttribute(at[a], a === 'uv' ? 2 : 3);
    const I = nv < 65536 ? Uint16Array : Uint32Array; r[n] = { at, n: q.n, i: new I(b, q.i, q.n.reduce((a, c) => a + c, 0)), g: {} };
  }
  // hay modelos sin insignias o sin matrícula: cuenta como una malla vacía
  if (r.pintura) for (const n of ['insignias', 'placas']) if (!r[n]) r[n] = { at: r.pintura.at, n: [0, 0, 0], i: new Uint16Array(0), g: {} };
  return r;
}
// partes: '012' = cuerpo, puerta izquierda y puerta derecha
function geoH(q, partes) {
  if (q.g[partes]) return q.g[partes]; const g = q.g[partes] = new THREE.BufferGeometry(); for (const a in q.at) g.setAttribute(a, q.at[a]); const l = []; let o = 0; q.n.forEach((n, k) => { if (partes.includes(k)) l.push(q.i.subarray(o, o + n)); o += n; });
  const I = new q.i.constructor(l.reduce((a, x) => a + x.length, 0)); let p = 0; for (const x of l) { I.set(x, p); p += x.length; } g.setIndex(new THREE.BufferAttribute(I, 1)); g.userData.comun = true; return g;
}
// varios coches llevan la misma textura: su ficha dice de cuál es, y se baja y se guarda una sola vez
const texturaH = (d, n) => { const f = d.j.tex && d.j.tex[n] || d.n + '_' + n; if (TEX[f]) return TEX[f]; const t = TEX[f] = new THREE.TextureLoader().load('coches/' + f + '.jpg'); t.encoding = THREE.sRGBEncoding; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; };
const TACTO = { pintura: [.35, .25], piezas: [.6, .2], luces: [.15, .2], insignias: [.4, .5], placas: [.4, .1], rueda: [.55, .15], goma: [.9, 0], interior: [.75, 0] };
// el interior lleva algo de luz propia, con su misma textura: es la que rebota dentro del coche, y sin ella el forro oscuro de la puerta no se distingue
function interiorH(d) {
  const k = gfx.low ? 'interiorBajo' : 'interior'; if (d.mat[k]) return d.mat[k]; const map = d.texInt || (d.texInt = texturaH(d, 'interior')), o = { map, side: THREE.DoubleSide };
  const m = d.mat[k] = gfx.low ? new THREE.MeshLambertMaterial(o) : std(Object.assign(o, { roughness: TACTO.interior[0], metalness: 0 }), .9); m.emissive.set('#ffffff'); m.emissiveMap = map; m.userData.dia = m.emissiveIntensity = 1.5; lampMats.push([m, .12, 1]); return m;
}
const matH = (d, n) => n === 'interior' ? interiorH(d) : gfx.low ? M(partsMat) : d.mat[n] || (d.mat[n] = std({ map: texturaH(d, n), roughness: TACTO[n][0], metalness: TACTO[n][1], side: THREE.FrontSide }, .9));
const SIRENA = [0xff1020, 0x1040ff].map(color => new THREE.MeshBasicMaterial({ color, toneMapped: false }));
let claroH = null; const lunaClara = () => claroH || (claroH = std({ color: glassMat.color.clone(), roughness: .06, metalness: .4, transparent: true, opacity: .3, depthWrite: false }, 1.5));
function pideHecho(tipo) { const n = HECHOS[tipo]; return bajaDos(n).then(([j, b]) => { LISTOS[tipo] = { n, j, m: mallasH(j, b), mat: {}, int: null }; avisa('modelo', tipo); setTimeout(() => bajaInterior(tipo), 1500); }).catch(() => {}); }
// se baja un poco después de arrancar, para que esté a mano al abrir la primera puerta; montarse, solo se monta al abrirla
function bajaInterior(tipo) { const d = LISTOS[tipo]; return bajandoInt[tipo] = bajandoInt[tipo] || bajaDos(d.n + '_int').then(([j, b]) => { d.int = mallasH(j, b); interiorH(d); }).catch(() => { bajandoInt[tipo] = null; }); }
function pideInterior(tipo, f) { const d = LISTOS[tipo]; if (d.int) f(d); else bajaInterior(tipo).then(() => { if (d.int) f(d); }); }
let luzTaxi = null;
function luminoso() {      // el cartel del techo del taxi
  if (!luzTaxi) { const map = canvasTex(256, 96, (q, w, h) => { q.fillStyle = '#fff3c4'; q.fillRect(0, 0, w, h); q.fillStyle = '#0f8f86'; q.fillRect(0, h - 14, w, 14); q.fillStyle = '#1b1d20'; q.font = '800 62px system-ui, sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('TAXI', w / 2, h / 2 - 5); }); luzTaxi = [new THREE.BoxGeometry(.52, .17, .15), new THREE.MeshBasicMaterial({ map })]; luzTaxi[0].userData.comun = true; }
  const o = new THREE.Mesh(...luzTaxi); o.position.set(0, 1.42, .02); return o;
}
// llena el grupo g con el coche; el resto del juego usa las mismas fichas que con los demás
function montaHecho(g, tipo, color, luzMat, pilotoMat) {
  const d = LISTOS[tipo], u = g.userData, pon = (n, m, sombra) => { const o = new THREE.Mesh(geoH(d.m[n], '012'), m); o.castShadow = o.receiveShadow = !!sombra; g.add(o); return o; };
  u.hecho = tipo; u.paint = pon('pintura', d.j.tex && d.j.tex.pintura ? matH(d, 'pintura') : paint(color), true); u.glass = pon('cristal', M(glassMat), true); u.detail = [pon('piezas', matH(d, 'piezas'), true), pon('placas', matH(d, 'placas')), pon('insignias', matH(d, 'insignias'))]; u.fx = [pon('luces', matH(d, 'luces'))];
  if (d.m.sirenaR) { u.red = pon('sirenaR', SIRENA[0]); u.blue = pon('sirenaA', SIRENA[1]); u.fx.push(u.red, u.blue); if (d.m.sirenaC) u.detail.push(pon('sirenaC', matH(d, 'luces'))); }
  u.focos = d.j.focos; u.atras = pon('atras', pilotoMat); u.nivel = 0; u.fx.push(u.atras);
  if (tipo === 'taxi') g.add(luminoso());
  const eje = d.j.ruedas.reduce((q, w) => q + w[1], 0) / 4;      // el juego apoya las cuatro a la misma altura; el modelo difiere en un milímetro
  u.wheels = ['FL', 'FR', 'RL', 'RR'].map((k, i) => { const w = pon('rueda' + k, matH(d, 'rueda')), [x, , z] = d.j.ruedas[i]; w.userData.r = eje; if (d.m['goma' + k]) w.add(new THREE.Mesh(geoH(d.m['goma' + k], '012'), matH(d, 'goma'))); w.position.set(x, eje, z); w.rotation.order = 'YXZ'; u.detail.push(w); return w; }); return g;
}
// de uno en uno, para no competir con lo que hace falta para empezar
(async () => { for (const t in HECHOS) await pideHecho(t); })();

export { LISTOS, geoH, lunaClara, matH, montaHecho, pideInterior };
