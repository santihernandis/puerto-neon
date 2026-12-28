# Lo que guarda el Prado: guion y piezas

## Misiones
**20 · La mujer del banco de Las Meninas.** La Chata avisa de que alguien pregunta por vosotros. Inés Quiroga espera sentada en la sala de Las Meninas. Encargo: bajo el museo hay un archivo de escuchas y quiere que arda. Reconocimiento en tres sitios de la planta noble: la escalera de la rotonda, la trampilla del taller y el montacargas del almacén.

**21 · Horario de invierno.** De noche, por dentro. Tarjeta de las oficinas, código de la caja de Dirección, purga del gas, láseres y esclusa. Tito Wifi abre la puerta redonda a distancia: pernos, volante, la hoja empieza a girar… y se cierra. Había puesto el apagado con la hora de invierno y el museo va con la de verano. Alarma, luces fuera y salida por donde se pueda. Vera no le habla a Tito en dos días.

**22 · La carbonería.** Se compra el sótano de una carbonería cerrada, pared con pared con el museo. La excavadora de obra se trae en tres viajes (brazo, cuerpo y orugas) y se monta abajo.

**23 · Por abajo.** Se perfora desde la carbonería. Tres capas: tierra, ladrillo de 1924 y hormigón de la bóveda. Si se aprieta demasiado, el sismógrafo despierta al cuartel; si se afloja, no avanza. El suelo de la Bóveda Cero revienta y se sube. En el archivo está la carpeta de Inés. Se elige:
- **Quemarlo todo**: el horno del archivo. Paga entera de Inés y su silencio.
- **Guardar su página**: arde lo demás. Paga menor, pero Inés os debe una.
- **Que se oiga**: las cintas salen por Radio Puerto. Sin paga de Inés, mucha fama y policía.
Se escapa por el andén fantasma.

## La carbonería (zona E, archivos `src/juego/carboneria/*.js`)
Funciones que usan las misiones, con estos nombres:
- `CARBO`: el interior, registrado como los demás en `interiors.carboneria`, con `alEntrar`, `paso`, `piso`, `tapa`, `contexto`, `camara` y `mini`.
- `ponCarbo(fase)`: 0 abandonada, 1 comprada y despejada, 2 excavadora en piezas, 3 excavadora montada, 4 túnel abierto.
- `CARBO.traidas`: cuántas piezas hay (0 a 3), para la fase 2.
- `subeExcavadora()` / `bajaExcavadora()`: Nico se sienta y suelta los mandos.
- `cavaCarbo(dt, fuerza)`: fuerza de 0 a 1; devuelve `{ avance, capa, temblor }` (avance 0 a 1, temblor 0 a 100). Se ve: fresa girando, brazo que empuja, tierra que cae, polvo, túnel que crece, puntales, luces que tiemblan.
- `reiniciaCarbo()`: vuelve al principio del túnel si se repite la misión.
