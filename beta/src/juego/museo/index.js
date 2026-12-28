/* El Museo del Prado en marcha (Planta Noble 11 salas + Sótano Acorazado 12 salas):
   carga diferida de 25 obras PD-Art, tríptico 3D de El Bosco, Anselmo, copista dinámica,
   transiciones al sótano (E1, M1, T1) y liberación estricta de memoria al salir. */
import { clamp, pick } from '../../nucleo/utiles.js';
import { escucha, primera, toast } from '../../nucleo/eventos.js';
import { CUADROS_M, DICE_MUSEO, SITIOS_M } from '../../contenido/museo.js';
import { P, S, camPitch, camYaw, cambia } from '../../nucleo/estado.js';
import { camera, scene } from '../../motor/escena.js';
import { LS } from '../../motor/luz_sala.js';
import { places } from '../../mundo/world.js';
import { Snd } from '../../motor/audio.js';
import { back, closePanel, openPanel } from '../../motor/paneles.js';
import { talk } from '../robos.js';
import { bubble, hablar, nearPed } from '../../personajes/gestos.js';
import { creaKit } from '../banco/kit.js';
import { OX_M, PUE_M, SAL_M, hastaDondeM, pasoMuseo, rumboMuseo, salaDeM, seguroM, tapadoM } from './plano.js';
import { LIENZOS, cargaCuadrosSala, liberaCuadros } from './cuadros.js';
import { cargaEstatuas, liberaEstatuas } from './noble_estatuas.js';
import { nobleActualiza, nobleContexto } from './noble_sorpresas.js';
import { CAB_M, actualizaCaballete } from './muebles.js';
import { contextoAlas } from './alas_usos.js';
import { PEINE_M } from './alas_peines.js';
import { OBM, levantaMuseo, veSalasM } from './salas.js';
import { pueblaMuseo, vaciaGenteM, viajeroMuseo } from './personal.js';
import { PRADO_S, apagaSotano, entraSotano, preparaSotano, updateSotano } from './sotano.js';

const PRADO = {
  id: 'prado', ox: OX_M, oz: 0, W: 60, D: 28,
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

function subeDeSotano(x, z, a = 0) {
  PRADO_S.g.visible = false;
  PRADO.g.visible = PRADO.vivo = true;
  P.inside = PRADO; P.x = OX_M + x; P.z = z; P.y = 0; P.a = a; P.mx = undefined;
  cambia.camYaw(a); cambia.camPitch(.16);
  Snd.metro('puertas');
  toast('Planta Noble · Museo del Prado', 2.5);
}

function preparaMuseo(sc, dependiente) {
  PRADO.g = new THREE.Group(); PRADO.g.position.set(OX_M, 0, 0); PRADO.g.visible = false; sc.add(PRADO.g);
  PRADO.clerk = dependiente; PRADO.clerkShirt = '#2b3648';
  dependiente.position.set(OX_M - 4.15, 0, 11.2); dependiente.rotation.y = Math.PI / 2; sc.add(dependiente);
  preparaSotano(sc, subeDeSotano);
  return PRADO;
}

// da un paso de la obra; true cuando ya está entera
const OBRA_M = { pasos: null, hecha: false, t: 0 };
function obraMuseo() {
  if (OBRA_M.hecha) return true;
  if (!OBRA_M.pasos) {
    PRADO.boxes.length = 0;
    OBRA_M.pasos = levantaMuseo(PRADO.g, ob => creaKit(ob, { OX: OX_M, alto_: () => 0, sala_: salaDeM, cajas: PRADO.boxes, tope: 7.4 }));
  }
  if (!OBRA_M.pasos.next().done) return false;
  OBRA_M.hecha = true; OBRA_M.pasos = null;
  PRADO.focos = OBM.focos;
  PRADO.luzZ = [-35, 17];
  PRADO.claraboya = [-2.6, -10.5, 2.6, 10.5, 7.6];
  PRADO.tapaLuz = (a, b) => {
    const p = salaDeM(a.x - OX_M, a.z), q = salaDeM(b.x - OX_M, b.z);
    if (!q) return true;
    if (p === q) return false;
    return !p || !p.px.some(d => d.a === q || d.b === q) || tapadoM(a, b);
  };
  PRADO.luz = null;
  return true;
}
// a pie y cerca de la puerta se va levantando, un paso cada seis fotogramas
function adelantaObra(dt) {
  if (OBRA_M.hecha || P.inside || P.car || !PRADO.g || (OBRA_M.t -= dt) > 0) return;
  OBRA_M.t = .1;
  const q = OBRA_M.sitio || (OBRA_M.sitio = places.find(l => l.id === 'prado'));
  if (q && Math.hypot(P.x - q.x, P.z - q.z) < 34) obraMuseo();
}

PRADO.alEntrar = () => {
  while (!obraMuseo());
  otrasSalasM(false);
  PRADO.g.visible = PRADO.vivo = true;
  PRADO.mira = null; PRADO.sentado = false; P.mx = undefined;
  cambia.camPitch(.16);
  cargaCuadrosSala('galeria');
  cargaEstatuas(OBM);
  actualizaCaballete(S.time);
  pueblaMuseo(PRADO, esNocheM());
};

function apagaMuseo() {
  otrasSalasM(true);
  vaciaGenteM(PRADO);
  apagaSotano();
  liberaCuadros();
  liberaEstatuas();
  PRADO.vivo = PRADO.g.visible = false;
  PRADO.mira = null; PRADO.sentado = false;
  LS.corte = 1; P.mx = undefined;
}

function bajaASotano(x, z, a) {
  PRADO.g.visible = false;
  PRADO_S.place = PRADO.place;
  entraSotano(x, z, a);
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
  PRADO.mira = item; Snd.metro('pago');
  const botones = [{ t: 'Buscar detalle en la obra', main: true, f: () => { closePanel(); toast(c.detalle, 5.5); } }];
  if (c.anselmo) {
    const torcido = Math.abs(item.angObj) > .01;
    botones.push({
      t: torcido ? 'Enderezar el cuadro' : 'Volver a torcerlo (Anselmo 1971)',
      f: () => {
        item.angObj = torcido ? 0 : c.rotZ; closePanel(); Snd.metro('puertas');
        toast(torcido ? 'Lo enderezas despacio. Tras la esquina asoma grabada: «Anselmo · 1971».' : 'Lo dejas con sus 2,5 grados exactos.', 4.5);
      },
    });
  }
  if (c.triptico) {
    botones.push({
      t: item.abierto ? 'Cerrar alas del tríptico (ver grisalla)' : 'Abrir alas del tríptico',
      f: () => {
        item.abierto = !item.abierto; item.angObj = item.abierto ? .22 : Math.PI * .96;
        closePanel(); Snd.metro('puertas');
        toast(item.abierto ? 'Abres las alas: Paraíso, Jardín y el Infierno musical.' : 'Cierras el tríptico: aparece la Creación del Mundo en grisalla.', 4.5);
      },
    });
  }
  botones.push(back('Seguir paseando'));
  openPanel(c.titulo, `${c.autor} (${c.anio})\n${c.cartela}\n\n${c.guia}`, botones);
}

PRADO.contexto = () => {
  const x = P.x - OX_M, z = P.z, o = (label, run) => ({ label, run }), c = (a, b, r) => Math.hypot(x - a, z - b) < r;
  if (PRADO.sentado) return o('Levantarse', () => { PRADO.sentado = false; PRADO.mira = null; P.sit = false; P.x = OX_M + 9.4; P.z = 0; P.mx = undefined; });
  if (z > 12.1 && Math.abs(x) < 2.5) return o('Salir a la calle', () => primera('salir de sala'));
  // 3 nexos verticales hacia el Sótano (-6 m)
  if (c(...SITIOS_M.escalera_baja, 2.2)) return o('Bajar al Sótano · Arte Antiguo (-6 m)', () => bajaASotano(0, 12.6, Math.PI));
  if (c(...SITIOS_M.trampilla_rest, 1.9)) return o('Abrir Trampilla Secreta 1819 (baja a S4)', () => bajaASotano(-14.2, 2.2, Math.PI));
  if (c(...SITIOS_M.montacargas_baja, 2.1)) return o('Bajar en Montacargas a S7 Seguridad', () => bajaASotano(15.2, -8.2, Math.PI));
  if (c(...SITIOS_M.mesa_rest, 2.2)) return o('Examinar cuadro a medio limpiar', () => toast('Mitad barniz oxidado de 1780, mitad pigmento original limpio bajo luz fría.', 4.5));
  if (c(...SITIOS_M.peines, 2.2)) return o(PEINE_M.abierto ? 'Empujar peine metálico' : 'Sacar peine metálico de reserva', () => { PEINE_M.abierto = !PEINE_M.abierto; Snd.metro('puertas'); toast(PEINE_M.abierto ? 'El peine corre sobre el raíl mostrando obras en reserva.' : 'Devuelves el peine a su posición.'); });
  if (c(...SITIOS_M.taquilla, 2.2)) return o('Taquilla', () => talk(PRADO.place));
  if (c(...SITIOS_M.folletos, 1.8)) return o('Coger un folleto', () => toast('Guía del Prado: 11 salas de Planta Noble + Sótano de Arte Antiguo bajando por la Rotonda Norte.', 4.5));
  if (c(...SITIOS_M.plano_museo, 2.2)) return o('Mirar el plano del museo', () => toast('Abiertas las 11 salas de Planta Noble y la planta inferior de Arte Antiguo.', 4.5));
  if (c(...SITIOS_M.caballete, 2.1)) return o('Mirar el caballete de Amparo', () => toast(['Encaje a carboncillo de «Las hilanderas».', 'Primeras manchas de ocre y azul.', 'Veladuras casi terminadas.', 'Cubierto con tela blanca hasta mañana.'][CAB_M.fase] || 'Estudio al óleo.', 4.5));
  if (c(...SITIOS_M.banco_meninas, 2.4)) return o('Sentarse frente a Las Meninas', () => { PRADO.sentado = true; P.x = OX_M + 12.55; P.z = 0; P.a = Math.PI / 2; P.mx = undefined; cambia.camYaw(Math.PI / 2); toast('Silencio en la sala. Velázquez te devuelve la mirada.', 4); });
  const noble = nobleContexto(x, z, o);
  if (noble) return noble;
  const al = contextoAlas(x, z);
  if (al) return al;
  const cua = cuadroCercano(x, z);
  if (cua) return o('Mirar: ' + cua.def.titulo, () => inspeccionaCuadro(cua));
  const v = nearPed();
  if (v && v.room === PRADO) return { label: v.rolM === 'copista' ? 'Hablar con Amparo' : 'Hablar', ped: v, run: () => { const f = DICE_MUSEO[v.rolM]; if (f) bubble(v, pick(f)); else hablar(v); } };
  return null;
};

function updateMuseo(dt) {
  if (P.inside === PRADO_S) { updateSotano(dt); return; }
  if (P.inside !== PRADO) { if (PRADO.vivo || PRADO_S.vivo) apagaMuseo(); adelantaObra(dt); return; }
  const x = P.x - OX_M, z = P.z, s = salaDeM(x, z);
  veSalasM(x, z);
  if (s) {
    cargaCuadrosSala(s.id);
    for (const p of s.px) cargaCuadrosSala((p.a === s ? p.b : p.a).id);
  }
  actualizaCaballete(S.time);
  nobleActualiza(dt);
  const n = esNocheM(); LS.corte = n ? .22 : 1;
  if (n !== PRADO.noche) pueblaMuseo(PRADO, n);
  for (const item of LIENZOS) {
    if (item.alas && Math.abs(item.ang - item.angObj) > .002) {
      item.ang += (item.angObj - item.ang) * Math.min(1, dt * 4);
      item.alas[0].rotation.y = item.ang; item.alas[1].rotation.y = -item.ang;
    } else if (item.grupo && !item.alas && Math.abs(item.ang - item.angObj) > .0005) {
      item.ang += (item.angObj - item.ang) * Math.min(1, dt * 6);
      item.grupo.rotation.z = item.ang;
    }
  }
  if (PEINE_M.grupo) {
    PEINE_M.k += ((PEINE_M.abierto ? 1 : 0) - PEINE_M.k) * Math.min(1, dt * 4);
    PEINE_M.grupo.position.z = -31.0 + PEINE_M.k * 2.2;
  }
  if (PRADO.mira && !document.getElementById('panel')?.classList.contains('on')) PRADO.mira = null;
  if (PRADO.sentado) { P.sit = true; P.vx = P.vz = 0; P.a = Math.PI / 2; }
}

PRADO.camara = () => {
  if (PRADO.mira) {
    const c = PRADO.mira.def, s = Math.sin(c.a), k = Math.cos(c.a), distV = clamp(Math.max(c.w, c.h) * .95, 1.4, 3.8);
    camera.position.set(OX_M + c.x + s * distV, clamp(c.y, 1.35, 3.2), c.z + k * distV);
    camera.lookAt(OX_M + c.x, c.y, c.z);
    if (P.mesh) P.mesh.visible = false;
    return;
  }
  const ty = 1.62 - (PRADO.sentado ? .42 : 0), cp = Math.cos(camPitch);
  const dx = -Math.sin(camYaw) * cp, dz = -Math.cos(camYaw) * cp, dy = Math.sin(camPitch) * .8;
  const d = hastaDondeM(P.x - OX_M, ty, P.z, dx, dy, dz, camera.aspect < 1 ? 5.2 : 4.4, PRADO.boxes.filter(b => b.h > 1.3));
  camera.position.set(P.x + dx * d, clamp(ty + dy * d, .3, 4.3), P.z + dz * d);
  camera.lookAt(P.x - dx * 2, ty - dy * 1.2, P.z - dz * 2);
  if (P.mesh && !P.dead) P.mesh.visible = d > .7;
  if (camera.near !== .18) { camera.near = .18; camera.updateProjectionMatrix(); }
};

PRADO.mini = (g, proj) => {
  g.fillStyle = '#181412'; g.fillRect(0, 0, 224, 224);
  const caja = (x0, z0, x1, z1, c) => { g.fillStyle = c; g.beginPath(); [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].forEach(q => g.lineTo(...proj(OX_M + q[0], q[1]))); g.fill(); };
  for (const s of SAL_M) caja(s.x0 + .15, s.z0 + .15, s.x1 - .15, s.z1 - .15, s.id === 'almacen' ? '#7a3b3b' : s.id === 'restauracion' ? '#3d6352' : '#7a5c4a');
  for (const p of PUE_M) caja(p.x - .3, p.z - .3, p.x + .3, p.z + .3, '#dfd6c4');
  for (const c of CUADROS_M) { const q = proj(OX_M + c.x, c.z); g.fillStyle = c.estrella ? '#ffd166' : '#d6b062'; g.beginPath(); g.arc(q[0], q[1], c.estrella ? 4 : 2.4, 0, 7); g.fill(); }
};

escucha('vida', updateMuseo);

export { preparaMuseo };
