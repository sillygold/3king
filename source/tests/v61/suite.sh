#!/bin/bash
set -u
cd "$(dirname "$0")/../.."
mkdir -p logs tests/results56
for test in core danger youth before5 lives-quick migration56 roles55 contracts53 growth55 ops56 auto55 policy56 road56 stability55; do
 timeout 300 node tests/$test.cjs >logs/$test.log 2>&1
 case $? in
 0) outcome=PASS;;77) outcome=SKIP;;124) outcome=TIMEOUT;;*) outcome=FAIL;;
 esac
 echo "$test $outcome"
done
