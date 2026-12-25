/* La cámara sigue al caminar y la página no se amplía. */
const e = (titulo, mira, codigo) => ({ titulo, mira, calidad: 'media', compresion: .45, foco: [50, 50], codigo });
// empieza mirando al norte del Paseo del Prado, mueve solo la palanca un rato y enseña cómo queda
const ANDA = (x, y, s, para, sala) => `CAP.limpia(); if (P.car) exitCar(true); if (P.inside) leave(); clearWanted(); Q().cars = Q().peds = 0; S.time = 12; S.hp = 100; S.weapon = 'punos'; ${sala ? `enter(place('${sala}')); P.a = 3.14; camYaw = 3.14;` : 'P.x = 0; P.z = 14; P.a = 0; camYaw = 0;'} P.vx = P.vz = 0; P.y = 0; P.aimT = -9; camPitch = .3; camIdle = 9; if (typeof SIGUE !== 'undefined') Object.assign(SIGUE, { mano: false, anda: false, giro: null, libre: false }); const da = (n, a, b) => { input.x = a; input.y = b; for (let i = 0; i < n * 30; i++) { S.hp = 100; P.stun = 0; paused = false; update(1 / 30); } }; da(${s}, ${x}, ${y}); da(${para}, 0, 0); input.x = input.y = 0; paused = true; $('toast').textContent = ''; renderer.render(scene, camera);`;
module.exports = {
  titulo: 'La cámara te sigue al caminar y la página no se amplía',
  resumen: ['Al andar, la cámara se coloca sola detrás del personaje: se puede jugar solo con la palanca.', 'Si mueves la cámara con el dedo, manda el dedo; vuelve a seguirte tras 2,5 segundos andando sin tocarla.', 'Quien prefiera la cámara de siempre puede elegirla en Menú → Cámara al caminar.', 'La página ya no se puede ampliar con gestos.'],
  escenas: [
    e('Palanca a la derecha y parar', 'Antes se quedaba de perfil; ahora la cámara está detrás.', ANDA(1, 0, .8, 1.6)),
    e('Palanca a la izquierda y parar', 'Lo mismo hacia el otro lado.', ANDA(-1, 0, .8, 1.6)),
    e('Palanca hacia atrás', 'Antes venías de cara y sin ver adónde ibas; ahora la cámara da la vuelta.', ANDA(0, 1, 2.4, 0)),
    e('Dentro de un local', 'Funciona igual en los interiores.', ANDA(1, 0, .7, 1.8, 'casa')),
  ],
  datos: [],
  manual: [['Camina usando solo la palanca', 'La cámara gira contigo y al pararte queda detrás'], ['Lleva la palanca hacia atrás y mantenla', 'Das media vuelta, sigues recto y la cámara te rodea'], ['Mueve la cámara con el dedo mientras andas', 'Manda el dedo; a los 2,5 segundos de soltarla vuelve a seguirte'], ['Mueve la cámara con el dedo estando parado', 'Se queda donde la dejes'], ['Pellizca la pantalla y da dos toques rápidos, en el juego y en los menús', 'La página no se amplía'], ['Menú → Cámara al caminar', 'Cambia entre «te sigue sola» y «libre»']],
};
