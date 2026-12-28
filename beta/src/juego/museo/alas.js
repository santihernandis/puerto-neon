/* Zona B de la Planta Noble: cada sala pone su pared, su suelo, su techo, sus luces y sus cosas. */
import { salaDeM, salaM } from './plano.js';
import { creaMatB } from './mat_b.js';
import { mbRecorta } from './alas_vista.js';
import { mbAnima, mbEnMarcha } from './alas_usos.js';
import { mbHojaRotulos } from './alas_museo.js';
import { mbPuertas } from './alas_puertas.js';
import { mbFlamencos } from './alas_flamencos.js';
import { mbRenacimiento } from './alas_renac.js';
import { mbGoya } from './alas_goya.js';
import { mbNegras } from './alas_negras.js';
import { mbBarroco } from './alas_barroco.js';
import { mbTaller } from './alas_taller.js';
import { mbPeines } from './alas_peines.js';

// sala: [pared, suelo] que sustituyen a los de serie
const MB_PIEL = {
  flamencos: ['mb_flandes', 'mb_damero'], renacimiento: ['mb_florencia', 'mb_opus'], goya: ['mb_cortes', 'mu_parque'], negras: ['mb_sordo', 'mb_tarima'],
  barroco: ['mb_granada', 'mb_barro'], restauracion: ['mb_taller', 'mb_linoleo'], almacen: ['mb_nave', 'mb_losa'],
};
function mbPinta(K) {
  for (const id in MB_PIEL) {
    const s = salaM(id), l = K.OB.lotes[id];
    [s.pared, s.suelo].forEach((de, i) => { const a = MB_PIEL[id][i]; if (a !== de && l[de]) { l[a] = l[de]; delete l[de]; } });
  }
}

function* amueblaZonaB(K, focos) {
  yield; creaMatB(K.OB.mats);
  mbEnMarcha();
  mbPinta(K);
  mbAnima(() => mbRecorta(K.OB.grupos));      // lo primero: las puertas y las luces miran qué salas se ven
  // fuera las lámparas de serie de estas salas: cada una pone las suyas
  for (let i = focos.length - 1; i >= 0; i--) { const s = salaDeM(focos[i].x, focos[i].z); if (s && MB_PIEL[s.id]) focos.splice(i, 1); }
  yield; mbHojaRotulos(K);
  yield; mbFlamencos(K);
  yield; mbRenacimiento(K);
  yield; mbGoya(K);
  yield; mbNegras(K);
  yield; mbBarroco(K);
  yield; mbTaller(K);
  yield; mbPeines(K);
  yield; mbPuertas(K);
}

export { amueblaZonaB };
