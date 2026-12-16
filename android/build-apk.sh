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
VCODE="${1:-8}"
VNAME="${2:-1.2.0}"
SITE_URL="https://hassankmal52r5-crypto.github.io/my-3go/index.html"
ZIP_PREFIX="my-3go-main/"

WWW=android/app/src/main/assets/www
rm -rf "$WWW"; mkdir -p "$WWW"
# tools/ is the build pipeline (and a 12 MB word list), not app content: it never ships.
tar -c --exclude=./android --exclude=./.git --exclude=./.github --exclude=./.well-known \
    --exclude=./.gitignore --exclude=./README.md --exclude=./tools --exclude=./apk . | tar -x -C "$WWW"
node "$(dirname "$0")/make-shell.js"
# Figures: a key assigned from another key, or a key defined in two files that both load,
# means a slide renders the wrong picture. Text checks cannot see it, so it fails the build.
python3 "$(dirname "$0")/../tools/check_figs.py" "$WWW" --allow tools/figs_alias_allow.txt \
    || { echo "figure check failed - fix the file or allow-list the slide"; exit 1; }
# Lectures and the big figure payloads arrive from the site on first open (network first, then the
# phone's cache). Only a small offline set travels inside the APK, which keeps it under the 25 MB a
# chat attachment allows.
find "$WWW/lec" -name '*.js' ! -name 'manifest.js' ! -name 'loader.js' \
    ! -name 'ct-01.js' ! -name 'bio-01.js' ! -name 'np-01.js' ! -name 'photo-01.js' ! -name 'tech-01.js' -delete
for big in figs.js figs2.js figs3_np.js figs3_photo.js figs3_tech.js clark_figs.js figs_gen33.js stickers-all-1.js stickers-all-2.js; do
    rm -f "$WWW/$big"
done
echo "offline set: $(ls "$WWW/lec" | wc -l) lecture files, www $(du -sh "$WWW" | cut -f1)"

STAMP=$(grep -m1 -oE 'const BUILD = "[^"]*"' "$WWW/sw.js" 2>/dev/null | sed 's/.*"\(.*\)"/\1/' || true)
ETAG=$(curl -sI "$SITE_URL" | grep -i '^etag:' | sed 's/^[Ee][Tt]ag: *//' | tr -d '\r')
printf '%s\n%s\n' "$STAMP" "$ETAG" > "$WWW/BUILD.txt"
echo "bundled $(du -sh "$WWW" | cut -f1) from the site, build stamp '$STAMP'"

node "$(dirname "$0")/extract-inject.js" "$WWW/sw.js" "$(dirname "$0")/app/src/main/assets/inject.txt"

cd android
gradle --no-daemon assembleRelease -Pvcode="$VCODE" -Pvname="$VNAME"
ls -l app/build/outputs/apk/release/app-release.apk
