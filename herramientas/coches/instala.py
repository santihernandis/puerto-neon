# instala.py carpeta_de_coche.py nombre…: lleva a coches/ lo que ha sacado coche.py, sin repetir texturas, con nuestras matrículas y comprimido.
import sys,os,glob,json,hashlib,shutil,subprocess
O,L=sys.argv[1],sys.argv[2:]; md=lambda f:hashlib.md5(open(f,'rb').read()).hexdigest()
fichas=lambda:{os.path.basename(f)[:-5]:json.load(open(f)) for f in glob.glob('coches/*.json') if not f.endswith('_int.json')}
h={md(f):os.path.basename(f)[:-4] for f in sorted(glob.glob('coches/*.jpg'))}
for n in L:
    tex={'placas':'placas'}; j=json.load(open(f'{O}/{n}.json'))
    for f in sorted(glob.glob(f'{O}/{n}_*.jpg')):
        k=os.path.basename(f)[len(n)+1:-4]
        if k=='placas': continue
        m=md(f)
        if m not in h: h[m]=f'{n}_{k}'; shutil.copy(f,f'coches/{n}_{k}.jpg')
        if h[m]!=f'{n}_{k}' or k=='pintura': tex[k]=h[m]
    if 'insignias' not in j['m']: tex['insignias']='sedan_insignias'
    j['tex']=tex; json.dump(j,open(f'coches/{n}.json','w'))
    for e in('.bin','_int.bin','_int.json'): shutil.copy(f'{O}/{n}{e}','coches/')
subprocess.run([sys.executable,'herramientas/coches/comprime.py',*L],check=True)
usa={j['tex'].get(k,f'{n}_{k}') for n,j in fichas().items() for k in('piezas','luces','insignias','placas','rueda','goma','interior','pintura')}
for f in glob.glob('coches/*.jpg'):
    if os.path.basename(f)[:-4] not in usa: print('sobra',f); os.remove(f)
