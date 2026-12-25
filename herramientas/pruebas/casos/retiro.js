/* El Retiro: se anda por donde se debe, se sale del agua y las barcas no se salen ni se tocan. */
(async () => {
  const { b, p, errs } = await require('../navegador').abrir('minima', { width: 480, height: 270 });
  const r = await p.evaluate(`(()=>{const R=[];paused=true;const va=(x,z,a,s)=>{for(const c of [...cars])removeCar(c);P.x=x;P.z=z;P.y=P.vy=0;let agua=0;for(let i=0;i<s*30;i++){camYaw=P.a=a;input.y=-1;input.x=0;S.hp=100;update(1/30);agua+=isWater(P.x,P.z)?1:0}input.y=0;return agua};const ok=(n,v,d)=>R.push((v?'OK ':'MAL ')+n+' '+(d||'')+' ('+P.x.toFixed(1)+', '+P.z.toFixed(1)+')');
    va(323.2,-43,0,1.4);ok('El embarcadero se pisa',!isWater(P.x,P.z)&&P.z>-40);va(345,-46,0,4);ok('La barandilla norte para',P.z<-39);va(345,3,Math.PI,4);ok('La barandilla sur para',P.z>-5);const n=va(355,-22,Math.PI/2,6);ok('Se nada y se sale por la escalinata',n>30&&!isWater(P.x,P.z)&&P.x>370);va(379.5,2,Math.PI,5);ok('Se entra en la columnata',P.z<-3);
    P.x=330;P.z=-20;const c=spawnCar('lancha',340,-20,Math.PI/2);enterCar(c);for(let i=0;i<90;i++){input.a=true;update(1/30)}input.a=false;ok('Una lancha no se sale del estanque',isWater(c.x,c.z));exitCar(true);
    let f=0,ch=99;for(let t=0;t<900;t+=.5){const q=BARCAS.filter(k=>k.va).map(k=>ruta(k,t*.042));q.forEach((a,i)=>{if(Math.abs(a[0]-LAKE.x)>LAKE.hw-2||Math.abs(a[1]-LAKE.z)>LAKE.hd-1.5||(a[0]<MUELLE.x1+2&&a[1]<MUELLE.z1+5))f++;for(let j=0;j<i;j++)ch=Math.min(ch,Math.hypot(a[0]-q[j][0],a[1]-q[j][1]))})}ok('Las barcas no chocan con nada',!f&&ch>4,'fuera '+f+', separación mínima '+ch.toFixed(1));
    va(344,198,Math.PI,9);const z1=P.z;ok('El paseo central está libre',z1<176,'desde z 198');va(330,128,0,5);ok('Se entra en el parterre',P.z>134);va(329.5,46,Math.PI,4);ok('Se entra en la rosaleda',P.z<40);
    const farola=PLANTADOS.filter(a=>lampSpots.some(l=>Math.hypot(l[0]-a.x,l[1]-a.z)<.8)).length;ok('Ningún árbol dentro de una farola',!farola&&PLANTADOS.length>90,PLANTADOS.length+' árboles, chocan '+farola);
    va(344,99,Math.PI,7);ok('Se cruza el palacio de cristal de puerta a puerta',P.z<74);va(344,96,0,.1);ok('El punto de entrega de la misión 1 está libre',!isWater(P.x,P.z)&&Math.hypot(P.x-344,P.z-96)<1.5);
    const g=va(341,101,0,9);ok('Se cruza la laguna a nado',g>30&&!isWater(P.x,P.z)&&P.z>114);
    let s=0,cc=99;for(let w=0;w<6.3;w+=.02)for(const c of CISNES){const [x,z]=rutaCisne(c,w);if(!enLaguna(x,z,-.8))s++;for(const t of CIPRESES)cc=Math.min(cc,Math.hypot(t[0]-x,t[1]-z))}ok('Los cisnes no salen ni atraviesan troncos',!s&&cc>.9,'fuera '+s+', al tronco más cercano '+cc.toFixed(1));return R})()`);
  console.log(r.join('\n')); console.log('ERR', errs); await b.close();
})();
