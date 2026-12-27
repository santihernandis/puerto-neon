// navegador, acompañante, cambio real, guardado
(async()=>{const {b,p,errs}=await require('../navegador').abrir('minima',{width:390,height:844},true);const L=[];const ok=(n,c,d)=>L.push((c?'OK    ':'FALLA ')+n+(d!==undefined?' · '+d:''));
const adv=n=>p.evaluate(`(()=>{paused=false;for(let i=0;i<${n};i++){if(scene_)skipTalk();S.hp=100;paused=false;update(1/30);if(i%9==0)updateHud(1)}})()`);
await p.evaluate(`localStorage.setItem('puertoNeon1',JSON.stringify(Object.assign(fresh(),{money:777,mission:3,vera:true,x:10,z:12})));1`);await p.waitForTimeout(1500);await p.reload();await p.waitForTimeout(1500);
await p.click('#playTest');await p.waitForTimeout(300);await p.screenshot({path:require('../navegador').SALIDA+'/n1.png'});ok('19 fichas de historia',await p.evaluate(`document.querySelectorAll('#navLista .ficha').length`)===19);
for(const t of ['vecinos','vidas','lugares']){await p.click(`#navTabs [data-t=${t}]`);await p.screenshot({path:require('../navegador').SALIDA+'/n_'+t+'.png'});ok('pestaña '+t,await p.evaluate(`document.querySelectorAll('#navLista .ficha').length`)>1)}
ok('sin desborde',await p.evaluate(`$('navLista').scrollWidth<=$('navLista').clientWidth+1`));
await p.click('#navTabs [data-t=historia]');await p.check('#navSin');await p.locator('.ficha',{hasText:'4 · Cuentas'}).getByText('Con Vera').click();await p.waitForTimeout(300);
ok('empieza la 4 con Vera sin escena',await p.evaluate(`!!mission&&mission.d.name.startsWith('4')&&S.hero===1&&!scene_`));await adv(30);
ok('en misión de dos van juntos',await p.evaluate(`!!mate.mesh&&mate.hero===0`));
await p.evaluate(`irAlObjetivo()`);ok('ir al objetivo',await p.evaluate(`dist(P,mission.target)<8`));await p.evaluate(`superaMision()`);await adv(5);
ok('superada',await p.evaluate(`!mission&&S.mission===4`));await adv(60);await p.evaluate(`paused=false;1`);await adv(500);ok('al acabar se marcha',await p.evaluate(`!mate.mesh`));
ok('la partida guardada no cambia',await p.evaluate(`(d=>d.money===777&&d.mission===3)(JSON.parse(localStorage.puertoNeon1))`));
for(let n=0;n<19;n++){const r=await p.evaluate(`(()=>{pruebaMision(${n},{sinEscena:true});return !!mission})()`);await adv(20);await p.evaluate(`irAlObjetivo()`);await adv(3);await p.evaluate(`if(mission)superaMision()`);await adv(4);const q=await p.evaluate(`S.mission`);if(!r||q!==n+1)ok('misión '+(n+1),false,r+' '+q)}ok('las 17 empiezan y se pueden saltar',true);
for(let i=0;i<4;i++)for(let n=0;n<3;n++){await p.evaluate(`pruebaVecino(${i},${n})`);await adv(6);if(!await p.evaluate(`!!mission&&mission.d.side`))ok('vecino '+i+n,false)}ok('12 capítulos de vecinos empiezan',true);
{const m0=await p.evaluate(`S.money`);await p.evaluate(`openNav()`);await p.click('#navDinero');const m1=await p.evaluate(`S.money`);await p.evaluate(`paused=false;openTest()`);await p.locator('#panel').getByText('Añadir 100.000').click();await p.evaluate(`pruebaMision(2,{sinEscena:true})`);const m2=await p.evaluate(`S.money`);ok('100.000 € en los dos menús y siguen en la prueba siguiente',m1>=m0+1e5&&m2>=m0+2e5&&await p.evaluate(`JSON.parse(localStorage.puertoNeon1).money===777`),[m0,m1,m2].join())}
await p.evaluate(`$('testBtn').onclick()`);await p.waitForTimeout(200);await p.screenshot({path:require('../navegador').SALIDA+'/n_menu.png'});
await Promise.all([p.waitForNavigation(),p.evaluate(`salirPruebas()`)]);await p.waitForTimeout(1200);await p.click('#play');await p.waitForTimeout(600);
ok('al salir vuelve tu partida',await p.evaluate(`S.money===777&&S.mission===3&&!TEST.on`));await adv(60);ok('juegas solo',await p.evaluate(`!mate.mesh`));
await p.evaluate(`paused=false;$('heroBtn').click()`);await p.waitForTimeout(1500);await p.screenshot({path:require('../navegador').SALIDA+'/n_cambio.png'});await p.waitForFunction('!VIDA.cambia');ok('cambio a Vera',await p.evaluate(`S.hero===1&&!!VIDA.v`),await p.evaluate(`VIDA.v.id`));
await p.evaluate(`clearWanted();if(P.car){P.car.y=0;exitCar(true)}P.y=0;P.air=false;P.chute=false;swapHero()`);await p.waitForFunction('!VIDA.cambia');ok('volver pronto: Nico sigue donde estaba',await p.evaluate(`S.hero===0&&Math.hypot(P.x-10,P.z-12)<6`));
const seen=[];await p.evaluate(`VIDA.rapido=true;1`);for(let i=0;i<24;i++){await p.evaluate(`S.otro.cuando=0;clearWanted();if(P.inside)leave();if(P.car){P.car.y=0;exitCar(true)}P.y=0;P.air=P.chute=false;paused=false;swapHero()`);await p.waitForFunction('!VIDA.cambia');seen.push(await p.evaluate(`VIDA.v&&VIDA.v.id`))}
let rep=0;for(let i=2;i<24;i++)if(seen[i]===seen[i-2])rep++;ok('no se repite seguida',!rep,new Set(seen).size+' distintas en 24 cambios, '+seen.filter(x=>/casa/.test(x)).length+' en casa');
await p.evaluate(`if(P.inside)leave();crime(20);paused=false;swapHero()`);ok('con policía no deja',await p.evaluate(`!VIDA.cambia`),await p.evaluate(`$('toast').textContent`));
console.log(L.join('\n'));console.log('ERR',[...new Set(errs)].slice(0,6));await b.close()})().catch(e=>{console.log(e);process.exit(1)})
