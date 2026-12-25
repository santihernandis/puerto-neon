/* Cisnes de la laguna: nadan despacio, meten la cabeza en el agua y bufan si alguien se acerca. */
import { escucha } from '../nucleo/eventos.js';
import { P } from '../nucleo/estado.js';
import { scene } from '../motor/escena.js';
import { Batch, M, Q, gfx, std } from '../motor/gfx.js';
import { LAGUNA } from '../mundo/palacio.js';
import { bubble } from '../personajes/gestos.js';
const CISNES = [];
function cuerpo(col) {
  const b = new Batch(); b.ball(0, .2, 0, .3, .26, .56, col, 12).ball(0, .32, -.52, .13, .12, .26, col, 8); for (const s of [-1, 1]) { const g = new THREE.SphereGeometry(1, gfx.low ? 6 : 10, gfx.low ? 4 : 7); g.scale(.13, .24, .5); g.rotateX(-.28); g.rotateZ(s * -.25); g.translate(s * .22, .37, -.12); b.add(g, col); } return b.geo();
}
function cuello(col, pico) {      // la base del cuello es el origen: así puede inclinarse entero
  const b = new Batch(), n = gfx.low ? 5 : 10, C = new THREE.CatmullRomCurve3([[0, 0, 0], [0, .2, .17], [0, .45, .13], [0, .68, .06], [0, .85, .13], [0, .86, .24]].map(p => new THREE.Vector3(...p))); b.add(new THREE.TubeGeometry(C, n, .068, gfx.low ? 5 : 8, false), col);
  b.ball(0, .87, .28, .085, .085, .13, col, 8).ball(0, .82, .46, .04, .032, .12, pico, 6).ball(0, .885, .38, .036, .036, .045, '#17130f', 5); return b.geo();
}
function montaCisnes() {
  const m = M(std({ vertexColors: true, roughness: .7 }, .8)); for (let i = 0; i < (gfx.low ? 2 : 4); i++) { const negro = i === 2, col = negro ? '#2a2830' : '#dcd9cf', g = new THREE.Group(), c = new THREE.Mesh(cuerpo(col), m), k = new THREE.Mesh(cuello(col, negro ? '#c8352c' : '#e07a22'), m); k.position.set(0, .24, .4); c.castShadow = k.castShadow = true; g.add(c, k); g.scale.setScalar(1.15 - i * .06); scene.add(g); CISNES.push({ alto: 1.5, g, k, i, w: i * 1.57 + .3, x: 0, z: 0, v: 1, bufa: 0, mesh: g }); }
}
const rutaCisne = (c, w) => { const f = .5 + .09 * Math.sin(w * 3 + c.i * 2); return [LAGUNA.x + Math.cos(w) * LAGUNA.a * f, LAGUNA.z + Math.sin(w) * LAGUNA.b * f * 1.05]; };
let antes = 0;
escucha('montar', montaCisnes);
escucha('luces', (cam, t, dentro) => {
  const dt = Math.min(.1, Math.max(0, t - antes)), lejos = dentro || Math.hypot(cam.position.x - LAGUNA.x, cam.position.z - LAGUNA.z) > Math.min(Q().far, 130); antes = t;
  for (const c of CISNES) {
    c.g.visible = !lejos; if (lejos) continue; const susto = !P.inside && Math.hypot(P.x - c.x, P.z - c.z) < 5; c.v += ((susto ? 4.5 : 1) - c.v) * Math.min(1, dt * 2); c.w += dt * .045 * c.v;
    const p = rutaCisne(c, c.w), q = rutaCisne(c, c.w + .03); c.x = p[0]; c.z = p[1]; c.g.position.set(p[0], LAGUNA.y - .06 + Math.sin(t * 1.4 + c.i) * .015, p[1]); c.g.rotation.y = Math.atan2(q[0] - p[0], q[1] - p[1]);
    const come = Math.max(0, Math.sin(t * .23 + c.i * 1.9) - .72) / .28; c.k.rotation.x = susto ? .35 : Math.min(1, come * 1.8) * 1.75 + Math.sin(t * 1.1 + c.i) * .04; c.k.rotation.y = susto ? 0 : Math.sin(t * .31 + c.i * 2) * .3;
    if (susto && t > c.bufa) { c.bufa = t + 11; bubble(c, '¡Fsssss!', 'enfado'); }
  }
});
