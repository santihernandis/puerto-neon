/* Sótano del Museo del Prado en marcha (Nivel -1 · Seguridad x2):
   6 guardias con metralleta, 13 cámaras en esquinas, láseres 3D + baldosas acústicas,
   Esclusa Biométrica, Inundación real de Gas Halón, 4 Secretos de Estado y Túnel excavable con sismógrafo. */
import { angDiff, clamp, eur, pick, rand } from '../../nucleo/utiles.js';
import { crime, primera, save, toast } from '../../nucleo/eventos.js';
import { GUARDIAS_S, SECRETOS_S, SITIOS_S } from '../../contenido/museo_sotano.js';
import { P, S, T, camPitch, camYaw, cambia, cops, peds } from '../../nucleo/estado.js';
import { camera, scene } from '../../motor/escena.js';
import { lin } from '../../motor/gfx.js';
import { LS } from '../../motor/luz_sala.js';
import { Snd } from '../../motor/audio.js';
import { back, closePanel, openPanel } from '../../motor/paneles.js';
import { makeNPC, walkTo } from '../../personajes/peatones.js';
import { weaponModel } from '../armas.js';
import { bubble, genio } from '../../personajes/gestos.js';
import { creaKit } from '../banco/kit.js';
import { OX_S, PUE_S, SAL_S, hastaDondeS, pasoSotano, puertaS, rumboSotano, salaDeS, seguroS, sinAlturaS, tapadoS } from './sotano_plano.js';
import { TUNEL_M } from './sotano_muebles.js';
import { OBS, levantaSotano, veSalasS } from './sotano_obra.js';

const PRADO_S = {
  id: 'prado_sotano', ox: OX_S, oz: 0, W: 54, D: 48,
  boxes: [], dancers: [], gente: true, vivo: false,
  focos: [{ x: 0, y: 4, z: 10, c: '#ffe5b8', i: 12, al: 12 }],
  alarma: false, tarjeta: false, clave: null, codigo: '481926',
  mascara: false, gasPurgado: false, gasActivo: 0, gasNivel: 0,
  camOff: 0, laserOff: 0, geofonoOff: 0, tunelPct: 0, sismo: 0,
  botin: {}, subeFn: null,
};

PRADO_S.piso = () => 0;
PRADO_S.paso = o => pasoSotano(PRADO_S, o);
PRADO_S.rumbo = rumboSotano;
PRADO_S.tapa = (a, b) => tapadoS(a, b);
PRADO_S.pisable = (x, z) => seguroS(x - OX_S, z, P);
PRADO_S.techoBajo = (x, z) => sinAlturaS(x - OX_S, z);
PRADO_S.donde = () => { const s = salaDeS(P.x - OX_S, P.z); return s ? ' · ' + s.n : ''; };

function preparaSotano(sc, subeFn) {
  PRADO_S.subeFn = subeFn;
  PRADO_S.g = new THREE.Group(); PRADO_S.g.position.set(OX_S, 0, 0); PRADO_S.g.visible = false;
  sc.add(PRADO_S.g);
  return PRADO_S;
}

function pueblaGuardiasS() {
  for (const l of [peds, cops]) for (let i = l.length - 1; i >= 0; i--) if (l[i].room === PRADO_S) { scene.remove(l[i].mesh); l.splice(i, 1); }
  for (const f of GUARDIAS_S) {
    const p = makeNPC(OX_S + f.r[0][0], f.r[0][1], '#1a2028', '#12161c', { v: 2, abajo: 'recto' });
    Object.assign(p, { room: PRADO_S, keep: true, agente: true, tactico: true, f, i: 0, t: rand(2, f.r[0][4]), a: f.r[0][2], hp: 130, hp0: 130, walk: 1.45 });
    p.loop = [{ x: p.x, z: p.z }]; genio(p);
    // Metralleta visible en la mano de cada guardia táctico
    const arm = weaponModel('metra'); arm.scale.setScalar(.82);
    (p.mesh.userData.hand || p.mesh).add(arm);
    peds.push(p);
  }
}

function entraSotano(x, z, a = Math.PI) {
  if (!OBS.raiz) {
    PRADO_S.boxes.length = 0;
    levantaSotano(PRADO_S.g, ob => creaKit(ob, { OX: OX_S, alto_: () => 0, sala_: salaDeS, cajas: PRADO_S.boxes, tope: 4.4 }));
    PRADO_S.focos = OBS.focos;
    PRADO_S.luzZ = [-28, 17];
    PRADO_S.tapaLuz = (A, B) => { const p = salaDeS(A.x - OX_S, A.z), q = salaDeS(B.x - OX_S, B.z); return !q || (p !== q && tapadoS(A, B)); };
    PRADO_S.luz = null;
  }
  PRADO_S.g.visible = PRADO_S.vivo = true;
  if (!peds.some(q => q.room === PRADO_S)) pueblaGuardiasS();
  P.inside = PRADO_S; P.x = OX_S + x; P.z = z; P.y = 0; P.a = a; P.mx = undefined;
  cambia.camYaw(a); cambia.camPitch(.18);
  Snd.metro('puertas');
  toast('Sótano del Prado (-6 m)\nArte Antiguo · Oficinas · Bóveda Cero', 3);
}

// el sótano como el primer día: puertas cerradas, sin alarma ni nada en los bolsillos
function reiniciaSotano() {
  Object.assign(PRADO_S, { alarma: false, tarjeta: false, clave: null, mascara: false, gasPurgado: false, gasActivo: 0, gasNivel: 0, camOff: 0, laserOff: 0, geofonoOff: 0, sismo: 0, remota: false, oscuro: false });
  for (const p of PUE_S) if (p.tipo === 'rejilla') { p.abierta = false; p.k = 0; }
  for (const p of PUE_S) if (['tarjeta', 'clave', 'boveda'].includes(p.tipo)) { p.abierta = false; if (p.led) p.led.color.copy(lin('#ff2a3a')); }
  abreTunelS(false); PRADO_S.mision = false;
}

function apagaSotano() {
  for (const l of [peds, cops]) for (let i = l.length - 1; i >= 0; i--) if (l[i].room === PRADO_S) { scene.remove(l[i].mesh); l.splice(i, 1); }
  PRADO_S.vivo = PRADO_S.g.visible = false;
  LS.sirena = 0; LS.corte = 1;
}

function suenaAlarmaS(motivo) {
  if (PRADO_S.alarma) return;
  PRADO_S.alarma = true; Snd.alarm(); crime(60);
  toast('¡ALARMA SÓTANO PRADO!\n' + motivo, 3.5);
  for (const p of [...peds]) if (p.room === PRADO_S && p.agente) {
    peds.splice(peds.indexOf(p), 1);
    Object.assign(p, { cop: true, vigilante: true, agente: false, cool: 1.1 });
    cops.push(p); bubble(p, pick(['¡Fuego libre!', '¡Intruso en Bóveda Cero!', '¡Sellen el perímetro!']), 'ira');
  }
}

function disparaGas(motivo) {
  if (PRADO_S.gasPurgado || PRADO_S.gasActivo > 0) return;
  PRADO_S.gasActivo = 30;
  Snd.alarm();
  toast('☣ ¡INUNDACIÓN DE GAS HALÓN!\n' + motivo + (PRADO_S.mascara ? '\n(Tu máscara antigás te protege)' : '\n¡Sin máscara pierdes salud!'), 4.5);
}

function abrePuertaS(p) {
  p.abierta = true; if (p.led) p.led.color.copy(lin('#5fe08a')); Snd.metro('pago');
  if (p.id === 's_paso_bov' && !PRADO_S.gasPurgado) disparaGas('Apertura de Bóveda Cero sin purgar S5');
}

// el túnel tal como queda al 100 % (o, con false, como el primer día)
function abreTunelS(abierto = true) {
  PRADO_S.tunelPct = abierto ? 100 : 0;
  for (const b of TUNEL_M.bloques) b.visible = !abierto;
  for (const e of TUNEL_M.entibado) e.visible = abierto;
  const pt = puertaS('s_tunel'); pt.abierta = abierto; pt.k = abierto ? 1 : 0;
  if (TUNEL_M.archivador) TUNEL_M.archivador.position.z = abierto ? -18.5 : -21;
}

function perforaTunel() {
  if (PRADO_S.tunelPct >= 100) return;
  PRADO_S.tunelPct = Math.min(100, PRADO_S.tunelPct + 25);
  const tr = PRADO_S.tunelPct / 25;
  for (let i = 0; i < tr; i++) {
    if (TUNEL_M.bloques[i]) TUNEL_M.bloques[i].visible = false;
    if (TUNEL_M.entibado[i]) TUNEL_M.entibado[i].visible = true;
  }
  Snd.punch();
  if (!PRADO_S.geofonoOff) {
    PRADO_S.sismo = Math.min(100, PRADO_S.sismo + 38);
    if (PRADO_S.sismo >= 100) suenaAlarmaS('Geófonos sísmicos al 100 % en el túnel');
    else if (PRADO_S.sismo >= 75) toast('⚠ Sismógrafo al ' + Math.round(PRADO_S.sismo) + '% · ¡Espera a que baje la vibración!', 3);
  }
  if (PRADO_S.tunelPct >= 100) {
    abreTunelS();
    toast('¡TÚNEL COMPLETADO (100%)!\nHas abierto paso detrás del archivador de Bóveda Cero', 4.5);
    if (!PRADO_S.gasPurgado) disparaGas('Caída de presión por boquete del túnel');
  } else {
    toast(`Túnel excavado al ${PRADO_S.tunelPct}% · Entibado colocado\nVibración sísmica: ${Math.round(PRADO_S.sismo)}%`, 2.8);
  }
}

// puertas con botón por dentro: quien ya está en la zona segura sale sin tarjeta ni código
const SALE_S = { s_ctrl: 's_control', s_cuar: 's_cuartel' };

function consolaS7() {
  const h = f => () => { closePanel(); f(); Snd.metro('pago'); };
  openPanel('Centro Neurálgico S7 · 16 Monitores', 'Control maestro del perímetro subterráneo.', [
    { t: 'Poner cámaras en bucle (45 s)', main: true, off: T < PRADO_S.camOff, f: h(() => { PRADO_S.camOff = T + 45; toast('13 cámaras en bucle durante 45 s'); }) },
    { t: 'Apagar Láseres 3D y baldosas acústicas (60 s)', off: T < PRADO_S.laserOff, f: h(() => { PRADO_S.laserOff = T + 60; toast('Láseres 3D y suelo acústico desactivados 60 s'); }) },
    { t: 'Desconectar geófonos sísmicos del túnel', off: PRADO_S.geofonoOff, f: h(() => { PRADO_S.geofonoOff = true; toast('Geófonos desconectados: puedes excavar el túnel en silencio'); }) },
    back('Cerrar consola'),
  ]);
}

PRADO_S.contexto = () => {
  const x = P.x - OX_S, z = P.z, o = (label, run) => ({ label, run });
  const c = (a, b, r) => Math.hypot(x - a, z - b) < r;
  // Conexiones hacia Planta Noble y escape a la calle
  if (c(...SITIOS_S.sube_rotonda, 2.2)) return o('Subir a Rotonda Norte (Planta Noble)', () => PRADO_S.subeFn(0, -18.5, Math.PI));
  if (c(...SITIOS_S.sube_peines, 2.0)) return o('Subir en Montacargas a Peines', () => PRADO_S.subeFn(4.6, -29.2, Math.PI));
  if (c(...SITIOS_S.sube_rest, 2.0)) return o('Subir por Trampilla 1819 a Restauración', () => PRADO_S.subeFn(-13.2, -27.5, 0));
  if (c(...SITIOS_S.escape_calle, 2.2)) {
    return o('Escapar a la calle por el Metro Fantasma', () => {
      const total = Object.values(PRADO_S.botin).reduce((s, v) => s + v, 0);
      if (total > 0) { S.money += total; PRADO_S.botin = {}; Snd.coin(); save(); toast(`¡GOLPE AL PRADO COMPLETADO!\nSecretos de Estado vendidos: +${eur(total)}`, 5); }
      else toast('Sales por la alcantarilla del Paseo del Prado');
      primera('salir de sala');
    });
  }
  // Puertas cerradas con control
  const aqui = salaDeS(x, z);
  for (const p of PUE_S) if (!p.abierta && p.tipo !== 'rejilla' && p.tipo !== 'tunel' && Math.hypot(p.x - x, p.z - z) < 2.2) {
    if (aqui && SALE_S[p.id] === aqui.id) return o('Abrir desde dentro', () => abrePuertaS(p));
    if (p.tipo === 'tarjeta') return o(PRADO_S.tarjeta ? 'Pasar tarjeta de seguridad' : 'Probar puerta (requiere tarjeta)', () => PRADO_S.tarjeta ? abrePuertaS(p) : toast(p.id === 's_ofi' ? 'La tarjeta está dentro, en Oficinas.\nHay otra entrada: la rejilla del Tesoro del Delfín o la trampilla del Taller.' : 'Puerta de Seguridad ×2.\nBusca la tarjeta en S3 Oficinas.', 5));
    if (p.tipo === 'clave') return o(PRADO_S.clave ? 'Introducir código de 6 dígitos' : 'Probar esclusa (requiere clave)', () => PRADO_S.clave ? abrePuertaS(p) : toast('Esclusa Biométrica.\nEl código rotatorio está en la caja fuerte de S4.'));
    if (p.tipo === 'boveda' && !PRADO_S.remota) return o('Abrir Puerta Acorazada de Titanio (8 t)', () => abrePuertaS(p));
  }
  if (!PRADO_S.tarjeta && c(...SITIOS_S.tarjeta_ofi, 2.0)) return o('Coger tarjeta de seguridad', () => { PRADO_S.tarjeta = true; Snd.metro('pago'); toast('Tarjeta de seguridad del sótano conseguida'); });
  if (!PRADO_S.clave && c(...SITIOS_S.caja_dir, 2.1)) return o('Abrir caja fuerte de Dirección', () => { PRADO_S.clave = PRADO_S.codigo; Snd.metro('pago'); toast(`Código rotatorio: ${PRADO_S.codigo}\n+ Planos del muro débil en el Metro Fantasma (S12)`, 4.5); });
  if (!PRADO_S.gasPurgado && c(...SITIOS_S.valvula_gas, 2.2)) return o('Cerrar Rueda de Purga de Gas Halón', () => { PRADO_S.gasPurgado = true; PRADO_S.gasActivo = 0; Snd.metro('puertas'); toast('☣ Gas Halón purgado. La Bóveda Cero ya no se inundará.', 4); });
  if (!PRADO_S.mascara && c(...SITIOS_S.armero_gas, 2.2)) return o('Equipar Máscara Antigás Táctica', () => { PRADO_S.mascara = true; Snd.metro('pago'); toast('Máscara Antigás puesta · Inmune al Gas Halón'); });
  if (c(...SITIOS_S.consola_s7, 2.4)) return o('Consola Centro Neurálgico (16 monitores)', consolaS7);
  const rg = puertaS('s_rej_gas');
  if (!rg.abierta && c(rg.x, rg.z, 1.6)) return o('Empujar la rejilla', () => { rg.abierta = true; rg.k = 1; Snd.metro('puertas'); toast('La rejilla cede. Agáchate para pasar entre el conducto y la sala del gas.', 4); });
  if (!puertaS('s_rej_delf').abierta && c(...SITIOS_S.falso_fondo, 2.1)) return o('Abrir falso fondo hacia Conducto S11 (agachado)', () => { const r = puertaS('s_rej_delf'); r.abierta = true; r.k = 1; Snd.metro('puertas'); toast('Rejilla oculta abierta. Agáchate para entrar al Conducto S11.'); });
  if (!PRADO_S.mision && PRADO_S.tunelPct < 100 && c(...SITIOS_S.tunel_frente, 2.4)) return o(`Perforar túnel hacia Bóveda Cero (${PRADO_S.tunelPct}% · sismo ${Math.round(PRADO_S.sismo)}%)`, perforaTunel);
  // 4 Secretos de Estado en Bóveda Cero
  for (const sec of SECRETOS_S) if (!PRADO_S.mision && !PRADO_S.botin[sec.id] && c(sec.x, sec.z, 1.9)) {
    return o(`Robar: ${sec.nombre}`, () => {
      PRADO_S.botin[sec.id] = sec.valor;
      if (TUNEL_M.secretos[sec.id]) TUNEL_M.secretos[sec.id].visible = false;
      Snd.coin(); toast(`${sec.nombre}\n${sec.desc}\nValor: ${eur(sec.valor)} (escapa por S12 para cobrar)`, 5);
    });
  }
  // Interacciones con piezas y mobiliario del sótano
  if (c(0, 9.6, 2.3)) return o('Examinar el sarcófago egipcio', () => toast('Cartucho jeroglífico: «Quien perturbe el descanso bajo el Paseo del Prado hallará piedra y silencio».', 4.5));
  if (c(-12, 11.2, 2.2)) return o('Admirar el Tesoro del Delfín', () => toast('Copas de cristal de roca talladas con montura de oro y esmaltes del siglo XVI.', 4));
  if (c(-4.8, 3.0, 1.8)) return o('Tomar un café de oficina (+20 salud)', () => { S.hp = Math.min(100, S.hp + 20); Snd.metro('pago'); toast('Café aguado de archivo subterráneo. Te despeja.'); });
  if (c(-11.5, -1.2, 2.1)) return o('Leer los planos geotécnicos', () => toast('Plano secreto: el muro Este de Bóveda Cero (S10) linda con el ladrillo de 1924 de la Estación Fantasma (S12).', 5));
  if (c(9.2, 4.0, 2.0)) return o('Leer la pizarra táctica', () => toast('«Turno noche: 6 agentes con metralleta. Si salta el sismógrafo del muro Este, bajar a S10».', 4.5));
  return null;
};

PRADO_S.viajero = (p, dt) => {
  p.speed = 0;
  const e = p.f.r[p.i % p.f.r.length], tx = OX_S + e[0], tz = e[1];
  if (Math.hypot(tx - p.x, tz - p.z) > .35) { walkTo(p, tx, tz, 1.4, dt); return; }
  p.pose = e[3]; p.a += angDiff(e[2] || 0, p.a) * Math.min(1, dt * 4);
  if ((p.t -= dt) < 0) { p.i++; p.t = p.f.r[p.i % p.f.r.length][4] * rand(.8, 1.2); }
};

function updateSotano(dt) {
  if (P.inside !== PRADO_S) { if (PRADO_S.vivo) apagaSotano(); return; }
  const x = P.x - OX_S, z = P.z;
  veSalasS(x, z);
  PRADO_S.sismo = Math.max(0, PRADO_S.sismo - dt * 12);

  // Puertas móviles y puerta acorazada de titanio
  for (const p of PUE_S) {
    if (p.eje3) { p.k = clamp(p.k + (p.abierta ? dt * .5 : -dt), 0, 1); p.eje3.rotation.y = -p.k * 1.85; p.volante.rotation.z = p.k * 8; continue; }
    if (!p.hoja) continue;
    const ab = p.abierta && (Math.hypot(x - p.x, z - p.z) < 2.2);
    p.k = clamp(p.k + (ab ? dt * 3.5 : -dt * 2.5), 0, 1);
    p.hoja.position.x = -p.k * (p.w - .2);
  }

  // 13 cámaras en esquinas
  const camOn = T > PRADO_S.camOff;
  for (const c of OBS.camaras) {
    if (camOn) c.a = c.a0 + Math.sin(T * .6 + c.x) * c.ba;
    c.c.rotation.set(.45, c.a, 0); c.v.rotation.y = c.a; c.v.visible = camOn;
    c.luz.color.copy(lin(camOn ? '#ff2a3a' : '#3a4044'));
  }

  // Cortina láser 3D y baldosas acústicas en S8
  const lasOn = T > PRADO_S.laserOff;
  OBS.haces.forEach((h, i) => {
    h.visible = lasOn && (T + i * .75) % 2.8 < 1.8;
    h.position.z = Math.sin(T * 1.1 + i) * .45;
    if (h.visible && !P.dead && Math.abs(x) < 5.4 && Math.abs(z - (h.z0 + h.position.z)) < .26) {
      suenaAlarmaS('Has cortado la cortina láser 3D de S8');
    }
  });
  if (lasOn && salaDeS(x, z)?.id === 's_laseres' && P.speed > 3.2 && !P.agachado) {
    suenaAlarmaS('Baldosas de presión acústica activadas en S8');
  }

  // Inundación de Gas Halón en S9/S10
  if (PRADO_S.gasActivo > 0 && !PRADO_S.gasPurgado) {
    PRADO_S.gasNivel = clamp(PRADO_S.gasNivel + dt * .18, 0, 1);
    if (TUNEL_M.gasMalla) { TUNEL_M.gasMalla.visible = true; TUNEL_M.gasMalla.material.opacity = PRADO_S.gasNivel * .38; }
    const s = salaDeS(x, z);
    if ((s?.id === 's_boveda' || s?.id === 's_esclusa') && !PRADO_S.mascara && !P.dead) {
      S.hp = Math.max(1, S.hp - dt * 8);
    }
  } else if (TUNEL_M.gasMalla) {
    TUNEL_M.gasMalla.visible = false;
  }
  LS.corte = PRADO_S.oscuro ? .3 : 1;
  LS.sirena = PRADO_S.alarma ? .4 + .6 * Math.abs(Math.sin(T * 5)) : 0;
}

PRADO_S.camara = () => {
  const ty = 1.58 - (P.agachado ? .48 : 0), cp = Math.cos(camPitch);
  const dx = -Math.sin(camYaw) * cp, dz = -Math.cos(camYaw) * cp, dy = Math.sin(camPitch) * .75;
  const d = hastaDondeS(P.x - OX_S, ty, P.z, dx, dy, dz, 4.2, PRADO_S.boxes.filter(b => b.h > 1.2));
  camera.position.set(P.x + dx * d, clamp(ty + dy * d, .28, 3.9), P.z + dz * d);
  camera.lookAt(P.x - dx * 2, ty - dy * 1.1, P.z - dz * 2);
  if (P.mesh && !P.dead) P.mesh.visible = d > .7;
};

PRADO_S.mini = (g, proj) => {
  g.fillStyle = '#12151a'; g.fillRect(0, 0, 224, 224);
  const caja = (x0, z0, x1, z1, c) => { g.fillStyle = c; g.beginPath(); [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].forEach(q => g.lineTo(...proj(OX_S + q[0], q[1]))); g.fill(); };
  for (const s of SAL_S) caja(s.x0 + .15, s.z0 + .15, s.x1 - .15, s.z1 - .15, ['#6e6149', '#2f5c4e', '#6e232c', '#234c6e'][s.zona]);
  for (const p of peds) if (p.room === PRADO_S) { const q = proj(p.x, p.z); g.fillStyle = '#3a86ff'; g.beginPath(); g.arc(q[0], q[1], 4.5, 0, 7); g.fill(); }
};

export { PRADO_S, abreTunelS, apagaSotano, entraSotano, preparaSotano, reiniciaSotano, suenaAlarmaS, updateSotano };
