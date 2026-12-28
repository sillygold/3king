#!/bin/bash
set -eu
export LIFE_DIR=${LIFE_DIR:-logs/life93}
mkdir -p "$LIFE_DIR"
sha=$(sha256sum "${BUILD:-SamgukjiSurvival-v0.9.3.html}" | cut -d' ' -f1)
if test -f "$LIFE_DIR/sha";then test "$(cat "$LIFE_DIR/sha")" = "$sha";else echo "$sha" >"$LIFE_DIR/sha";fi
for ((i=0;i<${COUNT:-625};i++));do
 for group in {0..7}; do
  dest="$LIFE_DIR/$group-$i"
  if test -f "$dest.json";then continue;fi
  if timeout 120 node tests/lives.cjs "$group" 1 "$i" >"$dest.log" 2>&1;then echo "$group $i OK";else echo "$?" > "$dest.err";fi
 done
done
