# matriculas.py salida.jpg: las matrículas de todos los coches, en la misma cuadrícula (6 × 12) que usan los modelos.
import sys,random
from PIL import Image,ImageDraw,ImageFont
F='/usr/share/fonts/truetype/crosextra/Carlito-Bold.ttf'; random.seed(27); W,H=1024/6,1024/12; im=Image.new('RGB',(1024,1024),'#101114'); d=ImageDraw.Draw(im); g=ImageFont.truetype(F,31); p=ImageFont.truetype(F,15)
for r in range(12):
    for c in range(6):
        x,y=c*W,r*H; d.rounded_rectangle([x+2,y+3,x+W-3,y+H-4],7,fill='#eef0f1',outline='#24262a',width=2); d.rectangle([x+5,y+6,x+27,y+H-7],fill='#0f8f86'); d.text((x+16,y+H/2),'MN',font=p,fill='#fff',anchor='mm')
        t='%04d '%random.randrange(10000)+''.join(random.choice('BCDFGHJKLMNPRSTVWXYZ') for _ in range(3)); d.text((x+97,y+H/2),t,font=g,fill='#15171c',anchor='mm')
im.transpose(Image.FLIP_TOP_BOTTOM).save(sys.argv[1],quality=80)
