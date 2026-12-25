# Tareas

Una por ronda: programar, probar, publicar en la beta, preparar su revisión y anotarla aquí. El juego principal no cambia hasta que la persona dueña del proyecto apruebe la beta.

## En orden

1. **El Retiro**: versión reducida con todo, y que sea una preciosidad. Agua en movimiento, animales, árboles, edificios. Buscar fotos en internet como referencia de formas y proporciones; modelos y texturas propios. Buen equilibrio entre realismo y fluidez.
2. **Monumentos**: rehacer el modelado de todos con el mismo espíritu.

## Para decidir contigo

- Cuándo pasa la beta a ser el juego principal.

## Hecho

- **Reestructuración completa** (pasos 0 a 6 de `docs/ARQUITECTURA.md`): fichas de contenido, módulos y guía `docs/ANADIR.md`.
- Red de seguridad y carpetas por capas.
- `game.js` dividido en piezas; estado y utilidades en `src/nucleo`.
- Cada variable compartida la cambia solo su dueño; bus de eventos.
- Archivos en su capa y órdenes hacia arriba por eventos: ninguna capa depende ya de una superior.
