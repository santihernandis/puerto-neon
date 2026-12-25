/* Dinámica de cuerpos: coches con inercia, dos ruedas y vuelco; personas que pesan, manos que agarran el arma y golpes que sacuden los brazos. */
(async () => {
  const { b, p, errs } = await require('../navegador').abrir('minima', { width: 480, height: 270 });
  const r = await p.evaluate(`(()=>{const R=[];paused=true;autoQ=false;begin(true);skipTalk();const ok=(n,v,d)=>R.push((v?'OK ':'MAL ')+n+' '+(d===undefined?'':d));
    const X=-904,Z=135;solids.splice(0);BACHES.length=0;for(const q of peds.splice(0))scene.remove(q.mesh);
    const nuevo=(t,v)=>{for(const c of [...cars])removeCar(c);const c=spawnCar(t,X,Z,0);P.car=null;P.x=X;P.z=Z;P.dead=0;S.hp=100;enterCar(c);c.v=v;return c};
    const paso=c=>{S.hp=100;S.wanted=0;c.x=X;c.z=Z;driveCar(c,1/60);moveCar(c,1/60);cambia.T(T+1/60)};
    const gira=(t,v,seg,freno,total)=>{const c=nuevo(t,v);let mr=0,md=0;input.y=-1;input.c=!!freno;for(let i=0;i<(total||240);i++){input.x=i/60<seg?1:0;paso(c);if(P.car!==c)break;mr=Math.max(mr,Math.abs(c.r||0));md=Math.max(md,Math.abs(c.vs||0))}input.x=input.y=0;input.c=false;return {c,mr,md}};
    { const c=nuevo('sedan',12);input.x=1;paso(c);const w1=Math.abs(c.wr);for(let i=0;i<40;i++)paso(c);ok('El giro arranca poco a poco',w1<.35*Math.abs(c.wr),w1.toFixed(2)+' de '+Math.abs(c.wr).toFixed(2));input.x=0;paso(c);ok('Y no se corta de golpe',Math.abs(c.wr)>.3,Math.abs(c.wr).toFixed(2)); }
    ok('Despacio no se levanta',gira('sedan',10,4,0,60).mr<.02);
    { const g=gira('sedan',27,.6);ok('Un volantazo corto a tope lo pone a dos ruedas y vuelve',g.mr>.05&&g.mr<1&&!g.c.caja,g.mr.toFixed(2)); }
    for(const t of ['sedan','furgo','jeep'])ok('A tope y sin soltar, vuelca: '+t,gira(t,CAR_TYPES[t].max,4).mr>1.2);
    ok('El deportivo aguanta',gira('deportivo',42,4).mr<.6);ok('El tanque no vuelca',gira('tanque',15,4).mr===0);
    ok('Freno de mano: derrapa',gira('sedan',24,2,1).md>5);
    { const c=nuevo('furgo',0);c.caja=true;c.r=Math.PI;input.x=1;let n=0;while(c.caja&&n++<600)paso(c);input.x=0;ok('Volcado, se endereza balanceando',!c.caja,(n/60).toFixed(1)+' s'); }
    { const c=nuevo('furgo',0);c.caja=true;c.r=Math.PI;c.rv=0;for(let i=0;i<60;i++)paso(c);exitCar();ok('Volcado, se puede salir y el coche sigue volcado',!P.car&&c.caja); }
    for(const c of [...cars])removeCar(c);
    { const Qc=Q().cars,Qp=Q().peds;Q().cars=Q().peds=0;for(const t of ['sedan','moto']){for(const c of [...cars])removeCar(c);P.car=null;P.x=X;P.z=Z;P.y=0;const c=spawnCar(t,X,Z,0);enterCar(c);cambia.camYaw(0);cambia.camIdle(9);let mx=0,ji=0,d0=0;const seq=[.016,.017,.034,.016,.05,.017,.025,.033];for(let i=0;i<140;i++){if(c.z>Z+25){c.z-=50;P.z-=50}c.v=20;S.hp=100;S.wanted=0;input.y=-1;update(seq[i%8]);const d=Math.hypot(c.mesh.position.x-camera.position.x,c.mesh.position.z-camera.position.z);if(i>60)mx=Math.max(mx,Math.abs(d-d0));if(t==='moto')ji=Math.max(ji,Math.abs(Math.hypot(P.mesh.position.x-c.mesh.position.x,P.mesh.position.z-c.mesh.position.z)-.38));d0=d}input.y=0;ok('Con fotogramas irregulares, la cámara no tiembla: '+t,mx<.08&&ji<.02,(mx*100).toFixed(1)+' cm')}for(const c of [...cars])removeCar(c);P.car=null;Q().cars=Qc;Q().peds=Qp }
    const u=n=>{for(let i=0;i<n;i++){cambia.T(T+1/60);S.wanted=0;S.hp=100;updatePlayer(1/60);updatePeds(1/60)}};P.x=X;P.z=Z;P.a=0;P.y=P.vy=0;cambia.camYaw(0);u(30);
    input.y=-1;u(2);const v1=P.speed;u(40);const v2=P.speed;input.y=0;u(2);const v3=P.speed;u(30);ok('La persona acelera y frena con peso',v1>0&&v1<v2*.5&&v3>v2*.4&&P.speed===0,[v1,v2,v3].map(v=>v.toFixed(1)).join(' → '));
    for(const k in WEAPONS)S.ammo[k]=99;const pto=(o,x,y,z)=>o.localToWorld(new THREE.Vector3(x,y,z));let peor=0,largo=0;
    for(const k of ['pistola','metra','escopeta','fusil','franco','cohete']){S.weapon=k;u(60);P.aimT=9;u(40);P.mesh.updateMatrixWorld(true);const U=P.mesh.userData,I=pto(U.elbL,0,-.32,0),D=pto(U.elbR,0,-.32,0),M=P.gun.userData.muz.getWorldPosition(new THREE.Vector3()),e=M.clone().sub(D).normalize(),t=I.clone().sub(D),l=t.dot(e);peor=Math.max(peor,t.addScaledVector(e,-l).length());largo=Math.max(largo,1-e.z);P.aimT=0}
    ok('Las dos manos caen sobre el arma',peor<.09,peor.toFixed(3)+' m');ok('El cañón mira al frente',largo<.06,largo.toFixed(3));
    S.weapon='pistola';u(5);const antes=P.held;u(40);ok('Desenfundar lleva su tiempo',antes==='cohete'&&P.held==='pistola',antes+' → '+P.held);
    const brazos=m=>[m.userData.armL,m.userData.armR].map(a=>a.quaternion.clone());let n=0,j=0;
    for(const z of ['cabeza','pecho','tripa']){const q=makeNPC(X,Z+3,'#3a86ff','#333');q.hold=99;q.a=Math.PI;peds.push(q);u(20);const a=brazos(q.mesh);sacude(q.mesh,{x:0,y:0,z:3},z);u(9);const c=brazos(q.mesh);if(a[0].angleTo(c[0])>.3&&a[1].angleTo(c[1])>.2)n++;u(150);const f=brazos(q.mesh);if(f[0].angleTo(a[0])<.35)j++;scene.remove(q.mesh);peds.splice(0)}
    ok('El golpe mueve los dos brazos',n===3,n);ok('Y luego se recompone',j===3,j);
    let nan=0;P.mesh.traverse(m=>{for(const v of m.matrixWorld.elements)if(!isFinite(v)){nan++;break}});ok('Ninguna articulación rota',!nan);
    return R.join('\\n')})()`);
  console.log(r); console.log('ERR', JSON.stringify(errs)); await b.close(); if (errs.length || /^MAL/m.test(r)) process.exit(1);
})();
