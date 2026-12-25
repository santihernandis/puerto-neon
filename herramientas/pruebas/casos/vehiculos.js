(async()=>{const {b,p,errs}=await require('../navegador').abrir('minima');
console.log(await p.evaluate(`(()=>{paused=true;const L=[],dt=1/30;const step=(n,f)=>{for(let i=0;i<n;i++){f&&f(i);paused=false;update(dt);if(i%10==0)updateHud(1)}};const rel=()=>{input.x=input.y=0;input.a=input.b=input.c=input.d=input.e=false};
const at=(c)=>{if(P.inside)leave();if(P.car)exitCar(true);P.x=c.x+2;P.z=c.z;P.y=0;enterCar(c)};
S.vera=true;
// conducir por Gran Vía
{const e=edgeBy('SBG','CAL'),q=laneAt(e,1,6),c=spawnCar('sedan',q.x,q.z,Math.atan2(e.dx,e.dz));at(c);input.a=true;step(75);rel();L.push('sedan v '+c.v.toFixed(1)+' avance '+Math.hypot(c.x-q.x,c.z-q.z).toFixed(0)+' vera sube '+mate.ride);
 c.v=0;crime(65);let out=0;step(900,()=>{S.hp=100;if(!P.car)out=1});L.push('parado con 3 estrellas: sacado/detenido '+(out||P.dead>0)+' polis '+cops.length+' patrullas '+cars.filter(k=>k.chase).length);step(200);clearWanted()}
// persecución: distancia de patrullas
{P.dead=0;P.stun=0;S.hp=100;const e=edgeBy('RNE','RTE'),q=laneAt(e,1,20),c=spawnCar('deportivo',q.x,q.z,Math.atan2(e.dx,e.dz));at(c);crime(45);let min=1e9,seen=0;const rr=findRoute(c,{x:-480,z:120});L.push('ruta '+rr.length+' tramos');let k=1;step(900,()=>{S.hp=100;c.hp=c.t.hp;P.invul=9;if(!P.car)return;const w=rr[Math.min(k,rr.length-1)];if(Math.hypot(w[0]-c.x,w[1]-c.z)<9)k++;const df=angDiff(Math.atan2(w[0]-c.x,w[1]-c.z),c.a);input.x=clamp(-df*2,-1,1);input.a=Math.abs(df)<.5&&c.v<22;input.b=Math.abs(df)>.9&&c.v>8;for(const s of cars)if(s.chase){seen++;min=Math.min(min,dist(s,c))}});rel();L.push('huida: punto '+k+'/'+rr.length+' patrulla mas cerca '+min.toFixed(1)+' visible '+seen+' sigue en coche '+!!P.car);clearWanted();if(P.car)exitCar(true)}
// puente a la base
{P.dead=0;P.stun=0;const c=spawnCar('sedan',495,57.5,Math.PI/2);at(c);input.a=true;step(130,()=>{S.hp=100;c.hp=c.t.hp;P.invul=9});rel();L.push('puente base x '+c.x.toFixed(0)+' estrellas '+wanted+' en base '+inBase(c.x,c.z));clearWanted();if(P.car)exitCar(true)}
{const c=spawnCar('sedan',-670,167.5,-Math.PI/2);at(c);input.a=true;step(130);rel();L.push('puente aerodromo x '+c.x.toFixed(0)+' z '+c.z.toFixed(0));exitCar(true)}
// caza
{const c=jetHome();c.x=602.75;c.z=170.5;c.a=Math.PI/2;at(c);step(330,i=>{S.hp=100;c.hp=c.t.hp;P.invul=9;input.a=true;input.y=c.v>32?-1:0});L.push('caza altura '+c.y.toFixed(0)+' x '+c.x.toFixed(0)+' v '+c.v.toFixed(0));rel();exitCar();step(20);abreParacaidas();step(60);L.push('paracaidas y '+P.y.toFixed(0)+' abierto '+P.chute);P.y=0;P.air=false;P.chute=false;clearWanted()}
// lancha
{P.x=-80;P.z=430;P.y=0;const c=cars.find(k=>k.type==='lancha'&&k.z<456);at(c);c.a=0;input.a=true;step(160);rel();L.push('lancha z '+c.z.toFixed(0)+' x '+c.x.toFixed(0)+' agua '+isWater(c.x,c.z));exitCar(true);step(5);L.push('a pie en '+P.x.toFixed(0)+','+P.z.toFixed(0)+' agua '+isWater(P.x,P.z))}
// tanque
{clearWanted();const c=cars.find(k=>k.type==='tanque');at(c);const e=spawnCar('sedan',c.x+Math.sin(c.a)*14,c.z+Math.cos(c.a)*14,0);camYaw=c.a;input.e=true;step(60,()=>{S.hp=100;c.hp=c.t.hp});rel();L.push('cañon '+(e.dead||!cars.includes(e)));exitCar(true);clearWanted()}
// rampa
{const r=RAMPS[0],c=spawnCar('deportivo',r.x-Math.sin(r.a)*40,r.z-Math.cos(r.a)*40,r.a);at(c);c.v=34;input.a=true;let my=0;step(90,()=>{my=Math.max(my,c.y)});rel();L.push('rampa salto '+my.toFixed(1));exitCar(true)}
// nadar y muerte
{P.dead=0;P.x=-40;P.z=446;step(30);L.push('nadando agua '+isWater(P.x,P.z));P.x=0;P.z=-10;S.mission=0;P.invul=0;S.armor=0;hurt(500);step(200);L.push('reaparece en '+barrioAt(P.x,P.z)+' hp '+S.hp)}
return L.join('\\n')})()`));console.log('ERR',[...new Set(errs)].slice(0,5));
// migración
await p.evaluate(`started=false;localStorage.setItem(KEY,JSON.stringify({money:7777,hp:80,weapon:'metra',ammo:{metra:90},outfit:1,outfits:[0,1],mission:6,packages:[1,2],garage:['moto'],deals:['cine'],x:300,z:300,time:9,raceBest:55,jobs:2}))`);await p.reload();await p.waitForFunction('typeof started!=="undefined"');await p.evaluate(`$('play').click()`);await p.waitForTimeout(900);
console.log('migra',await p.evaluate(`JSON.stringify({m:S.money,w:S.weapon,mi:S.mission,pk:S.packages.length,g:S.garage,x:P.x|0,z:P.z|0,t:$('toast').textContent})`));await b.close()})()
