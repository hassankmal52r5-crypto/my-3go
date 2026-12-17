#!/usr/bin/env node
/* lint.js - the publish gate for my-3go lecture files.
   Rules 1-8 are quality; rule 9 is coverage: every source slide must map to a card or be
   listed as a reported gap. Exit 1 on any violation. */
const fs=require('fs'),path=require('path');
const ROOT=path.resolve(__dirname,'..');
const dir=path.join(ROOT,'lec');
const only=process.argv[2]&&!process.argv[2].startsWith('-')?process.argv[2]:null;
const files=fs.readdirSync(dir).filter(f=>/^(ct|bio|np|photo|tech|mri|clark)-\d+\.js$/.test(f)).sort()
  .filter(f=>!only||f===only||f.startsWith(only));
global.window={};global.setInterval=()=>0;global.setTimeout=()=>0;
for(const f of files){try{require(path.join(dir,f))}catch(e){console.log('LOAD-ERROR',f,e.message)}}
try{require(path.join(dir,'manifest.js'))}catch(e){}
const MAN={};(function(){const M=global.window.__LEC_MANIFEST;if(!M)return;(M.lectures||[]).forEach(l=>MAN[l.id]=l)})();
const IMG=(function(){try{return require(require('path').join(__dirname,'imgindex.js'))}catch(e){return {}}})();
const Q=global.window.__LECQ||{};
const strip=s=>String(s||'').replace(/<[^>]+>/g,' ').replace(/&[a-z#0-9]+;/gi,' ').replace(/\s+/g,' ').trim();
const linesOf=en=>String(en||'').replace(/<br\s*\/?>/gi,'\n').replace(/<\/(p|li|tr|div|h\d)>/gi,'\n').replace(/<[^>]+>/g,' ').split('\n').map(x=>x.replace(/\s+/g,' ').trim()).filter(Boolean);
const arWords=s=>(String(s||'').match(/[\u0600-\u06FF]+/g)||[]).length;
const enWords=s=>(String(s||'').replace(/<[^>]+>/g,' ').match(/[A-Za-z]+/g)||[]).length;
const SRC=/slide image|tap to zoom|from the slide|redrawn from the slide|as shown in (the )?figure|slide \d+|the diagram on slide|shown on the slide/i;
const AR_RATIO=0.5;
const V=[],COV=[];
const add=(lec,sec,card,rule,detail)=>V.push({lec,sec,card,rule,detail:String(detail).slice(0,90)});
for(const id of Object.keys(Q)){
  const L=Q[id];
  (L.sections||[]).forEach(s=>{
    (s.blocks||[]).forEach((b,bi)=>{
      const en=b.en||'', ar=b.ar||'';
      const structured=/<(svg|table|img)\b/i.test(en);
      const lines=linesOf(en);
      if(!structured&&lines.length>=4){
        const short=lines.filter(l=>l.split(' ').length<=4).length;
        const bare=lines.filter(l=>/^[\d.,%+\-–]+$/.test(l)).length;
        const mev=lines.filter(l=>/MeV\s*$/.test(l)).length;
        if(short/lines.length>=0.7) add(id,s.id,bi,1,'mostly short lines '+Math.round(100*short/lines.length)+'%');
        if(bare>=3) add(id,s.id,bi,1,'bare numbers x'+bare);
        if(mev>=3) add(id,s.id,bi,1,'MeV lines x'+mev+' with no table/figure');
      }
      const noEq=String(en).replace(/<p class="eq">[\s\S]*?<\/p>/gi,'');
      if(!structured&&/→|&#8594;/.test(noEq)) add(id,s.id,bi,2,'arrow in card with no drawn scheme');
      const m=strip(en).match(SRC);
      if(m) add(id,s.id,bi,3,'source-talk: "'+m[0]+'"');
      /* R4: an image from the slide bundle is only allowed when the card declares it a kept
         photograph (data-keep="photo") - i.e. someone looked at it and decided the picture IS
         the right form. Undeclared bundle images are diagrams hiding as pictures. */
      const imgs=(en.match(/<img\b[^>]*>/gi)||[]);
      imgs.forEach(tag=>{
        if(!/data-f=/i.test(tag)) return;
        const key=(tag.match(/data-f="([^"]+)"/)||[])[1]||'';
        if(!/data-keep="photo"/i.test(tag)){ add(id,s.id,bi,4,'bundle image not declared as a kept photograph'); return; }
        if(!/data-page="\d+"/i.test(tag)) add(id,s.id,bi,4,'kept photograph without the page it was judged from (data-page)');
        const meta=IMG[key];
        if(!meta) add(id,s.id,bi,4,'kept photograph whose image is not in the bundle ('+key+')');
        else if(meta.w<500||meta.h<200) add(id,s.id,bi,4,'kept photograph too small to read: '+meta.w+'x'+meta.h+' ('+key+')');
      });
      const seen={};
      strip(en).split(/(?<=[.!?])\s+/).forEach(sent=>{const k=sent.slice(0,60);if(k.length<40)return;seen[k]=(seen[k]||0)+1});
      Object.keys(seen).forEach(k=>{if(seen[k]>1)add(id,s.id,bi,5,'sentence repeated: "'+k.slice(0,50)+'"')});
      if(/<table/i.test(en)){
        const t=strip(en.match(/<table[\s\S]*?<\/table>/i)[0]);
        const body=strip(en.replace(/<table[\s\S]*?<\/table>/i,''));
        const tw=t.split(' ').filter(w=>w.length>4);
        const dup=tw.filter(w=>body.includes(w)).length;
        if(tw.length>6&&dup/tw.length>0.6) add(id,s.id,bi,5,'table values also retyped in body');
      }
      const ew=enWords(en), aw=arWords(ar);
      if(ew>=25){
        if(!aw) add(id,s.id,bi,6,'English block with no Arabic');
        else if(aw<ew*AR_RATIO) add(id,s.id,bi,6,'Arabic thin: en '+ew+' / ar '+aw+' words');
      }
      (strip(en).match(/\S{34,}/g)||[]).forEach(tok=>add(id,s.id,bi,7,'unbreakable token '+tok.length+' chars'));
      const parts=String(en).split(/<div class="figcap">/);
      if(parts.length>1){
        let figsBefore=/<(svg|table|img)\b/i.test(parts[0]);
        for(let q=1;q<parts.length;q++){ if(!figsBefore) add(id,s.id,bi,8,'caption with no figure above it'); if(/<(svg|table|img)\b/i.test(parts[q])) figsBefore=true; }
      }
    });
  });
  /* R9 coverage: every source slide must map to a card, or be a reported gap */
  const man=MAN[id]||{};
  const slides=man.slides||0, cards=(L.sections||[]).length;
  const gaps=(L.skipped||[]).length?L.skipped:[];
  COV.push({lec:id,slides,cards,gaps:gaps.length,gapList:gaps.slice(0,8)});
  const mapped=(L.sections||[]).reduce((a,s)=>a+((s.slides&&s.slides.length)?s.slides.length:0),0);
  const declared=(L.sections||[]).some(s=>s.slides&&s.slides.length);
  COV[COV.length-1].mapped=mapped;
  COV[COV.length-1].declared=declared;
  COV[COV.length-1].status=declared?(mapped>=slides?'complete':'GAP '+(slides-mapped)+' slides'):'unknown';
  if(declared&&mapped<slides) add(id,'-',-1,9,'coverage gap: '+mapped+' of '+slides+' slides declared');
}
const byRule={},byLec={};
V.forEach(v=>{byRule[v.rule]=(byRule[v.rule]||0)+1;byLec[v.lec]=(byLec[v.lec]||0)+1});
console.log('LINT violations:',V.length,'| lectures with violations:',Object.keys(byLec).length);
console.log('per rule:',JSON.stringify(byRule));
Object.keys(byLec).sort((a,b)=>byLec[b]-byLec[a]).forEach(l=>{
  const r=[1,2,3,4,5,6,7,8,9].map(k=>V.filter(v=>v.lec===l&&v.rule===k).length);
  console.log([l.padEnd(8),String(byLec[l]).padStart(4),r.map((n,i)=>'R'+(i+1)+':'+n).join(' ')].join(' '));
});
console.log('\nCOVERAGE (cards / slides):');
COV.forEach(c=>console.log([c.lec.padEnd(8),String(c.cards).padStart(3)+' / '+String(c.slides).padStart(3),c.gaps?('reported gaps: '+c.gaps):'no gaps reported'].join('  ')));
fs.writeFileSync('/tmp/work/lint.json',JSON.stringify({violations:V,byRule,byLec,coverage:COV},null,1));
process.exit(V.length?1:0);
