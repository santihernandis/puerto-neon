/* La Miga Eterna: se levanta al acercarse, se entra y se sale andando y sin botón, dentro se va despacio, los muebles paran,
   por la ventana se ve la calle, con policía encima no se entra y al alejarse se suelta todo */
'use strict';
(async () => {
  const { b, p, errs } = await require('../navegador').abrir('media', { width: 480, height: 300 });
  const R = await p.evaluate(`(async()=>{const L=[],ok=(v,t)=>L.push([!!v,t]);autoQ=false;begin(true);skipTalk();paused=true;S.time=12;clearWanted();
const paso=(n,iy=0,ix=0)=>{for(let i=0;i<n;i++){S.hp=100;input.x=ix;input.y=iy;paused=false;update(1/30)}input.x=input.y=0;paused=true},espera=ms=>new Promise(r=>setTimeout(r,ms)),pl=place('panaderia'),I=interiors.panaderia;
const pinta=()=>{avisa('antes de pintar',renderer);const v=pintaVista(renderer);if(!v)renderer.render(scene,camera);return v},pon=d=>{P.x=pl.x+pl.nx*d;P.z=pl.z+pl.nz*d;P.a=Math.atan2(-pl.nx,-pl.nz);cambia.camYaw(P.a);paso(2)},lista=async()=>{for(let i=0;i<60&&!I.lista;i++)await espera(200)};
const entra=()=>{for(let n=0;n<120&&!P.inside;n++)paso(1,-1);return P.inside===I},sale=()=>{P.x=I.ox-.05;P.z=1.6;P.a=0;cambia.camYaw(0);for(let n=0;n<120&&P.inside;n++)paso(1,-1);return !P.inside};
P.x=pl.x+pl.nx*90;P.z=pl.z+pl.nz*90;paso(3);ok(!I.hecha,'lejos no hay nada cargado');pon(4);await lista();ok(I.lista,'al acercarse se levanta sola');const c=context();ok(!c||!/Entrar: Panader/.test(c.label),'no hay botón de entrar');pinta();
P.a=cambia.camYaw(P.a+Math.PI/2);P.x=pl.x-.9*Math.sin(P.a);P.z=pl.z-.9*Math.cos(P.a);paso(20,-1);ok(!P.inside,'pasar de largo por la acera no mete dentro');
pon(4);cambia.wanted(4);ok(!entra(),'con mucha policía no se entra');clearWanted();pon(4);ok(entra(),'se entra andando');paso(3);const z0=P.z;paso(30,-1);ok(z0-P.z>1&&z0-P.z<2.8,'dentro se anda despacio: '+(z0-P.z).toFixed(1)+' m en un segundo');ok(pinta(),'la calle se dibuja tras la ventana');
for(const [n,x,z,min] of [['mostrador',.8,-.4,.3],['estantería',-2.35,0,1.2]]){P.x=I.ox+x;P.z=z+1.6;for(let k=0;k<60;k++){const dx=I.ox+x-P.x,dz=z-P.z,l=Math.hypot(dx,dz)||1;P.x+=dx/l*.06;P.z+=dz/l*.06;paso(1)}ok(P.z>min,n+' no se atraviesa (z '+P.z.toFixed(2)+')')}
ok(sale(),'se sale andando');paso(20);ok(!P.inside,'y no vuelve a meterte');const M=[],TX=new Set();for(let v=0;v<4;v++){pon(4);await lista();pinta();entra();paso(2);pinta();I.g.traverse(o=>{for(const m of [].concat(o.material||[]))for(const k in m)if(m[k]&&m[k].isTexture)TX.add(m[k])});sale();P.x=pl.x+pl.nx*90;P.z=pl.z+pl.nz*90;paso(3);pinta();M.push(renderer.info.memory.textures)}ok(!I.hecha&&!I.g.children.length,'al alejarse se suelta');const vivas=[...TX].filter(t=>renderer.properties.get(t).__webglInit).length;ok(TX.size>60&&!vivas,'texturas de la tienda que siguen en memoria tras 4 visitas: '+vivas+' de '+TX.size+' (en total, con la calle: '+M.join(', ')+')');return L})()`);
  for (const [v, t] of R) console.log((v ? 'OK ' : 'MAL ') + t); console.log('ERR', JSON.stringify(errs.slice(0, 3))); await b.close(); process.exit(R.every(r => r[0]) && !errs.length ? 0 : 1);
})().catch(e => { console.log('MAL ' + e.message.slice(0, 400)); process.exit(1); });
