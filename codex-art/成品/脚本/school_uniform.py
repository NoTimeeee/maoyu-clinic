"""长袖校服：python -B school_uniform.py 原画目录
原画目录放同名的 9 张 1254 方图及 3 张 1448×1086 小物件，不需要补丁。
"""
from pathlib import Path
import sys
import numpy as np
from PIL import Image
import expressions as ex

OUT = Path(__file__).resolve().parents[1]
BASE = ['tianxiaohe', 'tianxiaohe-short', 'songyulan', 'liangjingyi']
MOOD = ['tianxiaohe-low','tianxiaohe-sulk','tianxiaohe-short-smile',
        'songyulan-worry','songyulan-smile']
ITEM = ['drawing-cat','drawing-stall','bag-cat']
NEAR = Image.Resampling.NEAREST


def clean(im):
    a = np.array(im.convert('RGBA'))
    on = a[:,:,3] >= 155
    a[~on] = 0
    a[on,3] = 255
    return Image.fromarray(a)


def portrait(im):
    return im.crop((0,0,1254,1248)).resize((1024,1024), NEAR)


def face(base, edit, mother=False, relaxed=False):
    # 只取指定面部区域，避开鼻梁、头发、下巴和耳朵。
    a,b = np.array(base),np.array(edit)
    y,x = np.ogrid[:1254,:1254]
    def box(l,t,r,d):
        return (x>=l)&(x<=r)&(y>=t)&(y<=d)
    if mother:
        mask = (box(493,306,779,365)|box(485,366,792,440)|
                box(480,441,583,512)|box(698,441,793,512)|box(529,511,750,599))
    else:
        mask = (box(469,327,788,383)|box(466,384,599,491)|
                box(659,384,790,491)|box(555,551,700,616))
        if relaxed:
            mask &= y>380
    # 保护刘海穿过眉毛的位置。
    for l,t,r,d in ([(490,306,518,324),(698,306,770,318)] if mother else
                    [(483,325,532,337),(589,325,655,348),(730,325,783,337)]):
        mask &= ~(box(l,t,r,d) & (a[:,:,0]<79) & (a[:,:,2]>a[:,:,1]+8))
    # 只在肤色交界过渡，保持眉眼边缘清晰。
    from PIL import ImageFilter
    inside = np.array(Image.fromarray(mask.astype('uint8')*255).filter(ImageFilter.GaussianBlur(6)))
    weight = np.clip((inside.astype(float)-125)/112,0,1)
    weight[(a[:,:,0]<165)|(b[:,:,0]<165)] = 1
    w = weight[mask,None]
    a[mask] = np.rint(a[mask]*(1-w)+b[mask]*w)
    return Image.fromarray(a)


# 底图原画像素坐标，按输出比例换算。
LANDMARKS = [
    ((470,587,388,427,411,416),(672,789,388,427,416,411),(582,678,573,5,5,18)),
    ((470,587,388,427,411,416),(672,789,388,427,416,411),(582,678,573,4,4,18)),
    ((487,603,366,401,385,392),(678,792,366,401,392,385),(579,702,551,9,9,21)),
    ((480,595,394,433,418,422),(676,785,394,433,422,418),(591,678,574,7,7,24))
]


def patches(im,i):
    def scale(coords):
        return tuple(round(v*1024/(1254 if j<2 else 1248)) for j,v in enumerate(coords))
    left,right,mouth = map(scale,LANDMARKS[i])
    rgb = np.array(im.convert('RGB'))
    eyes,lips = rgb.copy(),rgb.copy()
    ex.lid(eyes,left,100+i,False)
    ex.lid(eyes,right,100+i,True)
    for l,r,t,b,*_ in (left,right):
        part = eyes[t:b+1,l:r+1]
        # 清掉睫毛边缘的孤立眼白高光。
        bright = (part[:,:,2]>190)&(part[:,:,1]>195)
        part[bright] = np.median(part[part[:,:,0]>185],axis=0)
    ex.mouth(lips,mouth,100+i)
    used = np.zeros(rgb.shape[:2],bool)
    for pic in (eyes,lips):
        mask = (pic!=rgb).any(axis=2)
        assert mask.any() and not (used&mask).any()
        used |= mask
        z = np.zeros((*mask.shape,4),np.uint8)
        z[mask,:3] = pic[mask]
        z[mask,3] = 255
        layer = Image.fromarray(z)
        assert np.array_equal(np.array(Image.alpha_composite(im,layer))[:,:,:3],pic)
        yield layer


def build(images):
    a,b,c,e = images[:4]
    summer = b.copy()
    summer.paste(a.crop((0,0,1254,684)),(0,0))
    summer = face(summer,b,relaxed=True)
    # 马尾下方两套长袖使用完全相同的衣身。
    e.paste(a.crop((0,900,1254,1248)),(0,900))
    originals = [a,summer,c,e]
    for i,(key,src) in enumerate(zip(BASE,originals)):
        im = portrait(src)
        im.save(OUT/(key+'.png'))
        for prefix,layer in zip(('blink-','talk-'),patches(im,i)):
            layer.save(OUT/(prefix+key+'.png'))
    for key,i,edit in zip(MOOD,[0,0,1,2,2],images[4:9]):
        portrait(face(originals[i],edit,i==2)).save(OUT/(key+'.png'))
    cat,stall,bag = images[9:]
    table = cat.copy()
    table.paste(stall.crop((741,234,1312,810)),(741,234))
    for key,im in zip(ITEM,[cat,table,bag]):
        tile = im.crop(im.getbbox())
        tile.thumbnail((936,680),NEAR)
        page = Image.new('RGBA',(1024,768))
        page.paste(tile,((1024-tile.width)//2,(768-tile.height)//2))
        page.save(OUT/(key+'.png'))


def preview():
    def get(key):
        im = Image.open(OUT/(key+'.png')).convert('RGBA')
        assert im.size==(1024,768 if key in ITEM else 1024)
        assert set(np.unique(np.array(im)[:,:,3]))=={0,255}
        if key in ITEM:
            l,t,r,b = im.getbbox()
            assert min(l,t,1024-r,768-b)>=40
        return im
    grid = Image.new('RGB',(6*400,4*410),'#916449')
    def put(i,im):
        small = im.resize((400,400*im.height//im.width),NEAR)
        grid.paste(small,(400*(i%6),410*(i//6)+400-small.height),small)
    for i,key in enumerate(BASE):
        im = get(key)
        put(i,im)
        for j,prefix in enumerate(['blink-','talk-']):
            put(12+j*6+i,Image.alpha_composite(im,get(prefix+key)))
    put(4,Image.open(OUT/'songxifu.png').convert('RGBA'))
    put(5,Image.open(OUT.parent/'参考/hemin.png').convert('RGBA'))
    for i,key in enumerate(MOOD):
        put(6+i,get(key))
    for i,key in enumerate(ITEM):
        size = 400 if not i else 548
        obj = get(key).resize((size,size*3//4),NEAR)
        grid.paste(obj,(2000 if i==0 else 1736,410+i*410),obj)
    path = OUT/'预览/预览-长袖校服.png'
    path.parent.mkdir(exist_ok=True)
    grid.save(path)


if __name__=='__main__':
    build([clean(Image.open(Path(sys.argv[1])/(k+'.png'))) for k in BASE+MOOD+ITEM])
    preview()
