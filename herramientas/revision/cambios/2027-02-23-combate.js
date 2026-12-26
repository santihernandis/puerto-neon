/* Combate con cobertura, detención por pasos y registro. El código vale también para la versión anterior. */
const fs = require('fs'), path = require('path'), { frases } = require('../../voces/frases.js');
const base = `S.time=12;paused=true;P.car&&exitCar(true);clearWanted();for(const c of [...cars])if(!c.puesto)removeCar(c);for(const r of [...rags])if(!r.player)dropRag(rags.indexOf(r));for(const q of peds.splice(0))scene.remove(q.mesh);S.hp=100;P.dead=P.stun=P.y=0;P.ocio=null;if(typeof sueltaDet!=='undefined')sueltaDet();input.x=input.y=0;input.a=false;P.mesh.visible=true;
const e=edgeBy('SBG','CAL'),q=laneAt(e,1,e.len*.5),f=Math.atan2(e.dx,e.dz);P.x=q.x;P.z=q.z;P.a=f;const paso=(n,g)=>{for(let i=0;i<n;i++){if(g&&g(i))return;paused=false;update(1/30);paused=true}};const pon=(i,k)=>[q.x+e.dx*i-e.dz*k,q.z+e.dz*i+e.dx*k];
const mira=(o,a,d,y,m,v)=>{const C=()=>CAP.pinta(o.x+Math.sin(a)*d,y,o.z+Math.cos(a)*d,o.x,m,o.z,v);C();C()};`;
const e = (titulo, mira, codigo) => ({ titulo, mira, calidad: 'media', compresion: .34, foco: [50, 50], codigo: `(()=>{${base}${codigo}})()` });
const tiroteo = `S.ammo.pistola=99;for(const [i,k] of [[9,0],[14,3],[17,-3],[12,-6]])spawnCar('sedan',...pon(i,k),f+i);crime(40);const A=[-5,-2,1,4].map(k=>makeCop(...pon(24,k),null));`;
const detiene = k => `P.tiro=-99;crime(14);makeCop(...pon(11,0),null);makeCop(...pon(12,-3),null);const det=typeof DET==='undefined'?null:DET;paso(det?420:40,()=>det&&(${k}));mira(P,P.a+.75,4.4,1.7,.95,38);`;
const muestra = (q, titulo, i) => { const x = frases.filter(y => y.quien === q)[i]; return { titulo, mira: '«' + x.texto + '»', antes: `return ''`, codigo: `const r=await fetch('voces/${x.id}.mp3');if(!r.ok)return '';const b=await r.blob();return await new Promise(k=>{const l=new FileReader();l.onload=()=>k(l.result.replace(/^data:[^;]*/,'data:audio/mpeg'));l.readAsDataURL(b)})` }; };
module.exports = {
  titulo: 'Combate, detención y registro',
  resumen: ['Quien dispara busca un coche o una esquina, se agacha, asoma para tirar y cambia de sitio. Si está agachado, el coche se lleva tus balas; si te cubres tú, también.', 'La detención va por pasos: alto, manos arriba, manos a la nuca, una rodilla, la otra y esposas. Hasta la segunda rodilla puedes escapar.', 'Los caídos que iban armados se pueden registrar. La policía siempre suelta una pistola con pocas balas.', 'Con una estrella la policía no dispara si tú no disparas.'],
  escenas: [
    e('A cubierto', 'Los agentes se parapetan tras los coches en vez de venir de frente.', tiroteo + `let k;paso(200,i=>{S.hp=100;P.tiro=T;k=cops.find(o=>o.cob&&o.cob.modo==='oculto'&&o.cob.bajo);return i>80&&k});k=k||cops[0]||A[0];const h=Math.atan2(P.x-k.x,P.z-k.z);mira(k,h+1.9,5,2.1,.9,40)`),
    e('Asomando', 'Se levantan lo justo para tirar.', tiroteo + `let k;paso(260,i=>{S.hp=100;P.tiro=T;k=cops.find(o=>o.cob&&o.cob.modo==='asoma'&&o.aim);return i>110&&k});k=k||cops[0]||A[0];const h=Math.atan2(P.x-k.x,P.z-k.z);mira(k,h+1.5,4.5,1.9,1,40)`),
    e('El alto', 'Rodillas flexionadas, hombros encogidos y las dos manos en la pistola.', `P.tiro=-99;crime(34);const k=makeCop(...pon(8,0),null);paso(50);mira(k,k.a+1.1,3.2,1.6,1.1,38)`),
    e('Manos a la nuca', 'Las manos suben poco a poco.', detiene('det.r>=3.55')), e('Una rodilla', 'Aún se puede escapar.', detiene('det.r>=4.65')),
    e('Esposas', 'Un agente da la vuelta por detrás mientras el otro apunta.', detiene('det.esposas>1.4')),
    e('Registrar', 'Se acerca, se arrodilla y palpa el cuerpo.', `const k=makeCop(...pon(1.2,.3),null);paso(2);knock(k,500,false,{x:0,y:0,z:0,kind:'shot'});paso(60);const c=context();if(c&&c.label==='Registrar'){c.run();paso(34)}mira(P,P.a+.8,3.4,1.9,.5,40)`),
  ],
  sonidos: [muestra('agente', 'Agente', 0), muestra('agenta', 'Agente', 0), muestra('maton', 'Pistolero', 0)],
  datos: [['Distancia a la que se quedan los agentes en un tiroteo', '7 m, de frente', '11 m o más, a cubierto'], ['Tiempo mínimo hasta quedar detenido', '1,3 s', '11 s, con 5 s para escapar'], ['Frases con voz grabada', '308', '342']],
  manual: [['Tiroteo con tres estrellas', 'Mira si se cubren y si la dificultad te parece justa'], ['Dejarte detener', 'Quédate quieto con una estrella y mira la secuencia entera'], ['Escapar en el último momento', 'Muévete con una rodilla en el suelo'], ['Registrar un cuerpo', 'Acércate a un agente o pistolero caído y pulsa el botón']],
};
