/* S3 · Oficinas subterráneas: cuatro puestos vividos, el rincón del café, archivadores a reventar,
   falso techo de placas y moqueta. La sorpresa: la fotocopiadora. */
import { toast } from '../../nucleo/eventos.js';
import { Snd } from '../../motor/audio.js';
import { BJ, bjEn, bjLuces, bjPlano, bjZocalo } from './bajo_comun.js';
import { bjAbrigo, bjArchivo, bjFlexo, bjPila, bjPlanta, bjSilla, bjTaza } from './bajo_muebles.js';
import { bjArchivador, bjCafe, bjCopiadora, bjPuesto, bjTecho } from './bajo_enseres.js';

function bjOficinas(K, focos, pap, pant) {
  const id = 's_oficinas';
  bjPlano(K, id, 'mc_moqueta', -5.85, 5.85, -5.85, 3.85, .008, 2, '#6d7688');
  bjTecho(K, id, 3.24, [[-3, -3.5], [0, -3.5], [3, -3.5], [-3, -1], [3, -1], [-3, 1.8], [0, 1.8], [3, 1.8]], '#eef4ff');
  // zócalo pintado, listón de sillas y rodapié
  bjZocalo(K, id, 0, .1, .045, '#23262b', 'liso'); bjZocalo(K, id, .1, .95, .014, '#5c7268', 'mc_cemento', 1.2); bjZocalo(K, id, .95, 1.02, .045, '#8a6a48', 'mu_nogal');

  const puestos = [
    [-3.2, -2.5, 0, 'catalogo', '#2a5a70', '#4a5a3a', '#b23a2a', 0], [2.8, -2.5, 0, 'correo', '#3a3e48', null, '#2f6a8a', 1],
    [-3.2, 1.4, Math.PI, 'hoja', '#6a2a34', '#22304a', '#e8e2d6', 2], [2.8, 1.4, Math.PI, 'solitario', '#2f5a44', '#6a4a2a', '#e0b02a', 3],
  ];
  for (const p of puestos) bjPuesto(bjEn(K, p[0], p[1], p[2]), pap, pant, { pantalla: p[3], silla: p[4], chaqueta: p[5], taza: p[6], n: p[7] });
  // la tarjeta de seguridad, colgando de su cinta sobre la primera mesa
  const T = bjEn(K, -2.4, -2.2, .4);
  T.b(0, .768, 0, .13, .008, .085, '#f2f2ee'); T.b(-.03, .776, 0, .04, .003, .05, '#3ee6e0', 'luz'); T.b(.025, .776, -.015, .055, .002, .012, '#1a2a3a'); T.b(.025, .776, .012, .055, .002, .006, '#8a8f96');
  T.curva([[.06, .772, 0], [.12, .772, .05], [.06, .772, .12], [-.05, .772, .08], [.03, .772, .02]], .005, '#c0262c', 'liso', 16, 4);

  bjArchivo(bjEn(K, -5.62, -4.2, Math.PI / 2), 2.5, 2.35); bjArchivo(bjEn(K, 5.62, -4.2, -Math.PI / 2), 2.5, 2.35); bjArchivo(bjEn(K, 5.62, 1.6, -Math.PI / 2), 2.4, 2.35);
  // cajas y legajos encima de las estanterías
  for (const [x, z, a] of [[-5.62, -4.2, Math.PI / 2], [5.62, -4.2, -Math.PI / 2], [5.62, 1.6, -Math.PI / 2]]) {
    const S = bjEn(K, x, z, a);
    for (const [u, w, h, g] of [[-.8, .5, .3, .06], [-.2, .42, .24, -.1], [.62, .55, .34, .03]]) { S.g(u, 2.36 + h / 2, 0, w, h, .36, '#a8865a', 'liso', g); pap.pared(S, 'folio3', u, 2.36 + h * .5, .186 + Math.abs(g) * w * .5, .14, .12, 0, g); }
  }
  for (const [x, abierto] of [[-3.45, -1], [-2.8, 1], [4.0, -1], [4.65, 2], [5.3, -1]]) bjArchivador(bjEn(K, x, 3.55, Math.PI), pap, abierto);
  const P1 = bjEn(K, 4.6, 3.55, Math.PI); bjPlanta(P1, -.65, 0, .5, 1.36); bjPila(P1, pap, .1, 1.36, 0, 5, .2, 'folio2');
  bjCafe(bjEn(K, -4.8, 3.42, Math.PI), pap);
  bjCopiadora(bjEn(K, 2.25, 3.42, Math.PI), pap);
  bjPlanta(bjEn(K, -5.4, -5.35, 0), 0, 0, 1.2); bjPlanta(bjEn(K, 1.95, -5.4, 0), 0, 0, .9);
  // fuente de agua
  const F = bjEn(K, -5.5, 2.2, Math.PI / 2); F.b(0, 0, 0, .36, .98, .36, '#d8dcdf', 'metal'); F.b(0, .7, .19, .24, .2, .02, '#383e44'); F.b(-.05, .82, .2, .03, .04, .03, '#3a7ad6'); F.b(.05, .82, .2, .03, .04, .03, '#d8443a'); F.cil(0, .98, 0, .07, .07, .08, '#cfd8e0', 10); F.torno(0, 1.06, 0, [[0, 0], [.06, 0], [.15, .06], [.15, .4], [.11, .44], [0, .44]], '#cfeaff', 'mc_roca', 16); F.sol(0, 0, .36, .36, 1.1);
  // perchero de pie con abrigos y paraguas
  const H = bjEn(K, -5.45, .75, Math.PI / 2);
  H.cil(0, 0, 0, .22, .22, .03, '#2a1c12', 16, 'mu_nogal'); H.cil(0, .03, 0, .025, .025, 1.75, '#5a3a22', 8, 'mu_nogal'); for (const s of [-1, 1]) H.tubo([0, 1.7, 0], [s * .24, 1.8, .04], .014, '#5a3a22', 'mu_nogal', 6);
  bjAbrigo(H, -.2, 1.8, -.02, '#3a3f4a', '#a8323a'); bjAbrigo(H, .2, 1.78, -.02, '#7a6448'); H.sol(0, 0, .6, .5, 1.8);
  // papeleras con bolas de papel
  for (const [x, z] of [[-1.9, -2.3], [4.1, -2.2], [-1.95, 1.3], [4.1, 1.1]]) { const B = bjEn(K, x, z, 0); B.torno(0, 0, 0, [[0, .01], [.11, .01], [.14, .34], [.13, .34], [.105, .03], [0, .03]], '#33383e', 'metal', 12); for (const [u, f, y] of [[0, 0, .08], [.05, .03, .14], [-.04, -.03, .2]]) B.bola(u, y, f, .045, .04, .045, '#e8e4d8', 'liso', 6); }
  // en las paredes: corcho, reloj, calendario, planos y el aviso de seguridad
  const C = bjEn(K, -5.83, 2.9, Math.PI / 2); C.b(0, 1.28, 0, 1.56, 1.04, .03, '#5a3a22', 'mu_nogal'); pap.pared(C, 'corcho', 0, 1.8, .02, 1.48, .96);
  const N = bjEn(K, -2.1, 3.84, Math.PI); pap.pared(N, 'calendario', 0, 1.7, .005, .4, .52);
  const E = bjEn(K, -5.83, -2.55, Math.PI / 2); pap.pared(E, 'reloj', 0, 2.5, .01, .34, .34);
  const R = bjEn(K, 3.4, -5.83, 0); R.b(0, 1.25, 0, 1.36, 1.0, .02, '#2a2e34', 'metal'); pap.pared(R, 'plano', 0, 1.75, .014, 1.3, .93);
  const R2 = bjEn(K, -3.3, -5.83, 0); R2.b(0, 1.2, 0, .92, .7, .02, '#c9a24a', 'mc_oro'); pap.pared(R2, 'paisaje', 0, 1.55, .014, .86, .64);
  pap.pared(bjEn(K, 0, -5.83, 0), 'r_seguridad', 0, 2.78, .004, 1.9, .52);
  pap.pared(bjEn(K, 5.83, -1, -Math.PI / 2), 'r_seguridad', 0, 2.72, .004, 1.5, .4);
  pap.pared(bjEn(K, -5.83, -1, Math.PI / 2), 'r_direccion', 0, 2.72, .004, 1.5, .4);
  const X = bjEn(K, 5.62, -2.4, -Math.PI / 2); X.cil(0, .1, 0, .09, .09, .5, '#b3211c', 12, 'metal'); X.bola(0, .6, 0, .09, .06, .09, '#b3211c', 'metal', 10); X.cil(0, .63, 0, .025, .025, .08, '#1a1a1c', 8, 'metal'); X.b(0, 1.0, -.14, .26, .2, .01, '#c0262c');
  // un flexo encendido olvidado sobre las estanterías del fondo y una taza en el suelo
  bjFlexo(P1, -.2, 1.36, 0, '#8a2a22', -1); bjTaza(P1, .42, 1.36, -.05, '#2f6a8a', 2);
  bjSilla(bjEn(K, .2, -4.4, 2.3), '#4a4e58', false);
  let copias = 0, papel = 0, meta = 0;
  const hoja = new THREE.Group(); hoja.position.set(2.25, .9, 3.42); K.suelto(2.25, 3.42, hoja);
  const q = new THREE.PlaneGeometry(.26, .2); q.rotateX(-Math.PI / 2); q.rotateY(Math.PI);
  const uv = pap.uv('foto'), U = q.attributes.uv; [3, 2, 0, 1].forEach((i, k) => U.setXY(k, uv[i][0], uv[i][1]));
  const col = new Float32Array(12).fill(1); q.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const lam = new THREE.Mesh(q, K.OB.mats.mc_pap); lam.visible = false; hoja.add(lam);
  BJ.vivos.push(dt => { papel = Math.min(meta, papel + dt * .7); lam.visible = papel > .02; lam.position.x = -papel * .5; });
  BJ.usos.push({ x: 2.25, z: 2.75, r: .9, label: () => 'Hacer una fotocopia', run: () => { papel = 0; meta = 1; copias++; Snd.metro('pago'); toast(copias === 1 ? 'La copiadora zumba y escupe… tu propia cara en blanco y negro.\nAlguien ha dejado el escáner abierto mirando hacia arriba.' : 'Copia ' + copias + '. Cada vez sales peor.', 4); } });

  bjLuces(focos, id, [[-3, 2.55, -3.3, '#eef4ff', 4.2, 6], [3, 2.55, -3.3, '#eef4ff', 4.2, 6], [0, 2.6, -1.2, '#eef4ff', 3.4, 6], [-3, 2.55, 1.8, '#f4f6ff', 4.2, 6], [3, 2.55, 1.8, '#f4f6ff', 4.2, 6], [-4.8, 2.2, 2.6, '#ffd9a0', 1.8, 3]]);
}

export { bjOficinas };
