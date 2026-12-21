#!/usr/bin/env node
/* make-faculty-manifest.js - the faculty app's own update list.

   The faculty app works the way my-3go does: it carries its content inside the package and, at each
   open, asks the site whether anything changed. That check needs two files at the faculty path:
   build.json (the stamp and the version) and manifest.json (every file with its sha1 and size), so
   the app can fetch only the files whose bytes moved.

   usage: node tools/make-faculty-manifest.js [--exclude-sem2] */
const fs = require("fs"), path = require("path"), crypto = require("crypto");
const root = path.resolve(__dirname, "..");
const dir = path.join(root, "faculty");
const sem2Only = process.argv.includes("--exclude-sem2");
const SKIP_DIRS = new Set(["apk", ".git"]);

const build = JSON.parse(fs.readFileSync(path.join(dir, "build.json"), "utf8"));
const files = {};
let bytes = 0;

function isSem2(rel) {
  const name = rel.split("/").pop();
  return /sem2/i.test(rel) || /^1[5-9]-/.test(name) || /^2\d-/.test(name);
}

function walk(d) {
  for (const name of fs.readdirSync(d)) {
    const abs = path.join(d, name);
    const rel = path.relative(dir, abs).split(path.sep).join("/");
    const st = fs.statSync(abs);
    if (st.isDirectory()) { if (!SKIP_DIRS.has(name)) walk(abs); continue; }
    if (rel === "manifest.json" || rel === "build.json") continue;
    if (sem2Only && isSem2(rel)) continue;
    if (st.size === 0) continue;
    files[rel] = { sha1: crypto.createHash("sha1").update(fs.readFileSync(abs)).digest("hex"), bytes: st.size };
    bytes += st.size;
  }
}
walk(dir);
const out = { build: build.build, total: Object.keys(files).length, bytes, files };
fs.writeFileSync(path.join(dir, "manifest.json"), JSON.stringify(out) + "\n");
console.log("faculty/manifest.json: " + out.total + " files, " + (bytes / 1048576).toFixed(1) + " MB, build " + build.build
  + (sem2Only ? " (semester 2 left out)" : " (everything)"));
