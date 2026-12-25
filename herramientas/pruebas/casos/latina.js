/* La Latina con planta real: geometría sana, casas que paran, calles por las que se pasa a pie y gente que no se queda dentro. */
(async () => {
  const { b, p, errs } = await require('../navegador').abrir('minima', { width: 480, height: 270 });
  const r = await p.evaluate(`(()=>{const R=[];paused=true;const ok=(n,v,d)=>R.push((v?'OK ':'MAL ')+n+' '+(d===undefined?'':d));
    let malos=0;city.traverse(m=>{const g=m.geometry&&m.geometry.attributes.position;if(!g)return;for(const v of g.array)if(!isFinite(v)){malos++;break}});ok('Ningún vértice roto',!malos,malos);
    const dentro=(s,x,z,m)=>s.r?Math.abs((x-s.r.cx)*s.r.c+(z-s.r.cz)*s.r.s)<s.r.hw+m&&Math.abs((z-s.r.cz)*s.r.c-(x-s.r.cx)*s.r.s)<s.r.hd+m:x>s.x0-m&&x<s.x1+m&&z>s.z0-m&&z<s.z1+m;
    const tapa=(x,z,m)=>solids.some(s=>s.h>1&&dentro(s,x,z,m));
    let hueco=0,muros=0;for(const e of LATINA_EDIFICIOS)for(const A of e[3].slice(0,1))A.forEach((a,i)=>{if(a[2]!==1)return;const c=A[(i+1)%A.length],l=Math.hypot(c[0]-a[0],c[1]-a[1]);if(l<1)return;muros++;const x=(a[0]+c[0])/2+(c[1]-a[1])/l*.15,z=(a[1]+c[1])/2-(c[0]-a[0])/l*.15;if(!tapa(x,z,.02))hueco++});ok('Todas las fachadas paran',!hueco,hueco+' de '+muros);
    let corta=0;for(const e of EDGES)if(!e.ped)for(let t=(e.a.rb||6);t<e.len-(e.b.rb||6);t+=3){const x=e.a.x+e.dx*t,z=e.a.z+e.dz*t;if(x>-480&&x<-254&&z>60&&z<323)for(const l of[-e.hw+.5,0,e.hw-.5])if(tapa(x-e.dz*l,z+e.dx*l,.3))corta++}ok('Ninguna casa pisa la calzada',!corta,corta);
    const limpia=()=>{for(const c of [...cars])removeCar(c);for(const k of peds)scene.remove(k.mesh);peds.length=0};
    const anda=(a,c)=>{P.x=a[0];P.z=a[1];P.y=P.vy=0;P.car=null;for(let i=0;i<640&&Math.hypot(P.x-c[0],P.z-c[1])>1.2;i++){limpia();S.hp=100;S.wanted=0;const u=Math.atan2(c[0]-P.x,c[1]-P.z);cambia.camYaw(u);P.a=u;input.y=-1;input.x=0;update(1/30)}input.y=0;return Math.hypot(P.x-c[0],P.z-c[1])};
    const via=(n)=>LATINA_CALLES.filter(c=>c[0]===n).map(c=>c[1]);for(const n of['Calle de la Cava Baja','Calle de la Cava Alta','Calle de Luciente','Calle de la Ruda','Calle de las Maldonadas']){let d=0;for(const c of via(n)){const q=[];for(let i=1;i<c.length;i++)for(let t=0;t<=1;t+=.05){const x=c[i-1][0]+(c[i][0]-c[i-1][0])*t,z=c[i-1][1]+(c[i][1]-c[i-1][1])*t;if(enLatina(x,z))q.push([x,z])}if(q.length>2){let a=q[0];for(const e of[q[q.length>>1],q[q.length-1]]){d=Math.max(d,anda(a,e));a=e}}}ok('Se pasa andando por la '+n,d<1.3,d.toFixed(1))}
    // la gente que nace en el barrio nace fuera de las casas
    let mal=0,n=0;P.x=enX(-155);P.z=enZ(98);for(let k=0;k<60;k++){const m=peds.length;spawnPed(false);if(peds.length>m){const q=peds[peds.length-1];n++;if(tapa(q.x,q.z,0))mal++}}ok('Nadie nace dentro de una casa',!mal&&n>5,mal+' de '+n);
    return R})()`);
  console.log(r.join('\n')); console.log('ERR', JSON.stringify(errs)); await b.close(); process.exit(errs.length || r.some(l => l.startsWith('MAL')) ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
