from PIL import Image,ImageDraw
from pathlib import Path
import numpy as np
d=Path(__file__).resolve().parents[1]
assets=d.parents[1]/'assets'
pr=d/'预览/第二轮'
pr.mkdir(parents=True,exist_ok=True)
def save(im,p):
    if not p.exists():im.save(p)
import expressions as ex
names=["jijiuyisheng","xiaoqiu","songxifu","jiashu","daye","daniang","sunzi","erxi","nvpengyou","zhangfu","wushen","zhengyuanshan","gongren","patients-women-mid","patients-women-elder","patients-men-mid","patients-men-elder","patients-women-young","patients-men-young","patients-ill-women","patients-ill-men","patients-kids"]
# 320 像素坐标。左右眼和嘴各记录起止横坐标与高度，0 表示该处跳过。
landmarks="""124 150 92 171 197 92 144 178 136
123 150 96 171 198 96 142 180 137
124 151 97 172 199 97 145 179 143
121 148 91 170 196 91 143 180 136
123 150 90 172 199 90 139 183 137
123 149 95 172 198 95 143 180 141
123 153 104 173 199 104 146 178 148
123 151 98 171 198 98 145 179 143
123 151 96 171 200 96 141 181 140
121 149 96 170 199 96 142 180 140
124 150 94 171 197 94 144 179 138
122 150 99 170 199 99 143 178 143
123 151 92 170 197 92 143 178 136
121 152 109 176 205 109 147 181 159
124 151 107 177 204 107 150 179 157
125 153 111 177 205 111 150 183 160
121 151 103 174 204 103 147 183 155
128 152 105 176 199 106 146 181 153
127 153 108 175 199 108 149 180 155
126 151 115 174 200 114 147 179 163
127 153 110 176 201 110 150 182 160
123 153 97 176 205 97 147 184 150
124 151 97 176 202 97 144 181 152
122 152 97 176 205 97 145 184 152
125 152 100 175 203 100 147 181 157
127 153 98 176 202 98 149 183 149
128 153 101 175 201 101 147 181 153
132 155 86 178 201 86 148 186 142
127 151 94 175 199 94 146 181 149
122 152 109 175 205 109 151 179 153
126 151 102 174 201 101 151 178 148
128 153 114 176 202 114 152 181 160
124 151 102 176 203 102 149 179 153
122 151 104 174 203 104 148 178 158
123 150 110 175 201 110 146 178 162
123 151 101 177 205 101 147 183 156
123 150 98 175 202 98 146 180 153
137 158 114 178 199 112 161 179 147
133 154 98 174 197 97 156 177 139
140 162 101 184 207 92 171 195 140
135 156 83 180 202 81 160 185 124
137 156 89 175 195 91 155 175 126
139 159 78 178 198 80 154 178 118
-
130 152 84 175 195 81 153 182 127
0 0 0 0 0 0 147 183 153
121 152 118 175 204 116 154 176 162
125 151 125 178 204 115 162 189 168
114 141 137 166 192 137 0 0 0""".splitlines()
def make():
    sheet=Image.new('RGB',(6*202,25*118),'#785344')
    i=0
    for name in names:
        src=Image.open(d/(name+'.png')).convert('RGBA')
        patches=[Image.new('RGBA',src.size) for _ in range(2)]
        w=627 if name.startswith('patients-') else src.width
        r=w/320
        s=lambda x:round(x*r)
        for y in range(0,src.height,w):
            for x in range(0,src.width,w):
                face=src.crop((x,y,x+w,y+w))
                raw=np.array(face.convert('RGB'))
                eyes=raw.copy();mouth=raw.copy()
                if landmarks[i]!='-':
                    a,b,c,e,f,g,l,h,t=map(int,landmarks[i].split())
                    if a:
                        for right,(u,v,m) in enumerate([(a,b,c),(e,f,g)]):
                            ht=4 if i in (20,37,38,41,42,44,48) else 7 if i in (29,40,46,47) else 6
                            if i==20 and right:
                                u+=2;v+=2;ht=5.5
                            if i==40:m-=2
                            slope={39:-3,47:-3,42:1,44:-1}.get(i,0)
                            coords=tuple(map(s,[u,v,m-ht,m+ht,m-slope,m+slope]))
                            ex.lid(eyes,coords,100+i,right)
                    if h:
                        amount=4 if i<37 else 6 if i!=45 else 11
                        if i in (39,47):
                            l+=1;h-=1
                            shift=np.rint((np.arange(w)-s((l+h)/2))*-.19).astype(int)
                            cols=np.arange(w)[None,:]
                            rows=(np.arange(w)[:,None]+shift)%w
                            flat=raw[rows,cols].copy()
                            ex.mouth(flat,tuple(map(s,[l,h,t,1,1,amount])),100+i)
                            mouth[rows,cols]=flat
                        else:
                            ex.mouth(mouth,tuple(map(s,[l+1,h-1,t,1,1,amount])),100+i)
                frames=[face]
                for pic,patch in zip([eyes,mouth],patches):
                    mask=(raw!=pic).any(axis=2)
                    data=np.zeros((w,w,4),dtype=np.uint8);data[mask,:3]=pic[mask];data[mask,3]=255
                    layer=Image.fromarray(data);patch.paste(layer,(x,y))
                    frames.append(Image.alpha_composite(face,layer))
                y0=55 if i<45 else 77
                for j,frame in enumerate(frames):
                    a=frame.crop((s(63),s(y0),s(263),s(y0+116))).resize((200,116),0)
                    sheet.paste(a,((i%2*3+j)*202,i//2*118),a)
                i+=1
        for p,prefix in zip(patches,['blink','talk']):
            assert p.getbbox()
            save(p,d/f'{prefix}-{name}.png')
        assert not np.any(np.array(patches[0])[:,:,3]&np.array(patches[1])[:,:,3])
    assert i==len(landmarks)
    save(sheet,pr/'预览-第八批.png')
if __name__=='__main__':make()