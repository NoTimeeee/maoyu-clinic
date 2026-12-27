from PIL import Image,ImageDraw
from pathlib import Path
import numpy as np
d=Path(__file__).resolve().parents[1]
assets=d.parents[1]/'assets'
pr=d/'预览/第二轮'
pr.mkdir(parents=True,exist_ok=True)
def save(im,p):
    if not p.exists():im.save(p)
I,W,B,S,D,N,T,G,L,Y,R,O,M,C,V,H,P,A,U,Z=['#'+s for s in '241929 fff7dc dadde8 8d99af 4a526e 133343 185765 47b099 8cf2c0 ffc84d c4373e ff7860 792b43 71cce3 347caa 879b53 ffc5a0 afdae2 397463 e8893c'.split()]
items={}
def start(k,w,h):
 global a,q
 a=items[k]=Image.new('RGBA',(w,h));q=ImageDraw.Draw(a)
def rect(x,y,r,b,c,o=None):
 q.rectangle((x,y,r,b),fill=c,outline=o)
def ln(c,*pts,w=1):
 q.line(pts,fill=c,width=w)
def oval(x,y,r,b,c,o=I):
 q.ellipse((x,y,r,b),fill=c,outline=o)
def box(x,y,r,b,c=B,sh=S):
 q.rounded_rectangle((x,y,r,b),radius=2,fill=sh,outline=I)
 rect(x+1,y+1,r-2,b-2,c)
 ln(W,x+1,b-2,x+1,y+1,r-2,y+1)
def lcd(x,y,r,b):
 rect(x,y,r,b,T,I);rect(x+1,y+1,r-1,b-2,N)
 ln(G,x+2,b-2,r-2,b-2)
def wave(x,y):
 ln(L,x,y,x+4,y,x+6,y-2,x+7,y+1,x+9,y-5,x+10,y+4,x+12,y,x+16,y)
def wheel(x,y):
 rect(x-1,y-5,x+1,y-1,S,I);oval(x-3,y-3,x+3,y+3,D);rect(x-1,y-1,x,y,S)
def keyboard(x,y,m,n):
 for j in range(n):
  for i in range(m):rect(x+3*i,y+2*j,x+3*i+1,y+2*j,S)
start('cuff',44,30)
ln(I,12,20,13,27,18,28,24,26,25,21,w=3);ln(S,12,20,13,27,18,28,24,26,25,21)
box(1,6,17,23,D,N);oval(1,3,17,12,V);oval(4,5,15,10,N);oval(7,6,13,9,D)
rect(3,14,12,19,V);ln(A,4,15,9,15)
box(20,5,43,26);lcd(23,8,39,16);rect(25,10,33,11,L);rect(25,13,30,14,C);oval(33,18,39,23,G);rect(24,19,28,20,V)
start('slit',56,62)
box(1,54,54,61);box(6,50,47,55,S,D)
for x in (6,24):
 box(x,8,x+4,51);rect(x+1,13,x+2,30,S)
box(5,5,29,10);ln(I,9,29,15,33,22,33,28,29,w=5);ln(B,9,29,15,33,22,33,28,29,w=3)
box(30,2,36,43,D,N);box(29,10,37,16)
box(25,42,42,51)
ln(I,37,45,46,31,41,21,w=8);ln(S,37,45,46,31,41,21,w=5)
oval(40,27,49,36,B);oval(42,29,47,34,D)
for j in (0,6):
 ln(I,33,24+j,48,14+j,w=8);ln(B,33,24+j,48,14+j,w=6);box(44,11+j,53,17+j,D,N)
box(46,41,50,53);oval(44,37,52,45,D)
start('recorders',44,26)
box(0,0,15,15,D,N);rect(3,4,12,9,V);ln(A,4,5,9,5)
ln(I,5,14,5,22,11,23,14,19,w=2)
for j,col in enumerate((O,Y,G)):
 ln(I,33,12,32+j*4,3+j*2,37+j*2,2+j*2);oval(35+j*2,j*2,38+j*2,3+j*2,col)
for x in (12,27):
 box(x,8,x+13,24);lcd(x+2,11,x+10,17);rect(x+4,13,x+7,14,L);rect(x+4,20,x+7,21,G)
start('ecg',48,72)
for x in (8,38):wheel(x,68);box(x-2,21,x+2,63)
box(3,55,43,61);box(4,39,43,43);box(1,19,46,24)
box(4,0,43,20);lcd(7,3,28,14);wave(9,9);keyboard(31,5,3,4)
rect(11,16,36,18,D,I);rect(15,18,33,33,W,I)
for y in (21,25,29):
 ln(P,16,y,32,y);ln(M,16,y,19,y,20,y-2,21,y+1,23,y,26,y,28,y-1,29,y,32,y)
for j,col in enumerate((Y,G,O)):ln(D,39+j*2,25,38+j*2,34,32+j*3,46);rect(31+j*3,46,33+j*3,49,col,I)
start('echo',58,92)
for x in (10,46):wheel(x,88)
box(5,78,51,83);box(13,48,43,79);box(17,55,39,72,S,D)
for j in range(4):ln(D,20,59+2*j,34,59+2*j)
box(22,23,34,36);box(7,0,49,28,D,N);lcd(10,3,46,24)
q.pieslice((11,-12,45,22),43,137,S,outline=A)
q.arc((15,-7,40,17),40,130,D,width=3);ln(V,23,13,29,17,34,15,w=3);ln(O,21,16,25,18,w=2)
box(5,33,51,50);keyboard(11,36,12,3)
for x in range(10,46,6):oval(x,43,x+4,47,G if x==28 else S)
for x in (1,52):
 ln(I,x+2,39,x+2,61,28,72,w=2);box(x,25,x+4,40);box(x-1,36,x+5,41,S,D)
start('dr',56,48)
box(22,31,33,45);box(9,43,46,47);box(0,0,55,38,D,N);rect(4,3,51,34,N,I)
for x in (15,30):oval(x,7,x+11,30,T,A)
ln(S,28,5,28,30,w=2)
for y in range(8,27,3):
 q.arc((11,y-3,27,y+4),185,350,A);q.arc((29,y-3,45,y+4),185,350,A)
oval(26,20,37,30,S,S);ln(L,47,36,50,36)
start('radio',34,28)
box(0,1,33,26);oval(4,4,24,23,D);oval(8,7,21,20,N);oval(12,11,17,16,S)
for y in range(6,23,3):ln(S,5,y,23,y)
rect(27,6,29,16,D);rect(27,19,29,20,G)
start('cart',58,74)
for x in (8,40):wheel(x,70)
box(3,21,45,65,R,M);box(0,16,48,22);box(1,62,47,66,S,D)
for y in range(24,58,9):
 rect(5,y,42,y+8,R,M);ln(O,6,y+1,41,y+1);box(17,y+1,31,y+4)
q.rounded_rectangle((47,29,56,61),4,G,I);rect(49,34,50,56,L);rect(47,43,56,46,D,I)
box(49,23,54,30);oval(48,19,54,25,W)
oval(10,3,33,16,C);ln(A,14,7,20,5,24,5,w=2);box(29,6,37,13);oval(35,8,45,16,A)
ln(I,10,9,5,9,5,15,2,15,w=2)
start('aed',32,38)
box(0,0,31,37,G,U);box(2,2,29,35);rect(5,6,25,29,T,I);box(7,10,23,27,G,U)
q.polygon([10,15,12,13,15,15,18,13,21,15,20,18,15,23,10,18],fill=W)
ln(Y,17,12,14,17,17,17,14,22,w=2);ln(D,12,31,19,31)
start('power',34,34)
box(1,0,32,33,D,N);rect(4,5,28,16,N,I)
for x,col in ((9,L),(20,Y)):oval(x,8,x+4,12,col)
for y in range(20,30,2):ln(N,6,y,26,y)
start('remote',66,52)
box(28,38,37,48);box(16,47,49,51)
box(0,6,65,43,D,N);rect(4,9,61,39,V,I);rect(5,10,60,37,T)
oval(25,12,39,28,P);q.pieslice((24,11,40,25),173,346,D)
q.polygon([(16,37),(18,32),(27,28),(32,36),(37,28),(45,32),(48,37)],fill=B)
ln(D,24,30,26,35,29,36);ln(D,38,30,38,36);rect(48,12,58,19,A)
box(25,0,40,7,D,N);oval(30,1,35,6,C)
start('fridge',44,66)
box(0,0,43,65);lcd(6,3,23,8);rect(9,5,17,6,L);rect(34,5,37,6,G);rect(4,11,38,59,T,I)
for y in (24,39,54):
 rect(6,y,36,y+1,A)
 for j,col in enumerate((G,O,Y,V)):
  x=7+7*j
  if y==39 or j==3:
   box(x,y-8,x+5,y-1,A,S);rect(x+1,y-10,x+4,y-8,col,I);ln(W,x+1,y-4,x+4,y-4)
  else:
   rect(x,y-10,x+6,y-1,B,I);rect(x+1,y-8,x+5,y-6,col)
box(37,26,42,44);ln(A,6,24,16,13);ln(A,6,27,19,13)

scene=Image.open(assets/'seasons/autumn-night.webp').convert('RGB')
positions=[(329,845),(858,844),(532,843),(1122,940),(1330,940),(542,551),(782,134),(12,941),(732,376),(703,844),(423,354),(1522,941)]
for (key,im),(x,y) in zip(items.items(),positions):
    pix=np.array(im);m=pix[:,:,3]>0
    pad=np.pad(m,1)
    rim=m&~(pad[1:-1,:-2]&pad[1:-1,2:]&pad[2:,1:-1]&pad[:-2,1:-1])
    pix[rim]=[36,25,41,255]
    im=Image.fromarray(pix)
    assert len(im.getcolors())<=24
    save(im,d/f'gear-{key}.png')
    view=im.resize((im.width*3,im.height*3),0)
    scene.paste(view,(x,y-view.height),view)
save(scene,pr/'预览-第五批.png')
