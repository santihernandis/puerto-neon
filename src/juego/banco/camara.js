/* La Cámara del Oro: cose sus partes (puerta, taladro, sala, cajas, billetes) y pone lo que se puede hacer dentro.
   Estado para la misión en BK.oro (camara_billetes.js): { cap, lleva, valor, llena, caido, abierta, cobrada }. Fuera de una misión se cobra al salir; si la misión lo paga ella, que ponga cobrada = true. */
import { clamp, eur, pick, rand } from '../../nucleo/utiles.js';
import { crime, save, toast } from '../../nucleo/eventos.js';
import { SOTANO } from '../../contenido/banco.js';
import { P, S, T, mate, peds, wanted } from '../../nucleo/estado.js';
import { Batch } from '../../motor/gfx.js';
import { animatePerson } from '../../personajes/persona.js';
import { Snd } from '../../motor/audio.js';
import { updateHead } from '../../personajes/rostro.js';
import { bubble } from '../../personajes/gestos.js';
import { OX_B } from '../banco_plano.js';
import { OB } from '../banco_obra.js';
import { zonaBanco } from './registro.js';
import { brillaOro, lingoteGeo, matsOro } from './camara_oro.js';
import { PAR, VALOR_LINGOTE, cogeRC, devuelve, lingoteCerca, llenaPareja, oroSuelto, quitaLingote, reponLingotes, sueltaCoge } from './camara_recoge.js';
import { PB, muevePuerta, obraPuerta, reponPuerta } from './camara_puerta.js';
import { bolsaNueva, cabeBolsa, fajo, gotea, limpiaBilletes, lingotesDe, meteBolsa, mueveBilletes, vistaBolsa } from './camara_billetes.js';
import { CMO, matsSala, montaSala, reguero } from './camara_sala.js';
import { CC, cierraCC, encuadra, ruedaCC, tomaCC } from './camara_cine.js';
import { empiezaTaladro, guardaTaladro } from './camara_taladro.js';
import { CJ, matsCajas, montaCajas, recogeCaja, reponCajas, taladraCaja } from './camara_cajas.js';
const CM = { dos: 0, corre: 0, llave: false, cuerda: 0, gema: false, notas: 0, murmullo: 4, peso: 0, dorm: null, avisado: false, visto: false };
const PERISTA = .02, dentroCO = z => z < -86.2, llevaCO = (BK, id) => BK.tomado[id] !== undefined && T - BK.tomado[id] < 600;
const DORMIDO = ['…doscientos doce, doscientos trece…', 'zzz… ese lingote es mío, mamá…', '…cinco minutos más, Paquita…', '…zzz… no, señor director, no estaba durmiendo…', '…y con lo que sobre, una croqueta…'];
/* el vigilante que duerme sobre el oro: tumbado de espaldas en la ladera del monte */
function duermeCO(p) { p.ido = true; p.sinSombra = true; CM.dorm = p; }
function tumbaCO(dt) {
  const p = CM.dorm; if (!p || !peds.includes(p) || p.down) return; const m = p.mesh, u = m.userData, t = T * 1.1, r = Math.sin(t), [mx, mz] = CMO.MONTE, z = mz + 2.15; p.x = p.mx = OX_B + mx; p.z = p.mz = z + .6; p.a = 0; m.position.set(OX_B + mx, SOTANO + .5, z); m.rotation.set(-1.12, 0, .05, 'YXZ'); u.torso.rotation.set(.0, 0, 0); u.torso.scale.setScalar(1 + r * .008);
  u.legL.rotation.set(-.42, 0, -.12); u.legR.rotation.set(-.95, 0, .16); u.kneeL.rotation.x = .3; u.kneeR.rotation.x = 1.2; u.armR.rotation.set(-.35, 0, .12); u.elbR.rotation.set(-1.35, 0, -.75); u.armL.rotation.set(-2.7, 0, -.75); u.elbL.rotation.set(-1.0, 0, 0); if (u.neck) u.neck.rotation.set(.32 + r * .025, .35, .16); updateHead(m, 3, 'cansado', null, dt); if (u.head) u.neck.rotation.y = .35;
  if ((CM.murmullo -= dt) < 0) { CM.murmullo = rand(7, 13); if (Math.hypot(P.x - p.x, P.z - p.z) < 9 && !CC.on) bubble(p, pick(DORMIDO)); }
}
function llaveCO(BK) {
  const p = CM.dorm, duerme = p && peds.includes(p) && !p.down; if (duerme && CM.corre > 0 && !CM.avisado) { CM.avisado = true; bubble(p, '¿Eh? …ah, sigo soñando. Un ladrón muy majo…'); BK.sus = Math.min(.9, BK.sus + .35); toast('Has llegado corriendo.\nEspera un momento y vuelve a probar', 2.8); return; }
  CM.llave = true; P.recoge = .55; Snd.metro('pago'); toast('Una llave de cuerda, con forma de sol.\nNo es de ninguna puerta', 3.4); if (duerme) bubble(p, '…devuélvela luego…');
}
/* el Astrolabio: con la llave se le da cuerda, los aros se alinean, suena su caja de música y suelta el corazón */
const NOTAS_CO = [[0, 0], [.32, 4], [.64, 7], [.96, 11], [1.28, 9], [1.76, 7], [2.08, 4], [2.4, 5], [2.72, 9], [3.04, 12], [3.52, 11], [3.84, 7], [4.16, 14], [4.64, 12], [5.1, 16]];
const campanaCO = n => Snd.con((ac, sal) => { const t = ac.currentTime; for (const [k, v, d] of [[1, .09, 1.5], [2.76, .03, .6], [5.4, .012, .25]]) { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = 587 * Math.pow(2, n / 12) * k; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0005, t + d); o.connect(g); g.connect(sal); o.start(t); o.stop(t + d + .05); } });
function cuerdaCO(BK) {
  const [x, z] = CMO.ALTAR; CM.notas = 0; let g0 = 0; P.a = Math.PI; ruedaCC([
    { d: 2.6, cam: k => encuadra(x + 3.2 - k * .8, 1.3 + k * .5, z + 4.6 - k * .6, x, 2.7, z, 44), cada(dt, k, t) { CM.cuerda = k * .3; g0 = t; musicaCO(t); } },
    { d: 3.4, cam: k => encuadra(x - 1.1 + k * .9, 3.0 + k * .12, z + 2.9 - k * 1.1, x, 3.08, z, 36 - k * 8), cada(dt, k, t) { CM.cuerda = .3 + k * .7; musicaCO(g0 + t); CMO.halo.scale.setScalar(1.5 + k * 1.6); } },
  ], () => { CM.cuerda = 1; CM.gema = true; toast('Los aros se paran en fila.\nEl Corazón de Neón está suelto', 3.2); });
}
const musicaCO = t => { while (CM.notas < NOTAS_CO.length && NOTAS_CO[CM.notas][0] < t) campanaCO(NOTAS_CO[CM.notas++][1]); };
function giraCO(dt) { const k = CM.cuerda, q = k >= 1 ? 0 : (k > .3 ? 1 - (k - .3) / .7 : 1) * (1 + k * 14); CMO.anillos.forEach((m, i) => { const e = m.userData.eje; m.rotation[e] += dt * [.22, -.31, .4][i] * q; if (k > .55) m.rotation[e] -= Math.sin(m.rotation[e]) * Math.min(1, dt * 3.4 * (k - .55) * 2.4); }); CMO.gema.visible = CMO.halo.visible = !CM.vacio; CMO.gema.rotation.y += dt * .7; CMO.gema.position.y = CM.gema ? -.12 : Math.sin(T * 1.3) * .02; if (!CC.on) CMO.halo.scale.setScalar(1.45 + Math.sin(T * 2.2) * .12); }
/* carreta suelta: se empuja por el raíl y vale de parapeto */
function empujaCO(c) { const l = P.z > c.z ? -1 : 1; c.v = l * 2.6; Snd.metro('rueda', 1); P.pose = 'empuja'; P.poseT = .8; }
function ruedaCO(dt) { for (const c of CMO.carretas) if (c.v) { const z = c.z + c.v * dt; c.v *= Math.exp(-dt * .9); if (z < -99.3 || z > -89.8) { c.v *= -.25; Snd.crash(.3); } else if (Math.abs(P.x - OX_B - c.x) < .95 && Math.abs(P.z - z) < 1.2 && Math.sign(P.z - c.z) === Math.sign(c.v)) c.v = 0; else c.z = z; if (Math.abs(c.v) < .08) c.v = 0; c.g.position.z = c.z; c.caja.z0 = c.z - .86; c.caja.z1 = c.z + .86; if ((c.son = (c.son || 0) - dt) < 0) { c.son = .24; Snd.metro('rueda', Math.min(1, Math.abs(c.v) * .4)); } } }
/* la primera vez que se entra: plano de asombro */
function asombroCO() {
  CM.visto = true; const z0 = P.z; ruedaCC([
    { d: 2.9, cam: k => { const e = k * k * (3 - 2 * k); encuadra(5 + 2.6 * (1 - e), .55 + e * 2.3, z0 + 1.0 - e * 3.4, 5, 2.2 + e * .5, -104, 66); }, cada(dt) { P.mesh.position.set(P.x, BK_piso(), P.z); animatePerson(P.mesh, T, 0, false); } },
    { d: 2.6, cam: k => encuadra(3.7 - k * .9, 1.75 - k * .25, -90.6 - k * 1.3, 1.1, .8, -92.7, 50) },
  ], () => toast('La Cámara del Oro.\nCaben diez lingotes en la bolsa, elige bien', 4), { corte: true }); }
const BK_piso = () => SOTANO + P.y;
const apuntaCO = (BK, c, texto) => { Snd.coin(); if (BK.oro.cosas.length % 3 === 1) crime(2); toast(`${texto}\n+${eur(c.valor)} · bolsa: ${eur(BK.oro.valor)}`, 1.8); };
// la primera vez de cada visita, si nadie te persigue, se ve de cerca
const deCerca = BK => { if (CM.cerca || BK.alarma || wanted) return false; return CM.cerca = true; };
function cogeLingote(BK, q) {
  let ido = null; const cosa = { n: 'Lingote', valor: VALOR_LINGOTE, peso: 12, t: 'lingote' }, texto = q.x < -9 ? 'De la jaula abierta,\nque para algo estaba abierta' : q.x > 12 ? 'Un lingote de la balda.\nEl hueco se nota muchísimo' : 'Un lingote. Doce kilos\nque parecen veinte';
  if (!cabeBolsa(BK.oro, cosa)) return meteBolsa(BK.oro, cosa); cogeRC(P, { de: [q.x, q.y, q.z], giro: q.e[3], objeto: oroSuelto(CMO.geoL), pesa: 1, metal: true, bolsa: BK.oro, cosa, cine: deCerca(BK), quita: () => { ido = quitaLingote(q); }, repon: () => { if (ido) devuelve(ido); }, alMeter: si => { if (si) apuntaCO(BK, cosa, texto); else if (ido) devuelve(ido); } });
}
let ladrillos = null;      // fajos retractilados: lo que se coge de la mesa de una vez
function cogeFajos(BK, x, z) {
  if (!ladrillos) ladrillos = [0, 1, 2].map(i => { const B = new Batch(); for (let k = 0; k < 8; k++) fajo(B, i, 0, (k >> 1) * .027, (k % 2 - .5) * .1, Math.PI * (k % 3 === 1)); return new THREE.Mesh(B.geo(), OB.mats.camara_billetes); });
  const v = pick([0, 1, 1, 2]), cosa = { n: 'Fajos', valor: [180000, 270000, 360000][v], peso: 6, t: 'fajo' }, [bx, bz] = CMO.MESA; if (!cabeBolsa(BK.oro, cosa)) return meteBolsa(BK.oro, cosa);
  cogeRC(P, { de: [bx + clamp(x - bx, -1.3, 1.3), .83, bz + clamp(z - bz, -.42, .42)], objeto: ladrillos[v].clone(), pesa: .35, medio: .12, bolsa: BK.oro, cosa, alMeter: si => { if (si) apuntaCO(BK, cosa, ['Fajos de veinte', 'Fajos de cien', 'Fajos de quinientos'][v]); } });
}
function cogeGema(BK) {
  const cosa = { n: 'El Corazón de Neón', valor: 600000, peso: 6, t: 'joya' }, m = new THREE.Vector3(), g = CMO.gema.clone(); if (!cabeBolsa(BK.oro, cosa)) return meteBolsa(BK.oro, cosa); CMO.gema.getWorldPosition(m); g.scale.setScalar(.62); g.visible = true; const a = Math.atan2(P.x - m.x, P.z - m.z);
  cogeRC(P, { de: [P.x - OX_B - Math.sin(a) * .62, 1.5, P.z - Math.cos(a) * .62], objeto: g, pesa: .5, medio: .13, bolsa: BK.oro, cosa, cine: deCerca(BK), quita: () => { CM.vacio = true; }, repon: () => { CM.vacio = false; }, alMeter: si => { if (!si) { CM.vacio = false; return; } BK.tomado.corazon_oro = T; apuntaCO(BK, cosa, 'El Corazón de Neón.\nEstá templado, como si latiera'); } });
}
function contextoCO(x, z, o, c, BK) {
  if (!dentroCO(z) || CC.on || !BK.oro || P.rec) return null; const b = BK.oro;
  for (const q of CJ.L) if (Math.abs(z - q.z) < 1 && x > 21.6) return q.abierta ? q.llena ? o('Recoger lo que quedó', () => recogeCaja(BK, q)) : null : o('Taladrar la caja ' + ['I', 'II', 'III', 'IV', 'V', 'VI'][q.i], () => taladraCaja(BK, q));
  const [ax, az] = CMO.ALTAR; if (Math.hypot(x - ax, z - az) < 4.3 && !CM.vacio) return CM.gema ? o('Coger el Corazón de Neón', () => cogeGema(BK)) : CM.llave ? o('Dar cuerda al Astrolabio', () => cuerdaCO(BK)) : o('Mirar el Astrolabio', () => toast('Una esfera de aros de oro con un rubí dentro.\nEn el pie hay un hueco con forma de sol', 3.4));
  const [mx, mz] = CMO.MONTE; if (!CM.llave && !CM.vacio && Math.hypot(x - mx, z - mz - 2.6) < 1.9) return o(CM.dorm && peds.includes(CM.dorm) ? 'Quitarle la llave al dormido' : 'Coger la llave del montón', () => llaveCO(BK));
  const [bx_, bz_] = CMO.MESA; if (Math.abs(x - bx_) < 2.9 && Math.abs(z - bz_) < 1.95) return P.rec ? null : o(b.lleva + 6 > b.cap ? 'Meter otro fajo a presión' : 'Meter fajos en la bolsa', () => cogeFajos(BK, x, z));
  for (const q of CMO.carretas) if (q.movil && !q.v && Math.abs(x - q.x) < .8 && Math.abs(z - q.z) > .95 && Math.abs(z - q.z) < 1.7) return o('Empujar la carreta', () => empujaCO(q));
  const l = !P.rec && lingoteCerca(x, z, CMO.carretas); if (l) return o(`Coger un lingote · ${lingotesDe(b)}/${b.maxLing}`, () => cogeLingote(BK, l));
  if (c(...CMO.BASCULA, 1.1)) return o('Subirse a la báscula', () => { const k = (S.hero ? 61 : 78) + b.lleva * .6; CM.peso = k; Snd.metro('rueda', .5); toast(`${k.toFixed(1).replace('.', ',')} kilos${b.lleva ? ', bolsa incluida' : ''}.\nEn oro valdrías ${(k * 78300 / 1e6).toFixed(2).replace('.', ',')} millones`, 3.4); });
  return null;
}
zonaBanco({
  id: 'camara', salas: ['camara'], acabados: { camara: ['camara_muro', 'camara_suelo', 2.1] }, luces: { camara: false }, techo: { camara: false }, puertaObra: obraPuerta,
  materiales(M_, ob) { matsOro(M_, ob); matsSala(M_); matsCajas(M_); }, amuebla(K) { montaSala(K, lingoteGeo(true)); montaCajas(K); },
  gente: [{ q: 'guardia', id: 'dormilon', r: [[-5.4, -104.9, 0, null, 1e9]], look: { v: 4 }, nace: duermeCO }],
  alEntrar(BK) {
    if (!BK.tomaOro) { const antes = BK.camara; BK.camara = () => CC.on ? tomaCC() : antes(); BK.tomaOro = true; } const vacio = llevaCO(BK, 'corazon_oro'); Object.assign(CM, { llave: false, cuerda: vacio ? 1 : 0, gema: false, vacio, avisado: false, visto: false, corre: 0, muerto: false }); sueltaCoge(P); sueltaCoge(mate); mate.ocio = null; Object.assign(PAR, { bolsa: BK.oroP = bolsaNueva(), c: null, atasco: 0, pausa: 1.2 }); CM.cerca = false; reponLingotes(); BK.oro = bolsaNueva(); vistaBolsa(null); vistaBolsa(null, mate); limpiaBilletes(); reguero(); reponPuerta(); reponCajas(BK); guardaTaladro(); for (const c of CMO.carretas) { c.v = 0; c.z = c.z0; c.g.position.z = c.z; c.caja.z0 = c.z - .86; c.caja.z1 = c.z + .86; }
  },
  puerta(p, BK) { if (p.tipo !== 'boveda' || CC.on) return null; if (!p.probada && !BK.golpe) return { label: 'Examinar la cámara', run() { p.probada = true; Snd.metro('cierra'); toast('Cámara del oro · Puerta n.º 1\nCuarenta centímetros de acero.\nTocará taladrar', 3.5); } }; return { label: 'Taladrar la cámara', run: () => empiezaTaladro(BK, () => BK.abre('camara')) }; },
  contexto: contextoCO,
  cada(dt, x, z, BK) {
    if (CC.on) { if (P.dead) { CC.fin = null; CC.saltada = true; cierraCC(); guardaTaladro(); PB.manda = null; } else { if (P.ocio !== CC.pasa) P.ocio = CC.pasa; if (!BK.alarma) BK.sus = CC.sus; } } else CC.sus = BK.sus; muevePuerta(dt); const cerca = z < -70; if (!cerca) return; if (P.dead) CM.muerto = true; if (P.rec && P.ocio !== P.rec.fn && !CC.on) sueltaCoge(P); if (!P.rec) vistaBolsa(BK.oro, P, dt); llenaPareja(dt, CMO.carretas, CMO.geoL, dentroCO(z) && BK.oro.cosas.length > 0); if (!mate.rec) vistaBolsa(BK.oroP, mate, dt); CM.corre = P.speed > 4.6 ? 1.8 : Math.max(0, CM.corre - dt); brillaOro();
    BK.oro.abierta = PB.p.abierta; if (!OB.grupos.camara.visible) return; mueveBilletes(dt, x, z); gotea(dt, BK.oro); tumbaCO(dt); giraCO(dt); ruedaCO(dt); if (CMO.aguja) { const enc = Math.hypot(x - CMO.BASCULA[0], z - CMO.BASCULA[1]) < .75; CMO.aguja.rotation.z += ((enc ? 2.35 - ((S.hero ? 61 : 78) + BK.oro.lleva * .6) / 200 * 4.7 : 2.35) - CMO.aguja.rotation.z) * Math.min(1, dt * 4); }
    if (!CM.visto && z < -88 && Math.abs(x - 5) < 3 && !CC.on) { if (BK.alarma || wanted) CM.visto = true; else asombroCO(); }
  },
  apaga(BK) {
    if (CC.on) { CC.fin = null; cierraCC(); } sueltaCoge(P); sueltaCoge(mate); mate.ocio = null; guardaTaladro(); vistaBolsa(null); vistaBolsa(null, mate); const o = BK.oro; if (!o || !o.valor || o.cobrada) return;
    // van numerados: sin el comprador de la misión del golpe, un perista da el dos por ciento
    if (CM.muerto || S.hp <= 0) toast('La bolsa se queda en el banco'); else { const n = Math.round(o.valor * PERISTA); S.money += n; Snd.coin(); toast(`Todo va numerado. Sin comprador,\nun perista te da ${eur(n)}${o.caido ? `\nEn el suelo se han quedado ${eur(o.caido)}` : ''}`, 4.5); save(); } o.cobrada = true;
  },
});
