'use strict';
// explanada del aeródromo, sin tráfico ni gente; el mismo código corre en la versión anterior y en la nueva
const base = `CAP.limpia(); S.time = 11; const X = -560, Z = 100; P.car = null; P.dead = 0; P.stun = 0; P.y = P.vy = 0; S.hp = 100; P.x = X; P.z = Z; P.a = 0; cambia.camYaw(0); for (const k in WEAPONS) S.ammo[k] = 99; input.x = input.y = 0; input.a = input.b = input.c = false; BACHES.length = 0;
  const anda = n => { for (let i = 0; i < n; i++) { cambia.T(T + 1 / 60); S.wanted = 0; S.hp = 100; updatePlayer(1 / 60); updatePeds(1 / 60); } };
  const coche = (t, v, n, fin) => { const c = spawnCar(t, X, Z, 0, '#3a86ff'); enterCar(c); c.v = v; input.y = -1; input.x = 1; for (let i = 0; i < n && !(fin && fin(c)); i++) { S.hp = 100; c.x = X; c.z = Z; driveCar(c, 1 / 60); moveCar(c, 1 / 60); cambia.T(T + 1 / 60); } moveCar(c, 0); input.x = input.y = 0; if (t !== 'moto') P.mesh.visible = false; else poseRider(P.mesh, c); return c; };
  const mira = (q, a, d, h, ty, fov) => { for (let i = 0; i < 3; i++) CAP.pinta(q.x + Math.sin(a) * d, h, q.z + Math.cos(a) * d, q.x, ty, q.z, fov); };`;
const e = (titulo, m, codigo, foco) => ({ titulo, mira: m, calidad: 'media', compresion: .5, foco: foco || [50, 50], codigo: base + codigo });
const arma = (k, tiro) => `S.weapon = '${k}'; anda(60); ${tiro ? 'P.aimT = 9; anda(40);' : ''} mira(P, .9, 2.9, 1.7, 1.25, 42); P.aimT = 0;`;
const golpe = (n, a) => `P.mesh.visible = false; const q = makeNPC(X, Z + 4, '#3a86ff', '#333333', { id: 'marques' }); q.hold = 99; q.hp = 900; q.a = Math.PI; peds.push(q); anda(20); P.x = X - 30; knock(q, 1, false, { x: ${a ? 3.4 : 0}, y: .5, z: ${a ? 0 : 3.4}, kind: 'shot' }); anda(${n}); for (const f of [...fx]) f.m.visible = false; P.mesh.visible = false; mira(q, Math.PI - .9, 3, 1.6, 1.15, 42);`;
module.exports = {
  titulo: 'Dinámica de cuerpos',
  resumen: ['Los coches tienen inercia: tardan en empezar a girar, se inclinan, derrapan, se ponen a dos ruedas y vuelcan.', 'La gente arranca, frena y se da la vuelta con peso, y sus hombros siguen al tronco.', 'Las dos manos se colocan sobre el arma, y cambiarla pasa por la funda.', 'Un golpe sacude cabeza, tronco y brazos, y hace dar pasos atrás.'],
  escenas: [
    e('Curva muy rápida con el volante a tope', 'Antes el coche giraba plano. Ahora se levanta sobre dos ruedas.', `const c = coche('sedan', 27, 200, c => Math.abs(c.r || 0) > .42 || c.a < -2.4); mira(c, c.a, 9, 1.6, .9, 40);`),
    e('Y si no sueltas', 'Se vuelca. Antes no podía pasar.', `const c = coche('furgo', 22, 330, c => c.caja && Math.abs(c.r) > 1.45); mira(c, c.a + .5, 9, 2.4, .8, 42);`),
    e('Moto en curva', 'Se tumba según la velocidad y el giro.', `const c = coche('moto', 24, 45); mira(c, c.a, 7, 1.5, .9, 40);`),
    e('Fusil en reposo', 'Las dos manos sobre el arma, cruzada delante del cuerpo.', arma('fusil')),
    e('Escopeta apuntando', 'La otra mano agarra el guardamanos y el cuerpo se perfila.', arma('escopeta', 1)),
    e('Pistola apuntando', 'Se sujeta con las dos manos.', arma('pistola', 1)),
    e('Golpe de frente', 'Mira los brazos y la cabeza, no solo el tronco.', golpe(8)),
    e('Golpe de lado', 'El cuerpo se va hacia el lado del golpe y los brazos se abren.', golpe(10, 1)),
    e('Arrancar a correr', 'El cuerpo se echa hacia delante al acelerar.', `S.weapon = 'punos'; anda(40); input.y = -1; input.b = true; anda(7); input.y = 0; input.b = false; mira(P, 1.57, 4, 1.5, 1, 42); P.run = false;`),
  ],
  manual: [
    ['Acelera un sedán a fondo y da un volantazo corto', 'Se levanta de un lado y vuelve a caer si sueltas a tiempo (menos de un segundo).'], ['Mantén el volante girado a tope', 'Vuelca. Con la dirección a un lado y a otro lo enderezas; también puedes salir.'], ['Gira con el freno de mano', 'La trasera se va y deja humo.'],
    ['Cambia de arma varias veces', 'La mano va a la espalda o a la cadera y vuelve con la otra.'], ['Pega puñetazos y golpes de bate a alguien', 'Alternas los puños y a la otra persona se le mueven los brazos y la cabeza.'], ['Corre, para en seco y date la vuelta', 'Se nota el peso sin que el mando parezca lento.'], ['Conduce con normalidad por la ciudad', 'No deberías volcar yendo a velocidad razonable: dime si pasa.'],
  ],
};
