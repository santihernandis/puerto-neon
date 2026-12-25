/* La cámara se coloca detrás de quien camina sin tocarla, el dedo manda, y la página no se amplía. */
(async () => {
  const { b, p, errs } = await require('../navegador').abrir('minima', { width: 844, height: 390 });
  console.log(await p.evaluate(`(()=>{paused=true;const L=[],ok=(c,t)=>L.push((c?'OK ':'FALLA ')+t);Q().cars=Q().peds=0;for(const c of [...cars])removeCar(c);for(const k of [...peds])scene.remove(k.mesh);peds.length=0;clearWanted();
const paso=(s,f,dt=1/30)=>{for(let i=0;i<s/dt;i++){S.hp=100;P.stun=0;paused=false;f&&f(i);update(dt)}paused=true};const g=a=>(a*57.3).toFixed(0)+'°',dif=()=>Math.abs(angDiff(P.a,camYaw));
const nuevo=(yaw=1)=>{input.x=input.y=0;input.b=false;paso(.7);P.x=250;P.z=0;P.vx=P.vz=0;P.y=0;P.aimT=-9;P.a=yaw;cambia.camYaw(yaw);cambia.camPitch(.4);SIGUE.mano=false;SIGUE.anda=false;SIGUE.giro=null;SIGUE.libre=false;cambia.camIdle(9)};
if(P.car)exitCar(true);if(P.inside)leave();
nuevo();input.y=-1;paso(2);ok(dif()<.05&&Math.abs(angDiff(camYaw,1))<.05,'adelante: sigue recto y sin girar');
nuevo();input.y=-1;input.x=.06;paso(2);ok(Math.abs(angDiff(camYaw,1))<.12,'un temblor de la palanca apenas gira ('+g(angDiff(camYaw,1))+')');
nuevo();input.x=1;const y0=camYaw;paso(.8);const der=angDiff(camYaw,y0);input.x=0;paso(2.2);ok(der<-.6&&dif()<.05,'a la derecha: gira ('+g(der)+') y al parar queda detrás ('+g(dif())+')');
nuevo();input.x=-1;paso(.8);const izq=angDiff(camYaw,1);ok(izq>.6&&Math.abs(izq+der)<.1,'a la izquierda igual ('+g(izq)+')');
{nuevo();input.y=1;paso(.5);const r0=P.a;let peor=0;paso(2.6,()=>{peor=Math.max(peor,Math.abs(angDiff(P.a,r0)))});ok(dif()<.1&&peor<.1&&Math.abs(angDiff(camYaw,1))>3,'hacia atrás: la cámara da la vuelta y se sigue recto (desvío '+g(peor)+')');
 input.y=-1;const r1=camYaw;paso(.6);ok(Math.abs(angDiff(P.a,r1))<.1,'después, adelante es hacia donde se ve')}
{nuevo();input.y=1;paso(.2);input.y=0;paso(2.6);ok(dif()<.05,'un toque hacia atrás basta para darse la vuelta')}
{nuevo();input.y=-1;input.camDrag=-150;paso(.1);const y=camYaw;input.y=0;input.x=0;paso(3);ok(Math.abs(angDiff(camYaw,y))<.01&&Math.abs(angDiff(y,1))>1,'lo que se mueve con el dedo se queda al estar parado')}
{nuevo();input.x=1;input.camDrag=-100;paso(.05);const y=camYaw;paso(2);const q=Math.abs(angDiff(camYaw,y));paso(2);ok(q<.01&&Math.abs(angDiff(camYaw,y))>.5,'andando, el dedo manda 2,5 s y luego vuelve a seguir')}
{nuevo();input.x=1;input.camToca=true;paso(5);const q=Math.abs(angDiff(camYaw,1));input.camToca=false;ok(q<.01,'con el dedo puesto no se mueve sola')}
{nuevo();cambia.camPitch(1.05);input.y=-1;paso(4);ok(camPitch<.66,'si miraba al suelo, se nivela')}
{nuevo();S.weapon='pistola';S.ammo={pistola:99};P.aimT=1;input.x=1;paso(.7);ok(Math.abs(angDiff(camYaw,1))<.01,'apuntando no gira sola')}
{nuevo();cambiaSigue();input.x=1;paso(2);const q=Math.abs(angDiff(camYaw,1));cambiaSigue();ok(q<.01&&!SIGUE.libre,'en el menú se puede dejar libre')}
{nuevo();input.x=0;input.y=0;enter(place('casa'));paso(.7);cambia.camYaw(1);input.x=1;paso(.6);input.x=0;paso(2.4);ok(dif()<.05,'dentro de los locales también se coloca')}
return L.join('\\n')})()`));
  // un navegador sin pantalla no amplía ni una página corriente: se mira que nada lo permita y que los gestos se frenen
  console.log(await p.evaluate(`(()=>{const libre=[...document.querySelectorAll('html,html *')].filter(e=>!/^(none|pan-x|pan-y|pan-x pan-y)$/.test(getComputedStyle(e).touchAction)&&!/^(HEAD|META|TITLE|LINK|SCRIPT|STYLE)$/.test(e.tagName)).map(e=>e.tagName+'#'+e.id);
const o={cancelable:true,bubbles:true},t=n=>Array.from({length:n},(_,i)=>new Touch({identifier:i,target:document.body,clientX:100+i*90,clientY:100})),frena=e=>!document.body.dispatchEvent(e);
const gestos=[new WheelEvent('wheel',{ctrlKey:true,...o}),new KeyboardEvent('keydown',{key:'+',ctrlKey:true,...o}),new Event('gesturestart',o),new Event('dblclick',o),new TouchEvent('touchmove',{touches:t(2),...o})].map(frena),normal=[new WheelEvent('wheel',o),new TouchEvent('touchmove',{touches:t(1),...o}),new KeyboardEvent('keydown',{key:'+',...o})].map(frena);
const chico=[...document.querySelectorAll('input,select,textarea')].filter(e=>parseFloat(getComputedStyle(e).fontSize)<16).length;
return (!libre.length&&gestos.every(Boolean)&&!normal.some(Boolean)&&!chico?'OK ':'FALLA ')+'la página no se amplía: '+libre.slice(0,5)+' '+gestos+' | un dedo y la rueda siguen: '+normal+' | campos pequeños '+chico})()`));
  console.log('ERR', [...new Set(errs)].slice(0, 4)); await b.close();
})();
