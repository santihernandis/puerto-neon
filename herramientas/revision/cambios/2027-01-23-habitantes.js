'use strict';
// el mismo reparto y el mismo suceso en las dos versiones; la anterior no conoce motivos ni gravedad
const comun = `CAP.limpia(); S.time = 12; P.mesh.visible = false; P.car = null; P.x = -87; P.z = 60; for (const k of [...peds]) scene.remove(k.mesh); peds.length = 0; const nuevo = typeof nace === 'function', u = s => { for (let i = 0; i < s * 25; i++) { updatePeds(.04); cambia.T(T + .04); } }, C = ['#a8545c', '#6f9bb0', '#d98a2e', '#f0eee6', '#74967a', '#1c2f66', '#85759f', '#3f5687', '#8c3f35', '#c9a13f'];
  const uno = (x, z, i, of) => { const k = makeNPC(x, z, C[i % 10], i === 5 && of === 'policia' ? '#111111' : '#2b3f5c'); if (nuevo) { nace(k, of, null); k.vida.t = k.vida.t0 = 60; k.vida.k = 'movil'; k.vida.gira = i; } else { k.loop = [{ x, z }, { x: x + 9, z: z + 7 }]; k.k = 0; k.walk = 1.8; } peds.push(k); return k; };
  const grupo = () => { for (let i = 0; i < 10; i++) uno(-97 + (i % 5) * 4, 44 + (i / 5 | 0) * 5, i, 'vecino'); };`;
const e = (titulo, mira, hace) => ({ titulo, mira, calidad: 'media', compresion: .5, foco: [50, 50], codigo: `${comun} ${hace} for (let i = 0; i < 3; i++) CAP.pinta(-88, 2.6, 57, -88, 1, 46, 52);` });
module.exports = {
  titulo: 'Habitantes con motivo, miedo y memoria',
  resumen: ['Fallos corregidos: gente andando contra las paredes, giros de golpe, personas encimadas, idas y vueltas sin sentido y sustos iguales para todo.', 'Cada persona tiene oficio, rasgos y un motivo que se ve: prisa, hambre, aburrimiento, costumbre, visita, reparto, descanso o ronda.', 'La reacción depende de la gravedad, la distancia, si lo ven o solo lo oyen, su carácter y lo que recuerdan de ti.'],
  escenas: [
    e('Un rato cualquiera', 'Antes todos andaban. Ahora: móvil, mapa, paquete, descanso, bocadillo y agente de ronda.', `[['vecino', 'movil'], ['turista', 'mapa'], ['repartidor', 'entrega'], ['camarero', 'apoyado'], ['vecino', 'come'], ['policia', 'vigila']].forEach(([o, q], i) => { const k = uno(-93.5 + i * 2.2, 49, i, o); if (nuevo) { k.vida.k = q; k.vida.gira = .2; if (q === 'come') coge(k, 'bocadillo'); if (q === 'mapa') coge(k, 'mapa'); } }); u(1.2);`),
    e('Un choque sin heridos', 'Antes nadie se enteraba. Ahora unos miran, otros señalan o graban y otros siguen a lo suyo.', `grupo(); u(.2); if (nuevo) suceso('choqueFuerte', -88, 58, { autor: false }); u(1.6);`),
    e('Un disparo', 'Antes se agachaba cualquiera y corrían para alejarse de ti. Ahora corren para alejarse del disparo, por donde hay salida, y solo se agacha quien lo tiene encima.', `grupo(); u(.2); nuevo ? suceso('disparo', -88, 58) : panic(-88, 58, 30); u(1.5);`),
  ],
  datos: [
    { titulo: 'Andando sin avanzar', mira: 'Por cada mil pasos de una persona, en Sol, Plaza Mayor y Gran Vía. Menos es mejor.', codigo: `begin(true); skipTalk(); let q = 77, n = 0, m = 0; Math.random = () => (q = (q * 16807) % 2147483647) / 2147483647; for (const [x, z] of [[-14, -6], [-74, 40], [58, -100]]) { for (const k of peds) scene.remove(k.mesh); peds.length = 0; P.x = x; P.z = z; for (let i = 0; i < 20; i++) spawnPed(false); const a = new Map(); for (let i = 0; i < 700; i++) { updatePeds(.04); cambia.T(T + .04); for (const k of peds) { const o = a.get(k); if (o) { n++; if (k.speed > .5 && Math.hypot(k.x - o.x, k.z - o.z) < k.speed * .01) m++; } a.set(k, { x: k.x, z: k.z }); } } } return (m / n * 1000).toFixed(1)` },
    { titulo: 'Coste de la gente', mira: 'Milisegundos por fotograma con 24 personas, en calidad mínima.', codigo: `begin(true); skipTalk(); P.x = -14; P.z = -6; while (peds.length < 24) spawnPed(false); for (let i = 0; i < 100; i++) updatePeds(.04); const t = performance.now(); for (let i = 0; i < 900; i++) { updatePeds(.04); cambia.T(T + .04); } return ((performance.now() - t) / 900).toFixed(2) + ' ms'` },
  ],
  manual: [
    ['Provoca un choque cerca de gente', 'Que miren y comenten, sin salir corriendo.'], ['Corre entre la gente y conduce por la acera', 'Que se aparten a tiempo casi siempre.'],
    ['Dispara delante de testigos y vuelve a los dos minutos', 'Alguien debería reconocerte. Con otra ropa, no.'], ['Atraca una tienda y vuelve antes de diez minutos', 'No deberían atenderte, salvo que te cambies de ropa.'], ['Habla con alguien y vete a media frase', 'La charla se corta sola.'],
  ],
};
