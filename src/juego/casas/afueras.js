/* La casa de las afueras («El cuarto de la Ronda»): lo que se puede hacer en ella. Muebles en afueras_obra.js; guion en docs/CASAS.md. */
import { eur } from '../../nucleo/utiles.js';
import { save, toast } from '../../nucleo/eventos.js';
import { P, S } from '../../nucleo/estado.js';
import { camera } from '../../motor/escena.js';
import { bx, canvasTex, lin } from '../../motor/gfx.js';
import { Snd } from '../../motor/audio.js';
import { back, closePanel, openPanel } from '../../motor/paneles.js';
import { POSES, s_ } from '../../personajes/gestos.js';
import { enciendeGrupo, pieza } from './plano.js';
import { asomar, cosaMano, dormir, movil, posar, sentar, toma } from './usos.js';
import { abreHogar } from './casas.js';
import { AF_MANO, afBrillo, afFunde, afGrupo, afMateriales, afObra, afR, afSuelo, afT } from './afueras_obra.js';
import { afBichos, afCucaracha, afGolpe, afNoche, afRadiador, afVida } from './afueras_vida.js';

Object.assign(POSES, {
  afEscoba: t => { const k = Math.max(0, s_(t * 19.6)); return { aR: [-2.55 - .3 * k, -.12], eR: [-.5 + .35 * k], aL: [-1.7 - .2 * k, .25], eL: [-1.1], nod: -.45 }; },
  afFuego: t => ({ aR: [-.95 + .06 * s_(t * 2), .05], eR: [-.6 + .1 * s_(t * 2.4)], aL: [-.2, -.15], eL: [-.3], nod: .34 }),
  afLevanta: t => ({ aR: [-.7 + .1 * s_(t * 3), -.1], eR: [-.3], aL: [-.7, .1], eL: [-.3], lean: .55, lL: -1.1, lR: -.5, kL: 1.9, kR: 1.6, down: .42, nod: .35 }),
});
const AF_TELE = ['Ahí estaba la tele. Ahora echan «Pared»,\ntemporada cuatro.', 'Si entornas los ojos, se ve el telediario.', 'El sobrino de Abelardo se llevó la tele\ny dejó los cables. Un detalle.', 'La planta es de plástico. Aun así está mustia.', 'Cambias de canal. Sigue siendo pared.'];
const AF_CARTA = 'Para el que venga:\n\nSi has encontrado esto es que andas descalzo por casa. Haces bien.\n\nAquí van trescientos euros. No es mucho, es lo que sobró de tapizar la sillería de un notario que pagaba tarde. El metro es mío: mide las cosas antes de comprarlas, que la escalera es estrecha.\n\nLa vecina de arriba no es mala. Está sorda y discute con la radio.\n\nYo llegué con una maleta y me fui con cuarenta años de tardes en ese sofá. Que te vaya igual.\n\nAbelardo Pinto, tapicero';
const AF_RETRATO = ['Abelardo Pinto, 1978. Gafas, bigote blanco\nantes de tiempo y cara de fiar.', 'Parece que te mira el colchón con pena.', '«Cuídala», te dice. O lo pone la nota.'];
const AF_CAJAS = ['COCINA ?: dos tapaderas sin olla y un mando a distancia.', 'LIBROS: enciclopedia del mueble, tomos 2, 3 y 7.', 'VARIOS (NO ABRIR): no la abres. Hay límites.', 'Un sobre con fotos de sofás. «Antes» y «después».', 'Una bolsa llena de bolsas.'];
const afRota = (C, k, L) => { toast(L[(C.af[k] = ((C.af[k] === undefined ? -1 : C.af[k]) + 1) % L.length)], 3.2); };
const afTaza = c => cosaMano([0, -.02, .05, .07, .085, .07, c], [.045, -.02, .05, .02, .045, .016, c], [0, .025, .05, .055, .006, .055, '#2a160a']);
/* ---------- luz y plomos ---------- */
function afLuz(C, g, si) { if (si && C.af.sinLuz) { toast('No hay corriente. El cuadro está\njunto a la puerta.'); return; } enciendeGrupo(C, g, si); if (si && afCucaracha(C, g)) toast('Algo marrón cruza el suelo a toda prisa.', 2.5); }
function afPlomos(C) {
  const A = C.af; A.sinLuz = true; A.antes = ['af_salon', 'af_cuarto'].filter(g => !C.apagadas[g]); for (const g of A.antes) enciendeGrupo(C, g, false); A.vent = A.calor = false;
  A.palanca.rotation.x = 1.1; Snd.soplo(.18, .4, 3000); Snd.nota(400, .5, 'sawtooth', .12, 0, 40); C.datos().plomos = (C.datos().plomos || 0) + 1; toast('¡CLAC! Ha saltado el diferencial.\nVentilador, calefactor y luz: demasiado.', 4);
}
function afRearma(C) { const A = C.af; A.sinLuz = false; A.palanca.rotation.x = 0; Snd.metro('pago'); for (const g of A.antes) enciendeGrupo(C, g, true); toast('Vuelve la luz. De uno en uno, ¿eh?'); }
/* ---------- primer plano: quien mira se aparta a un lado y la cámara se acerca a lo que hace ---------- */
// u: el uso (se muda con quien mira); ojo y mira en metros de la planta. Se suelta al echar a andar
function afEnfoca(C, u, x, z, ojo, mira, fuera) {
  const A = C.af; afDesenfoca(C); const f = A.foco = { u, x, z, ux: u.x, uz: u.z, fuera, cam: () => { camera.near = .1; camera.position.set(C.ox + ojo[0], ojo[1], ojo[2]); camera.lookAt(C.ox + mira[0], mira[1], mira[2]); camera.updateProjectionMatrix(); } };
  u.x = x; u.z = z; P.x = C.ox + x; P.z = z; P.mx = undefined; P.a = Math.atan2(mira[0] - x, mira[2] - z); C.cam = f.cam;
}
function afDesenfoca(C) { const A = C.af, f = A.foco; if (!f) return; A.foco = null; f.u.x = f.ux; f.u.z = f.uz; if (C.cam === f.cam) C.cam = null; if (P.gun) P.gun.visible = true; if (f.fuera) f.fuera(); }
function afSigueFoco(C) {
  const f = C.af.foco; if (!f) return; if (C.modo) { if (C.cam === f.cam) C.cam = null; return; }
  if (Math.hypot(P.x - C.ox - f.x, P.z - f.z) > .3) afDesenfoca(C); else { if (P.gun) P.gun.visible = false; P.a = Math.atan2(f.u === C.af.uNev ? -4.7 - f.x : -4.66 - f.x, f.u === C.af.uNev ? 1.45 - f.z : -.62 - f.z); C.cam = f.cam; }
}
/* ---------- nevera ---------- */
const AF_COMIDA = [
  ['yogures', 'Un yogur', 10, 'csCome', '#f4f2ea', 'Fresa-ish. Caducó ayer, que es casi hoy.'], ['huevos', 'Freír un huevo', 22, 'csCome', '#f2c230', 'Con puntilla. El camping gas ha cumplido.'],
  ['limon', 'Chupar el medio limón', 2, 'csCome', '#e8cf2a', '¡Aaagh! Despierta más que el café.'], ['cerveza', 'La cerveza', 8, 'csBebe', '#3f6a2c', 'Fría. Lo único que la nevera hace bien.'], ['taper', 'El táper sin fecha (¿…?)', 0, 'csCome', '#8a5a2a', ''],
];
const afQuedan = (C, n) => (n === 'yogures' ? 3 : 1) - ((C.datos().comido || {})[n] || 0);
function afComida(C) { const A = C.af; A.comida.yogures.forEach((y, i) => { y.visible = i < afQuedan(C, 'yogures'); }); for (const n of ['huevos', 'limon', 'cerveza', 'taper']) A.comida[n].visible = afQuedan(C, n) > 0; }
function afCome(C, [n, , hp, pose, color, dice]) {
  closePanel(); C.af.puerta_.quiere = false; afDesenfoca(C); const d = C.datos(); (d.comido || (d.comido = {}))[n] = (d.comido[n] || 0) + 1; afComida(C); save();
  if (n === 'taper') { const bien = Math.random() < .55; hp = bien ? 30 : -15; dice = bien ? 'Lentejas de Abelardo. Congeladas con cariño.\nResucitas.' : 'Era… ¿pisto? Fue pisto.\nTe arrepientes al momento.'; }
  const fin = () => toast(dice + (hp > 0 ? `\n+${hp} de salud` : ''), 3.5), mano = cosaMano([0, -.02, .05, .08, n === 'cerveza' ? .2 : .07, .08, color]);
  if (n === 'huevos') { afFogon(C, 3.6, () => toma(C, { pose, objeto: cosaMano([0, -.04, .08, .18, .012, .18, '#efe9da'], [0, -.028, .08, .1, .012, .1, '#fbf8ee'], [0, -.018, .08, .045, .014, .045, color]), hp, dice: 'Huevo frito de pie, como los campeones', a: -Math.PI / 2, luego: fin })); return; }
  toma(C, { pose, objeto: mano, hp, a: -Math.PI / 2, seg: 2.6, luego: fin });
}
function afNevera(C) {
  const A = C.af; if (!A.puerta_.quiere) { A.puerta_.quiere = true; afEnfoca(C, A.uNev, -3.72, .72, [-2.4, 1.65, .9], [-4.7, .75, 1.45], () => { A.puerta_.quiere = false; }); Snd.metro('pago'); Snd.nota(90, .8, 'sine', .05, .2); toast(afQuedan(C, 'taper') ? 'Medio limón, un táper sin fecha, yogures,\nhuevos y una cerveza.' : 'Queda poco. La luz de dentro, eso sí.', 3); return; }
  openPanel('La nevera', 'Huele a limón resignado.', [...AF_COMIDA.map(c => { const q = afQuedan(C, c[0]); return { t: c[1] + (c[0] === 'yogures' ? ` (quedan ${q})` : ''), off: q <= 0, f: () => afCome(C, c) }; }), { t: 'Cerrar la nevera', f: () => { A.puerta_.quiere = false; afDesenfoca(C); closePanel(); Snd.soplo(.12, .2, 400); } }, back('Dejarla abierta')]);
}
/* ---------- fogón y cafetera ---------- */
function afFogon(C, seg, luego) {
  C.af.fuegoLibre = seg; posar(C, { x: -3.98, z: -.45, a: -Math.PI / 2, pose: 'afFuego', y: undefined, quieto: true, dura: seg, deja: [-3.98, -.45], cada: (dt, t) => { if (t % .6 < dt) Snd.soplo(.3, .05, 5000); }, fin: () => { C.af.luego = luego; } });      // lo siguiente, en el fotograma que viene: encadenar dos posturas aquí las dejaría quietas
}
function afCafe(C) {
  const A = C.af;
  if (!A.cafe) { A.cafe = 1; A.tCafe = 0; afEnfoca(C, A.uCafe, -3.9, -1.12, [-3.3, 1.55, .05], [-4.66, 1.0, -.62]); Snd.soplo(.05, .3, 4000); Snd.soplo(1.4, .08, 6000, .2); toast('Agua, café, rosca bien apretada… y al fuego.', 3); return; }
  if (A.cafe === 1) { toast('Todavía no. La cafetera tiene sus tiempos.'); return; }
  A.cafe = 0; afDesenfoca(C); toma(C, { pose: 'csBebe', objeto: afTaza('#c9582c'), hp: 12, seg: 3.4, dice: 'Café de puchero. Abolladura incluida.', luego: () => { C.datos().cafes = (C.datos().cafes || 0) + 1; toast('Ahora sí eres persona.\n+12 de salud'); } });
}
/* ---------- ducha ---------- */
function afDucha(C) {
  const A = C.af; let grito = false; A.cortina_.quiere = true;
  posar(C, { x: 4.42, z: 4.0, a: -2.2, pose: 'csDucha', quieto: true, dura: 11.5, deja: [3.45, 3.95], cara: 'feliz', dice: 'Agua caliente. Tienes ocho segundos.',
    cada: (dt, t) => { A.agua.visible = t > .7; A.agua.position.y = -((t * 2.6) % .24); if (t % .5 < dt) Snd.soplo(.55, .1, grito ? 5000 : 2600); if (t > 8 && !grito) { grito = true; C.modo.e.pose = 'csFrio'; C.modo.cara = 'dolor'; Snd.nota(520, .55, 'sawtooth', .16, 0, 1250); toast('¡¡AAAAH, FRÍA, FRÍA, FRÍA!!', 3); } },
    cuerpo: q => { const t = C.modo.t - 8; if (t > 0 && t < .7) q.position.y += Math.sin(t / .7 * Math.PI) * .35; },
    fin: () => { A.agua.visible = false; A.cortina_.quiere = false; if (grito) { S.hp = Math.min(100, S.hp + 25); toast('Limpio y muy, muy despierto.\n+25 de salud'); } } });
}
/* ---------- la baldosa suelta ---------- */
function afBaldosaPuesta(C) { const d = C.datos(), A = C.af, a = !!d.caja; A.hueco.visible = a; A.baldosa.position.set(a ? 2.55 : 2.15, a ? .02 : 0, a ? -.05 : -.2); A.baldosa.rotation.y = a ? .5 : 0; }
function afBaldosa(C) {
  const A = C.af, d = C.datos(), carta = () => openPanel('La carta de Abelardo', AF_CARTA, [back('Guardarla')]);
  if (d.caja) { carta(); return; } if (!A.sonada) { A.sonada = true; Snd.nota(130, .25, 'sine', .25, 0, 70); Snd.nota(130, .25, 'sine', .18, .3, 70); toast('Toc, toc… Esta suena hueca.'); return; }
  posar(C, { x: 1.75, z: -.2, a: Math.PI / 2, pose: 'afLevanta', quieto: true, dura: 2.2, deja: [1.65, -.2], dice: 'Metes la uña. Se mueve…', fin: () => {
    d.caja = 1; S.money += 300; afBaldosaPuesta(C); Snd.coin(); Snd.win(); save(); openPanel('Una caja de latón', `Debajo de la baldosa: 300 €, un metro de tapicero y una carta.\n\nDinero: ${eur(S.money)}`, [{ t: 'Leer la carta', f: carta, main: true }, back('Luego')]);
  } });
}
/* ---------- el muro del ahorro ---------- */
function afMuro(C) {
  const A = C.af, meta = 800000, ya = (S.casas || []).includes('casa2'), k = ya ? 1 : Math.max(0, Math.min(1, S.money / meta)), clave = ya + ':' + S.money; if (A.muroVisto === clave) return; A.muroVisto = clave;
  const t = A.muro, g = t.image.getContext('2d'), w = 768, h = 528, tiza = '#f4f0e2';
  g.clearRect(0, 0, w, h); afR(g, 6, 6, w - 12, h - 12, 'rgba(52,62,58,.93)'); g.strokeStyle = 'rgba(244,240,226,.25)'; g.lineWidth = 3; for (let i = 0; i < 40; i++) { g.beginPath(); g.moveTo(20 + (i * 97) % 700, 20 + (i * 53) % 480); g.lineTo(50 + (i * 97) % 700, 30 + (i * 53) % 480); g.stroke(); }
  afT(g, ya || k >= 1 ? (ya ? '¡¡LO LOGRAMOS!!' : '¡YA ESTÁ! A LA LATINA') : 'LA LATINA  800.000', w / 2, 76, ya || k >= 1 ? 60 : 70, ya || k >= 1 ? '#ffe070' : tiza, 'center', AF_MANO);
  g.lineWidth = 8; g.strokeStyle = tiza; g.strokeRect(70, 190, w - 140, 120); g.lineWidth = 9; g.strokeStyle = k >= 1 ? '#ffe070' : '#8fd8e8'; for (let x = 0; x < (w - 160) * k; x += 14) { g.beginPath(); g.moveTo(82 + x, 300); g.lineTo(96 + x, 200); g.stroke(); }
  afT(g, ya ? 'ya duermes en la Latina' : `llevo ${eur(S.money)}`, w / 2, 372, 52, tiza, 'center', AF_MANO); afT(g, ya ? 'gracias, cuartito' : k >= 1 ? 'haz las maletas (las dos)' : `${Math.floor(k * 100)} %  ·  ánimo`, w / 2, 450, 42, '#f0b0b8', 'center', AF_MANO);
  t.needsUpdate = true;
}
/* ---------- montaje ---------- */
function afUsos(K, C) {
  const A = C.af, u = o => C.usa(o), d = () => C.datos();
  A.puerta_ = movil(C, k => { A.puerta.rotation.y = -k * 1.9; A.luzNevera.visible = k > .06 && !A.sinLuz; }, 2.2);
  A.cortina_ = movil(C, k => { for (const g of A.cortina) g.scale.x = .3 + .7 * k; }, 1.8);
  // agua de la ducha, llama, vapor, baldosa y su escondite
  A.agua = afGrupo(K, 4.5, 4.02); const agua = new THREE.MeshBasicMaterial({ color: lin('#bfe6f4'), transparent: true, opacity: .65 }); for (let i = 0; i < 44; i++) bx(A.agua, .14 * Math.cos(i * 2.4) * (1 + i % 3 * .7) - (i % 4) * .03, .5 + (i * .137) % 1.6, .12 * Math.sin(i * 2.4) * (1 + i % 3 * .6), .006, .09, .006, agua); A.agua.visible = false;
  A.llama = afGrupo(K, -4.66, -.64, .985); const az = afBrillo('#4aa8ff'); for (let i = 0; i < 9; i++) bx(A.llama, Math.cos(i * .698) * .065, .012, Math.sin(i * .698) * .065, .016, .03, .016, az); A.llama.visible = false;
  const cf = afGrupo(K, -4.66, -.64, .995), al = new THREE.MeshLambertMaterial({ color: lin('#b9bec2') }), ne = new THREE.MeshLambertMaterial({ color: lin('#1c1e20') });
  for (const [r0, r1, y, h] of [[.055, .038, 0, .075], [.038, .057, .08, .09]]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, h, 8), al); m.position.y = y + h / 2; cf.add(m); } bx(cf, 0, .078, 0, .085, .016, .085, ne); bx(cf, 0, .182, 0, .03, .025, .03, ne); bx(cf, 0, .15, -.08, .022, .075, .022, ne); bx(cf, 0, .183, -.055, .022, .018, .065, ne); bx(cf, 0, .15, .062, .025, .02, .04, al);
  A.vapor = afGrupo(K, -4.66, -.64, 1.18); const vm = new THREE.MeshBasicMaterial({ color: 0xe8e8e8, transparent: true, opacity: .28, depthWrite: false }); for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.035, 8, 6), vm); A.vapor.add(m); } A.vapor.visible = false;
  A.hueco = afGrupo(K, 2.15, -.2); bx(A.hueco, 0, .003, 0, .3, .004, .3, '#14100c'); bx(A.hueco, 0, .03, -.02, .22, .055, .15, new THREE.MeshLambertMaterial({ color: lin('#c9a040') })); bx(A.hueco, 0, .06, -.02, .225, .012, .155, '#a8842c'); bx(A.hueco, 0, .068, -.02, .16, .004, .1, '#efe6cc');
  A.baldosa = afGrupo(K, 2.15, -.2); const tz = C.OB.mats.af_terrazo.map.clone(); tz.needsUpdate = true; tz.repeat.set(.25, .25); bx(A.baldosa, 0, .006, 0, .3, .012, .3, new THREE.MeshLambertMaterial({ map: tz, color: lin('#cdb9a0') }));
  afSuelo(K, 'grieta', 2.15, -.2, .14, .28, .9, .0135); K.c(1.45, 0, 2.9, .3, .006, .3, '#8a6a5a');      // la otra baldosa de otro modelo
  A.muro = canvasTex(768, 528, () => { }); K.lamina(-4.905, 1.34, -2.8, 2.05, 1.41, Math.PI / 2, A.muro, { trans: 1 });
  // ---- cocina y salón
  A.uNev = u({ x: -3.95, z: 1.45, r: .75, rotulo: () => A.puerta_.quiere ? 'Coger algo de la nevera' : 'Abrir la nevera', run: () => afNevera(C) });
  A.uCafe = u({ x: -3.95, z: -.55, r: .8, rotulo: () => A.cafe === 2 ? 'Tomar el café' : A.cafe ? 'Esperar a que suba' : 'Poner la cafetera', run: () => afCafe(C) });
  u({ x: -3.95, z: .45, r: .5, rotulo: 'Fregar el plato', run: () => posar(C, { x: -3.98, z: .5, a: -Math.PI / 2, pose: 'csManos', quieto: true, dura: 2.6, deja: [-3.95, .5], cada: (dt, t) => { if (t % .5 < dt) Snd.soplo(.3, .08, 3500); }, fin: () => toast('Lo dejas en remojo.\nOtra vez. Mañana sin falta.') }) });
  u({ x: -3.95, z: .95, r: .42, rotulo: () => A.tengoPez ? 'Ya llevas una sardinilla' : 'Coger una sardinilla', run: () => { A.tengoPez = true; Snd.metro('pago'); toast('Una sardinilla en la mano.\nAlguien en el tejado la agradecería.', 3); } });
  u({ x: -2.3, z: -3.8, r: 1, rotulo: 'Dejar la sardina fuera', si: () => A.tengoPez, run: () => { A.tengoPez = false; A.sardina.visible = true; A.tGato = A.gato.visible || d().gato > 1 ? 1 : 7; A.tFuera = 0; Snd.soplo(.08, .1, 800); toast('En el alféizar queda. A esperar…'); } });
  u({ x: -2.3, z: -3.8, r: 1, rotulo: 'Asomarte a la ventana', run: () => asomar(C, -1.93, 1.62, -4.43, Math.PI, { dice: 'Cuatro pisos. La ropa huele a lluvia.\nSaltar, ni en broma.' }) });
  u({ x: -3.1, z: -3.85, r: .7, rotulo: 'Acariciar al gato', si: () => A.gato.visible, run: () => { for (let i = 0; i < 16; i++) Snd.nota(55 + i % 2 * 8, .09, 'sawtooth', .05, i * .1); toast(d().gato > 1 ? 'Ronronea como una moto vieja.' : 'Se deja. Poquito.'); S.hp = Math.min(100, S.hp + 4); } });
  u({ x: -4.3, z: -3.85, r: .75, rotulo: 'Golpear el techo (escoba)', run: () => {
    A.escoba.visible = false; afGolpe(3, .3); posar(C, { x: -4.25, z: -3.7, a: 0, pose: 'afEscoba', quieto: true, dura: 4.6, deja: [-4.2, -3.6], mano: cosaMano([0, -.4, 0, .03, 1.15, .03, '#b0855a'], [0, -.98, 0, .28, .09, .09, '#a33a2c'], [0, -1.05, 0, .3, .09, .06, '#d9b45c']), dice: 'Toc. Toc. Toc.', fin: () => { A.escoba.visible = true; } });
    afGolpe(5, 2.3, .3); setTimeout(() => { if (P.inside === C) toast('…TOC TOC TOC TOC TOC.\nHas perdido.', 3.5); }, 2500); A.tVec = 25;
  } });
  u({ x: -.25, z: -1.78, r: .6, rotulo: 'Vaciar el cubo', run: () => { Snd.soplo(.9, .14, 900); A.ritmo = .5; A.tRitmo = 12; toast('Lo vacías en el fregadero imaginario de la moral.\nLa gotera celebra acelerando.', 3.5); } });
  u({ x: -4.25, z: -2.75, r: .85, rotulo: () => S.money >= 800000 ? '¡A La Latina!' : 'Mirar las cuentas', run: () => toast(S.casas.includes('casa2') ? 'La barra está llena. Cuánto cundió la tiza.' : S.money >= 800000 ? 'Te llega. El piso de La Latina te espera:\nbusca su portal.' : `Faltan ${eur(800000 - S.money)}.\nLa tiza no se rinde.`, 4) });
  u({ x: .05, z: -2.4, r: .7, rotulo: 'Mirar «la tele»', run: () => afRota(C, 'iTele', AF_TELE) });
  u({ x: -1.0, z: -2.4, r: .7, rotulo: 'Sentarte en el sofá', run: () => {
    const sale = Math.random() < .25; Snd.nota(170, .35, 'triangle', .14, 0, 420); Snd.nota(300, .25, 'triangle', .08, .2, 180);
    sentar(C, -1.62, -2.4, Math.PI / 2, .42, { deja: [-1.0, -2.4], accion: () => ({ label: 'Mirar «la tele»', run: () => afRota(C, 'iTele', AF_TELE) }), dice: sale ? undefined : 'Ñiiic. Se hunde justo lo que no debe.', cada: (dt, t) => { S.hp = Math.min(100, S.hp + dt * 2); if (sale && t > 1.3) { Snd.nota(150, .5, 'triangle', .2, 0, 700); toast('¡SPROING! El muelle rebelde te levanta.', 3); return false; } } });
  } });
  const mesa = (z, a, rot, frase) => u({ x: -2.55, z, r: .65, rotulo: rot, run: () => sentar(C, -2.55, z + (a ? -.25 : .24), a, .45, { dice: frase, deja: [-2.55, z], accion: () => A.cafe === 2 ? { label: 'Tomar el café', run: () => afCafe(C) } : null }) });
  mesa(1.65, Math.PI, 'Sentarte a la mesa', 'La mesa cojea. La guía telefónica hace\nlo que puede.'); mesa(-.2, 0, 'Sentarte en la de playa', 'En la silla de playa siempre es agosto.');
  u({ x: -1.75, z: .7, r: .55, rotulo: 'Leer la nota', run: () => openPanel('Una nota en la mesa', 'Para el que venga:\n\nEl agua caliente dura ocho segundos.\nEl sofá muerde.\nNo enchufes todo a la vez.\nHay un gato que hace la ronda: le gustan las sardinillas.\nLa casa es buena. Cuídala.\n\n— A.', [back('Dejarla donde estaba')]) });
  u({ x: -1.15, z: 3.65, r: .75, rotulo: 'Mirar el retrato', run: () => afRota(C, 'iRet', AF_RETRATO) });
  u({ x: -2.15, z: 3.85, r: .7, rotulo: () => A.sinLuz ? 'Subir el diferencial' : 'Mirar el cuadro de luces', run: () => A.sinLuz ? afRearma(C) : toast('Un diferencial de cuando Abelardo tenía pelo.\nAguanta poco.') });
  const llave = (x, z, g, n) => u({ x, z, r: .7, rotulo: () => (C.apagadas[g] ? 'Encender ' : 'Apagar ') + n, run: () => { Snd.metro('pago'); afLuz(C, g, !!C.apagadas[g]); } });
  llave(.25, 2.05, 'af_salon', 'la luz'); llave(1.4, .45, 'af_cuarto', 'la bombilla');
  u({ x: -4.1, z: 3.25, r: .65, rotulo: 'Darle al pedal (coser)', run: () => posar(C, { x: -4.05, z: 3.25, a: -Math.PI / 2, pose: 'csManos', quieto: true, dura: 3, deja: [-3.95, 3.25], cada: (dt, t) => { if (t % .11 < dt) Snd.nota(150, .03, 'square', .04); }, fin: () => afRota(C, 'iCose', ['Sale un dobladillo torcido. Abelardo lloraría.', 'La máquina va. Cuarenta años y va.', 'Has cosido el trapo a la funda. Precioso.']) }) });
  // ---- cuarto
  u({ x: 3.5, z: -3.2, r: .75, rotulo: 'Dormir (8 horas)', run: () => dormir(C, 4.32, -2.72, 0, .17, { horas: 8, texto: afNoche() ? 'Los muelles de arriba, una radio lejana…\n\n8 horas después…' : 'Siesta de las largas.\n\n8 horas después…', luego: () => { d().comido = {}; afComida(C); A.cafe = 0; }, despierta: 'Partida guardada.\nAlguien ha repuesto la nevera. No preguntes.' }) });
  u({ x: 3.5, z: -2.15, r: .75, rotulo: 'Echarte un rato (2 h)', run: () => dormir(C, 4.32, -2.72, 0, .17, { horas: 2, texto: 'Cierras los ojos cinco minutos…\n\n2 horas después…', despierta: 'Te levantas con la marca del botón\ndel colchón en la cara.' }) });
  u({ x: 3.15, z: -3.9, r: .65, rotulo: 'Asomarte a la ventana', run: () => asomar(C, 3.22, 1.6, -4.43, Math.PI, { dice: 'Antenas, tejados y alguien friendo ajos.' }) });
  u({ x: 2.25, z: -4.0, r: .6, rotulo: 'Dar al radiador', run: () => { afRadiador(); toast('CLONC. Te contesta. Calentar, no calienta.'); } });
  u({ x: 1.95, z: -3.45, r: .65, rotulo: () => A.vent ? 'Apagar el ventilador' : 'Encender el ventilador', run: () => { if (A.sinLuz) return toast('No hay corriente.'); A.vent = !A.vent; Snd.metro('pago'); if (A.vent) toast('El ventilador hace tac, tac, tac.'); } });
  u({ x: 3.0, z: -1.5, r: .65, rotulo: () => A.calor ? 'Apagar el calefactor' : 'Encender el calefactor', run: () => { if (A.sinLuz) return toast('No hay corriente.'); A.calor = !A.calor; Snd.metro('pago'); if (A.calor) toast('Huele a polvo quemado. Qué gustito.'); } });
  u({ x: 1.85, z: -1.3, r: .7, rotulo: 'Cambiarte en el perchero', run: () => abreHogar(C) });
  u({ x: 2.15, z: -.2, r: .55, rotulo: () => d().caja ? 'Releer la carta' : A.sonada ? 'Levantar la baldosa' : 'Pisar la baldosa rara', run: () => afBaldosa(C) });
  u({ x: 3.85, z: -.1, r: .75, rotulo: 'Cotillear las cajas', run: () => { Snd.soplo(.15, .1, 700); afRota(C, 'iCaja', AF_CAJAS); } });
  u({ x: 3.9, z: 2.4, r: .65, rotulo: 'Usar el váter', run: () => posar(C, { x: 4.45, z: 2.4, a: -Math.PI / 2, pose: 'csSilla', y: .45, deja: [3.8, 2.4], cara: 'neutro', dice: 'Sin paredes ni puerta. Las cajas te miran.', fin: () => { Snd.soplo(1.6, .2, 1100); Snd.soplo(1.2, .1, 500, 1.2); toast('La cisterna avisa a toda la escalera.'); } }) });
  u({ x: 4.1, z: 3.05, r: .6, rotulo: 'Mirarte en el espejo roto', run: () => { toast('Siete años de mala suerte, pero del anterior.'); abreHogar(C); } });
  u({ x: 3.45, z: 3.95, r: .75, rotulo: 'Ducharte', run: () => afDucha(C) });
}
pieza('casa', {
  acabados: { salon: ['af_gotele', 'af_terrazo', 2.5, '#d9c493', '#d6ccb4'], cuarto: ['af_gotele', 'af_terrazo', 2.5, '#b9c0a0', '#d6ccb4'] },
  carpinteria: { salon: ['#6d4a30', '#7a5030', '#b0904a'], cuarto: ['#6d4a30', '#7a5030', '#b0904a'] },
  materiales: afMateriales,
  amuebla(K, C) {
    C.af = { tVec: 14, nVec: -1, ritmo: 1, tRitmo: 10, tRad: 25, cafe: 0, tGato: 0, tFuera: 0 };
    afObra(K, C); afBichos(K, C); afUsos(K, C); for (const g of C.af.grupos) if (g !== C.af.vapor) afFunde(g, C.OB.mats.liso);
    C.alLuz = (g, si) => { for (const n in C.af.bombillas) C.af.bombillas[n].color.copy(lin(C.apagadas[n] ? '#4a4438' : '#ffe0a0')); };
  },
  alEntrar(C) {
    const A = C.af, d = C.datos(); A.muroVisto = null; afMuro(C); afComida(C); afBaldosaPuesta(C); A.gato.visible = d.gato > 1; A.sardina.visible = false; A.tengoPez = false; A.tFuera = 0;
    afDesenfoca(C); A.puerta_.quiere = false; A.cortina_.quiere = false; if (A.sinLuz) afRearma(C); A.vent = A.calor = false; A.tMuro = 0;
    A.cucaEn = afNoche() ? 1.6 : 0; if (!d.visto) { d.visto = 1; toast('Cuarto sin ascensor. Huele a guiso ajeno.\nHay una nota en la mesa.', 4.5); }
  },
  cada(dt, C) {
    const A = C.af; afVida(C, dt); if (A.luego) { const f = A.luego; A.luego = null; if (!C.modo) f(); }
    afSigueFoco(C);
    if (A.cucaEn > 0 && (A.cucaEn -= dt) <= 0) afCucaracha(C, C.aqui() && C.aqui().id === 'cuarto' ? 'af_cuarto' : 'af_salon');
    if ((A.tMuro += dt) > .5) { A.tMuro = 0; afMuro(C); }
    if (A.vent) { A.aspas.rotation.z += dt * 19; if ((A.tTac = (A.tTac || 0) + dt) > .42) { A.tTac = 0; Snd.nota(190, .03, 'square', .025); Snd.soplo(.4, .025, 700); } }
    A.res.visible = !!A.calor;
    if (A.vent && A.calor && (!C.apagadas.af_salon || !C.apagadas.af_cuarto)) { if ((A.chispa = (A.chispa || 0) + dt) > 1.6) { A.chispa = 0; afPlomos(C); } } else A.chispa = 0;
    // café al fuego
    const fuego = A.cafe === 1 || A.fuegoLibre > 0; A.llama.visible = fuego; if (A.fuegoLibre > 0) A.fuegoLibre -= dt;
    if (A.cafe === 1) { A.tCafe += dt; if (A.tCafe > 4 && (A.tBur = (A.tBur || 0) + dt) > .18) { A.tBur = 0; Snd.nota(150 + Math.random() * 260, .07, 'sine', .06); Snd.soplo(.1, .04, 1800); } if (A.tCafe > 7.5) { A.cafe = 2; toast('GLOGLOGLÓ… ¡El café!', 3); } }
    A.vapor.visible = A.cafe === 2 || (A.cafe === 1 && A.tCafe > 4); if (A.vapor.visible) A.vapor.children.forEach((m, i) => { const k = (C.t * .7 + i * .2) % 1; m.position.set(Math.sin(k * 6 + i) * .025, k * .3, Math.cos(k * 5 + i) * .02); m.scale.setScalar(.4 + k); });
  },
  alSalir(C) { const A = C.af; afDesenfoca(C); A.luego = null; A.vent = A.calor = false; A.corre = null; A.cuca.visible = false; A.agua.visible = false; },
});
