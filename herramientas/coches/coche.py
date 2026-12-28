# coche.py modelo.glb carpeta nombre: pasa un coche de la serie de DanielZhabotinsky al formato del juego, sin tocar su forma.
#   nombre.bin/json  exterior · nombre_int.bin/json  interior (solo se pide al abrir una puerta) · texturas aparte
# Ejes de salida, en metros: x a la izquierda, y arriba, z hacia el morro; origen en el suelo, entre los ejes.
import bpy,sys,json,re,numpy as np
from PIL import Image
# PINTURA=textura.png cambia los colores de la carrocería (no su forma); el puente de luces, si lo hay, sale aparte.
import os
f,O,NOM=sys.argv[-3:]; PINTURA=os.environ.get('PINTURA')
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=f); bpy.context.view_layer.update()
ms=[o for o in bpy.data.objects if o.type=='MESH']
# otros modelos del mismo autor dicen Left/Right en vez de FL/FR: se les pone el mismo nombre
for o in ms:
    n=re.sub(r'^wheel_','Wheel_',o.name); n=re.sub(r'^(Door(?:card|_Glass|_inner)?)_(Left|Right)',lambda q:q[1]+('_FL' if q[2].lower()=='left' else '_FR'),n,flags=re.I); n=re.sub(r'^Door_inner_(F[LR])',r'Door_\1_inner',n)
    if n!=o.name: o.name=n
def pts(o):
    n=len(o.data.vertices); c=np.empty(n*3); o.data.vertices.foreach_get('co',c); M=np.array(o.matrix_world); return c.reshape(-1,3)@M[:3,:3].T+M[:3,3]
W={k:[o for o in ms if o.name.startswith('Wheel_'+k)] for k in('FL','FR','RL','RR')}      # llanta y, a veces, neumático aparte
todo=np.vstack([pts(o) for o in ms]); K=.0254 if np.ptp(todo[:,0])>20 else 1
junta=lambda l:np.vstack([pts(o) for o in l]); cen={k:(junta(l).min(0)+junta(l).max(0))/2 for k,l in W.items()}; x0=(cen['FL'][0]+cen['RL'][0])/2; y0=min(junta(l)[:,2].min() for l in W.values())
G=1 if cen['FL'][0]<cen['RL'][0] else -1      # alguno viene mirando hacia atrás
sw=lambda a:np.stack([-a[:,1]*G,a[:,2],-a[:,0]*G],1); O0=np.array([-G*sum(c[1] for c in cen.values())/4,y0,-x0*G])
def tex(m):
    if PINTURA and m.name==PINT: return LIBREA
    p=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'); l=p.inputs['Base Color'].links
    if not l: return None
    s=l[0].from_node
    while s.type!='TEX_IMAGE': s=next(k.from_node for i in s.inputs for k in i.links)
    return s.image
PX={}
def px(i):
    if i.name not in PX: w,h=i.size; PX[i.name]=np.array(i.pixels[:],dtype='f4').reshape(h,w,4)
    return PX[i.name]
def malla(o,quita=None):
    me=o.data; me.calc_loop_triangles(); L=len(me.loops); vi=np.empty(L,int); me.loops.foreach_get('vertex_index',vi)
    p=(sw(pts(o)[vi])-O0)*K; M=np.array(o.matrix_world)[:3,:3]; no=np.array([c.vector for c in me.corner_normals])@np.linalg.inv(M); no/=np.linalg.norm(no,axis=1,keepdims=True)+1e-9; no=sw(no)
    if quita is not None: p=p-quita
    uv=np.zeros(L*2); 
    if me.uv_layers: me.uv_layers[0].data.foreach_get('uv',uv)
    uv=uv.reshape(-1,2); im=tex(me.materials[0]); col=np.ones((L,3))
    T=np.array([t.loops for t in me.loop_triangles])
    if np.linalg.det(M)<0: T=T[:,::-1]
    if im:      # color medio de cada triángulo, para la versión sin texturas y la de lejos
        a=px(im); h,w=a.shape[:2]
        for t in T:
            g=np.vstack([uv[t],uv[t].mean(0,keepdims=True),(uv[t]+uv[t].mean(0))/2])%1; col[t]=(a[(g[:,1]*(h-1)).astype(int),(g[:,0]*(w-1)).astype(int),:3]**2.2).mean(0)
    A=np.round(np.hstack([p,no,uv,col]),4).astype('f4'); A,inv=np.unique(A,axis=0,return_inverse=True); return A,inv.reshape(-1)[T]
mat=lambda o:o.data.materials[0].name
# el mismo autor llama de varias formas a lo mismo: la pintura es lo que lleva la puerta por fuera
PINT=next(mat(o) for o in ms if re.match(r'Door_FL_(?!inner|glass)',o.name,re.I)); PIEZ,INS,PLA,INT,CRI='UCB_BOTTOM','BADGES','Numberplates','INTERIOR','GLASS'
LUZ=next(mat(o) for o in ms if re.search('headlights?_glass',o.name,re.I)); RUE=[]
for o in W['FL']: RUE.append(mat(o))
if PINTURA: LIBREA=bpy.data.images.load(os.path.abspath(PINTURA))
class Archivo:
    def __init__(s): s.b=b''; s.j={}
    def pon(s,n,partes):   # partes: [fijo, puerta izquierda, puerta derecha]
        V=[];I=[];c=[];n0=0
        for l in partes:
            k=0
            for A,T in l: V.append(A);I.append(T+n0);n0+=len(A);k+=T.size
            c.append(k)
        if not V: return
        A=np.vstack(V);T=np.vstack(I).astype('u2' if n0<65536 else 'u4'); s.j[n]=dict(o=len(s.b),nv=len(A),n=c); s.b+=A.tobytes()+T.tobytes(); s.b+=b'\0'*(-len(s.b)%4); print(n,len(A),[k//3 for k in c],A[:,:3].min(0),A[:,:3].max(0))
    def guarda(s,n,extra={}): open(f'{O}/{n}.bin','wb').write(s.b); json.dump({**extra,'m':s.j},open(f'{O}/{n}.json','w'))
PZ=np.vstack([sw(pts(o)) for o in ms if re.match(r'Door_F[LR]_',o.name)])[:,2]; PZ=(PZ.min(),PZ.max())
def lado(o):
    n=o.name; q=re.match('Sidemirror_(left|right)_(?!Searchlight)',n,re.I)      # el retrovisor sujeto a la puerta se mueve con ella
    if q: z=sw(pts(o))[:,2].mean(); return (1 if q[1].lower()=='left' else 2) if PZ[0]<z<PZ[1] else 0
    return 1 if re.search(r'_FL',n) and re.match('Door|Glass_door|Door_Glass',n) else 2 if re.search(r'_FR',n) and re.match('Door|Glass_door|Door_Glass',n) else 0
def reune(sel):
    r=[[],[],[]]
    for o in ms:
        if sel(o): r[lado(o)].append(malla(o))
    return r
E=Archivo(); tr=lambda o:re.search('Brakelights|Stoplight',o.name)
E.pon('pintura',reune(lambda o:PINT==mat(o))); E.pon('piezas',reune(lambda o:PIEZ in mat(o) and not o.name.startswith('Engine'))); E.pon('cristal',reune(lambda o:CRI in mat(o)))
PTE=lambda o:o.name.startswith('Lightbar_glass')
E.pon('luces',reune(lambda o:LUZ in mat(o) and not tr(o) and not PTE(o))); E.pon('atras',reune(tr)); E.pon('insignias',reune(lambda o:INS in mat(o))); E.pon('placas',reune(lambda o:PLA in mat(o)))
for o in filter(PTE,ms):      # rojo, azul y el centro claro
    A,T_=malla(o); c=A[T_][:,:,8:11].mean(1); q=np.where((c[:,0]>c[:,2]*2),0,np.where(c[:,2]>c[:,0]*2,1,2))
    for k,n in enumerate(('sirenaR','sirenaA','sirenaC')): E.pon(n,[[(A,T_[q==k])]] if (q==k).any() else [])
rue=[]
for k,l in W.items():
    c=(sw(cen[k][None])[0]-O0)*K
    for i,m in enumerate(RUE): E.pon(('rueda','goma')[i]+k,[[malla(o,c) for o in l if mat(o)==m]])
    rue.append([round(float(v),4) for v in c])
def foc(pre):
    p=np.vstack([malla(o)[0][:,:3] for o in ms if re.search(pre,o.name,re.I)]); return [[round(float(v),3) for v in p[p[:,0]*s>0].mean(0)] for s in(1,-1)]
E.guarda(NOM,{'ruedas':rue,'focos':{'del':foc(r'headlights?_glass(?!_TS)'),'tras':foc('Brakelights|Stoplight')}})
I=Archivo(); I.pon('interior',reune(lambda o:INT in mat(o).upper() and not o.name.startswith('Steering'))); I.pon('volante',reune(lambda o:o.name.startswith('Steering'))); I.guarda(NOM+'_int')
for m in {mat(o):o.data.materials[0] for o in ms}.values():
    im=tex(m); n=next((v for k,v in {**({PINT:'pintura'} if PINTURA else {}),PIEZ:'piezas',LUZ:'luces',INS:'insignias',PLA:'placas',INT:'interior',**dict(zip(RUE,('rueda','goma')))}.items() if k in m.name),None)
    if im and n: a=(px(im)[::-1,:,:3]*255).clip(0,255).astype('u1'); Image.fromarray(a).save(f'{O}/{NOM}_{n}.jpg',quality=82); print('TEX',n,im.size[0])

# medidas para la ficha del juego (src/contenido/coches.js), en metros
def caja(pre,fl=0):
    q=[malla(o)[0][:,:3] for o in ms if re.search(pre,o.name,fl)]; a=np.vstack(q); return [[round(float(v),3) for v in f] for f in (a.min(0),a.max(0))]
for n,pre in (('todo','.'),('puerta',r'^Door_FL_(?!inner|glass)'),('ventana','^(Door_?Glass|Glass_door)_FL|^Doorglass_FL'),('volante','^Steering_?wheel'),('salpicadero','^Dashboard'),('asientos','^Seat'),('forro','^Doorcard_FL'),('luna','^Wi?e?i?ndshield')):
    try: print('MED',n,*caja(pre,re.I))
    except ValueError: print('MED',n,'-')
a=np.vstack([malla(o)[0][:,:3] for o in ms if re.match('Seat',o.name)]); d=a[(a[:,0]>.12)]
for z in np.arange(-.8,.9,.1):      # perfil del asiento del conductor: altura por tramos de largo
    q=d[abs(d[:,2]-z)<.05]
    if len(q): print('ASIENTO z %.1f  x %.2f..%.2f  y %.2f..%.2f'%(z,q[:,0].min(),q[:,0].max(),q[:,1].min(),q[:,1].max()))
