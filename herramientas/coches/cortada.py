# cortada.py modelo.glb carpeta nombre: como coche.py, para los modelos que traen la carrocería en una sola malla.
# La puerta se separa cortando los polígonos por su junta; ningún vértice se mueve. Cada coche tiene abajo su reparto de piezas y su junta.
import bpy,sys,json,re,numpy as np
from PIL import Image
f,O,NOM=sys.argv[-3:]
# reparto: [expresión sobre «objeto|material», destino], la primera que coincide manda. junta: polígonos convexos (z, y) en metros, con z desde el centro del largo.
C={
'linde':dict(k=.0254,e=.979,ancho=.42,rep=[['headlight_left.*glass','luces'],['stoplights_solar_glass_0','atras'],['wheels.*tier','goma'],['wheels','rueda'],['void','interior'],['solar_glass_0','cristal'],['solar_body','pintura'],['.','piezas']],
  junta=[[(.95,.23),(1.,.6),(1.,.93),(-.19,1.02),(-.18,.26)],[(1.,.93),(.55,1.25),(.25,1.36),(-.23,1.405),(-.19,1.02)]]),
'morlaco':dict(k=.0254,e=.963,ancho=.42,rep=[['light','luces'],['rim','rueda'],['tire','goma'],['void','interior'],['glass','cristal'],['body','pintura'],['.','piezas']],
  junta=[[(.63,.3),(.62,.5),(.58,.72),(.5,.86),(.42,.92),(-.54,.92),(-.54,.72),(-.47,.5),(-.37,.295)],[(.36,.92),(.12,1.262),(-.51,1.262),(-.54,.92)]]),
'recadera':dict(k=.0254,e=1.0016,ancho=.3,medio=.84,rep=[['wheels.*tier','goma'],['wheels','rueda'],['void','interior'],['glass_glass','cristal'],['lights_glass','piezas'],['lights_0|466','luces'],['body','pintura'],['.','piezas']],
  junta=[[(1.82,.47),(1.82,1.15),(.79,1.15),(.79,.47)],[(1.78,1.15),(1.33,1.575),(.8,1.575),(.79,1.15)]]),
'mula':dict(k=.01,e=1,ancho=.4,rep=[['STOPLIGHTS','atras'],['HEALDIGHT','luces'],['WHEEL','rueda'],['INTERIOR','interior'],['GLASS_0$','cristal'],['_body_0','pintura'],['.','piezas']],junta=None,
  puerta={'DOOR_FRONT_LEFT':1,'DOOR_FRONT_RIGHT':2}),
}[NOM]
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=f); bpy.context.view_layer.update()
ms=[o for o in bpy.data.objects if o.type=='MESH']
def pts(o): c=np.empty(len(o.data.vertices)*3); o.data.vertices.foreach_get('co',c); M=np.array(o.matrix_world); return c.reshape(-1,3)@M[:3,:3].T+M[:3,3]
des=lambda o:next(d for e,d in C['rep'] if re.search(e,o.name))
A=np.vstack([pts(o) for o in ms]); lo,hi=A.min(0),A.max(0); med=(lo+hi)/2; K=C['k']
R=np.vstack([pts(o) for o in ms if des(o) in('rueda','goma')]); suelo=R[:,2].min()
if NOM=='recadera': G=-1      # viene mirando hacia atrás
else: G=1
def giro(p): return np.stack([-(p[:,1]-med[1])*G,p[:,2]-suelo,-(p[:,0]-med[0])*G],1)*K
r=giro(R); d=r[:,2]; corte=(d.min()+d.max())/2; ejes=[(d[d>corte].min()+d[d>corte].max())/2,(d[d<corte].min()+d[d<corte].max())/2]; ZM=sum(ejes)/2; XM=(r[:,0].min()+r[:,0].max())/2
def textura(m):
    b=next((n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')); l=b.inputs['Base Color'].links
    if l:
        cola=[l[0].from_node]
        while cola:
            n=cola.pop(0)
            if n.type=='TEX_IMAGE': return n.image,None
            cola+=[k.from_node for i in n.inputs for k in i.links]
    return None,np.maximum(np.array(b.inputs['Base Color'].default_value[:3]),.011)      # el negro puro no deja ver ni la forma
PX={}
def px(i):
    if i.name not in PX: w,h=i.size; PX[i.name]=np.array(i.pixels[:],'f4').reshape(h,w,4)[:,:,:3]
    return PX[i.name]
# un atlas por destino con todas sus texturas
AT={}
for o in ms: AT.setdefault(des(o),{}).setdefault(o.data.materials[0].name,o.data.materials[0])
def atlas(q):
    L=list(AT[q].items()); g=int(np.ceil(np.sqrt(len(L)))); T=1024 if g==1 and textura(L[0][1])[0] else 1024//g if g>1 else 16; I=Image.new('RGB',(T*g,T*g))
    for i,(n,m) in enumerate(L):
        im,c=textura(m); t=Image.fromarray((px(im)[::-1]*255).clip(0,255).astype('u1')).resize((T,T),Image.LANCZOS) if im else Image.new('RGB',(T,T),tuple(int(v**(1/2.2)*255) for v in c)); I.paste(t,(i%g*T,(g-1-i//g)*T))
    return I,{n:(i%g,i//g,g) for i,(n,_) in enumerate(L)}
ATL={q:atlas(q) for q in AT}
if NOM=='linde': ATL['luces']=(Image.new('RGB',ATL['luces'][0].size,(196,204,212)),ATL['luces'][1])
def tris(o):      # (n, 3, 11)
    me=o.data; me.calc_loop_triangles(); L=len(me.loops); vi=np.empty(L,int); me.loops.foreach_get('vertex_index',vi); M=np.array(o.matrix_world)[:3,:3]; no=np.array([c.vector for c in me.corner_normals])@np.linalg.inv(M); no/=np.linalg.norm(no,axis=1,keepdims=True)+1e-9; no=np.stack([-no[:,1]*G,no[:,2],-no[:,0]*G],1)
    p=giro(pts(o)[vi]); p[:,0]-=XM; p[:,2]-=ZM; uv=np.zeros(L*2)
    if me.uv_layers: me.uv_layers[0].data.foreach_get('uv',uv)
    uv=uv.reshape(-1,2); T=np.array([t.loops for t in me.loop_triangles]); m=me.materials[0]; im,c=textura(m); a,b,g=ATL[des(o)][1][m.name]; col=np.ones((L,3))
    if np.linalg.det(M)<0: T=T[:,::-1]
    U=uv[T]
    if im:
        q=px(im); h,w=q.shape[:2]; ce=U.mean(1); s=np.stack([U[:,0],U[:,1],U[:,2],ce],1)%1; cc=(q[(s[...,1]*(h-1)).astype(int),(s[...,0]*(w-1)).astype(int)]**2.2).mean(1)
    else: cc=np.tile(c,(len(T),1)); U=np.full_like(U,.5)
    U=U-np.floor(U.min(1,keepdims=True)+1e-4)
    if g>1: U=np.clip(U,.004,.996); U=(U+[a,b])/g
    return np.concatenate([p[T],no[T],U,np.repeat(cc[:,None],3,1)],2)
# corte por polígonos convexos en el plano (z, y)
def parte(t,pol):
    fuera=[]; pol=np.array(pol); u,v=pol[1]-pol[0],pol[2]-pol[1]; s=np.sign(u[0]*v[1]-u[1]*v[0])
    for a,b in zip(pol,np.roll(pol,-1,0)):
        d=s*((b[0]-a[0])*(t[:,1]-a[1])-(b[1]-a[1])*(t[:,2]-a[0])); den,fue=[],[]; n=len(t)
        for i in range(n):
            j=(i+1)%n
            if d[i]>=0: den.append(t[i])
            if d[i]<=0: fue.append(t[i])
            if d[i]*d[j]<0: v=t[i]+(t[j]-t[i])*(d[i]/(d[i]-d[j])); den.append(v); fue.append(v)
        if len(fue)>2: fuera.append(np.array(fue))
        if len(den)<3: return None,[*fuera]
        t=np.array(den)
    return t,fuera
JUN=[[(z*C['e']-ZM,y*C['e']) for z,y in p] for p in C['junta']] if C['junta'] else []
if JUN: print('JUNTA',[[(round(float(z),3),round(float(y),3)) for z,y in p] for p in JUN])
abre=lambda t:[np.array([t[0],t[i],t[i+1]]) for i in range(1,len(t)-1)]
W2=C.get('medio') or (hi[1]-lo[1])*K/2      # media anchura de la cabina
def reparte(o,q):
    T=tris(o); s=[[],[],[]]
    for n,l in (C.get('puerta') or {}).items():
        if o.name.startswith(n): s[l]=list(T); return s
    if not JUN or q not in('pintura','piezas','cristal','interior'): s[0]=list(T); return s
    for t in T:
        x=t[:,0].mean(); n=np.cross(t[1,:3]-t[0,:3],t[2,:3]-t[0,:3]); n/=np.linalg.norm(n)+1e-12; fin=W2-(.22 if q=='interior' else C['ancho'])
        if abs(x)<fin or (abs(n[0])<.42 and q!='piezas') or (q=='piezas' and t[:,1].max()<.35): s[0].append(t); continue
        l=1 if x>0 else 2; resto=[t]
        for p in JUN:
            nuevo=[]
            for u in resto:
                den,fue=parte(u,p)
                if den is not None: s[l]+=abre(den)
                nuevo+=fue
            resto=nuevo
        for u in resto: s[0]+=abre(u)
    return s
DAT={}
for o in ms:
    q=des(o); s=reparte(o,q)
    for i in range(3): DAT.setdefault(q,[[],[],[]])[i]+=s[i]
class Archivo:
    def __init__(s): s.b=b''; s.j={}
    def pon(s,n,partes):
        c=[len(p)*3 for p in partes]
        if not sum(c): return
        V=np.round(np.vstack([np.array(p).reshape(-1,11) for p in partes if len(p)]),4).astype('f4'); A,inv=np.unique(V,axis=0,return_inverse=True); T=inv.reshape(-1).astype('u2' if len(A)<65536 else 'u4'); s.j[n]=dict(o=len(s.b),nv=len(A),n=c); s.b+=A.tobytes()+T.tobytes(); s.b+=b'\0'*(-len(s.b)%4); print(n,len(A),[k//3 for k in c],A[:,:3].min(0).round(3),A[:,:3].max(0).round(3))
    def guarda(s,n,extra={}): open(f'{O}/{n}.bin','wb').write(s.b); json.dump({**extra,'m':s.j},open(f'{O}/{n}.json','w'))
E=Archivo(); at=[]
if NOM in('morlaco','recadera'):      # los pilotos vienen con los faros: son los de atrás
    L=DAT['luces'][0]; at=[t for t in L if t[:,2].mean()<0]; DAT['luces'][0]=[t for t in L if t[:,2].mean()>=0]; DAT['atras']=[at,[],[]]
for q in('pintura','piezas','cristal','luces','atras'):
    if q in DAT: E.pon(q,DAT[q])
rue=[]
for k,(sx,sz) in dict(FL=(1,1),FR=(-1,1),RL=(1,-1),RR=(-1,-1)).items():
    sel={q:[t for t in DAT[q][0] if t[:,0].mean()*sx>0 and t[:,2].mean()*sz>0] for q in('rueda','goma') if q in DAT}; P=np.vstack([t[:,:3] for l in sel.values() for t in l]); c=(P.min(0)+P.max(0))/2; rue.append([round(float(v),4) for v in c]); z=np.zeros(11); z[:3]=c
    for q,l in sel.items(): E.pon(q+k,[[t-z for t in l],[],[]])
def foco(q):
    P=np.vstack([t[:,:3] for t in DAT[q][0]]); return [[round(float(v),3) for v in P[P[:,0]*s>0].mean(0)] for s in(1,-1)]
for q in('luces','atras'):
    if not DAT.get(q,[[]])[0]: print('SIN',q)
if NOM=='linde':      # no trae matrícula: dos placas planas, con una casilla de nuestra textura, pegadas a la chapa
    def placa(y,sz,w=.26,h=.057):
        P=np.vstack([t[:,:3] for q in('pintura','piezas') for t in DAT[q][0]]); k=(abs(P[:,0])<.3)&(abs(P[:,1]-y)<.12); z=(P[k][:,2]*sz).max()*sz+.006*sz; v=lambda x,yy,a,b:np.array([x*sz,yy,z,0,0,sz,(a+.03)/6 if a==0 else (a-.03)/6,(b+.05)/12 if b==0 else (b-.05)/12,.8,.8,.8]); q=[v(-w,y-h,0,0),v(w,y-h,1,0),v(w,y+h,1,1),v(-w,y+h,0,1)]; return [np.array([q[0],q[1],q[2]]),np.array([q[0],q[2],q[3]])]
    E.pon('placas',[placa(.42,1)+placa(.52,-1),[],[]])
E.guarda(NOM,{'ruedas':rue,'focos':{'del':foco('luces'),'tras':foco('atras')}})
# el volante es la pieza suelta del interior más parecida a un aro delante de quien conduce
I=Archivo(); T=np.array(DAT['interior'][0]); p=np.round(T[:,:,:3]*500).astype(int); _,inv=np.unique(p.reshape(-1,3),axis=0,return_inverse=True); inv=inv.reshape(-1,3); par=np.arange(inv.max()+1)
def raiz(x):
    while par[x]!=x: par[x]=par[par[x]]; x=par[x]
    return x
for a,b,c in inv: par[raiz(b)]=raiz(a); par[raiz(c)]=raiz(a)
g=np.array([raiz(a) for a in inv[:,0]]); vol=np.zeros(len(T),bool)
for k in np.unique(g):
    q=T[g==k][:,:,:3].reshape(-1,3); d=q.max(0)-q.min(0); c=(q.max(0)+q.min(0))/2
    if len(q)>90: print('ISLA',len(q)//3,'de',q.min(0).round(2),'a',q.max(0).round(2))
    if .28<d[0]<.48 and .15<d[1]<.48 and .15<c[0]<.65 and len(q)>150 and c[1]>.55 and d[2]<.35: vol|=g==k; print('VOLANTE',c.round(3),d.round(3))
I.pon('interior',[list(T[~vol]),DAT['interior'][1],DAT['interior'][2]]); I.pon('volante',[list(T[vol]),[],[]] if vol.any() else [[T[0]*0],[],[]]); I.guarda(NOM+'_int')
for q,(im,_) in ATL.items():
    if q in('piezas','luces','rueda','goma','interior'): im.save(f'{O}/{NOM}_{q}.jpg',quality=82)
print('MED todo',E and [round(float(v),3) for v in ((lo[2]-suelo)*K,(hi[2]-suelo)*K,(hi[0]-lo[0])*K,(hi[1]-lo[1])*K)],'ejes',[round(e-ZM,3) for e in ejes],'largo hasta',round((hi[0]-lo[0])*K/2-ZM,3))
