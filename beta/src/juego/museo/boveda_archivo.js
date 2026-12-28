/* Bóveda Cero: el archivo. Compacto sobre raíles, cintas con su etiqueta, carruseles de carpetas, mesa de escuchas,
   magnetófonos de bobina, trituradora, horno de destrucción y el archivador corredero que tapa el túnel. */
import { canvasTex, gfx, lin, seeded } from '../../motor/gfx.js';
import { animaD, loteD, partesD } from './mat_d.js';
import { atlasRotulosD, giraD, rotuloD } from './boveda_rotulos.js';
import { tuboGasD } from './boveda_techos.js';

const CARPETAS_D = ['#c9a86a', '#b8975c', '#8d3b32', '#3d5a4c', '#3a4f74', '#d6c8a4', '#6b5844', '#a8743c'];

// como K.g pero sin crear geometría: con miles de carpetas y cajas se nota al entrar
const gD = (K, x, y, z, w, h, d, a, col, k = 'liso') => { loteD(K, x, z).caja(k, x, y + h / 2, z, w, h, d, col, a); };
// hilera de carpetas sobre una balda, mirando a «a», a lo largo de su ancho
function carpetasD(K, x, y, z, a, ancho, r, hondo = .24) {
  const p = giraD(x, z, a); let u = -ancho / 2 + .02;
  while (u < ancho / 2 - .06) {
    const g = (gfx.low ? .19 : .055) + r() * .07, h = .26 + r() * .08, c = CARPETAS_D[r() * 8 | 0];
    if (r() < .07) { u += g * 2; continue; }
    const [px, pz] = p(u + g / 2, 0); gD(K, px, y, pz, g - .006, h, hondo, a, c);
    if (!gfx.low && r() < .3) { const [ex, ez] = p(u + g / 2, hondo / 2 + .003); gD(K, ex, y + h * .55, ez, g * .65, .08, .004, a, '#efe8d6'); }
    u += g;
  }
}
function compactoD(K) {
  const r = seeded(201), z = -26.15, xs = [7.45, 8.4, 9.35, 11.45, 12.4, 13.35, 14.3], letras = [12, 13, 14, 15, 16, 12, 13];
  for (const rz of [-26.65, -25.65]) { K.c(10.9, .0, rz, 7.9, .025, .07, '#5a6066', false, 'metal'); K.c(10.9, .025, rz, 7.9, .012, .025, '#c4cacf', false, 'metal'); }
  xs.forEach((x, i) => {
    const abierto = i === 2 ? 1 : i === 3 ? -1 : 0;
    K.c(x, .06, z, .9, .12, 1.34, '#2f353a', false, 'metal'); K.c(x, 2.5, z, .9, .07, 1.34, '#6d757b', false, 'metal');
    K.c(x, .18, -25.5, .9, 2.32, .05, '#8f9a92', false, 'metal'); K.c(x, .18, -26.8, .9, 2.32, .05, '#8f9a92', false, 'metal');
    for (const d of [-.43, .43]) for (const zz of [-25.52, -26.78]) K.c(x + d, .18, zz, .04, 2.32, .04, '#4c5459', false, 'metal');
    for (let n = 0; n < 5; n++) K.c(x, .18 + n * .46, z, .84, .025, 1.3, '#5c656b', false, 'metal');
    if (abierto) { for (let n = 0; n < 5; n++) carpetasD(K, x + abierto * .28, .2 + n * .46, z, abierto * Math.PI / 2, 1.22, r, .26); }
    else K.c(x, .2, z, .8, 2.28, 1.24, '#3c4348', false, 'metal');
    // frente: chapa con tirador, ficha de índice y volante
    K.c(x, .3, -25.462, .72, 2.05, .014, '#a7b1a6', false, 'metal');
    rotuloD(K, letras[i], x, 2.02, -25.447, .46, .12);
    if (i === 0) rotuloD(K, 17, x + .02, 1.72, -25.447, .66, .17);
    K.geo(x, -25.42, new THREE.TorusGeometry(.19, .018, gfx.low ? 3 : 4, gfx.low ? 10 : 18).translate(0, 1.18, 0), '#1c2024', 'metal');
    for (let k = 0; k < 3; k++) K.geo(x, -25.425, new THREE.BoxGeometry(.37, .02, .02).rotateZ(k * Math.PI / 3).translate(0, 1.18, 0), '#c4cacf', 'metal');
    K.geo(x, -25.41, new THREE.CylinderGeometry(.045, .05, .08, 12).rotateX(Math.PI / 2).translate(0, 1.18, 0), '#b8934a', 'metal');
    K.geo(x, -25.375, new THREE.CylinderGeometry(.018, .018, .09, 8).rotateX(Math.PI / 2).translate(.19, 1.18, 0), '#15171a', 'metal');
  });
  K.solido(8.4, z, 2.9, 1.4, 2.6); K.solido(12.9, z, 3.8, 1.4, 2.6);
  // una carpeta caída en el hueco
  K.g(10.35, .002, -25.7, .26, .02, .34, .5, '#8d3b32', 'liso'); for (let i = 0; i < 6; i++) K.g(10.2 + r() * .5, .004 + i * .001, -25.9 + r() * .5, .21, .002, .29, r() * 3, '#e8e2d0', 'liso');
}
// bobina plana de cinta, mirando a «a»
function bobinaD(K, x, y, z, a, R) {
  const s = Math.sin(a), k = Math.cos(a);
  for (const [r0, d, c] of [[R, 0, '#b9c0c5'], [R * .78, .012, '#3a2418'], [R * .3, .018, '#d9dde0'], [R * .09, .024, '#22262a']].slice(0, gfx.low ? 2 : 3)) K.geo(x + s * d, z + k * d, new THREE.CylinderGeometry(r0, r0, .02, gfx.low ? 6 : r0 < R * .5 ? 6 : 9).rotateX(Math.PI / 2).rotateY(a).translate(0, y, 0), c, 'metal');
  if (!gfx.low) for (let i = 0; i < 3; i++) K.geo(x + s * .03, z + k * .03, new THREE.BoxGeometry(R * .2, R * .85, .004).translate(0, R * .5, 0).rotateZ(i * 2.094 + x * 9).rotateY(a).translate(0, y, 0), '#4a5056', 'liso');
}
function estanteCintasD(K, x, z, a, ancho, semilla) {
  const r = seeded(semilla), p = giraD(x, z, a);
  for (const u of [-ancho / 2, 0, ancho / 2]) for (const v of [-.19, .19]) { const [px, pz] = p(u, v); K.g(px, 0, pz, .045, 2.55, .045, a, '#3d454b', 'metal'); }
  for (let n = 0; n < 5; n++) {
    const y = .1 + n * .5, [px, pz] = p(0, 0);
    K.g(px, y, pz, ancho, .03, .42, a, '#69727a', 'metal');
    for (const lado of [-1, 1]) {
      let u = lado * ancho / 4 - ancho / 4 + .08; const fin = u + ancho / 2 - .16;
      if ((n + lado + semilla) % 4 === 0) { for (; u < fin - .2; u += .4) { const [bx, bz] = p(u + .12, .02); bobinaD(K, bx, y + .2, bz, a, .165); } continue; }
      while (u < fin - .08) {
        const g = .065 + r() * .045 + (gfx.low ? .2 : 0), c = ['#8a6a44', '#73583a', '#9c7a4c', '#4e5a66', '#6e2f2c'][r() * (n < 2 ? 3 : 5) | 0];
        if (r() < .08) { u += .12; continue; }
        const [bx, bz] = p(u + g / 2, 0); gD(K, bx, y + .03, bz, g - .008, .3, .31, a, c);
        const [ex, ez] = p(u + g / 2, .158); gD(K, ex, y + .09, ez, g * .66, .17, .004, a, r() < .12 ? '#c0392b' : '#e9e2cc');
        u += g;
      }
      const [lx, lz] = p(lado * ancho / 4, .214); rotuloD(K, (n * 2 + (lado > 0 ? 1 : 0) + semilla) % 12, lx, y + .012, lz, .46, .085, a);
    }
  }
  const s = Math.sin(a), k = Math.cos(a); K.solido(x, z, Math.abs(k) * ancho + Math.abs(s) * .46, Math.abs(s) * ancho + Math.abs(k) * .46, 2.55);
}
// los carretes que giran de todos los magnetófonos van en una sola malla
function magnetofonoD(K, G, x, y, z, a, escala) {
  const p = giraD(x, z, a), s = Math.sin(a), k = Math.cos(a), W = .62 * escala, H = .52 * escala;
  K.g(x, y, z, W, H, .2, a, '#59626a', 'metal'); const [fx, fz] = p(0, .104); K.g(fx, y + .015, fz, W - .04, H - .03, .008, a, '#b9bfc3', 'metal');
  for (let i = 0; i < 5; i++) { const [bx, bz] = p(-.14 * escala + i * .07 * escala, .115); K.g(bx, y + .05, bz, .045 * escala, .03, .02, a, i === 4 ? '#b3261e' : '#1c1f23', 'liso'); }
  for (const u of [-.1, .1]) { const [vx, vz] = p(u * escala, .11); K.luz(vx, y + .12 * escala, vz, Math.abs(k) * .09 * escala + .006, .045 * escala, Math.abs(s) * .09 * escala + .006, '#ffd48a'); }
  const [cx, cz] = p(0, .116); K.g(cx, y + .19 * escala, cz, .13 * escala, .05, .03, a, '#22262a', 'metal');
  const R = .14 * escala, yc = y + H * .68;
  [-.155, .155].forEach((u, i) => {
    const [rx, rz] = p(u * escala, .122), de = G.L.cuenta('metal'), pon = (r, d, h, col, ox = 0, oy = 0) => G.L.cil('metal', rx + ox * k + s * d, yc + oy, rz - ox * s + k * d, r, r, h, col, 20, Math.abs(s) > .5 ? 'x' : 'z');
    pon(R, 0, .008, '#cfd5d9'); pon(R * .72, .006, .012, '#38221a'); pon(R, .014, .006, i ? '#b9c0c5' : '#c2a060');
    for (let j = 0; j < 3; j++) { const b = j * 2.094; pon(R * .24, .019, .006, '#2a2f34', Math.cos(b) * R * .55, Math.sin(b) * R * .55); }
    pon(R * .14, .022, .024, '#15171a');
    G.ejes.push({ de, a: G.L.cuenta('metal'), c: new THREE.Vector3(rx, yc, rz), n: new THREE.Vector3(s, 0, k) });
  });
  const [ax, az] = p(-.155 * escala, .135), [bx, bz] = p(.155 * escala, .135), [mx, mz] = p(0, .135);
  G.L.tubo('metal', [[ax, y + H * .42, az], [mx - .04 * k, y + H * .34, mz + .04 * s], [mx + .04 * k, y + H * .34, mz - .04 * s], [bx, y + H * .42, bz]], .004, '#2b1a12', 8);
}
function carretesD(K, G) {
  const malla = G.L.mete(new THREE.Group(), K.OB.mats).metal, mueve = partesD(malla), m = new THREE.Matrix4(), g = new THREE.Matrix4(), q = new THREE.Matrix4(); let ang = 0;
  animaD(malla, (t, dt) => { ang -= dt * 1.6; for (const e of G.ejes) mueve(e.de, e.a, m.makeTranslation(e.c.x, e.c.y, e.c.z).multiply(g.makeRotationAxis(e.n, ang)).multiply(q.makeTranslation(-e.c.x, -e.c.y, -e.c.z))); });
  K.suelto(13, -15.6, malla);
}
function mesaEscuchasD(K, G, x) {
  const z = -15.72;
  K.c(x, .72, z, 3.2, .06, .92, '#7a4d2e', false, 'mu_nogal'); K.c(x, .78, z - .02, 2.9, .006, .72, '#24402f', false, 'liso');
  for (const d of [-1.45, 1.45]) K.c(x + d, 0, z, .12, .72, .8, '#4a5258', false, 'metal');
  K.c(x - 1.1, .28, z, .6, .44, .74, '#5a3a24', false, 'mu_nogal'); for (let i = 0; i < 3; i++) K.c(x - 1.1, .34 + i * .12, z - .38, .2, .02, .02, '#c8a24a', false, 'metal');
  K.solido(x, z, 3.2, .95, .8);
  magnetofonoD(K, G, x - .95, .78, -15.5, Math.PI, 1); magnetofonoD(K, G, x + .95, .78, -15.5, Math.PI, 1);
  // pupitre de líneas: clavijas, pilotos y cables
  K.geo(x, -15.5, new THREE.BoxGeometry(.9, .34, .16).rotateX(.25).translate(0, .95, 0), '#3b444b', 'metal');
  for (let i = 0; i < 9; i++) for (let j = 0; j < 2; j++) { K.luz(x - .36 + i * .09, .93 + j * .1, -15.6 + j * .025, .022, .022, .012, (i * 7 + j * 3) % 5 ? '#3a2a14' : j ? '#ff4030' : '#ffc24a'); K.c(x - .36 + i * .09, .86 + j * .1, -15.6 + j * .025, .03, .03, .02, '#c4cacf', false, 'metal'); }
  const L = loteD(K, x, z);
  for (const [a, b, c] of [[-.3, .2, '#8d1f22'], [.02, -.4, '#1c1f23'], [.3, .5, '#1d4e89']]) L.tubo('liso', [[x + a, .93, -15.62], [x + a * .5 + b * .3, .8, -15.95], [x + b, .8, -16.05], [x + b * 1.3, .79, -15.8]], .009, c, 14);
  // dos cascos, libreta, lápiz, cenicero y vaso
  for (const [hx, giro] of [[x - .42, .5], [x + .5, -.3]]) { L.toro('liso', hx, .83, -15.98, .1, .014, '#15171a', null, Math.PI); for (const d of [-.1, .1]) { L.cil('liso', hx + d, .815, -15.98, .058, .058, .055, '#22262a', 14, 'x'); L.cil('metal', hx + d * 1.32, .815, -15.98, .03, .03, .012, '#c4cacf', 10, 'x'); } L.tubo('liso', [[hx + .1, .8, -15.98], [hx + .18, .79, -15.85 + giro * .1], [hx + .05, .79, -15.7]], .006, '#15171a', 8); }
  K.g(x + .02, .786, -16.0, .24, .012, .31, .18, '#efe8d2', 'liso'); K.g(x + .17, .8, -16.02, .012, .012, .18, .7, '#d9a21f', 'liso');
  K.cil(x - 1.32, .78, -15.9, .07, .06, .03, '#6e7880', 12, 'metal'); K.cil(x + 1.36, .78, -15.95, .035, .03, .1, '#c9d6d8', 10, 'metal');
  // flexo verde
  K.cil(x + .22, .78, -15.55, .09, .09, .025, '#b8934a', 14, 'metal'); K.cil(x + .22, .8, -15.55, .012, .012, .34, '#b8934a', 8, 'metal');
  K.geo(x + .22, -15.66, new THREE.CylinderGeometry(.07, .07, .34, 14, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).translate(0, 1.14, 0), '#1f6b45', 'metal'); K.luz(x + .22, 1.128, -15.66, .3, .008, .1, '#ffe8b0');
  // silla giratoria vuelta a medias
  K.cil(x + .1, .0, -16.5, .24, .05, .08, '#22262a', 8, 'metal'); K.cil(x + .1, .08, -16.5, .035, .035, .38, '#8a9298', 8, 'metal'); K.g(x + .1, .46, -16.5, .46, .08, .46, .4, '#5a2a22', 'liso'); K.g(x + .02, .7, -16.7, .44, .42, .07, .4, '#5a2a22', 'liso');
  // mapa de la ciudad con chinchetas e hilos, y el aviso encendido
  const mapa = K.tex('md_mapa', 512, 256, (g, w, h) => {
    const r = seeded(91); g.fillStyle = '#cfc4a4'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(90,80,60,.5)'; g.lineWidth = 2; for (let i = 0; i < 40; i++) { g.beginPath(); const x = r() * w, y = r() * h; g.moveTo(x, y); g.lineTo(x + (r() - .5) * 220, y + (r() - .5) * 120); g.stroke(); }
    g.fillStyle = 'rgba(80,120,80,.4)'; g.fillRect(300, 80, 80, 100); g.strokeStyle = '#5a7f9a'; g.lineWidth = 9; g.beginPath(); g.moveTo(20, 230); g.bezierCurveTo(160, 160, 120, 90, 60, 0); g.stroke();
    const P_ = Array.from({ length: 16 }, () => [30 + r() * 450, 25 + r() * 205]); g.strokeStyle = '#a3211c'; g.lineWidth = 1.6; for (let i = 1; i < 16; i++) { g.beginPath(); g.moveTo(...P_[0]); g.lineTo(...P_[i]); g.stroke(); }
    for (const [x, y] of P_) { g.fillStyle = '#a3211c'; g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); g.fillStyle = '#efe8d2'; g.fillRect(x + 6, y - 14, 34, 12); g.fillStyle = '#222'; g.fillRect(x + 9, y - 10, 24, 2); }
    g.fillStyle = '#2a2318'; g.font = '700 20px "Courier New"'; g.fillText('LÍNEAS PINCHADAS · 214', 12, 24);
  });
  K.c(x, 1.34, -15.165, 2.3, 1.2, .025, '#3a2a18', false, 'mu_nogal'); K.lamina(x, 1.94, -15.185, 2.2, 1.1, Math.PI, mapa);
  rotuloD(K, 20, x - 1.55, 1.5, -15.16, .6, .15, Math.PI); rotuloD(K, 21, x, 2.78, -15.16, 1.1, .26, Math.PI);
}
function magnetoArmarioD(K, G, x) {
  K.c(x, 0, -15.46, .82, 1.62, .55, '#4b545b', true, 'metal'); K.c(x, .12, -15.74, .7, .62, .012, '#2c3238', false, 'metal');
  for (let i = 0; i < 6; i++) K.c(x, .2 + i * .08, -15.75, .5, .025, .008, '#15181b', false, 'liso');
  magnetofonoD(K, G, x, .82, -15.66, Math.PI, 1.3);
}
// lomosArchivo numerados de los archivadores: dieciséis en una sola lámina
let lomosArchivo = null;
function lomosD() {
  if (lomosArchivo) return lomosArchivo;
  const t = canvasTex(1024, 256, g => { for (let i = 0; i < 16; i++) {
    g.save(); g.translate(i * 64, 0); g.fillStyle = '#e9e3d0'; g.fillRect(0, 0, 64, 256); g.strokeStyle = '#2b2a26'; g.lineWidth = 4; g.strokeRect(5, 5, 54, 246);
    g.fillStyle = '#8d1f22'; g.fillRect(8, 14, 48, 18); g.fillStyle = '#22211e'; g.textAlign = 'center'; g.font = '700 26px "Courier New", monospace'; g.fillText('C-0', 32, 68); g.font = '800 44px "Courier New", monospace'; g.fillText(String(i + 1).padStart(2, '0'), 32, 116);
    g.beginPath(); g.arc(32, 208, 15, 0, 7); g.stroke(); for (let k = 0; k < 3; k++) g.fillRect(14, 134 + k * 14, 36, 4); g.restore();
  } });
  return (lomosArchivo = new THREE.MeshLambertMaterial({ map: t, vertexColors: true }));
}
function carruselD(K, x, z, R, semilla) {
  const g = new THREE.Group(), L = loteD(null); g.position.set(x, 0, z); K.OB.mats.md_lomos = lomosD();
  K.cil(x, 0, z, R * .55, R * .6, .1, '#2f353a', 20, 'metal'); K.cil(x, .1, z, .05, .05, 2.0, '#c4cacf', 10, 'metal');
  const paso = gfx.low ? .25 : .145, M = Math.floor(6.283 * (R - .04) / paso);
  for (let n = 0; n < 4; n++) {
    const y = .26 + n * .46;
    L.cil('metal', 0, y, 0, R, R, .028, '#69727a', 28).toro('metal', 0, y + .03, 0, R, .012, '#c4cacf', 'y', Math.PI * 2, 24);
    for (let i = 0; i < M; i++) {
      const a = i / M * 6.283, q = R - .17, k = (n * M + i + semilla) % 16, lomo = new THREE.PlaneGeometry(Math.min(.14, paso - .04), .29), u = lomo.attributes.uv;
      L.caja('metal', Math.sin(a) * q, y + .18, Math.cos(a) * q, paso - .021, .32, .26, '#56656e', a);
      for (let j = 0; j < u.count; j++) u.setX(j, (k + u.getX(j)) / 16);
      lomo.translate(0, y + .185, q + .132).rotateY(a); L.add('md_lomos', lomo);
    }
  }
  L.cil('metal', 0, 2.14, 0, .28, .06, .1, '#b8934a', 16);
  const ms = L.mete(g, K.OB.mats); animaD(ms.md_lomos, (t, dt) => { g.rotation.y += dt * .07; });
  K.suelto(x, z, g); K.solido(x, z, R * 1.9, R * 1.9, 2.1);
}
function destruccionD(K, focos) {
  // horno: cuerpo de chapa con puerta de mirilla, chimenea, reloj y carro de expedientes
  const x = 19.0, z = -25.5, o = -1;   // mira al oeste
  K.c(x, 0, z, 1.3, .16, 1.6, '#2b2f33', false, 'metal'); K.c(x, .16, z, 1.2, 1.5, 1.5, '#5b5048', true, 'metal'); K.c(x, 1.66, z, 1.3, .1, 1.6, '#3a3f44', false, 'metal');
  for (const y of [.4, 1.42]) K.c(x - .61, y, z, .02, .07, 1.5, '#2b2f33', false, 'metal');
  for (let i = 0; i < 9; i++) for (const y of [.43, 1.45]) K.c(x - .625, y, z - .68 + i * .17, .015, .03, .03, '#c4cacf', false, 'metal');
  const boca = x - .63; K.geo(x, z, new THREE.TorusGeometry(.3, .06, 8, 24).rotateY(Math.PI / 2).translate(boca - x, .9, 0), '#33383d', 'metal');
  K.geo(x, z, new THREE.CircleGeometry(.25, 24).rotateY(-Math.PI / 2).translate(boca - x - .005, .9, 0), '#ff7a1c', 'luz');
  for (let i = 0; i < 9; i++) K.geo(x, z, new THREE.ConeGeometry(.05 + (i % 3) * .015, .12 + (i % 4) * .06, 6).scale(.15, 1, 1).translate(boca - x - .02, .76 + (i % 4) * .035, -.18 + i * .045), i % 2 ? '#ffd45a' : '#ffa62a', 'luz');
  for (let i = -2; i <= 2; i++) K.c(boca - .045, .65, z + i * .1, .02, .5, .022, '#1b1e21', false, 'metal');
  K.c(boca - .05, .86, z + .39, .05, .08, .16, '#8d1f22', false, 'metal'); K.c(boca - .03, .28, z, .08, .1, .9, '#1b1e21', false, 'metal'); K.luz(boca - .075, .31, z, .005, .03, .8, '#ff5a16');
  K.cil(x + .15, 1.76, z, .24, .24, 2.74, '#6e757b', 16, 'metal'); for (const y of [2.3, 3.2, 4.1]) K.cil(x + .15, y, z, .27, .27, .07, '#4c5459', 16, 'metal');
  K.geo(x, z + .5, new THREE.CylinderGeometry(.11, .11, .05, 20).rotateZ(Math.PI / 2).translate(boca - x - .02, 1.3, 0), '#c8a24a', 'metal');
  K.geo(x, z + .5, new THREE.CircleGeometry(.09, 20).rotateY(-Math.PI / 2).translate(boca - x - .048, 1.3, 0), '#f2ede0', 'liso');
  K.g(boca - .055, 1.32, z + .5, .004, .012, .09, .6, '#b3261e', 'liso');
  rotuloD(K, 18, boca - .012, 1.98, z, .9, .23, o * Math.PI / 2); rotuloD(K, 28, boca - .02, .52, z - .42, .42, .11, o * Math.PI / 2);
  focos.push({ x: 17.8, y: .9, z, c: '#ff7a2a', i: 4, al: 4.5 });
  // carro de rejilla lleno de carpetas
  const cz = -24.25; K.c(17.7, .3, cz - .05, .7, .04, .5, '#8a9298', false, 'metal');
  for (const dx of [-.33, .33]) for (const dz of [-.3, .2]) { K.c(17.7 + dx, .06, cz + dz, .025, .72, .025, '#8a9298', false, 'metal'); K.cil(17.7 + dx, 0, cz + dz, .045, .045, .06, '#15171a', 8, 'metal'); }
  for (let i = 0; i < 16; i++) K.g(17.55 + (i % 3) * .13, .34 + (i / 3 | 0) * .06, cz - .08 + (i % 2) * .04, .2, .055, .29, (i * 1.7) % .7 - .35, CARPETAS_D[(i * 5) % 8], 'liso');
  rotuloD(K, 22, 17.7, .62, cz + .235, .42, .11);
  // trituradora de rodillos con tolva y sacos de tiras
  const tz = -23.1; K.c(19.1, 0, tz, .95, .9, 1.0, '#70786f', true, 'metal'); K.c(19.1, .9, tz, 1.0, .05, 1.06, '#3a3f44', false, 'metal');
  for (const [dx, dz, w, d] of [[-.45, 0, .05, 1.0], [.45, 0, .05, 1.0], [0, -.5, .95, .05], [0, .5, .95, .05]]) K.c(19.1 + dx, .95, tz + dz, w, .32, d, '#8c948a', false, 'metal');
  for (const dx of [-.14, .14]) { K.geo(19.1 + dx, tz, new THREE.CylinderGeometry(.12, .12, .86, 12).rotateX(Math.PI / 2).translate(0, .99, 0), '#22262a', 'metal'); for (let i = 0; i < 11; i++) K.geo(19.1 + dx, tz - .4 + i * .08, new THREE.CylinderGeometry(.145, .145, .025, 9).rotateX(Math.PI / 2).translate(0, .99, 0), '#b9c0c5', 'metal'); }
  K.g(19.0, 1.14, tz + .1, .3, .01, .22, .5, '#e8e2d0', 'liso');
  K.c(18.6, .45, tz, .04, .3, .5, '#2b2f33', false, 'metal'); K.luz(18.615, .78, tz + .3, .008, .05, .05, '#5fe08a'); K.luz(18.615, .78, tz + .18, .008, .05, .05, '#ff3a30');
  rotuloD(K, 19, 18.61, .62, tz - .15, .6, .15, -Math.PI / 2);
  const r = seeded(232);
  for (const [sx, sz, e] of [[18.2, -22.55, 1], [18.9, -22.2, .85]]) { K.bola(sx, .3 * e, sz, .3 * e, .34 * e, .3 * e, '#b9c4c8', 8, 'liso'); K.cil(sx, .56 * e, sz, .11 * e, .06, .12, '#9aa6aa', 8, 'liso'); K.solido(sx, sz, .55, .55, .7); }
  for (let i = 0; i < (gfx.low ? 60 : 170); i++) { const a = r() * 6.28, q = r() * r() * 1.3; gD(K, 18.45 + Math.cos(a) * q * .8, .003 + r() * .012, -22.85 + Math.sin(a) * q * .6, .008, .003, .06 + r() * .14, r() * 6.28, '#ddd8c8'); }
}
// el archivador corredero del muro Este: tapa la boca del túnel y se aparta cuando está excavado
function correderaD(K, TM) {
  const g = new THREE.Group(), L = loteD(null); g.position.set(19.6, 0, -21);
  L.caja('metal', 0, 1.25, 0, .46, 2.46, 2.34, '#4e575e');
  for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) {
    const y = .34 + i * .46, z = -.855 + j * .57;
    L.caja('metal', -.24, y, z, .02, .42, .53, (i + j) % 7 === 3 ? '#8a948b' : '#99a39a').caja('metal', -.262, y + .08, z, .02, .035, .2, '#c8a24a').caja('liso', -.256, y - .07, z, .012, .09, .24, '#e9e2cc');
  }
  for (const z of [-.95, 0, .95]) L.cil('metal', 0, .05, z, .06, .06, .42, '#22262a', 10, 'x');
  L.caja('metal', -.26, 2.42, 0, .04, .09, 2.34, '#2f353a');
  L.mete(g, K.OB.mats); K.suelto(19.2, -21, g); TM.archivador = g;
  K.c(19.68, 0, -19.75, .07, .025, 4.9, '#8a9298', false, 'metal');
}
function amueblaArchivoD(K, focos, TM) {
  atlasRotulosD(K);
  compactoD(K);
  estanteCintasD(K, 8.55, -15.42, Math.PI, 3.4, 3);
  estanteCintasD(K, 17.25, -15.42, Math.PI, 3.6, 5);
  estanteCintasD(K, 6.42, -23.75, Math.PI / 2, 2.0, 7);
  const G = { L: loteD(null), ejes: [] };
  mesaEscuchasD(K, G, 12.85);
  magnetoArmarioD(K, G, 10.75); magnetoArmarioD(K, G, 14.95); carretesD(K, G);
  carruselD(K, 7.35, -21.7, .72, 41);
  carruselD(K, 18.85, -16.6, .62, 43);
  rotuloD(K, 29, 6.17, 2.0, -21.7, 1.0, .26, Math.PI / 2); rotuloD(K, 31, 6.17, 2.3, -15.9, 1.0, .25, Math.PI / 2);
  rotuloD(K, 30, 6.17, 2.0, -16.15, .6, .15, Math.PI / 2);
  destruccionD(K, focos);
  correderaD(K, TM);
  // pilastras, zócalo de acero y boquillas de halón con su tubería
  for (const [x, z, w, d] of [[11.05, -26.8, .5, .14], [15.7, -26.8, .6, .2], [6.22, -20.0 - 6.6, .14, .5], [19.8, -24.0, .14, .5], [19.8, -18.0 + 1.4, .14, .5], [11.0, -15.2, .1, .1]]) K.c(x, 0, z, w, 4.5, d, '#6a6864', false, 'md_hormigon');
  tuboGasD(K, 13, -26.8, 13, -15.2, 3.82, 4.5);
  for (const x of [9.0, 17.0]) tuboGasD(K, x, -25.2, x, -16.8, 3.82, 4.5);
  for (const z of [-25.0, -17.0]) tuboGasD(K, 9.0, z, 17.0, z, 3.88, 4.5);
  for (const x of [9.0, 13.0, 17.0]) for (const z of [-25.0, -17.0]) { K.cil(x, 3.66, z, .022, .022, .2, '#8a9298', 8, 'metal'); K.cil(x, 3.6, z, .085, .04, .06, '#c4cacf', 10, 'metal'); }
  const gas = new THREE.Mesh(new THREE.BoxGeometry(13.6, 3.6, 11.6), new THREE.MeshBasicMaterial({ color: lin('#88cc22'), transparent: true, opacity: 0, depthWrite: false, side: THREE.BackSide }));
  gas.position.set(13, 2.0, -21); gas.visible = false; K.suelto(13, -21, gas); TM.gasMalla = gas;
}

export { amueblaArchivoD, carpetasD };
