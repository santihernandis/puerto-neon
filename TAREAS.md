# Tareas

Una por ronda: programar, probar, publicar en la beta, preparar su revisión y anotarla aquí. El juego principal no cambia hasta que la persona dueña del proyecto apruebe la beta.

## En orden

1. **El Retiro**: versión reducida con todo, y que sea una preciosidad. Modelos y texturas propios. Buen equilibrio entre realismo y fluidez. Una parte por ronda:
   - [x] Estanque: agua hundida con reflejos, columnata de las gatas, escalinata, embarcadero, barcas con gente remando
   - [x] Árboles, paseos y praderas: seis especies con hojas, alamedas, setos, rosaleda, parterre y hierba
   - [x] Palacio de cristal, con su laguna, cipreses en el agua, cisnes y surtidor
   - [x] Animales: patos con crías, ardillas, gorriones, palomas, pavos reales y perros con su dueño
   - [x] Verja con once puertas, dos fuentes, bancos, farolas del parque, quioscos y templete
   - [x] Gente del parque y cosas que hacer: barca de alquiler, banda con música propia, corredores, merienda y bancos para sentarse
   - [x] Luz y sonido: rayos entre las copas, rachas de viento, hojas que caen, luciérnagas, pájaros, agua, brisa y grillos
   - [x] Repaso de fluidez en las cuatro calidades: cielo al final, piedra en trozos, reflejo sin lo que no se ve y sombras alternas a pie
2. **Monumentos**: rehacer el modelado de todos con el mismo espíritu. Versiones propias y reducidas, sin copiar rótulos ni marcas. Una parte por ronda, empezando por los más visibles:
   - [x] Plaza de la Cibeles: la fuente y el palacio (diseños propios)
   - [x] Puerta de Alcalá y su glorieta (diseño propio, con nido de cigüeñas)
   - [x] Sol y Gran Vía: edificio del reloj, estatua ecuestre y torres de la Gran Vía
   - [x] Palacio Real y catedral de la Almudena
   - [x] Plaza Mayor y mercado de San Miguel
   - [x] Museo del Prado y estación de Atocha
   - [x] Templo de Debod, plaza de España y teatro
   - [x] San Francisco, banco, plaza de toros y Cuatro Torres
   - [x] Neptuno, Colón y Puerta de Toledo
   - [x] Repaso de fluidez de los monumentos (Cibeles cuesta aún un 18 % más en mínima; el mercado, entre un 13 y un 20 %; la estación, entre un 17 y un 21 %; San Francisco, entre un 11 y un 35 %; el ruedo, entre un 8 y un 15 %; la Puerta de Toledo, entre un 10 y un 18 %; el palacio, un 24 % en alta; medir siempre comprobando que la cámara mira al monumento) en las cuatro calidades

## Lo siguiente

- [ ] **Todos los coches nuevos** (`docs/COCHES.md`). Hechos doce: `sedan`, `nube`, `trasiego`, `castizo`, `poli`, `taxi`, `furgo`, `berrueco`, `linde`, `morlaco`, `mula` y `recadera` (los cuatro últimos, sin publicar). De Claude Code quedan `blindado` y `furia`; el candidato de `furia` se parece demasiado a un coche real de rally y hay que buscar otro. Los otros trece los lleva Antigravity.
- [ ] **El Prado, rehecho por Claude Code** cuando acaben los coches, con agentes de Sonnet para cada parte. Máximo realismo y detalle, al nivel del Banco de España o mejor, y con sorpresas propias. Fallos vistos en la versión actual: bancos y muebles casi negros y sin detalle, *Saturno* azulado, *Perro* demasiado claro, tríptico cerrado y oscuro, sótano pobre.
- [ ] **Capítulo nuevo de misiones en el Prado.** Historia, personajes y escenas propios.
  - Nos contrata alguien del Gobierno para destruir una información guardada en la cámara acorazada.
  - Primer golpe: se llega hasta la puerta de la cámara y falla la logística de nuestro hacker. Hay que irse.
  - Segundo golpe: se compra un sótano cercano al museo, se baja una excavadora y se taladra directamente la cámara.
  - Por confirmar con la persona dueña: si la cámara es la del museo (lo que se entiende por el sótano de al lado) o la del Banco de España.
- [ ] Si le gusta a la persona dueña, explicarle a Antigravity paso a paso las correcciones y cómo va el capítulo.

## Para decidir contigo

- Las webs de fotos (Wikimedia, esmadrid.com) están bloqueadas en el entorno de trabajo; se trabaja con descripciones. Se pueden permitir en los ajustes de red.
- Cuándo pasa la beta a ser el juego principal.

## Hecho

- **Reestructuración completa** (pasos 0 a 6 de `docs/ARQUITECTURA.md`): fichas de contenido, módulos y guía `docs/ANADIR.md`.
- Red de seguridad y carpetas por capas.
- `game.js` dividido en piezas; estado y utilidades en `src/nucleo`.
- Cada variable compartida la cambia solo su dueño; bus de eventos.
- Archivos en su capa y órdenes hacia arriba por eventos: ninguna capa depende ya de una superior.

## Habitantes (pedido el 25 de diciembre)
- [x] Repaso de fallos de la gente de la calle
- [x] Comportamiento con motivo visible, reacción proporcional, rasgos propios y memoria breve, sin estorbar al jugador

## Edificios de Madrid (pedido el 25 de diciembre)
- [x] La Latina con planta y alturas de OpenStreetMap (72 edificios; plantas reales en 44, estimadas en 28)
- [ ] Afinar cada fachada con fotos de referencia: el Catastro deniega el acceso al servidor de trabajo (403), hacen falta fotos aportadas por el usuario
- [ ] (Antigravity) Comercios que se abren, con interiores generados
- [ ] Más barrios

- **Dinámica de cuerpos** (hecha): `src/vehiculos/dinamica.js` (inercia de giro, derrape, balanceo, dos ruedas y vuelco; las cifras de cada vehículo están en `APOYO`) y `src/personajes/cuerpo.js` (peso, golpes, agarre y desenfundado; las armas, en `AGARRE`). La vigila `casos/dinamica.js`. La prueba `huella` ya no exige que la simulación sea idéntica a la antigua, solo que sea sana.
- **Tirones al conducir** (hecho): en `bucle.js` la posición del jugador se copia del coche después de `moveCar`, no antes; así la cámara no va un fotograma por detrás.
- **Relieve de Madrid** (hecho): cotas reales en `src/contenido/relieve.js`, terreno en `src/mundo/relieve.js`, costa en `src/mundo/costa.js` y alturas al dibujar en `src/motor/relieve.js`. La lógica sigue siendo llana: la «y» de cada cosa se mide desde el suelo que pisa.
- **Suelos** (hecho): calzada hundida, bordillos, vados, pavimentos por barrio, asfalto con desgaste y socavones con hueco. Hecho sin fotos de referencia: madrid.es deniega el acceso, Mapillary pide clave y las demás fuentes fallaron.
- **Fluidez** (hecho): no se dibuja lo tapado por edificios, suelo de media sin reflejos y sombras alternas a pie en media.
- **La Latina más ligera** (hecho): casas pegadas tratadas como bloque al ocultar, materiales mates sin reflejos en media, terreno y mobiliario mejor agrupados.
- **Banco de la Villa por dentro** (hecho): 19 salas en dos plantas con sótano, cinco controles, sospecha, alarma, vigilantes, láseres y montacargas. La ficha es `src/contenido/banco.js` (salas, puertas, cámaras, rutinas y botín); el plano, la obra, los muebles y la lógica, `src/juego/banco*.js`. En todos los locales la cámara es libre y los mandos van hacia donde mira.
- **Luz de interiores** (hecho): cada local declara sus `focos` (lámparas, ventanas, pantallas, sirenas) y `src/motor/luz_sala.js` calcula al entrar un mapa con la luz que llega de cada uno, tapada por paredes y muebles. El sol no alumbra dentro salvo por la claraboya del banco. El metro conserva su luz anterior.
- **20 coches nuevos** (hecho): fichas en `src/contenido/coches.js`, carrocerías curvas generadas por `src/vehiculos/carroceria.js` y llantas en `src/vehiculos/ruedas.js`. Diseños y marcas inventados. Los de siempre usan el mismo taller.
- **La ciudad a escala** (hecho): plano 1,5 veces mayor (a lo largo y a lo ancho) con el Retiro como punto fijo (`src/nucleo/plano.js`), personas de estatura real, torres de unos 200 a 245 m, sección propia por calle (`TIPOS` en `src/mundo/madrid.js`), sentidos únicos, plazas de aparcamiento con coches (`src/vehiculos/aparcados.js`) y transeúntes ligeros (`src/personajes/transeuntes.js`).
- **Foco del helicóptero** (hecho): luz con dirección, borde blando, sombra de quien está dentro y corte en los edificios (`src/juego/foco_heli.js`).
- **Vídeo** (hecho): `herramientas/video/` graba planos del juego con el reloj controlado (`guion.js`, `grabar.js`), les pone sonido (`sonido.js`) y los une (`montar.sh`).
- **Conducción** (hecho): tráfico lejano instanciado (`lejanos.js`), choques con cajas orientadas (`cajas.js`), conductores que reaccionan (`conductores.js`), puertas recortadas de la chapa (`puertas.js`), subir y bajar paso a paso (`src/juego/subir.js`), caída sin muerte (`src/personajes/caida.js`), luces ancladas a la lámpara real, batería y motos con peso.

## En cola
- [x] **Real Conservatorio Superior de Música de Madrid**, en la calle Doctor Mata 2, junto al Museo Reina Sofía. Primera planta: aula 102, clase de trombón, en la esquina más al oeste del edificio. Tercera planta: sala Tomás Luis de Victoria, donde ensaya la Orquesta Sinfónica. Nada más dentro.
- [x] **Semáforos.** 27 cruces con verde, ámbar y rojo por turnos; nadie entra si la calle de salida está llena; cada conductor gira según su carril. Pendiente si se pide: que los peatones esperen su luz y que la policía multe por saltarse un rojo.
- [x] **Peatones.** Semáforo propio con turno para cruzar, por el paso de cebra; nadie aparece ni desaparece a la vista (`presencia.js`). La policía no reacciona a los rojos, por decisión de quien encarga el juego.
- [x] **Menos coches y deslumbre sutil.** Tráfico a la mitad (`trafico()`, menos de noche); los faros lejanos ya no brillan a tope; el bache destella poco (`deslumbre.js`).
- [x] **Plaza Mayor.** Las paredes de los dos pasos estaban del revés y no se veían por dentro.

## Noche del 25 de diciembre
- [x] **Pruebas más rápidas.** La tanda entera baja de 445 a 385 s (dibujan de tarde en tarde y las largas van primero). `npm run probar -- --cambios` pasa solo las que tocan a lo cambiado (`herramientas/pruebas/afectadas.js`).
- [x] Conos de luz de los coches (rectos, sin doblarse al cruzarse, sombra limpia sobre otros coches).
- [x] Las llantas delanteras giran con el volante.
- [x] Sacar al conductor: agarrarlo, cabezazo contra el claxon y fuera.
- [x] Bajar del coche en marcha: caída, arrastre y daño.
- [x] Equilibrio: chocar corriendo da traspié o caída (nadie salta a un lado); caída sin control y paracaídas de ala que se abre a mano.
- [x] Tres helicópteros (ligero, de ataque y de carga) y el Aeropuerto de Villaviento: pista, torre, pasarelas, terminal transitable y reactores que se pilotan.
- [x] Retiro rehecho: más cosas, secretos, cascadas y agua de lago.
- [x] **Retiro, correcciones.** Fuera los árboles sencillos (los ponía `anilloVerde`) y laberinto sin copas encima, con setos de hojas.
- [x] **Robo de coches creíble.** Coreografía de verdad entre los dos cuerpos: manos que agarran donde deben, pies plantados, peso, arrastre y caída.
- [x] **Sentarse y hombros.** Entrada y bajada del coche rehechas, el hombro se mueve con el brazo y tiene límites humanos (`coreografia.js`, `persona.js`).
- [x] **Haces de los faros.** Cada haz se suma a los demás y la sombra sale de un barrido por coche (`haces.js`); prueba `faros`.
- [x] **Memoria.** Mallas fijas compactadas al final de la carga (`compacta.js`) y lotes sin copias de paso (`gfx.js`): en alta quedan vivos 364 MB en vez de 535, y el máximo de la carga baja de 1.053 a 688. Prueba `memoria`. Si hiciera falta más: soltar las copias de lo ya subido a la gráfica y los lienzos de las texturas.
- [x] **Brazos al subir al coche.** Los vehículos sin puerta modelada usan también `robo.js` (guiones `monta` y `desmonta`), subir a una moto vacía ya no da error y los codos caen hacia atrás.
- [x] **Gente más realista.** Cuerpo de una sola malla cosida al esqueleto (`figura.js`), prendas con caída (`vestuario.js`), pelo largo y coletas con inercia, andar de talón y puntera, detalle máximo solo de cerca.
- [x] **Descargar lo que no se ve.** Vehículos, personas y objetos sueltos que lleven 10 s sin verse se quitan del todo (caso: helicóptero robado que seguía en la calle 10 min después de morir y empezar misión). Excepciones: lo que usa la misión en curso, el último vehículo del jugador un rato y el garaje.
- [x] **Combate con cobertura.** Quien dispara busca esquinas y coches, se agacha, asoma para tirar, cambia de sitio y se retira; nadie avanza en línea recta como un zombi.
- [x] **Detención por pasos.** Solo se acerca la policía, a distancia prudente y apuntando con las dos manos (rodillas flexionadas, hombros encogidos), dando el alto a voces. El jugador sube las manos poco a poco, las lleva a la nuca, clava una rodilla y luego la otra; solo entonces está detenido y vienen a esposarle. Antes de eso puede escapar.
- [x] **Registrar a los caídos armados.** El jugador se agacha, toca el cuerpo y saca munición, algo de dinero o un arma. La policía siempre suelta una pistola con pocas balas.
- [x] **Los tejados son suelo.** Se sube a cualquier edificio trepando por la fachada o volando, sin ascensores. Arriba se anda, se conduce y se aterriza con helicóptero, avión o coche. Los monumentos usan su forma real (`herramientas/datos/cimas.js`).
- [x] **Salto creíble.** Con referencia de cómo salta la gente: flexión previa, impulso de brazos, piernas recogidas, aterrizaje que amortigua; distinto parado y corriendo.
- [x] **Movimiento con peso.** El jugador no gira al instante: velocidad de giro limitada según lo rápido que va, arranque, frenada e inclinación en las curvas. Sin que los controles se sientan torpes.
- [x] **Moto a alta velocidad.** Ahora gira demasiado poco cuando va rápido: más giro, tumbando.
- [x] **Aeropuerto grande (varias rondas).** Terminal propia en el espíritu de la T4 (cubierta ondulada, pilares inclinados de color, luz cenital), diseño y compañías inventados.
  - [x] Edificio de varias plantas con escaleras mecánicas y ascensor; parada de metro propia.
  - [x] Vida: cola en facturación, control, familias despidiéndose, retrasos, carritos, tiendas, megafonía con voz.
  - [x] Finger transitable e interior del avión (cabina de pasajeros y de mando); pasar a pilotarlo, también con pasajeros a bordo, con sus reacciones y la respuesta policial.
  - [x] Todos los aviones de la plataforma, pilotables.
  - [x] Arco de misiones con motivo que acaba estrellando un avión contra una de las cuatro torres, como lo pide la persona dueña: la torre es la sede de la organización villana (inventada) y en el avión viaja su cúpula. Las misiones previas presentan a unos y otros. El jugador salta en paracaídas antes del choque. La torre queda dañada y luego en obras (andamios, grúas) y se guarda en la partida.
- [x] **Vera, con el pelo largo.** Mantiene su color y su estilo; melena con movimiento en la calle y en las escenas.
- [x] **Voces grabadas.** 342 frases y 24 voces inventadas para historia, calle, radio y metro, con labios a la par.
- [x] **Vigilante del banco.** Desde la ronda del combate, el que sube del sótano a veces se queda cubierto a unos 16 m en vez de acercarse; la prueba «banco» falla más o menos la mitad de las veces.

## Banco de España por dentro 
- [x] Cimientos: plano de 33 salas (`src/contenido/banco.js`), una zona por archivo en `src/juego/banco/`, juego de piezas (`kit.js`) y dibujo solo de las salas que se ven. Se llega andando a 32 salas; la obra está vacía, sin muebles.
- [x] Salas amuebladas, sigilo, cámara del oro y taladro, misiones 18 y 19.
- [x] Plano en `docs/BANCO.md`, nombre nuevo, misiones 9 y 10 y prueba `banco`.
- [x] Recoger el botín con animación (`camara_recoge.js`), bolsa que se abre, diez lingotes, bolsa de la pareja y golpe de millones.
- [ ] Exterior del banco: lo verá la persona dueña más adelante.
- Herramientas: `herramientas/banco/foto.js` (fotos) y `rutas.js` (se llega a todas las salas).
- [x] **Tres casas** (`docs/CASAS.md`): cuarto de la Ronda, segundo en La Latina (800.000 €) y ático de Sol (6 millones). Se amuebla con `pieza()` en `src/juego/casas/`; fotos con `herramientas/casas/foto.js`; prueba `casas`.
- [x] **Mapa.** Isla entera, símbolos con nombre, lista que hace de leyenda, zoom y GPS (`src/interfaz/mapa.js`; símbolos en `src/contenido/plano.js`; prueba `mapa`).
- [x] **Pruebas más cómodas.** «Añadir 100.000 €» en el navegador y el menú de pruebas; «Ir ya» en el mapa.
- [x] **Ático de Sol.** Solo se dibuja lo que se ve (`miraHuecos` en `src/juego/casas/vista.js`), barandilla que se trepa y volumen exterior donde aterrizar (`atico_fuera.js`).
- [x] **Puerta del Sol peatonal** (`src/mundo/sol_plaza.js`): el tráfico pasa por Sevilla e Hileras.
- [x] **Ático, más fluido.** Fondo al 70 % y una de cada tres imágenes, calles de los lados, paso corto en casa y llegada por el aire sin pantalla negra.
- [ ] Recortes del ático por decidir: preparar materiales al entrar, juntar objetos pequeños, ciudad lejana simplificada.
- [x] **Gente nueva.** 60 cuerpos y 107 animaciones grabadas (Rocketbox, MIT); conversor en `herramientas/gente/`, juego en `src/personajes/gente.js`.
- [x] **Comprar casas desde el menú de pruebas.**
- [ ] **Protagonistas con cuerpo grabado.** Nico, Vera, vecinos y escenas de cine; ropa de la tienda; militares; más caras de policía.
- [ ] **Coches hechos por personas.** El sedán ya está, entero y con interior al abrir la puerta. Gesto y ritmo de subir y robar aprobados. Queda cambiar los demás con la misma serie (compacto, ranchera, furgoneta, camión, pickup). Antes decía: Interior de coche, primero uno. Buscar interiores con licencia libre que cuadren con nuestros coches; si hace falta, cambiar el coche entero. Enseñarlo antes de pasar a los demás. Solo se carga al abrir la puerta.
- [ ] **Rodillas en las caídas.** Al caer y levantarse, las rodillas se tuercen de lado casi 30 grados: `poseRag` (`src/personajes/ragdoll.js`) no limita la bisagra. Lo encontró la prueba de Antigravity.
- [ ] **Articulaciones posibles (regla general).** Codo y rodilla nunca doblan más de 170 grados ni al revés; tobillos y muñecas, dentro de lo humano. Vale para todas las animaciones y lleva su prueba.
- [x] **Abrir la puerta del coche.** La mano va al tirador solo cuando el cuerpo ya está delante, no antes ni de lejos. Al meter las piernas, rodillas y tobillos sin dobleces imposibles. Después del interior.
