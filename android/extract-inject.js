// Lifts the HTML additions the site's service worker makes out of sw.js and writes them as
// fragments for the Android app, which has no service worker of its own.
const fs = require("fs");
const src = fs.readFileSync(process.argv[2], "utf8");

const bm = src.match(/const BUILD = "([^"]*)"/);
const BUILD = bm ? bm[1] : "";

function grab(name) {
  const re = new RegExp("const " + name + " = ([\\s\\S]*?);\\n", "m");
  const m = src.match(re);
  if (!m) throw new Error("missing " + name);
  return new Function("BUILD", "return (" + m[1] + ")")(BUILD);
}

/* The worker used to carry a MASK fragment: a near-white cover with "Preparing your lectures..."
   and html.jl-loading body{visibility:hidden}. It was removed from sw.js, and the app no longer
   needs one - the window is dark from the theme and the page's own boot screen covers the rest.
   HtmlInjector still wants eight fragments, so when the worker has no MASK the first one is a
   dark, silent stand-in that only keeps jlReady defined for lec/loader.js. */
const DARKMASK =
  '<style id="jl-mask-css">html.jl-loading,html.jl-loading body{background:#0a0818}</style>' +
  '<script id="jl-mask-boot">(function(){var d=document.documentElement;d.className+=" jl-loading";' +
  'var done=false;window.jlReady=function(){if(done)return;done=true;d.className=d.className.replace(/\\s*jl-loading/g,"")};' +
  'window.addEventListener("load",function(){setTimeout(window.jlReady,400)});setTimeout(window.jlReady,15000)})();</script>';
let MASK;
try { MASK = grab("MASK"); } catch (e) { MASK = DARKMASK; }
const TAG = grab("TAG");
const GENTAG = grab("GENTAG");
const TAPTAG = grab("TAPTAG");
const CREDIT = grab("CREDIT");
const FIXSTYLE = grab("FIXSTYLE");
const nat = src.match(/const NATAG = ([^\n]*);/);
const NATAG = nat ? eval(nat[1]) : "";
const SUMMTAG = '<script src="summ.js" defer></' + 'script>';

const out = process.argv[3];
fs.mkdirSync(require("path").dirname(out), { recursive: true });
fs.writeFileSync(out, [MASK, TAG, CREDIT, FIXSTYLE, GENTAG, TAPTAG, NATAG, SUMMTAG].join("\n----FRAG----\n"));
console.log("inject fragments written:", [MASK, TAG, CREDIT, FIXSTYLE, GENTAG, TAPTAG, NATAG, SUMMTAG].map((f) => f.length).join(","));
