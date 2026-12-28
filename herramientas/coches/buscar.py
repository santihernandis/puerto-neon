# buscar.py "expresión" [salida.json]: busca coches con licencia abierta en el catálogo Objaverse (modelos de Sketchfab).
#   python3 herramientas/coches/buscar.py "convertible|cabrio|roadster"
# buscar.py --baja id salida.glb: descarga uno.
import sys,json,gzip,re,urllib.request
from concurrent.futures import ProcessPoolExecutor
B='https://huggingface.co/datasets/allenai/objaverse/resolve/main/'
def lee(u): return urllib.request.urlopen(B+u,timeout=90).read()
def f(a):
    i,exp=a
    for t in range(3):
        try: d=json.loads(gzip.decompress(lee(f'metadata/000-{i:03d}.json.gz'))); break
        except Exception as e: err=str(e)
    else: return [('ERR',i,err)]
    o=[]
    for k,m in d.items():
        n=m.get('name') or ''; tg=' '.join(t.get('name','') for t in m.get('tags',[]))
        if m.get('license') in('by','cc0') and re.search(r'\b('+exp+r')\b',n+' '+tg,re.I): o.append((k,n,m['license'],m.get('faceCount'),m.get('likeCount'),m['user'].get('username'),tg[:160],(m.get('description') or '')[:900].replace('\n',' '),m.get('viewerUrl')))
    return o
if __name__=='__main__':
    if sys.argv[1]=='--baja':
        J=json.loads(gzip.decompress(lee('object-paths.json.gz'))); k=next(k for k in J if k.startswith(sys.argv[2])); open(sys.argv[3],'wb').write(lee(J[k])); print(k); sys.exit()
    with ProcessPoolExecutor(8) as p: r=[x for l in p.map(f,[(i,sys.argv[1]) for i in range(160)]) for x in l]
    mal=[x for x in r if x[0]=='ERR']; r=sorted((x for x in r if x[0]!='ERR'),key=lambda x:-(x[4] or 0))
    if mal: print('SIN LEER',len(mal),'partes del catálogo:',mal[0])
    if len(sys.argv)>2: json.dump(r,open(sys.argv[2],'w'),ensure_ascii=False)
    for x in r[:80]: print(x[0][:8],x[2],x[3],'♥',x[4],x[5],'|',x[1][:60],'|',x[7][:160])
