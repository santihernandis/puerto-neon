/* Ático de Sol y Puerta del Sol peatonal. */
const base = h => `S.time=${h};paused=true;P.car&&exitCar(true);if(P.inside)leave();clearWanted();P.stun=P.dead=0;P.ocio=null;S.casas=['casa','casa2','casa3'];input.x=input.y=0;const paso=n=>{for(let i=0;i<n;i++){S.hp=100;paused=false;update(1/30);paused=true;clearWanted()}};`;
const plaza = (h, x, y, z, tx, ty, tz, f) => `${base(h)}P.x=${x};P.z=${z};P.y=0;P.mx=undefined;paso(40);const g=alturaDe(-176,-40);P.mesh.visible=false;CAP.pinta(${x},g+${y},${z},${tx},g+${ty},${tz},${f});`;
const casa = (h, x, z, cx, cy, cz, tx, ty, tz, f) => `${base(h)}enter(place('casa3'));const C=P.inside;P.x=C.ox+${x};P.z=${z};P.a=Math.PI;P.mx=undefined;paso(30);camera.fov=${f};camera.updateProjectionMatrix();CAP.pinta(C.ox+${cx},${cy},${cz},C.ox+${tx},${ty},${tz},${f});`;
const e = (titulo, mira, codigo) => ({ titulo, mira, calidad: 'media', compresion: .5, codigo });
module.exports = {
  titulo: 'Puerta del Sol y su ático',
  resumen: ['La Puerta del Sol es peatonal: los coches la rodean por dos calles nuevas.', 'Fuentes nuevas, boca de metro de vidrio en triángulos, farolas, bancos y quiosco de flores.', 'El ático solo dibuja lo que se ve desde la habitación en la que estás.', 'Barandilla sin hueco: te asomas por cualquier punto y saltar es treparla.', 'El ático se ve desde la calle y se puede aterrizar en su terraza.'],
  escenas: [
    e('La plaza desde arriba', 'Sin coches delante del reloj.', plaza(12, -178, 40, -86, -172, 0, -25, 62)),
    e('La plaza a pie', 'Fuentes, jinete y suelo.', plaza(12, -150, 3, -62, -182, 4, -22, 62)),
    e('La plaza de noche', 'Farolas nuevas.', plaza(22, -150, 5, -62, -182, 4, -22, 62)),
    e('La boca de metro', 'Cubierta de vidrio de espejo en triángulos, con diseño propio.', `${base(13)}P.x=enX(22)+9;P.z=enZ(-13)+13;P.y=0;P.mx=undefined;paso(40);const g=alturaDe(enX(22),enZ(-13));P.mesh.visible=false;CAP.pinta(enX(22)+8,g+3.4,enZ(-13)+11,enX(22),g+1.8,enZ(-13),55);`),
    e('El ático desde fuera', 'Antes no se veía nada en la azotea.', plaza(13, -160, 34, -46, -178, 22, -82, 50)),
    e('La terraza', 'Olivos con hojas y barandilla completa.', casa(13, 1.5, -11, 7, 2.3, -8.4, -3, 1, -15, 66)),
    e('El salón', 'Debe verse igual que antes, salvo las plantas.', casa(13, 1.5, 0, 6, 2.2, 2.2, -1, 1.2, -6, 66)),
  ],
  datos: [], manual: [['Dos pruebas de 56', 'En la batería completa se quedaron sin tiempo (reacciones al atracar y persecución en tanque); repetidas solas pasan'], ['La fluidez en tu móvil', 'He medido en un ordenador sin tarjeta gráfica'], ['La calle de enfrente desde el ático', 'No conseguí repetir tu fallo; he ampliado la distancia en calidades bajas'], ['Aterrizar en la terraza', 'Si el ático es tuyo, entras']],
};
