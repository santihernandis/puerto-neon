/* El conservatorio: portal, ascensor, aula 102 en la esquina oeste, sala de la orquesta, choques, música en marcha y salida. */
(async () => {
  const { b, p, errs } = await require('../navegador').abrir(process.argv[2] || 'minima');
  console.log(await p.evaluate(`(()=>{paused=true;const L=[],ok=(c,t)=>L.push((c?'OK ':'FALLA ')+t),dt=1/30;const G=place('conservatorio'),at=P;
const paso=(n,f)=>{for(let i=0;i<n;i++){S.hp=100;P.stun=0;paused=false;f&&f(i);update(dt)}paused=true};
const boton=t=>{const c=context();if(!c)return 'sin botón';const q=c.label.includes(t)?c:c.also&&c.also.label.includes(t)?c.also:null;if(!q)return 'sale «'+c.label+'»';q.run();return ''};
if(P.car)exitCar(true);clearWanted();
ok(!!G&&!isWater(G.x,G.z)&&!tapado(G.x,G.z,.4),'el portal queda libre');
{const c=context.call?0:0;P.x=G.x+G.nx*.5;P.z=G.z+G.nz*.5;P.vx=P.vz=0;paso(2);const k=context();ok(!!k,'hay botón en el portal: '+(k&&k.label));}
{const u=nearestEdge(G.x+G.nx*40,G.z+G.nz*40);const d=Math.hypot(CONSERVA.x-215,CONSERVA.z-215);ok(d<90,'a '+d.toFixed(0)+' m de la glorieta de Atocha')}
{let x=G.x+G.nx*2,z=G.z+G.nz*2,mal=0;const D=[.689,.7247],N=[-.7247,.689];for(let t=-10;t<10;t+=.5)if(tapado(x+N[0]*t+D[0]*-1.2,z+N[1]*t+D[1]*-1.2,.4))mal++;ok(mal<=4,'la Calle del Doctor Mata se recorre a pie ('+mal+' puntos con obstáculos)')}
enter(G);paso(3);ok(P.inside&&P.inside.planta===0,'se entra a la portería');
const ve=(n,t)=>{P.x=P.inside.asc.x;P.z=P.inside.asc.z;const e=boton(t);paso(2);ok(!e&&P.inside.planta===n&&CO.plantas.filter(q=>q.g.visible).length===1,'ascensor a la planta '+n+' '+e)};
const loco=(nom)=>{let sal=0,den=0;const s=P.inside;for(let k=0;k<60;k++){input.x=Math.cos(k*2.4);input.y=Math.sin(k*2.4);input.b=true;const x=P.x,z=P.z;paso(12);if(Math.hypot(P.x-x,P.z-z)>5)sal++;if(Math.abs(P.x-s.ox)>s.W/2||Math.abs(P.z)>s.D/2)sal++;if(s.boxes.some(q=>P.x>q.x0+.1&&P.x<q.x1-.1&&P.z>q.z0+.1&&P.z<q.z1-.1))den++;const c=camera.position;if(Math.abs(c.x-s.ox)>s.W/2||Math.abs(c.z)>s.D/2||c.y>s.alto)den++}input.x=input.y=0;input.b=false;ok(!sal&&!den,nom+': ni jugador ni cámara atraviesan nada ('+sal+', '+den+')')};
loco('portería');ve(1,'102');loco('primera planta');
{const s=P.inside;P.x=s.ox-5.4;P.z=-7;P.a=0;const ir=(x,z)=>{for(let i=0;i<260&&Math.hypot(s.ox+x-P.x,z-P.z)>.5;i++){cambia.camYaw(Math.atan2(s.ox+x-P.x,z-P.z));input.y=-1;paso(1)}input.y=0;return Math.hypot(s.ox+x-P.x,z-P.z)<.6};const a=ir(-5.4,1.7),c=ir(-1.4,1.7),d=ir(-1.4,6.5);ok(a&&c&&d,'del ascensor al aula 102 andando')}
{const F=CONSERVA.giro,X=CONSERVA.x+Math.cos(F)*12.5+Math.sin(F)*12.6,o=[[1,1],[1,-1],[-1,1],[-1,-1]].map(([a,q])=>CONSERVA.x+Math.cos(F)*12.5*a+Math.sin(F)*12.6*q);ok(Math.abs(X-Math.min(...o))<.01,'el aula 102 está en la esquina oeste del edificio')}
{const n=CO.clase.gente.filter(q=>q.inst==='trombon').length,v=new Set();CO.pc.t=0;paso(200,()=>{v.add(CO.clase.gente[0].vara.toFixed(2))});ok(n===5&&CO.pc.t>4&&v.size>6,n+' trombones; la vara se mueve ('+v.size+' posiciones)')}
P.x=P.inside.asc.x;P.z=P.inside.asc.z;ve(2,'Orquesta');loco('sala Tomás Luis de Victoria');
{const g=CO.orquesta.gente,sec=new Set(g.map(q=>q.sec));CO.po.t=33*CO.po.s;paso(30);const tocan=g.filter(q=>q.on>.5).length;CO.po.t=CO.po.largo-.05;paso(20);const calla=g.filter(q=>q.on>.6).length;let mal=0;for(const l of [CO.orquesta.inst,CO.orquesta.mov])for(const k in l)for(const n of l[k].instanceMatrix.array)if(!isFinite(n))mal++;ok(g.length>=26&&sec.size===12&&tocan>18&&!calla&&!mal,g.length+' personas y '+sec.size+' secciones; tocan '+tocan+' y al acabar callan')
 const o=g.filter(q=>q.inst!=='batuta');let choque=0;for(let i=0;i<o.length;i++)for(let j=0;j<i;j++)if(Math.hypot(o[i].x-o[j].x,o[i].z-o[j].z)<.75)choque++;ok(!choque,'nadie se sienta encima de nadie')}
{CO.po.t=20;avisa('suceso','disparo',P.x,P.z);paso(20);ok(CO.po.t>CO.po.largo&&!CO.orquesta.gente.some(q=>q.on>.6),'un disparo corta la música');CO.po.t=0}
{const fin=CO.po.sec.v1.reduce((a,e)=>Math.max(a,e[0]+e[1]),0);ok(fin===64&&Object.values(CO.po.sec).every(l=>l.every(e=>e[0]+e[1]<=64.01&&e[2]>=26&&e[2]<=100)),'la partitura cuadra en 16 compases')}
P.x=P.inside.asc.x;P.z=P.inside.asc.z;ve(0,'Bajar');P.x=P.inside.ox;P.z=5.5;const e=boton('Salir');paso(5);ok(!e&&!P.inside&&dist(P,G)<6&&!CO.plantas.some(q=>q.g.visible)&&!CO.po.bus,'se sale a la calle del Doctor Mata '+e);
return L.join('\\n')})()`)); console.log('ERR', [...new Set(errs)].slice(0, 4)); await b.close();
})();
