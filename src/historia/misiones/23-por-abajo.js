/* Por abajo: se perfora desde la carbonería, se revienta el suelo de la Bóveda Cero, se busca la carpeta de Inés y se elige qué hacer con ella. */
import { angDiff, clamp, dist } from '../../nucleo/utiles.js';
import { crime, primera, talkScene, toast } from '../../nucleo/eventos.js';
import { SITIOS_S } from '../../contenido/museo_sotano.js';
import { P, S, input, mate, mission, peds, wanted } from '../../nucleo/estado.js';
import { curbAt } from '../../mundo/madrid.js';
import { Snd } from '../../motor/audio.js';
import { mision } from '../../juego/encargos.js';
import { sub } from '../historia.js';
import { bar, place, ring } from '../ayudas.js';
import { OX_S } from '../../juego/museo/sotano_plano.js';
import { abreBoquete, salidaBoquete } from '../../juego/museo/boveda_boquete.js';
import { PRADO_S, abreTunelS, entraSotano, reiniciaSotano, suenaAlarmaS } from '../../juego/museo/sotano.js';
import { OX_CA, TZ_CA } from '../../juego/carboneria/plano.js';
import { CARBO, bajaExcavadora, cavaCarbo, ponCarbo, reiniciaCarbo } from '../../juego/carboneria/index.js';

// el sismógrafo: por encima del límite se va llenando la paciencia del cuartel
const SISMO_LIM = 60, SISMO_AGUANTE = 2.6;
const SITIO_CARPETA = [12.9, -24.6], SITIO_HORNO = [17.6, -25.2], SITIO_MESA = [11.0, -17.0];
// rondas de los dos guardias: las calles del archivo, sin pisar el boquete
const RONDA_BOV = { tactico5: [[17.3, -23.0, Math.PI / 2, 'relajado', 6], [17.3, -19.6, 0, 'relajado', 6]], tactico6: [[8.7, -19.0, Math.PI, 'relajado', 6], [8.7, -23.2, -Math.PI / 2, 'relajado', 6]] };
const PAGA = { quemar: 30000, guardar: 18000, oir: 0 };
const FINAL = {
  quemar: { sitio: SITIO_HORNO, ir: 'Lleva el archivo al horno de la Bóveda Cero', dura: 6, dice: [[.15, 'vera', 'Cuarenta años. Arden en seis segundos.'], [.6, 'nico', 'Buenas noches, medio Madrid. Podéis hablar tranquilos.']] },
  guardar: { sitio: SITIO_HORNO, ir: 'Guarda la página de Inés y quema lo demás en el horno', dura: 6, dice: [[.15, 'vera', 'La página, en el forro de la chaqueta.'], [.6, 'nico', 'El resto, a la lumbre. Con perdón de la historia.']] },
  oir: { sitio: SITIO_MESA, ir: 'Pon las cintas en la mesa de escuchas y sácalas por Radio Puerto', dura: 8, dice: [[.1, 'wifi', 'Línea con Radio Puerto. Me han puesto en espera con musiquita.'], [.45, 'wifi', 'En antena. Un juez pidiendo discreción. Qué ironía.'], [.8, 'vera', 'Mi portero está oyendo a su portero.']] },
};

/* ---------- el horno encendido y el rótulo de antena ---------- */
let fuegoBov = null, antenaBov = null;
function enciendeFuego() {
  fuegoBov = new THREE.Group(); fuegoBov.position.set(18.3, .7, -25.5); PRADO_S.g.add(fuegoBov);
  for (let i = 0; i < 9; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(.09 + (i % 3) * .03, .4 + (i % 4) * .14, 6), new THREE.MeshBasicMaterial({ color: ['#ffd45a', '#ff8a1c', '#ff4a10'][i % 3], transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); c.position.set(-i % 2 * .08, .18, (i - 4) * .08); fuegoBov.add(c); }
}
function enciendeAntena() {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 64; const g = cv.getContext('2d'); g.fillStyle = '#3a0a08'; g.fillRect(0, 0, 256, 64); g.fillStyle = '#ffe4d0'; g.font = '800 34px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('EN EL AIRE', 128, 34);
  antenaBov = new THREE.Mesh(new THREE.PlaneGeometry(1.2, .3), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), side: THREE.DoubleSide, toneMapped: false })); antenaBov.position.set(12.9, 1.75, -15.9); antenaBov.rotation.y = Math.PI; PRADO_S.g.add(antenaBov);
}
function apagaEfectosBov() { for (const o of [fuegoBov, antenaBov]) if (o) o.parent.remove(o); fuegoBov = antenaBov = null; }
function mueveEfectosBov(T_) { if (fuegoBov) fuegoBov.children.forEach((c, i) => c.scale.y = .7 + .45 * Math.abs(Math.sin(T_ * (7 + i) + i))); if (antenaBov) antenaBov.material.opacity = 1; }

/* ---------- los dos guardias de la sala ---------- */
function rondaBov() {
  for (const p of peds) if (p.room === PRADO_S && p.agente && RONDA_BOV[p.f.id]) {
    const r = RONDA_BOV[p.f.id]; p.f = { id: p.f.id, r }; p.i = 1; p.t = r[0][4]; p.x = OX_S + r[0][0]; p.z = r[0][1]; p.a = Math.atan2(r[1][0] - r[0][0], r[1][1] - r[0][1]); p.mx = undefined;
  }
}
const tapaVista = (a, b, alto) => { const n = Math.ceil(dist(a, b) / .3); for (let i = 1; i < n; i++) { const x = a.x + (b.x - a.x) * i / n, z = a.z + (b.z - a.z) * i / n; if (PRADO_S.boxes.some(q => q.h > alto && x > q.x0 && x < q.x1 && z > q.z0 && z < q.z1)) return true; } return false; };
function teVen() {
  for (const p of peds) {
    if (p.room !== PRADO_S || !p.agente || p.down || !RONDA_BOV[p.f.id]) continue;
    const d = dist(p, P); if (d > (P.agachado ? 3.2 : 6)) continue;
    if (d > 1.5 && Math.abs(angDiff(Math.atan2(P.x - p.x, P.z - p.z), p.a)) > .85) continue;
    if (!tapaVista(p, P, P.agachado ? .8 : 1.4)) return d;
  }
  return 0;
}
const enAro = (s, r) => Math.hypot(P.x - OX_S - s[0], P.z - s[1]) < (r || 1.3);
const ponAro = (x, y, z) => { ring.visible = true; ring.scale.setScalar(1); ring.position.set(x, y, z); };
function eligeFinal(m) {
  talkScene([['nico', 'Azul, goma roja. «Quiroga, I.». Pesa poco para dar tanto miedo.'], ['vera', 'Ábrela.'], ['nico', 'Dijo que no.', 'duda'], ['vera', 'Por eso.', 'ironia'], ['nico', 'Es ella, hace quince años, firmando las primeras cien escuchas.', 'sorpresa'], ['ines', 'Se les oye callar. Sea lo que sea, quémenlo.', 'serio'], { choice: [
    ['Quemarlo todo', () => { m.fin = 'quemar'; return [['nico', 'Al horno. Todo. Su página, la primera.'], ['ines', 'Gracias. Esto no ha pasado y ustedes cobran entero.', 'calido']]; }],
    ['Guardar su página', () => { m.fin = 'guardar'; return [['vera', 'La hoja de la jefa se viene con nosotros. El resto arde.'], ['ines', '¿Me están chantajeando?', 'enfado'], ['nico', 'La estamos guardando. Que es más elegante.', 'ironia'], ['ines', 'Cobrarán menos. Y les deberé una.', 'serio']]; }],
    ['Que se oiga', () => { m.fin = 'oir'; return [['nico', 'Las cintas, a Radio Puerto. Que las oiga quien sale en ellas.', 'serio'], ['wifi', 'La mesa tiene salida de línea. Por fin algo pensado para mí.', 'alegre'], ['ines', 'Entonces no cobran. Y yo me voy a dormir a otro país.', 'enfado']]; }],
  ] }], () => { m.elegido = true; });
}

mision({ name: '23 · Por abajo', duo: true, get pay() { return PAGA[(mission && mission.fin) || 'quemar']; }, brief: 'De noche, desde la carbonería. Tres metros de tierra, ladrillo de 1924 y hormigón hasta la Bóveda Cero. Sin despertar al cuartel.',
  intro: [['ines', 'Mi carpeta es azul, con una goma roja. Si la ven, no la abran.', 'serio'], ['wifi', 'He puesto el sismógrafo del cuartel en mi pantalla. Si salta, lo sabré antes que ellos.', 'orgullo'], ['vera', '¿Cuánto antes?', 'duda'], ['wifi', 'Un poquito.', 'miedo'], ['chata', 'Y si salís llenos de polvo, no entráis por la puerta principal.'], ['nico', 'Yo llevo la máquina. Tengo carné de casi todo.', 'ironia']],
  start(m) {
    Object.assign(m, { step: 0, t: 0, cavado: 0, fuerza: 0, alerta: 0, golpe: 0, capa: '', hito: 0, fin: null, elegido: false, visto: 0, dicho: 0, hecho: false, aviso: 0, arriba: false, alto: false });
    reiniciaSotano(); abreBoquete(0); ponCarbo(3); reiniciaCarbo(); CARBO.traidas = 3; S.time = 22.8; m.target = place('carboneria'); toast('Esa noche');
  },
  text(m) {
    const dentro = P.inside === CARBO;
    if (m.step === 0) return 'Vuelve de noche a la carbonería';
    if (m.step === 1) return dentro ? 'Súbete a la excavadora' : 'Vuelve a la carbonería';
    if (m.step === 2) {
      if (!CARBO.sentado) return 'Súbete otra vez a la excavadora';
      if (m.cavado < 6) return 'Mantén A (J) para apretar. Suelta si tiembla';
      return `Avance ${Math.floor(m.avance * 100)} % · temblor ${m.temblor}/${SISMO_LIM}${m.temblor > SISMO_LIM ? ' ¡SUELTA!' : ''}`;
    }
    if (m.step === 3) return 'El muro ha cedido: sube por la escala del fondo del túnel';
    if (m.step === 4) return PRADO_S.alarma ? 'Os han visto: busca la carpeta de Inés' : 'Busca la carpeta de Inés en el compacto del fondo. Que no os vean';
    if (m.step === 5) return m.fin ? FINAL[m.fin].ir : 'Decide qué hacer con la carpeta';
    if (m.step === 6) return 'Escapa por el andén fantasma, detrás del archivador';
    return wanted ? 'Despista a la policía' : 'Vuelve a la taberna (V)';
  },
  update(m, dt) {
    if (m.step < 4) {
      const dentro = P.inside === CARBO;
      m.target = dentro ? null : place('carboneria');
      if (!dentro) { ring.visible = false; bar(null); return; }
    }
    if (m.step >= 4 && m.step < 7 && P.inside !== PRADO_S) {
      if (m.step < 6) return 'Habéis salido sin terminar el trabajo';
      m.step = 7; crime(m.fin === 'oir' ? 80 : 32); sub('vera', m.fin === 'oir' ? 'Media comisaría escucha la radio. La otra media viene a por nosotros.' : 'Aire. Y sirenas. Muévete.');
    }
    if (m.step === 0) { m.step = 1; sub('wifi', 'La máquina tiene las llaves puestas. Las he dejado yo. Sin querer.'); return; }
    if (m.step === 1) {
      ponAro(OX_CA + CARBO.maquina() + 1.3, CARBO.piso(OX_CA, TZ_CA) + .06, TZ_CA + 1.3);
      if (CARBO.sentado) { m.step = 2; m.avance = 0; m.temblor = 0; ring.visible = false; sub('wifi', 'Aprieta y avanza, pero tiembla. Si pasa de sesenta un rato largo, se enteran.'); }
      return;
    }
    if (m.step === 2) {
      if (!CARBO.sentado) { m.fuerza = 0; bar(null); return; }
      P.noFire = true;      // la A es el mando de la máquina, no un puñetazo
      m.fuerza = clamp(m.fuerza + (input.a ? .42 : -.6) * dt, 0, 1); m.golpe = Math.max(0, m.golpe - dt);
      const r = cavaCarbo(dt, m.fuerza && clamp(m.fuerza + (m.golpe ? .14 : 0), 0, 1));
      m.avance = r.avance; m.temblor = r.temblor; m.cavado += dt;
      // la barra es el avance; se pone naranja cuando el temblor se acerca al límite y roja cuando lo pasa
      bar(r.avance, r.temblor > SISMO_LIM ? '#ff3b30' : r.temblor > SISMO_LIM * .75 || m.alerta > .7 ? '#ff9f1c' : '');
      if (r.capa !== m.capa) { m.capa = r.capa; if (r.capa === 'ladrillo') sub('vera', 'Ladrillo del veinticuatro. Trátalo como a un abuelo.'); if (r.capa === 'hormigon') sub('wifi', 'Hormigón. Aquí el cuartel tiene el oído fino.'); }
      // en el hormigón hay dos trancas de ferralla que sacuden la máquina
      if (m.hito < 2 && r.avance > [.79, .9][m.hito]) { m.hito++; m.golpe = 1.8; sub('vera', ['¡Ferralla! Afloja.', '¡Otra vez hierro! Suelta.'][m.hito - 1]); Snd.crash(.35); }
      m.alerta = r.temblor > SISMO_LIM ? m.alerta + dt * (1 + (r.temblor - SISMO_LIM) / 30) : Math.max(0, m.alerta - dt * .7);
      m.aviso -= dt; if (m.alerta > .7 && m.aviso < 0) { m.aviso = 5; sub('wifi', 'Me tiembla la pantalla. ¡Suelta, suelta!'); }
      if (m.alerta > SISMO_AGUANTE) return 'El sismógrafo ha despertado al cuartel';
      if (r.avance >= 1) { m.step = 3; bar(null); bajaExcavadora(); ponCarbo(4); talkScene([['vera', 'Hay luz. Arriba.', 'sorpresa'], ['wifi', 'Justo donde dije. Dos metros más a la izquierda de donde dije.', 'orgullo'], ['nico', 'Andando. Con las manos quietas.', 'serio']]); }
      return;
    }
    if (m.step === 3) {
      const x = OX_CA - 12.3; ponAro(x, CARBO.piso(x, TZ_CA) + .06, TZ_CA);
      CARBO.escala = () => { m.arriba = true; };
      if (m.arriba) {
        CARBO.escala = null; m.step = 4; m.t = 0; ring.visible = false;
        reiniciaSotano(); Object.assign(PRADO_S, { gasPurgado: true, remota: true, mision: true }); abreBoquete(1);
        const q = curbAt('ALC JER', .6, 1, 1.4); P.back = { x: q.x, z: q.z, a: q.a }; PRADO_S.place = place('prado');
        entraSotano(salidaBoquete.x - OX_S, salidaBoquete.z, salidaBoquete.a); rondaBov();
        Object.assign(mate, { room: PRADO_S, x: OX_S + 10.4, z: -16.9, mx: undefined });      // que no aparezca sobre el boquete
        toast('Bóveda Cero\nDos guardias. Agachados se os ve menos', 4); sub('vera', 'Dos de uniforme. Por detrás y sin hacer ruido.');
      }
      return;
    }
    m.target = null;
    mueveEfectosBov(performance.now() / 1000);
    if (m.step === 4 || m.step === 5) {
      const ve = !PRADO_S.alarma && teVen();
      m.visto = ve ? m.visto + dt * (ve < 3 ? 1.2 : .7) : Math.max(0, m.visto - dt * .6);
      if (ve && m.visto > .25 && !m.alto) { m.alto = true; toast('Un guardia mira hacia aquí'); }
      if (!ve) m.alto = false;
      if (m.visto > 1.1) { m.visto = 0; suenaAlarmaS('Un guardia os ha visto en la Bóveda Cero'); }
    }
    if (m.step === 4) {
      ponAro(OX_S + SITIO_CARPETA[0], .06, SITIO_CARPETA[1]);
      if (enAro(SITIO_CARPETA)) m.t += dt; else m.t = 0;
      bar(m.t ? m.t / 3 : null);
      if (m.t >= 3) { m.step = 5; m.t = 0; bar(null); ring.visible = false; eligeFinal(m); }
      return;
    }
    if (m.step === 5) {
      if (!m.elegido) return;
      const f = FINAL[m.fin]; ponAro(OX_S + f.sitio[0], .06, f.sitio[1]);
      if (enAro(f.sitio)) {
        if (!m.t) { m.fin === 'oir' ? enciendeAntena() : enciendeFuego(); Snd.metro('pago'); }
        m.t += dt;
      }
      bar(m.t ? m.t / f.dura : null);
      while (m.dicho < f.dice.length && m.t / f.dura > f.dice[m.dicho][0]) { sub(f.dice[m.dicho][1], f.dice[m.dicho][2]); m.dicho++; }
      if (m.t >= f.dura) { m.step = 6; bar(null); abreTunelS(); Snd.punch(); toast('El archivador se corre\nDetrás está el andén fantasma', 4); if (m.fin === 'oir') suenaAlarmaS('Las cintas están sonando en la radio'); }
      return;
    }
    if (m.step === 6) { ponAro(OX_S + SITIOS_S.escape_calle[0], .06, SITIOS_S.escape_calle[1]); return; }
    ring.visible = false;
    m.target = wanted ? null : place('taberna');
    if (!wanted && (P.inside ? P.inside.id === 'taberna' : dist(P, m.target) < 6)) {
      S.prado = Math.max(S.prado || 0, 4); S.finPrado = m.fin; S.inesDebe = m.fin === 'guardar'; if (m.fin === 'oir') S.rep = Math.min(100, S.rep + 10); m.hecho = true; return true;
    }
  },
  end(m) {
    ring.visible = false; bar(null); apagaEfectosBov(); bajaExcavadora(); CARBO.escala = null;
    if (!m.hecho && P.inside === PRADO_S && !P.dead) primera('salir de sala');
    reiniciaSotano(); abreBoquete(0); if (!m.hecho) reiniciaCarbo();
  },
  outro: m => m.fin === 'quemar' ? [['ines', 'El sobre está en la barra. No me han visto nunca.', 'calido'], ['vera', 'Tampoco sabemos quién es.', 'ironia'], ['ines', 'Así se hace.'], ['chata', 'Pues ha dejado propina. Eso sí que es sospechoso.', 'sorpresa']]
    : m.fin === 'guardar' ? [['ines', 'Menos dinero. Y un favor. Elijan bien cuándo.', 'serio'], ['nico', 'La hoja está a salvo. En un sitio donde nadie mira.', 'calido'], ['chata', 'Debajo de la caja registradora. Ahí no miro ni yo.', 'ironia']]
      : [['wifi', 'Somos tendencia. Bueno, las cintas. Yo pedí salir en los créditos.', 'alegre'], ['chata', 'La radio lleva tres horas sin poner una canción. Y ni falta.', 'sorpresa'], ['vera', 'No hemos cobrado un duro.', 'triste'], ['nico', 'Ya. Pero hoy nadie baja la voz al hablar.', 'calido']] });
