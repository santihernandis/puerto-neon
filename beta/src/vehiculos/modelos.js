/* Modelos de los vehículos (sus características, en src/contenido/vehiculos.js). */
import { CAR_TYPES } from '../contenido/vehiculos.js';
import { Batch, M, blobMat, bx, glassMat, paint, partsMat, smooth } from '../motor/gfx.js';
import { CROMO_C, Malla, NEGRO_C, POR_DEFECTO, chapa, detalles, habitaculo, parche, superficie } from './carroceria.js';
import { ruedaCoche } from './ruedas.js';
import { jeepParts, jetParts, propParts, tankParts } from './modelos_militares.js';
/* ---------- vehículos ---------- */

// rueda con neumático, llanta de radios y disco; el eje va en X
function wheelGeometry(rad, w) {
  const b = new Batch(), tyre = new THREE.LatheGeometry([[rad * .66, -w / 2], [rad * .93, -w / 2], [rad, -w * .32], [rad, w * .32], [rad * .93, w / 2], [rad * .66, w / 2]].map(p => new THREE.Vector2(p[0], p[1])), 22); tyre.rotateZ(Math.PI / 2); b.add(tyre, '#17171a');
  b.cyl(0, 0, 0, rad * .67, rad * .67, w * .5, '#2b2d30', 18, 'x');
  for (const s of [-1, 1]) { for (let k = 0; k < 5; k++) { const g = new THREE.BoxGeometry(.04, rad * .62, rad * .17); g.translate(s * w * .36, rad * .33, 0); g.rotateX(k * 1.2566); b.add(g, '#c3c7cb'); } b.cyl(s * w * .37, 0, 0, rad * .15, rad * .15, .06, '#d5d8db', 10, 'x'); const ring = new THREE.TorusGeometry(rad * .64, .025, 5, 20); ring.rotateY(Math.PI / 2); ring.translate(s * w * .4, 0, 0); b.add(ring, '#c3c7cb'); }
  return b.geo();
}
const carWheel = wheelGeometry(.42, .27), bikeWheel = wheelGeometry(.4, .15);

// perfil lateral (z hacia delante, y) extruido a lo ancho con cantos redondeados
function sidePart(draw, width, bevel, shape) {
  const s = new THREE.Shape(); draw(s);
  const g = new THREE.ExtrudeGeometry(s, { depth: width - bevel * 2, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel * .7, bevelOffset: -bevel * .7, bevelSegments: 3, curveSegments: 8 });
  g.translate(0, 0, -(width - bevel * 2) / 2); g.rotateY(-Math.PI / 2);
  const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) * shape(p.getY(i), p.getZ(i)));
  return smooth(g, 38);
}
const poly = (s, pts) => { pts.forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])); s.closePath(); };
const partCache = {};
/* coche de calle: la ficha (src/contenido/coches.js) pasa por el taller y sale repartida en pintura, cristal, piezas y luces */
function carParts(type) {
  if (partCache[type]) return partCache[type];
  const e = { ...POR_DEFECTO, ...(CAR_TYPES[type].m || CAR_TYPES.sedan.m) }, S_ = superficie(e), B = { pintura: new Batch(), cristal: new Batch(), piezas: new Batch(), luces: new Batch() }, ma = new Malla(), d = B.piezas, xs = [-1, 1];
  chapa(S_, ma); habitaculo(S_, ma);
  ma.reparte({ chapa: [B.pintura, '#fff'], dos: [d, e.dos || '#f1eee4'], cristal: [B.cristal, '#fff'], goma: [d, NEGRO_C], cromo: [d, CROMO_C] }, 34);
  detalles(S_, B); const { L, W, roof, gy } = e;
  if (e.franjas) for (const [z0, z1, y0, y1, c] of e.franjas) for (const s of xs) parche(d, (z, y) => S_.costado(s, z, y, .003 + (c === '#e8e8e6' ? 0 : .003)), Object.assign([[z0, y0], [z1, y0], [z1, y1], [z0, y1]], { fuera: [0, .45, 0] }), c, 8);
  if (e.letrero) { d.box(0, roof + .045, -.3, .56, .03, .24, '#1a1a1a'); B.luces.box(0, roof + .13, -.3, .5, .14, .17, '#fff0b0'); for (const s of xs) for (let k = 0; k < 14; k++) { const p = S_.costado(s, -.92 + k * .13, .7 + (k % 2) * .065, .006); d.box(p[0], p[1], p[2], .012, .065, .13, '#16161a'); } }
  if (e.puente) d.box(0, roof + .04, -.3, 1.2, .05, .26, '#1a1a1a');
  if (e.hoyo) cajaAbierta(e, S_, B);
  if (e.portones) { const z = -L - .012; d.box(0, (roof + gy) / 2 + .1, z + .03, .012, roof - gy - .5, .03, NEGRO_C); for (const s of xs) { B.cristal.box(s * W * .22, e.belt + (roof - e.belt) * .5, S_.casa(0, .5, e.z[3])[2] + .02, W * .3, (roof - e.belt) * .42, .05, '#fff'); } d.box(.09, e.belt - .06, z, .05, .14, .04, '#22252a'); }
  if (e.repuesto) { const g = ruedaCoche('acero', e.r * .92, .22, 1).clone(); g.rotateY(Math.PI / 2); g.translate(0, 1.0, -L - .12); mete(d, g); }
  if (e.portaequipajes) { for (const x of [-.55, 0, .55]) d.box(x, roof + .11, -.6, .05, .03, 1.7, '#a98455'); for (const z of [.2, -.6, -1.4]) d.box(0, roof + .08, z, 1.3, .03, .04, CROMO_C); d.box(-.25, roof + .24, -.75, .6, .24, .8, '#8a3f2c'); d.box(.38, roof + .2, -.4, .4, .16, .6, '#c9b27a'); }
  if (e.barrotes) for (const s of xs) for (let k = 0; k < 4; k++) d.box(s * (W / 2 - .1), 1.72, .75 + k * .2, .1, .5, .02, '#2a2d30');
  return partCache[type] = { paint: B.pintura.geo(), glass: B.cristal.geo(), parts: d.geo(), lights: B.luces.geo(), rueda: [e.llanta, e.r, e.rw], ancho: W, largo: L, wheels: [1, -1].flatMap(q => xs.map(s => [s * (W / 2 - e.rw / 2 - .015), q * e.wz])) };
}
// copia una geometría ya coloreada dentro de un lote
function mete(b, g) { const a = g.index ? g.toNonIndexed() : g, q = a.attributes; b.p.push(...q.position.array); b.n.push(...q.normal.array); b.c.push(...q.color.array); for (let i = 0; i < q.position.count; i++) b.u.push(0, 0); }
// lo que se ve por el hueco del techo: la caja de carga o los asientos
function cajaAbierta(e, S_, B) {
  const d = B.piezas, [z0, z1] = e.hoyo, zm = (z0 + z1) / 2, l = z0 - z1, w = S_.media(zm) * 2 - (e.canto || .075) * 2.4, y = S_.lomo(zm), suelo = e.caja ? e.gy + .4 : e.gy + .1, c = e.caja ? '#2a2d30' : '#2b201b';
  d.box(0, suelo, zm, w + .06, .04, l, c); for (const s of [-1, 1]) { d.box(s * (w / 2 + .01), (suelo + y) / 2, zm, .05, y - suelo + .02, l, c); d.box(s * (w / 2 + .01), y + .012, zm, .09, .03, l, '#17191b'); } for (const z of [z0, z1]) d.box(0, (suelo + y) / 2, z, w + .06, y - suelo + .02, .04, c);
  if (e.caja) { for (let k = 0; k < 7; k++) d.box((k - 3) * w / 7.4, suelo + .03, zm, .05, .02, l, '#3a3e42'); for (const s of [-1, 1]) { d.box(s * (w / 2 - .1), suelo + .16, -e.wz, .2, .3, .8, c); d.cyl(s * (w / 2 - .06), y + .3, z0 + .06, .028, .028, .62, '#1b1d1f', 8); } d.cyl(0, y + .6, z0 + .06, .028, .028, w - .1, '#1b1d1f', 8, 'x'); return; }
  const piel = '#7a3f28'; d.box(0, y - .06, z0 - .1, w, .13, .26, '#1c1917');
  for (const s of [-1, 1]) { const x = s * .36; d.box(x, suelo + .2, zm - .16, .5, .2, .52, piel); const g = new THREE.BoxGeometry(.46, .5, .13); g.rotateX(-.25); g.translate(x, suelo + .47, zm - .46); d.add(g, piel); d.box(x, suelo + .8, zm - .55, .25, .13, .08, piel); const a = new THREE.TorusGeometry(.17, .022, 6, 16, Math.PI); a.translate(x, y + .06, z1 + .06); d.add(a, CROMO_C); d.cyl(x - .17, y, z1 + .06, .022, .022, .14, CROMO_C, 6); d.cyl(x + .17, y, z1 + .06, .022, .022, .14, CROMO_C, 6); }
  const v = new THREE.TorusGeometry(.17, .018, 6, 18); v.rotateX(-.35); v.translate(.36, y + .02, z0 - .3); d.add(v, '#111214'); d.box(0, suelo + .14, zm, .16, .2, l * .8, '#1c1917');
}
const lightMat = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
/* pilotos: la luz está dentro del faro. Lente con prismas, bombillas al fondo que se desplazan al mirar de lado, y tres niveles: apagado, posición y freno */
const MAT_PILOTO = [.16, .5, 1.5].map((f, i) => {
  const m = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }); m.onBeforeCompile = s => {
    s.vertexShader = 'varying vec3 vPl, vOj;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vPl = position; vOj = normalize(((modelMatrix * vec4(position, 1.)).xyz - cameraPosition) * mat3(modelMatrix));');
    s.fragmentShader = 'varying vec3 vPl, vOj;\n' + s.fragmentShader.replace('#include <dithering_fragment>', `#include <dithering_fragment>
      { vec2 lente = abs(fract(vPl.xy * vec2(34., 40.)) - .5), fondo = vPl.xy + vOj.xy / max(.35, abs(vOj.z)) * .045, b = fract(fondo * vec2(9., 13.)) - .5; float prisma = .72 + .56 * smoothstep(.5, .12, max(lente.x, lente.y)), bombilla = exp(-dot(b, b) * 11.), dentro = smoothstep(.2, .6, diffuseColor.r);
        gl_FragColor.rgb = diffuseColor.rgb * prisma * (mix(.55, .5 + 1.5 * bombilla, dentro) * ${f.toFixed(2)} * 1.6 + .1) + vec3(1., .32, .2) * dentro * bombilla * ${(i ? f * .28 : .02).toFixed(3)}; }`);
  }; m.customProgramCacheKey = () => 'piloto' + i; return m;
});
// separa lo rojo de atrás del resto de las luces y apunta dónde está cada lámpara de verdad
function separaLuces(P) {
  if (P.focos) return P; const G = P.lights.index ? P.lights.toNonIndexed() : P.lights, a = G.attributes, si = [], no = [], del = {}, tras = {}, suma = (o, x, y, z) => { const k = Math.abs(x) < .06 ? 0 : Math.sign(x), q = o[k] || (o[k] = [0, 0, 0, 0]); q[0] += x; q[1] += y; q[2] += z; q[3]++; };
  for (let i = 0; i < a.position.count; i += 3) { const p = a.position.array, c = a.color.array, j = i * 3, x = (p[j] + p[j + 3] + p[j + 6]) / 3, y = (p[j + 1] + p[j + 4] + p[j + 7]) / 3, z = (p[j + 2] + p[j + 5] + p[j + 8]) / 3, rojo = c[j] > .08 && c[j + 1] < .06 && z < -.5; (rojo ? si : no).push(i); if (rojo && c[j] > .4) suma(tras, x, y, z); else if (!rojo && z > .6 && c[j + 1] > .3) suma(del, x, y, z); }
  const saca = l => { const g = new THREE.BufferGeometry(); for (const n in a) { const s = a[n].itemSize, r = new Float32Array(l.length * 3 * s); l.forEach((i, k) => r.set(a[n].array.subarray(i * s, (i + 3) * s), k * 3 * s)); g.setAttribute(n, new THREE.BufferAttribute(r, s)); } return g; }, medio = o => { const l = Object.keys(o).map(k => [+k, o[k]]); return (l.length > 1 ? l.filter(q => q[0]) : l).map(([, q]) => [q[0] / q[3], q[1] / q[3], q[2] / q[3]]); };
  if (si.length) { P.atras = saca(si); P.lights = saca(no); } P.focos = { del: medio(del), tras: medio(tras) }; return P;
}
const blobGeo = new THREE.PlaneGeometry(1, 1); blobGeo.rotateX(-Math.PI / 2);
function bikeParts() {
  if (partCache.moto) return partCache.moto;
  const p = new Batch(), d = new Batch(), l = new Batch(), gl = new Batch();
  p.ball(0, .98, .22, .2, .17, .38, '#fff', 14); p.ball(0, .92, .78, .19, .22, .24, '#fff', 12); p.ball(0, .92, -.72, .13, .09, .36, '#fff', 10); p.box(0, .62, .1, .3, .22, .8, '#fff');
  const rod = (y0, z0, y1, z1, x, r, c) => { const len = Math.hypot(y1 - y0, z1 - z0), g = new THREE.CylinderGeometry(r, r, len, 8); g.rotateX(Math.atan2(z1 - z0, y1 - y0)); g.translate(x, (y0 + y1) / 2, (z0 + z1) / 2); d.add(g, c); };
  for (const s of [-.12, .12]) { rod(.4, 1.02, 1.2, .62, s, .035, '#b9bdc1'); rod(.4, -.92, .6, -.1, s, .035, '#2a2b2e'); }
  d.ball(0, .5, .02, .2, .24, .3, '#3a3c40', 10); for (let k = 0; k < 4; k++) d.box(0, .5 + k * .07, .22, .36, .025, .24, '#8b8f93'); d.ball(0, 1.02, -.32, .16, .07, .36, '#17171a', 10);
  d.cyl(0, 1.22, .58, .022, .022, .74, '#1a1a1c', 8, 'x'); for (const s of [-1, 1]) { d.cyl(s * .33, 1.22, .58, .035, .035, .14, '#0e0e10', 8, 'x'); d.ball(s * .36, 1.38, .58, .07, .05, .02, '#222', 7); }
  d.cyl(.2, .42, -.6, .06, .05, .9, '#aeb2b6', 10, 'z'); l.ball(0, .95, 1.0, .1, .08, .03, '#fff4d8', 10); l.box(0, .95, -1.07, .16, .05, .03, '#e01020'); gl.ball(0, 1.18, .76, .14, .16, .07, '#fff', 10);
  return partCache.moto = { paint: p.geo(), glass: gl.geo(), parts: d.geo(), lights: l.geo(), wheels: [[0, 1.02], [0, -.92]], bike: true };
}
function boatParts() {
  if (partCache.lancha) return partCache.lancha;
  const s = new THREE.Shape(); s.moveTo(-1.25, -3); s.lineTo(1.25, -3); s.quadraticCurveTo(1.45, .8, 0, 3.6); s.quadraticCurveTo(-1.45, .8, -1.25, -3);
  const g = new THREE.ExtrudeGeometry(s, { depth: .95, bevelEnabled: false, curveSegments: 14, steps: 3 }); g.rotateX(Math.PI / 2); g.translate(0, .75, 0);   // y de -.2 a .75
  const a = g.attributes.position; for (let i = 0; i < a.count; i++) { const k = (a.getY(i) + .2) / .95; a.setX(i, a.getX(i) * (.55 + .45 * Math.sqrt(k))); a.setZ(i, a.getZ(i) * (.88 + .12 * k)); }
  const p = new Batch().add(smooth(g, 40), '#fff'), d = new Batch(), gl = new Batch(), l = new Batch();
  // el plano (x,-z) invierte la proa: se gira para que mire hacia +z
  d.floor(-1.05, 1.05, -2.7, .8, .77, 1, '#c9a77c'); for (let k = 0; k < 7; k++) d.box(0, .775, -2.6 + k * .5, 2.1, .012, .03, '#8a6a48');
  for (const x of [-.5, .5]) { d.box(x, .98, -.5, .6, .3, .6, '#f0ebe0'); d.box(x, 1.3, -.82, .6, .5, .12, '#f0ebe0'); } d.box(0, .98, -2.2, 1.9, .3, .6, '#f0ebe0'); d.box(0, 1.05, .55, 1.7, .4, .35, '#e6e1d6');
  const w = new THREE.CylinderGeometry(1.05, 1.15, .55, 14, 1, true, -1.2, 2.4); w.scale(1, 1, .5); w.translate(0, 1.45, .4); gl.add(w, '#fff');
  d.box(0, .95, -3.15, .5, .7, .4, '#26282b'); d.box(0, .2, -3.2, .16, 1, .2, '#26282b'); const rail = new THREE.TorusGeometry(1, .025, 6, 20, Math.PI); rail.rotateX(Math.PI / 2); rail.scale(.75, 1, 1.5); rail.translate(0, 1.05, 1.5); d.add(rail, '#d5d8db');
  l.box(-.2, .85, 3.2, .1, .06, .06, '#e01020'); l.box(.2, .85, 3.2, .1, .06, .06, '#18c060');
  return partCache.lancha = { paint: p.geo(), glass: gl.geo(), parts: d.geo(), lights: l.geo(), wheels: [] };
}
function heliParts() {
  if (partCache.heli) return partCache.heli;
  const p = new Batch(), d = new Batch(), gl = new Batch(), l = new Batch();
  p.ball(0, 1.65, 0, 1.15, 1.05, 2, '#fff', 20); p.ball(0, 2.55, -.5, .55, .35, 1.1, '#fff', 14); const t = new THREE.CylinderGeometry(.14, .5, 4.2, 14); t.rotateX(-Math.PI / 2); t.translate(0, 2, -3.4); p.add(t, '#fff');
  p.add(sidePart(s => poly(s, [[-5.1, 1.9], [-5.9, 3.2], [-5.4, 3.2], [-4.6, 2]]), .12, .03, () => 1), '#fff'); p.box(0, 2.05, -4.7, 1.9, .07, .45, '#fff');
  gl.ball(0, 1.75, .55, 1.06, .93, 1.62, '#fff', 20); d.box(0, 2.1, 1.35, .05, 1.1, 1.5, '#1a1b1d'); d.box(0, 1.35, .3, 2.34, .06, 2.4, '#e8e4dc');
  for (const s of [-1, 1]) { d.cyl(s * 1.15, .08, .1, .06, .06, 3.8, '#3a3c40', 8, 'z'); for (const z of [-.8, 1]) { const g = new THREE.CylinderGeometry(.045, .045, 1, 6); g.rotateZ(s * .5); g.translate(s * .93, .5, z); d.add(g, '#3a3c40'); } }
  d.cyl(0, 3, -.3, .09, .09, .5, '#55585c', 10); d.cyl(.16, 2.6, -5.35, .06, .06, .2, '#333', 8, 'x'); d.box(.24, 2.6, -5.35, .03, 1.5, .12, '#26282b'); d.box(.24, 2.6, -5.35, .03, .12, 1.5, '#26282b');
  l.ball(0, .7, 1.2, .13, .1, .13, '#fff4d8', 8); l.ball(0, 3.25, -5.65, .07, .07, .07, '#e01020', 6);
  return partCache.heli = { paint: p.geo(), glass: gl.geo(), parts: d.geo(), lights: l.geo(), wheels: [] };
}
function makeCar(type, color) {
  const g = new THREE.Group(), u = g.userData, P = type === 'moto' ? bikeParts() : type === 'lancha' ? boatParts() : CAR_TYPES[type].heli ? heliParts() : type === 'tanque' ? tankParts() : type === 'caza' ? jetParts() : type === 'avioneta' ? propParts() : type === 'jeep' ? jeepParts() : carParts(type);
  separaLuces(P); const add = (geo, m, cast) => { const o = new THREE.Mesh(geo, m); o.castShadow = !!cast; o.receiveShadow = !!cast; g.add(o); return o; };
  u.paint = add(P.paint, paint(color), true); u.glass = add(P.glass, M(glassMat), true); u.detail = [add(P.parts, M(partsMat), true)]; u.fx = [add(P.lights, lightMat)]; u.focos = P.focos; if (P.atras) { u.atras = add(P.atras, MAT_PILOTO[0]); u.nivel = 0; u.fx.push(u.atras); }
  const rr = P.rueda ? P.rueda[1] : P.bike ? .4 : .42, gr = x => P.bike ? bikeWheel : P.rueda ? ruedaCoche(...P.rueda, Math.sign(x)) : carWheel;
  u.wheels = P.wheels.map(([x, z]) => { const w = add(gr(x), M(partsMat), P.bike); w.userData.r = rr; w.position.set(x, rr, z); w.rotation.order = 'YXZ'; u.detail.push(w); return w; });
  if (P.turret) { const t = u.turret = new THREE.Group(); t.position.set(0, 1.7, -.1); const m = new THREE.Mesh(P.turret, paint(color)); m.castShadow = m.receiveShadow = true; t.add(m); g.add(t); }
  if (P.burner) { u.burner = add(P.burner, lightMat); u.burner.visible = false; }
  if (P.prop) { const r = u.rotor = new THREE.Group(); r.position.set(0, 1.4, 3.05); bx(r, 0, 0, 0, 2.6, .2, .05, '#26282b'); bx(r, 0, 0, 0, .2, 2.6, .05, '#26282b'); g.add(r); }
  if (type !== 'lancha' && !CAR_TYPES[type].air) {
    const b = add(blobGeo, blobMat); b.scale.set(P.bike ? 1.5 : P.turret ? 6 : P.ancho ? P.ancho * 1.68 : 3.3, 1, P.bike ? 3.4 : P.turret ? 9.5 : P.largo ? P.largo * 2.76 : 6.4); b.position.y = .035; b.renderOrder = 1;
  }
  if (type === 'poli') { const y = CAR_TYPES.poli.m.roof + .12; u.red = bx(g, -.33, y, -.3, .5, .12, .22, new THREE.MeshBasicMaterial({ color: 0xff1020, toneMapped: false })); u.blue = bx(g, .33, y, -.3, .5, .12, .22, new THREE.MeshBasicMaterial({ color: 0x1040ff, toneMapped: false })); u.fx.push(u.red, u.blue); u.red.castShadow = u.blue.castShadow = false; }
  if (CAR_TYPES[type].heli) { const r = new THREE.Group(); r.position.set(0, 3.25, -.3); for (let k = 0; k < 2; k++) { const b = bx(r, 0, 0, 0, 9.4, .04, .3, '#26282b'); b.rotation.y = k * Math.PI / 2; } bx(r, 0, 0, 0, .5, .14, .5, '#55585c'); g.add(r); u.rotor = r; }
  return g;
}

const isAir = c => !!(c && c.t.air);

export { MAT_PILOTO, blobGeo, isAir, lightMat, makeCar, partCache, poly, sidePart };
