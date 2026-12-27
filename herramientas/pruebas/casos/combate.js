// Combate: cobertura, detención por pasos y registro de caídos
(async()=>{const {b,p,errs}=await require('../navegador').abrir('minima');
console.log(await p.evaluate(`(async()=>{paused=true;const L=[],dt=1/30,ok=(c,t)=>L.push((c?'OK    ':'MAL   ')+t);const step=(n,f)=>{for(let i=0;i<n;i++){f&&f(i);paused=false;update(dt);paused=true}};
S.time=12;const limpia=()=>{clearWanted();for(const c of [...cars])if(!c.puesto)removeCar(c);input.x=input.y=0;input.a=false;S.hp=100;P.dead=0;P.stun=0};limpia();
const e=edgeBy('SBG','CAL'),q=laneAt(e,1,e.len*.5),f=Math.atan2(e.dx,e.dz);P.x=q.x;P.z=q.z;P.y=0;P.a=f;step(3);
for(const [i,k] of [[9,0],[14,3],[17,-3],[12,-6]])spawnCar('sedan',q.x+e.dx*i-e.dz*k,q.z+e.dz*i+e.dx*k,f+i);
S.ammo.pistola=99;crime(60);const mios=[];for(let i=0;i<4;i++)mios.push(makeCop(q.x+e.dx*24-e.dz*(i*3-5),q.z+e.dz*24+e.dx*(i*3-5),null));
let n={},mind=99,agachados=0,tapados=0,tiros=0;const s0=Snd.shot;Snd.shot=function(k){tiros++;return s0.apply(this,arguments)};
step(600,i=>{S.hp=100;P.tiro=T;for(const k of mios)if(cops.includes(k)&&k.cob){n[k.cob.modo]=(n[k.cob.modo]||0)+1;if(i>90)mind=Math.min(mind,dist(k,P));if(k.cob.modo==='oculto'&&k.cob.bajo){agachados++;if(tapa(k.cob.ref,P,k))tapados++}}});
ok(n.oculto>200&&n.asoma>200,'se esconden y asoman '+JSON.stringify(n));ok(mind>5,'nadie viene de frente: el más cercano queda a '+mind.toFixed(1)+' m');ok(agachados>50&&tapados/agachados>.85,'agachados tras algo que de verdad los tapa ('+Math.round(tapados/agachados*100)+' %)');ok(tiros>6,'y disparan ('+tiros+')');
let k0;for(let i=0;i<150&&!(k0=mios.find(k=>cops.includes(k)&&parapeto(k)));i++)step(1);if(k0){const h=k0.hp;P.a=camYaw=Math.atan2(k0.x-P.x,k0.z-P.z);ok(!!parapeto(k0),'la bala se la lleva el coche si está agachado')}
// pistoleros
limpia();step(5);P.x=q.x;P.z=q.z;const banda=gang([[q.x+e.dx*22,q.z+e.dz*22],[q.x+e.dx*25-e.dz*4,q.z+e.dz*25+e.dx*4]]);for(const i of [12,17])spawnCar('furgo',q.x+e.dx*i,q.z+e.dz*i,f+1.4);let g={};step(300,()=>{S.hp=100;for(const k of banda)if(k.cob)g[k.cob.modo]=(g[k.cob.modo]||0)+1});ok(g.oculto>30&&g.asoma>30,'los pistoleros también se cubren '+JSON.stringify(g));endGang({thugs:banda});
// detención completa
limpia();step(20);P.x=q.x;P.z=q.z;P.tiro=-99;crime(14);const A=[makeCop(P.x+e.dx*12,P.z+e.dz*12,null),makeCop(P.x+e.dx*13-e.dz*3,P.z+e.dz*13+e.dx*3,null)];let cerca=99,fin=0,fases=[],dinero=S.money;const hp0=S.hp;
step(700,i=>{if(P.dead&&P.arrest&&!fin)fin=i/30;if(fin)return;const r=DET.preso?DET.esposas?5:4:DET.r>4.7?3:DET.r>3.6?2.5:DET.r>2.5?2:DET.r>1.2?1:0;if(fases[fases.length-1]!==r)fases.push(r);if(!DET.preso)for(const k of cops)cerca=Math.min(cerca,dist(k,P))});
ok(fases.join()==='0,1,2,2.5,3,4,5','pasos en orden: manos, nuca, rodilla, otra rodilla, preso, esposas ('+fases+')');ok(cerca>3,'hasta entonces nadie se acerca a menos de '+cerca.toFixed(1)+' m');ok(fin>7&&fin<20,'detenido en '+fin.toFixed(1)+' s');ok(!P.dead&&!wanted&&!P.manosLibres&&!DET.r&&!DET.aros.length,'sale de comisaría sin restos de la postura');
// se puede escapar antes de la segunda rodilla
limpia();P.x=q.x;P.z=q.z;P.y=0;P.tiro=-99;crime(14);makeCop(P.x+6,P.z,null);step(125);const r1=DET.r;input.y=-1;step(45);const v=P.speed;input.y=0;ok(r1>3.6&&v>3&&!DET.preso&&!P.dead,'con una rodilla en el suelo aún se escapa (paso '+r1.toFixed(1)+', corre a '+v.toFixed(1)+')');
// quien dispara no es detenido con educación
limpia();P.x=q.x;P.z=q.z;crime(34);const t=makeCop(P.x+e.dx*15,P.z+e.dz*15,null);P.tiro=T;input.x=1;step(4);ok(!alto(t),'si disparas, responden');
// registro
limpia();step(5);S.ammo={};S.weapon='punos';P.x=q.x;P.z=q.z;const k=makeCop(P.x+1,P.z,null);step(2);knock(k,500,false,{x:0,y:0,z:0,kind:'shot'});step(60);const c=context();ok(c&&c.label==='Registrar','junto al cuerpo sale «'+(c&&c.label)+'»');if(c){c.run();let bajo=9;step(100,()=>{bajo=Math.min(bajo,P.mesh.position.y)});ok(bajo<-.25+groundH(P.x,P.z),'se agacha ('+bajo.toFixed(2)+')')}
ok(S.ammo.pistola>=4&&S.ammo.pistola<=9&&!CAIDOS.length,'el agente suelta la pistola con '+S.ammo.pistola+' balas');ok(!P.ocio&&!P.manosLibres,'y se levanta');
const que={};for(let i=0;i<40;i++){const m=gang([[P.x+1,P.z]])[0];knock(m,500,false,{x:0,y:0,z:0,kind:'shot'});const o=CAIDOS[CAIDOS.length-1];que[o.coge?'arma':o.dinero?'dinero':'balas']=1}ok(que.arma&&que.dinero&&que.balas,'los demás llevan arma, balas o dinero');
return L.join('\\n')})()`));console.log('ERR',[...new Set(errs)].slice(0,5));await b.close()})();
