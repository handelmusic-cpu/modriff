// Run after npm run build. Exercises the shipped page, including real clicks,
// independent scrolling, the expanded chord editor and Live/Studio remounting.
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const assert = require('node:assert/strict');
const web = process.env.WEB === '1';
const root = path.resolve(__dirname, web ? '../../dist-web/play' : '../../dist');
(async () => {
 const server = http.createServer((q,r) => {
  const file = path.join(root, decodeURIComponent(q.url.split('?')[0] === '/' ? '/index.html' : q.url.split('?')[0]));
  fs.readFile(file, (e,b) => { r.writeHead(e ? 404 : 200, {'Content-Type':file.endsWith('.html')?'text/html':file.endsWith('.js')?'text/javascript':'application/octet-stream'}); r.end(e?'':b); });
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser = await chromium.launch({headless:true, ...(process.env.CHROMIUM ? {executablePath:process.env.CHROMIUM} : {})});
 try {
  const page = await browser.newPage({viewport:{width:1460,height:810}});
  await page.addInitScript(web=>{ if(!web) window.__modMacApp=true; localStorage.setItem('modo-view-mode','basic'); }, web);
  await page.goto(`http://127.0.0.1:${server.address().port}`);
  await page.locator('.unlock-btn').first().click();
  await page.waitForTimeout(700);
  const measure = () => page.evaluate(()=>{
   const box=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,bottom:r.bottom}};
   const lanes=[...document.querySelectorAll('.mac-live-lane')];
   return {lanes:lanes.map(box),styles:box(document.querySelector('.lv-slot[data-mod="styles"]')),
    slots:[...document.querySelectorAll('#lv-slots .lv-slot')].map(e=>e.dataset.mod),
    transport:box(document.querySelector('#perf-bar')),board:box(document.querySelector('#lv-slots')),
    pageOverflow:document.documentElement.scrollWidth>innerWidth,
    pads:[...document.querySelectorAll('#lv-slots .ps-pad')].filter(e=>e.offsetHeight).map(e=>e.offsetHeight)};
  });
  let m = await measure();
  assert.equal(m.lanes.length,2); assert(m.board.w > 1460*.9);
  assert(m.lanes[1].x > m.lanes[0].x+m.lanes[0].w);
  assert(m.lanes.every(l=>!m.transport.h || l.bottom <= m.transport.y+1));   // rail-desk: the transport is in the rail, #perf-bar has no box
  assert(m.pads.every(h=>h===104)); assert(!m.pageOverflow);
  const before=m.styles;
  await page.locator('.lv-slot[data-mod="chords"] .lv-cb').click();      // the widget's sheet (1.9; it was "All chords controls")
  assert(await page.locator('.lv-slot.lv-sheet').count()===1);
  await page.locator('.lv-sh-done').click();
  m=await measure(); assert.deepEqual(m.styles,before);
  assert.equal(await page.locator('#chords-main').evaluate(e=>getComputedStyle(e).display),'block');
  const scrolling=await page.evaluate(()=>{
   const a=document.querySelector('.mac-live-lane'), b=a.nextElementSibling;
   a.scrollTop=160; return {a:a.scrollTop,b:b.scrollTop,overflow:a.scrollHeight>a.clientHeight};
  });
  assert(scrolling.overflow && scrolling.a>0 && scrolling.b===0);
  await page.evaluate(()=>setViewMode('advanced'));
  assert.equal(await page.locator('#lv-slots .lv-slot').count(),0);
  await page.evaluate(()=>setViewMode('basic'));
  assert.equal(await page.locator('#lv-slots .lv-slot').count(),8);
  assert.equal(await page.locator('#pf-chords-panel').count(),1);
  await page.evaluate(()=>document.querySelector('.mac-live-lane').scrollTop=0);
  await page.locator('#chords-diatonic .btn-tri').first().click();
  console.log('ok desktop: 2 lanes; band stays put with chord editor open; independent scroll; 8 widgets survive Studio round trip; chord click');
  for(const width of [1000,1280,1920,820]) {
   await page.setViewportSize({width,height:810}); m=await measure(); assert(!m.pageOverflow,`horizontal overflow at ${width}`);
   if(width>=1000) assert(m.lanes.every(l=>!m.transport.h || l.bottom<=m.transport.y+1));
  }
  // A windowed (not full-screen) Mac or desktop-browser window is never laid out as the iPhone Duo: 800-1100 x 560-759 matched the Duo's
  // query, which split the window between Live and Studio and squeezed Live's three columns to a third of it (controls overlapped
  // and dropped out). It gets rail-desk (1000+ wide, 640+ tall) or the bottom-bar page, and Live keeps two readable lanes.
  for(const [width,height] of [[1000,700],[1100,600],[1100,700],[900,640],[800,600],[768,600]]) {
   await page.setViewportSize({width,height}); m=await measure();
   const cls=await page.evaluate(()=>document.documentElement.className);
   assert(!/rail-wide/.test(cls) || /rail-desk/.test(cls), `Duo frame at ${width}x${height}: ${cls}`);
   assert(!m.pageOverflow,`horizontal overflow at ${width}x${height}`);
   if(width>=1000) { assert.equal(m.lanes.length,2,`lanes at ${width}x${height}`); assert(m.lanes.every(l=>l.w>=340),`lane squeezed at ${width}x${height}: ${m.lanes.map(l=>Math.round(l.w))}`); }
  }
  // The windowed Mac app runs the web view under its title bar, so env(safe-area-inset-top) is the bar's height (about 41 pt; 0 full
  // screen). The rail's fixed offsets ignored it: Play covered the MORE tab and the page began under the bar. --sat is that inset,
  // set here by hand because a browser has no title bar. Nothing may sit under the bar and the rail's rows may not overlap.
  await page.addStyleTag({content:':root{--sat:41px !important}'});
  for(const [width,height] of [[1100,700],[1430,835],[1000,700]]) {
   await page.setViewportSize({width,height}); await page.evaluate(()=>window.dispatchEvent(new Event('resize'))); await page.waitForTimeout(150);
   const r=await page.evaluate(()=>{ const bx=e=>{const b=e.getBoundingClientRect();return {top:b.top,bottom:b.bottom}};
    return {desk:document.documentElement.classList.contains('rail-desk'), more:bx(document.querySelector('.tab-bar .tab-more')), play:bx(document.querySelector('#ft-playstop-btn')),
     lanes:[...document.querySelectorAll('.mac-live-lane')].map(e=>e.getBoundingClientRect().top)}; });
   assert(r.desk,`rail-desk at ${width}x${height} with a 41 px inset`);
   assert(r.play.top>=r.more.bottom-1,`Play (${r.play.top}) covers MORE (${r.more.bottom}) at ${width}x${height}`);
   assert(r.lanes.every(t=>t>=41),`Live starts under the title bar at ${width}x${height}: ${r.lanes}`);
  }
  await page.setViewportSize({width:1100,height:660}); await page.evaluate(()=>window.dispatchEvent(new Event('resize'))); await page.waitForTimeout(150);
  assert(!(await page.evaluate(()=>document.documentElement.classList.contains('rail-desk'))),'660 tall minus a 41 px bar is under the rail\'s 640: bottom-bar page');
  await page.setViewportSize({width:1460,height:810});
  await page.addStyleTag({content:':root{--sat:0px !important}'});
  if(process.env.SCREENSHOT) await page.screenshot({path:process.env.SCREENSHOT});
  const phone=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  await phone.goto(`http://127.0.0.1:${server.address().port}`);
  await phone.locator('.unlock-btn').first().click();
  assert.equal(await phone.locator('.mac-live-lane').count(),0);
  assert.equal(await phone.locator('#lv-slots > .lv-slot').count(),8);
  assert(await phone.locator('#lv-slots').evaluate(e=>e.offsetWidth<=390));
  console.log('ok resize: 820, 1000, 1280, 1920px; iPhone keeps the original single column');
 } finally { await browser.close(); server.close(); }
})().catch(e=>{console.error(e);process.exitCode=1});
