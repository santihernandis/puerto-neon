/* El Museo del Prado en marcha: carga diferida por salas, audioguía interactiva,
   cuadro torcido de Anselmo, copista dinámica y liberación de memoria al salir. */
import { clamp, pick } from '../../nucleo/utiles.js';
import { escucha, primera, toast } from '../../nucleo/eventos.js';
import { CUADROS_M, DICE_MUSEO, SITIOS_M } from '../../contenido/museo.js';
import { P, S, camPitch, camYaw, cambia, peds } from '../../nucleo/estado.js';
import { camera, scene } from '../../motor/escena.js';
import { LS } from '../../motor/luz_sala.js';
import { Snd } from '../../motor/audio.js';
import { back, closePanel, openPanel } from '../../motor/paneles.js';
import { talk } from '../robos.js';
import { bubble, hablar, nearPed } from '../../personajes/gestos.js';
import { creaKit } from '../banco/kit.js';
import { OX_M, PUE_M, SAL_M, hastaDondeM, pasoMuseo, rumboMuseo, salaDeM, seguroM, tapadoM } from './plano.js';
import { LIENZOS, cargaCuadrosSala, liberaCuadros } from './cuadros.js';
import { CAB_M, actualizaCaballete } from './muebles.js';
import { OBM, levantaMuseo, veSalasM } from './salas.js';
import { pueblaMuseo, vaciaGenteM, viajeroMuseo } from './personal.js';

const PRADO = {
  id: 'prado', ox: OX_M, oz: 0, W: 36, D: 28,
  boxes: [], dancers: [], gente: true, vivo: false,
  focos: [{ x: 0, y: 6.5, z: 0, c: '#fff3dc', i: 14, al: 12 }],
  mira: null, sentado: false, noche: false, linterna: null,
};

PRADO.piso = () => 0;
PRADO.paso = o => pasoMuseo(PRADO, o);
PRADO.rumbo = rumboMuseo;
PRADO.tapa = (a, b) => tapadoM(a, b);
PRADO.pisable = (x, z) => seguroM(x - OX_M, z);
PRADO.donde = () => { const s = salaDeM(P.x - OX_M, P.z); return s ? ' · ' + s.n : ''; };
PRADO.viajero = viajeroMuseo;

const esNocheM = () => S.time >= 21 || S.time < 8;
const CALLE_M = [];
function otrasSalasM(si) {
  for (const o of scene.children) if (o.userData.local) o.visible = si;
  if (si) { for (const o of CALLE_M) o.visible = true; CALLE_M.length = 0; }
  else for (const o of scene.children) if (o.isInstancedMesh && o.visible && o.material.type !== 'MeshBasicMaterial') { o.visible = false; CALLE_M.push(o); }
}

function preparaMuseo(sc, dependiente) {
  PRADO.g = new THREE.Group();
  PRADO.g.position.set(OX_M, 0, 0);
  PRADO.g.visible = false;
  sc.add(PRADO.g);
  PRADO.clerk = dependiente;
  PRADO.clerkShirt = '#2b3648';
  dependiente.position.set(OX_M - 4.15, 0, 11.2);
  dependiente.rotation.y = Math.PI / 2;
  sc.add(dependiente);
  return PRADO;
}

PRADO.alEntrar = () => {
  if (!OBM.raiz) {
    PRADO.boxes.length = 0;
    levantaMuseo(PRADO.g, ob => creaKit(ob, { OX: OX_M, alto_: () => 0, sala_: salaDeM, cajas: PRADO.boxes, tope: 7.4 }));
    PRADO.focos = OBM.focos;
    PRADO.luzZ = [-14, 14];
    PRADO.claraboya = [-2.6, -10.5, 2.6, 10.5, 7.6];
    PRADO.tapaLuz = (a, b) => {
      const p = salaDeM(a.x - OX_M, a.z), q = salaDeM(b.x - OX_M, b.z);
      if (!q) return true;
      if (p === q) return false;
      return !p || !p.px.some(d => d.a === q || d.b === q) || tapadoM(a, b);
    };
    PRADO.luz = null;
  }
  otrasSalasM(false);
  PRADO.g.visible = PRADO.vivo = true;
  PRADO.mira = null;
  PRADO.sentado = false;
  P.mx = undefined;
  cambia.camPitch(.16);
  cargaCuadrosSala('galeria');
  actualizaCaballete(S.time);
  pueblaMuseo(PRADO, esNocheM());
};

function apagaMuseo() {
  otrasSalasM(true);
  vaciaGenteM(PRADO);
  liberaCuadros();
  PRADO.vivo = PRADO.g.visible = false;
  PRADO.mira = null;
  PRADO.sentado = false;
  LS.corte = 1;
  P.mx = undefined;
}

function cuadroCercano(x, z) {
  let mejor = null, dMin = 3.2;
  for (const item of LIENZOS) {
    const c = item.def, s = Math.sin(c.a), k = Math.cos(c.a);
    const fx = c.x + s * (c.w > 2 ? 2.1 : 1.35), fz = c.z + k * (c.w > 2 ? 2.1 : 1.35);
    const d = Math.hypot(x - fx, z - fz);
    if (d < dMin) { dMin = d; mejor = item; }
  }
  return mejor;
}

function inspeccionaCuadro(item) {
  const c = item.def;
  PRADO.mira = item;
  Snd.metro('pago');
  const botones = [{ t: 'Buscar detalle en la obra', main: true, f: () => { closePanel(); toast(c.detalle, 5.5); } }];
  if (c.anselmo) {
    const torcido = Math.abs(item.angObj) > .01;
    botones.push({
      t: torcido ? 'Enderezar el cuadro' : 'Volver a torcerlo (como Anselmo en 1971)',
      f: () => {
        item.angObj = torcido ? 0 : c.rotZ;
        closePanel(); Snd.metro('puertas');
        toast(torcido
          ? 'Lo enderezas despacio. Tras la esquina asoma una muesca grabada: «Anselmo · 1971».'
          : 'Lo dejas con sus 2,5 grados exactos. Anselmo sonreiría desde la Plaza Mayor.', 4.5);
      },
    });
  }
  botones.push(back('Seguir paseando'));
  openPanel(c.titulo, `${c.autor} (${c.anio})\n${c.cartela}\n\n${c.guia}`, botones);
}

PRADO.contexto = () => {
  const x = P.x - OX_M, z = P.z, o = (label, run) => ({ label, run });
  if (PRADO.sentado) return o('Levantarse', () => { PRADO.sentado = false; PRADO.mira = null; P.sit = false; P.x = OX_M + 9.4; P.z = 0; P.mx = undefined; });
  if (z > 12.1 && Math.abs(x) < 2.5) return o('Salir a la calle', () => primera('salir de sala'));
  if (Math.hypot(x - SITIOS_M.taquilla[0], z - SITIOS_M.taquilla[1]) < 2.2) return o('Taquilla', () => talk(PRADO.place));
  if (Math.hypot(x - SITIOS_M.folletos[0], z - SITIOS_M.folletos[1]) < 1.8) return o('Coger un folleto', () => toast('Guía breve del Prado:\nGalería Central (Tiziano, El Greco, Rubens, Durero) y Sala de Las Meninas (Velázquez).', 4.5));
  if (Math.hypot(x - SITIOS_M.plano_museo[0], z - SITIOS_M.plano_museo[1]) < 2.2) return o('Mirar el plano del museo', () => toast('Planta noble abierta: Galería Central y Sala de Las Meninas.\nEn montaje: Salas Goya, Pinturas Negras, El Bosco y Restauración.', 4.5));
  if (Math.hypot(x - SITIOS_M.caballete[0], z - SITIOS_M.caballete[1]) < 2.1) {
    return o('Mirar el caballete de Amparo', () => toast([
      'Encaje a carboncillo de «Las hilanderas». Amparo acaba de preparar el lienzo esta mañana.',
      'Primeras manchas de ocre y azul: la luz del tapiz ya empieza a respirar.',
      'Veladuras casi terminadas. El barniz todavía brilla fresco en la rueca.',
      'El caballete descansa cubierto con una tela blanca hasta mañana a las ocho.',
    ][CAB_M.fase] || 'Estudio al óleo de Velázquez.', 4.5));
  }
  if (Math.hypot(x - SITIOS_M.banco_meninas[0], z - SITIOS_M.banco_meninas[1]) < 2.4) {
    return o('Sentarse frente a Las Meninas', () => {
      PRADO.sentado = true; P.x = OX_M + 12.55; P.z = 0; P.a = Math.PI / 2; P.mx = undefined;
      cambia.camYaw(Math.PI / 2); toast('Silencio en la sala. Velázquez te devuelve la mirada desde el fondo.', 4);
    });
  }
  const cua = cuadroCercano(x, z);
  if (cua) return o('Mirar: ' + cua.def.titulo, () => inspeccionaCuadro(cua));
  const v = nearPed();
  if (v && v.room === PRADO) {
    return { label: v.rolM === 'copista' ? 'Hablar con Amparo' : 'Hablar', ped: v, run: () => { const f = DICE_MUSEO[v.rolM]; if (f) bubble(v, pick(f)); else hablar(v); } };
  }
  return null;
};

function updateMuseo(dt) {
  if (P.inside !== PRADO) { if (PRADO.vivo) apagaMuseo(); return; }
  const x = P.x - OX_M, z = P.z;
  veSalasM(x, z);
  if (x > 1.5) cargaCuadrosSala('meninas');
  actualizaCaballete(S.time);
  const n = esNocheM();
  LS.corte = n ? .22 : 1;
  if (n !== PRADO.noche) pueblaMuseo(PRADO, n);
  for (const item of LIENZOS) {
    if (item.grupo && Math.abs(item.ang - item.angObj) > .0005) {
      item.ang += (item.angObj - item.ang) * Math.min(1, dt * 6);
      item.grupo.rotation.z = item.ang;
    }
  }
  if (PRADO.mira && !document.getElementById('panel')?.classList.contains('on')) PRADO.mira = null;
  if (PRADO.sentado) { P.sit = true; P.vx = P.vz = 0; P.a = Math.PI / 2; }
}

PRADO.camara = () => {
  if (PRADO.mira) {
    const c = PRADO.mira.def, s = Math.sin(c.a), k = Math.cos(c.a), distV = clamp(Math.max(c.w, c.h) * .95, 1.4, 3.6);
    camera.position.set(OX_M + c.x + s * distV, clamp(c.y, 1.35, 3.2), c.z + k * distV);
    camera.lookAt(OX_M + c.x, c.y, c.z);
    if (P.mesh) P.mesh.visible = false;
    return;
  }
  const ty = 1.62 - (PRADO.sentado ? .42 : 0), cp = Math.cos(camPitch);
  const dx = -Math.sin(camYaw) * cp, dz = -Math.cos(camYaw) * cp, dy = Math.sin(camPitch) * .8;
  const D = camera.aspect < 1 ? 5.2 : 4.4;
  const altos = PRADO.boxes.filter(b => b.h > 1.3 && Math.abs(b.x0 - P.x) < 12 && Math.abs(b.z0 - P.z) < 12);
  const d = hastaDondeM(P.x - OX_M, ty, P.z, dx, dy, dz, D, altos);
  camera.position.set(P.x + dx * d, clamp(ty + dy * d, .3, 4.3), P.z + dz * d);
  camera.lookAt(P.x - dx * 2, ty - dy * 1.2, P.z - dz * 2);
  if (P.mesh && !P.dead) P.mesh.visible = d > .7;
  if (camera.near !== .18) { camera.near = .18; camera.updateProjectionMatrix(); }
};

PRADO.mini = (g, proj) => {
  g.fillStyle = '#181412'; g.fillRect(0, 0, 224, 224);
  const caja = (x0, z0, x1, z1, c) => { g.fillStyle = c; g.beginPath(); [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].forEach(q => g.lineTo(...proj(OX_M + q[0], q[1]))); g.fill(); };
  for (const s of SAL_M) caja(s.x0 + .15, s.z0 + .15, s.x1 - .15, s.z1 - .15, s.id === 'galeria' ? '#7a3b3b' : '#526255');
  for (const p of PUE_M) caja(p.x - .3, p.z - p.w / 2, p.x + .3, p.z + p.w / 2, '#dfd6c4');
  caja(-1.6, 13.4, 1.6, 14.1, '#5fc98a');
  for (const c of CUADROS_M) { const q = proj(OX_M + c.x, c.z); g.fillStyle = c.estrella ? '#ffd166' : '#d6b062'; g.beginPath(); g.arc(q[0], q[1], c.estrella ? 4.5 : 2.8, 0, 7); g.fill(); }
  for (const p of peds) if (p.room === PRADO) { const q = proj(p.x, p.z); g.fillStyle = p.rolM && p.rolM.startsWith('vigilante') ? '#4db8ff' : '#f2ece0'; g.beginPath(); g.arc(q[0], q[1], 4, 0, 7); g.fill(); }
};

escucha('vida', updateMuseo);

export { preparaMuseo };
