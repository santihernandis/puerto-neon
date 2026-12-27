/* Juego de piezas para amueblar el banco. Todo se coloca en metros de la planta (x, z) y a «y» metros del suelo de su sala;
   cada pieza cae sola en el lote de la habitación donde está, así que solo se dibuja cuando esa habitación se ve. */
import { canvasTex, seeded } from '../../motor/gfx.js';
import { OX_B, alturaB, salaDe } from '../banco_plano.js';
const KIT = { cajas: [], cache: {} };
// pl: otro plano (las casas lo usan con el suyo)
function creaKit(OB, pl) {
  const { OX, alto_, sala_, cajas, tope } = pl || { OX: OX_B, alto_: alturaB, sala_: salaDe, cajas: KIT.cajas, tope: 7.8 };
  const sala = (x, z) => { const s = sala_(x, z) || sala_(x + .3, z) || sala_(x - .3, z) || sala_(x, z + .3) || sala_(x, z - .3); if (!s) throw new Error('mueble fuera de las salas: ' + x + ', ' + z); return s; };
  const lote = (x, z, k) => OB.lote(sala(x, z).id, k || 'liso'), suelo = (x, z) => alto_(x, z);
  const K = {
    OB, lote, suelo, sala, r: seeded(4242),
    // obstáculo: nadie lo atraviesa, tapa la vista y las balas si pasa de 1,2 m de alto, y sirve de parapeto si no
    solido(x, z, w, d, h = 1.1) { const q = { x0: OX + x - w / 2, x1: OX + x + w / 2, z0: z - d / 2, z1: z + d / 2, h }; cajas.push(q); return q; },
    // caja apoyada a «y» del suelo; s: además es un obstáculo; k: material ('liso', 'metal', 'luz', 'madera'…)
    c(x, y, z, w, h, d, col, s, k) { lote(x, z, k).box(x, suelo(x, z) + y + h / 2, z, w, h, d, col); if (s) K.solido(x, z, w, d, y + h); },
    // caja girada «a» radianes alrededor de su eje vertical
    g(x, y, z, w, h, d, a, col, k) { const q = new THREE.BoxGeometry(w, h, d); q.rotateY(a); q.translate(x, suelo(x, z) + y + h / 2, z); lote(x, z, k).add(q, col); },
    cil(x, y, z, r0, r1, h, col, seg, k) { lote(x, z, k).cyl(x, suelo(x, z) + y + h / 2, z, r0, r1, h, col, seg || 12); },
    bola(x, y, z, a, b, c, col, seg, k) { lote(x, z, k).ball(x, suelo(x, z) + y, z, a, b, c, col, seg || 8); },
    // cualquier geometría ya colocada en su sitio (y desde el suelo de la sala)
    geo(x, z, q, col, k) { q.translate(x, suelo(x, z), z); lote(x, z, k).add(q, col); },
    torno(x, y, z, perfil, col, seg, k) { const q = new THREE.LatheGeometry(perfil.map(p => new THREE.Vector2(p[0], p[1])), seg || 14); q.translate(0, y, 0); K.geo(x, z, q, col, k); },
    luz(x, y, z, w, h, d, col) { lote(x, z, 'luz').box(x, suelo(x, z) + y + h / 2, z, w, h, d, col); },      // superficie que brilla; por sí sola no alumbra
    foco(x, y, z, c, i, o) { OB.focos.push(Object.assign({ x, y: suelo(x, z) + Math.min(tope, y), z, c, i }, o)); },      // alumbra de verdad: c color, i fuerza, o.al alcance
    // lámina plana con dibujo propio (cuadro, cartel, pantalla, papel): el centro en (x, y, z), mirando hacia «a»; o: {inc, brilla, doble}
    lamina(x, y, z, w, h, a, tex, o = {}) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), o.brilla ? new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, transparent: !!o.trans, side: o.doble ? 2 : 0 }) : new THREE.MeshLambertMaterial({ map: tex, transparent: !!o.trans, side: o.doble ? 2 : 0 })); m.rotation.set(o.inc || 0, a, 0, 'YXZ'); m.position.set(x, suelo(x, z) + y, z); OB.grupo(sala(x, z).id).add(m); return m; },
    // pieza suelta que se mueve: se dibuja con la habitación
    suelto(x, z, o) { OB.grupo(sala(x, z).id).add(o); return o; },
    // dibujo en lienzo, una sola vez por nombre
    tex(id, w, h, f) { return KIT.cache[id] || (KIT.cache[id] = canvasTex(w, h, f)); },
    /* papelería: una sola lámina con muchos dibujos (atlas). hojas(id, columnas, filas, px, dibuja(g, i, w, h)) y luego hoja(id, i, x, y, z, w, d, giro) tumbada, o en pared con hojaPared */
    hojas(id, nx, nz, w, h, dibuja) { const t = K.tex(id, nx * w, nz * h, g => { for (let i = 0; i < nx * nz; i++) { g.save(); g.translate(i % nx * w, (i / nx | 0) * h); g.beginPath(); g.rect(0, 0, w, h); g.clip(); dibuja(g, i, w, h); g.restore(); } }); if (!OB.mats['h_' + id]) OB.mats['h_' + id] = new THREE.MeshLambertMaterial({ map: t, vertexColors: true }); KIT.cache['n_' + id] = [nx, nz]; },
    uvHoja(id, i) { const [nx, nz] = KIT.cache['n_' + id], a = (i % nx) / nx, b = 1 - (i / nx | 0) / nz, e = .004; return [[a + e, b - 1 / nz + e], [a + 1 / nx - e, b - 1 / nz + e], [a + 1 / nx - e, b - e], [a + e, b - e]]; },
    hoja(id, i, x, y, z, w, d, a = 0) { const s = Math.sin(a), k = Math.cos(a), h = suelo(x, z) + y, p = (u, v) => [x + u * k + v * s, h, z - u * s + v * k]; lote(x, z, 'h_' + id).quad(p(-w / 2, d / 2), p(w / 2, d / 2), p(w / 2, -d / 2), p(-w / 2, -d / 2), K.uvHoja(id, i), '#ffffff'); },
    hojaPared(id, i, x, y, z, w, h, a = 0) { const s = Math.sin(a), k = Math.cos(a), b = suelo(x, z) + y, p = (u, v) => [x + u * k, b + v, z - u * s]; lote(x, z, 'h_' + id).quad(p(-w / 2, -h / 2), p(w / 2, -h / 2), p(w / 2, h / 2), p(-w / 2, h / 2), K.uvHoja(id, i), '#ffffff'); },
  };
  return K;
}

export { KIT, creaKit };
