"""Character sprites in the Wake Me There look, drawn from code (no outside art).

    python3 notes/char_sprites/gen.py [looks.json] [out_dir]

Writes chars.png (the sheet) and preview.png (every character, 4x, on grass) to out_dir (default: next to this file).

The look, as the owner wants it (Wake Me There's heroes and recruits), redrawn from scratch:
  * a 16 x 20 frame, chibi: a big head (rows 2-11) over a short body (12-15) and legs (16-18)
  * big shaded hair in four tones (sheen, base, shade, dark), styles with fringes, tails, buns and spikes
  * large eyes, 2 x 3: a dark lash row, a coloured iris with a white glint, a lighter lower iris; a blush under each
  * clothes in three tones (light, base, shade) with a belt, collar and trim; capes, scarves, hats, ears, horns
  * a 1-pixel outline drawn OUTSIDE the shapes, tinted by what it borders (dark hair edge, dark cloth edge), not flat black
  * 3 walk frames (step, stand, step) in 4 directions (down, left, right, up)

Sheet layout (the same as Wake Me There's art/srw.png, so the same drawing code works): each character is 48 x 80,
three 16-px frames across, four 20-px rows (down, left, right, up), eight characters to a sheet row.
looks.json lists the characters; see README.md for every field."""
import colorsys, json, os, sys
from PIL import Image, ImageDraw

FW, FH = 16, 20
HERE = os.path.dirname(os.path.abspath(__file__))
INK = (43, 31, 61)  # #2b1f3d, the darkest line, shared with Driftward's monsters and props


# ---------- colour ----------
def hexrgb(h):
    h = h.lstrip("#"); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def shift(rgb, dv=0.0, ds=0.0, dh=0.0):
    h, s, v = colorsys.rgb_to_hsv(*[c / 255 for c in rgb])
    h = (h + dh) % 1; s = min(1, max(0, s + ds)); v = min(1, max(0, v + dv))
    return tuple(round(c * 255) for c in colorsys.hsv_to_rgb(h, s, v))


def mix(a, b, t): return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))


def tones(base):
    """light, base, shade, dark: shade turns a little toward purple (the Driftward palette), dark meets the ink."""
    b = hexrgb(base) if isinstance(base, str) else base
    return {"l": shift(b, .12, -.10, .01), "b": b, "s": shift(b, -.17, .08, -.02), "d": mix(shift(b, -.45, .1, -.03), INK, .45)}


SKIN = {"fair": "#f8d7b8", "light": "#f3c49c", "tan": "#dca27a", "brown": "#b57650", "deep": "#8a5236", "pale": "#ece6f0",
        "green": "#9fcf8a", "blue": "#9cc4e8"}


# ---------- a frame: a grid of (colour, outline colour) ----------
class Frame:
    def __init__(self):
        self.px = {}  # (x, y) -> (rgb, outline rgb)

    def put(self, x, y, c, o=None):
        if 0 <= x < FW and 0 <= y < FH: self.px[(x, y)] = (c, o or mix(shift(c, -.45), INK, .5))

    def has(self, x, y): return (x, y) in self.px

    def image(self):
        im = Image.new("RGBA", (FW, FH), (0, 0, 0, 0))
        out = {}
        for (x, y), (c, o) in self.px.items():  # the outline goes outside the shapes, tinted by what it borders
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                q = (x + dx, y + dy)
                if q not in self.px and 0 <= q[0] < FW and 0 <= q[1] < FH:
                    if q not in out or sum(o) < sum(out[q]): out[q] = o
        for q, o in out.items(): im.putpixel(q, o + (255,))
        for (x, y), (c, o) in self.px.items(): im.putpixel((x, y), c + (255,))
        return im


def ell(cx, cy, rx, ry):
    return {(x, y) for x in range(FW) for y in range(FH) if ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 < 1}


HEAD = ell(8, 6.9, 6.05, 5.0)               # rows 2-11, columns 2-13
FACE = ell(8, 7.9, 5.0, 3.75) & HEAD        # the skin of the face, under the hair


# ---------- hair ----------
def hair_mask(st, d):
    """Pixels of hair for a style and direction (d: down, side (facing right), up), split into front and back."""
    front, back = set(), set()
    cap = {p for p in HEAD if p[1] <= 5}
    sides_to = {"short": 8, "bob": 10, "medium": 11, "long": 15, "spiky": 8, "twin": 9, "pony": 8, "bun": 9, "shaggy": 10, "bald": 0}[st["hair"]]
    if st["hair"] == "bald": cap = {p for p in HEAD if p[1] <= 3}
    if d == "up":
        front |= {p for p in HEAD if p[1] <= 10 and st["hair"] != "bald"} | cap
        if sides_to >= 10: front |= {(x, y) for x in range(3, 13) for y in range(11, sides_to + 1) if not (y > 12 and x in (3, 12))}
        if st["hair"] == "pony": front |= {(7, y) for y in range(10, 15)} | {(8, y) for y in range(10, 15)} | {(6, 11), (9, 11)}
        if st["hair"] == "twin": front |= {(x, y) for x in (1, 2) for y in range(7, 14)} | {(x, y) for x in (13, 14) for y in range(7, 14)}
    elif d == "down":
        front |= cap
        front |= {(x, y) for (x, y) in HEAD if (x <= 3 or x >= 12) and y <= sides_to}
        if sides_to > 11: front |= {(x, y) for x in (2, 3, 12, 13) for y in range(10, sides_to + 1) if not (y > 13 and x in (2, 13))}
        fringe = {"straight": [(x, 6) for x in range(3, 13) if x not in (6, 9)],
                  "spiky": [(3, 6), (4, 6), (6, 6), (7, 6), (9, 6), (11, 6), (12, 6), (3, 7), (12, 7), (7, 7)],
                  "part": [(3, 6), (4, 6), (5, 6), (6, 6), (7, 6), (12, 6), (11, 6), (3, 7), (4, 7)],
                  "swept": [(x, 6) for x in range(3, 10)] + [(3, 7), (4, 7), (5, 7)],
                  "open": [(3, 6), (12, 6)]}[st.get("fringe", "straight")]
        front |= set(fringe)
        if st["hair"] == "twin": back |= {(x, y) for x in (0, 1) for y in range(7, 14)} | {(x, y) for x in (14, 15) for y in range(7, 14)}
    else:  # side, facing right: hair covers the back of the head and the top
        front |= cap | {(x, y) for (x, y) in HEAD if x <= 6}
        front |= {(x, 6) for x in range(7, 12)} | {(11, 7), (12, 6), (12, 7)} if st.get("fringe", "straight") != "open" else set()
        if sides_to > 11: front |= {(x, y) for x in (3, 4, 5) for y in range(10, sides_to + 1)}
        if st["hair"] == "pony": back |= {(x, y) for x in (1, 2) for y in range(6, 12)} | {(3, 7)}
        if st["hair"] == "twin": back |= {(x, y) for x in (2, 3) for y in range(8, 15)}
    if st["hair"] == "spiky":
        sp = {"down": [(4, 1), (7, 1), (10, 1), (8, 1), (2, 3), (13, 3)], "up": [(4, 1), (7, 1), (10, 1), (8, 1), (2, 3), (13, 3)],
              "side": [(3, 1), (6, 1), (9, 1), (1, 4), (1, 6)]}[d]
        front |= set(sp)
    if st["hair"] == "bun": front |= {(x, y) for x in range(6, 10) for y in (0, 1)}
    if st["hair"] == "shaggy": front |= {(2, 9), (13, 9), (3, 10), (12, 10)} if d == "down" else set()
    return front, back


def paint_hair(f, mask, t, d, z_skip=None):
    for (x, y) in mask:
        if z_skip and (x, y) in z_skip: continue
        c = t["b"]
        if y >= 8 or (d != "up" and x >= 12) or (d == "side" and x <= 3): c = t["s"]
        if 3 <= y <= 4 and ((d == "down" and 4 <= x <= 8) or (d == "side" and 5 <= x <= 9) or (d == "up" and 5 <= x <= 10)): c = t["l"]
        if y == 2 and 6 <= x <= 7: c = t["l"]
        f.put(x, y, c, t["d"])


# ---------- body ----------
OUTFITS = ("tunic", "robe", "armor", "dress", "coat", "suit", "rags", "vest")


def body(f, lk, d, step):
    """Torso rows 12-15, arms, legs 16-18. step: -1, 0, 1 (which leg leads)."""
    cl, sk, pt, bt = tones(lk["cloth"]), tones(lk["skinc"]), tones(lk.get("pants", "#4a3f5c")), tones(lk.get("boots", "#5a3a2e"))
    tr = tones(lk.get("trim", lk["cloth"]))
    kind = lk.get("outfit", "tunic")
    long = kind in ("robe", "dress")
    # legs first (they stand behind a robe's hem)
    if d in ("down", "up"):
        for lx, lift in ((5, step < 0), (9, step > 0)):
            for x in (lx, lx + 1):
                top, end = 16, 18 - (1 if lift else 0)
                for y in range(top, end + 1):
                    if long and y < 17: continue
                    f.put(x, y, bt["b"] if y == end else (pt["s"] if x == lx + 1 else pt["b"]), bt["d"] if y == end else pt["d"])
    else:
        legs = [(7, 0)] if step == 0 else [(5, 0), (9, 0)]
        for lx, _ in legs:
            for x in (lx, lx + 1):
                for y in range(16, 19):
                    if long and y < 17: continue
                    f.put(x, y, bt["b"] if y == 18 else pt["b"], bt["d"] if y == 18 else pt["d"])
        if step == 0: f.put(7, 18, bt["b"], bt["d"]); f.put(8, 18, bt["s"], bt["d"])
    # torso
    x0, x1 = (4, 11) if d != "side" else (5, 10)
    for y in range(12, 16 + (2 if long else 0)):
        w0, w1 = x0, x1
        if long and y >= 16: w0, w1 = x0 - (1 if kind == "dress" else 0), x1 + (1 if kind == "dress" else 0)
        if long and y == 17 and d in ("down", "up"):  # the hem parts a little over the stepping foot
            pass
        for x in range(w0, w1 + 1):
            c = cl["b"]
            if x == w1 or (d == "side" and x == w0): c = cl["s"]
            if y == 12 and d != "up": c = cl["l"]
            if kind == "armor" and (x + y) % 3 == 0: c = cl["l"]
            if kind == "rags" and (x * 3 + y) % 5 == 0: c = cl["s"]
            if kind in ("coat", "suit", "vest") and d == "down" and x in (7, 8) and y >= 12:
                c = tr["b"] if kind != "suit" else (255, 243, 214) if y <= 13 else tr["b"]
            if kind == "dress" and y >= 15: c = cl["l"] if (x + y) % 2 else cl["b"]
            f.put(x, y, c, cl["d"])
    if kind == "armor" and d != "up":  # shoulder plates
        for x in ((x0 - 1, x0) if d == "down" else (x0, x0 + 1)): f.put(x, 12, cl["l"], cl["d"])
        if d == "down": f.put(x1 + 1, 12, cl["l"], cl["d"]); f.put(x1, 12, cl["l"], cl["d"])
    # belt and collar
    if lk.get("belt", kind not in ("dress", "suit")) and not (kind == "robe" and not lk.get("belt")):
        bc = tones(lk.get("beltc", "#6b4a2e"))
        for x in range(x0, x1 + 1): f.put(x, 14 if not long else 15, bc["b"] if x != (x0 + x1) // 2 + (1 if d != "side" else 0) else (255, 210, 94), bc["d"])
    if d == "down" and lk.get("collar"):
        cc = tones(lk["collar"]); [f.put(x, 12, cc["l"] if x in (7, 8) else cc["b"], cc["d"]) for x in range(6, 10)]
    # arms: sleeves and hands, swinging against the legs
    sl = tones(lk.get("sleeve", lk["cloth"]))
    if d in ("down", "up"):
        for ax, sw in ((x0 - 1, step), (x1 + 1, -step)):
            dy = -1 if sw > 0 else 0
            for y in range(12 + dy, 15 + dy): f.put(ax, y, sl["s"] if ax > 8 else sl["b"], sl["d"])
            f.put(ax, 15 + dy, sk["b"] if d == "down" else sk["s"], sk["d"])
    else:
        ax = 7 + (step if step else 0)
        for y in range(12, 15): f.put(ax, y, sl["l"], sl["d"]); f.put(ax + 1, y, sl["b"], sl["d"])
        f.put(ax + 1 if step >= 0 else ax, 15, sk["b"], sk["d"])


def cape(f, lk, d):
    if not lk.get("cape"): return
    c = tones(lk["cape"])
    if d == "up":
        for y in range(12, 18):
            for x in range(3 - (y > 15), 13 + (y > 15)): f.put(x, y, c["s"] if x >= 10 else c["b"], c["d"])
    elif d == "down":
        for y in range(12, 18): f.put(3, y, c["s"], c["d"]); f.put(12, y, c["s"], c["d"])
    else:
        for y in range(12, 18): f.put(4 - (y > 15), y, c["b"], c["d"]); f.put(3, y, c["s"], c["d"])


# ---------- head ----------
def head(f, lk, d):
    sk = tones(lk["skinc"]); ht = tones(lk["haircol"])
    hf, hb = hair_mask(lk, d)
    for (x, y) in hb: paint_hair(f, {(x, y)}, ht, d)  # tails and the like, behind the head
    for (x, y) in HEAD: f.put(x, y, sk["s"] if (y >= 10 or x >= 12) else sk["b"], sk["d"])  # the skull, for the outline
    paint_hair(f, hf, ht, d)
    if d == "up": return
    ey = tones(lk.get("eyes", "#3b6fc4"))
    if d == "down":
        for ex in (4, 10):
            f.put(ex, 7, ey["d"]); f.put(ex + 1, 7, ey["d"])            # the lash
            f.put(ex, 8, (255, 255, 255)); f.put(ex + 1, 8, ey["b"])     # glint, iris
            f.put(ex, 9, ey["b"]); f.put(ex + 1, 9, ey["l"])             # iris, lighter below
        f.put(3, 10, mix(sk["b"], (232, 120, 120), .45)); f.put(12, 10, mix(sk["b"], (232, 120, 120), .45))  # blush
        f.put(7, 10, mix(sk["s"], (160, 70, 70), .5)) if lk.get("mouth", True) else None
    else:
        ex = 10
        f.put(ex, 7, ey["d"]); f.put(ex + 1, 7, ey["d"]); f.put(ex, 8, (255, 255, 255)); f.put(ex + 1, 8, ey["b"]); f.put(ex, 9, ey["b"]); f.put(ex + 1, 9, ey["l"])
        f.put(9, 10, mix(sk["b"], (232, 120, 120), .45))
        f.put(13, 8, sk["b"], sk["d"])  # nose tip past the cheek


def extras(f, lk, d):
    sk = tones(lk["skinc"]); ht = tones(lk["haircol"])
    for e in lk.get("extras", []):
        if e == "elf" and d != "up":
            pts = [(1, 7), (14, 7), (1, 6), (14, 6)] if d == "down" else [(5, 7), (5, 6), (4, 6)]
            for p in pts: f.put(*p, sk["b"], sk["d"])
        if e == "catears":
            for p in ([(3, 1), (4, 1), (11, 1), (12, 1), (3, 0), (12, 0)] if d != "side" else [(4, 1), (5, 1), (4, 0), (8, 1), (9, 1), (9, 0)]): f.put(*p, ht["b"], ht["d"])
        if e == "horns":
            for p in ([(3, 1), (2, 0), (12, 1), (13, 0)] if d != "side" else [(6, 1), (7, 0)]): f.put(*p, (236, 224, 200), (110, 90, 80))
        if e == "beard" and d != "up":
            bt = ht
            pts = [(x, y) for x in range(4, 12) for y in (10, 11)] + [(6, 12), (7, 12), (8, 12), (9, 12)] if d == "down" else [(x, y) for x in range(8, 13) for y in (10, 11)] + [(10, 12), (11, 12)]
            for p in pts: f.put(*p, bt["s"] if p[1] > 10 else bt["b"], bt["d"])
        if e == "glasses" and d != "up":
            g = (60, 52, 80)
            for x in (range(3, 13) if d == "down" else range(9, 13)): f.put(x, 7, g)
        if e == "eyepatch" and d == "down":
            for p in [(4, 7), (5, 7), (4, 8), (5, 8), (4, 9), (5, 9)]: f.put(*p, (40, 30, 40))
            for x in range(2, 14): f.put(x, 6, (40, 30, 40)) if not f.has(x, 6) else None
        if e == "scarf" and d != "up":
            sc = tones(lk.get("scarfc", "#d9503f"))
            for x in (range(4, 12) if d == "down" else range(5, 11)): f.put(x, 12, sc["b"], sc["d"])
            for y in (13, 14): f.put(11 if d == "down" else 4, y, sc["s"], sc["d"])
        if e == "flower" and d != "up":
            for p, c in (((12, 3), (255, 143, 163)), ((13, 4), (255, 143, 163)), ((12, 4), (255, 210, 94))) if d == "down" else (((6, 3), (255, 143, 163)), ((6, 4), (255, 210, 94))):
                f.put(*p, c)
        if e == "goggles" and d != "up":  # pushed up on the forehead
            for x in (range(3, 13) if d == "down" else range(7, 13)): f.put(x, 4, (122, 90, 60), (70, 50, 40))
            for x in ((4, 5, 10, 11) if d == "down" else (10, 11)): f.put(x, 4, (140, 220, 240), (60, 90, 110))
        if e == "pale":
            pass  # pale skin is a skin colour; listed here so looks.json can say why


def hat(f, lk, d):
    k = lk.get("hat")
    if not k: return
    c = tones(lk.get("hatc", "#3b6fc4")); m = tones("#c8ccd8"); g = tones("#f3d288")
    rows = []
    if k == "hood":
        for (x, y) in HEAD:
            if y <= 5 or x <= 2 or x >= 13 or (d == "side" and x <= 6) or d == "up": f.put(x, y, c["s"] if x >= 11 or y >= 9 else c["b"], c["d"])
        for x in range(4, 12): f.put(x, 3, c["l"], c["d"]) if d != "up" else None
        if d != "up":
            for y in range(6, 12): f.put(2, y, c["s"], c["d"]); f.put(13, y, c["s"], c["d"])
    elif k == "helmet":
        for (x, y) in HEAD:
            if y <= 6 or (d == "up" and y <= 10) or ((x <= 3 or x >= 12) and y <= 9): f.put(x, y, m["l"] if y <= 3 else m["b"] if x < 11 else m["s"], m["d"])
        if d != "up":
            for x in (range(3, 13) if d == "down" else range(7, 13)): f.put(x, 6, m["s"], m["d"])
        if lk.get("plume"):
            pc = tones(lk["plume"])
            for p in [(7, 0), (8, 0), (8, 1), (9, 1), (7, 1)]: f.put(*p, pc["b"], pc["d"])
    elif k == "witch":
        for y in range(0, 5):
            hw = 1 + y
            for x in range(8 - hw, 8 + hw): f.put(x + (1 if y < 2 else 0), y, c["b"] if x < 8 else c["s"], c["d"])
        for x in range(1, 15): f.put(x, 5, c["l"] if x < 8 else c["b"], c["d"])
        for x in range(5, 11): f.put(x, 4, g["b"], g["d"])  # the band
    elif k == "crown":
        for x in range(5, 11): f.put(x, 2, g["b"] if x % 2 else g["l"], g["d"])
        for x in (5, 7, 8, 10): f.put(x, 1, g["l"], g["d"])
        f.put(7, 2, (217, 80, 63)); f.put(8, 2, (217, 80, 63))
    elif k == "tricorn":
        for x in range(1, 15): f.put(x, 4, c["b"] if 2 < x < 13 else c["s"], c["d"])
        for x in range(3, 13): f.put(x, 3, c["s"], c["d"]); f.put(x, 2, c["b"], c["d"])
        for x in range(5, 11): f.put(x, 1, c["b"], c["d"])
        if lk.get("goggles") and d != "up":
            for x in (range(4, 12) if d == "down" else range(8, 13)): f.put(x, 4, (122, 90, 60))
            for x in ((5, 6, 9, 10) if d == "down" else (10, 11)): f.put(x, 4, (140, 220, 240))
    elif k == "tophat":
        for y in range(0, 4):
            for x in range(5, 11): f.put(x, y, c["l"] if x == 5 else c["b"], c["d"])
        for x in range(5, 11): f.put(x, 3, (217, 80, 63), c["d"])
        for x in range(3, 13): f.put(x, 4, c["s"], c["d"])
    elif k == "bandana":
        for (x, y) in HEAD:
            if 3 <= y <= 4 or (d == "up" and y <= 4): f.put(x, y, c["b"] if y == 3 else c["s"], c["d"])
        if d != "down": f.put(2 if d != "up" else 7, 5, c["s"], c["d"]); f.put(1 if d != "up" else 7, 6, c["s"], c["d"])
    elif k == "beret":
        for x in range(2, 13): f.put(x, 2, c["b"], c["d"])
        for x in range(3, 12): f.put(x, 1, c["l"], c["d"])
        f.put(3, 3, c["s"], c["d"]); f.put(12, 3, c["s"], c["d"])
    elif k == "headband":
        for x in range(2, 14): f.put(x, 4, c["b"], c["d"]) if (x, 4) in HEAD else None
        if d == "up": f.put(7, 5, c["s"], c["d"]); f.put(8, 6, c["s"], c["d"])
    elif k == "ribbon":
        for p in ([(10, 1), (11, 1), (13, 1), (14, 1), (12, 2), (11, 2), (13, 2)] if d != "side" else [(4, 1), (5, 1), (3, 1), (4, 2)]): f.put(*p, c["b"], c["d"])


# ---------- one character ----------
def frame(lk, d, step):
    f = Frame()
    side = d in ("left", "right")
    dd = "side" if side else d
    if dd == "up":  # from behind: the cape and hair are in front of everything
        body(f, lk, dd, step); head(f, lk, dd); extras(f, lk, dd); hat(f, lk, dd); cape(f, lk, dd)
    else:
        cape(f, lk, dd); body(f, lk, dd, step); head(f, lk, dd); extras(f, lk, dd); hat(f, lk, dd)
    im = f.image()
    if d == "left": im = im.transpose(Image.FLIP_LEFT_RIGHT)
    return im


def character(lk):
    lk = dict(lk)
    lk["skinc"] = SKIN.get(lk.get("skin", "light"), lk.get("skin", "light"))
    if lk.get("hat") in ("hood", "helmet", "witch", "tricorn", "tophat", "beret") and lk.get("hair") in ("spiky", "bun"):
        lk["hair"] = "short"  # a full hat tucks spikes and buns away
    cell = Image.new("RGBA", (48, 80), (0, 0, 0, 0))
    for r, d in enumerate(("down", "left", "right", "up")):
        for i, st in enumerate((-1, 0, 1)):
            cell.alpha_composite(frame(lk, d, st), (i * 16, r * 20))
    return cell


def main():
    src = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "looks.json")
    out = sys.argv[2] if len(sys.argv) > 2 else HERE
    data = json.load(open(src))
    looks = list(data["characters"])
    # the hero in each class's outfit: the base look with the class's fields on top
    for cid, cl in data.get("classes", {}).items():
        lk = dict(data["characters"][0]); lk.pop("hat", None); lk.pop("extras", None); lk.pop("cape", None)
        lk.update(cl); lk["id"] = "hero-" + cid; looks.append(lk)
    rows = (len(looks) + 7) // 8
    sheet = Image.new("RGBA", (384, rows * 80), (0, 0, 0, 0))
    for k, lk in enumerate(looks): sheet.alpha_composite(character(lk), ((k % 8) * 48, (k // 8) * 80))
    sheet.save(os.path.join(out, "chars.png"))
    # preview: each character's down, left, right, up standing frames, 4x, on Driftward's grass, with its id
    S, cw, ch = 4, 80, 36
    pv = Image.new("RGBA", (8 * cw * S // 2 + 8, rows * ch * S // 2 + 8), (127, 189, 80, 255))
    dr = ImageDraw.Draw(pv)
    for k, lk in enumerate(looks):
        ox, oy = (k % 8) * cw * S // 2 + 6, (k // 8) * ch * S // 2 + 6
        for r in range(4):
            fr = sheet.crop(((k % 8) * 48 + 16, (k // 8) * 80 + r * 20, (k % 8) * 48 + 32, (k // 8) * 80 + r * 20 + 20)).resize((16 * 2, 20 * 2), Image.NEAREST)
            pv.alpha_composite(fr, (ox + r * 36, oy))
        dr.text((ox, oy + 44), lk["id"], fill=(30, 40, 20))
    pv.save(os.path.join(out, "preview.png"))
    print(len(looks), "characters ->", os.path.join(out, "chars.png"))


if __name__ == "__main__":
    main()
