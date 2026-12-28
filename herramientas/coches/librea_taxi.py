# librea_taxi.py textura_de_la_patrulla.png salida.png: la pintura del taxi, sobre el mismo despiece que la patrulla.
import sys
from PIL import Image,ImageDraw,ImageFont
F='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'; im=Image.new('RGB',(1024,1024),'#f2b90f'); d=ImageDraw.Draw(im); NE='#0f8f86'; OS='#1b1d20'
for y,x0,x1 in ((590,0,1023),(866,0,1023)): d.rectangle([x0,y,x1,y+15],fill=OS); d.rectangle([x0,y+17,x1,y+21],fill=NE)
def pon(t,cx,cy,s,c):
    f=ImageFont.truetype(F,s*4); w=f.getbbox(t); l=Image.new('L',(w[2]+16,w[3]+16)); ImageDraw.Draw(l).text((8,4),t,font=f,fill=255); l=l.resize((l.width//4,l.height//4),Image.LANCZOS).transpose(Image.FLIP_TOP_BOTTOM); im.paste(Image.new('RGB',l.size,c),(int(cx-l.width/2),int(cy-l.height/2)),l)
for cx,cy in ((420,562),(598,838)): pon('TAXI',cx,cy,30,OS); pon('MADRID NEÓN',cx,cy-28,11,OS)
im.save(sys.argv[-1])
