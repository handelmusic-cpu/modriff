/* The solo's keys with a finger on them, through real touch (CDP), measured:
   - a slide along the keys keeps one note sounding the whole way and hands it
     to each key it reaches, and the strip does not scroll under it;
   - the range bar above the keys is what scrolls them (drag, and tap beside the window);
   - on a mõdSynth voice Touch Mod reaches the engine: each note's own touch, and
     the routes for the destination (the sound they make: tests/mel/touch-tuned.test.js);
   - Morph on a web voice, rendered offline: a sine gains harmonics up the key,
     the same on every note, at a steady level; the keys draw its top band;
   - the Strip on a mõdSynth voice plays the patch (an engine note bent), not a sine;
   - Glide is off by default, and an untouched old default read back turns it off
     (a glide someone set is kept);
   - Live's solo panel has Keys | Strip beside the octave stepper, on one line.
   Run: node tests/mel/slide-touch.test.js   Env: CHROMIUM (a Chromium binary; Chrome otherwise) */
'use strict';
const path = require('path'), http = require('http'), fs = require('fs');
let chromium;
try { ({ chromium } = require('playwright')); }
catch (e) { ({ chromium } = require(process.env.PLAYWRIGHT || 'playwright-core')); }
const root = path.join(__dirname, '..', '..', process.env.MODRIFF_DIST ? 'dist' : '');
let fail = 0;
const ok = (c, label, detail) => { if (!c) fail++; console.log((c ? 'ok   ' : 'FAIL ') + label + (c ? '' : '  -> ' + JSON.stringify(detail))); };
function serve() {
  return new Promise(res => {
    const s = http.createServer((q, r) => {
      const p = path.join(root, decodeURIComponent(q.url.split('?')[0]));
      fs.readFile(p, (e, b) => {
        if (e) { r.writeHead(404); r.end(); return; }
        const type = p.endsWith('.html') ? 'text/html' : p.endsWith('.js') ? 'text/javascript' : p.endsWith('.json') ? 'application/json' : 'application/octet-stream';
        r.writeHead(200, { 'content-type': type }); r.end(b);
      });
    }).listen(0, '127.0.0.1', () => res(s));
  });
}

(async () => {
  const srv = await serve();
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, channel: process.env.CHROMIUM ? undefined : 'chrome',
    args: ['--autoplay-policy=no-user-gesture-required'] });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, serviceWorkers: 'block' });
  const page = await ctx.newPage();
  const errs = []; page.on('pageerror', e => errs.push(String(e)));
  await page.goto('http://127.0.0.1:' + srv.address().port + '/index.html');
  await page.getByText('Start', { exact: true }).first().tap();
  await page.evaluate(() => { setModTier('pro'); setViewMode('basic'); switchTab('perform'); });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(400);
  const cdp = await ctx.newCDPSession(page);
  const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map((p, i) => ({ x: p.x, y: p.y, id: i })) });
  const centre = sel => page.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height, top: r.top }; }, sel);

  // ── Defaults ──
  ok(await page.evaluate(() => melGlideOn === false && Math.abs(melGlideTime - 0.06) < 1e-9), 'Glide is off by default, 60 ms when turned on');
  ok(await page.evaluate(() => melModDest === 'morph'), 'Touch Mod starts on Morph');

  // ── A slide along the keys, on a web voice ──
  await page.evaluate(() => {
    setMelMode('keys'); melWave = 'sine'; modParamsFlush();
    window._sent = [];
    const orig = window.modSend;
    window.modSend = m => { if (m && m.part === 'mel') window._sent.push({ kind: m.kind, note: m.note, id: m.id, name: m.name, lag: m.lag }); return orig(m); };
    const w = document.querySelector('.mel-keys-wrap'); w.style.scrollBehavior = 'auto'; w.scrollLeft = 0;
    document.getElementById('melody-keys').scrollIntoView({ block: 'center' });
  });
  await page.waitForTimeout(150);
  await page.evaluate(() => { const w = document.querySelector('.mel-keys-wrap'); w.style.scrollBehavior = ''; });
  const keys = await page.evaluate(() => [...document.querySelectorAll('#melody-keys .mel-btn')].slice(1, 6).map(b => { const r = b.getBoundingClientRect(); return { id: b.id, x: r.left + r.width / 2, y: r.top + r.height * 0.7 }; }));
  const sl0 = await page.evaluate(() => document.querySelector('.mel-keys-wrap').scrollLeft);
  await touch('touchStart', [keys[0]]);
  const live = [];
  for (let k = 0; k < 4; k++) {
    for (let s = 1; s <= 6; s++) {
      const x = keys[k].x + (keys[k + 1].x - keys[k].x) * s / 6;
      await touch('touchMove', [{ x, y: keys[0].y - s * 2 }]);
      await page.waitForTimeout(16);
      live.push(await page.evaluate(() => Object.keys(_melLive).map(Number)));
    }
  }
  const before = await page.evaluate(() => ({ live: Object.keys(_melLive).map(Number), scroll: document.querySelector('.mel-keys-wrap').scrollLeft, held: [...document.querySelectorAll('#melody-keys .mel-btn.held')].map(b => b.id) }));
  await touch('touchEnd', []);
  await page.waitForTimeout(50);
  const slide = await page.evaluate(() => ({ notes: _sent.filter(m => m.kind === 'note').map(m => m.note), rels: _sent.filter(m => m.kind === 'release').length, after: Object.keys(_melLive).length, held: document.querySelectorAll('#melody-keys .mel-btn.held').length }));
  const want = keys.slice(0, 5).map(k => +k.id.slice(4));
  ok(JSON.stringify(slide.notes) === JSON.stringify(want), 'a slide across four keys plays each key it reaches, once', { notes: slide.notes, want });
  ok(live.every(l => l.length === 1), 'one note sounding at every step of the slide (no gap, no pile-up)', live);
  ok(before.live[0] === want[4] && before.held.length === 1 && before.held[0] === keys[4].id, 'the last key reached is the one sounding and lit', before);
  ok(Math.abs(before.scroll - sl0) < 1, 'the strip did not scroll under the slide', { sl0, now: before.scroll });
  ok(slide.after === 0 && slide.held === 0, 'lifting the finger ends the note and unlights the key', slide);
  ok(!(await page.evaluate(() => _melPolyEp)), 'a one-finger slide is not a chord (no poly episode)');

  // ── The range bar scrolls ──
  const bar = await centre('#mel-range');
  const win = await centre('#mel-range-win');
  ok(bar.h >= 20 && win.w > 0 && win.w < bar.w, 'the range bar shows the keys on screen as a window on the strip', { bar, win });
  const s0 = await page.evaluate(() => document.querySelector('.mel-keys-wrap').scrollLeft);
  await touch('touchStart', [{ x: win.x, y: bar.y }]);
  for (let s = 1; s <= 5; s++) { await touch('touchMove', [{ x: win.x + s * 12, y: bar.y }]); await page.waitForTimeout(16); }
  await touch('touchEnd', []);
  const s1 = await page.evaluate(() => document.querySelector('.mel-keys-wrap').scrollLeft);
  const win1 = await centre('#mel-range-win');
  ok(s1 - s0 > 60 && Math.abs((win1.x - win.x) - 60) < 6, 'dragging the window 60px scrolls the keys and the window follows the finger', { s0, s1, moved: win1.x - win.x });
  await touch('touchStart', [{ x: bar.x - bar.w / 2 + 4, y: bar.y }]); await touch('touchEnd', []);
  const s2 = await page.evaluate(() => document.querySelector('.mel-keys-wrap').scrollLeft);
  ok(s2 < 2, 'a tap at the left end of the bar jumps the keys to the start', { s2 });
  ok(await page.evaluate(() => Object.keys(_melLive).length === 0), 'the bar plays nothing');

  // ── mõdSynth: Touch Mod reaches the engine, per note ──
  const ready = await page.evaluate(async () => {
    await msxPlayOn('mel'); msxPickPatch('mel', 'Wide Strings');
    for (let i = 0; i < 100 && !(MSX.eng.mel && MSX.eng.mel.ready); i++) await new Promise(r => setTimeout(r, 50));
    const e = MSX.eng.mel; if (!e || !e.ready) return false;
    window._port = [];
    const pm = e.node.port.postMessage.bind(e.node.port);
    e.node.port.postMessage = m => { window._port.push(JSON.parse(JSON.stringify(m))); return pm(m); };
    setMelMode('keys'); melModOn = true; setMelModDest('morph'); modParamsFlush();
    return true;
  });
  ok(ready, 'the mõdSynth melody engine is up on Wide Strings');
  const rowsSeen = await page.evaluate(() => { const e = MSX.eng.mel; const at = MS.MOD_SOURCES.findIndex(s => s[0] === 'at'), sh = MS.MOD_DESTS.findIndex(s => s[0] === 'osc1.shape');
    return { extra: (e.extraRows || []).map(r => r.src + '>' + r.dst), pushed: (e.node.port, (window._lastRows = null)), at, sh }; });
  ok(rowsSeen.extra.includes('keytrack>flt1.cutoff') && rowsSeen.extra.includes('at>flt1.cutoff') && rowsSeen.extra.includes('at>flt1.drive'),
    'Morph adds its routes after the patch’s own: the filter put on the note, the sweep, the drive', rowsSeen.extra);
  // A matrix message that carries them reaches the engine on a setting change.
  await page.evaluate(() => { window._port.length = 0; setMelModDepth(0.8); });
  const mtx = await page.evaluate(() => { const m = window._port.filter(x => x.t === 'matrix').pop(); return m ? m.rows.filter(r => r.s === 14).length : -1; });
  ok(mtx >= 4, 'changing Depth re-sends the matrix with the touch rows in it', mtx);

  // Hold a key low, then slide up it: the engine is told this note's touch.
  await page.locator('#melody-keys').scrollIntoViewIfNeeded();
  const key = await page.evaluate(() => {
    const wrap = document.querySelector('.mel-keys-wrap').getBoundingClientRect();
    const visible = [...document.querySelectorAll('#melody-keys .mel-btn')].find(button => {
      const rect = button.getBoundingClientRect();
      const x = rect.left + rect.width / 2;
      return x > wrap.left && x < wrap.right && document.elementFromPoint(x, rect.top + rect.height * 0.96) === button;
    });
    if (!visible) throw new Error('No playable key in the viewport');
    const rect = visible.getBoundingClientRect();
    return { x: rect.left + rect.width / 2, top: rect.top, h: rect.height };
  });
  await page.waitForTimeout(200);
  await page.evaluate(() => { window._port.length = 0; });
  const yAt = f => key.top + key.h * (1 - f);
  await touch('touchStart', [{ x: key.x, y: yAt(0.04) }]);
  await page.waitForTimeout(300);
  for (let s = 1; s <= 10; s++) { await touch('touchMove', [{ x: key.x + (s % 2), y: yAt(0.04 + 0.092 * s) }]); await page.waitForTimeout(20); }
  const tmsgs = await page.evaluate(() => { const on = window._port.find(m => m.t === 'on'); return { on: on && on.id, touches: window._port.filter(m => m.t === 'touch').map(m => [m.id, +m.v.toFixed(2)]) }; });
  await touch('touchEnd', []);
  ok(tmsgs.touches.length >= 8 && tmsgs.touches.every(t => t[0] === tmsgs.on), 'every move up the key is a touch for that note’s own id', tmsgs);
  ok(tmsgs.touches.length && tmsgs.touches[0][1] < 0.1 && tmsgs.touches[tmsgs.touches.length - 1][1] > 0.9, 'the touch runs from the bottom of the key to the top', tmsgs.touches.map(t => t[1]));
  // The sound itself is measured offline (tests/mel/touch-tuned.test.js runs the
  // engine's DSP; headless Chrome's realtime output is silent). Here: Morph on
  // a web voice, the chain a sine note goes through, rendered at the level a
  // held note meets it, bottom of the key against the top, C3 against C5.
  const web = await page.evaluate(async () => {
    const out = {};
    for (const midi of [48, 72]) for (const y of [0, 1]) {
      const oc = new OfflineAudioContext(1, 32768, 48000), hz = 440 * Math.pow(2, (midi - 69) / 12);
      const o = oc.createOscillator(); o.frequency.value = hz; const g = oc.createGain(); g.gain.value = 0.115; o.connect(g);
      const m = buildMelMod(oc, 0, hz); g.connect(m.input); m.output.connect(oc.destination); m.setY(y, 0); o.start(0);
      const x = (await oc.startRendering()).getChannelData(0).slice(16384);
      const amp = k => { let re = 0, im = 0; for (let i = 0; i < x.length; i++) { const w = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / x.length), a = 2 * Math.PI * hz * k * i / 48000; re += x[i] * w * Math.cos(a); im -= x[i] * w * Math.sin(a); } return Math.hypot(re, im); };
      let rms = 0; for (const v of x) rms += v * v;
      out[midi + '/' + y] = { h3: 20 * Math.log10(amp(3) / amp(1)), rms: 10 * Math.log10(rms / x.length) };
    }
    return out;
  });
  ok(web['48/1'].h3 - web['48/0'].h3 > 20 && web['48/1'].h3 > -16,
    'Morph on a sine: the top of the key drives in harmonics (3rd up from ' + web['48/0'].h3.toFixed(0) + ' to ' + web['48/1'].h3.toFixed(0) + ' dB)', web);
  ok(Math.abs(web['48/1'].h3 - web['72/1'].h3) < 1 && Math.abs(web['48/0'].h3 - web['72/0'].h3) < 1, 'and the same on C3 and C5: the filter is tuned to the note', web);
  // The keys draw Morph's top band, and light it while the finger is in it.
  const band = await page.evaluate(() => {
    const keys = document.getElementById('melody-keys'), b = keys.querySelector('.mel-btn');
    const img = () => getComputedStyle(b).backgroundImage;
    melKeyPaintMod(b, 0.5); const low = { pop: b.classList.contains('popping'), img: img() };
    melKeyPaintMod(b, 0.9); const high = { pop: b.classList.contains('popping'), img: img() };
    b.classList.add('lit'); const lit = img(); b.classList.remove('lit');
    melKeyPaintMod(b, null); const off = b.classList.contains('popping');
    setMelModDest('wah'); const wah = keys.classList.contains('tm-pop'); setMelModDest('morph');
    return { on: keys.classList.contains('tm-pop'), low, high, lit, off, wah };
  });
  ok(band.on && /gradient/.test(band.low.img) && !band.wah, 'on Morph the keys show the top band (a gradient); on Wah they do not', band);
  ok(!band.low.pop && band.high.pop && band.high.img !== band.low.img && !band.off, 'the band lights while the finger is in it (90% up), not at 50%, and goes out on release', band);
  ok(/gradient/.test(band.lit), 'a played key keeps the band', band.lit);
  ok(Math.abs(web['48/1'].rms - web['48/0'].rms) < 4, 'the level stays within 4 dB from the bottom of the key to the top', web);
  // With modulation disabled, the patch still evolves on its own.
  await page.waitForTimeout(1500);
  await page.evaluate(() => { toggleMelMod(); window._port.length = 0; });
  await touch('touchStart', [{ x: key.x, y: yAt(0.04) }]);
  for (let step = 1; step <= 10; step++) {
    await touch('touchMove', [{ x: key.x, y: yAt(0.04 + 0.092 * step) }]);
  }
  await touch('touchEnd', []);
  const offMessages = await page.evaluate(() => window._port.map(message => message.t));
  ok(offMessages.includes('on') && !offMessages.includes('touch'), 'Touch Mod off plays the key without sending touch modulation', offMessages);
  const offRows = await page.evaluate(() => (MSX.eng.mel.extraRows || []).length);
  ok(offRows === 0, 'Touch Mod off takes its routes back out', offRows);
  await page.evaluate(() => { toggleMelMod(); });

  // ── The Strip on mõdSynth plays the patch ──
  await page.waitForTimeout(1200);
  await page.evaluate(() => { setMelMode('bend'); setBendMode('continuous'); window._port.length = 0; });
  await page.waitForTimeout(100);
  const strip = await centre('#bend-strip');
  await touch('touchStart', [{ x: strip.x - strip.w * 0.3, y: strip.y }]);
  for (let s = 1; s <= 12; s++) { await touch('touchMove', [{ x: strip.x - strip.w * 0.3 + s * strip.w * 0.04, y: strip.y - s }]); await page.waitForTimeout(20); }
  const stripState = await page.evaluate(() => ({ msx: !!(bendContOsc && bendContOsc._msx), ons: window._port.filter(m => m.t === 'on').length, bends: window._port.filter(m => m.t === 'bend').map(m => +m.v.toFixed(3)), range: MSX.eng.mel.get('voice.bendUp') }));
  await touch('touchEnd', []);
  await page.waitForTimeout(50);
  const offs = await page.evaluate(() => window._port.filter(m => m.t === 'off').length);
  ok(stripState.msx && stripState.ons >= 2, 'the Strip’s glide is an engine note on the patch, not a sine', stripState);
  ok(stripState.bends.length >= 5 && stripState.bends[stripState.bends.length - 1] > stripState.bends[0] && stripState.range === 24, 'sliding right bends it up, on a two-octave range', stripState);
  ok(offs >= 1 && await page.evaluate(() => !bendContOsc), 'letting go of the Strip ends the engine note', offs);
  await page.evaluate(() => setMelMode('keys'));

  // ── Glide: the untouched old default, read back, is off ──
  const mig = await page.evaluate(() => {
    const was = { on: melGlideOn, t: melGlideTime };
    _applySettings({ melMono: true, melGlideT: 0.12, melAuto: true, melGlideOn: true });
    const old = { on: melGlideOn, t: melGlideTime };
    _applySettings({ melMono: true, melGlideT: 0.25, melAuto: true, melGlideOn: true });
    const chosen = { on: melGlideOn, t: melGlideTime };
    melGlideOn = was.on; melGlideTime = was.t; syncMelMonoUI();
    return { old, chosen };
  });
  ok(mig.old.on === false && Math.abs(mig.old.t - 0.06) < 1e-9, 'a save holding the old default (on, 120 ms) reads back as Glide off', mig.old);
  ok(mig.chosen.on === true && Math.abs(mig.chosen.t - 0.25) < 1e-9, 'a glide someone set themselves is kept', mig.chosen);
  // ── Live's solo panel ──
  for (const [w, h] of [[390, 844], [360, 800], [320, 568]]) {
    await page.setViewportSize({ width: w, height: h });
    await page.waitForTimeout(120);
    const q = await page.evaluate(() => {
      const slot = document.querySelector('#lv-slots .lv-slot[data-mod="melody"]');
      if (!slot) return null;
      lvQShow(slot, true);
      const rows = [...slot.querySelectorAll('.lv-quick .lv-q-row')].map(r => [...r.querySelectorAll('.lv-q-b, .lv-q-val')].filter(e => !e.hidden).map(e => ({ t: e.textContent.trim(), top: Math.round(e.getBoundingClientRect().top), r: Math.round(e.getBoundingClientRect().right) })));
      const panel = slot.querySelector('.lv-quick').getBoundingClientRect();
      return { rows, right: Math.round(panel.right) };
    });
    ok(q && q.rows.length === 3, w + 'px: the panel has three rows', q);
    if (!q) continue;
    const r2 = q.rows[1], tops = new Set(r2.map(e => e.top));
    ok(r2.map(e => e.t).join(' ') === 'Oct− ' + r2[1].t + ' Oct+ Keys Strip' && tops.size === 1, w + 'px: Oct− / octave / Oct+ and Keys | Strip share one line', r2);
    ok(r2.every(e => e.r <= q.right), w + 'px: nothing on that line runs past the panel', { r2, right: q.right });
  }
  await page.setViewportSize({ width: 390, height: 844 });
  const strip2 = await page.evaluate(() => {
    const slot = document.querySelector('#lv-slots .lv-slot[data-mod="melody"]');
    const b = [...slot.querySelectorAll('.lv-quick .lv-q-b')].find(e => e.textContent.trim() === 'Strip'); b.click();
    const k = [...slot.querySelectorAll('.lv-quick .lv-q-b')].find(e => e.textContent.trim() === 'Keys');
    return { mode: melMode, stripOn: b.classList.contains('active'), keysOn: k.classList.contains('active') };
  });
  await page.waitForTimeout(50);
  const strip3 = await page.evaluate(() => { const slot = document.querySelector('#lv-slots .lv-slot[data-mod="melody"]'); const b = [...slot.querySelectorAll('.lv-quick .lv-q-b')].find(e => e.textContent.trim() === 'Strip'); return b.classList.contains('active'); });
  ok(strip2.mode === 'bend' && strip3, 'the panel’s Strip switches the solo to the Strip and lights', { strip2, strip3 });
  await page.evaluate(() => setMelMode('keys'));

  ok(errs.length === 0, 'no page errors', errs);
  console.log(fail ? fail + ' FAILED' : 'all passed');
  await browser.close(); srv.close();
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
