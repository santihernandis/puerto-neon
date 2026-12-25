/* Bus de eventos. Una capa baja avisa de lo que pasa sin saber quién escucha; las altas se apuntan.
   avisa('toast', 'Hola')   ·   escucha('toast', (texto, segundos) => …)
   Se entrega en el momento y por orden de apunte. Lista de eventos en docs/ARQUITECTURA.md */
'use strict';
const OYENTES = {};
function escucha(evento, f) { (OYENTES[evento] = OYENTES[evento] || []).push(f); }
function avisa(evento, ...datos) { for (const f of OYENTES[evento] || []) f(...datos); }

// mensaje breve en pantalla; lo pinta la interfaz
const toast = (texto, segundos) => avisa('toast', texto, segundos);
const flashRed = () => avisa('daño');
