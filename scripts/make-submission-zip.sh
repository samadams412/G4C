#!/bin/sh
# Builds eventify-submission.zip from the committed HEAD only. git archive skips
# untracked and ignored files, so node_modules, .next, dist and .env never get in.
set -e
cd "$(git rev-parse --show-toplevel)"

if [ -n "$(git status --porcelain --untracked-files=no)" ]; then
  echo "Note: uncommitted changes are NOT included; only HEAD ($(git rev-parse --short HEAD)) is zipped."
fi

OUT=eventify-submission.zip
git archive --format=zip -o "$OUT" HEAD

echo "Created $OUT from $(git rev-parse --abbrev-ref HEAD) @ $(git rev-parse --short HEAD)"
echo "Size:  $(du -h "$OUT" | cut -f1)"
echo "Files: $(git ls-tree -r --name-only HEAD | wc -l | tr -d ' ')"
