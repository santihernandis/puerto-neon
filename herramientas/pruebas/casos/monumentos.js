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
    const libre=[RELOJ,JINETE,GATO_M,RADIO_T,PROA,ROTONDA].filter(q=>!solids.some(s=>q.x>s.x0&&q.x<s.x1&&q.z>s.z0&&q.z<s.z1&&s.h>1)).length;ok('Edificios y estatuas de Sol y Gran Vía paran',!libre,libre);
    // palacio y catedral: a la vista desde la calle, se llega andando a sus puertas y el resto para
    const anda=(x,z,X,Z)=>{P.x=x;P.z=z;P.y=P.vy=0;for(let i=0;i<260&&Math.hypot(P.x-X,P.z-Z)>1.2;i++){limpia();S.hp=100;const a=Math.atan2(X-P.x,Z-P.z);cambia.camYaw(a);P.a=a;input.y=-1;input.x=0;update(1/30)}input.y=0;return Math.hypot(P.x-X,P.z-Z)},L1=places.find(q=>q.id==='palacio'),L2=places.find(q=>q.id==='catedral');const d1=anda(-212,-22,L1.x,L1.z),d2=anda(-212,58,L2.x,L2.z);ok('Se llega andando a palacio y catedral',d1<1.3&&d2<1.3,d1.toFixed(1)+' '+d2.toFixed(1));
    ok('Se entra al patio por la verja abierta',anda(-234,29,-248,29)<1.3);ok('Palacio, catedral y estatuas paran',[[-258,-22],[-256,58],[-226,-42],[-226,-7],[-226,27],[-226,73],[-241,18]].every(q=>solids.some(s=>q[0]>s.x0&&q[0]<s.x1&&q[1]>s.z0&&q[1]<s.z1&&s.h>1)));
    // plaza porticada y mercado: los dos pasos y los soportales están libres, y los edificios y la estatua paran
    const e1=anda(-74,14,-74,38),e2=anda(-74,86,-74,62),e3=anda(-94,33.3,-54,33.3);ok('Se entra a la plaza por los dos pasos y se anda bajo los soportales',e1<1.3&&e2<1.3&&e3<1.3,[e1,e2,e3].map(v=>v.toFixed(1)).join(' '));
    ok('La plaza, su estatua y el mercado paran',[[-74,50],[-54,27],[-94,72],[-104,50],[-44,50],[-131,48]].every(q=>solids.some(s=>q[0]>s.x0&&q[0]<s.x1&&q[1]>s.z0&&q[1]<s.z1&&s.h>1)));
    // museo y estación: puertas al alcance y edificios que paran
    const pm=places.find(q=>q.id==='prado'),pa=places.find(q=>q.id==='atocha'),g1=anda(212,105,pm.x,pm.z),g2=anda(222,226,pa.x,pa.z);ok('Se llega andando a las puertas del museo y de la estación',g1<1.5&&g2<1.5,g1.toFixed(1)+' '+g2.toFixed(1));
    ok('Museo, su estatua, nave y alas de la estación paran',[[240,80],[240,130],[222,114],[222,255],[195,255],[249,255]].every(q=>solids.some(s=>q[0]>s.x0&&q[0]<s.x1&&q[1]>s.z0&&q[1]<s.z1&&s.h>1)));
    // templo, plaza de la cometa y teatro
    const t1=anda(-272,-150,-272,-179),t2=anda(-160,-156,-160,-179),t3=anda(-184,-20,-154,-20);ok('Se cruza la puerta del templo, se entra en la plaza desde la calle y se pasa ante el teatro',t1<1.3&&t2<1.3&&t3<1.3,[t1,t2,t3].map(v=>v.toFixed(1)).join(' '));
    ok('Templo, monumento, rascacielos y teatro paran',[[-272,-186],[-274.4,-173],[-160,-189],[-160,-231],[-168,-4]].every(q=>solids.some(s=>q[0]>s.x0&&q[0]<s.x1&&q[1]>s.z0&&q[1]<s.z1&&s.h>1)));
    // banco, basílica, ruedo y torres
    const pb=places.find(q=>q.id==='banco'),b1=anda(158,-66,pb.x,pb.z),b2=anda(-188,177,-229,177),b3=anda(306,-206,306,-246);ok('Se llega al banco, a la basílica desde la calle y a la arena por la puerta grande',b1<1.5&&b2<1.5&&b3<1.5,[b1,b2,b3].map(v=>v.toFixed(1)).join(' '));
    ok('Banco, basílica, gradas y las cuatro torres paran',[[158,-40],[-245,178],[332,-246],[280,-246],[125,-323],[151,-323],[177,-323],[203,-323]].every(q=>solids.some(s=>q[0]>s.x0&&q[0]<s.x1&&q[1]>s.z0&&q[1]<s.z1&&s.h>1)));
    // glorietas: se pasa bajo los dos arcos y las fuentes paran
    const ar=u=>{const c=Math.cos(.5),n=Math.sin(.5),P=v=>[-150+u*c-v*n,220+u*n+v*c],a=P(-6),e=P(6);return anda(a[0],a[1],e[0],e[1])},g3=ar(-2),g4=ar(2);ok('Se pasa andando bajo los dos arcos de la puerta de los oficios',g3<1.3&&g4<1.3,g3.toFixed(1)+' '+g4.toFixed(1));
    ok('La fuente de la barquera, la columna y los tres machones paran',[[195,45],[212,-200],[-150,220],[-153.5,218.1],[-146.5,221.9]].every(q=>solids.some(s=>q[0]>s.x0&&q[0]<s.x1&&q[1]>s.z0&&q[1]<s.z1&&s.h>1)));return R})()`.replace('camYaw=P.a=c', 'cambia.camYaw(c);P.a=c'));
  console.log(r.join('\n')); console.log('ERR', JSON.stringify(errs)); await b.close(); process.exit(errs.length || r.some(l => l.startsWith('MAL')) ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
