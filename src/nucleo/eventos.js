/* Bus de eventos. Una capa baja avisa de lo que pasa sin saber quién escucha; las altas se apuntan.
   avisa('toast', 'Hola')   ·   escucha('toast', (texto, segundos) => …)
   Se entrega en el momento y por orden de apunte. Lista de eventos en docs/ARQUITECTURA.md */
const OYENTES = {};
function escucha(evento, f) { (OYENTES[evento] = OYENTES[evento] || []).push(f); }
function avisa(evento, ...datos) { for (const f of OYENTES[evento] || []) f(...datos); }

// mensaje breve en pantalla; lo pinta la interfaz
const toast = (texto, segundos) => avisa('toast', texto, segundos);
const flashRed = () => avisa('daño');

// Órdenes que cualquiera puede dar y cumple una capa superior
const save = () => avisa('guardar');                                                     // guarda la partida
const crime = (n) => avisa('delito', n);                                                   // suma un delito
const maybeCrime = (n, base) => avisa('sospecha', n, base);                                // quizá alguien lo denuncie
const getOut = (c) => avisa('agente', c);                                                  // el agente baja de la patrulla
const hurt = (n, imp) => avisa('herida', n, imp);                                          // hiere al jugador
const exitCar = (force) => avisa('bajar', force);                                          // el jugador baja del vehículo
const dropMoney = (x, z, amount) => avisa('botín', x, z, amount);                          // deja dinero en el suelo
const earn = (n) => avisa('cobro', n);                                                     // el jugador cobra
const stunt = (c, t) => avisa('salto', c, t);                                              // fin de un salto con vehículo
const releaseAll = () => avisa('soltar');                                                // suelta los mandos
const openShop = (pl, note) => avisa('tienda', pl, note);                                  // abre una tienda
const offerMission = () => avisa('oferta');                                              // ofrece la misión siguiente
const resize = () => avisa('pantalla');                                                  // ajusta el tamaño
const talkScene = (lines, done) => avisa('escena', lines, done);                           // diálogo de historia
const netSend = (m) => avisa('red', m);                                                    // envía a la sala
const netHit = (r, dmg, imp) => avisa('golpe', r, dmg, imp);                               // golpea a otro jugador
const netDied = () => avisa('caído');                                                    // avisa de tu muerte a la sala

// Preguntas que responden varios: aporta('rivales', f) arriba y reune('rivales') abajo
const FUENTES = {};
function aporta(que, f) { (FUENTES[que] = FUENTES[que] || []).push(f); }
const reune = que => (FUENTES[que] || []).flatMap(f => f());
// la primera respuesta que no esté vacía
function primera(que, ...datos) { for (const f of FUENTES[que] || []) { const r = f(...datos); if (r) return r; } return null; }

export { aporta, avisa, crime, dropMoney, earn, escucha, exitCar, flashRed, getOut, hurt, maybeCrime, netDied, netHit, netSend, offerMission, openShop, primera, releaseAll, resize, reune, save, stunt, talkScene, toast };
