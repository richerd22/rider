"""OG image + touch icon for The Rider: a typed clause, a highlighter and a bowl of candy. No brand marks."""
import os, sys, random
from PIL import Image, ImageDraw, ImageFont
H = os.path.dirname(os.path.abspath(__file__))
OUT = os.environ.get("RIDER_OUT", "/home/claude/rider")
T = lambda n, s: ImageFont.truetype(f"{H}/ttf/{n}.ttf", s)
W, Hh = 1200, 630
PAPER, INK, RED, HL, MUTED = (243, 239, 228), (29, 26, 22), (200, 38, 27), (255, 240, 122), (95, 88, 74)
COL = [(214, 45, 32), (243, 195, 0), (31, 122, 58), (31, 95, 191), (239, 122, 26)]


def candies(d, cx, cy, rx, ry, n, r, seed=4):
    random.seed(seed); pts = []
    d.ellipse([cx - rx - 26, cy - ry - 22, cx + rx + 26, cy + ry + 22], fill=(216, 209, 192))
    d.ellipse([cx - rx - 14, cy - ry - 12, cx + rx + 14, cy + ry + 12], fill=(255, 255, 255))
    while len(pts) < n:
        x, y = random.uniform(cx - rx, cx + rx), random.uniform(cy - ry, cy + ry)
        if ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 > 1: continue
        if any((p[0] - x) ** 2 + (p[1] - y) ** 2 < (r * 1.9) ** 2 for p in pts): continue
        pts.append((x, y))
    for k, (x, y) in enumerate(pts):
        c = (91, 58, 41) if k % 9 == 4 else COL[k % len(COL)]
        d.ellipse([x - r, y - r * .84 + 3, x + r, y + r * .84 + 3], fill=(200, 192, 176))
        d.ellipse([x - r, y - r * .84, x + r, y + r * .84], fill=c)
        d.ellipse([x - r * .6, y - r * .55, x - r * .05, y - r * .25], fill=tuple(min(255, v + 70) for v in c))


im = Image.new("RGB", (W, Hh), PAPER); d = ImageDraw.Draw(im)
candies(d, 900, 330, 190, 150, 42, 19)
n_src = sys.argv[1] if len(sys.argv) > 1 else ""
d.text((60, 70), "COLD.FYI DEEP DIVE NO. 23", font=T("courier-prime-latin-700-normal", 22), fill=MUTED)
d.text((56, 108), "The", font=T("special-elite-latin-400-normal", 120), fill=INK)
d.text((56, 228), "Rider", font=T("special-elite-latin-400-normal", 150), fill=RED)
d.rectangle([56, 440, 700, 470], fill=HL)
d.text((60, 410), "Munchies:  M & M's", font=T("special-elite-latin-400-normal", 30), fill=INK)
d.text((60, 446), "(WARNING: ABSOLUTELY NO BROWN ONES)", font=T("special-elite-latin-400-normal", 30), fill=INK)
d.text((60, 548), "RIDER.COLD.FYI" + (f"  -  {n_src} SOURCES" if n_src else ""), font=T("courier-prime-latin-700-normal", 22), fill=MUTED)
for x in range(0, W, 22):
    d.rectangle([x, Hh - 8, x + 14, Hh - 6], fill=INK)
im.save(f"{OUT}/og.png")
ic = Image.new("RGB", (180, 180), PAPER); candies(ImageDraw.Draw(ic), 90, 92, 58, 46, 12, 13)
ic.save(f"{OUT}/apple-touch-icon.png")
print("og ok")
