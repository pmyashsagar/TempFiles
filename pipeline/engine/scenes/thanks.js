function buildScenes() {
  const ids = ['l01', 'l02', 'l03', 'l04', 'l05', 'l06', 'l07', 'l08', 'l09', 'l10', 'l11']; const T0 = {}; ids.forEach(id => T0[id] = id === 'l01' ? 0 : Math.max(0, P(id, 0) - 0.12)); const END = TLJ.dur;
  // 1 hook
  CURTAG = 'hook'; {
    ribbon(540, 300, 640, 110, 'THANK-YOU NOTE', 70, 0.05, { d: 0.35, td: 0.5 });
    TXT('3', 540, 700, 250, { f: 'KB', align: 'center', jit: 0.4 }, 0.1, 0.3);
    TXT('sentences', 540, 830, 110, { f: 'KB', align: 'center' }, 0.4, 0.5);
    const c = [[200, 930], [880, 930], [880, 1280], [200, 1280]]; FILL(c, 0.9); INK_(c, { closed: true, w: 3.4, amp: 1 }, 0.9, 0.4);
    [0, 1, 2].forEach(i => { numTag(String(i + 1), 290, 1010 + i * 90, 30, 1.2 + i * 0.3); INK_(line(350, 1018 + i * 90, 800 - i * 60, 1018 + i * 90), { w: 3, amp: 0.8, passes: 1, alpha: 0.7 }, 1.3 + i * 0.3, 0.3); });
  }
  part2('hook', 0, T0.l02);
  // 2 name the gift
  CURTAG = 'one'; { const t0 = T0.l02 + 0.1;
    ribbon(540, 300, 600, 110, 'NAME THE GIFT', 70, t0, { d: 0.4 }); numTag('1', 160, 640, 56, t0 + 0.4);
    giftIcon(560, 1010, 2.6, t0 + 0.9); sparkles(540, 520, 60, 110, 7, t0 + 1.9, 0.5);
  }
  part2('one', T0.l02, T0.l03);
  // 3 one detail
  CURTAG = 'two'; { const t0 = T0.l03 + 0.1;
    ribbon(540, 300, 600, 110, 'ONE DETAIL', 70, t0, { d: 0.4 }); numTag('2', 160, 640, 56, t0 + 0.4);
    personIcon(540, 1180, 2.2, P('l03', 0) + 0.2, {}); sunIcon(220, 820, 60, P('l03', 1) + 0.3);
    pinIcon(870, 860, 1.4, P('l03', 1) + 0.9);
  }
  part2('two', T0.l03, T0.l04);
  // 4 the thought
  CURTAG = 'three'; { const t0 = T0.l04 + 0.1;
    ribbon(540, 300, 600, 110, 'THE THOUGHT', 70, t0, { d: 0.4 }); numTag('3', 160, 640, 56, t0 + 0.4);
    heartIcon(540, 960, 3.3, P('l04', 1) + 0.1); sparkles(790, 640, 50, 90, 5, P('l04', 1) + 1.2, 0.4); sparkles(300, 1250, 40, 76, 5, P('l04', 1) + 1.5, 0.4);
  }
  part2('three', T0.l04, T0.l05);
  // 5 specific
  CURTAG = 'spec'; { const t0 = T0.l05 + 0.1;
    ribbon(540, 300, 560, 110, 'BE SPECIFIC', 72, t0, { d: 0.4 });
    cross(150, 640, 1.3, P('l05', 2) - 0.2); TXT('the gift', 270, 668, 84, { f: 'KB', align: 'left' }, P('l05', 2) - 0.2, 0.8);
    INK_(line(260, 650, 640, 646), { w: 6, amp: 0.8, passes: 1, col: TOMATO }, P('l05', 2) + 0.7, 0.3);
    tick(150, 940, 1.3, P('l05', 1) + 0.3); TXT('cozy blue scarf', 270, 968, 84, { f: 'KB', align: 'left' }, P('l05', 1) + 0.3, 1.2);
    MST([[260, 1000], [700, 1006]], { w: 14, col: YEL }, P('l05', 1) + 1.7, 0.3);
    magnifier(540, 1160, 62, P('l05', 3) + 0.3);
  }
  part2('spec', T0.l05, T0.l06);
  // 6 hand vs email, late is fine
  CURTAG = 'hand'; { const t0 = T0.l06 + 0.1;
    ribbon(540, 300, 600, 110, 'BY HAND', 74, t0, { d: 0.4 });
    envelopeIcon(300, 700, 1.4, P('l06', 0) + 0.2); pencilIcon(780, 700, 1.7, P('l06', 0) + 1.2, -0.7);
    const tt = P('l06', 1); clockIcon(300, 1130, 80, tt + 0.2, 10, 10); tick(780, 1130, 2.2, tt + 1.0);
  }
  part2('hand', T0.l06, T0.l07);
  // 7 three to five
  CURTAG = 'len'; { const t0 = T0.l07 + 0.1;
    ribbon(540, 300, 560, 110, 'HOW LONG?', 72, t0, { d: 0.4 });
    TXT('3-5', 540, 860, 300, { f: 'KB', align: 'center', jit: 0.4 }, P('l07', 1) - 0.1, 0.8); TXT('sentences', 540, 1010, 100, { f: 'KB', align: 'center' }, P('l07', 1) + 0.8, 0.7);
    MST([[260, 1050], [540, 1060], [820, 1046]], { w: 16, col: YEL }, P('l07', 1) + 1.6, 0.4);
  }
  part2('len', T0.l07, T0.l08);
  // 8 note party
  CURTAG = 'party'; { const t0 = T0.l08 + 0.1;
    ribbon(540, 300, 600, 110, 'NOTE PARTY', 72, t0, { d: 0.4 });
    paperIcon(300, 700, 1.3, P('l08', 2) - 0.2); pencilIcon(780, 640, 1.5, P('l08', 2) + 0.7, -0.7);
    envelopeIcon(300, 1000, 1.1, P('l08', 3) - 0.1); mugIcon(780, 1120, 1.3, P('l08', 4) - 0.1);
    personIcon(330, 1380, 1.2, P('l08', 5) - 0.1, {}); personIcon(500, 1380, 1.2, P('l08', 5) + 0.4, {}); heartIcon(420, 1160, 0.9, P('l08', 5) + 1.0);
    const dr = [[640, 1230], [880, 1230], [880, 1380], [640, 1380]]; FILL(dr, P('l08', 6) - 0.1); INK_(dr, { closed: true, w: 3.2, amp: 0.8 }, P('l08', 6) - 0.1, 0.3); sunIcon(760, 1305, 34, P('l08', 6) + 0.4);
  }
  part2('party', T0.l08, T0.l09);
  // 9 notebook draft
  CURTAG = 'draft'; { const t0 = T0.l09 + 0.1;
    ribbon(540, 300, 500, 110, 'DRAFT FIRST', 70, t0, { d: 0.4 });
    notebookIcon(540, 860, 1.3, t0 + 0.5, 'Notes'); pencilIcon(840, 1180, 1.5, t0 + 1.6, -0.7);
  }
  part2('draft', T0.l09, T0.l10);
  // 10 save
  CURTAG = 'save'; { const t0 = T0.l10 + 0.05; bookmarkIcon(540, 760, 2.6, t0); moonIcon(840, 540, 54, t0 + 0.5); sparkles(260, 520, 40, 76, 5, t0 + 0.6, 0.3); }
  part2('save', T0.l10, T0.l11);
  // 11 brand
  CURTAG = 'cta'; {
    notebookIcon(540, 700, 1.15, P('l11', 0) + 0.05, 'Notes');
    TXT("It's My Notebook", 540, 1090, 100, { f: 'KB', align: 'center' }, P('l11', 1) - 0.4, 1.5);
    TXT('itsmynotebook.com', 540, 1290, 80, { f: 'KB', align: 'center' }, P('l11', 2) - 0.2, 1.4); MST([[200, 1320], [540, 1330], [880, 1316]], { w: 16, col: YEL }, P('l11', 2) + 1.2, 0.4);
    sparkles(790, 520, 40, 70, 5, P('l11', 2) + 1.2, 0.4);
  }
  part2('cta', T0.l11, END);
}
