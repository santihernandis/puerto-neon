/* Ático, mitad privada: galería, gimnasio, cine, despacho, cámara, baño con vestidor y dormitorio.
   Cada habitación está en su archivo atico_privado_*; aquí se cierran los brillos que se apagan por grupos. */
import { pieza } from './plano.js';
import { apBarbara, apFundeBrillos } from './atico_privado_base.js';
pieza('casa3', {
  amuebla(K, C) {
    apFundeBrillos(C); const antes = C.alLuz;
    C.alLuz = (g, si) => { if (antes) antes(g, si); for (const o of (C.apBrillos && C.apBrillos[g]) || []) { o.m.visible = si; o.f.visible = !si; } };
    C.barbara = (t, s) => apBarbara(C, t, s);
  },
});
