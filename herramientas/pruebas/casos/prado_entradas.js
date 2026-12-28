// Las tres bajadas al sótano del Prado llevan a la tarjeta andando, con las acciones que ve el jugador y sin colocarlo a mano
(async()=>{const {b,p,errs}=await require('../navegador').abrir('minima');
console.log(await p.evaluate(`(()=>{paused=true;const L=[],r=interiors.prado;
const quieta=()=>{S.hp=100;P.invul=9;for(const q of peds)if(q.room===PRADO_S)q.ido=true};
const anda=(x,z,ag)=>{P.agachado=!!ag;for(let i=0;i<260;i++){const dx=x-(P.x-PRADO_S.ox),dz=z-P.z,d=Math.hypot(dx,dz);if(d<.35){input.y=0;return true}P.a=Math.atan2(dx,dz);cambia.camYaw(P.a);input.x=0;input.y=-1;quieta();paused=false;update(1/30);paused=true}input.y=0;return false};
const haz=re=>{const c=context();if(c&&re.test(c.label)){c.run();for(let i=0;i<40;i++){quieta();paused=false;update(1/30);paused=true}return true}return false};
const donde=()=>{const s=salaDeS(P.x-PRADO_S.ox,P.z);return s?s.id:'fuera'};
const prueba=(n,x,z,pasos)=>{if(P.inside)leave();clearWanted();enter(place('prado'));reiniciaSotano();clearWanted();entraSotano(x,z,Math.PI);let mal='';for(const q of pasos){const ok=q instanceof RegExp?haz(q):typeof q==='string'?donde()===q:anda(...q);if(!ok){const c=context();mal='se para en '+q+' ('+donde()+' '+(P.x-PRADO_S.ox).toFixed(1)+','+P.z.toFixed(1)+' '+(c&&c.label)+')';break}}
L.push((!mal&&PRADO_S.tarjeta?'OK   ':'MAL  ')+n+(mal?': '+mal:''));P.agachado=false};
prueba('Rotonda, conducto del Delfín, gas y dirección',0,12.6,[[-2.4,12.6],[-5,11],[-7,10.6],[-15.5,6.9],/falso fondo/,[-16,6.2],[-18.4,6.2,1],[-18.3,3,1],'s_ducto',[-18.1,-10.5,1],/rejilla/,[-15.6,-10.5,1],'s_gas',[-11.5,-7.4],[-11.5,-4.6],[-7.4,-1],[-4.6,-1],[-3.2,-1.6],/tarjeta/]);
prueba('Trampilla del Taller',-14.2,2.2,[[-11.5,1],[-7.4,-1],[-4.6,-1],[-3.2,-1.6],/tarjeta/]);
prueba('Montacargas',15.2,-8.2,[[12,-7.4],/desde dentro/,[12,-4.6],[7.4,-1],/desde dentro/,[4.6,-1],[-.6,-1.6],/tarjeta/]);
if(P.inside)leave();enter(place('prado'));reiniciaSotano();entraSotano(0,12.6,Math.PI);anda(3.6,12.4);anda(3.6,6);anda(.6,5.4);const antes=haz(/Probar puerta/);L.push((antes&&!puertaS('s_ofi').abierta&&/Delfín/.test($('toast').textContent)?'OK   ':'MAL  ')+'la puerta de la escalera sigue cerrada y da la pista');
return L.join('\\n')})()`));console.log('ERR',[...new Set(errs)].slice(0,4));await b.close();process.exit(0)})().catch(e=>{console.log('MAL '+e.message.slice(0,500));process.exit(1)})
