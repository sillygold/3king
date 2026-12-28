#!/bin/bash
set -eu
mkdir -p evidence logs
run91(){
 if node tests/v9/"$1".cjs > "logs/$1-91" 2>&1; then echo "PASS $1";else head -c 700 "logs/$1-91";exit 1;fi
}
run91 check
run91 events
run91 economy
run91 paired
run91 auto
run91 varied
run91 world
run91 export
run91 snapshots
