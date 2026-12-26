/* El reactor por dentro y el vuelo con pasaje. El código vale también para la versión anterior, donde solo se ve la pasarela. */
const base = `S.time=12;paused=true;P.car&&exitCar(true);clearWanted();for(const c of [...cars])if(!c.puesto)removeCar(c);for(const q of peds.splice(0))scene.remove(q.mesh);Q().peds=0;Q().cars=0;P.stun=P.dead=0;P.ocio=null;S.weapon='punos';P.mesh.visible=true;P.air=false;P.salto=null;P.vx=P.vz=P.vy=0;input.x=input.y=0;input.a=input.b=input.c=false;const paso=n=>{for(let i=0;i<n;i++){paused=false;update(1/60);paused=true}};
const pon=(x,z,a)=>{P.x=x;P.z=z;P.a=a||0;P.y=typeof soporte==='undefined'?0:soporte(x,z,400);P.suelo=P.y;paso(4);return alturaDe(x,z)};
const mira=(dx,y,dz,tx,m,tz,v)=>{const C=()=>CAP.pinta(P.x+dx,y,P.z+dz,P.x+tx,m,P.z+tz,v);C();C()};`;
const e = (titulo, mira, codigo) => ({ titulo, mira, calidad: 'alta', compresion: .34, foco: [50, 50], codigo: `(()=>{${base}${codigo}})()` });
const dentro = codigo => `if(typeof AV!=='undefined'&&AV.c)saleAvion();P.inside=null;const q=TERMI.pasarelas[3];P.x=q.x;P.z=q.z;P.y=P.suelo=4.45;P.a=Math.PI;cambia.camYaw(Math.PI);cambia.camPitch(.12);paso(10);if(typeof entraAvion==='undefined'){const C=()=>CAP.pinta(q.x+.4,6.2,q.z+3,q.x,5.6,q.z-3,62);C();C();return}const c=cars.find(c=>c.type==='reactor'&&Math.hypot(c.x-EMBARQUES[q.k],c.z+235)<5);entraAvion(c);scene.add(AV.sala.g);const ve=(x,y,z,X,Y,Z,v)=>{paso(40);P.mesh.visible=true;const C=()=>CAP.pinta(OX_AV+x,y,z,OX_AV+X,Y,Z,v||62);C();C()};${codigo}`;
module.exports = {
  titulo: 'El avión por dentro y en vuelo',
  resumen: ['Por la pasarela se entra al avión: pasillo, dieciocho filas con pasaje y tripulación, cocinas y cabina de mando.', 'Se toma la cabina a la fuerza o con un arma. Un remolque te saca de la puerta y despegas con todos dentro.', 'La torre avisa por radio, el pasaje protesta y llegan dos cazas que acaban disparando. En vuelo puedes volver a la cabina, saltar en paracaídas o aterrizar y soltar al pasaje.'],
  escenas: [
    e('Pasillo', 'Filas, maleteros y pasajeros distintos cada vez.', dentro("P.x=OX_AV;P.z=-1;P.a=0;ve(0,1.75,-3.6,0,1.25,4)")),
    e('Cabina de mando', 'Antes de tomarla hay que abrir la puerta.', dentro("AV.abierta=true;P.x=OX_AV;P.z=-9;P.a=Math.PI;ve(0,1.8,-11.75,0,1.25,-15,70)")),
    e('Pánico a bordo', 'Al tomar el avión, cada cual reacciona a su manera.', dentro("AV.panico=1;P.x=OX_AV;P.z=-9.5;P.a=0;ve(.1,1.7,1.5,0,.95,6.5,60)")),
    e('En el aire', 'Los cazas se ponen a tu lado.', `const c=spawnCar('reactor',-1300,-420,Math.PI/2);c.y=170;c.v=55;c.pasaje=40;enterCar(c);P.x=c.x;P.z=c.z;P.y=c.y;cambia.wanted(4);cambia.heat(90);input.a=true;if(typeof VUELO!=='undefined'){Object.assign(VUELO,{c,t:20,paso:4,aire:22});paso(240)}else paso(240);input.a=false;S.hp=100;const g=alturaDe(c.x,c.z),C=()=>CAP.pinta(c.x+38,c.y+9,c.z+34,c.x-6,c.y+3,c.z,58);C();C()`),
  ],
  sonidos: [{ titulo: 'Torre de control', mira: '«Aeronave sin autorización, vuelva a la pista ahora mismo.»', antes: `return ''`, codigo: `const r=await fetch('voces/megafonia_i4hhur.mp3');if(!r.ok)return '';const b=await r.blob();return await new Promise(k=>{const l=new FileReader();l.onload=()=>k(l.result.replace(/^data:[^;]*/,'data:audio/mpeg'));l.readAsDataURL(b)})` }],
  datos: [['Aviones en los que se entra', '0', '6'], ['Pasaje a bordo', '0', 'de 40 a 71']],
  manual: [['Tomar un avión y despegar', 'Remolque, pista y a fondo; empuja la palanca hacia arriba para subir'], ['Volver a la cabina en vuelo', 'Botón azul, encima del rosa'], ['Fluidez en el pasillo, en tu móvil', 'Aquí solo se ha medido en un ordenador']],
};
