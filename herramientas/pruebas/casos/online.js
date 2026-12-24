const {chromium}=require('playwright');const {PeerServer}=require('peer');
(async()=>{const url=await require('../navegador').servir();const srv=PeerServer({port:9123,host:'127.0.0.1',path:'/'});
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-features=WebRtcHideLocalIpsWithMdns']});
const mk=async n=>{const c=await b.newContext({viewport:{width:480,height:270}});const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message+(e.stack||'').split('\n')[1]));
 await p.addInitScript(n=>{localStorage.setItem('puertoNeonGfx','minima');localStorage.setItem('puertoNeonNick',n);window.PEER_OPTS={host:'127.0.0.1',port:9123,path:'/',secure:false,config:{iceServers:[]}}},n);
 await p.goto(url);await p.waitForFunction('typeof started!=="undefined"');await p.evaluate(`autoQ=false;$('play').click();P.invul=1e9`);return p;};
const [A,B,C]=await Promise.all(['Ana','Beto','Cleo'].map(mk));const click=(p,t)=>p.evaluate(t=>[...document.querySelectorAll('#panel button')].find(e=>e.textContent.includes(t)).click(),t);
await A.evaluate('openOnline()');await click(A,'Crear sala');await A.waitForFunction('NET.on',null,{timeout:12000});const code=await A.evaluate('NET.code');console.log('sala',code.length);
for(const p of [B,C]){await p.evaluate('openOnline()');await p.fill('#pCode',code);await click(p,'Entrar con');await p.waitForFunction('NET.on',null,{timeout:14000}).catch(async()=>console.log('fallo',await p.textContent('#panel')));}
for(const p of [A,B,C])await p.evaluate('closePanel()');
await A.evaluate(`P.x=0;P.z=-6;clearWanted()`);await B.evaluate(`{const c=spawnCar("tanque",0,-18,0,'#5f6b45');enterCar(c)}`);await C.evaluate(`P.x=-6;P.z=-14;P.invul=0;S.hp=100;S.armor=0;cops=[]`);
await A.waitForTimeout(3500);
for(const [n,p] of [['A',A],['B',B],['C',C]])console.log(n,await p.evaluate(`JSON.stringify([...NET.players.values()].map(r=>[r.name,r.type,r.x|0,r.z|0,!!r.mesh]))`));
await A.evaluate(`S.time=11;camYaw=Math.PI;P.a=Math.PI`);await A.waitForTimeout(500);await A.screenshot({path:require('../navegador').SALIDA+'/net.png'});
console.log('hp C antes',await C.evaluate('S.hp'));
await A.evaluate(`{const r=[...NET.players.values()].find(r=>r.name==='Cleo');netHit(r,60,{x:2,y:1,z:0,kind:'shot'})}`);await C.waitForTimeout(500);console.log('hp C tras golpe',await C.evaluate('S.hp'));
for(let i=0;i<4;i++){await A.evaluate(`{const r=[...NET.players.values()].find(r=>r.name==='Cleo');netHit(r,120,{x:2,y:1,z:0,kind:'shot'})}`);await A.waitForTimeout(150)}
await A.waitForTimeout(700);console.log('muerta C',await C.evaluate('P.dead>0'),'derribos A',await A.evaluate('NET.kills'),'feed B',await B.textContent('#feed'));
await B.evaluate(`netSend({k:'s',c:'constructor',w:'toString',x:'abc',n:'<img src=x onerror=alert(1)>',f:99});netSend({k:'chat',t:'hola'})`);await A.waitForTimeout(500);console.log('feed A',await A.textContent('#feed'),'img',await A.evaluate(`document.querySelectorAll('#feed img').length`));
await B.evaluate('netStop()');await A.waitForTimeout(800);console.log('tras irse B: A ve',await A.evaluate('NET.players.size'),'C ve',await C.evaluate('NET.players.size'));
await A.evaluate('netStop()');await C.waitForTimeout(1200);console.log('C sigue en sala',await C.evaluate('NET.on'));
// pública: B anfitrión, C entra; se va B y C la recupera
for(const p of [B,C]){await p.evaluate('openOnline()');await click(p,'pública');await p.waitForFunction('NET.on',null,{timeout:20000}).catch(()=>console.log('fallo publica'));}
await C.waitForTimeout(700);console.log('publica B',await B.evaluate('[NET.host,NET.code,NET.players.size].join()'),'C',await C.evaluate('[NET.host,NET.code,NET.players.size].join()'));
await B.evaluate('netStop()');await C.waitForFunction('NET.on&&NET.host',null,{timeout:12000}).catch(()=>{});console.log('C rehace sala',await C.evaluate('[NET.on,NET.host,NET.code].join()'));
console.log('ERR',A.errs,B.errs,C.errs);await b.close();process.exit()})();
