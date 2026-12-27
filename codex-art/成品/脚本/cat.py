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
W,H=54,32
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
def cat(kind,eyes,tail,lift=0,reach=0,turn=0,twitch=0):
    """圆脸大眼的小猫，揣着前爪趴着。五官放得低、离得开，脸颊有一点红。"""
    ink,base,dark,light,iris,coat=KINDS[kind]
    ink,base,dark,light,iris=map(hx,(ink,base,dark,light,iris))
    cream,pink,pupil,white=hx('fff3df'),hx('f08c8c'),hx('1d1820'),hx('ffffff')
    im=Image.new('RGBA',(W,H));px=im.load()
    cx=14.5;sleep=eyes=='sleep';cy=17.5 if sleep else 15.5
    body={q for q in ellipse(29+reach,22.5-lift,13.5,8.8) if q[1]<=30};head=ellipse(cx,cy,12,9.7)
    ears=set()
    for side in(-1,1):
        tip=cx+side*8.6;top=int(cy-12)+twitch*(side==1)
        for y in range(top,int(cy-3)):
            k=y-top
            for x in range(W):
                u=(x-tip-twitch*(side==1))*side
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
    if lift:
        body|=ellipse(34+reach,24-lift//2,5,7+lift//2)|ellipse(27,23-lift//2,6,7)
        feet=ellipse(12-2*reach,28.6,5+reach/2,2.6)|ellipse(19-2*reach,28.6,6+reach/2,2.6)|ellipse(34+reach,28.6,5,2.6)
        body|=ellipse(15-reach,26,7+reach,3)
        t=clip({(x+reach,y-lift) for x,y in t})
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
            for y in range(14-lift,14+h-lift):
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
        patch((ellipse(31,16-lift,6,5)|ellipse(40,24,5,5)|t)-face,'3c3947','292733','5d5a6c')
    if coat=='calico':
        patch({(x,y) for x,y in face if x<cx-2 and y<cy-1 and x+y<cy+8},'e28a3a','c06228','f7b260')
        patch({(x,y) for x,y in face if x>cx+2 and y<cy-1 and y-x<cy-17},'4b3f45','352d35','6d5f66')
        patch((ellipse(29,16-lift,5,5)|t)-face,'e28a3a','c06228','f7b260');patch(ellipse(38,20-lift,5,5)-face,'4b3f45','352d35','6d5f66')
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
    for x0 in (6+turn,19+turn):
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
    for x in(14,15):px[x+turn,ey+4]=pink
    mouth=ink if kind!='black' else pupil
    for a,b in((11,6),(12,7),(13,7),(14,6),(15,6),(16,7),(17,7),(18,6)):px[a+turn,ey+b]=mouth
    # 脸红和胡须
    blush=hx('f2a09a') if kind!='black' else hx('a8606c')
    for x in(4,5,6,23,24,25):
        for y in(ey+5,ey+6) if x in(5,6,23,24) else (ey+5,):
            if (x,y) in head-rim(shape):px[x,y]=blush
    return im

def frame(kind,action,i,n,base):
    if i in (0,n-1):return base.copy()
    ink,c,shade,hi,iris,coat=KINDS[kind]
    lift=[0,2,5,7,6,4,2,0][i] if action=='stretch' else 0
    turn=[0,-1,-2,-2,-1,0][i] if action=='look' else 0
    expr='happy' if action in ('yawn','groom') or lift>=5 else 'open'
    a=cat(kind,expr,'up' if lift>3 else 'down',lift,min(3,lift//2),turn,2 if turn and i==3 else 0)
    if lift:
        # 肩胛随腰背抬起，头向前探，前肢在地面滑行。
        a=Image.fromarray(np.array(a)[np.arange(32)[:,None],np.minimum(53,np.arange(54)+np.maximum(0,(22-np.arange(54))*lift//66))])
    b=Image.new('RGBA',(64,44));b.paste(a,(0,12))
    if turn:
        # 耳尖和额头向视线偏转，身体保持原位。
        for y in range(12,23):
            b.paste(b.crop((2,y,28,y+1)),(1,y)); b.putpixel((27,y),(0,0,0,0))
    p=ImageDraw.Draw(b)
    if action=='yawn':
        h=[0,1,4,6,3,0][i]
        p.ellipse((11,33,18,33+h),fill='#6b2835',outline='#'+ink)
        if h>1:p.ellipse((13,32+h,16,32+h+1),fill='#f48d94')
    if action=='groom':
        x,y=[(0,0),(20,38),(17,36),(19,37),(17,36),(21,29),(21,34)][i]
        if i in (2,4):p.rectangle((15,34,17,36),fill='#ed7079')
        p.line((21,40,x,y),fill='#'+ink,width=6)
        p.line((21,40,x,y),fill='#'+c,width=4)
        p.ellipse((x-3,y-2,x+3,y+3),fill='#'+hi,outline='#'+ink)
        p.point((x-1,y-1),fill='#'+shade);p.point((x+1,y-1),fill='#'+shade)
    return b
if __name__=='__main__':
    sheet=Image.new('RGB',(512,44*32),'#b99073')
    for row,kind in enumerate(KINDS):
        base=Image.new('RGBA',(64,44))
        base.paste(Image.open(assets/'pixel'/f'cat-{kind}0.png').convert('RGBA'),(0,12))
        for j,(action,n) in enumerate(zip(['yawn','stretch','groom','look'],[6,8,8,6])):
            name=f'cat-{kind}-{action}'
            frames=[frame(kind,action,i,n,base) for i in range(n)]
            strip(name,frames,[510]+[140]*(n-2)+[200])
            check=Image.open(d/(name+'.png'))
            for x in (0,64*(n-1)):assert check.crop((x,0,x+64,44)).tobytes()==base.tobytes()
            sheet.paste(check,(0,(row*4+j)*44),check)
    save(sheet.resize((1024,2816),0),pr/'预览-第二批.png')
