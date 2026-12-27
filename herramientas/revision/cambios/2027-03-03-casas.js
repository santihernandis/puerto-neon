/* Las tres casas. En la versión anterior solo existía el piso pequeño de siempre: las otras dos comparan el portal, cerrado entonces, con lo que hay ahora dentro. */
const base = h => `S.time=${h};paused=true;P.car&&exitCar(true);if(P.inside)leave();clearWanted();for(const c of [...cars])if(!c.puesto)removeCar(c);P.stun=P.dead=0;P.ocio=null;S.weapon='punos';S.ammo={};S.money=640000;input.x=input.y=0;const paso=n=>{for(let i=0;i<n;i++){S.hp=100;paused=false;update(1/30);paused=true;clearWanted()}};const nuevo=typeof CASAS!=='undefined';if(nuevo)S.casas=['casa','casa2','casa3'];
const casa=id=>{const q=places.find(p=>p.id===id);if(q){enter(q);paso(6);return P.inside}return null};const usa=t=>{const C=P.inside,u=C.usos.find(q=>(typeof q.rotulo==='function'?q.rotulo():q.rotulo).includes(t));P.x=C.ox+u.x;P.z=u.z;P.mx=undefined;paso(2);u.run(u)};
const en=(x,z,X,Y,Z,XM,YM,ZM,fov,ver)=>{const C=P.inside;P.x=C.ox+x;P.z=z;P.mx=undefined;C.visto=null;paso(3);P.mesh.visible=!!ver;const v=()=>CAP.pinta(C.ox+X,Y,Z,C.ox+XM,YM,ZM,fov);v();v()};const portal=(x,z,a)=>{P.x=x;P.z=z;P.y=0;paso(3);P.mesh.visible=false;const v=()=>CAP.pinta(x-Math.sin(a)*3,groundH(x,z)+2.2,z-Math.cos(a)*3,x+Math.sin(a)*9,groundH(x,z)+3.4,z+Math.cos(a)*9,60);v();v()};
const viejo=()=>{casa('casa');const r=P.inside;paso(3);P.mesh.visible=false;const v=()=>CAP.pinta(r.ox-r.W/2+.7,2.3,r.oz+r.D/2-.7,r.ox+1,.8,r.oz-1.5,68);v();v()};`;
const e = (titulo, mira, codigo, antes, h, foco) => ({ titulo, mira, calidad: 'alta', compresion: .34, foco: foco || [50, 50], codigo: `(()=>{${base(h || 13)}if(!nuevo){${antes}}else{${codigo}}})()` });
const lat = 'portal(-334,186,1.05)', sol = 'portal(-177.5,-66,3.14)';
module.exports = {
  titulo: 'Tres casas',
  resumen: ['Tu primera casa es ahora un cuarto piso humilde en el borde sur. Por la ventana se ve la calle de verdad.', 'Se compran otras dos en su portal: un segundo en La Latina por 800.000 € y el ático de la Puerta del Sol por 6 millones.', 'En todas se usa casi todo lo que se ve. Desde la terraza del ático se salta, con paracaídas o sin él.'],
  escenas: [
    e('El cuarto de la Ronda', 'Techo bajo, una bombilla y alfombras feas.', `casa('casa');en(-1.2,-1.6,-4.6,1.95,4.1,-1.4,.9,-2,70)`, 'viejo()'),
    e('Cama y baño, juntos', 'El colchón va al suelo y el baño no tiene paredes.', `casa('casa');en(3,0,1.2,1.95,4.1,3.7,.7,-2,70)`, 'viejo()'),
    e('La Latina: el salón', 'Vigas, tarima en espiga y balcón a la calle.', `casa('casa2');en(1.4,-.4,1.4,2.1,.3,-3.4,1.1,-3.2,72)`, lat),
    e('La Latina: la cocina', 'La cafetera de palanca se maneja a mano.', `casa('casa2');en(-2.2,1.4,-1.9,2,1.1,-4.6,1,3.9,72)`, lat),
    e('La Latina: el dormitorio', 'La máquina de escribir redacta su propia novela.', `casa('casa2');en(3.4,-1,4.9,2.2,.3,3.1,.9,-4,76)`, lat),
    e('El ático: el salón', 'De noche, con la ciudad detrás.', `casa('casa3');en(7,2,8.3,2.3,2.4,-1,1.1,-5,70)`, sol, 22),
    e('El ático: la terraza', 'Enfrente, el reloj de las campanadas.', `casa('casa3');en(3,-12,7.5,2.5,-8.2,-1,2.4,-19,70)`, sol, 22),
    e('El ático: la fiesta', 'Se monta desde el panel de Bárbara, en la entrada.', `const C=casa('casa3');P.x=C.ox+2;P.z=0;paso(2);C.fiesta(true);paso(1100);en(6,2,7.6,2.4,2.3,0,1,-2.5,70)`, sol, 22),
    e('El ático: la cámara secreta', 'Un libro del despacho la abre. Los fajos son tu dinero.', `casa('casa3');S.money=6500000;const C=P.inside,h=C.huecos.find(q=>q.tipo==='secreta');P.x=C.ox+4;P.z=9;paso(2);h.quiere=true;paso(90);en(5.4,12,6.5,2,11.4,2,1.1,12.6,74)`, sol),
  ],
  datos: [['Casas', '1', '3'], ['Cosas que hacer en casa', '2', 'más de 120'], ['Por la ventana', 'Nada', 'La ciudad en marcha'], ['Lo que cuestan', '—', '800.000 € y 6 millones']],
  manual: [['El sonido', 'Tocadiscos, piano, fiesta y campanadas están hechos a ciegas: dime cómo suenan'], ['El ático en tu móvil', 'La fiesta de noche con la ciudad detrás es lo más pesado: dime si va a tirones'], ['El salto', 'Desde el tramo abierto de la terraza. Prueba a abrir tarde'], ['Los precios', 'El golpe del banco da de sobra para las dos. Si llega demasiado pronto, lo ajusto']],
};
