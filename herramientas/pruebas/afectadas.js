/* Qué pruebas tocan a lo que se ha cambiado.   probar.js --cambios [--desde=<commit>]
   Cada regla: ruta → pruebas. Un archivo del juego sin regla (o de la base: núcleo, motor, bucle…) las pasa todas. */
'use strict';
const { execFileSync } = require('child_process'), path = require('path');
const MUNDO = ['huella', 'monumentos', 'oclusion', 'escala', 'relieve', 'publicado'];
const VEH = ['conducir', 'coches', 'vehiculos', 'choques', 'policia', 'dinamica', 'semaforos', 'deslumbre', 'presencia', 'foco', 'fichas'];
const GENTE = ['habitantes', 'gente', 'vecinos', 'presencia', 'dinamica', 'escala', 'vidas', 'controles'];
const HISTORIA = ['historia1', 'historia2', 'sigilo', 'disfraz', 'vidas', 'navegador', 'vecinos'];
const REGLAS = [
  [/^(docs|herramientas\/(revision|datos|analisis))\/|^revision\/|\.md$|^\.gitignore$/, []],
  [/^herramientas\/pruebas\/casos\/(\w+)\.js$/, m => [{ historia: 'historia1', foco_heli: 'foco', vecinos_locales: 'vecinos', calle: 'controles', semaforos: 'semaforos', presencia: 'presencia', vidas: 'vidas' }[m[1]] || m[1], ...(m[1] === 'calle' ? ['gente', 'choques', 'policia'] : []), ...(m[1] === 'historia' ? ['historia2', 'sigilo', 'disfraz'] : [])]],
  [/^src\/vehiculos\//, VEH], [/^src\/personajes\//, GENTE], [/^src\/(historia\/|juego\/encargos)/, HISTORIA],
  [/^src\/online\//, ['online']], [/^src\/interfaz\/|^styles|\.css$|^index\.html$/, ['controles', 'camara', 'navegador', 'publicado', 'online']],
  [/^src\/(mundo|juego|contenido)\/banco/, ['banco', 'sigilo', 'disfraz', 'historia2']], [/^src\/(mundo|juego|contenido)\/conserva/, ['conservatorio']],
  [/^src\/juego\/metro/, ['metro', 'vecinos']], [/^src\/(mundo\/latina|contenido\/barrio_latina)/, ['latina', 'huella', 'semaforos_latina']],
  [/^src\/mundo\/semaforos/, ['semaforos', 'presencia', 'huella']], [/^src\/mundo\/(retiro|arboleda|jardin|aire)|^src\/juego\/(parque|barcas|cisnes|fauna|musicos|quioscos|ocio)/, ['retiro', 'huella', 'oclusion', 'relieve']],
  [/^src\/juego\/(foco_heli)/, ['foco']], [/^src\/juego\/(luces_calle)/, ['foco', 'deslumbre', 'conducir']], [/^src\/juego\/(camara)/, ['camara', 'banco']],
  [/^src\/mundo\//, MUNDO],
];
const git = (...a) => execFileSync('git', a, { cwd: path.resolve(__dirname, '../..'), encoding: 'utf8' }).split('\n').filter(Boolean);
function afectadas(desde = 'HEAD') {
  const archivos = [...git('diff', '--name-only', desde), ...git('ls-files', '--others', '--exclude-standard')], res = new Set();
  for (const f of archivos) {
    // el índice solo cambia de sello cuando cambia algún archivo, que ya cuenta por sí mismo
    if (f === 'index.html' && archivos.some(x => x.startsWith('src/'))) continue;
    const r = REGLAS.find(([re]) => re.test(f)); if (!r) return { todas: f };
    for (const p of typeof r[1] === 'function' ? r[1](f.match(r[0])) : r[1]) res.add(p);
  }
  return [...res];
}
module.exports = { afectadas };
