// uso: node foto.js <carpeta del juego> <salida sin extensión> <calidad> '[[x,y,z, xm,ym,zm, fov?],...]' ['código js previo (P, BK, paso(n) disponibles)']
// x,z en metros de la planta del banco; y e ym, desde el suelo de la sala de la cámara. Guarda <salida>.jpg con todas las vistas en mosaico
const [,, dir, out, cal, vistas, previo] = process.argv; process.env.JUEGO = dir; process.env.DIBUJA_CADA = '9999';
(async () => { const { b, p, errs } = await require(dir + '/herramientas/pruebas/navegador').abrir(cal || 'media');
  const r = await p.evaluate(`(async()=>{paused=true;autoQ=false;const dt=1/30;const paso=n=>{for(let i=0;i<n;i++){S.hp=100;paused=false;update(dt)}paused=true};if(P.inside)leave();clearWanted();S.ammo={};S.weapon='punos';const t0=performance.now();enter(place('banco'));const t1=performance.now();paso(20);const V=${vistas},R=[],I=[];await (async()=>{${previo || ''}})();
    let te=0;for(const [x,y,z,a,c,e,f] of V){P.x=OX_B+x;P.z=z;P.mx=undefined;P.vx=P.vz=0;if(!${/P\.x/.test(previo || '')})paso(2);const s=salaDe(x,z),h=s?alturaB(x,z):0;if(typeof veSalas!=='undefined')veSalas(x,z);P.mesh.visible=false;camera.near=.1;camera.fov=f||62;camera.updateProjectionMatrix();camera.position.set(OX_B+x,h+y,z);camera.lookAt(OX_B+a,h+c,e);updateGfx(scene,camera,S.time,T,P.x,P.z,true);avisa('luces',camera,performance.now()/1000,true);const q=performance.now();enciendeSala(BK,0,new THREE.Vector3(.3,.8,.2));te=Math.max(te,performance.now()-q);renderer.setSize(960,600,false);camera.aspect=1.6;camera.updateProjectionMatrix();renderer.render(scene,camera);R.push(renderer.domElement.toDataURL('image/jpeg',.86));I.push(renderer.info.render.calls+' dibujos '+Math.round(renderer.info.render.triangles/1000)+'k tri')}
    return {R,I,crear:Math.round(t1-t0),luz:Math.round(te),focos:OB.focos.length}})()`);
  console.log('crear', r.crear, 'ms · luz', r.luz, 'ms · focos', r.focos, '\n' + r.I.join('\n')); r.R.forEach((u, i) => require('fs').writeFileSync(out + i + '.jpg', Buffer.from(u.split(',')[1], 'base64')));
  require('child_process').execFileSync('python3', ['-c', `
from PIL import Image,ImageDraw
import sys
L=[Image.open(sys.argv[1]+str(i)+'.jpg') for i in range(int(sys.argv[2]))];n=1 if len(L)<2 else 2
w,h=(960,600) if len(L)<3 else (800,500);M=Image.new('RGB',(w*n,h*((len(L)+n-1)//n)))
for i,a in enumerate(L):
  a=a.resize((w,h));ImageDraw.Draw(a).text((8,6),str(i),fill=(255,40,40));M.paste(a,(i%n*w,i//n*h))
M.save(sys.argv[1]+'.jpg',quality=88)`, out, String(r.R.length)]); console.log('errores', errs.slice(0, 5)); await b.close(); process.exit(0) })().catch(e => { console.log('FALLO', e.message.slice(0, 900)); process.exit(1) });
