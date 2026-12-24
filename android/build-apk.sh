#!/usr/bin/env bash
# Builds the signed APK for this app: the site's files are copied into assets/www so the app opens
# offline from the first launch, then Gradle assembles and signs it with android/keystore.
#
#   ./android/build-apk.sh [versionCode] [versionName]
#
# Needs a JDK 17 and an Android SDK (compileSdk 34) plus Gradle 8.7; on GitHub's ubuntu runner both
# are already installed.
set -euo pipefail
cd "$(dirname "$0")/.."
# Default to the version the web build is carrying, so the APK can never lag the site by accident.
VCODE="${1:-$(node -e "process.stdout.write(String(require(\"./build.json\").versionCode||1))")}"
VNAME="${2:-$(node -e "process.stdout.write(String(require(\"./build.json\").versionName||\"1.0.0\"))")}"
SITE_URL="https://hassankmal52r5-crypto.github.io/my-3go/index.html"
SITE_MANIFEST="https://hassankmal52r5-crypto.github.io/my-3go/manifest.json"
ZIP_PREFIX="my-3go-main/"
# The bundle must be the served build, not whatever the working tree happens to hold: a tree that
# is behind the site ships older figures, and nothing in the build would say so. The served
# manifest carries a size and a sha1 for every file, so it is both the check and the proof.
WWW="${MY3GO_WWW:-android/app/src/main/assets/www}"
SERVED_MANIFEST="$(mktemp)"
trap 'rm -f "$SERVED_MANIFEST"' EXIT
curl -fsSL "$SITE_MANIFEST?cb=$(date +%s)" -o "$SERVED_MANIFEST" || {
  echo "cannot read the served manifest from $SITE_MANIFEST - refusing to bundle a tree that cannot be checked against the site"; exit 1; }
TREE_BUILD=$(node -e "process.stdout.write(String(require('./build.json').build||''))")
SERVED_BUILD=$(node -e "const fs=require('fs');process.stdout.write(String((JSON.parse(fs.readFileSync(process.argv[1],'utf8'))||{}).build||''))" "$SERVED_MANIFEST")
if [ "$TREE_BUILD" != "$SERVED_BUILD" ]; then
  echo "the tree is build '$TREE_BUILD' but the site serves '$SERVED_BUILD'"
  echo "the APK would bundle a build that is not the one people are using: deploy the tree, or check out the served commit, then build"
  exit 1
fi
echo "staging build $SERVED_BUILD (the served build) into $WWW"

# The update manifest is generated before the copy, so the APK carries the list of its own files.
node "$(dirname "$0")/make-manifest.js"
rm -rf "$WWW"; mkdir -p "$WWW"
# tools/ is the build pipeline (and a 12 MB word list), not app content: it never ships.
# faculty/ is the college app, shipped as its own APK: it is not this app's content, it stays on the
# site for the installed college app, and bundling it here tripled this APK to 181 MB.
tar -c --exclude=./android --exclude=./.git --exclude=./.github --exclude=./.well-known \
    --exclude=./.gitignore --exclude=./README.md --exclude=./tools --exclude=./apk --exclude=./faculty \
    --exclude=./_source --exclude=./clark.js --exclude=./clark_figs.js --exclude=./ne-clark.js --exclude=./sim.js \
    --exclude='./lec/clark-*' . | tar -x -C "$WWW"
node "$(dirname "$0")/make-shell.js"
cp manifest.json "$WWW/MANIFEST.json"
# Figures: a key assigned from another key, or a key defined in two files that both load,
# means a slide renders the wrong picture. Text checks cannot see it, so it fails the build.
python3 "$(dirname "$0")/../tools/check_figs.py" "$WWW" --allow tools/figs_alias_allow.txt \
    || { echo "figure check failed - fix the file or allow-list the slide"; exit 1; }
# Every lecture and every figure payload is bundled, so a cold install works with no network at all.
# The APK is large (tens of MB) on purpose: the phone must open any lecture offline.
echo "offline set: $(ls "$WWW"/lec/*.js | wc -l) lecture files (all bundled), www $(du -sh "$WWW" | cut -f1)"

# Every file the site serves must be in the bundle, byte for byte. build.json, BUILD.txt and
# MANIFEST.json are exempt because this script writes them. A miss here is an APK that opens a
# lecture with a figure the pack does not carry, and no gate on the web side can see it.
node tools/check_bundle.js "$WWW" "$SERVED_MANIFEST" || {
  echo "the bundled copy does not match the served site - refusing to build"; exit 1; }
if [ "${MY3GO_BUNDLE_ONLY:-}" = "1" ]; then echo "MY3GO_BUNDLE_ONLY=1: staged and checked, stopping before gradle"; exit 0; fi

STAMP=$(grep -m1 -oE 'const BUILD = "[^"]*"' "$WWW/sw.js" 2>/dev/null | sed 's/.*"\(.*\)"/\1/' || true)
ETAG=$(curl -sI "$SITE_URL" | grep -i '^etag:' | sed 's/^[Ee][Tt]ag: *//' | tr -d '\r')
printf '%s\n%s\n' "$STAMP" "$ETAG" > "$WWW/BUILD.txt"
# The package and the version file inside it must never disagree: an update check that compares
# versionCode against a bundled build.json showing a different number is how a tab lies.
node -e "const fs=require('fs');const p='$WWW/build.json';const b=JSON.parse(fs.readFileSync(p,'utf8'));b.versionCode=$VCODE;b.versionName='$VNAME';fs.writeFileSync(p,JSON.stringify(b));"
echo "bundled $(du -sh "$WWW" | cut -f1) from the site, build stamp '$STAMP'"

# The bundled index.html is a copy and can drift from the one the web build gates. A syntax error in
# an inline block leaves the home screen drawing and every lecture dead, so the copy is checked too.
( cd "$WWW" && python3 "$OLDPWD/tools/gate_inline.py" ) || { echo "bundled index.html does not parse - refusing to build"; exit 1; }
node "$(dirname "$0")/extract-inject.js" "$WWW/sw.js" "$(dirname "$0")/app/src/main/assets/inject.txt"

cd android
gradle --no-daemon assembleRelease -Pvcode="$VCODE" -Pvname="$VNAME"
ls -l app/build/outputs/apk/release/app-release.apk
cd ..
mkdir -p apk
APKNAME="my3-go-$VNAME-vc$VCODE.apk"
cp android/app/build/outputs/apk/release/app-release.apk "apk/$APKNAME"
# The update manifest the app's tab reads. Published with the build, so a new APK always
# announces its own version and can never leave the tab pointing at a build that does not exist.
node -e "const fs=require('fs');const f='apk/version.json';let note='';try{note=JSON.parse(fs.readFileSync(f,'utf8')).note||''}catch(e){}
fs.writeFileSync(f,JSON.stringify({versionCode:$VCODE,versionName:'$VNAME',apk:'apk/$APKNAME',note:note},null,1));"
echo "published apk/$APKNAME and apk/version.json (vc$VCODE $VNAME)"
