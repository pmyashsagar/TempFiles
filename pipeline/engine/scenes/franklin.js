function buildScenes() {
  const ids = ['l01', 'l02', 'l03', 'l04', 'l05', 'l06', 'l07']; const T0 = {}; ids.forEach(id => T0[id] = id === 'l01' ? 0 : Math.max(0, P(id, 0) - 0.12)); const END = TLJ.dur;
  // 1 hook: the big title is on screen by 1 s, then the red-lined page fills in
  CURTAG = 'hook'; {
    ribbon(540, 300, 600, 110, 'BEN FRANKLIN', 74, 0.05, { d: 0.35, td: 0.5 });
    TXT('13', 540, 690, 250, { f: 'KB', align: 'center', jit: 0.4, cps: 1800 }, 0.1, 0.3);
    TXT('red lines', 540, 830, 110, { f: 'KB', align: 'center' }, 0.4, 0.5);
    const px = 160, pw = 760, py = 930, ph = 400; const pg = [[px, py], [px + pw, py], [px + pw, py + ph], [px, py + ph]]; FILL(pg, 0.9); INK_(pg, { closed: true, w: 3.4, amp: 1 }, 0.9, 0.5);
    for (let i = 0; i < 9; i++) INK_(line(px + 24, py + 36 + i * 40, px + pw - 24, py + 36 + i * 40 + (i % 2)), { w: 4.5, amp: 0.8, passes: 1, col: TOMATO }, 1.3 + i * 0.22, 0.28);
    pencilIcon(840, 1250, 1.3, 3.0, -0.7);
  }
  part2('hook', 0, T0.l02);
  // 2 virtues
  CURTAG = 'virtues'; {
    ribbon(540, 300, 560, 110, '13 VIRTUES', 76, T0.l02 + 0.1, { d: 0.45 });
    const rows = [['order', 560, P('l02', 0) + 0.9, (x, y, tt) => chestIcon(x, y + 40, 1.1, tt)], ['resolution', 800, P('l02', 0) + 1.7, (x, y, tt) => lockIcon(x, y - 10, 1.6, tt)]];
    rows.forEach(([l, y, tt, ico], i) => { numTag(String(i + 1), 140, y, 52, tt); TXT(l, 250, y + 26, 84, { f: 'KB', align: 'left' }, tt + 0.25, 0.9); ico(900, y, tt + 0.4); });
    TXT('+ 11 more', 540, 1010, 62, { f: 'PH', align: 'center' }, P('l02', 0) + 2.4, 0.8);
    const tt = P('l02', 1) + 0.2, tg = ell(540, 1190, 116, 116, 0, TAU, 50); FILL(tg, tt); MRK([tg], { col: YEL, w: 22 }, tt + 0.2, 0.35); INK_(tg, { closed: true, w: 3.6, amp: 1 }, tt, 0.35);
    TXT('1', 540, 1232, 130, { f: 'KB', align: 'center', jit: 0.4 }, tt + 0.3, 0.3); TXT('a week', 540, 1342, 56, { f: 'PH', align: 'center' }, tt + 0.6, 0.5);
  }
  part2('virtues', T0.l02, T0.l03);
  // 3 the little book
  CURTAG = 'book'; {
    const t0 = T0.l03 + 0.1, px = 120, py = 520, pw = 840, ph = 560, cw = pw / 7; const pg = [[px, py], [px + pw, py], [px + pw, py + ph], [px, py + ph]];
    FILL(pg, t0); INK_(pg, { closed: true, w: 3.6, amp: 1 }, t0, 0.3);
    'SMTWTFS'.split('').forEach((c, i) => TXT(c, px + cw * (i + 0.5), py - 24, 52, { f: 'KB', align: 'center', jit: 0.3 }, t0 + 0.1 + i * 0.03, 0.12));
    for (let i = 1; i < 7; i++) INK_(line(px + cw * i, py, px + cw * i, py + ph), { w: 2.2, amp: 0.6, passes: 1, alpha: 0.5 }, t0 + 0.2 + i * 0.03, 0.12);
    for (let i = 0; i < 5; i++) INK_(line(px, py + 70 + i * 110, px + pw, py + 70 + i * 110), { w: 4.5, amp: 0.8, passes: 1, col: TOMATO }, t0 + 0.25 + i * 0.08, 0.2);
    [[0, 0], [1, 0], [2, 1], [3, 0], [4, 0]].forEach(([c, r], i) => { const cx = px + cw * (c + 0.5), cy = py + 70 + r * 110 + 45, d = ell(cx, cy, 16, 16, 0, TAU, 20); MRK([d], { col: YEL, w: 10 }, t0 + 0.75 + i * 0.22, 0.1); INK_(d, { closed: true, w: 3, amp: 0.3, passes: 1 }, t0 + 0.7 + i * 0.22, 0.12); });
    pencilIcon(840, 1250, 1.3, t0 + 1.4, -0.7);
  }
  part2('book', T0.l03, T0.l04);
  // 4 two questions
  CURTAG = 'qs'; {
    ribbon(540, 300, 620, 110, 'ONE PAGE, A DAY', 66, T0.l04 + 0.1, { d: 0.45 });
    const a = T0.l04 + 0.3, b = P('l04', 3) - 0.4;
    sunIcon(220, 640, 70, a); TXT('MORNING', 360, 625, 78, { f: 'KB', align: 'left' }, a + 0.4, 0.9); TXT('looks forward', 360, 705, 56, { f: 'PH', align: 'left' }, a + 1.0, 0.8);
    inkArrow([[540, 800], [540, 960]], { w: 4, amp: 0.8 }, b - 0.9, 0.4);
    moonIcon(220, 1180, 64, b); TXT('EVENING', 360, 1165, 78, { f: 'KB', align: 'left' }, b + 0.4, 0.9); TXT('looks back', 360, 1245, 56, { f: 'PH', align: 'left' }, b + 1.0, 0.8);
  }
  part2('qs', T0.l04, T0.l05);
  // 5 try it
  CURTAG = 'try'; {
    ribbon(540, 300, 640, 110, 'ONE-WORD WEEK', 68, T0.l05 + 0.1, { d: 0.45 });
    const r = [['1', 'pick a word', 560, P('l05', 1), (x, y, tt) => pencilIcon(x, y, 1.1, tt, -0.7)], ['2', 'two questions', 780, P('l05', 2), (x, y, tt) => bubbleIcon(x, y, 0.9, tt)]];
    r.forEach(([n, l, y, tt, ico]) => { numTag(n, 130, y, 50, tt); TXT(l, 240, y + 24, 74, { f: 'KB', align: 'left' }, tt + 0.25, 1.0); ico(900, y, tt + 0.4); });
    const tt = P('l05', 3); numTag('3', 130, 1000, 50, tt); TXT('a dot a day', 240, 1024, 74, { f: 'KB', align: 'left' }, tt + 0.25, 1.0);
    for (let i = 0; i < 7; i++) { const x = 150 + i * 130, bx = [[x - 48, 1120], [x + 48, 1120], [x + 48, 1216], [x - 48, 1216]]; INK_(bx, { closed: true, w: 3, amp: 0.7, passes: 1 }, tt + 0.5 + i * 0.1, 0.14); if (i < 5) { const d = ell(x, 1168, 16, 16, 0, TAU, 20); MRK([d], { col: YEL, w: 10 }, tt + 1.0 + i * 0.1, 0.1); INK_(d, { closed: true, w: 3, amp: 0.3, passes: 1 }, tt + 0.95 + i * 0.1, 0.12); } }
  }
  part2('try', T0.l05, T0.l06);
  // 6 send
  CURTAG = 'send'; { const t0 = T0.l06 + 0.1; heartIcon(540, 760, 3.2, t0); sparkles(760, 500, 50, 90, 5, t0 + 0.7, 0.4); sparkles(330, 1080, 40, 76, 5, t0 + 0.9, 0.4); }
  part2('send', T0.l06, T0.l07);
  // 7 brand
  CURTAG = 'cta'; {
    notebookIcon(540, 700, 1.15, P('l07', 0) + 0.05, 'Notes');
    TXT("It's My Notebook", 540, 1090, 100, { f: 'KB', align: 'center' }, P('l07', 1) - 0.4, 1.5);
    TXT('itsmynotebook.com', 540, 1290, 80, { f: 'KB', align: 'center' }, P('l07', 2) - 0.2, 1.4); MST([[200, 1320], [540, 1330], [880, 1316]], { w: 16, col: YEL }, P('l07', 2) + 1.2, 0.4);
    sparkles(790, 520, 40, 70, 5, P('l07', 2) + 1.2, 0.4);
  }
  part2('cta', T0.l07, END);
}
