// Terminal del aeropuerto: plantas que se pisan, lo que se mueve, la gente y la parada de metro
(async()=>{const {b,p,errs}=await require('../navegador').abrir('baja');
console.log(await p.evaluate(`(()=>{paused=true;const L=[],dt=1/30,ok=(c,t)=>L.push((c?'OK    ':'MAL   ')+t);S.time=12;SIGUE.libre=true;let T0=performance.now()/1000;const paso=n=>{for(let i=0;i<n;i++){paused=false;update(dt);avisa('luces',camera,T0+=dt,false);paused=true}};
const pon=(x,y,z,a)=>{input.x=input.y=0;input.b=input.c=false;P.run=P.bWas=false;P.car=null;P.air=false;P.trepa=P.salto=P.deseq=null;P.stun=0;P.vx=P.vz=P.vy=P.wg=0;P.x=x;P.z=z;P.y=P.suelo=y;P.a=a;cambia.camYaw(a);S.hp=100},anda=n=>{input.y=-1;paso(n);input.y=0},PI=Math.PI,en=(y,t)=>Math.abs(P.y-y)<(t||.15),q=()=>'(x'+(P.x-CX).toFixed(0)+' y'+P.y.toFixed(1)+' z'+P.z.toFixed(0)+')';
Q().peds=0;pon(CX+34,0,-140,PI);anda(150);
pon(CX-45.4,.1,-159.05,PI/2);paso(260);ok(en(4.4),'la escalera mecánica te sube sin andar '+q());
pon(CX-35,4.4,-157.45,-PI/2);anda(12);paso(260);ok(P.y<.3,'y la de al lado te baja '+q());
{const a=ASCENSORES[0];pon(a.x,0,a.z,PI);paso(4);const c=primera('acción en la calle');c&&c.run();paso(170);const arriba=en(4.4);anda(30);ok(c&&arriba&&P.z<a.z-1.2&&en(4.4),'el ascensor te lleva dentro y se sale andando '+q());pon(a.x,0,a.z+2.4,PI);anda(30);const cerrado=P.z>a.z+1;const l=primera('acción en la calle');l&&l.run();paso(170);anda(25);ok(cerrado&&l&&/Llamar/.test(l.label)&&P.z<a.z+1,'abajo está cerrado hasta que lo llamas')}
pon(CX-28,4.4,-162,0);anda(60);ok(P.z<-160.3&&en(4.4),'la barandilla no deja caerse '+q());
pon(CX+2,4.4,-166,PI);S.weapon='punos';anda(70);const airside=P.z<-172;pon(CX+40,4.4,-169,PI);anda(60);ok(airside&&P.z>-171,'al lado de pistas solo se pasa por los arcos');
pon(CX-35.5,4.4,-177.05,PI/2);anda(120);ok(en(9.2),'segunda escalera hasta el mirador '+q());
{let n=0,mal='';for(const e of EMBARQUES){pon(e+9.5,4.4,-185,PI);anda(30);P.a=Math.atan2(-4.9,-35.2);cambia.camYaw(P.a);anda(230);if(P.z<-217&&en(4.45))n++;else mal+=' '+(e-CX)+q()}ok(n===10,'se recorren '+n+' de 10 pasarelas'+mal)}
{pon(CX-12,4.4,-163,PI);paso(10);const f=k=>VJ.flujo.filter(p=>p.v&&p.v.f===k).length,c0=f('cola');paso(1800);const c1=f('cola'),p1=f('puerta');ok(c0>=3&&p1>=2&&VJ.flujo.length>=6,'la cola avanza y la gente llega a su puerta (cola '+c0+'→'+c1+', esperando '+p1+')');
const t=tardon();let n=0;while(n++<1800&&!t.v.d)paso(1);ok(t.v.d,'quien pierde el vuelo llega a su puerta en '+(n/30).toFixed(0)+' s');ok(GRUPOS.filter(g=>g.on).length>=8,'hay '+GRUPOS.filter(g=>g.on).length+' escenas a la vez: despedidas, reclamaciones, café');
const mal=peds.filter(p=>p.deT&&Math.abs((p.y||0)-soporte(p.x,p.z,(p.y||0)+.1))>.4).length;ok(!mal,'nadie flota ni se hunde')}
{const k=makeCop(CX-40,-150,null);let m=0;while(m++<700&&!(k.y>4.3)){cambia.wanted(2);cambia.heat(12);S.hp=100;P.dead=0;P.arrest=0;paso(1)}ok(k.y>4.3,'la policía sube a por ti por la escalera ('+(m/30).toFixed(0)+' s)')}
cambia.wanted(0);cambia.heat(0);for(const k of cops.splice(0))scene.remove(k.mesh);const st=METRO.find(m=>m.name==='Aeropuerto');ok(st&&PARADAS.some(p=>p[0]==='Aeropuerto'),'hay parada de metro');pon(st.x,0,st.z+2,PI);paso(2);S.money=50;const c=primera('acción en la calle')||{};entraMetro(st);paso(60);ok(P.inside===METROI&&METROI.i===PARADAS.findIndex(p=>p[0]==='Aeropuerto'),'se baja al andén del aeropuerto');
return L.join('\\n')})()`));console.log('ERR',[...new Set(errs)].slice(0,5));await b.close();process.exit(0)})().catch(e=>{console.log(e.message.slice(0,500));process.exit(1)});
