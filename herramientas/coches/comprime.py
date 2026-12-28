# comprime.py nombre…: deja los modelos de coches/ en menos de la mitad. Cada vértice pasa de 44 a 20 bytes:
#   posición y textura en 16 bits dentro de los límites de su malla (error máximo, décimas de milímetro), normal en 16 y color en 8.
# Lo que ya está comprimido no se toca. Lo deshace mallasH, en src/vehiculos/hechos.js.
import sys,json,numpy as np
for n in sys.argv[1:]:
    for f in (n,n+'_int'):
        j=json.load(open(f'coches/{f}.json'))
        if j.get('v')==2: print(f,'ya estaba'); continue
        b=open(f'coches/{f}.bin','rb').read(); s=b''; peor=0
        for q in j['m'].values():
            nv=q['nv']; A=np.frombuffer(b,'f4',nv*11,q['o']).reshape(-1,11); ni=sum(q['n']); I=np.frombuffer(b,'u2' if nv<65536 else 'u4',ni,q['o']+nv*44)
            def cuant(X): lo=X.min(0); d=np.maximum(X.max(0)-lo,1e-9); Q=np.round((X-lo)/d*65535).astype('u2'); return Q,[round(float(v),6) for v in lo],[round(float(v),6) for v in d]
            P,q['p0'],q['pd']=cuant(A[:,:3]); T,q['t0'],q['td']=cuant(A[:,6:8]); peor=max(peor,abs(P/65535*q['pd']+q['p0']-A[:,:3]).max())
            q['o']=len(s); s+=P.tobytes()+np.round(A[:,3:6].clip(-1,1)*32767).astype('i2').tobytes()+T.tobytes()+np.round(np.sqrt(A[:,8:11].clip(0,1))*255).astype('u1').tobytes(); s+=b'\0'*(-len(s)%4); q['i']=len(s); s+=I.tobytes(); s+=b'\0'*(-len(s)%4)
        j['v']=2; json.dump(j,open(f'coches/{f}.json','w'),separators=(',',':')); open(f'coches/{f}.bin','wb').write(s); print(f,len(b)//1024,'→',len(s)//1024,'KB; error máximo %.3f mm'%(peor*1000))
