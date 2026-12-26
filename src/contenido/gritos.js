/* Lo que se grita en un tiroteo o en una detención. Cada voz tiene sus grabaciones (herramientas/voces). */
const GRITOS = {
  agente: {
    alto: ['¡Alto, policía! ¡Quieto ahí!', '¡No te muevas! ¡Ni un paso más!', '¡Las manos donde yo las vea!'],
    manos: ['¡Arriba las manos! ¡Despacio!', '¡Eso es, despacito!'], nuca: ['¡Las manos detrás de la cabeza!'], rodilla: ['¡Al suelo, de rodillas!', '¡Una rodilla, y luego la otra!'],
    preso: ['Quedas detenido. No hagas tonterías.'], huye: ['¡Que se escapa! ¡Se escapa!', '¡Eh! ¡Vuelve aquí!'], cubre: ['¡Cúbreme, me muevo!', '¡A cubierto, a cubierto!'], herido: ['¡Me han dado! ¡Refuerzos!'],
  },
  agenta: {
    alto: ['¡Policía! ¡Quieto y sin moverte!', '¡Alto o disparo!', '¡Suelta el arma ahora mismo!'],
    manos: ['¡Manos arriba, que yo las vea!', '¡Muy despacio, sin sustos!'], nuca: ['¡Manos a la nuca, venga!'], rodilla: ['¡De rodillas, he dicho!', '¡Clava la rodilla en el suelo!'],
    preso: ['Ya está. Tienes derecho a estar callado, y te lo recomiendo.'], huye: ['¡Que sale corriendo!', '¡Para! ¡Que pares te digo!'], cubre: ['¡Voy por la derecha, cúbreme!', '¡Agáchate, agáchate!'], herido: ['¡Agente herido! ¡Necesito ayuda!'],
  },
  maton: { cubre: ['¡Cúbreme, que recargo!', '¡Detrás del coche, corre!', '¡No le dejes respirar!', '¡Rodéalo por el otro lado!'], herido: ['¡Me ha dado! ¡Será posible!', '¡Que me ha dado, tío!'] },
};

export { GRITOS };
