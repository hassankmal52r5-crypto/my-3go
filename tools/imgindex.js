const fs = require('fs'), path = require('path');
/* The figure index the publish gate reads: every .webp payload a figs*.js pack carries, with its
   pixel size. It used to scan a fixed scratch directory (/tmp/my3go-push) that only existed on the
   machine the gate was written on, so on any other checkout lint.js stopped with "imgindex.js is
   missing or unreadable beside lint.js" and no lecture could be gated at all. The packs live in the
   repository itself, so the index is built from the checkout the gate is running in; a directory
   passed as argv[2] still wins, for anyone who keeps the packs somewhere else. */
const ROOT = process.argv[2] || path.resolve(__dirname, '..');
function sizeOf(b64){
  const b=Buffer.from(b64,'base64');
  if(b.length<30) return null;
  const tag=b.toString('ascii',12,16);
  if(tag==='VP8X') return {w:1+b.readUIntLE(24,3),h:1+b.readUIntLE(27,3)};
  if(tag==='VP8 '){for(let i=20;i<b.length-9;i++){if(b[i]===0x9d&&b[i+1]===0x01&&b[i+2]===0x2a)return {w:b.readUInt16LE(i+3)&0x3fff,h:b.readUInt16LE(i+5)&0x3fff}}}
  if(tag==='VP8L'){const v=b.readUInt32LE(21);return {w:(v&0x3fff)+1,h:((v>>14)&0x3fff)+1}}
  return null;
}
const idx={};
fs.readdirSync(ROOT).filter(f=>/^figs.*\.js$/.test(f)).forEach(f=>{
  const t=fs.readFileSync(path.join(ROOT,f),'utf8');
  const re=/"([^"]+\.webp)"\]="data:image\/webp;base64,([A-Za-z0-9+\/=]+)"/g;
  let m;while((m=re.exec(t))){const s=sizeOf(m[2]);if(s)idx[m[1]]={w:s.w,h:s.h,bytes:Math.round(m[2].length*0.75)};}
});
module.exports=idx;
if(require.main===module){
  const keys=Object.keys(idx);
  console.log('indexed',keys.length,'figures from',ROOT);
  ['tech1p_8.webp','tech1p_18.webp','tech1p_23.webp'].forEach(k=>{
    const cand=[k,k.replace(/^tech(\d+)p_/,'t$1_'),k.replace(/^tech(\d+)p_/,'tech$1_')];
    const hit=cand.find(c=>idx[c]);
    console.log(k,'->',hit?hit+' '+JSON.stringify(idx[hit]):'not found');
  });
}
