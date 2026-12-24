#!/usr/bin/env node
/* make-manifest.js - writes manifest.json at the repo root: every file the app shows, with its
   sha1 and size, plus the build stamp they belong to.
   The Android updater reads build.json first, and only when the stamp is newer does it read this
   manifest and download the files whose sha1 changed - so a fix is a few hundred kilobytes, not
   the whole app, and it lands in the installed copy with no new APK and no tap. */
const fs = require("fs"), path = require("path"), crypto = require("crypto");

const root = path.resolve(__dirname, "..");
/* faculty/ is a separate app with its own APK and its own installer. Its files stay on the site at
   /my-3go/faculty/ where the installed college app reads them, but they are not part of this app, so
   they are not in this app's update list: listed here, every my-3go content update tried to pull
   142 MB of the college app into a phone that already had it. */
const SKIP_DIRS = new Set([".git", ".github", ".well-known", "android", "apk", "tools", "node_modules", "faculty",
  /* build inputs and the patch archive are not app files: the PWA never fetches them, and the
     APK bundle check fails when the manifest lists a file the bundle does not carry. */
  "_source", "_archive"]);
/* sw.js is listed nowhere on purpose. The app never fetches it: MainActivity.serve() answers every
   sw.js request itself with an empty script, because the files are already on the phone and a worker
   would only risk serving a previous copy. Listing it here made the updater download a file it would
   never use and abort the whole update when the bytes did not match - and sw.js is the one file that
   changes on every single deploy, so it is the file most likely to be caught mid-publish. The
   browser still gets sw.js from the site; only the app's update list leaves it out. */
const SKIP_FILES = new Set(["shell.json", "manifest.json", "BUILD.txt", "MANIFEST.json", "sw.js"]);
const KEEP = new Set([".html", ".js", ".json", ".css", ".webmanifest", ".webp", ".png", ".jpg",
  ".jpeg", ".svg", ".ico", ".woff2", ".ttf", ".mp3", ".m4a", ".mp4", ".gif"]);

const stamp = (fs.readFileSync(path.join(root, "build.json"), "utf8").match(/"build"\s*:\s*"([^"]+)"/) || [])[1] || "";
const files = {};
let bytes = 0;

function walk(dir) {
  for (const name of fs.readdirSync(dir)) {
    const abs = path.join(dir, name);
    const rel = path.relative(root, abs).split(path.sep).join("/");
    const st = fs.statSync(abs);
    if (st.isDirectory()) {
      if (SKIP_DIRS.has(name)) continue;
      walk(abs);
      continue;
    }
    if (SKIP_FILES.has(name)) continue;
    /* Clark is gone: the user deleted the lectures, the subject list has six entries and nothing in
       the UI can open a Clark file. Its files stay in the repo until the removal is verified, but
       they are not part of this app's update list - 24 MB that no screen can reach. */
    if (/clark/i.test(rel) || rel === "sim.js") continue;
    if (!KEEP.has(path.extname(name).toLowerCase())) continue;
    if (st.size === 0) continue;
    const sha = crypto.createHash("sha1").update(fs.readFileSync(abs)).digest("hex");
    files[rel] = { sha1: sha, bytes: st.size };
    bytes += st.size;
  }
}
walk(root);

const out = { build: stamp, total: Object.keys(files).length, bytes, files };
fs.writeFileSync(path.join(root, "manifest.json"), JSON.stringify(out) + "\n");
console.log("manifest.json: " + out.total + " files, " + (bytes / 1048576).toFixed(1) + " MB, build " + stamp
  + ", " + (fs.statSync(path.join(root, "manifest.json")).size / 1024).toFixed(0) + " KB");
