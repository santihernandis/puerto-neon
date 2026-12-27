/* Registro de las zonas del banco. Cada archivo de src/juego/banco/ aporta la suya con zonaBanco({...}) y no toca las demás:
   salas: ids que amuebla · acabados: {sala: [pared, suelo, metros por loseta]} · luces: {sala: [fuerza, separación, color, uno de cada cuántos fundido] | false} · techo: {sala: color | false}
   materiales(M): añade materiales propios a M · amuebla(K): pone los muebles con el juego de piezas (kit.js) · gente: [fichas] · camarasExtra…
   alEntrar(BK) · cada(dt, x, z, BK) · contexto(x, z, o, c, BK) → {label, run} o null (o(rótulo, función) crea la acción; c(a, b, radio) dice si estás cerca) · puerta(p, BK) → acción propia para una puerta con control · botin: {id: [x, z, rótulo, mín, máx, texto]} · alarma(BK) · apaga(BK) */
const ZONAS_B = [], zonaBanco = z => { ZONAS_B.push(z); return z; };
const deZona = (campo, id) => { for (const z of ZONAS_B) if (z[campo] && z[campo][id] !== undefined) return z[campo][id]; };
const todasB = (f, ...a) => { for (const z of ZONAS_B) if (z[f]) z[f](...a); };
const primeraB = (f, ...a) => { for (const z of ZONAS_B) if (z[f]) { const r = z[f](...a); if (r) return r; } return null; };

export { ZONAS_B, deZona, primeraB, todasB, zonaBanco };
