/* Mapa de alturas de lo que no tiene una cubierta sencilla (monumentos, arcos, hangares): se saca de la geometría ya construida.
   Uso: node herramientas/datos/cimas.js   →  src/contenido/cimas.js. Hay que repetirlo si cambia la forma de un monumento. */
const fs = require('fs'), path = require('path');
(async () => {
  const { b, p } = await require('../pruebas/navegador').abrir('alta');
  const r = await p.evaluate(`(()=>{paused=true;scene.updateMatrixWorld(true);const K=1e4,C=new Map(),key=(i,j)=>(i+3000)*6000+j+3000;
  const pide=solids.filter(s=>!s.losa&&s.h>1.7&&(!s.techo||s.techo.t==='liso')&&(s.big||(s.x1-s.x0)*(s.z1-s.z0)>5)&&!(s.x0>TERMI.X0-2&&s.x1<TERMI.X1+2&&s.z1<-140&&s.z0>-226));
  for(const s of pide)for(let i=Math.floor(s.x0-1.5);i<=Math.ceil(s.x1+1.5);i++)for(let j=Math.floor(s.z0-1.5);j<=Math.ceil(s.z1+1.5);j++)if(inSolid(s,i,j,1.5))C.set(key(i,j),-99);
  const v=[new THREE.Vector3(),new THREE.Vector3(),new THREE.Vector3()];let tri=0;
  city.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.material.transparent||o.material.alphaTest>0)return;const g=o.geometry,P=g.attributes.position,ix=g.index;const n=ix?ix.count:P.count;
   for(let k=0;k<n;k+=3){for(let q=0;q<3;q++)v[q].fromBufferAttribute(P,ix?ix.getX(k+q):k+q).applyMatrix4(o.matrixWorld);const[a,b,c]=v;const x0=Math.ceil(Math.min(a.x,b.x,c.x)),x1=Math.floor(Math.max(a.x,b.x,c.x)),z0=Math.ceil(Math.min(a.z,b.z,c.z)),z1=Math.floor(Math.max(a.z,b.z,c.z));if(x1<x0||z1<z0||x1-x0>400)continue;const d=(b.z-c.z)*(a.x-c.x)+(c.x-b.x)*(a.z-c.z);if(Math.abs(d)<1e-6)continue;tri++;
    for(let i=x0;i<=x1;i++)for(let j=z0;j<=z1;j++){const q=C.get(key(i,j));if(q===undefined)continue;const u=((b.z-c.z)*(i-c.x)+(c.x-b.x)*(j-c.z))/d,w=((c.z-a.z)*(i-c.x)+(a.x-c.x)*(j-c.z))/d;if(u<-1e-6||w<-1e-6||u+w>1.000001)continue;const y=u*a.y+w*b.y+(1-u-w)*c.y;if(y>q)C.set(key(i,j),y)}}});
  // solo interesa lo que levanta del suelo; en tiras por fila
  const F=new Map();let n=0;for(const[k,y]of C){const i=Math.floor(k/6000)-3000,j=k%6000-3000,g=alturaDe(i,j);if(y-g<1.7)continue;n++;(F.get(j)||F.set(j,[]).get(j)).push([i,Math.round((y+20)*10)])}
  const T=[];for(const[j,l]of[...F].sort((a,b)=>a[0]-b[0])){l.sort((a,b)=>a[0]-b[0]);let t=null;for(const[i,y]of l){if(!t||i!==t.x+t.v.length)T.push(t={x:i,z:j,v:[]});t.v.push(y)}}
  return{n,tri,pide:pide.length,T}})()`);
  // cada tira: x,z y alturas en decímetros; repeticiones como v*n
  const txt = r.T.map(t => { const o = []; for (let i = 0; i < t.v.length;) { let k = i; while (t.v[k] === t.v[i]) k++; o.push(t.v[i].toString(36) + (k - i > 1 ? '*' + (k - i).toString(36) : '')); i = k; } return t.x + ',' + t.z + ',' + o.join(' '); }).join(';');
  fs.writeFileSync(path.join(__dirname, '../../src/contenido/cimas.js'), `/* Alturas de monumentos, arcos y hangares, metro a metro. Lo genera herramientas/datos/cimas.js: no se edita a mano. */\nconst CIMAS = '${txt}';\n\nexport { CIMAS };\n`);
  console.log(`${r.pide} piezas, ${r.n} celdas, ${r.T.length} tiras, ${(txt.length / 1024).toFixed(0)} KB`); await b.close(); process.exit(0);
})().catch(e => { console.log(e.message.slice(0, 600)); process.exit(1); });
