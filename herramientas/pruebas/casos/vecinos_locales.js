(async()=>{const {b,p,errs}=await require('../navegador').abrir('minima');
console.log(await p.evaluate(`(()=>{paused=true;const L=[],dt=1/30;const step=n=>{for(let i=0;i<n;i++){skipTalk();P.invul=9;S.hp=100;paused=false;update(dt);if(i%10==0)updateHud(1)}};
const go=(x,z)=>{if(P.inside)leave();P.x=x;P.z=z;P.y=0};
S.vera=true;S.mission=3;
for(const v of VECINOS)for(let n=0;n<3;n++){go(v.x+1.2,v.z+1.2);const c=context();if(!c||!c.label.startsWith('Hablar'))L.push('contexto '+v.id+' '+(c&&c.label));talkVecino(v);skipTalk();const m0=mission;if(!m0){L.push('sin encargo '+v.id+n);continue}let k=0;while(mission===m0&&k++<150){if(m0.thugs){for(const q of m0.thugs)if(!q.down)knock(q,9999,false,{x:1,y:1,z:0,kind:'shot'})}else if(m0.k){go(m0.k.x+1,m0.k.z)}else{const pl=places.find(q=>q===m0.target);if(pl&&!P.inside)enter(pl);else if(!P.inside)go(m0.target.x+1,m0.target.z)}step(4)}L.push(v.id+' '+(n+1)+' -> '+S.arcs[v.id]+' '+m0.d.name+' '+$('toast').textContent.replace(/\\n/g,' '))}
if(P.inside)leave();clearWanted();
S.weapon='punos';for(const f of [hablar,provocar,atracar])for(let i=0;i<4;i++){let q=peds.find(k=>!k.thug&&!k.down&&!k.act&&!isWater(k.x,k.z)&&!k.keep);if(!q){spawnPed(false);step(3);continue}P.x=q.x+1;P.z=q.z;const c=context();for(let n=0;n<5;n++){if(!peds.includes(q)||q.thug)break;f(q);step(20)}L.push(f.name+' '+q.gen+' ctx '+(c&&c.label)+' => '+(q.thug?'pelea':q.act?q.act.k:'-')+(mission?' ENCARGO '+mission.d.name:''));if(mission)failMission('');step(3)}
clearWanted();
// metro, trenes, arena, locales
for(const m of METRO){go(m.x+Math.sin(m.a||0)*2.6,m.z+Math.cos(m.a||0)*2.6);const c=context();if(!c||!/metro/i.test(c.label))L.push('METRO '+m.name+' contexto '+(c&&c.label))}
{const a=METRO[0];S.money=500;openMetro(a);[...$('panel').querySelectorAll('button')][3].click();L.push('metro a '+barrioAt(P.x,P.z)+' libre '+!isWater(P.x,P.z))}
for(const t of TRAINS){travel(t[1+1],t[3],t[4],'');L.push('tren '+t[0]+' -> '+P.x.toFixed(0)+','+P.z.toFixed(0)+' agua '+isWater(P.x,P.z)+' base '+inBase(P.x,P.z))}
place('carboneria').cerrada=null; // con candado hasta la misión 22: aquí se abre para probarla también
for(const pl of places){if(pl.drive||pl.andando)continue; // la panadería es parte de la calle: la prueba «panaderia» la recorre a pie
clearWanted();go(pl.x,pl.z);enter(pl);const r=P.inside;const out=[];for(const [x,z] of [[0,-1.8],[0,-5],[-7,-3],[9,-5.5],[0,-9]]){P.x=r.ox+x;P.z=r.oz+z;const c=context();out.push(c?c.label:'-')}P.x=r.ox;P.z=r.oz-1.8;const c=context();if(c&&!/Pizarra/.test(c.label)){c.run();const n=$('panel').querySelectorAll('button').length;out.push(n+' botones');closePanel()}S.weapon='pistola';S.ammo.pistola=50;const cl=robbable();if(cl){startRob(cl);const m=S.money;for(let i=0;i<450&&rob;i++){P.invul=9;S.hp=100;update(dt)}out.push('robo '+(S.money-m))}else out.push('sin robo');for(const k of [...cops])if(k.room){}clearWanted();step(2);L.push(pl.id+': '+out.join(' | '));if(P.inside)leave()}
clearWanted();go(ARENA.x,ARENA.z);const ac=context();L.push('arena '+(ac&&ac.label));openArena();$('panel').querySelector('button').click();const m0=mission;let k=0;while(mission===m0&&k++<80){for(const q of m0.thugs)if(!q.down)knock(q,9999,true,{x:1,y:1,z:0,kind:'shot'});step(4)}L.push('arena victorias '+S.arena+' buscado '+wanted);
swapHero();L.push('heroe '+S.hero);swapHero();
return L.join('\\n')})()`));console.log('ERR',[...new Set(errs)].slice(0,5));await b.close()})()
