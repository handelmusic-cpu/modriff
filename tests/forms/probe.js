/* The Chord Forms widget on Live (2.6): several chord shapes at once, on the page that plays.

   Measures, at iPhone width (390) unless said:
     - it is in the standard layout under Chords, for a free install too, and a layout saved as the old standard follows;
       a layout somebody chose is left alone;
     - stopped, with no song on: one card per chord of the key, named as the pads name them; tapping a pad lights its card;
       a chord from outside the key is put first, lit, as Now;
     - the instrument switch is Studio's own: Piano draws keys, and Studio's Chord Forms follows; a guitar dot names its note;
     - with a song playing: Now is the chord sounding, Next the one after, and the row moves on with the song; Stop goes back
       to the key's chords;
     - the cards are wide enough to read (note text at least 6.5 px), the page never scrolls sideways, no page errors.

   Run: python3 -m http.server 8777 --bind 127.0.0.1 &  node tests/forms/probe.js */
'use strict';
let chromium;
try { ({ chromium } = require('playwright')); } catch (e) { ({ chromium } = require('playwright-core')); }
const URL = process.env.URL || 'http://127.0.0.1:8777/index.html';
let fails = 0;
const check = (ok, what, got) => { console.log((ok ? 'PASS ' : 'FAIL ') + what + (got !== undefined && got !== '' ? '  (' + got + ')' : '')); if (!ok) fails++; };

(async () => {
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', '--no-sandbox'] });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  const errs = []; page.on('pageerror', e => errs.push(String(e)));
  const boot = async (tier, slots) => {
    await page.goto(URL); await page.evaluate(s => { localStorage.clear(); if (s) localStorage.setItem('modo-live-slots', JSON.stringify(s)); }, slots || null); await page.goto(URL); await page.waitForTimeout(1500);
    await page.evaluate(() => { const b = document.querySelector('#unlock-choices button'); if (b) b.click(); }); await page.waitForTimeout(900);
    await page.evaluate(t => { setModTier(t); setViewMode('basic'); switchTab('perform'); }, tier); await page.waitForTimeout(700);
  };
  const cards = () => page.evaluate(() => ({
    src: (document.getElementById('forms-w-src') || {}).textContent,
    cards: [...document.querySelectorAll('#lv-slots #forms-w-row .forms-w-card')].map(c => ({ lbl: c.querySelector('.forms-w-lbl').textContent, name: c.querySelector('.forms-w-name').textContent, on: c.classList.contains('on'), piano: c.classList.contains('piano') })),
  }));

  // ── Layout
  await boot('free');
  const std = await page.evaluate(() => [...document.querySelectorAll('#lv-slots > .lv-slot')].map(s => s.dataset.mod));
  check(std[0] === 'chords' && std[1] === 'forms', 'free install: Chord Forms is on Live, right under Chords', std.join());
  await boot('free', ['chords', 'melody', 'styles', 'pads', 'fx', 'rec', 'endings']);
  const mig = await page.evaluate(() => LV.slots.join());
  check(mig.split(',')[1] === 'forms', 'a layout saved as the old standard follows the new one', mig);
  await boot('studio', ['melody', 'chords']);
  const own = await page.evaluate(() => LV.slots.join());
  check(own === 'melody,chords', 'a layout somebody chose is left as it is', own);
  const pool = await page.evaluate(() => { lvWidgetsOpen(); const t = [...document.querySelectorAll('#lv-w-body .lv-w-add')].map(b => b.textContent); lvWidgetsClose(); return t; });
  check(pool.some(t => /Chord Forms/.test(t)), 'and can add it from Add / reorder widgets', pool.join(' | '));

  // ── Key mode
  await boot('free');
  await page.evaluate(() => { root = 0; setMode('major'); }); await page.waitForTimeout(300);
  let k = await cards();
  check(/In C Major/.test(k.src) && k.cards.length === 7, 'stopped, no song: one card per chord of the key', k.src + ' / ' + k.cards.length);
  check(k.cards.map(c => c.name).join(' ') === 'C Dm Em F G Am B°', 'named as the key spells them', k.cards.map(c => c.name).join(' '));
  check(k.cards.map(c => c.lbl).join(' ') === 'I ii iii IV V vi vii°', 'with the numerals in their own case', k.cards.map(c => c.lbl).join(' '));
  // A real tap on the fifth pad.
  const box = await page.evaluate(() => { const b = document.querySelectorAll('#lv-slots #chords-diatonic .btn-tri')[4]; b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
  await page.touchscreen.tap(box.x, box.y); await page.waitForTimeout(500);
  k = await cards();
  check(k.cards.filter(c => c.on).map(c => c.name).join() === 'G', 'tapping the V pad lights G, only G', k.cards.filter(c => c.on).map(c => c.name).join());
  const vis = await page.evaluate(() => { const row = document.getElementById('forms-w-row'), r0 = row.getBoundingClientRect(), c = row.querySelector('.forms-w-card.on').getBoundingClientRect();
    const cut = [...row.querySelectorAll('.forms-w-card')].filter(x => { const r = x.getBoundingClientRect(); return r.right > r0.left && r.left < r0.right && (r.left < r0.left - 0.5 || r.right > r0.right + 0.5) && (Math.min(r.right, r0.right) - Math.max(r.left, r0.left)) < 30; }).length;
    return { inView: c.left >= r0.left - 0.5 && c.right <= r0.right + 0.5, mid: Math.abs((c.left + c.width / 2) - (r0.left + r0.width / 2)), cut }; });
  check(vis.inView && vis.cut === 0, 'the lit card is in view, and no card shows as a sliver at an edge', JSON.stringify(vis));
  await page.evaluate(() => setArpChord(63, [0, 4, 7], 'modal')); await page.waitForTimeout(200);
  k = await cards();
  check(k.cards[0].name === 'E♭' && k.cards[0].on && k.cards[0].lbl === 'Now' && k.cards.length === 8, 'a chord from outside the key goes first, lit, as Now', JSON.stringify(k.cards[0]) + ' n=' + k.cards.length);

  // ── Instrument and what is drawn
  const fb = await page.evaluate(() => {
    const row = document.getElementById('forms-w-row'), c = row.querySelector('.forms-w-card');
    const t = c.querySelector('text.fb-dot, text.fb-open');
    return { cardW: c.getBoundingClientRect().width, txt: t ? t.textContent : '', px: t ? t.getBoundingClientRect().height : 0, rowW: row.clientWidth, sw: row.scrollWidth,
      pageW: document.documentElement.scrollWidth, vw: innerWidth };
  });
  check(fb.cardW >= 100 && fb.px >= 6.5, 'a guitar card is wide enough that its note names read', JSON.stringify(fb));
  check(/^[A-G][♭♯]?$/.test(fb.txt), 'a dot names its note', fb.txt);
  check(fb.sw > fb.rowW && fb.pageW <= fb.vw, 'more shapes than fit scroll sideways inside the row; the page does not', JSON.stringify(fb));
  check(Math.floor((fb.rowW + 8.5) / (fb.cardW + 8)) >= 3, 'three shapes are on screen at once', Math.floor((fb.rowW + 8.5) / (fb.cardW + 8)));
  const tap = i => page.evaluate(k => document.querySelector('#forms-w [data-fwi="' + k + '"]').click(), i).then(() => page.waitForTimeout(250));
  const state = () => page.evaluate(() => {
    const cs = [...document.querySelectorAll('#forms-w-row .forms-w-card')], row = document.getElementById('forms-w-row'), c = cs[0];
    return { on: [...document.querySelectorAll('#forms-w [data-fwi]')].filter(b => b.getAttribute('aria-pressed') === 'true').map(b => b.dataset.fwi).join('+'),
      per: cs.map(x => [...x.querySelectorAll('.forms-w-d')].map(d => d.dataset.inst).join('+')),
      across: Math.floor((row.clientWidth + 8.5) / (c.getBoundingClientRect().width + 8)), stored: localStorage.getItem('modo-forms-insts'),
      over: document.documentElement.scrollWidth - innerWidth };
  });
  let i0 = await state();
  check(i0.on === 'guitar' && i0.per.every(p => p === 'guitar') && i0.across === 3, 'first look: Guitar on, one guitar shape per card, three across', JSON.stringify(i0).slice(0, 160));
  await tap('piano'); let i1 = await state();
  check(i1.on === 'guitar+piano' && i1.per.every(p => p === 'guitar+piano'), 'Piano switched on as well: every card has the guitar shape and the keys', i1.on + ' / ' + i1.per[0]);
  check(i1.across === 2 && i1.over <= 1, 'with keys in them, two cards across; the page does not scroll sideways', i1.across + ' / over ' + i1.over);
  check(i1.stored === '["guitar","piano"]', 'the choice is kept', i1.stored);
  await page.reload(); await page.waitForTimeout(1500);
  await page.evaluate(() => { const b = document.querySelector('#unlock-choices button'); if (b) b.click(); setViewMode('basic'); switchTab('perform'); }); await page.waitForTimeout(700);
  i1 = await state();
  check(i1.on === 'guitar+piano', 'and comes back after a reload', i1.on);
  await tap('guitar'); await tap('ukulele'); let i2 = await state();
  check(i2.on === 'ukulele+piano' && i2.per[0] === 'ukulele+piano', 'Uke and Piano together', i2.on);
  await tap('piano'); await tap('guitar'); let i3 = await state();
  check(i3.on === 'guitar+ukulele' && i3.per.every(p => p === 'guitar+ukulele') && i3.across === 3, 'Guitar and Uke together, still three across', JSON.stringify({ on: i3.on, across: i3.across }));
  await tap('ukulele'); await tap('guitar'); let i4 = await state();
  check(i4.on === 'guitar', 'the last one on cannot be switched off (a card with no shapes is not a choice)', i4.on);
  await tap('piano'); await tap('ukulele'); let i5 = await state();
  check(i5.on === 'guitar+ukulele+piano' && i5.per[0] === 'guitar+ukulele+piano' && i5.over <= 1, 'all three at once', i5.on);
  const studio = await page.evaluate(() => ({ studio: chordDiagramInst, row: document.querySelector('#chord-diagram-body svg') ? 1 : 0 }));
  check(studio.studio === 'guitar', "Studio's Chord Forms keeps its own one instrument", JSON.stringify(studio));
  const uk = await page.evaluate(() => document.querySelector('#forms-w-row .forms-w-d[data-inst=ukulele] svg').getAttribute('viewBox'));
  check(uk.split(' ')[2] === '120', 'Uke draws four strings', uk);
  await tap('piano'); await tap('ukulele');

  // ── Song mode
  await page.evaluate(() => {
    sections = [{ name: 'Verse', slots: [{ rootM: 60, ivs: [0, 4, 7], bars: 1 }, { rootM: 57, ivs: [0, 3, 7], bars: 1 }, { rootM: 65, ivs: [0, 4, 7], bars: 1 }, { rootM: 67, ivs: [0, 4, 7, 10], bars: 1 }], plays: 0, follow: 'repeat' }];
    curSection = 0; buildSectionTabs(); if (!globalSongMode) toggleGlobalSongMode();
  }); await page.waitForTimeout(300);
  let s = await cards();
  check(/song/.test(s.src) && s.cards.slice(0, 4).map(c => c.name).join(' ') === 'C Am F G7', 'Song on: the row is the song, in order', s.src + ' / ' + s.cards.map(c => c.name).join(' '));
  check(s.cards[0].lbl === 'Now' && s.cards[1].lbl === 'Next' && s.cards[0].on, 'Now is lit, Next beside it', s.cards.map(c => c.lbl).join(','));
  await page.evaluate(() => ftPlayStop()); await page.waitForTimeout(200);
  const seen = [];
  for (let i = 0; i < 24; i++) {
    const c = await cards(); const st = await page.evaluate(() => [songLoopActive, songCurrentSection, songCurrentSlot, nn(lastChordRoot)]);
    if (st[0] && st[2] >= 0 && c.cards.length) { const want = ['C', 'Am', 'F', 'G7'][st[2]]; seen.push(c.cards[0].name + '/' + c.cards[1].name + (c.cards[0].name === want ? '' : '!' + want)); }
    await page.waitForTimeout(400);
  }
  const uniq = [...new Set(seen)];
  check(uniq.length >= 3 && !seen.some(x => x.includes('!')), 'playing: Now follows the chord sounding, Next the one after', uniq.join(' '));
  check(uniq.some(x => x === 'G7/C'), 'at the end of the section, Next wraps round to the start', uniq.join(' '));
  await page.evaluate(() => { ftPlayStop(); if (globalSongMode) toggleGlobalSongMode(); }); await page.waitForTimeout(500);
  s = await cards();
  check(/^In /.test(s.src), 'Song off and stopped: back to the key', s.src);

  // ── Wide window
  await page.setViewportSize({ width: 820, height: 1180 }); await page.waitForTimeout(400);
  const wide = await page.evaluate(() => ({ pageW: document.documentElement.scrollWidth, vw: innerWidth }));
  check(wide.pageW <= wide.vw, 'iPad width: nothing scrolls sideways', JSON.stringify(wide));

  check(!errs.length, 'no page errors', errs.join(' | '));
  await browser.close();
  console.log(fails ? fails + ' FAILED' : 'all passed');
  process.exit(fails ? 1 : 0);
})();
