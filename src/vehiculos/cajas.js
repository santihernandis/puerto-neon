/* Lo que ocupa cada vehículo en planta: una caja girada con sus medidas. Con ella chocan los coches entre sí, sin círculos que se tocan antes de tiempo. */
const MEDIDAS = { moto: [.34, 1.1], lancha: [1.25, 3.2], heli: [1.15, 2.4], helimil: [1.3, 3], helicarga: [1.6, 5.2], tanque: [1.8, 3.4], jeep: [.98, 2.1], caza: [2.6, 6], avioneta: [2.4, 3.4], reactor: [2.2, 18] };
const medidas = c => c.caja_ || (c.caja_ = c.t.m ? [c.t.m.W ? c.t.m.W / 2 : .91, c.t.m.L || 2.2] : MEDIDAS[c.type] || [.92, 2.2]);
// media anchura y medio largo de o vistos desde el rumbo de c
function estorbo(c, o) { const [w, l] = medidas(o), s = Math.abs(Math.sin(o.a - c.a)), k = Math.abs(Math.cos(o.a - c.a)); return [w * k + l * s, l * k + w * s]; }
const dentroCoche = (o, x, z, m) => { const [w, l] = medidas(o), s = Math.sin(o.a), k = Math.cos(o.a), dx = x - o.x, dz = z - o.z; return Math.abs(dx * k - dz * s) < w + (m || 0) && Math.abs(dx * s + dz * k) < l + (m || 0); };
/* si se tocan: normal de o hacia c, cuánto se meten uno en otro y dónde */
function solape(c, o) {
  const [w1, l1] = medidas(c), [w2, l2] = medidas(o), dx = c.x - o.x, dz = c.z - o.z; if (dx * dx + dz * dz > (Math.hypot(w1, l1) + Math.hypot(w2, l2)) ** 2) return null;
  const s1 = Math.sin(c.a), k1 = Math.cos(c.a), s2 = Math.sin(o.a), k2 = Math.cos(o.a); let h = 1e9, nx = 0, nz = 0;
  for (const [x, z] of [[s1, k1], [k1, -s1], [s2, k2], [k2, -s2]]) { const d = dx * x + dz * z, q = l1 * Math.abs(s1 * x + k1 * z) + w1 * Math.abs(k1 * x - s1 * z) + l2 * Math.abs(s2 * x + k2 * z) + w2 * Math.abs(k2 * x - s2 * z) - Math.abs(d); if (q <= 0) return null; if (q < h) { h = q; const g = d < 0 ? -1 : 1; nx = x * g; nz = z * g; } }
  let X = 0, Z = 0, n = 0; for (const [a, b] of [[c, o], [o, c]]) { const [w, l] = medidas(a), s = Math.sin(a.a), k = Math.cos(a.a); for (const i of [-1, 1]) for (const j of [-1, 1]) { const x = a.x + k * w * i + s * l * j, z = a.z - s * w * i + k * l * j; if (dentroCoche(b, x, z, .02)) { X += x; Z += z; n++; } } }
  return { nx, nz, h, x: n ? X / n : (c.x + o.x) / 2, z: n ? Z / n : (c.z + o.z) / 2 };
}

export { dentroCoche, estorbo, medidas, solape };
