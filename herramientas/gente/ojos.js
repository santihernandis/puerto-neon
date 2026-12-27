/* Ver una animación de puerta entera, en fotogramas seguidos, para juzgar el movimiento y no solo los ángulos.
   node ojos.js salida.jpg robo|vacio juego|lado|frente desde hasta [cada=.1] [corriendo]
   La cámara «juego» es la que ve quien juega; las otras dos siguen al coche. Cada foto lleva su segundo. */
const { abrir } = require('../pruebas/navegador'), fs = require('fs');
(async () => {
  const [,, out, modo, vista, de, a, cada = '.1', corre] = process.argv, W = 340, H = 270, { b, p, errs } = await abrir('media', { width: W, height: H });
  await p.waitForFunction(`GENTE.cargadas.filter(c=>c.lista&&c.cara).length>13&&!!LISTOS.sedan&&!!LISTOS.sedan.int`, null, { timeout: 45000 });
  const r = await p.evaluate(`(()=>{autoQ=false;begin(true);skipTalk();paused=true;S.time=12;const D=1/60,e=ROADS.find(q=>q.tipo==='avenida'&&q.len>90),q=laneAt(e,1,45,0),a=Math.atan2(e.dx,e.dz);for(const c of [...cars])removeCar(c);for(const k of peds.splice(0))scene.remove(k.mesh);
  const c=spawnCar('sedan',q.x,q.z,a);if('${modo}'==='robo'){c.driver='npc';c.traffic=true;c.ai={e:ROADS[0],dir:1,k:0,q:[],stuck:0,gen:'simpatico'}}
  const pt=(l,y,f)=>[c.x+Math.cos(a)*l+Math.sin(a)*f,y+alturaDe(c.x,c.z),c.z-Math.sin(a)*l+Math.cos(a)*f],s=${corre ? 'pt(2.2,0,-6)' : 'pt(2.3,0,-1.2)'};P.x=s[0];P.z=s[2];P.y=0;P.a=a;if(${corre ? 1 : 0}){P.vx=Math.sin(a)*5;P.vz=Math.cos(a)*5}subeA(c);
  const V={lado:[[4.1,1.35,-.1],[.7,.8,-.1],36],frente:[[2.7,1.6,2.9],[.8,.8,-.2],38],victima:[0,0,40],juego:[[2.6,2.3,-4.6],[.7,1,0],52]}['${vista}'],R=[],Q=[];let t=0,sig=${de};
  for(let i=0;i<1100&&sig<=${a}+.001;i++){cambia.T(T+D);t+=D;S.hp=100;updatePlayer(D);if(!P.car)moveCar(c,D);updatePeds(D);updateRags(D);avisa('vida',D);for(const m of [P.mesh,ASALTO.k&&ASALTO.k.mesh,...peds.map(k=>k.mesh)])if(m&&m.userData.cuerpo){m.updateMatrixWorld(true);m.userData.cuerpo.update()}
    if(t>=sig){sig+=${cada};camera.fov=V[2];camera.aspect=${W / H};camera.updateProjectionMatrix();if('${vista}'==='victima'){const k=peds.find(q=>q.caido)||window.__v||ASALTO.k;if(k)window.__v=k;if(!k)continue;const H=alturaDe(k.x,k.z);camera.position.set(k.x+2.6*Math.sin(a+.5),H+1.2,k.z+2.6*Math.cos(a+.5))}else camera.position.set(...pt(...V[0]));if('${vista}'==='victima'){const k=peds.find(q=>q.caido)||window.__v||ASALTO.k;if(k)window.__v=k;camera.lookAt(k.x,alturaDe(k.x,k.z)+.75,k.z)}else camera.lookAt(...pt(...V[1]));updateGfx(scene,camera,12,1,c.x,c.z,false);renderer.render(scene,camera);R.push(renderer.domElement.toDataURL('image/jpeg',.85));Q.push(t.toFixed(2)+(ACTO.on?' g'+ACTO.t.toFixed(2):''))}}return [R,Q]})()`);
  await b.close(); r[0].forEach((u, i) => fs.writeFileSync(out + i + '.f', Buffer.from(u.split(',')[1], 'base64')));
  require('child_process').execFileSync('python3', ['-c', `
import sys,os
from PIL import Image,ImageDraw
o,q=sys.argv[1],sys.argv[2].split('|');c=6;M=Image.new('RGB',(c*${W},-(-len(q)//c)*${H}));d=ImageDraw.Draw(M)
for i,t in enumerate(q):
    M.paste(Image.open(o+str(i)+'.f'),(i%c*${W},i//c*${H}));d.text((i%c*${W}+5,i//c*${H}+4),t,fill=(255,0,0));os.remove(o+str(i)+'.f')
M.save(o,quality=86)`, out, r[1].join('|')]); console.log(out, r[0].length, errs.slice(0, 3)); process.exit(0);
})().catch(e => { console.log(e.message.slice(0, 900)); process.exit(1); });
