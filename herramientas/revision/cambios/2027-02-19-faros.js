/* Faros que se cruzan sin torcerse y sentarse al volante sin doblarse. */
const calle = (cuerpo, cam) => `(()=>{S.time=2.5;if(ASALTO.on)acabaSubir(false);if(P.car)exitCar(true);if(window.ACTO)acabaActo();P.stun=0;P.manosLibres=false;P.ocio=null;CAP.limpia();const e=ROADS.filter(q=>q.tipo==='avenida'&&q.len>90)[0],W=edgePt(e,50,0),a=Math.atan2(e.dx,e.dz),pt=(l,f)=>[W.x+Math.cos(a)*l+Math.sin(a)*f,W.z-Math.sin(a)*l+Math.cos(a)*f];
const pon=(t,l,f,g)=>{const q=pt(l,f),c=spawnCar(t,q[0],q[1],a+(g||0));c.v=0;c.driver='npc';return c};${cuerpo};const h=pt(9,-14);P.x=h[0];P.z=h[1];P.mesh.visible=false;for(const c of cars)c.mesh.updateMatrixWorld();const A=pt(${cam[0]},${cam[1]}),B=pt(${cam[3]},${cam[4]});CAP.pinta(A[0],${cam[2]},A[1],B[0],${cam[5]},B[1],60)})()`;
const robo = (t, viejo, cam) => `(()=>{S.time=12;if(ASALTO.on)acabaSubir(false);if(P.car)exitCar(true);acabaActo();P.stun=0;P.manosLibres=false;CAP.limpia();P.ocio=null;const D=1/60,e=ROADS.find(q=>q.tipo==='avenida'&&q.len>90),q=laneAt(e,1,45,0),a=Math.atan2(e.dx,e.dz),c=spawnCar('sedan',q.x,q.z,a);c.driver='npc';c.traffic=true;c.ai={e:ROADS[0],dir:1,k:0,q:[],stuck:0,gen:'simpatico'};
const pt=(l,y,f)=>[c.x+Math.cos(a)*l+Math.sin(a)*f,y,c.z-Math.sin(a)*l+Math.cos(a)*f],s=pt(2.3,0,-1.2);P.x=s[0];P.z=s[2];P.y=0;subeA(c);let v=0;const fin=window.haz?${t}:${viejo};
for(let i=0;i<500;i++){cambia.T(T+D);S.hp=100;updatePlayer(D);moveCar(c,D);updatePeds(D);updateRags(D);avisa('vida',D);if(ACTO.on&&ACTO.c===c)v=ACTO.t;if(v>=fin)break}c.mesh.visible=true;P.mesh.visible=true;CAP.pinta(...pt(...${JSON.stringify(cam[0])}),...pt(...${JSON.stringify(cam[1])}),42)})()`;
const lat = [[4.2, 1.5, .2], [.4, .9, 0]], del = [[2.6, 1.6, 3.3], [.5, .9, -.1]], x = (titulo, mira, codigo, calidad) => ({ titulo, mira, calidad: calidad || 'media', compresion: .4, foco: [50, 50], codigo });
module.exports = {
  titulo: 'Faros que se cruzan y sentarse al volante',
  resumen: ['Cada haz se suma a los demás: donde se cruzan dos hay más luz, nunca una curva.', 'Las sombras de coches y edificios tienen el borde recto y suave.', 'Al sentarse, el cuerpo va erguido y el hombro acompaña siempre al brazo.'],
  escenas: [
    x('Tu captura', 'La curva oscura junto al coche y la lengua blanca.', calle("pon('dehesa',0,0);pon('sedan',3.6,17,Math.PI)", [0, -9, 4.2, 0, 8, .5]), 'alta'),
    x('Coches en fila', 'Los bordes entre coches que van y vienen.', calle("pon('sedan',-2,0);pon('sedan',-2,9);pon('deportivo',-2,18);pon('furgo',-2,27);pon('sedan',2,30,Math.PI);pon('sedan',2,20,Math.PI)", [0, -9, 8, -.5, 14, 0]), 'alta'),
    x('Tres haces cruzados', 'Los picos blancos en el centro.', calle("pon('sedan',-6,0,.5);pon('sedan',6,2,-.5);pon('sedan',0,26,Math.PI+.2)", [0, -10, 14, 0, 10, 0]), 'alta'),
    x('Se sienta, de lado', 'La inclinación del cuerpo.', robo(3.36, 3.27, lat)),
    x('Se sienta, de frente', 'El tronco y los hombros.', robo(3.3, 3.24, del)),
    x('Se incorpora', 'Los brazos unidos al hombro.', robo(3.08, 3.05, lat)),
  ],
  datos: [], manual: [['Dos coches de frente', 'De noche, conduce hacia otro coche y mira el asfalto entre los dos'], ['Subir y bajar', 'Sube a un coche vacío y vuelve a bajar']],
};
