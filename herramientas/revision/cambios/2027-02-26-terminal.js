/* Los tejados pasan a ser suelo (se sube trepando) y la terminal del aeropuerto por dentro. El código vale también para la versión anterior. */
const base = `S.time=12;paused=true;P.car&&exitCar(true);clearWanted();for(const c of [...cars])if(!c.puesto)removeCar(c);for(const q of peds.splice(0))scene.remove(q.mesh);Q().peds=0;Q().cars=0;P.stun=P.dead=0;P.ocio=null;S.weapon='punos';P.mesh.visible=true;P.air=false;P.salto=null;P.vx=P.vz=P.vy=0;input.x=input.y=0;input.a=input.b=input.c=false;const paso=n=>{for(let i=0;i<n;i++){paused=false;update(1/60);paused=true}};
const pon=(x,z,a)=>{P.x=x;P.z=z;P.a=a||0;P.y=typeof soporte==='undefined'?0:soporte(x,z,400);P.suelo=P.y;paso(4);return alturaDe(x,z)};
const mira=(dx,y,dz,tx,m,tz,v)=>{const C=()=>CAP.pinta(P.x+dx,y,P.z+dz,P.x+tx,m,P.z+tz,v);C();C()};`;
const e = (titulo, mira, codigo) => ({ titulo, mira, calidad: 'alta', compresion: .34, foco: [50, 50], codigo: `(()=>{${base}${codigo}})()` });
const lugar = (x, y, z, cam, a, v) => `const pide=(x,y,z)=>{P.x=x;P.z=z;P.y=P.suelo=typeof MECANICAS==='undefined'?0:y;P.a=${a || 0};if(typeof MECANICAS!=='undefined'){vaciaV();let t=performance.now()/1000;for(let i=0;i<40;i++){paused=false;update(1/30);avisa('luces',camera,t+=1/30,false);paused=true}}};pide(${x},${y},${z});const C=()=>CAP.pinta(${cam.join(',')},${v || 58});C();C()`;
const X = -1230;
module.exports = {
  titulo: 'Tejados como suelo y terminal del aeropuerto',
  resumen: ['Se sube a cualquier edificio trepando: salta contra la pared y empuja hacia arriba. Correr acelera y saltar otra vez te suelta. Ya no hay ascensores ni «Subir a la azotea».', 'Los tejados son mapa: se anda, se conduce y se aterriza con helicóptero, avión o coche, también en los monumentos.', 'La terminal tiene tres plantas que se recorren, con escaleras mecánicas, dos ascensores, control de seguridad, diez pasarelas, metro y gente haciendo cosas.'],
  escenas: [
    e('Trepar', 'Salta contra cualquier fachada y sube.', `const s=solids.find(s=>s.techo&&s.techo.t==='aguas'&&s.h>14&&s.h<20&&!s.r&&!collide({x:(s.x0+s.x1)/2,z:s.z1+1},.5,0));P.x=(s.x0+s.x1)/2;P.z=s.z1+1;P.y=0;P.a=Math.PI;paso(2);if(typeof intentaTrepar!=='undefined'){input.y=-1;input.c=true;paso(1);input.c=false;paso(66);input.y=0}const g=alturaDe(P.x,P.z),C=()=>CAP.pinta(P.x+3.4,7.2,P.z+3.6,P.x,5.4,P.z,52);C();C()`),
    e('Facturación', 'Cola, mostradores y compañías propias.', lugar(X - 84, 4.4, -164, [X - 84, 6.3, -160.5, X - 92, 5.3, -169])),
    e('Despedida', 'Una familia dice adiós antes del control.', lugar(X - 12, 4.4, -163, [X - 13.5, 6, -161, X - 18.5, 5.3, -165.4], 3.1, 45)),
    e('Llegadas', 'Escaleras mecánicas entre plantas.', lugar(X - 52, 0, -152, [X - 60, 3, -150, X - 40, 3, -160], 1.6)),
    e('Salidas', 'Cubierta ondulada, pilares de color y luz cenital.', lugar(X + 30, 4.4, -164, [X + 40, 7.4, -162, X, 7, -173], 3.1, 62)),
    e('Desde la pista', 'El edificio por fuera, con las pasarelas.', lugar(X + 60, 0, -240, [X + 80, 16, -240, X, 5, -188], 3.1, 60)),
  ],
  sonidos: [],
  datos: [['Edificios a los que se sube', '830', '1.119 de 1.124'], ['Plantas de la terminal que se pisan', '1', '3'], ['Paradas de metro', '12', '13'], ['Techo de vuelo de los aviones', '170 m', '330 m']],
  manual: [['Trepar a un edificio cualquiera del centro y aterrizar en otro', 'Salta contra la pared y empuja hacia arriba; correr acelera'], ['Ir en metro al aeropuerto y pasar el control', 'Pruébalo con un arma en la mano y sin ella'], ['La fluidez en la terminal, en tu móvil', 'Aquí solo se ha medido en un ordenador']],
};
