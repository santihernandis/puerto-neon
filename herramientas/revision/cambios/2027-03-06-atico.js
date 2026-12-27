/* Ático de Sol: fondo más ligero, calles de los lados, paso en casa y llegada por el aire. */
const base = h => `S.time=${h};paused=true;P.car&&exitCar(true);if(P.inside)leave();clearWanted();P.stun=P.dead=0;P.ocio=null;S.casas=['casa','casa2','casa3'];input.x=input.y=0;const paso=n=>{for(let i=0;i<n;i++){S.hp=100;paused=false;update(1/30);paused=true;clearWanted()}};`;
const plaza = (h, x, y, z, tx, ty, tz, f) => `${base(h)}P.x=${x};P.z=${z};P.y=0;P.mx=undefined;paso(40);const g=alturaDe(-176,-40);P.mesh.visible=false;CAP.pinta(${x},g+${y},${z},${tx},g+${ty},${tz},${f});`;
const casa = (h, x, z, cx, cy, cz, tx, ty, tz, f) => `${base(h)}enter(place('casa3'));const C=P.inside;P.x=C.ox+${x};P.z=${z};P.a=Math.PI;P.mx=undefined;paso(30);camera.fov=${f};camera.updateProjectionMatrix();CAP.pinta(C.ox+${cx},${cy},${cz},C.ox+${tx},${ty},${tz},${f});`;
const e = (titulo, mira, codigo) => ({ titulo, mira, calidad: 'media', compresion: .5, codigo });
const terraza = (x, y, z, a) => `${base(13)}enter(place('casa3'));const C=P.inside;P.x=C.ox+${x};P.z=${z};P.mx=undefined;paso(30);P.mesh.visible=false;CAP.pinta(C.ox+${x},${y},${z},C.ox+${x}+Math.sin(${a})*5,${y}-.7,${z}-Math.cos(${a})*5,62);`;
module.exports = {
  titulo: 'El ático, más fluido',
  resumen: ['La ciudad vista desde el ático se dibuja al 70 % y una de cada tres veces: en las medidas, de 250-275 ms a 120-175 ms por imagen (ordenador sin tarjeta gráfica).', 'Las calles de los lados ya cargan al mirar en diagonal.', 'En casa no se corre y se anda más despacio.', 'Al llegar por el aire aparece la terraza de verdad y se entra sin pantalla negra.'],
  escenas: [
    e('Mirando a un lado', 'La calle que faltaba.', terraza(-12, 2.2, -9, -1.7)),
    e('Mirando al otro', 'La calle que faltaba.', terraza(12, 2.2, -12, 2.0)),
    e('Llegando por el aire', 'La terraza de verdad sobre la azotea.', `${base(13)}const s=FUERA.s,[x,z]=deAzotea(20,0);P.x=x;P.z=z;P.y=60;P.air=true;paso(1);const [cx,cz]=deAzotea(16,6);CAP.pinta(cx,s.casa+s.h+11-alturaDe(cx,cz),cz,s.r.cx,s.casa+s.h+1-alturaDe(s.r.cx,s.r.cz),s.r.cz,55);`),
  ],
  datos: [], manual: [['Dos pruebas de 56', 'Una se quedó sin tiempo y repetida sola pasa; la otra compara la ciudad con la referencia y ha cambiado porque la barandilla del ático va ahora en piezas aparte'], ['La fluidez en tu móvil', 'He medido en un ordenador sin tarjeta gráfica'], ['El cambio al posarte', 'La terraza de fuera está encogida a la azotea: al entrar se nota un pequeño salto de tamaño'], ['Saltar desde el helicóptero', 'Lo he probado colocando al personaje en el aire, no pilotando']],
};
