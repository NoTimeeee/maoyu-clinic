"""people0 试样。仅依赖 Pillow。坐标基于原始四格图，原点在左上。"""
from hashlib import sha256
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw, ImageFilter

OUT = Path(__file__).resolve().parents[1]
SOURCE = OUT.parents[1] / "assets" / "people0.webp"
if sha256(SOURCE.read_bytes()).hexdigest() != "159cf6ae6a67e320ba97cb89017618a6d44ce75860fa2cd536c7e6dbbfc41ae4":
    raise ValueError("people0 底图不同，请重新定位五官")
original = Image.open(SOURCE).convert("RGBA")
base = original.convert("RGB")
blink, talk = base.copy(), base.copy()


def palette_rgb(codes):
    return [tuple(bytes.fromhex(code)) for code in codes.split()]


def stamp(dest, mask, paint, x, y):
    # 只在遮罩内部做一像素的色彩衔接，补丁不含半透明像素。
    region = dest.crop((x, y, x + mask.width, y + mask.height))
    region.paste(paint, mask=mask)
    dest.paste(region.filter(ImageFilter.GaussianBlur(0.58)), (x, y), mask)


def lid(contour, steps, shades, ink, outer_left):
    # 遮罩贴合原睫毛、眼白和虹膜，不用矩形盖住眼镜、眼袋或头发。
    x0, y0 = min(x for x, y in contour) - 2, min(y for x, y in contour) - 2
    size = (max(x for x, y in contour) - x0 + 3, max(y for x, y in contour) - y0 + 3)
    mask = Image.new("L", size)
    ImageDraw.Draw(mask).polygon([(x-x0, y-y0) for x, y in contour], 255)
    paint = Image.new("RGB", size)
    draw = ImageDraw.Draw(paint)
    skin, crease, warm, rim = palette_rgb(shades)
    lash, soft = palette_rgb(ink)
    draw.rectangle((0, 0, size[0]-1, size[1]-1), skin)
    # 每段是 (起点 x, 眼线顶边 y, 厚度)，最后一段只标记终点。
    for i, ((x, y, h), (end, _, _)) in enumerate(zip(steps, steps[1:])):
        a, b, top = x-x0, end-1-x0, y-y0
        edge = min(i, len(steps)-2-i)

        def band(start, stop, color):
            if start < stop:
                draw.rectangle((a, start, b, stop-1), color)

        band(0, top-13, warm)
        band(top-13, top-10, crease)
        band(top-10, top-7, warm)
        band(top-2, top, warm)
        band(top-1, top, rim)
        outer = i if outer_left else len(steps)-2-i
        band(top, top+h, soft if edge == 0 and outer > 0 else lash)
        band(top+h, top+h+1, soft)
        band(top+h+1, top+h+3, rim)
        band(top+h+3, size[1], warm)
    stamp(blink, mask, paint, x0, y0)


# 左上。保留眉下垂下的碎发、面颊红晕和眼角睫毛。
light = "fcba8e ed936e f6a579 bd604a"
dark = "220e25 542036"
lid([(241,234),(246,231),(250,230),(251,226),(258,225),(259,222),(285,222),
     (293,227),(297,233),(297,240),(294,246),(289,251),(281,252),(264,252),(255,249),(248,246),(245,242),(241,242)],
    [(241,238,3),(246,239,4),(251,242,4),(256,244,4),(262,246,4),(269,247,4),
     (282,246,4),(288,244,3),(292,242,3),(296,241,2),(298,0,0)], light, dark, True)
lid([(342,232),(347,225),(351,222),(382,222),(391,226),(396,233),
     (396,242),(389,247),(380,251),(370,252),(355,252),(347,249),(342,243)],
    [(341,241,2),(345,242,3),(349,244,3),(355,246,4),(363,247,4),(376,246,4),
     (382,244,4),(387,242,4),(392,239,4),(395,238,3),(397,0,0)], light, dark, False)

# 右上。薄眼线，眼下暗部仍用原图。
tired = "f6a674 da805d e9976b ad5949"
lid([(869,199),(878,193),(887,192),(890,190),(916,190),(924,198),
     (925,202),(914,208),(892,209),(881,206),(870,202)],
    [(869,200,2),(874,201,2),(879,202,3),(884,203,3),(891,204,3),
     (906,204,3),(912,203,3),(918,202,2),(922,201,2),(925,0,0)], tired, dark, True)
lid([(967,198),(974,190),(997,190),(1009,193),(1018,197),(1018,201),(1002,208),
     (987,209),(976,207),(967,203)],
    [(967,201,2),(971,202,2),(976,203,3),(982,204,3),(999,204,3),
     (1005,203,3),(1010,202,3),(1015,200,2),(1019,0,0)], tired, dark, False)

# 左下。眼窝偏暖，眼线随原眼角略微下垂。
older = "f6ae80 e18966 ef9a76 c97150"
lid([(248,827),(253,824),(262,817),(274,814),(288,814),(296,819),(301,826),
     (301,832),(291,838),(268,839),(257,836),(249,832)],
    [(248,828,2),(253,829,3),(258,831,3),(265,833,3),(272,834,3),(285,834,3),
     (291,832,3),(297,830,2),(302,0,0)], older, "311225 662637", True)
lid([(349,824),(354,818),(363,814),(378,814),(389,819),(400,827),
     (398,831),(387,835),(379,838),(361,838),(349,833)],
    [(349,829,2),(354,831,3),(360,833,3),(367,834,3),(380,833,3),
     (386,831,3),(393,829,3),(398,827,2),(401,0,0)], older, "311225 662637", False)

# 右下。镜框上缘靠得很近，上眼皮只在镜片内修补。
young = "f9b385 e58a62 f39e73 c86c50"
lid([(869,824),(878,817),(890,814),(913,814),(920,821),(920,828),
     (907,834),(888,834),(879,831),(870,828)],
    [(869,824,3),(874,826,3),(879,828,3),(885,829,3),(890,830,3),
     (904,830,3),(911,828,3),(916,826,2),(921,0,0)], young, dark, True)
lid([(967,820),(974,814),(1004,814),(1011,815),(1018,821),(1018,826),
     (1009,831),(1001,833),(980,833),(968,828)],
    [(968,825,2),(972,826,3),(978,828,3),(984,829,3),(999,829,3),
     (1006,827,3),(1012,825,3),(1016,823,3),(1019,0,0)], young, dark, False)

def speech(y0, spans, palette):
    # 每行按从外到内覆盖，留出原本的嘴角；末几行是下移后的下唇。
    x0 = min(run[0] for _, *runs in spans for run in runs) - 2
    x1 = max(run[1] for _, *runs in spans for run in runs) + 3
    y1 = y0 + sum(h for h, *_ in spans)
    mask = Image.new('L', (x1-x0, y1-y0+4))
    paint = base.crop((x0, y0-2, x1, y1+2))
    pixels = ImageDraw.Draw(paint)
    changes = ImageDraw.Draw(mask)
    colors = palette_rgb(palette)
    y = 2
    for h, *runs in spans:
        for left, right, tone in runs:
            rect = (left-x0, y, right-x0, y+h-1)
            pixels.rectangle(rect, colors[tone])
            changes.rectangle(rect, 255)
        y += h
    stamp(talk, mask, paint, x0, y0-2)


# 四位患者的嘴形都从原上唇下缘起笔。色号依次为口腔、内缘、舌面、唇缘、下唇。
speech(308, [
    (2, (311, 329, 0)),
    (2, (308, 332, 0)),
    (2, (305, 335, 0), (312, 328, 1)),
    (2, (307, 333, 0), (310, 330, 1), (315, 325, 2)),
    (2, (308, 332, 3), (312, 328, 1), (315, 325, 2)),
    (2, (312, 328, 4), (316, 324, 3)),
    (1, (316, 324, 4)),
], "350e20 762336 b64447 d75e50 f58d70")

speech(282, [
    (2, (929, 963, 0)),
    (2, (924, 968, 0), (935, 957, 1)),
    (2, (927, 965, 0), (932, 960, 1), (940, 953, 2)),
    (2, (930, 962, 3), (934, 958, 1), (940, 953, 2)),
    (2, (936, 956, 4)),
], "35101d 531828 973d3e 873732 e49065")

speech(913, [
    (2, (309, 342, 1), (315, 336, 0)),
    (2, (304, 347, 1), (308, 344, 0)),
    (2, (305, 346, 1), (312, 339, 0), (320, 331, 2)),
    (2, (309, 342, 3), (313, 338, 1), (317, 335, 2)),
    (2, (311, 340, 4), (317, 334, 3)),
    (2, (317, 334, 4)),
], "531522 792630 b54842 db6c58 f59674")

speech(907, [
    (2, (930, 963, 0)),
    (2, (928, 965, 0)),
    (2, (926, 968, 0), (935, 958, 1)),
    (2, (926, 968, 0), (932, 961, 1), (940, 954, 2)),
    (2, (929, 964, 0), (934, 959, 1), (938, 955, 2)),
    (2, (933, 960, 3), (938, 955, 1)),
    (2, (938, 955, 4)),
], "2d0e22 611c2d a93d3c b65540 e48663")

def patch(edited):
    # 对照解码的原图逐像素取差，未变处 RGBA 全零。
    diff = ImageChops.difference(edited, base).split()
    mask = ImageChops.lighter(ImageChops.lighter(*diff[:2]), diff[2]).point(
        lambda n: 255 if n else 0)
    result = Image.new("RGBA", base.size)
    result.paste(edited, mask=mask)
    return result


def compare(frames, detail=False):
    # 背景只用于预览，三列分别为原图、眨眼、说话。
    origins = [(320, 0), (946, 0), (325, 627), (946, 627)]
    w, h, factor = (202, 164, 3) if detail else (414, 384, 1)
    gap = 14 if detail else 12
    sheet = Image.new("RGB", (3*w*factor+4*gap, 4*h*factor+5*gap), "#15212f")
    for row, (x, y) in enumerate(origins):
        if detail:
            y += (178, 149, 154, 147)[row]
        for col, frame in enumerate(frames):
            tile = frame.crop((x-w//2, y, x+w//2, y+h))
            canvas = Image.new("RGB", tile.size, "#455b69")
            canvas.paste(tile, mask=tile.getchannel("A"))
            size = (w*factor, h*factor)
            sheet.paste(canvas.resize(size, Image.Resampling.NEAREST),
                        (gap+col*(size[0]+gap), gap+row*(size[1]+gap)))
    return sheet

def save_new(image, path):
    if not path.exists():
        with path.open("xb") as stream:
            image.save(stream, format="PNG", optimize=True)


if __name__ == "__main__":
    frames = [original]
    for name, edited in (("blink", blink), ("talk", talk)):
        path = OUT / f"{name}-people0.png"
        save_new(patch(edited), path)
        with Image.open(path) as layer:
            if layer.size != original.size or layer.mode != "RGBA":
                raise ValueError(path.name)
            frames.append(Image.alpha_composite(original, layer))
    preview = OUT / "预览"
    preview.mkdir(exist_ok=True)
    save_new(compare(frames), preview / "预览-第一批.png")
    save_new(compare(frames, detail=True), preview / "people0-三倍.png")
