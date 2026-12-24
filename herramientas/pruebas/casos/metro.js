(async()=>{const q=process.argv[2]||'minima';const {b,p,errs}=await require('../navegador').abrir(q,{width:844,height:390});
const out=await p.evaluate(`(()=>{const L=[];const log=(...a)=>L.push(a.join(' '));paused=true;autoQ=false;S.money=100;S.hp=100;
const st=METRO[0];P.x=st.x;P.z=st.z;P.y=0;const u=(n,f)=>{for(let i=0;i<n;i++){f&&f(i);update(1/30);if(P.dead)break}};
u(3);log('contexto calle:',(context()||{}).label);context().run();u(2);log('dentro',P.inside===METROI,METROI.st.name);
// andar hacia un punto de verdad, con el mando
const ir=(tx,tz,max=600)=>{let n=0;while(n++<max&&Math.hypot(P.x-MX-tx,P.z-tz)>.35){const a=Math.atan2(tx+MX-P.x,tz-P.z);camYaw=a;input.y=-1;input.x=0;update(1/30);if(P.dead||P.inside!==METROI)break}input.y=0;return (n<max?'ok':'ATASCADO')+' ('+(P.x-MX).toFixed(1)+','+P.z.toFixed(1)+') h='+(P.mh||0).toFixed(2)};
log('torno sin pagar',ir(.75,15,120));ir(.75,18.3);u(2);log('ctx',(context()||{}).label);context().run();log('pagado',METROI.pase,S.money);log('torno',ir(.75,15));log('bajar escalera',ir(0,14),ir(0,3));log('andén',ir(10,1.6));
let m=0;while(TR[0].st!=='abierto'&&m++<1500)u(1);u(25);const dq=PUERTAS.map(q=>q+TR[0].x);log('tren abierto',m);log('subir',ir(11.6,1),ir(11.6,-1.6),'tr',P.tr);u(2);log('ctx tren',(context()||{}).label);
const s0=METROI.st.name;m=0;while(METROI.st.name===s0&&m++<2500)u(1);log('viaje a',METROI.st.name,'t',(m/30).toFixed(0)+'s','tr',P.tr,'z',P.z.toFixed(2));m=0;while(TR[0].st!=='abierto'&&m++<900)u(1);u(25);log('dentro del tren aún',P.tr,(P.x-MX-TR[0].x).toFixed(1));
const ps=peds.filter(x=>x.room===METROI);log('viajeros',ps.length,'a bordo',ps.filter(x=>x.tr).length,ps.map(x=>x.m.f).join());
log('bajar',ir(11.6,-1),ir(11.6,1.5),'tr',P.tr);log('subir calle',ir(0,3),ir(0,14.2),ir(.75,15.4),ir(.75,19),ir(0,23.6));u(1);log('ctx',(context()||{}).label);const esp=METROI.st;context().run();u(3);log('fuera',!P.inside,dist(P,esp).toFixed(1),'gente metro',peds.filter(x=>x.room===METROI).length,METROI.g.visible);
// colarse saltando
entraMetro(METRO[3]);u(2);ir(-.75,18.6);camYaw=Math.PI;let k=0;while(P.z>16&&k++<200){input.y=-1;input.c=k%50>5&&k%50<12;update(1/30)}input.y=0;input.c=false;log('colarse',P.z.toFixed(1),METROI.colado,wanted);
// arrollado
ir(0,14);ir(0,3);ir(-5,1);ir(-5,-2,60);log('en la vía h',P.mh,'ctx',(context()||{}).label);const sx=P.x;const c=context();c&&c.run();u(1);log('trepar h',P.mh);ir(-5,-2,60);TR[0].t=Math.min(TR[0].t,.5);S.hp=100;S.armor=0;m=0;while(!P.dead&&m++<900)u(1);log('arrollado',!!P.dead,m);m=0;while(P.dead&&m++<600)update(1/30);u(3);log('revive',!P.dead,!P.inside,METROI.vivo,METROI.g.visible);
// tiros y policía
clearWanted();S.hp=100;entraMetro(METRO[0]);u(2);P.x=MX+3;P.z=2.5;P.mx=undefined;u(2);const v=peds.find(x=>x.room===METROI&&x.m&&x.m.f==='va'&&Math.abs(x.z-2)<2);S.weapon='pistola';S.ammo.pistola=60;for(let i=0;i<8;i++){P.x=v.x+1.5;P.z=v.z;P.mx=undefined;P.a=camYaw=-Math.PI/2;P.cool=0;attack();u(12)}log('herido/caído',v.down,v.dead,v.hp,'huyen',peds.filter(x=>x.room===METROI&&(x.flee>0||x.act)).length,'rags',rags.length);
S.hp=100;crime(40);wanted=2;for(let i=0;i<900;i++){S.hp=100;update(1/30);if(cops.some(c=>c.room===METROI&&c.z<4))break}const cs=cops.filter(c=>c.room===METROI);log('polis dentro',cs.map(c=>(c.x-MX).toFixed(1)+','+c.z.toFixed(1)+','+c.mesh.position.y.toFixed(1)).join(' | '));
// una hora de estación sin nadie atascado
clearWanted();S.hp=100;leave();u(2);entraMetro(METRO[4]);P.x=MX+20;P.z=2.5;P.mx=undefined;const raro=new Set();for(let i=0;i<5400;i++){S.hp=100;update(1/30);for(const p of peds)if(p.room===METROI&&!p.down&&!Number.isFinite(p.x+p.z))raro.add('NaN');}const g=peds.filter(x=>x.room===METROI);log('3 min: viajeros',g.length,g.map(x=>x.m.f+':'+(x.x-MX|0)+','+(x.z|0)).join(' '),[...raro]);
return L.join('\\n')})()`).catch(e=>'EXC '+e.message.slice(0,700));console.log(out);console.log('ERR',[...new Set(errs)].slice(0,6));await b.close()})()
