"""The small arrows of the app (folding ▾ ▸ ▴ ◂ and "Laatste set wissen" ↶) as a font of about 1 KB: src/fonts/fpt-arrows-<hash>.ttf and arrows.css.
The app's fonts do not have them. Every device then takes its own, and an iPhone draws them so small that you hardly see them.
Run again after changing a shape:  py src/tools/make_arrow_font.py   (no packages needed; build.py puts arrows.css into the page)
"""
import hashlib, math, pathlib, struct

OUT = pathlib.Path(__file__).resolve().parent.parent / "fonts"
FAMILIES = ["Inter", "Fraunces", "Orbitron", "Barlow Condensed"]   # added to these, so no style rule has to name the font
def undo():   # an arc over the top, with an arrowhead pointing down at its left end
    p = lambda r, a: (round(460 + r * math.cos(math.radians(a))), round(300 + r * math.sin(math.radians(a))))
    out, inn = [p(300, a) for a in range(-40, 181, 10)], [p(215, a) for a in range(180, -41, -10)]
    return out[:-1] + [(160, 300), (30, 300), (203, 80), (375, 300), (245, 300)] + inn[1:]
# code point: (advance width, points of the outline) on an em of 1000
GLYPHS = {0x21B6: (800, undo()),
          0x25B4: (640, [(90, 185), (320, 475), (550, 185)]), 0x25B8: (640, [(175, 560), (465, 330), (175, 100)]),
          0x25BE: (640, [(90, 475), (550, 475), (320, 185)]), 0x25C2: (640, [(465, 560), (465, 100), (175, 330)])}
def area(p): return sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(p, p[1:] + p[:1]))

codes = sorted(GLYPHS); glyf, loca, hmtx, box = b"", [0, 0], struct.pack(">Hh", 640, 0), []
for c in codes:
    adv, pts = GLYPHS[c]
    if area(pts) > 0: pts = pts[::-1]                     # TrueType: outlines run clockwise
    xs, ys = [p[0] for p in pts], [p[1] for p in pts]; b = (min(xs), min(ys), max(xs), max(ys)); box.append(b)
    d = lambda v: b"".join(struct.pack(">h", q - p) for p, q in zip([0] + v, v))
    g = struct.pack(">hhhhh", 1, *b) + struct.pack(">HH", len(pts) - 1, 0) + b"\1" * len(pts) + d(xs) + d(ys)
    glyf += g + b"\0" * (-len(g) % 4); loca.append(len(glyf)); hmtx += struct.pack(">Hh", adv, b[0])
n = len(codes) + 1
bb = (min(b[0] for b in box), min(b[1] for b in box), max(b[2] for b in box), max(b[3] for b in box))
segs = [(c, c, (i + 1 - c) % 65536) for i, c in enumerate(codes)] + [(0xFFFF, 0xFFFF, 1)]
k = len(segs); e = int(math.log2(k)); sr = 2 * 2 ** e
sub = struct.pack(">HHHH", k * 2, sr, e, k * 2 - sr) + b"".join(struct.pack(">H", s[1]) for s in segs) + b"\0\0" + b"".join(struct.pack(">H", s[0]) for s in segs) + b"".join(struct.pack(">H", s[2]) for s in segs) + b"\0\0" * k
cmap = struct.pack(">HHHHI", 0, 1, 3, 1, 12) + struct.pack(">HHH", 4, len(sub) + 6, 0) + sub
names = [(1, "FPT Arrows"), (2, "Regular"), (3, "FPT Arrows"), (4, "FPT Arrows"), (5, "Version 1.0"), (6, "FPTArrows")]
rec, txt = b"", b""
for i, s in names:
    s = s.encode("utf-16-be"); rec += struct.pack(">HHHHHH", 3, 1, 0x409, i, len(s), len(txt)); txt += s
tables = {
    b"OS/2": struct.pack(">HhHHH", 0, 640, 400, 5, 0) + struct.pack(">11h", 650, 600, 0, 75, 650, 600, 0, 350, 50, 300, 0) + b"\0" * 10 + struct.pack(">4I", 0, 0, 0, 0) + b"FPT " + struct.pack(">HHHhhhHH", 0x40, codes[0], codes[-1], 800, -200, 0, 969, 242),
    b"cmap": cmap, b"glyf": glyf,
    b"head": struct.pack(">IIIIHHqqhhhhHHhhh", 0x10000, 0x10000, 0, 0x5F0F3CF5, 3, 1000, 0, 0, *bb, 0, 8, 2, 1, 0),
    b"hhea": struct.pack(">IhhhHhhhhhhhhhhhH", 0x10000, 969, -242, 0, 800, 0, 0, bb[2], 1, 0, 0, 0, 0, 0, 0, 0, n),
    b"hmtx": hmtx, b"loca": b"".join(struct.pack(">I", o) for o in loca),
    b"maxp": struct.pack(">IH13H", 0x10000, n, max(len(g[1]) for g in GLYPHS.values()), 1, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0),
    b"name": struct.pack(">HHH", 0, len(names), 6 + len(rec)) + rec + txt, b"post": struct.pack(">IIhhIIIII", 0x30000, 0, -100, 50, 0, 0, 0, 0, 0)}
def total(b): b += b"\0" * (-len(b) % 4); return sum(struct.unpack(f">{len(b) // 4}I", b)) % 2 ** 32
def font(t):
    e = int(math.log2(len(t))); s = 16 * 2 ** e; at = 12 + 16 * len(t); head = struct.pack(">IHHHH", 0x10000, len(t), s, e, 16 * len(t) - s); body = b""
    for tag in sorted(t):
        head += tag + struct.pack(">III", total(t[tag]), at + len(body), len(t[tag])); body += t[tag] + b"\0" * (-len(t[tag]) % 4)
    return head + body
adj = (0xB1B0AFBA - total(font(tables))) % 2 ** 32
tables[b"head"] = tables[b"head"][:8] + struct.pack(">I", adj) + tables[b"head"][12:]
data = font(tables)
for old in OUT.glob("fpt-arrows-*.ttf"): old.unlink()
name = f"fpt-arrows-{hashlib.sha256(data).hexdigest()[:10]}.ttf"
(OUT / name).write_bytes(data)
rng = ", ".join(f"U+{c:04X}" for c in codes)
(OUT / "arrows.css").write_text("".join(f"@font-face {{font-family:'{f}';font-style:normal;font-weight:100 900;font-display:swap;src:url(fonts/{name}) format('truetype');unicode-range:{rng};}}" for f in FAMILIES) + "\n", encoding="utf-8")
print(name, len(data), "bytes")
