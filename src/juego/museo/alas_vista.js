/* Lo que se dibuja de la zona B: además de la visibilidad del museo, se mira si las puertas están alineadas con quien mira.
   Y antes de cerrar la obra se juntan los lotes de materiales parecidos, para que cada sala cueste pocos dibujos. */
import { P } from '../../nucleo/estado.js';
import { camera } from '../../motor/escena.js';
import { OX_M, SAL_M, salaDeM } from './plano.js';

const MB_ZONA = ['flamencos', 'renacimiento', 'goya', 'negras', 'barroco', 'restauracion', 'almacen'];
const MB_JUNTA = { metal: 'mu_oro', mu_ebano: 'mb_madera', mu_terciopelo: 'mb_tela' };

function mbJunta(K) {
  for (const id of MB_ZONA) {
    const l = K.OB.lotes[id];
    for (const de in MB_JUNTA) {
      const a = l[de]; if (!a || !a.p.length) continue;
      const b = K.OB.lote(id, MB_JUNTA[de]);
      for (const q of ['p', 'n', 'c', 'u']) for (const v of a[q]) b[q].push(v);
      delete l[de];
    }
  }
}

// ángulos (desde «o») bajo los que se ve el hueco de una puerta; si se está encima, se ve todo
function mbAngulo(o, p) {
  const eje = p.eje === 'z', r = p.w / 2 + .25, d = eje ? Math.abs(o.z - p.z) : Math.abs(o.x - p.x), l = eje ? Math.abs(o.x - p.x) : Math.abs(o.z - p.z);
  if (d < 1.2 && l < r + .6) return null;
  const centro = Math.atan2(p.z - o.z, p.x - o.x), rel = a => { let v = a - centro; while (v > Math.PI) v -= Math.PI * 2; while (v < -Math.PI) v += Math.PI * 2; return v; };
  const a = rel(Math.atan2(p.z + (eje ? 0 : -r) - o.z, p.x + (eje ? -r : 0) - o.x)), b = rel(Math.atan2(p.z + (eje ? 0 : r) - o.z, p.x + (eje ? r : 0) - o.x));
  return [centro, Math.min(a, b), Math.max(a, b)];
}
// salas a la vista desde «o»: se entra puerta a puerta estrechando la mirilla
function mbDesde(o, ve) {
  const s = salaDeM(o.x, o.z); if (!s) return false;
  const anda = (sala, mira, hondo) => {
    ve.add(sala.id); if (hondo > 2) return;
    for (const p of sala.px) {
      if (p.k <= .01) continue;
      const q = mbAngulo(o, p); let n = mira;
      if (q) {
        const [c, lo, hi] = q;
        if (!mira) n = [c + lo, c + hi];
        else { let m = (mira[0] + mira[1]) / 2 - c; while (m > Math.PI) m -= Math.PI * 2; while (m < -Math.PI) m += Math.PI * 2; const medio = (mira[1] - mira[0]) / 2, a = Math.max(lo, m - medio), b = Math.min(hi, m + medio); if (a >= b) continue; n = [c + a, c + b]; }
      }
      const otra = p.a === sala ? p.b : p.a;
      if (hondo === 0 || !ve.has(otra.id) || otra !== s) anda(otra, n, hondo + 1);
    }
  };
  anda(s, null, 0);
  return true;
}
// apaga las salas de la zona B que ninguna puerta deja ver, ni desde la persona ni desde la cámara
function mbRecorta(grupos) {
  const ve = new Set();
  const a = mbDesde({ x: P.x - OX_M, z: P.z }, ve), b = mbDesde({ x: camera.position.x - OX_M, z: camera.position.z }, ve);
  if (!a && !b) return;
  for (const s of SAL_M) if (MB_ZONA.includes(s.id) && grupos[s.id] && !ve.has(s.id)) grupos[s.id].visible = false;
}

export { mbJunta, mbRecorta };
