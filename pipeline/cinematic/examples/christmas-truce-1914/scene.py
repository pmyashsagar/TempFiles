"""THIS PHOTO SHOULD NOT EXIST: what soldiers wrote home in 1914. About 81 s, vertical 9:16.

One wall, laid out as a cross around a period map of the Western Front (K = 60000):
  top     the hook photo (IWM Q 50719) and the date
  left    Fred Davies's letter (a recreation), tied to Lampeter in Wales
  right   a British front-line photo from 20 December 1914, tied to Armentieres, and the 50 YARDS counter
  below   Christmas Eve (illustration), Christmas Day (IWM Q 50721), football
  bottom  the Illustrated London News front page of 9 January 1915, then the end card
A 1080 px wide frame sees 3840 / zoom world px across.
"""
import math

import skia

from extras import BrandCard

from engine import (HILITE, MUSTARD, RUST, WHITE, BigText, Counter, Film, GeoMap, Item, PaperDoc, PenMark, Print,
                    Route, StringLine, XMarker, draw_text, ease_in_out, paint, partial_path, ramp)

K = 60000
CREAMY = (240, 234, 220)
DARK = (30, 26, 22)
LBL = dict(size=2.4, label_size=150)

TOP_Y = -8300                    # hook photo
LET = (-3500, -5700)             # the letter
RIGHT = (6100, -1300)            # December 1914 front-line photo
EVE_Y, DAY_Y, FB_Y, END_Y = 6900, 11900, 15500, 19300


class FrontLine(Item):
    """The Western Front drawn on the map, north to south, with a soft red glow."""
    z = 27

    def __init__(self, pts, t_in, dur=2.2, t_out=None):
        super().__init__(t_in, t_out)
        self.p = skia.Path(); self.p.moveTo(*pts[0])
        for i in range(1, len(pts) - 1):
            mx, my = (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2
            self.p.quadTo(pts[i][0], pts[i][1], mx, my)
        self.p.lineTo(*pts[-1])
        self.dur, self.box = dur, self.p.getBounds().makeOutset(600, 600)

    def bounds(self, res):
        return self.box

    def cues(self):
        return [("pencil", self.t_in, 0.6, {"dur": self.dur})]

    def draw(self, c, res, t):
        u = ease_in_out(ramp(t, self.t_in, self.dur)); a = self.fade(t)
        if u <= 0 or a <= 0:
            return
        seg = partial_path(self.p, u)
        c.drawPath(seg, paint((200, 30, 20), 0.45 * a, stroke=110, blur=40))
        c.drawPath(seg, paint((168, 26, 22), 0.95 * a, stroke=46))
        c.drawPath(seg, paint((250, 236, 220), 0.7 * a, stroke=8))


class Glow(Item):
    """Warm lantern lights, one by one, flickering."""
    z = 40

    def __init__(self, pts, t0, gap=0.2, t_out=None, r=150):
        super().__init__(t0, t_out)
        self.pts, self.gap, self.r = pts, gap, r
        xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
        self.box = skia.Rect.MakeLTRB(min(xs) - 600, min(ys) - 600, max(xs) + 600, max(ys) + 600)

    def bounds(self, res):
        return self.box

    def cues(self):
        return [("pop", self.t_in + i * self.gap, 0.2, {}) for i in range(len(self.pts))]

    def draw(self, c, res, t):
        for i, (x, y) in enumerate(self.pts):
            a = ramp(t, self.t_in + i * self.gap, 0.3) * self.fade(t)
            if a <= 0:
                continue
            fl = 0.85 + 0.15 * math.sin(t * 8 + i * 2.3)
            c.drawCircle(x, y, self.r * 2.2, paint((255, 190, 80), 0.4 * a * fl, blur=self.r))
            c.drawCircle(x, y, self.r * 0.32, paint((255, 232, 160), a))


class Tag(Item):
    """Small condensed caption in world space."""
    z = 60

    def __init__(self, text, x, y, size, t_in, rgb=CREAMY, t_out=None, alpha=0.85):
        super().__init__(t_in, t_out)
        self.text, self.x, self.y, self.size, self.rgb, self.alpha = text, x, y, size, rgb, alpha

    def bounds(self, res):
        r = len(self.text) * self.size
        return skia.Rect.MakeLTRB(self.x - r, self.y - self.size * 2, self.x + r, self.y + self.size)

    def draw(self, c, res, t):
        a = ramp(t, self.t_in, 0.5) * self.fade(t) * self.alpha
        if a > 0:
            draw_text(c, res, self.text, self.x, self.y, self.size, "cond", self.rgb, a, 0.14, "center")


def build_film(doc):
    L, E, W = doc.L, doc.E, doc.W
    res = doc.res()
    film = Film(doc.duration, fps=30, look="wall")
    cue, shot = film.cue, film.shot

    m = film.add(GeoMap(doc.map("front"), K, look="period"))
    lam, arm = m.place("Lampeter"), m.place("Armentieres")
    front = [m.place(f"F{i:02d}") for i in range(1, 19)]

    # ============================================================ HOOK (1-3)
    p01 = film.add(Print("P01", 0, TOP_Y, 3600, rot=-1.0, t_in=0.25, label="PHOTO: IWM Q 50719", label_t=W(2, "No Man")))
    film.add(BigText("CHRISTMAS 1914", 0, TOP_Y - 1500, 520, W(2, "Christmas") - 0.05, bar=HILITE, bar_h=0.92, rgb=DARK, shadow=False, hit=0.4))
    film.add(PenMark("arrow", -900, TOP_Y - 250, 700, 80, t_in=W(2, "British") - 0.1, dur=0.35, width=26, seed=2, rgb=HILITE, rot=30, t_out=L(3)))
    film.add(Tag("BRITISH", -1500, TOP_Y - 550, 150, W(2, "British"), rgb=HILITE, t_out=L(3)))
    film.add(PenMark("arrow", 900, TOP_Y - 250, 700, 80, t_in=W(2, "German") - 0.1, dur=0.35, width=26, seed=3, rgb=HILITE, rot=150, t_out=L(3)))
    film.add(Tag("GERMAN", 1500, TOP_Y - 550, 150, W(2, "German"), rgb=HILITE, t_out=L(3)))

    letter = film.add(PaperDoc(*LET, 2600, 3400, rot=-2.0, t_in=W(3, "letters") - 0.15, rows=13, sentence_row=4, sentence_size=160,
                               header=(("PTE. F. J. DAVIES", 130, "serif"), ("2ND BN ROYAL WELSH FUSILIERS", 70, "mono")),
                               sentence="... cigs, jam and corn beef ... a good chat with the Germans on Xmas day ..."))
    film.add(Tag("RECREATION  ·  QUOTED WORDS FROM FRED'S LETTERS", LET[0], LET[1] + 1950, 100, W(3, "letters") + 0.4))

    shot(0.0, 0, TOP_Y + 150, 1.25, -1.2, radius=1900, strength=0.65)        # tight on the faces
    shot(E(1) + 0.3, 0, TOP_Y + 50, 1.12, -0.6, radius=2000, strength=0.6)
    shot(W(2, "No Man") + 0.2, 0, TOP_Y - 300, 0.92, 0.0, radius=2400, strength=0.5)
    shot(W(2, "Christmas") + 0.3, 0, TOP_Y - 700, 0.88, 0.3, radius=2600, strength=0.5)
    shot(E(2), 0, TOP_Y - 650, 0.86, 0.4, radius=2600, strength=0.5)
    shot(W(3, "letters") + 0.3, LET[0], LET[1] - 200, 0.95, -1.0, radius=2200, strength=0.55)
    shot(E(3) + 0.4, LET[0], LET[1] - 150, 1.0, -1.3, radius=2100, strength=0.55)

    # ============================================================ THE FRONT (4-6)
    film.add(BigText("THE WESTERN FRONT", 0, -4300, 430, W(4, "December") - 0.1, rgb=WHITE, hit=0.35, t_out=L(12)))
    film.add(FrontLine(front, W(4, "trenches") - 0.1, dur=2.4))
    film.add(Tag("NORTH SEA", -300, -2800, 190, W(4, "North") - 0.1, rgb=(70, 66, 58), alpha=0.95))
    film.add(Tag("SWITZERLAND", 3300, 3000, 190, W(4, "Switzerland") - 0.15, rgb=(70, 66, 58), alpha=0.95))
    film.add(XMarker(*arm, "ARMENTIÈRES", t_in=W(5, "Armenti") - 0.1, side="left", **LBL))
    p04 = film.add(Print("P04", *RIGHT, 2100, rot=1.8, t_in=W(5, "Fusiliers") - 0.15, label="BRITISH FRONT LINE, 20 DEC 1914", label_t=W(5, "dug")))
    film.add(StringLine(arm, (RIGHT[0] - 1000, RIGHT[1] - 1500), t_in=W(5, "Fusiliers"), dur=0.7, sag=0.04, width=18))
    film.add(Counter(RIGHT[0], RIGHT[1] + 2900, 900, 50, W(6, "fifty") - 0.12, dur=0.9, caption="YARDS APART"))

    shot(L(4) + 0.3, 0, -2600, 0.72, 0.0, radius=3200, strength=0.4)
    shot(W(4, "trenches") + 0.3, 1600, -300, 0.62, 0.0, radius=4200, strength=0.3)   # the whole front
    shot(W(4, "Switzerland") + 0.2, 2100, 600, 0.6, 0.3, radius=4400, strength=0.3)
    shot(W(5, "Armenti") + 0.1, 1300, -800, 0.85, 0.0, radius=2600, strength=0.45)
    shot(W(5, "Fusiliers") + 0.4, 4800, -1200, 0.62, 0.5, radius=3400, strength=0.4)
    shot(E(5) + 0.1, RIGHT[0] - 100, RIGHT[1], 0.9, 0.8, radius=2300, strength=0.55)
    shot(W(6, "fifty") + 0.2, RIGHT[0], RIGHT[1] + 1600, 0.78, 0.2, radius=2800, strength=0.5)
    shot(E(6) + 0.2, RIGHT[0], RIGHT[1] + 1800, 0.8, 0.0, radius=2700, strength=0.5)

    # ============================================================ CHRISTMAS EVE (7-8)
    cue("riser", L(7) - 1.0, 0.4, dur=1.0)
    film.add(BigText("CHRISTMAS EVE", 0, EVE_Y - 1900, 520, W(7, "Christmas") - 0.05, rgb=WHITE, hit=0.35, t_out=L(12)))
    p06 = film.add(Print("P06", 0, EVE_Y, 2700, rot=1.2, t_in=L(7) + 0.5, label="ILLUSTRATED LONDON NEWS, 9 JAN 1915", label_t=W(15, "local") ))
    film.add(StringLine((RIGHT[0], RIGHT[1] + 3400), (1100, EVE_Y - 1560), t_in=L(7) - 0.2, dur=0.8, sag=0.05, width=18))
    film.add(BigText("CAROLS", 0, EVE_Y + 2250, 460, W(8, "Carols") - 0.05, rgb=CREAMY, grunge=False, t_out=L(9)))
    lx, ly = doc.on(p06, 0.375, 0.20)
    film.add(Glow([(lx, ly)], W(8, "lanterns") - 0.1, r=230))
    film.add(PenMark("ellipse", lx, ly + 40, 700, 820, t_in=W(8, "fir") - 0.2, dur=0.5, width=24, seed=19, rgb=HILITE, t_out=L(9)))

    shot(L(7) + 0.4, 2200, 3300, 0.42, 0.0, radius=6000, strength=0.25)          # whip down off the map
    shot(W(7, "singing") + 0.2, 0, EVE_Y - 500, 0.8, -0.3, radius=2600, strength=0.5)
    shot(W(8, "Carols") + 0.3, 0, EVE_Y + 300, 0.82, 0.2, radius=2600, strength=0.5)
    shot(W(8, "lanterns") + 0.2, lx, ly + 300, 1.15, 0.5, radius=1800, strength=0.6)
    shot(E(8) + 0.2, lx, ly + 330, 1.22, 0.6, radius=1700, strength=0.6)

    # ============================================================ CHRISTMAS DAY (9-11)
    film.add(BigText("CHRISTMAS DAY", 0, DAY_Y - 1500, 480, W(9, "Christmas") - 0.05, rgb=DARK, bar=HILITE, bar_h=0.92, shadow=False, hit=0.35, t_out=L(12)))
    p05 = film.add(Print("P05", 0, DAY_Y, 3600, rot=-1.2, t_in=W(9, "climbed") - 0.25, label="ILLUSTRATION: A. C. MICHAEL", label_t=W(9, "hands")))
    film.add(PenMark("ellipse", 0, TOP_Y, 4300, 2900, t_in=W(10, "seen") - 0.3, dur=0.7, width=30, seed=9, rot=-2))
    p02 = film.add(Print("P02", 0, FB_Y, 3400, rot=1.4, t_in=W(11, "places") - 0.2, label="IWM Q 50721  ·  25 DEC 1914", label_t=W(11, "football"), t_out=W(18, "exactly") - 0.3))
    film.add(BigText("FOOTBALL", 0, FB_Y - 1350, 560, W(11, "football") - 0.08, rgb=WHITE, hit=0.45, t_out=E(11) + 0.3))

    shot(L(9) + 0.4, 0, DAY_Y - 900, 0.8, -0.4, radius=2800, strength=0.5)
    shot(W(9, "climbed") + 0.2, 0, DAY_Y - 100, 0.98, -0.6, radius=2300, strength=0.55)
    shot(E(9), 300, DAY_Y - 50, 1.05, -0.8, radius=2200, strength=0.55)
    shot(W(10, "Some") + 0.6, 0, 1500, 0.15, 0.0, radius=20000, strength=0.1)    # whip up the whole wall
    shot(W(10, "seen") + 0.1, 0, TOP_Y - 100, 0.86, -0.5, radius=2600, strength=0.5)
    shot(E(10) + 0.2, 0, TOP_Y - 50, 0.9, -0.7, radius=2500, strength=0.5)
    shot(W(11, "football") - 0.3, 0, FB_Y - 600, 0.85, 0.0, radius=2600, strength=0.5)
    shot(W(11, "buried"), 0, FB_Y, 1.0, 0.3, radius=2200, strength=0.75)
    shot(E(11) + 0.6, 0, FB_Y + 40, 1.04, 0.4, radius=2200, strength=0.75)

    # ============================================================ FRED (12-14)
    cue("whoosh", L(12) - 0.2, 0.5)
    film.add(Route(arm, lam, t_in=W(12, "mother") - 0.2, dur=1.4, bend=0.22, width=50))
    film.add(XMarker(*lam, "LAMPETER", t_in=W(12, "Lampeter") - 0.1, side="right", **LBL))
    film.add(StringLine(lam, (LET[0], LET[1] + 1700), t_in=W(12, "Wales"), dur=0.6, sag=0.04, width=18, persist=True))
    beef = letter.phrase_spans(res, "cigs, jam and corn beef")
    chat = letter.phrase_spans(res, "a good chat with the Germans")
    for k, ((hx, hy), hw) in enumerate(beef):
        film.add(PenMark("highlight", hx, hy - 40, hw + 50, 0, t_in=W(13, "cigs") - 0.3 + 0.3 * k, dur=0.5, width=150, rot=-2.0, seed=31 + k))
    for k, ((hx, hy), hw) in enumerate(chat):
        film.add(PenMark("highlight", hx, hy - 40, hw + 50, 0, t_in=W(13, "good chat") - 0.3 + 0.3 * k, dur=0.5, width=150, rot=-2.0, seed=41 + k))
    film.add(PenMark("ellipse", lam[0], lam[1], 900, 600, t_in=W(14, "home") - 0.25, dur=0.5, width=24, seed=51, rgb=HILITE))
    film.add(Tag("HOME", lam[0] + 200, lam[1] + 560, 210, W(14, "home"), rgb=DARK, alpha=0.95))

    shot(L(12) + 0.5, -1300, -1500, 0.55, 0.0, radius=4600, strength=0.3)        # the route across the Channel
    shot(W(12, "Lampeter") + 0.2, -2300, -2200, 0.62, -0.3, radius=3600, strength=0.35)
    shot(E(12) + 0.1, LET[0], LET[1] + 200, 0.9, -0.8, radius=2300, strength=0.55)
    hx0, hy0 = beef[0][0]
    shot(W(13, "cigs") + 0.1, LET[0], hy0 + 150, 1.18, -1.2, radius=1800, strength=0.6)
    shot(E(13), LET[0], hy0 + 300, 1.2, -1.5, radius=1800, strength=0.6)
    shot(L(14) + 0.5, lam[0] + 1100, lam[1] - 100, 0.85, -0.4, radius=2300, strength=0.5)
    shot(E(14) + 0.5, lam[0] + 1100, lam[1], 0.9, -0.2, radius=2200, strength=0.5)

    # ============================================================ THE PAPERS (15-16)
    cue("whoosh", L(15) - 0.2, 0.5)
    film.add(BigText("JANUARY 1915", 0, EVE_Y + 2350, 460, L(15) + 0.2, rgb=WHITE, hit=0.3))
    film.add(Tag("LETTERS NOT YET CENSORED", 0, EVE_Y + 2900, 210, W(15, "censored") - 0.1, rgb=HILITE, alpha=0.95))
    film.add(PenMark("ellipse", 0, EVE_Y, 3400, 3900, t_in=W(16, "front") - 0.15, dur=0.6, width=30, seed=61, rot=2))

    shot(L(15) + 0.5, 0, EVE_Y + 1700, 0.78, 0.0, radius=2800, strength=0.45)
    shot(W(15, "papers") + 0.2, 0, EVE_Y + 600, 0.62, 0.4, radius=3400, strength=0.45)
    shot(W(16, "front") + 0.1, 0, EVE_Y - 300, 0.68, 0.6, radius=3200, strength=0.45)
    shot(E(16) + 0.2, 0, EVE_Y - 250, 0.7, 0.4, radius=3200, strength=0.45)

    # ============================================================ CLOSE (17-18)
    cue("whoosh", L(17) - 0.2, 0.45)
    film.add(PenMark("underline", LET[0], LET[1] - 900, 1500, 40, t_in=W(17, "letters") - 0.1, dur=0.5, width=28, seed=71, rot=-2.0))
    shot(L(17) + 0.6, LET[0], LET[1] - 200, 0.9, -1.0, radius=2300, strength=0.55)
    shot(E(17), LET[0], LET[1] - 150, 0.95, -1.2, radius=2200, strength=0.55)
    shot(W(18, "keeps"), 1200, 4500, 0.13, 0.0, radius=26000, strength=0.08)     # the whole wall
    film.add(BrandCard(0, END_Y, W(18, "exactly") - 0.2, cta="Write one tonight."))
    shot(W(18, "exactly") + 0.3, 0, END_Y + 250, 1.18, 0.0, radius=2600, strength=0.6)
    shot(film.duration, 0, END_Y + 250, 1.24, -0.3, radius=2600, strength=0.6)

    film.fade_in, film.fade_out = 0.4, 1.4
    return film
