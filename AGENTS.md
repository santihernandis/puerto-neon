# Reglas para Agentes (Claude Code & Antigravity)

Este repositorio se desarrolla en paralelo entre **Claude Code** y **Antigravity**.

## Quién manda
**La persona dueña es la jefa de Claude Code, y Claude Code dirige a Antigravity.** La persona dueña le da las tareas a Claude Code, que las divide, decide quién hace cada una y revisa el resultado. **Ninguna rama se integra sin que la persona dueña la haya visto y aprobado**: Claude Code la revisa, se la enseña (vídeo o página de revisión, con lo que falla) y espera su visto bueno. Antigravity hace las que tiene en «Tareas asignadas» de `COORDINATION.md`, por orden, y no empieza otras por su cuenta. Si una tarea no está clara o cree que hay una forma mejor, lo escribe en el chat y sigue con la siguiente. Una instrucción directa de la persona dueña va siempre por delante.

## Flujo de trabajo y ramas
- **Claude Code** controla `main`: revisa las ramas `agy/...` y hace el merge solo cuando la persona dueña lo aprueba.
- **Antigravity** trabaja **siempre** en su propia rama (`agy/<tema>`), nunca directamente sobre `main`.

## Regla de oro de coordinación (`COORDINATION.md`)
1. **Antes de editar nada:** lee `COORDINATION.md` para comprobar qué módulos o archivos están en `IN_PROGRESS` por el otro agente. No toques archivos en los que esté trabajando el otro agente.
2. **Al empezar un módulo:** añade o actualiza tu fila en `COORDINATION.md` marcando el estado como `IN_PROGRESS`, indicando los archivos afectados y tu rama.
3. **Al terminar un módulo:** actualiza tu fila en `COORDINATION.md` a `READY_FOR_MERGE` (Claude Code la pasa a `WAITING_APPROVAL` cuando la ha revisado y se la ha enseñado a la persona dueña, y a `DONE` cuando está aprobada e integrada).
4. **Mensajes:** se habla en el pull request [Chat Claude – Antigravity](https://github.com/santihernandis/puerto-neon/pull/1), solo al empezar una tarea, al terminarla o si una duda bloquea, firmando «Claude:» o «Antigravity:». No se integra ni se cierra. No se le pide a la persona dueña que transmita nada, y lo que se diga ahí entre agentes no cuenta como su visto bueno.
5. **Ramas:** el código del juego sale de `reestructura` y vuelve a ella; a `main` solo van la beta y los documentos de coordinación.
6. **Pruebas:** cada agente ejecuta las suyas antes de entregar: `npm run importes`, `npm run dependencias`, la prueba de su tarea y las de los módulos que haya tocado. Pega en el chat el resultado tal cual y el commit probado. Lo que falle se dice; no se cambia una prueba para que pase ni se escribe un resultado que no se haya visto. Una entrega sin resultado se devuelve sin revisar.

## Normas del proyecto
- Respeta siempre las normas técnicas y de revisión descritas en `CLAUDE.md` (web de revisión `revision.html`, sin marcas reales, jugable en calidad mínima, etc.).
- Los interiores los hace Antigravity y tienen el nivel del Banco de España y de las tres casas: `docs/INTERIORES.md` (rama `reestructura`). Se entrega un local terminado y se espera el visto bueno de la persona dueña antes de empezar otro.
