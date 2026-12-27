#!/usr/bin/env node
/* gate_tags.js - every block's html must balance.
   A block whose html leaves a tag open swallows the rest of the lecture into its card: on build
   117 an unclosed <div class="pic"> in bio-01 section 10 nested sections 11-16 inside section 10,
   which read on screen as a duplicate figure on the wrong card. Nothing on the page said "markup".
   This gate refuses the build instead, for every lecture, both languages, on every run.
   A tag is closed if the block closes it, in order. Void elements and self-closed tags are ignored.
   Reporting only is not enough: the owner's rule is that the build refuses. */
const fs=require('fs'), path=require('path'), vm=require('vm');
const ROOT=path.resolve(__dirname,'..');
const sandbox={window:{}}; sandbox.window.window=sandbox.window; vm.createContext(sandbox);
const lecDir=path.join(ROOT,'lec');
const VOID=new Set(['br','img','hr','input','meta','link','source','col','area','base','wbr','embed','param','track']);
function check(html){
  const stack=[]; const errs=[]; const warns=[];
  const re=/<(\/?)([a-zA-Z][a-zA-Z0-9:-]*)((?:"[^"]*"|'[^']*'|[^>"'])*?)(\/?)>/g;
  let m;
  while((m=re.exec(html))){
    const closing=m[1]==='/', name=m[2].toLowerCase(), self=m[4]==='/';
    if(VOID.has(name)||self) continue;
    if(!closing){ stack.push(name); continue; }
    if(stack.length&&stack[stack.length-1]===name){ stack.pop(); continue; }
    const at=stack.lastIndexOf(name);
    if(at<0){ warns.push('stray </'+name+'>'); continue; }
    errs.push('</'+name+'> closes over '+stack.slice(at+1).join(','));
    stack.length=at;
  }
  if(stack.length) errs.push('never closed: '+stack.join(','));
  return {errs:errs,warns:warns};
}
/* Findings recorded before this gate existed, with the exact text they had. A recorded finding is
   not a licence to leave it: it is skipped by name so the build can ship, and it stops matching the
   moment the block changes, which brings it back as a failure. */
let known={};
try{ known=JSON.parse(fs.readFileSync(path.join(ROOT,'tools/tags_known.json'),'utf8')); }catch(e){ known={}; }
const seen={};
let bad=0, scanned=0, warns=0;
fs.readdirSync(lecDir).filter(f=>/\.js$/.test(f)&&f!=='manifest.js')
  .forEach(f=>{ try{ vm.runInContext(fs.readFileSync(path.join(lecDir,f),'utf8'),sandbox,{filename:'lec/'+f}); }catch(e){ console.log('GATE TAGS: cannot read lec/'+f+': '+e.message); bad++; } });
const Q=sandbox.window.__LECQ||{};
Object.keys(Q).forEach(key=>{
  ((Q[key]||{}).sections||[]).forEach((s,si)=>{
    (s.blocks||[]).forEach((b,bi)=>{
      ['en','ar'].forEach(lang=>{
        const h=String((b&&b[lang])||''); if(!h||h.indexOf('<')<0) return;
        scanned++;
        const r=check(h);
        if(r.errs.length){
          const id=key+' '+((s&&s.id)||si)+' block '+bi+' '+lang;
          const txt=r.errs.join('; ');
          if(known[id]===txt){ seen[id]=1; }
          else { bad++; console.log('GATE TAGS: '+id+' - '+txt); }
        }
        else if(r.warns.length){ warns++; }
      });
    });
  });
});
Object.keys(known).forEach(k=>{ if(!seen[k]) console.log('GATE TAGS cleared: '+k+' (was recorded, no longer matches - remove it from tools/tags_known.json)'); });
if(bad){ console.log('GATE FAIL: '+bad+' block(s) leave a tag open or close one out of order, out of '+scanned+' scanned.'); process.exit(1); }
console.log('GATE PASS: '+scanned+' blocks closed in order across '+Object.keys(Q).length+' lectures'+(warns?(' ('+warns+' block(s) carry an extra closing tag; harmless to the parser, counted here so the number cannot grow quietly)'):'')+'.');
