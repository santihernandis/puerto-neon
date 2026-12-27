/* Oficinas del banco: lo que se puede hacer. Información de verdad para el golpe, correos que vacían salas, bolsa, robos, chantaje y tonterías. */
import { dist, pick, rand } from '../../nucleo/utiles.js';
import { crime, save, toast } from '../../nucleo/eventos.js';
import { CAMARAS_B } from '../../contenido/banco.js';
import { P, S, T, peds } from '../../nucleo/estado.js';
import { Snd } from '../../motor/audio.js';
import { back, closePanel, openPanel } from '../../motor/paneles.js';
import { act, bubble } from '../../personajes/gestos.js';
import { OX_B, salaDe } from '../banco_plano.js';
import { ZONAS_B } from './registro.js';
import { OFB, OF_MESAS, OF_VALORES, ofAsiento } from './oficinas_becarios.js';
import { OF_OJOS } from './oficinas_nobles.js';
import { ofEsconde, ofGenteViva, ofManda } from './oficinas_gente.js';
const ofMas = (BK, n) => { BK.sus = Math.min(.9, BK.sus + n); }, ofCura = n => { S.hp = Math.min(100, S.hp + n); Snd.metro('pago'); }, ofQuien = id => peds.find(p => p.of && p.of.id === id);
// lee los vigilantes y las cámaras de verdad: si otra zona los cambia, la pantalla también
const ofRondas = () => { const L = []; for (const z of ZONAS_B) for (const f of z.gente || []) if (f.q === 'guardia') { const a = f.r.map(e => (salaDe(e[0], e[1]) || { n: '¿?' }).n), s = [...new Set(a)], t = Math.round(f.r.reduce((n, e) => n + Math.min(e[4], 999), 0)); L.push(f.r.length < 2 || Math.max(...f.r.map(e => Math.hypot(e[0] - f.r[0][0], e[1] - f.r[0][1]))) < 1.5 ? `· ${s[0]}: uno fijo` : `· ${s.slice(0, 3).join(' → ')}: ronda con ${t} s de paradas`); } return L; };
const ofCamaras = () => { const c = {}; for (const [x, z, , , b, al] of CAMARAS_B) { const n = (salaDe(x, z) || { n: '¿?' }).n; (c[n] = c[n] || []).push([Math.round(b * 114.6), al]); } return Object.keys(c).map(n => `· ${n}: ${c[n].length > 1 ? c[n].length + ' cámaras, barren' : 'una, barre'} ${c[n][0][0]}° y ${c[n].length > 1 ? 'ven' : 've'} a ${c[n][0][1]} m`); };
const OF_CHISME = { 0: 'Hoja «cuadre_final_FINAL_v7».\nA la cuenta le falta un euro desde enero.\nLa culpa, en todas las celdas, es de Íñigo.', 1: 'Chat «Fuga del lunes»: «el conducto de detrás del almacén da al acceso del sótano. A gatas, por la rejilla».', 2: 'Un solitario.\nLleva 4.012 partidas. Ha ganado dos.', 3: 'Lista de morosos por simpatía.\nEl director debe 88.000 €.\nMotivo: «es el director».', 4: 'Pantallazo azul.\n«Su equipo necesita vacaciones.»\nÉl también.', 6: 'Ofertas de empleo.\nHa pedido plaza de farero en siete mares.', 7: 'Presentación del lunes: «SINERGIAS».\nDebajo, en pequeño: «preguntar qué significa».', 8: 'Videollamada con 14 personas.\nHabla un gato. Tiene razón.', 9: 'Programa de fichar.\nLa salida de las 15:00 lleva años sin funcionar.', 12: 'La misma hoja del euro, otra vez.\nEsta versión se llama «cuadre_AHORA_SI».', 13: 'Mesa de Paco, jubilado hace tres años.\nLa pantalla sigue buscando empleo sola.' };
function ofCorreos(BK) {
  const fin = (dura, f, t) => () => { closePanel(); BK.correo = T + dura + 25; OFB.plan = T + dura; Snd.metro('pago'); f(); toast(t, 3.5); }, G = ofGenteViva(), bec = G.filter(p => p.of.m >= 0), jefa = ofQuien('jefa'), espera = T < (BK.correo || 0), sec = ofQuien('secretaria');
  openPanel('Correo de becario@banco', 'Usuario: becario. Clave: becario.\nDesde aquí se puede escribir a «Todos».', [
    { t: '«Roscón gratis en la sala de descanso»', main: !espera, off: espera, f: fin(65, () => { bec.forEach((p, i) => { p.guion = null; p.of.bajo = 0; p.ido = true; ofManda(p, [[-17, 4.6, 0, 'relajado', .05], [-17 + (i % 3) * .6, 9, 1.57, 'relajado', .05], [19.6 - i * .78, 8.35 + (i % 2) * .12, 1.57, i % 3 ? 'relajado' : 'movil', 1e7]]); if (i % 4 === 0) bubble(p, pick(['¿Ha dicho roscón?', '¡Que se acaba!', 'Me pido la sorpresa.'])); }); if (jefa) { ofManda(jefa, [[-17, 4.6, 0, 'relajado', .05], [18.6, 10.1, 2.6, 'jarras', 1e7]]); bubble(jefa, '¡¿Quién ha autorizado un roscón?!', 'ira'); } }, 'Correo enviado.\nLos becarios hacen cola ante la sala de descanso: 1 minuto') },
    { t: '«Simulacro: todos bajo la mesa»', off: espera, f: fin(45, () => { for (const p of bec) { p.of.f = p.of.f || p.f; p.ido = true; ofEsconde(p, BK); } if (jefa) { ofManda(jefa, [[-19.4, -1.5, -1.57, 'reloj', 1e7]]); jefa.ido = true; bubble(jefa, '¡Bajo la mesa! ¡Y sin café!'); } }, 'Simulacro en marcha.\nDurante 45 s nadie mira más arriba de un tobillo') },
    { t: '«Flores para doña Remedios en la puerta»', off: espera || !sec, f: fin(60, () => { ofManda(sec, [[-14.2, -23.4, 0, 'relajado', .05], [-17.4, 4.9, 0, 'relajado', .05], [-14.8, 9.6, 1.57, 'reloj', 1e7]]); sec.ido = true; bubble(sec, '¿Flores? ¿A mí? Voy.'); }, 'Doña Remedios deja la secretaría: 1 minuto.\nSu botón se queda solo') },
    { t: '«Hay un coche en doble fila»', off: BK.doblefila, f: () => { closePanel(); BK.doblefila = true; Snd.metro('pago'); BK.distrae(); toast('El vigilante de la antesala sube a mirar.\nTú no tienes coche. Él no lo sabe'); } },
    { t: 'Escribir a mamá', f: () => { closePanel(); toast('«Hijo, ¿comes bien? ¿Y ese banco, qué tal?»\nMejor no contestar hoy'); } }, back('Cerrar la sesión')]);
}
function ofCobra() { const o = OFB.orden; OFB.orden = null; const n = Math.round(rand(-.6, 2.6) * o.e / 10) * 10; if (n > 0) { S.money += n; Snd.coin(); save(); } toast(n > o.e ? `${o.n} se dispara.\n+${n} € y nadie sabe por qué` : n > 0 ? `${o.n} hace lo que puede.\nRecuperas ${n} €` : `${o.n} se hunde.\nEl banco le agradece su confianza`, 3.5); }
function ofBolsa(BK) { const e = 200; openPanel('Terminal de bolsa', `Una orden de ${e} €. Resultado en unos segundos.\nEl asesor recomienda no tener asesor.`, OF_VALORES.slice(0, 5).map((q, i) => ({ t: `Comprar ${q.n} · ${q.v.toFixed(2).replace('.', ',')} ${q.d >= 0 ? '▲' : '▼'}`, main: !i, off: S.money < e, f: () => { closePanel(); S.money -= e; OFB.orden = { n: q.n, e, t: T + 11 }; Snd.metro('pago'); toast(`Orden enviada: ${q.n}.\nMira el panel`); const b = ofQuien('bolsa2'); if (b) bubble(b, '¡¿Quién ha comprado eso?!'); } })).concat(back('No arriesgar'))); }
function ofChantaje(BK) {
  const d = ofQuien('director'), hecho = (f, t) => () => { closePanel(); BK.chantaje = true; BK.trapos = false; Snd.metro('pago'); f(); if (d) { act(d, 'miedo', 4); d.ido = true; bubble(d, pick(['¡Baje la voz! ¿Qué quiere?', 'Era material de oficina. ¡Material!']), 'miedo'); } toast(t, 3.5); };
  openPanel('Los gastos del director', '«Grapadora de oro: 14.000 €. Concepto: material de oficina.»\nEl director suda. Puedes pedirle UNA cosa.', [{ t: 'Que autorice tu mano en el sótano', main: true, off: BK.autoriza, f: hecho(() => { BK.autoriza = true; }, 'El director llama a Control.\nEl lector ya conoce tu mano') }, { t: 'Que apaguen las cámaras · 2 minutos', f: hecho(() => { BK.camOff = Math.max(BK.camOff || 0, T + 120); }, '«Mantenimiento urgente.»\nCámaras apagadas: 2 minutos') }, { t: '3.000 € y tan amigos', f: hecho(() => { S.money += 3000; Snd.coin(); crime(4); save(); }, 'Sobre marrón, sin membrete.\n+3000 €') }, back('Guardártelo para luego')]);
}
function ofContexto(x, z, o, c, BK) {
  if (BK.fuerza) return null;
  /* galería */
  if (z > 7 && z < 12) {
    if (c(...OF_OJOS, 1.5) && !OFB.visto) return o('Aguantarle la mirada a don Eusebio', () => { OFB.guiño = T + .5; OFB.visto = 1; toast('Ha parpadeado.\nTú no. Has ganado, supongo', 3); }); if (c(...OF_OJOS, 1.5) && OFB.visto === 1) return o('Mirar detrás del cuadro', () => { OFB.visto = 2; toast('Una nota de don Eusebio:\n«La llave la tiene el libro que no se lee: el del rincón, en Dirección»', 4); });
    if (c(6.6, 8, 1.2)) return o('Leer la placa del busto', () => toast('Don Hermenegildo Saldo (1944–1961).\nMurió en una reunión. Se supo en la siguiente')); if (c(-24.3, 11.2, 1.3)) return o('Mirar el marco vacío', () => toast('«Reservado. Su cara, aquí.»\nTienes la cara. Te falta el banco')); return null;
  }
  /* becarios */
  if (z > -13 && z < 7 && x < -6) {
    if (c(-27.3, 5.9, 1.05) && !BK.taper) return o('Robar un táper de la nevera', () => { BK.taper = true; P.recoge = .55; ofCura(25); toast('Lentejas de madre. Curan.\nLa nota decía: «Te encontraré»', 3); const p = ofQuien('becario1'); if (p && dist(p, P) < 9) bubble(p, '¡Mis lentejas!', 'ira'); });
    const cer = OF_MESAS.map((m, i) => [Math.hypot(...((a) => [a[0] - x, a[1] - z])(ofAsiento(i))), i]).sort((a, b) => a[0] - b[0])[0];
    if (cer[0] < 1.25) { const i = cer[1]; if (i === 5) return o('Sentarte al ordenador libre', () => ofCorreos(BK)); if (i === 10) return o('Cotillear el cuadrante de rondas', () => { BK.rondas = true; ofMas(BK, .06); openPanel('Cuadrante de vigilancia', ofRondas().join('\n') + '\n\nNota al pie: «Si avisan de un coche en doble fila, baja el de la antesala. Siempre pica».', [back('Memorizarlo')]); }); if (i === 11) return o('Cotillear el plano de cámaras', () => { BK.planoCam = true; ofMas(BK, .06); openPanel('Cámaras', ofCamaras().join('\n') + '\n\nCada vuelta completa dura 11 segundos: pasa cuando te dé la espalda.\nEl cuadro eléctrico de Servidores las deja a oscuras un minuto.', [back('Memorizarlo')]); }); return o('Cotillear la pantalla', () => { Snd.metro('pago'); toast(OF_CHISME[i] || 'Nada. Trabajo de verdad. Qué raro', 4); }); }
    if (c(-20.7, 5.7, 1.4)) return BK.copia ? null : o('Fotocopiarte la mano', () => { BK.copia = true; Snd.metro('puertas'); toast('Copia 401.\nHa salido más guapa que la original', 3); });
    if (c(-12.9, -2.2, 1.4) && !BK.cuadro) return o('Bajar el interruptor de las cámaras', () => { BK.cuadro = true; BK.camOff = Math.max(BK.camOff || 0, T + 60); ofMas(BK, .12); Snd.metro('cierra'); toast('Clac.\nCámaras a oscuras: 60 s', 3); });
    if (c(-9.2, -.8, 1.3) && !OFB.orden) return o('Usar el terminal de bolsa', () => ofBolsa(BK)); if (c(-6.9, 4.3, 1.3)) return o('Tocar la campana de la bolsa', () => { Snd.metro('aviso'); ofMas(BK, .08); const q = ofGenteViva().filter(p => dist(p, P) < 16 && !p.guion && p.of.m === undefined || p.of.id === 'bolsa2'); q.slice(0, 2).forEach(p => act(p, 'risa', 2.5)); const j = ofQuien('jefa'); if (j) bubble(j, '¿Quién ha ganado algo? ¡Que lo devuelva!', 'ira'); toast('¡TALÁN!\nCroqueta Corp sube un 9 %. Por el susto'); OF_VALORES[1].v *= 1.09; });
  }
  /* jefatura */
  if (z > -22 && z < -13 && x < -17) {
    if (!BK.trapos && !BK.chantaje && c(-25.2, -15.5, 1.5)) return o('Llevarte los gastos del director', () => { BK.trapos = true; P.recoge = .55; Snd.metro('pago'); ofMas(BK, .15); toast('«Grapadora de oro: 14.000 €. Material de oficina.»\nA alguien no le va a gustar que tengas esto', 4); });
    if (!BK.clave && !BK.tiras && c(-23.75, -20.5, 1.2)) return o('Recomponer las tiras de papel', () => { BK.tiras = true; toast(`Entre 200 tiras aparece media nota:\n«…clave del sótano: ${BK.codigo.slice(0, 2)}…». El resto, en Subdirección`, 4); });
    if (c(-20.4, -13.9, 1.2)) return o('Un golpe al minigolf', () => { OFB.golf = (OFB.golf || 0) + 1; Snd.punch(); toast(OFB.golf % 3 ? pick(['Rodea el hoyo, lo mira y sigue.', 'Fuera. El jefe de jefes tampoco mete una.', 'Corta. Como la jornada del director.']) : '¡Dentro!\nHoyo en tres. El jefe de jefes lleva 312'); });
  }
  /* secretaría */
  if (z > -31 && z < -22 && x > -17) { if (c(-15.8, -30, .95)) return o('Coger número', () => { OFB.num = (OFB.num || 4017) + 1; Snd.metro('pago'); toast(`Número ${OFB.num.toLocaleString('es')}.\nAtendiendo al 12. Espera aproximada: 11 años`); const v = ofQuien('visita2'); if (v) bubble(v, 'Va detrás de mí, ¿eh?'); }); if (c(-7.3, -27, 1.4) && !BK.pez) return o('Dar de comer a los peces', () => { BK.pez = true; toast('Se llaman Interés, Comisión y Tasa.\nTasa se lo come todo'); }); }
  /* director */
  if (z > -36 && z < -22 && x < -17) {
    const d = ofQuien('director'); if (d && !d.down && Math.hypot(d.x - OX_B - x, d.z - z) < 2.7) { if (BK.trapos && !BK.chantaje) return o('Enseñarle sus gastos', () => ofChantaje(BK)); if (!d.act) return o('Hablar con el director', () => { act(d, 'charla', 3); bubble(d, BK.chantaje ? 'Ya está pagado. No nos conocemos.' : pick(['¿Quién le ha dejado entrar? ¿Tiene cita con la cita?', 'Si trae grapadoras, siéntese. Si no, también se cobra.', 'No toque la librería. Por nada. Por el polvo.'])); if (!BK.uniforme && !BK.chantaje) ofMas(BK, .1); }); }
    if (!BK.manoB && c(-27.9, -30, 1.7) && x > -27.7) return o('Llevarte la mano de bronce', () => { BK.manoB = true; P.recoge = .55; ofMas(BK, .1); toast('La mano del director, tamaño real.\nHay lectores que no distinguen el bronce', 3.5); }); if (c(-21, -24.4, 1.6) && !(OFB.copa > T)) return o('Servirte algo del globo', () => { OFB.copa = T + 45; ofCura(30); toast('Coñac del año en que se perdieron los papeles.\nEntra por el Mar de Deudas', 3); });
    if (c(-28.4, -34.4, 1.5)) return o('Mirar la repisa de la chimenea', () => toast('El reloj marca las cinco desde 1998.\nEn el suelo, un arco de arañazos junto a la librería del rincón', 4));
  }
  /* pasadizo */
  if (z < -36 && z > -50 && x > -20 && x < -17 && c(-19.3, -41.4, 1.2)) return o('Leer los palotes de la pared', () => toast('Trece días contados con tiza.\n«Sigo buscando el baño.» Firmado: el auditor', 3.5));
  return null;
}
// el lector de mano se puede engañar: mal, con la fotocopia; bien, con la mano de bronce
function ofPuerta(p, BK) {
  if (p.tipo !== 'mano' || BK.autoriza) return null; if (BK.manoB) return { label: 'Poner la mano de bronce', run: () => { BK.abre(p.id); toast('«Bienvenido, señor director.»\nEstá usted un poco frío', 3.5); } };
  if (BK.copia === true) return { label: 'Probar con la fotocopia', run: () => { BK.copia = 'gastada'; ofMas(BK, .15); Snd.metro('cierra'); toast('El lector imprime un tique:\n«Muy gracioso»', 3); } }; return null;
}
const OF_BOTIN = {
  of_oro: [-26.9, -28.3, 'Coger la grapadora de oro', 1800, 2600, 'Grapadora de oro. Material de oficina'], of_primera: [-23.6, -23.4, 'Coger «La Primera»', 300, 520, 'La grapadora que grapó la primera hipoteca'], of_puros: [-27, -29.4, 'Coger la caja de puros', 160, 260, 'Cuatro puros y una factura del banco'],
  of_peseta: [21.6, 10.9, 'Levantar el cristal de la vitrina', 450, 800, 'La primera moneda que perdió el banco. Otra vez'], of_cafe: [-10.7, -3.1, 'Coger el bote del café', 40, 90, 'El fondo del café: monedas y un botón'], of_trofeo: [-22.2, -21.2, 'Coger el trofeo de minigolf', 60, 140, '«Al jefe que más lo intentó»'], of_licor: [-8.9, -14.1, 'Coger la botella del aparador', 90, 180, 'Güisqui de subdirector: casi bueno'], of_reloj: [-15.9, -28.9, 'Coger la pesa del reloj', 120, 240, 'Latón macizo. El tiempo es oro; esto, no'],
  of_auditor: [-18.9, -43.2, 'Registrar el maletín del auditor', 260, 480, 'Dietas de 1961, sin justificar'], of_ladrillo: [-17.7, -44.7, 'Sacar el ladrillo flojo', 600, 1100, 'Detrás había una lata con los ahorros del director'],
};

export { OF_BOTIN, ofCobra, ofContexto, ofPuerta };
