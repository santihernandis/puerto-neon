/* Menos memoria (tiene que verse igual) y brazos al subir a cualquier vehículo. */
const V = (t, m, h, a, b, d, e) => ({ titulo: t, mira: m, calidad: 'media', compresion: .4, foco: [50, 50], codigo: `CAP.limpia(); S.time = ${h}; CAP.pinta(${a}, ${b}, ${d}, ${e})` });
const S_ = (tipo, t, cam, modo) => `(()=>{S.time=12;if(ASALTO.on)acabaSubir(false);if(P.car)exitCar(true);if(window.ACTO)acabaActo();P.stun=0;P.manosLibres=false;CAP.limpia();P.ocio=null;const D=1/60,e=ROADS.find(q=>q.tipo==='avenida'&&q.len>90),q=laneAt(e,1,45,0),a=Math.atan2(e.dx,e.dz),c=spawnCar('${tipo}',q.x,q.z,a);${modo === 'v' ? '' : `c.driver='npc';c.traffic=true;c.ai={e:ROADS[0],dir:1,k:0,q:[],stuck:0,gen:'simpatico'};if('${tipo}'==='moto')addRider(c);`}
const pt=(l,y,f)=>[c.x+Math.cos(a)*l+Math.sin(a)*f,y,c.z-Math.sin(a)*l+Math.cos(a)*f],s=pt(2.3,0,-1.2);P.x=s[0];P.z=s[2];P.y=0;${modo === 'b' ? 'enterCar(c);exitCar();' : 'subeA(c);'}
let n=0,v=-1;for(let i=0;i<500;i++){cambia.T(T+D);S.hp=100;try{updatePlayer(D)}catch(e){}moveCar(c,D);updatePeds(D);updateRags(D);avisa('vida',D);if(ACTO.on&&ACTO.c===c)v=ACTO.tipo==='motoVacia'?ACTO.t-1.12:ACTO.t;else if(ASALTO.on&&ASALTO.f!=='anda')v=(v<0?0:v)+D;if(v>=${t})break}
c.mesh.visible=true;P.mesh.visible=true;const C=${JSON.stringify(cam)};CAP.pinta(...pt(...C[0]),...pt(...C[1]),42)})()`;
const ext = [[3.6, 1.7, -2.6], [.6, .95, .1]], e = (titulo, mira, codigo) => ({ titulo, mira, calidad: 'media', compresion: .4, foco: [50, 50], codigo });
module.exports = {
  titulo: 'Menos memoria y brazos en su sitio',
  resumen: ['Subir y bajar de helicópteros, avionetas, tanque, todoterreno militar y motos usa ya la animación buena: los brazos no se levantan ni se separan del cuerpo.', 'El juego ocupa cerca de un tercio menos en calidad alta. En las tres últimas imágenes no se tiene que notar ningún cambio.'],
  escenas: [
    e('Subir al todoterreno', 'Brazos unidos al cuerpo.', S_('jeep', .5, ext, 'v')), e('Pasar al asiento del todoterreno', 'El cuerpo sube entero, sin dejarse los brazos atrás.', S_('jeep', .7, ext, 'v')), e('Subir al helicóptero', 'Se agarra y sube el pie.', S_('heli', .5, ext, 'v')), e('Subir a un coche', 'Los codos ya no se abren.', S_('sedan', .7, ext, 'v')),
    V('Sol', 'Tiene que verse igual', 12, 26, 6, -4, '75, 4, -25, 60'), V('De noche', 'Tiene que verse igual', 23, 120, 5, 30, '160, 3, 0, 60'), V('El Retiro', 'Tiene que verse igual', 12, 344, 12, 20, '344, 2, 90, 60')],
  datos: [], manual: [['Recargas de Safari', 'Juega un buen rato en calidad alta y mira si vuelve a salir el aviso de memoria'], ['Todoterreno y helicóptero', 'Sube y baja, también sacando a quien conduce']],
};
