/* Coger el botín a la vista. En la versión anterior no hay animación: se ve el mismo momento, con la recogida instantánea. */
const base = `S.time=12;paused=true;P.car&&exitCar(true);if(P.inside)leave();clearWanted();for(const c of [...cars])if(!c.puesto)removeCar(c);for(const q of peds.splice(0))scene.remove(q.mesh);P.stun=P.dead=0;P.ocio=null;S.weapon='punos';S.ammo={};input.x=input.y=0;input.a=input.b=input.c=false;const paso=n=>{for(let i=0;i<n;i++){S.hp=100;paused=false;update(1/30);paused=true;clearWanted();BK.alarma=false;BK.sus=0;for(const q of peds)if(q.room===BK)q.ido=true}};enter(place('banco'));paso(4);const nuevo=typeof lingoteCerca!=='undefined';CM.visto=true;CM.cerca=true;puertaB('camara').abierta=true;const pon=(x,z,a)=>{P.x=2400+x;P.z=z;P.mx=undefined;P.vx=P.vz=0;P.a=camYaw=a;paso(3)};const corre=()=>{const c=context();if(c)c.run()};const acaba=()=>{let k=0;while((P.rec||CC.on)&&k++<300)paso(1)};
const mira=(m,g,d,alto,hacia,fov)=>{const a=m.a+g,C=()=>CAP.pinta(m.x+Math.sin(a)*d,-6+alto,m.z+Math.cos(a)*d,m.x,-6+hacia,m.z,fov);C();C()};`;
const e = (titulo, mira, codigo) => ({ titulo, mira, calidad: 'alta', compresion: .36, foco: [50, 50], codigo: `(()=>{${base}${codigo}})()` });
const hasta = t => `if(nuevo){let k=0;while(P.rec&&P.rec.t<${t}&&k++<200)paso(1)}else paso(6);`;
module.exports = {
  titulo: 'Diez lingotes en la bolsa',
  resumen: ['Al empezar a coger cosas, la bolsa pasa a la cadera y se abre la cremallera. Cada objeto se coge de su sitio y se mete dentro: lingotes, fajos y lo de las cajas.', 'Caben diez lingotes, y los que coges desaparecen del montón. En el golpe, tu pareja llena su propia bolsa con otros diez.', 'El golpe es ahora la misión que más paga: millones. Fuera de esa misión los lingotes van numerados y un perista solo da el 2 %.'],
  escenas: [
    e('Se abre la bolsa', 'Una mano sujeta y la otra corre la cremallera.', `pon(2.35,-92.2,-1.57);corre();${hasta(-.35)}mira(P,-.8,1.9,1.6,1.05,44)`),
    e('Agarra el lingote', 'Dobla rodillas y espalda hasta el lingote de verdad.', `pon(2.35,-92.2,-1.57);corre();${hasta(.55)}mira(P,-1,2.2,1.6,.95,44)`),
    e('Adentro', 'Cae en la bolsa, y dentro se queda.', `pon(2.35,-92.2,-1.57);for(let i=0;i<4;i++){corre();if(nuevo)acaba();else paso(20)}corre();${hasta(1.52)}mira(P,-1.1,1.7,1.95,1.05,42)`),
    e('El hueco en el montón', 'Diez menos en la carreta.', `pon(2.35,-92.2,-1.57);for(let i=0;i<10;i++){corre();if(nuevo)acaba();else paso(20)}P.mesh.visible=false;const C=()=>CAP.pinta(2402.5,-4.3,-91.2,2401.1,-5.3,-92.3,46);C();C()`),
    e('Fajos', 'Un paquete de fajos cada vez.', `pon(-5.6,-91.9,3.14);corre();${hasta(1.0)}mira(P,-.9,2.1,1.6,1.05,44)`),
    e('Lo de las cajas', 'El collar pasa del cajón a la bolsa.', `const q=CJ.L[1];pon(22.4,q.z,1.57);corre();let k=0;while(CC.on&&k++<300)paso(1);${hasta(1.05)}mira(P,-.9,2.1,1.6,1.1,44)`),
    e('Vera, con la suya', 'Se busca otra carreta y llena su bolsa.', `S.vera=true;S.veraGone=false;S.mission=9;startMission();if(scene_)skipTalk();mission.step=3;mission.time=99;pon(2.35,-92.2,-1.57);BK.oro.cosas.push({n:'x',valor:1,peso:1,t:'joya'});mate.room=BK;mate.x=P.x+1;mate.z=P.z-1;let k=0;while(!(mate.rec&&mate.rec.t>.98)&&k++<400)paso(1);mira(mate,-.95,2.3,1.65,1.0,44)`),
  ],
  datos: [['Lingotes por bolsa', '5', '10'], ['Bolsas en el golpe', '1', '2'], ['Lo que vale un lingote', '520 €', '950.000 €'], ['Botín máximo del golpe, antes del reparto', '41.800 €', '26 millones']],
  manual: [['El ritmo al coger diez seguidos', 'El primero, unos tres segundos. Los siguientes, menos de dos. Dime si se hace largo'], ['El sonido', 'Cremallera y metal contra metal: no los he podido escuchar'], ['El golpe entero en tu móvil', 'En «Probar misiones», la 10'], ['Tantos millones', 'Con ese dinero los negocios se quedan baratos']],
};
