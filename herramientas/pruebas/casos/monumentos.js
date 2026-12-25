/* Monumentos con modelo propio: geometría sana, dentro de su sitio, y se puede andar y conducir alrededor. */
(async () => {
  const { b, p, errs } = await require('../navegador').abrir('minima', { width: 480, height: 270 });
  const r = await p.evaluate(`(()=>{const R=[];paused=true;const ok=(n,v,d)=>R.push((v?'OK ':'MAL ')+n+' '+(d||''));
    const F=FUENTE_C,L=PALACIO_C;let malos=0,altos=0,max=0;city.traverse(m=>{const g=m.geometry&&m.geometry.attributes.position;if(!g)return;for(const v of g.array)if(!isFinite(v)){malos++;break}});ok('Ningún vértice roto',!malos,malos);
    const cerca=(x,z,rx,rz)=>solids.filter(s=>s.x1>x-rx&&s.x0<x+rx&&s.z1>z-rz&&s.z0<z+rz&&s.h>1);ok('El palacio y la fuente siguen parando',cerca(L.x,L.z,2,2).length>0&&cerca(F.x,F.z,2,2).length>0);
    const limpia=()=>{for(const c of [...cars])removeCar(c)};let dentro=0;for(let k=0;k<8;k++){const a=k*Math.PI/4;P.x=F.x+Math.sin(a)*9.5;P.z=F.z+Math.cos(a)*9.5;P.y=P.vy=0;for(let i=0;i<60;i++){limpia();S.hp=100;const c=Math.atan2(F.x-P.x,F.z-P.z);camYaw=P.a=c;input.y=-1;input.x=0;update(1/30)}input.y=0;if(Math.hypot(P.x-F.x,P.z-F.z)<3)dentro++}ok('No se atraviesa la fuente a pie',!dentro,dentro);
    let tope=0;for(let k=0;k<24;k++){const a=k/24*6.283,x=F.x+Math.sin(a)*12.6,z=F.z+Math.cos(a)*12.6;if(solids.some(s=>x>s.x0-1&&x<s.x1+1&&z>s.z0-1&&z<s.z1+1&&!s.r))tope++}ok('La glorieta queda libre para los coches',!tope,tope);
    const ve=(x,z)=>{camera.position.set(x,3,z);updateGfx(scene,camera,12,5,x,z,false);return CIBELES.gotas.visible};ok('Los chorros solo se dibujan de cerca',ve(205,-90)&&!ve(0,0));
    // la gran puerta: se pasa a pie por los tres huecos y los pilares paran
    const G=PUERTA,c=Math.cos(.3),s=Math.sin(.3),cruza=u=>{P.x=G.x+u*c+5*s;P.z=G.z+u*s-5*c;P.y=P.vy=0;for(let i=0;i<110;i++){limpia();S.hp=100;const a=Math.atan2(-s,c);cambia.camYaw(a);P.a=a;input.y=-1;input.x=0;update(1/30)}input.y=0;return -(P.x-G.x)*s+(P.z-G.z)*c},w=13/7,h=[-2,0,2].map(k=>cruza(k*w)),m=[-3,-1,1,3].map(k=>cruza(k*w));ok('Se pasa por los tres arcos',h.every(v=>v>2.5),h.map(v=>v.toFixed(1)).join(' '));ok('Los pilares paran',m.every(v=>v<0),m.map(v=>v.toFixed(1)).join(' '));
    // Sol y Gran Vía: el reloj da la hora del juego y los edificios y estatuas paran
    const hora=t=>{camera.position.set(-14,3,-10);updateGfx(scene,camera,t,5,-14,-10,false);const r=RELOJ.agujas.slice(0,2).map(a=>((-a.h.rotation.z/6.28318)%1+1)%1);return Math.abs(r[0]*12-t%12)<.01&&Math.abs(r[1]-t%1)<.01};ok('El reloj da la hora',hora(9.5)&&hora(15.25)&&hora(21));
    camera.position.set(200,3,-90);updateGfx(scene,camera,12,5,200,-90,false);ok('Las agujas no se dibujan de lejos',RELOJ.agujas.every(a=>!a.g.visible));
    const libre=[RELOJ,JINETE,GATO_M,RADIO_T,PROA,ROTONDA].filter(q=>!solids.some(s=>q.x>s.x0&&q.x<s.x1&&q.z>s.z0&&q.z<s.z1&&s.h>1)).length;ok('Edificios y estatuas de Sol y Gran Vía paran',!libre,libre);return R})()`.replace('camYaw=P.a=c', 'cambia.camYaw(c);P.a=c'));
  console.log(r.join('\n')); console.log('ERR', JSON.stringify(errs)); await b.close(); process.exit(errs.length || r.some(l => l.startsWith('MAL')) ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
