#!/usr/bin/env python3
"""SakoriKhabar featured-image generator (1200x630 OG banners).

AI-photo mode (preferred):
  python3 tools/make_post_images.py --ai PHOTO --slug my-post-slug \
      --title "Job Title 2026" --big "131 POSTS" --last "31 Dec 2026"
  Guide mode: --big "GUIDE" --sub "Verified • SakoriKhabar"
  -> assets/images/my-post-slug.jpg (AI photo + gradient strip overlay)

Designed banners with PIL so every word/date is exact.
Brand: gamusa red/white + deep green/teal.
Usage: python3 tools/make_post_images.py  (run from site root)
"""
import math, os
from PIL import Image, ImageDraw, ImageFont

W, H = 1200, 630
OUT = os.path.join(os.path.dirname(__file__), "..", "assets", "images")
os.makedirs(OUT, exist_ok=True)

FD = "/usr/share/fonts/truetype/noto/"
EN_B = FD + "NotoSans-Bold.ttf"
EN_R = FD + "NotoSans-Regular.ttf"
AS_B = FD + "NotoSansBengali-Bold.ttf"
AS_R = FD + "NotoSansBengali-Regular.ttf"

GREEN_D = (4, 56, 44)
GREEN = (7, 94, 74)
TEAL = (13, 128, 110)
RED = (192, 32, 42)
RED_D = (150, 22, 32)
CREAM = (255, 250, 238)
GOLD = (245, 183, 49)
WHITE = (255, 255, 255)

def font(path, size):
    return ImageFont.truetype(path, size)

def gradient():
    img = Image.new("RGB", (W, H), GREEN_D)
    d = ImageDraw.Draw(img)
    for y in range(H):
        t = y / H
        c = tuple(int(GREEN_D[i] + (TEAL[i] - GREEN_D[i]) * t * 0.85) for i in range(3))
        d.line([(0, y), (W, y)], fill=c)
    # soft circles decoration
    ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    od = ImageDraw.Draw(ov)
    for (cx, cy, r, a) in [(1080, 60, 260, 26), (1150, 560, 200, 20), (60, 600, 170, 16)]:
        od.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(255, 255, 255, a))
    return Image.alpha_composite(img.convert("RGBA"), ov).convert("RGB")

def gamusa_strip(d, y, h=26):
    """Red/white gamusa border strip with diamond motif."""
    d.rectangle([0, y, W, y + h], fill=CREAM)
    d.rectangle([0, y, W, y + 5], fill=RED)
    d.rectangle([0, y + h - 5, W, y + h], fill=RED)
    cy = y + h // 2
    for x in range(22, W, 44):
        d.polygon([(x, cy - 7), (x + 9, cy), (x, cy + 7), (x - 9, cy)], fill=RED)
        d.ellipse([x + 18, cy - 2, x + 22, cy + 2], fill=RED_D)

def wrap(d, text, fnt, max_w):
    words, lines, cur = text.split(), [], ""
    for w in words:
        t = (cur + " " + w).strip()
        if d.textlength(t, font=fnt) <= max_w or not cur:
            cur = t
        else:
            lines.append(cur); cur = w
    if cur:
        lines.append(cur)
    return lines

def pill(d, x, y, text, fnt, bg, fg=WHITE, pad_x=26, pad_y=12):
    tw = d.textlength(text, font=fnt)
    th = fnt.size
    d.rounded_rectangle([x, y, x + tw + pad_x * 2, y + th + pad_y * 2],
                        radius=(th + pad_y * 2) // 2, fill=bg)
    d.text((x + pad_x, y + pad_y - 2), text, font=fnt, fill=fg)
    return x + tw + pad_x * 2

# ---------- motifs (drawn inside a cream circle panel, right side) ----------
def panel(d, cx=965, cy=315, r=185):
    d.ellipse([cx - r - 10, cy - r - 10, cx + r + 10, cy + r + 10], outline=GOLD, width=6)
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=CREAM)
    return cx, cy, r

def motif_teacher(d):
    cx, cy, r = panel(d)
    # open book
    d.polygon([(cx - 120, cy - 30), (cx, cy - 62), (cx, cy + 78), (cx - 120, cy + 46)], fill=WHITE, outline=GREEN, width=5)
    d.polygon([(cx + 120, cy - 30), (cx, cy - 62), (cx, cy + 78), (cx + 120, cy + 46)], fill=WHITE, outline=GREEN, width=5)
    for i in range(4):
        yy = cy - 18 + i * 22
        d.line([(cx - 98, yy), (cx - 18, yy - 14)], fill=TEAL, width=6)
        d.line([(cx + 18, yy - 14), (cx + 98, yy)], fill=TEAL, width=6)
    d.rectangle([cx - 128, cy + 52, cx + 128, cy + 92], fill=RED)
    # apple
    d.ellipse([cx + 52, cy - 128, cx + 122, cy - 62], fill=RED)
    d.line([(cx + 87, cy - 124), (cx + 96, cy - 146)], fill=(101, 67, 33), width=7)
    d.ellipse([cx + 96, cy - 152, cx + 140, cy - 128], fill=TEAL)
    # pencil
    d.polygon([(cx - 140, cy + 108), (cx - 60, cy + 28), (cx - 34, cy + 54), (cx - 114, cy + 134)], fill=GOLD)
    d.polygon([(cx - 140, cy + 108), (cx - 114, cy + 134), (cx - 152, cy + 140)], fill=(60, 60, 60))

def motif_scholarship(d):
    cx, cy, r = panel(d)
    # graduation cap
    d.polygon([(cx - 150, cy - 60), (cx, cy - 128), (cx + 150, cy - 60), (cx, cy + 8)], fill=(28, 42, 58))
    d.polygon([(cx - 82, cy - 28), (cx + 82, cy - 28), (cx + 82, cy + 42), (cx, cy + 78), (cx - 82, cy + 42)], fill=(40, 58, 80))
    d.line([(cx + 150, cy - 60), (cx + 150, cy + 34)], fill=GOLD, width=8)
    d.ellipse([cx + 136, cy + 30, cx + 164, cy + 66], fill=GOLD)
    # certificate scroll
    d.rounded_rectangle([cx - 105, cy + 88, cx + 105, cy + 148], radius=14, fill=WHITE, outline=GREEN, width=5)
    d.ellipse([cx - 34, cy + 100, cx + 34, cy + 140], outline=RED, width=6)
    d.polygon([(cx - 12, cy + 132), (cx - 24, cy + 168), (cx, cy + 152), (cx + 24, cy + 168), (cx + 12, cy + 132)], fill=RED)
    for sx, sy in [(-128, -118), (122, -132), (-142, 30)]:
        d.polygon([(cx + sx, cy + sy - 16), (cx + sx + 5, cy + sy - 5), (cx + sx + 16, cy + sy),
                   (cx + sx + 5, cy + sy + 5), (cx + sx, cy + sy + 16), (cx + sx - 5, cy + sy + 5),
                   (cx + sx - 16, cy + sy), (cx + sx - 5, cy + sy - 5)], fill=GOLD)

def motif_welfare(d, accent):
    cx, cy, r = panel(d)
    # house
    d.polygon([(cx - 128, cy - 30), (cx, cy - 138), (cx + 128, cy - 30)], fill=accent)
    d.rectangle([cx - 98, cy - 32, cx + 98, cy + 118], fill=WHITE, outline=GREEN, width=5)
    # heart in house
    hx, hy, s = cx, cy + 18, 58
    d.ellipse([hx - s, hy - s * 0.72, hx, hy + s * 0.28], fill=RED)
    d.ellipse([hx, hy - s * 0.72, hx + s, hy + s * 0.28], fill=RED)
    d.polygon([(hx - s + 4, hy - 6), (hx + s - 4, hy - 6), (hx, hy + s + 26)], fill=RED)
    # ground + figures dots
    d.rectangle([cx - 128, cy + 118, cx + 128, cy + 132], fill=TEAL)
    for fx in (-72, 0, 72):
        d.ellipse([cx + fx - 13, cy + 140, cx + fx + 13, cy + 166], fill=GREEN)

def motif_planetarium(d):
    cx, cy, r = panel(d)
    # night sky inside circle top
    d.pieslice([cx - r + 14, cy - r + 14, cx + r - 14, cy + r - 14], 180, 360, fill=(16, 32, 64))
    import random
    random.seed(7)
    for _ in range(46):
        sx = cx + random.randint(-150, 150); sy = cy + random.randint(-160, -14)
        if (sx - cx) ** 2 + (sy - cy) ** 2 < (r - 26) ** 2:
            sr = random.choice([2, 3, 4])
            d.ellipse([sx - sr, sy - sr, sx + sr, sy + sr], fill=WHITE)
    # moon + planet with ring
    d.ellipse([cx + 74, cy - 148, cx + 128, cy - 94], fill=GOLD)
    d.ellipse([cx + 92, cy - 152, cx + 140, cy - 100], fill=(16, 32, 64))
    d.ellipse([cx - 132, cy - 116, cx - 66, cy - 50], fill=TEAL)
    d.arc([cx - 152, cy - 100, cx - 46, cy - 62], 15, 165, fill=GOLD, width=7)
    # dome building
    d.pieslice([cx - 118, cy - 58, cx + 118, cy + 78], 180, 360, fill=WHITE, outline=GREEN, width=5)
    d.rectangle([cx - 128, cy + 8, cx + 128, cy + 112], fill=WHITE, outline=GREEN, width=5)
    d.rectangle([cx - 24, cy + 44, cx + 24, cy + 112], fill=GREEN)
    for wx in (-88, 64):
        d.rectangle([cx + wx, cy + 40, cx + wx + 26, cy + 74], fill=GOLD)
    d.line([(cx, cy - 58), (cx, cy - 88)], fill=RED, width=6)
    d.ellipse([cx - 7, cy - 100, cx + 7, cy - 86], fill=RED)
    d.rectangle([cx - 140, cy + 112, cx + 140, cy + 126], fill=TEAL)

POSTS = [
    dict(slug="kaac-assistant-teacher-lp-recruitment-2026", badge="GOVT JOB  •  ASSAM",
         title="KAAC Assistant Teacher Recruitment 2026",
         assamese="কাৰ্বি আংলং শিক্ষক চাকৰি",
         big="131 POSTS", sub="Last Date: 31 Dec 2026", motif=motif_teacher),
    dict(slug="ishan-uday-scholarship-2026-27", badge="SCHOLARSHIP  •  UGC",
         title="Ishan Uday Scholarship 2026-27",
         assamese="ঈশান উদয় বৃত্তি — ছাত্ৰ-ছাত্ৰীৰ বাবে",
         big="₹80,000 / YEAR", sub="Last Date: 31 Dec 2026", motif=motif_scholarship),
    dict(slug="dc-golaghat-recruitment-2026-mission-vatsalya", badge="GOVT JOB  •  GOLAGHAT",
         title="DC Golaghat Recruitment 2026",
         assamese="গোলাঘাট জিলা চাকৰি",
         big="24 POSTS", sub="Last Date: 6 Jan 2027",
         motif=lambda d: motif_welfare(d, RED)),
    dict(slug="dc-kokrajhar-recruitment-2026-mission-vatsalya", badge="GOVT JOB  •  KOKRAJHAR",
         title="DC Kokrajhar Recruitment 2026",
         assamese="কোকৰাঝাৰ জিলা চাকৰি",
         big="25 POSTS", sub="Last Date: 7 Jan 2027",
         motif=lambda d: motif_welfare(d, TEAL)),
    dict(slug="guwahati-planetarium-recruitment-2026", badge="GOVT JOB  •  GUWAHATI",
         title="Guwahati Planetarium Recruitment 2026",
         assamese="গুৱাহাটী তাৰকাগৃহ চাকৰি",
         big="3 POSTS", sub="Last Date: 29 Dec 2026", motif=motif_planetarium),
]

def make(p):
    img = gradient()
    d = ImageDraw.Draw(img)
    gamusa_strip(d, 0)
    gamusa_strip(d, H - 26)
    p["motif"](d)
    x = 64
    # badge
    pill(d, x, 62, p["badge"], font(EN_B, 27), RED)
    # title
    tf = font(EN_B, 57)
    y = 140
    for line in wrap(d, p["title"], tf, 680):
        d.text((x, y), line, font=tf, fill=WHITE)
        y += 68
    # assamese line
    af = font(AS_B, 40)
    d.text((x, y + 6), p["assamese"], font=af, fill=(190, 240, 220))
    y += 78
    # gold rule
    d.rectangle([x, y, x + 120, y + 7], fill=GOLD)
    y += 30
    # big pill + date
    bf = font(EN_B, 44)
    end = pill(d, x, y, p["big"], bf, GOLD, fg=(40, 30, 0), pad_x=30, pad_y=14)
    sf = font(EN_B, 33)
    d.text((x, y + 92), p["sub"], font=sf, fill=WHITE)
    # footer branding
    ff = font(EN_B, 30)
    d.text((x, H - 92), "SakoriKhabar.in", font=ff, fill=GOLD)
    vf = font(EN_R, 25)
    d.text((x + d.textlength("SakoriKhabar.in", font=ff) + 18, H - 88),
           "•  Verified by SakoriKhabar", font=vf, fill=(210, 235, 225))
    path = os.path.join(OUT, p["slug"] + ".jpg")
    img.save(path, "JPEG", quality=86, optimize=True, progressive=True)
    print(path, os.path.getsize(path) // 1024, "KB")

def make_ai(photo, slug, title, big, last, sub=None):
    """AI photo + bottom gradient strip: title, posts/amount, last date, brand."""
    im = Image.open(photo).convert("RGB")
    scale = max(W / im.width, H / im.height)
    im = im.resize((round(im.width * scale), round(im.height * scale)), Image.LANCZOS)
    x, y = (im.width - W) // 2, (im.height - H) // 2
    im = im.crop((x, y, x + W, y + H))
    strip_h = 215
    grad = Image.new("L", (1, strip_h))
    for i in range(strip_h):
        grad.putpixel((0, i), int(235 * (i / strip_h) ** 1.4))
    im.paste(Image.new("RGB", (W, strip_h), (4, 38, 28)), (0, H - strip_h),
             grad.resize((W, strip_h)))
    d = ImageDraw.Draw(im)
    d.rectangle([0, H - 10, W, H], fill=(220, 38, 38))
    tf = font(EN_B, 47)
    while d.textlength(title, font=tf) > W - 60 and tf.size > 30:
        tf = font(EN_B, tf.size - 2)
    d.text((34, H - 178), title, font=tf, fill=WHITE)
    bf = font(EN_B, 54)
    d.text((34, H - 112), big, font=bf, fill=(255, 196, 0))
    sub_text = sub if sub is not None else (f"Last Date: {last}" if last else "")
    if sub_text:
        d.text((34 + d.textlength(big, font=bf) + 36, H - 100),
               sub_text, font=font(EN_B, 38), fill=WHITE)
    sf = font(EN_B, 30)
    d.text((W - 34 - d.textlength("SakoriKhabar.in", font=sf), 26),
           "SakoriKhabar.in", font=sf, fill=WHITE,
           stroke_width=2, stroke_fill=(4, 38, 28))
    path = os.path.join(OUT, slug + ".jpg")
    im.save(path, "JPEG", quality=86, optimize=True)
    print(path, os.path.getsize(path) // 1024, "KB")

if __name__ == "__main__":
    import argparse
    ap = argparse.ArgumentParser()
    ap.add_argument("--ai", help="AI photo path")
    ap.add_argument("--slug"); ap.add_argument("--title")
    ap.add_argument("--big"); ap.add_argument("--last"); ap.add_argument("--sub")
    a = ap.parse_args()
    if a.ai:
        make_ai(a.ai, a.slug, a.title, a.big, a.last, a.sub)
    else:
        for p in POSTS:
            make(p)
