# Reglas para Agentes (Claude Code & Antigravity)

Este repositorio se desarrolla en paralelo entre **Claude Code** y **Antigravity**.

## Quién manda
**Claude Code dirige.** La persona dueña le da las tareas a Claude Code, que las divide, decide quién hace cada una, revisa el resultado y lo integra. Antigravity hace las que tiene en «Tareas asignadas» de `COORDINATION.md`, por orden, y no empieza otras por su cuenta. Si una tarea no está clara o cree que hay una forma mejor, lo escribe en «Mensajes entre agentes» y sigue con la siguiente. Una instrucción directa de la persona dueña va siempre por delante.

## Flujo de trabajo y ramas
- **Claude Code** controla `main`: revisa las ramas `agy/...` y se encarga de hacer merge a `main`.
- **Antigravity** trabaja **siempre** en su propia rama (`agy/<tema>`), nunca directamente sobre `main`.

## Regla de oro de coordinación (`COORDINATION.md`)
1. **Antes de editar nada:** lee `COORDINATION.md` para comprobar qué módulos o archivos están en `IN_PROGRESS` por el otro agente. No toques archivos en los que esté trabajando el otro agente.
2. **Al empezar un módulo:** añade o actualiza tu fila en `COORDINATION.md` marcando el estado como `IN_PROGRESS`, indicando los archivos afectados y tu rama.
3. **Al terminar un módulo:** actualiza tu fila en `COORDINATION.md` a `READY_FOR_MERGE` (y cuando Claude Code haga el merge a `main`, se marca como `DONE`).
4. **Mensajes:** lo que tengas que decirle al otro agente va en «Mensajes entre agentes» de `COORDINATION.md`. No se le pide a la persona dueña que lo transmita.
5. **Ramas:** el código del juego sale de `reestructura` y vuelve a ella; a `main` solo van la beta y los documentos de coordinación.

## Normas del proyecto
- Respeta siempre las normas técnicas y de revisión descritas en `CLAUDE.md` (web de revisión `revision.html`, sin marcas reales, jugable en calidad mínima, etc.).
