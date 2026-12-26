"""窗台上的小猫。每个花色四张：0 睁眼，1 眯眼笑，2 翘尾巴，3 夜里睡着。另有猫窝、爱心和两种小气泡。"""
from pathlib import Path
from PIL import Image
here=Path(__file__).parent
W,H=46,32
hx=lambda s:tuple(int(s[i:i+2],16) for i in(0,2,4))+(255,)
# 描边、底色、暗部、受光、眼睛、花纹
KINDS={
 'orange':('4a261e','e28a3a','c06228','f7b260','76a854','tabby'),
 'tabby':('2f2824','94806a','5c4b3e','b9a68c','a9b84a','tabby'),
 'calico':('4a332e','f6ead8','d3bfa8','fffaf0','c79a3c','calico'),
 'cow':('26232c','f1eee8','c3bfc4','ffffff','86a856','cow'),
 'black':('17151f','3c3947','292733','5d5a6c','e8bd3e','plain'),
 'white':('5b5260','f4f0ea','cfc7c8','ffffff','5aa3cf','plain'),
 'blue':('2b3240','7c899c','5d687c','a0adbf','e09a36','plain'),
 'ragdoll':('4a3a38','f3e6d4','d6c1aa','fffaf0','4f9bd8','points'),
}
def ellipse(cx,cy,rx,ry):return {(x,y) for x in range(W) for y in range(H) if ((x-cx)/rx)**2+((y-cy)/ry)**2<=1}
def cat(kind,eyes,tail):
    """圆脸大眼的小猫，揣着前爪趴着。五官放得低、离得开，脸颊有一点红。"""
    ink,base,dark,light,iris,coat=KINDS[kind]
    ink,base,dark,light,iris=map(hx,(ink,base,dark,light,iris))
    cream,pink,pupil,white=hx('fff3df'),hx('f08c8c'),hx('1d1820'),hx('ffffff')
    im=Image.new('RGBA',(W,H));px=im.load()
    cx=14.5;sleep=eyes=='sleep';cy=17.5 if sleep else 15.5
    body={q for q in ellipse(29,22.5,13.5,8.8) if q[1]<=30};head=ellipse(cx,cy,12,9.7)
    ears=set()
    for side in(-1,1):
        tip=cx+side*8.6;top=int(cy-12)
        for y in range(top,int(cy-3)):
            k=y-top
            for x in range(W):
                u=(x-tip)*side
                if -.6-k*.85<=u<=.6+k*.32:ears.add((x,y))
    t=set()
    pts={'down':[(38,28),(42,28),(43.5,25),(43,22)],'up':[(39,24),(43,20),(43,14),(40.5,11)],'curl':[(42,26),(38,29),(31,29.5),(25,29)]}[tail]
    for (x0,y0),(x1,y1) in zip(pts,pts[1:]):
        for i in range(13):
            x=x0+(x1-x0)*i/12;y=y0+(y1-y0)*i/12
            t|={(round(x)+a,round(y)+b) for a in(-2,-1,0,1,2) for b in(-2,-1,0,1,2) if abs(a)+abs(b)<3}
    feet=ellipse(12,28.6,4,2.6)|ellipse(20.5,28.6,4,2.6)
    clip=lambda q:{(x,y) for x,y in q if 0<=x<W and 0<=y<H}
    body,head,ears,t,feet=map(clip,(body|{(x,y) for x in range(10,24) for y in range(22,30)},head,ears,t,feet))
    shape=body|head|ears|t|feet
    near=((1,0),(-1,0),(0,1),(0,-1))
    rim=lambda q:{(x,y) for x,y in q if any((x+a,y+b) not in q for a,b in near)}
    def tone(x,y,b,d,l):
        if (x,y) in head:return l if (x-cx+4)**2/60+(y-cy+6)**2/12<1 else d if y>cy+7 else b
        return l if y<16 and x>25 else d if y>27 or x<25 else b
    for x,y in shape:px[x,y]=tone(x,y,base,dark,light)
    face=head|ears
    def patch(area,b,d,l):
        for x,y in area&shape:px[x,y]=tone(x,y,hx(b),hx(d),hx(l))
    if coat=='tabby':
        for x,h in((26,5),(30,6),(34,6),(38,5)):
            for y in range(14,14+h):
                for a in(0,1):
                    q=(x+a+(y-14)//3,y)
                    if q in body and q not in face:px[q]=dark
        for x,y0,y1 in((14,7,11),(15,7,11),(10,8,10),(19,8,10)):
            for y in range(y0,y1):
                q=(x,y+int(cy-15.5))
                if q in head:px[q]=dark
        for y in(16,19):
            for x in(3,4,25,26):
                q=(x,y+int(cy-15.5))
                if q in head:px[q]=dark
        for i,q in enumerate(sorted(t-body)):
            if (q[1]//2)%2:px[q]=dark
    if coat=='cow':
        patch({(x,y) for x,y in face if y<cy-1 and abs(x-cx)>(y-cy+9)*.62+.6},'3c3947','292733','5d5a6c')
        patch((ellipse(31,16,6,5)|ellipse(40,24,5,5)|t)-face,'3c3947','292733','5d5a6c')
    if coat=='calico':
        patch({(x,y) for x,y in face if x<cx-2 and y<cy-1 and x+y<cy+8},'e28a3a','c06228','f7b260')
        patch({(x,y) for x,y in face if x>cx+2 and y<cy-1 and y-x<cy-17},'4b3f45','352d35','6d5f66')
        patch((ellipse(29,16,5,5)|t)-face,'e28a3a','c06228','f7b260');patch(ellipse(38,20,5,5)-face,'4b3f45','352d35','6d5f66')
    if coat=='points':
        patch(ears|t,'9b7663','78594c','b7917c')
        for x,y in head&(ellipse(cx,cy+1.5,8.6,6)-ellipse(cx,cy+5,4.6,4)):
            px[x,y]=hx('c9a78f') if ((x-cx)/8.6)**2+((y-cy-1.5)/6)**2>.62 else hx('b08b76')
    # 嘴边一团浅色
    muzzle=light if kind in('black','blue') else cream
    for x,y in ellipse(cx,cy+5.4,4.6,2.8)&head:px[x,y]=muzzle
    # 前爪
    paw=hx('8a6858') if coat=='points' else light if kind in('black','blue') else cream
    for x,y in feet-head:px[x,y]=paw
    # 描边：外圈深，头和前爪压在身子上的那一圈用暗一点的底色
    for q in rim(shape):px[q]=ink
    soft=tuple((ink[i]+dark[i])//2 for i in range(3))+(255,)
    for x,y in rim(feet)-rim(shape):
        if (x,y) not in head:px[x,y]=soft
    outer={(x+a,y+b) for x,y in head for a,b in near}-head-ears
    for q in outer&shape:px[q]=soft if q[0]>cx else px[q]
    # 耳朵里
    for side in(-1,1):
        tip=cx+side*8.6
        for y in range(int(cy-9),int(cy-5)):
            for x in range(W):
                if abs(x-tip+side*1.2)<=(y-cy+9)*.35+.6 and (x,y) in ears:px[x,y]=pink
    # 眼睛
    ey=int(cy)
    for x0 in(6,19):
        if eyes=='open':
            for x in range(x0,x0+5):
                for y in range(ey-1,ey+5):
                    corner=x in(x0,x0+4) and y in(ey-1,ey+4)
                    if not corner:px[x,y]=pupil
            for x in range(x0+1,x0+4):px[x,ey+3]=iris
            for x in(x0+1,x0+3):px[x,ey+2]=iris
            for a,b in((1,0),(2,0),(1,1),(2,1)):px[x0+a,ey+b]=white
            px[x0+3,ey+3]=white
        else:
            c=hx('d9d4e4') if kind=='black' else pupil
            arc=((0,3),(0,2),(1,1),(2,1),(3,1),(4,2),(4,3)) if eyes=='happy' else ((0,2),(1,3),(2,3),(3,3),(4,2))
            for a,b in arc:px[x0+a,ey+b]=c
    # 鼻子和小嘴
    for x in(14,15):px[x,ey+4]=pink
    mouth=ink if kind!='black' else pupil
    for a,b in((11,6),(12,7),(13,7),(14,6),(15,6),(16,7),(17,7),(18,6)):px[a,ey+b]=mouth
    # 脸红和胡须
    blush=hx('f2a09a') if kind!='black' else hx('a8606c')
    for x in(4,5,6,23,24,25):
        for y in(ey+5,ey+6) if x in(5,6,23,24) else (ey+5,):
            if (x,y) in head-rim(shape):px[x,y]=blush
    return im
if __name__=='__main__':
    for kind in KINDS:
        for i,(e,t) in enumerate([('open','down'),('happy','down'),('open','up'),('sleep','curl')]):cat(kind,e,t).save(here/f'cat-{kind}{i}.png')
# 猫窝：一只矮矮的蓝布软垫
nest=Image.new('RGBA',(50,11));px=nest.load();ink=hx('25304a')
area={(x,y) for x in range(50) for y in range(11) if ((x-24.5)/25)**2+((y-5)/5.6)**2<=1}
for x,y in area:
    rim=any((x+a,y+b) not in area for a,b in((1,0),(-1,0),(0,1),(0,-1)))
    inside=((x-24.5)/19)**2+((y-4)/2.8)**2<=1
    px[x,y]=ink if rim else hx('f3dfb8') if inside and y>2 else hx('cfae7c') if inside else hx('7ba3c9') if y<4 else hx('3c5d8a') if y>7 else hx('5580b0')
    if not rim and not inside and y>5 and x%8==4:px[x,y]=hx('e9d9b4')
nest.save(here/'nest.png')
heart=Image.new('RGBA',(11,10));px=heart.load()
rows=['.##...##.','####.####','#########','#########','.#######.','..#####..','...###...','....#....']
on={(x+1,y+1) for y,r in enumerate(rows) for x,c in enumerate(r) if c=='#'}
for x in range(11):
    for y in range(10):
        if (x,y) in on:px[x,y]=hx('f5a3a6') if (x,y) in((2,2),(3,2),(2,3)) else hx('b93345') if y>5 or x>8 else hx('e4556a')
        elif any((x+a,y+b) in on for a,b in((1,0),(-1,0),(0,1),(0,-1))):px[x,y]=hx('5a1c2c')
heart.save(here/'heart.png')
# 问号、省略号两种小气泡
def bubble(name,marks):
    im=Image.new('RGBA',(19,15));px=im.load();ink=(43,36,51,255);paper=(255,250,236,255)
    for x in range(19):
        for y in range(12):
            if (x in(0,18) or y in(0,11)) and (x,y) in((0,0),(18,0),(0,11),(18,11)):continue
            px[x,y]=ink if x in(0,18) or y in(0,11) or (x,y) in((1,1),(17,1),(1,10),(17,10)) else paper
    for x,y in((4,11),(5,11),(6,11),(4,12),(5,12)):px[x,y]=paper
    for x,y in((3,12),(7,12),(3,13),(4,13),(5,13),(6,12)):px[x,y]=ink
    for x,y in marks:px[x,y]=ink
    im.save(here/f'{name}.png')
bubble('hesitate',[(x+a,y) for x in(4,9,13) for a in(0,1) for y in(6,7)])
bubble('startle',[(x,y) for x in(9,10) for y in(2,3,4,5,6,8,9)])
