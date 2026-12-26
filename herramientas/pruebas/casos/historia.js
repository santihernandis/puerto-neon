// Uso: node historia.js <desde> <hasta> [plan] [hacker] [conductor] [vera]
// recorre la historia completa por tramos: node hist.js <desde> <hasta> [plan] [hacker] [driver] [vera]
(async()=>{const [,,A,Z,plan='bruto',hk='wifi',dr='bruno',hero='0']=process.argv;const {b,p,errs}=await require('../navegador').abrir('minima');
console.log(await p.evaluate(`(()=>{paused=true;const L=[],dt=1/30;const seen=new Set();
const step=n=>{for(let i=0;i<n;i++){if(scene_){skipTalk();}if($('panel').classList.contains('on')){solve();}S.hp=100;P.invul=9;if(P.car&&P.car!==window.__k)P.car.hp=P.car.t.hp;paused=false;update(dt);if(i%15==0)updateHud(1);}};
let code=null;const solve=()=>{for(let g=0;g<80&&$('panel').classList.contains('on');g++){const t=$('panel').querySelector('h2').textContent,bt=[...$('panel').querySelectorAll('button')];if(t.startsWith('Memoriza')){code=$('panel').querySelector('p').textContent.split('  ');bt[0].click();continue}if(t.startsWith('Repite')){const k=+t.match(/\\((\\d+)/)[1];bt.find(x=>x.textContent===code[k]).click();continue}if(t.startsWith('El vigilante')){const q=$('panel').querySelector('p').textContent;const it=INTEL.find(i=>q.includes(i[0]));bt.find(x=>x.textContent===it[1]).click();continue}closePanel()}};
const go=(x,z)=>{if(P.inside)leave();if(P.car){P.car.x=x;P.car.z=z;P.car.v=0;P.car.y=0}P.x=x;P.z=z;P.y=0};const into=id=>{if(P.car)exitCar(true);if(P.inside)leave();clearWanted();enter(place(id));if(!P.inside)L.push('NO ENTRA '+id)};
const ride=c=>{if(P.car)exitCar(true);P.x=c.x+2;P.z=c.z;enterCar(c)};
const kill=()=>{for(const k of [...(mission.thugs||[])]){if(!k.down)knock(k,9999,false,{x:1,y:1,z:0,kind:'shot'})}};
S.vera=${A}>1;for(let n=${A};n<=${Z};n++){S.mission=n;S.hero=(S.vera&&${hero})?1:0;dressPlayer();clearWanted();if(n>8){S.heist=S.heist||null}if(P.car)exitCar(true);if(P.inside)leave();
 startMission();if(scene_)skipTalk();const m0=mission;if(!m0){L.push('sin mision '+n);continue}let k=0;const d=m0.d;const tx=[];
 while(mission===m0&&k++<260){const m=mission;const t=d.text(m);if(tx[tx.length-1]!==t&&tx.length<14&&!/\\d+ s/.test(t))tx.push(t);
  if(d.name.startsWith('1 ')){go(m.target.x,m.target.z)}
  else if(d.name.startsWith('2 ')){if(P.car!==m.car)ride(m.car);else go(m.target.x,m.target.z)}
  else if(d.name.startsWith('3 ')){if(!P.car)ride(spawnCar('sedan',P.x+3,P.z,0));go(m.target.x,m.target.z)}
  else if(d.name.startsWith('5 ')){if(!m.cash)wreck(m.car);else go(m.cash.x,m.cash.z)}
  else if(d.name.startsWith('6 ')){if(!m.wave)go(m.home.x,m.home.z);else kill()}
  else if(d.name.startsWith('7 ')){if(!P.car||P.car.type!=='caza')ride(jetHome());else if(m.i<5){const q=m.pts[m.i];P.car.x=q[0];P.car.y=q[1];P.car.z=q[2];P.car.v=30}else{go(-864.25,165.5)}}
  else if(d.name.startsWith('8 ')){if(m.step===0)into('poli');else if(m.step===1)go(m.target.x+2,m.target.z);else clearWanted()}
  else if(d.name.startsWith('9 ')){const h=S.heist;if(!h.plan){openBoard();h.plan='${plan}';h.hacker='${hk}';h.driver='${dr}';closePanel()}else if(h.recon.length<3){if(P.inside!==interiors.banco)into('banco');step(2);P.x=ring.position.x;P.z=ring.position.z}else if(!h.gear){if(h.plan==='sigilo')go(m.target.x,m.target.z);else{step(1);if(P.car!==m.van){if(m.van)ride(m.van)}else{const t=place('taberna');go(t.x+t.nx*3,t.z+t.nz*3)}}}else if(!h.car){if(!P.car||P.car.type!=='deportivo'){ride(spawnCar('deportivo',P.x+3,P.z,0))}else go(HEIST_EXIT.x,HEIST_EXIT.z)}else into('taberna')}
  else if(d.name.startsWith('10')){const r=interiors.banco;if(m.step===0)into('banco');else if(m.step===1){const q=['personal','sotano','mano'].map(puertaB).find(q=>!q.abierta);if(q){const z=q.z+1.2;P.x=r.ox+q.x;P.z=z;P.mx=undefined;P.vx=P.vz=0;step(2);const c=context();if(c&&!BK.fuerza){if(!m.__l)m.__l='';m.__l+=' ['+c.label+']';c.run()}step(12)}else{P.x=r.ox+4;P.z=-45;P.mx=undefined;step(3);L.push('controles:'+m.__l)}}else if(m.step===2){P.mx=undefined;P.x=r.vault.x;P.z=r.vault.z+.8;step(30)}else if(m.step===3){if(bags.length){P.x=bags[0].position.x;P.z=bags[0].position.z;P.mx=undefined}else{P.x=r.ox-16;P.z=-20;P.mx=undefined;step(2);const c=context();c&&/montacargas/.test(c.label)?c.run():leave()}}else if(m.step===4)ride(m.run);else if(m.step===5){clearWanted();go(place('taberna').x,place('taberna').z)}}
  else if(d.name.startsWith('11')){if(!m.beaten){for(const q of [...m.thugs])if(q!==m.boss&&!q.down)knock(q,9999,false,{x:1,y:1,z:0,kind:'shot'});step(2);if(m.boss.hp>=300)m.boss.hp=250}else go(m.boss.x+2,m.boss.z+2)}
  else if(d.name.startsWith('12')){if(!m.on)ride(m.target);else m.n=8}
  else if(d.name.startsWith('13')){if(!m.step)kill();else go(m.target.x,m.target.z)}
  else if(d.name.startsWith('14')){const q=sede();if(m.step<2){go(q.x,q.z);P.y=P.suelo=soporte(q.x,q.z,400)}else{clearWanted();go(START.x,START.z)}}
  else if(d.name.startsWith('15'))kill();
  else if(d.name.startsWith('16')){clearWanted();if(!m.step){go(m.k.x+.9,m.k.z);P.y=P.suelo=4.4}else{go(m.target.x,m.target.z);P.y=P.suelo=4.4}}
  else if(d.name.startsWith('17')){const q=sede();clearWanted();if(!m.step){if(!P.inside){const g=TERMI.pasarelas[3];go(g.x,g.z);P.y=P.suelo=4.45;step(2);const c=context();c&&c.run()}else if(!AV.abierta){P.x=OX_AV;P.z=-10.9;step(2);const c=context();c&&c.run()}else{P.z=-12.05;step(2);const c=context();c&&c.run()}}else if(m.step===1){const c=m.c;c.remolque=0;c.y=60;c.v=60}else if(m.step===2){const c=m.c;c.x=q.x-420;c.z=q.z;c.a=Math.PI/2;c.y=170;c.v=70;c.roll=0;input.a=true;step(3);if(m.listo)exitCar();input.a=false}else step(20)}
  else kill();
  step(6)}
 if(scene_)skipTalk();L.push((S.mission===n+1?'OK   ':'FALLA')+' '+d.name+' | '+$('toast').textContent.replace(/\\n/g,' ')+' | '+tx.join(' > ')+(n===9&&m0.net?' | neto '+m0.net+' alarma '+!!m0.alarm:''))}
L.push('dinero '+S.money+' vera '+S.vera+' final '+S.ending+' trust '+S.trust+' mate '+!!mate.mesh+' gente fija '+peds.filter(q=>q.keep).length);return L.join('\\n')})()`));console.log('ERR',[...new Set(errs)].slice(0,5));await b.close()})()
