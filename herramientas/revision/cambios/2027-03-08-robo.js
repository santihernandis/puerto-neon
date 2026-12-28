/* El sedán nuevo y las animaciones de robarlo y subirse. */
// cada foto empieza con lo de la anterior terminado: si no, la animación nueva no arranca
const base = `paused=true;S.weapon='punos';for(let i=0;i<900&&(typeof ACTO!=='undefined'&&ACTO.on||typeof ASALTO!=='undefined'&&ASALTO.on);i++){cambia.T(T+1/60);S.hp=100;updatePlayer(1/60);updatePeds(1/60);updateRags(1/60);avisa('vida',1/60)}P.car&&exitCar(true);if(P.inside)leave();clearWanted();S.time=11;for(const c of [...cars])removeCar(c);for(const q of peds.splice(0))scene.remove(q.mesh);const e=ROADS.find(q=>q.tipo==='avenida'&&q.len>90),q=laneAt(e,1,45,0),a=Math.atan2(e.dx,e.dz),c=spawnCar('sedan',q.x,q.z,a);`;
const actua = (robo, t) => `${base}${robo ? "c.driver='npc';c.traffic=true;c.ai={e:ROADS[0],dir:1,k:0,q:[],stuck:0,gen:'simpatico'};" : ''}P.x=c.x+Math.cos(a)*2.3;P.z=c.z-Math.sin(a)*2.3;P.y=0;subeA(c);for(let i=0;i<${Math.round(t * 60)};i++){cambia.T(T+1/60);S.hp=100;updatePlayer(1/60);if(!P.car)moveCar(c,1/60);updatePeds(1/60);updateRags(1/60);avisa('vida',1/60)}P.mesh.updateMatrixWorld(true);`;
const ve = (l, y, f, ml, my, mf, z) => `const pt=(l,y,f)=>[c.x+Math.cos(a)*l+Math.sin(a)*f,y,c.z-Math.sin(a)*l+Math.cos(a)*f];CAP.pinta(...pt(${l},${y},${f}),...pt(${ml},${my},${mf}),${z || 42});`;
const e = (titulo, mira, codigo, calidad) => ({ titulo, mira, calidad: calidad || 'media', compresion: .34, codigo });
module.exports = {
  titulo: 'Sedán nuevo, y robarlo y subirse de verdad',
  resumen: ['El sedán es un modelo nuevo hecho por una persona, con interior y puertas que se abren.', 'Al abrir, el tirón sale del hombro: el otro hace contrapeso, el codo no se mueve y los pies quedan firmes.', 'El robo entero: golpe contra el volante, sacar, voltear y empujar, con caras de enfado y de miedo.', 'La persona a la que sacas cae boca abajo y se levanta apoyando las manos.'],
  escenas: [
    e('El sedán', 'Forma, cristales y ruedas.', `${base}P.mesh.visible=false;${ve(4.2, 1.5, 3.4, 0, .6, 0)}`, 'alta'),
    e('El tirón de la puerta', 'Hombros, codo y pies.', `${actua(false, 1.4)}${ve(4.4, 1.6, -1.6, 1, .95, 0)}`),
    e('Entrar', 'La pierna y la cabeza.', `${actua(false, 1.9)}${ve(4.2, 1.6, -1.2, .9, .95, 0)}`),
    e('El golpe', 'La mano en la nuca y las caras.', `${actua(true, 1.83)}${ve(3.6, 1.6, 1.6, .7, .95, 0)}`),
    e('El empujón', 'Cabeza y brazos de Nico.', `${actua(true, 5)}${ve(4.8, 1.6, .2, 1.4, .95, -.6)}`),
  ],
  datos: [], manual: [['Los demás coches', 'Siguen siendo los antiguos: es lo siguiente'], ['La fluidez en tu móvil', 'He medido en un ordenador sin tarjeta gráfica'], ['Pruebas', 'Pasan 54 de 56 a la primera. La de controles falló con la máquina cargada y pasa dos veces a solas. La de huella avisa de que la escena cambia, por los sedanes nuevos: choques, lugares e imágenes coinciden']],
};
