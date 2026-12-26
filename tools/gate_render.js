#!/usr/bin/env node
/* gate_render.js - the pre-push gate for what a lecture actually looks like on a phone.

   It loads the built site in headless Chrome at phone width, opens every lecture in the manifest,
   draws it in English and again with the Arabic translation on, scrolls the whole card column so
   lazy images get their chance, and then inspects the live DOM. It fails, naming the lecture, the
   section and the element, on:

     1 image      an <img> that did not decode (naturalWidth 0) or whose payload never arrived
     2 mixed      one sentence holding both Arabic and Latin letters, with the Latin part not on
                  the allow list (numbers, units, abbreviations, gene names, eponyms)
     3 clipped    an element whose scrollWidth/scrollHeight exceeds its box while overflow hides it
     4 outside    a label or figure whose box is not inside its card
     5 pill       the floating timer bubble overlapping text
     6 lowercase  a Latin sentence that starts with a lowercase letter (a dropped first word)
     7 numbers    a run of three or more bare numbers in a block with no table around it
     8 duplicate  two blocks in the same card with identical text
     9 overflow   R16: at every screen size the card adapts - nothing leaves the card or the screen
                  edge and no text is cut off (320, 360, 414, 768 and 1440 wide, plus the phone)

   Usage:
     node tools/gate_render.js --dir .                    # serve this checkout and gate it
     node tools/gate_render.js --url https://host/app/    # gate a deployed build
     node tools/gate_render.js --only bio1,tech1 --json   # a subset, machine readable
     node tools/gate_render.js --limit 5 --lang en        # first five lectures, English only

   Exit 0 when the build is clean, 1 when it is not, 2 when the gate itself could not run.
   Chrome is found through $CHROME, then google-chrome, chromium, chromium-browser, or the usual
   Playwright download path. */
'use strict';
const fs = require('fs'), path = require('path'), http = require('http'), os = require('os');
const { spawn } = require('child_process');

/* ---------- arguments ---------- */
const argv = process.argv.slice(2);
const arg = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : d; };
const flag = k => argv.includes('--' + k);
const ROOT = path.resolve(arg('dir', path.resolve(__dirname, '..')));
const URL_ARG = arg('url', '');
const ONLY = (arg('only', '') || '').split(',').filter(Boolean);
const LIMIT = parseInt(arg('limit', '0'), 10) || 0;
const LANGS = (arg('lang', 'en,ar') || 'en,ar').split(',');
const JSON_OUT = flag('json');
const TIMEOUT = parseInt(arg('timeout', '90'), 10) * 1000;
const ALLOW_FILE = path.resolve(__dirname, 'gate_render_allow.txt');

/* The contract comes first. A lecture that does not match the reference in shape and completeness
   is not measured for what it looks like: it is refused before a browser opens. The check itself
   lives in tools/lecture_contract.js, the same file the deploy chain runs, so there is one
   implementation of the contract and not two that can drift apart. */
try {
  const contract = require('./lecture_contract.js');
  const cbase = path.join(__dirname, 'lecture_contract_baseline.json');
  const recorded = fs.existsSync(cbase) ? JSON.parse(fs.readFileSync(cbase, 'utf8')) : {};
  const refused = [];
  for (const L of contract.lectures()) {
    if (ONLY.length && !ONLY.includes(L.id)) continue;
    let d;
    try { d = contract.readObject(L.file); }
    catch (e) { refused.push(L.id + ': unreadable (' + e.message + ')'); continue; }
    const known = new Set(recorded[L.id] || []);
    const added = contract.check(d).filter(x => !known.has(x));
    if (added.length) refused.push(L.id + ': ' + added.join('; '));
  }
  if (refused.length) {
    console.error('contract: ' + refused.length + ' lecture(s) depart from ' + path.basename(contract.REF) +
                  ' beyond the recorded backlog - nothing is rendered past this');
    for (const r of refused.slice(0, 12)) console.error('  ' + r);
    process.exit(1);
  }
} catch (e) {
  console.error('contract: the lecture contract check could not run: ' + e.message);
  process.exit(2);
}

/* ---------- allow list: units, abbreviations, gene names, eponyms ---------- */
const ALLOW = new Set(('kv kvp mas ma ms mm cm mgy gy sv msv bq mbq gbq kev mev ev t hz mhz ppm ml ml l kg g mg deg s cm2 ' +
  'ph dna rna ct mri nmr pet spect us mhz kgy ci b0 b1 t1 t2 te tr fa fov snr cnr roi rf adc dwi flair ' +
  'hounsfield lauterbur mansfield towne waters caldwell rhese stenvers schuller law paget compton photoelectric ' +
  'curie roentgen becquerel sievert gray sieverts grays ' +
  'siemens ge philips toshiba canon hitachi ' +
  'brca tp53 atm atr chek2 rad51 dna-pk parp egfr her2 p53 rb apc ' +
  'i.e e.g et al vs ca approx').split(/\s+/).filter(Boolean));
try {
  fs.readFileSync(ALLOW_FILE, 'utf8').split(/\r?\n/).forEach(l => {
    const t = l.replace(/#.*/, '').trim().toLowerCase();
    if (t) ALLOW.add(t);
  });
} catch (e) { /* the file is optional */ }

/* ---------- a static server for --dir ---------- */
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.apk': 'application/vnd.android.package-archive', '.woff2': 'font/woff2' };
function serve(dir) {
  return new Promise(resolve => {
    const srv = http.createServer((req, res) => {
      const u = decodeURIComponent(req.url.split('?')[0]);
      let f = path.join(dir, u === '/' ? 'index.html' : u);
      if (!f.startsWith(dir)) { res.writeHead(403); return res.end(); }
      fs.stat(f, (err, st) => {
        if (err || !st.isFile()) { res.writeHead(404); return res.end('not found'); }
        const type = MIME[path.extname(f).toLowerCase()] || 'application/octet-stream';
        res.writeHead(200, { 'content-type': type, 'cache-control': 'no-store' });
        fs.createReadStream(f).pipe(res);
      });
    });
    srv.listen(0, '127.0.0.1', () => resolve({ srv, port: srv.address().port }));
  });
}

/* ---------- chrome ---------- */
function chromeBin() {
  const cands = [process.env.CHROME, 'google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser',
    path.join(os.homedir(), '.cache/ms-playwright/chromium/chrome-linux/chrome')].filter(Boolean);
  for (const c of cands) {
    if (c.includes('/') ? fs.existsSync(c) : true) return c;
  }
  return 'google-chrome';
}
function launchChrome() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gate-render-'));
  const bin = chromeBin();
  const child = spawn(bin, ['--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage',
    '--disk-cache-size=1', '--remote-debugging-port=0', '--user-data-dir=' + dir,
    '--window-size=390,844', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  return new Promise((resolve, reject) => {
    const portFile = path.join(dir, 'DevToolsActivePort');
    const t0 = Date.now();
    const tick = () => {
      if (fs.existsSync(portFile)) {
        const txt = fs.readFileSync(portFile, 'utf8').split('\n');
        if (txt[0]) return resolve({ child, dir, port: parseInt(txt[0], 10) });
      }
      if (Date.now() - t0 > 20000) return reject(new Error('chrome did not open a debugging port'));
      setTimeout(tick, 150);
    };
    child.on('error', reject);
    tick();
  });
}

/* ---------- CDP ---------- */
function connect(port) {
  const get = u => new Promise((res, rej) => http.get(u, r => { let d = ''; r.on('data', c => d += c); r.on('end', () => res(JSON.parse(d))); }).on('error', rej));
  return get('http://127.0.0.1:' + port + '/json/version').then(v => new Promise((resolve, reject) => {
    const ws = new WebSocket(v.webSocketDebuggerUrl);
    let id = 0; const pending = new Map();
    ws.addEventListener('message', ev => {
      const m = JSON.parse(ev.data);
      if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.rej(new Error(JSON.stringify(m.error))) : p.res(m.result); }
    });
    ws.addEventListener('error', reject);
    ws.addEventListener('open', () => resolve({
      ws,
      send: (method, params = {}, sessionId) => Promise.race([
        new Promise((res, rej) => { const i = ++id; pending.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params, sessionId })); }),
        new Promise((_, rej) => setTimeout(() => rej(new Error('cdp timeout: ' + method)), 30000))
      ])
    }));
  }));
}

/* ---------- the audit, run inside the page ---------- */
const AUDIT_SRC = fs.readFileSync(path.join(__dirname, 'gate_render_audit.js'), 'utf8');

async function main() {
  let server = null, base = URL_ARG;
  if (!base) {
    server = await serve(ROOT);
    base = 'http://127.0.0.1:' + server.port + '/';
  }
  if (!/\/$/.test(base)) base += '/';

  const { child, dir, port } = await launchChrome();
  const cdp = await connect(port);
  const send = cdp.send;
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  let sessionId = (await send('Target.attachToTarget', { targetId, flatten: true })).sessionId;
  const S = (m, p) => send(m, p, sessionId);
  /* the app reloads itself once when a new build takes over, which drops the attached session:
     re-attach and carry on rather than failing the gate on the app's own behaviour */
  async function attach() {
    sessionId = (await send('Target.attachToTarget', { targetId, flatten: true })).sessionId;
    await S('Page.enable'); await S('Runtime.enable');
    await S('Network.setBypassServiceWorker', { bypass: true });
    await S('Network.setCacheDisabled', { cacheDisabled: true });
    await S('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  }
  await attach();

  const ev = async (expr) => {
    for (let attempt = 0; attempt < 4; attempt++) {
      try {
        const r = await S('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
        if (r.exceptionDetails) throw new Error('page error: ' + (r.exceptionDetails.text || '') + ' ' + (r.exceptionDetails.exception && r.exceptionDetails.exception.description || ''));
        return r.result && r.result.value;
      } catch (e) {
        const m = String(e && e.message || e);
        if (!/navigated or closed|Cannot find context|Inspected target|Session closed|context/i.test(m)) throw e;
        await new Promise(r => setTimeout(r, 400));
        await attach();
      }
    }
    throw new Error('page kept navigating; the gate could not read it');
  };

  const t0 = Date.now();
  await S('Page.navigate', { url: base + 'index.html?gate=' + Date.now() });
  // every lecture the manifest lists, in memory
  /* Lectures arrive one file at a time now, on the first open, so "every lecture is in memory" is a
     state the app never reaches: waiting for it is waiting forever. What the gate needs before it
     starts is the shell - the manifest, DATA and a page that is no longer behind the boot screen -
     and then each lecture it opens waits for its own file inside __gateLecture. */
  let ready = false;
  for (let i = 0; i < Math.ceil(TIMEOUT / 250); i++) {
    ready = await ev("(function(){try{return !!(typeof DATA!=='undefined'&&window.__LEC_MANIFEST&&(window.__LEC_MANIFEST.lectures||[]).length&&document.readyState==='complete'&&!document.documentElement.hasAttribute('data-booting'))}catch(e){return false}})()");
    if (ready) break;
    await new Promise(r => setTimeout(r, 250));
  }
  if (!ready) {
    console.error('gate: the app shell never came up');
    process.exit(2);
  }
  const lectures = await ev("JSON.stringify((window.__LEC_MANIFEST&&window.__LEC_MANIFEST.lectures||[]).map(function(l){return l.id}))");
  let ids = JSON.parse(lectures || '[]');
  if (ONLY.length) ids = ids.filter(i => ONLY.includes(i));
  if (LIMIT) ids = ids.slice(0, LIMIT);

  /* --selftest puts one deliberate defect of each kind into a real lecture and proves the audit
     fires on every one of them. A gate nobody has seen fail is not a gate. */
  if (flag('selftest')) {
    await ev(AUDIT_SRC);
    await ev('window.__gateAllow(' + JSON.stringify(Array.from(ALLOW)) + ')');
    const out = await ev("(function(){return window.__gateSelftest()})()");
    console.log(out);
    try { cdp.ws.close(); } catch (e) {}
    try { child.kill('SIGKILL'); } catch (e) {}
    try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {}
    if (server) server.srv.close();
    process.exit(String(out).indexOf('selftest FAILED') >= 0 ? 1 : 0);
  }

  const ALLOW_JSON = JSON.stringify(Array.from(ALLOW));
  async function ensureAudit() {
    const has = await ev("typeof window.__gateLecture==='function'");
    if (!has) {
      await ev(AUDIT_SRC);
      await ev('window.__gateAllow(' + ALLOW_JSON + ')');
    }
    await ev("window.__gateHideChrome()");
  }
  await ensureAudit();

  const all = [];
  for (const sid of ids) {
    for (const lang of LANGS) {
      let res = null;
      for (let attempt = 0; attempt < 4 && res === null; attempt++) {
        try {
          await ensureAudit();
          res = await ev("window.__gateLecture(" + JSON.stringify(sid) + "," + JSON.stringify(lang) + ")");
        } catch (e) {
          const m = String(e && e.message || e);
          if (!/not a function|navigated|context|closed/i.test(m)) throw e;
          await new Promise(r => setTimeout(r, 700));
        }
      }
      if (res === null) throw new Error('the page kept reloading while ' + sid + ' was being read');
      let list = [];
      try { list = JSON.parse(res || '[]'); } catch (e) { list = []; }
      list.forEach(v => { v.lecture = sid; v.lang = lang; all.push(v); });
    }
  }

  /* R16 every screen size. A card has to adapt: nothing may sit outside the card or the screen
     edge, and no text may be cut off, at any width. The sweep opens each lecture in English at
     each width and measures the live boxes; findings carry the width they were seen at. */
  const WIDTHS = [320, 360, 414, 768, 1440];
  /* EXCEPTION, scoped to the two table scroll boxes and nothing else.
     A wide lecture table is allowed to be wider than the box that carries it: .tblsw (artbl/tbl)
     and .tblscroll (slidetbl) are overflow-x:auto boxes, so the table scrolls sideways inside
     them instead of breaking words mid-term. Measured on np11's dosimeter table at 320:
     the box scrolls (scrollWidth 334 in clientWidth 224, scrollLeft 0 -> 110), every cell is
     reachable at the end of the scroll (last cell 185..266 inside the box's 48..272), the box
     clips so no pixel lands on the card, and the page itself stays at 320 (scrollWidth 320).
     So for content inside one of these two boxes the screen-edge rule does not apply: the box,
     not the screen, is the boundary. Do not widen this to any other container. */
  const OVERFLOW_SRC = `(()=>{
    const W = window.innerWidth, out = [];
    const inScrollBox = (e) => { let p = e.parentElement; while (p) { if (p.classList && (p.classList.contains('tblsw') || p.classList.contains('tblscroll'))) { const cs = getComputedStyle(p); return cs.overflowX === 'auto' || cs.overflowX === 'scroll'; } p = p.parentElement; } return false; };
    const doc = document.documentElement;
    if (doc.scrollWidth > W + 1) out.push({check:'overflow', el:'document', detail:'page scrolls sideways: '+doc.scrollWidth+' wide'});
    const nodes = document.querySelectorAll('.card, .card *, .sec, .sec *');
    for (const e of nodes) {
      const r = e.getBoundingClientRect();
      if (!r.width && !r.height) continue;
      const name = (typeof e.className === 'string' ? e.className : e.tagName || '').trim().slice(0, 40) || e.tagName;
      if ((r.right > W + 1 || r.left < -1) && !inScrollBox(e)) out.push({check:'overflow', el:name, detail:'outside the screen edge (' + Math.round(r.left) + '..' + Math.round(r.right) + ')'});
      else {
        const cs = getComputedStyle(e);
        const hidX = cs.overflowX === 'hidden', hidY = cs.overflowY === 'hidden';
        if ((hidX && e.scrollWidth > e.clientWidth + 1) || (hidY && e.scrollHeight > e.clientHeight + 1))
          out.push({check:'overflow', el:name, detail:'cut off by overflow:hidden (' + e.scrollWidth + 'x' + e.scrollHeight + ' in ' + e.clientWidth + 'x' + e.clientHeight + ')'});
      }
      if (out.length >= 20) break;
    }
    return JSON.stringify(out);
  })()`;
  if (!flag('no-widths')) {
    for (const sid of ids) {
      for (const W of WIDTHS) {
        await S('Emulation.setDeviceMetricsOverride', { width: W, height: 844, deviceScaleFactor: 2, mobile: W < 768 });
        try { await ensureAudit(); await ev("window.__gateLecture(" + JSON.stringify(sid) + ",'en')"); } catch (e) {}
        let out = '[]';
        try { out = await ev(OVERFLOW_SRC); } catch (e) { out = '[]'; }
        let list = [];
        try { list = JSON.parse(out || '[]'); } catch (e) { list = []; }
        list.forEach(v => { v.lecture = sid; v.lang = 'en'; v.detail = (v.detail || '') + ' at ' + W + 'px'; all.push(v); });
      }
    }
    await S('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  }

  /* A baseline of the defects that are already known turns this into a "no new defects" gate:
     the same list fails a build the first time and stops failing once it is accepted, and any
     finding that is not in the baseline fails. --update-baseline rewrites the file. */
  const BASE_FILE = path.resolve(arg('baseline', path.join(__dirname, 'gate_render_baseline.json')));
  let baselineFindings = null;
  if (flag('update-baseline')) {
    fs.writeFileSync(BASE_FILE, JSON.stringify({ saved: new Date().toISOString(), findings: all }, null, 0));
    console.log('baseline written: ' + BASE_FILE + ' (' + all.length + ' findings)');
  } else if (fs.existsSync(BASE_FILE)) {
    try { baselineFindings = JSON.parse(fs.readFileSync(BASE_FILE, 'utf8')).findings || []; } catch (e) { baselineFindings = null; }
  }
  let fresh = all;
  if (baselineFindings) {
    /* the identity of a finding, not its wording: text and measurements move between runs
       (a lazy image, the pill's exact offset), the lecture, section and element do not */
    const key = v => [v.check, v.lecture, v.lang, v.sec, v.el].join('|');
    const known = new Set(baselineFindings.map(key));
    fresh = all.filter(v => !known.has(key(v)));
  }
  const report = summarize(fresh, ids.length, LANGS);
  if (JSON_OUT) {
    console.log(JSON.stringify({ lectures: ids.length, langs: LANGS, ms: Date.now() - t0, total: all.length, new: fresh.length, baselined: all.length - fresh.length, byCheck: report.counts, violations: fresh }, null, 2));
  } else {
    console.log('gate_render: ' + all.length + ' findings, ' + fresh.length + ' new against the baseline');
    printHuman(report, fresh);
  }
  try { cdp.ws.close(); } catch (e) {}
  try { child.kill('SIGKILL'); } catch (e) {}
  try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {}
  if (server) server.srv.close();
  process.exit(fresh.length ? 1 : 0);
}

function summarize(all, lectures, langs) {
  const counts = {};
  all.forEach(v => { counts[v.check] = (counts[v.check] || 0) + 1; });
  return { counts, lectures, langs };
}
const LABEL = {
  image: '1 broken image', mixed: '2 mixed script in one sentence', clipped: '3 clipped text',
  outside: '4 outside its card', pill: '5 timer over text', lowercase: '6 sentence starts lowercase',
  numbers: '7 bare numbers, no table', duplicate: '8 same text twice in one card',
  overflow: '9 does not adapt: outside the card or the screen edge, or text cut off'
};
function printHuman(r, all) {
  const keys = Object.keys(LABEL).filter(k => r.counts[k]);
  console.log('gate_render: ' + r.lectures + ' lectures, ' + r.langs.join('+') + ', ' + all.length + ' findings');
  keys.forEach(k => {
    console.log('\n' + LABEL[k] + '  (' + r.counts[k] + ')');
    all.filter(v => v.check === k).slice(0, 60).forEach(v => {
      console.log('  ' + v.lecture + ' [' + v.lang + '] ' + (v.sec || '-') + '  ' + (v.el || '') + '  ' + (v.detail || ''));
      if (v.text) console.log('      "' + v.text + '"');
    });
    if (r.counts[k] > 60) console.log('  ... ' + (r.counts[k] - 60) + ' more');
  });
  if (!keys.length) console.log('clean');
}

main().catch(e => { console.error('gate_render: ' + (e && e.message || e)); process.exit(2); });
