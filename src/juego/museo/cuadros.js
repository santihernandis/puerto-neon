/* Cuadros históricos del Museo del Prado: marcos 3D modelados, cartelas legibles en atlas único,
   apliques de luz, cordones de respeto y carga/descarga diferida de texturas WebP. */
import { CUADROS_M } from '../../contenido/museo.js';
import { gfx, lin } from '../../motor/gfx.js';

const loader = new THREE.TextureLoader();
const LIENZOS = []; // { def, mesh, mat, grupo, tex, cargando, ang, angObj }

function creaCartelas(K) {
  K.hojas('cartelas_m', 4, 3, 256, 128, (g, i, w, h) => {
    const c = CUADROS_M[i];
    g.fillStyle = '#f2ece0'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#9a8458'; g.lineWidth = 4; g.strokeRect(4, 4, w - 8, h - 8);
    if (!c) return;
    g.fillStyle = '#241e18'; g.textAlign = 'left'; g.textBaseline = 'top';
    g.font = '700 18px Georgia, serif'; g.fillText(c.titulo, 14, 14, w - 28);
    g.fillStyle = '#6c2b24'; g.font = '600 15px Georgia, serif'; g.fillText(`${c.autor} (${c.anio})`, 14, 44, w - 28);
    g.fillStyle = '#4f463c'; g.font = '13px system-ui, sans-serif'; g.fillText(c.cartela, 14, 72, w - 28);
    g.fillStyle = '#8b7752'; g.font = 'italic 12px Georgia, serif'; g.fillText('Audioguía disponible · [E]', 14, 98, w - 28);
  });
}

// Añade un tramo de marco 3D en un grupo móvil (para el cuadro torcido de Anselmo) o directamente al lote
function ponMarco(K, c, grupo) {
  const matMarco = c.marco === 'ebano' ? 'mu_ebano' : 'mu_oro';
  const colExt = c.marco === 'ebano' ? '#2c1f18' : '#c69e46';
  const colMed = c.marco === 'ebano' ? '#4a3224' : '#a97e2f';
  const colInt = '#e2bf6a';
  const gw = c.w < 1 ? .085 : .14, gd = c.w < 1 ? .06 : .09;
  const W = c.w, H = c.h;

  // 4 listones exteriores + 4 listones de bisel interior (perfil moldurado real, no caja plana)
  const tramos = [
    // marco exterior
    [0, H / 2 + gw / 2, gd / 2, W + gw * 2, gw, gd, colExt, matMarco],
    [0, -H / 2 - gw / 2, gd / 2, W + gw * 2, gw, gd, colExt, matMarco],
    [-W / 2 - gw / 2, 0, gd / 2, gw, H, gd, colExt, matMarco],
    [W / 2 + gw / 2, 0, gd / 2, gw, H, gd, colExt, matMarco],
    // media caña escalonada
    [0, H / 2 + gw * .22, gd * .72, W + gw * .85, gw * .44, gd * .45, colMed, matMarco],
    [0, -H / 2 - gw * .22, gd * .72, W + gw * .85, gw * .44, gd * .45, colMed, matMarco],
    [-W / 2 - gw * .22, 0, gd * .72, gw * .44, H, gd * .45, colMed, matMarco],
    [W / 2 + gw * .22, 0, gd * .72, gw * .44, H, gd * .45, colMed, matMarco],
    // filete dorado interior junto al lienzo
    [0, H / 2 + .016, gd * .55, W + .064, .032, gd * .32, colInt, 'mu_oro'],
    [0, -H / 2 - .016, gd * .55, W + .064, .032, gd * .32, colInt, 'mu_oro'],
    [-W / 2 - .016, 0, gd * .55, .032, H, gd * .32, colInt, 'mu_oro'],
    [W / 2 + .016, 0, gd * .55, .032, H, gd * .32, colInt, 'mu_oro'],
  ];

  if (grupo) {
    for (const [lx, ly, lz, sw, sh, sd, col, mk] of tramos) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(sw, sh, sd), K.OB.mats[mk]);
      m.position.set(lx, ly, lz);
      // vertexColors en el material: usamos un material simple tintado para el grupo móvil
      m.material = new THREE.MeshLambertMaterial({ color: lin(col) });
      grupo.add(m);
    }
    return;
  }

  const s = Math.sin(c.a), k = Math.cos(c.a);
  for (const [lx, ly, lz, sw, sh, sd, col, mk] of tramos) {
    const q = new THREE.BoxGeometry(sw, sh, sd);
    q.translate(lx, ly, lz);
    if (c.rotZ) q.rotateZ(c.rotZ);
    q.rotateY(c.a);
    q.translate(c.x, c.y, c.z);
    K.lote(c.x + s * .25, c.z + k * .25, mk).add(q, col);
  }
}

// Poste torneado de latón y cordón de respeto delante de cuadros grandes
function ponCordon(K, c) {
  if (c.w < 1.5) return;
  const s = Math.sin(c.a), k = Math.cos(c.a), distP = c.estrella ? 1.55 : 1.05;
  const span = Math.min(c.w * .55 + .4, 2.2), nPostes = c.estrella ? 4 : 2;
  const seg = gfx.low ? 6 : 10;
  const perfilPoste = [[0, 0], [.14, 0], [.14, .04], [.06, .08], [.032, .12], [.028, .78], [.05, .82], [.055, .88], [.03, .92], [0, .93]];
  const pts = [];
  for (let i = 0; i < nPostes; i++) {
    const u = nPostes === 1 ? 0 : -span + (2 * span * i) / (nPostes - 1);
    const px = c.x + s * distP + k * u, pz = c.z + k * distP - s * u;
    pts.push([px, pz]);
    K.torno(px, 0, pz, perfilPoste, '#c8a24a', seg, 'mu_oro');
  }
  // cordones ligeramente combados entre postes consecutivos
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, z0] = pts[i], [x1, z1] = pts[i + 1], pasos = gfx.low ? 4 : 7;
    for (let j = 0; j < pasos; j++) {
      const t0 = j / pasos, t1 = (j + 1) / pasos, tm = (t0 + t1) / 2;
      const ax = x0 + (x1 - x0) * t0, az = z0 + (z1 - z0) * t0;
      const bx = x0 + (x1 - x0) * t1, bz = z0 + (z1 - z0) * t1;
      const y0 = .8 - Math.sin(t0 * Math.PI) * .16, y1 = .8 - Math.sin(t1 * Math.PI) * .16;
      const len = Math.hypot(bx - ax, y1 - y0, bz - az);
      const q = new THREE.CylinderGeometry(.02, .02, len, 6);
      q.rotateZ(Math.PI / 2);
      const mx = (ax + bx) / 2, my = (y0 + y1) / 2, mz = (az + bz) / 2;
      const yaw = Math.atan2(-(bz - az), bx - ax), pitch = Math.atan2(y1 - y0, Math.hypot(bx - ax, bz - az));
      q.rotateZ(pitch); q.rotateY(yaw); q.translate(mx, my, mz);
      K.lote(mx, mz, 'mu_terciopelo').add(q, '#7d1e2b');
    }
  }
  // obstáculo bajo de cordón para que nadie se pegue al lienzo
  const cx = c.x + s * distP, cz = c.z + k * distP;
  K.solido(cx, cz, Math.abs(k) * (span * 2 + .2) + Math.abs(s) * .28, Math.abs(s) * (span * 2 + .2) + Math.abs(k) * .28, .9);
}

// Aplique de luz visible sobre el cuadro + foco en el mapa de luz
function ponAplique(K, c) {
  const s = Math.sin(c.a), k = Math.cos(c.a);
  const yL = Math.min(c.y + c.h / 2 + .36, 5.4);
  const wL = Math.min(1.1, Math.max(.45, c.w * .4));
  const lx = c.x + s * .34, lz = c.z + k * .34;
  // brazo y pantalla de latón
  K.g(c.x + s * .17, yL, c.z + k * .17, .05, .04, .34, c.a, '#b8923e', 'mu_oro');
  K.g(lx, yL - .03, lz, wL, .07, .12, c.a, '#c8a24a', 'mu_oro');
  K.luz(lx, yL - .08, lz, Math.abs(k) * (wL - .06) + Math.abs(s) * .06, .025, Math.abs(s) * (wL - .06) + Math.abs(k) * .06, '#fff2d2');
  // foco de luz real dirigido al cuadro (suave para no quemar colores claros)
  K.foco(c.x + s * 1.15, yL - .18, c.z + k * 1.15, '#ffefd0', c.estrella ? 10 : c.w > 2 ? 7.5 : 5.5, { al: c.estrella ? 9 : 7 });
}

function montaCuadros(K) {
  LIENZOS.length = 0;
  creaCartelas(K);
  CUADROS_M.forEach((c, i) => {
    const s = Math.sin(c.a), k = Math.cos(c.a);
    const matLienzo = new THREE.MeshLambertMaterial({ color: lin('#c8c1b0') });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(c.w, c.h), matLienzo);

    let grupo = null;
    if (c.anselmo) {
      grupo = new THREE.Group();
      grupo.position.set(c.x, c.y, c.z);
      grupo.rotation.set(0, c.a, c.rotZ || 0, 'YXZ');
      mesh.position.set(0, 0, .035);
      grupo.add(mesh);
      ponMarco(K, c, grupo);
      K.suelto(c.x + s * .25, c.z + k * .25, grupo);
    } else {
      mesh.position.set(c.x + s * .038, c.y, c.z + k * .038);
      mesh.rotation.set(0, c.a, c.rotZ || 0, 'YXZ');
      K.suelto(c.x + s * .25, c.z + k * .25, mesh);
      ponMarco(K, c, null);
    }

    // cartela legible a la derecha del cuadro a la altura de lectura (1.35 m)
    const uCar = c.w / 2 + .36;
    const cx = c.x + k * uCar + s * .02, cz = c.z - s * uCar + k * .02;
    K.hojaPared('cartelas_m', i, cx, 1.38, cz, .34, .17, c.a);

    ponAplique(K, c);
    ponCordon(K, c);
    LIENZOS.push({ def: c, mesh, mat: matLienzo, grupo, tex: null, cargando: false, ang: c.rotZ || 0, angObj: c.rotZ || 0 });
  });
}

function cargaCuadrosSala(salaId) {
  const pref = gfx.low ? 'museo/low/' : 'museo/';
  for (const item of LIENZOS) {
    if (salaId && item.def.sala !== salaId) continue;
    if (item.tex || item.cargando) continue;
    item.cargando = true;
    const url = pref + item.def.id + '.webp';
    loader.load(url, tex => {
      item.cargando = false;
      if (!LIENZOS.includes(item)) { tex.dispose(); return; }
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = gfx.low ? 1 : 4;
      item.tex = tex;
      item.mat.map = tex;
      item.mat.color.setHex(0xffffff);
      item.mat.needsUpdate = true;
    }, undefined, () => {
      item.cargando = false;
    });
  }
}

function liberaCuadros() {
  for (const item of LIENZOS) {
    item.cargando = false;
    if (item.tex) {
      item.tex.dispose();
      item.tex = null;
      item.mat.map = null;
      item.mat.color.copy(lin('#c8c1b0'));
      item.mat.needsUpdate = true;
    }
  }
}

function cuadrosCargados() {
  return LIENZOS.filter(x => !!x.tex).length;
}

export { LIENZOS, cargaCuadrosSala, liberaCuadros, montaCuadros };
