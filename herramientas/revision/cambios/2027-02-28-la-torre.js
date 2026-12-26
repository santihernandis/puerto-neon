/* Misiones 13 a 17: el Consorcio Almena, el avión y la torre. El código vale también para la versión anterior, donde la torre sigue entera. */
const base = `S.time=12;paused=true;P.car&&exitCar(true);clearWanted();for(const c of [...cars])if(!c.puesto)removeCar(c);for(const q of peds.splice(0))scene.remove(q.mesh);Q().peds=0;Q().cars=0;P.stun=P.dead=0;P.ocio=null;S.weapon='punos';P.mesh.visible=true;P.air=false;P.salto=null;P.vx=P.vz=P.vy=0;input.x=input.y=0;input.a=input.b=input.c=false;const paso=n=>{for(let i=0;i<n;i++){paused=false;update(1/60);paused=true}};
const pon=(x,z,a)=>{P.x=x;P.z=z;P.a=a||0;P.y=typeof soporte==='undefined'?0:soporte(x,z,400);P.suelo=P.y;paso(4);return alturaDe(x,z)};
const mira=(dx,y,dz,tx,m,tz,v)=>{const C=()=>CAP.pinta(P.x+dx,y,P.z+dz,P.x+tx,m,P.z+tz,v);C();C()};`;
const e = (titulo, mira, codigo) => ({ titulo, mira, calidad: 'alta', compresion: .34, foco: [50, 50], codigo: `(()=>{${base}${codigo}})()` });
const torre = (fase, dx, y, dz, ty, v) => `const q={x:15.5,z:-514};P.x=q.x+60;P.z=q.z+75;P.y=0;P.mesh.visible=false;paso(4);if(typeof ponRota!=='undefined'){${fase === 'golpe' ? 'S.torre=0;revienta(q.x,sede().golpe,q.z);paso(9)' : 'S.torre=' + fase + ';ponRota(' + fase + ');paso(4)'}}const g=alturaDe(q.x,q.z),C=()=>CAP.pinta(q.x+${dx},${y},q.z+${dz},q.x,${ty},q.z,${v});C();C()`;
module.exports = {
  titulo: 'El Consorcio, el avión y la torre',
  resumen: ['Cinco misiones nuevas, de la 13 a la 17: la oferta por la taberna, la azotea de la torre, la venganza, el aeropuerto y el vuelo.', 'La villana es Regina Almena, con cara y voz propias. Su consejo de administración va en el avión contigo.', 'Apuntas a la torre, saltas y el avión sigue solo. La torre queda en obras, con andamios, redes y grúa, y se guarda en tu partida.'],
  escenas: [
    e('El choque', 'Fuego, cascotes y humo a dos tercios de altura.', torre('golpe', -90, 165, 110, 145, 50)),
    e('En obras', 'Andamios, redes y grúa que se mueve.', torre(2, -78, 172, 90, 160, 55)),
    e('Al pie', 'Valla, casetas y letrero.', torre(2, -24, 5, 30, 7, 60)),
    e('Regina Almena', 'La dueña de todo, en primera clase.', `if(!LOOKS.regina){P.x=15;P.z=-480;const C=()=>CAP.pinta(15,3,-470,15,3,-490,50);C();C();return}const X=15,Z=-478,m=makeActor('regina');const o=m.body||m.g||m.mesh||m;o.position.set(X,0,Z);o.rotation.y=.35;scene.add(o);P.x=X+30;P.z=Z;paso(2);const C=()=>CAP.pinta(X+.45,1.3,Z+1.5,X,1.16,Z,36);C();C()`),
  ],
  sonidos: [{ titulo: 'Regina Almena', mira: '«Todo se vende. Lo único que cambia es cuánto duele.»', antes: `return ''`, codigo: `const r=await fetch('voces/regina_u4zeqo.mp3');if(!r.ok)return '';const b=await r.blob();return await new Promise(k=>{const l=new FileReader();l.onload=()=>k(l.result.replace(/^data:[^;]*/,'data:audio/mpeg'));l.readAsDataURL(b)})` }],
  datos: [['Misiones', '12', '17'], ['Frases con voz', '355', '398']],
  manual: [['La misión 17 entera', 'En «Probar misiones» puedes ir directo. Mira si da tiempo a apuntar y saltar'], ['La misión 14, trepando', 'Son 207 metros a pulso, o en helicóptero'], ['Si la dificultad de la 15 es justa', 'Tres sitios con el reloj en marcha']],
};
