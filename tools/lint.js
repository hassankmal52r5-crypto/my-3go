#!/usr/bin/env node
/* lint.js - the publish gate for my-3go lecture files.
   Rules 1-8 are quality; rule 9 is coverage: every source slide must map to a card or be
   listed as a reported gap. Exit 1 on any violation. */
const fs=require('fs'),path=require('path');
const ROOT=path.resolve(__dirname,'..');
const dir=path.join(ROOT,'lec');
const only=process.argv[2]&&!process.argv[2].startsWith('-')?process.argv[2]:null;
const files=fs.readdirSync(dir).filter(f=>/^(ct|bio|np|photo|tech|mri|inst|clark)-\d+\.js$/.test(f)).sort()
  .filter(f=>!only||f===only||f.startsWith(only));
global.window={};global.setInterval=()=>0;global.setTimeout=()=>0;
for(const f of files){try{require(path.join(dir,f))}catch(e){console.log('LOAD-ERROR',f,e.message)}}
try{require(path.join(dir,'manifest.js'))}catch(e){}
const MAN={};(function(){const M=global.window.__LEC_MANIFEST;if(!M)return;(M.lectures||[]).forEach(l=>MAN[l.id]=l)})();
const IMG=(function(){try{return require(require('path').join(__dirname,'imgindex.js'))}catch(e){return {}}})();
const Q=global.window.__LECQ||{};
/* MISSING-INPUT GUARD: without these two files beside the lint, R4 cannot resolve a single
   key and reports every figure as missing. Fail once, loudly, instead of 29 phantom violations. */
if(!Object.keys(IMG).length){console.error('GATE: tools/imgindex.js is missing or unreadable beside lint.js, so no image key can be resolved. Run the gate from the repo root with tools/ intact.');process.exit(2);}
if(!Object.keys(MAN).length){console.error('GATE: lec/manifest.js did not load, so coverage has no slide counts. Run the gate from the repo root.');process.exit(2);}
const strip=s=>String(s||'').replace(/<[^>]+>/g,' ').replace(/&[a-z#0-9]+;/gi,' ').replace(/\s+/g,' ').trim();
const linesOf=en=>String(en||'').replace(/<br\s*\/?>/gi,'\n').replace(/<\/(p|li|tr|div|h\d)>/gi,'\n').replace(/<[^>]+>/g,' ').split('\n').map(x=>x.replace(/\s+/g,' ').trim()).filter(Boolean);
const arWords=s=>(String(s||'').match(/[\u0600-\u06FF]+/g)||[]).length;
const enWords=s=>(String(s||'').replace(/<[^>]+>/g,' ').match(/[A-Za-z]+/g)||[]).length;
const SRC=/slide image|tap to zoom|from the slide|redrawn from the slide|as shown in (the )?figure|slide \d+|the diagram on slide|shown on the slide/i;
const AR_RATIO=0.5;
let OBJ={};try{OBJ=JSON.parse(fs.readFileSync(path.join(__dirname,'pageobjects.json'),'utf8'))}catch(e){}
const V=[],COV=[],SRCQ=[],UNION=[],R10W=[],R13W=[],UNSHIPPED=[]; let R13INSET=0;
/* A lecture the app cannot load is still a lecture somebody owns. Its defects are counted, not
   dropped, and not mixed into the number that a deploy is judged by: the manifest is the list the
   app reads, so a file missing from it has no code path that can show it to a reader. */
const SHIPPED=(function(){try{
  const m=fs.readFileSync(path.join(__dirname,'..','lec','manifest.js'),'utf8');
  const o=JSON.parse(m.slice(m.indexOf('window.__LEC_MANIFEST=')+'window.__LEC_MANIFEST='.length).trim().replace(/;\s*$/,''));
  return new Set((o.lectures||[]).map(l=>l.id));
}catch(e){return null}})();
/* Lectures that have been through a rebuild. A rebuilt lecture must declare the source
   size of every kept figure; the ones not yet rebuilt are a known backlog, reported but
   not counted, so the number can shrink as work lands without screaming at the start. */
const REBUILT=new Set(['tech2','tech6','tech15','tech2','tech16']);
const BACKLOG=[];
const add=(lec,sec,card,rule,detail)=>{
  const row={lec,sec,card,rule,detail:String(detail).slice(0,90)};
  if(SHIPPED&&!SHIPPED.has(lec)) UNSHIPPED.push(row); else V.push(row);
};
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
      /* R10: a card that is not a table has to say something. Rule 1 only fires on
         blocks with four or more lines, so a card that is one short line - the slide's
         heading, a bullet marker, half a sentence - passes it. A heading is exempt only
         when the very next block is real prose that it introduces; a chain of
         "Function Number 1" -> "Storage" -> "Unexposed film" is not a heading chain. */
      if(!/<table/i.test(en)){
        const w10=enWords(en);
        if(w10<12){
          const bullet=/^\s*(<p[^>]*>)?\s*[\u2022\-\u2013*\u00b7]/.test(String(en).trim());
          const nextB=s.blocks[bi+1];
          const nextW=nextB?enWords(nextB.en):0;
          const exempt = (!bullet) && w10>0 && w10<=8 && nextW>=25;
          /* Three cards are complete at a handful of words and a word count cannot see it:
             an equation, a heading the next card continues, and a list of X = Y definitions.
             Each exemption is narrow - a heading with nothing after it still fails, and so does
             a list of abbreviations with no definitions - because a thin card is still a defect. */
          const t10=strip(en);
          const eq = w10<=20 && /[=÷≈]/.test(t10) && !/[.!?]\s+[A-Z]/.test(t10);
          /* A heading is a heading whether it is an <h3> or a bold line, and the corpus uses both.
             It is exempt only when the next card actually continues it with substance: a chain of
             one-word cards ("Storage" then "Unexposed film") still trips, because its next block
             has nothing to continue. */
          const oneLine=!/<p\b[^>]*>[\s\S]*<p\b/i.test(en);
          const headingLike = oneLine && w10<=10 && !/[.!?]\s*$/.test(t10.trim());
          const nextEn=String((nextB||{}).en||'');
          /* A lead-in is complete when what it points at is the next card, and an equation is
             content however few words it has. */
          const nextHasContent=nextW>=12 || /<table|<svg|<img|[=÷≈]/i.test(nextEn);
          const heading = headingLike && nextHasContent;
          const lines=t10.split(/\s{2,}|\n/).map(x=>x.trim()).filter(Boolean);
          const abbr = lines.length>0 && lines.every(l=>/^[^=]{1,40}=[^=]{2,}/.test(l)) && /=\s*\S+\s+\S+/.test(t10);
          /* A section opener - one heading and a figure, nothing else - is doing its job.
             It is reported as a warning so nobody writes filler prose to clear the floor. */
          const heads=(String(en).match(/<h[1-6]\b/gi)||[]).length;
          const figs=(String(en).match(/<(svg|img)\b/gi)||[]).length;
          const opener = w10<20 && heads===1 && figs>=1;
          if(eq||heading||abbr){ /* complete at a handful of words, see above */ }
          else if(!exempt && opener) R10W.push({lec:id,sec:s.id,card:bi,words:w10});
          else if(!exempt) add(id,s.id,bi,10,'card says too little: '+w10+' words');
        }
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
        /* A figure whose provenance is already stated in the tag has no page to name: demanding
           one makes a worker invent a page number. The native-size test already skips on that basis. */
        if(!/data-render="/i.test(tag) && !/data-page="\d+"/i.test(tag)) add(id,s.id,bi,4,'kept photograph without the page it was judged from (data-page)');
        const meta=IMG[key];
        if(!meta) add(id,s.id,bi,4,'kept photograph whose image is not in the bundle ('+key+')');
        else {
          /* R4 native-size test. A fixed pixel floor was wrong in both directions: it failed a
             deck whose objects are genuinely small, and it passed an upscale of a small object.
             The crop is judged against the source object it was cut from, declared on the tag as
             data-native="WxH". Upscales never ship; a crop shrunk below a 200px short side when
             the source had more is a soft crop; a source that is itself under 200px is recorded
             as source-limited so nothing is hidden. */
          const nm=tag.match(/data-native="(\d+x\d+(?:\+\d+x\d+)*)"/i);
          const pg=(tag.match(/data-page="(\d+)"/i)||[])[1]||'';
          const rend=tag.match(/data-render="([^"]*)"/i);
          if(rend){
            const why=String(rend[1]).trim();
            if(!/^(page render:|composite:|inline payload:|generated:)/i.test(why)) add(id,s.id,bi,4,'data-render reason must start with "page render:", "composite:" or "inline payload:" ('+key+')');
            else SRCQ.push({lec:id,key,crop:meta.w+'x'+meta.h,native:'render:'+String(rend[1]).slice(0,40),status:'source-limited: page render, reason given'});
          } else if(!nm){
            SRCQ.push({lec:id,key,crop:meta.w+'x'+meta.h,native:'',status:'unverified: no data-native'});
            /* an undeclared figure is unmeasured, not clean: it counts everywhere */
            add(id,s.id,bi,4,'kept photograph with no data-native: the source size is undeclared ('+key+')');
            BACKLOG.push({lec:id,key,crop:meta.w+'x'+meta.h});
          }
          else {
            /* a union is declared left to right: 430x307+516x304. Every part must be an object on
               the page, the crop width must be the sum of the part widths and the height the tallest
               part, exactly. Arithmetic, not resemblance. */
            const parts=nm[1].split('+').map(t=>t.split('x').map(Number));
            const sumW=parts.reduce((a,q)=>a+q[0],0), nh=Math.max(...parts.map(q=>q[1]));
            const isUnion=parts.length>1;
            /* the slide keeps its own gutter between two objects, 16 px on the decks seen so far,
               so a union's width runs from the sum of its parts to the sum plus 20 px per join */
            const nw=isUnion?sumW+20*(parts.length-1):sumW;
            if(isUnion){
              const tblU=(OBJ[id]||{})[pg];
              if(!tblU) add(id,s.id,bi,4,'union declared but no object table for page '+pg+' ('+key+')');
              else {
                const missing=parts.filter(q=>!tblU.some(t=>{const r=t.split('x').map(Number);return q[0]<=r[0]+2&&q[1]<=r[1]+2;}));
                if(missing.length) add(id,s.id,bi,4,'union part '+missing.map(q=>q[0]+'x'+q[1]).join(',')+' is not an object on page '+pg+' ('+key+')');
                if(meta.w<sumW-2||meta.w>sumW+20*(parts.length-1)+2) add(id,s.id,bi,4,'union width out of range: parts sum to '+sumW+' and the crop is '+meta.w+' ('+key+')');
                else if(Math.abs(meta.h-nh)>2) add(id,s.id,bi,4,'union height is not the tallest part: '+nh+' expected, crop is '+meta.h+' ('+key+')');
                else UNION.push({lec:id,key,parts:parts.length,sum:sumW,size:meta.w+'x'+meta.h});
              }
            }
            /* the declared size must BE an image XObject on the declared page: a page render
               has no object to point at, so an invented size cannot pass this */
            const tbl=(OBJ[id]||{})[pg];
            if(tbl&&!isUnion){
              /* the declared source must fit inside an image XObject on the declared page.
                 A tight crop is a region of an object, so the test is containment, not equality:
                 the declared region can be smaller than the object but never bigger, and a page
                 render has no object that contains it. */
              const hit=tbl.some(t=>{const q=t.split('x');return nw<=parseInt(q[0],10)+2 && nh<=parseInt(q[1],10)+2;});
              if(!hit) add(id,s.id,bi,4,'declared source '+nw+'x'+nh+' does not fit inside any image object on page '+pg+' ('+key+')');
            }
            if(meta.w>nw||meta.h>nh) add(id,s.id,bi,4,'upscaled: crop '+meta.w+'x'+meta.h+' is larger than its source '+nw+'x'+nh+' ('+key+')');
            else if(Math.min(meta.w,meta.h)<200 && Math.min(nw,nh)>=200) add(id,s.id,bi,4,'crop shrunk below a 200px short side: '+meta.w+'x'+meta.h+' from '+nw+'x'+nh+' ('+key+')');
            else if(Math.min(nw,nh)<200) SRCQ.push({lec:id,key,crop:meta.w+'x'+meta.h,native:nw+'x'+nh,status:'source-limited'});
            else {
              /* the markup's own declaration wins for the report: if the card says the source is
                 limited, the gate must print that, not its own guess from the pixel count */
              const dq=(tag.match(/data-quality="([^"]*)"/i)||[])[1];
              SRCQ.push({lec:id,key,crop:meta.w+'x'+meta.h,native:nw+'x'+nh,status:dq?('source-limited: declared '+dq):'ok'});
            }
          }
        }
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
      /* Arabic that lives inside the card - a bilingual caption span - is Arabic the reader sees,
         so it counts toward the block's coverage alongside the ar field. */
      /* Tables, svg drawings and style blocks are not English prose. A table stays English by
         design and owes no Arabic, and a drawing's labels are judged by the figure gate, so all
         three are stripped before the count. A card that is only a table then has no English
         prose at all and is not an English block: it drops out of R6 instead of failing it. */
      const enProse=String(en||'')
        .replace(/<table[\s\S]*?<\/table>/gi,' ')
        .replace(/<svg[\s\S]*?<\/svg>/gi,' ')
        .replace(/<style[\s\S]*?<\/style>/gi,' ');
      const ew=enWords(enProse), aw=arWords(ar)+arWords(en);
      if(ew>=25){
        if(!aw) add(id,s.id,bi,6,'English block with no Arabic');
        else if(aw<ew*AR_RATIO) add(id,s.id,bi,6,'Arabic thin: en '+ew+' / ar '+aw+' words');
      }
      /* R14: no ring, edge or outline on a card. A ring is a zero-blur box-shadow, an outline,
         or an inset shadow; each draws an edge the card design does not have.
         R15: the line is heavy and flat, not engraved - no text-shadow and no text stroke. */
      (String(en||'').match(/style="[^"]*"/gi)||[]).forEach(st=>{
        if(/outline\s*:/i.test(st)) add(id,s.id,bi,14,'outline on a card: '+st.slice(0,60));
        else if(/box-shadow\s*:[^;"]*\b0\s+0\s+0\b/i.test(st)) add(id,s.id,bi,14,'ring shadow on a card: '+st.slice(0,60));
        if(/(text-shadow|-webkit-text-stroke)\s*:/i.test(st)) add(id,s.id,bi,15,'engraved text: '+st.slice(0,60));
      });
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

/* R11 captions: the placeholder tiers a reader actually sees printed under a picture.
   Cards that draw an inline SVG have no image file, so their caption is checked too. */
/* Is the last word of a caption a word? The vocabulary is the same list tools/wseg.py uses. */
const CAPVOCAB=(function(){try{
  const z=require('zlib'),raw=z.gunzipSync(fs.readFileSync(path.join(__dirname,'vocab_full.txt.gz'))).toString('utf8');
  const set=new Set(); raw.split('\n').forEach(function(l){const w=(l.split(/\s+/)[0]||'').toLowerCase(); if(w)set.add(w)}); return set;
}catch(e){return null}})();
function cutMidWord(cap){
  if(!CAPVOCAB)return false;
  const t=String(cap||'').match(/[A-Za-z][A-Za-z\-']*/g); if(!t||!t.length)return false;
  const last=t[t.length-1].toLowerCase().replace(/^[-']+|[-']+$/g,'');
  return last.length>2 && !CAPVOCAB.has(last);
}
const CAP=[];
for(const id of Object.keys(Q)){
  const L=Q[id], seen={};
  (L.sections||[]).forEach(s=>(s.blocks||[]).forEach((b,bi)=>{
    const en=String(b.en||''), re=/<div class="figcap">([\s\S]*?)<\/div>/g; let m;
    while((m=re.exec(en))){
      /* A generated card carries both languages in one figcap. Counting the two together let a
         two-word English caption pass the bare-label test on the strength of its Arabic, so each
         language is judged on its own. */
      const raw=m[1];
      const enPart=(raw.match(/class="cap-en">([\s\S]*?)<\/span>/)||[])[1];
      const arPart=(raw.match(/class="cap-ar">([\s\S]*?)<\/span>/)||[])[1];
      const cap=strip(enPart!==undefined?enPart:raw);
      const capAr=arPart===undefined?null:strip(arPart);
      const before=strip(en.slice(0,m.index));
      const head=((before.match(/[^.?!]*$/)||[''])[0]||'').trim();
      const words=(cap.match(/[A-Za-z\u0600-\u06FF]+/g)||[]).length;
      const norm=x=>String(x||'').toLowerCase().replace(/[^a-z0-9\u0600-\u06FF]+/g,' ').trim();
      const key=norm(cap), hkey=norm(head);
      const where=/<svg/i.test(en.slice(0,m.index))?'(inline svg)':'';
      const seen_n=key?(seen[key]=(seen[key]||0)+1):0;
      let why=null;
      if(!cap||/^figure\s*·?$/i.test(cap)) why='placeholder';
      else if(cap.indexOf('·')>=0) why='separator';
      else if(/what is the name/i.test(cap)) why='quiz';
      /* A caption that asks the reader a question is a quiz prompt that landed in the caption slot.
         Cheap and exact: a caption ending in a question mark is not a caption. */
      else if(/[?؟]\s*$/.test(cap)) why='question';
      else if(words<4) why='bare-label';
      else if(seen_n>1) why='duplicate';
      else if(hkey&&key===hkey) why='repeats-head';
      else if(/^[•\-\*]/.test(cap)||/^[a-z]/.test(cap)) why='fragment/bullet';
      else if(capAr!==null&&(capAr.match(/[\u0600-\u06FF]+/g)||[]).length<2) why='bare-label-ar';
      if(why) CAP.push({lec:id,sec:s.id,card:bi,kind:'bad',why,cap:cap.slice(0,70),where});
      /* A caption cut mid-word ends on a word that is not a word. The repo already carries a word
         list for the segmentation work, so ask it rather than guessing from punctuation: a final
         token missing from the vocabulary is the one signal that separates a truncation from a
         caption that simply has no full stop. Reported, not failed - technical terms such as CRO
         and gonion are absent from the list and are not truncations. */
      else if(cutMidWord(cap)) CAP.push({lec:id,sec:s.id,card:bi,kind:'warn',why:'mid-word',cap:cap.slice(0,70),where});
      else if(!/[.!?؟:;]$/.test(cap)&&words>3) CAP.push({lec:id,sec:s.id,card:bi,kind:'warn',why:'cut-clause',cap:cap.slice(0,70),where});
      else CAP.push({lec:id,sec:s.id,card:bi,kind:'ok',why:'',cap:cap.slice(0,70),where});
    }
  }));
}
/* A caption the parent has read and cleared stays cleared: one tab-separated line per caption,
   lecture id, reason, caption text. Visible in the repo, not buried in the rule. */
/* What counts as a figure: a payload image, or an inline drawn svg. Counting the .pic wrapper
   instead undercounted a block that carries several images inside one wrapper (photo1_4 shows four
   milestones in one .pic div), which is how a caption with a perfectly good picture above it got
   reported as an orphan. */
function figTokens(en){
  /* A figure is a figure element, not every tag that could hold one. The corpus wraps a payload
     image in <div class="svgfig"> in some lectures and draws an svg straight into the block in
     others, so counting the wrapper AND the image inside it made one picture look like two and
     reported its caption as a missing one. One wrapper, one figure: after a svgfig opener the next
     figure element inside it is the same figure. The card's label overlay (class="lblov") is a
     layer on a picture, never a figure of its own. */
  const out=[]; const re=/<div[^>]*class="svgfig"|<img\b[^>]*data-f=[^>]*>|<svg\b[^>]*>|class="figcap"|<table\b/gi; let m, skip=false;
  while((m=re.exec(en))){
    const raw=m[0];
    if(/^<div/i.test(raw)){ out.push('fig'); skip=true; continue; }
    if(/^<table/i.test(raw)){ out.push('tbl'); skip=false; continue; }
    if(/^class="figcap"/i.test(raw)){ out.push('cap'); skip=false; continue; }
    if(/^<svg/i.test(raw)&&/class="[^"]*lblov/.test(raw)) continue;
    if(skip){ skip=false; continue; }
    out.push('fig');
  }
  return out;
}
function figCount(en){ return figTokens(en).filter(t=>t==='fig').length; }
const CAPOK=(function(){try{return fs.readFileSync(path.join(__dirname,'caption_allow.txt'),'utf8').split('\n').filter(l=>l&&l[0]!=='#').map(l=>l.split('\t'))}catch(e){return []}})();
const capAllowed=c=>CAPOK.some(r=>r[0]===c.lec&&(r[2]||'')===c.cap);
CAP.filter(c=>c.kind==='bad'&&!capAllowed(c)).forEach(c=>add(c.lec,c.sec,c.card,11,'caption '+c.why+' '+c.where+': "'+c.cap+'"'));
/* R13 every figure carries exactly one caption, and no caption sits without a figure.
   A card that replaces a figure without taking its caption leaves a section showing two captions
   under one picture, which no key-resolution check can see. */
/* A table carries its own caption too, so the count a block must balance is figures plus tables.
   Checking block by block is what makes "no caption without a figure above it" mean something:
   a section total can balance while one block shows two captions under one picture and another
   shows a picture with none. */
for(const id of Object.keys(Q)){
  const L=Q[id];
  (L.sections||[]).forEach(s=>{
    /* Hard, block by block, wherever a generated card landed: that is where a replacement can leave
       a caption behind or take a figure without its caption, and it is what a deploy must not ship. */
    (s.blocks||[]).forEach((b,bi)=>{
      const en=String(b.en||'');
      const figs=figCount(en);
      const tbls=(en.match(/<table\b/gi)||[]).length;
      const caps=(en.match(/class="figcap"/g)||[]).length;
      if(figs+tbls===caps) return;
      if(/data-f=\\?"[^"\\]*g_\d+\.webp/.test(en)) add(id,s.id,bi,13,'block has '+figs+' figure(s), '+tbls+' table(s) and '+caps+' caption(s)');
    });
    /* Backlog, section by section: pair each caption with the figure or table it follows, in document
       order, allowing a caption in the block after its figure. A caption under a table, or a caption
       that opens the next block, is then not a spare, and what is left over is a real gap - a figure
       with no caption, or a caption with nothing above it. */
    const toks=[];
    (s.blocks||[]).forEach((b,bi)=>{
      figTokens(String(b.en||'')).forEach(p=>toks.push({p,bi}));
    });
    const figs=[],tbls=[]; let orphan=0;
    for(const t of toks){
      if(t.p==='fig'){figs.push(t);continue;}
      if(t.p==='tbl'){tbls.push(t);continue;}
      const tb=tbls.find(x=>!x.done&&(x.bi===t.bi||x.bi===t.bi-1));
      if(tb){tb.done=1;continue;}
      let hit=null;
      for(let i=figs.length-1;i>=0;i--){const f=figs[i];if(!f.done&&(f.bi===t.bi||f.bi===t.bi-1)){hit=f;break;}}
      if(hit)hit.done=1; else orphan++;
    }
    /* Not every uncaptioned picture is a defect. A caption that covers a set of photographs, or a
       diagram drawn inside a prose block, leaves pictures the pairing cannot account for, and
       calling those broken would bury the ones that are. Only a figure in a block that is
       essentially the figure alone is a real missing caption. */
    const words=en=>String(en).replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim().split(' ').filter(Boolean).length;
    const un=figs.filter(f=>!f.done);
    const standalone=un.filter(f=>words((s.blocks[f.bi]||{}).en||'')<=25).length;
    const inset=un.length-standalone;
    R13INSET+=inset;
    if(standalone||orphan) R13W.push({lec:id,sec:s.id,figs:figs.length,caps:toks.filter(t=>t.p==='cap').length,standalone,inset,orphan});
  });
}
/* R12 svg text attributes: a colour that landed in text-anchor, or an anchor word in fill. */
for(const id of Object.keys(Q)){
  const L=Q[id];
  (L.sections||[]).forEach(s=>(s.blocks||[]).forEach((b,bi)=>{
    const en=String(b.en||''), re=/<text\b[^>]*>/gi; let m;
    while((m=re.exec(en))){
      const tag=m[0];
      const ta=(tag.match(/text-anchor="([^"]*)"/i)||[])[1]||'';
      const fl=(tag.match(/fill="([^"]*)"/i)||[])[1]||'';
      if(/^#/.test(ta)) add(id,s.id,bi,12,'text-anchor holds a colour');
      else if(/^(start|middle|end)$/i.test(fl)) add(id,s.id,bi,12,'fill holds an anchor word');
    }
  }));
}
/* R14/R15 over the stylesheet. The rules are about what a card paints, and the paint comes from
   CSS, not from inline styles, so every rule in the app's stylesheets is read. Only :focus and
   :focus-visible are exempt from the outline test: a focus ring is an access affordance. */
(function(){
  const fs2=require('fs');
  const files=['index.html'].concat(fs2.readdirSync('.').filter(f=>/\.css$/i.test(f)));
  const seen=new Set();
  files.forEach(f=>{
    if(seen.has(f))return; seen.add(f);
    let t=''; try{t=fs2.readFileSync(f,'utf8')}catch(e){return}
    const css=(t.match(/<style[\s\S]*?<\/style>/gi)||[]).join('\n') || (/<html/i.test(t)?'':t);
    if(!css) return;
    const rules=/([^{}]+)\{([^{}]*)\}/g; let m;
    while((m=rules.exec(css))){
      const sel=m[1].trim().replace(/\s+/g,' ').slice(0,60), body=m[2];
      const isFocus=/:(focus|focus-visible)/i.test(sel);
      if(!isFocus && /outline\s*:\s*(?!none|0)/i.test(body))
        V.push({lec:'css',sec:sel,block:0,rule:14,msg:'outline'});
      if(/box-shadow\s*:[^;}]*\b0\s+0\s+0\b/i.test(body) || /box-shadow\s*:[^;}]*inset/i.test(body))
        V.push({lec:'css',sec:sel,block:0,rule:14,msg:'ring or inset shadow'});
      if(/(text-shadow|-webkit-text-stroke)\s*:/i.test(body))
        V.push({lec:'css',sec:sel,block:0,rule:15,msg:'engraved text'});
    }
  });
})();
const byRule={},byLec={};
V.forEach(v=>{byRule[v.rule]=(byRule[v.rule]||0)+1;byLec[v.lec]=(byLec[v.lec]||0)+1});
/* Header: this copy's own md5 and what each rule number means, on every run, so a stale copy
   is visible in the same output a worker is already reading. */
const SELF=(function(){try{return require('crypto').createHash('md5').update(fs.readFileSync(__filename)).digest('hex')}catch(e){return 'unknown'}})();
console.log('LINT md5 '+SELF+'  ·  run from the repo root with tools/imgindex.js, tools/pageobjects.json and figs3_tech.js beside it');
console.log('rules: R1 short-line/bare-number card  R2 arrow with no drawn scheme  R3 source-talk  R4 figure declaration (data-keep, data-page, key in bundle, data-native containment or union arithmetic, data-render reason incl. inline payload and generated, no upscale)  R5 repeated sentence or retyped table  R6 Arabic coverage  R7 unbreakable token  R8 caption with no figure  R9 coverage gap  R10 thin card  R11 caption quality  R12 svg attribute domain  R13 figure/caption balance  R14 no ring/edge/outline on a card (a highlight is a darker background tint, never a ring)  R15 the line is heavy and flat, not engraved  R16 everything adapts: nothing leaves the card or the screen edge and no text is cut off at any width (checked by tools/gate_render.js at 320/360/414/768/1440)');
console.log('LINT violations:',V.length,'| lectures with violations:',Object.keys(byLec).length);
if(UNSHIPPED.length){
  const byU={}; UNSHIPPED.forEach(v=>{byU[v.lec]=(byU[v.lec]||0)+1});
  const ids=Object.keys(byU).sort();
  console.log('NOT SHIPPED (in the repo, absent from lec/manifest.js, so no code path can load it): '
    +UNSHIPPED.length+' defect(s) in '+ids.length+' lecture(s) - '
    +ids.map(i=>i+':'+byU[i]).join(' '));
}
console.log('per rule:',JSON.stringify(byRule));
Object.keys(byLec).sort((a,b)=>byLec[b]-byLec[a]).forEach(l=>{
  const r=[1,2,3,4,5,6,7,8,9,10,11,12,13].map(k=>V.filter(v=>v.lec===l&&v.rule===k).length);
  console.log([l.padEnd(8),String(byLec[l]).padStart(4),r.map((n,i)=>'R'+(i+1)+':'+n).join(' ')].join(' '));
});
const CB=CAP.filter(c=>c.kind==='bad'),CW=CAP.filter(c=>c.kind==='warn');
console.log('\nFIGURE/CAPTION outside generated cards (backlog, warning only): '
  +R13W.length+' section(s) with a standalone figure and no caption, or a caption with no figure'
  +'  |  '+R13INSET+' picture(s) in prose blocks the pairing leaves unpaired (a caption covering a set, an inline illustration) - not counted as defects');
console.log('\nSECTION OPENERS under the 12-word floor (heading + figure, warning only): '+R10W.length+' in '+new Set(R10W.map(w=>w.lec)).size+' lectures');
console.log('\nCAPTIONS: '+CAP.length+' total, '+CB.length+' bad, '+CW.length+' suspect (warning only, does not fail)');
CB.slice(0,0).forEach(()=>0);
console.log('\nUNION FIGURES (declared as parts, left to right): '+UNION.length+' in '+new Set(UNION.map(u=>u.lec)).size+' lectures');
console.log('\nUNDECLARED SOURCE SIZE, LECTURE NOT YET REBUILT (backlog, not counted): '+BACKLOG.length+' figures in '+new Set(BACKLOG.map(b=>b.lec)).size+' lectures');
console.log('\nCOVERAGE (cards / slides):');
COV.forEach(c=>console.log([c.lec.padEnd(8),String(c.cards).padStart(3)+' / '+String(c.slides).padStart(3),c.gaps?('reported gaps: '+c.gaps):'no gaps reported'].join('  ')));
fs.writeFileSync('/tmp/work/lint.json',JSON.stringify({violations:V,byRule,byLec,coverage:COV,source_quality:SRCQ,backlog:BACKLOG,unions:UNION,captions:CAP,openers:R10W},null,1));
process.exit(V.length?1:0);
