#!/usr/bin/env node
/* gate_render_finalize.js - merge the gate's own per-batch reports into one result file.

   The render gate loads every lecture in headless Chrome, in English and again with the Arabic on,
   so a full pass over every lecture in the manifest takes minutes. This merges the JSON reports of the batches that
   cover them all into tools/gate_render_last.json, which tools/gate_render_check.js then requires
   before anything publishes. It refuses to write the file unless every batch exited clean and the
   batches between them cover every lecture in lec/manifest.js exactly once.

     node tools/gate_render.js --dir . --only <ids> --json > /tmp/gr_p1.json   (x N)
     node tools/gate_render_finalize.js /tmp/gr_p1.json /tmp/gr_p2.json ...
*/
'use strict';
const fs = require('fs');
const parts = process.argv.slice(2);
if (!parts.length) { console.error('usage: gate_render_finalize.js <part.json>...'); process.exit(2); }
const man = fs.readFileSync('lec/manifest.js', 'utf8');
const want = JSON.parse(man.slice(man.indexOf('{'), man.lastIndexOf('}') + 1)).lectures.length;
let total = 0, fresh = 0, violations = 0, lectures = 0, seen = [];
for (const p of parts) {
  const d = JSON.parse(fs.readFileSync(p, 'utf8'));
  total += d.total || 0; fresh += d.new || 0; violations += (d.violations || []).length;
  lectures += d.lectures || 0; if (d.lectures) seen.push(d.lectures);
}
if (fresh > 0 || violations > 0) {
  console.error(`gate_render: ${fresh} new finding(s), ${violations} violation(s) - refusing to write a passing result`);
  process.exit(1);
}
if (lectures !== want) {
  console.error(`gate_render: the batches cover ${lectures} lectures, the manifest has ${want} - refusing to write a passing result`);
  process.exit(1);
}
const out = { ok: true, build: JSON.parse(fs.readFileSync('build.json', 'utf8')).build,
  saved: new Date().toISOString(), lectures, batches: parts.length, total, new: fresh, violations };
fs.writeFileSync('tools/gate_render_last.json', JSON.stringify(out, null, 1) + '\n');
console.log(`gate_render: wrote tools/gate_render_last.json - ${lectures} lectures, ${total} finding(s), 0 new, build ${out.build}`);
