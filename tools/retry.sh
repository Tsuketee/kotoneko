#!/usr/bin/env bash
# จำกัดเวลาต่อรอบ ค้างหรือล้มแล้วลองใหม่: bash tools/retry.sh <วินาทีต่อรอบ> <จำนวนรอบ> <คำสั่ง...>
# เกินเวลาได้ SIGTERM แล้ว SIGKILL ใน 10 วินาที · รอโปรเซสลูกของรอบก่อนจบ (ไม่เกิน 10 วินาที) ก่อนเริ่มรอบใหม่ เพราะ apt ถือล็อกจนกว่าจะปิดตัว
# คำสั่งอ่านเลขรอบได้จาก TRY · ใช้ในขั้นติดตั้งของ .github/workflows/test.yml
set -u
sec=$1 max=$2
shift 2
for ((i = 1; i <= max; i++)); do
  TRY=$i timeout -k 10 "$sec" "$@" &
  pid=$!
  wait $pid && exit 0
  code=$?
  for ((w = 0; w < 50; w++)); do
    kill -0 -- -$pid 2>/dev/null || break
    sleep 0.2
  done
  kill -KILL -- -$pid 2>/dev/null
  case $code in
    124 | 137) why="ค้างเกิน $sec วินาที" ;;
    *) why="ล้ม (exit $code)" ;;
  esac
  echo "รอบ $i/$max $why: $*" >&2
done
[ -n "${GITHUB_ACTIONS:-}" ] && echo "::error title=ลองครบ $max รอบแล้วไม่ผ่าน::$*"
exit 1
