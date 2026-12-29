/* Todas las pruebas: npm run probar [-- nombre nombre…]   Solo las que tocan a lo cambiado: npm run probar -- --cambios [--desde=<commit>]   JUEGO=<carpeta> prueba otra versión.
   Cada caso debe terminar sin errores de JavaScript, contener todo lo de «pide» y nada de «veta».
   Cuántas van a la vez depende de los núcleos y la memoria (A_LA_VEZ=n lo fuerza); el resultado queda en salida/resultado.json, listo para --pruebas= de la revisión. */
'use strict';
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path'), { SALIDA } = require('./navegador');
const n = (re, t) => (t.match(re) || []).length;
const CASOS = [
  { id: 'huella', t: 'Fuera del Retiro y de los monumentos nuevos, igual que la referencia', a: ['huella'], veta: [/^FALLA/m] },
  { id: 'conducir', t: 'Conducción: tráfico sin choques ni apariciones, reacciones al golpe, puertas, forcejeo, caída, motos, faros y batería', a: ['conducir'], pide: [t => n(/^OK /gm, t) === 59], veta: [/^MAL/m] },
  { id: 'foco', t: 'Foco del helicóptero: sigue con retraso, alumbra, hace sombra, lo cortan los edificios y de día se apaga', a: ['foco_heli'], pide: [t => n(/^OK /gm, t) === 13], veta: [/^FALLA/m] },
  { id: 'mapa', t: 'Mapa: isla entera, símbolos con nombre, lista, zoom, GPS y botones dentro de la pantalla', a: ['mapa'], pide: [t => n(/^OK /gm, t) === 22], veta: [/^MAL/m, /^FALLA/m] },
  { id: 'casas', t: 'Las tres casas: compra, vistas de la calle, todo lo que se puede hacer y el salto desde el ático', a: ['casas'], pide: [t => n(/^OK /gm, t) === 33], veta: [/^MAL/m, /^FALLA/m] },
  { id: 'fichas', t: 'Fichas de contenido completas y piezas nuevas que aparecen solas', a: ['fichas'], pide: [t => n(/^OK /gm, t) === 12], veta: [/^MAL/m] },
  { id: 'publicado', t: 'Tal como se publica: portada, enlaces directos y móviles antiguos', a: ['publicado'], pide: [t => n(/^OK /gm, t) === 5], veta: [/^MAL/m] },
  { id: 'retiro', t: 'El Retiro: estanque, barcas, jardines, palacio de cristal, laguna, animales, mobiliario, gente, ocio y ambiente', a: ['retiro'], pide: [t => n(/^OK /gm, t) === 46], veta: [/^MAL/m] },
  { id: 'monumentos', t: 'Monumentos nuevos: geometría, choques, glorietas, arcos, reloj, palacio, plaza porticada, museo, estación, templo, plaza de la cometa, teatro, banco, basílica, ruedo, torres y tres glorietas', a: ['monumentos'], pide: [t => n(/^OK /gm, t) === 23], veta: [/^MAL/m] },
  { id: 'latina', t: 'La Latina con planta real: fachadas que paran, calzadas libres, cinco calles que se recorren a pie y gente fuera de las casas', a: ['latina'], pide: [t => n(/^OK /gm, t) === 9], veta: [/^MAL/m] },
  { id: 'relieve', t: 'Relieve de Madrid: cotas reales, cuestas, acantilados, playas, escaleras y caídas', a: ['relieve'], pide: [t => n(/^OK /gm, t) === 21], veta: [/^FALLA/m] },
  { id: 'oclusion', t: 'Lo que tapan los edificios no se dibuja y la imagen no cambia', a: ['oclusion'], pide: [t => n(/^OK /gm, t) === 6], veta: [/^FALLA/m] },
  { id: 'suelos', t: 'Suelos: calzada hundida, bordillos, vados, piezas por barrio y baches con hueco', a: ['suelos'], pide: [t => n(/^OK /gm, t) === 8], veta: [/^FALLA/m] },
  { id: 'dinamica', t: 'Dinámica de cuerpos: inercia, dos ruedas, vuelco, derrape, agarre de las armas y golpes', a: ['dinamica'], pide: [t => n(/^OK /gm, t) === 21], veta: [/^MAL/m] },
  { id: 'banco', t: 'El Banco de España por dentro: 34 salas, controles en orden, taladro, bolsa, conducto, pasadizo, sospecha y alarma; cámara libre y luz de cada foco en todos los locales', a: ['banco'], pide: [t => n(/^OK /gm, t) === 16], veta: [/^FALLA/m] },
  { id: 'conservatorio', t: 'El conservatorio: portal en la Calle del Doctor Mata, ascensor, aula 102 en la esquina oeste, sala Tomás Luis de Victoria, música y gestos a la vez', a: ['conservatorio'], pide: [t => n(/^OK /gm, t) === 19], veta: [/^FALLA/m] },
  { id: 'brazos_coche', t: 'Al subir a un coche o robarlo en una calle en cuesta, dibujando, los brazos no se levantan', a: ['brazos_coche'], pide: [t => n(/^OK /gm, t) === 2], veta: [/^MAL/m] },
  { id: 'panaderia', t: 'La Miga Eterna: entrar y salir andando, ir despacio, ver la calle, muebles que paran y memoria estable', a: ['panaderia'], pide: [t => n(/^OK /gm, t) === 14], veta: [/^MAL/m] },
  { id: 'prado_entradas', t: 'Las tres bajadas al sótano del Prado llevan a la tarjeta andando', a: ['prado_entradas'], pide: [t => n(/^OK /gm, t) === 4], veta: [/^MAL/m] },
  { id: 'museo', t: 'El Museo del Prado por dentro: Galería Central y Sala de Las Meninas, 10 s sin pausa por sala, acciones, modo noche, presupuesto y liberación de memoria', a: ['museo'], pide: [t => n(/^OK /gm, t) === 9], veta: [/^FALLA/m] },
  { id: 'carboneria', t: 'La carbonería: puerta cerrada hasta comprarla, las cinco fases, recorrido sin atravesar, el túnel entero, las dos sorpresas y el presupuesto', a: ['carboneria'], pide: [t => n(/^OK /gm, t) === 33], veta: [/^FALLA/m] },
  { id: 'camara', t: 'Cámara que sigue al caminar, mando del dedo y página que no se amplía', a: ['camara'], pide: [t => n(/^OK /gm, t) === 15], veta: [/^FALLA/m] },
  { id: 'historia1', t: 'Misiones 1 a 6', a: ['historia', 0, 5], pide: [t => n(/^OK /gm, t) === 6], veta: [/FALLA|NO ENTRA|sin mision/] },
  { id: 'historia2', t: 'Misiones 7 a 12, golpe a lo bruto', a: ['historia', 6, 11], pide: [t => n(/^OK /gm, t) === 6], veta: [/FALLA|NO ENTRA|sin mision/] },
  { id: 'historia3', t: 'Misiones 13 a 17: el Consorcio, el avión y la torre', a: ['historia', 12, 16], pide: [t => n(/^OK /gm, t) === 5], veta: [/FALLA|NO ENTRA|sin mision/] },
  { id: 'historia4', t: 'Misiones 18 y 19: las pruebas sin alarma y el Corazón de Neón', a: ['historia', 17, 18], pide: [t => n(/^OK /gm, t) === 2], veta: [/FALLA|NO ENTRA|sin mision/] },
  { id: 'historia5', t: 'Misiones 20 y 21: Inés y el primer golpe al Prado', a: ['historia', 19, 20], pide: [/^OK +20 · .*bajadas/m, /^OK +21 · .*puerta redonda/m], veta: [/FALLA|NO ENTRA|sin mision|sin acción/] },
  { id: 'historia6', t: 'Misiones 22 y 23: la carbonería y por abajo', a: ['historia', 21, 22], pide: [/^OK +22 · .*camioneta/m, /^OK +23 · .*excavadora/m, /perforado en [6-8]\d s/], veta: [/FALLA|NO ENTRA|sin mision|sin acción/] },
  { id: 'prado_finales', t: 'Los tres finales del Prado y los fallos: camioneta rota, plazo, sismógrafo y abandono', a: ['prado_finales'], pide: [t => n(/^OK /gm, t) === 11], veta: [/^FALLA/m] },
  { id: 'sigilo', t: 'Golpe con sigilo', a: ['historia', 8, 9, 'sigilo'], pide: [/controles:.*tarjeta.*código.*código/, /alarma false/, t => n(/^OK /gm, t) === 2], veta: [/FALLA|NO ENTRA/] },
  { id: 'disfraz', t: 'Golpe con disfraz, jugando con Vera', a: ['historia', 8, 9, 'disfraz', 'wifi', 'bruno', 1], pide: [/controles:.*tarjeta.*vigilante.*Remedios/, /alarma false/, t => n(/^OK /gm, t) === 2], veta: [/FALLA|NO ENTRA/] },
  { id: 'vecinos', t: 'Vecinos, metro rápido, trenes, locales y atracos', a: ['vecinos_locales'], pide: [t => n(/ENCARGO SUPERADO|-> [123] /g, t) >= 12, /arena victorias [1-9]/, /heroe [01]/], veta: [/^contexto|sin encargo|^METRO /m] },
  { id: 'vehiculos', t: 'Coche, huida, puentes, caza, lancha, tanque y partida antigua', a: ['vehiculos'], pide: [/sacado\/detenido 1/, /caza altura [1-9]\d/, /lancha .*agua true/, /cañon true|cañon false/, /rampa salto [2-9]/, /reaparece en .* hp 100/, /"m":7777,"w":"metra","mi":0/] },
  { id: 'agachado', t: 'Agacharse en todo el juego y sigilo en el banco: vista, oído, silenciador, chalecos, cuerpos y cámaras', a: ['agachado'], pide: [t => n(/^OK /gm, t) === 44], veta: [/^MAL/m] },
  { id: 'controles', t: 'Teclado, botones, radio y trato con la gente', a: ['calle', 'ctrl'], pide: [t => n(/^OK /gm, t) >= 8], veta: [/^MAL/m] },
  { id: 'azoteas', t: 'Tejados: trepar a cualquier edificio, andar arriba, caídas, paracaídas, y posar helicóptero, caza y coche', a: ['azoteas'], pide: [t => n(/^OK /gm, t) === 13], veta: [/^MAL/m] },
  { id: 'avion', t: 'El reactor por dentro: pasarela, cabina, remolque, vuelo con pasaje, cazas y paracaídas', a: ['avion'], pide: [t => n(/^OK /gm, t) === 21], veta: [/^MAL/m] },
  { id: 'terminal', t: 'Terminal del aeropuerto: tres plantas, escaleras mecánicas, ascensores, control, pasarelas, colas y metro', a: ['terminal'], pide: [t => n(/^OK /gm, t) === 15], veta: [/^MAL/m] },
  { id: 'movimiento', t: 'Movimiento con peso, salto por fases y giro de la moto', a: ['movimiento'], pide: [t => n(/^OK /gm, t) === 12], veta: [/^MAL/m] },
  { id: 'combate', t: 'Combate: cobertura, detención por pasos y registro de caídos', a: ['combate'], pide: [t => n(/^OK /gm, t) === 17], veta: [/^MAL/m] },
  { id: 'habitantes', t: 'Habitantes: motivos, caminos, reacción según la gravedad, rasgos y memoria', a: ['habitantes'], pide: [t => n(/^OK /gm, t) === 14], veta: [/^MAL/m] },
  { id: 'gente_provocar', t: 'Reacciones según el carácter: al provocar', a: ['calle', 'gente', 'provocar'], pide: [t => n(/^OK /gm, t) === 1], veta: [/^MAL/m] },
  { id: 'gente_trato', t: 'Reacciones según el carácter: al hablar y al atracar', a: ['calle', 'gente', 'hablar,atracar'], pide: [t => n(/^OK /gm, t) === 1], veta: [/^MAL/m] },
  { id: 'escala', t: 'La ciudad a escala: estatura, torres, aceras, carriles, sentidos únicos, aparcamiento y gentío', a: ['escala'], pide: [t => n(/^OK /gm, t) === 14], veta: [/^FALLA/m] },
  { id: 'coches', t: '20 coches nuevos: modelo, conducción, golpes, tráfico y venta', a: ['coches'], pide: [t => n(/^OK /gm, t) === 13], veta: [/^FALLA/m] },
  { id: 'semaforos_latina', t: 'Semáforos y tráfico denso en La Latina', a: ['semaforos', 'LAT'], pide: [t => n(/^OK /gm, t) === 5], veta: [/^MAL/m] },
  { id: 'semaforos_mayor', t: 'Semáforos y tráfico denso en la calle Mayor', a: ['semaforos', 'VIL'], pide: [t => n(/^OK /gm, t) === 5], veta: [/^MAL/m] },
  { id: 'presencia_calle', t: 'Nadie aparece ni desaparece a la vista, a pie', a: ['presencia', 'calle'], pide: [t => n(/^OK /gm, t) === 3], veta: [/^MAL/m] },
  { id: 'presencia_coche', t: 'Nadie aparece ni desaparece a la vista, en coche', a: ['presencia', 'coche'], pide: [t => n(/^OK /gm, t) === 3], veta: [/^MAL/m] },
  { id: 'presencia_paso', t: 'Los peatones esperan su semáforo y cruzan por el paso', a: ['presencia', 'paso'], pide: [t => n(/^OK /gm, t) === 6], veta: [/^MAL/m] },
  { id: 'personas', t: 'Personas: ropa cosida al esqueleto, pelo largo que cuelga, andar con los pies en el suelo y coste de dibujo', a: ['personas'], pide: [t => n(/^OK /gm, t) === 20], veta: [/^MAL/m] },
  { id: 'voces', t: 'Voces grabadas: todas las frases tienen audio, los labios lo siguen y se puede cortar', a: ['voces'], pide: [t => n(/^OK /gm, t) === 10], veta: [/^MAL/m] },
  { id: 'descarga', t: 'Lo que no se ve en 10 s se descarga y lo fijo vuelve a su sitio', a: ['descarga'], pide: [t => n(/^OK /gm, t) === 7], veta: [/^MAL/m] },
  { id: 'memoria', t: 'Memoria viva tras cargar y mallas fijas compactadas', a: ['memoria'], pide: [t => n(/^OK /gm, t) === 10], veta: [/^MAL/m] },
  { id: 'faros', t: 'Haces de los faros: se suman, sombra recta y sin escalones', a: ['faros'], pide: [t => n(/^OK /gm, t) === 8], veta: [/^MAL/m] },
  { id: 'deslumbre', t: 'De noche: tráfico moderado y deslumbre suave', a: ['deslumbre'], pide: [t => n(/^OK /gm, t) === 7], veta: [/^MAL/m] },
  { id: 'choques', t: 'Abolladuras, taller y tanque', a: ['calle', 'coche'], pide: [t => n(/^OK /gm, t) === 4], veta: [/^MAL/m] },
  { id: 'policia_coche', t: 'Persecución en coche sin patrullas que exploten', a: ['calle', 'poli', 'coche'], pide: [t => n(/^OK /gm, t) === 1], veta: [/^MAL/m] },
  { id: 'policia_tanque', t: 'Persecución en tanque sin patrullas que exploten', a: ['calle', 'poli', 'tanque'], pide: [t => n(/^OK /gm, t) === 1], veta: [/^MAL/m] },
  { id: 'vidas_nico', t: 'Situaciones de Nico', a: ['vidas', 0], pide: [t => n(/→/g, t) >= 10], veta: [/→.*(undefined|NaN)/] },
  { id: 'vidas_vera', t: 'Situaciones de Vera', a: ['vidas', 1], pide: [t => n(/→/g, t) >= 10], veta: [/→.*NaN/] },
  { id: 'navegador', t: 'Navegador de misiones, cambio de personaje y guardado', a: ['navegador'], pide: [t => n(/^OK /gm, t) >= 15], veta: [/^FALLA/m] },
  { id: 'metro', t: 'Recorrido completo del metro', a: ['metro'], pide: [/fuera true/, /arrollado true/, /revive true/, /torno sin pagar ATASCADO/, t => n(/ATASCADO/g, t) === 1], veta: [/EXC|NaN/] },
  { id: 'online', t: 'Online en local con tres jugadores', a: ['online'], pide: [/muerta C true/, /C rehace sala true,true/, /img 0/], veta: [/fallo/] },
];
const args = process.argv.slice(2), cambios = args.includes('--cambios'), res = {};
let elegidos = args.filter(a => !a.startsWith('--')), todas = false;
if (cambios) { const r = require('./afectadas').afectadas(args.find(a => a.startsWith('--desde='))?.slice(8)); if (r.todas) { todas = true; console.log('Ha cambiado ' + r.todas + ': se pasan todas.'); } else elegidos = r; }
const lista = CASOS.filter(c => (!cambios && !elegidos.length) || todas || elegidos.some(e => c.id === e || c.id.startsWith(e + '_')));
if (cambios && !lista.length) { console.log('Nada de lo cambiado afecta al juego: no hay pruebas que pasar.'); process.exit(0); }
if (!lista.length) { console.log('Casos: ' + CASOS.map(c => c.id).join(', ')); process.exit(1); }
// Cada prueba es un navegador que dibuja con el procesador: gasta unos 2,5 núcleos y 2 GB, y se le deja al resto del equipo la mitad de la memoria.
// Medido con 10 núcleos y 16 GB: 3 a la vez, 235 s; 4, 227 s; 5, 253 s; 7, 253 s y seis fallos por saturación. En la nube, con 4 núcleos, van bien 3.
const NUCLEOS = os.availableParallelism(), GB = os.totalmem() / 2 ** 30;
const A_LA_VEZ = Number(process.env.A_LA_VEZ) || Math.max(1, Math.min(Math.max(Math.floor(NUCLEOS / 2.5), Math.min(3, NUCLEOS - 1)), Math.floor(GB / 4)));
const corre = c => new Promise(ok => {
  const t0 = Date.now(), h = spawn(process.execPath, [path.join(__dirname, 'casos', c.a[0] + '.js'), ...c.a.slice(1).map(String)], { env: process.env }); let t = ''; h.stdout.on('data', d => { t += d; }); h.stderr.on('data', d => { t += d; });
  const plazo = setTimeout(() => { t += '\nSIN TIEMPO'; h.kill(); }, 170000);
  h.on('close', cod => { clearTimeout(plazo); tiempos[c.id] = Math.round((Date.now() - t0) / 1000); const mal = []; if (cod) mal.push('código ' + cod); if (!/ERR (\[\] ?)+/.test(t) || /ERR .*\[ *['"\n]/.test(t)) mal.push('errores de JavaScript');
    for (const p of c.pide || []) if (!(typeof p === 'function' ? p(t) : p.test(t))) mal.push('falta ' + p); for (const v of c.veta || []) if (v.test(t)) mal.push('aparece ' + (t.match(new RegExp('.*(' + v.source + ').*', v.flags.replace('g', ''))) || [v])[0].slice(0, 160));
    fs.writeFileSync(path.join(SALIDA, c.id + '.txt'), t); res[c.id] = [c.t, !mal.length, mal.join('; ')]; console.log((mal.length ? 'FALLA ' : 'PASA  ') + c.id.padEnd(12) + ((Date.now() - t0) / 1000).toFixed(0).padStart(4) + ' s  ' + c.t + (mal.length ? '\n      ' + mal.join('\n      ') : '')); ok(); });
});
// las largas primero (según lo que tardaron la última vez), para que ninguna se quede sola al final
const TIEMPOS = path.join(SALIDA, 'tiempos.json'); let tiempos = {}; try { tiempos = JSON.parse(fs.readFileSync(TIEMPOS, 'utf8')); } catch (e) { /* primera vez */ }
const cola = [...lista].sort((a, b) => (tiempos[b.id] ?? 60) - (tiempos[a.id] ?? 60));
(async () => { let i = 0; console.log(`${lista.length} pruebas, ${A_LA_VEZ} a la vez (${NUCLEOS} núcleos, ${GB.toFixed(0)} GB)`); const t0 = Date.now(); await Promise.all(Array.from({ length: A_LA_VEZ }, async () => { while (i < cola.length) await corre(cola[i++]); }));
  fs.writeFileSync(TIEMPOS, JSON.stringify(tiempos));
  const r = lista.map(c => res[c.id]); fs.writeFileSync(path.join(SALIDA, lista.length === CASOS.length ? 'resultado.json' : 'resultado_parcial.json'), JSON.stringify(r)); const mal = r.filter(x => !x[1]).length; console.log((mal ? mal + ' de ' + r.length + ' fallan' : 'Todo pasa (' + r.length + ')') + ' en ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s'); process.exit(mal ? 1 : 0); })();
