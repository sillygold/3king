#!/bin/bash
set -eu
mkdir -p logs evidence tests/results56
run_check(){
 local n="$1"
 shift
 if "$@" >"logs/$n" 2>&1;then echo "PASS $n";else echo "FAIL $n";head -c 600 "logs/$n";return 1;fi
}
group1(){
 run_check battle node tests/v7/battles.cjs 240
 run_check objectives node tests/ops56.cjs 120 eight
 cp tests/results56/eight-ops.json evidence/ops8.json
}
group2(){
 for era in 190 194;do run_check auto$era env ERA=$era node tests/v7/auto.cjs;done
 run_check household node tests/v8/automation.cjs
}
group3(){
 for i in core before5 contracts53 v7/check v7/conservation v7/field-rules v8/events v8/check v8/long youth danger; do run_check "${i//\//-}" node tests/"$i".cjs; done
}
group1 & p1=$!
group2 & p2=$!
group3 & p3=$!
wait $p1
wait $p2
wait $p3
