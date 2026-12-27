"""Character sprites in the Wake Me There look, drawn from code (no outside art).

    python3 notes/char_sprites/gen.py [looks.json] [out_dir]

Writes chars.png (the sheet) and preview.png (every character, 4x, on grass) to out_dir (default: next to this file).

The build (version 2, 27 Dec 2026: the owner said version 1 did not look like Wake Me There's characters). Measured from
Wake Me There's heroes and recruits and redrawn here with shapes of our own:
  * 16 x 20 frames. The HEAD IS MOST OF THE SPRITE: a hair mass from row 2 to row 11, almost the full width, puffing
    out to the frame's edges at the cheeks (rows 9-10). The face is a small window low in it, rows 8-12, columns 4-11.
  * Eyes 3 x 3, low in the face (rows 8-10): a dark top, then dark / pale / dark, then a white glint beside the iris.
    A blush on row 12 under each eye. No mouth.
  * Hair has no outline outside it: its own darkest tone is its edge. Inside: base, darker strands running down,
    light dashes across the crown (the sheen).
  * A short, wide body, rows 13-16: collar, chest, arms held out with the hands at the sides (columns 2-3 and 12-13).
    Short legs on row 17, two shoes on row 18. Everything that is not hair gets a black outline outside it.
  * Strong hue-shifted ramps: shadows lean blue or purple, lights lean yellow.
  * 3 walk frames (step, stand, step): a step bobs the whole body down a pixel, lifts one foot and raises the other hand.
    4 directions: down, left, right (left mirrored), up (all hair and back).

Sheet layout: each character is a 48 x 80 cell, three 16-px frames across, four 20-px rows (down, left, right, up),
eight characters to a sheet row: the layout of Wake Me There's art/srw.png, so the same drawing code works.
looks.json lists the characters; README.md explains every field."""
import colorsys, json, os, sys
from PIL import Image, ImageDraw

FW, FH = 16, 20
HERE = os.path.dirname(os.path.abspath(__file__))
BLACK = (14, 10, 20)


# ---------- colour ramps ----------
def hexrgb(h):
    h = h.lstrip("#"); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def hsv(c): return colorsys.rgb_to_hsv(*[v / 255 for v in c])


def rgb(h, s, v): return tuple(round(c * 255) for c in colorsys.hsv_to_rgb(h % 1, min(1, max(0, s)), min(1, max(0, v))))


def toward(h, target, t):
    d = ((target - h + .5) % 1) - .5; return h + d * t


def ramp(base):
    """hi, light, base, shade, dark. Lights lean toward yellow (hue .14), shadows toward blue-purple (.70)."""
    h, s, v = hsv(hexrgb(base) if isinstance(base, str) else base)
    grey = s < .12
    hi = rgb(h if grey else toward(h, .14, .30), s * (.55 if grey else .75), v + .22)
    li = rgb(h if grey else toward(h, .14, .15), s * .9, v + .11)
    sh = rgb(h if grey else toward(h, .70, .18), min(1, s + .12), v - .17)
    dk = rgb(h if grey else toward(h, .72, .12), min(1, s + .1), v - .42)  # the hair edge: dark, only a little cooler
    return {"H": hi, "L": li, "B": rgb(h, s, v), "S": sh, "D": dk}


SKIN = {"fair": "#f6d2b0", "light": "#f4c79e", "tan": "#dfa274", "brown": "#b9774f", "deep": "#8a5236", "pale": "#ece4ea",
        "green": "#a6d08a", "blue": "#a4c6ea"}


class Frame:
    def __init__(self):
        self.c = {}        # (x, y) -> colour
        self.hair = set()  # pixels that are hair (no black outline round them)

    def put(self, x, y, col, hair=False):
        if 0 <= x < FW and 0 <= y < FH:
            self.c[(x, y)] = col
            if hair: self.hair.add((x, y))
            else: self.hair.discard((x, y))

    def image(self, dy=0):
        im = Image.new("RGBA", (FW, FH), (0, 0, 0, 0))
        out = set()
        for (x, y) in self.c:
            if (x, y) in self.hair: continue
            for q in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                if q not in self.c and 0 <= q[0] < FW and 0 <= q[1] < FH: out.add(q)
        for (x, y) in out: im.putpixel((x, y), BLACK + (255,))
        for (x, y), col in self.c.items(): im.putpixel((x, y), col + (255,))
        if dy:
            sh = Image.new("RGBA", (FW, FH), (0, 0, 0, 0)); sh.alpha_composite(im.crop((0, 0, FW, FH - dy)), (0, dy)); im = sh
        return im


def ell(cx, cy, rx, ry):
    return {(x, y) for x in range(FW) for y in range(FH) if ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 <= 1}


# ---------- hair ----------
def hair_shape(lk, d):
    st = lk.get("hair", "short")
    if d == "side":
        m = ell(7.4, 6.9, 6.6, 5.1)
        m |= {(x, y) for x in range(0, 7) for y in range(8, 12)}  # the back of the head puffs out behind
    else:
        m = ell(8, 6.9, 7.1, 5.1) | {(x, y) for x in (0, 15) for y in (9, 10)} | {(x, 11) for x in (1, 2, 13, 14)}
    if st == "spiky":
        m |= {(4, 1), (7, 1), (8, 0), (11, 1), (1, 4), (14, 4)} if d != "side" else {(3, 1), (6, 1), (9, 1), (0, 4)}
    if st == "bun": m |= {(x, y) for x in range(6, 10) for y in (0, 1)} if d != "side" else {(x, y) for x in range(2, 5) for y in (1, 2)}
    long_to = {"long": 16, "medium": 13, "bob": 12}.get(st)
    if long_to:
        if d == "down": m |= {(x, y) for x in (0, 1, 14, 15) for y in range(11, long_to + 1) if not (y > 14 and x in (1, 14))}
        if d == "side": m |= {(x, y) for x in range(1, 5) for y in range(12, long_to + 1)}
        if d == "up": m |= {(x, y) for x in range(2, 14) for y in range(11, long_to + 1) if not (y > 14 and x in (2, 13))}
    if st == "twin":
        tails = {(x, y) for x in (0, 1) for y in range(10, 16)} | {(x, y) for x in (14, 15) for y in range(10, 16)}
        m |= tails if d != "side" else {(x, y) for x in (1, 2) for y in range(10, 16)}
    if st == "pony":
        if d == "up": m |= {(x, y) for x in (7, 8) for y in range(11, 16)} | {(6, 12), (9, 12)}
        if d == "side": m |= {(x, y) for x in (0, 1) for y in range(5, 12)}
    if st == "bald": m = {p for p in m if p[1] >= 8 and (p[0] <= 3 or p[0] >= 12)} if d != "up" else {p for p in m if p[1] >= 8}
    return m


def face_window(lk, d):
    """Skin pixels of the face; the fringe (hair over the brow) keeps some of row 8."""
    fr = lk.get("fringe", "straight")
    if d == "down":
        f = {(x, y) for x in range(4, 12) for y in range(8, 12)} | {(x, 12) for x in range(5, 11)}
        cut = {"straight": set(), "spiky": {(4, 8), (11, 8), (7, 8)}, "part": {(4, 8), (5, 8), (11, 8)},
               "swept": {(4, 8), (5, 8), (6, 8), (4, 9)}, "open": set()}[fr]
        if fr == "open": f |= {(x, 7) for x in range(5, 11)}
    else:
        f = {(x, y) for x in range(7, 12) for y in range(8, 12)} | {(x, 12) for x in range(7, 11)} | {(12, 10)}
        cut = {(11, 8)} if fr in ("spiky", "straight") else set()
        if fr == "open": f |= {(x, 7) for x in range(8, 12)}
    return f - cut


def paint_hair(fr, m, lk, d):
    r = ramp(lk["haircol"])
    for (x, y) in m:
        edge = any(q not in m for q in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1))) or y == 0
        c = r["B"]
        if (x * 2 + y // 2) % 5 == 0 and 4 <= y <= 11: c = r["S"]                    # strands running down
        if y >= 10 and d != "up": c = r["S"]
        if d == "up" and y >= 9: c = r["S"] if (x + y) % 4 else r["B"]
        sheen = (5 <= y <= 6 and 3 <= x <= 11 and (x + (y == 6)) % 2 == 0) if d == "down" else \
                (5 <= y <= 6 and 2 <= x <= 8 and (x + (y == 6)) % 2 == 0) if d == "side" else (5 <= y <= 6 and 4 <= x <= 11 and (x + y) % 3 == 0)
        if sheen: c = r["L"] if y == 6 else r["H"]
        if edge: c = r["D"]
        fr.put(x, y, c, hair=True)


# ---------- body ----------
def body(fr, lk, d, step):
    sk = ramp(lk["skinc"]); cl = ramp(lk["cloth"]); tr = ramp(lk.get("trim", lk["cloth"])); sl = ramp(lk.get("sleeve", lk["cloth"]))
    pt = ramp(lk.get("pants", "#4a3f5c")); bt = ramp(lk.get("boots", "#5a3a2e"))
    kind = lk.get("outfit", "tunic"); long = kind in ("robe", "dress")
    belt = lk.get("belt", kind not in ("dress", "suit", "robe"))
    if d in ("down", "up"):
        for x in range(3, 13):  # the collar row
            fr.put(x, 13, tr["B"] if d == "down" and 6 <= x <= 9 else cl["S"] if x in (3, 12) else cl["B"])
        if d == "down" and lk.get("collar"):
            for x in range(5, 11): fr.put(x, 13, ramp(lk["collar"])["L"])
        for y in (14, 15, 16):
            for x in range(4, 12):
                c = cl["B"]
                if x == 11 or y == 16: c = cl["S"]
                if x == 4 and y == 14: c = cl["L"]
                if kind == "armor" and (x + y) % 3 == 0: c = cl["L"]
                if kind in ("coat", "vest", "suit") and d == "down" and x in (7, 8): c = tr["B"] if kind != "suit" or y > 14 else (245, 240, 230)
                if kind == "rags" and (x * 3 + y) % 5 == 0: c = cl["S"]
                fr.put(x, y, c)
        # arms out, hands at the sides; the hand on the stepping side rises
        for side, hx in ((-1, 2), (1, 12)):
            up = 1 if step == side else 0
            for x in (hx, hx + 1):
                fr.put(x, 14 - up, sl["B"] if x in (3, 12) else sl["S"])
                fr.put(x, 15 - up, sk["B"] if d == "down" else sk["S"]); fr.put(x, 16 - up, sk["S"])
            if up:
                for x in (hx, hx + 1): fr.c.pop((x, 16), None)
        if kind == "armor":
            for x in (2, 3, 12, 13): fr.put(x, 13, cl["L"])
        if belt:
            bc = ramp(lk.get("beltc", "#6b4a2e"))
            for x in range(4, 12): fr.put(x, 16, (255, 214, 92) if x == 8 and d == "down" else bc["B"])
        # legs and shoes; a robe or dress hangs down to the shoes
        for lx, side in ((4, -1), (9, 1)):
            lift = step == side
            for x in range(lx, lx + 3):
                if long: fr.put(x, 17, cl["S"] if kind == "robe" else (cl["L"] if x % 2 else cl["B"]))
                else: fr.put(x, 17, pt["S"] if x == lx + 2 else pt["B"])
                if not lift: fr.put(x, 18, bt["L"] if x == lx else bt["B"])
        if long:
            for x in (3, 7, 8, 12): fr.put(x, 17, cl["S"])
    else:  # side, facing right
        for y in range(13, 17):
            for x in range(4, 11):
                c = cl["B"] if x < 9 else cl["S"]
                if y == 13: c = cl["L"] if 5 <= x <= 8 else cl["B"]
                if kind == "armor" and (x + y) % 3 == 0: c = cl["L"]
                if kind in ("coat", "vest", "suit") and x == 10: c = tr["B"]
                fr.put(x, y, c)
        if belt:
            bc = ramp(lk.get("beltc", "#6b4a2e"))
            for x in range(4, 11): fr.put(x, 16, bc["B"])
        hx = 6 + step  # the arm swings forward and back
        fr.put(hx, 14, sl["L"]); fr.put(hx + 1, 14, sl["B"]); fr.put(hx, 15, sl["B"]); fr.put(hx + 1, 15, sl["S"]); fr.put(hx + 1, 16, sk["B"])
        legs = [(6, 0)] if step == 0 else [(4, 0), (8, 0)]
        for lx, _ in legs:
            for x in range(lx, lx + 3):
                fr.put(x, 17, cl["S"] if long else pt["B"]); fr.put(x, 18, bt["L"] if x == lx + 2 else bt["B"])
        if long:
            for x in range(4, 11): fr.put(x, 17, cl["S"])


def cape(fr, lk, d):
    if not lk.get("cape"): return
    c = ramp(lk["cape"])
    if d == "up":
        for y in range(12, 18):
            for x in range(3 - (y > 15), 13 + (y > 15)): fr.put(x, y, c["S"] if x >= 10 else c["B"])
    elif d == "down":
        for y in (16, 17): fr.put(1, y, c["S"]); fr.put(14, y, c["S"])
    else:
        for y in range(13, 18): fr.put(3, y, c["B"])
        for y in range(15, 18): fr.put(2, y, c["S"])


# ---------- head ----------
def head(fr, lk, d):
    sk = ramp(lk["skinc"])
    m = hair_shape(lk, d)
    if d == "up":
        paint_hair(fr, m, lk, d); return
    f = face_window(lk, d)
    for (x, y) in f: fr.put(x, y, sk["L"] if y == 11 else sk["B"])
    paint_hair(fr, m - f, lk, d)
    ey = ramp(lk.get("eyes", "#3b9fd4")); pale = (207, 200, 190); white = (255, 255, 255)
    if d == "down":
        for x0, mirror in ((4, False), (9, True)):
            a, b, c = x0, x0 + 1, x0 + 2
            for x in ((b, c) if not mirror else (a, b)): fr.put(x, 8, BLACK)
            fr.put(a, 9, BLACK); fr.put(b, 9, pale); fr.put(c, 9, BLACK)
            if not mirror: fr.put(b, 10, white); fr.put(c, 10, ey["B"])
            else: fr.put(a, 10, ey["B"]); fr.put(b, 10, white)
        fr.put(5, 12, sk["S"]); fr.put(10, 12, sk["S"])
    else:
        for x in (8, 9): fr.put(x, 8, BLACK)
        fr.put(7, 9, BLACK); fr.put(8, 9, pale); fr.put(9, 9, BLACK); fr.put(8, 10, white); fr.put(9, 10, ey["B"])
        fr.put(10, 12, sk["S"])


def extras(fr, lk, d):
    sk = ramp(lk["skinc"]); hr = ramp(lk["haircol"])
    for e in lk.get("extras", []):
        if e == "elf":  # long ears out at the cheeks, over the hair puffs (seen from behind too)
            pts = {"down": [(0, 10), (1, 10), (1, 11), (14, 10), (15, 10), (14, 11)], "side": [(3, 10), (4, 10), (4, 11), (2, 9)],
                   "up": [(0, 10), (1, 10), (14, 10), (15, 10)]}[d]
            for p in pts: fr.put(*p, sk["S"] if p[1] == 11 else sk["B"])
        if e == "catears":
            for p in ([(3, 1), (4, 0), (4, 1), (11, 1), (11, 0), (12, 1)] if d != "side" else [(4, 1), (5, 0), (8, 1), (9, 0)]): fr.put(*p, hr["B"], hair=True)
        if e == "horns":
            for p in ([(3, 2), (2, 1), (12, 2), (13, 1)] if d != "side" else [(6, 1), (7, 0)]): fr.put(*p, (238, 228, 205))
        if e == "beard" and d != "up":
            pts = ([(x, y) for x in range(4, 12) for y in (11, 12)] + [(x, 13) for x in range(6, 10)]) if d == "down" else ([(x, y) for x in range(7, 12) for y in (11, 12)] + [(9, 13), (10, 13)])
            for p in pts: fr.put(*p, hr["S"] if p[1] > 11 else hr["B"])
        if e == "glasses" and d != "up":
            for x in (range(3, 13) if d == "down" else range(7, 12)): fr.put(x, 8, (70, 62, 90))
        if e == "eyepatch" and d == "down":
            for p in [(9, 8), (10, 8), (11, 8), (9, 9), (10, 9), (11, 9), (9, 10), (10, 10), (11, 10)]: fr.put(*p, (30, 22, 30))
        if e == "scarf" and d != "up":
            sc = ramp(lk.get("scarfc", "#d9503f"))
            for x in (range(3, 13) if d == "down" else range(4, 11)): fr.put(x, 13, sc["B"] if x % 3 else sc["L"])
            for y in (14, 15): fr.put(10 if d == "down" else 3, y, sc["S"])
        if e == "flower" and d != "up":
            pts = (((12, 4), (255, 150, 170)), ((13, 5), (255, 150, 170)), ((12, 5), (255, 214, 92))) if d == "down" else (((4, 4), (255, 150, 170)), ((4, 5), (255, 214, 92)))
            for p, c in pts: fr.put(*p, c, hair=True)
        if e == "goggles" and d != "up":
            for x in (range(2, 14) if d == "down" else range(4, 13)): fr.put(x, 5, (110, 80, 56), hair=True)
            for x in ((4, 5, 10, 11) if d == "down" else (10, 11)): fr.put(x, 5, (150, 225, 240), hair=True)


def hat(fr, lk, d):
    k = lk.get("hat")
    if not k: return
    c = ramp(lk.get("hatc", "#3b6fc4")); m = ramp("#b8c0cc"); g = ramp("#f4c24a")
    P = lambda x, y, col: fr.put(x, y, col, hair=True)
    if k == "hood":
        shape = hair_shape({"hair": "short"}, d) | ({(x, y) for x in (1, 2, 13, 14) for y in range(11, 14)} if d == "down" else set())
        face = face_window({"fringe": "open"}, d) if d != "up" else set()
        for (x, y) in shape - face:
            edge = any(q not in shape for q in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)))
            P(x, y, c["D"] if edge else c["S"] if (x >= 11 or y >= 10) else c["L"] if y <= 3 else c["B"])
    elif k == "helmet":
        for (x, y) in hair_shape({"hair": "short"}, d):
            if y <= 7 or (d == "up" and y <= 11) or ((x <= 2 or x >= 13) and y <= 11):
                P(x, y, m["D"] if y == 7 or x in (0, 1, 14, 15) else m["H"] if y <= 3 else m["B"] if x < 10 else m["S"])
        if lk.get("plume"):
            pc = ramp(lk["plume"])
            for x, y in ((7, 0), (8, 0), (8, 1), (7, 1), (9, 1)): P(x, y, pc["B"] if y else pc["L"])
    elif k == "witch":
        for y in range(0, 4):
            for x in range(8 - y - 1, 8 + y + 1): P(x + (1 if y < 2 else 0), y, c["B"] if x < 8 else c["S"])
        for x in range(0, 16): P(x, 4, c["D"] if x in (0, 15) else c["L"] if x < 8 else c["B"])
        for x in range(5, 11): P(x, 3, g["B"])
    elif k == "cap":  # a soft pointed cap, no brim, its tip flopping over to one side
        shape = {p for p in hair_shape({"hair": "short"}, d) if p[1] <= 6}
        rows = {0: (12, 13), 1: (9, 13), 2: (6, 12), 3: (4, 12)} if d != "side" else {0: (1, 2), 1: (1, 5), 2: (3, 9), 3: (2, 11)}
        shape |= {(x, y) for y, (x0, x1) in rows.items() for x in range(x0, x1 + 1)}
        for (x, y) in shape:
            edge = any(q not in shape for q in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)))
            P(x, y, c["D"] if edge else c["L"] if (y <= 3 and x < 9) else c["S"] if x >= 11 else c["B"])
    elif k == "crown":
        for x in range(5, 11): P(x, 2, g["B"] if x % 2 else g["L"])
        for x in (5, 7, 8, 10): P(x, 1, g["H"])
        P(7, 2, (220, 70, 70)); P(8, 2, (220, 70, 70))
    elif k == "tricorn":
        for x in range(0, 16): P(x, 4, c["D"] if x in (0, 15) else c["S"])
        for x in range(2, 14): P(x, 3, c["B"]); P(x, 2, c["B"] if x < 10 else c["S"])
        for x in range(5, 11): P(x, 1, c["L"])
        if lk.get("goggles") and d != "up":
            for x in (range(3, 13) if d == "down" else range(6, 13)): P(x, 5, (110, 80, 56))
            for x in ((5, 6, 9, 10) if d == "down" else (10, 11)): P(x, 5, (150, 225, 240))
    elif k == "tophat":
        for y in range(0, 4):
            for x in range(5, 11): P(x, y, c["L"] if x == 5 else c["B"])
        for x in range(5, 11): P(x, 3, (200, 60, 60))
        for x in range(2, 14): P(x, 4, c["S"])
    elif k == "bandana":
        for (x, y) in hair_shape({"hair": "short"}, d):
            if 3 <= y <= 5: P(x, y, c["L"] if y == 3 else c["B"] if y == 4 else c["S"])
        if d == "side": P(1, 6, c["S"]); P(0, 7, c["S"])
    elif k == "beret":
        for x in range(1, 14): P(x, 2, c["B"])
        for x in range(3, 12): P(x, 1, c["L"])
        P(2, 3, c["S"]); P(13, 3, c["S"])
    elif k == "headband":
        for (x, y) in hair_shape({"hair": "short"}, d):
            if y == 6: P(x, y, c["B"])
        if d == "up": P(7, 7, c["S"]); P(8, 8, c["S"])
    elif k == "ribbon":
        for p in ([(11, 1), (12, 1), (14, 1), (15, 1), (13, 2), (12, 2), (14, 2)] if d != "side" else [(3, 1), (4, 1), (2, 1), (3, 2)]): P(*p, c["B"])


# ---------- one character ----------
def frame(lk, d, step):
    fr = Frame()
    dd = "side" if d in ("left", "right") else d
    if dd == "up":
        body(fr, lk, dd, step); head(fr, lk, dd); extras(fr, lk, dd); hat(fr, lk, dd); cape(fr, lk, dd)
    else:
        cape(fr, lk, dd); body(fr, lk, dd, step); head(fr, lk, dd); extras(fr, lk, dd); hat(fr, lk, dd)
    im = fr.image(dy=1 if step else 0)  # a step bobs the whole body down a pixel
    if d == "left": im = im.transpose(Image.FLIP_LEFT_RIGHT)
    return im


def character(lk):
    lk = dict(lk)
    lk["skinc"] = SKIN.get(lk.get("skin", "light"), lk.get("skin", "light"))
    if lk.get("hat") in ("hood", "helmet", "witch", "cap", "tricorn", "tophat", "beret") and lk.get("hair") in ("spiky", "bun"):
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
    for cid, cl in data.get("classes", {}).items():  # the hero in each class's outfit
        lk = dict(data["characters"][0]); lk.pop("hat", None); lk.pop("extras", None); lk.pop("cape", None)
        lk.update(cl); lk["id"] = "hero-" + cid; looks.append(lk)
    rows = (len(looks) + 7) // 8
    sheet = Image.new("RGBA", (384, rows * 80), (0, 0, 0, 0))
    for k, lk in enumerate(looks): sheet.alpha_composite(character(lk), ((k % 8) * 48, (k // 8) * 80))
    sheet.save(os.path.join(out, "chars.png"))
    # preview: each character's down, left, right, up standing frames at 4x on grass, three to a row, with its name
    S, per = 4, 3
    cw, ch = 4 * 18 * S + 24, 20 * S + 34
    rws = (len(looks) + per - 1) // per
    pv = Image.new("RGBA", (per * cw + 16, rws * ch + 16), (106, 140, 86, 255)); dr = ImageDraw.Draw(pv)
    for k, lk in enumerate(looks):
        ox, oy = (k % per) * cw + 16, (k // per) * ch + 12
        for r in range(4):
            fr_ = sheet.crop(((k % 8) * 48 + 16, (k // 8) * 80 + r * 20, (k % 8) * 48 + 32, (k // 8) * 80 + r * 20 + 20)).resize((16 * S, 20 * S), Image.NEAREST)
            pv.alpha_composite(fr_, (ox + r * 18 * S, oy))
        dr.text((ox + 2 * 18 * S - 3 * len(lk["id"]), oy + 20 * S + 6), lk["id"], fill=(245, 240, 225))
    pv.save(os.path.join(out, "preview.png"))
    print(len(looks), "characters ->", os.path.join(out, "chars.png"))


if __name__ == "__main__":
    main()
