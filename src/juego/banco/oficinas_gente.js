/* Oficinas del banco: quién trabaja (o lo finge), qué dice y qué hace cuando suena la alarma o llega un correo. */
import { dist, pick, rand } from '../../nucleo/utiles.js';
import { P, T, peds } from '../../nucleo/estado.js';
import { Batch, gfx } from '../../motor/gfx.js';
import { walkTo } from '../../personajes/peatones.js';
import { POSES, bubble } from '../../personajes/gestos.js';
import { OX_B, salaDe } from '../banco_plano.js';
import { OB } from '../banco_obra.js';
import { OFB, OF_MESAS, ofAsiento, ofMueveBolsa, ofPintaBolsa } from './oficinas_becarios.js';
import { OF_OJOS } from './oficinas_nobles.js';
import { ofCobra } from './oficinas_trucos.js';
Object.assign(POSES, {
  ofteclea: (t, n) => ({ aR: [-.6, -.1], eR: [-1.02 + .09 * Math.sin(t * 17 + n)], aL: [-.6, .1], eL: [-1.02 + .09 * Math.sin(t * 15 + n * 2)], lL: -1.5, lR: -1.5, kL: 1.4, kR: 1.5, down: .4, lean: .05, nod: .12 + .03 * Math.sin(t * .8 + n), tw: .05 * Math.sin(t * .5 + n) }),
  ofbosteza: (t, n) => ({ aR: [-2.7 + .1 * Math.sin(t * 1.4 + n), .35], eR: [-.5], aL: [-2.6, -.3], eL: [-.6], lL: -1.35, lR: -1.4, kL: 1, kR: 1.15, down: .4, lean: -.16, nod: -.3 }),
  ofduerme: (t, n) => ({ aR: [-1.05, -.35], eR: [-1.5], aL: [-1.05, .35], eL: [-1.45], lL: -1.5, lR: -1.5, kL: 1.45, kR: 1.4, down: .4, lean: .42 + .015 * Math.sin(t * 1.2 + n), nod: .5, tilt: .3 }),
  oftelefono: (t, n) => ({ aR: [-.95, .25], eR: [-2.2], aL: [-.7 - .25 * Math.max(0, Math.sin(t * 2.2 + n)), -.15], eL: [-1.1], lL: -1.5, lR: -1.5, kL: 1.4, kR: 1.45, down: .4, tilt: -.14, nod: .06 * Math.sin(t * 4) }),
  ofbajo: (t, n) => ({ aR: [-2.3, -.4], eR: [-2 + .03 * Math.sin(t * 27)], aL: [-2.3, .4], eL: [-2], lean: .95, nod: .55, lL: -1.9, lR: -1.8, kL: 2.35, kR: 2.3, down: .58, hip: .008 * Math.sin(t * 34 + n) }),
  ofmira: (t, n) => ({ aR: [.35, -.25], eR: [-.7, -.6], aL: [.35, .25], eL: [-.7, .6], lean: -.03, nod: -.06 + .04 * Math.sin(t * .4 + n) }),
});
const OF_SENT = /^(of(teclea|bosteza|duerme|telefono)|banco)$/;
// becarios: mesa, aspecto, camisa, pantalón, cascos (no se enteran de nada), qué alternan, y lo que dicen
const OF_BEC = [
  [0, 0, '#cfe0ea', '#2b3f5c', 1, 'teclea bosteza', ['Falta un euro. Falta UN euro.', 'Lo he sumado siete veces.']], [1, 1, '#e0b44a', '#3b4148', 0, 'teclea impresora', ['Otra vez el papel…', '¿Quién ha imprimido 400 manos?']],
  [2, 6, '#5f7f8c', '#2c2d31', 1, 'teclea duerme', ['Un siete rojo… solo un siete rojo.']], [3, 7, '#c86a5a', '#2b2f36', 0, 'telefono teclea', ['Banco, dígame. No, dígame usted.', 'Le paso con otra planta. Soy yo también.']],
  [4, 10, '#7a8a6a', '#2b3f5c', 1, 'bosteza teclea', ['No es sueño, es presupuesto.']], [6, 5, '#d8d2c6', '#4a3b33', 0, 'teclea bosteza', ['¿Faro sin jefes? Dónde firmo.']],
  [7, 2, '#8a6a9a', '#2c2d31', 1, 'teclea', ['¿Qué es una sinergia? ¿Se come?']], [8, 11, '#e6e2d6', '#3b4148', 0, 'telefono', ['Sí, sí, os escucho. ¿Me repetís todo?']], [9, 8, '#a8743f', '#2b2f36', 1, 'duerme teclea', ['Cinco minutitos más, sargento.']],
  [10, 1, '#8fb0a0', '#2b3f5c', 1, 'teclea', ['Los de seguridad mandan esto a cualquiera.']], [11, 0, '#efe6d2', '#22262e', 1, 'teclea bosteza', ['Doce cámaras y ninguna enfoca bien.']], [12, 3, '#5a6a8a', '#2c2d31', 0, 'teclea impresora', ['Cuatrocientas copias. A una cara.']],
];
function ofFichas() {
  const L = OF_BEC.map(([m, v, c, p, casco, plan, di], i) => {
    const [x, z, a] = ofAsiento(m), r = []; for (const k of plan.split(' ')) { if (k === 'impresora') { const v1 = m > 9 ? [[-19.7, z + (z > -6 ? 1 : -.9)], [-19.9, -4.6], [-19.9, 4.4]] : [[x, 5.3], [-21.3, 5.3]]; if (m === 12) v1.unshift([-19.8, z - .4]); for (const [e, f] of v1) r.push([e, f, 0, 'relajado', .05]); r.push([-20.7, 5.45, 0, 'molesto', 5], [-20.75, 5.45, 0, 'movil', 6]); for (const [e, f] of [...v1].reverse()) r.push([e, f, 0, 'caja', .05]); } else r.push([x, z, a, 'of' + k, k === 'teclea' ? 16 + i : k === 'bosteza' ? 3.5 : 14]); }
    return { q: 'empleado', id: 'becario' + i, r, ropa: [c, p], look: { v }, nace: q => { q.of = { id: q.f.id, m, di, casco }; if (casco) { q.ido = true; ofCascos(q); } } };
  });
  const uno = (id, v, ropa, r, di, mas) => L.push(Object.assign({ q: 'empleado', id, r, ropa, look: { v }, nace: q => { q.of = Object.assign({ id, di }, mas); if (/llama/.test(JSON.stringify(r))) q.phone = null; } }));
  uno('jefa', 3, ['#7a1f33', '#22262e'], [[-21.6, -9.6, 0, 'cruzados', 6], [-21.7, -4.6, -1.2, 'senala', 4], [-21.3, .8, -1.57, 'jarras', 8], [-20.6, 4.9, -1.9, 'cruzados', 5], [-19.2, .4, 2.6, 'relajado', 3], [-20.2, -4.9, 2.2, 'jarras', 6]], ['¿Eso es trabajar o respirar fuerte?', 'Os quiero aquí hasta que aparezca el euro.', 'Menos bostezo y más balance.', '¿Quién ha dicho «fin de semana»?'], { jefa: 1 });
  uno('bolsa1', 6, ['#dfe6ee', '#22262e'], [[-9.05, 2, Math.PI / 2, 'oftelefono', 12], [-9.05, 2, Math.PI / 2, 'ofteclea', 12]], ['¡Compra! ¡No, vende! ¡No, llora!', '¡Croqueta Corp está por los suelos!'], { m: -2 }); uno('bolsa2', 8, ['#f0d9d9', '#2b2f36'], [[-9.2, .6, Math.PI / 2, 'llama', 9], [-9.3, 3.5, Math.PI / 2, 'cubre', 3], [-9.2, .7, Math.PI / 2, 'llama', 8]], ['¡Dile que era broma! ¡Que no firme!', '¿Cómo que hemos comprado un volcán?']);
  uno('almacen', 9, ['#5f7a94', '#3b4148'], [[-10.8, -4.5, 0, 'relajado', 9], [-8, -4.55, 0, 'caja', .05], [-7.7, -7.7, 0, 'caja', .05], [-10.6, -7.75, 0, 'caja', 5], [-7.7, -7.7, 0, 'caja', .05], [-8, -4.55, 0, 'relajado', .05]], ['Para un clip, el impreso 27-B.', 'De tóner casi negro voy sobrada.']);
  uno('jefe1', 2, ['#4a5a6a', '#2c2d31'], [[-27.05, -15.4, Math.PI / 2, 'ofteclea', 15], [-27.05, -15.4, Math.PI / 2, 'ofbosteza', 4]], ['¿Grapadora sin el visto bueno? ¿Está loca?'], { m: -2 }); uno('jefa2', 9, ['#6a7a5a', '#3b3630'], [[-27.05, -19.4, Math.PI / 2, 'oftelefono', 22], [-27.05, -19.4, Math.PI / 2, 'ofteclea', 10]], ['Para mañana es tarde. Para ayer, también.'], { m: -2 }); uno('jefe3', 0, ['#3b2f4a', '#22262e'], [[-19.6, -21.2, 0, 'ofduerme', 24], [-19.6, -21.2, 0, 'ofteclea', 6]], ['Zzz… sinergia… zzz…'], { m: -2 });
  uno('subdirector', 8, ['#2f4f44', '#22262e'], [[-9.95, -17.4, -Math.PI / 2, 'ofteclea', 15], [-9.6, -15.7, 0, 'relajado', .05], [-12.9, -14.9, 0, 'relajado', .05], [-13.7, -15.2, -.35, 'jarras', 14], [-12.9, -14.9, 0, 'relajado', .05], [-9.2, -14.6, 0, 'reloj', 5], [-9.6, -15.7, 0, 'relajado', .05]], ['Cuando yo sea director, esto será director.', 'La clave no está en la mesa. No mire la mesa.'], { m: -2 });
  uno('secretaria', 9, ['#efe6d2', '#5a1230'], [[-10.95, -26.7, -Math.PI / 2, 'ofteclea', 14], [-10.95, -26.7, -Math.PI / 2, 'oftelefono', 14]], ['El señor director está reunido. Consigo mismo.', 'Coja número. No, ese no.', 'Ahora no puede. Ni luego.'], { m: -2 });
  for (const [id, v, c, x, di] of [['visita1', 4, '#5a5048', -14.2, ['Llevo aquí desde la peseta.', 'Vine por un préstamo. Ya me he jubilado.']], ['visita2', 5, '#3d566b', -13, ['Me han dado el 4.012. Van por el 12.']], ['visita3', 2, '#8a5a3a', -9.6, ['¿Usted sabe si esto avanza?']]]) uno(id, v, [c, '#2c2d31'], [[x, -30.28, 0, 'banco', 1e9]], di, { visita: 1, m: -2 });
  uno('director', 4, ['#5a1230', '#1b1c20'], [[-29.42, -28.9, Math.PI / 2, 'ofteclea', 9], [-29.42, -28.9, Math.PI / 2, 'oftelefono', 13], [-31.05, -29, -Math.PI / 2, 'ofmira', 15]], ['¿Grapadoras? Es una inversión. En mí.', 'Este banco soy yo. El edificio es atrezo.', 'Qué bonito Madrid. ¿Cuánto cuesta?'], { m: -2, dire: 1 });
  L.push({ q: 'guardia', id: 'galeria', r: [[-25, 9.5, -1.2, 'alerta', 5], [0, 9.6, .4, 'relajado', 3], [25, 9.5, 1.2, 'alerta', 5], [0, 9.4, 2.7, 'relajado', 3]], look: { v: 0 }, nace: q => { q.of = { id: 'galeria', di: ['Cincuenta metros. Ida. Vuelta. Ida.', 'Don Eusebio me sigue con la mirada, se lo juro.'] }; } });
  return L;
}
const ofCascos = p => { const u = p.mesh.userData; if (!u.neck) return; if (!OFB.cascos) { const b = new Batch(), t = new THREE.TorusGeometry(.118, .013, 6, 14, Math.PI); t.translate(0, .115, .0); b.add(t, '#22282c'); for (const s of [-1, 1]) { b.cyl(s * .112, .1, 0, .045, .045, .035, '#22282c', 10, 'x'); b.cyl(s * .132, .1, 0, .032, .032, .008, '#c8323c', 10, 'x'); } OFB.cascos = b.geo(); OFB.mCascos = new THREE.MeshLambertMaterial({ vertexColors: true }); } u.neck.add(new THREE.Mesh(OFB.cascos, OFB.mCascos)); };
const ofGenteViva = () => peds.filter(p => p.of && p.room && !p.down);
/* esconderse: cada becario corre a su mesa (o a la de al lado) y se mete debajo; vale para la alarma y para el simulacro */
function ofEsconde(p, BK) {
  const [x, z, a] = OF_MESAS[p.of.m], sx = OX_B + x + Math.sin(a) * .8, sz = z + Math.cos(a) * .8; p.of.bajo = 0;
  p.guion = (q, dt) => { if (q.hp < q.hp0 && !BK.alarma) BK.suena('Han atacado a alguien'); if (!q.of.bajo && Math.hypot(q.x - sx, q.z - sz) > .5 && (q.of.va = (q.of.va || 0) + dt) < 7) { q.pose = null; walkTo(q, sx, sz, 3.6, dt); return; } if (!q.of.bajo) { q.of.bajo = .01; if (Math.random() < .3) bubble(q, pick(['¡Yo solo soy becario!', 'Otra vez no…', '¿Esto computa como horas?', 'Aquí abajo hay cobertura.']), 'miedo'); } q.speed = 0; q.x = sx; q.z = sz; q.mx = sx; q.mz = sz; q.a = a + Math.PI; q.pose = 'ofbajo'; q.of.bajo = Math.min(1, q.of.bajo + dt * 2.5); };
}
const ofSale = p => { p.guion = null; p.of.bajo = 0; p.of.va = 0; if (p.of.f) { p.f = p.of.f; p.of.f = null; } p.i = 0; p.t = 3; };
const ofManda = (p, r) => { if (!p.of.f) p.of.f = p.f; p.f = Object.assign({}, p.of.f, { r }); p.i = 0; p.t = r[0][4]; };
/* ---------- cada fotograma ---------- */
function ofCada(dt, x, z, BK) {
  const ve = OB.ve, dentro = salaDe(x, z), G = ofGenteViva(), lejos = z < 13 || Math.abs(x) < 20;
  for (const p of G) {
    const s = salaDe(p.x - OX_B, p.z); if (s && ve && !ve.has(s) && !p.act) p.mesh.visible = false; if (!p.mesh.visible) continue;
    // sentado: justo en su silla, aunque la mesa empuje un poco; escondido: el cuerpo, bajo el tablero
    if (p.of.bajo) { const [, , a] = OF_MESAS[p.of.m], k = p.of.bajo * .52; p.mesh.position.x -= Math.sin(a) * k; p.mesh.position.z -= Math.cos(a) * k; } else if (p.of.m !== undefined && p.pose && OF_SENT.test(p.pose) && !p.act && p.f.r) { const e = p.f.r[p.i % p.f.r.length], ax = OX_B + e[0]; if (Math.hypot(p.x - ax, p.z - e[1]) < .75) { p.x = p.mx = ax; p.z = p.mz = e[1]; p.mesh.position.x = ax; p.mesh.position.z = e[1]; } }
  }
  if (OFB.pant && ve && ve.has(OFB.sBec) && (OFB.t -= dt) < 0) { OFB.t = gfx.low ? 1 : .45; if (OFB.orden && T > OFB.orden.t) ofCobra(); ofMueveBolsa(OFB.orden && OFB.orden.n); ofPintaBolsa(); }
  if (OFB.ojos && ve && ve.has(OFB.sPas)) { const dx = P.x - OX_B - OF_OJOS[0], dz = P.z - OF_OJOS[1], a = Math.atan2(dx, Math.max(.4, dz)); OFB.ojos.position.x = OF_OJOS[0] + a * .0088; OFB.ojos.visible = !(OFB.guiño > T) && T % 5.3 > .13; }
  // charla de fondo: de uno en uno, solo quien está cerca y a la vista
  if ((OFB.voz = (OFB.voz || 4) - dt) < 0 && !BK.alarma) { OFB.voz = rand(6, 11); const c = G.filter(p => p.mesh.visible && p.of.di && !p.act && !p.of.bajo && dist(p, P) < 9 && salaDe(p.x - OX_B, p.z) === dentro); if (c.length) { const p = pick(c); bubble(p, pick(p.of.di)); } }
  if (BK.alarma && !OFB.alarma) { OFB.alarma = true; OFB.plan = 0; for (const p of G) if (!p.agente) { if (p.of.m >= 0) ofEsconde(p, BK); else if (p.of.visita) bubble(p, pick(['¿Esto cuenta como mi turno?', 'Pues yo no pierdo el sitio.'])); } }
  if (!BK.alarma && OFB.alarma) { OFB.alarma = false; for (const p of G) if (p.guion) { p.guion = null; p.of.bajo = 0; } }
  if (OFB.plan && T > OFB.plan) { OFB.plan = 0; if (!BK.alarma) for (const p of G) if (p.of.f || p.guion) { ofSale(p); if (p.of.casco === undefined || !p.of.casco) p.ido = false; if (p.of.jefa) bubble(p, 'El que haya mandado ese correo no come en una semana.', 'ira'); } }
}

export { ofCada, ofEsconde, ofFichas, ofGenteViva, ofManda };
