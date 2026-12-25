'use strict';
module.exports = { ...require('./2026-12-28-carpetas.js'), titulo: 'Reestructuración, paso 3: estado con dueño',
  resumen: ['El antes y el después tienen que ser iguales. Si ves alguna diferencia, es un fallo.', 'Había 19 variables compartidas que cualquier archivo podía cambiar. Ahora cada una solo la cambia su dueño.', 'Hay un sistema de avisos para que las partes básicas no dependan de las de arriba.'] };
