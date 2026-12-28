#!/bin/bash
set -eu
cd "$(dirname "$0")/../.."
mkdir -p logs tests/results56 evidence
export BUILD=SamgukjiSurvival-v1.0.1-WebFinal.html
run101(){
 local n=$1;shift
 if node -r ./tests/v101/engine.cjs "$@" > "logs/101-$n" 2>&1;then
  echo "PASS $n"
 else
  echo "FAIL $n"; head -c 660 "logs/101-$n";return 1
 fi
}
pair101(){
 for v in 100 101;do
  local BUILD=SamgukjiSurvival-v1.0.1-WebFinal.html
  if [ "$v" = 100 ];then BUILD=tests/fixtures/v100.html;fi
  export BUILD
  run101 battle$v tests/v7/battles.cjs 240
  cp evidence/base.json evidence/battle$v.json
  run101 ops$v tests/ops56.cjs 120 v$v
  cp "tests/results56/v$v-ops.json" "evidence/ops$v.json"
  run101 growth$v tests/growth55.cjs
  cp tests/growth55.json "evidence/growth$v.json"
 done
}
checks101(){
 local status=0
 for t in core danger youth before5 v61/regression v7/check v7/conservation v7/field-rules v8/check v9/check v92/check v93/safety v93/agenda v93/final;do
  run101 "${t//\//-}" "tests/$t.cjs" || status=1
 done
 return "$status"
}
pair101 & a=$!
checks101 & b=$!
run101 auto tests/v93/auto.cjs & c=$!
wait "$a"
wait "$b"
wait "$c"
for k in ops battle growth;do cmp "evidence/${k}100.json" "evidence/${k}101.json";echo "MATCH $k";done
run101 access tests/v101/access.cjs
node tests/v101/verify.cjs >logs/101-protect
node tests/v101/simulate.cjs >logs/101-sim
echo "PASS protect simulate"
