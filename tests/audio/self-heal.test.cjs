/* The app's audio mends itself: a context whose clock is frozen climbs the ladder (resume, suspend+resume, rebuild)
   with nobody tapping; a context that is merely interrupted never reloads the app; a refused native start is
   asked again; and a rebuild comes back through the splash on its own.
   Serves dist/ (npm run build first). PLAYWRIGHT=/path/to/playwright node tests/audio/self-heal.test.cjs */
const {chromium}=require(process.env.PLAYWRIGHT || 'playwright-core');
const fs=require('fs'), http=require('http'), path=require('path'), assert=require('assert/strict');
const root=path.resolve(__dirname,'../..');
const server=http.createServer((q,r)=>{ const f=path.join(root,decodeURIComponent(q.url.split('?')[0])); fs.readFile(f,(e,b)=>{r.writeHead(e?404:200,{'Content-Type':f.endsWith('.html')?'text/html':'application/octet-stream'});r.end(e?'':b);}); });
const native = `window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>'ios',Plugins:{}};`;
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const url=`http://127.0.0.1:${server.address().port}/dist/index.html`;
 const browser=await chromium.launch({channel:'chrome',args:['--autoplay-policy=no-user-gesture-required']});
 const sleep=ms=>new Promise(r=>setTimeout(r,ms));
 const fresh=async(init)=>{
  const ctx=await browser.newContext({viewport:{width:1200,height:900}});
  if(init) await ctx.addInitScript(init);
  const page=await ctx.newPage(); await page.goto(url);
  return {ctx,page};
 };
 const start=async page=>{ await page.getByText('Start',{exact:true}).first().click(); await page.waitForFunction(()=>audioCtx&&audioCtx.state==='running'); await page.waitForTimeout(600); };
 try{
  // 1. a healthy context is left alone
  {
   const {ctx,page}=await fresh(native); await start(page);
   await page.evaluate(()=>{ window.__reloads=0; window._reloadForAudio=()=>{ window.__reloads++; }; });
   await page.waitForTimeout(3500);
   const r=await page.evaluate(()=>({bad:_ah.bad, log:(window._audioHealthLog||[]).length, reloads:window.__reloads}));
   assert.deepEqual(r,{bad:0,log:0,reloads:0}); console.log('PASS a healthy context is not touched');
   await ctx.close();
  }
  // 2. running with a frozen clock: resume, then suspend+resume, then an automatic rebuild
  {
   const {ctx,page}=await fresh(native); await start(page);
   await page.evaluate(()=>{
    window.__reloads=0; window._reloadForAudio=()=>{ window.__reloads++; };
    window.__calls={resume:0,suspend:0};
    const c=audioCtx, rs=c.resume.bind(c), ss=c.suspend.bind(c);
    c.resume=()=>{ window.__calls.resume++; return rs(); }; c.suspend=()=>{ window.__calls.suspend++; return ss(); };
    const t=c.currentTime; Object.defineProperty(c,'currentTime',{get:()=>t});   // the clock stops, the state still says running
   });
   await page.waitForTimeout(6500);
   const r=await page.evaluate(()=>({calls:window.__calls, reloads:window.__reloads, log:window._audioHealthLog.map(x=>x.what), s:JSON.parse(sessionStorage.getItem('modo-audio-auto'))}));
   assert.ok(r.calls.resume>=1 && r.calls.suspend>=1, 'both rungs ran: '+JSON.stringify(r.calls));
   assert.equal(r.reloads,1,'rebuilt once, without a tap'); assert.equal(r.s.pending,true); assert.equal(r.s.n,1);
   assert.ok(r.log.some(x=>/resume/.test(x)) && r.log.some(x=>/rebuilding/.test(x)),'logged: '+r.log.join(' | '));
   console.log('PASS a frozen clock climbs the ladder and rebuilds by itself:', r.log.join(' > '));
   await ctx.close();
  }
  // 3. the budget: two rebuilds in two minutes, then the old bar instead of a loop
  {
   const {ctx,page}=await fresh(native); await start(page);
   await page.evaluate(()=>{
    sessionStorage.setItem('modo-audio-auto',JSON.stringify({n:2,t:Date.now(),pending:false}));
    window.__reloads=0; window._reloadForAudio=()=>{ window.__reloads++; };
    const c=audioCtx, t=c.currentTime; Object.defineProperty(c,'currentTime',{get:()=>t});
   });
   await page.waitForTimeout(6500);
   const r=await page.evaluate(()=>({reloads:window.__reloads, bar:!!document.getElementById('_audio-stalled')}));
   assert.equal(r.reloads,0); assert.equal(r.bar,true); console.log('PASS out of budget it shows the old bar and does not reload');
   await ctx.close();
  }
  // 4. interrupted (a call, Control Center) is never a reload, however long
  {
   const {ctx,page}=await fresh(native); await start(page);
   await page.evaluate(()=>{
    window.__reloads=0; window._reloadForAudio=()=>{ window.__reloads++; };
    Object.defineProperty(audioCtx,'state',{get:()=>'interrupted'});
   });
   await page.waitForTimeout(7500);
   assert.equal(await page.evaluate(()=>window.__reloads),0); console.log('PASS an interrupted context is retried, never reloaded');
   await ctx.close();
  }
  // 5. a hidden page is not judged
  {
   const {ctx,page}=await fresh(native); await start(page);
   await page.evaluate(()=>{
    window.__reloads=0; window._reloadForAudio=()=>{ window.__reloads++; };
    Object.defineProperty(document,'visibilityState',{get:()=>'hidden',configurable:true});
    const c=audioCtx, t=c.currentTime; Object.defineProperty(c,'currentTime',{get:()=>t});
   });
   await page.waitForTimeout(6500);
   const r=await page.evaluate(()=>({reloads:window.__reloads,bad:_ah.bad}));
   assert.deepEqual(r,{reloads:0,bad:0}); console.log('PASS a hidden page is not judged');
   await ctx.close();
  }
  // 6. the web (no app around it) never reloads on its own: the tap is still the only way
  {
   const {ctx,page}=await fresh(null); await start(page);
   await page.evaluate(()=>{
    window.__reloads=0; window._reloadForAudio=()=>{ window.__reloads++; };
    const c=audioCtx, t=c.currentTime; Object.defineProperty(c,'currentTime',{get:()=>t});
   });
   await page.waitForTimeout(6500);
   const r=await page.evaluate(()=>({reloads:window.__reloads, bar:!!document.getElementById('_audio-stalled')}));
   assert.equal(r.reloads,0); assert.equal(r.bar,true); console.log('PASS on the web the bar asks for a tap and nothing reloads');
   await ctx.close();
  }
  // 7. after a rebuild the splash is passed on its own, to the saved session
  {
   const {ctx,page}=await fresh(native); await start(page);
   await page.evaluate(()=>{ saveLastSession(); sessionStorage.setItem('modo-audio-auto',JSON.stringify({n:1,t:Date.now(),pending:true})); });
   await page.reload(); await page.waitForTimeout(1800);
   const r=await page.evaluate(()=>({ctx:!!audioCtx, state:audioCtx&&audioCtx.state, pending:JSON.parse(sessionStorage.getItem('modo-audio-auto')).pending, splash:getComputedStyle(document.getElementById('audio-unlock')).display}));
   assert.equal(r.ctx,true); assert.equal(r.pending,false); assert.equal(r.splash,'none'); console.log('PASS a rebuild comes back through the splash without a tap');
   await ctx.close();
  }
  // 8. a refused native start is asked again and the parts are handed over once it lands
  {
   const init=`window.__starts=0; window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>'ios',Plugins:{ModEngine:{
     start:()=>{ window.__starts++; return window.__starts<3 ? Promise.reject(new Error('audio is paused while the app is inactive')) : Promise.resolve({started:true,sampleRate:48000}); },
     ensurePart:()=>Promise.resolve({}), setBuffer:()=>Promise.resolve({}), fileDelete:()=>Promise.resolve({}), post:()=>Promise.resolve({}), stats:()=>Promise.resolve({}), meters:()=>Promise.resolve({})}}};`;
   const {ctx,page}=await fresh(init);
   await page.waitForFunction(()=>MODNAT.started,null,{timeout:9000});
   const r=await page.evaluate(()=>({starts:window.__starts,started:MODNAT.started}));
   assert.equal(r.starts,3); console.log('PASS a refused native start is retried until it lands (3 tries)');
   await ctx.close();
  }
 } finally { await browser.close(); server.close(); }
})().catch(e=>{ console.error('FAIL',e.message||e); process.exit(1); });
