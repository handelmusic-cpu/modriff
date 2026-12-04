/* The sampler's mic, when the app's own input fails and the web view has no getUserMedia (the Mac app): the toast
   says why, instead of only "this device will not open a microphone".
   Serves dist/ (npm run build first). PLAYWRIGHT=/path/to/playwright node tests/audio/mic-toast.test.cjs */
const {chromium}=require(process.env.PLAYWRIGHT || 'playwright-core');
const fs=require('fs'), http=require('http'), path=require('path'), assert=require('assert/strict');
const root=path.resolve(__dirname,'../..');
const server=http.createServer((q,r)=>{ const f=path.join(root,decodeURIComponent(q.url.split('?')[0])); fs.readFile(f,(e,b)=>{r.writeHead(e?404:200,{'Content-Type':f.endsWith('.html')?'text/html':'application/octet-stream'});r.end(e?'':b);}); });
const init=`window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>'ios',Plugins:{ModEngine:{
  start:()=>Promise.resolve({started:true,sampleRate:48000}), ensurePart:()=>Promise.resolve({}), setBuffer:()=>Promise.resolve({}),
  fileDelete:()=>Promise.resolve({}), post:()=>Promise.resolve({}), stats:()=>Promise.resolve({}), meters:()=>Promise.resolve({}),
  micPermission:()=>Promise.resolve({granted:true,status:'granted'}),
  micStart:()=>Promise.reject(new Error('no microphone input'))}}};
  try{ Object.defineProperty(navigator,'mediaDevices',{get:()=>undefined}); }catch(e){}`;
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({channel:'chrome',args:['--autoplay-policy=no-user-gesture-required']});
 try{
  const ctx=await browser.newContext({viewport:{width:1200,height:900}}); await ctx.addInitScript(init);
  const page=await ctx.newPage(); await page.goto(`http://127.0.0.1:${server.address().port}/dist/index.html`);
  await page.getByText('Start',{exact:true}).first().click();
  await page.waitForFunction(()=>audioCtx&&audioCtx.state==='running');
  const toasts=await page.evaluate(()=>new Promise(res=>{ const seen=[]; const real=window.showToast; window.showToast=function(m){ seen.push(String(m)); return real&&real.apply(this,arguments); }; smpRecStart('mic'); setTimeout(()=>res(seen),800); }));
  assert.ok(toasts.some(t=>/will not open a microphone/.test(t) && /granted/.test(t) && /no microphone input/.test(t)), 'toast carries the reason: '+JSON.stringify(toasts));
  console.log('PASS the toast names the native reason:', toasts.find(t=>/microphone/.test(t)));
 } finally { await browser.close(); server.close(); }
})().catch(e=>{ console.error('FAIL',e.message||e); process.exit(1); });
