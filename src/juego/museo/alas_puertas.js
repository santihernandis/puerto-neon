/* Las tres puertas de servicio (Barroco-Taller, Rotonda-Peines y Taller-Peines): marco, dos hojas con bisagras,
   tirador y placa. Se abren y se cierran; abiertas, se pasa andando. */
import { toast } from '../../nucleo/eventos.js';
import { Batch } from '../../motor/gfx.js';
import { Snd } from '../../motor/audio.js';
import { patMueble } from '../banco/patio_piezas.js';
import { PUE_M } from './plano.js';
import { mbAnima, mbUso } from './alas_usos.js';

// lotes sueltos con las mismas piezas que un mueble: sirven para lo que luego se mueve
function mbSuelto() {
  const lotes = {}, K = { sala: () => ({ id: 's' }), OB: { lote: (s, k) => lotes[k] || (lotes[k] = new Batch()) } };
  return { M: patMueble(K, 0, 0, 0), monta(g, mats) { for (const k in lotes) if (lotes[k].p.length) g.add(new THREE.Mesh(lotes[k].geo(), mats[k])); return g; } };
}

// hoja de «ancho» que gira en u = 0 y crece hacia «s»; las dos caras iguales
function mbHoja(K, ancho, alto, s, col) {
  const q = mbSuelto(), M = q.M, c = s * ancho / 2, P = 'mb_madera', osc = '#3c2415', H = 'mb_madera';
  M.b(c, .01, 0, ancho - .008, alto - .02, .055, col, P, .008);
  for (const v of [-1, 1]) {
    for (const [y, h] of [[.16, .72], [1.0, .52], [1.64, alto - 1.82]]) { M.b(c, y, v * .031, ancho - .2, h, .012, osc, P, .004).b(c, y + .05, v * .04, ancho - .3, h - .1, .012, col, P, .006); }
    M.b(s * (ancho - .1), 1.0, v * .042, .05, .2, .012, '#c9a24a', H, .004).eje(s * (ancho - .1), 1.1, v * .068, .011, .05, '#e0bd62', H, 8, { rx: Math.PI / 2 }).eje(s * (ancho - .16), 1.1, v * .092, .012, .13, '#e0bd62', H, 8, { rz: Math.PI / 2 });
    M.b(s * (ancho - .1), .92, v * .04, .03, .05, .008, '#3a3a38', 'metal', .002);
    M.b(c, .02, v * .032, ancho - .06, .12, .008, '#8b8d88', 'metal', .002);      // chapa contra los carritos
  }
  for (const y of [.25, 1.15, alto - .3]) M.cil(s * .012, y, .036, .014, .13, '#b99440', H, 8).cil(s * .012, y, -.036, .014, .13, '#b99440', H, 8);
  return q.monta(new THREE.Group(), K.OB.mats);
}

/* id de la puerta; o: { nombre, abre: ±1 (hacia dónde giran), rotulo: índice de la hoja mb_rot } */
function mbPuerta(K, id, o) {
  const p = PUE_M.find(q => q.id === id), w = p.w, H = 2.5, a = p.eje === 'z' ? 0 : Math.PI / 2;
  const M = patMueble(K, p.x, p.z, a), col = '#d9cfbc';
  // jambas, dintel y tapajuntas a los dos lados del muro
  for (const s of [-1, 1]) M.b(s * (w / 2 - .03), 0, 0, .1, H, .32, '#4a2c19', 'mb_madera', .01);
  M.b(0, H - .07, 0, w, .09, .32, '#4a2c19', 'mb_madera', .01).b(0, 0, 0, w - .12, .014, .32, '#b9a05a', 'mb_madera', .004);
  for (const v of [-1, 1]) {
    for (const s of [-1, 1]) M.b(s * (w / 2 + .06), 0, v * .175, .14, H + .1, .05, col, 'mb_piedra', .012).b(s * (w / 2 + .06), 0, v * .19, .18, .2, .07, col, 'mb_piedra', .012);
    M.b(0, H + .02, v * .175, w + .34, .16, .05, col, 'mb_piedra', .012).b(0, H + .18, v * .19, w + .46, .07, .09, col, 'mb_piedra', .012);
  }
  const todo = new THREE.Group(), hojas = [];
  for (const s of [1, -1]) { const h = mbHoja(K, w / 2 - .09, H - .09, s, '#6e4326'); h.position.set(-s * (w / 2 - .085), 0, 0); todo.add(h); hojas.push({ h, s }); }
  todo.position.set(p.x, 0, p.z); todo.rotation.y = a; K.OB.raiz.add(todo);
  // placa en la cara que da al público
  for (const v of [-1, 1]) K.hojaPared('mb_rot', o.rotulo, p.x + (p.eje === 'x' ? v * .22 : 0), 2.96, p.z + (p.eje === 'z' ? v * .22 : 0), .62, .31, p.eje === 'z' ? (v > 0 ? 0 : Math.PI) : (v > 0 ? Math.PI / 2 : -Math.PI / 2));
  let ang = 0, abre = false;
  const pon = v => { abre = v; p.k = v ? 1 : 0; p.abierta = v; };
  for (const v of [-1, 1]) mbUso(p.x + (p.eje === 'x' ? v * .9 : 0), p.z + (p.eje === 'z' ? v * .9 : 0), 1.15, () => (abre ? 'Cerrar la puerta ' : 'Abrir la puerta ') + o.nombre, () => {
    pon(!abre); Snd.metro('puertas'); if (abre) toast(o.frase, 3.5);
  });
  mbAnima(dt => { todo.visible = !!(K.OB.grupos[p.a.id] && K.OB.grupos[p.a.id].visible || K.OB.grupos[p.b.id] && K.OB.grupos[p.b.id].visible); const meta = abre ? 1.75 : 0; if (Math.abs(meta - ang) < .001) return; ang += (meta - ang) * Math.min(1, dt * 3.5); for (const q of hojas) q.h.rotation.y = q.s * o.abre * ang; }, () => { pon(false); ang = 0; for (const q of hojas) q.h.rotation.y = 0; });
}

function mbPuertas(K) {
  mbPuerta(K, 'paso_rest', { nombre: 'del Taller', abre: 1, rotulo: 8, frase: 'No estaba echada la llave. Huele a disolvente y a barniz.' });
  mbPuerta(K, 'paso_almacen', { nombre: 'del Almacén', abre: 1, rotulo: 9, frase: 'La hoja cede con un quejido. Dentro hace dos grados menos.' });
  mbPuerta(K, 'paso_re_al', { nombre: 'de servicio', abre: 1, rotulo: 11, frase: 'La puerta interior comunica el Taller con los peines.' });
}

export { mbPuertas, mbSuelto };
