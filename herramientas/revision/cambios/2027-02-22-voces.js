/* Voces grabadas, descarga de lo que no se ve y melena de Vera. */
const { frases } = require('../../voces/frases.js'), fs = require('fs'), path = require('path');
// una muestra por voz: la frase más cercana a cinco segundos de cada uno
const V = path.join(__dirname, '../../../voces'), dura = f => { try { return fs.statSync(path.join(V, f.id + '.mp3')).size / 6000; } catch (e) { return 99; } };
const muestra = (q, titulo) => { const f = frases.filter(x => x.quien === q).sort((a, b) => Math.abs(dura(a) - 5) - Math.abs(dura(b) - 5))[0]; return { titulo, mira: '«' + f.texto + '»', codigo: `const r=await fetch('voces/${f.id}.mp3');if(!r.ok)return '';const b=await r.blob();return await new Promise(k=>{const l=new FileReader();l.onload=()=>k(l.result.replace(/^data:[^;]*/,'data:audio/mpeg'));l.readAsDataURL(b)})`, antes: `return ''` }; };
const vera = (giro, d) => `(()=>{S.time=11;paused=true;P.car&&exitCar(true);CAP.limpia();for(const q of peds.splice(0))scene.remove(q.mesh);P.mesh.visible=false;if(window.zzV)scene.remove(window.zzV);const m=window.zzV=heroMesh(1);m.position.set(344,0,30);m.rotation.y=${giro};scene.add(m);for(let k=0;k<60;k++){animatePerson(m,5+k/30,0,false);remata(m,1/30,{quieto:true},false)}updateHead(m,1,'neutro',null,.1);const C=()=>CAP.pinta(344,1.45,30+${d},344,1.32,30,28);C();C()})()`;
const e = (titulo, mira, codigo) => ({ titulo, mira, calidad: 'alta', compresion: .34, foco: [50, 50], codigo });
module.exports = {
  titulo: 'Voces grabadas',
  resumen: ['308 frases grabadas con 21 voces: escenas, comentarios por la calle, radio y megafonía del metro. El lector automático del móvil desaparece.', 'En las escenas, el texto y los labios van a la par de la voz. Un toque completa la frase y otro pasa a la siguiente.', 'Lo que lleva 10 segundos sin verse se descarga: el helicóptero abandonado ya no se queda en la calle.', 'Vera lleva melena larga.'],
  escenas: [e('Vera, de frente', 'Melena larga con las raíces más oscuras.', vera(.3, 2.2)), e('Vera, por detrás', 'La caída del pelo por la espalda.', vera(3.5, 2.6))],
  sonidos: [muestra('nico', 'Nico'), muestra('vera', 'Vera'), muestra('chata', 'La Chata'), muestra('kiko', 'Kiko'), muestra('anuncio', 'Anuncio de radio'), muestra('megafonia', 'Megafonía del metro')],
  datos: [['Vehículos cargados tras alejarse', '58', '23'], ['Frases con voz grabada', '0', '308'], ['Peso de todas las voces (se bajan de una en una)', '0 MB', '7,6 MB']],
  manual: [['Una escena de historia', 'Escucha si la voz pega con el personaje y si los labios van a la par'], ['La radio en el coche', 'Comprueba el volumen frente a la música'], ['Helicóptero robado', 'Bájate, aléjate unos segundos y vuelve: no debería seguir tirado en la calle'], ['Apagar las voces', 'En el menú, botón «Voces»']],
};
