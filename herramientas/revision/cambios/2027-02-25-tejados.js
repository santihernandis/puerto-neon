/* Tejados que se pisan y helipuertos en las cuatro torres. El código vale también para la versión anterior. */
const base = `S.time=12;paused=true;P.car&&exitCar(true);clearWanted();for(const c of [...cars])if(!c.puesto)removeCar(c);for(const q of peds.splice(0))scene.remove(q.mesh);Q().peds=0;Q().cars=0;P.stun=P.dead=0;P.ocio=null;S.weapon='punos';P.mesh.visible=true;P.air=false;P.salto=null;P.vx=P.vz=P.vy=0;input.x=input.y=0;input.a=input.b=input.c=false;const paso=n=>{for(let i=0;i<n;i++){paused=false;update(1/60);paused=true}};
const pon=(x,z,a)=>{P.x=x;P.z=z;P.a=a||0;P.y=typeof soporte==='undefined'?0:soporte(x,z,400);P.suelo=P.y;paso(4);return alturaDe(x,z)};
const mira=(dx,y,dz,tx,m,tz,v)=>{const C=()=>CAP.pinta(P.x+dx,y,P.z+dz,P.x+tx,m,P.z+tz,v);C();C()};`;
const e = (titulo, mira, codigo) => ({ titulo, mira, calidad: 'alta', compresion: .34, foco: [50, 50], codigo: `(()=>{${base}${codigo}})()` });
const enTejado = (x, z, alto) => `pon(${x},${z},2.4);const g=alturaDe(P.x,P.z);mira(9,${alto}-g+5,9,0,${alto}-g,0,55)`;
module.exports = {
  titulo: 'Tejados y cuatro torres',
  resumen: ['Se sube a 830 edificios por su portal, y se anda por el tejado: el peto sujeta, el borde no.', 'Las cuatro torres tienen ascensor y helipuerto. Desde arriba puedes saltar y abrir el paracaídas, o posar el helicóptero; en una ya hay uno esperando.', 'Los tejados tienen teja de verdad y las azoteas, suelo, peto y caseta con puerta.'],
  escenas: [
    e('Azotea', 'Suelo de rasilla, peto y caseta con puerta.', enTejado(12.2, 119.5, 38.3)),
    e('Tejado de teja', 'A cuatro aguas: se anda, y por el alero te caes.', enTejado(-13.2, -18.2, 44.7)),
    e('La Latina desde arriba', 'Estos tejados siguen la planta real de cada casa.', enTejado(-280.2, 190.9, 39.3)),
    e('Portal', 'Por aquí se sube.', `P.y=0;pon(-25.6,-13.1,2.9);P.y=0;P.suelo=0;P.x=-25.6;P.z=-13.1;paso(2);mira(Math.sin(-.27)*7+2,2.4,Math.cos(-.27)*7,0,1.4,0,50)`),
    e('Helipuerto', 'Ascensor, balizas y un helicóptero esperando.', `const T1=cars.find(c=>c.puesto&&c.puesto.alto);pon(62,-505,2.4);if(T1){T1.mesh.visible=true}const g=alturaDe(54,-514);for(let i=0;i<2;i++)CAP.pinta(88,281-g,-478,54,262-g,-514,50)`),
    e('Las cuatro torres', 'Con el remate nuevo.', `pon(100,-300,0);CAP.pinta(170,60,-270,74,160,-514,60);CAP.pinta(170,60,-270,74,160,-514,60)`)],
  datos: [['Edificios a los que se sube', '0', '830'], ['Torres con helipuerto', '0', '4'], ['Altura máxima en helicóptero', '130 m', '330 m']],
  manual: [['Subir por un portal de La Latina y correr por las tejas', 'Mira si se camina a gusto y si caerse tiene sentido'], ['Ascensor de una torre, saltar y abrir el paracaídas', 'Lo puedes abrir desde el primer segundo'], ['Posar el helicóptero en otra torre', 'Hazlo despacio: baja con el botón de frenar']],
};
