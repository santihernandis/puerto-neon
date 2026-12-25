/* Semáforos: un solo verde por cruce, nadie entra en rojo y el tráfico denso no se bloquea.   node semaforos.js LAT,VIL */
(async () => {
  const { b, p, errs } = await require('../navegador').abrir('baja', { width: 320, height: 180 });
  console.log(await p.evaluate(`(()=>{const R=[],ok=(n,v,d)=>R.push((v?'OK ':'MAL ')+n+' '+d);paused=true;autoQ=false;S.time=12;const D=1/20;
    ok('Hay semáforos con sus luces',SEM.length>=20&&LAMP.focos.length>=SEM.length*2&&LAMP.focos.every(f=>f.h>-5),SEM.length+' cruces, '+LAMP.focos.length+' cajas');
    for(const id of ${JSON.stringify((process.argv[2] || 'LAT,VIL').split(','))}){if(P.car)exitCar(true);for(const c of [...cars])if(!c.aparcado)removeCar(c);for(const q of peds.splice(0))scene.remove(q.mesh);
      const n=NODES[id],s=n.sem,b0=s.brazos[0],q=edgePt(b0.e,b0.dir>0?b0.e.len-n.cl-12:n.cl+12,b0.e.hw+2);P.x=q.x;P.z=q.z;ENTORNO.x=1e9;for(let i=0;i<60;i++)spawnTraffic();
      let v=0,vn=0,rojos=0,pasan=0,dobles=0,cambios=0,peor=0;const verdes=new Set();
      for(let i=0;i<2400;i++){cambia.T(T+D);S.hp=100;const i0=s.i;for(const c of [...cars]){if(!cars.includes(c))continue;if(!c.ai){moveCar(c,D);continue}const a=c.ai,e=a.e,m=a.dir>0?e.b:e.a,q0=a.q.length,huye=a.modo;trafficAI(c,D);if(!c.ai)continue;if(!q0&&c.ai.q.length&&m.sem){pasan++;if(!huye&&luzDe(m,e)==='rojo'&&m.sem.t>.3)rojos++}if(cars.includes(c))moveCar(c,D)}
        renuevaTrafico(D);avisa('vida',D);if(s.i!==i0)cambios++;const g=s.brazos.filter(x=>luzDe(n,x.e)!=='rojo');if(g.length>1)dobles++;if(g[0]&&s.f==='verde')verdes.add(g[0].e.name);
        let par=0;for(const c of cars)if(c.ai){v+=Math.abs(c.v);vn++;c.quieto_=Math.abs(c.v)<.5?(c.quieto_||0)+D:0;if(c.quieto_>40)par++}if(i>1200)peor=Math.max(peor,par)}
      const total=cars.filter(c=>c.ai).length;ok(id+' · nunca dos calles en verde',!dobles,dobles);ok(id+' · el turno cambia y da paso a más de una calle',cambios>3&&verdes.size>1,cambios+' cambios, '+[...verdes].join(' / '));ok(id+' · casi nadie se salta el rojo',pasan>20&&rojos<=pasan*.03,rojos+' de '+pasan);ok(id+' · el tráfico no se bloquea',peor<=total*.25&&v/vn>2.8,(v/vn*3.6).toFixed(0)+' km/h; más de 40 s parados, como mucho '+peor+' de '+total)}
    return R.join('\\n')})()`)); console.log('ERR', errs); await b.close();
})();
