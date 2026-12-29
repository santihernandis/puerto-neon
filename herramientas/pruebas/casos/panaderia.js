/* La Miga Eterna: se entra desde la Carrera de San Francisco, los muebles paran, se sale y la memoria no crece visita tras visita */
'use strict';
(async () => {
  const { b, p, errs } = await require('../navegador').abrir('media', { width: 480, height: 300 });
  const R = await p.evaluate(`(async()=>{const L=[],ok=(v,t)=>L.push([!!v,t]);autoQ=false;begin(true);skipTalk();paused=true;S.time=12;clearWanted();
const paso=n=>{for(let i=0;i<n;i++){S.hp=100;paused=false;update(1/30)}paused=true},pl=place('panaderia');ok(pl,'hay puerta en la calle');P.x=pl.x;P.z=pl.z;paso(3);const a=context();ok(a&&a.label.startsWith('Entrar'),'la puerta ofrece entrar');
enter(pl);paso(3);const I=P.inside;ok(I&&I.id==='panaderia','se entra');await new Promise(r=>setTimeout(r,5000));
const pinta=()=>{avisa('luces',camera,performance.now()/1000,true);renderer.render(scene,camera);return renderer.info.render.triangles};paso(2);const todo=pinta();I.g.visible=false;const resto=pinta();I.g.visible=true;ok(todo-resto<200000,'la tienda dibuja '+(todo-resto)+' triángulos de '+todo);
for(const [n,x,z,min] of [['mostrador',.8,-.4,.3],['estantería',-2.35,0,1.2]]){P.x=I.ox+x;P.z=I.oz+z+1.6;for(let k=0;k<60;k++){const dx=I.ox+x-P.x,dz=I.oz+z-P.z,l=Math.hypot(dx,dz)||1;P.x+=dx/l*.06;P.z+=dz/l*.06;paso(1)}ok(P.z-I.oz>min,n+' no se atraviesa (z '+(P.z-I.oz).toFixed(2)+')')}
const sale=()=>{P.x=I.ox-.05;P.z=I.oz+2.15;paso(2);const c=context();if(c)c.run();paso(4);pinta()};sale();ok(!P.inside,'se sale');const M=[];for(let v=0;v<4;v++){P.x=pl.x;P.z=pl.z;enter(pl);paso(3);await new Promise(r=>setTimeout(r,900));pinta();sale();M.push(renderer.info.memory.textures)}ok(M[3]-M[2]<4,'texturas tras cada visita: '+M.join(', '));return L})()`);
  for (const [v, t] of R) console.log((v ? 'OK ' : 'MAL ') + t); console.log('ERR', JSON.stringify(errs.slice(0, 3))); await b.close(); process.exit(R.every(r => r[0]) && !errs.length ? 0 : 1);
})().catch(e => { console.log('MAL ' + e.message.slice(0, 400)); process.exit(1); });
