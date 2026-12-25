/* Guardar y cargar la partida. */
import { escucha } from '../nucleo/eventos.js';
import { P, S, TEST, cambia, fresh, started } from '../nucleo/estado.js';
/* ---------- guardado ---------- */
const KEY = 'puertoNeon1';
escucha('guardar', function save() {
  if (!started || TEST.on) return;      // las pruebas no tocan la partida
  if (!P.inside) { S.x = P.x; S.z = P.z; }
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* sin almacenamiento */ }
});
function load(data) {
  try { const d = data || JSON.parse(localStorage.getItem(KEY)); if (!d) return;
    if (d.v !== 2) { cambia.S(fresh()); for (const k of ['money', 'armor', 'weapon', 'ammo', 'outfit', 'outfits', 'garage', 'jobs']) if (d[k] !== undefined) S[k] = d[k]; S.moved = true; return; }      // partida del mapa anterior: se conservan dinero y pertenencias
    if (d.mapa !== 2) d.x = d.z = 0;      // la ciudad ha crecido: se empieza en casa
    cambia.S(Object.assign(fresh(), d)); S.mapa = 2; S.arcs = Object.assign(fresh().arcs, d.arcs); S.veraGone = false; } catch (e) { /* partida nueva */ }
}

export { KEY, load };
