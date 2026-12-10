"""Pipeline additions for history films (pmyashsagar/TempFiles). Import in scene.py next to engine:

    from extras import PolyRoute, Glow, Tag, Figure, Crowd, StepsCard, BrandCard, HookCard, NB

  PolyRoute(points, t_in)        a line through many world points that draws on (a front line, a coast road, a voyage)
  Glow(points, t_in)             warm lights switching on one by one (lanterns, candles, windows)
  Tag(text, x, y, size, t_in)    a small condensed caption in world space (a place, a date, a credit)
  Figure(x, y, h, t_in, ...)     an animated cut-paper person (soldier, writer, traveller): stands, walks, waves, writes.
                                 Use these when Wikimedia has no right photo; never present them as real people.
  Crowd(x0, x1, y, n, t_in, ...) a row of Figures (two armies, a queue, a family)
  StepsCard(x, y, t_in, title, steps)  the value beat: 2-3 steps from the article, ticked on their spoken words
  HookCard(x, y, 0.0, lines, hi)      the on-screen hook: visible on frame 1, held for the spoken hook, gone before the story
  BrandCard(x, y, t_in, cta)     the It's My Notebook end card: cream dotted paper, Kalam title, the site, one CTA line
  NB                             the brand colours (cream, ink, mustard, tomato, teal)

Fonts: the project needs fonts/nbtitle.ttf (Kalam 700) and fonts/nbcap.ttf (Patrick Hand); new_film.sh copies them.
"""
import math

import numpy as np
import skia

from engine import Item, draw_text, ease_in_out, ease_out_cubic, paint, partial_path, ramp, text_width

NB = dict(cream=(250, 244, 230), ink=(48, 42, 36), mustard=(241, 191, 78), tomato=(229, 114, 85), teal=(75, 143, 126),
          paper_dot=(205, 190, 165))


class PolyRoute(Item):
    """A smooth line through world points that draws on, with a soft glow (front lines, voyages, roads)."""
    z = 27

    def __init__(self, pts, t_in, dur=2.0, width=46, rgb=(168, 26, 22), glow=True, t_out=None, sfx=True):
        super().__init__(t_in, t_out, None, sfx)
        self.p = skia.Path(); self.p.moveTo(*pts[0])
        for i in range(1, len(pts) - 1):
            mx, my = (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2
            self.p.quadTo(pts[i][0], pts[i][1], mx, my)
        self.p.lineTo(*pts[-1])
        self.dur, self.wd, self.rgb, self.glow = dur, width, rgb, glow
        self.box = self.p.getBounds().makeOutset(600, 600)

    def bounds(self, res):
        return self.box

    def cues(self):
        return [("pencil", self.t_in, 0.6, {"dur": round(self.dur, 2)})]

    def draw(self, c, res, t):
        u = ease_in_out(ramp(t, self.t_in, self.dur)); a = self.fade(t)
        if u <= 0 or a <= 0:
            return
        seg = partial_path(self.p, u)
        if self.glow:
            c.drawPath(seg, paint(self.rgb, 0.4 * a, stroke=self.wd * 2.4, blur=self.wd * 0.9))
        c.drawPath(seg, paint(self.rgb, 0.95 * a, stroke=self.wd))
        c.drawPath(seg, paint((250, 236, 220), 0.6 * a, stroke=max(4, self.wd * 0.17)))


class Glow(Item):
    """Warm lights switching on one by one and flickering softly."""
    z = 40

    def __init__(self, pts, t_in, gap=0.2, r=150, rgb=(255, 190, 80), t_out=None, sfx=True):
        super().__init__(t_in, t_out, None, sfx)
        self.pts, self.gap, self.r, self.rgb = list(pts), gap, r, rgb
        xs = [p[0] for p in self.pts]; ys = [p[1] for p in self.pts]
        self.box = skia.Rect.MakeLTRB(min(xs) - 4 * r, min(ys) - 4 * r, max(xs) + 4 * r, max(ys) + 4 * r)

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
            c.drawCircle(x, y, self.r * 2.2, paint(self.rgb, 0.4 * a * fl, blur=self.r))
            c.drawCircle(x, y, self.r * 0.32, paint((255, 232, 160), a))


class Tag(Item):
    """A small condensed caption in world space."""
    z = 60

    def __init__(self, text, x, y, size, t_in, rgb=(240, 234, 220), t_out=None, alpha=0.85, font="cond", track=0.14):
        super().__init__(t_in, t_out)
        self.text, self.x, self.y, self.size, self.rgb, self.alpha, self.font, self.track = text, x, y, size, rgb, alpha, font, track

    def bounds(self, res):
        r = len(self.text) * self.size
        return skia.Rect.MakeLTRB(self.x - r, self.y - self.size * 2, self.x + r, self.y + self.size)

    def draw(self, c, res, t):
        a = ramp(t, self.t_in, 0.5) * self.fade(t) * self.alpha
        if a > 0:
            draw_text(c, res, self.text, self.x, self.y, self.size, self.font, self.rgb, a, self.track, "center")


class Figure(Item):
    """An animated cut-paper person, about h world px tall, feet at (x, y).

    hat: "cap" (soldier's peaked cap), "helmet" (steel helmet, 1916+), "pickel" (spiked helmet), "bonnet",
         "top" (top hat), "none".   coat: "long" | "short" | "dress".
    walk=(x_to, t0, t1) walks there; wave=(t0, t1) waves the right arm; write=(t0, t1) writes at a desk-height hand;
    face=+1 looks right, -1 left; hold="lantern"|"letter"|"rifle"|None.
    Drawn as cut paper (cream by default, rgb=) with a drop shadow, so it reads on dark boards and on photos' margins.
    """
    z = 35

    def __init__(self, x, y, h, t_in, rgb=(232, 222, 200), rim=(120, 104, 86), hat="cap", coat="long", face=1,
                 walk=None, wave=None, write=None, hold=None, t_out=None, seed=1, sfx=False):
        super().__init__(t_in, t_out, None, sfx)
        self.x, self.y, self.h, self.rgb, self.rim = x, y, h, rgb, rim
        self.hat, self.coat, self.face, self.walk, self.wave, self.write, self.hold = hat, coat, face, walk, wave, write, hold
        self.ph = np.random.default_rng(seed).uniform(0, 6.28)

    def bounds(self, res):
        x1 = self.walk[0] if self.walk else self.x
        return skia.Rect.MakeLTRB(min(self.x, x1) - self.h, self.y - self.h * 1.3, max(self.x, x1) + self.h, self.y + self.h * 0.2)

    def pos(self, t):
        if not self.walk:
            return self.x, 0.0
        x1, t0, t1 = self.walk
        u = ease_in_out(ramp(t, t0, max(0.01, t1 - t0)))
        moving = t0 < t < t1
        return self.x + (x1 - self.x) * u, (t - t0) if moving else 0.0

    def draw(self, c, res, t):
        a = ramp(t, self.t_in, 0.4) * self.fade(t)
        if a <= 0:
            return
        h = self.h; x, wt = self.pos(t)
        rise = (1 - ease_out_cubic(ramp(t, self.t_in, 0.5))) * h * 0.08
        c.save(); c.translate(x, self.y + rise); c.scale(self.face, 1)
        c.saveLayer(None, skia.Paint(ImageFilter=skia.ImageFilters.DropShadow(h * 0.015, h * 0.025, h * 0.018, h * 0.018,
                                                                            skia.Color4f(0, 0, 0, 0.65 * a))))
        sw = math.sin(wt * 7.5) * 0.42 if wt > 0 else 0.0                      # leg/arm swing while walking
        breathe = math.sin(t * 1.6 + self.ph) * h * 0.004
        body = paint(self.rgb, a)
        rimp = paint(self.rim, 0.55 * a, stroke=max(2, h * 0.012))
        hip_y, sh_y, head_r = -h * 0.47, -h * 0.80 + breathe, h * 0.075
        leg_w = h * 0.075
        for s in (-1, 1):                                                        # legs
            ang = sw * s
            p = skia.Path(); p.moveTo(s * h * 0.05, hip_y)
            p.lineTo(s * h * 0.05 + math.sin(ang) * h * 0.47, hip_y + math.cos(ang) * h * 0.47)
            lp = paint(self.rgb, a, stroke=leg_w); lp.setStrokeCap(skia.Paint.kRound_Cap); c.drawPath(p, lp)
        c.drawRoundRect(skia.Rect.MakeXYWH(-h * 0.13, -h * 0.02 - h * 0.035, h * 0.12, h * 0.045), h * 0.02, h * 0.02, body)
        c.drawRoundRect(skia.Rect.MakeXYWH(h * 0.01, -h * 0.02 - h * 0.035, h * 0.12, h * 0.045), h * 0.02, h * 0.02, body)
        tp = skia.Path()                                                         # torso / coat
        hem = {"long": -h * 0.22, "short": -h * 0.42, "dress": -h * 0.05}[self.coat]
        flare = {"long": h * 0.17, "short": h * 0.15, "dress": h * 0.24}[self.coat]
        tp.moveTo(-h * 0.13, sh_y); tp.lineTo(h * 0.13, sh_y)
        tp.lineTo(flare, hem); tp.lineTo(-flare, hem); tp.close()
        c.drawPath(tp, body); c.drawPath(tp, rimp)
        c.drawRect(skia.Rect.MakeXYWH(-h * 0.035, sh_y - h * 0.06, h * 0.07, h * 0.07), body)   # neck
        hy = sh_y - h * 0.06 - head_r * 0.85
        c.drawCircle(0, hy, head_r, body); c.drawCircle(0, hy, head_r, rimp)
        c.drawCircle(head_r * 0.85, hy + head_r * 0.1, head_r * 0.22, body)      # nose hint (faces +x)
        self._hat(c, hy, head_r, body, rimp)
        # arms
        for s in (-1, 1):
            if s == 1 and (self.wave or self.write):
                continue
            ang = -sw * s * 0.8
            p = skia.Path(); p.moveTo(s * h * 0.11, sh_y + h * 0.02)
            p.lineTo(s * h * 0.13 + math.sin(ang) * h * 0.34, sh_y + h * 0.02 + math.cos(ang) * h * 0.34)
            ap = paint(self.rgb, a, stroke=h * 0.06); ap.setStrokeCap(skia.Paint.kRound_Cap); c.drawPath(p, ap)
        if self.wave:
            t0, t1 = self.wave
            u = ease_in_out(ramp(t, t0, 0.35)) * (1 - ease_in_out(ramp(t, t1, 0.35)))
            th = math.radians(10 + 140 * u); wig = math.radians(28) * math.sin(t * 9) * u
            sx, sy = h * 0.11, sh_y + h * 0.02
            ex, ey = sx + math.sin(th) * h * 0.17, sy + math.cos(th) * h * 0.17
            hx, hy2 = ex + math.sin(th + wig) * h * 0.16, ey + math.cos(th + wig) * h * 0.16
            p = skia.Path(); p.moveTo(sx, sy); p.lineTo(ex, ey); p.lineTo(hx, hy2)
            ap = paint(self.rgb, a, stroke=h * 0.06); ap.setStrokeCap(skia.Paint.kRound_Cap); ap.setStrokeJoin(skia.Paint.kRound_Join)
            c.drawPath(p, ap)
        if self.write:
            t0, t1 = self.write
            scr = math.sin(t * 14) * h * 0.02 * (1 if t0 <= t <= t1 else 0)
            p = skia.Path(); p.moveTo(h * 0.11, sh_y + h * 0.02); p.lineTo(h * 0.22, sh_y + h * 0.2); p.lineTo(h * 0.36 + scr, sh_y + h * 0.22)
            c.drawPath(p, paint(self.rgb, a, stroke=h * 0.06))
            c.drawLine(h * 0.36 + scr, sh_y + h * 0.22, h * 0.40 + scr, sh_y + h * 0.15, paint(self.rim, 0.8 * a, stroke=h * 0.012))
        if self.hold == "lantern":
            lx, ly = h * 0.24, sh_y + h * 0.36
            c.drawCircle(lx, ly, h * 0.16, paint((255, 190, 80), 0.35 * a * (0.85 + 0.15 * math.sin(t * 8)), blur=h * 0.08))
            c.drawRect(skia.Rect.MakeXYWH(lx - h * 0.035, ly - h * 0.05, h * 0.07, h * 0.09), paint((255, 226, 150), a))
        elif self.hold == "letter":
            c.save(); c.translate(h * 0.2, sh_y + h * 0.3); c.rotate(-12)
            c.drawRect(skia.Rect.MakeXYWH(0, 0, h * 0.14, h * 0.1), paint((244, 236, 216), a)); c.restore()
        elif self.hold == "rifle":
            c.drawLine(-h * 0.16, sh_y - h * 0.12, -h * 0.08, -h * 0.12, paint(self.rim, a, stroke=h * 0.028))
        c.restore(); c.restore()

    def _hat(self, c, hy, r, body, rimp):
        body = paint(self.rim, body.getAlphaf())
        if self.hat == "cap":
            c.drawRect(skia.Rect.MakeXYWH(-r * 1.05, hy - r * 1.25, r * 2.1, r * 0.6), body)
            c.drawRect(skia.Rect.MakeXYWH(0, hy - r * 0.72, r * 1.5, r * 0.2), body)
        elif self.hat == "helmet":
            c.drawArc(skia.Rect.MakeXYWH(-r * 1.6, hy - r * 1.5, r * 3.2, r * 2.0), 180, 180, True, body)
        elif self.hat == "pickel":
            c.drawArc(skia.Rect.MakeXYWH(-r * 1.1, hy - r * 1.4, r * 2.2, r * 1.8), 180, 180, True, body)
            c.drawLine(0, hy - r * 1.4, 0, hy - r * 2.1, paint(self.rgb, 1, stroke=r * 0.3))
        elif self.hat == "top":
            c.drawRect(skia.Rect.MakeXYWH(-r * 0.8, hy - r * 2.3, r * 1.6, r * 1.6), body)
            c.drawRect(skia.Rect.MakeXYWH(-r * 1.3, hy - r * 0.8, r * 2.6, r * 0.18), body)
        elif self.hat == "bonnet":
            c.drawArc(skia.Rect.MakeXYWH(-r * 1.3, hy - r * 1.3, r * 2.4, r * 2.4), 150, 240, True, body)


class Crowd(Item):
    """A row of n Figures between x0 and x1, popping in left to right (two armies, a family, a queue)."""
    z = 34

    def __init__(self, x0, x1, y, n, t_in, h=900, gap=0.08, seed=3, t_out=None, **fig):
        super().__init__(t_in, t_out)
        rng = np.random.default_rng(seed)
        self.figs = [Figure(x0 + (x1 - x0) * (i + 0.5) / n + rng.uniform(-0.12, 0.12) * (x1 - x0) / n, y + rng.uniform(-0.03, 0.03) * h,
                            h * rng.uniform(0.92, 1.06), t_in + i * gap, t_out=t_out, seed=seed + i, **fig) for i in range(n)]
        self.box = skia.Rect.MakeLTRB(min(x0, x1) - h, y - h * 1.4, max(x0, x1) + h, y + h * 0.2)

    def bounds(self, res):
        return self.box

    def cues(self):
        return [("pop", self.t_in, 0.35, {})]

    def draw(self, c, res, t):
        for f in self.figs:
            f.draw(c, res, t)


class BrandCard(Item):
    """The It's My Notebook end card: cream dotted paper, washi tape, Kalam brand line, the site and one CTA line.
    Width w world px (2800 fills a 9:16 frame at zoom ~1.1). Keep the camera on it for the last 2-3 s."""
    z = 96

    def __init__(self, x, y, t_in, cta="Write one tonight.", w=2800, t_out=None, sfx=True):
        super().__init__(t_in, t_out, None, sfx)
        self.x, self.y, self.cta, self.w = x, y, cta, w

    def bounds(self, res):
        return skia.Rect.MakeXYWH(self.x - self.w, self.y - self.w, self.w * 2, self.w * 2)

    def cues(self):
        return [("pop", self.t_in, 0.6, {})]

    def draw(self, c, res, t):
        u = ease_out_cubic(ramp(t, self.t_in, 0.5)); a = ramp(t, self.t_in, 0.2) * self.fade(t)
        if a <= 0:
            return
        W = self.w; H = W * 0.62
        c.save(); c.translate(self.x, self.y + (1 - u) * 160); c.rotate(-1.5 + 1.5 * (1 - u))
        r = skia.Rect.MakeXYWH(-W / 2, -H / 2, W, H)
        c.save(); c.translate(20, 40); c.drawRoundRect(r, 30, 30, paint((0, 0, 0), 0.5 * a, blur=50)); c.restore()
        c.drawRoundRect(r, 30, 30, paint(NB["cream"], a))
        c.save(); c.clipRect(r)
        step = 70; dp = paint(NB["paper_dot"], 0.7 * a)
        yy = -H / 2 + step * 0.5
        while yy < H / 2:
            xx = -W / 2 + step * 0.5
            while xx < W / 2:
                c.drawCircle(xx, yy, 5, dp); xx += step
            yy += step
        c.restore()
        for sx, col, ang in ((-W / 2 + 120, NB["tomato"], -30), (W / 2 - 120, NB["teal"], 28)):
            c.save(); c.translate(sx, -H / 2 + 10); c.rotate(ang)
            c.drawRect(skia.Rect.MakeXYWH(-150, -42, 300, 84), paint(col, 0.8 * a)); c.restore()
        ta = a * ramp(t, self.t_in + 0.25, 0.4)
        draw_text(c, res, "It's My Notebook", 0, -H * 0.08, W * 0.115, "nbtitle", NB["ink"], ta, 0.0, "center")
        hl = text_width(res, "itsmynotebook.com", W * 0.07, "nbcap")
        mu = ease_out_cubic(ramp(t, self.t_in + 0.6, 0.35))
        hp = paint(NB["mustard"], 0.9 * a); hp.setBlendMode(skia.BlendMode.kMultiply)
        c.drawRoundRect(skia.Rect.MakeXYWH(-hl / 2 - 30, H * 0.06, (hl + 60) * mu, W * 0.075), 20, 20, hp)
        draw_text(c, res, "itsmynotebook.com", 0, H * 0.06 + W * 0.058, W * 0.07, "nbcap", NB["ink"], ta, 0.0, "center")
        ca = a * ramp(t, self.t_in + 0.9, 0.4)
        draw_text(c, res, self.cta, 0, H * 0.36, W * 0.055, "nbcap", (110, 98, 84), ca, 0.0, "center")
        c.restore()


def _wrap(res, text, size, font, max_w):
    words, lines, cur = text.split(), [], ""
    for w in words:
        t = (cur + " " + w).strip()
        if cur and text_width(res, t, size, font) > max_w:
            lines.append(cur); cur = w
        else:
            cur = t
    if cur:
        lines.append(cur)
    return lines


class StepsCard(Item):
    """The value beat: a cream dotted notebook card with a Kalam heading and 2-3 steps from the article, each with a
    checkbox that ticks on its spoken word. steps = [(text, t_tick), ...]; keep each step under ~45 characters.
    Width w world px (2900 fills a 9:16 frame at zoom ~1.15). Keep the camera on it while the steps are spoken."""
    z = 95

    def __init__(self, x, y, t_in, title, steps, w=2900, t_out=None, sfx=True):
        super().__init__(t_in, t_out, None, sfx)
        self.x, self.y, self.title, self.steps, self.w = x, y, title, list(steps), w

    def bounds(self, res):
        return skia.Rect.MakeXYWH(self.x - self.w, self.y - self.w * 1.5, self.w * 2, self.w * 3)

    def cues(self):
        return [("pop", self.t_in, 0.5, {})] + [("pencil", t, 0.4, {"dur": 0.3}) for _, t in self.steps]

    def draw(self, c, res, t):
        u = ease_out_cubic(ramp(t, self.t_in, 0.5)); a = ramp(t, self.t_in, 0.2) * self.fade(t)
        if a <= 0:
            return
        W = self.w; ts = W * 0.062; tw = W * 0.78
        blocks = [_wrap(res, s, ts, "nbcap", tw) for s, _ in self.steps]
        line_h = ts * 1.3
        H = W * 0.24 + sum(len(b) * line_h + ts * 0.9 for b in blocks) + W * 0.06
        c.save(); c.translate(self.x, self.y + (1 - u) * 160); c.rotate(1.2 * (1 - u) - 0.8)
        r = skia.Rect.MakeXYWH(-W / 2, -H / 2, W, H)
        c.save(); c.translate(20, 40); c.drawRoundRect(r, 30, 30, paint((0, 0, 0), 0.5 * a, blur=50)); c.restore()
        c.drawRoundRect(r, 30, 30, paint(NB["cream"], a))
        c.save(); c.clipRect(r)
        dp = paint(NB["paper_dot"], 0.7 * a); yy = -H / 2 + 35
        while yy < H / 2:
            xx = -W / 2 + 35
            while xx < W / 2:
                c.drawCircle(xx, yy, 5, dp); xx += 70
            yy += 70
        c.restore()
        c.save(); c.translate(0, -H / 2 + 10); c.rotate(-2)
        c.drawRect(skia.Rect.MakeXYWH(-200, -44, 400, 88), paint(NB["mustard"], 0.85 * a)); c.restore()
        draw_text(c, res, self.title, -W / 2 + W * 0.08, -H / 2 + W * 0.16, W * 0.085, "nbtitle", NB["ink"], a, 0.0, "left")
        y = -H / 2 + W * 0.24 + ts
        bx = -W / 2 + W * 0.08; box = ts * 0.95
        for (text, tt), lines in zip(self.steps, blocks):
            sa = a * ramp(t, tt - 0.6, 0.35)
            c.drawRoundRect(skia.Rect.MakeXYWH(bx, y - box * 0.85, box, box), 10, 10, paint(NB["ink"], 0.8 * sa, stroke=7))
            k = ease_out_cubic(ramp(t, tt, 0.3))
            if k > 0:
                p = skia.Path(); p.moveTo(bx + box * 0.18, y - box * 0.4); p.lineTo(bx + box * 0.42, y - box * 0.12)
                p.lineTo(bx + box * 0.95, y - box * 1.05)
                tp = paint(NB["tomato"], a, stroke=14); tp.setStrokeCap(skia.Paint.kRound_Cap); tp.setStrokeJoin(skia.Paint.kRound_Join)
                c.drawPath(partial_path(p, k), tp)
            for j, ln in enumerate(lines):
                draw_text(c, res, ln, bx + box * 1.6, y + j * line_h, ts, "nbcap", NB["ink"], sa, 0.0, "left")
            y += len(lines) * line_h + ts * 0.9
        c.restore()


class HookCard(Item):
    """The on-screen hook (owner feedback 2026-12-10: the hook must not look like the story has already started).
    Fully visible on frame 1 (no fade-in: a slight settle only), held for the whole spoken hook, then gone before the
    story starts. lines = ["1939 diary method", "start it tonight"]; hi = index of the line on the mustard bar.
    Keep it <= 6 words per line, 2 lines; size is the cap height in world px (~300 at zoom ~1)."""
    z = 120

    def __init__(self, x, y, t_in, lines, hi=1, size=300, t_out=None, sfx=False):
        super().__init__(t_in, t_out, None, sfx)
        self.x, self.y, self.lines, self.hi, self.size = x, y, list(lines), hi, size

    def bounds(self, res):
        w = max(text_width(res, s, self.size, "nbtitle") for s in self.lines) + self.size
        return skia.Rect.MakeXYWH(self.x - w / 2, self.y - self.size, w, self.size * 1.35 * len(self.lines) + self.size)

    def draw(self, c, res, t):
        a = self.fade(t) if t >= self.t_in else 0.0
        if a <= 0:
            return
        u = ease_out_cubic(ramp(t, self.t_in, 0.6))
        s, lh = self.size, self.size * 1.35
        c.save(); c.translate(self.x, self.y); c.scale(1.04 - 0.04 * u, 1.04 - 0.04 * u); c.rotate(-1.5)
        for i, ln in enumerate(self.lines):
            y = i * lh
            w = text_width(res, ln, s, "nbtitle")
            if i == self.hi:
                c.drawRect(skia.Rect.MakeXYWH(-w / 2 - s * 0.18, y - s * 0.78, w + s * 0.36, s * 1.08), paint(NB["mustard"], 0.95 * a))
                draw_text(c, res, ln, -w / 2, y, s, "nbtitle", NB["ink"], a, 0.0, "left")
            else:
                c.save(); c.translate(8, 14); draw_text(c, res, ln, -w / 2, y, s, "nbtitle", (0, 0, 0), 0.45 * a, 0.0, "left"); c.restore()
                draw_text(c, res, ln, -w / 2, y, s, "nbtitle", NB["cream"], a, 0.0, "left")
        c.restore()
