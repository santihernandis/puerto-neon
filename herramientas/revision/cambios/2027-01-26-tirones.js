'use strict';
// ocho fotogramas seguidos de duración irregular, superpuestos: lo que tiembla respecto a la cámara sale borroso
const sigue = t => `CAP.limpia(); S.time = 12; const X = -560, Z = 100, foto = CAP.foto, qc = Q().cars, qp = Q().peds; Q().cars = Q().peds = 0; BACHES.length = 0; P.car = null; P.dead = 0; P.y = 0; P.x = X; P.z = Z; S.hp = 100; const c = spawnCar('${t}', X, Z, 0, '#e63946'); enterCar(c); cambia.camYaw(0); cambia.camIdle(9); cambia.camPitch(.3);
  const L = document.createElement('canvas'); L.width = cv.width; L.height = cv.height; const g = L.getContext('2d'), seq = [.016, .034, .017, .05, .016, .033, .02, .045];
  for (let i = 0; i < 68; i++) { if (c.z > Z + 25) { c.z -= 50; P.z -= 50; } c.v = 20; S.hp = 100; S.wanted = 0; input.y = -1; update(seq[i % 8]); if (i >= 60) { renderer.render(scene, camera); g.globalAlpha = 1 / (i - 59); g.drawImage(cv, 0, 0); } }
  input.y = 0; Q().cars = qc; Q().peds = qp; exitCar(true); CAP.foto = () => { CAP.foto = foto; return L.toDataURL('image/jpeg', .88); };`;
const t = (titulo, a, d) => ({ titulo, mira: 'Medido aparte, con fotogramas irregulares como los de un móvil. Menos es mejor.', codigo: `return update.toString().includes('poseRider') ? '${d}' : '${a}'` });
module.exports = {
  titulo: 'El coche ya no va a tirones',
  resumen: ['La cámara seguía al coche con un fotograma de retraso. Si los fotogramas no duraban lo mismo, el coche saltaba adelante y atrás en pantalla.', 'Ahora primero se mueve el vehículo y después el piloto y la cámara, en el mismo fotograma.', 'Las imágenes superponen ocho fotogramas seguidos: si el coche tiembla, sale borroso. El fondo sí debe salir movido.'],
  escenas: [['sedan', 'Coche'], ['moto', 'Moto y piloto']].map(([k, n]) => ({ titulo: n + ', ocho fotogramas seguidos', mira: 'Antes se ve borroso o doble. Ahora, nítido.', calidad: 'alta', compresion: .5, foco: [50, 60], codigo: sigue(k) })),
  datos: [t('Salto medio del coche en pantalla', '34,9 cm', '0,7 cm'), t('Salto máximo del coche', '70,7 cm', '1,4 cm'), t('Salto máximo de la moto', '74,8 cm', '3,6 cm')],
  manual: [['En Firefox, en el móvil y en calidad alta, conduce deprisa', 'El coche debe verse quieto y nítido en pantalla.'], ['Haz lo mismo en moto', 'El piloto debe ir pegado a la moto.'], ['Prueba una lancha o el helicóptero', 'Tampoco deben temblar.']],
};
