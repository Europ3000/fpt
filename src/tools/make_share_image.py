"""The picture a link to fptfit.app shows in WhatsApp, Instagram, Facebook etc. (og:image, 1200 x 630).

The welcome photo with the round badge and the full name over the track. build.py copies it to the root.
usage: py src/tools/make_share_image.py      writes src/img/share.jpg (the font is Cooper Black from Windows, else Arial Bold)
"""
import pathlib
from PIL import Image, ImageDraw, ImageFont

SRC = pathlib.Path(__file__).resolve().parents[1]
OUT = SRC / "img" / "share.jpg"
W, H = 1200, 630

def font(size):
    for f in (r"C:\Windows\Fonts\COOPBL.TTF", r"C:\Windows\Fonts\arialbd.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"):
        try: return ImageFont.truetype(f, size)
        except OSError: pass
    raise SystemExit("no bold font found")

photo = Image.open(SRC / "img" / "welcome.jpg").convert("RGB")
photo = photo.resize((W, round(photo.height * W / photo.width)), Image.LANCZOS)
img = photo.crop((0, 12, W, 12 + H)).convert("RGBA")   # the high five stays in, the free track goes under the name

# A dark green shade rising from the bottom, so the name reads on any screen.
shade = Image.new("RGBA", (W, H), (6, 40, 20, 0))
d = ImageDraw.Draw(shade)
TOP = 350
for y in range(TOP, H):
    t = min(1.0, (y - TOP) / 170)
    d.line([(0, y), (W, y)], fill=(6, 40, 20, int(232 * t * t * (3 - 2 * t))))
img = Image.alpha_composite(img, shade)

# Badge and name together in the middle: some apps cut a square out of the centre.
d = ImageDraw.Draw(img)
BADGE, GAP = 172, 30
lines = ("Fitness Progress", "Tracker")
f = font(62)
text_w = max(d.textlength(s, font=f) for s in lines)
x = int((W - BADGE - GAP - text_w) / 2)
badge = Image.open(SRC / "icons" / "fpt-round.png").convert("RGBA").resize((BADGE, BADGE), Image.LANCZOS)
img.alpha_composite(badge, (x, H - BADGE - 26))
middle = H - 26 - BADGE / 2
for s, dy in zip(lines, (-38, 38)):
    d.text((x + BADGE + GAP, middle + dy), s, font=f, fill="white", anchor="lm")

img.convert("RGB").save(OUT, quality=84, optimize=True, progressive=True)
print(OUT, OUT.stat().st_size // 1024, "KB")
