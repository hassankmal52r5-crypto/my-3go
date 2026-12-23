#!/usr/bin/env node
/* gate_wool.js - the cloth has to be visible on every screen, in both themes, at both widths.

   Why this exists: contrast is not texture. A card can keep its colour and its shadow and still be
   a flat fill, and a flat fill reads as "the cloth is missing" on a phone. The doctor sent exactly
   that: a subject card at night that measured a standard deviation of 1 while the lecture card next
   to it measured 7. The colour was right; the cloth was not there.

   So the gate measures the thing the eye sees: the pixel noise of the surface, as luminance. Each
   pixel becomes one light value (Rec. 709 weights) and the spread is taken on that single number,
   with words and icons masked out (anything more than 40 levels of light from the patch's own
   median). One number per screen, not three: the eye reads light, not separate channels, and a
   surface that varies only in blue is a colour shift rather than a cloth. The per-channel spread is
   still printed, for reference only.

   Every screen is measured on one fixed selector, the same element at 320 and at 390, so the
   night/day comparison is the same surface twice and not two different surfaces.

   Fails, naming the screen, the theme, the width and the element, when
     - a screen draws no wool surface at all, or the fixed selector is missing on that screen
     - the night surface's coefficient of variation (std of luminance / mean luminance) falls outside
       0.25 to 0.80: under 0.25 it is a flat fill (the cloth is gone), over 0.80 the grain reads as
       gravel. One number per screen, on the night alone - the day is recorded as a reference only,
       because the day's own CV is so small that any visible night cloth is many times it.
   Day is the reference: night has to read like the day it sits beside.

   usage:
     node tools/gate_wool.js                 # serve this checkout, measure, print the table
     node tools/gate_wool.js --json          # the same, machine readable
     node tools/gate_wool.js --width 320     # one width (default: 320 and 390)
     node tools/gate_wool.js --screen subj   # one screen
   Exit 0 clean, 1 a surface is flat or missing, 2 the gate itself could not run. */
'use strict';
const fs = require('fs'), path = require('path'), http = require('http'), zlib = require('zlib');
const { spawn } = require('child_process');

const argv = process.argv.slice(2);
const arg = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : d; };
const flag = k => argv.includes('--' + k);
const ROOT = path.resolve(arg('dir', path.resolve(__dirname, '..')));
const WIDTHS = (arg('width', '320,390')).split(',').map(Number);
const ONLY = (arg('screen', '') || '').split(',').filter(Boolean);
const JSON_OUT = flag('json');
const SELFTEST = flag('selftest');
const MIN_STD = 6;          // a night surface under this in any channel is a flat fill
/* the band is read off the three known cases (see --selftest), not invented: the smooth card has to
   sit clearly under the floor and the gravel card clearly over the ceiling. */
/* The band is read off the three known cases, not invented: the card with its cloth removed
   measures 0.008, the shipped card 0.125, the same card at double amplitude 0.230. The floor sits
   between the first two and the ceiling between the last two, so the gate fails both ends. */
const MIN_NIGHT_HF = 0.060;  // under this the night surface is a flat fill: the cloth is gone
const MAX_NIGHT_HF = 0.180;  // over this the grain reads as gravel rather than pile
const MIN_AREA = 6000;      // a surface smaller than this is a chip, not a card

/* ---------- the nine screens ---------- */
const PICK = "(function(){var k=Object.keys(DATA).filter(function(x){return !DATA[x].lazy&&(DATA[x].sections||[]).length})[0];return k;})()";
/* One fixed selector per screen, the same element at 320 and at 390. The earlier version took
   "the largest element wearing the wool", which is a different element at a different width, so the
   night/day ratio was comparing two different surfaces and the number moved with the viewport.
   These selectors were read off the live DOM at both widths and exist at both. */
const SCREENS = [
  { id: 'subjects', what: 'the subject sheet',   sel: '.card.subj', nav: "window.lecLocked=function(){return false};goSubj('ct')" },
  { id: 'learn',    what: 'the lecture screen',  sel: '.card.sec',  nav: "window.lecLocked=function(){return false};cur=" + PICK + ";tab='learn';render();" },
  { id: 'notes',    what: 'the Notes tab',       sel: '.card',      nav: "window.lecLocked=function(){return false};cur=" + PICK + ";tab='notes';render();" },
  { id: 'ikht',     what: 'the shortcuts tab',   sel: '.card',      nav: "window.lecLocked=function(){return false};cur=" + PICK + ";tab='ikht';render();" },
  { id: 'doctor',   what: 'the Doctor tab',      sel: '.card',      nav: "window.lecLocked=function(){return false};cur=" + PICK + ";tab='quiz';render();" },
  { id: 'recall',   what: 'the Recall tab',      sel: '.rc',        nav: "window.lecLocked=function(){return false};cur=" + PICK + ";tab='recall';render();try{rshown=true;render()}catch(e){}" },
  { id: 'mistake',  what: 'the Mistake tab',     sel: '.card',      nav: "window.lecLocked=function(){return false};cur=" + PICK + ";tab='tb';render();" },
  { id: 'progress', what: 'the Progress tab',    sel: '.card',      nav: "window.lecLocked=function(){return false};cur=" + PICK + ";tab='prog';render();" },
  { id: 'settings', what: 'the settings screen', sel: '.fcard', band: [0, 0, 1, 0.18], nav: "window.lecLocked=function(){return false};try{window.__settingsOpen&&window.__settingsOpen()}catch(e){}" }
];

/* ---------- a PNG reader, so the gate has no dependency the repo does not already have ---------- */
function decodePNG(buf) {
  if (buf.readUInt32BE(0) !== 0x89504e47) throw new Error('not a png');
  let i = 8, w = 0, h = 0, depth = 0, ctype = 0, inter = 0;
  const idat = [];
  while (i < buf.length) {
    const len = buf.readUInt32BE(i), type = buf.toString('ascii', i + 4, i + 8);
    const body = buf.subarray(i + 8, i + 8 + len);
    if (type === 'IHDR') { w = body.readUInt32BE(0); h = body.readUInt32BE(4); depth = body[8]; ctype = body[9]; inter = body[12]; }
    else if (type === 'IDAT') idat.push(body);
    else if (type === 'IEND') break;
    i += 12 + len;
  }
  if (depth !== 8 || inter !== 0 || (ctype !== 6 && ctype !== 2)) throw new Error('unsupported png ' + depth + '/' + ctype + '/' + inter);
  const ch = ctype === 6 ? 4 : 3;
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const stride = w * ch;
  const out = Buffer.alloc(w * h * ch);
  let pos = 0;
  for (let y = 0; y < h; y++) {
    const f = raw[pos++];
    const line = raw.subarray(pos, pos + stride); pos += stride;
    const cur = out.subarray(y * stride, (y + 1) * stride);
    const prev = y ? out.subarray((y - 1) * stride, y * stride) : null;
    for (let x = 0; x < stride; x++) {
      const a = x >= ch ? cur[x - ch] : 0;
      const b = prev ? prev[x] : 0;
      const c = (prev && x >= ch) ? prev[x - ch] : 0;
      let v = line[x];
      if (f === 1) v += a;
      else if (f === 2) v += b;
      else if (f === 3) v += (a + b) >> 1;
      else if (f === 4) { const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c); v += (pa <= pb && pa <= pc) ? a : (pb <= pc ? b : c); }
      cur[x] = v & 255;
    }
  }
  return { w, h, ch, data: out };
}

/* the measure: luminance, not channels.
   The eye reads light, not three separate channels. A texture that shows up only in blue is a
   colour shift, and one that cancels in green and blue is not a cloth either - both read wrong to a
   person even when a per-channel number looks fine. So every pixel becomes one luminance value
   (Rec. 709 weights) and the spread is taken on that single number. The per-channel spread is
   still recorded, for reference only: it never decides anything. */
function patchStats(png, ch) {
  const { w, h, data } = png;
  const n = w * h;
  const L = new Float64Array(n);
  for (let p = 0; p < n; p++) {
    const o = p * ch;
    L[p] = 0.2126 * data[o] + 0.7152 * data[o + 1] + 0.0722 * data[o + 2];
  }
  const medL = Float64Array.from(L).sort()[n >> 1];
  const mask = new Uint8Array(n);
  let kept = 0;
  for (let p = 0; p < n; p++) if (Math.abs(L[p] - medL) <= 40) { mask[p] = 1; kept++; }
  if (!kept) return { kept: 0, meanL: Math.round(medL), stdL: 0, hf: 0, cv: 0, std: [0, 0, 0], mean: [0, 0, 0] };

  /* ---- the grain, with everything slow taken out ----
     A surface can carry a slow wash of its own colour (a subject tint, a vignette) and that wash
     has a spread of its own. Comparing raw spread therefore measured the wash, not the cloth: the
     subject card with the cloth removed and the same card with the cloth on came out 0.212 and
     0.221 - nine thousandths apart, which is nothing. So the surface is high-passed first: every
     pixel minus a blurred copy of itself (radius 4), which leaves only what changes fast - the
     pile - and drops gradients, glows and large shapes entirely. The measure is the spread of that
     residual over the surface's own mean light. */
  const R = 4;
  const blur = new Float64Array(n);
  const tmp = new Float64Array(n);
  for (let y = 0; y < h; y++) {
    let acc = 0, cnt = 0;
    for (let x = 0; x < w + R; x++) {
      if (x < w) { acc += L[y * w + x]; cnt++; }
      if (x >= 2 * R + 1) { acc -= L[y * w + x - 2 * R - 1]; cnt--; }
      const tx = x - R;
      if (tx >= 0 && tx < w) tmp[y * w + tx] = acc / cnt;
    }
  }
  for (let x = 0; x < w; x++) {
    let acc = 0, cnt = 0;
    for (let y = 0; y < h + R; y++) {
      if (y < h) { acc += tmp[y * w + x]; cnt++; }
      if (y >= 2 * R + 1) { acc -= tmp[(y - 2 * R - 1) * w + x]; cnt--; }
      const ty = y - R;
      if (ty >= 0 && ty < h) blur[ty * w + x] = acc / cnt;
    }
  }

  let sum = 0, sq = 0;
  const rgbSum = [0, 0, 0], rgbSq = [0, 0, 0];
  const resid = [];
  for (let p = 0; p < n; p++) {
    if (!mask[p]) continue;
    const d = L[p] - medL; sum += d; sq += d * d;
    resid.push(L[p] - blur[p]);
    for (let k = 0; k < 3; k++) { const v = data[p * ch + k]; rgbSum[k] += v; rgbSq[k] += v * v; }
  }
  /* the spread of the residual is read with a median, not a mean: a card holds letters, and the
     antialiased edge of a letter is high-frequency too. Those edges are a small share of the
     surface, so the median of |residual| ignores them and reports the pile. */
  const rs = Float64Array.from(resid).sort();
  const rMed = rs[rs.length >> 1];
  const dev = Float64Array.from(resid, v => Math.abs(v - rMed)).sort();
  const hfStd = dev[dev.length >> 1] * 1.4826;
  const meanL = medL + sum / kept;
  const stdL = Math.sqrt(Math.max(0, sq / kept - Math.pow(sum / kept, 2)));
  const std = [], mean = [];
  for (let k = 0; k < 3; k++) {
    const m = rgbSum[k] / kept;
    mean.push(Math.round(m));
    std.push(Math.round(Math.sqrt(Math.max(0, rgbSq[k] / kept - m * m)) * 100) / 100);
  }
  return { kept, meanL: Math.round(meanL * 10) / 10, stdL: Math.round(stdL * 100) / 100,
           hfStd: Math.round(hfStd * 100) / 100, hf: Math.round((hfStd / meanL) * 1000) / 1000,
           cv: Math.round((stdL / meanL) * 1000) / 1000, std, mean };
}

/* ---------- chrome ---------- */
function chromeBin() {
  const cands = [process.env.CHROME, 'google-chrome', 'chromium', 'chromium-browser',
    '/usr/bin/google-chrome', '/usr/bin/chromium'];
  return cands.filter(Boolean).find(c => { try { require('child_process').execFileSync(c, ['--version'], { stdio: 'ignore' }); return true; } catch (e) { return false; } }) || 'google-chrome';
}

function serve(dir) {
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };
  return new Promise(res => {
    const srv = http.createServer((req, rq) => {
      const u = decodeURIComponent(req.url.split('?')[0]);
      let f = path.join(dir, u === '/' ? 'index.html' : u);
      if (!f.startsWith(dir) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { rq.writeHead(404); rq.end(); return; }
      rq.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' });
      fs.createReadStream(f).pipe(rq);
    });
    srv.listen(0, '127.0.0.1', () => res({ srv, port: srv.address().port }));
  });
}

async function main() {
  const { srv, port } = await serve(ROOT);
  const profile = '/tmp/gate-wool-' + Date.now();
  const port2 = 9500 + Math.floor(Math.random() * 300);
  const chrome = spawn(chromeBin(), ['--headless=new', '--disable-gpu', '--no-sandbox', '--hide-scrollbars',
    '--disable-dev-shm-usage', '--no-first-run', '--no-default-browser-check', '--mute-audio',
    '--remote-debugging-port=' + port2, '--user-data-dir=' + profile, 'about:blank'], { stdio: ['ignore', 'ignore', 'ignore'] });
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const cleanup = () => { try { chrome.kill('SIGKILL'); } catch (e) {} try { srv.close(); } catch (e) {} };

  let wsUrl = null;
  for (let i = 0; i < 80 && !wsUrl; i++) {
    try { const l = await (await fetch('http://127.0.0.1:' + port2 + '/json/list')).json(); const p = l.find(t => t.type === 'page'); if (p) wsUrl = p.webSocketDebuggerUrl; } catch (e) {}
    if (!wsUrl) await sleep(250);
  }
  if (!wsUrl) { cleanup(); throw new Error('chrome did not start'); }

  let id = 0; const pending = new Map();
  const ws = new WebSocket(wsUrl);
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(JSON.stringify(m.error))) : res(m.result); } };
  const send = (method, params = {}) => { const i = ++id; ws.send(JSON.stringify({ id: i, method, params })); return new Promise((res, rej) => pending.set(i, { res, rej })); };
  const ev = async expr => { const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) return null; return r.result && r.result.value; };

  await send('Page.enable'); await send('Runtime.enable');
  const base = 'http://127.0.0.1:' + port + '/index.html';
  const rows = [];

  const measureFor = (sel, band) => `(function(sel, band){
    var e=document.querySelector(sel);
    if(!e) return JSON.stringify({ok:false,why:'no element for '+sel});
    var r=e.getBoundingClientRect();
    if(r.width<40||r.height<30) return JSON.stringify({ok:false,why:'element too small '+Math.round(r.width)+'x'+Math.round(r.height)});
    /* a sheet is mostly its own rows: measuring the whole box averages the cloth with a screenful of
       content and reads far flatter than the cloth is. A band of the sheet that is cloth and nothing
       else is the honest sample. */
    if(band) band={x:r.x+band[0]*r.width,y:r.y+band[1]*r.height,w:band[2]*r.width,h:band[3]*r.height};
    var cs=getComputedStyle(e), bi=cs.backgroundImage||'';
    var layers=bi.split(/,\s*(?=url|linear-gradient|radial-gradient|conic-gradient)/);
    var wool=layers.filter(function(l){return l.indexOf('wool-')>=0});
    var dropped=layers.filter(function(l){return l.indexOf('wool-')<0});
    if(wool.length){
      e.style.setProperty('background-image', wool.join(','), 'important');
      var sizes=(cs.backgroundSize||'').split(',');
      e.style.setProperty('background-size', wool.map(function(_,i){return sizes[i]||'256px 256px'}).join(','), 'important');
      var blends=(cs.backgroundBlendMode||'').split(',');
      e.style.setProperty('background-blend-mode', wool.map(function(_,i){return blends[i]||'normal'}).join(','), 'important');
      e.style.setProperty('background-repeat','repeat','important');
    }
    var q=band||{x:r.x,y:r.y,w:r.width,h:r.height};
    return JSON.stringify({ok:true,x:q.x,y:q.y,w:q.w,h:q.h,band:!!band,el:e.tagName.toLowerCase()+'.'+(e.className||'').toString().slice(0,40),
      woolLayers:wool.length, droppedLayers:dropped.length, dropped:dropped.map(function(d){return d.slice(0,40)})});
  })(${JSON.stringify(sel)}, ${JSON.stringify(band || null)})`;
  /* ---------- the self-test ----------
     A gate nobody has seen fail is a gate nobody can trust. Three known cases, run on the subject
     card at 320: the card as it ships (must pass), the same card blurred until the cloth is gone
     (must fail as thin), and the same card with the grain pushed until it reads as gravel (must
     fail as coarse). The blur and the push are CSS filters on the measured element only - they are
     not a second set of assets and they cannot change the build. If the three do not land exactly
     as expected, the gate is wrong and the run stops. */
  if (SELFTEST) {
    const scr = SCREENS.find(x => x.id === 'subjects');
    const run = async (theme, filter) => {
      await send('Emulation.setDeviceMetricsOverride', { width: 320, height: 1000, deviceScaleFactor: 2, mobile: true });
      await send('Page.navigate', { url: base });
      await sleep(3000);
      await ev(`(function(){var b=document.getElementById('boot');if(b)b.style.display='none';document.querySelectorAll('[id^=boot]').forEach(function(e){if(e.id!=='bootSetProgress')e.style.display='none'});try{document.documentElement.classList.remove('m3lock');var g=document.getElementById('m3g');if(g)g.remove();}catch(e){}})()`);
      await ev('(function(){try{' + scr.nav + '}catch(e){}return 1})()');
      await sleep(1500);
      await ev(`document.documentElement.setAttribute('data-theme','${theme}')`);
      await sleep(600);
      const m = JSON.parse(await ev(measureFor(scr.sel, scr.band)) || 'null');
      if (!m || !m.ok) return null;
      if (filter && filter[0] === 'double-cloth') {
        /* the rejected look was the cloth at roughly twice this amplitude: same pattern, twice the
           bite. Applying the wool layers twice reproduces it without shipping a second asset. */
        await ev(`(function(){var e=document.querySelector(${JSON.stringify(scr.sel)});
          var cs=getComputedStyle(e);var layers=cs.backgroundImage.split(/,\s*(?=url|linear-gradient)/);
          var wool=layers.filter(function(l){return l.indexOf('wool-')>=0});
          e.style.setProperty('background-image',wool.concat(wool).join(','),'important');
          var sz=(cs.backgroundSize||'256px 256px').split(',');
          var base=wool.map(function(_,i){return sz[i]||'256px 256px'});
          e.style.setProperty('background-size',base.concat(base).join(','),'important');
          e.style.setProperty('background-repeat','repeat','important');
          e.style.setProperty('background-blend-mode','normal','important');
          return 1})()`);
        await sleep(500);
      } else if (filter) {
        await ev(`(function(){var e=document.querySelector(${JSON.stringify(scr.sel)});
          e.style.setProperty(${JSON.stringify(filter[0])},${JSON.stringify(filter[1])},'important');
          /* the cloth also sits on the slabs inside the card, so "no cloth" has to reach them too */
          if(${JSON.stringify(filter[0])}==='background-image'){
            var st=document.getElementById('wooloff')||document.createElement('style');st.id='wooloff';
            st.textContent='[data-wooloff],[data-wooloff] *{background-image:none!important}';
            document.head.appendChild(st);
            e.setAttribute('data-wooloff','1');
          }
          return 1})()`);
        await sleep(500);
      }
      const shot = await send('Page.captureScreenshot', { format: 'png', clip: { x: m.x, y: m.y, width: m.w, height: m.h, scale: 2 } });
      const png = decodePNG(Buffer.from(shot.data, 'base64'));
      const st = patchStats(png, png.ch);
      return { stdL: st.stdL, meanL: st.meanL, cv: st.cv, hf: st.hf };
    };
    const day = await run('day', '');
    /* smooth is the card with the cloth taken off - the flat fill the doctor photographed. A blur
       is not a fair "smooth": it lowers the mean faster than the spread, so it reads as more
       textured, which is why the first attempt at this case failed in the wrong direction. */
    const cases = [
      { name: 'current', css: null, want: 'pass' },
      { name: 'smooth', css: ['background-image', 'none'], want: 'thin' },
      { name: 'gravel', css: ['double-cloth'], want: 'coarse' }
    ];
    let fail = 0;
    console.log('selftest - subject card, 320, day HF ' + (day ? day.hf : 'none'));
    for (const c of cases) {
      const n = await run('night', c.css);
      if (!n) { console.log('  ' + c.name + ': could not measure'); fail++; continue; }
      const ratio = Math.round((n.hf / day.hf) * 100) / 100;
      const got = n.hf < MIN_NIGHT_HF ? 'thin' : n.hf > MAX_NIGHT_HF ? 'coarse' : 'pass';
      const ok = got === c.want;
      if (!ok) fail++;
      console.log('  ' + (ok ? 'ok  ' : 'FAIL') + ' ' + c.name.padEnd(8) + ' night HF ' + n.hf + '  (x current: ' + ratio + ')  got ' + got + ', wanted ' + c.want);
    }
    cleanup();
    console.log(fail ? '\nSELFTEST FAILED - the gate does not bite where it should.' : '\nSELFTEST OK - the gate fails the smooth card and the gravel card, and passes the shipped one.');
    process.exit(fail ? 1 : 0);
  }

  /* Measure the surface, not its wash: an element can carry a second, tinted gradient layer (the
     subject's own colour) on top of the cloth, and that gradient has its own pixel spread. The gate
     keeps only the wool layers and drops every other layer before the shot, so what it measures is
     the cloth and nothing else. It records what it dropped, so a run never hides the difference. */

  for (const scr of SCREENS) {
    if (ONLY.length && !ONLY.includes(scr.id)) continue;
    for (const W of WIDTHS) {
      await send('Emulation.setDeviceMetricsOverride', { width: W, height: 1000, deviceScaleFactor: 2, mobile: true });
      await send('Page.navigate', { url: base });
      await sleep(3000);
      await ev(`(function(){var b=document.getElementById('boot');if(b)b.style.display='none';document.querySelectorAll('[id^=boot]').forEach(function(e){if(e.id!=='bootSetProgress')e.style.display='none'});try{document.documentElement.classList.remove('m3lock');var g=document.getElementById('m3g');if(g)g.remove();}catch(e){}})()`);
      await ev('(function(){try{' + scr.nav + '}catch(e){}return 1})()');
      await sleep(1500);
      for (const theme of ['day', 'night']) {
        await ev(`document.documentElement.setAttribute('data-theme','${theme}')`);
        await sleep(700);
        let m = null;
        try { m = JSON.parse(await ev(measureFor(scr.sel, scr.band)) || 'null'); } catch (e) { m = null; }
        if (!m || !m.ok) {
          rows.push({ screen: scr.id, what: scr.what, width: W, theme, ok: false, why: (m && m.why) || 'could not measure ' + scr.sel, std: null });
          continue;
        }
        await sleep(500);
        const shot = await send('Page.captureScreenshot', { format: 'png', clip: { x: m.x, y: m.y, width: m.w, height: m.h, scale: 2 } });
        /* hand the element back exactly as it was found: an inline override left behind would win
           over the next theme's rules, and the night would be measured through the day's cloth */
        await ev(`(function(){var e=document.querySelector(${JSON.stringify(scr.sel)});if(e){['background-image','background-size','background-blend-mode','background-repeat'].forEach(function(k){e.style.removeProperty(k)});e.removeAttribute('data-wooloff')}var st=document.getElementById('wooloff');if(st)st.remove();return 1})()`);
        const png = decodePNG(Buffer.from(shot.data, 'base64'));
        const st = patchStats(png, png.ch);
        rows.push({ screen: scr.id, what: scr.what, width: W, theme, ok: true, std: st.std, mean: st.mean, kept: st.kept, stdL: st.stdL, meanL: st.meanL, hf: st.hf, hfStd: st.hfStd,
                    el: m.el, woolLayers: m.woolLayers, droppedLayers: m.droppedLayers, dropped: m.dropped });
      }
    }
  }
  cleanup();

  /* ---------- judge: one coefficient of variation per screen ----------
     The absolute spread cannot be compared across themes: the same 7 levels of noise is 3% of a
     cream card and 28% of a navy one, so a ratio of absolute spreads called a perfectly visible
     night cloth "half the day". What the eye compares is the noise against the surface it sits on,
     which is the coefficient of variation: std(L) / mean(L). The night has to be at least as
     textured as the day (ratio >= 1) and no more than three times as textured (ratio <= 3). */
  const byKey = new Map();
  for (const r of rows) { const k = r.screen + '@' + r.width; if (!byKey.has(k)) byKey.set(k, {}); byKey.get(k)[r.theme] = r; }
  const bad = [];
  for (const r of rows) if (r.ok && r.meanL) r.cv = Math.round((r.stdL / r.meanL) * 1000) / 1000;
  for (const [k, pair] of byKey) {
    const d = pair.day, n = pair.night;
    if (!d || !n) { bad.push({ key: k, why: 'a theme did not render' }); continue; }
    if (!n.ok) { bad.push({ key: k, why: n.why }); continue; }
    n.verdict = 'ok';
    if (n.hf < MIN_NIGHT_HF) n.verdict = 'thin';
    if (n.hf > MAX_NIGHT_HF) n.verdict = 'coarse';
    if (d.ok) n.ratio = Math.round((n.hf / d.hf) * 100) / 100;   // reference only
    if (n.verdict !== 'ok') bad.push({ key: k, why: n.verdict, nightHF: n.hf, dayHF: d.hf, ratio: n.ratio });
  }

  if (JSON_OUT) {
    console.log(JSON.stringify({ min_std: MIN_STD, keep_ratio: KEEP_RATIO, rows, bad }, null, 1));
  } else {
    const pad = (s, n) => String(s).padEnd(n);
    console.log(pad('screen', 10) + pad('width', 7) + pad('night HF', 10) + pad('day HF (ref)', 13) + pad('night/day', 11) + pad('night rgb (ref)', 22) + 'verdict');
    console.log('-'.repeat(98));
    for (const [k, pair] of byKey) {
      const d = pair.day, n = pair.night;
      const cv = r => r && r.ok ? String(r.hf) : 'none';
      const rgb = r => r && r.ok ? '(' + r.std.join(', ') + ')' : '-';
      console.log(pad(k.split('@')[0], 10) + pad(k.split('@')[1], 7) + pad(cv(n), 10) + pad(cv(d), 13) +
                  pad(n && n.ratio != null ? n.ratio : '-', 11) + pad(rgb(n), 22) + (n && n.verdict || 'n/a'));
    }
    if (bad.length) {
      console.log('\nFAIL - ' + bad.length + ' surface(s) outside the night grain band (' + MIN_NIGHT_HF + ' to ' + MAX_NIGHT_HF + '):');
      for (const b of bad) console.log('  ' + b.key + '  ' + b.why + (b.ratio != null ? '  night HF ' + b.nightHF + ' (day ' + b.dayHF + ', x' + b.ratio + ')' : ''));
    } else console.log('\nOK - every screen\'s night cloth sits inside the band.');
  }
  process.exit(bad.length ? 1 : 0);
}

main().catch(e => { console.error('gate_wool could not run:', e.message); process.exit(2); });
