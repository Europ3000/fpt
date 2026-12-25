"""The upright version of the photo behind the tour: the two runners with the track drawn on downwards.

Only track is added under the photo (its grain, its white line, the shadows fading out); the photo itself is not changed.
usage: py src/tools/make_welcome_tall.py ORIGINAL.jpg      writes src/img/welcome-tall.jpg
"""
import pathlib, sys
import numpy as np
from PIL import Image, ImageFilter

OUT = pathlib.Path(__file__).resolve().parents[1] / "img" / "welcome-tall.jpg"
W, TALL = 1230, 2660   # 9 : 19.5, a phone screen

photo = Image.open(sys.argv[1]).convert("RGB").crop((540, 0, 5460, 4000)).resize((W, 1000), Image.LANCZOS)
top = np.asarray(photo, np.float32)
rng = np.random.default_rng(7)

def blur(a, r):
    return np.asarray(Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r)), np.float32)

# The white line: its two edges in the lowest rows, as straight lines going on downwards.
ys, left, right = [], [], []
for y in range(840, 992, 4):
    lum = top[y:y + 8, 700:1050].mean(axis=(0, 2))
    on = np.where(lum > 135)[0]
    runs = np.split(on, np.where(np.diff(on) > 3)[0] + 1)
    run = max(runs, key=len)
    if len(run) > 30:
        ys.append(y + 4); left.append(700 + run[0]); right.append(700 + run[-1])
fl, fr = np.polyfit(ys, left, 1), np.polyfit(ys, right, 1)

# Grain: what is left of clean track when its colour is taken away, laid out in soft overlapping patches.
clean = top[880:1000, 30:520]
grain_src = clean - blur(clean, 6)
line_src = top[960:1000, int(np.polyval(fl, 980)) + 8:int(np.polyval(fr, 980)) - 8]
line_grain = line_src - blur(line_src, 4)

H = TALL - 1000 + 60   # 60 rows overlap the photo, so the join does not show
P = 96
acc = np.zeros((H + P, W + P, 3), np.float32); weight = np.zeros((H + P, W + P, 1), np.float32)
ramp = np.minimum(np.linspace(0, 1, P), np.linspace(1, 0, P)) * 2
soft = (np.outer(ramp, ramp) + 1e-3)[..., None]
for y in range(0, H, P // 2):
    for x in range(0, W, P // 2):
        sy = rng.integers(0, grain_src.shape[0] - P); sx = rng.integers(0, grain_src.shape[1] - P)
        patch = grain_src[sy:sy + P, sx:sx + P]
        if rng.random() < .5: patch = patch[:, ::-1]
        acc[y:y + P, x:x + P] += patch * soft; weight[y:y + P, x:x + P] += soft ** 2
grain = acc[:H, :W] / np.sqrt(weight[:H, :W])

# Colour: that of the lowest rows of the photo (without the line), slowly evening out to plain shaded track.
edge = top[975:1000].mean(axis=0)
a, b = int(np.polyval(fl, 988)) - 14, int(np.polyval(fr, 988)) + 14
edge[a:b] = np.linspace(edge[a], edge[b], b - a)
plain = np.median(clean.reshape(-1, 3), axis=0)
base = np.empty((H, W, 3), np.float32)
for i in range(H):
    d = max(0, i - 60)
    t = min(1.0, d / 600); t = t * t * (3 - 2 * t)
    sigma = 2 + d * .25   # shadow edges get softer the further down
    r = int(sigma * 2)
    pad = np.pad(edge, ((r + 1, r), (0, 0)), mode="edge").cumsum(axis=0)
    row = (pad[2 * r + 1:] - pad[:-2 * r - 1]) / (2 * r + 1)
    base[i] = row * (1 - t) + plain * t

depth = np.linspace(0, 1, H)[:, None, None]
strength = np.clip(base.mean(axis=2, keepdims=True) / clean.mean(), .8, 1.5)
below = base + grain * strength
x = np.arange(W)[None, :]
yy = (np.arange(H) + 940)[:, None]
inside = np.clip(np.minimum(x - np.polyval(fl, yy), np.polyval(fr, yy) - x) / 4 + .5, 0, 1)[..., None]
white = top[975:1000, int(np.polyval(fl, 988)) + 10:int(np.polyval(fr, 988)) - 10].reshape(-1, 3).mean(axis=0)
tile = np.tile(line_grain, (H // line_grain.shape[0] + 1, W // line_grain.shape[1] + 1, 1))[:H, :W]
line = white * (1 - .3 * depth) + tile
below = (below * (1 - inside) + line * inside) * (1 - .18 * depth)

out = np.zeros((TALL, W, 3), np.float32)
out[:1000] = top
mix = np.linspace(0, 1, 60)[:, None, None]
out[940:1000] = top[940:] * (1 - mix) + below[:60] * mix
out[1000:] = below[60:]
Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)).resize((1080, 2336), Image.LANCZOS).save(OUT, quality=72, optimize=True, progressive=True)
print("line", fl.round(3), fr.round(3), len(ys))
print(OUT, OUT.stat().st_size // 1024, "KB")
