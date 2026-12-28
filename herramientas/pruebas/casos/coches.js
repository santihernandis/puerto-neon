/* Los coches de calle: modelo válido, ruedas en el suelo, se conducen, se abollan, se reparan, salen en el tráfico y se venden. */
(async () => {
  const { b, p, errs } = await require('../navegador').abrir(process.argv[2] || 'minima', { width: 480, height: 270 });
  console.log(await p.evaluate(`(()=>{paused=true;const L=[],ok=(c,t)=>L.push((c?'OK ':'FALLA ')+t);Q().cars=Q().peds=0;for(const c of [...cars])removeCar(c);for(const k of [...peds])scene.remove(k.mesh);peds.length=0;clearWanted();if(P.inside)leave();
const T=Object.keys(COCHES);ok(T.length===20,'son 20 modelos nuevos');ok(new Set(T.map(k=>COCHES[k].name)).size===20&&T.every(k=>COCHES[k].clase&&COCHES[k].price>0&&COCHES[k].colores.length>3),'cada uno con nombre, clase, precio y colores propios');
const paso=(s,f)=>{for(let i=0;i<s*30;i++){S.hp=100;P.stun=0;paused=false;f&&f(i);update(1/30)}paused=true};
const siluetas=new Set();let mal=[],suelo=[],caja=[];const todos=T.concat('sedan','taxi','poli','deportivo','furgo','blindado');
for(const k of todos){const c=spawnCar(k,900,900,0),u=c.mesh.userData,m=c.t.m;let nan=0;const bx=new THREE.Box3();c.mesh.traverse(o=>{if(!o.isMesh||o.geometry===blobGeo)return;const g=o.geometry.attributes;for(const n of ['position','normal'])for(const v of g[n].array)if(!isFinite(v))nan++;o.geometry.computeBoundingBox();const q=o.geometry.boundingBox.clone();for(let w=o;w!==c.mesh;w=w.parent){w.updateMatrix();q.applyMatrix4(w.matrix)}bx.union(q)});
 if(nan)mal.push(k+' '+nan);const r=u.wheels[0].userData.r;if(u.wheels.length!==4||u.wheels.some(w=>Math.abs(w.position.y-r)>.001)||bx.min.y<-.02)suelo.push(k+' '+bx.min.y.toFixed(2));if(bx.max.x>1.45||bx.max.z>m.L+.2||bx.min.z<-m.L-.35||bx.max.y<1)caja.push(k+' '+[bx.max.x,bx.max.z,bx.min.z,bx.max.y].map(v=>v.toFixed(2)));if(T.includes(k))siluetas.add([m.L,m.W,m.roof,m.z].join());removeCar(c)}
ok(!mal.length,'geometría sin números rotos '+mal);ok(!suelo.length,'las ruedas pisan el suelo y nada lo atraviesa '+suelo);ok(!caja.length,'medidas de coche '+caja);ok(siluetas.size===20,'20 siluetas distintas');
const lento=[],vol=[];const e=edgeBy('RNE','RTE');for(const k of T){const q=edgePt(e,e.len*.15,0),c=spawnCar(k,q.x,q.z,Math.atan2(e.dx,e.dz));P.x=q.x;P.z=q.z;enterCar(c);input.x=0;input.a=input.gas=true;input.y=-1;let mx=0;paso(2.5,()=>{mx=Math.max(mx,c.v)});if(P.car!==c||mx<c.t.max*.35)lento.push(k+' '+mx.toFixed(1));if(Math.abs(c.r||0)>.3)vol.push(k);input.a=input.gas=false;input.y=0;exitCar(true);removeCar(c)}
ok(!lento.length,'los 20 arrancan y corren '+lento);ok(!vol.length,'ninguno vuelca en línea recta '+vol);
const cho=[];for(const k of T){const c=spawnCar(k,0,14,0),g0=c.mesh.userData.paint.geometry;cars.splice(cars.indexOf(c),1);cars.push(c);cambia.T&&0;c.dentT=-9;dent(c,c.x,c.z+c.t.m.L,0,-1,20);const g=c.mesh.userData.paint.geometry,a=g.attributes.position.array;const roto=g===g0||[...a].some(v=>!isFinite(v));repair(c);if(roto||c.mesh.userData.paint.geometry!==g0)cho.push(k);removeCar(c)}ok(!cho.length,'todos se abollan y se reparan '+cho);
const N={};for(let i=0;i<4000;i++){const k=cocheDeCalle(i/4000);N[k]=(N[k]||0)+1}ok(T.every(k=>N[k])&&N.taxi>N.centella,'los 20 circulan, y los caros menos ('+Object.keys(N).length+' tipos)');
P.x=6;P.z=10;Q().cars=14;const vistos=new Set();for(let i=0;i<60;i++){spawnTraffic(false);for(const c of cars)vistos.add(c.type);while(cars.length>14)removeCar(cars.find(c=>c!==P.car))}ok(vistos.size>12,'tráfico variado ('+vistos.size+' tipos en 60 coches)');
S.money=99999;S.garage=[];avisa('tienda',places.find(q=>q.id==='coches'));const tx=document.body.innerText;ok(T.every(k=>tx.includes(COCHES[k].name)),'los 20 a la venta en Autos Goya');closePanel();
TEST.tab='coches';openNav();ok([...document.querySelectorAll('#navLista .ficha')].length>=20,'los 20 en Probar misiones → Coches');closeNav();
return L.join('\\n')})()`));
  console.log('ERR', [...new Set(errs)].slice(0, 4)); await b.close();
})();
