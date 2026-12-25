/* Modelos del tanque, el caza, la avioneta y el todoterreno. */
import { Batch, lowSeg, smooth } from '../motor/gfx.js';
import { partCache, poly, sidePart } from './modelos.js';
function tankParts() {
  if (partCache.tanque) return partCache.tanque;
  const p = new Batch(), d = new Batch(), l = new Batch(), gl = new Batch(), t = new Batch();
  p.add(sidePart(s => poly(s, [[-3.1, .95], [-3.2, 1.35], [-2.9, 1.75], [2, 1.75], [3.4, 1.2], [3, .7], [-2.6, .7]]), 2.3, .08, () => 1), '#fff');
  for (const s of [-1, 1]) {
    d.add(sidePart(g => { g.moveTo(-2.5, .02); g.lineTo(2.4, .02); g.quadraticCurveTo(3.5, .3, 3.4, .85); g.quadraticCurveTo(3.3, 1.2, 2.8, 1.2); g.lineTo(-2.9, 1.2); g.quadraticCurveTo(-3.5, 1.1, -3.4, .7); g.quadraticCurveTo(-3.2, .1, -2.5, .02); }, .75, .04, () => 1).translate(s * 1.5, 0, 0), '#26272a');
    for (let k = 0; k < 6; k++) d.cyl(s * 1.88, .48, -2.3 + k * .92, .4, .4, .12, '#54584e', 14, 'x'); p.box(s * 1.5, 1.28, 0, .85, .08, 6.2, '#fff'); l.box(s * 1, 1.35, 3.16, .22, .12, .06, '#fff4d8'); d.box(s * 1.5, 1.5, -1.9, .6, .35, 1.4, '#54584e');
  }
  t.add(sidePart(s => poly(s, [[-1.8, 0], [-1.9, .5], [-1.4, .82], [.7, .82], [1.5, .35], [1.4, 0]]), 2.3, .1, y => 1 - y * .18), '#fff'); t.cyl(0, .4, 3.2, .13, .1, 3.8, '#fff', 12, 'z'); t.cyl(0, .4, 5, .19, .19, .5, '#fff', 12, 'z'); t.cyl(.5, .95, -.5, .42, .4, .2, '#fff', 14);
  return partCache.tanque = { paint: p.geo(), glass: gl.box(0, 1.5, 2.42, .8, .12, .05, '#fff').geo(), parts: d.geo(), lights: l.geo(), wheels: [], turret: t.geo() };
}
function jetParts() {
  if (partCache.caza) return partCache.caza;
  const p = new Batch(), d = new Batch(), l = new Batch(), gl = new Batch(), wing = (pts, th, col) => { const s = new THREE.Shape(); poly(s, pts); const g = new THREE.ExtrudeGeometry(s, { depth: th, bevelEnabled: false }); g.rotateX(Math.PI / 2); return p.add(smooth(g, 20), col || '#fff'); };
  const f = new THREE.LatheGeometry([[0, 6.6], [.18, 6], [.5, 4.4], [.78, 2.2], [.92, -.5], [.95, -3], [.72, -5.2]].map(v => new THREE.Vector2(v[0], v[1])).reverse(), lowSeg(18)); f.rotateX(Math.PI / 2); f.scale(1.15, .85, 1); f.translate(0, 1.75, 0); p.add(f, '#fff');
  for (const s of [-1, 1]) {
    const w = [[s * .7, 1.8], [s * 4.9, -2.7], [s * 4.9, -3.6], [s * .7, -3.4]], t = [[s * .6, -3.6], [s * 2.5, -5.2], [s * 2.5, -5.9], [s * .6, -5.4]];
    for (const [a, y] of [[w, 1.75], [t, 1.8]]) { const at = p.p.length; wing(s > 0 ? a.slice().reverse() : a, .12); for (let i = at + 1; i < p.p.length; i += 3) p.p[i] += y; }
    p.add(sidePart(g => poly(g, [[-3.4, 0], [-5, 2.1], [-5.8, 2.1], [-5.4, 0]]), .12, .02, () => 1).rotateZ(-s * .3).translate(s * .8, 2, 0), '#fff');
    p.box(s * 1.05, 1.55, .6, .6, .75, 2.6, '#fff'); d.box(s * 1.05, 1.55, 1.92, .5, .62, .06, '#101113'); d.cyl(s * .42, 1.75, -5.3, .42, .36, .7, '#2b2d30', 14, 'z');
    for (const x of [2.6, 3.7]) { d.cyl(s * x, 1.45, -2.2, .11, .11, 2.2, '#dcdcd6', 8, 'z'); d.cyl(s * x, 1.45, -1, .11, .01, .4, '#b3392f', 8, 'z'); } d.cyl(s * 1.2, .35, -1.8, .34, .34, .22, '#17171a', 12, 'x'); d.cyl(s * 1.1, .85, -1.8, .06, .06, .9, '#9a9da0', 6); l.ball(s * 4.9, 1.72, -3.1, .1, .07, .2, s < 0 ? '#e01020' : '#18c060', 6);
  }
  d.cyl(0, .32, 3.2, .3, .3, .2, '#17171a', 12, 'x'); d.cyl(0, .85, 3.2, .06, .06, .9, '#9a9da0', 6); gl.ball(0, 2.35, 2.6, .5, .5, 1.5, '#fff', 14);
  const b = new Batch(); for (const s of [-1, 1]) { b.cyl(s * .42, 1.75, -6.5, .02, .3, 1.8, '#ff9a3c', 10, 'z'); b.cyl(s * .42, 1.75, -6.1, .02, .18, 1, '#fff0c0', 8, 'z'); }
  return partCache.caza = { paint: p.geo(), glass: gl.geo(), parts: d.geo(), lights: l.geo(), wheels: [], burner: b.geo() };
}
function propParts() {
  if (partCache.avioneta) return partCache.avioneta;
  const p = new Batch(), d = new Batch(), l = new Batch(), gl = new Batch();
  const f = new THREE.LatheGeometry([[.12, -4.2], [.35, -2.4], [.72, -.2], [.78, 1.4], [.62, 2.5], [.2, 2.8]].map(v => new THREE.Vector2(v[0], v[1])), lowSeg(14)); f.rotateX(Math.PI / 2); f.translate(0, 1.4, 0); p.add(f, '#fff');
  p.box(0, 2.45, .5, 10.5, .14, 1.6, '#fff'); p.box(0, 1.5, -3.8, 3.4, .1, .9, '#fff'); p.add(sidePart(s => poly(s, [[-3, 1.5], [-3.7, 2.9], [-4.4, 2.9], [-4.3, 1.5]]), .12, .02, () => 1), '#fff'); gl.box(0, 2.02, .75, 1.15, .75, 1.6, '#fff');
  for (const s of [-1, 1]) { const g = new THREE.CylinderGeometry(.05, .05, 2.5, 6); g.rotateZ(s * 1.05); g.translate(s * 1.75, 1.75, .5); d.add(g, '#d5d8db'); d.cyl(s * .95, .36, .9, .36, .36, .2, '#17171a', 12, 'x'); d.box(s * .75, .7, .9, .5, .08, .14, '#9a9da0'); l.ball(s * 5.25, 2.45, .5, .1, .08, .2, s < 0 ? '#e01020' : '#18c060', 6); } d.cyl(0, .22, -3.8, .18, .18, .12, '#17171a', 10, 'x'); d.cyl(0, 1.4, 2.9, .2, .05, .4, '#2b2d30', 10, 'z');
  return partCache.avioneta = { paint: p.geo(), glass: gl.geo(), parts: d.geo(), lights: l.geo(), wheels: [], prop: true };
}
function jeepParts() {
  if (partCache.jeep) return partCache.jeep;
  const p = new Batch(), d = new Batch(), l = new Batch(), gl = new Batch(), wz = 1.4;
  p.add(sidePart(s => { s.moveTo(-2.05, .55); s.lineTo(-1.95, .5); s.absarc(-1.4, .5, .56, Math.PI, 0, true); s.lineTo(.84, .5); s.absarc(1.4, .5, .56, Math.PI, 0, true); s.lineTo(2.1, .5); s.lineTo(2.1, 1.15); s.lineTo(.85, 1.25); s.lineTo(.75, 1.05); s.lineTo(-.9, 1.05); s.lineTo(-1, 1.3); s.lineTo(-2.05, 1.3); s.closePath(); }, 1.9, .06, () => 1), '#fff');
  d.box(0, .5, 0, 1.5, .2, 3.9, '#141416'); for (const x of [-.45, .45]) { d.box(x, 1.1, -.35, .6, .25, .6, '#3b3a34'); d.box(x, 1.45, -.65, .6, .6, .15, '#3b3a34'); } for (const s of [-1, 1]) { d.box(s * .85, 1.65, -1, .08, 1.1, .08, '#2b2c2a'); l.box(s * .65, .95, 2.17, .26, .22, .04, '#fff4d8'); l.box(s * .75, 1, -2.12, .18, .14, .04, '#e01020'); } d.box(0, 2.2, -1, 1.78, .08, .08, '#2b2c2a'); d.box(0, .9, 2.14, .8, .4, .05, '#1c1d1b'); d.cyl(0, 1.05, -2.25, .42, .42, .26, '#17171a', 14, 'z'); gl.box(0, 1.55, .78, 1.65, .55, .06, '#fff'); d.box(0, 1.85, .78, 1.75, .06, .08, '#2b2c2a');
  return partCache.jeep = { paint: p.geo(), glass: gl.geo(), parts: d.geo(), lights: l.geo(), wheels: [[-.86, wz], [.86, wz], [-.86, -wz], [.86, -wz]] };
}

export { jeepParts, jetParts, propParts, tankParts };
