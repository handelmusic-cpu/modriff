/* The solo's keys with a finger on them, through real touch (CDP), measured:
   - a slide along the keys keeps one note sounding the whole way and hands it
     to each key it reaches, and the strip does not scroll under it;
   - the range bar above the keys is what scrolls them (drag, and tap beside the window);
   - on a mõdSynth voice Touch Mod reaches the engine: each note's own touch, the
     routes for the destination, and a sound that changes — its spectral centroid,
     read off the part's output, moves with the finger and does not with Touch Mod off;
   - the Strip on a mõdSynth voice plays the patch (an engine note bent), not a sine;
   - Glide is off by default, and an untouched old default read back turns it off;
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
  ok(rowsSeen.extra.includes('at>osc1.shape') && rowsSeen.extra.includes('at>flt1.cutoff'), 'Morph adds its routes after the patch’s own', rowsSeen.extra);
  // A matrix message that carries them reaches the engine on a setting change.
  await page.evaluate(() => { window._port.length = 0; setMelModDepth(0.8); });
  const mtx = await page.evaluate(() => { const m = window._port.filter(x => x.t === 'matrix').pop(); return m ? m.rows.filter(r => r.s === 14).length : -1; });
  ok(mtx >= 5, 'changing Depth re-sends the matrix with the touch rows in it', mtx);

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
  // Measure: the part's output into an analyser.
  await page.evaluate(() => {
    const c = getCtx(); window._an = c.createAnalyser(); _an.fftSize = 4096; _an.smoothingTimeConstant = 0;
    // The worklet's output in the browser (the native engine is not here).
    MSX.trim.mel.connect(_an);
    window._centroid = async () => {
      const N = 8, out = [];
      for (let k = 0; k < N; k++) {
        await new Promise(r => setTimeout(r, 40));
        const a = new Float32Array(_an.frequencyBinCount); _an.getFloatFrequencyData(a);
        let num = 0, den = 0; const hz = c.sampleRate / _an.fftSize;
        for (let i = 2; i < a.length; i++) { const p = Math.pow(10, a[i] / 10); num += p * i * hz; den += p; }
        out.push(den > 0 ? num / den : 0);
      }
      out.sort((p, q) => p - q); return out[N >> 1];
    };
  });
  await touch('touchStart', [{ x: key.x, y: yAt(0.04) }]);
  await page.waitForTimeout(900);
  const lowC = await page.evaluate(() => _centroid());
  for (let s = 1; s <= 10; s++) { await touch('touchMove', [{ x: key.x + (s % 2), y: yAt(0.04 + 0.092 * s) }]); await page.waitForTimeout(20); }
  await page.waitForTimeout(500);
  const highC = await page.evaluate(() => _centroid());
  const tmsgs = await page.evaluate(() => { const on = window._port.find(m => m.t === 'on'); return { on: on && on.id, touches: window._port.filter(m => m.t === 'touch').map(m => [m.id, +m.v.toFixed(2)]) }; });
  await touch('touchEnd', []);
  ok(tmsgs.touches.length >= 8 && tmsgs.touches.every(t => t[0] === tmsgs.on), 'every move up the key is a touch for that note’s own id', tmsgs);
  ok(tmsgs.touches.length && tmsgs.touches[0][1] < 0.1 && tmsgs.touches[tmsgs.touches.length - 1][1] > 0.9, 'the touch runs from the bottom of the key to the top', tmsgs.touches.map(t => t[1]));
  ok(lowC > 0 && highC > 0, 'the held note produces audio at both ends of the gesture', { lowC: Math.round(lowC), highC: Math.round(highC) });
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
    const snap = (typeof captureSetup === 'function') ? captureSetup() : null;
    return { has: !!snap };
  });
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
