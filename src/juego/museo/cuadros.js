/* Cuadros históricos del Museo del Prado (25 obras PD-Art): marcos 3D modelados,
   cartelas en atlas único 5x5, tríptico 3D articulado de El Bosco y carga/descarga WebP. */
import { CUADROS_M } from '../../contenido/museo.js';
import { canvasTex, gfx, lin } from '../../motor/gfx.js';

const loader = new THREE.TextureLoader();
const LIENZOS = []; // { def, mesh, mat, grupo, alas, abierto, ang, angObj, tex, cargando }

function creaCartelas(K) {
  K.hojas('cartelas_m', 5, 5, 256, 128, (g, i, w, h) => {
    const c = CUADROS_M[i];
    g.fillStyle = '#f2ece0'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#9a8458'; g.lineWidth = 4; g.strokeRect(4, 4, w - 8, h - 8);
    if (!c) return;
    g.fillStyle = '#241e18'; g.textAlign = 'left'; g.textBaseline = 'top';
    g.font = '700 18px Georgia, serif'; g.fillText(c.titulo, 14, 14, w - 28);
    g.fillStyle = '#6c2b24'; g.font = '600 15px Georgia, serif'; g.fillText(`${c.autor} (${c.anio})`, 14, 44, w - 28);
    g.fillStyle = '#4f463c'; g.font = '13px system-ui, sans-serif'; g.fillText(c.cartela, 14, 72, w - 28);
    g.fillStyle = '#8b7752'; g.font = 'italic 12px Georgia, serif'; g.fillText(c.triptico ? 'Tríptico móvil · [E]' : 'Audioguía · [E]', 14, 98, w - 28);
  });
}

// Dorso en grisalla de las alas del tríptico de El Bosco (La Creación del Mundo)
function texGrisallaBosco(lado) {
  return canvasTex(256, 512, (g, w, h) => {
    g.fillStyle = '#2c2c2a'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#6e6a60'; g.lineWidth = 5;
    const cx = lado < 0 ? w : 0;
    g.beginPath(); g.arc(cx, h * .52, w * .88, 0, 7); g.stroke();
    g.fillStyle = '#4a4a46'; g.beginPath(); g.arc(cx, h * .52, w * .84, 0, 7); g.fill();
    g.fillStyle = '#64625a'; g.fillRect(lado < 0 ? w * .2 : 0, h * .46, w * .8, h * .14);
    g.fillStyle = '#9b968a'; g.font = 'italic 14px Georgia, serif';
    g.fillText(lado < 0 ? 'La Creación (grisalla)' : 'El Bosco · c. 1500', 18, h - 24);
  });
}

function ponMarco(K, c, grupo) {
  const matMarco = c.marco === 'ebano' ? 'mu_ebano' : 'mu_oro';
  const colExt = c.marco === 'ebano' ? '#2c1f18' : '#c69e46';
  const colMed = c.marco === 'ebano' ? '#4a3224' : '#a97e2f';
  const colInt = '#e2bf6a';
  const gw = c.w < 1 ? .085 : .14, gd = c.w < 1 ? .06 : .09, W = c.w, H = c.h;

  const tramos = [
    [0, H / 2 + gw / 2, gd / 2, W + gw * 2, gw, gd, colExt, matMarco],
    [0, -H / 2 - gw / 2, gd / 2, W + gw * 2, gw, gd, colExt, matMarco],
    [-W / 2 - gw / 2, 0, gd / 2, gw, H, gd, colExt, matMarco],
    [W / 2 + gw / 2, 0, gd / 2, gw, H, gd, colExt, matMarco],
    [0, H / 2 + gw * .22, gd * .72, W + gw * .85, gw * .44, gd * .45, colMed, matMarco],
    [0, -H / 2 - gw * .22, gd * .72, W + gw * .85, gw * .44, gd * .45, colMed, matMarco],
    [-W / 2 - gw * .22, 0, gd * .72, gw * .44, H, gd * .45, colMed, matMarco],
    [W / 2 + gw * .22, 0, gd * .72, gw * .44, H, gd * .45, colMed, matMarco],
    [0, H / 2 + .016, gd * .55, W + .064, .032, gd * .32, colInt, 'mu_oro'],
    [0, -H / 2 - .016, gd * .55, W + .064, .032, gd * .32, colInt, 'mu_oro'],
    [-W / 2 - .016, 0, gd * .55, .032, H, gd * .32, colInt, 'mu_oro'],
    [W / 2 + .016, 0, gd * .55, .032, H, gd * .32, colInt, 'mu_oro'],
  ];

  if (grupo) {
    for (const [lx, ly, lz, sw, sh, sd, col] of tramos) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(sw, sh, sd), new THREE.MeshLambertMaterial({ color: lin(col) }));
      m.position.set(lx, ly, lz); grupo.add(m);
    }
    return;
  }
  const s = Math.sin(c.a), k = Math.cos(c.a);
  for (const [lx, ly, lz, sw, sh, sd, col, mk] of tramos) {
    const q = new THREE.BoxGeometry(sw, sh, sd);
    q.translate(lx, ly, lz); if (c.rotZ) q.rotateZ(c.rotZ); q.rotateY(c.a); q.translate(c.x, c.y, c.z);
    K.lote(c.x + s * .25, c.z + k * .25, mk).add(q, col);
  }
}

// Tríptico 3D exento con bisagras animadas para El jardín de las delicias
function montaTriptico(K, c) {
  const g = new THREE.Group();
  g.position.set(c.x, c.y, c.z); g.rotation.y = c.a;
  const wc = c.w * .5, wa = c.w * .25, H = c.h;
  const matBase = new THREE.MeshLambertMaterial({ color: lin('#c8c1b0') });
  // Peana fija de nogal
  K.c(c.x, 0, c.z, .55, c.y - H / 2 - .12, wc + .6, '#3a2214', true, 'mu_nogal');
  // Panel central (UV 0.25 .. 0.75)
  const geoC = new THREE.PlaneGeometry(wc, H);
  const uvC = geoC.attributes.uv;
  uvC.setXY(0, .25, 1); uvC.setXY(1, .75, 1); uvC.setXY(2, .25, 0); uvC.setXY(3, .75, 0);
  const mC = new THREE.Mesh(geoC, matBase); mC.position.z = .05;
  const cajaC = new THREE.Mesh(new THREE.BoxGeometry(wc + .18, H + .18, .09), new THREE.MeshLambertMaterial({ color: lin('#2b1d14') }));
  g.add(cajaC, mC);

  const hazAla = lado => {
    const piv = new THREE.Group();
    piv.position.set(lado * (wc / 2 + .06), 0, .04);
    const hoja = new THREE.Mesh(new THREE.BoxGeometry(wa + .08, H + .14, .06), new THREE.MeshLambertMaterial({ color: lin('#2b1d14') }));
    hoja.position.x = lado * (wa / 2 + .02);
    const geoA = new THREE.PlaneGeometry(wa, H), uvA = geoA.attributes.uv;
    const u0 = lado < 0 ? 0 : .75, u1 = lado < 0 ? .25 : 1;
    uvA.setXY(0, u0, 1); uvA.setXY(1, u1, 1); uvA.setXY(2, u0, 0); uvA.setXY(3, u1, 0);
    const frente = new THREE.Mesh(geoA, matBase); frente.position.set(lado * (wa / 2 + .02), 0, .034);
    const dorso = new THREE.Mesh(new THREE.PlaneGeometry(wa, H), new THREE.MeshLambertMaterial({ map: texGrisallaBosco(lado) }));
    dorso.position.set(lado * (wa / 2 + .02), 0, -.034); dorso.rotation.y = Math.PI;
    piv.add(hoja, frente, dorso);
    g.add(piv);
    return piv;
  };
  const alaI = hazAla(-1), alaD = hazAla(1);
  // Abierto ligeramente hacia dentro (.22 rad) al empezar
  alaI.rotation.y = .22; alaD.rotation.y = -.22;
  K.suelto(c.x, c.z, g);
  K.foco(c.x + 1.4, 4.6, c.z, '#ffefd0', 11, { al: 8 });
  LIENZOS.push({ def: c, mesh: mC, mat: matBase, grupo: g, alas: [alaI, alaD], abierto: true, ang: .22, angObj: .22, tex: null, cargando: false });
}

function ponCordon(K, c) {
  if (c.w < 1.5 || c.triptico) return;
  const s = Math.sin(c.a), k = Math.cos(c.a), distP = c.estrella ? 1.55 : 1.05;
  const span = Math.min(c.w * .55 + .4, 2.2), nPostes = c.estrella ? 4 : 2, seg = gfx.low ? 6 : 10;
  const perfilPoste = [[0, 0], [.14, 0], [.14, .04], [.06, .08], [.032, .12], [.028, .78], [.05, .82], [.055, .88], [.03, .92], [0, .93]];
  const pts = [];
  for (let i = 0; i < nPostes; i++) {
    const u = nPostes === 1 ? 0 : -span + (2 * span * i) / (nPostes - 1);
    const px = c.x + s * distP + k * u, pz = c.z + k * distP - s * u;
    pts.push([px, pz]); K.torno(px, 0, pz, perfilPoste, '#c8a24a', seg, 'mu_oro');
  }
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, z0] = pts[i], [x1, z1] = pts[i + 1], pasos = gfx.low ? 4 : 6;
    for (let j = 0; j < pasos; j++) {
      const t0 = j / pasos, t1 = (j + 1) / pasos;
      const ax = x0 + (x1 - x0) * t0, az = z0 + (z1 - z0) * t0, bx = x0 + (x1 - x0) * t1, bz = z0 + (z1 - z0) * t1;
      const y0 = .8 - Math.sin(t0 * Math.PI) * .16, y1 = .8 - Math.sin(t1 * Math.PI) * .16;
      const len = Math.hypot(bx - ax, y1 - y0, bz - az), q = new THREE.CylinderGeometry(.02, .02, len, 6);
      q.rotateZ(Math.PI / 2); q.rotateZ(Math.atan2(y1 - y0, Math.hypot(bx - ax, bz - az))); q.rotateY(Math.atan2(-(bz - az), bx - ax));
      q.translate((ax + bx) / 2, (y0 + y1) / 2, (az + bz) / 2);
      K.lote((ax + bx) / 2, (az + bz) / 2, 'mu_terciopelo').add(q, '#7d1e2b');
    }
  }
  K.solido(c.x + s * distP, c.z + k * distP, Math.abs(k) * (span * 2 + .2) + Math.abs(s) * .28, Math.abs(s) * (span * 2 + .2) + Math.abs(k) * .28, .9);
}

function ponAplique(K, c) {
  if (c.triptico) return;
  const s = Math.sin(c.a), k = Math.cos(c.a), yL = Math.min(c.y + c.h / 2 + .36, 5.2), wL = Math.min(1.1, Math.max(.45, c.w * .4));
  const lx = c.x + s * .34, lz = c.z + k * .34;
  K.g(c.x + s * .17, yL, c.z + k * .17, .05, .04, .34, c.a, '#b8923e', 'mu_oro');
  K.g(lx, yL - .03, lz, wL, .07, .12, c.a, '#c8a24a', 'mu_oro');
  K.luz(lx, yL - .08, lz, Math.abs(k) * (wL - .06) + Math.abs(s) * .06, .025, Math.abs(s) * (wL - .06) + Math.abs(k) * .06, '#fff2d2');
  K.foco(c.x + s * 1.15, yL - .18, c.z + k * 1.15, '#ffefd0', c.estrella ? 10 : c.w > 2 ? 7.5 : 5.5, { al: c.estrella ? 9 : 7 });
}

function montaCuadros(K) {
  LIENZOS.length = 0;
  creaCartelas(K);
  CUADROS_M.forEach((c, i) => {
    if (c.triptico) { montaTriptico(K, c); return; }
    const s = Math.sin(c.a), k = Math.cos(c.a);
    const matLienzo = new THREE.MeshLambertMaterial({ color: lin('#c8c1b0') });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(c.w, c.h), matLienzo);
    let grupo = null;
    if (c.anselmo) {
      grupo = new THREE.Group(); grupo.position.set(c.x, c.y, c.z); grupo.rotation.set(0, c.a, c.rotZ || 0, 'YXZ');
      mesh.position.set(0, 0, .035); grupo.add(mesh); ponMarco(K, c, grupo); K.suelto(c.x + s * .25, c.z + k * .25, grupo);
    } else {
      mesh.position.set(c.x + s * .038, c.y, c.z + k * .038); mesh.rotation.set(0, c.a, c.rotZ || 0, 'YXZ');
      K.suelto(c.x + s * .25, c.z + k * .25, mesh); ponMarco(K, c, null);
    }
    const uCar = c.w / 2 + .36;
    K.hojaPared('cartelas_m', i, c.x + k * uCar + s * .02, 1.38, c.z - s * uCar + k * .02, .34, .17, c.a);
    ponAplique(K, c); ponCordon(K, c);
    LIENZOS.push({ def: c, mesh, mat: matLienzo, grupo, tex: null, cargando: false, ang: c.rotZ || 0, angObj: c.rotZ || 0 });
  });
}

function cargaCuadrosSala(salaId) {
  const pref = gfx.low ? 'museo/low/' : 'museo/';
  for (const item of LIENZOS) {
    if (salaId && item.def.sala !== salaId) continue;
    if (item.tex || item.cargando) continue;
    item.cargando = true;
    loader.load(pref + item.def.id + '.webp', tex => {
      item.cargando = false;
      if (!LIENZOS.includes(item)) { tex.dispose(); return; }
      tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = gfx.low ? 1 : 4;
      item.tex = tex; item.mat.map = tex; item.mat.color.setHex(0xffffff); item.mat.needsUpdate = true;
    }, undefined, () => { item.cargando = false; });
  }
}

function liberaCuadros() {
  for (const item of LIENZOS) {
    item.cargando = false;
    if (item.tex) { item.tex.dispose(); item.tex = null; item.mat.map = null; item.mat.color.copy(lin('#c8c1b0')); item.mat.needsUpdate = true; }
  }
}

const cuadrosCargados = () => LIENZOS.filter(x => !!x.tex).length;

export { LIENZOS, cargaCuadrosSala, liberaCuadros, montaCuadros };
