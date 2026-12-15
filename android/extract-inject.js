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

const MASK = grab("MASK");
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
