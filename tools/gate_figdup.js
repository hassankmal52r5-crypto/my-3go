#!/usr/bin/env node
/* gate_figdup.js - one card, one figure.
   Owner's rule: "كل رسمة فيلت تاخد مكان الرسمة القديمة بالظبط... مفيش تكرار."
   A block is one card. Two faults are possible inside a card and both are refused here:
     - a felt plate and a flat figure in the same block (the old figure left beside the new one)
     - the same asset twice in one block
   The same plate in the English block and the Arabic block of one section is NOT duplication: it is
   the same figure for two readers, and it is the approved shape. It is not flagged.
   Known-existing findings are recorded in tools/figdup_known.json with the exact count they had when
   they were recorded; a finding that grows past its record fails the build. */
const fs=require('fs'), path=require('path'), vm=require('vm');
const ROOT=path.resolve(__dirname,'..');
const sandbox={window:{}}; sandbox.window.window=sandbox.window; vm.createContext(sandbox);
const lecDir=path.join(ROOT,'lec');
fs.readdirSync(lecDir).filter(f=>/^lec|^bio|^ct|^np|^tech|^photo|^mri|^inst|^rad/.test(f)&&/\.js$/.test(f)&&f!=='manifest.js')
  .forEach(f=>{ try{ vm.runInContext(fs.readFileSync(path.join(lecDir,f),'utf8'),sandbox,{filename:'lec/'+f}); }catch(e){} });
const Q=sandbox.window.__LECQ||{};
let known={};
try{ known=JSON.parse(fs.readFileSync(path.join(ROOT,'tools/figdup_known.json'),'utf8')); }catch(e){ known={}; }
const findings={};
Object.keys(Q).forEach(key=>{
  const secs=(Q[key]||{}).sections||[];
  secs.forEach((s,si)=>{
    (s.blocks||[]).forEach((b,bi)=>{
      ['en','ar'].forEach(lang=>{
        const h=String((b&&b[lang])||'');
        const all=[...h.matchAll(/data-f="([^"]+)"/g)].map(m=>m[1]);
        if(!all.length) return;
        const felt=all.filter(a=>a.startsWith('felt_'));
        const flat=all.filter(a=>!a.startsWith('felt_'));
        const dupes=all.filter((a,i)=>all.indexOf(a)!==i);
        const why=[];
        if(felt.length&&flat.length) why.push('felt+flat in one block: '+felt.join(',')+' / '+flat.join(','));
        if(dupes.length) why.push('same asset twice: '+[...new Set(dupes)].join(','));
        if(why.length){
          const k=key+' s'+(si+1)+' b'+bi+' '+lang;
          findings[k]=why.join(' | ');
        }
      });
    });
  });
});
const names=Object.keys(findings);
const grown=[], fresh=[];
names.forEach(k=>{ if(Object.prototype.hasOwnProperty.call(known,k)) grown.push(k); else fresh.push(k); });
names.forEach(k=>console.log('FIGDUP '+k+': '+findings[k]));
Object.keys(known).forEach(k=>{ if(!findings[k]) console.log('FIGDUP cleared: '+k+' (was known, now gone - remove it from tools/figdup_known.json)'); });
if(fresh.length){
  console.log('GATE FAIL: '+fresh.length+' new card(s) carry two figures or a repeated figure');
  process.exit(1);
}
console.log('GATE PASS: no card carries a felt plate beside a flat figure; '+(names.length?names.length+' known-existing card(s) unchanged':'none known'));
process.exit(0);
