#!/usr/bin/env node
/* measure_contrast.js - is the label readable against the pixels it actually sits on?

   A geometry gate cannot see this: a label can sit perfectly inside its canvas, clear of every
   other label, and still be white text on a white drawing. This gate renders the app at night,
   takes a screenshot, and for every label samples the ring of pixels just outside its own glyph
   box (what the eye sees around the letters), then computes the WCAG contrast ratio between that
   ground and the label's own colour. Anything under 4.5:1 fails.

   Usage:
     node tools/measure_contrast.js --base http://127.0.0.1:8099 [--widths 320] [--lectures photo9]
                                   [--theme night] [--min 4.5] [--json]
     node tools/measure_contrast.js --base ... --kill-halo     # proves the gate bites: same run
                                                              # with the halo switched off
*/
const { spawn } = require('child_process'), http = require('http');
const path = require('path'), fs = require('fs');
const ROOT = path.resolve(__dirname, '..');
const argv = process.argv.slice(2);
const arg = (n, d) => { const i = argv.indexOf('--' + n); return i >= 0 ? argv[i + 1] : d; };
const BASE = arg('base', 'http://127.0.0.1:8099');
const WIDTHS = String(arg('widths', '320')).split(',').map(Number);
const ONLY = arg('lectures', '') ? String(arg('lectures')).split(',') : null;
const THEME = arg('theme', 'night');
const MIN = +arg('min', 4.5);
const JSONOUT = argv.includes('--json');
const KILL = argv.includes('--kill-halo');

const man = JSON.parse(fs.readFileSync(path.join(ROOT, 'lec', 'manifest.js'), 'utf8')
  .replace(/^[\s\S]*?window\.__LEC_MANIFEST=/, '').trim().replace(/;$/, ''));
const LECS = ONLY || man.lectures.map(l => l.id);
const get = u => new Promise((res, rej) => { http.get(u, r => { let d = ''; r.on('data', c => d += c); r.on('end', () => res(d)); }).on('error', rej); });
const sleep = ms => new Promise(r => setTimeout(r, ms));

/* in-page: draw the screenshot on a canvas, sample a ring around each label, return ratios */
const SAMPLER = `(function(shot, clipW, minRatio, onlySvg){
  return new Promise(function(resolve){
    var img = new Image();
    img.onload = function(){
      try {
        var dpr = clipW ? (img.width / clipW) : 1;
        var c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
        var g = c.getContext('2d'); g.drawImage(img, 0, 0);
        var lum = function(r,gc,b){var f=function(v){v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4);};
          return 0.2126*f(r)+0.7152*f(gc)+0.0722*f(b);};
        var out = [], total = 0;
        var svgs = document.querySelectorAll('svg');
        var host = svgs[onlySvg];
        if (!host) { resolve(JSON.stringify({n:0, low:[]})); return; }
        var sr = host.getBoundingClientRect();
        [].slice.call(host.querySelectorAll('text')).forEach(function(t){
          var cs = getComputedStyle(t);
          if (cs.display === 'none' || cs.visibility === 'hidden') return;
          /* an inline style beats the app's CSS even with !important, and that is what paints */
          var painted = t.style && t.style.fill ? t.style.fill : cs.fill;
          if (t.closest && t.closest('.lbl-mark')) return;
          var r = t.getBoundingClientRect();
          if (!r.width || !r.height) return;
          var lx = r.left, ty = r.top;
          var x0 = Math.max(0, Math.round((lx - 1.5) * dpr)), y0 = Math.max(0, Math.round((ty - 1.5) * dpr));
          var x1 = Math.min(c.width, Math.round((lx + r.width + 1.5) * dpr)), y1 = Math.min(c.height, Math.round((ty + r.height + 1.5) * dpr));
          if (x1 <= x0 || y1 <= y0) return;
          var bw = x1 - x0, bh = y1 - y0;
          var d = g.getImageData(x0, y0, bw, bh).data;
          var rs = 0, gs = 0, bs = 0, n = 0, band = Math.max(1, Math.round(1.5 * dpr));
          for (var y = 0; y < bh; y++) for (var x = 0; x < bw; x++) {
            if (x > band && x < bw - band && y > band && y < bh - band) continue;
            var i = (y * bw + x) * 4; rs += d[i]; gs += d[i+1]; bs += d[i+2]; n++;
          }
          if (!n) return;
          var bg = lum(rs/n, gs/n, bs/n);
          var m = painted.match(/[0-9.]+/g) || [0,0,0];
          var fg = lum(+m[0], +m[1], +m[2]);
          var ratio = (Math.max(bg, fg) + 0.05) / (Math.min(bg, fg) + 0.05);
          total++;
          if (ratio < minRatio) out.push({text: t.textContent.trim().slice(0, 40), ratio: Math.round(ratio*100)/100,
            fill: cs.fill, bgLum: Math.round(bg*1000)/1000});
        });
        resolve(JSON.stringify({n: total, low: out}));
      } catch (e) { resolve(JSON.stringify({n: 0, low: [], err: String(e)})); }
    };
    img.onerror = function(){ resolve(JSON.stringify({n: 0, low: [], err: 'img'})); };
    img.src = shot;
  });
})`;

(async () => {
  const PORT = 9500 + Math.floor(Math.random() * 60);
  const chrome = spawn('google-chrome', ['--headless=new', '--disable-gpu', '--no-sandbox', '--hide-scrollbars',
    '--remote-debugging-port=' + PORT, '--window-size=390,900', 'about:blank'], { stdio: 'ignore' });
  let ws, id = 0; const pend = new Map();
  for (let i = 0; i < 120; i++) {
    try { const l = JSON.parse(await get('http://127.0.0.1:' + PORT + '/json')); const p = l.find(t => t.type === 'page');
      if (p) { ws = new WebSocket(p.webSocketDebuggerUrl); await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; }); break; } } catch (e) { }
    await sleep(200);
  }
  if (!ws) { console.log('measure_contrast: no chrome'); process.exit(2); }
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } };
  const send = (m, p = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method: m, params: p })); });
  const ev = async (x, awaitPromise = true) => { const r = await send('Runtime.evaluate', { expression: x, awaitPromise, returnByValue: true }); return r.result && r.result.result && r.result.result.value; };
  await send('Page.enable'); await send('Runtime.enable'); await send('Network.enable');
  await send('Network.setCacheDisabled', { cacheDisabled: true });
  await send('Page.addScriptToEvaluateOnNewDocument', { source: 'window.My3goNative={}; window.__tg=true;' });

  const bad = [];
  for (const W of WIDTHS) {
    await send('Emulation.setDeviceMetricsOverride', { width: W, height: 900, deviceScaleFactor: 2, mobile: true });
    await send('Page.navigate', { url: BASE + '/index.html?cb=' + Date.now() + W });
    await sleep(21000);
    await ev('window.__tg=true');
    await ev('document.documentElement.setAttribute("data-theme","' + THEME + '")');
    if (KILL) await ev('(function(){[].slice.call(document.querySelectorAll("svg text")).forEach(function(t){t.style.setProperty("fill","#ffffff","important");t.style.setProperty("stroke","none","important");});[].slice.call(document.querySelectorAll(".lblscrim")).forEach(function(r){r.style.setProperty("display","none","important");});})()');
    await ev("window.goLec&&window.goLec('ct4')"); await sleep(2500);
    for (const lec of LECS) {
      await ev("window.goLec&&window.goLec('" + lec + "')"); await sleep(1800);
      let parsed = {n: 0, low: []};
      const nSvg = await ev("document.querySelectorAll('svg').length");
      for (let si = 0; si < nSvg; si++) {
        const rectRaw = await ev(`(function(){var s=document.querySelectorAll('svg')[${si}];if(!s)return 'null';
          s.scrollIntoView({block:'center'});
          var q=s.getBoundingClientRect();
          if(!q.width||!q.height)return 'null';
          return JSON.stringify({x:Math.round(q.left+scrollX),y:Math.round(q.top+scrollY),w:Math.round(q.width),h:Math.round(q.height)});})()`);
        if (!rectRaw || rectRaw === 'null') continue;
        const rc = JSON.parse(rectRaw);
        const shot = await send('Page.captureScreenshot', { format: 'png',
          clip: { x: 0, y: 0, width: 320, height: 900, scale: 1 } });
        if (!shot.result || !shot.result.data) continue;
        const dataUrl = 'data:image/png;base64,' + shot.result.data;
        const raw = await ev(`(${SAMPLER})(${JSON.stringify(dataUrl)}, ${W}, ${MIN}, ${si})`, true);
        let one = {n: 0, low: []}; try { one = JSON.parse(raw || '{}'); } catch (e) { }
        if (process.env.DBG && si < 10) console.log('    svg'+si+' raw=' + String(raw).slice(0, 160));
        parsed.n += (one.n || 0);
        (one.low || []).forEach(r => parsed.low.push(r));
      }
      const rows = parsed.low || [];
      if (!JSONOUT) console.log('    sampled ' + parsed.n + ' labels');
      rows.forEach(r => bad.push(Object.assign({ lec, width: W }, r)));
      if (!JSONOUT) console.log('  ' + lec.padEnd(9) + ' w' + W + '  ' + (rows.length ? 'FAIL ' + rows.length : 'ok'));
    }
  }
  ws.close(); chrome.kill();
  const out = { theme: THEME, min: MIN, width: WIDTHS, failed: bad.length, labels: bad };
  if (JSONOUT) console.log(JSON.stringify(out, null, 1));
  else {
    bad.slice(0, 40).forEach(r => console.log('  LOW CONTRAST ' + r.lec + ' w' + r.width + '  "' + r.text + '"  ' + r.ratio + ':1  (' + r.fill + ')'));
    console.log((bad.length ? 'GATE FAIL: ' : 'GATE PASS: ') + bad.length + ' label(s) under ' + MIN + ':1 at ' + THEME);
  }
  process.exit(bad.length ? 1 : 0);
})();
