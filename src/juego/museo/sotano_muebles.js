/* Mobiliario del Sótano del Museo del Prado:
   S1 Egipto, S2 Tesoro del Delfín, S3-S5 Oficinas y Gas Halón, S6 Armería (máscaras),
   S7 16 monitores, S10 Bóveda Cero (4 Secretos de Estado) y S12 Metro Fantasma + bloques del túnel. */
import { SECRETOS_S } from '../../contenido/museo_sotano.js';
import { gfx, lin } from '../../motor/gfx.js';

const TUNEL_M = { bloques: [], entibado: [], archivador: null, monitores: null, gasMalla: null, secretos: {} };

function rotuloSot(K, id, x, y, z, w, h, a, t1, t2, fondo = '#1a2026', fg = '#f2ead8') {
  const tex = K.tex(id, 384, 96, (g, W, H) => {
    g.fillStyle = fondo; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#d4a62a'; g.lineWidth = 4; g.strokeRect(4, 4, W - 8, H - 8);
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '700 22px system-ui, sans-serif'; g.fillText(t1, W / 2, t2 ? 34 : H / 2, W - 20);
    if (t2) { g.fillStyle = '#c8c4b8'; g.font = '14px system-ui, sans-serif'; g.fillText(t2, W / 2, 68, W - 20); }
  });
  K.lamina(x, y, z, w, h, a, tex);
}

function amueblaSotano(K, focos) {
  const seg = gfx.low ? 6 : 12;
  TUNEL_M.bloques.length = 0; TUNEL_M.entibado.length = 0; TUNEL_M.secretos = {};

  // S1 · EGIPTO Y ANTIGÜEDAD: Escalera de subida a Rotonda (E1), sarcófago y columnas papiriformes
  for (let i = 0; i < 6; i++) K.c(0, i * .22, 14.2 + i * .26, 2.8, .22, .28, '#d8d0bf', false, 'mu_marmol');
  rotuloSot(K, 's_rot_sube', 0, 2.4, 15.8, 2.5, .52, Math.PI, '▲ PLANTA NOBLE', 'Escalera a Rotonda Norte', '#2b241c');
  // Sarcófago egipcio central sobre peana con jeroglíficos
  K.c(0, 0, 9.6, 1.5, .5, 2.8, '#5a4d3c', true, 'mu_piedra');
  K.c(0, .5, 9.6, 1.05, .72, 2.25, '#8c724c', false, 'mu_egipto');
  K.c(0, 1.22, 9.6, 1.12, .16, 2.34, '#c8a24a', false, 'mu_oro');
  const pPap = [[0, 0], [.36, 0], [.28, .24], [.22, 3.6], [.34, 4.1], [.28, 4.35], [0, 4.35]];
  for (const sx of [-4.2, 4.2]) for (const sz of [6.5, 12.5]) { K.torno(sx, 0, sz, pPap, '#c9b28a', seg, 'mu_egipto'); K.solido(sx, sz, .7, .7, 4.4); }
  focos.push({ x: 0, y: 4.1, z: 9.6, c: '#ffe3ad', i: 14, al: 10 });

  // S2 · TESORO DEL DELFÍN: vitrinas acorazadas con copas torneadas + falso fondo al conducto S11
  const pCopa = [[0, 0], [.14, 0], [.05, .14], [.04, .32], [.18, .48], [.2, .64], [.14, .68], [0, .68]];
  for (const [vx, vz] of [[-12, 11], [-9.2, 13.4], [-14.8, 13.4], [-16.2, 7.6]]) {
    K.c(vx, 0, vz, 1.2, 1.05, 1.2, '#2d2924', true, 'mu_ebano');
    K.torno(vx, 1.08, vz, pCopa, '#d4af37', seg, 'mu_oro');
    K.c(vx, 1.06, vz, 1.14, .95, 1.14, '#bfe0e6', false, 'liso'); // urna protectora
  }
  rotuloSot(K, 's_rot_delf', -12, 2.6, 15.82, 2.6, .5, Math.PI, 'TESORO DEL DELFÍN', 'Orfebrería y Cristal de Roca', '#2c2920');

  // S3 · OFICINAS SUBTERRÁNEAS: escritorios, tarjeta de acceso y estanterías
  for (const x of [-3.2, 2.8]) {
    K.c(x, 0, -2.5, 2.2, .76, 1.0, '#6a4b30', true, 'mu_nogal');
    K.c(x, .76, -2.7, .48, .34, .06, '#1f262c', false, 'liso');
  }
  K.c(-2.2, .77, -2.2, .16, .02, .1, '#3ee6e0', false, 'luz'); // tarjeta brillante en la mesa
  rotuloSot(K, 's_rot_seg', 0, 2.6, -5.82, 2.8, .5, 0, 'ÁREA DE SEGURIDAD ×2', 'Acceso restringido · Tarjeta obligatoria', '#5a161c', '#ffd166');

  // S4 · DIRECCIÓN SUBTERRÁNEA: mesa noble, caja fuerte con código rotatorio y llegada Trampilla T1
  K.c(-11.5, 0, -1.2, 2.6, .78, 1.2, '#4e2e1b', true, 'mu_nogal');
  K.c(-14.6, 0, -3.5, 1.1, 1.4, .95, '#394047', true, 'metal');
  K.luz(-14.04, 1.05, -3.5, .04, .14, .22, '#5fe08a');
  rotuloSot(K, 's_rot_t1', -15.2, 2.3, 3.82, 2.2, .48, Math.PI, '▲ TRAMPILLA 1819', 'Sube al Taller de Restauración', '#2b3a30');

  // S5 · CLIMATIZACIÓN Y VÁLVULAS DE GAS HALÓN: 3 depósitos presurizados amarillos + rueda de purga
  for (let i = 0; i < 3; i++) {
    const gx = -14.8 + i * 2.1;
    K.cil(gx, 0, -13.6, .58, .58, 2.5, '#d4a62a', seg, 'metal');
    K.solido(gx, -13.6, 1.2, 1.2, 2.5);
  }
  // tubería de gas y rueda roja de purga manual en (-11.5, -13.2)
  K.cil(-11.5, 2.6, -10.5, .14, .14, 6.2, '#a8e61d', 8, 'metal');
  K.torno(-11.5, 1.25, -12.7, [[0, 0], [.28, 0], [.28, .08], [.22, .08], [.22, .02], [0, .02]], '#e63946', 10, 'metal');
  rotuloSot(K, 's_rot_gas', -11.5, 2.3, -14.82, 3.0, .58, 0, '☣ RED DE GAS HALÓN · S9/S10', 'Rueda de PURGA MANUAL de emergencia', '#3a2c0e', '#ffe066');

  // S6 · CUARTEL Y ARMERÍA TÁCTICA: taquillas, mesa táctica y armero con Máscaras Antigás
  K.c(12.0, 0, -.5, 3.0, .82, 1.4, '#363c42', true, 'metal');
  for (let i = 0; i < 5; i++) K.c(16.8, 0, -4.2 + i * 1.1, .65, 2.1, .95, '#3b454e', true, 'metal');
  K.c(15.5, 0, 3.4, 2.2, 1.8, .65, '#2b3238', true, 'metal');
  K.luz(15.5, 1.4, 3.06, 1.6, .08, .04, '#a8e61d');
  rotuloSot(K, 's_rot_arm', 15.5, 2.15, 3.06, 2.0, .44, Math.PI, 'ARMERO · MÁSCARAS ANTIGÁS', 'Equipo táctico contra Gas Halón', '#1d2d22', '#a8e61d');

  // S7 · CENTRO NEURÁLGICO: muro de 16 monitores en vivo + consola + montacargas M1
  K.c(12.0, 0, -13.6, 4.4, .92, 1.1, '#262c32', true, 'metal');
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
  K.lamina(12.0, 2.15, -14.78, 4.6, 1.8, 0, monTex, { brilla: true });
  rotuloSot(K, 's_rot_m1', 16.2, 2.2, -6.18, 2.1, .46, Math.PI, '▲ MONTACARGAS M1', 'Sube a Almacén de Peines', '#3a1a1c');

  // S10 · BÓVEDA CERO: 4 Secretos de Estado en vitrinas blindadas + archivador hidráulico + niebla de gas
  for (const sec of SECRETOS_S) {
    K.c(sec.x, 0, sec.z, 1.25, 1.05, 1.25, '#262b30', true, 'metal');
    const obj = new THREE.Mesh(new THREE.BoxGeometry(.52, .32, .38), new THREE.MeshLambertMaterial({ color: lin('#ffd166') }));
    obj.position.set(sec.x, 1.25, sec.z);
    K.suelto(sec.x, sec.z, obj);
    TUNEL_M.secretos[sec.id] = obj;
    focos.push({ x: sec.x, y: 3.6, z: sec.z, c: '#ffe8a8', i: 9, al: 6 });
  }
  rotuloSot(K, 's_rot_bov', 13.0, 3.6, -26.8, 4.2, .72, 0, 'BÓVEDA CERO · ARCHIVO DE SECRETOS DE ESTADO', 'SISTEMA ACTIVO DE INUNDACIÓN POR GAS HALÓN', '#3a0d12', '#ffd166');
  // Archivador hidráulico ocultando el boquete del túnel en (19.65, -21.0)
  const arch = new THREE.Mesh(new THREE.BoxGeometry(.48, 2.35, 2.1), new THREE.MeshLambertMaterial({ color: lin('#444c54') }));
  arch.position.set(19.65, 1.18, -21.0);
  K.suelto(19.2, -21.0, arch);
  TUNEL_M.archivador = arch;
  // Malla translúcida de Gas Halón que sube cuando se inunda la bóveda
  const gasM = new THREE.Mesh(new THREE.BoxGeometry(13.6, 3.6, 11.6), new THREE.MeshBasicMaterial({ color: lin('#88cc22'), transparent: true, opacity: 0, depthWrite: false, side: THREE.BackSide }));
  gasM.position.set(13.0, 2.0, -21.0); gasM.visible = false;
  K.suelto(13.0, -21.0, gasM);
  TUNEL_M.gasMalla = gasM;

  // S12 · ANDÉN DEL METRO FANTASMA Y TÚNEL EXCAVABLE (4 bloques de tierra/ladrillo + entibado 3D)
  K.c(25.0, 0, -18.0, 8.8, .35, 1.8, '#363b40', false, 'mu_cemento'); // vía hundida
  for (const z of [-18.4, -17.6]) K.c(25.0, .36, z, 8.8, .08, .08, '#7a7e82', false, 'metal');
  rotuloSot(K, 's_rot_met', 25.0, 2.5, -24.8, 3.8, .68, 0, 'ESTACIÓN FANTASMA · PRADO 1924', 'Acceso a muro Este de Bóveda Cero (3,5 m)', '#162436', '#66d9ff');
  rotuloSot(K, 's_rot_esc', 29.8, 2.2, -21.0, 2.0, .5, -Math.PI / 2, '▲ SALIDA A SUPERFICIE', 'Alcantarilla Paseo del Prado', '#1b3a2e', '#7ee8a2');
  // 4 bloques excavables en x = 20.1 .. 21.7 (se retiran uno a uno al avanzar 25/50/75/100 %)
  for (let i = 0; i < 4; i++) {
    const bx = 21.55 - i * .44;
    const bloq = new THREE.Mesh(new THREE.BoxGeometry(.44, 2.4, 2.1), new THREE.MeshLambertMaterial({ color: lin(i % 2 ? '#5a3d2b' : '#6c4934') }));
    bloq.position.set(bx, 1.2, -21.0);
    K.suelto(22.0, -21.0, bloq);
    TUNEL_M.bloques.push(bloq);
    // marco de entibado de madera que aparece cuando se retira el bloque
    const ent = new THREE.Group(); ent.position.set(bx, 0, -21.0); ent.visible = false;
    const mEnt = new THREE.MeshLambertMaterial({ color: lin('#8a623c') });
    for (const sz of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(.12, 2.4, .12), mEnt); p.position.set(0, 1.2, sz * 1.02); ent.add(p); }
    const viga = new THREE.Mesh(new THREE.BoxGeometry(.14, .14, 2.18), mEnt); viga.position.set(0, 2.38, 0); ent.add(viga);
    K.suelto(22.0, -21.0, ent);
    TUNEL_M.entibado.push(ent);
  }
}

export { TUNEL_M, amueblaSotano };
