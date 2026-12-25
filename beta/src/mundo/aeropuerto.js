/* Aeropuerto de Villaviento: pista, calles de rodaje, plataforma con pasarelas, terminal por la que se anda, torre y aparcamiento.
   Todo en coordenadas del mundo, sobre el terreno llano del oeste. */
import { scene } from '../motor/escena.js';

const PISTA = { x0: -1700, x1: -780, z: -430, w: 44 }, TERMINAL = { x0: -1560, x1: -900, z0: -188, z1: -148, alto: 15 };
const EMBARQUES = Array.from({ length: 10 }, (_, k) => -1520 + 66 * k);      // dónde para cada avión
// los reactores aparcados: puerta, pintura (el morro mira a la terminal)
const REACTORES = [[0, '#f4f4f2'], [2, '#dfe8f2'], [3, '#f4f4f2'], [5, '#f2e7d8'], [7, '#f4f4f2'], [9, '#dfe8f2']].map(([k, c]) => ['reactor', EMBARQUES[k], -235, 0, c])
  .concat([['reactor', -1250, -375, Math.PI / 2, '#f4f4f2']], [['taxi', -1240, -141.5], ['taxi', -1232, -141.5], ['sedan', -1180, -86], ['sedan', -1160, -86], ['dehesa', -1140, -110], ['furgo', -1080, -110], ['deportivo', -1040, -86]].map(([t, x, z]) => [t, x, z, z > -130 || z < -135 ? Math.PI / 2 : 0, ['#c2352f', '#2b5fa8', '#d9d9d4', '#2f7d5a'][Math.abs(x | 0) % 4]]));

function construyeAeropuerto(b, h) {
  const { asphalt, marks, props, leaves } = b, T = TERMINAL;
  const bloque = (x0, x1, y0, y1, z0, z1, c, solido) => { props.box((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0, c); if (solido) h.addSolid(x0, x1, z0, z1, y1); };
  const raya = (x0, x1, z0, z1, c = '#e6e4dd', y = .034) => marks.floor(x0, x1, z0, z1, y, 1, c);
  /* ---- pista, rodadura y plataforma ---- */
  asphalt.floor(PISTA.x0, PISTA.x1, PISTA.z - PISTA.w / 2, PISTA.z + PISTA.w / 2, .022, 14, '#6f7077');
  for (const s of [-1, 1]) raya(PISTA.x0 + 6, PISTA.x1 - 6, PISTA.z + s * 19.6 - .35, PISTA.z + s * 19.6 + .35);
  for (let x = PISTA.x0 + 74; x < PISTA.x1 - 80; x += 34) raya(x, x + 18, PISTA.z - .45, PISTA.z + .45);
  for (const [x, s] of [[PISTA.x0 + 10, 1], [PISTA.x1 - 10, -1]]) { for (let k = -6; k <= 6; k++) if (k) raya(Math.min(x, x + s * 22), Math.max(x, x + s * 22), PISTA.z + k * 2.6 - .6, PISTA.z + k * 2.6 + .6); for (const l of [-6, 6]) raya(Math.min(x + s * 90, x + s * 118), Math.max(x + s * 90, x + s * 118), PISTA.z + l - 2, PISTA.z + l + 2); }
  for (let x = PISTA.x0; x <= PISTA.x1; x += 20) for (const s of [-1, 1]) props.box(x, .16, PISTA.z + s * 23, .34, .32, .34, '#ffd98a');
  asphalt.floor(PISTA.x0 + 20, PISTA.x1, -386, -364, .02, 14, '#82838a'); for (const x of [PISTA.x0 + 40, -1240, PISTA.x1 - 30]) { asphalt.floor(x - 11, x + 11, -409, -385, .021, 14, '#82838a'); raya(x - .3, x + .3, -426, -375, '#e3b83a'); }
  raya(PISTA.x0 + 40, PISTA.x1 - 30, -375.3, -374.7, '#e3b83a');
  asphalt.floor(-1610, -860, -365, T.z0, .018, 12, '#b4b2aa');
  /* ---- puertas de embarque: línea de rodaje, pasarela y equipos ---- */
  EMBARQUES.forEach((x, k) => {
    raya(x - .25, x + .25, -374, -218, '#e3b83a'); raya(x - 4, x + 4, -214.3, -213.7, '#e3b83a');
    // pasarela: rotonda, túnel con ventanas y boca junto a la puerta delantera
    const a = [x + 9.5, T.z0 - .5], f = [x + 4.6, -222], L = Math.hypot(f[0] - a[0], f[1] - a[1]), m = new THREE.Matrix4().makeRotationY(Math.atan2(f[0] - a[0], f[1] - a[1])).setPosition((a[0] + f[0]) / 2, 0, (a[1] + f[1]) / 2);
    const caja = (lx, y, lz, w, alto, d, c) => { const g = new THREE.BoxGeometry(w, alto, d); g.translate(lx, y, lz); props.add(g, c, m); };
    caja(0, 4.35, 0, 2.5, .2, L, '#8e959d'); caja(0, 6.95, 0, 2.6, .2, L, '#e6e8ea'); for (const s of [-1, 1]) { caja(s * 1.2, 4.9, 0, .1, .9, L, '#c9ced4'); caja(s * 1.2, 5.95, 0, .06, 1.2, L, '#27394a'); for (let z = -L / 2; z <= L / 2; z += 2.4) caja(s * 1.24, 5.65, z, .1, 2.5, .16, '#c9ced4'); }
    props.cyl(a[0], 5.6, a[1], 1.9, 1.9, 2.9, '#d5d9dd', 14); props.cyl(a[0], 2.1, a[1], .5, .5, 4.2, '#7c838b', 10); h.addSolid(a[0] - .5, a[0] + .5, a[1] - .5, a[1] + .5, 4.2);
    props.box(f[0], 5.65, f[1], 3, 2.9, 1.6, '#4a5058'); for (const s of [-1, 1]) { props.cyl(x + 6.4 + s * 1.1, 2.1, -215, .22, .22, 4.2, '#9aa0a6', 8); props.box(x + 6.4 + s * 1.1, .35, -215, .7, .7, 1.1, '#1b1c1f'); }
    h.addSign('PUERTA ' + (k + 1), '#ffd166', x + 12, 8.4, T.z0 - .3, 6, Math.PI);
    // carretillas de equipaje y conos
    for (let j = 0; j < 3; j++) { props.box(x - 16, .75, -206 - j * 3, 2, 1, 2.4, ['#5c7ea8', '#9aa0a6', '#c2a45c'][j]); props.box(x - 16, .2, -206 - j * 3, 1.6, .25, 2.2, '#1b1c1f'); } h.addSolid(x - 17, x - 15, -213.2, -204.8, 1.3);
    for (const [cx, cz] of [[-19, -240], [19, -240], [-5, -209]]) props.cyl(x + cx, .35, cz, .28, .03, .7, '#ff7a1a', 8);
  });
  /* ---- terminal: cubierta en alas sobre soportes en uve, fachadas de vidrio con puertas ---- */
  const suelo = (x0, x1, z0, z1, c) => marks.floor(x0, x1, z0, z1, .03, 1, c);
  suelo(T.x0, T.x1, T.z0, T.z1, '#d9d4cb'); for (let x = T.x0 + 8; x < T.x1; x += 8) suelo(x - .06, x + .06, T.z0, T.z1, '#b9b3a8'); suelo(T.x0, T.x1, -169, -167, '#c98a78');
  const COLORES = ['#e8735a', '#efa06a', '#f2c66d', '#8fc3a9', '#5fa8b5', '#6b84b8'];
  const teja = (a, c, color) => { const v = [[a[0], a[1], T.z0 - 5], [a[0], a[1], T.z1 + 7], [c[0], c[1], T.z1 + 7], [c[0], c[1], T.z0 - 5]], uv = [[0, 0], [1, 0], [1, 1], [0, 1]]; leaves.quad(...v, uv, color); leaves.quad(...v.slice().reverse().map(q => [q[0], q[1] + .45, q[2]]), uv, '#e4e6e8'); };
  for (let x = T.x0, k = 0; x < T.x1 - 1; x += 44, k++) {
    const c = COLORES[Math.min(COLORES.length - 1, (k * COLORES.length / 15) | 0)];
    teja([x, T.alto + 3], [x + 22, T.alto - 1], c); teja([x + 22, T.alto - 1], [x + 44, T.alto + 3], c);
    for (const z of [T.z0 + 6, T.z1 - 6]) { for (const s of [-1, 1]) { const g = new THREE.CylinderGeometry(.34, .24, T.alto - 1.2, 10); g.rotateZ(-s * .3); g.translate(x + 22 + s * 2.1, (T.alto - 1.2) / 2, z); props.add(g, c); } h.addSolid(x + 21.2, x + 22.8, z - .5, z + .5, 3); }
  }
  // fachadas: paños entre puertas
  for (const [z, puertas] of [[T.z1, Array.from({ length: 15 }, (_, k) => T.x0 + 22 + 44 * k)], [T.z0, EMBARQUES.map(x => x + 17)]]) {
    let x = T.x0; for (const q of [...puertas, T.x1 + 5]) { const fin = Math.min(T.x1, q - 4); if (fin > x) { bloque(x, fin, 0, .5, z - .2, z + .2, '#8d949c'); h.addSolid(x, fin, z - .25, z + .25, 4); for (let m = x; m <= fin; m += 5.5) props.box(m, T.alto / 2, z, .18, T.alto, .28, '#7c838b'); for (const y of [4.6, 9.6]) props.box((x + fin) / 2, y, z, fin - x, .14, .2, '#7c838b'); } x = q + 4; }
    for (const q of puertas) if (q + 4 < T.x1) { for (const s of [-1, 1]) props.box(q + s * 4, 2.2, z, .3, 4.4, .5, '#2a2d5c'); props.box(q, 4.55, z, 8.3, .3, .5, '#2a2d5c'); }
  }
  for (const x of [T.x0, T.x1]) bloque(x - .6, x + .6, 0, T.alto + 3, T.z0, T.z1, '#cfc6b6', true);
  h.addSign('AEROPUERTO DE VILLAVIENTO', '#ffd166', -1230, T.alto + 5.6, T.z1 + 7.2, 56);
  h.addSign('SALIDAS  ·  LLEGADAS', '#7fd7e0', -1230, 7.4, T.z1 + .5, 20);
  // dentro: facturación con cintas, asientos, café, paneles de vuelos
  for (let x = T.x0 + 40, k = 0; x < T.x1 - 30; x += 88, k++) {
    for (let j = 0; j < 5; j++) { const mx = x + j * 4.4; bloque(mx, mx + 2.8, 0, 1.15, -163.5, -162, '#2a2d5c', true); props.box(mx + 1.4, 1.22, -162.75, 2.9, .1, 1.6, '#e9ebee'); props.box(mx + 1.4, 1.55, -163.1, .7, .45, .08, '#10151d'); props.box(mx + 3.4, .22, -163, .9, .44, 3.4, '#3a3d42'); }
    bloque(x - .4, x + 21, 0, 3.6, -166.2, -165.6, '#d8d2c6', true); h.addSign('FACTURACIÓN ' + 'ABCDEFGH'[k], '#ffd166', x + 10, 3, -161.6, 9);
    for (let f = 0; f < 3; f++) { const az = -179 + f * 3.2; for (let j = 0; j < 8; j++) { const ax = x + 36 + j * 1.05; props.box(ax, .48, az, .9, .12, .8, '#2f6f8a'); props.box(ax, .92, az - .42, .9, .8, .12, '#2f6f8a'); } props.box(x + 39.7, .25, az, 8.6, .12, .2, '#8d949c'); h.addSolid(x + 35.5, x + 44, az - .55, az + .45, .9); }
    h.addSign(['SALIDAS 12:40 LA ISLA · EMBARCANDO', 'SALIDAS 13:05 VALENCIA · EN HORA', 'SALIDAS 13:20 BILBAO · RETRASADO', 'LLEGADAS 13:30 SEVILLA · EN HORA'][k % 4], '#7dff9a', x + 40, 7, -170, 15);
    if (k % 2) { bloque(x + 52, x + 62, 0, 1.2, -158, -156.6, '#8a4b32', true); props.box(x + 57, 1.28, -157.3, 10.4, .1, 1.8, '#e9d9c0'); h.addSign('CAFÉ DE VIAJE', '#ff8fa3', x + 57, 3.4, -156.8, 7); for (let j = 0; j < 4; j++) { props.cyl(x + 53 + j * 2.6, .75, -154.4, .5, .5, .08, '#d9d4cb', 12); props.cyl(x + 53 + j * 2.6, .37, -154.4, .07, .07, .74, '#7c838b', 8); } }
  }
  /* ---- torre de control ---- */
  const tx = -860, tz = -300; props.cyl(tx, 22, tz, 4.6, 2.8, 44, '#e6e1d6', 20); props.cyl(tx, 45, tz, 2.8, 7, 2.4, '#c9ced4', 20); props.cyl(tx, 48.2, tz, 6.6, 7.6, 4, '#1f3446', 20); props.cyl(tx, 50.6, tz, 8.2, 8, .9, '#e0397e', 20); props.cyl(tx, 55, tz, .16, .08, 8, '#8d949c', 6); props.ball(tx, 59.2, tz, .35, .35, .35, '#ff3b30', 8); h.addSolid(tx - 4.6, tx + 4.6, tz - 4.6, tz + 4.6, 44);
  /* ---- llegada: acera, calzada, aparcamiento y el camino hasta el puente ---- */
  asphalt.floor(T.x0, -756, -144, -128, .019, 12, '#77787f'); for (let x = T.x0 + 6; x < -780; x += 12) raya(x, x + 6, -136.2, -135.8);
  asphalt.floor(-768, -754, -144, 172, .021, 12, '#77787f'); asphalt.floor(-756, -744, 158, 172, .023, 12, '#77787f'); for (let z = -124; z < 156; z += 12) raya(-761.2, -760.8, z, z + 6);
  asphalt.floor(-1220, -1000, -124, -72, .019, 12, '#8a8b91'); for (let x = -1216; x <= -1004; x += 4) for (const [z0, z1] of [[-90, -82], [-114, -106]]) raya(x - .08, x + .08, z0, z1);
  for (let x = -1480; x < -900; x += 90) { props.cyl(x, 4, -126, .12, .09, 8, '#5f666e', 8); props.box(x, 8, -126, 1.6, .18, .5, '#fff4d8'); h.addSolid(x - .2, x + .2, -126.2, -125.8, 8); }
  // valla del recinto aéreo
  for (const [x0, x1, z] of [[PISTA.x0 - 12, -1610, T.z1], [-840, -772, T.z1]]) { for (let x = x0; x <= x1; x += 4) props.box(x, 1.2, z, .14, 2.4, .14, '#8d949c'); for (const y of [.8, 1.6, 2.3]) props.box((x0 + x1) / 2, y, z, x1 - x0, .06, .06, '#8d949c'); h.addSolid(x0, x1, z - .2, z + .2, 2.4); }
  // el vidrio: una sola lámina casi transparente por fachada
  const vidrio = new THREE.MeshBasicMaterial({ color: 0x9fd4e8, transparent: true, opacity: .14, depthWrite: false, side: THREE.DoubleSide });
  for (const z of [T.z0, T.z1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(T.x1 - T.x0, T.alto - 4.6), vidrio); m.position.set((T.x0 + T.x1) / 2, 4.6 + (T.alto - 4.6) / 2, z); scene.add(m); }
}

export { REACTORES, construyeAeropuerto };
