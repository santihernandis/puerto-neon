(async()=>{const who=+process.argv[2];const {b,p,errs}=await require('../navegador').abrir('baja');await p.setViewportSize({width:640,height:360});
await p.evaluate(`VIDA.rapido=true;S.vera=true;1`);
const ids=await p.evaluate(`VIDAS.filter(v=>v.who===${who}).map(v=>v.id)`).then(l=>process.argv[3]?l.filter(i=>process.argv[3].split(',').includes(i)):l);
for(const id of ids){await p.evaluate(`pruebaVida('${id}')`);await p.waitForFunction('!VIDA.cambia');
 const r=await p.evaluate(`(()=>{paused=false;let mw=0;for(let i=0;i<100;i++){update(1/30);mw=Math.max(mw,wanted);if(i%5==0)updateHud(1)}paused=true;renderer.render(scene,camera);return [S.hero,VIDA.v&&VIDA.v.id,P.pose,P.inside&&P.inside.id,P.car&&P.car.type,wanted,Math.round(P.x)+','+Math.round(P.z)+','+Math.round(P.y),S.time.toFixed(1),S.hp,isWater(P.x,P.z),$('sub').textContent.slice(0,30),bubbles.length].join(' | ')})()`);
 console.log(id,'→',r);await p.screenshot({path:require('../navegador').SALIDA+'/vv_'+id+'.png'});}
console.log('ERR',[...new Set(errs)].slice(0,6));await b.close()})()
