// Run after npm run build. Cmd + number plays the Borrowed row, Cmd+Option + number the Secondary Dominants row;
// Option alone still switches tabs; the chord is released by the digit's keyup and by Cmd's.
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '../../dist');
(async () => {
 const server = http.createServer((q,r) => {
  const file = path.join(root, decodeURIComponent(q.url.split('?')[0] === '/' ? '/index.html' : q.url.split('?')[0]));
  fs.readFile(file, (e,b) => { r.writeHead(e ? 404 : 200, {'Content-Type':file.endsWith('.html')?'text/html':file.endsWith('.js')?'text/javascript':'application/octet-stream'}); r.end(e?'':b); });
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser = await chromium.launch({headless:true, ...(process.env.CHROMIUM ? {executablePath:process.env.CHROMIUM} : {})});
 try {
  const page = await browser.newPage({viewport:{width:1300,height:800}});
  await page.addInitScript(()=>{ window.__modMacApp=true; localStorage.setItem('modo-view-mode','advanced'); });
  await page.goto(`http://127.0.0.1:${server.address().port}`);
  await page.locator('.unlock-btn').first().click();
  await page.waitForTimeout(700);
  await page.evaluate(()=>{
   window.__calls=[]; window.__rel=[];
   const t=window.triggerChordWithVariant, i=window._triggerChordImmediate, r=window.releaseSustainedChord;
   window.triggerChordWithVariant=function(rm,tq,t7,f){ __calls.push(['tri',rm,tq,t7,f]); return t.apply(this,arguments); };
   window._triggerChordImmediate=function(rm,tq,t7,f,p,ext){ __calls.push(['imm',rm,tq,t7,f,ext]); return i.apply(this,arguments); };
   window.releaseSustainedChord=function(id){ __rel.push(id); return r.apply(this,arguments); };
  });
  const lists = await page.evaluate(()=>({root:rootMidi(), bor:getAllBorrowed(mode).map(b=>[b.label,b.semis,b.type7]), sec:getSecDoms(mode).map(b=>[b.label,b.semis])}));
  console.log('borrowed', lists.bor.length, 'secdom', lists.sec.length);
  // Cmd+1 -> first borrowed chord, released by the digit's keyup
  await page.keyboard.down('Meta'); await page.keyboard.down('Digit1');
  let c = await page.evaluate(()=>__calls.slice());
  assert.equal(c.filter(x=>x[0]==='tri').length,1); c=c.filter(x=>x[0]==='tri'); assert.equal(c[0][1], lists.root+lists.bor[0][1]); assert.equal(c[0][3], lists.bor[0][2]);
  assert.equal(await page.locator('#chords-borrowed').evaluate(e=>e.children[0].classList.contains('kb-active')), true);
  await page.keyboard.up('Digit1');
  assert.equal(await page.evaluate(()=>__rel.length),1);
  assert.equal(await page.locator('#chords-borrowed').evaluate(e=>e.children[0].classList.contains('kb-active')), false);
  // Cmd+3 with Shift = the 7th; macOS sends no digit keyup under Cmd, so Cmd's own keyup must release it
  await page.keyboard.down('Shift'); await page.keyboard.down('Digit3');
  c = (await page.evaluate(()=>__calls.slice(2)));
  assert.equal(c.filter(x=>x[0]==='tri').length,0); assert.equal(c.length,1); assert.equal(c[0][0],'imm'); assert.equal(c[0][5],'7th'); assert.equal(c[0][1], lists.root+lists.bor[2][1]);
  await page.keyboard.up('Shift');
  await page.keyboard.up('Meta');
  assert.equal(await page.evaluate(()=>__rel.length),2, 'Cmd keyup releases a chord whose digit keyup never came');
  // Cmd+Option+2 -> second secondary dominant (dominant seventh quality)
  await page.keyboard.down('Meta'); await page.keyboard.down('Alt'); await page.keyboard.down('Digit2');
  c = (await page.evaluate(()=>__calls.slice(3))).filter(x=>x[0]==='tri'); assert.equal(c.length,1); assert.equal(c[0][1], lists.root+lists.sec[1][1]); assert.equal(c[0][4],'dom'); assert.equal(c[0][3],'dom7');
  await page.keyboard.up('Digit2'); await page.keyboard.up('Alt'); await page.keyboard.up('Meta');
  assert.equal(await page.evaluate(()=>__rel.length),3);
  // A number past the end of the row plays nothing
  const n = await page.evaluate(()=>__calls.length);
  await page.keyboard.down('Meta'); await page.keyboard.down('Alt'); await page.keyboard.down('Digit9');
  await page.keyboard.up('Digit9'); await page.keyboard.up('Alt'); await page.keyboard.up('Meta');
  assert.equal(await page.evaluate(()=>__calls.length), n);
  // Option alone still goes to a tab; plain 1 still plays the diatonic chord
  await page.keyboard.down('Alt'); await page.keyboard.down('Digit2'); await page.keyboard.up('Digit2'); await page.keyboard.up('Alt');
  assert.equal(await page.evaluate(()=>__calls.length), n);
  await page.keyboard.press('Digit1');
  assert.equal((await page.evaluate(k=>__calls.slice(k), n)).filter(x=>x[0]==='tri').length, 1);
  console.log('ok: Cmd+number borrowed, Cmd+Option+number secondary dominants, Shift 7th, released by digit or Cmd, Option+number untouched');
 } finally { await browser.close(); server.close(); }
})().catch(e=>{ console.error(e); process.exit(1); });
