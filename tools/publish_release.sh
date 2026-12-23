#!/usr/bin/env bash
# Points the app's update branch at the current build. Every phone reads
# raw.githubusercontent.com/hassankmal52r5-crypto/my-3go/release/ on its next check, so running
# this is the moment a build reaches them: run it only when the build has been approved.
set -euo pipefail
cd "$(dirname "$0")/.."
STAMP="$(node -e "process.stdout.write(require('./build.json').build)")"
echo "publishing build $STAMP ($(git rev-parse --short HEAD)) to the release branch"
git push --force-with-lease origin "HEAD:refs/heads/release"
echo "release now serves build $STAMP"
