/* Robo de coches y motos con coreografía: el mismo instante, antes y después. */
const S_ = (tipo, t, cam, modo) => `(()=>{S.time=12;if(ASALTO.on)acabaSubir(false);if(P.car)exitCar(true);if(window.ACTO)acabaActo();P.stun=0;P.manosLibres=false;CAP.limpia();P.ocio=null;const D=1/60,e=ROADS.find(q=>q.tipo==='avenida'&&q.len>90),q=laneAt(e,1,45,0),a=Math.atan2(e.dx,e.dz),c=spawnCar('${tipo}',q.x,q.z,a);${modo === 'v' ? '' : `c.driver='npc';c.traffic=true;c.ai={e:ROADS[0],dir:1,k:0,q:[],stuck:0,gen:'simpatico'};if('${tipo}'==='moto')addRider(c);`}
const pt=(l,y,f)=>[c.x+Math.cos(a)*l+Math.sin(a)*f,y,c.z-Math.sin(a)*l+Math.cos(a)*f],s=pt(2.3,0,-1.2);P.x=s[0];P.z=s[2];P.y=0;${modo === 'b' ? 'enterCar(c);exitCar();' : 'subeA(c);'}
let n=0,v=0,ant=0;for(let i=0;i<500;i++){cambia.T(T+D);S.hp=100;updatePlayer(D);moveCar(c,D);updatePeds(D);updateRags(D);avisa('vida',D);if(window.ACTO){if(ACTO.on&&ACTO.c===c)v=ACTO.t;if(v>=${t[0]})break}else if('${t[1]}'){if(ASALTO.f==='${t[1]}'&&ASALTO.t>=${t[2]}||P.car===c)break}else if(++n*D>=${t[2]})break}
c.mesh.visible=true;P.mesh.visible=true;const C=${JSON.stringify(cam)};CAP.pinta(...pt(...C[0]),...pt(...C[1]),42)})()`;
const ext = [[3.6, 1.7, -2.6], [.6, .85, .1]], del = [[2.6, 1.6, 3.3], [.5, .9, -.1]], lat = [[4.2, 1.5, .2], [.4, .9, 0]];
const e = (titulo, mira, codigo) => ({ titulo, mira, calidad: 'media', compresion: .4, foco: [50, 50], codigo });
module.exports = {
  titulo: 'Robar coches, creíble',
  resumen: ['Dos cuerpos que se tocan: las manos agarran tirador, nuca, chaqueta y volante, y los pies pisan sin patinar.', 'El conductor se defiende, se agarra al volante y al coche, sale a trompicones y cae.', 'También al robar motos, subir a coches vacíos y bajar. La cámara se acerca por el lado bueno.'],
  escenas: [
    e('Lo agarra', 'Mano en la nuca y mano en la ropa.', S_('sedan', [.95, 'cabezazo', .3], del)),
    e('Contra el claxon', 'La cabeza llega al volante.', S_('sedan', [1.18, 'cabezazo', .62], del)),
    e('Lo saca', 'Tira con el peso del cuerpo.', S_('sedan', [2.15, 'forcejeo', .4], ext)),
    e('Lo tira', 'Lo lanza hacia atrás y el conductor pone las manos.', S_('sedan', [2.77, 'aparta', .1], ext)),
    e('Se sienta', 'Una pierna, la cadera y luego la otra.', S_('sedan', [3.4, 'mete', .2], lat)),
    e('Moto', 'También a quien va en moto.', S_('moto', [.98, 'forcejeo', .35], ext)),
  ],
  datos: [], manual: [['Robo completo', 'Acércate a un coche en marcha lenta y pulsa Robar'], ['Conductor valiente', 'Algunos aguantan más agarrados al volante'], ['Con prisa', 'Mantén el acelerador y arrancas con la puerta abierta']],
};
