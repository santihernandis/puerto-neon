/* Fotos de una casa por dentro.  node herramientas/casas/foto.js <carpeta del juego> <salida sin extensión> <calidad> <casa|casa2|casa3> '[[x,y,z, xm,ym,zm, fov?],…]' ['código previo']
   Metros de la planta. Con x = "J" la foto es la de la cámara del juego: ["J", x, z, giro, inclinación]. El código previo ve C (la casa), P, S, paso(n) y usa(rótulo). Guarda <salida>.jpg en mosaico. HORA=22 cambia la hora. */
const [,, dir, out, cal, id, vistas, previo] = process.argv; process.env.JUEGO = dir; process.env.DIBUJA_CADA = '9999';
(async () => { const { b, p, errs } = await require(dir + '/herramientas/pruebas/navegador').abrir(cal || 'media');
  const r = await p.evaluate(`(async()=>{paused=true;autoQ=false;S.time=${+process.env.HORA || 13};const h0=S.time,paso=n=>{for(let i=0;i<n;i++){S.hp=Math.max(S.hp,60);S.time=S.time;paused=false;update(1/30)}paused=true};clearWanted();S.casas=['casa','casa2','casa3'];S.ammo={};S.weapon='punos';const t0=performance.now();enter(place('${id}'));const t1=performance.now();const C=P.inside;paso(4);
    const usa=t=>{const u=C.usos.find(u=>(typeof u.rotulo==='function'?u.rotulo():u.rotulo).includes(t));if(!u)throw new Error('no hay uso: '+t+' · hay: '+C.usos.map(u=>typeof u.rotulo==='function'?u.rotulo():u.rotulo).join(' | '));P.x=C.ox+u.x;P.z=u.z;P.mx=undefined;u.run(u);paso(12)};
    ${previo || ''};const R=[],I=[];for(const v of ${vistas}){if(v[0]==='J'){P.x=C.ox+v[1];P.z=v[2];P.mx=undefined;P.a=v[3];cambia.camYaw(v[3]);cambia.camPitch(v[4]===undefined?.22:v[4]);paso(14);cambia.camYaw(v[3]);camSala_();}else{const [x,y,z,a,c,e,f]=v;const g=[P.x,P.z];if(!C.modo){P.x=C.ox+x;P.z=z;}C.visto=null;veCasa(C);if(!C.modo)P.mesh.visible=false;camera.near=.08;camera.fov=f||64;camera.updateProjectionMatrix();camera.position.set(C.ox+x,y,z);camera.lookAt(C.ox+a,c,e);updateGfx(scene,camera,S.time,T,P.x,P.z,true);if(!C.modo)[P.x,P.z]=g;}
      const q=renderer;q.info.autoReset=false;q.info.reset();if(!pintaVista(q))q.render(scene,camera);I.push(q.info.render.calls+' dibujos · '+q.info.render.triangles+' triángulos');q.info.autoReset=true;R.push(q.domElement.toDataURL('image/jpeg',.86));}
    let te=performance.now();C.luz=null;enciendeSala(C,0,skyU.sunDir.value);te=performance.now()-te;const solo=[C.g].map(g=>{let n=0,t=0;g.traverse(o=>{if(o.isMesh){n++;const q=o.geometry;t+=(q.index?q.index.count:q.attributes.position.count)/3*(o.isInstancedMesh?o.count:1)}});return n+' mallas, '+(t|0)+' triángulos en toda la casa'})[0];return {R,I,solo,crear:Math.round(t1-t0),luz:Math.round(te),usos:C.usos.map(u=>(typeof u.rotulo==='function'?u.rotulo():u.rotulo)+' ['+u.x+','+u.z+']')}})()`.replace('camSala_()', 'updateCamera(1/30)'));
  console.log('crear', r.crear, 'ms · luz', r.luz, 'ms ·', r.solo, '\n' + r.I.join('\n') + '\nusos: ' + r.usos.join(' · ')); r.R.forEach((u, i) => require('fs').writeFileSync(out + i + '.jpg', Buffer.from(u.split(',')[1], 'base64')));
  require('child_process').execFileSync('python3', ['-c', `
from PIL import Image,ImageDraw
import sys
L=[Image.open(sys.argv[1]+str(i)+'.jpg') for i in range(int(sys.argv[2]))];n=1 if len(L)<2 else 2
w,h=(960,600) if len(L)<3 else (800,500);M=Image.new('RGB',(w*n,h*((len(L)+n-1)//n)))
for i,a in enumerate(L):
  a=a.resize((w,h));ImageDraw.Draw(a).text((8,6),str(i),fill=(255,40,40));M.paste(a,(i%n*w,i//n*h))
M.save(sys.argv[1]+'.jpg',quality=88)`, out, String(r.R.length)]); console.log('errores', errs.slice(0, 5)); await b.close(); process.exit(0) })().catch(e => { console.log('FALLO', e.message.slice(0, 900)); process.exit(1) });
