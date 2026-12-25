/* Habitantes: oficios, motivos, gravedad de los sucesos y frases. Añadir un oficio es añadir una ficha.
   oficio: nombre [él, ella], di (lo que cuenta de sí), veces (cuánto abunda), horas en que sale,
   motivos (peso de cada uno), rasgos (cuánto se aparta de la media), ropa y qué lleva en la mano */
const TELAS = ['#a8545c', '#6f9bb0', '#d6cba6', '#74967a', '#85759f', '#b97342', '#e6e2d8', '#3f5687', '#2e323a', '#2e6f78', '#8c3f35', '#c9a13f'], BAJOS = ['#2c2d31', '#2b3f5c', '#5c5a4a', '#b8b0a0', '#4a3b33'];
const HABITANTES = {
  vecino: { nombre: ['vecino', 'vecina'], di: 'De aquí de toda la vida. Bueno, de aquella calle.', veces: 5, motivos: { costumbre: 3, hambre: 2, aburrimiento: 2, prisa: 2 } },
  turista: { nombre: ['turista', 'turista'], di: 'Llevo una hora buscando el centro. ¿Es esto? ¿Todo?', veces: 3, horas: [9, 23], motivos: { visita: 6, hambre: 2 }, rasgos: { curioso: .3, prisa: -.3 }, camisas: ['#e6e2d8', '#c9a13f', '#a8545c', '#6f9bb0'], bajos: ['#b8b0a0', '#5c5a4a'] },
  camarero: { nombre: ['camarero', 'camarera'], di: 'Doce mesas, dos manos y una terraza al sol. Haz cuentas.', veces: 1.5, horas: [10, 25], motivos: { descanso: 3, prisa: 2 }, rasgos: { valor: .05, prisa: .2 }, camisas: ['#f0eee6'], bajos: ['#16171a'] },
  repartidor: { nombre: ['repartidor', 'repartidora'], di: 'Tercero sin ascensor. Siempre es tercero sin ascensor.', veces: 2, horas: [8, 23], motivos: { reparto: 1 }, rasgos: { prisa: .5, curioso: -.2 }, camisas: ['#d98a2e'], bajos: ['#2c2d31'], lleva: 'caja' },
  opositor: { nombre: ['opositor', 'opositora'], di: 'Me sé la Constitución entera. Pregúntame lo que quieras. Bueno, no.', veces: 1, motivos: { prisa: 2, aburrimiento: 1, hambre: 1 }, rasgos: { valor: -.1 } },
  taxista: { nombre: ['taxista', 'taxista'], di: 'Por la M-30 se llegaba antes, cuando había M-30.', veces: 1, motivos: { hambre: 2, costumbre: 2 }, rasgos: { valor: .1, curioso: .1 } },
  jubilado: { nombre: ['jubilado', 'jubilada'], di: 'Esa obra la empezaron mal. La miro todos los días y te lo digo.', veces: 2, horas: [8, 21], motivos: { costumbre: 4, aburrimiento: 3 }, rasgos: { curioso: .35, prisa: -.45, civico: .2 }, camisas: ['#6b6f63', '#d6cba6', '#74967a'], bajos: ['#5c5a4a', '#4a3b33'] },
  musico: { nombre: ['músico', 'música'], di: 'Toco en tres grupos y vivo en un cuarto. En un cuarto de cuarto.', veces: 1, motivos: { costumbre: 2, hambre: 2, aburrimiento: 1 }, rasgos: { curioso: .1, civico: -.15 } },
  informatico: { nombre: ['informático', 'informática'], di: 'He dejado de contestar «¿lo has reiniciado?». Ahora solo miro.', veces: 1.5, motivos: { prisa: 3, hambre: 2 }, rasgos: { valor: -.1, prisa: .15 } },
  portero: { nombre: ['portero', 'portera'], di: 'Yo no cotilleo. Yo documento.', veces: 1, motivos: { descanso: 2, costumbre: 2 }, rasgos: { curioso: .45, civico: .35 }, camisas: ['#3f5687'], bajos: ['#23262e'] },
  estudiante: { nombre: ['estudiante', 'estudiante'], di: 'El examen era ayer, ¿verdad? Lo sabía.', veces: 2, motivos: { aburrimiento: 3, prisa: 2, hambre: 1 }, rasgos: { curioso: .25, civico: -.1 } },
  cocinero: { nombre: ['cocinero', 'cocinera'], di: 'La tortilla, con cebolla. Y no hay más que hablar.', veces: 1, horas: [9, 25], motivos: { descanso: 2, prisa: 2 }, camisas: ['#f0eee6'], bajos: ['#3a3f4a'] },
  policia: { nombre: ['agente', 'agente'], di: 'Todo en orden. Circule, por favor.', veces: .7, motivos: { ronda: 1 }, rasgos: { valor: 1, curioso: .3, civico: 1 }, camisas: ['#1c2f66'], bajos: ['#111111'], agente: true, uno: true },
};
/* Motivos: ritmo al andar (m/s), qué hace al parar y cuánto, cuántos tramos recorre entre paradas y frases que lo delatan */
const MOTIVOS = {
  prisa: { ritmo: [2.5, 3.1], para: ['reloj'], dura: [1.2, 2], tramos: [2, 4], destino: ['metro', 'trabajo'], dice: ['¡Que no llego!', 'Tarde. Otra vez tarde.', 'Perdón, perdón, que voy con prisa.'], cuenta: 'Perdona, que llego tarde.' },
  hambre: { ritmo: [1.8, 2.3], para: ['come'], dura: [9, 16], tramos: [1, 2], destino: ['comida'], luego: 'costumbre', dice: ['Qué bien huele a tortilla…', 'Me comía un buey.', 'Un bocadillo y soy persona.'], cuenta: 'Voy a comer algo, que me suenan las tripas.' },
  aburrimiento: { ritmo: [1.2, 1.5], para: ['movil', 'escaparate', 'apoyado'], dura: [8, 18], tramos: [1, 1], luego: 'costumbre', dice: ['Pues aquí estamos.', 'No hay nada nuevo en este móvil.', 'Anda, han cambiado el escaparate.'], cuenta: 'Haciendo tiempo. Se me da de maravilla.' },
  costumbre: { ritmo: [1.4, 1.7], para: ['escaparate', 'apoyado'], dura: [5, 10], tramos: [1, 3], charla: true, luego: 'aburrimiento', dice: ['Mi vuelta de todos los días.', 'Esta tienda antes era una mercería.'], cuenta: 'Dando mi vuelta. La doy todos los días.' },
  visita: { ritmo: [1.3, 1.6], para: ['foto', 'mapa'], dura: [6, 11], tramos: [1, 2], plaza: true, dice: ['¡Mira, mira eso!', 'Aquí dice que era por allí…', 'Una más y ya.'], cuenta: 'Haciendo fotos. Llevo cuatrocientas.' },
  reparto: { ritmo: [2.4, 2.9], para: ['entrega'], dura: [3.5, 5], tramos: [1, 2], dice: ['¡Paquete!', '¿Será este portal?', 'Otro sin ascensor.'], cuenta: 'Me quedan siete paquetes y una espalda.' },
  descanso: { ritmo: [1.6, 1.9], para: ['apoyado', 'movil'], dura: [14, 26], tramos: [1, 1], puerta: true, luego: 'prisa', dice: ['Cinco minutos. Solo cinco.', 'Qué mañanita llevamos.'], cuenta: 'Cinco minutos de descanso. Llevo nueve.' },
  ronda: { ritmo: [1.4, 1.5], para: ['vigila'], dura: [6, 10], tramos: [1, 2], dice: ['Circulen, por favor.', 'Buenas.'], cuenta: 'De ronda. Todo tranquilo, y que siga así.' },
};
/* Gravedad de 0 a 5 y a cuántos metros se nota. ruido: se oye aunque no se vea; oido: cuánto asusta sin verlo */
const SUCESOS = {
  claxon: { g: .6, r: 12, ruido: true }, empujon: { g: .7, r: 7 }, bronca: { g: 1.1, r: 11 }, choque: { g: 1.3, r: 24, ruido: true }, arma: { g: 1.2, r: 7 }, choqueFuerte: { g: 2, r: 32, ruido: true },
  pelea: { g: 2, r: 15 }, roboCoche: { g: 2, r: 18 }, robo: { g: 2.6, r: 16 }, atropello: { g: 3, r: 26 }, atraco: { g: 3, r: 25, ruido: true }, cuerpo: { g: 2.8, r: 12 }, disparo: { g: 4, r: 38, ruido: true, oido: .72 }, muerte: { g: 4.2, r: 26 }, explosion: { g: 5, r: 55, ruido: true, oido: .88 },
};
const DICHOS = {
  poco: ['Uy.', 'Qué ruido, por Dios.', 'Siempre igual en esta calle.'], choque: ['¡Vaya golpe!', '¿Hay heridos? ¿No? Pues a mirar.', 'Eso va a ser chapa y pintura.'], bronca: ['Ya están otra vez.', 'Que se van a pegar…', 'Eh, eh, tranquilidad.'], grave: ['¡Llamad a alguien!', 'Ay, que esto no me gusta nada.', 'Yo me voy de aquí.'],
  aparta: ['¡Eh, eh!', '¡Cuidado!', '¡Pasa, pasa!'], coche: ['¡Animal!', '¡Que es la acera!', '¡Loco!'], reconoce: ['Es… es quien atracó el otro día.', '¿No es esa la cara de las noticias?', 'Disimula. Disimula y anda.'], reconoceGrave: ['¡Es esa persona! ¡La de los tiros!', '¡Ay, que ha vuelto!'], corrillo: ['¿Y qué tal en casa?', 'Pues no te lo vas a creer.', 'Ya ves. Madrid.', 'Eso mismo le dije yo.', 'A ver si quedamos.'], ayuda: ['¿Estás bien? ¿Me oyes?', '¡Un médico, por favor!'], testigo: ['¿Emergencias? Ha pasado algo muy feo.', 'Sí, sí, lo he visto todo.'], agente: ['¡Alto! ¡Policía!', '¡Quieto todo el mundo!'], circulen: ['Circulen, aquí no hay nada que ver.', 'Tengamos la fiesta en paz.'],
};

export { BAJOS, DICHOS, HABITANTES, MOTIVOS, SUCESOS, TELAS };
