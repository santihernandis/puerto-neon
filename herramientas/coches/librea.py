# librea.py textura_original.png salida.png: pinta la patrulla de Madrid Neón sobre la carrocería; la forma del coche no cambia.
import sys
from PIL import Image,ImageDraw,ImageFont
import numpy as np
F='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
a=np.array(Image.open(sys.argv[1]).convert('L')).astype(float)/255
def liso(x0,y0,x1,y1,v): a[y0:y1,x0:x1]=v      # borra los rótulos que traía
for c in ((125,215,255,245,0),(510,145,625,170,0),(790,290,1005,385,1),(262,575,300,605,0),(365,508,510,600,1),(900,570,975,605,0),(50,845,122,880,0),(505,785,645,875,1),(716,852,754,882,0)): liso(*c)
AZ=np.array([24,36,78.]); BL=np.array([236,239,242.]); im=Image.fromarray((AZ+(BL-AZ)*a[:,:,None]).clip(0,255).astype('u1')); d=ImageDraw.Draw(im); NE='#19c9b4'
for y,x0,x1 in ((604,0,1023),(880,0,1023)): d.rectangle([x0,y,x1,y+9],fill=NE)      # banda baja de los costados
def pon(t,cx,cy,s,c,gira=False):
    f=ImageFont.truetype(F,s*4); w=f.getbbox(t); l=Image.new('L',(w[2]+16,w[3]+16)); ImageDraw.Draw(l).text((8,4),t,font=f,fill=255); l=l.resize((l.width//4,l.height//4),Image.LANCZOS)
    l=l.transpose(Image.FLIP_LEFT_RIGHT if gira else Image.FLIP_TOP_BOTTOM); im.paste(Image.new('RGB',l.size,c),(int(cx-l.width/2),int(cy-l.height/2)),l)
azul='#18244e'
for cx,cy in ((420,574),(598,850)): pon('POLICÍA',cx,cy,25,azul); pon('MADRID NEÓN',cx,cy-27,11,azul)
pon('POLICÍA',567,159,16,'#eceff2'); pon('POLICÍA',190,230,16,'#eceff2'); pon('N-27',896,337,58,azul,True)
im.save(sys.argv[2])
