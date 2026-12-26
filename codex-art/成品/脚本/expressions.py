"""第一批余下的眨眼和说话补丁。依赖 Pillow 和 NumPy，先运行 people0.py 或保留试样。"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter


OUT = Path(__file__).resolve().parents[1]
ASSETS = OUT.parents[1]/'assets'
SHEETS = 'people1 people2 neighbours0 neighbours1 faces-young faces-middle faces-elder faces-child'
SINGLES = ('chenhuaimin hemin laosong leleandmom mengxiuzhi qianguangfa shennainai '
           'tangshifu zhaojianping zhoulan')
FILES = ([ASSETS/f'{name}.webp' for name in SHEETS.split()]
         + [ASSETS/'people'/f'{name}.webp' for name in SINGLES.split()]
         + [ASSETS/'pixel/zhao.png'])

COORDS = """
# 每行一张脸。两眼为左右边界、上下边界、两端眼线高度；嘴为左右边界、上唇中线高度、两端高差、开口高度。
# people1
247 297 171 191 186 185, 338 388 171 191 185 186, 296 339 265 4 4 9
231 286 191 222 209 207, 332 388 189 222 207 209, 292 329 281 3 3 7
247 301 161 179 173 171, 341 394 161 179 171 173, 284 357 254 7 7 9
236 290 186 221 207 205, 338 391 186 221 205 207, 297 336 278 4 4 7
# people2
230 291 198 220 215 210, 340 404 193 216 207 208, 299 345 293 4 3 8
234 284 168 192 187 178, 343 392 168 192 178 187, 286 345 281 6 6 10
248 298 182 206 200 194, 349 406 178 202 192 193, 310 349 276 3 2 7
239 293 168 194 186 184, 339 392 168 194 184 186, 295 346 267 5 5 10
# neighbours0
244 301 198 218 204 209, 341 397 197 217 209 203, 299 348 283 3 -3 7
240 295 182 201 197 192, 335 390 182 201 192 197, 280 353 277 -2 -4 8
244 304 194 216 213 209, 346 406 194 216 209 213, 297 355 283 -5 -5 8
239 293 183 205 196 194, 339 392 183 205 194 196, 298 337 281 6 6 9
# neighbours1
238 298 210 242 231 226, 343 402 210 242 226 231, 302 344 301 -4 -4 7
240 295 193 211 201 201, 337 390 193 211 201 201, 295 339 284 4 4 8
249 305 177 195 190 187, 346 399 175 193 187 188, 302 358 272 6 6 9
242 293 184 205 198 195, 338 389 184 205 195 198, 297 339 276 5 5 10
# faces-young
242 296 206 226 223 213, 340 403 197 215 209 206, 314 353 290 8 4 8
220 282 238 261 256 246, 323 386 221 244 236 226, 303 337 320 7 3 7
237 291 241 259 255 247, 334 389 225 241 236 230, -
225 286 215 238 236 222, 325 387 198 218 212 205, 306 343 297 8 3 8
# faces-middle
235 296 218 240 238 224, 339 402 207 221 217 214, 311 364 311 9 3 9
218 283 207 235 230 215, 325 391 197 219 211 209, 299 339 298 8 5 8
232 288 205 225 223 212, 333 386 196 210 206 203, 296 362 294 12 3 10
215 281 195 222 218 203, 324 390 183 205 196 194, 299 340 282 9 5 9
# faces-elder
-, -, 295 352 244 18 7 12
238 285 184 208 207 191, 324 376 173 191 183 182, 303 352 276 12 6 9
227 279 173 199 198 181, 318 370 162 175 172 171, 294 341 257 12 5 8
-, -, 272 337 241 19 8 12
# faces-child
220 288 257 293 288 266, 338 408 247 277 261 270, 300 352 319 11 6 13
218 281 248 273 268 254, 331 397 238 258 247 251, 302 336 315 9 8 10
230 301 245 276 267 254, 350 421 235 262 248 250, -
225 295 252 278 269 260, 342 411 245 265 254 253, 307 351 336 9 4 10
# 单人图，乐乐另列在末行
234 294 178 200 199 189, 336 394 178 200 189 199, 282 350 282 -2 -2 8
243 294 194 213 206 205, 338 390 194 213 205 206, 293 341 287 1 1 8
238 296 194 211 206 203, 340 395 194 211 203 206, 282 354 286 0 -3 8
201 264 211 238 226 224, 306 364 211 238 224 226, 266 306 302 7 7 10
249 309 195 211 205 207, 349 407 195 211 207 205, 299 360 290 5 5 8
241 294 191 211 206 199, 336 387 191 211 199 206, 282 347 286 6 6 8
239 296 189 206 204 198, 339 395 189 206 198 204, 286 351 283 -3 -3 8
233 293 166 186 177 177, 335 392 166 186 177 179, 290 343 261 9 9 11
235 287 174 198 191 184, 342 394 174 198 184 191, 285 345 285 6 6 10
242 296 177 199 193 191, 336 390 177 199 191 193, 286 352 270 -4 -4 8
234 287 168 192 187 178, 342 392 168 192 178 187, 285 346 281 7 7 10
352 394 367 393 390 371, 421 475 341 363 358 349, 401 445 409 15 7 11
"""


# 发梢、镜框、眉尾处手动约束眼皮上边界，坐标均相对于单格。
GUARD = {
    (1,0): [(231,203),(244,198),(251,191)],
    (1,1): [(369,191),(380,198),(388,203)],
    (3,0): [(236,201),(251,193),(259,186)],
    (3,1): [(369,186),(381,194),(391,201)],
    (6,0): [(248,197),(257,194),(269,184),(283,183),(292,184),(298,190)],
    (6,1): [(349,188),(360,179),(383,179),(395,185),(406,191)],
    (8,0): [(270,198),(285,199),(294,201),(301,205)],
    (8,1): [(341,206),(350,200),(365,197)],
    (11,0):[(239,193),(250,188),(267,183)],
    (11,1):[(374,183),(383,188),(392,194)],
    (12,0):[(238,227),(254,216),(266,210)],
    (12,1):[(376,210),(393,218),(402,224)],
    (15,0):[(242,195),(254,189),(262,184)],
    (15,1):[(370,184),(383,190),(389,195)],
    (16,0):[(242,222),(257,213),(276,206)],
    (16,1):[(388,197),(397,201),(403,205)],
    (17,0):[(220,254),(241,244),(262,238)],
    (17,1):[(371,221),(379,225),(386,226)],
    (18,0):[(237,254),(251,247),(274,241)],
    (18,1):[(376,225),(389,227)],
    (19,0):[(225,235),(238,225),(259,217),(267,215)],
    (19,1):[(374,198),(387,203)],
    (21,0):[(218,229),(231,219),(253,207)],
    (21,1):[(361,197),(384,204),(391,207)],
    (23,0):[(215,218),(232,207),(246,201),(260,195)],
    (23,1):[(365,183),(380,189),(390,193)],
    (25,0):[(238,207),(252,197),(271,184)],
    (25,1):[(352,173),(367,178),(376,181)],
    (30,0):[(230,267),(241,258),(265,245)],
    (35,0):[(201,225),(214,219),(232,211)],
    (35,1):[(342,211),(353,220),(364,225)],
    (39,0):[(275,166),(291,167),(293,169)],
    (39,1):[(335,169),(342,166),(361,166)]
}
def decode(line):
    return [tuple(map(int, group.split())) if group.strip() != '-' else None
            for group in line.split(',')]


poses = [decode(row) for row in COORDS.splitlines() if row and not row.startswith('#')]


def rgb(color):
    return np.clip(np.rint(color), 0, 255).astype(np.uint8)


def blend(area, mask, paint):
    colors = np.where(mask[:, :, None], rgb(paint), area)
    edge = np.array(Image.fromarray(colors).filter(ImageFilter.GaussianBlur(0.55)))
    area[mask] = edge[mask]


def lid(face, eye, idx, right):
    x0, x1, top, bottom, left, end = eye
    part = face[top:bottom+1, x0:x1+1]
    h, w = part.shape[:2]
    y, x = np.indices((h, w))
    # 从本张脸的眼周取肤色，以深色睫毛和眼白定位需要覆盖的范围。
    near = face[top-4:bottom+6, x0:x1+1].astype(float)
    skin = near[(near[:,:,0] > 190) & (near[:,:,1] > 120) &
                (near[:,:,0]-near[:,:,1] > 32) & (near[:,:,2] > 75)]
    skin = np.percentile(skin, 74, axis=0) if skin.size else np.array([255,182,140])
    ink = np.percentile(part.reshape(-1,3), 5, axis=0)
    px = part.astype(float)
    dark = px[:,:,0] < min(skin[0]-46,172)
    whites = px[:,:,1] > 207
    features = dark | whites
    guard = GUARD.get((idx,right))
    border = np.interp(x+x0,*zip(*guard))-top if guard else 0
    border = np.maximum(0, border - (2 if idx in (6,8,11,15,18,39) else 3))
    features &= y >= border
    upper = np.where(features, y, h).min(axis=0)
    lower = np.where(features, y, -1).max(axis=0)
    upper = np.minimum.reduce([upper,np.r_[h,upper[:-1]],np.r_[upper[1:],h]])
    lower = np.maximum.reduce([lower,np.r_[-1,lower[:-1]],np.r_[lower[1:],-1]])
    mask = (y >= upper-1) & (y <= lower+1) & (upper<h)
    # 眼角保留原有倾斜度，按底图像素步长画下弯的眼睑。
    step = 3 if w < 60 else 4
    u = np.clip(((x//step)*step+1)/(w-1),0,1)
    curve = 4*u*(1-u)
    depth = np.clip(h*0.24, 3, 7)
    line = np.rint(left*(1-u)+end*u+depth*curve)-top
    thick = 3 if h < 22 else 4
    line -= 1
    line -= np.maximum(0, line.max()-(h-thick))
    if idx in (10,26,32,36,38):
        line += np.rint((1-curve)*-1).astype(int)
    d = y-line
    shadow = np.array([14,33,31])
    tone = np.select([d < -11, d < -8, d < -3, d < -1, d < 0, d < thick+1], [.36,.62,.04,.22,.62,.73], .30)
    paint = skin - tone[:,:,None]*shadow
    lash = (d >= 0) & (d < thick-(curve < 0.26)) & (x>0) & (x<w-1)
    paint[lash] = ink
    mask |= lash
    mask &= y >= border
    # 避开横在眼角的发丝与泪珠。
    if idx == 16 and not right:
        mask &= y+top < np.interp(x+x0,[242,279,296],[228,225,214])
    if idx in (28,43):
        tears = {(28,False):(232,251,290),(28,True):(379,400,273),
                 (43,False):(356,371,390),(43,True):(454,472,356)}
        a,b,t = tears[idx,right]
        mask &= ~((x+x0>=a)&(x+x0<=b)&(y+top>=t)&(d>=thick))
    if idx == 6 and not right:
        mask &= x+x0 >= np.interp(y+top,[182,188,195,203],[265,256,252,252])
    if idx == 39:
        mask &= y+top>=np.interp(x+x0,[270,290,337,362],[166,168,168,166])
    if idx in (1,3,12,35):
        mask |= (d>=thick)&(x>w*.25)&(x<w*.75)&(y<=h-2)
    if idx == 30:
        mask |= (d>=thick)&(x>w*.18)&(x<w*.78)&(d<=6)
    blend(part,mask,paint)


def mouth(face, coords, idx):
    start, stop, top, left, right, height = coords
    part = face[top-5:top+max(left,right,0)+height+13,start:stop+1]
    y,x = np.indices(part.shape[:2])
    width = stop-start
    u = np.clip((x//3*3+1)/width,0,1)
    arc = np.where(u<0.5, left, right) * (2*u-1)**2
    if idx == 8:
        arc = 3-6*u
    line = np.rint(arc)+5
    d = y-line
    opening = np.rint(height*(1-(2*u-1)**2)**0.7)
    inside = (d>=0)&(d<opening)
    paint = part.copy()
    # 在原唇形内加深开口，下面保留舌尖和一线下唇。
    ink = np.minimum(np.percentile(part.reshape(-1,3),4,axis=0),[66,23,36])
    paint[inside] = rgb(ink*.75+np.array([16,4,6]))
    paint[inside & (d>=opening*.55) & (opening>5)] = [104,34,42]
    paint[inside & (d>=opening*.76) & (opening>6)] = [143,52,51]
    rim = (d>=opening)&(d<opening+2)&(opening>=4)
    paint[rim] = [196,92,75]
    blend(part,inside|rim,paint)


def alter(image, idx):
    eyes = np.array(image.convert('RGB'))
    lips = eyes.copy()
    for key in ([35,43] if idx==35 else [idx]):
        left, right, lipspec = poses[key]
        if left:
            lid(eyes,left,key,False)
            lid(eyes,right,key,True)
        if lipspec:
            mouth(lips,lipspec,key)
    return eyes, lips


def positions(source):
    for y in range(0,source.height,627):
        for x in range(0,source.width,627):
            yield (x,y,x+627,y+627)


def save_new(img, path):
    if not path.exists():
        with path.open('xb') as fp:
            img.save(fp,format='PNG')


def layers(source,first):
    result = [Image.new('RGBA',source.size) for _ in range(2)]
    for offset,box in enumerate(positions(source)):
        original = source.crop(box)
        pixels = np.array(original.convert('RGB'))
        for layer,edited in zip(result,alter(original,first+offset)):
            m = np.any(pixels!=edited,axis=2)
            patch = np.zeros((627,627,4),dtype=np.uint8)
            patch[m,:3] = edited[m]
            patch[m,3] = 255
            layer.paste(Image.fromarray(patch),box)
    return result


def overlays(path,source,first):
    frames = [source]
    masks = []
    generated = layers(source,first) if first >= 0 else [None,None]
    for prefix,new in zip(['blink','talk'],generated):
        dest = OUT / f'{prefix}-{path.stem}.png'
        if new is not None:
            save_new(new,dest)
        with Image.open(dest) as patch:
            assert patch.size == source.size and patch.mode == 'RGBA'
            data = np.array(patch)
            mask = data[:,:,3]>0
            assert mask.any() and np.all(data[mask,3]==255) and not data[~mask].any()
            merged = Image.alpha_composite(source,patch)
            assert np.array_equal(mask,np.any(np.array(merged)[:,:,:3]!=np.array(source)[:,:,:3],axis=2))
            frames.append(merged)
            masks.append(mask)
    assert not np.any(masks[0] & masks[1])
    return frames


def main():
    # 前四位使用已确认的试样。每行两组，组内依次为原图、闭眼、说话。
    sheet = Image.new('RGB',(2232,24*336+16),'#162332')
    count = 0
    idx = -4
    for path in [ASSETS/'people0.webp',*FILES]:
        source = Image.open(path).convert('RGBA')
        assert source.size == ((1254,1254) if idx<32 else (627,627))
        frames = overlays(path,source,idx)
        for box in positions(source):
            centers = [(313,195)]
            if idx == 35:
                centers = [(280,193),(410,354)]
            elif idx == 28:
                centers = [(313,238)]
            for cx,cy in centers:
                x0 = 16+1112*(count%2)
                y0 = 16+336*(count//2)
                left,top = box[0]+cx-180,box[1]+cy-160
                for col,frame in enumerate(frames):
                    tile = frame.crop((left,top,left+360,top+320))
                    bg = Image.new('RGB',tile.size,'#455b69')
                    bg.paste(tile,mask=tile.getchannel('A'))
                    sheet.paste(bg,(x0+364*col,y0))
                count += 1
            idx += 1
    assert count==48 and idx==43
    preview = OUT/'预览'
    preview.mkdir(exist_ok=True)
    save_new(sheet,preview/'预览-第一批-完整.png')


if __name__ == '__main__':
    main()
