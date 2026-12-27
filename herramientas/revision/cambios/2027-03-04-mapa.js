/* Minimapa y mapa grande. Las fotos copian los lienzos del mapa, sin la lista ni los botones, que son de la página. */
const prep = `S.time=12;paused=true;if(P.inside)leave();P.x=-177;P.z=-40;P.mx=undefined;for(let i=0;i<30;i++){paused=false;update(1/30);if(typeof drawMini!=='undefined')drawMini();paused=true}`;
const saca = id => `const o=document.getElementById('${id}');let c=document.getElementById('cv');if(!c){c=document.createElement('canvas');c.id='cv';document.body.append(c)}c.width=1120;c.height=630;const g=c.getContext('2d');g.fillStyle='#140f2a';g.fillRect(0,0,1120,630);const k=Math.min(1120/o.width,630/o.height);g.drawImage(o,(1120-o.width*k)/2,(630-o.height*k)/2,o.width*k,o.height*k);`;
const e = (titulo, mira, id, codigo) => ({ titulo, mira, calidad: 'media', compresion: .6, codigo: `${prep}${codigo || ''}${saca(id)}` });
module.exports = {
  titulo: 'El mapa se entiende',
  resumen: ['«Toda la isla» enseña ya toda la isla: del aeropuerto a la base militar.', 'Cada sitio tiene su símbolo y su nombre, en vez de una letra. Al lado, una lista con distancias hace de leyenda.', 'Se arrastra, se acerca con dos dedos y, al tocar un sitio, «Llévame» lo pone en el GPS.', '«Ir ya» te teletransporta al sitio que hayas tocado.', 'En el navegador de pruebas y en su menú hay un botón que añade 100.000 €.'],
  escenas: [e('El minimapa', 'Más grande, abarca más y usa los mismos símbolos.', 'mini'), e('Tu zona', 'Nombres de sitios, calles y barrios.', 'mapCv', 'openMap();'), e('Toda la isla', 'Antes se cortaba el aeropuerto.', 'mapCv', `openMap();document.getElementById('mapZoom').click();`)],
  datos: [], manual: [['Acercar con dos dedos en tu móvil', 'Aquí lo he probado con toques simulados'], ['Los símbolos', 'Dime si alguno no se entiende'], ['El tamaño del minimapa', 'Pasa de 112 a 138 puntos: mira si estorba']],
};
