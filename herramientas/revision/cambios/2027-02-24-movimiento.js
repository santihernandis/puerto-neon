/* Movimiento con peso, salto por fases y giro de la moto. El código vale también para la versión anterior. */
const base = `S.time=12;paused=true;P.car&&exitCar(true);clearWanted();for(const c of [...cars])if(!c.puesto)removeCar(c);for(const q of peds.splice(0))scene.remove(q.mesh);Q().peds=0;Q().cars=0;P.stun=P.dead=0;P.ocio=null;SIGUE.libre=true;S.weapon='punos';P.mesh.visible=true;
const X=-904,Z=135;P.x=X;P.z=Z;P.a=P.y=P.vy=P.vx=P.vz=P.wg=0;P.salto=null;P.run=P.bWas=false;input.x=input.y=0;input.a=input.b=input.c=false;cambia.camYaw(0);const paso=n=>{for(let i=0;i<n;i++){paused=false;update(1/60);paused=true}};paso(4);
const mira=(dx,y,dz,m,v)=>{const C=()=>CAP.pinta(P.x+dx,y,P.z+dz,P.x,m,P.z,v);C();C()};`;
const e = (titulo, mira, codigo) => ({ titulo, mira, calidad: 'media', compresion: .34, foco: [50, 50], codigo: `(()=>{${base}${codigo}})()` });
const parado = n => `input.c=true;paso(3);input.c=false;paso(${n});mira(5.4,1.5,1.2,1.35,36)`, corre = n => `input.y=-1;input.b=true;paso(60);input.c=true;paso(3);input.c=false;paso(${n});mira(5.4,1.5,1.2,1.35,36)`;
module.exports = {
  titulo: 'Movimiento, salto y moto',
  resumen: ['El cuerpo pesa: cuanto más rápido corres, más cuesta girar, y para darte la vuelta frenas antes. Andando sigue siendo ágil.', 'Salto nuevo. Parado: flexión, impulso con los brazos, rodillas recogidas y aterrizaje que amortigua. Corriendo: batida con una pierna y zancada.', 'La moto gira casi el doble a toda velocidad, y sigue entrando en la curva poco a poco.'],
  escenas: [e('Antes de saltar', 'Flexiona y lleva los brazos atrás.', parado(4)), e('En lo alto', 'Recoge las rodillas.', parado(27)), e('Al caer', 'Las piernas amortiguan.', parado(53)), e('Salto corriendo', 'Bate con una pierna y abre la zancada.', corre(18)), e('Curva esprintando', 'Un cuarto de segundo después de pedir el giro, el cuerpo aún está girando.', `input.y=-1;input.b=true;paso(60);input.x=1;input.y=0;paso(15);mira(0,2.2,6,1,36)`)],
  datos: [['Girar 90° esprintando', '0,18 s', '0,38 s'], ['Darse la vuelta esprintando', '0,32 s', '0,58 s'], ['Giro de la moto a 37 m/s', '38°/s', '75°/s'], ['Radio de giro de la moto a tope', '55 m', '28 m']],
  manual: [['Correr por una acera con gente', 'Comprueba que girar cuesta pero no desespera'], ['Saltar parado y corriendo', 'Mira si el salto responde a tiempo'], ['Moto a fondo por la Castellana', 'Prueba a entrar en una bocacalle sin frenar']],
};
