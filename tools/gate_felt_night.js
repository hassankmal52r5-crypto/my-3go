#!/usr/bin/env node
/* gate_felt_night.js - a wool plate is never inverted at night.
   The owner's rule: a felt figure replaces the flat and sits on the wool. A night filter that
   inverts it turns cream wool navy, which is what he reported as figures vanishing at night.
   The exemption is declared by the asset's own name (felt_*) and is enforced here on the computed
   style of every felt plate in every lecture, at night, in the real shell - not on the CSS text,
   because a plate that survives by outranking a cascade is surviving by accident.
   Usage: node tools/gate_felt_night.js [--dir .] [--only bio1,ct5] [--json]
   Exit 0 clean, 1 findings, 2 could not run. */
'use strict';
const fs=require('fs'), path=require('path'), http=require('http'), os=require('os');
const { spawn }=require('child_process');
const argv=process.argv.slice(2);
const arg=(k,d)=>{const i=argv.indexOf('--'+k);return i>=0&&argv[i+1]&&!argv[i+1].startsWith('--')?argv[i+1]:d};
const flag=k=>argv.includes('--'+k);
const ROOT=path.resolve(arg('dir',path.resolve(__dirname,'..')));
const ONLY=(arg('only','')||'').split(',').filter(Boolean);
const JSONOUT=flag('json');
const CHROME=process.env.CHROME||['google-chrome','google-chrome-stable','chromium','chromium-browser'].map(c=>{try{return require('child_process').execSync('command -v '+c).toString().trim()}catch(e){return ''}}).filter(Boolean)[0];
if(!CHROME){ console.log('GATE FELT NIGHT: no chrome found'); process.exit(2); }
const MIME={'.html':'text/html','.js':'application/javascript','.json':'application/json','.css':'text/css','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{
  const u=decodeURIComponent(req.url.split('?')[0]); const f=path.join(ROOT,u==='/'?'index.html':u);
  fs.readFile(f,(e,b)=>{ if(e){res.writeHead(404);res.end('no');return} res.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream'}); res.end(b); });
});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const port=server.address().port;
  const udd=fs.mkdtempSync(path.join(os.tmpdir(),'feltgate-'));
  const PORT=9411;
  const chrome=spawn(CHROME,['--headless=new','--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--hide-scrollbars','--window-size=390,900','--remote-debugging-port='+PORT,'--user-data-dir='+udd,'about:blank'],{stdio:'ignore'});
  let tabs=null;
  for(let i=0;i<200;i++){ try{ const j=await (await fetch('http://127.0.0.1:'+PORT+'/json/list')).json(); if(j.some(t=>t.type==='page')){tabs=j;break} }catch(e){} await sleep(150); }
  if(!tabs){ console.log('GATE FELT NIGHT: chrome did not start'); process.exit(2); }
  const ws=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);
  await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});
  let n=0;const pend=new Map();
  ws.onmessage=e=>{const m=JSON.parse(e.data); if(m.id&&pend.has(m.id)){pend.get(m.id)(m);pend.delete(m.id)}};
  const send=(m,p={})=>new Promise(r=>{const i=++n;pend.set(i,r);ws.send(JSON.stringify({id:i,method:m,params:p}))});
  const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true}); if(r.result&&r.result.exceptionDetails)return 'EXC:'+(r.result.exceptionDetails.text||''); return r.result&&r.result.result?r.result.result.value:undefined};
  await send('Page.enable'); await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride',{width:390,height:900,deviceScaleFactor:1,mobile:true});
  await send('Page.addScriptToEvaluateOnNewDocument',{source:"try{localStorage.setItem('m3go.acc','1');window.lecLocked=function(){return false}}catch(e){}"});
  await send('Page.navigate',{url:'http://127.0.0.1:'+port+'/index.html'});
  for(let i=0;i<60;i++){ await sleep(500); const ok=await ev("(function(){var a=document.getElementById('app');return !!(a&&a.querySelector('.card'))})()"); if(ok===true)break; }
  await ev("(function(){try{window.lecLocked=function(){return false}}catch(e){};document.documentElement.setAttribute('data-theme','night');return 1})()");
  /* The lecture data can arrive after the first paint, so wait for it rather than gating nothing. */
  for(let i=0;i<80;i++){ const c=await ev("Object.keys(window.DATA||{}).length"); if(typeof c==='number'&&c>0)break; await sleep(250); }
  const lecs=await ev("(function(){var out=[];var src=window.__LECQ||{};Object.keys(src).forEach(function(k){var q=src[k];var hit=false;(q.sections||[]).forEach(function(s){(s.blocks||[]).forEach(function(b){if(/data-f=\"felt_/.test(String(b&&b.en||''))||/data-f=\"felt_/.test(String(b&&b.ar||'')))hit=true})});if(hit)out.push(k)});return out.join(',')})()");
  let scan=lecs;
  if(!scan){ scan=await ev("(function(){var out=[];var D=window.DATA||{};Object.keys(D).forEach(function(k){var q=D[k];var hit=false;(q.sections||[]).forEach(function(s){(s.blocks||[]).forEach(function(b){if(/data-f=\"felt_/.test(String(b&&b.en||''))||/data-f=\"felt_/.test(String(b&&b.ar||'')))hit=true})});if(hit)out.push(k)});return out.join(',')})()"); }
  let list=(scan||'').split(',').filter(Boolean);
  if(ONLY.length) list=list.filter(l=>ONLY.includes(l));
  const findings=[]; let checked=0;
  for(const lid of list){
    await ev("(function(){try{goLec('"+lid+"');return 1}catch(e){return 0}})()");
    await sleep(900);
    await ev("(function(){document.documentElement.setAttribute('data-theme','night');return 1})()");
    await sleep(250);
    const r=await ev(`(function(){var bad=[],seen=0;
      function lum(c){var m=/rgba?\\(([0-9.]+)[ ,]+([0-9.]+)[ ,]+([0-9.]+)(?:[ ,]+([0-9.]+))?/.exec(c||'');if(!m)return null;var a=m[4]===undefined?1:parseFloat(m[4]);if(a<0.2)return null;return (0.2126*m[1]+0.7152*m[2]+0.0722*m[3])/255}
      document.querySelectorAll('#app img[data-f^="felt_"]').forEach(function(im){
      seen++;
      var cs=getComputedStyle(im); var f=cs.filter||'none';
      if(f!=='none') bad.push(im.getAttribute('data-f')+' filter='+f);
      var bg=cs.backgroundColor||'';
      if(bg&&bg!=='rgba(0, 0, 0, 0)'&&bg!=='transparent') bad.push(im.getAttribute('data-f')+' background='+bg);
      /* the mat behind the plate must not be lighter than the card it sits on: at night a lighter
         slab reads as a lit panel in a dark room, which is the defect this gate exists for. */
      var card=im.closest('.card'); var cardL=card?lum(getComputedStyle(card).backgroundColor):null;
      var e=im.parentElement, mat=null;
      while(e&&e!==card){ var cs2=getComputedStyle(e); var b2=cs2.backgroundColor;
        if(b2&&b2!=='rgba(0, 0, 0, 0)'&&b2!=='transparent'){ mat=e; break; } e=e.parentElement; }
      if(mat&&cardL!==null){ var mL=lum(getComputedStyle(mat).backgroundColor);
        if(mL!==null&&mL>cardL+0.02) bad.push(im.getAttribute('data-f')+' mat-lighter-than-card mat='+getComputedStyle(mat).backgroundColor+' card='+getComputedStyle(card).backgroundColor); }
    });return seen+'|'+bad.join(' ; ')})()`);
    if(typeof r==='string'&&r.length){
      const bar=r.indexOf('|'); const cnt=Number(r.slice(0,bar))||0; const txt=r.slice(bar+1);
      checked+=cnt;
      if(txt) findings.push(lid+': '+txt);
    }
  }
  try{ws.close()}catch(e){} try{chrome.kill('SIGKILL')}catch(e){} server.close();
  try{fs.rmSync(udd,{recursive:true,force:true})}catch(e){}
  if(JSONOUT) console.log(JSON.stringify({checked,lectures:list.length,findings}));
  else findings.forEach(f=>console.log('GATE FELT NIGHT: '+f));
  if(findings.length){ console.log('GATE FAIL: '+findings.length+' lecture(s) invert or panel a wool plate at night.'); process.exit(1); }
  console.log('GATE PASS: '+checked+' wool plates across '+list.length+' lectures, none inverted and none panelled at night.');
})();
