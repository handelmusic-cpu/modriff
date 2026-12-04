/* The mõdSynth load governor (msxGovern) in the app: a part the native engine plays is governed by what the
   engine reports for it (synthLoad: seconds rendering and frames made, two readings apart), not by the
   worklet left standing in for it on WebKit's thread, which renders into nothing. Before this the stand-ins'
   loads stepped every part down to 6 notes, then 4, for work nobody heard.
   - a native part with a busy stand-in and a quiet engine stays at full quality;
   - the engine's own load past the line steps it down;
   - before the engine's first two readings a native part counts nothing;
   - a binary from before synthLoad (it refuses the call) falls back to the worklet's load;
   - a part the page plays itself is governed by its worklet, as it always was.
   Run: node tests/modsynth/governor-native.test.js   Env: CHROMIUM, PLAYWRIGHT */
'use strict';
const path = require('path'), http = require('http'), fs = require('fs');
let chromium;
try { ({ chromium } = require('playwright')); }
catch (e) { try { ({ chromium } = require('playwright-core')); }
  catch (e2) { ({ chromium } = require(process.env.PLAYWRIGHT || '/opt/node22/lib/node_modules/playwright')); } }
const root = path.join(__dirname, '..', '..');
let fail = 0;
const ok = (c, label, detail) => { if (!c) fail++; console.log((c ? 'ok   ' : 'FAIL ') + label + (c ? '' : '  -> ' + detail)); };
function serve() {
  return new Promise(res => {
    const s = http.createServer((q, r) => {
      const p = path.join(root, decodeURIComponent(q.url.split('?')[0]));
      fs.readFile(p, (e, b) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': p.endsWith('.html') ? 'text/html' : 'application/octet-stream' }); r.end(b); } });
    }).listen(0, '127.0.0.1', () => res(s));
  });
}

(async () => {
  const srv = await serve();
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage();
  const errs = []; page.on('pageerror', e => errs.push(String(e)));
  await page.goto('http://127.0.0.1:' + srv.address().port + '/index.html'); await page.waitForTimeout(1200);
  const r = await page.evaluate(async () => {
    const tick = () => new Promise(res => setTimeout(res, 0));
    const sr = 48000, sweep = 2 * sr;       // a sweep is 2 s of audio
    let frames = 0, secs = [0, 0, 0, 0, 0, 0, 0, 0], nativeLoad = 0.05, refuse = false;
    // The host, as the plugin answers: the chord (slot 0) costs `nativeLoad` of real time.
    MODNAT.plugin = { synthLoad: () => {
      if (refuse) return Promise.reject(new Error('not implemented'));
      frames += sweep; secs = secs.slice(); secs[0] += nativeLoad * sweep / sr;
      return Promise.resolve({ seconds: secs, frames, sampleRate: sr });
    } };
    const stand = { ready: true, asleep: false, load: 0.9 };   // the stand-in worklet: busy, and unheard
    const fresh = () => {
      Object.keys(MSX.eng).forEach(k => delete MSX.eng[k]);
      Object.keys(MODNAT.attached).forEach(k => delete MODNAT.attached[k]);
      MODNAT_LOAD.prev = null; MODNAT_LOAD.load = {}; MODNAT_LOAD.ok = null;
      MSX_GOV.level = 0; MSX_GOV.quiet = 0;
    };
    const run = async n => { const levels = []; for (let i = 0; i < n; i++) { msxGovern(); await tick(); levels.push(MSX_GOV.level); } return levels; };
    const o = {};

    fresh(); MSX.eng.chord = stand; MODNAT.attached.chord = { port: {} };
    o.firstSweep = (msxGovern(), MSX_GOV.total);                 // no reading yet: nothing counted
    await tick();
    o.quiet = await run(4);
    o.quietTotal = MSX_GOV.total;
    o.state = msxGovState().loads.chord;

    nativeLoad = 0.6; o.busy = await run(2);

    fresh(); refuse = true; MSX.eng.chord = stand; MODNAT.attached.chord = { port: {} };
    o.oldBinary = await run(3); o.oldOk = MODNAT_LOAD.ok;
    refuse = false;

    fresh(); nativeLoad = 0.05; MSX.eng.chord = stand;           // not handed to the host: the web plays it
    o.web = await run(2);
    fresh();
    return o;
  });
  ok(r.firstSweep === 0, 'before the engine has answered twice, a native part counts nothing (not its stand-in)', JSON.stringify(r));
  ok(r.quiet.every(l => l === 0) && Math.abs(r.quietTotal - 0.05) < 1e-6, 'a busy stand-in with a quiet engine stays at full quality, at the engine\'s load', JSON.stringify([r.quiet, r.quietTotal]));
  ok(r.state && r.state.native === true && Math.abs(r.state.governed - 0.05) < 1e-3 && r.state.load === 0.9, 'msxGovState says which load governs a part', JSON.stringify(r.state));
  ok(r.busy[r.busy.length - 1] >= 1, 'the engine\'s own load past the line steps it down', JSON.stringify(r.busy));
  ok(r.oldOk === false && r.oldBinary[r.oldBinary.length - 1] >= 1, 'a binary without synthLoad falls back to the worklet\'s load', JSON.stringify([r.oldOk, r.oldBinary]));
  ok(r.web[r.web.length - 1] >= 1, 'a part the page plays itself is governed by its worklet, as before', JSON.stringify(r.web));
  ok(errs.length === 0, 'no page errors', errs.join(' | '));
  await browser.close(); srv.close();
  console.log(fail ? fail + ' failed' : 'all passed');
  process.exit(fail ? 1 : 0);
})();
