/* Morph's filter is tuned to the note (index.html _msxTunedRows), measured on
   the real DSP with the rows the page builds, not read off the code.

   - At one finger height the filter's peak sits on the same harmonic of
     every note, three octaves apart: the brightness, counted in harmonics of
     the note, matches within a half (it used to sit at one frequency, so
     the same height was a different harmonic on every key: ×2 to ×3).
   - Sliding up the key moves it a long way: the top of the key is at least
     twice as bright as the bottom, on every note.
   - Drive pops in the top band of the key (MEL_MOD_TOP): below it the drive
     changes nothing, at the top it changes the note plainly.
   - A patch whose Filter 1 is not a lowpass keeps the plain sweep (no tuning).

   Run: node tests/mel/touch-tuned.test.js */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..', '..');
const MS = require(path.join(ROOT, 'modsynth', 'params.js'));
require(path.join(ROOT, 'modsynth', 'patches.js'));
require(path.join(ROOT, 'modsynth', 'patches-extra.js'));
require(path.join(ROOT, 'modsynth', 'patches-modern.js'));
const ALL = MS.FACTORY_PATCHES.concat(MS.MODERN_PATCHES);
const SR = 48000;
let fail = 0;
const ok = (c, label, detail) => { if (!c) fail++; console.log((c ? 'ok   ' : 'FAIL ') + label + (c ? '' : '  -> ' + detail)); };

// The page's own functions, lifted out of index.html.
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const grab = re => { const m = re.exec(html); if (!m) throw new Error('not found: ' + re); return m[0]; };
const fnSrc = name => {
  const i = html.indexOf('function ' + name + '(');
  if (i < 0) throw new Error('no ' + name);
  let depth = 0, j = html.indexOf('{', i);
  for (let k = j; k < html.length; k++) { if (html[k] === '{') depth++; else if (html[k] === '}' && --depth === 0) return html.slice(i, k + 1); }
};
const page = { MS, Math, JSON, wants: null };
vm.createContext(page);
vm.runInContext([
  grab(/var MEL_MOD_TOP = [0-9.]+;/), grab(/var MSX_TOUCH_LFO = \{[^}]*\};/), grab(/var MSX_TUNED_LP=\{[^}]*\};/),
  fnSrc('_msxPatchUsesLfo3'), fnSrc('_msxTunedRows'), fnSrc('_msxTouchRows'),
  'function _msxTouchWants(){ return wants; }',
].join('\n'), page);

const DSP = fs.readFileSync(path.join(ROOT, 'modsynth', 'dsp.js'), 'utf8');
const SI = {}, DI = {};
MS.MOD_SOURCES.forEach((s, i) => SI[s[0]] = i); MS.MOD_DESTS.forEach((d, i) => DI[d[0]] = i);
function proc() {
  let reg = null;
  class AWP { constructor() { this.port = { onmessage: null, postMessage() {} }; } }
  const sb = { AudioWorkletProcessor: AWP, registerProcessor: (n, c) => { reg = c; }, sampleRate: SR, currentTime: 0, Math, Float32Array, Float64Array, Int32Array, Uint8Array, Array, Object, JSON, console };
  sb.globalThis = sb; vm.createContext(sb); vm.runInContext(DSP, sb);
  const pi = {}, vals = new Float32Array(MS.DSP_PARAMS.length);
  MS.DSP_PARAMS.forEach(p => { pi[p.id] = p.dspIndex; vals[p.dspIndex] = MS.toNumber(p, p.def); });
  return new reg({ processorOptions: { paramIndex: pi, paramCount: MS.DSP_PARAMS.length, paramValues: vals } });
}
function patchValues(patch) {
  const v = MS.paramDefaults();
  Object.keys(patch.values).forEach(k => { if (MS.PARAM[k]) v[k] = patch.values[k]; });
  // Each patch's matrix as mtx slots, the way the page holds it (for _msxPatchUsesLfo3).
  (patch.matrix || []).forEach((r, i) => { v['mtx' + (i + 1) + '.src'] = r[0]; v['mtx' + (i + 1) + '.via'] = r[4] || 'none'; });
  return v;
}
// One held note, Touch Mod Morph at depth d, the finger at `touch`. Returns the
// second half second of the note (after the patch's envelope has settled).
// `clean`: the same rows with the filter's drive held at nothing, to hear
// what the drive alone does.
function render(patch, note, touch, d, v, clean) {
  page.wants = { dest: 'morph', d, hz: 0, speed: false, lfo: false };
  let extra = page._msxTouchRows('mel', v);
  if (clean) extra = extra.filter(r => r.dst !== 'flt1.drive').concat([
    { src: 'keytrack', dst: 'flt1.drive', amt: -2, uni: 1, via: 'none' }, { src: 'keytrack', dst: 'flt1.drive', amt: 1, uni: 0, via: 'none' }]);
  const p = proc(), send = m => p.port.onmessage({ data: m });
  const vv = Object.assign({}, v, { 'voice.mode': 'legato', 'voice.glide': 0, 'fx.delay.mix': 0, 'fx.reverb.mix': 0, 'fx.chorus.mix': 0 });
  MS.DSP_PARAMS.forEach(q => send({ t: 'p', i: q.dspIndex, v: MS.toNumber(q, vv[q.id]) }));
  const pr = (patch.matrix || []).filter(r => r[0] !== 'none' && r[1] !== 'none' && r[2]);
  const rows = pr.map(r => ({ s: SI[r[0]], d: DI[r[1]], a: r[2], u: r[3] ? 1 : 0, v: SI[r[4]] || 0 }))
    .concat(extra.map(r => ({ s: SI[r.src], d: DI[r.dst], a: r.amt, u: r.uni, v: SI[r.via] || 0 })));
  send({ t: 'matrix', rows });
  send({ t: 'tempo', bpm: 120, beat: 0 });
  for (let m = 1; m <= MS.MACRO_COUNT; m++) send({ t: 'macro', i: m, v: patch.values['macro.' + m] || 0 });
  send({ t: 'touch', id: 7, v: touch }); send({ t: 'on', note, vel: 0.8, id: 7 });
  const L = new Float32Array(128), R = new Float32Array(128), out = [];
  for (let b = 0; b < Math.round(SR * 1.5 / 128); b++) { p.process([], [[L, R]]); for (const s of L) out.push(s); }
  return { x: Float32Array.from(out.slice(SR)), rows: extra };
}
function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
  for (let len = 2; len <= n; len <<= 1) {
    const a = -2 * Math.PI / len, wr = Math.cos(a), wi = Math.sin(a);
    for (let i = 0; i < n; i += len) { let cr = 1, ci = 0;
      for (let k = 0; k < len / 2; k++) { const ur = re[i + k], ui = im[i + k], xr = re[i + k + len / 2] * cr - im[i + k + len / 2] * ci, xi = re[i + k + len / 2] * ci + im[i + k + len / 2] * cr;
        re[i + k] = ur + xr; im[i + k] = ui + xi; re[i + k + len / 2] = ur - xr; im[i + k + len / 2] = ui - xi;
        const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t; } }
  }
}
// Brightness in harmonics of the note: the centroid of the harmonics'
// amplitudes (not power, which a saw's fundamental swamps whatever the filter
// does). Partials between harmonics (a patch's fifth) are counted at their own
// place by reading every bin, amplitude-weighted.
function centroidH(x, note) {
  const N = 16384, re = new Float64Array(N), im = new Float64Array(N);
  for (let i = 0; i < N; i++) re[i] = x[i] * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / N));
  fft(re, im);
  const mag = []; let mx = 0;
  for (let k = 1; k < N / 2; k++) { mag[k] = Math.hypot(re[k], im[k]); if (mag[k] > mx) mx = mag[k]; }
  let num = 0, den = 0;
  // Only what stands 60 dB clear of the floor: the noise of 8000 empty bins
  // would otherwise outweigh the note.
  for (let k = 1; k < N / 2; k++) { const a = mag[k] > mx * 1e-3 ? mag[k] : 0; num += a * k * SR / N; den += a; }
  return (num / den) / (440 * Math.pow(2, (note - 69) / 12));
}

for (const name of ['Glide Fifths', 'Wide Strings']) {
  const patch = ALL.find(p => p.name === name);
  if (!patch) { ok(false, name + ' exists', 'no such patch'); continue; }
  const v = patchValues(patch), d = 0.7;
  const at = {};
  for (const note of [48, 60, 72]) for (const t of [0, 0.5, 1]) at[note + '/' + t] = centroidH(render(patch, note, t, d, v).x, note);
  const line = t => [48, 60, 72].map(n => at[n + '/' + t].toFixed(1)).join(' / ');
  // Not at the very top: there the cutoff is past everything a high note's
  // oscillator puts out (C5's filter is at 20 kHz), so there is no peak left
  // to place, only the oscillator's own band limit. That limit already shows
  // half way up on a wavetable patch (Wide Strings: C5 reads a table with
  // fewer harmonics), hence a half, not a third. The old Morph was ×2 to ×3.
  for (const t of [0, 0.5]) {
    const hs = [48, 60, 72].map(n => at[n + '/' + t]);
    const spread = Math.max(...hs) / Math.min(...hs);
    ok(spread < 1.5, `${name}: at height ${t} the filter sits on the same harmonic of C3, C4 and C5 (${line(t)} harmonics)`, 'spread ×' + spread.toFixed(2));
  }
  for (const n of [48, 60, 72]) {
    const r = at[n + '/1'] / at[n + '/0'];
    ok(r > 2, `${name}: note ${n}, the top of the key is ×${r.toFixed(1)} brighter than the bottom`, 'only ×' + r.toFixed(2));
  }
  // The drive pops in the key's top band: what it changes, measured against
  // the same note with the drive held at nothing.
  const drvDb = t => { const a = render(patch, 60, t, d, v).x, b = render(patch, 60, t, d, v, true).x;
    let e = 0, p = 0; for (let i = 0; i < a.length; i++) { e += (a[i] - b[i]) ** 2; p += b[i] * b[i]; } return 10 * Math.log10(e / p + 1e-30); };
  const below = drvDb(0.6), top = drvDb(1);
  ok(below < -90, `${name}: below the band (60% up) the drive does nothing (${below.toFixed(0)} dB)`, below);
  ok(top > -16, `${name}: at the top it is heard: it changes the note by ${top.toFixed(1)} dB`, top);
}

// A patch whose first filter is not a lowpass: no tuning rows.
const v = MS.paramDefaults(); v['flt1.model'] = 'comb';
page.wants = { dest: 'morph', d: 0.7, hz: 0, speed: false, lfo: false };
const rows = page._msxTouchRows('mel', v);
ok(!rows.some(r => r.src === 'keytrack') && rows.some(r => r.dst === 'flt1.cutoff' && r.src === 'at'), 'a comb filter keeps the plain sweep', JSON.stringify(rows));
ok(page._msxTouchRows('mel', Object.assign(MS.paramDefaults(), { 'flt1.model': 'ladder4' })).length <= 16, 'Morph adds at most 16 rows (patch 16 + these fit the 32 the host holds)', '');

console.log(fail ? fail + ' failed' : 'all ok');
process.exit(fail ? 1 : 0);
