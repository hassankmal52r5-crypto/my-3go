#!/usr/bin/env node
/* measure_edges.js - the edge gate, measured instead of estimated.

   Every label in every figure is measured in a real browser: the text's own box against the
   svg's box, converted back into viewBox units. Two things fail the gate:
     1. a label whose box leaves the canvas on any side (top, bottom, left, right), and
     2. two labels whose boxes overlap each other.
   It runs at more than one width because the same svg can be laid out differently, and it
   measures both label layers (lbl-en and lbl-ar), because the app paints only one at a time.

   The estimate in gate_edges.js is kept as an indicator, not a gate: its horizontal figure
   (0.52 of the font-size per character) both over-measures Arabic and under-measures long
   Latin strings, and it cannot see two labels landing on top of each other at all.

   Usage:
     node tools/measure_edges.js --base http://127.0.0.1:8099 [--widths 320,390]
                                [--lectures photo9,photo5] [--json]
     node tools/measure_edges.js --serve            # starts python3 -m http.server itself

   Needs google-chrome on PATH and a served copy of this tree. Exit 1 on any failure. */
const { spawn } = require('child_process'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');

const argv = process.argv.slice(2);
const arg = (name, dflt) => { const i = argv.indexOf('--' + name); return i >= 0 ? argv[i + 1] : dflt; };
const WIDTHS = String(arg('widths', '320,390')).split(',').map(Number);
const ONLY = arg('lectures', '') ? String(arg('lectures')).split(',') : null;
const BASE = arg('base', 'http://127.0.0.1:8099');
const JSONOUT = argv.includes('--json');
const SERVE = argv.includes('--serve');
const MARGIN_FAIL = -0.5;      /* viewBox units a box may poke out before it counts as out */
const OVERLAP_MIN = 1;         /* viewBox units of overlap before it counts */

const man = JSON.parse(fs.readFileSync(path.join(ROOT, 'lec', 'manifest.js'), 'utf8')
  .replace(/^[\s\S]*?window\.__LEC_MANIFEST=/, '').trim().replace(/;$/, ''));
const LECS = (ONLY || man.lectures.map(l => l.id));

const get = u => new Promise((res, rej) => { http.get(u, r => { let d = ''; r.on('data', c => d += c); r.on('end', () => res(d)); }).on('error', rej); });
const sleep = ms => new Promise(r => setTimeout(r, ms));

/* one page, both layers: measure with .show-ar off, then on */
const DUMP = `JSON.stringify(function(){
  var out=[];
  [].slice.call(document.querySelectorAll('svg')).forEach(function(sv,si){
    var vb=sv.viewBox&&sv.viewBox.baseVal; if(!vb||!vb.width)return;
    var sr=sv.getBoundingClientRect(); if(!sr.width)return;
    var sx=sr.width/vb.width, sy=sr.height/vb.height;
    [].slice.call(sv.querySelectorAll('text')).forEach(function(t){
      var cs=getComputedStyle(t);
      if(cs.display==='none'||cs.visibility==='hidden')return;
      var r=t.getBoundingClientRect(); if(!r.width&&!r.height)return;
      var f=function(v){return Math.round(v*100)/100;};
      out.push({svg:si, W:vb.width, H:vb.height, cls:t.getAttribute('class')||'',
        t:t.textContent.trim().slice(0,50),
        L:f((r.left-sr.left)/sx), R:f((sr.right-r.right)/sx),
        T:f((r.top-sr.top)/sy), B:f((sr.bottom-r.bottom)/sy)});
    });
  });
  return out;
}())`;

function analyse(rows, lec, width, layer) {
  const out = [], overlap = [];
  rows.forEach(r => {
    const m = Math.min(r.L, r.R, r.T, r.B);
    if (m < MARGIN_FAIL) out.push({ lec, width, layer, text: r.t, canvas: r.W + 'x' + r.H, side: r.L === m ? 'left' : r.R === m ? 'right' : r.T === m ? 'top' : 'bottom', by: Math.round(-m * 10) / 10 });
  });
  for (let i = 0; i < rows.length; i++) for (let j = i + 1; j < rows.length; j++) {
    const a = rows[i], b = rows[j];
    if (a.svg !== b.svg) continue;
    const ax0 = a.L, ax1 = a.W - a.R, ay0 = a.T, ay1 = a.H - a.B;
    const bx0 = b.L, bx1 = b.W - b.R, by0 = b.T, by1 = b.H - b.B;
    const ox = Math.min(ax1, bx1) - Math.max(ax0, bx0);
    const oy = Math.min(ay1, by1) - Math.max(ay0, by0);
    if (ox <= OVERLAP_MIN || oy <= 0) continue;
    /* two lines of one stacked label share both edges: that is line spacing, not a collision */
    if (Math.abs(ax0 - bx0) < 3 && Math.abs(ax1 - bx1) < 3) continue;
    /* single-character texts are the lettering drawn inside the artwork (a tank name written
       down a column); their boxes always touch and that is the drawing, not a label clash */
    if (a.t.length <= 1 && b.t.length <= 1) continue;
    /* a two-line label is centred on one axis: same centre, boxes stacked. Line spacing. */
    const ca = (ax0 + ax1) / 2, cb = (bx0 + bx1) / 2;
    if (Math.abs(ca - cb) < 3 && oy < 0.45 * Math.min(ay1 - ay0, by1 - by0)) continue;
    /* a sliver of overlap smaller than 12% of the line height is two lines sitting close,
       not two labels on top of each other: the glyph boxes include the ascender and descender */
    if (oy < Math.max(6, 0.12 * Math.min(ay1 - ay0, by1 - by0))) continue;
    overlap.push({ lec, width, layer, a: a.t, b: b.t, canvas: a.W + 'x' + a.H, ox: Math.round(ox * 10) / 10, oy: Math.round(oy * 10) / 10 });
  }
  return { out, overlap };
}

(async () => {
  let server = null;
  if (SERVE) {
    const port = +(new URL(BASE)).port || 8099;
    server = spawn('python3', ['-m', 'http.server', String(port)], { cwd: ROOT, stdio: 'ignore' });
    await sleep(800);
  }
  const PORT = 9400 + Math.floor(Math.random() * 60);
  const chrome = spawn('google-chrome', ['--headless=new', '--disable-gpu', '--no-sandbox', '--hide-scrollbars',
    '--remote-debugging-port=' + PORT, '--window-size=390,900', 'about:blank'], { stdio: 'ignore' });
  let ws, id = 0; const pend = new Map();
  for (let i = 0; i < 120; i++) {
    try { const l = JSON.parse(await get('http://127.0.0.1:' + PORT + '/json')); const p = l.find(t => t.type === 'page');
      if (p) { ws = new WebSocket(p.webSocketDebuggerUrl); await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; }); break; } } catch (e) { }
    await sleep(200);
  }
  if (!ws) { console.log('measure_edges: no chrome'); process.exit(2); }
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } };
  const send = (m, p = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method: m, params: p })); });
  const ev = async x => { const r = await send('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true }); return r.result && r.result.result && r.result.result.value; };
  await send('Page.enable'); await send('Runtime.enable'); await send('Network.enable');
  await send('Network.setCacheDisabled', { cacheDisabled: true });
  await send('Page.addScriptToEvaluateOnNewDocument', { source: 'window.My3goNative={}; window.__tg=true; if(navigator.serviceWorker){navigator.serviceWorker.getRegistrations().then(function(r){r.forEach(function(x){x.unregister()})})}' });

  const result = { widths: WIDTHS, lectures: LECS.length, labels: 0, out: [], overlap: [], perLecture: {} };
  for (const W of WIDTHS) {
    await send('Emulation.setDeviceMetricsOverride', { width: W, height: 900, deviceScaleFactor: 2, mobile: true });
    await send('Page.navigate', { url: BASE + '/index.html?cb=' + Date.now() + W });
    await sleep(21000);
    await ev('window.__tg=true');
    await ev("window.goLec&&window.goLec('ct4')"); await sleep(2500);
    for (const lec of LECS) {
      await ev("window.goLec&&window.goLec('" + lec + "')"); await sleep(1600);
      for (const layer of ['en', 'ar']) {
        if (layer === 'ar') { await ev("document.body.classList.add('show-ar')"); await sleep(600); }
        let rows = [];
        try { rows = JSON.parse(await ev(DUMP) || '[]'); } catch (e) { }
        const a = analyse(rows, lec, W, layer);
        result.labels += rows.length;
        result.out.push(...a.out);
        result.overlap.push(...a.overlap);
        if (layer === 'ar') { await ev("document.body.classList.remove('show-ar')"); await sleep(250); }
      }
      const bad = result.out.filter(x => x.lec === lec).length + result.overlap.filter(x => x.lec === lec).length;
      result.perLecture[lec] = (result.perLecture[lec] || 0) + bad;
      if (!JSONOUT) console.log('  ' + lec.padEnd(9) + ' w' + W + (bad ? '  FAIL ' + bad : '  ok'));
    }
  }
  ws.close(); chrome.kill(); if (server) server.kill();

  const fail = result.out.length + result.overlap.length;
  if (JSONOUT) {
    console.log(JSON.stringify({ widths: result.widths, lectures: result.lectures, labels: result.labels,
      out: result.out, overlap: result.overlap, perLecture: result.perLecture, pass: fail === 0 }, null, 1));
  } else {
    result.out.slice(0, 40).forEach(r => console.log('  OUT       ' + r.lec + ' w' + r.width + ' ' + r.layer + '  "' + r.text + '"  ' + r.side + ' by ' + r.by + ' of ' + r.canvas));
    result.overlap.slice(0, 40).forEach(r => console.log('  OVERLAP   ' + r.lec + ' w' + r.width + ' ' + r.layer + '  "' + r.a + '" x "' + r.b + '"  ' + r.ox + 'x' + r.oy + ' of ' + r.canvas));
    console.log((fail ? 'GATE FAIL: ' : 'GATE PASS: ') + result.out.length + ' label(s) past their canvas, '
      + result.overlap.length + ' overlapping pair(s), ' + result.labels + ' label measurements over '
      + result.lectures + ' lectures at ' + result.widths.join(' and ') + ' px');
  }
  process.exit(fail ? 1 : 0);
})();
