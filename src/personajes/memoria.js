/* Memoria del barrio: pocos recuerdos, solo de lo grave, y caducan. Se reconoce la ropa y a quién llevas: cambiarse ayuda. */
import { P, S, T } from '../nucleo/estado.js';
const MEMORIA = { lista: [], max: 10, dura: 600, radio: 90 };
const facha = () => (S.hero || 0) + '/' + S.outfit;
// que: suceso; id: local, si lo hay. Lo repetido en el mismo sitio se junta en un solo recuerdo
function apunta(que, g, x, z, id) {
  caduca(); const f = facha(), r = MEMORIA.lista.find(r => r.facha === f && r.id === id && Math.hypot(r.x - x, r.z - z) < 40);
  if (r) { r.t = T; if (g > r.g) { r.g = g; r.que = que; } return r; }
  const n = { que, g, x, z, id, t: T, facha: f }; MEMORIA.lista.push(n); if (MEMORIA.lista.length > MEMORIA.max) MEMORIA.lista.splice(MEMORIA.lista.reduce((m, r, i, L) => r.g < L[m].g ? i : m, 0), 1); return n;
}
function caduca() { MEMORIA.lista = MEMORIA.lista.filter(r => T - r.t < MEMORIA.dura); }
// lo peor que el barrio recuerda de ti con esta pinta; se difumina con el tiempo
function fama(x, z) { let m = 0; const f = facha(); for (const r of MEMORIA.lista) if (r.facha === f && !r.id && T - r.t < MEMORIA.dura && Math.hypot(r.x - x, r.z - z) < MEMORIA.radio) m = Math.max(m, r.g * (1 - (T - r.t) / MEMORIA.dura * .6)); return m; }
// ¿este local se acuerda de ti?
const localRecuerda = id => MEMORIA.lista.find(r => r.id === id && r.facha === facha() && T - r.t < MEMORIA.dura) || null;
const olvida = () => { MEMORIA.lista = []; };
const aquiHay = () => fama(P.x, P.z);

export { apunta, fama, localRecuerda };
