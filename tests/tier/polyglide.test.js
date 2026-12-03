/* Polyphonic glide (the chords' Glide) is the Studio Pack's (FREE_LIMITS.polyGlide), measured on the page.

   Free: the Glide button is drawn locked and a tap leaves Glide off and says which pack it is; a Glide that
   ARRIVES on (a saved setup) is kept but sounds without the slide, and the button reads OFF. The solo's glide
   (one note at a time) stays free. With the Studio Pack the saved Glide sounds and the button works, and
   buying the pack mid-session turns the kept Glide on in the engines without touching anything.

   Run (repo served, Chromium available):
     python3 -m http.server 8777 --bind 127.0.0.1 &
     node tests/tier/polyglide.test.js
   Env: URL, CHROMIUM, PLAYWRIGHT. */
'use strict';
let chromium;
try { ({ chromium } = require('playwright')); }
catch (e) {
  try { ({ chromium } = require('playwright-core')); }
  catch (e2) { ({ chromium } = require(process.env.PLAYWRIGHT || '/opt/node22/lib/node_modules/playwright')); }
}
const URL = process.env.URL || 'http://127.0.0.1:8777/index.html';
let fails = 0;
const check = (ok, what, got) => { console.log((ok ? 'PASS ' : 'FAIL ') + what + (got !== undefined && got !== '' ? '  (' + got + ')' : '')); if (!ok) fails++; };

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, args: ['--autoplay-policy=no-user-gesture-required', '--no-sandbox'] });
  const ctx = await browser.newContext({ viewport: { width: 430, height: 900 } });
  const page = await ctx.newPage();
  const errs = []; page.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await page.goto(URL); await page.evaluate(() => { localStorage.clear(); localStorage.setItem('modo-dev-tier', 'free'); });
  await page.goto(URL); await page.waitForTimeout(1500);
  await page.click(`button[onclick="unlockAudio('blank')"]`); await page.waitForTimeout(1500);
  const state = () => page.evaluate(() => {
    modParamsFlush();
    const b = document.getElementById('glide-btn');
    return { on: chordGlideOn, heard: !!_wp('chord.glide'), text: b.textContent, locked: b.classList.contains('tier-locked'), mod: b.getAttribute('data-mod'),
             slider: document.getElementById('glide-time').disabled };
  });

  await page.evaluate(() => { setModOwned([]); });
  let s = await state();
  check(!s.on && s.locked && s.mod === 'studio', 'free: the chords’ Glide is drawn locked to the Studio Pack', JSON.stringify(s));
  const said = await page.evaluate(() => { const seen = []; const mt = window.majorToast; window.majorToast = (m, o) => { seen.push(String(m)); return mt(m, o); };
    toggleChordGlide(); window.majorToast = mt; return seen; });
  s = await state();
  check(!s.on && !s.heard, 'free: a tap leaves Glide off', JSON.stringify(s));
  check(said.length === 1 && /Studio Pack/.test(said[0]), 'and says it is the Studio Pack’s', said.join(' | '));

  // A setup saved with Glide on arrives.
  await page.evaluate(() => { _applySettings({ glideOn: true, glideT: 0.3 }); });
  s = await state();
  check(s.on && !s.heard && s.text === 'Glide: OFF' && s.slider, 'free: a saved Glide is kept, plays without the slide and reads OFF', JSON.stringify(s));

  // The solo's glide is one note at a time, and free.
  const mel = await page.evaluate(() => { const was = melGlideOn; melGlideOn = false; toggleMelGlide(); const on = melGlideOn; melGlideOn = was; syncMelMonoUI(); return on; });
  check(mel === true, 'free: the solo’s glide still switches on');

  // The pack arrives mid-session: the kept Glide sounds with nothing touched.
  await page.evaluate(() => { setModOwned(['studio']); });
  s = await state();
  check(s.on && s.heard && s.text === 'Glide: ON' && !s.locked && !s.slider, 'Studio Pack: the kept Glide sounds, unlocked, its time slider live', JSON.stringify(s));
  check(await page.evaluate(() => Math.abs(_wp('chord.glideTime') - 0.3) < 1e-9), 'and with its saved time');
  await page.evaluate(() => toggleChordGlide());
  s = await state();
  check(!s.on && !s.heard, 'Studio Pack: the button turns it off', JSON.stringify(s));
  await page.evaluate(() => toggleChordGlide());
  s = await state();
  check(s.on && s.heard, 'and on again', JSON.stringify(s));

  // Losing the pack (a refund) takes the slide away again but keeps the choice.
  await page.evaluate(() => { setModOwned([]); });
  s = await state();
  check(s.on && !s.heard && s.locked, 'without the pack again: kept, silent, locked', JSON.stringify(s));

  check(errs.length === 0, 'no page errors', errs.join(' | '));
  await browser.close();
  console.log(fails ? fails + ' failed' : 'all passed');
  process.exit(fails ? 1 : 0);
})();
