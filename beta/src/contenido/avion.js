/* Lo que se dice a bordo del reactor y por la radio de la torre. */
const TORRE = {
  quieto: 'Torre a la puerta. No tiene permiso para moverse. Pare los motores.',
  vuelve: 'Aeronave sin autorización, vuelva a la pista ahora mismo.',
  cazas: 'Dos cazas van a su encuentro. Siga sus indicaciones y aterrice.',
  aviso: 'Último aviso. Aterrice o abrirán fuego.',
  fuego: 'Tienen permiso para disparar. Usted lo ha querido.',
  gracias: 'Pasaje a salvo. Ahora hablemos de usted.',
};
const FRASES_AV = {
  hola: ['Bienvenido a bordo. El suyo es el que quede libre.', 'Buenas. El equipaje, donde quepa.', '¿Me enseña la tarjeta? Bueno, déjelo, pase.'],
  tripulacion: ['La cabina de mando está cerrada, por si lo iba a preguntar.', 'Hay café. No le digo que esté bueno.', 'Vamos con retraso, como Dios manda.'],
  pasaje: ['Ese maletero es mío. Lo reservé con la mirada.', '¿Usted también lleva el asiento del medio en el alma?', 'He pagado extra por las rodillas.', 'Despiérteme cuando aplaudan.', 'Mi cuñado dice que lo peor es despegar.', 'Voy a ver a mi hermana. Ella no lo sabe.'],
  panico: ['¡Ay, madre, que nos llevan!', '¡Que alguien haga algo! ¡Yo no!', '¡Yo solo quería ir a Tenerife!', '¡Agáchate, Manolo!', '¡Quiero la hoja de reclamaciones!'],
  piloto: ['Tranquilidad. Las manos, donde las ve.', 'Todo suyo. El verde es bueno, el rojo no.'],
  pasaje_aire: ['¿Esto es normal? Que alguien me diga que es normal.', '¿Y el carrito de las bebidas?', 'Señores, este no es el piloto de antes.', 'Pues por aquí no se va a Tenerife.'],
  gira: ['¡Que se me ha caído encima el maletero!', '¡Endereza, animal!'], baja: ['¡Que bajamos! ¡Que bajamos mucho!', '¡Estoy viendo a una señora tender la ropa!'],
};

export { FRASES_AV, TORRE };
