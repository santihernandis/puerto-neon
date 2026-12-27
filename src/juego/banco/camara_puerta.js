/* La puerta acorazada: marco macizo, disco escalonado, tren de engranajes que mueve doce cerrojos, volante, bisagras y un rodillo que la lleva por su raíl.
   banco_obra pide la obra con todasB('puertaObra'); aquí se decide cuánto está abierta (PB.k) y se colocan todas las piezas. */
import { clamp } from '../../nucleo/utiles.js';
import { SOTANO } from '../../contenido/banco.js';
import { P } from '../../nucleo/estado.js';
import { Batch, canvasTex, gfx, lowSeg } from '../../motor/gfx.js';
import { Snd } from '../../motor/audio.js';
import { OX_B } from '../banco_plano.js';
const PB = { p: null, k: 0, manda: null, giro: 0, R: 1.74, cy: 1.62, zf: .74, cerradura: [.91, -.52] };      // cerradura: donde muerde la broca, desde el centro de la hoja
const DORO = '#e0a93a', ACERO_PB = '#aeb6ba', OSCURO = '#4b545a', BRONCE_PB = '#9a6a34';
const suavP = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
// rueda dentada: contorno con dientes y, si se pide, ventanas entre los radios
function engrane(r, n, h, hueco, radios) {
  const s = new THREE.Shape(), d = r * 6.283 / n * .42; for (let i = 0; i < n; i++) for (const [q, e] of [[0, 0], [.18, 1], [.5, 1], [.68, 0]]) { const a = (i + q) / n * 6.2832, R = r + e * d; s[i || q ? 'lineTo' : 'moveTo'](Math.cos(a) * R, Math.sin(a) * R); } s.closePath();
  if (hueco) { if (!radios) { const c = new THREE.Path(); c.absarc(0, 0, hueco, 0, 6.2832, true); s.holes.push(c); } else for (let i = 0; i < radios; i++) { const a = i / radios * 6.2832, b = a + 6.2832 / radios * .72, c = new THREE.Path(); c.absarc(0, 0, r * .84, a, b, false); c.absarc(0, 0, hueco, b, a, true); c.closePath(); s.holes.push(c); } }
  const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: !gfx.low, bevelSize: .008, bevelThickness: .008, bevelSegments: 1, curveSegments: gfx.low ? 8 : 20, steps: 1 }); return g;
}
const enCorona = (B, n, r, f, a0 = 0) => { for (let i = 0; i < n; i++) { const a = a0 + i / n * 6.2832; f(Math.cos(a) * r, Math.sin(a) * r, a, B); } };
function placaPuerta() {
  return canvasTex(512, 160, (g, w, h) => { const d = g.createLinearGradient(0, 0, w, h); d.addColorStop(0, '#f0cf7a'); d.addColorStop(.5, '#a8751f'); d.addColorStop(1, '#e5bb58'); g.fillStyle = d; g.fillRect(0, 0, w, h); g.strokeStyle = '#4a300a'; g.lineWidth = 6; g.strokeRect(10, 10, w - 20, h - 20); g.fillStyle = '#2b1b05'; g.textAlign = 'center'; g.font = '800 46px Georgia, serif'; g.fillText('CÁMARA DEL ORO', w / 2, 68); g.font = '600 21px Georgia, serif'; g.fillText('38 toneladas · 12 cerrojos · ninguna prisa', w / 2, 100); g.font = '700 17px system-ui, sans-serif'; g.fillText('FORJAS LA TOZUDA · MADRID NEÓN · PUERTA N.º 1', w / 2, 130); });
}
function obraPuerta(q, p, OB) {
  PB.p = p; p.eje3 = new THREE.Object3D(); p.volante = new THREE.Object3D();      // lo que gira el bucle del banco; las piezas de verdad las mueve animaPuerta
  const { R, cy, zf } = PB, X = 5, Y = SOTANO, Z = -86, F = OB.lote('p_camara', 'camara_acero'), pon = (g, x, y, z, c) => { g.translate(X + x, Y + y, Z + z); F.add(g, c); }, cx = Math.sqrt(1.8 * 1.8 - cy * cy), a0 = Math.asin(-cy / 1.8);
  // marco: una plancha de casi un metro de fondo con la boca redonda
  const s = new THREE.Shape(); s.moveTo(-2.2, 0); s.lineTo(-2.2, 3.95); s.lineTo(-1.95, 4.2); s.lineTo(1.95, 4.2); s.lineTo(2.2, 3.95); s.lineTo(2.2, 0); s.lineTo(cx, 0); s.absarc(0, cy, 1.8, a0, Math.PI - a0, false); s.lineTo(-2.2, 0);
  pon(new THREE.ExtrudeGeometry(s, { depth: .82, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelSegments: 1, curveSegments: gfx.low ? 14 : 32 }), 0, .001, -.4, '#56626a');
  for (const [r, w, z, c] of [[1.86, .05, .455, DORO], [2.02, .025, .455, '#59636a'], [1.86, .05, -.435, DORO]]) { const t = new THREE.TorusGeometry(r, w, 6, lowSeg(56), Math.PI - 2 * a0 - .2); t.rotateZ(a0 + .1); pon(t, 0, cy, z, c); }
  enCorona(F, 28, 2, (x, y) => { if (y + cy < .1) return; const c = new THREE.CylinderGeometry(.045, .045, .06, 6); c.rotateX(Math.PI / 2); pon(c, x, cy + y, .46, '#d5dadb'); }, .1);
  // bisagras: tres nudos por bisagra en un pasador del grosor de un brazo
  for (const y of [.62, 2.62]) { for (const e of [-.3, .3]) { pon(new THREE.CylinderGeometry(.2, .2, .26, lowSeg(18)), -2.02, y + e, zf - .06, OSCURO); pon(new THREE.BoxGeometry(.46, .24, .34), -2.05, y + e, .52, '#6b757b'); } pon(new THREE.CylinderGeometry(.09, .09, 1.04, 12), -2.02, y, zf - .06, '#e4e8e9'); for (const e of [-.55, .55]) pon(new THREE.SphereGeometry(.12, lowSeg(12), 8), -2.02, y + e, zf - .06, DORO); }
  // umbral con estrías y raíl curvo por donde rueda la hoja
  pon(new THREE.BoxGeometry(2.5, .05, 1.0), 0, .026, .02, '#59636a'); for (let i = 0; i < 9; i++) pon(new THREE.BoxGeometry(2.4, .012, .03), 0, .056, -.4 + i * .1, '#c9a24a');
  const ra = new THREE.RingGeometry(3.06, 3.2, lowSeg(40), 1, -1.95, 1.95); ra.rotateX(-Math.PI / 2); ra.rotateY(Math.PI); ra.rotateY(Math.PI); ra.scale(1, 1, 1); pon(ra, -2.02, .012, zf - .06, '#c9a24a');
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.7, .52), new THREE.MeshLambertMaterial({ map: placaPuerta() })); pl.position.set(0, 3.82, .462); q.add(pl);

  /* ---------- la hoja ---------- */
  const eje = PB.eje = new THREE.Group(); eje.position.set(-2.02, cy, zf - .06); q.add(eje); const h = PB.hoja = new THREE.Group(); h.position.set(2.02, 0, .06); eje.add(h);
  const B = new Batch(), disco = (r, d, z, c, seg) => { const g = new THREE.CylinderGeometry(r, r, d, lowSeg(seg || 64)); g.rotateX(Math.PI / 2); g.translate(0, 0, z); B.add(g, c); }, aro = (r, w, z, c) => { const g = new THREE.TorusGeometry(r, w, 8, lowSeg(64)); g.translate(0, 0, z); B.add(g, c); };
  disco(R, .26, -.13, ACERO_PB); disco(R - .12, .2, -.36, '#8d979c'); disco(R - .24, .2, -.55, '#a5adb1'); disco(R - .36, .14, -.71, '#8d979c'); aro(R - .03, .035, 0, '#d9dee0'); for (const [r, z] of [[R - .12, -.46], [R - .24, -.65], [R - .36, -.78]]) aro(r - .01, .016, z, DORO);
  disco(1.5, .02, .005, '#2d3438'); aro(1.5, .045, .01, DORO); aro(1.16, .02, .012, '#8d979c'); disco(.5, .1, .05, '#3b444a', 32);
  enCorona(B, 36, 1.62, (x, y) => { const c = new THREE.CylinderGeometry(.036, .036, .05, 6); c.rotateX(Math.PI / 2); c.translate(x, y, .02); B.add(c, '#e4e8e9'); });
  // guías de los cerrojos y por detrás, la jaula de la cara de dentro
  enCorona(B, 12, 1.33, (x, y, a) => { const g = new THREE.BoxGeometry(.16, .27, .13); g.rotateZ(a); g.translate(x, y, .06); B.add(g, BRONCE_PB); const t = new THREE.BoxGeometry(.05, .3, .15); t.rotateZ(a); t.translate(x, y, .065); B.add(t, DORO); }, Math.PI / 12);
  disco(1.2, .03, -.795, '#20262a'); enCorona(B, 6, .72, (x, y, a) => { const g = new THREE.BoxGeometry(.86, .09, .07); g.rotateZ(a); g.translate(x, y, -.83); B.add(g, DORO); }); aro(1.2, .06, -.8, DORO); aro(.32, .07, -.82, '#e4e8e9');
  // brazos de las bisagras y placa de la cerradura
  for (const y of [-1, 1]) { const g = new THREE.BoxGeometry(1.35, .26, .16); g.rotateZ(y * -.16); g.translate(-1.42, y * .92, .02); B.add(g, '#6b757b'); const e = new THREE.CylinderGeometry(.2, .2, .3, lowSeg(18)); e.translate(-2.02, y, -.06); B.add(e, '#8d979c'); for (const x of [-1.75, -1.4, -1.05]) { const c = new THREE.CylinderGeometry(.05, .05, .06, 6); c.rotateX(Math.PI / 2); c.translate(x, y * (.92 + (x + 1.42) * -.16), .12); B.add(c, '#e4e8e9'); } }
  const [kx, ky] = PB.cerradura; for (const [r, d, z, c] of [[.2, .1, .06, '#59636a'], [.165, .04, .12, '#c8cfd2'], [.045, .012, .142, '#5b656b']]) { const g = new THREE.CylinderGeometry(r, r, d, lowSeg(24)); g.rotateX(Math.PI / 2); g.translate(kx, ky, z); B.add(g, c); } enCorona(B, 6, .13, (x, y) => { const c = new THREE.CylinderGeometry(.014, .014, .03, 6); c.rotateX(Math.PI / 2); c.translate(kx + x, ky + y, .145); B.add(c, '#3b444a'); });
  { const g = new THREE.BoxGeometry(.24, .2, .26); g.translate(1.03, -1.36, .06); B.add(g, OSCURO); } const M = OB.mats.camara_acero, malla = (b, dentro) => { const m = new THREE.Mesh(b.geo ? b.geo() : b, M); (dentro || h).add(m); return m; }; malla(B);
  /* tren de engranajes: la corona del volante mueve tres piñones; el cuarto hueco es el de la cerradura, y estos, los cerrojos */
  const G = new Batch(), g1 = engrane(.82, 56, .07, .56, 0); g1.translate(0, 0, .05); G.add(g1, DORO); const g2 = engrane(.5, 30, .05, .2, 5); g2.translate(0, 0, .13); G.add(g2, '#b98a34'); PB.corona = malla(G);
  PB.pinones = [0, 1, 2].map(i => { const P_ = new Batch(), e = engrane(.17, 12, .1, .05, 0); e.translate(0, 0, .04); P_.add(e, '#d5dadb'); const c = new THREE.CylinderGeometry(.05, .05, .2, 10); c.rotateX(Math.PI / 2); c.translate(0, 0, .08); P_.add(c, DORO); const f = new THREE.BoxGeometry(.03, .2, .02); f.translate(0, 0, .15); P_.add(f, '#7a2f1a'); const m = malla(P_), a = Math.PI / 3 + i * Math.PI / 2; m.position.set(Math.cos(a) * 1.03, Math.sin(a) * 1.03, 0); m.userData.a = a; return m; });
  // volante de seis radios con pomos
  const V = new Batch(), t = new THREE.TorusGeometry(.56, .04, 10, lowSeg(44)); V.add(t, DORO); enCorona(V, 6, .3, (x, y, a) => { const g = new THREE.CylinderGeometry(.024, .034, .56, 8); g.rotateZ(a + Math.PI / 2); g.translate(x, y, 0); V.add(g, '#e4e8e9'); const b = new THREE.SphereGeometry(.062, 12, 8); b.translate(x * 2.16, y * 2.16, 0); V.add(b, '#5a1c14'); }); for (const [r, d, z, c] of [[.15, .16, 0, DORO], [.09, .4, -.2, '#8d979c'], [.08, .05, .1, '#5a1c14']]) { const g = new THREE.CylinderGeometry(r, r, d, lowSeg(20)); g.rotateX(Math.PI / 2); g.translate(0, 0, z); V.add(g, c); } PB.volante = malla(V); PB.volante.position.z = .46;
  // cerrojos: doce barras en un solo dibujo
  const C = new Batch(); { const g = new THREE.CylinderGeometry(.075, .075, .74, lowSeg(16)); g.rotateZ(Math.PI / 2); C.add(g, '#a9b2b6'); const e = new THREE.CylinderGeometry(.079, .079, .05, lowSeg(16)); e.rotateZ(Math.PI / 2); e.translate(-.3, 0, 0); C.add(e, '#d9a93a'); const f = new THREE.CylinderGeometry(.079, .079, .03, lowSeg(16)); f.rotateZ(Math.PI / 2); f.translate(-.2, 0, 0); C.add(f, '#d9a93a'); } PB.cerrojos = new THREE.InstancedMesh(C.geo(), M, 12); PB.cerrojos.frustumCulled = false; h.add(PB.cerrojos);
  const ro = new THREE.CylinderGeometry(.13, .13, .1, 16); ro.rotateZ(Math.PI / 2); const rb = new Batch(); rb.add(ro, DORO); { const g = new THREE.BoxGeometry(.11, .03, .2); rb.add(g, OSCURO); } PB.rodillo = malla(rb); PB.rodillo.position.set(1.03, -cy + .13, .1); PB.rodillo.rotation.y = 0;
  // agujero al rojo que deja la broca
  PB.brasa = new THREE.Mesh(new THREE.CircleGeometry(.055, 14), new THREE.MeshBasicMaterial({ color: 0, toneMapped: false })); PB.brasa.position.set(kx, ky, .168); PB.brasa.visible = false; h.add(PB.brasa);
  // resplandor que sale de la sala: haces en abanico con el borde blando
  const ht = canvasTex(128, 64, (g, w, hh) => { const i = g.createLinearGradient(0, 0, w, 0); i.addColorStop(0, 'rgba(255,214,120,0)'); i.addColorStop(.16, 'rgba(255,214,120,.7)'); i.addColorStop(.42, 'rgba(255,190,80,.3)'); i.addColorStop(1, 'rgba(255,170,50,0)'); g.fillStyle = i; g.fillRect(0, 0, w, hh); g.globalCompositeOperation = 'destination-in'; const v = g.createLinearGradient(0, 0, 0, hh); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(.5, '#000'); v.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = v; g.fillRect(0, 0, w, hh); }, true, true);
  PB.hazM = new THREE.MeshBasicMaterial({ map: ht, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: 2, toneMapped: false }); const hg = new Batch(); for (let i = 0; i < 9; i++) { const a = -.85 + i * .21, L = 4.6 + i % 3, w = .5 + i % 4 * .16, y = .7 + (i * 7) % 5 * .45, dx = Math.sin(a), dz = Math.cos(a), x0 = dx * 1.2; hg.quad([x0, y - w, .1], [x0 + dx * L, y - w * 1.7, dz * L], [x0 + dx * L, y + w * 1.7, dz * L], [x0, y + w, .1], [[0, 0], [1, 0], [1, 1], [0, 1]], '#ffffff'); } PB.haz = new THREE.Mesh(hg.geo(), PB.hazM); PB.haz.visible = false; q.add(PB.haz); animaPuerta(0);
}
const oP = new THREE.Object3D(), cP = new THREE.Color();
/* k: 0 cerrada · hasta .24 giran los engranajes y se recogen los cerrojos · después, la hoja */
function animaPuerta(k) {
  if (!PB.p) return; const b = suavP(k / .24), a = suavP((k - .22) / .78); PB.k = k; PB.corona.rotation.z = b * 2.1; PB.volante.rotation.z = b * 7.4; for (const m of PB.pinones) m.rotation.z = -b * 2.1 * 4.82 + m.userData.a;
  for (let i = 0; i < 12; i++) { const an = Math.PI / 12 + i * Math.PI / 6, bi = suavP(k / .24 * 2.2 - i * .1), r = 1.52 - bi * .3; oP.position.set(Math.cos(an) * r, Math.sin(an) * r, .075); oP.rotation.set(0, 0, an); oP.updateMatrix(); PB.cerrojos.setMatrixAt(i, oP.matrix); } PB.cerrojos.instanceMatrix.needsUpdate = true;
  PB.eje.rotation.y = -a * 1.92; PB.rodillo.rotation.x = a * 46; const o = Math.sin(clamp((k - .2) / .8, 0, 1) * Math.PI) * .85 + (k > .6 ? .12 : 0); PB.hazM.opacity = o * .3; PB.haz.visible = o > .01;
  if (PB.brasa.visible) { PB.calor = Math.max(0, PB.calor - .004); PB.brasa.material.color.copy(cP.setRGB(3.2 * PB.calor, .9 * PB.calor * PB.calor, .1 * PB.calor * PB.calor)); }
}
// cada fotograma, después de que el bucle del banco haya movido p.k a su aire
function muevePuerta(dt) {
  const p = PB.p; if (!p) return; const k0 = PB.k; let k = PB.manda !== null ? PB.manda : p.abierta ? Math.min(1, k0 + dt / 4.2) : 0; if (PB.manda === null && k0 < .22 && k >= .22) Snd.metro('puertas'); if (k0 < 1 && k >= 1) Snd.crash(.5); if (k > .22 && k < .98 && k !== k0 && (PB.giro += dt) > .2) { PB.giro = 0; Snd.metro('rueda', .5); }
  if (PB.manda === null && k > .22 && k < .9 && k !== k0 && P.inside && P.z > -85.6 && Math.hypot(P.x - OX_B - 2.98, P.z + 85.3) < 3.9) P.z += dt * 3.2;      // la hoja aparta a quien esté en su camino
  p.k = k; if (k !== k0 || PB.brasa.visible && PB.calor > 0) animaPuerta(k);
}
function reponPuerta() { PB.manda = null; if (PB.brasa) PB.brasa.visible = false; if (PB.p) { PB.p.k = 0; animaPuerta(0); } }

export { PB, animaPuerta, engrane, muevePuerta, obraPuerta, reponPuerta };
