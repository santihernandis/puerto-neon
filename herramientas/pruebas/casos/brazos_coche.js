/* Subir al coche y robarlo dibujando cada fotograma, en una calle en cuesta: al dibujar se suma la altura del terreno, y las manos no deben ir a buscarla */
process.env.JUEGO = process.env.JUEGO || require('path').join(__dirname, '../../..');
const { abrir } = require('../navegador');
(async () => {
  const { b, p, errs } = await abrir('minima', { width: 200, height: 120 }); await p.waitForFunction(`GENTE.cargadas.filter(c=>c.lista).length>5`, null, { timeout: 40000 });
  const L = await p.evaluate(`(()=>{autoQ=false;begin(true);skipTalk();paused=true;S.time=12;const L=[],D=1/30,e=ROADS.find(q=>q.tipo==='avenida'&&q.len>90);
for(const modo of ['vacio','robo']){if(P.car)P.car=null;for(const c of [...cars])removeCar(c);for(const k of peds.splice(0))scene.remove(k.mesh);clearWanted();
const q=laneAt(e,1,45,0),a=Math.atan2(e.dx,e.dz),c=spawnCar('sedan',q.x,q.z,a);if(modo==='robo'){c.driver='npc';c.traffic=true;c.ai={e:ROADS[0],dir:1,k:0,q:[],stuck:0,gen:'simpatico'}}
P.x=c.x+Math.cos(a)*3;P.z=c.z-Math.sin(a)*3;P.y=0;P.a=a;P.dead=0;P.stun=0;for(let i=0;i<3;i++){paused=false;update(D);paused=true}subeA(c);let alto=-9,n=0;
for(let i=0;i<390&&!P.car;i++){paused=false;update(D);paused=true;S.hp=100;renderer.render(scene,camera);const C=P.mesh.userData.cuerpo;if(!C||!ACTO.on)continue;n++;for(const h of [7,13])alto=Math.max(alto,C.PO[(h+2)*3+1]-C.PO[h*3+1])}
L.push({modo,alto,n,suelo:alturaDe(c.x,c.z)})}return L})()`);
  let mal = 0; for (const r of L) { const ok = r.alto < .25 && r.n > 60 && r.suelo > 1; if (!ok) mal++; console.log((ok ? 'OK ' : 'MAL') + ' ' + r.modo + ': la mano más alta queda a ' + r.alto.toFixed(2) + ' m del hombro (' + r.n + ' fotogramas, calle a ' + r.suelo.toFixed(1) + ' m)'); }
  console.log('ERR', JSON.stringify(errs.slice(0, 3))); if (errs.length) mal++; await b.close(); process.exit(mal ? 1 : 0);
})().catch(e => { console.log('MAL ' + e.message.slice(0, 400)); process.exit(1); });
