"""TWELVE MILLION ORDINARY WORDS: Nella Last and the Mass Observation diary. About 61 s, vertical 9:16, slate look.

Board, top to bottom (a 1080 px wide frame sees 3840/zoom world px across, 6827/zoom down):
  y -9500  hook: a cut-paper woman writing under the 12,000,000 WORDS counter (no free photo of Nella Last exists)
  y -6600  AUGUST 1939, then the Mass-Observation blue plaque (CC BY-SA 4.0)
  y -1500  NO RULES
  y  1500  480 counter over a crowd of cut-paper volunteers
  y  9000  map of Britain, Barrow-in-Furness
  y 15500  her diary page (a recreation: only the real heading 'Housewife, 49' is written on it)
  y ~23000 TRY IT TONIGHT steps card (the value beat: three steps that tick on the spoken words)
  y ~28500 the It's My Notebook end card
"""
from engine import HILITE, WHITE, BigText, Counter, Film, GeoMap, PaperDoc, PenMark, Print, XMarker
from extras import BrandCard, Crowd, Figure, Glow, HookCard, StepsCard, Tag

K = 40000
DARK = (30, 26, 22)
HOOK_Y, AUG_Y, PLQ_Y, RULES_Y, N480_Y, MAP_Y, PAGE_Y, END_Y = -9500, -7300, -4300, -1400, 1300, 9900, 18000, 23000


def build_film(doc):
    L, E, W = doc.L, doc.E, doc.W
    film = Film(doc.duration, fps=30, look="slate")
    cue, shot = film.cue, film.shot

    # ---------------------------------------------------------------- HOOK (1) + STAKE (2)
    film.add(Figure(-250, HOOK_Y + 1900, 1900, -1.0, hat="none", coat="dress", write=(0.0, E(1)), face=1, seed=4))
    film.add(PaperDoc(900, HOOK_Y + 1300, 1100, 800, rot=4.0, t_in=-1.0, rows=6, pin=False))
    # the hook is a promise to the viewer, on screen from frame 1 and gone before the story starts (line 3)
    film.add(HookCard(0, HOOK_Y - 1300, 0.0, ["1939 diary method", "start it tonight"], hi=1, size=400, t_out=E(1) + 0.2))
    film.add(Counter(0, HOOK_Y - 900, 640, 12000000, L(2) + 0.05, dur=2.2, caption="WORDS"))
    film.add(BigText("AUGUST 1939", 0, AUG_Y, 520, W(3, "August") - 0.1, rgb=DARK, bar=HILITE, bar_h=0.92, shadow=False, hit=0.35, t_out=E(3) + 0.6))

    shot(0.0, 0, HOOK_Y + 500, 1.05, -0.8, radius=3200, strength=0.4)
    shot(E(1), 0, HOOK_Y + 600, 1.02, -0.3, radius=2900, strength=0.5)
    shot(E(2) - 0.2, 0, HOOK_Y + 1000, 1.0, -0.1, radius=2900, strength=0.5)
    shot(L(3) + 0.3, 0, AUG_Y + 1700, 0.93, 0.3, radius=2600, strength=0.5)

    # ---------------------------------------------------------------- THE CALL (3-5)
    film.add(Print("P01", 0, PLQ_Y, 2300, rot=-1.5, t_in=L(3) + 0.3, label="MASS-OBSERVATION HQ PLAQUE", label_t=W(3, "diary")))
    film.add(BigText("NO RULES", 0, RULES_Y, 560, W(4, "rules") - 0.08, rgb=WHITE, hit=0.45))
    film.add(PenMark("underline", 0, RULES_Y + 380, 2300, 40, t_in=W(4, "special") - 0.1, dur=0.4, width=30, seed=5, rgb=HILITE))
    film.add(Counter(0, N480_Y, 760, 480, L(5) - 0.1, dur=1.2, prefix="", caption="SAID YES"))
    film.add(Crowd(-1500, 1500, N480_Y + 2600, 7, W(5, "people") - 0.2, h=1100, hat="none", coat="long", seed=11))
    film.add(Crowd(-1300, 1300, N480_Y + 3700, 6, W(5, "yes") - 0.2, h=1100, hat="bonnet", coat="dress", seed=21))

    shot(W(3, "Mass") + 0.2, 0, PLQ_Y - 700, 0.93, -0.4, radius=2500, strength=0.55)
    shot(E(3), 0, PLQ_Y - 500, 0.95, -0.6, radius=2400, strength=0.55)
    shot(L(4) + 0.1, 0, RULES_Y + 700, 1.05, 0.2, radius=2400, strength=0.5)
    shot(E(4) + 0.1, 0, RULES_Y + 720, 1.06, 0.2, radius=2400, strength=0.5)
    shot(L(5) + 0.2, 0, N480_Y + 1700, 0.9, 0.0, radius=3300, strength=0.4)
    shot(E(5) + 0.3, 0, N480_Y + 1200, 0.86, 0.3, radius=3400, strength=0.4)

    # ---------------------------------------------------------------- NELLA (6-8)
    m = film.add(GeoMap(doc.map("uk"), K, origin=(0, MAP_Y), look="period"))
    bx, by = m.place("Barrow-in-Furness")
    film.add(XMarker(bx, by, "BARROW", t_in=W(6, "Barrow") - 0.1, side="left", size=2.2, label_size=150))
    PX, PY = bx + 5200, by + 600
    page = film.add(PaperDoc(PX, PY, 2600, 3300, rot=-1.5, t_in=L(7) - 0.3, rows=12, sentence_row=2, sentence_size=230,
                             header=(("MASS OBSERVATION DIARY", 90, "mono"),), sentence="Housewife, 49"))
    film.add(Tag("RECREATION  ·  HER REAL HEADING", PX, PY + 1900, 100, W(7, "headed") + 0.3))
    for k, ((hx, hy), hw) in enumerate(page.phrase_spans(doc.res(), "Housewife, 49")):
        film.add(PenMark("highlight", hx, hy - 50, hw + 60, 0, t_in=W(7, "Housewife") - 0.1, dur=0.5, width=210, rot=-2.0, seed=31 + k))
    for k, word in enumerate(("MEALS", "ERRANDS", "NEIGHBOURS", "WEATHER", "WORRIES")):
        film.add(Tag(word, PX - 700 + (k % 2) * 1300, PY + 100 + (k // 2) * 420, 165, W(8, word.capitalize() if k == 0 else word.lower()) - 0.05, rgb=(40, 34, 28), alpha=0.9))
    film.add(Glow([(bx, by)], W(9, "bombing") - 0.1, r=260, rgb=(255, 150, 60)))
    film.add(BigText("1939 - 1966", bx - 700, by - 1500, 430, W(9, "until") - 0.05, rgb=WHITE, hit=0.3))

    cue("whoosh", L(6) - 0.2, 0.5)
    shot(L(6) + 0.3, 0, MAP_Y + 600, 0.82, 0.0, radius=4200, strength=0.3)
    shot(W(6, "Barrow") + 0.2, bx - 1000, by + 700, 1.0, -0.4, radius=2200, strength=0.5)
    shot(E(6) + 0.05, bx - 1050, by + 700, 1.02, -0.4, radius=2200, strength=0.5)
    shot(L(7) + 0.1, PX, PY + 500, 0.95, 0.3, radius=2500, strength=0.55)
    shot(E(7), PX, PY + 300, 1.08, 0.5, radius=2300, strength=0.6)
    shot(L(8) + 0.2, PX, PY + 400, 0.98, 0.2, radius=2500, strength=0.55)
    shot(E(8), PX, PY + 450, 1.0, 0.0, radius=2500, strength=0.55)
    shot(L(9) + 0.2, bx - 700, by + 300, 0.82, -0.3, radius=2400, strength=0.45)
    shot(E(9) + 0.3, bx - 700, by, 0.8, -0.2, radius=2600, strength=0.45)

    # ---------------------------------------------------------------- LESSON (10), TRY THIS (11-14), ASK + LOOP (15-16)
    # the lesson lands beside her page: the word count again above it; then the value card below, then the end card
    film.add(Counter(PX, PY - 2700, 560, 12000000, L(10) - 0.1, dur=1.4, caption="WORDS"))
    cue("whoosh", L(10) - 0.15, 0.4)
    shot(L(10) + 0.3, PX, PY - 1000, 0.92, -0.3, radius=3000, strength=0.45)
    shot(E(10), PX, PY - 950, 0.95, -0.5, radius=3000, strength=0.45)
    SX, SY = PX, PY + 5200
    film.add(StepsCard(SX, SY, L(11) - 0.05, "Try it tonight", [
        ("The date, and who you are today", W(12, "date")),
        ("Three ordinary things: food, people, weather", W(13, "three")),
        ("One thing only you noticed", W(14, "noticed")),
    ]))
    cue("whoosh", L(11) - 0.2, 0.5)
    shot(L(11) + 0.3, SX, SY + 100, 1.15, 0.2, radius=2700, strength=0.6)
    shot(E(11) + 0.1, SX, SY + 100, 1.16, 0.2, radius=2700, strength=0.6)
    shot(E(14), SX, SY + 150, 1.2, -0.2, radius=2700, strength=0.6)
    EX, EY = PX, SY + 5600
    film.add(BrandCard(EX, EY, L(15) + 0.1, cta="Try it for a week."))
    cue("whoosh", L(15) - 0.15, 0.5)
    shot(L(15) + 0.4, EX, EY + 250, 1.18, 0.0, radius=2600, strength=0.6)
    shot(film.duration, EX, EY + 250, 1.24, -0.3, radius=2600, strength=0.6)

    film.fade_in, film.fade_out = 0.0, 1.2   # no fade-in: the hook must be readable on frame 1
    return film
