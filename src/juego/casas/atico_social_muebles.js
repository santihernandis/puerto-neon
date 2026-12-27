/* Ático, mitad social: paleta, marco girado para colocar piezas, muebles que se repiten y las escenas de luz. */
import { canvasTex, gfx, seeded } from '../../motor/gfx.js';
import { enciendeGrupo } from './plano.js';
const AS_C = { nogal: '#4a3022', nogal2: '#6b4630', marmol: '#1c1d20', veta: '#8f8a80', laton: '#b9924c', cuero: '#5a3324', crema: '#e4dccd', piedra: '#77767a', negro: '#141416', acero: '#b9c0c4' };
const asEst = C => C.as || (C.as = { modo: '', tick: [], fiesta: null, tv: false, fuego: false, brasa: false });
// cada cosa que se mueve: f(dt, t)
const asAnima = (C, f) => { asEst(C).tick.push(f); };
// caja redondeada (cojines, sofás, encimeras): base en y = 0, centrada en planta
function asPastilla(w, h, d, r = .06) {
  const b = Math.min(r, h * .45, w * .45, d * .45), a = w / 2 - b, c = d / 2 - b, q = Math.min(b, a, c), s = new THREE.Shape();
  s.moveTo(-a + q, -c); s.lineTo(a - q, -c); s.quadraticCurveTo(a, -c, a, -c + q); s.lineTo(a, c - q); s.quadraticCurveTo(a, c, a - q, c); s.lineTo(-a + q, c); s.quadraticCurveTo(-a, c, -a, c - q); s.lineTo(-a, -c + q); s.quadraticCurveTo(-a, -c, -a + q, -c);
  const g = new THREE.ExtrudeGeometry(s, { depth: h - 2 * b, bevelThickness: b, bevelSize: b, bevelSegments: gfx.low ? 1 : 2, curveSegments: gfx.low ? 2 : 3 }); g.rotateX(-Math.PI / 2); g.translate(0, b, 0); return g;
}
// marco local: u a la derecha y v hacia donde mira la pieza, girado «a»
function asMarco(K, x, z, a = 0) {
  const s = Math.sin(a), k = Math.cos(a), W = (u, v) => [x + u * k + v * s, z - u * s + v * k], sala = K.sala(x, z).id;
  const pon = (u, y, v, q, col, m, g = 0) => { const [X, Z] = W(u, v); q.rotateY(a + g); q.translate(X, y, Z); K.OB.lote(sala, m || 'liso').add(q, col); };
  const F = {
    W, x, z, a, sala,
    c(u, y, v, w, h, d, col, m, g) { const q = new THREE.BoxGeometry(w, h, d); q.translate(0, h / 2, 0); pon(u, y, v, q, col, m, g); },
    p(u, y, v, w, h, d, col, r, m, g) { pon(u, y, v, asPastilla(w, h, d, r), col, m, g); },
    // inclinada «i» radianes hacia atrás sobre su base
    inc(u, y, v, w, h, d, i, col, r, m) { const q = asPastilla(w, h, d, r || .05); q.rotateX(-i); pon(u, y, v, q, col, m); },
    cil(u, y, v, r0, r1, h, col, m, n) { const q = new THREE.CylinderGeometry(r1, r0, h, gfx.low ? Math.min(8, n || 10) : n || 12); q.translate(0, h / 2, 0); pon(u, y, v, q, col, m); },
    bola(u, y, v, rx, ry, rz, col, m, n) { const e = gfx.low ? 6 : n || 9, q = new THREE.SphereGeometry(1, e, Math.max(4, e * .7 | 0)); q.scale(rx, ry, rz); pon(u, y, v, q, col, m); },
    geo(u, y, v, q, col, m) { pon(u, y, v, q, col, m); },
    torno(u, y, v, perf, col, m, n) { pon(u, y, v, new THREE.LatheGeometry(perf.map(p => new THREE.Vector2(p[0], p[1])), gfx.low ? 8 : n || 14), col, m); },
    toro(u, y, v, R, r, col, m, vertical) { const q = new THREE.TorusGeometry(R, r, gfx.low ? 4 : 6, gfx.low ? 14 : 28); if (!vertical) q.rotateX(Math.PI / 2); pon(u, y, v, q, col, m); },
    foco(u, y, v, c, i, o) { const [X, Z] = W(u, v); K.foco(X, y, Z, c, i, o); },
    solido(u, v, w, d, h) { const [X, Z] = W(u, v), g = Math.abs(s) > .5; K.solido(X, Z, g ? d : w, g ? w : d, h); },
  };
  return F;
}
// disco blando para motas y burbujas
function asRedondo() { return asRedondo.t || (asRedondo.t = canvasTex(32, 32, g => { const d = g.createRadialGradient(16, 16, 2, 16, 16, 16); d.addColorStop(0, '#fff'); d.addColorStop(.6, 'rgba(255,255,255,.85)'); d.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = d; g.fillRect(0, 0, 32, 32); })); }
/* ---------- piezas que se repiten ---------- */
// silla de nogal y cuero; mira hacia «a»
function asSilla(K, x, z, a, col = AS_C.cuero) {
  const F = asMarco(K, x, z, a); for (const i of [-1, 1]) for (const j of [-1, 1]) F.cil(i * .19, 0, j * .18, .018, .026, .43, AS_C.nogal);
  F.p(0, .41, 0, .48, .08, .46, col, .03); F.inc(0, .47, -.2, .46, .42, .06, .12, col, .025); for (const i of [-1, 1]) F.c(i * .2, .43, -.215, .03, .2, .03, AS_C.laton, 'metal');
}
// taburete alto de latón; asiento a .75
function asTaburete(K, x, z) { const F = asMarco(K, x, z); F.cil(0, 0, 0, .2, .18, .03, AS_C.laton, 'metal', 16); F.cil(0, .03, 0, .028, .028, .66, AS_C.laton, 'metal'); F.toro(0, .3, 0, .14, .012, AS_C.laton, 'metal'); F.p(0, .68, 0, .38, .09, .38, AS_C.cuero, .04); }
// maceta grande con olivo: ramas y racimos de hojas menudas
function asOlivo(K, x, z, h = 2) {
  const F = asMarco(K, x, z), r = seeded((x * 91 + z * 57 + 999) | 0); F.torno(0, 0, 0, [[0, 0], [.24, 0], [.34, .55], [.36, .6], [.3, .6], [0, .56]], '#8d877c'); F.cil(0, .55, 0, .055, .032, h * .5, '#6d5a44', 'liso', 7);
  const hoja = new THREE.OctahedronGeometry(1, 0).scale(.085, .012, .032), N = gfx.low ? 7 : 13, palo = (ax, ay, az, bx_, by, bz) => { const d = new THREE.Vector3(bx_ - ax, by - ay, bz - az), q = new THREE.CylinderGeometry(.008, .016, d.length(), 5); q.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()))); F.geo(0, 0, 0, q.translate((ax + bx_) / 2, (ay + by) / 2, (az + bz) / 2), '#6d5a44'); };
  for (let i = 0; i < N; i++) {
    const a = i * 2.4, k = i === 0 ? 0 : .12 + r() * .17, cx = Math.sin(a) * k * h, cz = Math.cos(a) * k * h, cy = .6 + h * (.55 + r() * .33); palo(0, .55 + h * (.3 + r() * .2), 0, cx, cy, cz);
    for (let j = 0; j < (gfx.low ? 14 : 26); j++) { const q = hoja.clone(); q.rotateZ((r() - .5) * 1.9); q.rotateX((r() - .5) * 1.4); q.rotateY(r() * 6.3); q.translate(cx + (r() - .5) * .36, cy + (r() - .5) * .28, cz + (r() - .5) * .36); F.geo(0, 0, 0, q, ['#4e6a49', '#627d57', '#7b9270', '#93a583'][(j + i) % 4]); }
  }
  F.solido(0, 0, .6, .6, h * .9);
}
// copa o vaso en una encimera
function asCopa(F, u, y, v, liq = '#c9713a') { F.cil(u, y, v, .03, .03, .004, '#dfe8ea', 'brillo', 8); F.cil(u, y, v, .004, .004, .07, '#dfe8ea', 'brillo', 5); F.cil(u, y + .07, v, .012, .042, .05, liq, 'brillo', 9); F.cil(u, y + .12, v, .042, .046, .03, '#dfeef0', 'vidrio', 9); }
function asBotella(F, u, y, v, col, k = 1) { F.cil(u, y, v, .038 * k, .038 * k, .2 * k, col, 'brillo', 8); F.cil(u, y + .2 * k, v, .036 * k, .012, .05, col, 'brillo', 8); F.cil(u, y + .25 * k, v, .012, .012, .07, col, 'brillo', 6); F.cil(u, y + .32 * k, v, .015, .015, .025, AS_C.laton, 'metal', 6); F.c(u, y + .06, v + .036 * k, .045, .075, .006, '#e9dfc4'); }
// lámpara colgante de latón con bombilla del grupo «g»
function asColgante(K, x, z, y, g, fuerza = 3.5, al = 5) {
  const F = asMarco(K, x, z); F.cil(0, y + .2, 0, .006, .006, 4.2 - y - .2, AS_C.negro, 'liso', 5); F.cil(0, y, 0, .2, .05, .2, AS_C.laton, 'metal', 16); F.cil(0, y - .01, 0, .14, .14, .012, '#ffe3b0', 'as_l' + g, 14); if (fuerza) F.foco(0, y - .05, 0, '#ffd59a', fuerza, { al, g: 'as' + g });
}
/* ---------- escenas de luz (las llama también el panel de la casa) ----------
   G: focos del techo · A: lámparas y foseados · T: terraza · F: fiesta */
const AS_ESCENAS = { dia: { asG: 1, asA: 1, asT: 0, asF: 0 }, noche: { asG: 0, asA: 1, asT: 1, asF: 0 }, fiesta: { asG: 0, asA: 0, asT: 1, asF: 1 }, cine: { asG: 0, asA: 0, asT: 0, asF: 0 } };
function asAmbiente(C, modo) {
  const e = AS_ESCENAS[modo] || AS_ESCENAS.noche; asEst(C).modo = modo;
  for (const g in e) if (!C.apagadas[g] !== !!e[g]) enciendeGrupo(C, g, !!e[g]);
}

export { AS_C, asAmbiente, asAnima, asBotella, asColgante, asCopa, asEst, asMarco, asOlivo, asRedondo, asSilla, asTaburete };
