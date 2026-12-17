#!/usr/bin/env node
/* lint.js - mechanical gate for a my-3go lecture file.
   Fails a lecture on the eight rules the rebuild is held to. Exit code 1 = violations. */
const fs=require('fs'),path=require('path');
const dir=require('path').resolve(__dirname,'..','lec')+'/';
const only=process.argv[2]&&!process.argv[2].startsWith('-')?process.argv[2]:null;
const files=fs.readdirSync(dir).filter(f=>/^(ct|bio|np|photo|tech|mri|clark)-\d+\.js$/.test(f)).sort()
  .filter(f=>!only||f===only||f.startsWith(only));
global.window={};global.setInterval=()=>0;global.setTimeout=()=>0;
for(const f of files){try{require(dir+f)}catch(e){console.log('LOAD-ERROR',f,e.message)}}
const Q=global.window.__LECQ||{};
const strip=s=>String(s||'').replace(/<[^>]+>/g,' ').replace(/&[a-z#0-9]+;/gi,' ').replace(/\s+/g,' ').trim();
const linesOf=en=>String(en||'').replace(/<br\s*\/?>/gi,'\n').replace(/<\/(p|li|tr|div|h\d)>/gi,'\n').replace(/<[^>]+>/g,' ').split('\n').map(x=>x.replace(/\s+/g,' ').trim()).filter(Boolean);
const words=s=>strip(s).split(' ').filter(Boolean).length;
const arWords=s=>(String(s||'').match(/[\u0600-\u06FF]+/g)||[]).length;
const enWords=s=>(String(s||'').replace(/<[^>]+>/g,' ').match(/[A-Za-z]+/g)||[]).length;
const SRC=/slide image|tap to zoom|from the slide|redrawn from the slide|as shown in (the )?figure|slide \d+|the diagram on slide|shown on the slide/i;
const AR_RATIO=0.5;
const V=[];
const add=(lec,sec,card,rule,detail)=>V.push({lec,sec,card,rule,detail:String(detail).slice(0,90)});
for(const id of Object.keys(Q)){
  const L=Q[id];
  (L.sections||[]).forEach(s=>{
    (s.blocks||[]).forEach((b,bi)=>{
      const en=b.en||'', ar=b.ar||'';
      const structured=/<(svg|table|img)\b/i.test(en);
      const lines=linesOf(en);
      /* R1 loose fragments */
      if(!structured&&lines.length>=3){
        const short=lines.filter(l=>l.split(' ').length<=4).length;
        const bare=lines.filter(l=>/^[\d.,%+\-–]+$/.test(l)).length;
        const mev=lines.filter(l=>/MeV\s*$/.test(l)).length;
        if(short/lines.length>=0.7&&lines.length>=4) add(id,s.id,bi,1,'mostly short lines '+Math.round(100*short/lines.length)+'%');
        if(bare>=3) add(id,s.id,bi,1,'bare numbers x'+bare);
        if(mev>=3) add(id,s.id,bi,1,'MeV lines x'+mev+' with no table/figure');
      }
      /* R2 arrow without a drawn scheme */
      if(!structured&&/→|&#8594;/.test(en)) add(id,s.id,bi,2,'arrow in card with no drawn scheme');
      /* R3 prose about the source */
      const m=strip(en).match(SRC);
      if(m) add(id,s.id,bi,3,'source-talk: "'+m[0]+'"');
      /* R4 image that comes from the slide bundle */
      if(/<img\b[^>]*data-f=/i.test(en)) add(id,s.id,bi,4,'image pulled from the slide bundle (not a cropped asset)');
      /* R5 duplicate content inside the card */
      const seen={};
      strip(en).split(/(?<=[.!?])\s+/).forEach(sent=>{
        const k=sent.slice(0,60);if(k.length<40)return;seen[k]=(seen[k]||0)+1;
      });
      Object.keys(seen).forEach(k=>{if(seen[k]>1)add(id,s.id,bi,5,'sentence repeated: "'+k.slice(0,50)+'"')});
      if(/<table/i.test(en)){
        const t=strip(en.match(/<table[\s\S]*?<\/table>/i)[0]);
        const body=strip(en.replace(/<table[\s\S]*?<\/table>/i,''));
        const tWords=t.split(' ').filter(w=>w.length>4);
        const dup=tWords.filter(w=>body.includes(w)).length;
        if(tWords.length>6&&dup/tWords.length>0.6) add(id,s.id,bi,5,'table values also retyped in body');
      }
      /* R6 Arabic depth */
      const ew=enWords(en), aw=arWords(ar);
      if(ew>=25){
        if(!aw) add(id,s.id,bi,6,'English block with no Arabic');
        else if(aw<ew*AR_RATIO) add(id,s.id,bi,6,'Arabic thin: en '+ew+' / ar '+aw+' words');
      }
      /* R7 clipping risk: an unbreakable token wider than the card */
      (strip(en).match(/\S{34,}/g)||[]).forEach(tok=>add(id,s.id,bi,7,'unbreakable token '+tok.length+' chars'));
      /* R8 orphaned caption */
      const figs=(en.match(/<div class="figcap">/g)||[]).length;
      if(figs){
        const beforeCap=en.split(/<div class="figcap">/).slice(0,-1);
        beforeCap.forEach(chunk=>{
          if(!/<(svg|table|img)\b/i.test(chunk.slice(-1200))) add(id,s.id,bi,8,'caption with no figure above it');
        });
      }
    });
  });
}
const byRule={},byLec={};
V.forEach(v=>{byRule[v.rule]=(byRule[v.rule]||0)+1;byLec[v.lec]=(byLec[v.lec]||0)+1});
console.log('LINT violations:',V.length,'| lectures with violations:',Object.keys(byLec).length);
console.log('per rule:',JSON.stringify(byRule));
const rows=Object.keys(byLec).sort((a,b)=>byLec[b]-byLec[a]);
rows.forEach(l=>{
  const r=Object.keys(byRule).map(k=>V.filter(v=>v.lec===l&&v.rule==+k).length);
  console.log([l.padEnd(8),String(byLec[l]).padStart(4),'R1:'+r[0],'R2:'+r[1],'R3:'+r[2],'R4:'+r[3],'R5:'+r[4],'R6:'+r[5],'R7:'+r[6],'R8:'+r[7]].join(' '));
});
fs.writeFileSync('/tmp/work/lint.json',JSON.stringify({violations:V,byRule,byLec},null,1));
process.exit(V.length?1:0);
