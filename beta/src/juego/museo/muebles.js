/* Mobiliario y piezas de las salas del Museo del Prado:
   Galería Central (entrada, taquilla, plano, bancos, arco) y Sala de Las Meninas (ábside, banco central, caballete). */
import { canvasTex, gfx } from '../../motor/gfx.js';
import { cristalCalle } from '../../motor/luz_sala.js';

const CAB_M = { mesh: null, fase: -1 };

function bancoGaleria(K, x, z, largo, a = 0) {
  const s = Math.sin(a), k = Math.cos(a), seg = gfx.low ? 6 : 10;
  const perfilPata = [[0, 0], [.05, 0], [.042, .05], [.03, .12], [.048, .24], [.032, .36], [.045, .41], [0, .41]];
  K.g(x, .40, z, largo, .07, .82, a, '#5c3822', 'mu_nogal');
  K.g(x, .46, z, largo - .06, .11, .76, a, '#7c2230', 'mu_terciopelo');
  for (const u of [-largo / 2 + .22, 0, largo / 2 - .22]) {
    for (const v of [-.3, .3]) K.torno(x + u * k + v * s, 0, z - u * s + v * k, perfilPata, '#4e2e1b', seg, 'mu_nogal');
  }
  K.solido(x, z, Math.abs(k) * largo + Math.abs(s) * .85, Math.abs(s) * largo + Math.abs(k) * .85, .58);
}

function pintaLienzoCopista(fase) {
  return canvasTex(256, 192, (g, w, h) => {
    if (fase === 3) {
      g.fillStyle = '#ece8df'; g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(130,120,105,.35)'; g.lineWidth = 3;
      for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(20 + i * 42, 0); g.quadraticCurveTo(30 + i * 42, h / 2, 16 + i * 42, h); g.stroke(); }
      g.fillStyle = '#7a7266'; g.font = 'italic 16px Georgia, serif'; g.textAlign = 'center'; g.fillText('Tapado hasta mañana', w / 2, h / 2);
      return;
    }
    g.fillStyle = fase === 0 ? '#e8dfc9' : '#3a2b20'; g.fillRect(0, 0, w, h);
    if (fase === 0) {
      g.strokeStyle = '#3c342e'; g.lineWidth = 2; g.strokeRect(18, 16, w - 36, h - 32);
      g.beginPath(); g.arc(62, 118, 30, 0, 7); g.stroke();
      g.beginPath(); g.ellipse(175, 112, 22, 42, 0, 0, 7); g.stroke();
      g.strokeRect(86, 28, 84, 72);
      g.fillStyle = '#5a5048'; g.font = 'italic 13px Georgia, serif'; g.fillText('Encaje a carboncillo · 10:00', 14, h - 10);
      return;
    }
    g.fillStyle = '#d8b46c'; g.fillRect(82, 26, 92, 76);
    g.fillStyle = '#5a2220'; g.fillRect(88, 34, 34, 58);
    g.fillStyle = '#2d4b6a'; g.fillRect(126, 36, 40, 56);
    g.fillStyle = '#c89b6e'; g.beginPath(); g.arc(62, 118, 28, 0, 7); g.fill();
    g.fillStyle = '#e8d8be'; g.beginPath(); g.ellipse(174, 116, 20, 38, .1, 0, 7); g.fill();
    g.fillStyle = '#2b3d4f'; g.beginPath(); g.ellipse(176, 152, 24, 24, 0, 0, 7); g.fill();
    if (fase === 2) {
      g.fillStyle = 'rgba(255,235,175,.32)'; g.fillRect(82, 26, 92, 76);
      g.strokeStyle = '#f4e6c4'; g.lineWidth = 2; g.beginPath(); g.arc(62, 118, 24, 0, 7); g.stroke();
    }
  });
}

function actualizaCaballete(hora) {
  if (!CAB_M.mesh) return;
  const fase = (hora >= 21 || hora < 8) ? 3 : hora < 12 ? 0 : hora < 16 ? 1 : 2;
  if (fase === CAB_M.fase) return;
  CAB_M.fase = fase;
  const old = CAB_M.mesh.material.map;
  CAB_M.mesh.material.map = pintaLienzoCopista(fase);
  CAB_M.mesh.material.needsUpdate = true;
  if (old) old.dispose();
}

function amueblaGaleria(K, focos) {
  const cr = cristalCalle();
  K.c(0, 0, 13.86, 3.6, 3.55, .24, '#e6dfd0', false, 'mu_marmol');
  K.c(0, 3.5, 13.78, 4.1, .28, .38, '#d8d0bf', false, 'mu_marmol');
  for (const s of [-1, 1]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 2.9), cr);
    m.position.set(s * .72, 1.5, 13.72); m.rotation.y = Math.PI;
    K.suelto(0, 13.4, m);
    K.c(s * 1.65, 0, 13.74, .28, 3.5, .32, '#4e2e1b', false, 'mu_nogal');
  }
  K.c(0, .01, 12.9, 3.4, .03, 1.5, '#5b2229', false, 'mu_terciopelo');
  focos.push({ x: 0, y: 2.0, z: 13.2, i: 7, dia: true, al: 11 });

  const rotBienv = K.tex('mu_bienv', 512, 128, (g, w, h) => {
    g.fillStyle = '#3d2216'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#c8a24a'; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#f3ead4'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '700 32px Georgia, serif'; g.fillText('MUSEO DEL PRADO', w / 2, 46);
    g.fillStyle = '#d8bc78'; g.font = '18px Georgia, serif'; g.fillText('GALERÍA CENTRAL · COLECCIÓN HISTÓRICA', w / 2, 88);
  });
  K.lamina(0, 4.15, 13.75, 3.6, .9, Math.PI, rotBienv);

  // Mostrador de taquilla
  K.c(-3.3, 0, 11.2, 1.35, 1.05, 3.4, '#5a3620', true, 'mu_nogal');
  K.c(-3.3, 1.05, 11.2, 1.5, .07, 3.56, '#ece5d6', false, 'mu_marmol');
  const pantTaq = K.tex('mu_taq_pant', 256, 160, (g, w, h) => {
    g.fillStyle = '#15222b'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#8ad6e0'; g.font = '700 18px system-ui, sans-serif'; g.fillText('TAQUILLA PRADO', 14, 28);
    g.fillStyle = '#e8efe8'; g.font = '14px system-ui, sans-serif';
    g.fillText('Entrada + Audioguía: 12 €', 14, 60);
    g.fillText('Salas abiertas: 1 · 2', 14, 86);
    g.fillStyle = '#6fe08a'; g.fillText('Humedad: 49 %  ·  20,5 °C', 14, 122);
  });
  K.c(-3.2, 1.12, 10.6, .16, .34, .48, '#262b30', false, 'liso');
  K.lamina(-3.11, 1.3, 10.6, .42, .26, Math.PI / 2, pantTaq, { brilla: true });
  K.c(-2.85, 1.12, 12.1, .35, .06, .62, '#2c2620', false, 'mu_ebano');
  for (let i = 0; i < 4; i++) K.c(-2.85, 1.18, 11.88 + i * .14, .16, .04, .09, '#394654', false, 'metal');

  const cartelTarifa = K.tex('mu_tarifas', 256, 320, (g, w, h) => {
    g.fillStyle = '#f2ece0'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#9a7a3c'; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#2d1c12'; g.textAlign = 'center';
    g.font = '700 22px Georgia, serif'; g.fillText('INFORMACIÓN', w / 2, 42);
    g.textAlign = 'left'; g.font = '15px Georgia, serif';
    g.fillText('• Entrada y audioguía: 12 €', 22, 86);
    g.fillText('• Horario: 08:00 – 21:00', 22, 118);
    g.fillText('• Sin flash en salas', 22, 150);
    g.fillText('• Galería Central (Tiziano,', 22, 192);
    g.fillText('  El Greco, Rubens, Durero)', 22, 214);
    g.fillText('• Sala de Las Meninas', 22, 248);
    g.fillText('  (Velázquez)', 22, 270);
  });
  K.c(-4.82, 1.31, 11.2, .06, 1.18, .94, '#b8923e', false, 'mu_oro');
  K.lamina(-4.78, 1.9, 11.2, .86, 1.1, Math.PI / 2, cartelTarifa);

  // Pedestal de folletos
  const seg = gfx.low ? 6 : 12;
  K.torno(3.4, 0, 11.4, [[0, 0], [.28, 0], [.26, .08], [.14, .16], [.11, .92], [.22, .98], [.24, 1.04], [0, 1.04]], '#ece5d6', seg, 'mu_marmol');
  K.solido(3.4, 11.4, .56, .56, 1.1);
  K.c(3.4, 1.04, 11.4, .42, .05, .32, '#f2ece0', false, 'liso');

  // Panel plano del museo
  const planoTex = K.tex('mu_plano_pared', 384, 256, (g, w, h) => {
    g.fillStyle = '#f3ede0'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#8f723b'; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#2d1c12'; g.font = '700 20px Georgia, serif'; g.fillText('PLANO DE VISITA · PLANTA NOBLE', 24, 38);
    g.fillStyle = '#7c2e2e'; g.fillRect(54, 62, 74, 152);
    g.fillStyle = '#4e5c50'; g.fillRect(132, 92, 96, 92);
    g.strokeStyle = '#2d1c12'; g.lineWidth = 2; g.strokeRect(54, 62, 74, 152); g.strokeRect(132, 92, 96, 92);
    g.fillStyle = '#fff5e0'; g.font = '700 12px system-ui, sans-serif';
    g.fillText('GALERÍA', 62, 134); g.fillText('CENTRAL', 62, 150);
    g.fillText('SALA DE', 148, 134); g.fillText('LAS MENINAS', 139, 150);
    g.fillStyle = '#5a5044'; g.font = '13px Georgia, serif';
    g.fillText('Próxima apertura:', 244, 96);
    g.fillText('• Salas Goya', 244, 122);
    g.fillText('• Pinturas Negras', 244, 144);
    g.fillText('• El Bosco', 244, 166);
    g.fillText('• Restauración', 244, 188);
  });
  K.c(4.82, 1.31, 7.0, .08, 1.28, 1.88, '#c69e46', false, 'mu_oro');
  K.lamina(4.77, 1.95, 7.0, 1.76, 1.18, -Math.PI / 2, planoTex);

  bancoGaleria(K, 0, -5.6, 3.0, Math.PI / 2);
  bancoGaleria(K, 0, 2.6, 3.0, Math.PI / 2);

  // Arco monumental hacia Las Meninas
  for (const sz of [-1, 1]) {
    K.c(4.92, 0, sz * 2.18, .48, 4.45, .44, '#e6dfd0', false, 'mu_marmol');
    K.c(4.92, 0, sz * 2.18, .58, .35, .56, '#d4cbb8', false, 'mu_marmol');
    K.c(4.92, 4.35, sz * 2.18, .58, .22, .56, '#d4cbb8', false, 'mu_marmol');
  }
  K.c(4.92, 4.42, 0, .54, .38, 4.88, '#e6dfd0', false, 'mu_marmol');
  K.c(4.92, 4.78, 0, .62, .12, 5.04, '#c7a048', false, 'mu_oro');
  const rotMen = K.tex('mu_rot_men', 384, 80, (g, w, h) => {
    g.fillStyle = '#3a2216'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#c8a24a'; g.lineWidth = 4; g.strokeRect(4, 4, w - 8, h - 8);
    g.fillStyle = '#f3ead4'; g.font = '700 20px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('SALA DE VELÁZQUEZ · LAS MENINAS', w / 2, h / 2, w - 24);
  });
  K.lamina(4.64, 4.62, 0, 2.8, .55, -Math.PI / 2, rotMen);
}

function amueblaMeninas(K) {
  const seg = gfx.low ? 8 : 16;
  const perfilCol = [[0, 0], [.32, 0], [.32, .18], [.26, .28], [.22, .38], [.21, 4.8], [.19, 5.1], [.28, 5.25], [.34, 5.45], [.34, 5.6], [0, 5.6]];
  for (const sz of [-1, 1]) {
    K.torno(16.45, 0, sz * 2.35, perfilCol, '#ece5d6', seg, 'mu_marmol');
    K.solido(16.45, sz * 2.35, .64, .64, 5.6);
  }
  K.c(16.5, 5.56, 0, .64, .34, 5.45, '#e6dfd0', false, 'mu_marmol');
  K.c(16.46, 5.88, 0, .7, .1, 5.6, '#c7a048', false, 'mu_oro');

  // Gran banco central de contemplación con urna clásica
  K.cil(11.2, 0, 0, 1.48, 1.54, .44, '#5a3620', gfx.low ? 10 : 18, 'mu_nogal');
  K.cil(11.2, .42, 0, 1.42, 1.45, .11, '#7c2230', gfx.low ? 10 : 18, 'mu_terciopelo');
  K.cil(11.2, .52, 0, .58, .66, .58, '#6e1e2a', gfx.low ? 10 : 16, 'mu_terciopelo');
  K.cil(11.2, 1.08, 0, .54, .56, .08, '#4e2e1b', gfx.low ? 10 : 16, 'mu_nogal');
  const perfilUrna = [[0, 0], [.22, 0], [.18, .08], [.10, .18], [.12, .28], [.28, .48], [.30, .66], [.18, .82], [.22, .90], [.14, .94], [0, .94]];
  K.torno(11.2, 1.15, 0, perfilUrna, '#b8923e', seg, 'mu_oro');
  K.solido(11.2, 0, 2.95, 2.95, 1.15);

  // Caballete de la copista Amparo apoyado en el suelo (y = 0)
  const cx = 12.6, cz = 4.6;
  K.g(cx - .34, 0, cz + .15, .055, 1.82, .055, .14, '#7a5030', 'mu_nogal');
  K.g(cx + .34, 0, cz + .15, .055, 1.82, .055, -.14, '#7a5030', 'mu_nogal');
  K.g(cx, 0, cz + .52, .055, 1.78, .055, 0, '#6a4426', 'mu_nogal');
  K.c(cx, .92, cz + .12, .98, .06, .12, '#6a4426', false, 'mu_nogal');
  K.c(cx, 1.02, cz + .18, .92, .7, .04, '#5a3620', false, 'mu_nogal');
  const cabMesh = new THREE.Mesh(new THREE.PlaneGeometry(.84, .63), new THREE.MeshLambertMaterial({ map: pintaLienzoCopista(1) }));
  cabMesh.position.set(cx, 1.37, cz + .14); cabMesh.rotation.y = Math.PI;
  K.suelto(cx, cz, cabMesh);
  CAB_M.mesh = cabMesh; CAB_M.fase = 1;
  K.cil(cx - .82, .45, cz - .2, .19, .2, .05, '#6a4426', 10, 'mu_nogal');
  for (const [dx, dz] of [[-.12, -.12], [.12, -.12], [-.12, .12], [.12, .12]]) {
    K.cil(cx - .82 + dx, 0, cz - .2 + dz, .022, .026, .45, '#4e2e1b', 6, 'mu_nogal');
  }
  // mesita auxiliar de pintor con 4 patas, caja de óleos y bote de pinceles
  K.c(cx + .78, .48, cz - .05, .48, .04, .36, '#6a4426', false, 'mu_nogal');
  for (const [dx, dz] of [[-.2, -.14], [.2, -.14], [-.2, .14], [.2, .14]]) {
    K.cil(cx + .78 + dx, 0, cz - .05 + dz, .02, .022, .48, '#4e2e1b', 6, 'mu_nogal');
  }
  K.c(cx + .78, .52, cz - .05, .36, .14, .26, '#4a2b18', false, 'mu_nogal');
  K.cil(cx + .88, .66, cz - .05, .045, .04, .12, '#e2dccb', 8, 'liso');
  K.solido(cx, cz, 1.9, 1.1, 1.5);
}

export { CAB_M, actualizaCaballete, amueblaGaleria, amueblaMeninas };
