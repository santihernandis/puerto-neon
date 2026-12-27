/* El banco en marcha: controles, sospecha, alarma, guardias, botín y salida por el montacargas.
   El plano está en contenido/banco.js y lo de cada zona, en src/juego/banco/. */
import { $, angDiff, clamp, dist, eur, pick, rand } from '../nucleo/utiles.js';
import { crime, primera, save, toast } from '../nucleo/eventos.js';
import { CONTROLES, FALSAS_B, RAMPAS_B, SITIOS_B, SOTANO } from '../contenido/banco.js';
import { P, S, T, armed, camPitch, camYaw, cambia, cops, peds, wanted } from '../nucleo/estado.js';
import { camera, scene } from '../motor/escena.js';
import { lin } from '../motor/gfx.js';
import { LS } from '../motor/luz_sala.js';
import { curbAt } from '../mundo/madrid.js';
import { Snd } from '../motor/audio.js';
import { back, closePanel, openPanel } from '../motor/paneles.js';
import { PED_COLORS, makeNPC, walkTo } from '../personajes/peatones.js';
import { dropRag, rags } from '../personajes/ragdoll.js';
import { clerks, talk } from './robos.js';
import { weaponModel } from './armas.js';
import { bubble, genio, hablar, nearPed } from '../personajes/gestos.js';
import { OX_B, PUE, SAL, alturaB, hastaDonde, pasoBanco, puertaB, rumboBanco, salaDe, seVe, seguroAqui, sinAltura, tapado_ } from './banco_plano.js';
import { OB, levantaBanco, veSalas } from './banco_obra.js';
import { ZONAS_B, primeraB, todasB } from './banco/registro.js';
import { KIT, creaKit } from './banco/kit.js';
import { ponChaleco } from './banco/sigilo_equipo.js';
import { contextoCuerpos } from './banco/sigilo_cuerpos.js';
import { SG, muebleEnMedio, rotuloS, vigilaS } from './banco/sigilo.js';
const BK = { id: 'banco', ox: OX_B, oz: 0, W: 72, D: 158, boxes: [], fijas: [], dancers: [], gente: true, vault: { x: OX_B + SITIOS_B.boveda[0], z: SITIOS_B.boveda[1] }, vivo: false, sus: 0, alarma: false, tomado: {}, golpe: null };
const enBanco = o => (o === P ? P.inside : o.room) === BK, zonaB = o => { const s = salaDe(o.x - OX_B, o.z); return s ? s.zona : 0; };
BK.piso = (x, z) => alturaB(x - OX_B, z); BK.paso = o => pasoBanco(BK, o); BK.rumbo = rumboBanco; BK.donde = () => { const s = salaDe(P.x - OX_B, P.z); return s ? ' · ' + s.n : ''; }; BK.tapa = (a, b) => tapado_(a, b); BK.pisable = (x, z) => seguroAqui(x - OX_B, z); BK.techoBajo = (x, z) => sinAltura(x - OX_B, z);

/* ---------- entrar y salir ---------- */
function preparaBanco(sc, dependiente) { BK.g = new THREE.Group(); BK.g.position.set(OX_B, 0, 0); BK.g.visible = false; sc.add(BK.g); BK.clerk = dependiente; BK.clerkShirt = '#2f6b4f'; dependiente.position.set(OX_B - 3, 0, 14.3); sc.add(dependiente); return BK; }
BK.alEntrar = () => {
  if (!OB.raiz) { levantaBanco(BK.g, () => todasB('amuebla', BK.kit = creaKit(OB))); BK.boxes = BK.fijas = KIT.cajas; BK.focos = OB.focos; BK.luzZ = [-112.5, 45.5]; BK.claraboya = [-10, 21, 10, 33, 9.4]; BK.tapaLuz = (a, b) => { const p = salaDe(a.x - OX_B, a.z), q = salaDe(b.x - OX_B, b.z); if (!q) return true; if (p === q) return false; return !p || !p.px.some(d => (d.a === q || d.b === q) && seVe(d)) || tapado_(a, b); }; }
  otrasSalas(false); vaciaBanco(); BK.g.visible = BK.vivo = true; Object.assign(BK, { sus: 0, alarma: false, tarjeta: false, clave: null, uniforme: false, autoriza: false, camOff: 0, laserOff: 0, fuerza: null, golpe: null, visto: 0, arcoT: 0, pt: 0, cd: undefined, codigo: String(1000 + Math.random() * 9000 | 0) }); P.mx = undefined; cambia.camPitch(.24);
  for (const p of PUE) { p.abierta = false; p.probada = false; if (p.hoja || p.eje3) p.k = 0; } if (BK.vaciada && T - BK.vaciada > 600) BK.vaciada = 0;
  for (const z of ZONAS_B) for (const f of z.gente || []) empleaB(f); todasB('alEntrar', BK);
};
function empleaB(f) {
  const g = f.q === 'guardia', e = f.q === 'empleado', p = makeNPC(OX_B + f.r[0][0], f.r[0][1], f.ropa ? f.ropa[0] : g ? '#2b3340' : e ? pick(['#d8d2c6', '#cfe0ea', '#2f5d50']) : pick(PED_COLORS), f.ropa ? f.ropa[1] : g ? '#1b1f27' : pick(['#2c2d31', '#2b3f5c', '#4a3b33']), g ? { v: pick([0, 2, 8]), abajo: 'recto', ...f.look } : f.look);
  Object.assign(p, { room: BK, keep: true, fijo: e, agente: g, f, i: 0, t: rand(1, f.r[0][4]), a: f.r[0][2], hp: g ? 90 : 60 }); p.hp0 = p.hp; p.loop = [{ x: p.x, z: p.z }]; p.k = 0; p.walk = 1.4; genio(p); if (g && !f.sinGorra) gorra(p.mesh); if (f.chaleco) ponChaleco(p.mesh, 'guardia'); peds.push(p); if (f.nace) f.nace(p); return p;
}
function gorra(m) { const q = new THREE.Group(), u = m.userData; if (!u.neck) return null; const a = new THREE.Mesh(new THREE.CylinderGeometry(.135, .125, .09, 10), new THREE.MeshLambertMaterial({ color: lin('#1b1f27') })), v = new THREE.Mesh(new THREE.BoxGeometry(.2, .02, .12), a.material), e = new THREE.Mesh(new THREE.BoxGeometry(.06, .05, .02), new THREE.MeshLambertMaterial({ color: lin('#e0b44a') })); a.position.y = .24; v.position.set(0, .2, .16); e.position.set(0, .24, .135); q.add(a, v, e); u.neck.add(q); return q; }
function vaciaBanco() { for (const l of [peds, cops]) for (let i = l.length - 1; i >= 0; i--) if (l[i].room === BK) { scene.remove(l[i].mesh); l.splice(i, 1); } for (let i = rags.length - 1; i >= 0; i--) if (rags[i].room === BK && !rags[i].player) dropRag(i); }
// los demás locales están en fila detrás de este: dentro del banco no se dibujan
const CALLE_B = [];      // coches aparcados y figurantes de la calle, que van en bloques y se dibujarían aunque no se vean
function otrasSalas(si) {
  for (const o of scene.children) if (o.userData.local) o.visible = si;
  if (si) { for (const o of CALLE_B) o.visible = true; CALLE_B.length = 0; } else for (const o of scene.children) if (o.isInstancedMesh && o.visible && o.material.type !== 'MeshBasicMaterial') { o.visible = false; CALLE_B.push(o); }
}
function apagaBanco() {
  let n = 0; for (const k of [...cops]) if (k.vigilante && !k.room && ++n > 2) { scene.remove(k.mesh); cops.splice(cops.indexOf(k), 1); }
  otrasSalas(true); todasB('apaga', BK); vaciaBanco(); BK.vivo = BK.g.visible = BK.alarma = false; BK.golpe = BK.fuerza = null; if (BK.gorra) { BK.gorra.parent.remove(BK.gorra); BK.gorra = null; } P.mx = undefined; panelVig(false); tiñe(0); $('rob').style.display = 'none';
}
/* ---------- alarma y sospecha ---------- */
function suenaAlarma(porque, grave) {
  if (BK.alarma || !BK.vivo) return; BK.alarma = true; BK.at = 0; BK.sus = 1; Snd.alarm(); toast('¡ALARMA!\n' + porque, 3); crime(grave || 45); todasB('alarma', BK);
  for (const p of [...peds]) if (p.room === BK) { if (p.agente) alerta(p); else if (!p.down) { p.f = { q: p.f.q, r: [[p.x - OX_B, p.z, p.a, Math.random() < .5 ? 'cubre' : 'manos', 1e9]] }; p.i = 0; p.t = 1e9; p.act = null; } }
}
BK.suena = suenaAlarma;
// una llamada falsa se lleva arriba al vigilante de la antesala
BK.distrae = () => { for (const p of peds) if (p.room === BK && p.agente && p.f.id === 'antesala') { p.f = { q: 'guardia', r: [[-22, 9.5, 1.57, 'habla', 1e9]] }; p.i = 0; p.t = 1e9; p.ido = true; bubble(p, '¿Que han dejado un coche en doble fila? Voy.'); } };
function alerta(p) {      // el vigilante pasa a actuar como un agente más
  peds.splice(peds.indexOf(p), 1); Object.assign(p, { act: null, cop: true, vigilante: true, agente: false, hold: 0, pull: 0, cool: rand(1.2, 2.2), flee: 0, pose: null }); const g = weaponModel('pistola'); g.scale.setScalar(.72); p.mesh.userData.hand.add(g); cops.push(p); bubble(p, pick(['¡Quieto ahí!', '¡Al suelo!', '¡Alto, seguridad!']), 'ira');
}
function sospecha(dt) {
  let v = 0, quien = null; const z = zonaB(P), disfraz = BK.golpe && BK.golpe.plan === 'disfraz', arma = P.aimT > 0 && armed(), mal = arma ? 1.5 : disfraz ? 0 : z === 2 ? 1 : z === 1 ? .75 : 0;
  if (mal && !P.dead) {
    for (const p of peds) if (p.room === BK && !p.down && !p.ido && !p.agente && !P.oculto) { const d = dist(p, P), alcance = p.agente ? 11 : p.f.q === 'empleado' ? 7 : arma ? 9 : 0; if (d > (BK.uniforme && !arma ? alcance * .4 : alcance) || Math.abs(angDiff(Math.atan2(P.x - p.x, P.z - p.z), p.a)) > (d < 2 ? 1.9 : 1.05) || tapado_(p, P) || muebleEnMedio(p, P, P.agachado)) continue; const k = mal * (p.agente ? .62 : .34) * clamp(1.5 - d / 11, .45, 1.4) * (P.speed > 7 ? 1.35 : 1); if (k > v) { v = k; quien = p; } }
  }
  const s0 = BK.sus; BK.sus = clamp(BK.sus + (v ? v : -.13) * dt, 0, 1);      // empleados; los guardias llevan su propia cuenta en banco/sigilo.js
  if (s0 < .3 && BK.sus >= .3) { if (quien) bubble(quien, pick(['¿Le puedo ayudar en algo?', 'Usted no es de contabilidad.', '¿Y usted de qué planta es?']), 'ira'); Snd.metro('pago'); } if (quien) { quien.a += angDiff(Math.atan2(P.x - quien.x, P.z - quien.z), quien.a) * Math.min(1, dt * 5); quien.alto = .5; }
  if (BK.sus >= 1) suenaAlarma(arma ? 'Han visto el arma' : quien ? 'Te ha descubierto un empleado' : 'Has llamado demasiado la atención');
}
function panelVig(on) {
  let e = $('vig'); if (!on) { if (e) e.style.display = 'none'; return; } if (!e) { e = document.createElement('div'); e.id = 'vig'; e.append(document.createElement('b'), document.createElement('i')); $('rob').after(e); }
  const z = zonaB(P), g = !BK.alarma && rotuloS(), radio = T < SG.avisoT ? SG.aviso : '', sus = Math.max(BK.sus, ...peds.map(p => p.room === BK && p.sig ? p.sig.d : 0), Math.min(.95, SG.cam / 4)), oculto = !BK.alarma && !sus && !z && !g && !radio; if (e.dataset.radio !== radio) e.dataset.radio = radio; e.style.display = oculto ? 'none' : 'block'; if (oculto) return; const t = BK.alarma ? 'ALARMA' : g ? g[0] : sus > .3 ? 'SOSPECHAN' : z ? 'ZONA RESTRINGIDA' : 'TRANQUILO'; if (e.firstChild.textContent !== t) e.firstChild.textContent = t; e.lastChild.style.width = sus * 100 + '%'; e.className = BK.alarma ? 'mal' : g ? g[1] : sus > .3 ? 'ojo' : '';
}
// con la alarma, las lámparas bajan y mandan las sirenas, que giran
function tiñe(k) { LS.sirena = k * 1.5; LS.corte = BK.alarma ? .5 : T < BK.luzOff ? .12 : 1; if (OB.sirenas) for (const m of OB.sirenas) m.color.copy(lin(k > .5 ? '#ff3040' : BK.alarma ? '#a01c26' : '#5a1518')); }

/* ---------- gente ---------- */
BK.viajero = (p, dt) => {
  if (p.agente && vigilaS(p, dt)) return; if (p.hp < p.hp0 && !p.agente) suenaAlarma('Han atacado a alguien'); p.speed = 0; if (p.alto > 0) { p.alto -= dt; p.pose = p.agente ? 'encara' : 'molesto'; return; }
  const e = p.f.r[p.i % p.f.r.length], x = OX_B + e[0]; if (Math.hypot(x - p.x, e[1] - p.z) > .35 && !(e[3] === 'banco' && Math.hypot(x - p.x, e[1] - p.z) < 1.1)) { p.sit = false; walkTo(p, x, e[1], p.agente ? 1.5 : 1.35, dt); p.att = (p.att || 0) + dt; if (p.att > 30) { p.att = 0; p.x = x; p.z = e[1]; p.mx = undefined; } return; }
  p.att = 0; p.pose = e[3]; p.a += angDiff(e[2] || 0, p.a) * Math.min(1, dt * 5); if (e[3] === 'banco') { p.x = x; p.z = e[1]; p.mx = p.x; p.mz = p.z; } if (e[4] < 1e8 && (p.t -= dt) < 0) { p.i++; p.t = p.f.r[p.i % p.f.r.length][4] * rand(.8, 1.2); }
};
/* ---------- puertas ---------- */
function abreP(p, calla) { p.abierta = true; if (p.led) p.led.color.copy(lin('#5fe08a')); if (!calla) Snd.metro('pago'); if (p.tipo === 'boveda') { Snd.metro('puertas'); BK.vaciada = BK.vaciada || 0; if (!BK.golpe) for (let i = 0; i < 5; i++) BK.tomado['saca' + i] = BK.vaciada ? T : 0; } }
BK.abre = id => abreP(puertaB(id)); BK.abierta = id => puertaB(id).abierta;
function muevePuertas(dt) {
  const cerca = (p, o, r) => Math.abs(o.x - OX_B - p.x) < r && Math.abs(o.z - p.z) < r;
  for (const p of PUE) {
    if (p.eje3) { p.k = clamp(p.k + (p.abierta ? dt * .55 : -dt), 0, 1); p.eje3.rotation.y = -p.k * p.k * (3 - 2 * p.k) * 1.9; p.volante.rotation.z = p.k * 9 + (BK.fuerza && BK.fuerza.p === p ? T * 2 : 0); continue; }
    if (p.persiana) { p.ps = clamp((p.ps || 0) + (BK.alarma ? dt : -dt) * 1.2, 0, 1); p.persiana.scale.y = .06 + p.ps * 1.5; p.persiana.position.y = 2.72 - p.ps * .75; continue; } if (!p.hoja) continue;
    const libre = p.tipo === 'libre' || p.abierta, ab = p.tipo === 'rejilla' ? cerca(p, P, 1.5) && !!P.agachado : p.tipo === 'oculta' ? p.abierta : libre && (cerca(p, P, 1.9)) || peds.some(o => o.room === BK && !(o.f && o.f.q === 'cliente') && cerca(p, o, 1.5)) || cops.some(o => o.room === BK && cerca(p, o, 1.5)); p.k = clamp(p.k + (ab ? dt * 3.4 : -dt * 2.4), 0, 1); if (p.gira) p.hoja.rotation.y = -p.k * 1.45; else if (p.tipo === 'rejilla') p.hoja.position.y = p.k * .95; else { p.hoja.position.x = -p.k * (p.w - .2); p.hoja.scale.x = 1 - p.k * .55; } if (p.led && !p.abierta) p.led.color.copy(lin(p.k > .3 ? '#5fe08a' : '#ff4b4b'));
  }
}
function fuerzaP(p) { const c = CONTROLES[p.tipo], g = BK.golpe; BK.fuerza = { p, t: 0, n: c[3] * (g && g.plan === 'bruto' ? .4 : 1) }; if (p.tipo === 'boveda' && T > BK.camOff) suenaAlarma('Los sensores han notado el taladro', 60); }
function sigueFuerza(dt) {
  const f = BK.fuerza; if (!f) return; const lejos = Math.hypot(P.x - OX_B - f.p.x, P.z - f.p.z) > 3 || P.dead; $('rob').style.display = lejos ? 'none' : 'block'; if (lejos) { BK.fuerza = null; return; }
  f.t += dt; $('rob').firstElementChild.style.width = clamp(f.t / f.n, 0, 1) * 100 + '%'; if (T % .5 < dt) Snd.punch(); if (f.t < f.n) return; BK.fuerza = null; $('rob').style.display = 'none'; abreP(f.p); if (f.p.tipo !== 'boveda') suenaAlarma('Has forzado: ' + CONTROLES[f.p.tipo][1].toLowerCase());
}
function teclado(p) {
  let v = ''; const pinta = () => openPanel('Control 3 · Clave', `${BK.clave ? 'En tu nota pone: ' + BK.clave + '\n\n' : 'No tienes la clave.\n\n'}[ ${(v + '····').slice(0, 4).split('').join(' ')} ]`, [...'1234567890'].map(n => ({ t: n, f: () => { v += n; if (v.length < 4) return pinta(); closePanel(); if (v === BK.codigo) { abreP(p); toast('Clave correcta'); } else { BK.fallos = (BK.fallos || 0) + 1; Snd.metro('cierra'); if (BK.fallos > 1) { BK.fallos = 0; suenaAlarma('Clave incorrecta dos veces'); } else toast('Clave incorrecta.\nA la segunda salta la alarma'); } } })).concat(back('Dejarlo'))); pinta();
}
function accionPuerta(p) {
  const c = CONTROLES[p.tipo], g = BK.golpe; if (BK.fuerza) return null; const z_ = primeraB('puerta', p, BK); if (z_) return z_; if (g && g.control) { const a = g.control(p, () => abreP(p), porque => suenaAlarma(porque, 75)); if (a) return a; }
  const o = (label, run) => ({ label, run }), pista = () => { p.probada = true; Snd.metro('cierra'); toast(`${c[0]} · ${c[1]}\n${c[2]}`, 3.5); };
  if (p.tipo === 'tarjeta' && BK.tarjeta) return o('Pasar la tarjeta', () => abreP(p)); if (p.tipo === 'clave' && BK.clave) return o('Teclear la clave', () => teclado(p));
  if (p.tipo === 'mano' && BK.autoriza) return o('Poner la mano', () => { abreP(p); toast('Mano reconocida.\nHoy te llamas Gutiérrez'); });
  if (p.tipo === 'boveda') return p.probada ? o('Taladrar la cámara', () => fuerzaP(p)) : o('Examinar la cámara', pista);
  if (!p.probada) return o(p.tipo === 'mano' ? 'Poner la mano' : 'Probar la puerta', () => { pista(); if (p.tipo === 'mano') BK.sus = Math.min(.95, BK.sus + .3); }); return o('Forzar (salta la alarma)', () => fuerzaP(p));
}
/* ---------- qué se puede hacer en cada sitio ---------- */
const cogido = id => T - (BK.tomado[id] === undefined ? -1e9 : BK.tomado[id]) < 600;
function consola() {
  const h = f => () => { closePanel(); f(); Snd.metro('pago'); };
  openPanel('Consola de seguridad', 'Aquí manda quien se sienta.\nTodo lo que toques vuelve solo a su sitio.', [{ t: 'Congelar las cámaras · 90 s', main: T > BK.camOff, off: T < BK.camOff, f: h(() => { BK.camOff = T + 90; toast('Cámaras congeladas: 90 s'); }) }, { t: 'Autorizar tu mano en el lector del sótano', main: !BK.autoriza, off: BK.autoriza, f: h(() => { BK.autoriza = true; toast('Mano autorizada'); }) }, { t: 'Cortar los láseres · 75 s', off: T < BK.laserOff, f: h(() => { BK.laserOff = T + 75; toast('Láseres apagados: 75 s'); }) }, back('Dejarlo como estaba')]);
}
// botín suelto: [x, z, qué se lee en el botón, mínimo, máximo, texto al cogerlo]; cada zona aporta el suyo en «botin»
function cogeBotin(id, b) { BK.tomado[id] = T; const n = Math.round(rand(b[3], b[4]) / 10) * 10; S.money += n; Snd.coin(); P.recoge = .55; toast(`${b[5]}\n+${n} €`); crime(BK.alarma ? 6 : 3); save(); }
BK.contexto = () => {
  if (P.y > .6) return null; const x = P.x - OX_B, z = P.z, cu = contextoCuerpos(x, z, BK); if (cu || P.ocio) return cu; const c = (a, b, r) => Math.hypot(x - a, z - b) < r, en = (id, r) => c(...SITIOS_B[id], r), o = (label, run) => ({ label, run });
  if (z > 42.4 && Math.abs(x) < 2.6) return o('Salir a la calle', () => primera('salir de sala'));
  let p = null, d = 2; for (const q of PUE) if (CONTROLES[q.tipo] && !q.abierta && q.k < .5) { const e = Math.hypot(q.x - x, q.z - z); if (e < (q.tipo === 'boveda' ? 2.8 : d)) { p = q; d = e; } } if (p) { const a = accionPuerta(p); if (a) return a; }
  const suyo = primeraB('contexto', x, z, o, c, BK); if (suyo) return suyo;
  const lib = puertaB('libreria'); if (!lib.abierta && Math.hypot(lib.x - x, lib.z - z) < 2) return o(z > lib.z ? 'Tirar de un libro' : 'Empujar la librería', () => { lib.abierta = true; Snd.metro('puertas'); toast('La librería gira.\nEl director también tenía prisa por irse'); });
  if (en('montacargas', 1.9)) return o('Salir por el montacargas', () => { const e = curbAt('CIB NEP', .5, 1, 1.4); P.back = { x: e.x, z: e.z, a: e.along }; Snd.metro('puertas'); primera('salir de sala'); toast('Callejón de atrás del banco'); });
  if (!BK.tarjeta && en('tarjeta', 1.9)) return o('Coger la tarjeta de empleado', () => { BK.tarjeta = true; P.recoge = .55; Snd.metro('pago'); const g = peds.find(q => q.room === BK && q.f.id === 'gestor'); if (g && dist(g, P) < 6 && g.pose === 'banco') { BK.sus = Math.min(.9, BK.sus + .45); bubble(g, 'Perdone… ¿eso no es mío?', 'ira'); } toast('Tarjeta de empleado.\nAbre casi todo, menos lo que importa', 3); });
  if (!BK.clave && en('nota', 2)) return o('Mirar la nota de la mesa', () => { BK.clave = BK.codigo; toast(`«Clave del sótano: ${BK.codigo}.\nNo apuntar en ningún sitio.»`, 4); });
  if (!puertaB('director').abierta && en('timbre', 1.7)) return o('Pulsar el botón de la secretaria', () => { abreP(puertaB('director')); toast('Bzzzz. El director recibe'); });
  if (en('consola', 2)) return o('Consola de seguridad', consola); if (!BK.uniforme && en('uniforme', 1.7)) return o('Coger gorra y acreditación', () => { BK.uniforme = true; BK.gorra = gorra(P.mesh); toast('Gorra y acreditación de vigilante.\nDe lejos, cuelas', 3); });
  if (en('cafe', 1.5) && S.hp < 100) return o('Tomar un café', () => { S.hp = Math.min(100, S.hp + 20); Snd.metro('pago'); toast('Café de máquina. Cura más el susto que el sabor'); });
  for (const y of ZONAS_B) for (const id in y.botin || {}) if (!cogido(id) && c(y.botin[id][0], y.botin[id][1], 1.9)) return o(y.botin[id][2], () => cogeBotin(id, y.botin[id]));
  if (en('saldo', 1.6)) return o('Mirar el saldo', () => toast(`Saldo disponible: ${eur(S.money)}.\nEl banco le recuerda que podría ser más`)); if (en('maqueta', 3) && x > -26) return o('Ver la maqueta', () => toast('Maqueta de seguridad: tarjeta, clave, mano, láseres y cámara.\nY un montacargas que sube del archivo', 4.5));
  for (const q of FALSAS_B) if (c(q[0], q[1], 1.5)) return o('Probar la puerta', () => { Snd.metro('cierra'); toast(q[4]); });
  const k = clerks.find(q => q.room === BK), v = nearPed(); if (k && z > 16 && z < 18.6 && Math.abs(x + 3) < 9.6) return o('Ventanilla', () => talk(BK.place)); return v ? { label: 'Hablar', ped: v, run: () => hablar(v) } : null;
};
// el siguiente control sin pasar, para las indicaciones de la misión
BK.falta = () => { const p = ['personal', 'seguridad', 'sotano', 'mano'].map(puertaB).find(q => !q.abierta && P.z > q.z); return p ? CONTROLES[p.tipo][1].toLowerCase() : 'galería de láseres'; };
/* ---------- cada fotograma ---------- */
function monitores(g, w, h) {
  g.fillStyle = '#0b1114'; g.fillRect(0, 0, w, h); const on = T > BK.camOff; for (let i = 0; i < 6; i++) { const nc = (i + (T / 9 | 0) * 6) % OB.camaras.length, x = i % 3 * w / 3 + 5, y = (i / 3 | 0) * h / 2 + 5, W = w / 3 - 10, H = h / 2 - 10, c = OB.camaras[nc], r = 13; g.save(); g.beginPath(); g.rect(x, y, W, H); g.clip(); g.fillStyle = on ? '#13262b' : '#22282c'; g.fillRect(x, y, W, H); const q = (a, b) => [x + W / 2 + (a - c.x) * W / 2 / r, y + H / 2 + (b - c.z) * H / 2 / r];
    g.strokeStyle = '#4d8f96'; g.lineWidth = 2; for (const s of SAL) { const [a, b] = q(s.x0 + OX_B, s.z0), [e, f] = q(s.x1 + OX_B, s.z1); g.strokeRect(a, b, e - a, f - b); } if (on && !c.rota) { for (const p of [...peds, ...cops, P]) if (enBanco(p)) { const [a, b] = q(p.x, p.z); g.fillStyle = p === P ? '#ff5a4a' : p.agente || p.cop ? '#4db8ff' : '#e9cf86'; g.beginPath(); g.arc(a, b, 5, 0, 7); g.fill(); } } g.fillStyle = on ? '#9fe0e6' : '#8a8d8c'; g.font = '700 15px system-ui, sans-serif'; g.fillText(c.rota ? 'CÁM ' + (nc + 1) + ' · SIN SEÑAL' : on ? 'CÁM ' + (nc + 1) : 'IMAGEN CONGELADA', x + 8, y + 18); g.restore(); }
}
function updateBanco(dt) {
  if (P.inside !== BK) { if (BK.vivo) apagaBanco(); return; } const x = P.x - OX_B, z = P.z;
  muevePuertas(dt); sigueFuerza(dt); veSalas(x, z); todasB('cada', dt, x, z, BK);
  const camOn = T > BK.camOff && !(BK.golpe && BK.golpe.plan === 'sigilo'); for (const c of OB.camaras) { if (c.rota) continue; if (camOn && !c.ve) c.a = c.a0 + Math.sin(T * .55 + c.x) * c.ba; c.c.rotation.set(.5, c.a, 0); c.v.rotation.y = c.a; c.v.visible = camOn; c.m.color.copy(lin(c.ve ? '#ff2a3a' : '#ff8a4a')); c.luz.color.copy(lin(camOn ? '#ff4b4b' : '#3a4044')); }
  const corta = T < BK.laserOff || BK.golpe && BK.golpe.plan !== 'bruto'; OB.haces.forEach((h, i) => { h.visible = !corta && (T + i * .8) % 3 < 1.75; if (h.visible && !P.dead && Math.abs(z - h.z) < .3 && Math.abs(x - 5) < 4 && !(BK.lt > T)) { BK.lt = T + 1.2; S.hp = Math.max(1, S.hp - 8); Snd.metro('cierra'); suenaAlarma('Has cortado un haz láser'); } });
  // arco detector: pita si llevas armas de fuego o de golpe
  const lado = z > 38 ? 1 : 0, arco = puertaB('arco'); if (BK.lado !== undefined && lado !== BK.lado && !lado && Object.keys(S.ammo).some(k => S.ammo[k] > 0) && !(BK.golpe && BK.golpe.plan !== 'bruto')) { BK.arcoT = T + 2.5; Snd.metro('cierra'); const g = peds.find(p => p.room === BK && p.f.id === 'arco'); if (g && !BK.alarma) { bubble(g, pick(['Pita usted más que un tren. Las manos donde las vea.', 'Eso no son las llaves. No lo saque y tan amigos.', 'Pase, pero le tengo fichado.']), 'ira'); BK.sus = Math.max(BK.sus, .28); } } BK.lado = lado; if (arco.luz) arco.luz.material.color.copy(lin(T < BK.arcoT ? '#ff3040' : '#5fe08a'));
  if (BK.alarma) { BK.at += dt; if (BK.at % 1.1 < dt) Snd.alarm(); tiñe(.12 + .88 * Math.pow(.5 + .5 * Math.sin(BK.at * 5.5), 2)); if (!wanted && BK.at > 3) { BK.alarma = false; BK.sus = 0; } } else { tiñe(0); sospecha(dt); }
  for (const p of peds) if (p.room === BK && p.agente && (p.act && /huye|manos|cubre/.test(p.act.k) || p.flee > 0 && !(p.sig && /herido|muerto/.test(p.sig.e)))) { suenaAlarma('Un vigilante ha dado el aviso'); if (peds.includes(p)) alerta(p); break; }
  panelVig(true); if ((BK.pt -= dt) < 0) { BK.pt = .4; if (KIT.monitores && z < -3 && x > 13 && z > -17) { const im = KIT.monitores.image; monitores(im.getContext('2d'), im.width, im.height); KIT.monitores.needsUpdate = true; } }
}
BK.camara = () => {
  const h = BK.piso(P.x, P.z) + P.y, kh = P.hondo || 0, ty = h + 1.62 - .5 * (P.agK || 0) - .42 * kh, pit = camPitch * (1 - .85 * kh), cp = Math.cos(pit), dx = -Math.sin(camYaw) * cp, dz = -Math.cos(camYaw) * cp, dy = Math.sin(pit) * .8, D = camera.aspect < 1 ? 5.6 : 4.8, altos = BK.boxes.filter(b => b.h > 1.5 && Math.abs(b.x0 - P.x) < 14 && Math.abs(b.z0 - P.z) < 14); let d = hastaDonde(P.x - OX_B, ty, P.z, dx, dy, dz, D, altos);
  BK.cd = BK.cd === undefined || d < BK.cd ? d : Math.min(d, BK.cd + .12); d = BK.cd; const lado = Math.min(.42, d * .12), sx = -Math.cos(camYaw) * lado, sz = Math.sin(camYaw) * lado, q = hastaDonde(P.x - OX_B, ty, P.z, sx / (lado || 1), 0, sz / (lado || 1), .8, altos) > lado + .2 ? 1 : 0;
  camera.position.set(P.x + dx * d + sx * q, ty + dy * d, P.z + dz * d + sz * q); camera.lookAt(P.x + sx * q - dx * 2, ty - dy * 1.2, P.z + sz * q - dz * 2); if (P.mesh && !P.dead) P.mesh.visible = d > .7 && !P.oculto; const n = d < 1.7 ? .12 : .25; if (camera.near !== n) { camera.near = n; camera.updateProjectionMatrix(); }
};
BK.mini = (g, proj) => {
  const abajo = BK.piso(P.x, P.z) < SOTANO / 2; g.fillStyle = '#14181b'; g.fillRect(0, 0, 224, 224); const caja = (x0, z0, x1, z1, c) => { g.fillStyle = c; g.beginPath(); [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].forEach(q => g.lineTo(...proj(OX_B + q[0], q[1]))); g.fill(); };
  for (const s of SAL) if (RAMPAS_B[s.id] || (s.y < -1) === abajo) caja(s.x0 + .15, s.z0 + .15, s.x1 - .15, s.z1 - .15, ['#a5a08f', '#7d8a86', '#8a6a6a'][s.zona]); for (const p of PUE) if (p.tipo !== 'vidrio' && p.tipo !== 'ventanilla' && p.tipo !== 'oculta') { const w = p.w / 2, e = p.eje === 'z' ? [w, .3] : [.3, w]; caja(p.x - e[0], p.z - e[1], p.x + e[0], p.z + e[1], CONTROLES[p.tipo] && !p.abierta ? '#ff4b4b' : '#d8d2c6'); } if (!abajo) caja(-2, 43.4, 2, 45, '#5fc98a');
  const punto = (p, c, r) => { const q = proj(p.x, p.z); g.fillStyle = c; g.beginPath(); g.arc(q[0], q[1], r, 0, 7); g.fill(); }; for (const p of peds) if (p.room === BK) punto(p, p.agente ? '#4db8ff' : '#ffd166', p.agente ? 6 : 4); for (const p of cops) if (p.room === BK) punto(p, '#4d8dff', 7);
};

export { BK, empleaB, preparaBanco, updateBanco };
