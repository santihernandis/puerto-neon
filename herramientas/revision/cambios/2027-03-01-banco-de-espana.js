/* El Banco de España por dentro. En la versión anterior el banco era otro y más pequeño: el código busca allí la sala más parecida. */
const base = `S.time=12;paused=true;P.car&&exitCar(true);if(P.inside)leave();clearWanted();for(const c of [...cars])if(!c.puesto)removeCar(c);for(const q of peds.splice(0))scene.remove(q.mesh);P.stun=P.dead=0;P.ocio=null;S.weapon='punos';S.ammo={};input.x=input.y=0;input.a=input.b=input.c=false;const paso=n=>{for(let i=0;i<n;i++){S.hp=100;paused=false;update(1/30);paused=true}};enter(place('banco'));paso(4);const nuevo=typeof CM!=='undefined';if(nuevo)CM.visto=true;`;
// n: vista nueva [x, y, z, hacia x, y, z, campo]; v: la equivalente en el banco antiguo. y se mide desde el suelo de la sala
const e = (titulo, mira, n, v, extra = '', junto = '') => ({ titulo, mira, calidad: 'alta', compresion: .36, foco: [50, 50], codigo: `(()=>{${base}const V=nuevo?${JSON.stringify(n)}:${JSON.stringify(v)};P.x=2400+V[0];P.z=V[2];P.mx=undefined;paso(2);clearWanted();BK.alarma=false;BK.sus=0;for(const p of PUE)if(p.tipo!=='rejilla'&&p.tipo!=='boveda')p.k=1;if(nuevo){${extra}}P.mesh.visible=${junto ? 'nuevo' : 'false'};${junto}if(typeof veSalas!=='undefined')veSalas(V[0],V[2]);for(const q of peds)if(q.room===BK&&Math.hypot(q.x-P.x,q.z-P.z)<1.6)q.mesh.visible=false;const g=BK.piso(2400+V[0],V[2]);const C=()=>CAP.pinta(2400+V[0],g+V[1],V[2],2400+V[3],g+V[4],V[5],V[6]||70);C();C()})()` });
module.exports = {
  titulo: 'El Banco de España por dentro',
  resumen: ['Banco nuevo de 34 salas en dos plantas: patio, oficinas hasta el director, salas privadas, seguridad y sótano con la Cámara del Oro.', 'Te puedes agachar en todo el juego (tecla X o botón). En el banco hay sigilo: guardias con chaleco que patrullan, silenciador, cámaras que avisan por radio, cuerpos que se esconden y un conducto a gatas.', 'El golpe de la misión 10 usa la cámara nueva, y hay dos misiones más, la 18 y la 19.'],
  escenas: [
    e('Patio de operaciones', 'Vidriera, arañas, alfombras y la hucha monumental.', [0, 2, 37, 0, 3, 16], [0, 2, 28, 0, 2.4, 8]),
    e('Ventanilla', 'Cristal blindado, interfono, cajón y la cajera sentada.', [1, 1.6, 18.6, 1, 1.4, 14, 60], [-4, 1.6, 12, -4, 1.4, 7, 60]),
    e('Becarios y almacén', 'La bolsa, el almacén y los becarios en la misma sala.', [-8, 2.2, 5.5, -24, .8, -8, 75], [-6, 2, 2, -12, 1, -6, 75]),
    e('Despacho del director', 'La librería del fondo no es solo una librería.', [-18, 2, -23.5, -28, 1.6, -32, 75], [-8, 2, -1, -14, 1.2, -8, 75]),
    e('Sala privada 1', 'Has interrumpido algo.', [-1, 1.7, 6.3, -1, 1, 0, 75], [14, 1.7, 4, 14, 1, -4, 75]),
    e('Sala privada 2', 'El presentador de «¡Dobla o friega!», en su descanso.', [8, 1.7, 6.3, 9.5, .9, 0, 65], [14, 1.7, 4, 14, 1, -4, 75]),
    e('Sala de control', 'Muro de monitores y un vigilante que ronca.', [26.5, 1.8, -8.8, 18, 1.2, -15, 75], [16, 1.8, -1, 21, 1.2, -7, 75]),
    e('Galería de ronda', 'Pilares y parapetos para esconderse de la patrulla.', [13, 1.9, -43.5, 0, 1.2, -54, 75], [4, 1.8, -20, 4, 1.4, -27, 75]),
    e('La puerta', 'Engranajes, cerrojos y tres focos.', [5, 1.8, -76, 5, 1.8, -86, 60], [4, 1.8, -43, 4, 1.8, -50, 60]),
    e('Cámara del Oro', 'Carretas, jaulas, montañas de monedas y el Astrolabio.', [5, 2, -88, 5, 2.4, -106, 75], [4, 2, -51, 4, 1.6, -62, 75]),
    e('Billetes por el suelo', 'Lo que no cabe en la bolsa se queda.', [-4, 1.6, -90, -5.6, .8, -93.4, 70], [4, 1.6, -53, 2, .8, -60, 70]),
  ],
  datos: [['Salas del banco', '19', '34'], ['Misiones', '17', '19'], ['Controles hasta la cámara', '5', '5 y tres atajos secretos']],
  manual: [['La misión 18 entera, con sigilo', 'Si se hace difícil o injusta. En «Probar misiones» vas directo'], ['La escena del taladro', 'Mantén el botón sin quemar la broca. Se puede saltar'], ['El sonido', 'Silenciador, radio, taladro y campanadas: no los he podido escuchar'], ['La primera entrada al banco en tu móvil', 'Se construye entero al entrar: puede pararse un momento'], ['Las sorpresas', 'El ratón, el Astrolabio, la mano de bronce, el retrato, la hucha: qué se queda y qué se va']],
};
