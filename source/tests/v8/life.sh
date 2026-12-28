#!/bin/bash
set -eu
export LIFE_DIR=${LIFE_DIR:-logs/verified}
mkdir -p "$LIFE_DIR"
for ((i=0;i<8;i++));do
 for ((j=0;j<${COUNT:-625};j++));do
  if [ -f "$LIFE_DIR/$i-$j.json" ]; then continue;fi
  if timeout 120 node tests/lives.cjs "$i" 1 "$j" >"$LIFE_DIR/$i-$j.log" 2>&1;then echo "$i $j OK";else status=$?;echo "$status" > "$LIFE_DIR/$i-$j.err";echo "$i $j ERROR $status";fi
 done
done
