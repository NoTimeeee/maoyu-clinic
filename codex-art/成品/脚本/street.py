from PIL import Image,ImageDraw
from pathlib import Path
import numpy as np
d=Path(__file__).resolve().parents[1]
assets=d.parents[1]/'assets'
pr=d/'预览/第二轮'
pr.mkdir(parents=True,exist_ok=True)
def save(im,p):
    if not p.exists():im.save(p)
def strip(name,frames,durations):
    w,h=frames[0].size
    s=Image.new('RGBA',(w*len(frames),h))
    for i,f in enumerate(frames):
        assert set(np.unique(np.array(f)[:,:,3]))<={0,255}
        s.paste(f,(w*i,0))
    save(s,d/(name+'.png'))
    gif=pr/(name+'.gif')
    if not gif.exists():
        fs=[f.resize((w*4,h*4),0) for f in frames]
        fs[0].save(gif,save_all=True,append_images=fs[1:],loop=0,duration=durations,disposal=2,optimize=False)

ink='#241c30';skin='#f0aa77';sun='#ffda93';glass='#24475a';white='#fff3d5';steel='#8895ac';blue='#216ab6';red='#c03a40'
def line(c,w,*p):q.line(p,fill=c,width=w,joint='curve')
def rect(x,y,u,v,c,o=ink):q.rectangle((x,y,u,v),c,o)
def oval(x,y,u,v,c,o=ink):q.ellipse((x,y,u,v),c,o)
def poly(c,*p):q.polygon(p,c,ink)
def van(light):
 global q
 im=Image.new('RGBA',(160,84));q=ImageDraw.Draw(im)
 q.rounded_rectangle((2,11,110,68),6,fill=white,outline=ink,width=2)
 poly(white,93,15,112,15,117,17,136,41,153,46,157,52,157,68,92,68)
 rect(4,53,155,66,'#c3c5ce',None);rect(3,44,141,50,red,None)
 line('#ff8d65',1,3,44,141,44)
 for x in [7,47]:
  q.rounded_rectangle((x,19,x+35,40),3,fill=glass,outline=ink,width=2)
  line('#4c8395',2,x+3,36,x+12,23);line('#90b1bb',1,x+9,36,x+18,23)
  line(steel,1,x+38,15,x+38,60)
 poly(glass,92,20,110,20,124,40,92,40)
 poly(glass,114,20,117,20,134,40,128,40)
 line('#87adbd',2,98,34,107,22)
 line(ink,1,89,16,89,62,114,62,122,44)
 rect(94,43,100,44,ink);rect(121,36,129,41,steel)
 rect(145,48,155,54,sun);rect(2,47,5,58,red)
 rect(3,63,156,69,steel);rect(140,61,158,68,glass)
 for x in [31,124]:
  oval(x-14,54,x+14,82,ink);oval(x-11,57,x+11,79,'#403746');oval(x-7,61,x+7,75,steel);oval(x-4,64,x+4,72,glass);oval(x-2,66,x+1,69,white)
 oval(47,31,76,60,white)
 for dx,dy in [(0,11),(10,6),(-10,6)]:line(blue,5,62-dx,46-dy,62+dx,46+dy)
 line(white,1,62,38,62,54);line(white,1,60,41,64,44,60,48,63,50)
 rect(88,10,112,14,steel)
 for j,x in enumerate([88,101]):
  on=light==j+1
  rect(x,5,x+11,10,'#7de9ff' if on else blue)
  line(white if on else '#468fca',1,x+2,6,x+8,6)
  if on:
   line('#74daff',1,x-4,2,x-2,4);line('#74daff',1,x+5,0,x+5,3);line('#74daff',1,x+12,3,x+15,1)
 return im
strip('ambulance',[van(i) for i in range(3)], [220,180,180])
def person(k,i):
 global q
 im=Image.new('RGBA',(40,60));q=ImageDraw.Draw(im)
 coat,shadow,hair=[('#ac4347','#722b40','#423041'),('#756b56','#4a4245','#cdc7ba'),('#526da4','#344572','#332941'),('#426278','#2a4155','#302333'),('#e09833','#a44e31','#412835')][k]
 child=k==4;old=k==1
 step=[1,.55,-.45,-1,-.55,.45][i]
 y=([3,1,0,3,1,0] if child else [1,0,0,1,0,0])[i]+[5,5,1,2,14][k]
 hip=y+(25 if child else 30)
 def limb(c,w,*p):
  line(ink,w+2,*p);line(c,w,*p)
 def leg(sign):
  z=step*sign;back=(i+(3 if sign<0 else 0))%6
  lift=[0,0,0,0,4,3][back]+(2 if child and back in (4,5) else 0)
  x=18+round(z*(5 if old else 9))
  knee=18+round(z*4)+(4 if lift else 0)
  limb('#353148' if sign<0 else '#48465b',4,18,hip-2,knee,(hip+56)//2,x,56-lift)
  rect(x-2,55-lift,x+2,58-lift,ink);rect(x-2,57-lift,x+5,59-lift,'#634038');line('#b18760',1,x-1,58-lift,x+3,58-lift)
 leg(-1);leg(1)
 arm=11 if old else 20+round(7*step)
 limb(shadow,3,21,y+15,arm,hip-2)
 oval(arm-1,hip-3,arm+2,hip,skin)
 poly(coat,16,y+11,23,y+12,26,y+19,25,hip-5,26,hip,11,hip,13,y+17)
 line(shadow,2,14,y+17,13,hip-2,24,hip-2)
 line(sun,1,15,y+14,19,y+13)
 if k in (2,4):
  q.rounded_rectangle((7,y+13,15,y+25),2,fill='#ab5231' if child else '#293d61',outline=ink)
  rect(8,y+19,14,y+24,'#c2603c' if child else '#496889');line(ink,1,12,y+14,19,y+13,21,y+21)
 if k==3:rect(21,y+19,25,y+22,shadow);line('#ffb946',2,14,y+24,24,y+24)
 x=22 if old else 20
 oval(x-5,y+1,x+5,y+13,skin)
 rect(x+4,y+7,x+6,y+9,skin,None);line(ink,1,x+6,y+8,x+6,y+9,x+5,y+9)
 oval(x-7,y,x+5,y+6,hair);rect(x-6,y+4,x-2,y+10,hair,None)
 line(ink,1,x+3,y+7,x+3,y+8);line('#964f3c',1,x+3,y+11,x+4,y+11)
 line(sun,1,x-4,y+2,x,y+1);rect(x-3,y+7,x-2,y+8,skin,None)
 if old:
  line(ink,1,21,y+7,27,y+7,27,y+9,24,y+9,24,y+7)
  line('#968677',2,16,y+13,24,y+14)
 if k==0:oval(9,y+2,15,y+8,hair)
 if k==3:
  q.pieslice((12,y-1,26,y+10),180,360,'#e6a433',ink);rect(12,y+4,29,y+6,'#ffbf48')
 hand=18-round(step*7)
 if old:hand=9
 if k in (0,3):hand=24-round(step*3)
 end=hip-3 if child or old else hip-1
 limb(coat,4,17,y+16,14 if old else (hand+15)//2,y+21,hand,end)
 if k in (0,3):
  q.arc((hand-4,end,hand+4,end+9),180,360,ink,width=2)
  if k==0:
   for j in (-4,0,4):oval(hand+j-2,end+1,hand+j+2,end+6,'#749644')
   poly('#ca8242',hand-7,end+4,hand+7,end+4,hand+5,end+11,hand-5,end+11)
   for j in (6,9):line(sun,1,hand-4,end+j,hand+4,end+j)
  else:
   rect(hand-8,end+4,hand+8,end+13,'#613d3b');rect(hand-8,end+4,hand+8,end+7,red)
   rect(hand-1,end+6,hand+1,end+9,sun)
 oval(hand-2,end-1,hand+1,end+2,skin)
 return im
for k,n in enumerate(['dama','laoye','student','worker','kid']):
 strip('walk-'+n,[person(k,i) for i in range(6)],[141,186,108,134,89][k])

scene=Image.new('RGB',(1672,1884),'#855d50')
for i,n in enumerate(['spring','autumn','winter','spring-night','summer-night','autumn-night','winter-night']):
 im=Image.open(d/f'front-{n}.png')
 scene.paste(im.resize((836,471),0),(i%2*836,i//2*471))
a=Image.open(d/'ambulance.png')
scene.paste(a,(1014,1425),a)
for i,n in enumerate(['dama','laoye','student','worker','kid']):
 a=Image.open(d/f'walk-{n}.png').resize((408,102),0)
 scene.paste(a,(840+i%2*412,1532+i//2*113),a)
save(scene,pr/'预览-第七批.png')