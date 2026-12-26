/* Adelgaza las mallas que ya no van a cambiar: cada esquina se guarda una sola vez, con índice, y colores y normales con la precisión justa.
   Lo que se ve es lo mismo; ocupa menos de la mitad, en el navegador y en la gráfica. Las posiciones no se tocan. */
const CLAVES = ['position', 'normal', 'color', 'uv'], listas_ = new WeakSet();
let cubos = new Int32Array(1 << 12);
// con hueco al final para que cada vértice ocupe un múltiplo de 4 bytes, que es lo que leen bien las gráficas de los móviles
const conHueco = a => new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(a, 4), 3, 0, true);

function compacta(g) {
  if (!g || listas_.has(g)) return; const A = g.attributes; listas_.add(g);
  if (g.index || g.groups.length || Object.keys(g.morphAttributes).length || Object.keys(A).length !== 4 || CLAVES.some(k => !A[k] || !(A[k].array instanceof Float32Array) || A[k].isInterleavedBufferAttribute || A[k].usage !== THREE.StaticDrawUsage)) return;
  const p = A.position.array, n = A.normal.array, c = A.color.array, u = A.uv.array, N = p.length / 3; if (N < 24 || A.color.itemSize !== 3) return;
  for (let i = 0; i < c.length; i++) if (!(c[i] >= 0 && c[i] <= 1)) return;
  // paredes rectas: a la normal le basta un byte; en curvas y cuestas, dos
  let recta = true; for (let i = 0; i < n.length && recta; i++) { const v = n[i] * 127; if (Math.abs(v - Math.round(v)) > .02) recta = false; }
  const T = recta ? Int8Array : Int16Array, K = recta ? 127 : 32767, qn = new T(N * 4), qc = new Uint16Array(N * 4), ip = new Int32Array(p.buffer, p.byteOffset, p.length), iu = new Int32Array(u.buffer, u.byteOffset, u.length), de = new Uint32Array(N);
  let L = 1 << 12; while (L < N * 2) L <<= 1; if (cubos.length < L) cubos = new Int32Array(L); const H = cubos, M = L - 1; H.fill(-1, 0, L); let k = 0;
  for (let i = 0; i < N; i++) {
    const a = i * 3, b = k * 4; const E = K / Math.max(1, Math.hypot(n[a], n[a + 1], n[a + 2])), nx = Math.round(n[a] * E), ny = Math.round(n[a + 1] * E), nz = Math.round(n[a + 2] * E), cr = Math.round(c[a] * 65535), cg = Math.round(c[a + 1] * 65535), cb = Math.round(c[a + 2] * 65535), x = ip[a], y = ip[a + 1], z = ip[a + 2], s = iu[i * 2], t = iu[i * 2 + 1];
    let h = Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791) ^ Math.imul(s, 0x9E3779B1) ^ Math.imul(t, 1597334677) ^ Math.imul(nx, 31) ^ Math.imul(ny, 7919) ^ Math.imul(nz, 104729) ^ Math.imul(cr, 193); h = (h ^ h >>> 15) & M;
    // los vértices que quedan se van juntando al principio de las mismas listas, sin pedir más memoria
    for (;;) { const q = H[h]; if (q < 0) { H[h] = k; const e = k * 3; ip[e] = x; ip[e + 1] = y; ip[e + 2] = z; iu[k * 2] = s; iu[k * 2 + 1] = t; qn[b] = nx; qn[b + 1] = ny; qn[b + 2] = nz; qc[b] = cr; qc[b + 1] = cg; qc[b + 2] = cb; de[i] = k++; break; }
      const e = q * 3, f = q * 4; if (ip[e] === x && ip[e + 1] === y && ip[e + 2] === z && iu[q * 2] === s && iu[q * 2 + 1] === t && qn[f] === nx && qn[f + 1] === ny && qn[f + 2] === nz && qc[f] === cr && qc[f + 1] === cg && qc[f + 2] === cb) { de[i] = q; break; } h = h + 1 & M; }
  }
  g.setAttribute('position', new THREE.BufferAttribute(p.slice(0, k * 3), 3)); g.setAttribute('uv', new THREE.BufferAttribute(u.slice(0, k * 2), 2)); g.setAttribute('normal', conHueco(qn.slice(0, k * 4))); g.setAttribute('color', conHueco(qc.slice(0, k * 4)));
  g.setIndex(new THREE.BufferAttribute(k <= 65535 ? Uint16Array.from(de) : de, 1));
}
// la gente y los coches se quedan como están: se abollan, abren puertas y cambian de cara
function compactaTodo(o) { if (o.userData.legL || o.userData.paint) return; if (o.geometry) compacta(o.geometry); for (const c of o.children) compactaTodo(c); }
const finCompacta = () => { cubos = new Int32Array(1 << 12); };

export { compacta, compactaTodo, finCompacta };
