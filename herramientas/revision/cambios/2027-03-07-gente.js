/* Gente con cuerpos y animaciones grabados. */
const base = h => `S.time=${h};paused=true;P.car&&exitCar(true);if(P.inside)leave();clearWanted();for(const c of [...cars])removeCar(c);for(const q of peds.splice(0))scene.remove(q.mesh);P.mesh.visible=false;const x0=344,z0=30;P.x=x0;P.z=z0-14;P.y=0;const L=[],fila=(n,paso,v,poses,giro)=>{for(let i=0;i<n;i++){const k=makeNPC(x0+(i-(n-1)/2)*paso,z0,TELAS[i*5%TELAS.length],BAJOS[i%BAJOS.length],{v:i});k.x0=k.x;k.a=giro||0;k.phase=i*1.7;k.pp=poses&&poses[i%poses.length];k.vv=v;peds.push(k);L.push(k)}},vive_=(n)=>{for(let i=0;i<n;i++){cambia.T(T+1/30);for(const k of L){k.x=k.x0;k.z=z0;k.pose=k.pp||null;k.speed=k.vv||0;placeNPC(k,1/30);k.mesh.updateMatrixWorld(true);k.mesh.userData.cuerpo&&k.mesh.userData.cuerpo.update()}}};`;
const e = (titulo, mira, codigo, calidad) => ({ titulo, mira, calidad: calidad || 'media', compresion: .34, codigo });
const ve = (d, y, f) => `CAP.pinta(x0+${d * .16},${y + .15},z0+${d},x0,${y},z0,${f || 38});`;
module.exports = {
  titulo: 'Gente nueva: cuerpos y movimientos grabados',
  resumen: ['60 personas de una biblioteca abierta (Microsoft Rocketbox, licencia MIT) en vez de nuestros cuerpos de bolas.', '107 animaciones hechas por actores: andar de varias formas, correr, hablar, reír, llamar por teléfono, esperar.', 'Ocupan 21 MB en total y se descargan de fondo, unas pocas a la vez.', 'Botones para comprar cada casa en el menú de pruebas.'],
  escenas: [
    e('En fila', 'Cuerpos, caras y ropa.', `${base(11)}fila(6,.95,0);vive_(40);${ve(6.4, .95)}`),
    e('Andando', 'Zancada, brazos y caderas.', `${base(11)}fila(5,1.25,1.5,null,1.57);vive_(50);${ve(6.4, .95)}`),
    e('Corriendo', 'La carrera.', `${base(11)}fila(4,1.5,4.6,null,1.57);vive_(50);${ve(6.4, .95)}`),
    e('Hablando', 'Gestos de las manos.', `${base(11)}fila(4,.9,0,['habla','risa','llama','encara']);vive_(75);${ve(4.4, 1.15)}`),
    e('De cerca', 'La cara y la tela.', `${base(11)}fila(2,.6,0,['habla','relajado']);vive_(60);${ve(1.9, 1.5)}`, 'alta'),
    e('Policía', 'Uniforme y manera de sujetar la pistola.', `${base(11)}const g=[makeCop(x0-.7,z0,null),makeCop(x0+.7,z0,null)];for(const k of g){k.a=.5;k.aim=true;k.x0=k.x;k.vv=0;k.pp='apunta';L.push(k)}vive_(40);cops.length=0;${ve(4, 1.05)}`),
    e('Tirados en el suelo', 'Cómo caen.', `${base(11)}fila(4,1.6,0);vive_(20);L.forEach((k,i)=>startRag(k.mesh,{x:i%2?3:-2,y:1,z:-2,kind:['shot','car','blast','shot'][i]}));for(let i=0;i<70;i++)updateRags(1/30);${ve(6, .5)}`),
  ],
  datos: [], manual: [['Nico, Vera, los vecinos y las escenas', 'Siguen con el cuerpo de antes: es lo siguiente'], ['Policía', 'Solo hay un modelo con uniforme, así que todos los agentes tienen la misma cara'], ['Lo que no está grabado', 'Armas, coches, esposas y caídas usan nuestros movimientos sobre los cuerpos nuevos'], ['La fluidez en tu móvil', 'He medido en un ordenador sin tarjeta gráfica'], ['Pruebas', 'Las 56 pasaron antes del último arreglo del pelo; después he repetido solo las de personas']],
};
