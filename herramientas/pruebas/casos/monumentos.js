/* Monumentos con modelo propio: geometría sana, dentro de su sitio, y se puede andar y conducir alrededor. */
(async () => {
  const { b, p, errs } = await require('../navegador').abrir('minima', { width: 480, height: 270 });
  const r = await p.evaluate(`(()=>{const R=[];paused=true;const ok=(n,v,d)=>R.push((v?'OK ':'MAL ')+n+' '+(d||''));
    const F=FUENTE_C,L=PALACIO_C;let malos=0,altos=0,max=0;city.traverse(m=>{const g=m.geometry&&m.geometry.attributes.position;if(!g)return;for(const v of g.array)if(!isFinite(v)){malos++;break}});ok('Ningún vértice roto',!malos,malos);
    const cerca=(x,z,rx,rz)=>solids.filter(s=>s.x1>x-rx&&s.x0<x+rx&&s.z1>z-rz&&s.z0<z+rz&&s.h>1);ok('El palacio y la fuente siguen parando',cerca(L.x,L.z,2,2).length>0&&cerca(F.x,F.z,2,2).length>0);
    const limpia=()=>{for(const c of [...cars])removeCar(c)};let dentro=0;for(let k=0;k<8;k++){const a=k*Math.PI/4;P.x=F.x+Math.sin(a)*9.5;P.z=F.z+Math.cos(a)*9.5;P.y=P.vy=0;for(let i=0;i<60;i++){limpia();S.hp=100;const c=Math.atan2(F.x-P.x,F.z-P.z);camYaw=P.a=c;input.y=-1;input.x=0;update(1/30)}input.y=0;if(Math.hypot(P.x-F.x,P.z-F.z)<3)dentro++}ok('No se atraviesa la fuente a pie',!dentro,dentro);
    let tope=0;for(let k=0;k<24;k++){const a=k/24*6.283,x=F.x+Math.sin(a)*12.6,z=F.z+Math.cos(a)*12.6;if(solids.some(s=>x>s.x0-1&&x<s.x1+1&&z>s.z0-1&&z<s.z1+1&&!s.r))tope++}ok('La glorieta queda libre para los coches',!tope,tope);
    const ve=(x,z)=>{camera.position.set(x,3,z);updateGfx(scene,camera,12,5,x,z,false);return CIBELES.gotas.visible};ok('Los chorros solo se dibujan de cerca',ve(205,-90)&&!ve(0,0));return R})()`.replace('camYaw=P.a=c', 'cambia.camYaw(c);P.a=c'));
  console.log(r.join('\n')); console.log('ERR', JSON.stringify(errs)); await b.close(); process.exit(errs.length || r.some(l => l.startsWith('MAL')) ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
