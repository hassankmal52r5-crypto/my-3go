#!/usr/bin/env node
/* make-shell.js - writes shell.json at the repo root: the files that make up the app shell,
   with the build stamp they belong to. The Android updater reads this and downloads the shell
   file by file, so an update is a few hundred kilobytes instead of the whole repository.
   Run it before packaging the APK; build-apk.sh does that already. */
const fs = require("fs"), path = require("path");
const root = path.resolve(__dirname, "..");
/* The shell is the code the app runs, not the content it shows. Lecture files, figure payloads
   and the sticker packs keep arriving through the service worker; anything over the cap below is
   listed as skipped and is not part of a shell update. */
const MAX = 600 * 1024;

const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const stamp = (fs.readFileSync(path.join(root, "build.json"), "utf8").match(/"build"\s*:\s*"([^"]+)"/) || [])[1] || "";

const core = ["index.html", "sw.js", "build.json", "lec/manifest.js", "manifest.webmanifest"];
const refs = [...html.matchAll(/<script[^>]+src="([^"?#]+)[^"]*"/g)].map(m => m[1]);
const css = [...html.matchAll(/<link[^>]+href="([^"?#]+\.css)[^"]*"/g)].map(m => m[1]);
/* Files the page asks for later, after first paint: they are part of the shell too, and leaving
   them out meant the update path never refreshed them (notes-unified, extra, planv5,
   export-progress, stickers). */
const later = [...html.matchAll(/data-later="([^"?#]+)[^"]*"/g)].map(m => m[1]);
const icon = ["icon-192.png", "icon-512.png", "apple-touch-icon.png", "favicon-32.png", "icon-quiz-192.png"];

const files = [], skipped = [];
for (const rel of [...new Set([...core, ...refs, ...css, ...later, ...icon])]) {
  if (rel.startsWith("http") || rel.startsWith("//")) continue;
  const p = path.join(root, rel);
  if (!fs.existsSync(p) || !fs.statSync(p).isFile()) continue;
  const size = fs.statSync(p).size;
  if (size > MAX) { skipped.push({ file: rel, bytes: size }); continue; }
  files.push(rel);
}
const out = { build: stamp, files, skipped };
fs.writeFileSync(path.join(root, "shell.json"), JSON.stringify(out, null, 1) + "\n");
const bytes = files.reduce((n, f) => n + fs.statSync(path.join(root, f)).size, 0);
console.log("shell.json: " + files.length + " files, " + (bytes / 1024).toFixed(0) + " KB, build " + stamp
  + (skipped.length ? ", skipped " + skipped.length + " oversized figure files" : ""));
