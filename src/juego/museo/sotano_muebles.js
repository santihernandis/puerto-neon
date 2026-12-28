/* Atlas de papeles/pantallas del Sótano + mobiliario completo de S10 Bóveda Cero (4 Secretos de Estado
   modelados, estanterías ignífugas, boquillas de gas) y S12 Metro Fantasma (estación 1924 + campamento túnel). */
import { SECRETOS_S } from '../../contenido/museo_sotano.js';
import { gfx, lin } from '../../motor/gfx.js';
import { amueblaAntiguoYOficinas, estanteriaArchivo } from './sotano_antiguo.js';
import { amueblaSeguridadS } from './sotano_seguridad.js';

const TUNEL_M = { bloques: [], entibado: [], archivador: null, monitores: null, gasMalla: null, secretos: {} };

function creaAtlasSotano(K) {
  K.hojas('sot_papeles', 4, 4, 256, 128, (g, i, w, h) => {
    const cart = (bg, bdr, t1, t2, fg = '#f2ead8') => {
      g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = bdr; g.lineWidth = 4; g.strokeRect(4, 4, w - 8, h - 8);
      g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = '700 18px system-ui, sans-serif'; g.fillText(t1, w / 2, t2 ? 42 : h / 2, w - 18);
      if (t2) { g.fillStyle = '#c8c4b8'; g.font = '13px system-ui, sans-serif'; g.fillText(t2, w / 2, 82, w - 18); }
    };
    if (i === 0) return cart('#2b241c', '#c8a24a', '▲ PLANTA NOBLE', 'Escalera a Rotonda Norte');
    if (i === 1) { // jeroglíficos egipcios
      g.fillStyle = '#c4ac84'; g.fillRect(0, 0, w, h); g.strokeStyle = '#6b502a'; g.lineWidth = 3; g.strokeRect(6, 6, w - 12, h - 12);
      g.fillStyle = '#4a361a';
      for (let k = 0; k < 7; k++) { const x = 22 + k * 33; g.fillRect(x, 22, 16, 4); g.beginPath(); g.arc(x + 8, 52, 9, 0, 7); g.stroke(); g.fillRect(x + 5, 72, 6, 32); }
      return;
    }
    if (i === 2) { // fresco románico
      g.fillStyle = '#8c3b2b'; g.fillRect(0, 0, w, h); g.fillStyle = '#2d4b6e'; g.beginPath(); g.ellipse(w / 2, h / 2, 54, 52, 0, 0, 7); g.fill();
      g.strokeStyle = '#d4a62a'; g.lineWidth = 5; g.stroke(); g.fillStyle = '#e8d4a2'; g.beginPath(); g.arc(w / 2, 36, 14, 0, 7); g.fill();
      g.fillStyle = '#c94f3a'; g.fillRect(w / 2 - 20, 52, 40, 44); return;
    }
    if (i === 3) return cart('#2c2920', '#c8a24a', 'TESORO DEL DELFÍN', 'Panel mantenimiento · S11');
    if (i === 4) return cart('#10202a', '#4db8ff', 'CATÁLOGO PRADO · S3', 'Expedientes digitales: 4.812', '#8ad6e0');
    if (i === 5) return cart('#162028', '#ffb84a', 'CORREO INTERNO', '«Ruidos bajo el muro Este»', '#ffe08a');
    if (i === 6) return cart('#5a161c', '#ffd166', 'ÁREA DE SEGURIDAD ×2', 'Tarjeta · Láser 3D · Gas', '#ffd166');
    if (i === 7) { // tablón de corcho
      g.fillStyle = '#b88b5a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#4e2e1b'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6);
      for (const [x, y, c] of [[24, 18, '#f5f0d8'], [96, 24, '#ffd98a'], [172, 16, '#e2f0f5'], [42, 66, '#f8d8d8'], [134, 72, '#e8f5e0']]) { g.fillStyle = c; g.fillRect(x, y, 56, 38); }
      return;
    }
    if (i === 8) { // plano geotécnico del túnel
      g.fillStyle = '#18304a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#6ec1e4'; g.lineWidth = 2; g.strokeRect(12, 12, 120, 100); g.strokeRect(142, 22, 98, 80);
      g.strokeStyle = '#ff4b4b'; g.lineWidth = 4; g.beginPath(); g.moveTo(132, 62); g.lineTo(148, 62); g.stroke();
      g.fillStyle = '#ffffff'; g.font = '700 11px system-ui, sans-serif'; g.fillText('BÓVEDA CERO', 26, 62); g.fillText('METRO 1924', 154, 62); return;
    }
    if (i === 9) return cart('#2b3a30', '#c8a24a', '▲ TRAMPILLA 1819', 'Sube a Restauración');
    if (i === 10) { // manómetro gas
      g.fillStyle = '#eef2f4'; g.fillRect(0, 0, w, h); g.strokeStyle = '#22262a'; g.lineWidth = 8; g.beginPath(); g.arc(w / 2, h / 2, 50, 0, 7); g.stroke();
      g.strokeStyle = '#e63946'; g.lineWidth = 4; g.beginPath(); g.moveTo(w / 2, h / 2); g.lineTo(w / 2 + 32, h / 2 - 22); g.stroke();
      g.fillStyle = '#222'; g.font = '700 13px system-ui, sans-serif'; g.textAlign = 'center'; g.fillText('12 BAR', w / 2, h - 16); return;
    }
    if (i === 11) return cart('#3a2c0e', '#ffe066', '☣ RED GAS HALÓN · S9/S10', 'Rueda de PURGA MANUAL', '#ffe066');
    if (i === 12) return cart('#1d2d22', '#a8e61d', 'ARMERO · MÁSCARAS', 'Protección Gas Halón', '#a8e61d');
    if (i === 13) return cart('#1e2a22', '#d8d0be', 'PIZARRA TÁCTICA · S6', '6 metralletas · Clave 00:00');
    if (i === 14) { // sismógrafo S7
      g.fillStyle = '#0c1816'; g.fillRect(0, 0, w, h); g.strokeStyle = '#5fe08a'; g.lineWidth = 2; g.beginPath();
      for (let x = 8; x < w - 8; x += 6) g.lineTo(x, h / 2 + Math.sin(x * .25) * (x > 120 && x < 180 ? 34 : 7)); g.stroke();
      g.fillStyle = '#5fe08a'; g.font = '700 12px system-ui, sans-serif'; g.fillText('SISMÓGRAFO MURO ESTE', 12, 18); return;
    }
    return cart('#3a1a1c', '#ff9f1c', '▲ MONTACARGAS M1', 'Sube a Almacén de Peines');
  });
}

function creaMonitoresS7(K) {
  const monTex = K.tex('s_monitores', 512, 256, (g, w, h) => {
    g.fillStyle = '#0c1418'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 16; i++) {
      const x = (i % 4) * 128 + 4, y = (i / 4 | 0) * 64 + 4;
      g.fillStyle = i % 5 === 0 ? '#2b161a' : '#142a30'; g.fillRect(x, y, 120, 56);
      g.strokeStyle = '#4db8c4'; g.lineWidth = 1.5; g.strokeRect(x, y, 120, 56);
      g.fillStyle = '#9fe0e6'; g.font = '700 11px system-ui, sans-serif'; g.fillText('CÁM ' + (i + 1) + ' · LIVE', x + 6, y + 16);
    }
  });
  TUNEL_M.monitores = monTex;
  K.lamina(12.0, 2.2, -14.78, 4.8, 1.85, 0, monTex, { brilla: true });
}

function amueblaBovedaYMetro(K, focos) {
  const seg = gfx.low ? 6 : 12;

  /* ---------- S10 · BÓVEDA CERO · ARCHIVO DE SECRETOS DE ESTADO ---------- */
  // Tiras LED doradas en el suelo técnico formando ejes hacia el centro de la bóveda
  K.luz(13.0, .02, -21.0, 12.2, .015, .08, '#ffd166');
  K.luz(13.0, .02, -21.0, .08, .015, 10.2, '#ffd166');
  // Estanterías acorazadas ignífugas llenas de expedientes en paredes Norte y Sur
  estanteriaArchivo(K, 13.0, -26.55, 0, 5.4, 2.5);
  estanteriaArchivo(K, 13.0, -15.45, Math.PI, 5.4, 2.5);
  // 6 Boquillas de Gas Halón en el techo + tubería verde lima
  K.c(13.0, 4.15, -21.0, .18, .18, 11.2, '#a8e61d', false, 'metal');
  for (const sx of [9.0, 13.0, 17.0]) for (const sz of [-25.0, -17.0]) {
    K.cil(sx, 4.05, sz, .16, .24, .35, '#a8e61d', 8, 'metal');
    K.luz(sx, 4.02, sz, .14, .04, .14, '#ffb84a');
  }
  // 4 Cápsulas/Vitrinas de Alta Seguridad con piezas 3D diferenciadas
  SECRETOS_S.forEach((sec, idx) => {
    K.cil(sec.x, 0, sec.z, .68, .74, 1.02, '#22282e', 8, 'metal');
    K.cil(sec.x, 1.02, sec.z, .72, .72, .06, '#c8a24a', 8, 'mu_oro');
    for (const dx of [-.48, .48]) for (const dz of [-.48, .48]) K.c(sec.x + dx, 1.08, sec.z + dz, .04, 1.05, .04, '#c8a24a', false, 'mu_oro');
    K.c(sec.x, 2.13, sec.z, 1.04, .06, 1.04, '#22282e', false, 'metal');
    K.luz(sec.x, 2.1, sec.z, .55, .02, .55, '#fff0c4');
    K.solido(sec.x, sec.z, 1.4, 1.4, 1.2);
    // Objeto 3D único y reconocible en cada cápsula
    const gObj = new THREE.Group(); gObj.position.set(sec.x, 1.12, sec.z);
    if (idx === 0) { // Tubo cilíndrico de latón sellado (Escorial 1939)
      const t = new THREE.Mesh(new THREE.CylinderGeometry(.1, .1, .56, 10), new THREE.MeshLambertMaterial({ color: lin('#d4af37') }));
      t.rotation.z = Math.PI / 2; t.position.y = .14; gObj.add(t);
    } else if (idx === 1) { // Códice abierto sobre atril
      const l = new THREE.Mesh(new THREE.BoxGeometry(.54, .08, .4), new THREE.MeshLambertMaterial({ color: lin('#f2e6c8') }));
      l.rotation.x = .35; l.position.y = .2; gObj.add(l);
    } else if (idx === 2) { // Maletín blindado del Consorcio con LED azul
      const m = new THREE.Mesh(new THREE.BoxGeometry(.56, .22, .42), new THREE.MeshLambertMaterial({ color: lin('#1e242a') }));
      m.position.y = .14; gObj.add(m);
      const led = new THREE.Mesh(new THREE.BoxGeometry(.18, .04, .04), new THREE.MeshBasicMaterial({ color: lin('#4cc9f0'), toneMapped: false }));
      led.position.set(0, .26, .18); gObj.add(led);
    } else { // Lienzo oculto en caballete pequeño
      const q = new THREE.Mesh(new THREE.BoxGeometry(.52, .64, .05), new THREE.MeshLambertMaterial({ color: lin('#c8a24a') }));
      q.rotation.x = -.18; q.position.y = .36; gObj.add(q);
    }
    K.suelto(sec.x, sec.z, gObj);
    TUNEL_M.secretos[sec.id] = gObj;
    focos.push({ x: sec.x, y: 3.6, z: sec.z, c: '#ffe8a8', i: 9, al: 6 });
  });
  const rotBov = K.tex('s_rot_bov_tex', 512, 96, (g, w, h) => {
    g.fillStyle = '#3a0d12'; g.fillRect(0, 0, w, h); g.strokeStyle = '#ffd166'; g.lineWidth = 4; g.strokeRect(4, 4, w - 8, h - 8);
    g.fillStyle = '#ffd166'; g.textAlign = 'center'; g.font = '700 22px system-ui, sans-serif'; g.fillText('BÓVEDA CERO · SECRETOS DE ESTADO', w / 2, 36);
    g.fillStyle = '#f2ead8'; g.font = '14px system-ui, sans-serif'; g.fillText('SISTEMA ACTIVO DE INUNDACIÓN POR GAS HALÓN', w / 2, 70);
  });
  K.lamina(13.0, 3.65, -26.8, 4.4, .82, 0, rotBov);
  // Archivador hidráulico + pistones + malla de gas
  const arch = new THREE.Mesh(new THREE.BoxGeometry(.48, 2.35, 2.1), new THREE.MeshLambertMaterial({ color: lin('#444c54') }));
  arch.position.set(19.65, 1.18, -21.0); K.suelto(19.2, -21.0, arch); TUNEL_M.archivador = arch;
  const gasM = new THREE.Mesh(new THREE.BoxGeometry(13.6, 3.6, 11.6), new THREE.MeshBasicMaterial({ color: lin('#88cc22'), transparent: true, opacity: 0, depthWrite: false, side: THREE.BackSide }));
  gasM.position.set(13.0, 2.0, -21.0); gasM.visible = false; K.suelto(13.0, -21.0, gasM); TUNEL_M.gasMalla = gasM;

  /* ---------- S12 · ANDÉN DEL METRO FANTASMA (1924) + CAMPAMENTO DE EXCAVACIÓN ---------- */
  // Vías con traviesas de madera y raíles de acero + borde de andén amarillo desgastado
  K.c(25.0, 0, -18.0, 9.2, .22, 1.85, '#2b2d30', false, 'mu_cemento');
  for (let x = 21.0; x <= 29.0; x += .8) K.c(x, .22, -18.0, .2, .06, 1.6, '#4a3525', false, 'mu_nogal');
  for (const z of [-18.45, -17.55]) K.c(25.0, .28, z, 9.2, .08, .08, '#7a7e82', false, 'metal');
  K.c(25.0, .02, -19.05, 9.2, .04, .18, '#c89b2b', false, 'liso');
  // Banco clásico de estación 1924 + farola de hierro fundido + escalera metálica de alcantarilla
  K.c(25.5, .42, -24.1, 2.4, .08, .58, '#6b462a', true, 'mu_nogal');
  K.c(25.5, .74, -24.38, 2.4, .42, .06, '#6b462a', false, 'mu_nogal');
  for (const dx of [-1.0, 1.0]) K.c(25.5 + dx, 0, -24.1, .08, .44, .56, '#262b30', false, 'metal');
  K.torno(28.4, 0, -24.1, [[0, 0], [.22, 0], [.14, .18], [.06, 2.4], [.18, 2.65], [0, 2.75]], '#262b30', seg, 'metal');
  K.luz(28.4, 2.65, -24.1, .28, .28, .28, '#ffe2a0');
  // Escalera vertical de alcantarilla en pared Este (29.7, -21.0)
  for (const dz of [-.26, .26]) K.c(29.72, 0, -21.0 + dz, .06, 3.4, .06, '#5a6268', false, 'metal');
  for (let y = .35; y < 3.3; y += .38) K.c(29.72, y, -21.0, .06, .04, .52, '#6c747a', false, 'metal');
  // Campamento de excavación del túnel: perforadora en trípode, foco halógeno, carretilla de escombros y puntales apilados
  K.c(22.6, .68, -22.5, .95, .28, .28, '#d4a62a', true, 'metal'); // perforadora
  K.cil(22.0, .72, -22.5, .04, .02, .75, '#8a9298', 6, 'metal');
  K.c(22.6, 0, -22.5, .12, .68, .12, '#3a4046', false, 'metal');
  K.c(23.8, 0, -23.6, .1, 1.45, .1, '#c89b2b', false, 'metal'); // trípode foco de obra
  K.luz(23.8, 1.5, -23.6, .34, .22, .12, '#fff5cc');
  focos.push({ x: 23.2, y: 1.7, z: -22.0, c: '#ffe8b0', i: 13, al: 9 });
  K.c(24.2, .25, -20.0, .95, .36, .62, '#5a6268', true, 'metal'); // carretilla con escombros
  K.bola(24.2, .62, -20.0, .38, .24, .28, '#6e523a', 6, 'liso');
  for (let i = 0; i < 4; i++) K.c(23.0, .08 + i * .14, -24.2, 1.8, .12, .16, '#8a623c', false, 'mu_nogal'); // puntales apilados
  const rotMet = K.tex('s_rot_met_tex', 512, 96, (g, w, h) => {
    g.fillStyle = '#f2f0e8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#1d4e89'; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8);
    g.fillStyle = '#1d4e89'; g.textAlign = 'center'; g.font = '700 24px Georgia, serif'; g.fillText('ESTACIÓN PRADO · 1924 (CLAUSURADA)', w / 2, 38);
    g.fillStyle = '#4a5568'; g.font = '14px system-ui, sans-serif'; g.fillText('FRENTE DE EXCAVACIÓN → BÓVEDA CERO (3,5 m)', w / 2, 72);
  });
  K.lamina(25.0, 2.55, -24.8, 4.2, .8, 0, rotMet);

  // 4 Bloques excavables y 4 marcos de entibado de madera 3D (usando material compartido!)
  const matBloq = new THREE.MeshLambertMaterial({ color: lin('#5e402c') });
  const matEnt = new THREE.MeshLambertMaterial({ color: lin('#8a623c') });
  for (let i = 0; i < 4; i++) {
    const bx = 21.55 - i * .44;
    const bloq = new THREE.Mesh(new THREE.BoxGeometry(.44, 2.4, 2.1), matBloq);
    bloq.position.set(bx, 1.2, -21.0); K.suelto(22.0, -21.0, bloq); TUNEL_M.bloques.push(bloq);
    const ent = new THREE.Group(); ent.position.set(bx, 0, -21.0); ent.visible = false;
    for (const sz of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(.12, 2.4, .12), matEnt); p.position.set(0, 1.2, sz * 1.02); ent.add(p); }
    const viga = new THREE.Mesh(new THREE.BoxGeometry(.14, .14, 2.18), matEnt); viga.position.set(0, 2.38, 0); ent.add(viga);
    K.suelto(22.0, -21.0, ent); TUNEL_M.entibado.push(ent);
  }
}

function amueblaSotano(K, focos) {
  TUNEL_M.bloques.length = 0; TUNEL_M.entibado.length = 0; TUNEL_M.secretos = {};
  creaAtlasSotano(K);
  amueblaAntiguoYOficinas(K, focos);
  amueblaSeguridadS(K, focos);
  creaMonitoresS7(K);
  amueblaBovedaYMetro(K, focos);
}

export { TUNEL_M, amueblaSotano };
