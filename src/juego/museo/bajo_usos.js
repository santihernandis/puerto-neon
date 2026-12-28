/* Las sorpresas de S1 a S7: se añaden a las acciones del sótano y lo que se mueve avanza con la cámara. */
import { P, T } from '../../nucleo/estado.js';
import { OX_S } from './sotano_plano.js';
import { BJ } from './bajo_comun.js';
import { PRADO_S } from './sotano.js';

const accionAntes = PRADO_S.contexto, camaraAntes = PRADO_S.camara;
let relojAntes = 0;
PRADO_S.contexto = () => {
  const x = P.x - OX_S, z = P.z, u = BJ.usos.find(q => Math.hypot(x - q.x, z - q.z) < q.r);
  return u ? { label: u.label(), run: u.run } : accionAntes();
};
PRADO_S.camara = dt => {
  camaraAntes(dt);
  const paso = Math.min(.1, Math.max(0, T - relojAntes)); relojAntes = T;
  for (const f of BJ.vivos) f(paso);
};
