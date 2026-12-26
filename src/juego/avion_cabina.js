/* Interior del reactor de pasajeros: cabina de mando, cocina delantera, veinte filas y cocina de cola. El morro mira a -z. */
import { Batch, M, canvasTex, gfx, std } from '../motor/gfx.js';
const OX_AV = 6000, LARGO_AV = 30, FILA0 = -7.2, PASO_FILA = .94, FILAS = 18, ALTO_AV = 2.3;
// sección de la cabina, de la moqueta al techo: media anchura y altura
const SECCION = [[1.74, 0], [1.9, .55], [1.92, 1.1], [1.8, 1.6], [1.5, 1.98], [.95, 2.2], [0, 2.26]];
const asientosAv = () => { const l = []; for (let f = 0; f < FILAS; f++) for (const x of [-1.32, -.76, .76, 1.32]) l.push({ x, z: FILA0 + f * PASO_FILA, n: (f + 1) + 'ABCD'[[-1.32, -.76, .76, 1.32].indexOf(x)] }); return l; };

function mandos() {      // pantallas de vuelo: horizonte, mapa y motores
  return canvasTex(512, 128, (g, w, h) => {
    g.fillStyle = '#0a0d12'; g.fillRect(0, 0, w, h); const p = i => 8 + i * 126;
    for (const i of [0, 3]) { g.fillStyle = '#2f7fc4'; g.fillRect(p(i), 8, 118, 56); g.fillStyle = '#8a5a2c'; g.fillRect(p(i), 64, 118, 56); g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); for (let k = -2; k < 3; k++) { g.moveTo(p(i) + 40, 64 + k * 16); g.lineTo(p(i) + 78, 64 + k * 16); } g.stroke(); g.fillStyle = '#ffd166'; g.fillRect(p(i) + 24, 62, 26, 4); g.fillRect(p(i) + 68, 62, 26, 4); }
    g.strokeStyle = '#3ee6a0'; g.lineWidth = 2; for (const r of [20, 40, 58]) { g.beginPath(); g.arc(p(1) + 59, 118, r * 1.6, Math.PI, 0); g.stroke(); } g.strokeStyle = '#ff4fa3'; g.beginPath(); g.moveTo(p(1) + 59, 118); g.lineTo(p(1) + 70, 60); g.lineTo(p(1) + 96, 20); g.stroke();
    for (let k = 0; k < 2; k++) { g.strokeStyle = '#dfe8f0'; g.beginPath(); g.arc(p(2) + 32 + k * 54, 40, 20, Math.PI * .8, Math.PI * 2.1); g.stroke(); g.fillStyle = '#3ee6a0'; g.fillRect(p(2) + 14 + k * 54, 78, 36, 8); g.fillRect(p(2) + 14 + k * 54, 96, 26, 8); }
  });
}
function levantaAvion(scene) {
  const g = new THREE.Group(); g.position.set(OX_AV, 0, 0); g.visible = false; scene.add(g);
  const B = new Batch(), L = new Batch(), V = new Batch(), low = gfx.low, d = LARGO_AV / 2, uv = [[0, 0], [1, 0], [1, 1], [0, 1]], boxes = [], focos = [];
  const estorba = (x0, x1, z0, z1, h) => boxes.push({ x0: OX_AV + x0, x1: OX_AV + x1, z0, z1, h });
  /* casco, con el morro que se cierra */
  const morro = z => z < -12 ? 1 - ((-12 - z) / 3) ** 2 * .34 : 1, cortes = [-15, -14.2, -13.2, -12, -11.4]; for (let z = -11.4; z < 15; z += 2.2) cortes.push(Math.min(15, z + 2.2));
  for (let i = 0; i + 1 < cortes.length; i++) { const z0 = cortes[i], z1 = cortes[i + 1], a = morro(z0), b = morro(z1); for (const s of [-1, 1]) for (let k = 0; k + 1 < SECCION.length; k++) { const [x, y] = SECCION[k], [X, Y] = SECCION[k + 1], q = [[s * x * a, y, z0], [s * x * b, y, z1], [s * X * b, Y, z1], [s * X * a, Y, z0]]; if (z1 <= -13.1 && (k === 2 || k === 3)) continue; B.quad(...(s > 0 ? q : [q[1], q[0], q[3], q[2]]), uv, k === 0 ? '#b9bfc8' : z1 <= -11.4 ? '#8d949e' : '#eceef0'); } }
  B.quad([-1.8, 0, d], [1.8, 0, d], [1.8, 0, -d], [-1.8, 0, -d], uv, '#2b3350'); B.quad([-.44, .006, 11], [.44, .006, 11], [.44, .006, -8.4], [-.44, .006, -8.4], uv, '#3b4670'); B.quad([-1.9, 0, d], [1.9, 0, d], [1.9, 2.3, d], [-1.9, 2.3, d], uv, '#dfe2e6'); B.quad([1.3, 0, -d], [-1.3, 0, -d], [-1.3, 1.1, -d], [1.3, 1.1, -d], uv, '#5a616b');
  /* mamparos: cabina de mando y separación de las cocinas */
  const mampara = (z, hueco) => { for (const s of [-1, 1]) { B.box(s * (hueco + 1.9) / 2, 1.13, z, 1.9 - hueco, 2.26, .08, '#d9dce1'); estorba(s < 0 ? -1.95 : hueco, s < 0 ? -hueco : 1.95, z - .05, z + .05, 2.3); } B.box(0, 2.13, z, hueco * 2, .28, .08, '#d9dce1'); };
  mampara(-11.5, .44); for (const s of [-1, 1]) { B.box(s * 1.24, 1.13, -8.3, 1.32, 2.26, .06, '#cfd4db'); B.box(s * 1.24, 1.5, -8.265, .9, .5, .01, '#e0397e'); estorba(s < 0 ? -1.95 : .58, s < 0 ? -.58 : 1.95, -8.34, -8.26, 2.3); }
  /* cocinas y aseos */
  const cocina = (x0, x1, z0, z1, mira) => { const x = (x0 + x1) / 2, z = (z0 + z1) / 2, w = x1 - x0, D = z1 - z0; B.box(x, .52, z, w, 1.04, D, '#aeb5bd').box(x, 1.07, z, w + .04, .05, D + .04, '#4a5058').box(x, 1.85, z, w, .66, D, '#c3c8ce'); const c = mira === 'x' ? -Math.sign(x) : 0, f = mira === 'x' ? 0 : Math.sign(mira); for (let k = 0; k < 3; k++) for (const [y, h] of [[.5, .86], [1.85, .56]]) { const q = (k - 1) * (mira === 'x' ? D : w) / 3; mira === 'x' ? B.box(x + c * (w / 2 + .008), y, z + q, .012, h, D / 3 - .05, '#d5d9de').box(x + c * (w / 2 + .025), y + h * .3, z + q, .02, .04, .16, '#5a616b') : B.box(x + q, y, z + f * (D / 2 + .008), w / 3 - .05, h, .012, '#d5d9de').box(x + q, y + h * .3, z + f * (D / 2 + .025), .16, .04, .02, '#5a616b'); } B.cyl(x, 1.2, z, .07, .09, .24, '#3a3d42', 10); estorba(x0, x1, z0, z1, 2.3); };
  cocina(.75, 1.9, -11.2, -9.4, 'x'); cocina(-1.8, 1.8, 14.1, 14.9, -1); for (const s of [-1, 1]) { B.box(s * 1.25, 1.13, 11.5, 1.3, 2.26, 1.3, '#d3d7dc').box(s * .592, 1, 11.5, .012, 1.9, .62, '#eceef0').box(s * .58, 1, 11.72, .02, .05, .1, '#5a616b'); L.box(s * .585, 2.06, 11.5, .012, .1, .3, '#7dff9a'); estorba(s < 0 ? -1.95 : .6, s < 0 ? -.6 : 1.95, 10.85, 12.15, 2.3); }
  /* puertas: la de la pasarela, a babor; la de cola lleva escalera */
  for (const [x, z] of [[-1, -10], [1, 13.1], [-1, 13.1]]) { B.box(x * 1.86, 1, z, .07, 1.95, .95, '#d9dce1').box(x * 1.81, 1.05, z, .05, .12, .6, '#c2453a').box(x * 1.8, .3, z, .16, .4, .8, '#c3c8ce'); V.box(x * 1.815, 1.5, z, .02, .26, .2, '#ffffff'); L.box(x * 1.76, 2.06, z, .03, .13, .44, '#7dff9a'); }
  /* filas de asientos */
  for (const a of asientosAv()) { const c = a.z < FILA0 + 2 ? '#7a2f4f' : '#2f4a80', s = Math.sign(a.x); B.box(a.x, .42, a.z, .48, .13, .5, c).box(a.x, .85, a.z + .27, .47, .8, .13, c).box(a.x, 1.24, a.z + .25, .34, .2, .15, '#dfe2e6').box(a.x, .19, a.z + .05, .07, .36, .36, '#5a616b'); if (!low) { B.box(a.x, .78, a.z + .345, .4, .27, .02, '#b9bfc8').box(a.x, .5, a.z + .345, .36, .2, .03, '#1f3158').box(a.x - s * .26, .64, a.z, .05, .05, .42, '#3a3d42'); L.box(a.x, 1.02, a.z + .345, .24, .14, .012, ['#2f7fc4', '#1b2436', '#3f7a5a', '#1b2436', '#8a5a2c'][Math.abs(Math.round(a.x * 7 + a.z * 5)) % 5]); } }
  for (const s of [-1, 1]) estorba(s < 0 ? -1.95 : .5, s < 0 ? -.5 : 1.95, FILA0 - .3, FILA0 + (FILAS - 1) * PASO_FILA + .4, 1.3);
  /* maleteros, luces de lectura y ventanillas */
  const z0 = FILA0 - .8, z1 = FILA0 + FILAS * PASO_FILA - .2, zm = (z0 + z1) / 2, l = z1 - z0; for (const s of [-1, 1]) { B.box(s * 1.36, 1.86, zm, .7, .36, l, '#f4f5f6').box(s * 1.36, 1.66, zm, .62, .05, l, '#c9ced4'); L.box(s * .99, 2.06, zm, .05, .04, l, '#fff1da').box(s * .62, .012, zm, .03, .012, l, '#8fd3ff'); for (let k = 0; k < 9; k++) B.box(s * 1.005, 1.86, z0 + (k + 1) * l / 10, .012, .33, .02, '#9aa1aa'); }
  for (let f = 0; f < FILAS; f++) for (const s of [-1, 1]) { const z = FILA0 + f * PASO_FILA - .12; B.box(s * 1.875, 1.14, z, .05, .46, .34, '#d3d7dc'); V.box(s * 1.85, 1.14, z, .03, .36, .24, '#ffffff'); if (f % 3 === 1) B.box(s * 1.835, 1.24, z, .03, .17, .26, '#e6e8ea'); }
  /* cabina de mando */
  B.box(0, .62, -14.2, 2.5, .62, .9, '#3a3f47').box(0, 1.02, -14.35, 2.3, .3, .5, '#23272d').box(0, .45, -13.2, .42, .62, 1.3, '#3a3f47').box(0, 2.12, -13.2, 1, .1, 1.3, '#3a3f47'); estorba(-1.4, 1.4, -15, -13.95, 1.2); estorba(-.24, .24, -13.9, -12.6, .8);
  for (const s of [-1, 1]) { B.box(s * .66, .45, -12.75, .52, .14, .5, '#23272d').box(s * .66, .92, -12.45, .5, .86, .13, '#23272d').box(s * .66, .2, -12.75, .3, .4, .3, '#5a616b').box(s * .66, .82, -13.62, .05, .3, .05, '#17191c').box(s * .66, .98, -13.6, .34, .05, .05, '#17191c').box(s * .16, .95, -13.4, .06, .28, .05, '#dfe2e6'); estorba(s * .66 - .27, s * .66 + .27, -13, -12.38, 1.35); for (let k = 0; k < 12; k++) L.box((k % 6 - 2.5) * .15, 2.065, -13.6 + (k / 6 | 0) * .3 + (s + 1) * .3, .05, .012, .05, ['#ffb84a', '#3ee6a0', '#8fd3ff', '#ff5964'][(k * 5 + s + 1) % 4]); }
  const pant = new THREE.Mesh(new THREE.PlaneGeometry(2.1, .3), new THREE.MeshBasicMaterial({ map: mandos(), toneMapped: false })); pant.position.set(0, 1.02, -14.09); g.add(pant);
  for (const x of [-1.05, -.35, .35, 1.05]) B.box(x, 1.55, -14.95 + Math.abs(x) * .12, .07, .95, .07, '#6b727b'); B.box(0, 1.98, -14.9, 2.2, .1, .12, '#6b727b');
  /* lo que se ve por fuera */
  const cielo = new THREE.MeshBasicMaterial({ color: '#cfe6f5', toneMapped: false }), telon = new THREE.Mesh(new THREE.PlaneGeometry(9, 5), cielo); telon.position.set(0, 1.9, -17.2); g.add(telon); const suelo = new THREE.Mesh(new THREE.PlaneGeometry(9, 1.6), new THREE.MeshBasicMaterial({ color: '#59605f', toneMapped: false })); suelo.position.set(0, .3, -17.1); g.add(suelo);
  /* la puerta de la cabina, que se abre */
  const hoja = new THREE.Group(), b = new Batch(); b.box(.42, 1, 0, .84, 1.98, .06, '#aeb5bd').box(.42, 1.5, .04, .1, .1, .02, '#17191c').box(.74, 1, .05, .05, .14, .04, '#5a616b').box(.42, 1.75, .035, .5, .12, .01, '#c2453a'); hoja.position.set(-.42, 0, -11.5); hoja.add(b.mesh(M(std({ vertexColors: true, roughness: .5 }, .6)), true)); g.add(hoja);
  g.add(B.mesh(M(std({ vertexColors: true, roughness: .62 }, .5)), true), L.mesh(new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }), false), V.mesh(cielo, false));
  focos.push({ x: 0, y: 2.1, z: -10, c: '#fff1da', i: 5 }, { x: 0, y: 2.1, z: 13, c: '#fff1da', i: 5 }, { x: 0, y: 1.9, z: -13, c: '#bfe0ff', i: 2.4 }); for (let k = 0; k < 6; k++) focos.push({ x: 0, y: 2.1, z: FILA0 + k * 3.2, c: '#ffeccf', i: 4.4 });
  return { g, boxes, focos, hoja, cielo, suelo };
}

export { ALTO_AV, LARGO_AV, OX_AV, asientosAv, levantaAvion };
